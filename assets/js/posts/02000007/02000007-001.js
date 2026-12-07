(() => {
  'use strict';

  const WIDTH = 640;
  const HEIGHT = 360;
  const FRAMES = 100;
  const FRAME_MS = 50;
  const DURATION_MS = FRAMES * FRAME_MS;
  const COLORS = {
    background: '#fbfaf6', ink: '#263341', blue: '#27678b',
    auxiliary: '#82909a', cannon: '#dce2e4', ground: '#e8e6de', hatch: '#c1c6c5'
  };
  const PARAMETERS = [
    ['speed', 1, ' m/s'], ['angle', 0, '°'], ['height', 1, ' m'], ['gravity', 2, ' m/s²']
  ];
  const format = (value, digits = 2) => value.toFixed(digits);

  function makeModel(p) {
    const radians = p.angle * Math.PI / 180;
    const vx = p.speed * Math.cos(radians);
    const vy = p.speed * Math.sin(radians);
    const flight = (vy + Math.sqrt(vy * vy + 2 * p.gravity * p.height)) / p.gravity;
    const range = vx * flight;
    const peak = p.height + vy * vy / (2 * p.gravity);
    const scale = Math.min(460 / range, 190 / peak);
    return Object.freeze({ ...p, radians, vx, vy, flight, range, peak, scale });
  }

  function physicalTime(model, frame) {
    if (frame < 10) return 0;
    if (frame >= 90) return model.flight;
    return model.flight * (frame - 10) / 79;
  }

  function positionAt(model, time) {
    const t = Math.max(0, Math.min(model.flight, time));
    return {
      x: model.vx * t,
      y: t >= model.flight ? 0 : Math.max(0, model.height + model.vy * t - .5 * model.gravity * t * t)
    };
  }

  function tickStep(extent, target) {
    const raw = extent / target;
    const power = Math.pow(10, Math.floor(Math.log10(raw)));
    const ratio = raw / power;
    return (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10) * power;
  }

  function tickLabel(value, step) {
    return value.toFixed(Math.max(0, -Math.floor(Math.log10(step))));
  }

  // Both preview and GIF export call this function with the same model and frame index.
  function drawFrame(ctx, model, frame) {
    const ox = 112, oy = 300;
    const px = x => ox + x * model.scale;
    const py = y => oy - y * model.scale;
    const time = physicalTime(model, frame);
    const position = positionAt(model, time);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.textBaseline = 'alphabetic';

    function line(x1, y1, x2, y2, color, width = 1, dash = []) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
    }

    function label(text, x, y, align = 'left', size = 13) {
      ctx.fillStyle = COLORS.ink;
      ctx.textAlign = align;
      ctx.font = size + 'px Arial, sans-serif';
      ctx.fillText(text, x, y);
    }

    function arrow(x1, y1, x2, y2) {
      line(x1, y1, x2, y2, COLORS.ink, 1.4);
      const angle = Math.atan2(y2 - y1, x2 - x1);
      line(x2, y2, x2 - 6 * Math.cos(angle - .45), y2 - 6 * Math.sin(angle - .45), COLORS.ink, 1.4);
      line(x2, y2, x2 - 6 * Math.cos(angle + .45), y2 - 6 * Math.sin(angle + .45), COLORS.ink, 1.4);
    }

    label('v₀ = ' + format(model.speed, 1) + ' m/s', 24, 26);
    label('θ = ' + format(model.angle, 0) + '°', 207, 26);
    label('h = ' + format(model.height, 1) + ' m', 326, 26);
    label('g = ' + format(model.gravity) + ' m/s²', 466, 26);
    line(24, 48, 49, 48, COLORS.blue, 2, [5, 4]);
    label('Path', 57, 52);
    ctx.fillStyle = COLORS.blue;
    ctx.beginPath(); ctx.arc(119, 48, 4, 0, Math.PI * 2); ctx.fill();
    label('Projectile', 131, 52);
    label('Physical time  t = ' + format(time) + ' s', 612, 52, 'right');

    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(ox, oy, 498, 12);
    for (let x = ox + 8; x < 610; x += 14) line(x, oy + 4, x - 5, oy + 10, COLORS.hatch, .7);
    arrow(ox, oy, 612, oy);
    arrow(ox, oy, ox, 81);
    label('y (m)', ox, 73, 'center', 14);
    label('x (m)', 611, 345, 'right', 14);
    label('Ground', 461, 345, 'left', 12);
    label('0', ox - 9, oy + 21, 'right', 12);
    const xStep = tickStep(474 / model.scale, 5);
    const yStep = tickStep(192 / model.scale, 4);
    for (let x = xStep; x <= 474 / model.scale; x += xStep) {
      line(px(x), oy, px(x), oy + 5, COLORS.ink);
      label(tickLabel(x, xStep), px(x), oy + 25, 'center', 12);
    }
    for (let y = yStep; y <= 192 / model.scale; y += yStep) {
      line(ox - 4, py(y), ox, py(y), COLORS.ink);
      label(tickLabel(y, yStep), ox - 9, py(y) + 4, 'right', 12);
    }

    // The cannon is a symbol; the barrel lip is exactly at the physical point (0,h).
    const muzzleY = py(model.height);
    const c = Math.cos(model.radians), s = Math.sin(model.radians);
    const rearX = ox - 29 * c, rearY = muzzleY + 29 * s;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.fillStyle = COLORS.cannon;
    ctx.beginPath();
    ctx.moveTo(rearX - 11, rearY + 12); ctx.lineTo(rearX + 13, rearY + 12);
    ctx.lineTo(rearX + 2, rearY + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(rearX, rearY + 11, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    line(rearX - 4, rearY + 11, rearX + 4, rearY + 11, COLORS.ink);
    line(rearX, rearY + 7, rearX, rearY + 15, COLORS.ink);
    ctx.beginPath();
    ctx.moveTo(ox - 4 * s, muzzleY - 4 * c); ctx.lineTo(ox + 4 * s, muzzleY + 4 * c);
    ctx.lineTo(rearX + 6 * s, rearY + 6 * c); ctx.lineTo(rearX - 6 * s, rearY - 6 * c);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    line(ox - 5 * s, muzzleY - 5 * c, ox + 5 * s, muzzleY + 5 * c, COLORS.ink, 2.5);

    // An exact quadratic segment for constant acceleration, ending at the current position.
    if (time > 0) {
      ctx.beginPath(); ctx.moveTo(ox, muzzleY);
      ctx.quadraticCurveTo(px(model.vx * time / 2), py(model.height + model.vy * time / 2), px(position.x), py(position.y));
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = COLORS.blue;
    ctx.beginPath(); ctx.arc(px(position.x), py(position.y), 4.5, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
  }

  function makePalette() {
    const background = [251, 250, 246];
    const palette = [];
    for (const color of [...Object.values(COLORS), '#ffffff']) {
      const value = parseInt(color.slice(1), 16);
      const rgb = [value >> 16, (value >> 8) & 255, value & 255];
      for (let i = 0; i < 32; i++) {
        const channels = rgb.map((v, channel) => Math.round(background[channel] + (v - background[channel]) * i / 31));
        palette.push((channels[0] << 16) | (channels[1] << 8) | channels[2]);
      }
    }
    return palette;
  }

  function indexPixels(rgba, palette, cache) {
    const pixels = new Uint8Array(WIDTH * HEIGHT);
    for (let i = 0, j = 0; i < rgba.length; i += 4, j++) {
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
      const key = (r << 16) | (g << 8) | b;
      let nearest = cache.get(key);
      if (nearest === undefined) {
        let minimum = Infinity;
        for (let k = 0; k < palette.length; k++) {
          const color = palette[k];
          const dr = r - (color >> 16), dg = g - ((color >> 8) & 255), db = b - (color & 255);
          const distance = dr * dr + dg * dg + db * db;
          if (distance < minimum) { minimum = distance; nearest = k; }
          if (distance === 0) break;
        }
        cache.set(key, nearest);
      }
      pixels[j] = nearest;
    }
    return pixels;
  }

  function initialize(root) {
    if (root.dataset.initialized) return;
    root.dataset.initialized = 'true';
    const get = role => root.querySelector('[data-role="' + role + '"]');
    const messages = JSON.parse(root.dataset.messages);
    const text = (key, values = {}) => messages[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
    const context = get('canvas').getContext('2d', { alpha: false });
    if (!context) {
      get('status').textContent = text('canvas_failed');
      return;
    }
    let model;
    let playing = false;
    let exporting = false;
    let elapsed = 0;
    let startedAt = 0;
    let lastFrame = -1;
    let animationId = 0;
    let downloadUrl = null;
    let cancelExport = false;

    function readParameters() {
      const p = {};
      for (const [name] of PARAMETERS) {
        const input = get(name);
        p[name] = Number(input.value);
        if (!Number.isFinite(p[name]) || p[name] < Number(input.min) || p[name] > Number(input.max)) {
          throw new Error(text('range_error', { name: text(name) }));
        }
      }
      return p;
    }

    function updateControls() {
      get('parameters').disabled = exporting;
      get('play').disabled = exporting || playing;
      get('pause').disabled = exporting || !playing;
      get('replay').disabled = exporting;
      get('export').disabled = exporting;
      get('loop').disabled = exporting;
    }

    function clearError() {
      get('error').textContent = '';
      get('error').hidden = true;
    }

    function showError(error) {
      get('error').textContent = text('operation_failed', { error: error instanceof Error ? error.message : String(error) });
      get('error').hidden = false;
    }

    function discardResult() {
      get('result').hidden = true;
      get('result-preview').replaceChildren();
      get('download').replaceChildren();
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = null;
    }

    function pausePreview() {
      if (playing) elapsed = Math.min(DURATION_MS, performance.now() - startedAt);
      playing = false;
      cancelAnimationFrame(animationId);
      updateControls();
    }

    function animate(now) {
      if (!playing) return;
      elapsed = now - startedAt;
      if (elapsed >= DURATION_MS) {
        if (get('loop').checked) {
          elapsed %= DURATION_MS;
          startedAt = now - elapsed;
        } else {
          elapsed = DURATION_MS;
          playing = false;
        }
      }
      const frame = Math.min(FRAMES - 1, Math.floor(elapsed / FRAME_MS));
      if (frame !== lastFrame) {
        drawFrame(context, model, frame);
        lastFrame = frame;
      }
      if (playing) animationId = requestAnimationFrame(animate);
      else {
        get('status').textContent = text('ended');
        updateControls();
      }
    }

    function playPreview(restart = false) {
      if (exporting || (playing && !restart)) return;
      cancelAnimationFrame(animationId);
      if (restart || elapsed >= DURATION_MS) elapsed = 0;
      playing = true;
      startedAt = performance.now() - elapsed;
      get('status').textContent = text('playing');
      updateControls();
      animationId = requestAnimationFrame(animate);
    }

    function refreshParameters() {
      if (exporting) return;
      pausePreview();
      clearError();
      discardResult();
      elapsed = 0;
      lastFrame = 0;
      get('progress').hidden = true;
      try {
        model = makeModel(readParameters());
        for (const [name, digits, unit] of PARAMETERS) {
          get(name + '-value').value = format(model[name], digits) + unit;
          get(name).setAttribute('aria-valuetext', format(model[name], digits) + unit);
        }
        get('summary').textContent = text('summary', {
          flight: format(model.flight, 3), range: format(model.range, 3), peak: format(model.peak, 3)
        });
        get('mapping').textContent = text('mapping', { flight: format(model.flight, 3) });
        drawFrame(context, model, 0);
        get('status').textContent = text('ready');
      } catch (error) {
        showError(error);
      }
    }

    async function exportGif() {
      if (exporting) return;
      pausePreview();
      exporting = true;
      cancelExport = false;
      updateControls();
      clearError();
      discardResult();
      const progress = get('progress');
      progress.value = 0;
      progress.hidden = false;
      get('status').textContent = text('preparing');
      try {
        if (typeof window.GifWriter !== 'function' || typeof window.GifReader !== 'function') {
          throw new Error(text('library_failed'));
        }
        const snapshot = makeModel(readParameters());
        const surface = document.createElement('canvas');
        surface.width = WIDTH;
        surface.height = HEIGHT;
        const ctx = surface.getContext('2d', { alpha: false, willReadFrequently: true });
        if (!ctx) throw new Error(text('export_canvas_failed'));
        const palette = makePalette();
        const cache = new Map();
        let buffer = new Uint8Array(2 * 1024 * 1024);
        const writer = new window.GifWriter(buffer, WIDTH, HEIGHT, { palette, loop: 0 });
        const yieldToPage = () => new Promise(resolve => setTimeout(resolve, 0));
        await yieldToPage();
        for (let frame = 0; frame < FRAMES; frame++) {
          if (cancelExport) throw new Error(text('canceled'));
          drawFrame(ctx, snapshot, frame);
          const pixels = indexPixels(ctx.getImageData(0, 0, WIDTH, HEIGHT).data, palette, cache);
          // Reserve more than a full 12-bit LZW payload plus GIF block overhead.
          const reserve = writer.getOutputBufferPosition() + WIDTH * HEIGHT * 2 + 4096;
          if (reserve > buffer.length) {
            const larger = new Uint8Array(Math.max(buffer.length * 2, reserve));
            larger.set(buffer);
            buffer = larger;
            writer.setOutputBuffer(buffer);
          }
          writer.addFrame(0, 0, WIDTH, HEIGHT, pixels, { delay: FRAME_MS / 10, disposal: 1 });
          progress.value = frame + 1;
          get('status').textContent = text('encoding', {
            frame: frame + 1, frames: FRAMES, percent: Math.round((frame + 1) / FRAMES * 100)
          });
          await yieldToPage();
        }
        if (cancelExport) throw new Error(text('canceled'));
        const length = writer.end();
        if (length > buffer.length) throw new Error(text('buffer_failed'));
        const bytes = buffer.slice(0, length);
        const reader = new window.GifReader(bytes);
        if (reader.width !== WIDTH || reader.height !== HEIGHT || reader.numFrames() !== FRAMES || reader.loopCount() !== 0) {
          throw new Error(text('metadata_failed'));
        }
        for (let i = 0; i < FRAMES; i++) {
          if (reader.frameInfo(i).delay !== FRAME_MS / 10) throw new Error(text('delay_failed'));
        }
        const blob = new Blob([bytes], { type: 'image/gif' });
        downloadUrl = URL.createObjectURL(blob);
        const preview = new Image(WIDTH, HEIGHT);
        preview.className = 'projectile-demo__export-image';
        preview.alt = text('export_alt');
        preview.src = downloadUrl;
        await preview.decode();
        if (cancelExport) throw new Error(text('canceled'));
        // This is an export preview of the existing numbered figure, not a new article figure.
        const description = document.createElement('p');
        description.className = 'projectile-demo__summary';
        description.textContent = text('export_description', {
          speed: format(snapshot.speed, 1), angle: snapshot.angle, height: format(snapshot.height, 1),
          gravity: format(snapshot.gravity), flight: format(snapshot.flight, 3)
        });
        get('result-preview').replaceChildren(preview, description);
        const download = document.createElement('a');
        download.className = 'projectile-demo__download';
        download.download = 'projectile.gif';
        download.href = downloadUrl;
        download.textContent = text('download');
        get('download').replaceChildren(download);
        get('result').hidden = false;
        get('status').textContent = text('complete', { size: format(blob.size / 1024, 1) });
      } catch (error) {
        discardResult();
        get('status').textContent = text('export_failed');
        showError(error);
      } finally {
        exporting = false;
        updateControls();
      }
    }

    get('play').addEventListener('click', () => playPreview());
    get('pause').addEventListener('click', () => {
      pausePreview();
      get('status').textContent = text('paused');
    });
    get('replay').addEventListener('click', () => playPreview(true));
    get('export').addEventListener('click', exportGif);
    for (const [name] of PARAMETERS) get(name).addEventListener('input', refreshParameters);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing) {
        pausePreview();
        get('status').textContent = text('background_paused');
      }
    });
    window.addEventListener('pagehide', () => {
      pausePreview();
      cancelExport = true;
      discardResult();
      get('status').textContent = text('page_paused');
    });
    refreshParameters();
  }

  document.querySelectorAll('[data-projectile-demo]').forEach(root => {
    try { initialize(root); }
    catch (error) {
      const status = root.querySelector('[data-role="status"]');
      status.textContent = root.dataset.initError + error.message;
    }
  });
})();
