(() => {
  'use strict';
  const DT = 1 / 60;
  const WIDTH = 800;
  const HALF = 18;
  const HEIGHT = 72;
  const MAX_FRAMES = 3600;
  const presets = {
    standing: {},
    launch: { airEnabled: true, downEnabled: true },
    bounce: { airEnabled: true, bounceEnabled: true, downEnabled: true,
      startY: 180, vx: 120, vy: -540, bounceVy: 420 },
    juggle: { airEnabled: true, comboEnabled: true, downEnabled: true, vx: 100, vy: 420 },
    wall: { startX: 620, vx: 540, vy: 360, airEnabled: true, wallEnabled: true, downEnabled: true },
    splat: { startX: 620, vx: 540, vy: 360, airEnabled: true, wallEnabled: true, wallMode: 'splat', downEnabled: true },
    crumple: { crumpleEnabled: true, slideEnabled: true, downEnabled: true, vx: 0, hitstun: 18 }
  };
  const figureStages = {
    ready: '1  CONTACT', hitstop: '2  HITSTOP', crumple: '3  CRUMPLE',
    grounded: '4  GROUNDED HIT', airborne: '4  AIRBORNE HIT', hang: '4  HANG TIME',
    splat: '5  WALL SPLAT', slide: '5  GROUND SLIDE', down: '6  KNOCKDOWN',
    wake: '6  WAKE-UP', done: '6  ACTIONABLE'
  };

  document.querySelectorAll('[data-knockback-demo]').forEach((root) => {
    if (root.dataset.initialized) return;
    root.dataset.initialized = 'true';
    const status = root.querySelector('[data-role="status"]');
    const error = root.querySelector('[data-role="error"]');
    let text;
    try {
      text = JSON.parse(root.dataset.messages);
      const canvas = root.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error(text.canvas_failed);
      const controls = root.querySelector('[data-role="controls"]');
      const params = Array.from(root.querySelectorAll('[data-param]'));
      const rows = Array.from(root.querySelectorAll('[data-hit-row]'));
      const history = root.querySelector('[data-role="history"]');
      const preset = root.querySelector('[data-role="preset"]');
      const speed = root.querySelector('[data-role="speed"]');
      const button = (name) => root.querySelector(`[data-action="${name}"]`);
      const defaults = Object.fromEntries(params.map((input) => [input.dataset.param,
        input.type === 'checkbox' ? input.checked : input.value]));
      let p;
      let s;
      let running = false;
      let raf = 0;
      let previous = 0;
      let accumulator = 0;
      let valid = true;

      function log(message) {
        const item = document.createElement('li');
        item.textContent = `${s.frame} ${text.frame} · ${message}`;
        history.append(item);
        while (history.children.length > 100) history.firstElementChild.remove();
      }

      function stage(next, frames = 0) {
        if (s.stage !== next) log(`${text.stage_prefix} · ${text.stages[next]}`);
        s.stage = next;
        s.timer = frames;
      }

      function syncFields() {
        root.querySelectorAll('[data-dependent]').forEach((group) => {
          const toggle = params.find((input) => input.dataset.param === group.dataset.dependent);
          group.querySelectorAll('input, select').forEach((input) => { input.disabled = !toggle.checked; });
        });
        rows.forEach((row) => {
          const enabled = row.querySelector('[data-hit="enabled"]');
          row.querySelectorAll('input[type="number"]').forEach((input) => {
            input.disabled = enabled.disabled || !enabled.checked;
          });
        });
        const wallOn = params.find((input) => input.dataset.param === 'wallEnabled').checked;
        const mode = params.find((input) => input.dataset.param === 'wallMode').value;
        ['wallVx', 'wallVy', 'wallFrames'].forEach((key) => {
          params.find((input) => input.dataset.param === key).disabled = !wallOn ||
            (key === 'wallFrames' ? mode !== 'splat' : mode !== 'bounce');
        });
      }

      function readNumber(input) {
        if (!input.disabled && !input.checkValidity()) throw new Error(text.invalid);
        const number = Number(input.value);
        if (input.value === '' || !Number.isFinite(number) || number < Number(input.min) || number > Number(input.max)) {
          return Number(input.defaultValue);
        }
        return number;
      }

      function read() {
        const values = {};
        params.forEach((input) => {
          values[input.dataset.param] = input.type === 'checkbox' ? input.checked :
            input.type === 'number' ? readNumber(input) : input.value;
        });
        values.hits = values.comboEnabled ? rows.filter((row) => row.querySelector('[data-hit="enabled"]').checked)
          .map((row) => {
            const hit = Object.fromEntries(Array.from(row.querySelectorAll('input[type="number"]'))
              .map((input) => [input.dataset.hit, readNumber(input)]));
            const radians = hit.angle * Math.PI / 180;
            return { ...hit, vx: hit.speed * Math.cos(radians), vy: hit.speed * Math.sin(radians) };
          }) : [];
        return values;
      }

      function stop(message) {
        running = false;
        cancelAnimationFrame(raf);
        raf = 0;
        previous = 0;
        accumulator = 0;
        button('pause').disabled = true;
        button('play').disabled = !valid;
        button('step').disabled = !valid;
        if (message) status.textContent = message;
      }

      function reset() {
        stop();
        syncFields();
        try {
          p = read();
          valid = true;
          error.hidden = true;
          history.replaceChildren();
          s = { stage: 'ready', frame: 0, x: p.startX, y: p.airEnabled ? p.startY : 0,
            vx: 0, vy: 0, stun: 0, timer: 0, hits: 0, bounces: 0, walls: 0,
            hitAge: 0, comboClock: 0, comboIndex: 0, hangUsed: false,
            attack: null, attackFrames: 0, trail: [], pending: null };
          status.textContent = text.ready;
          button('play').disabled = false;
          button('step').disabled = false;
          draw();
        } catch (failure) {
          valid = false;
          error.textContent = failure.message;
          error.hidden = false;
          button('play').disabled = true;
          button('step').disabled = true;
        }
      }

      function finish() {
        s.vx = 0;
        s.vy = 0;
        s.stun = 0;
        stage('done');
      }

      function wake() {
        if (p.downEnabled && p.wakeFrames > 0) stage('wake', p.wakeFrames);
        else finish();
      }

      function down() {
        s.vx = 0;
        s.vy = 0;
        s.stun = 0;
        if (p.downEnabled && p.downFrames > 0) stage('down', p.downFrames);
        else wake();
      }

      function landed() {
        log(text.landing);
        s.y = 0;
        s.vy = 0;
        if (p.slideEnabled && p.slideFrames > 0) {
          s.vx = p.slideVx;
          stage('slide', p.slideFrames);
        } else down();
      }

      function startMotion() {
        log(text.initialize);
        const next = s.pending;
        // Each hit starts a new trajectory at the current position, replacing
        // the previous velocity rather than adding speed or a fixed height.
        s.vx = next.vx;
        s.vy = next.vy;
        s.hangUsed = false;
        stage(s.y > 0 || s.vy > 0 ? 'airborne' : 'grounded');
        if (s.stage === 'grounded') {
          s.vy = 0;
          if (s.stun === 0) {
            if (p.slideEnabled || p.downEnabled) landed();
            else finish();
          }
        }
      }

      function startReaction() {
        if (s.hits === 1 && p.crumpleEnabled && p.crumpleFrames > 0) stage('crumple', p.crumpleFrames);
        else startMotion();
      }

      function impact(hit) {
        s.hits += 1;
        s.stun = hit.stun;
        s.hitAge = 0;
        s.comboClock = 0;
        s.pending = hit;
        s.attack = { x: s.x - 24, y: s.y + 20, w: 42, h: 32 };
        s.attackFrames = 5;
        log(`${text.hit} #${s.hits}`);
        if (p.stopEnabled && p.stopFrames > 0) stage('hitstop', p.stopFrames);
        else startReaction();
      }

      function clampWall(allowEffect) {
        const right = s.x > WIDTH - HALF || (s.x === WIDTH - HALF && s.vx > 0);
        const left = s.x < HALF || (s.x === HALF && s.vx < 0);
        if (!right && !left) return;
        s.x = right ? WIDTH - HALF : HALF;
        const direction = right ? -1 : 1;
        if (allowEffect && p.wallEnabled && s.walls < p.wallCount) {
          s.walls += 1;
          if (p.wallMode === 'splat') {
            s.vx = 0;
            s.vy = 0;
            log(text.wall_splat);
            if (p.wallFrames > 0) stage('splat', p.wallFrames);
            else if (s.y > 0) stage('airborne');
            else landed();
          } else {
            s.vx = direction * p.wallVx;
            s.vy = p.wallVy;
            s.hangUsed = false;
            log(text.wall_bounce);
            stage(s.y > 0 || s.vy > 0 ? 'airborne' : 'grounded');
          }
        } else {
          s.vx = 0;
          log(text.wall_contact);
        }
      }

      function groundMotion() {
        const direction = Math.sign(s.vx);
        const travelTime = Math.min(DT, Math.abs(s.vx) / p.friction);
        s.x += s.vx * travelTime - direction * p.friction * travelTime * travelTime / 2;
        s.vx = direction * Math.max(0, Math.abs(s.vx) - p.friction * DT);
      }

      function airMotion() {
        let span = DT;
        let apex = false;
        if (p.hangEnabled && p.hangFrames > 0 && !s.hangUsed && s.vy > 0 && s.vy <= p.gravity * DT) {
          span = s.vy / p.gravity;
          apex = true;
        }
        // Solve the ground contact time before integrating. Wall contact is clamped
        // along this step; its unused fraction is discarded by this teaching model.
        const landingTime = (s.vy + Math.sqrt(s.vy * s.vy + 2 * p.gravity * s.y)) / p.gravity;
        const contact = !apex && landingTime <= span;
        if (contact) span = Math.max(0, landingTime);
        s.x += s.vx * span;
        s.y = Math.max(0, s.y + s.vy * span - p.gravity * span * span / 2);
        s.vy -= p.gravity * span;
        const previousWallCount = s.walls;
        clampWall(true);
        // A new wall response replaces this frame's old flight/apex/floor event.
        if (s.walls !== previousWallCount) return;
        if (contact) {
          s.y = 0;
          if (p.bounceEnabled && s.bounces < p.bounceCount) {
            s.bounces += 1;
            s.vy = p.bounceVy;
            s.vx *= p.bounceKeep / 100;
            s.hangUsed = false;
            log(text.ground_bounce);
            stage('airborne');
          } else landed();
        } else if (apex && s.stage === 'airborne') {
          s.vy = 0;
          s.hangUsed = true;
          stage('hang', p.hangFrames);
        }
      }

      function tick() {
        if (s.stage === 'done' || s.frame >= MAX_FRAMES) return;
        s.frame += 1;
        if (s.stage === 'ready') {
          impact({ vx: p.vx, vy: p.airEnabled ? p.vy : 0, stun: p.hitstun });
          return;
        }
        if (s.stage === 'hitstop') {
          s.timer -= 1;
          if (s.timer <= 0) startReaction();
          return;
        }
        s.attackFrames = Math.max(0, s.attackFrames - 1);
        s.stun = Math.max(0, s.stun - 1);
        s.hitAge += 1;
        s.comboClock += 1;
        // Recovery takes precedence over a scheduled follow-up on the same frame.
        if (['airborne', 'hang'].includes(s.stage) && p.techEnabled && s.hitAge >= p.techFrames && s.stun === 0) {
          log(text.tech);
          finish();
          return;
        }
        const next = p.hits[s.comboIndex];
        if (next && s.comboClock >= next.delay) {
          s.comboIndex += 1;
          s.comboClock = 0;
          if (['airborne', 'hang', 'splat'].includes(s.stage) && s.y > 0) {
            impact(next);
            return;
          }
          log(text.missed);
        }
        switch (s.stage) {
          case 'crumple':
            s.timer -= 1;
            if (s.timer <= 0) startMotion();
            break;
          case 'grounded':
            groundMotion();
            clampWall(true);
            if (s.stage === 'grounded' && s.stun === 0) {
              if (p.slideEnabled || p.downEnabled) landed();
              else finish();
            }
            break;
          case 'airborne': airMotion(); break;
          case 'hang':
            s.timer -= 1;
            if (s.timer <= 0) stage('airborne');
            break;
          case 'splat':
            s.timer -= 1;
            if (s.timer <= 0) {
              if (s.y > 0) stage('airborne');
              else landed();
            }
            break;
          case 'slide':
            groundMotion();
            clampWall(false);
            s.timer -= 1;
            if (s.timer <= 0) down();
            break;
          case 'down':
            s.timer -= 1;
            if (s.timer <= 0) wake();
            break;
          case 'wake':
            s.timer -= 1;
            if (s.timer <= 0) finish();
            break;
        }
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 600) s.trail.shift();
      }

      function draw() {
        if (!s) return;
        // Same scale on both axes. Expand the view when a chosen trajectory rises.
        const peak = Math.max(290, s.y + HEIGHT + 40, ...s.trail.map((point) => point.y + HEIGHT + 40));
        const scale = Math.min(1.06, 365 / peak);
        const ox = (canvas.width - WIDTH * scale) / 2;
        const floor = 440;
        const sx = (x) => ox + x * scale;
        const sy = (y) => floor - y * scale;
        ctx.fillStyle = '#fbfaf7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#202c36';
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText(figureStages[s.stage], 24, 34);
        ctx.font = '18px Arial, sans-serif';
        ctx.fillText(`F ${s.frame}   |   ${s.timer > 0 ? `WAIT ${s.timer}` : `HITS ${s.hits}`}`, 24, 61);
        ctx.fillText('Illustrative · 60 Hz', 732, 34);
        ctx.fillStyle = '#56636b';
        ctx.fillRect(sx(0), floor, WIDTH * scale, 8);
        ctx.fillRect(sx(0) - 6, 85, 6, floor - 85);
        ctx.fillRect(sx(WIDTH), 85, 6, floor - 85);
        ctx.strokeStyle = '#8494a0';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        s.trail.forEach((point, index) => {
          if (index === 0) ctx.moveTo(sx(point.x), sy(point.y));
          else ctx.lineTo(sx(point.x), sy(point.y));
        });
        ctx.stroke();
        ctx.setLineDash([]);
        const prone = ['slide', 'down'].includes(s.stage);
        const w = prone ? HEIGHT : HALF * 2;
        const h = prone ? HALF * 2 : HEIGHT;
        const bodyLeft = Math.max(0, Math.min(WIDTH - w, s.x - w / 2));
        const box = (x, y, width, height, fill, stroke, dashed = false) => {
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2;
          ctx.setLineDash(dashed ? [5, 4] : []);
          ctx.fillRect(sx(x), sy(y + height), width * scale, height * scale);
          ctx.strokeRect(sx(x), sy(y + height), width * scale, height * scale);
          ctx.setLineDash([]);
        };
        box(Math.max(0, p.startX - 85), 0, 36, 72, '#edf0f2', '#687681', true);
        box(bodyLeft, s.y, w, h, '#e0eef5', '#28617c');
        box(Math.max(0, Math.min(WIDTH - 26, s.x - 13)), s.y, 26, prone ? 28 : 58, 'rgba(0,0,0,0)', '#687681', true);
        if (s.stage === 'ready' || s.attackFrames > 0) {
          const attack = s.attack || { x: s.x - 24, y: s.y + 20, w: 42, h: 32 };
          box(attack.x, attack.y, attack.w, attack.h, '#c9634930', '#b04d35');
        }
        ctx.fillStyle = '#202c36';
        ctx.font = '17px Arial, sans-serif';
        ctx.fillText('0', sx(0), floor + 28);
        ctx.fillText('800 units', sx(WIDTH) - 78, floor + 28);
        const legends = [[24, '#28617c', 'Hurtbox'], [220, '#b04d35', 'Hitbox'], [395, '#687681', 'Pushbox (dashed)']];
        legends.forEach(([x, color, label]) => {
          ctx.strokeStyle = color;
          ctx.setLineDash(x === 395 ? [4, 3] : []);
          ctx.strokeRect(x, 498, 24, 18);
          ctx.setLineDash([]);
          ctx.fillText(label, x + 34, 513);
        });
        const values = {
          stage: text.stages[s.stage], frame: `${s.frame} / ${(s.frame / 60).toFixed(2)} s`,
          position: `${s.x.toFixed(1)} / ${s.y.toFixed(1)}`,
          velocity: `${s.vx.toFixed(1)} / ${s.vy.toFixed(1)}`,
          stun: String(s.stun), hits: `${s.hits} / ${s.bounces} / ${s.walls}`
        };
        root.querySelectorAll('[data-readout]').forEach((element) => {
          element.textContent = values[element.dataset.readout];
        });
      }

      function onFrame(now) {
        if (!running) return;
        try {
          if (previous) accumulator += Math.min(.1, (now - previous) / 1000) * Number(speed.value);
          previous = now;
          while (accumulator >= DT && s.stage !== 'done' && s.frame < MAX_FRAMES) {
            tick();
            accumulator -= DT;
          }
          draw();
          if (s.stage === 'done' || s.frame >= MAX_FRAMES) stop(s.stage === 'done' ? text.complete : text.limit);
          else raf = requestAnimationFrame(onFrame);
        } catch (failure) {
          stop(text.failed);
          error.textContent = text.failed;
          error.hidden = false;
        }
      }

      controls.disabled = false;
      root.addEventListener('input', (event) => {
        if (event.target.matches('[data-param], [data-hit]')) {
          preset.value = 'custom';
          reset();
        }
      });
      preset.addEventListener('change', () => {
        const chosen = { ...defaults, ...presets[preset.value] };
        params.forEach((input) => {
          if (input.type === 'checkbox') input.checked = Boolean(chosen[input.dataset.param]);
          else input.value = chosen[input.dataset.param];
        });
        rows.forEach((row) => row.querySelectorAll('input').forEach((input) => {
          if (input.type === 'checkbox') input.checked = input.defaultChecked;
          else input.value = input.defaultValue;
        }));
        reset();
      });
      button('play').addEventListener('click', () => {
        if (!valid) return;
        if (s.stage === 'done' || s.frame >= MAX_FRAMES) reset();
        running = true;
        button('play').disabled = true;
        button('pause').disabled = false;
        button('step').disabled = true;
        status.textContent = text.playing;
        raf = requestAnimationFrame(onFrame);
      });
      button('pause').addEventListener('click', () => stop(text.paused));
      button('reset').addEventListener('click', reset);
      button('step').addEventListener('click', () => {
        if (!valid) return;
        stop();
        tick();
        draw();
        status.textContent = s.stage === 'done' ? text.complete : s.frame >= MAX_FRAMES ? text.limit : text.stepped;
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && running) stop(text.background);
      });
      window.addEventListener('pagehide', () => stop(text.background));
      reset();
    } catch (failure) {
      const controls = root.querySelector('[data-role="controls"]');
      if (controls) controls.disabled = true;
      error.textContent = text ? text.failed : status.textContent;
      error.hidden = false;
    }
  });
})();
