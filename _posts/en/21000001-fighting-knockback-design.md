---
lang: en
translation_key: "21000001"
title: Knockback and Launch Design in Traditional 2D Fighting Games
date: 2026-12-07 00:00:00 +0800
categories: [Study Notes, Game Mechanics]
tags: [Fighting Games, Game Design, Knockback, Launch, State Machines]
description: Grounded knockback, launch, knockdown, and bounces, with game examples and a staged implementation for hit detection, motion, collisions, and recovery.
toc: true
math: true
---

Knockback and launch determine where a fighter moves after taking a hit, when they regain control, and which attacks can follow. Visual motion and combat rules work together. M.U.G.E.N, for example, provides separate settings for hitstop, ground slide time, hit time, and initial velocity.[^mugen-cns]

This article covers movement and hit reactions on a two-dimensional plane in traditional fighting games. It starts with common reactions, compares game-specific mechanics, and then develops an implementation. The game examples use official sources reviewed on **December 7, 2026**. Conditions vary by move, character, and version; the implementation and numbers below are teaching examples.

The diagrams use rectangles for fighters, attack areas, and stage boundaries. A **hitbox** marks where an attack can connect, a **hurtbox** marks where a fighter can be hit, and a **pushbox** defines how fighters occupy space. Colors, line styles, and labels distinguish their roles.

## 1. Movement, Stun, and Follow-ups

Separate three questions: **Where does the fighter move? When does control return? Which follow-up attacks can connect?**

| Concept | Meaning | What to look for |
| --- | --- | --- |
| Hitstop | Brief freeze on contact for impact feedback | The hit connects, combat motion freezes, and the reaction then continues |
| Hitstun | Time or state restricting normal actions after a hit | Movement can end while the fighter is still unable to act |
| Blockstun | Time or state restricting normal actions after a block | A successful block still has a recovery period |
| Knockback and launch | Displacement after a hit; launch specifically sends the fighter airborne here | Two reactions of equal duration can end in different positions |
| Juggle | A follow-up that hits an opponent in airborne hitstun | An airborne fighter can fall outside a particular move's juggle rules |

These settings can be configured separately. M.U.G.E.N distinguishes ground and air velocities, hit times, and eligible target states. Universal Fighting Engine (UFE) exposes hitstun, blockstun, and force as separate settings.[^mugen-hitdef][^ufe]

Hitstop freezes the action at the moment a hit connects. The implementation determines what else pauses. M.U.G.E.N can assign different pause times to attacker and defender, and its global pause controller can handle the background separately.[^mugen-hitdef]

Suppose both fighters freeze for six frames, then the defender moves back for 12 frames while hitstun lasts 18. For the last six frames, the defender stays still and remains in hitstun. A combo also depends on whether the attacker finishes the move's **recovery** in time to follow up.[^ufe]

## 2. Common Hit Reactions

Reactions can be combined: a blowback can lead to a wall bounce and then a knockdown. M.U.G.E.N's hit parameters and the recovery rules in *The King of Fighters XV* illustrate how ground, air, downed, and recovery states can be handled separately.[^mugen-hitdef][^kof]

| Reaction | Motion or pose | Design choices | Example |
| --- | --- | --- | --- |
| Grounded knockback | Recoil along the floor while standing or crouching | Distance, deceleration, stun, wall response | A jab pushes a standing target back slightly |
| Launcher / airborne hitstun | Rise and fall after leaving the floor | Starting height, vertical speed, juggle and recovery rules | An uppercut sets up a follow-up |
| Blowback | Low-angle or nearly horizontal launch | Horizontal speed, descent, wall response | A heavy hit sends the target toward the corner |
| Knockdown | Loss of standing posture, then a downed state | Tech options, down time, wake-up | A sweep sends a target down quickly |
| Crumple | Stagger or kneel before falling | Follow-up window and transition to another hit state | A second attack connects as the target buckles |
| Spike / ground slam | A downward hit on an airborne target | Downward speed and floor response | An aerial slam drives the target to the ground |
| Ground slide | Movement continues along the floor after landing | Duration, follow-up rules, recovery | A diagonal slam sends the target sliding |
| Ground bounce | Upward rebound on landing | Rebound speed, count, juggle window | A slam bounces the target back into reach |
| Wall bounce | Rebound back toward center stage | Direction, speed, count, next state | Blowback returns the target toward the attacker |
| Wall splat | A brief hold or slide at the wall | Hold time, follow-ups, knockdown or wall break | The attacker follows up at the wall |

### Grounded knockback: distance and timing

