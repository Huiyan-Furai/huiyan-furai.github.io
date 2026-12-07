---
lang: en
translation_key: "02000007"
title: LLM-Generated HTML Animation and GIF Export
date: 2026-12-06 00:00:00 +0800
categories: [Study Notes, Drawing Tools]
tags: [LLM, HTML, JavaScript, GIF, Animation, Prompting]
description: A projectile-motion example of generating temporary HTML with an LLM, exporting GIFs, reporting problems, and splitting the animation tool into an interactive component embedded in a Markdown article.
toc: true
math: false
---

Some processes in educational or technical articles are well suited to animation: an object moving along a path, elements being swapped during sorting, or data passing between nodes. This article describes a workflow for producing such material. First, ask a large language model (LLM, 大语言模型) to turn an idea into a prompt for generating a web page. Then use that prompt to generate a temporary animation page and export a Graphics Interchange Format (GIF, 图形交换格式) animation in the browser.

The HyperText Markup Language (HTML, 超文本标记语言) file serves as an animation tool. An article or presentation can use the exported GIF, or the tool can be split into an interactive component that lets readers adjust parameters and observe the results within the article. The running example is a cannon firing a projectile along a parabolic path. The article first explains how the two prompting rounds connect, then covers local export and interaction within an article.

## 1. From a Process Description to an Animation File

The work can be divided into four steps, each producing something that can be inspected:

| Step | Input to the model or browser | Result |
| --- | --- | --- |
| First round: define requirements | Process description, visual requirements, and intended use | A self-contained prompt for generating HTML |
| Human review | Check motion rules, timing, and export requirements | A revised prompt |
| Second round: generate the tool | Submit the complete revised prompt | Temporary HTML, necessary dependencies, and running instructions |
| Local preview and export | Open the page, preview, and export | A GIF that can play outside the page |

The first round is for **writing the prompt that will generate the HTML**. Only the second round asks the model to write HTML code. Both rounds can take place in one conversation or use different models. To make the prompt portable, include all necessary information in the second-round prompt instead of relying on references such as “do what we discussed above.”

This arrangement allows the requirements to be reviewed first. For example, “demonstrate a cannon firing” does not specify when the projectile stops, whether its path remains visible, or where the next loop begins. Clarifying these points before generating code makes it easier to determine whether a later problem comes from the description, the program, or the export process.

Figure 1 connects the two prompting rounds with the subsequent operations. Human review precedes tool generation, while browser preview and inspection of the exported GIF address the page and the output file separately.

![A process description passes through first-round prompt generation, human review, and second-round HTML generation, followed by browser preview and GIF export inspection](/assets/img/posts/02000007/02000007-001.svg)

_**Figure 1. Two prompting rounds and the export workflow.** Arrows indicate the order of operations. The first round produces a reusable generation prompt. After human review of the motion rules, visuals, and export requirements, the second round produces HTML containing drawing and encoding logic. Browser preview supports adjustment and inspection of the page; the exported GIF also needs its own inspection. The document and browser shapes are schematic symbols._

## 2. First Round: A Prompt for Generating HTML

### 1. Provide Sufficiently Clear Input

There is no need to decide how every function will be written at the outset. However, specify what the scene should communicate and what conditions the output file must satisfy. The following is a draft set of requirements for the projectile example:

| Item | Example requirement |
| --- | --- |
| Purpose and audience | An illustration for a technical article, helping beginners understand projectile motion |
| Required objects | Cannon, projectile, ground, coordinate axes, and a gradually revealed trajectory |
| Process | Initial hold, launch, ascent, descent, landing hold, and repeat |
| Model assumptions | Ideal two-dimensional projectile motion, constant gravity, and no air resistance |
| Visual form | Textbook-style schematic, fixed view, light opaque background, restrained colors, and English labels inside the figure |
| Interface layout | A textbook companion demonstration page, with a prominent main figure and clearly grouped parameters and controls |
| Page controls | Chinese buttons for preview, pause, replay, and GIF export |
| Export settings | 640×360 pixels, 20 frames per second, 5 seconds total, looping playback |
| File organization | Prefer one complete HTML file; state dependencies and opening instructions |

