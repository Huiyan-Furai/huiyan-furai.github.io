---
lang: en
translation_key: "21000002"
title: Hand-Drawn 2D Animation for Beginners — From a Bouncing Ball to a Character Shot
date: 2026-12-25 00:00:00 +0800
categories: [Study Notes, Animation Production]
tags: [2D Animation, Frame-by-Frame Animation, Character Animation, Storyboarding, Krita]
description: Start with perspective and basic forms, practice timing and spacing with an eight-drawing bounce, then animate a two-second character shot with follow-through.
toc: true
---

Hand-drawn 2D animation uses a sequence of drawings to show how an object or character moves and changes. To give a jump a sense of weight, you need more than a good airborne pose. You also need to decide when the character leaves the ground, how far it moves between drawings, and how the body comes to a stop after the feet land. The same decisions matter in pixel-art idle loops, game sprite sheets, and narrative shorts.

This tutorial starts with a box and a ball and ends with a **two-second shot of one character jumping in place, with a fixed camera**. Each step includes an exercise and something specific to check on playback. If you are new to drawing, start with simple forms and practice construction alongside animation. The frame numbers, dimensions, and poses below are for these exercises.

## Learning Order: Motion Before Shot Design

The **learning order** builds skills by adding one challenge at a time. The **production order** follows the needs of the shot: first decide what the audience will see, then work out the movement. You can start the bouncing ball without a storyboard. For the finished jump shot, settle the framing and duration before animating the character.

![Five steps run from construction with boxes and character forms through a bouncing ball, a stick-figure jump, scarf motion, and a three-panel animatic.](/assets/img/posts/21000002/21000002-006.svg)

_**Figure 1. Learning order for hand-drawn animation.** The arrows show a suggested practice order: study construction, movement, and follow-through separately, then organize the action into a shot. You can also practice perspective and the bouncing ball in parallel._

| Step | Skill | Exercise and what to check |
| --- | --- | --- |
| 1 | **Perspective and construction drawing:** Build volume, proportions, and joint connections with simple forms. | Draw the same box from two angles, then draw a simple character from the front, in three-quarter view, and from the side. The main forms and joints should still line up as the character turns. |
| 2 | **Timing and spacing:** Decide when an action happens and how far the subject moves between drawings. | Make an eight-drawing bounce loop. Compare evenly spaced positions with positions closer together near the top. The ball should slow near the apex, speed up near the ground, and loop without an extra beat. |
| 3 | **Pose to pose:** Set the key poses, use a breakdown to define how the movement changes, then add inbetweens. | Animate a stick figure jumping in place. The crouch, takeoff, landing, and recovery should read without facial features or clothing. |
| 4 | **Follow-through and overlapping action:** Decide how attached parts keep moving or change direction at different times from the main body. | Add a scarf and compare when the torso and scarf tip change direction. Keep the scarf attached and let the tip keep moving after the body stops. |
| 5 | **Storyboard and animatic:** Decide what the audience sees in each panel, then assign playback durations. | From the same camera position, draw three panels: before takeoff, in the air, and on landing. Time them to two seconds and check that the whole character fits in frame and the action has time to read. |

You can practice perspective and the bouncing ball in parallel. For the first pass, you only need to know how to place drawings and play them back. Save **clean-up** until the movement reads clearly. This route focuses on frame-by-frame movement. If you already have an idea for a short, you can start with an animatic, pick one shot, and use steps 2–4 to practice the movement it needs.

## 1. Construction Drawing: Perspective, Forms, and Joints

Start with one-point perspective. Draw a horizon line and mark a vanishing point (VP) on it. Draw the front face of a box facing you, then aim the receding edges at that point. Redraw the box above the horizon and compare which surface you can see: the top or the bottom. For this exercise, it is enough to make one set of parallel receding edges converge consistently.