Decide whether an attack should leave the fighters close or force the attacker to approach again. Two attacks might both cause 18 frames of hitstun, but one pushes 20 units and the other 80. A follow-up can be fast enough in both cases and still miss at the longer distance. Configure pushback on block separately; UFE and M.U.G.E.N distinguish hit and block reactions.[^ufe][^mugen-cns]

### Launch and blowback: height and distance

More upward velocity and less horizontal velocity create a high, short launch suited to a nearby follow-up. More horizontal velocity can send the opponent far enough to force a chase. Recovery permissions are a separate choice. In M.U.G.E.N, hitting a falling target and recovering from a fall are governed by their own rules.[^mugen-hitdef]

### Knockdown, crumple, and sliding

A **tech** is an action that recovers early or changes how a fighter lands. The KOF XV manual distinguishes attacks that allow recovery from those that prevent it, and notes that certain moves can hit a downed target.[^kof] In the scheme here, *soft knockdown* allows a configured tech and *hard knockdown* (HKD) restricts it. Specific games set their own wake-up options.

For crumple, define when the follow-up window ends and whether the next hit resolves as grounded or airborne. A slide instead defines movement after ground contact. An **off-the-ground attack** (OTG) is a separate permission to hit a downed target.[^mugen-hitdef]

### Wall bounce, wall splat, and ground bounce

Wall bounce reverses horizontal motion. Wall splat starts a brief hold or slide at the wall. Ground bounce applies a fresh upward speed at floor contact. Give each reaction its own trigger and follow-up rules. A once-per-combo bounce, for example, needs a counter that lasts for the entire combo.

## 3. Special Reactions in Five Games

### Street Fighter 6: resource state at the wall

A blocked Drive Impact (DI) near the corner can cause a wall splat. When a fighter in Burnout is driven into the wall by DI, the result can be stun. The defender's Drive Gauge state helps select the wall reaction. In a similar design, pass that resource state into the boundary rule and treat wall stun separately from ordinary hitstun.[^sf6-drive][^sf6-burnout]

### The King of Fighters XV: different grounded and aerial Blow Back rules

Pressing heavy punch and heavy kick together performs Blow Back. The grounded version hitting a grounded target sends the defender toward the opposite edge and leaves a crumple that can be followed up. The aerial version has a different displacement and allows follow-ups on a counter hit. This is an example of one input sharing a move concept while using distinct motion, end states, and follow-up rules.[^kof][^kof-jp]

### Guilty Gear -Strive-: wall break changes the stage

A qualifying corner attack can break the wall, launch the defender into the next area, deal extra damage, and give the attacker a temporary benefit. Psych Burst uses a launch for the opposite purpose: interrupting the opponent's combo. Wall break needs repositioning and recovery rules after the transition; Burst needs activation, resource, and spacing rules.[^ggst]

### Killer Instinct: Flipout ends a juggle

Season 3 introduced Flipout: certain hits on airborne targets leave them landing on their feet instead of continuing the juggle or falling into knockdown. Patch 3.1 standardized fall behavior and fixed an extra locked frame on landing. The first actionable frame matters: subsequent pressure is a new interaction once the defender can act.[^ki-season3][^ki-31]

### Mortal Kombat 11: armor break selects a reaction

The May 26, 2020 update added armor-break instruction to the Breakaway tutorial and documented alternate hit reactions on armor break. Scorpion's Flip Kick gained an armor-break reaction. Noob Saibot's Dark Push could also change its reaction and allow a cancel on a successful break. In a similar system, resolve armor and armor break before choosing between the ordinary and special reactions.[^mk11-aftermath]

## 4. Six Stages of a Hit Reaction

This design separates responsibilities that public engines expose through pause, velocity, state, and recovery settings. Several can run on the same logic frame.[^mugen-cns][^ufe]

| Stage | When it applies | Result |
| --- | --- | --- |
| 1. Contact and hit resolution | Required | Hit event, damage, reaction type, direction |
| 2. Hitstop | Optional; can be zero frames | Pause timer, feedback, pending reaction |
| 3. Reaction initialization | Required | Ground or air state, starting velocity, stun and tech rules |
| 4. Motion and state update | Required, with optional movement | Position, velocity, pose, timers, juggle state |
| 5. Boundary response | On floor or wall contact | Valid position and any bounce, splat, slide, or knockdown |
| 6. Recovery and exit | Required; specific recovery sequence is optional | Control, collision properties, cleanup |

![A flow diagram separates required hit resolution, initialization, updates, and recovery from optional effects and from boundary handling on contact.]({{ '/assets/img/posts/21000001/21000001-011.svg' | relative_url }})