Projectile motion (抛体运动) here follows the ideal textbook model: no horizontal acceleration, and constant gravitational acceleration acting vertically. It is useful for explaining motion, but it does not simulate every ballistic factor affecting a real cannon.[^projectile]

The five-second duration is the **animation's presentation time**, which should be distinguished from physical time in the model. The complete flight can be mapped to four seconds of playback, with a half-second hold at each end. This shows the landing while leaving time to observe the initial and final states.

### 2. Turn Textbook Style into Concrete Requirements

The intended diagrams and interface should have the **clarity, rigor, and restraint of a textbook**. Describe this goal in terms of graphical representation, labeling, color and typography, and interface organization so that the model can implement it and the result can be inspected.

- **Graphical representation:** Retain the objects and relationships needed to understand the process. Use simple outlines for the cannon and projectile. Distinguish the main trajectory, axes, and auxiliary lines through line weight, and keep the view and scale fixed so readers can continuously track the same object.
- **Labeling:** State quantities and units on the axes. Keep the meanings of variables, arrows, and line styles consistent. Place labels near their objects and away from the motion path. Use a consistent font and dark text, with consistent mathematical typography for variables.
- **Color and typography:** Use a white or light opaque background. Distinguish objects with a few accent colors supported by differences in line style or shape. Keep type sizes, spacing, and alignment consistent, and organize content with whitespace. Avoid decorative shadows, gradients, large titles, and excessive cards.
- **Interface organization:** Follow the reading order of a textbook companion demonstration page: main figure, caption, parameters, and playback controls. Use simple buttons and clear status messages, and separate controls from the animation area.

For example, the projectile illustration could use a blue dashed line for the path already traveled and thinner solid lines for axes and auxiliary lines, with `x (m)` and `y (m)` beside the axes. The projectile should retain its shape and accent color, parameters should occupy fixed positions, and the caption should sit below the scene. Review whether readers can quickly identify the objects, direction, dimensions, and stage of the process, and whether labels remain legible at a reduced size.

### 3. A Copyable First-Round Prompt

Send the following to an LLM to obtain the prompt needed for the second round. When changing the subject, start by replacing the “Dynamic process” section.

```text
Please write a complete prompt for asking an LLM to generate a temporary HTML animation tool.
In this round, generate only the prompt, not HTML code.

Purpose: create a GIF explaining a dynamic process for a technical article.

Dynamic process:
After a cannon fires, a projectile leaves the muzzle and follows a parabolic path to the ground.
Include the cannon, projectile, ground, coordinate axes, and a trajectory that appears progressively as the projectile moves.
Use ideal two-dimensional projectile motion with constant gravity and no air resistance.
Explicitly list the physical parameters I need to confirm. Do not silently treat unspecified values as known facts.

Visual requirements:
Use a textbook-style schematic and an interface resembling a textbook companion demonstration page.
Use a fixed view, 640×360 pixels, a light opaque background, and restrained colors.
Draw objects with simple outlines and a clear hierarchy of line weights for the subject, axes, and auxiliary lines.
Label axes with quantities and units. Keep variables, arrows, and line styles consistent, and keep labels clear of the motion path.
Use consistent fonts, type hierarchy, spacing, and alignment, with whitespace to organize content.
Use a few accent colors together with shapes or line styles to distinguish objects. Avoid decorative gradients, shadows, and excessive cards.
Use short English labels inside the figure and Chinese text for page buttons and status messages.
Organize the page into the main figure, caption, parameters, and controls. Keep buttons simple and status clear.
Separate the animation area from the controls. The exported GIF must contain only the animation area.

Playback and export:
Provide Preview, Pause, Replay, and Export GIF buttons.
Use a total duration of 5 seconds at 20 frames per second: hold for 0.5 seconds at each end and show the complete process in the middle 4 seconds.
Explain the mapping between physical time and playback time, ensuring that the final state is fully shown.
After export is clicked, generate GIF frames at fixed time points. Do not depend on the user manually starting and stopping a screen recording.
Export must always begin at the defined starting point, regardless of the current preview position.
Support looping playback and show export progress, errors, and a download link.

Implementation and delivery:
Prefer one complete HTML file containing the page styles and animation logic.
Choose a working GIF encoder and state its name, fixed version, source, and license.
Disclose any network loading or additional scripts. Do not claim a fully offline or single-file delivery if it requires them.
If a local server is needed, give the simplest beginner-friendly running instructions.
Preview and export must use the same process calculations and drawing logic.
Do not substitute a static screenshot, a renamed file extension, or a nonfunctional button for actual GIF export.

First list the unresolved details that affect correctness. Wait for my input if essential information is missing.
For adjustable visual details, you may propose clearly labeled defaults.
Once the information is complete, output a self-contained prompt that can be copied into a new conversation.
Include the task, visuals, process rules, controls, export, runtime environment, and acceptance requirements.
```