Apply the same approach to a character. Use a sphere for the head, boxes or ellipsoids for the rib cage and pelvis, and cylinders for the limbs. In construction drawing, establish the forms and how they connect before refining the outline. Draw the same character from the front, in three-quarter view, and from the side. Mark the head centerline, shoulders, hips, and limb attachment points in each view. To check the drawing, cover the outline and look at the construction marks: the centerline should turn with the head, and the shoulders and hips should follow their forms. Moving the eyes sideways alone does not turn the head.

![An exploded view of a mechanical foreleg shows cylindrical sections, joint connectors, and shell pieces separated along their assembly axes.](/assets/img/posts/21000002/21000002-001.png)

_**Figure 2. Mechanical foreleg construction.** Follow the component axes to see where the cylinders and joints connect. Artwork provided by Forgeey._

**Short exercise:** Pick a limb segment like the one in Figure 2 and draw it straight, then bent. Mark the axis of each section and circle the shared joint. If the sections keep their lengths and remain connected as the joint bends, you can use the same construction for a simplified character without drawing every component.

## 2. Bouncing Ball: Timing, Spacing, and Holds

**Timing** determines when something happens and how long it takes. Here, the ball touches the ground on frame 1 and reaches the apex on frame 9. **Spacing** is how far it moves between consecutive drawings. If the drawings are held for the same duration, wider spacing reads as faster movement and tighter spacing reads as slower movement. Keep the contact and apex frames fixed. Draw one version with even spacing and another with tighter spacing at the top and wider spacing near the ground. Both take the same amount of time, but the first looks like a steady rise and fall while the second reads more like a bounce.[^williams]

Animating **on ones** means showing each drawing for one frame. Animating **on twos** means showing each drawing for two frames. This describes how many playback frames a drawing occupies, not the frame rate. At 24 frames per second, eight frames last about 0.33 seconds either way: on ones you need eight drawings, and on twos you need four. The tables in this article count from 1. If your software counts from 0, subtract 1 from each frame number.

### Frame Chart for One Bounce

Use a 640 × 360 pixel canvas. Draw a ground line about 280 pixels from the top and make the ball 32 pixels across in its resting shape. Keep the ball on one vertical axis. Draw frames 1 and 9 first, then fill in the rise and fall. Hold each drawing for two frames on the timeline. In Krita, place the eight drawings at frames 0, 2, 4, 6, 8, 10, 12, and 14. Do not add new drawings in the gaps; let the preceding drawing hold. Set the playback range to frames 0–15. Section 4 explains how to add drawings. The chart measures **the distance from the bottom of the ball to the ground** so that ground contact is easy to check.

| First frame of hold | 1 | 3 | 5 | 7 | 9 | 11 | 13 | 15 | 17 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ball bottom above ground (px) | 0 | 38 | 65 | 81 | 86 | 81 | 65 | 38 | 0 |
| Drawing cue | Squash on contact | Rising, slightly stretched | Rising | Near the apex | Apex | Starting to fall | Falling | Near contact, slightly stretched | Same as frame 1, for checking only |

![Eight ball drawings are arranged along a timeline, with smaller changes in height near the top. A dashed outline at frame 17 marks contact at the start of the next loop.](/assets/img/posts/21000002/21000002-002.svg)

_**Figure 3. A bounce in place on twos.** The horizontal axis shows time; the ball itself moves only up and down. Solid outlines cover frames 1–16, about 0.67 seconds. The dashed outline at frame 17 represents frame 1 of the next loop and is not included in the export._

**Squash and stretch** suggests elasticity by changing the shape. For example, squash the 32 × 32 pixel circle into an ellipse of about 42 × 24 pixels at contact, then stretch it to about 28 × 37 pixels in the air near the ground. Make the ball wider when you squash it and narrower when you stretch it so it does not seem to change size. The bottom of the squashed ball should sit on the ground line. Watch three loops at normal speed, then step through the frames. If the loop hitches, check whether you exported frame 17. If the ball seems to hit an invisible ceiling, check the spacing on both sides of the apex first.[^williams][^becker]

### Four Variations: Change One Thing at a Time

