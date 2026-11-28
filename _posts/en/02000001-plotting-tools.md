---
lang: en
translation_key: "02000001"
slug: plotting-tools
title: Drawing Tools
date: 2026-11-23 00:00:00 +0800
categories: [Study Notes, Drawing Tools]
tags: [Scientific Illustration, Data Visualization, Matplotlib, R, Inkscape, Origin]
description: Python and R plotting, Inkscape editing, Origin projects, and the roles of editable sources and publication files, illustrated with an environmental correlation matrix and links.
toc: true
math: false
---

Figures can convey content more directly and densely than text. Beyond displaying experimental data, they can borrow from engineering illustrations and LEGO instructions: concrete objects, stepwise changes, and local breakdowns help readers understand a process by looking at it.

This article introduces script-based plotting, graphical applications, and finally the role of an AI agent. Tool selection should consider whether a drawing can be edited manually after generation, not merely whether an image can be exported.

Two kinds of editability matter:

- **Data-level editing:** Changing the data, axis ranges, statistical method, or legend allows the chart to be recalculated and regenerated.
- **Graphic-object editing:** Text, lines, arrows, and modules can be selected in an editor and their positions, styles, or contents changed.

For example, exporting a correlation matrix and link diagram to a vector editor allows label, legend, and layout adjustments, but generally does not retain the original plotting library's data-to-graphics relationship. Keep **data and scripts, editable artwork, and final publication files** together.

## Example: A Correlation Matrix with Links

The following R-generated figure and its Inkscape workspace screenshot illustrate the division between scripted plotting and manual editing.

![Blue and orange squares at the lower left show relationships among environmental variables, while curves at the upper right connect variable nodes to 2_x, 4_x, 8_x, and 16_x](/assets/img/posts/02000001/02000001-001.png)

_**Figure 1. An R-generated correlation matrix and link diagram.** The lower-left matrix compares environmental variables; the upper-right links lead to `2_x`, `4_x`, `8_x`, and `16_x`. Read the color meanings with the legends in Figure 2._

Figure 1 contains two kinds of relationships:

- **Correlations between variables:** Labels include Temperature, DO, Salinity, and TN. The colorbar in Figure 2 is labeled “Spearman correlation,” ranging from −1 to 1, with blue for negative and orange for positive values. The measure is Spearman's rank correlation coefficient. Correlation describes how variables vary together; it alone does not establish causality.[^r-cor]
- **Links between variables and the right-hand nodes:** Figure 2's line legend, “Sensitivity level,” divides links into below −0.035, −0.035 to 0.035, and above 0.035. These are the figure's existing categories, not automatically correlation coefficients or statistical significance levels.

This article shows the images and workspace, not the original observations or sensitivity-analysis procedure.

## 1. Script-Based Plotting

Code-based plotting records inputs, drawing logic, and styles in a program. It is a useful first choice when data will change, several figures need consistent styling, or the same structure will be generated repeatedly.

For Figure 1, fix the variable order, matrix color scale, link categories, and export dimensions first. Recalculate correlations after updating observations, then regenerate the chart instead of manually recoloring squares in an editor.

### 1.1. Matplotlib: Fine Control of Scientific Data Charts

Matplotlib is a Python plotting library. A Figure represents the overall canvas, while Axes hold curves, ticks, labels, and other content. A two-panel experiment comparison, for example, can use one Figure and two Axes.[^mpl-figures]

For line charts, scatterplots, error bars, and publication figures requiring fine layout control, Matplotlib is worth learning first. Its strength is explicit styling; the trade-off is more code for complex layouts. Output formats include PNG, Scalable Vector Graphics (SVG), and Portable Document Format (PDF), selected by the filename extension.[^mpl-save]

#### Example: Inspect the Correlation Matrix First

If the main purpose is to inspect variable correlations, start with the matrix before adding links. The following reads a precomputed `correlation.csv`: its first row contains variable names, its first column contains the same names in the same order, and the remaining cells contain correlation coefficients. The R example below can export this file.

Assume Python 3.10 or later, Matplotlib 3.6 or later, NumPy, and pandas. After installing dependencies, save the script as `plot_correlation.py` beside the CSV and run it.

```shell
python -m pip install matplotlib numpy pandas
python plot_correlation.py
```