After the first response, check whether the model has changed the intended process, added collisions, bouncing, or speed changes without authorization, or described playback while omitting export. Also check that “textbook style” has become concrete graphical, labeling, and layout requirements. Fill in missing conditions during this round.

## 3. Second Round: Generate the Temporary HTML

### 1. Separate Animation Drawing from GIF Encoding

The browser canvas (Canvas, 浏览器画布) supports drawing graphics and animations with JavaScript and is suitable for drawing the projectile, trajectory, and labels in this example.[^canvas] GIF encoding combines multiple frames and their durations into a file. For example, gif.js supports adding frames, setting frame delays and loop counts, and returning file data when encoding finishes.[^gifjs]

The generation prompt should cover both parts. The canvas `toBlob()` method exports the current canvas image; calling it alone does not produce a complete animation. Unsupported output types also fall back to Portable Network Graphics (PNG, 便携式网络图形).[^canvas-blob] An export button or a downloaded filename ending in `.gif` is therefore insufficient evidence that export works correctly.

For this example, ask the program to compute frames at fixed time points. Five seconds at 20 frames per second gives 100 frames, each with a nominal duration of 50 milliseconds. Export can compute the frames in sequence without waiting for five seconds of on-screen playback. Encoding time depends on the implementation and runtime environment.

### 2. An Example of the Refined Second-Round Prompt

The example below develops the preceding requirements to illustrate how specific the first-round result should be. In practice, copy and revise the prompt produced in your own first round.