| Exercise | What to change | What to check |
| --- | --- | --- |
| A rigid block lands | Keep the spacing that makes the fall speed up, but do not squash the block like a soft ball. | The edges stay rigid and the contact reads clearly. |
| A pendulum swings | Keep the cord the same length and move the bob along an arc centered on the pivot. | It slows at each turnaround and moves fastest through the lowest point. |
| A bouncing ball comes to rest | Make each bounce lower and shorten the interval between contacts. | The ball settles naturally instead of stopping abruptly after a series of identical bounces. |
| A shoe lands heel-first | Put the heel down first, then rotate the shoe until the sole lies flat. | The heel does not slide while the shoe rotates. |

## 3. Character Motion: Keyframes, Breakdowns, and Inbetweens

Define the action in one sentence: **a simple character jumps in place, lands, and regains its balance.** For reference, you can film a small jump from the side with a phone. Watch once at normal speed, then step through the clip and mark the crouch, takeoff, apex, first contact, and recovery. Use the reference to study support, direction, and the order of events rather than tracing every frame. This section treats the jump as a motion exercise. To make it into a shot, follow Section 4 to prepare a simple storyboard and layout before placing drawings using the chart below.

**A key pose is what you draw; a keyframe is where you set it in time.** In pose-to-pose animation, place the keyframes that carry the main poses first. Here, frame 17 is the apex and frame 23 is first contact. Use a breakdown at frame 21 to decide how the legs reach for the ground and how the hands swing down along an arc. Then add the inbetweens. In frame-by-frame software, a keyframe marks the start of a new drawing on a layer, so a breakdown or an inbetween can also occupy its own keyframe.[^williams][^krita-animation][^krita-timeline]

**Interpolation is a useful way to think about inbetweens.** Two keyframes give you known states, and the drawings between them determine how the motion gets from one to the other. From the apex to contact, for example, the hips move a little at first and farther between drawings near the ground. That is like nonlinear interpolation of position, but hand-drawn animation takes more than averaging two outlines. You still need to design the arcs of the hands and feet, the orientation of the joints, and the support points that stay fixed after landing. Software can interpolate properties such as position and rotation automatically. In frame-by-frame work, you decide what each inbetween looks like and where to hold a pose. For freer movement such as hair tips, you can also draw **straight ahead**, working in sequence while following the frames where the main body changes direction.[^williams][^becker][^krita-animation]

**Stick figure exercise.** Draw a circle for the head, short lines for the shoulders and hips, and line segments with marked joints for the limbs. Draw a ground line and mark where the supporting feet make contact. Keep the feet from sliding as the hips drop into the crouch. Lift both feet in the air, then let the hips continue down after contact to absorb the landing. Play back the stick figure before giving the rib cage, pelvis, and limbs volume. Save clothing and facial features for later.

| Frame | Key pose or transition | What to check |
| --- | --- | --- |
| 1 | Starting stance | Mark where both feet meet the ground and leave room above the character for the jump. |
| 9 | Anticipation crouch | The hips drop and the knees bend while the feet stay on the ground. |
| 11 | Push-off | The body extends until only the toes remain in contact. |
| 13 | First airborne frame | There is a clear gap between the soles and the ground. |
| 17 | Apex | The knees can tuck slightly. The head and hips are near the tops of their paths. |
| 21 | Descent breakdown | The legs reach toward the ground and the hands swing down along an arc. |
| 23 | First contact | Mark the foot contact points and keep them from drifting afterward. |
| 25 | Landing compression | The feet are planted and the hips are lower than at first contact. |
| 33 | Return to standing | The character's center of gravity is back over its base of support. |
| 48 | End | Hold the final pose. If attached parts are still moving, let them settle by this frame. |

![Six simplified side-view poses show a crouch, push-off, airborne pose, contact, landing compression, and recovery, with the feet changing height relative to the ground.](/assets/img/posts/21000002/21000002-003.svg)