```python
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
import numpy as np
import pandas as pd

corr = pd.read_csv('correlation.csv', index_col=0)
assert corr.index.tolist() == corr.columns.tolist()
values = corr.to_numpy(dtype=float)
assert np.isfinite(values).all() and (np.abs(values) <= 1).all()
assert np.allclose(values, values.T)
masked = np.ma.array(values, mask=np.triu(np.ones_like(values, dtype=bool)))
colours = LinearSegmentedColormap.from_list(
  'blue_white_orange', ['#3B64A3', '#F7F7F7', '#F5A23B'],
)
plt.rcParams.update({'font.size': 9, 'svg.fonttype': 'none'})
fig, ax = plt.subplots(figsize=(7, 6), layout='constrained')
image = ax.imshow(masked, cmap=colours, vmin=-1, vmax=1)
ax.set_xticks(range(len(corr)), corr.columns, rotation=45, ha='right')
ax.set_yticks(range(len(corr)), corr.index)
fig.colorbar(image, ax=ax, label='Spearman correlation')
fig.savefig('correlation_matrix.svg', facecolor='white')
plt.close(fig)
```

The expected output is a lower-triangular matrix with a fixed −1 to 1 scale for comparison across updates. Full colored cells are used here; this does not reproduce Figure 1's varying square sizes or sensitivity links.

`figsize=(7, 6)` specifies the canvas dimensions in inches. If an additional PNG is saved with `dpi=300`, the expected size is 2100 × 1800 pixels. Dots per inch (DPI) mainly affects raster output and rasterized portions of vector files.[^mpl-figures][^mpl-save]

#### Retaining Manual Editability

Matplotlib can convert SVG text to paths by default. Setting `svg.fonttype='none'` preserves ordinary labels as text, making them easier to edit in Inkscape. The device displaying or editing the file needs the relevant fonts. Formulas and special text require separate checks.[^mpl-fonts]

Return to the script to change variable order, correlation methods, or link categories. Move annotations and arrange legends in an SVG copy. Save that copy separately, for example as `correlation_edited.svg`, so the next script run does not overwrite manual work.

### 1.2. Seaborn: Quickly Organizing Matrix Plots

Seaborn builds on Matplotlib and emphasizes relationships between data and visual elements. Its `heatmap()` accepts a correlation matrix, can mask the upper triangle, and supports color ranges and cell boundaries. It receives an already computed matrix; it does not choose a correlation method for this article.[^sns-intro][^sns-heatmap]

With `corr` and `colours` from the previous section, install Seaborn and replace the `imshow()` plotting section with:

```python
import seaborn as sns

fig, ax = plt.subplots(figsize=(7, 6), layout='constrained')
sns.heatmap(
  corr, mask=np.triu(np.ones(corr.shape, dtype=bool)),
  cmap=colours, vmin=-1, vmax=1, center=0,
  square=True, linewidths=0.5,
  cbar_kws={'label': 'Spearman correlation'}, ax=ax,
)
fig.savefig('correlation_seaborn.svg', facecolor='white')
plt.close(fig)
```

This code relies on the previous NumPy import, CSV loading, and SVG text setting. It also requires `python -m pip install seaborn`. The expected result remains a lower-triangular heatmap, useful for inspecting order, labels, and colors. Reproducing Figure 1's squares and curves requires additional geometry and relationships beyond a heatmap function.

### 1.3. R: Organizing Matrices, Links, and Legends in Layers

R has extensive visualization tools. For a combination like Figure 1, ggplot2 can draw matrix backgrounds, value squares, curves, nodes, and labels in separate layers, then apply a shared theme and export size. Its grammar of graphics combines data, visual mappings, geometric objects, and themes.[^ggplot-intro]

For example, square fills represent correlation coefficients, curve colors represent confirmed sensitivity categories, and labels identify variables and nodes. These objects can share one canvas while using separate data tables and legends.

| Tool | Main purpose | Role in this example |
| --- | --- | --- |
| ggplot2 | Layered plotting of data and graphic objects | Arrange the lower-triangular matrix, curves, nodes, and legends |
| svglite | Export SVG with ordinary text objects | Keep labels and legends available for Inkscape layout editing |
| patchwork | Combine independent plots | Arrange multiple panels if a separate statistical chart is added |

The matrix and links here need shared coordinates; they do not need to be split into subplots and recombined. patchwork assembles independent plots, while svglite provides editable SVG output.[^patchwork][^svglite]

#### Example: Organize a Similar Figure with Two Data Tables

The plotting inputs have two parts. Values in comma-separated values (CSV) files should come from actual data and analysis, not estimates made from the image.

| Input file | Required contents | Purpose |
| --- | --- | --- |
| `environment.csv` | One observation per row, one numerical variable per column, and variable names in the first row | Compute Spearman correlations between variables |
| `links.csv` | Columns `variable`, `target`, and `level` | Supply existing links and their confirmed categories |

`variable` must match a column name in the environmental data. `target` uses `2_x`, `4_x`, `8_x`, or `16_x`. `level` uses the strings `< -0.035`, `-0.035 - 0.035`, or `> 0.035`. The code reads these categories directly; it does not reconstruct the original sensitivity analysis or add significance tests.

The following is a structural example. Assume R, ggplot2 3.4 or later, and svglite; first run `install.packages(c('ggplot2', 'svglite'))`. After preparing real CSV files, save the code as `plot_environment.R` and run `Rscript plot_environment.R` in the same directory.