_**Figure 1. Required processing and optional reactions.** Blue solid boxes are required responsibilities, yellow dashed boxes are optional effects, and gray solid boxes handle boundaries when contact occurs. Solid arrows show the main sequence; dashed arrows show optional branches and return paths. A juggle returns to hit resolution, and a bounce returns to motion._

### Stage 1: Contact and hit resolution

Check hitbox–hurtbox overlap against block, invulnerability, armor, and target eligibility. Record the attacker, target, move and hit index, hit type, direction, and the target's previous ground or air state. Apply damage and resource changes once.[^mugen-hitdef] If one active box overlaps for three frames, keep a record of targets already hit by that attack segment. A multi-hit attack can use separate hit indices or explicit repeat-hit rules. Snapshot the direction on impact, with any move-specific override, so a later side switch leaves the current recoil intact.

### Stage 2: Hitstop and feedback

Treat hitstop as a pause layer over a resolved hit and pending reaction. In the rectangle example both fighters pause for six frames. Motion, hitstun countdown, and ordinary animation progress freeze; input capture and the hitstop countdown continue. Choose whether to freeze the entire combat scene or only the participants, and state which timers include hitstop. M.U.G.E.N's timing conventions offer an example.[^mugen-cns][^mugen-hitdef]

### Stage 3: Hit state and initial motion

When hitstop ends, apply the pending velocity and enter the selected reaction state.

| Data group | Example fields | Purpose |
| --- | --- | --- |
| Initial motion | `velocity_x`, `velocity_y`, `gravity`, `ground_deceleration` | Launch or ground recoil |
| Timing and recovery | `hitstop_frames`, `hitstun_frames`, `air_tech_allowed`, `untech_frames` | Pause, loss of control, and the delay before a tech |
| Boundary results | `wall_response`, `floor_response`, `bounce_velocity` | Splat or bounce after contact |
| Combo bookkeeping | `wall_bounces_used`, `ground_bounces_used`, `juggle_budget` | Usage limits across the combo |
| Hit and presentation | `attack_instance_id`, `hit_index`, `reaction_animation` | Deduplication and pose selection |

**Untechable time** is the period before a tech is allowed. It can expire while the fighter is still falling. An attack that always disables air tech can use an explicit permission flag. This example replaces velocity on a new hit; moves intended to stack motion can opt in. UFE offers settings for clearing existing horizontal and vertical force.[^ufe]

### Stage 4: Movement, rise, and fall

Use a fixed timestep. Here there are 60 logic frames per second, with right and up positive and positions in arbitrary units. Under constant gravity and constant horizontal velocity:

$$
x_{n+1}=x_n+v_{x,n}\Delta t
$$

$$
y_{n+1}=y_n+v_{y,n}\Delta t-\frac12 g(\Delta t)^2,
\qquad v_{y,n+1}=v_{y,n}-g\Delta t.
$$

Here $\Delta t=1/60$ seconds and $g>0$ is the magnitude of gravity. Collision can interrupt the trajectory. On the ground, decelerate toward zero and clamp before the velocity can reverse. At 240 units/s with 1,200 units/s² deceleration, recoil stops after 0.2 seconds and 24 units; any remaining stun continues.

Rise, apex, and fall can share one combat state while using different poses. Add an explicit hang-time rule to hold the apex. Let logic control displacement and animation control pose, with an explicit handoff when a scripted sequence takes over position.

### Stage 5: Floor, wall, and new hit events

Check ground contact and stage bounds every step. For fast motion, sweep along the path and find first contact. On the floor, correct position and choose between a bounce, slide, knockdown, or landing recovery. At a wall, clamp position and choose between stopping, bouncing, or holding a splat. Define whether bounds follow the stage or an explicitly configured camera edge. UFE exposes a camera-edge bounce option.[^ufe]

Choose a stable event order for hits and contacts on the same frame. One approach is to resolve hits, advance unpaused motion, then handle boundaries. At the corner, some of the intended spacing can instead push the attacker back, as in M.U.G.E.N's Corner Push.[^mugen-hitdef]

### Stage 6: Recovery, tech, and exit

Define when the fighter can tech, block, move, attack, or be hit while downed. A launch that allows air tech can accept the input when the relevant timer expires. A knockdown with air tech disabled proceeds to the floor and into wake-up. Return control on the intended first actionable frame. Clear velocity overrides and pause data when a reaction ends; clear combo-wide bounce counts when the combo ends.

### Interactive rectangle demonstration

Figure 2 includes presets for standing hit, launch, ground bounce, juggle, wall bounce, wall splat, and crumple with slide. Optional effects can be enabled separately. Time is in logic frames, velocity in units/s, and acceleration in units/s². The floor is at zero and the stage is 800 units wide. Editing a parameter resets the demo; changing playback speed affects viewing only.