_**Figure 4. Six key poses for a jump in place.** The short ground lines help compare where the feet are supported. Lighter lines show the limbs farther from the camera._

The crouch is **anticipation**: it shows the buildup of effort before the character leaves the ground. Once the main keyframes are in place, run a **rough animation test** using only the key poses. Hold each drawing until the next one starts, then add inbetweens a section at a time. Start on twos where the action is continuous. To emphasize the landing, keep frames 23 and 25 in place and add a drawing on frame 24 with the hips a little lower than at first contact. At 24 frames per second, both versions still run for two seconds. If takeoff or landing is hard to read, revise the anticipation and airborne silhouettes, the points of support, and the spacing before adding drawings.[^williams][^becker]

**Follow-through and overlapping action in attached parts.** Once the body works in the rough test, give the character a short scarf, or try the same approach on a pony's mane and tail. **Follow-through** means an attached part keeps moving after the main body stops. For example, the tail tip can still swing in its original direction after the feet land. **Overlapping action** means parts start, turn, or stop at different times. The torso might start slowing on frame 23, while the scarf tip changes direction on frame 25 or 27. Keep the base attached to the body in every drawing, with most of the delay and displacement toward the tip. Compare playback with and without the scarf. If it pulls attention away from the jump, reduce how far it swings.[^williams][^becker]

### Example: Jump Sprites from the Rainbow Dash Mod

Figure 5 brings together three assets from the mod: jump start, airborne motion, and landing. Look at the bent legs in the first pose, then read the airborne **sprite strip** from left to right. The torso shifts from upright to leaning forward, and the wings and tail change orientation. Compare the height of the torso in the two landing poses. For practice, pick one pose from each group, redraw it with stick figures or simple forms, and build the transitions yourself. The strips show changes in shape, but to know how high the character moves in the game, how long each sprite is held, or when landing replaces the airborne animation, check gameplay or the project settings.[^aseprite]