```r
library(ggplot2)

env <- read.csv('environment.csv', check.names = FALSE)
links <- read.csv('links.csv', check.names = FALSE)
stopifnot(nrow(env) >= 3, ncol(env) >= 2,
          !anyDuplicated(names(env)),
          all(vapply(env, is.numeric, logical(1))),
          all(is.finite(as.matrix(env))),
          all(vapply(env, function(x) length(unique(x)) > 1, logical(1))))
# This example requires complete observations; plotting does not impute or drop missing values.
corr <- cor(env, method = 'spearman', use = 'all.obs')
vars <- colnames(corr)
n <- length(vars)

cells <- expand.grid(row = seq_len(n), col = seq_len(n))
cells <- subset(cells, row > col)
cells$rho <- corr[cbind(cells$row, cells$col)]
cells$x <- cells$col
cells$y <- n + 1 - cells$row
# Square area is proportional to absolute correlation here; this need not match the original figure.
cells$side <- 0.8 * sqrt(abs(cells$rho))

nodes <- data.frame(variable = vars, x = seq_len(n), y = n:1)
targets <- data.frame(
  target = c('2_x', '4_x', '8_x', '16_x'),
  xend = n * c(0.95, 1.15, 1.35, 1.55),
  yend = n * c(0.95, 0.72, 0.49, 0.26)
)
levels <- c('< -0.035', '-0.035 - 0.035', '> 0.035')
stopifnot(all(c('variable', 'target', 'level') %in% names(links)),
          nrow(links) > 0,
          all(links$variable %in% vars),
          all(links$target %in% targets$target),
          all(links$level %in% levels))
edges <- merge(merge(links, nodes, by = 'variable'), targets, by = 'target')
edges$level <- factor(edges$level, levels = levels)

figure <- ggplot() +
  geom_tile(data = cells, aes(x, y), width = 1, height = 1,
            fill = 'white', colour = '#9A9A9A', linewidth = 0.25) +
  geom_tile(data = cells, aes(x, y, fill = rho, width = side, height = side),
            colour = '#777777', linewidth = 0.25) +
  geom_curve(data = edges,
             aes(x, y, xend = xend, yend = yend, colour = level),
             curvature = -0.12, linewidth = 0.55) +
  geom_point(data = nodes, aes(x, y), shape = 21, size = 2,
             fill = '#EF6C61', colour = '#3B64A3') +
  geom_point(data = targets, aes(xend, yend), shape = 21, size = 2,
             fill = '#EF6C61', colour = '#3B64A3') +
  geom_text(data = targets, aes(xend, yend, label = target),
            hjust = -0.25, size = 3) +
  scale_fill_gradient2(name = 'Spearman correlation', limits = c(-1, 1),
                       low = '#3B64A3', mid = '#F7F7F7', high = '#F5A23B') +
  scale_colour_manual(name = 'Sensitivity level', drop = FALSE,
                       values = setNames(c('#3B64A3', '#D9DDE2', '#F08045'),
                                         levels)) +
  scale_x_continuous(breaks = seq_len(n), labels = vars,
                     limits = c(0.4, 1.75 * n)) +
  scale_y_continuous(breaks = seq_len(n), labels = rev(vars),
                     limits = c(0.4, n + 0.6)) +
  coord_fixed() +
  labs(x = NULL, y = NULL) +
  theme_minimal(base_size = 10) +
  theme(panel.grid = element_blank(), legend.position = 'left',
        axis.text.x = element_text(angle = 45, hjust = 1))

dir.create('figures', showWarnings = FALSE)
write.csv(corr, 'correlation.csv')
ggsave('figures/environment.svg', plot = figure,
       device = svglite::svglite, width = 24, height = 16,
       units = 'cm', bg = 'white')
saveRDS(figure, 'figures/environment.rds')
writeLines(capture.output(sessionInfo()), 'figures/r_session.txt')
```

The expected outputs are a correlation-matrix CSV, an SVG containing lower-triangular squares and right-hand links, an R plot object, and an environment record. `geom_tile()` arranges the matrix rectangles, and `geom_curve()` connects variables to target nodes. The two legends come from the `fill` and `colour` mappings.[^r-cor][^ggplot-tile][^ggplot-curve][^ggplot-save]

This code has only passed R syntax parsing. It has not been run with the original CSV data or used to generate a figure. It is not Figure 1's original script. Node positions, curvature, and square areas are example layout conventions. Before use, confirm variable names, missing-value handling, the basis for sensitivity categories, and whether line styles or text are needed to reinforce category distinctions.

#### Continuing After Export

The CSV and `.R` script retain data and plotting logic, `.rds` saves the R plot object, and `r_session.txt` records the environment. Reloading requires compatible R and package versions. An `.rds` file is not a project that can be drag-edited in arbitrary software.[^r-serialization]