```text
Generate a temporary HTML tool for previewing projectile motion and exporting a GIF.
Deliver complete HTML that can be saved, not just snippets or pseudocode.

1. Runtime and dependencies
Target desktop Chrome or Edge, without a backend application service or project build tools.
Prefer placing the page styles and animation logic in one animation.html file.
If using a GIF encoder, check its official usage, pin its version, and state its source and license.
Fully handle loading the encoder and any helper scripts; do not leave code for me to complete.
State whether network access, additional files, or a local server are required, and explain saving and opening the tool.
Do not promise unverified support for double-click opening or offline use.

2. Visual and interface style
Use a textbook-style scientific schematic and an interface resembling a textbook companion demonstration page.
Fix the export canvas at 640×360 pixels with a light opaque background.
Include the cannon, projectile, ground, coordinate axes, and a progressively revealed trajectory.
Draw objects with simple outlines. Set line weights for the main trajectory, axes, and auxiliary lines according to their importance.
Label the axes x (m) and y (m), using consistent variable notation, units, and readable ticks.
Place labels near their objects and away from the trajectory. Keep parameters and physical-time readings in fixed positions.
Use consistent fonts, type hierarchy, alignment, whitespace, and mathematical typography for variables.
Use short English labels inside the figure and the same dark color for all text.
Use a few accent colors with shapes or line styles to distinguish objects. Avoid decorative gradients and shadows.
Arrange the main figure, caption, parameters, and controls in order. Use plain buttons and avoid excessive cards.
Place the caption below the scene, explaining model assumptions and time scaling. Do not draw it into the GIF canvas.
Keep controls outside the canvas, use Chinese button text, and exclude them from the exported file.
Do not load external images or fonts. Draw objects with basic shapes and do not add a decorative large title.

3. Motion rules
Use an ideal two-dimensional projectile model with no air resistance.
The following parameters are specified inputs for this example:
Initial speed v0=20 m/s, elevation angle theta=45 degrees, and gravitational acceleration g=9.81 m/s².
Use the muzzle as the horizontal origin, with initial height y0=1.5 m and ground height 0.
Physical time t is in seconds and positions are in meters:
x(t)=v0*cos(theta)*t
y(t)=y0+v0*sin(theta)*t-0.5*g*t*t
Convert degrees to radians for calculation. Use the positive root of y(t)=0 as the landing time T.
Explicitly handle the conversion between physical coordinates with positive y upward and canvas coordinates.
Use a fixed coordinate mapping with equal scale on both axes throughout playback. Leave margins so the full trajectory is visible.
Align the muzzle with the projectile's starting point and orient the barrel to match the launch angle.
Reveal the trajectory only up to the current time. Stop at landing, without bouncing or passing through the ground.

4. Timing
Use a total presentation time of 5 seconds at 20 frames per second: 100 frames with a 50-millisecond delay per frame.
Hold the initial state for the first 10 frames, advance from t=0 to t=T over the middle 80 frames, and hold the landing state for the final 10 frames.
For motion frames j=0 through 79, use t=T*j/79 to include both endpoints.
Handle playback time separately from physical time. Clearly identify any time displayed inside the figure.
At each loop, cut from the landing hold to the initial hold. Do not add a reverse-flight transition.

5. Interaction and GIF export
Provide Preview, Pause, Replay, and Export GIF controls.
Share process calculations and drawing logic between preview and export so that the same time produces the same image.
On export, freeze the current parameters and draw and encode each frame starting at frame 0.
Preserve independent pixel data when collecting each frame so that all frames do not become copies of the final frame.
Draw the entire background before the objects, trajectory, and labels on every frame.
Generate a genuine multi-frame GIF and enable looping playback.
Prevent duplicate export operations and show progress for frame generation and encoding.
On success, show a GIF preview and a download link with the filename projectile.gif.
On failure, show a copyable error, restore button states, and allow retrying after the issue is fixed.

6. Delivery and acceptance
Provide the complete file contents first, followed by saving, opening, preview, and export instructions.
State dependency versions and how to obtain them. Distinguish checks actually performed from checks recommended to the user.
If you have not run the code, state that explicitly rather than claiming that it passed testing.
Acceptance: opening the downloaded GIF separately shows the complete motion, initial and final holds, and looping playback.
It must be 640×360 pixels with a nominal duration of 5 seconds, without controls, blank frames, trails from uncleared frames, or clipping.
Visual acceptance: clear graphical relationships, complete axes and units, consistent line weights and type hierarchy,
labels that do not cover the subject, orderly interface sections, and legibility at the article's display width.
```

The position equations and landing condition follow the ideal projectile model introduced earlier. The initial speed, angle, and height are chosen demonstration inputs, not measured data.[^projectile] The frame-capture requirement also matters in practice: gif.js documents the difference between adding a canvas directly and copying its pixels. When reusing one canvas, preserve each frame according to the chosen library's mechanism.[^gifjs]

If the initial parameters already serve the purpose, keep them fixed at first. When producing animations for different angles or processes in batches, ask the model to add input fields. This avoids continually expanding the tool before its basic export has been confirmed.

For this example, sliders for initial speed, launch angle, muzzle height, and gravitational acceleration were added after the rules were confirmed. Figures 2 and 3 use adjusted values: 24.5 m/s, 16°, 7.8 m, and 9.81 m/s², respectively. These differ from the initial values in the prompt above.