![Three rows show the Rainbow Dash mod's single jump-start sprite, seven airborne sprites, and two landing sprites.](/assets/img/posts/21000002/21000002-005.svg)

_**Figure 5. Jump sprites from the Rainbow Dash mod.** **a.** One jump-start sprite. **b.** Airborne poses in their original left-to-right order. **c.** Two landing sprites. These are separate assets. They do not correspond to the frame numbers in the exercise above or establish in-game playback durations. Artwork provided by Forgeey._

## 4. Shot Production: From Storyboard to Export

### Production Order: Pre-production, Animation, and Post-production

This is the production order for the jump shot. You can work through several stages in one project for a single-shot exercise, but each stage answers a different question.[^disney][^williams]

![Eight steps take the shot from action design through storyboard, layout, rough animation, inbetweens, clean-up, compositing, and export review.](/assets/img/posts/21000002/21000002-007.svg)

_**Figure 6. Production order for the two-second jump.** Brackets group the steps into pre-production, animation, and post-production. Set the content, duration, and layout of the shot before animating, then check the actual export._

| Step | Production stage | Deliverable and check for the two-second jump |
| --- | --- | --- |
| 1 | Pre-production · **Action design** | State the goal in one sentence: “Jump in place, land, and regain balance.” Find a side-view reference and mark the push, takeoff, contact, and recovery. |
| 2 | Pre-production · **Storyboard and animatic** | Draw three panels for standing, airborne, and landing. Assign durations and check that the audience has time to read the action. |
| 3 | Pre-production · **Layout** | Set the camera, ground line, and landing position in the final framing. Check that there is room above the head at the apex and that the ground beneath the feet stays in view. |
| 4 | Animation · **Key poses and rough test** | Place anticipation, push-off, and contact at their assigned frames. Play the rough test at normal speed to check silhouettes, support, and timing. |
| 5 | Animation · **Breakdowns, inbetweens, and attached-part motion** | Define the paths of the hands and feet, then fill in the drawings at the intended spacing. Add follow-through and overlapping action to the scarf once the body motion works. |
| 6 | Animation · **Clean-up and coloring** | Refine the rough drawings while keeping line work and volume consistent. If you add color, check the boundaries of the color areas across frames. |
| 7 | Post-production · **Compositing** | Combine the background, character, and attached-part layers into the final image. Hide guides and rough drawings. |
| 8 | Post-production · **Rendering, export, and final review** | Keep the editable project. Export an image sequence or video, then check the actual output for duration, first and last frames, and visible layers. |

### Storyboard, Animatic, and Layout

The **storyboard** decides what the audience sees. A single shot can use several panels to show changes in expression or action. For the jump in place, start with three panels: standing, apex, and landing, all from the same camera position. The **animatic** lets you check whether each part has enough time to read. As a first pass, give 8 frames to the starting stance, 14 to the action from anticipation to just before contact, and 26 to landing and recovery, for a total of 48. These durations are for sections of the action, not instructions to hold three final poses for that long. **Layout** sets the storyboard in the final frame: on the 640 × 360 pixel canvas, mark the ground line and landing position, then use the apex sketch to check headroom. If you add a cut in a later exercise, you could use a full-body shot to show takeoff and a close-up to show the reaction.[^disney][^williams]

![A page from the 辐马 storyboard uses several panels on the left to show expressions and changes in shot size, with columns for action, notes, and timing on the right.](/assets/img/posts/21000002/21000002-004.png)

_**Figure 7. Rough storyboard for *Fuma* (辐马).** Shot 01 has two panels showing changes in expression. Both belong to the same shot. The columns on the right are for action, notes, and timing. No timings are filled in, so this page does not establish how long the finished shots run. Artwork provided by Forgeey._

### Building the Two-Second Shot in Krita

The steps below use the terminology of the official Krita 5.3 desktop manual. You can use the same frame chart in other software that can store separate drawings, set a frame rate, and play back a timeline. These settings are for the exercise and have not been tested frame by frame in the editor.[^krita-animation][^krita-timeline]

1. **Set up the project and layout.** Create a 640 × 360 pixel canvas. Set the ground line and landing position using the storyboard. Draw the static ground on the bottom layer and add a transparent paint layer for the character roughs. Open the Animation Timeline under **Settings → Dockers** and set the frame rate to 24 frames per second in the animation settings on the right side of the docker. For zero-based numbering in Krita, set the playback range to 0–47, corresponding to frames 1–48 in this article.
2. **Place key poses and run a rough test.** Choose **Create Blank Frame** at frame 0 and draw the standing pose. Draw the crouch at frame 8 and the push-off at frame 10. Use the chart for the remaining drawings, subtracting 1 from each frame number. Play back the main keyframes at normal speed and check that the action reads before adding breakdowns and inbetweens.
3. **Add breakdowns and inbetweens, then check frame by frame.** Use **onion skinning** to overlay translucent silhouettes of the drawings before and after the current one. Look for sliding feet, changes in head size, and abrupt corners in the wrist's path. Keep the roughs on a transparent layer and the ground on its own layer below. When adding drawings, correct the paths and points of support first. Judge timing on playback, not by how even the overlays look. Once the body motion is stable, animate the scarf's follow-through and overlapping action on a separate layer.[^krita-animation][^krita-timeline]
4. **Clean up, color, and composite.** Keep the rough layer and clean up on a new layer to unify outlines and proportions. If you color the animation, check that the edges of the color areas stay consistent between frames. Before export, hide the roughs, motion paths, and guides so only the intended layers remain visible.
5. **Render, export, and check the result.** Save the `.kra` project. In Krita's **Render Animation** dialog, check the start and end frames and the 24 fps setting. Export a PNG image sequence first, with **Only Unique Frames** turned off. Expect 48 output images at 640 × 360 pixels in this example. That includes held frames, not 48 different drawings. To share a video, add an opaque background on the bottom layer and export an MP4. If the built-in encoding options do not meet your needs, follow the official manual to set up an external FFmpeg installation. Open the exported file to check the duration, start and end, and visible layers rather than relying only on the preview.[^krita-render]

If the output is a **game sprite sheet**, also check cell dimensions, playback order, and the character's anchor point. A horizontal strip alone does not tell you how long to hold each sprite. An idle animation may loop, while a skid to a stop often plays once before returning to idle. The project that uses the sprites determines that behavior. For a pixel character, consistent cell dimensions and frame-by-frame checks of the foot anchor and silhouette usually help more than increasing resolution at the start.[^aseprite]

### Diagnosing Problems on Playback

| What you see | Check first | Small change to try |
| --- | --- | --- |
| The jump comes out of nowhere | The anticipation and airborne silhouettes are too similar. | Deepen the crouch or open up the airborne pose before adding drawings. |
| The character descends at a constant speed | The spacing between drawings is nearly uniform on the way down. | Keep the contact frame fixed and widen the spacing near the ground. |
| A planted foot slides | The contact point moves with the hips. | Mark a fixed point of contact and redraw the knee and hip around it. |
| The scarf stops abruptly with the body | Its base and tip stop at the same time. | Keep the base attached, let the tip change direction later, and reduce the swing. |
| The loop hitches at the start | The same transition drawing may appear at both ends. | Remove the duplicate end frame used only for checking, then replay the join. |

## 5. Studying Reference with a Specific Question

Look for one thing at a time. For the bouncing ball, read Williams on timing and spacing and use Alan Becker's twelve principles video to study squash and stretch. For a character jump, focus on anticipation, foot placement, and recovery. For hair, note the frames when the body and the hair tips change direction.[^williams][^becker]

Forgeey suggested these viewing exercises. Pick a short action in Alan Becker's *Animator vs. Animation* series and note the order of anticipation, main action, and stop. In Disney's early hand-drawn short *The Skeleton Dance*, pick a few dance steps and watch how weight shifts from one supporting foot to the other. Then try what you observed with your own character rather than tracing the original.[^disney-short]

After the first two-second shot, try a walk cycle. Draw two alternating foot-contact poses in side view and mark the weight-bearing foot. Then add the down pose, the passing pose, and the up pose. For a four-legged character, start with footage of a real animal's gait and mark contact and lift-off for each leg. Do not simply duplicate a two-legged cycle. The same checks apply to both: the supporting leg should be clear on playback, planted feet should not slide, and the movement should flow back into the first frame.[^williams]

## References

[^williams]: Richard Williams, *The Animator’s Survival Kit*, Chinese edition published as *原动画基础教程*, translated by Deng Xiao'e (China Youth Press, 2006), ISBN 7-5006-6633-0. In this edition, see p. 35 onward for timing and spacing, p. 48 for keys and breakdowns, p. 61 for the three drawing approaches, p. 78 for working on ones and twos, p. 102 for walks, p. 223 for overlapping action, p. 273 for anticipation, and p. 327 for animal movement.
[^becker]: Alan Becker Tutorials, [12 Principles of Animation (Official Full Series)](https://www.youtube.com/watch?v=uDqjIdI4bF4).
[^disney]: Walt Disney Animation Studios, [Story](https://disneyanimation.com/process/story/).
[^disney-short]: Disney D23, [Skeleton Dance, The (film)](https://d23.com/a-to-z/skeleton-dance-the-film/).
[^krita-animation]: Krita official manual, [Animation with Krita](https://docs.krita.org/en/user_manual/animation.html).
[^krita-timeline]: Krita official manual, [Animation Timeline Docker](https://docs.krita.org/en/reference_manual/dockers/animation_timeline.html).
[^krita-render]: Krita official manual, [Render Animation](https://docs.krita.org/en/reference_manual/render_animation.html).
[^aseprite]: Aseprite official documentation, [Sprite Sheet](https://aseprite.org/docs/sprite-sheet/).
[^flipaclip]: FlipaClip Help Center, [Frames per Second (FPS)](https://support.flipaclip.com/article/56-frames-per-second-fps).