{% include posts/21000001/21000001-001.html id="knockback-stage-demo" figure="2" %}

The air-motion option sets the first hit's height and vertical speed. A wall bounce can send the target airborne later. The ground-bounce preset starts at height 180, spikes down at −540 units/s, then rebounds at 420 units/s into a juggle-eligible state. Rebound speed and gravity set the height.

Hang time holds both position components while hitstun and juggle intervals keep counting. Bounce limits apply across the whole run. With air tech enabled, the demo performs it once both the untechable timer and hitstun expire, then stops on the first actionable frame. With air tech off, airborne hitstun continues to landing.

Each enabled row in the Juggle table sets a follow-up delay, speed, angle, and hitstun. Angles are 0° right, 90° up, ±180° left, and −90° down. Delays start at the initial hit or prior attempt, count hang time, and exclude hitstop. The two default follow-ups wait 30 and 38 frames and relaunch at 400 units/s and 65°, then 320 units/s and 35°.

A valid follow-up resets hitstun immediately. When hitstop ends, the new velocity replaces the old one: $v_x=V\cos\theta$ and $v_y=V\sin\theta$, where $V$ is launch speed and $\theta$ is converted to radians. Motion starts from the hit position. For an uninterrupted upward launch, the additional rise is $(V\sin\theta)^2/(2g)$. A downward angle can set up a ground bounce.

The demo places the follow-up at the target and checks airborne eligibility. Range, attacker movement, recovery, and pushbox resolution are outside this example. A miss is logged before proceeding to the next row. The demo checks air tech, follow-ups, motion, and boundaries in that order. Floor contact checks bounce before slide, knockdown, and wake-up. It solves floor-contact time within a fixed step and drops the rest of a step after wall contact. It stops when control returns or at a 60-second simulation limit.

## 5. Turning Hit Settings into Movement Code

Set velocity to start the reaction, update it each logic frame, handle contact, and let the state machine decide recovery. M.U.G.E.N's `ground.velocity` and `air.velocity` provide separate starting velocities.[^mugen-hitdef] The examples below use plain JavaScript and illustrate the core motion logic.

### Set velocity once, then update it

For speed $s$, launch angle $\theta$, and direction $d\in\{-1,1\}$:

$$
v_x=d\,s\cos\theta,\qquad v_y=s\sin\theta.
$$

Use $d=1$ for right and $d=-1$ for left. The angle is measured from horizontal, with positive angles up. At 500 units/s and about 53.13°, the components are about 300 and 400 units/s.

```javascript
// Call once during hit resolution; capture direction on impact.
function makeKnockback(speed, angleDegrees, direction) {
  const radians = angleDegrees * Math.PI / 180;
  return {
    vx: direction * speed * Math.cos(radians),
    vy: speed * Math.sin(radians)
  };
}

const launch = makeKnockback(500, 53.130102, 1);
// launch is about { vx: 300, vy: 400 }, in units per second.
```

Store those values on the hit and apply them after the pause. At 60 logic frames/s, 300 units/s yields about five units per frame. Apply gravity or ground deceleration on subsequent steps. Reassigning `vy=400` every step would continually undo gravity.

An impulse $J$ changes an existing velocity by $\Delta v=J/m$, where $m$ is mass. In this design the move sets the starting velocity directly. Use `velocity += deltaVelocity` for an explicit additive reaction. Assign gravity to either the controller or the physics engine.[^box2d-dynamics]

### Switch state when the rules change

In one airborne state, `vy>0` means rising and `vy<0` falling. A sign change crosses the apex. Split out states or timers when motion or control rules change:

| State | Per-frame rule | Example transition |
| --- | --- | --- |
| Hitstop | Advance the pause timer; hold position | Apply the pending velocity when the pause ends |
| Grounded hit | Hold ground height, decelerate, count down stun | Stun expires or a wall triggers a reaction |
| Airborne hitstun | Advance motion and check contacts and attacks | Land, hit a wall, take a new hit, or tech |
| Hang time | Hold some or all motion for a set duration | Resume flight after the hold |
| Splat, slide, or knockdown | Apply the state's velocity and timers | Timer, tech, or wake-up completes |

A ground bounce sets upward velocity and reuses airborne movement. A juggle resets the relevant settings and reuses the same update. A hang followed by a spike switches rules at the hang and at the new hit.

### Keep collision responsibilities separate