## 4. Saving, Opening, and Exporting

### 1. Save the Complete File

Save the HTML returned in the second round as `animation.html` using UTF-8 encoding. Exclude the opening and closing Markdown code fences when copying the code, and make sure the filename has not become `animation.html.txt`.

If the model provides an actual file, download it directly. If additional dependencies are used, preserve the specified directory relationships. For example, a conventional gif.js setup requires the library script and a worker script (Web Worker, 工作线程), in addition to the HTML. The official instructions explicitly list `gif.js` and `gif.worker.js`.[^gifjs]

```text
animation-demo/
  animation.html
  gif.js
  gif.worker.js
```

This is an example runtime directory. Obtain the actual files from the fixed version stated in the generated solution; do not mix main and helper scripts from different versions. If the solution embeds dependencies or loads them over the network, follow its delivery instructions instead.

The temporary HTML used for this article's illustrations embedded the styles, animation logic, and omggif 1.0.10 encoder in one file, retaining the MIT license notice in its source. This embedded implementation does not require the separate scripts in the gif.js directory example above. The temporary HTML and prompt TXT are not published with the article. Section 3 retains an example prompt, and Section 6 splits the original tool's interface and logic into an interactive component within the article.

### 2. Open It as Specified

If all dependencies are embedded and the implementation supports local file access, try double-clicking the HTML. **A single HTML file does not automatically imply offline operation or support for double-click opening.** For example, browser restrictions on `file://` access may require a local server when using JavaScript modules.[^modules]

If the generated solution requires a local server, and Python 3 is installed with the `python` command available, open a terminal in the asset directory above and run:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open the following address in the browser:

```text
http://127.0.0.1:8000/animation.html
```

Python's `http.server` serves files from the current directory. The `--bind 127.0.0.1` option restricts listening to the local machine. Keep the terminal open and press `Ctrl+C` when finished. This command is for local preview, not website deployment; it was not executed for this article.[^python-server]

### 3. Inspect the Preview, Then the Exported File

After opening the page, first check whether the motion matches the description: the projectile starts at the muzzle, the trajectory appears progressively, the landing position is correct, and text stays within the boundaries. Then click “Export GIF.”

After export, reopen the downloaded file outside the page and check:

- It plays multiple frames rather than displaying a static image.
- It starts at the defined beginning and reaches the complete final state.
- The initial and final holds and looping behavior match expectations.
- It contains only the animation area, with the background, labels, and trajectory intact.
- It follows textbook-style presentation: clear axes and units, consistent line-weight hierarchy, restrained colors, and labels that do not obscure the subject.
- Objects and text remain recognizable at the article's actual display width.

The preview page and exported file require separate inspection. If necessary, use file properties or an image tool to inspect dimensions, frame count, and delays to confirm the nominal duration.

Figure 2 shows the animation and controls from the actual production page. The screenshot preserves the adjusted parameters and playback buttons but does not show a completed export. Figure 3 embeds the exported GIF so that the full motion and loop can be observed; a static screenshot cannot replace this step.

![Two crops from the actual HTML page: the animation canvas with axes and trajectory above, and four parameter sliders, calculated results, and Chinese playback and GIF export buttons below](/assets/img/posts/02000007/02000007-002.svg)

_**Figure 2. Animation canvas and parameter controls.** **a.** The page's animation canvas, with parameters and physical time in fixed positions. The blue dot and dashed line represent the projectile and its path so far. **b.** Four physical-parameter sliders, flight results, and preview, pause, replay, and export buttons. Both panels are cropped from the same actual page screenshot, omitting the page caption and some whitespace. The screenshot text and controls retain their original Chinese interface. Only the animation scene enters the GIF; the controls are excluded._

![A projectile launches from a muzzle 7.8 meters above the ground at 24.5 meters per second and 16 degrees. Its blue dashed trajectory appears progressively, remains visible after landing, and resets for the next loop](/assets/img/posts/02000007/02000007-003.gif)
{: width="640" height="360" }