svglite's SVG output retains ordinary labels as text objects for further Inkscape editing. The receiving machine still needs suitable fonts; inspect Chinese labels and formulas in the actual output. Return to R for data, correlation, or link-category changes, and use an SVG copy for legend and label adjustments.[^svglite]

### 1.4. Plotly: Interactive Web Charts

Plotly suits website charts where readers need to hover over values, zoom axes, or toggle curves. It can generate interactive HyperText Markup Language (HTML) files and export static images separately.[^plotly-html][^plotly-static]

For Figure 1's many variable names, a web version could let readers hover over a pair of variables to inspect their correlation, while the article retains a static figure.

#### Example: An Interactive Matrix

Assume Python 3.10 or later, Plotly 6, and pandas. Prepare the previous `correlation.csv`, save the code as `plot_interactive.py`, run `python -m pip install plotly pandas`, then execute `python plot_interactive.py`:

```python
import pandas as pd
import plotly.express as px

corr = pd.read_csv('correlation.csv', index_col=0)
fig = px.imshow(
  corr, zmin=-1, zmax=1, aspect='equal',
  color_continuous_scale=['#3B64A3', '#F7F7F7', '#F5A23B'],
  labels={'color': 'Spearman correlation'},
)
fig.update_xaxes(side='bottom', tickangle=45)
fig.write_html('correlation_interactive.html', include_plotlyjs=True)
fig.write_json('correlation_interactive.json')
```

The expected outputs are a browser-viewable matrix heatmap and a JavaScript Object Notation (JSON) chart file. This example retains the full matrix and exposes values on hover, without Figure 1's right-hand links. `imshow()` displays the supplied matrix rather than recalculating correlations.[^plotly-heatmap]

HTML is for display; JSON can reload the chart description. For example, `plotly.io.read_json('correlation_interactive.json')` in a compatible environment loads the chart for further code-based editing. It is not a general-purpose drag-and-drop project file, and cross-version compatibility needs checking.[^plotly-json]

Use `fig.write_image(...)` for SVG or PDF export. According to the official documentation consulted for this article, static export uses Kaleido and requires compatible Chrome or Chromium. Some Web Graphics Library (WebGL) charts can contain raster images even when exported to SVG; those parts are not individually editable vector objects.[^plotly-static]

Self-contained HTML embeds the plotting library for easier sharing but produces larger files. Choose embedded code, shared local dependencies, or external loading according to the website's needs. Check mobile dimensions and retain text explanations or static alternatives for important conclusions.[^plotly-html]

## 2. Graphical Drawing Applications

Graphical applications emphasize modifying artwork through the mouse and settings panels. Two tools with different roles are highlighted here: Inkscape for vector schematics and layout, and Origin for scientific charts retaining data relationships. Both can complement scripts.

### 2.1. Inkscape: Schematics and Vector Layout

Inkscape primarily uses SVG. Inkscape SVG can preserve additional editor information, while plain SVG is useful for exchange and publication. The official guide recommends retaining an Inkscape SVG original and saving or exporting other formats separately to avoid losing layers, guides, and editing information.[^inkscape-save][^inkscape-export]

Use it for method diagrams and for arranging labels and legends from scripts. Figure 2 shows this example in the Inkscape workspace.

![The Inkscape workspace shows the environmental matrix and right-hand links, with a Sensitivity level line legend and Spearman correlation colorbar to the left and the Fill and Stroke panel on the right](/assets/img/posts/02000001/02000001-002.png)

_**Figure 2. Arranging artwork in Inkscape.** The screenshot includes the application interface and shows the link-category legend and correlation colorbar to the left of the plot._

Check the distance between legends and the plot, crowded variable labels, and margins around right-hand nodes. To change correlation values or link categories, return to the data and scripts, regenerate, and update the layout copy.

#### Example: A Three-Stage Processing Diagram

Assuming Inkscape is installed, an example procedure is:

1. Create a document and set its dimensions, or open an existing SVG original.
2. Draw three rectangles and add separate text objects for “Input data,” “Processing,” and “Output.”
3. Connect them with arrowed lines and arrange spacing with alignment and distribution.
4. Group objects by module, retaining text instead of converting all labels to outlines in the working original.
5. Save as `pipeline.svg` using Inkscape SVG, then export a website copy or PDF.

Figure 3 combines the three-stage diagram with the author's Layers and Objects panel screenshot to show the separate objects for text, rectangles, and connectors.

![A three-stage flow at the top contains rectangles, separate text, and arrows; the real Inkscape panel screenshot below selects the stage-output-label text object and lists rect3 separately from two connector paths](/assets/img/posts/02000001/02000001-005.svg)