| Check | Geometry or rule | Effect |
| --- | --- | --- |
| Follow-up attack | Hitbox, hurtbox, and eligibility | Resolve a new hit and reset velocity and stun as needed |
| Floor contact | Bottom edge of a scene collision box | Snap to floor, then bounce, slide, knock down, or land |
| Wall contact | Side of the scene collision box | Clamp position, then stop, bounce, or splat |
| Fighter contact | Pushboxes and state-specific push rules | Separate bodies or allow crossing |
| Ceiling or obstacle contact | Scene collision geometry, where present | Apply the corresponding movement limit |
| Recovery | Stun, tech permissions, downed state, and input | Restore the allowed actions and exit the reaction |

M.U.G.E.N illustrates separate hit eligibility rules, and physics engines can report scene contact and surface information.[^mugen-hitdef][^godot-movement] A stable scene collision rectangle can keep the feet grounded while animated hurtboxes shift. Figure 2 combines some rectangles for display. If `x` is the horizontal center and `y` is the bottom, then `x-halfWidth` and `x+halfWidth` are the sides. Falling onto `floorY` generates a landing event. Test outward velocity at a wall so resting contact or a move back toward center leaves the wall response inactive. With a center-based vertical coordinate, the bottom is `centerY-height/2`.

![A falling box is corrected to floor level, while a moving box at the right boundary is corrected inward before the response is chosen.]({{ '/assets/img/posts/21000001/21000001-012.svg' | relative_url }})

_**Figure 3. Floor and wall contact.** **a.** Test the bottom edge, correct to the floor, and choose knockdown or bounce. **b.** Check the right edge, move the center to `right-halfWidth`, and stop or reflect inward. Solid blue is the corrected box; dashed gray is the predicted position. Arrows show incoming motion or the response._

### A minimal movement step

Call this after hit resolution and hitstop. The function handles grounded recoil, airborne motion, ordinary walls, and a ground bounce. `body` holds motion state, `rules` holds move settings, and `world` holds the boundaries. Start inside the stage with positive `groundDecel` and `gravity`.

```javascript
const dt = 1 / 60;
const world = { left: 0, right: 800, floorY: 0 };
const rules = {
  gravity: 1200,
  groundDecel: 1200,
  bounceLimit: 1,
  bounceVy: 360,
  bounceKeepX: 0.7
};
const body = {
  x: 240, y: 0, halfWidth: 18,
  vx: 240, vy: 480,
  mode: 'airborne', // For a grounded hit, use 'grounded' and set vy = 0.
  bouncesUsed: 0
};

function stepKnockback(body, rules, world, dt) {
  const events = [];
  if (!['grounded', 'airborne'].includes(body.mode)) return events;

  // 1. Predict position and velocity for the current state.
  if (body.mode === 'grounded') {
    body.y = world.floorY;
    body.vy = 0;
    const sign = Math.sign(body.vx);
    const movingTime = Math.min(dt, Math.abs(body.vx) / rules.groundDecel);
    body.x += body.vx * movingTime
      - 0.5 * sign * rules.groundDecel * movingTime ** 2;
    body.vx = sign * Math.max(0, Math.abs(body.vx) - rules.groundDecel * dt);
  } else {
    body.x += body.vx * dt;
    body.y += body.vy * dt - 0.5 * rules.gravity * dt ** 2;
    body.vy -= rules.gravity * dt;
  }

  // 2. Ordinary walls: clamp the center and clear outward velocity.
  const minX = world.left + body.halfWidth;
  const maxX = world.right - body.halfWidth;
  if (body.x <= minX && body.vx < 0) {
    body.x = minX;
    body.vx = 0;
    events.push('left-wall');
  } else if (body.x >= maxX && body.vx > 0) {
    body.x = maxX;
    body.vx = 0;
    events.push('right-wall');
  }
  body.x = Math.max(minX, Math.min(maxX, body.x));

  // 3. Emit landing when the falling fighter reaches the floor.
  if (body.mode === 'airborne' && body.y <= world.floorY && body.vy <= 0) {
    body.y = world.floorY;
    if (body.bouncesUsed < rules.bounceLimit) {
      body.bouncesUsed += 1;
      body.vy = rules.bounceVy;
      body.vx *= rules.bounceKeepX;
      events.push('ground-bounce');
    } else {
      body.vx = 0;
      body.vy = 0;
      body.mode = 'down';
      events.push('knockdown');
    }
  }
  return events;
}

// Call during a fixed step after hitstop while the reaction is moving:
const events = stepKnockback(body, rules, world, dt);
// Expected first step: x=244, y≈7.833, vy=460, with no events.
```

Each call advances one step. The outer state machine runs it at 60 logic frames/s, manages hitstop and hitstun, and starts the down timer on `knockdown`. Control returns according to stun and recovery, while stopping horizontal motion is a separate event.