_**Figure 3. Exported GIF of ideal projectile motion.** This example uses the parameters in Figure 2, with constant gravity and no air resistance. The projectile is modeled as a point mass and stops at its first ground contact. The blue dot represents the projectile and the blue dashed line its path so far; the cannon and dot are not drawn to physical scale. Approximately 2.125 seconds of physical flight are mapped to a four-second motion segment, with a half-second hold scheduled at each end. The file is 640×360 pixels and contains 100 frames at 50 milliseconds each, for a nominal duration of five seconds, with infinite looping enabled._

## 5. Report Specific Problems to the LLM

When reporting a problem, provide the current HTML, how it was opened, and the observed behavior. “The preview works, but export stays at 0% and the console reports that a helper script failed to load” is more useful than “export is broken.”

Use the following template for revisions after the second round. Fill it in with actual observations; do not present events that did not occur as test results.

```text
Fix the GIF export problem in this HTML while preserving the confirmed visuals and motion rules.

Runtime environment: enter the operating system, browser, and version.
Opening method: state whether the HTML was double-clicked, or provide the actual local URL used.
Dependencies: enter library names, versions, and whether they are local files or loaded over the network.
Reproduction steps: describe the actions from opening the page to encountering the problem.
Expected result: describe what should happen.
Actual result: describe what happened in the preview and during export separately.
Error messages: paste relevant page messages or browser-console errors.

Explain the cause based on the existing code, make the necessary changes, and return the complete revised file.
If the evidence is insufficient, identify the missing information rather than presenting a guess as a confirmed cause.
Distinguish verification you actually performed from steps you recommend I perform.

Current HTML:
Paste the complete file contents here.
```

If the exported image is static, check whether it contains only one frame or whether every frame incorrectly references the same final image. If the preview works but encoding fails, check whether the encoder and helper scripts loaded successfully. These are troubleshooting directions; a specific conclusion still requires the errors and code.[^gifjs][^canvas-blob]

GIF supports animation, but each palette is limited to 256 colors and it does not support partially transparent pixels.[^gif-format] For this example, retain a solid background, clear outlines, and a small number of colors. If the file is too large, first consider reducing its dimensions or shortening the holds, then assess readability at a lower frame rate. Complex gradients and long animations warrant a separate choice of output format.

## 6. Markdown Articles and Interactive Components

### 1. Article Format and Interactive Behavior

A GIF is suitable for showing a process with fixed parameters. To let readers change the launch angle, compare ranges, or export a new result, retain an interactive interface. The article can still be a `.md` file: kramdown, used by this site, supports HTML blocks within Markdown, while JavaScript performs the calculations and drawing required for slider-controlled animation.[^kramdown-html]

The implementation can be divided into four parts. Markdown organizes the prose and captions, HTML provides sliders, buttons, and the canvas, Cascading Style Sheets (CSS, 层叠样式表) control appearance, and JavaScript handles input, motion calculations, playback, and export. This example places the HTML fragment in Jekyll's `_includes` directory and inserts it into the article with the Liquid template language's `include` tag. Jekyll merges the fragment into the article during the build.[^jekyll-includes]

This file organization requires no additional frontend framework. In this example, the existing article layout already provides the title, body, table of contents, and language switcher. Adding a local component and its resources is sufficient; the site-wide article template can remain in place.

### 2. An Interactive Projectile-Motion Example

Figure 4 uses the motion model and drawing approach from the temporary HTML, with the initial values specified in the Section 3 prompt. Adjust the four sliders, then click “Preview.” Changing a parameter pauses playback, returns to the starting point, and recalculates the coordinate limits. The view stays fixed during each playback. Turn off “Loop preview” to leave the scene at the landing state.