_**Figure 3. Independent objects and text editing.** **a.** A three-stage diagram whose arrows indicate processing from input to output. **b.** In the real panel screenshot, the selected `stage-output-label` has a text-type T icon and is separate from rectangle `rect3`; the `Connections` layer contains two independent paths. This is a composition of vector artwork and a panel screenshot, not a full-workspace capture. The diagram retains editable text, shapes, and connectors; the panel screenshot is an embedded raster image._

#### Boundaries When Editing Script Output

For example, importing R's `environment.svg` into Inkscape allows label and legend adjustments. To change matrix values, variable order, or link categories, return to the script and update the layout after regenerating.

Check two things in particular:

- **Does text remain text?** Outlined text can be reshaped but cannot be edited as ordinary text.
- **Is the SVG merely an embedded image?** Placing a PNG inside an SVG does not recover its curves, axes, and labels as vector objects. SVG can contain both vectors and raster images.[^mpl-fonts][^svg-spec]

Inspect file structure before layout editing. Keep original scripts for data charts and grouped, layered SVGs with editable text for hand-drawn schematics.

### 2.2. Origin/OriginPro: Retaining Data–Chart Relationships

Origin suits workflows that manage experimental data and scientific charts in a graphical interface. Unlike a vector editor receiving only a final SVG, an Origin project can hold worksheets and charts for continued data-oriented editing. Save project files separately from exported images.[^origin-samples][^origin-project]

For Figure 1's environmental variables, put observations in worksheet rows and variables in columns. Retain analysis inputs, settings, and results in the project rather than importing only a PNG.

#### Example: Retain Environmental Data and Matrix Results

Assuming Origin is installed and working:

1. Import `environment.csv`; check numerical columns, observation alignment, and missing-value handling against the analysis plan.
2. Use the installed version's correlation analysis, explicitly select Spearman, and check the feature's licensing requirements.
3. Save the correlation table or matrix and plot it using a fixed −1 to 1 color range.
4. Save externally calculated links in another worksheet, retaining variable names, target nodes, and category definitions. Do not interpret link colors as correlation coefficients.
5. Save worksheets, results, and charts to `environment.opju`, then close and reopen it for inspection.
6. Export images separately for the publication target.

This is an organizational example, not an Origin-tested procedure or a claim that it automatically reproduces Figure 1's squares and links. Arrange the combination according to the available features, or use scripts and Inkscape.

Origin also provides the `originpro` package for external Python automation of data access, chart creation, and exports. The official documentation describes a Windows workflow requiring Origin 2021 or later installed locally. This offers an entry point for agent assistance, but installing the Python package does not replace Origin itself.[^origin-python]

### 2.3. Organize Content Like Assembly Instructions

Engineering illustrations and LEGO instructions offer more than neat lines or 3D-looking objects. They break a whole into recognizable parts and show how those parts combine or change. This article discusses that explanatory approach, not a requirement to turn every scientific schematic into an engineering drawing with dimensions, tolerances, and manufacturing information.

First decide the one question readers should understand after viewing the figure, then organize a concrete example around it. Using fewer words works only when objects, positions, colors, and steps provide the explanation.

#### From the Whole to Its Parts and Back to the Result

Suggested design principles:

1. **Establish the whole first:** Show inputs, main components, or the completed state so readers know what is being broken down.
2. **Highlight one change per step:** Keep direction, scale, and spatial relationships consistent, emphasizing additions or active parts while fading the rest.
3. **Keep separated parts traceable:** An exploded view separates overlapping components while preserving assembly direction and correspondence.[^exploded-view] For abstract methods, use branches, local magnification, and numbering to explain hierarchy. Choose according to explanatory need, not decorative depth.
4. **Replace empty boxes with concrete objects:** Show actual values, pixel cells, or samples for data processing, and components with connection points for structures.
5. **Give markings stable meanings:** Solid arrows might indicate processing order and dashed leaders local correspondence. A color should retain its role across steps.
6. **Keep necessary text:** Retain step numbers, units, direction, legends, and key parameters. Put longer explanations in prose or captions and keep internal labels short.

These are organizational recommendations. Dense information does not require everything to occupy one crowded panel. Several small views can explain a process in a fixed reading order.

#### Example: Four Views of a Sliding Window

Suppose a sliding window turns a sequence into prediction samples. Given `[2, 4, 6, 8, 10]`, take three consecutive values as input and the next as the target. This is a simplified example of constructing predictive inputs from fixed-length historical segments.[^time-windows]

| View | What to draw | What readers should understand |
| --- | --- | --- |
| a. Whole sequence | Five equal-sized value cells from left to right | The sequence's order and length |
| b. First sample | Outline `[2, 4, 6]` in blue and highlight target `8` in orange | Three historical values correspond to one next-value target |
| c. Move right one position | Keep cells fixed, outline `[4, 6, 8]`, and highlight `10` | The sampling rule stays unchanged as the window moves |
| d. Summary | Arrange the two inputs as rows paired with `8` and `10` | Two samples result, each with three input values |