This sample clamps at the end of the step, checking walls before the floor. For fast motion, thin obstacles, and multiple contacts in one step, use a sweep to find the **time of impact** (TOI) and process the remaining time after contact. Box2D's continuous collision detection (CCD) material describes tunneling and first contact.[^box2d-ccd] A wall bounce sets inward `vx`; a wall splat changes state. Resolve a new hit in combat logic, then reuse the motion function and keep any combo-wide `bouncesUsed` count.

### Retaining the same split with an engine

With Godot 4.5's `CharacterBody2D`, set `velocity` and call `move_and_collide(velocity * delta)` during the fixed physics update. Read the collision normal to distinguish the floor from a wall. With `move_and_slide()`, read `is_on_floor()`, `is_on_wall()`, and `is_on_ceiling()` after the move; those classifications depend on settings such as `up_direction`. Use one movement path and account for Godot's default down-positive 2D coordinates.[^godot-movement]

**Move data sets initial velocity and rules. Motion updates position. Collision reports contact. The state machine chooses what happens next.**

## 6. Motion Rules by Reaction Type

Start with the initial state and velocity, then choose the update law, stopping rule, interruptions, and return of control. This section uses a standing hit: the fighter stays on the floor, moves backward, and recovers standing. The same questions apply to launches and juggles, with different motion rules.

### Standing hits: horizontal speed and stopping

#### Set the starting velocity once

Resolve the hit and hitstop, then enter the grounded state:

```javascript
// Run once at the start of motion, after hit resolution and hitstop.
const direction = 1; // Captured on impact: right is 1, left is -1.
body.mode = 'grounded';
body.y = world.floorY;
body.vy = 0;
body.vx = direction * 240; // units/s
// The state machine sets hitstun separately, e.g. 18 unpaused frames.
```

On a flat floor, support holds the feet at floor height. If the fighter leaves a step or ledge, switch to airborne motion. Choose the initial speed around a target distance and time. For 24 units in 0.2 seconds, 120 units/s at constant speed and 240 units/s with constant deceleration to zero reach the same endpoint with different rhythms. The example replaces the prior velocity. Adding to it would make the distance depend on the motion before impact.

#### Choose who slows the fighter

| Method | What controls motion | Use |
| --- | --- | --- |
| Contact friction | The physics engine resolves friction from contact conditions | When surface differences matter |
| Scripted deceleration | The grounded state reduces horizontal speed | Direct control of stopping time and distance; used in Figure 2 |
| Motion curve | Elapsed time determines speed or planned displacement | A specified rhythm, hold, or stopping point |

Box2D distinguishes contact friction from damping, and M.U.G.E.N can configure standing state type and ground physics separately.[^box2d-friction][^mugen-cns] A specified ground deceleration suffices for the rectangle demonstration. If several systems can slow the fighter, choose which owns the effect.

#### Constant deceleration clamped at zero

Let $u_0\geq0$ be initial speed, $d\in\{-1,1\}$ direction, $a>0$ deceleration, and $t$ time after hitstop. Then

$$
v_x(t)=d\max(u_0-at,0).
$$

With no collision the stop time and total distance are

$$
T_s=\frac{u_0}{a},\qquad D=\frac{u_0^2}{2a}.
$$

Given a target distance and stop time, use

$$
u_0=\frac{2D}{T_s},\qquad a=\frac{2D}{T_s^2}.
$$

For $D=24$ and $T_s=0.2$ s, the initial speed is 240 units/s and deceleration is 1,200 units/s². At 60 logic frames/s the fighter stops after 12 frames. With 18 frames of hitstun, six stationary frames remain.

| Frames after hitstop | Time (s) | Speed (units/s) | Distance (units) | State |
| --- | --- | --- | --- | --- |
| 0 | 0 | 240 | 0 | Initial velocity applied |
| 3 | 0.05 | 180 | 10.5 | Slowing |
| 6 | 0.10 | 120 | 18 | Slowing |
| 9 | 0.15 | 60 | 22.5 | Nearing the stop |
| 12 | 0.20 | 0 | 24 | Stopped; six frames of stun left |
| 18 | 0.30 | 0 | 24 | Control returns |

The `grounded` branch in Section 5 uses `movingTime = min(dt, abs(vx) / a)`. If a frame starts at 10 units/s and would remove 20 units/s, integrate movement over the first 1/120 s and hold still for the rest. A constant-speed alternative, `vx = d * D / T_s`, moves at 120 units/s for 12 frames and then holds for the same six frames of stun.

#### Separate stopping thresholds by purpose