| Parameter | Initial value | Range | Step |
| --- | --- | --- | --- |
| Initial speed v₀ | 20 m/s | 1–50 m/s | 0.5 m/s |
| Launch angle θ | 45° | 5–85° | 1° |
| Muzzle height h | 1.5 m | 0–10 m | 0.1 m |
| Gravitational acceleration g | 9.81 m/s² | 1–20 m/s² | 0.01 m/s² |

{% include posts/02000007/02000007-001.html id="article-projectile" figure="4" %}

Figures 2 and 3 use adjusted values, while Figure 4 starts with the defaults. To reproduce Figure 3, set initial speed to 24.5 m/s, launch angle to 16°, and muzzle height to 7.8 m, leaving gravitational acceleration at 9.81 m/s².

### 3. Split the Complete HTML into a Local Component

The file relationships for this personal website are shown below. The component's `.html` file is a fragment inserted into the article body; it has no full-page `<!doctype html>`, `html`, `head`, or `body` wrapper.

```text
_posts/xxxxxxxx-html-gif-animation.md       Article text and component call
_includes/posts/xxxxxxxx/xxxxxxxx-001.html  Canvas, caption, sliders, and buttons
assets/css/posts/xxxxxxxx/xxxxxxxx-001.css  Demonstration styles
assets/js/posts/xxxxxxxx/xxxxxxxx-001.js    Parameters, playback, drawing, and export
assets/js/lib/omggif-1.0.10.js              Shared GIF encoder with a fixed version
```

Article-specific components are organized by article ID. The HTML, CSS, and JavaScript for one component share the same basename. Here, `001` is the component number, independent of image and attachment numbering. The general-purpose encoder stays in a shared directory for components to reference, avoiding a separate copy for every article.

The component is inserted with a single line, using the actual article ID in place of the placeholder:

{% raw %}
```liquid
{% include posts/xxxxxxxx/xxxxxxxx-001.html id="article-projectile" figure="4" %}
```
{% endraw %}

The `id` gives this instance a unique identifier, preventing conflicts between slider-label and caption IDs; `figure` sets its figure number. When using the component more than once on a page, assign each instance a distinct `id` and the appropriate figure number. Add `assets=false` to the second and subsequent calls to reuse the styles and scripts loaded by the first call.

Splitting the original HTML requires adapting code that previously applied to the entire page. This example replaces global styles for `body`, `button`, and similar elements with styles scoped under `.projectile-demo`. The controls use the site's colors, while the canvas and exported GIF retain a light opaque background. The script finds elements by their `data-role` attributes within each component root. Each instance maintains its own parameters, playback position, and download URL, avoiding interference with the article or other components.

The component references its styles and scripts, so only pages containing it load these resources. Resource paths use the `relative_url` filter to accommodate the site's configured path prefix. The encoder script is declared before the animation script. Both use `defer`, so they execute in declaration order after the document has been parsed.[^script-defer]

The core remains a shared set of physics and drawing functions: `makeModel()` calculates flight time, range, and display scale from the parameters; `physicalTime()` maps a frame number to physical time; and `drawFrame()` draws that frame. Preview selects the frame number from elapsed playback time, while export calls frames 0 through 99 in sequence. The first and last ten frames provide the holds. The middle 80 frames use `t=T*j/79`, including both endpoints, so the motion segment's boundary frames repeat the adjacent hold states.

GIF encoding continues to use omggif 1.0.10 by Dean McNamee, released under the MIT license. Its copyright and license notices remain in the local library source. The library provides GIF89a encoding and decoding. This example uses `GifWriter` to write each frame's pixels, a 50-millisecond delay, and an infinite-loop setting, then uses `GifReader` to check dimensions, frame count, and delays.[^omggif] The library is served with the site's resources; the page does not fetch scripts from a third-party content delivery network (CDN, 内容分发网络) at runtime. This differs from the earlier delivery with everything embedded in a single HTML file.

### 4. Publication and Verification Scope

Adding an interactive component does not mean templates or validation scripts must change every time. Here, the article layout produces the complete page and the component becomes part of its body, retaining the existing language switcher and bilingual checks. Jekyll merges the `_includes` fragment into the article instead of publishing it as a standalone tool page.[^jekyll-includes]