Keep only a.–d. labels, values, short annotations, and movement direction inside the figure. Blue marks inputs, orange targets, and other values are faded. A value can change roles across steps, so color represents its current role rather than its identity. The concrete example explains the rule beyond three abstract “data → processing → output” boxes.

Figure 4 expands the rule into four views.

![A length-three window moves one position along 2, 4, 6, 8, 10, producing input 2, 4, 6 with target 8 and input 4, 6, 8 with target 10](/assets/img/posts/02000001/02000001-003.svg)

_**Figure 4. Constructing prediction samples with a sliding window.** **a.** The original sequence. **b.** The first three values form the input and the next value, 8, the target. **c.** Moving one position gives input 4, 6, 8 and target 10. **d.** The two resulting samples. Blue outlines mark input windows, orange rounded cells mark targets, and gray marks currently unused values. Arrows indicate next-value relationships or window movement. This is a rule illustration, not an experimental result._

#### Retain Structure for Manual Editing

Organize each step as a group, retaining objects, numbers, leaders, and text inside it. Move a step as a whole, then enter its group for local adjustments. Inkscape supports nested grouping and editing within groups.[^inkscape-groups]

For example, group each value cell's rectangle and text, then group each view's cells, outlines, and arrows at a higher level. Retain an unannotated base drawing for future data changes or rearrangement.

### 2.4. Image Formats: Separate Working Originals from Publication Files

**Vector graphics** describe a picture with shapes, paths, and text, making them suitable for curves, schematics, and annotations. **Raster graphics** record pixels, suiting photographs and other pixel-based material. A vector curve can be redrawn as it is enlarged, whereas a low-resolution screenshot becomes pixelated.[^svg-faq]

A filename extension suggests a format, not its editability. SVG and PDF can mix vector and raster content; open the file to inspect it.[^svg-spec][^plotly-static]

| File type | Recommended role | Editing considerations |
| --- | --- | --- |
| Data and `.py`/`.R` scripts | Preserve inputs, processing, and generation logic | Regenerate after changing data or statistical methods |
| R `.rds` plot object | Reload a plot in a compatible R environment | Retain scripts, data, and package records too; it does not replace them |
| Inkscape SVG | Preserve diagrams and edited layout originals | Retain text, groups, layers, and necessary editor information |
| Plain SVG | Website curves, structural diagrams, and vector exchange | Check fonts, embedded images, and object organization |
| PDF | Paper layout, exchange, and submission according to the target | Not a drawing-project substitute; check fonts and rasterized parts |
| PNG | Website previews or raster publication targets | Axes and curves cannot be directly edited with their original chart semantics |
| TIFF | Use when required for submission | Export at the final size, resolution, and required compression |
| `.opju` | Preserve Origin worksheets and charts | Requires compatible software and an appropriate environment |
| Plotly HTML and JSON | Interactive display and reloading chart descriptions | HTML is not a general drawing project; JSON needs compatible Plotly |

The cited documentation describes these format capabilities; follow the target publisher's submission formats and resolution requirements. Nature's final-artwork guide emphasizes editable text and vector line artwork and gives separate raster-resolution requirements. These cannot be reduced to “export everything at 300 DPI.”[^inkscape-save][^inkscape-export][^origin-project][^plotly-json][^artwork]

#### Decide the Display Size Before Exporting

For a hypothetical raster delivery requiring a width of 8 cm at 300 DPI, the necessary width is approximately `8 / 2.54 × 300 ≈ 945` pixels.

At the final display size, check:

- Legibility of ticks, units, formulas, and legends.
- Consistency of fonts, strokes, and labels across panels.
- Important categories distinguished by styles, symbols, or text as well as color.
- Mobile horizontal scrolling and legibility on light and dark website backgrounds.
- Contrast of dark text and light lines when using transparency.

Retain editable text in source files. If the final delivery requires outlines or another font treatment, work on a copy and inspect the output. The target platform determines specific font requirements.[^mpl-fonts][^artwork]

## 3. Agent-Assisted Drawing

All the preceding tools work without an agent, but manual drawing and adjustment take effort. Establish the figure's purpose, data meaning, and required editability before asking an agent to generate or modify it.

### 3.1. Prioritize Source Deliverables

For an agent that can read and write project files and run commands, start with files and scripts. The agent writes a plotting script or SVG, the author checks data and structure, and an editor supports further adjustment. Limit commands and file access to a clearly defined working directory.