Constant deceleration reaches zero in finite time. A cutoff at 60 units/s would cut the last part short and change the 24-unit distance. Exponential decay follows a different law:

$$
v_x(t)=d u_0e^{-kt},\qquad k>0.
$$

Use a speed cutoff or a fixed movement duration to end this motion. For $0<\varepsilon_v<u_0$, the continuous cutoff time is $T_\varepsilon=\ln(u_0/\varepsilon_v)/k$, and the truncated distance is $\varepsilon_v/k$. At $u_0=240$ units/s, $k=12$ s⁻¹, and $\varepsilon_v=0.6$ units/s, that is about 0.499 s and 0.05 units. The discrete stop depends on when the threshold is checked. Use a time-scaled factor such as `Math.exp(-k * dt)` and integrate displacement consistently. Multiplying by 0.9 every render frame makes the result frame-rate dependent.

| Limit | What it measures | Effect |
| --- | --- | --- |
| Speed threshold $\varepsilon_v$ | Residual speed | Stops motion |
| Motion duration $T_s$ | Time allocated to recoil | Stops motion or advances to the next segment |
| Hitstun duration $T_h$ | Time before normal actions resume | Restores control under the state rules |
| Contact tolerance | Distance from a surface | Detects or stabilizes contact |
| Maximum knockback distance | Optional displacement budget | Clamps the remaining motion |

Speed and contact tolerance use different units. Set an extra distance cap only for a particular design goal.

#### Add segments for a specific rhythm

An immediate initial velocity already creates a sharp recoil. To hold it briefly and then brake, use

$$
v_x(t)=d
\begin{cases}
u_0, & 0\leq t<T_c \\
u_0\left(1-\dfrac{t-T_c}{T_d}\right), & T_c\leq t<T_c+T_d \\
0, & t\geq T_c+T_d.
\end{cases}
$$

Here $T_c$ is cruise time and $T_d>0$ braking time. The distance is $D=u_0(T_c+T_d/2)$. For the same 24 units in 12 frames, cruise for three frames and brake for nine. This gives 192 units/s and a braking rate of 1,280 units/s². Six more frames of hitstun still give control back at frame 18.

Use elapsed time within the grounded state. Subtract the previous cumulative distance from the next one to handle frames that cross segment boundaries:

```javascript
// Assume u0 >= 0, cruiseTime >= 0, decelTime > 0, and t starts after hitstop.
function plannedGroundDistance(t, u0, cruiseTime, decelTime) {
  const elapsed = Math.max(0, t);
  const cruise = Math.min(elapsed, cruiseTime);
  const braking = Math.min(Math.max(elapsed - cruiseTime, 0), decelTime);
  return u0 * cruise
    + u0 * braking
    - u0 * braking * braking / (2 * decelTime);
}

// Use the difference in cumulative distances to span segment boundaries.
const before = plannedGroundDistance(0.04, 192, 3 / 60, 9 / 60);
const after = plannedGroundDistance(0.04 + 1 / 60, 192, 3 / 60, 9 / 60);
const desiredDx = direction * (after - before);
// Pass desiredDx through collision handling before updating position.
```

Pass the planned displacement to collision handling. Use this motion curve as an alternative to the constant-deceleration update in Section 5.

#### Let contact and new hits interrupt the plan

Check support, walls, pushboxes, and follow-up hits. At an ordinary wall, clamp position, clear outward velocity, and cancel the old motion plan. Hand splat and bounce to their states. A new valid hit resets the move's velocity, elapsed motion time, and stun, while the combo layer keeps combo-wide limits. Ordinary movement input resumes according to the state rules.

The example chooses $T_s\leq T_h$: movement finishes before or with hitstun. If control returns earlier, decide whether to discard the remaining velocity or carry it as an external component. M.U.G.E.N's `ground.slidetime` and `ground.hittime` illustrate the distinction between standing recoil and time in hitstun.[^mugen-hitdef]

In Figure 2 the standing-hit preset starts at 240 units/s, slows at 1,200 units/s², and uses 30 frames of stun. Set hitstun to 18 to reproduce the table. Exponential decay and the segmented curve are alternatives described here; the interactive preset uses constant deceleration.

## 7. A Worked Launch and Knockdown

Use 60 logic frames per second and an up-positive coordinate system. The target launches from the ground with no wall contact or follow-up, and air tech is disabled.

| Setting | Value or rule |
| --- | --- |
| Hitstop | Six frames for both fighters |
| Starting horizontal velocity | 240 units/s away from the attacker |
| Starting vertical velocity | 480 units/s |
| Gravity | 1,200 units/s² downward |
| End of flight | Floor contact while falling |
| Landing | Clear velocity and enter knockdown |
| Knockdown and wake-up | 30 frames total, then normal action resumes |