Previously, placing the complete HTML in the attachment directory caused this site's `tools/test_bilingual.rb` to inspect it recursively and require a site language switcher, producing `Missing language switch`. This exposed a difference in validation scope between standalone tools and site pages. If a standalone tool is intentionally published later, distinguish those page types explicitly while retaining resource checks. The embedded component described here requires no attachment exception.

This component targets desktop Chrome and Edge and does not autoplay. Source extraction and reference review have been completed, but no site build, browser interaction check within the theme, or new GIF export verification has been performed. Figure 3 is an earlier supplied export and does not replace runtime inspection of the component version. Before publication, check sliders and playback buttons, pause and resume, parameter boundaries, export progress and downloaded results, mobile layout, and dark mode. With JavaScript disabled, the article and Figure 3 remain available.

## 7. Reusing Prompts and Keeping Source Material

When changing the subject, the first round mainly changes the objects, transformation rules, and timing. For example, a sorting animation needs an input sequence, the items being compared, the swap order, and the termination condition. A data-transfer animation needs a sender, receiver, arrow directions, and event order. For algorithms or scientific processes, supply the basis and inputs rather than letting the model invent the logic from visual appearance alone.

After completing an animation, retain three kinds of material: the final confirmed generation prompt, runnable HTML with its necessary dependencies, and the inspected GIF. Record the actual browser and dependency versions so the environment can be reproduced if a problem arises later.

When adding material to this site, follow the repository's article-asset naming rules for images and HTML attachments. Animations still need alt text and a visible caption in the article's language, explaining the process, model assumptions, and time scaling. The production tool does not have to be published with every article, but retain the source needed to regenerate the assets.

The workflow gives each round a concrete output: reviewable requirements in the first round, an animation tool in the second, and an exported animation to inspect afterward. When readers need to interact, organize the tool into an article component and review its integration with the site's templates, resources, and validation rules. The prompt describes the goal; running and inspecting the result establishes whether it has been met.

## References

[^canvas]: MDN Web Docs: [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API), covering graphics and animation drawn with JavaScript and canvas.
[^gifjs]: Johan Nordberg: [gif.js](https://github.com/jnordberg/gif.js). The project README covers dependencies, adding frames, copying pixels, frame delays, looping, and the encoding-completion event. It is used here as an implementation example, without claiming completed browser compatibility testing.
[^canvas-blob]: MDN Web Docs: [HTMLCanvasElement: toBlob() method](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob), explaining export of the current canvas image and PNG fallback for unsupported formats.
[^projectile]: OpenStax: [University Physics Volume 1, 4.3 Projectile Motion](https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion), covering the assumptions and horizontal and vertical equations for ideal projectile motion.
[^modules]: MDN Web Docs: [Using modules on the web](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web), including server requirements and access restrictions when testing modules locally.
[^python-server]: Python documentation: [http.server](https://docs.python.org/3/library/http.server.html), covering command-line startup, directory serving, and address-binding options.
[^gif-format]: MDN Web Docs: [Image file type and format guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#gif_graphics_interchange_format), covering GIF palettes, transparency, and animation support.
[^kramdown-html]: kramdown: [Syntax—HTML Blocks](https://kramdown.gettalong.org/syntax.html#html-blocks), documenting HTML block handling within Markdown.
[^jekyll-includes]: Jekyll: [Includes](https://jekyllrb.com/docs/includes/), covering insertion of fragments from `_includes` and parameter passing.
[^script-defer]: MDN Web Docs: [The Script element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script#defer), explaining deferred execution and declaration order for external scripts.
[^omggif]: Dean McNamee: [omggif](https://github.com/deanm/omggif) and [version 1.0.10 source](https://cdn.jsdelivr.net/npm/omggif@1.0.10/omggif.js), including GIF89a encoding and decoding interfaces and the MIT license notice in the source.