| Goal | Suggested deliverables | Manual handoff |
| --- | --- | --- |
| Experimental curves and statistical charts | Data, Python/R scripts, environment records, and SVG/PDF previews | Use scripts for data and plotting logic; Inkscape for layout |
| Method or system diagram | SVG with separate shapes and text | Edit objects and layout in Inkscape |
| Assembly-style explanation | Step sketches and SVG grouped by step and component | Adjust examples, correspondence, reading order, and local labels |
| Origin scientific chart | Data, automation scripts, `.opju` project, and preview | Edit worksheets, axes, and chart settings in Origin |
| Interactive web chart | Data, script, Plotly JSON, and HTML | Edit in a compatible environment and inspect web display |

For example, ask for stable module names, text objects, and logical groups when requesting a diagram. The resulting SVG is easier to take over than one that merely looks finished.

### 3.2. Use MCP for a Defined Need

Model Context Protocol (MCP) connects agents to external tools. Codex documents MCP-server configuration, but client support for the protocol does not mean every drawing application has a suitable server.[^codex-mcp]

First consider whether existing interfaces suffice:

- Let the agent modify and run Python or R chart scripts.
- Generate or edit Inkscape SVG files, then inspect them in the application.
- Generate Origin projects through an installed and configured `originpro` automation interface.

Inkscape already provides command-line export of local SVGs to PNG or PDF, which may avoid the need for a third-party MCP server.[^inkscape-cli]

```shell
inkscape pipeline.svg --export-type=png --export-filename=pipeline.png
inkscape pipeline.svg --export-type=pdf --export-filename=pipeline.pdf
```

These commands assume `inkscape` is on the command search path. On Windows, use the installation directory's command-line executable if needed.

If a third-party bridge is necessary, check maintenance, source code, file-access scope, and data handling, then verify it on test copies. Distinguish generating local files, calling remote services, and controlling an open application window. “Supports MCP” alone does not establish actual capabilities.

### 3.3. A Reusable Drawing Request

For an experimental chart, replace the paths, metrics, and outputs in this request:

```text
Plot the supplied CSV as an experimental comparison.
Explain how fields map to graphical elements first.
Preserve the original data and do not invent experimental results.

Use Matplotlib, save the Python script, and record dependency versions.
Explain the basis for missing-value handling, aggregation, error bars, and transforms.
Do not add error bars without information about repeated experiments.

Deliver SVG, PDF, and PNG, retaining ordinary SVG labels as text.
Save generated originals separately from manual edits; do not overwrite existing files.

Check that outputs exist and inspect the rendered result.
Report the environment, verified steps, and anything that could not be verified.
```

For a schematic, substitute requirements for independent objects, editable text, module groups, and arrows consistent with the explanation. For Origin, explicitly require an `.opju` project containing data and charts, not just an exported image.[^svg-spec][^origin-project]

For an assembly-style explanation, add these constraints and request a stepwise plan before the finished artwork:

```text
Explain with a concrete example, not just abstract boxes and paragraphs.
Organize views as whole, breakdown, stepwise changes, and result.
Highlight one change per step.
Keep an object's shape, numbering, and orientation consistent across steps.
Use colors only for agreed roles.
Explain arrows, dashed lines, and colors; retain key parameters and short labels.
Deliver editable SVG grouped by step and component, retaining text objects.
Check that steps correspond to the whole without missing or contradictory relationships.
```

### 3.4. Manual Review Remains Part of Delivery

Split agent work into confirming structure or data mappings, generating and viewing, and manual adjustment. After successful execution, still check:

1. **Data and conclusions:** Can values be traced to inputs, with clear units, sample sizes, and statistical treatment?
2. **Visual expression:** Do ranges, line styles, legends, fonts, and layout communicate accurately?
3. **Editability:** Are SVG objects independent and text editable? Does an Origin project retain worksheets and charts?
4. **Publication:** Do exports open correctly and remain legible under web scaling and theme changes?
5. **Data boundaries:** Was unpublished research sent to external services? Local drawing software does not mean the agent's data processing stays entirely local.

Figure 5 separates the script and Origin project routes.

![The script route generates an original SVG from environmental data and links, then uses Inkscape for layout and export; the Origin route retains data and a project before export, and both return to sources when data change](/assets/img/posts/02000001/02000001-004.svg)

_**Figure 5. Sources, manually edited artwork, and publication files.** **a.** CSV data and an R script generate an SVG, Inkscape saves a manual-layout copy, and publication files are exported. **b.** Origin retains data and charts in a project before image export. Blue solid arrows indicate generation or export; orange dashed return arrows show that data changes require regeneration from scripts or projects, not dragging graphic objects instead of recalculating._

## Summary

For scientific data charts, use Matplotlib and Seaborn or consider R's ggplot2, patchwork, and svglite for matrices, links, themes, and editable exports. Consider Plotly when web interaction is needed. For manual editing, Inkscape suits schematics and layout, while Origin suits retaining data–chart relationships in a graphical workflow.