The apex comes $480/1200=0.4$ seconds after flight begins, at a height of $480^2/(2\times1200)=96$ units. Returning to the starting height takes 0.8 seconds, or 48 logic frames. Horizontal travel is $240\times0.8=192$ units. With six frames of hitstop and 30 of knockdown and wake-up, the total is 84 frames, or 1.4 seconds, in this idealized model.

Increasing horizontal speed extends travel at the same height and flight time. Increasing vertical speed changes height and flight time together. Adjust knockdown and wake-up to change the wait after landing.

To add a ground bounce, specify the contact response, rebound velocity, remaining bounce count, and recovery rules after the bounce. Use the same approach for a wall splat or a wall break.

## 8. Design and Implementation Checks

| Scenario | What to check |
| --- | --- |
| One attack hits standing, crouching, and airborne targets | Correct branch and starting velocity |
| Hitboxes still overlap during hitstop | Damage applies once; motion and stun timers follow the pause rules |
| Fighters switch sides | Correct initial direction and stable motion after the switch |
| Hit at center stage and at the corner | Wall response, attacker pushback, and spacing |
| A new hit during a launch | Velocity replacement or addition, plus preserved combo bookkeeping |
| Floor contact and another attack in one frame | Consistent event order |
| First frame after wake-up or Flipout | Control returns on the intended frame |
| Render frame rate changes | Fixed-step motion, landing, and recovery stay consistent |

Use the trajectory to convey the force direction, timers and permissions to define action opportunities, and boundary branches to handle rebounds, knockdowns, and transitions. Start with the spacing and state you want after the hit, then choose the motion that produces them.

## References

[^mugen-cns]: Elecbyte, [The CNS format](https://elecbyte.com/mugendocs/cns.html).
[^mugen-hitdef]: Elecbyte, [State Controller Reference: HitDef](https://www.elecbyte.com/mugendocs/sctrls.html#hitdef).
[^ufe]: Universal Fighting Engine, [Move: Active Frames](https://www.ufe3d.com/doku.php/move%3Aactiveframes?do=export_pdf&rev=1474323970), September 19, 2016 revision.
[^sf6-drive]: Andy Wong, Capcom, [Street Fighter 6 aims to redefine the fighting genre in 2023](https://blog.playstation.com/?p=365453), June 2, 2022.
[^sf6-burnout]: Capcom, [Street Fighter 6 Redefines the Genre in 2023](https://news.capcomusa.com/2022/06/02/street-fighter-6-redefines-the-genre-in-2023/), June 2, 2022.
[^kof]: SNK, [THE KING OF FIGHTERS XV: Battle System](https://www.snk-corp.co.jp/webmanual/kofxv/en/howtoplay2.php).
[^kof-jp]: SNK, [THE KING OF FIGHTERS XV: バトルシステム](https://www.snk-corp.co.jp/webmanual/kofxv/jp/howtoplay2.php). The Japanese manual calls the grounded Blow Back reaction 膝崩れ, rendered here as “crumple.”
[^ggst]: Arc System Works, [GUILTY GEAR -STRIVE-: System](https://www.guiltygear.com/ggst/en/), Wall Break and Psych Burst.
[^ki-season3]: Killer Instinct, [Season 3 Rebalance Patch Notes](https://www.ultra-combo.com/season3rebalance/), Flipout.
[^ki-31]: Killer Instinct, [Patch Notes 3.1](https://www.ultra-combo.com/patch-notes-3-1/), April 26, 2016.
[^mk11-aftermath]: Warner Bros. Games, [Official MK11 PS4, XB1, and Switch Release Notes 05/26/20](https://mortalkombatgamessupport.wbgames.com/hc/en-us/articles/360049075213-Official-MK11-PS4-XB1-and-Switch-Release-Notes-05-26-20), May 26, 2020.
[^godot-movement]: Godot, [Using CharacterBody2D/3D (4.5)](https://docs.godotengine.org/en/4.5/tutorials/physics/using_character_body_2d.html).
[^box2d-dynamics]: Box2D, [Dynamics Module (2.4)](https://box2d.org/doc_version_2_4/md__e_1_2github_2box2d__24_2docs_2dynamics.html), mass, force, and impulse.
[^box2d-ccd]: Erin Catto, [Continuous Collision (GDC 2013)](https://box2d.org/files/ErinCatto_ContinuousCollision_GDC2013.pdf).
[^box2d-friction]: Box2D, [Simulation](https://box2d.org/documentation/md_simulation.html), Friction and Damping.