For explanations of methods and structures, borrow from assembly instructions: introduce a concrete whole, break it into parts and steps, and use stable visual correspondence to reduce the need for text.

Tools can be combined, but give each a clear responsibility. Scripts and projects preserve data relationships, vector originals preserve manual edits, and exports provide final displays. An agent assists with generation and iteration; the deliverable should be an inspectable source that another person can take over, not merely an image.

## References

These sources are official tool documentation, the SVG specification, and a publisher's artwork guide.

[^mpl-figures]: Matplotlib. [Introduction to Figures](https://matplotlib.org/stable/users/explain/figure/figure_intro.html).
[^mpl-save]: Matplotlib. [matplotlib.pyplot.savefig](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.savefig.html).
[^mpl-fonts]: Matplotlib. [Matplotlib configuration — rcParams](https://matplotlib.org/stable/users/explain/customizing.html). See `svg.fonttype` under SVG backend parameters.
[^ggplot-intro]: ggplot2. [Introduction to ggplot2](https://ggplot2.tidyverse.org/articles/ggplot2.html).
[^ggplot-save]: ggplot2. [Save a ggplot with sensible defaults](https://ggplot2.tidyverse.org/reference/ggsave.html).
[^patchwork]: patchwork. [Plot Assembly](https://patchwork.data-imaginist.com/articles/guides/assembly.html).
[^svglite]: svglite. [An SVG Graphics Device](https://svglite.r-lib.org/). See Editability and Font support.
[^r-serialization]: R. [Serialization Interface for Single Objects](https://stat.ethz.ch/R-manual/R-devel/library/base/html/readRDS.html).
[^exploded-view]: Autodesk. [Animation overview](https://help.autodesk.com/cloudhelp/ENU/Fusion-Animate/files/GUID-25E6D2E0-8057-4BFF-93B3-E7AEE2C4404A.htm). See the organization of components, assemblies, and exploded views.
[^time-windows]: TensorFlow. [Time series forecasting](https://www.tensorflow.org/tutorials/structured_data/time_series). See Data windowing.
[^inkscape-groups]: Inkscape. [Grouping Objects](https://inkscape-manuals.readthedocs.io/en/latest/grouping.html).
[^sns-intro]: Seaborn. [An introduction to seaborn](https://seaborn.pydata.org/tutorial/introduction.html).
[^plotly-html]: Plotly. [Interactive HTML Export in Python](https://plotly.com/python/interactive-html-export/).
[^plotly-static]: Plotly. [Static Image Export in Python](https://plotly.com/python/static-image-export/).
[^plotly-json]: Plotly. [plotly.io package](https://plotly.com/python-api-reference/generated/plotly.io.html). See `read_json` and `write_json`.
[^inkscape-save]: Inkscape. [Saving Your Work](https://inkscape-manuals.readthedocs.io/en/latest/saving.html).
[^inkscape-export]: Inkscape. [Exporting to other File Formats](https://inkscape-manuals.readthedocs.io/en/latest/export-other-formats.html).
[^inkscape-cli]: Inkscape. [Using the Command Line](https://wiki.inkscape.org/wiki/Using_the_Command_Line).
[^origin-python]: OriginLab. [Python (External)](https://docs.originlab.com/externalpython/).
[^origin-samples]: OriginLab. [External Python Code Samples](https://docs.originlab.com/externalpython/external-python-code-samples/).
[^origin-project]: OriginLab. [originpro.project Namespace Reference](https://docs.originlab.com/originpro/namespaceoriginpro_1_1project.html). See opening and saving projects.
[^svg-spec]: W3C. [Scalable Vector Graphics (SVG) 2 — Introduction](https://www.w3.org/TR/SVG/intro.html).
[^svg-faq]: W3C. [SVG FAQ](https://www.w3.org/Graphics/SVG/WG/wiki/SVG_FAQ).
[^artwork]: Nature. [Guide to Preparing Final Artwork](https://www.nature.com/documents/aj-artworkguidelines.pdf).This guide illustrates a specific publisher's requirements; it does not replace the target journal's author instructions.
[^codex-mcp]: OpenAI. [Model Context Protocol](https://developers.openai.com/codex/mcp/).
[^r-cor]: R. [Correlation, Variance and Covariance (Matrices)](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/cor.html). See Spearman correlation and missing-value handling.
[^sns-heatmap]: Seaborn. [seaborn.heatmap](https://seaborn.pydata.org/generated/seaborn.heatmap.html).
[^ggplot-tile]: ggplot2. [Rectangles](https://ggplot2.tidyverse.org/reference/geom_tile.html).
[^ggplot-curve]: ggplot2. [Line segments and curves](https://ggplot2.tidyverse.org/reference/geom_segment.html).
[^plotly-heatmap]: Plotly. [Heatmaps in Python](https://plotly.com/python/heatmaps/).
