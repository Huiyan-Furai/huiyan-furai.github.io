---
lang: zh-CN
translation_key: "02000001"
slug: plotting-tools
title: 绘图工具
date: 2026-11-23 00:00:00 +0800
categories: [学习笔记, 绘图工具]
tags: [科研绘图, 数据可视化, Matplotlib, R语言, Inkscape, Origin]
description: 以环境变量相关性矩阵与连线图为例，介绍Python与R绘图、Inkscape编辑、Origin工程，以及可编辑源文件与发布文件的分工。
toc: true
math: false
---

图表相比文字能直观地表示内容，并且信息更密集。除了展示实验数据，还可以借鉴工程插图和乐高说明书的表达方式，用具体对象、分步变化和局部拆解解释内容，让读者通过看图理解过程。

本文先介绍代码脚本绘图，再介绍图形界面软件，最后讨论智能体（AI Agent，以下简称agent）如何参与。选择工具时，重点考虑图稿能否在生成后继续人工编辑，而不只是能否导出一张图片。

本文考虑两种“可编辑”：

- **数据层面的编辑**：修改数据、坐标范围、统计方法或图例后，图表可以重新计算和生成。
- **图形对象层面的编辑**：在编辑器中选中文字、线条、箭头和模块，修改位置、样式或内容。

例如，把相关性矩阵与连线图导出后放入矢量编辑器，可以调整标签、图例和版面，但通常不会保留原绘图库中“数据与图形联动”的关系。为此，本文建议同时保存**数据与脚本、可编辑图稿、最终发布文件**。

## 本文示例：相关性矩阵与连线图

本文使用下面这张R绘图结果，以及它在Inkscape中的工作区截图，说明脚本绘图与人工编辑的分工。

![左下方以蓝橙色方块排列环境变量之间的关系，右上方的曲线将变量节点连接到2_x、4_x、8_x和16_x四个节点](/assets/img/posts/02000001/02000001-001.png)

_**图1｜R绘制的相关性矩阵与连线图。** 左下方为环境变量之间的矩阵，右上方为通向`2_x`、`4_x`、`8_x`和`16_x`的连线。具体配色含义可结合图2中的图例阅读。_

图1包含两种关系：

- **变量之间的相关性**：横纵方向出现Temperature、DO、Salinity、TN等标签。图2中的色标标为“Spearman correlation”，蓝色一端为负值，橙色一端为正值，范围为−1到1。下文将它称为斯皮尔曼秩相关系数（Spearman's Rank Correlation Coefficient）。相关性描述变量共同变化的关系，不能单凭它确定因果关系。[^r-cor]
- **变量与右侧节点之间的连线**：图2中的线条图例标为“Sensitivity level”，将连线分为小于−0.035、−0.035到0.035、大于0.035三档。这是图中已有的分档，不能直接当作相关系数或统计显著性水平。

本文展示图像与工作区，不提供原始观测数据和敏感性计算流程。

## 一、代码脚本绘图

代码绘图把输入数据、绘图逻辑和样式写成程序。对于需要更新数据、统一多张图的风格，或反复生成相同结构图表的任务，本文建议优先考虑这条路线。

例如绘制图1，可以先固定变量顺序、矩阵色标、连线分档和导出尺寸。更新观测数据后重新计算相关性，再生成图，而不是在编辑器中手动改变方块颜色。

### 1. Matplotlib：精细控制科研数据图

Matplotlib是Python绘图库，可以通过画布（Figure）和坐标区域（Axes）组织单图与多子图。画布对应整张图，坐标区域承载曲线、刻度、标签等内容。例如，一张左右排列的实验对比图，可以由一个Figure和两个Axes组成。[^mpl-figures]

对于折线图、散点图、误差棒和需要细调布局的论文图，建议先了解Matplotlib。它的优势在于能明确设置各项样式，代价是复杂排版需要编写更多代码。保存时可按扩展名输出PNG、可缩放矢量图形（Scalable Vector Graphics，SVG）和便携式文档格式（Portable Document Format，PDF）等文件。[^mpl-save]

#### 示例：先检查相关性矩阵

如果主要目的是检查变量之间的相关性，可以先绘制矩阵，不急着加入右侧连线。下面读取已计算好的`correlation.csv`：首行为变量名，首列为同序的变量名，其余单元格为相关系数。该文件可由后文的R示例导出。

假设使用Python 3.10或以上、Matplotlib 3.6或以上，以及NumPy与pandas。安装依赖后，将代码保存为`plot_correlation.py`，与CSV放在同一目录执行。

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

预期生成下三角矩阵图，色标固定为−1到1，便于多次更新后比较。这里用整块色格显示数值，未复现图1中大小不一的方块，也没有绘制敏感性连线。

`figsize=(7, 6)`以英寸指定画布尺寸。如果另外保存PNG，并设置`dpi=300`，预期尺寸为2100×1800像素。每英寸点数（Dots Per Inch，DPI）主要影响栅格输出及矢量文件中的栅格化部分。[^mpl-figures][^mpl-save]

#### 怎样保留人工编辑能力

Matplotlib默认可以把SVG文字转成路径。简单来讲设置`svg.fonttype='none'`后，普通文字以文本形式保留，更方便在Inkscape等编辑器中修改，但接手编辑或显示的设备需要具有相应字体。公式和特殊文字的输出还需单独检查。[^mpl-fonts]

例如，修改变量顺序、相关性计算方法或连线分档时，应回到脚本重新生成。只需移动说明标签、整理图例时，可以在SVG副本中处理。本文建议把后者另存为`correlation_edited.svg`，保留脚本生成的原稿，避免下次运行时覆盖人工修改。

### 2. Seaborn：快速整理矩阵图

Seaborn建立在Matplotlib之上，侧重数据与视觉元素之间的对应关系。例如，`heatmap()`可以直接读取相关性矩阵，用`mask`隐藏上三角，并设置色标范围与格子边界。它接收的是已经计算好的矩阵，不会自动替本文选择相关性计算方法。[^sns-intro][^sns-heatmap]

沿用上节的`corr`与`colours`，安装Seaborn后，可以用下面的绘图部分替换`imshow()`部分：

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

这段代码依赖上节的NumPy、CSV读取和SVG文字设置，另需执行`python -m pip install seaborn`。预期仍是下三角热力图，适合检查变量顺序、标签和配色。若要得到图1那样的方块与曲线组合，还需要增加几何对象和连接关系，不能只靠热力图函数完成。

### 3. R：分层组织矩阵、连线与图例

R语言有丰富的数据可视化工具。对于图1这样的组合图，可以用ggplot2将矩阵底格、数值方块、曲线、节点和标签分别绘制，再统一主题与导出尺寸。ggplot2基于图形语法（Grammar of Graphics），将数据、视觉映射、几何对象和主题等部分组合起来。[^ggplot-intro]

例如，矩阵方块的填色对应相关系数，曲线颜色对应已经确认的敏感性分档，标签只负责指出变量与节点名称。这些对象可以共用画布，但应使用各自的数据表和图例。

| 工具 | 主要用途 | 本例中的位置 |
| --- | --- | --- |
| ggplot2 | 分层绘制数据与图形对象 | 组织下三角矩阵、曲线、节点和图例 |
| svglite | 导出保留普通文字对象的SVG | 将标签和图例交给Inkscape继续排版 |
| patchwork | 组合相互独立的图 | 如果另有单独的统计结果图，再组织多图排版 |

本例的矩阵与连线需要共享坐标位置，不必先拆成两个子图再拼接。patchwork适合组合独立图，svglite则负责可编辑的SVG输出。[^patchwork][^svglite]

#### 示例：用两张数据表组织同类图形

绘图输入分成两部分。逗号分隔值（Comma-Separated Values，CSV）文件中的数值应来自实际数据与分析结果，而不是从图像估计。

| 输入文件 | 必需内容 | 用途 |
| --- | --- | --- |
| `environment.csv` | 每行一个观测样本，每列一个数值变量，首行为变量名 | 计算变量之间的Spearman相关系数 |
| `links.csv` | `variable`、`target`、`level`三列 | 提供已有连线及其已确认分档 |

`variable`必须与环境数据中的列名一致。`target`沿用`2_x`、`4_x`、`8_x`和`16_x`。`level`使用`< -0.035`、`-0.035 - 0.035`或`> 0.035`三个字符串。这里直接读取分档，不替原分析补算敏感性，也不添加显著性检验。

下面代码是结构示例。假设已安装R、ggplot2 3.4或以上与svglite，先执行`install.packages(c('ggplot2', 'svglite'))`。准备真实CSV后，将代码保存为`plot_environment.R`，在同目录运行`Rscript plot_environment.R`。

```r
library(ggplot2)

env <- read.csv('environment.csv', check.names = FALSE)
links <- read.csv('links.csv', check.names = FALSE)
stopifnot(nrow(env) >= 3, ncol(env) >= 2,
          !anyDuplicated(names(env)),
          all(vapply(env, is.numeric, logical(1))),
          all(is.finite(as.matrix(env))),
          all(vapply(env, function(x) length(unique(x)) > 1, logical(1))))
# 本例要求完整观测，不在绘图阶段自动填补或删除缺失值。
corr <- cor(env, method = 'spearman', use = 'all.obs')
vars <- colnames(corr)
n <- length(vars)

cells <- expand.grid(row = seq_len(n), col = seq_len(n))
cells <- subset(cells, row > col)
cells$rho <- corr[cbind(cells$row, cells$col)]
cells$x <- cells$col
cells$y <- n + 1 - cells$row
# 本示例约定方块面积正比于相关系数绝对值，不声称原图采用同一映射。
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

预期输出相关性矩阵CSV、包含下三角方块与右侧连线的SVG、R图形对象及环境记录。`geom_tile()`组织矩阵中的矩形，`geom_curve()`连接变量与目标节点。两个图例分别来自`fill`与`colour`映射。[^r-cor][^ggplot-tile][^ggplot-curve][^ggplot-save]

这段代码只经过R语法解析检查，未用原始CSV运行验证，也未生成图稿。它不是图1的原脚本，节点位置、线条弯曲程度和方块面积都是示例排版约定。实际使用时，应先确认变量名称、缺失值处理、敏感性分档依据，以及是否需要用线型或文字加强类别区分。

#### 导出之后继续修改

数据和图形逻辑保存在CSV与`.R`脚本中，`.rds`保存R图形对象，`r_session.txt`记录运行环境。重新载入对象依赖兼容的R与包环境，`.rds`不是可以在任意软件中拖拽修改的工程文件。[^r-serialization]

svglite输出的SVG将普通文字保留为文本对象，适合再用Inkscape整理标签和版式。接手设备仍需具备相应字体，中文和公式应检查实际效果。修改数据、相关性计算或连线分档时回到R，移动图例和调整标签时再处理SVG副本。[^svglite]

### 4. Plotly：需要交互时再使用

Plotly适合读者需要悬停查看数值、缩放坐标轴或切换曲线的网站图表。它可以生成交互式超文本标记语言（HyperText Markup Language，HTML）文件，也能另行导出静态图片。[^plotly-html][^plotly-static]

例如，图1的变量名较多，可以在网页版本中让读者悬停查看一对变量的相关系数，而文章正文继续保留静态图。

#### 示例：将同一相关性矩阵保存为交互图

假设使用Python 3.10或以上、Plotly 6与pandas。准备前文的`correlation.csv`，将代码保存为`plot_interactive.py`，执行`python -m pip install plotly pandas`后运行`python plot_interactive.py`。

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

预期生成可在浏览器中打开的矩阵热力图，以及JavaScript对象表示法（JavaScript Object Notation，JSON）图表文件。这里保留完整矩阵，悬停可查看数值，没有加入图1右侧的连线。`imshow()`展示输入矩阵，不重新计算相关系数。[^plotly-heatmap]

HTML用于展示，JSON用于重新载入图表描述。例如，在相同兼容环境中调用`plotly.io.read_json('correlation_interactive.json')`，可以读取图表后继续用代码调整。它不是通用的拖拽编辑工程文件，跨版本兼容性也需要检查。[^plotly-json]

如果需要导出SVG或PDF，可使用`fig.write_image(...)`。按本文查阅的官方文档，静态导出使用Kaleido，并需要兼容的Chrome或Chromium。部分使用Web图形库（Web Graphics Library，WebGL）渲染的图形即使导出为SVG，其中也可能包含栅格图像，不能逐点作为矢量对象编辑。[^plotly-static]

自包含HTML会把绘图库一起写入文件，便于分享，但体积更大。网站发布时应按需要选择内嵌、共用本地依赖或外部加载方案，检查移动端尺寸，并给重要结论保留文字说明或静态替代图。[^plotly-html]

## 二、软件绘图

软件绘图侧重通过鼠标和设置面板修改图稿。这里优先介绍两个定位不同的工具：Inkscape负责矢量示意图与版式整理，Origin负责保留数据关系的科研图表。它们也能与前面的脚本流程结合。

### 1. Inkscape：绘制示意图与整理矢量图稿

Inkscape以SVG作为主要工作格式。Inkscape SVG可以保存编辑器使用的额外信息，普通SVG适合交换与发布。官方指南建议保留Inkscape SVG原稿，再另存或导出其他格式，以免丢失图层、参考线等编辑信息。[^inkscape-save][^inkscape-export]

本文建议用它绘制方法示意图，以及整理脚本输出的标签和图例。图2展示了本例在Inkscape中的工作区。

![Inkscape工作区中显示环境变量矩阵与右侧连线，画布左侧放置Sensitivity level线条图例和Spearman correlation色标，右侧打开填充与描边面板](/assets/img/posts/02000001/02000001-002.png)

_**图2｜在Inkscape中整理图稿。** 截图保留了软件界面，并显示画布左侧的连线分档图例与相关性色标。_

可以在Inkscape中检查图例与主体的距离、变量标签是否拥挤、右侧节点是否留有足够边距。要修改相关系数或连线所属分档，应回到数据与脚本，重新生成后再更新排版。

#### 示例：绘制一个三阶段处理示意图

假设已安装Inkscape，绘制步骤的示例：

1. 新建文档，先确定页面宽高，也可以直接打开已有的SVG原稿。
2. 绘制三个矩形，分别添加“Input data（输入数据）”“Processing（处理模块）”和“Output（输出结果）”三个独立文字对象。
3. 用带箭头的线段表示处理顺序，通过对齐与分布功能整理间距。
4. 按模块组织对象，保留文字，不在编辑原稿中将其全部转成轮廓。
5. 保存为`pipeline.svg`，选择Inkscape SVG作为工作格式，再导出供网站使用的副本或PDF。

图3将三阶段示意图与作者提供的“图层与对象”面板截图组合，展示文字、矩形和连线分别对应的对象。

![上方为由三个矩形、独立文字和箭头组成的处理流程，下方的Inkscape真实面板截图选中stage-output-label文字对象，并显示单独的rect3矩形和两条连线路径](/assets/img/posts/02000001/02000001-005.svg)

_**图3｜独立对象与文字编辑。** **a.** 三阶段示意图，箭头表示从输入到输出的处理顺序。**b.** 真实面板截图中，选中的`stage-output-label`带有文字类型的T图标，与矩形`rect3`分列；`Connections`图层中保留两条独立路径。SVG中的示意图保留可编辑文字、形状和连线，面板截图则以栅格图像嵌入。_

#### 与脚本输出配合时的边界

例如，把R生成的`environment.svg`放入Inkscape后，可以整理图例和标签。但如果需要改变矩阵数值、变量顺序或连线分档，本文建议回到脚本修改，再更新排版稿中的对应部分。

需要特别检查两点：

- **是否仍有文字对象**：转成路径后，可以修改轮廓，但不能像普通文字一样更换内容。
- **是否只嵌入了一张图片**：把PNG放进SVG，并不会自动恢复其中的曲线、坐标轴和文字对象。SVG允许同时包含矢量内容与栅格图像。[^mpl-fonts][^svg-spec]

因此，建议在开始排版前检查一次文件结构。对数据图，保留原始脚本。对手绘示意图，保留分组、图层和可修改文字的SVG原稿。

### 2. Origin／OriginPro：保留数据与图表关系

Origin适合希望在图形界面中管理实验数据和科研图表的工作方式。与只接收最终SVG的矢量编辑器相比，Origin工程可以承载工作表与图表，便于继续围绕数据修改。工程文件与导出图片应分别保存。[^origin-samples][^origin-project]

例如，仍以图1中的环境变量为对象，可以把每个观测样本放在工作表的一行，各环境变量放在不同列。相关性分析的输入数据、计算设置和结果应保留在工程中，而不是只导入一张PNG。

#### 示例：保留环境数据与矩阵结果

假设已安装并可正常使用Origin，可以按以下顺序组织：

1. 导入`environment.csv`，检查各列是否为数值、样本是否对应、缺失值是否已经按分析方案处理。
2. 使用所安装版本提供的相关性分析功能，明确选择Spearman方法，并检查该功能的许可要求。
3. 保存相关系数结果表或矩阵，绘制相应的矩阵图，固定−1到1的色标范围。
4. 将外部分析得到的连线结果另存工作表，保留变量名、目标节点及分档依据，不把连线颜色当作相关系数。
5. 将工作表、分析结果与图表保存到`environment.opju`，关闭后重新打开检查。
6. 按发布要求另行导出图片。

这是工程组织示例，未在Origin中实测，也不表示上述步骤会自动生成与图1相同的方块和连线布局。组合布局仍需按实际功能处理，或交由脚本与Inkscape完成。

Origin还提供`originpro`包，可由外部Python通过自动化接口读写数据、创建图表和导出结果。官方文档说明，这条外部调用路线面向Windows，需要本地安装Origin 2021或以上。它为最后一节的agent辅助提供了入口，但不意味着安装Python包即可替代Origin软件。[^origin-python]

### 3. 把内容组织成说明书式图解

工程插图和乐高说明书值得借鉴的，不只是线条整齐或物体具有立体感，更是将整体拆成可对应的部分，逐步展示它们怎样组合或变化。这里讨论的是这种图解方式，不把所有科研示意图都画成需要尺寸、公差和加工信息的工程图。

可以先确定读者看完图后应该理解的一个问题，再围绕一个具体例子组织画面。少用文字的前提，是对象、位置、颜色与步骤本身承担了解释作用。

#### 从整体到拆分，再回到结果

建议按以下方式设计：

1. **先交代整体**：给出输入、主要部件或完成状态，让读者知道接下来拆解的是什么。
2. **每步只突出一个变化**：前后画面保持方向、比例和位置关系，新增或正在操作的部分加重显示，其余部分淡化。
3. **拆开后仍能对应回去**：分解视图（Exploded View）用于拉开相互遮挡的部件，并保留装配方向与对应关系。[^exploded-view]抽象方法则可用分支、局部放大和编号展示层级。这里建议按解释需要选择，不为立体效果增加无关部件。
4. **用具体对象代替空泛方框**：讲数据处理就画实际数值、像素格或样本，讲结构就画部件及其连接位置。
5. **让标记具有固定含义**：例如实线箭头表示处理顺序，虚线引线表示局部对应。同一种颜色在不同步骤中承担相同角色，避免让读者反复猜测。
6. **保留必要文字**：步骤号、单位、方向、图例和关键参数应留下。长段解释放在正文或图注，画面内部使用短标签。

这些是本文建议的组织方式。信息量大不等于把所有内容挤进同一画面。可以用多个小画面分步解释，让读者沿固定顺序阅读。

#### 示例：用四个画面解释滑动窗口

假设要说明滑动窗口（Sliding Window）如何把序列变成预测样本。输入为`[2, 4, 6, 8, 10]`，每次取连续三个数作为输入，紧接着的一个数作为预测目标。这是用固定长度的历史片段构造预测输入的简化示例。[^time-windows]

| 画面 | 画什么 | 读者应看懂什么 |
| --- | --- | --- |
| a. 整体 | 五个等大的数值格，从左到右排列 | 原始序列的顺序与长度 |
| b. 第一次取样 | 蓝色框选`[2, 4, 6]`，橙色突出目标`8` | 三个历史数值对应下一个目标 |
| c. 向右移动一格 | 保持数值格位置，框选`[4, 6, 8]`，突出目标`10` | 窗口移动一格，取样规则不变 |
| d. 汇总 | 把两组输入排成两行，分别对应`8`和`10` | 最终得到两条样本，每条有三个输入值 |

画面中只保留a.–d.编号、数值、简短标签和移动方向。蓝色表示输入，橙色表示目标，其余数值淡化。同一个数值在不同步骤中可以改变角色，因此颜色应表示当前角色，而不是数值身份。这样读者能够从具体例子追踪规则，不必只看“数据→处理→输出”三个抽象方框。

图4把上述规则展开成四个画面。

![序列2、4、6、8、10中，长度为3的输入窗口向右移动一格，分别构造输入2、4、6对应目标8和输入4、6、8对应目标10的两条样本](/assets/img/posts/02000001/02000001-003.svg)

_**图4｜滑动窗口构造预测样本。** **a.** 给出原始序列。**b.** 取前三个数作为输入，下一项8为目标。**c.** 窗口右移一格，输入变为4、6、8，目标为10。**d.** 汇总为两条样本。蓝色描边框表示输入窗口，橙色圆角格表示目标，灰色为当前未使用的值。箭头表示下一项或窗口移动方向。本图为规则示例，不代表实验结果。_

#### 为人工调整保留对象结构

建议把每个步骤组织为一个组，组内分别保留具体对象、编号、引线和文字。这样修改某个步骤的位置时可以整体移动，需要微调时仍能进入组内编辑。Inkscape支持嵌套分组及组内对象编辑，可用来维护这类结构。[^inkscape-groups]

例如，窗口示例中可以把每个数值格的矩形与文字分组，再把同一画面的数值格、选框与箭头组成更高一层的组。另保留无标注底稿，方便以后改变示例数据或重排步骤。

### 4. 图片格式：编辑原稿与发布文件分开保存

**矢量图（Vector Graphics）**以形状、路径和文字等对象描述画面，适合曲线、示意图与标注。**栅格图（Raster Graphics）**以像素记录画面，适合照片等内容。例如，一条矢量曲线放大后仍可重新绘制，而一张低分辨率截图放大会出现像素化。[^svg-faq]

文件扩展名只能提示格式，不能单独证明内容是否可编辑。SVG与PDF中都可能混合矢量和栅格内容，检查时需要实际打开文件。[^svg-spec][^plotly-static]

| 文件类型 | 本文建议用途 | 后续修改时注意什么 |
| --- | --- | --- |
| 数据文件与`.py`／`.R`脚本 | 保存输入、数据处理与生成逻辑 | 修改数据或统计方法后，重新生成图表 |
| R的`.rds`图形对象 | 在兼容的R环境中重新载入图形 | 与脚本、数据和包版本记录一起保存，不替代它们 |
| Inkscape SVG | 保存示意图与整理后的排版原稿 | 保留文字、分组、图层和必要的编辑信息 |
| 普通SVG | 网站中的曲线图、结构图及矢量交换 | 检查字体、嵌入图片与对象组织 |
| PDF | 论文排版、交换与投稿，具体服从目标要求 | 不是绘图工程的替代品，检查字体与栅格化部分 |
| PNG | 网站预览或需要栅格图的发布场景 | 无法直接按原图表语义修改其中的坐标轴与曲线 |
| TIFF | 投稿要求指定时使用 | 按最终尺寸、分辨率和压缩要求导出 |
| `.opju` | 保存Origin工作表与图表工程 | 接手者需要兼容的软件与使用环境 |
| Plotly HTML与JSON | 交互展示，以及重新载入图表描述 | HTML不是通用绘图工程，JSON需要兼容的Plotly环境 |

上表的工具格式能力见相应官方文档，投稿格式与分辨率应以目标出版方要求为准。Nature期刊的一份最终图稿指南也强调保留可编辑文字与矢量线稿，并对位图另设分辨率要求。这类要求不能简单概括为“所有图片导出300 DPI即可”。[^inkscape-save][^inkscape-export][^origin-project][^plotly-json][^artwork]

#### 先确定使用尺寸，再导出

假设某次交付要求一张宽8厘米、300 DPI的栅格图，所需宽度约为`8 / 2.54 × 300 ≈ 945`像素。

建议在最后使用的尺寸下检查：

- 坐标刻度、单位、公式和图例是否可读。
- 多子图的字体、线宽和编号是否一致。
- 重要类别是否同时用线型、符号或文字区分，而不只依赖颜色。
- 网站手机端是否需要横向滚动，浅色与深色背景下是否都能读清。
- 使用透明背景时，深色文字和浅色线条是否仍有足够对比度。

源文件建议保留可编辑文字。最终交付如需转曲或采用其他字体处理，应在副本上操作，并检查输出。具体字体要求仍以目标平台为准。[^mpl-fonts][^artwork]

## 三、agent辅助绘图

前面的工具即使不连接agent，也能完成绘图，但人工绘制、微调会耗费精力。建议先确定图的用途、数据含义和需要保留的编辑能力，再让agent参与生成与修改。

### 1. 优先让agent交付源文件

对于能够读写项目文件并执行命令的agent，建议先采用文件与脚本驱动的流程：由agent编写绘图脚本或SVG，然后人工检查数据与结构，再到编辑器中调整。涉及执行命令和读写文件的步骤，都应限制在明确的工作目录内。

| 目标 | 建议交付物 | 人工接手方式 |
| --- | --- | --- |
| 实验曲线与统计图 | 数据、Python或R脚本、环境记录、SVG／PDF预览 | 改数据与绘图逻辑用脚本，微调版式用Inkscape |
| 方法或系统示意图 | 含独立形状和文字的SVG | 在Inkscape中修改对象与布局 |
| 说明书式图解 | 分步草图、按步骤与部件分组的SVG | 调整示例、对应关系、阅读顺序和局部标注 |
| Origin科研图 | 数据、自动化脚本、`.opju`工程及预览 | 在Origin中修改工作表、坐标轴与图表设置 |
| 网站交互图 | 数据、脚本、Plotly JSON与HTML | 通过兼容环境修改图表，发布前检查网页表现 |

例如，要求agent生成示意图时，可以同时要求模块具有稳定名称，文字保持文本对象，相关元素按组组织。这样交付的SVG更容易由人接手，而不是只看起来像一张完整图片。

### 2. Inkscape MCP

模型上下文协议（Model Context Protocol，MCP）用于让agent接入外部工具。Codex官方文档提供了MCP服务配置方式，但客户端支持协议，并不意味着任意绘图软件已经提供对应服务。[^codex-mcp]

对本文介绍的工具，建议先判断已有接口是否足够：

- Python或R图表由agent修改并运行脚本。
- Inkscape原稿由agent生成或修改SVG，再用软件打开检查。
- Origin通过已安装并配置好的`originpro`自动化接口生成工程。

例如，Inkscape本身提供命令行导出，可以对本地SVG生成PNG或PDF，未必需要为此安装第三方MCP服务。[^inkscape-cli]

```shell
inkscape pipeline.svg --export-type=png --export-filename=pipeline.png
inkscape pipeline.svg --export-type=pdf --export-filename=pipeline.pdf
```

上述命令假设`inkscape`已加入命令搜索路径。Windows下也可以使用安装目录中的命令行可执行文件。

如果确实需要第三方桥接，建议先检查维护情况、源代码、文件访问范围和数据去向，并在测试副本上验证。还要区分“生成本地文件”“远程调用服务”与“控制当前打开的软件窗口”，不要只凭“支持MCP”判断实际能力。

### 3. 一段可复用的绘图需求

下面以实验曲线为例。把数据路径、指标和输出要求替换后，可以交给agent执行：

```text
使用提供的CSV绘制实验对比图，先说明字段与图形元素的对应关系。
保留原始数据，不自行补造实验结果。

使用Matplotlib生成图表，保存Python脚本，并记录依赖版本。
缺失值处理、数据聚合、误差棒和坐标变换需要先说明依据。
未提供重复实验信息时，不自行添加误差棒。

交付SVG、PDF和PNG。SVG普通标签保留为文字。
原始生成图与人工编辑稿分别保存，不覆盖已有文件。

运行后检查输出是否存在，并实际查看渲染结果。
报告执行环境、已验证内容，以及未能验证的步骤。
```

如果改为示意图，重点可以替换成“对象独立、文字可改、模块分组、箭头方向与说明一致”。如果改为Origin，则明确要求保存包含数据和图表的`.opju`工程，而不只是导出图片。[^svg-spec][^origin-project]

如果需要说明书式图解，可以补充以下约束，先让agent交付分步方案，再绘制正式图稿：

```text
先用一个具体例子说明内容，不要只生成抽象方框和长段文字。
按“整体、拆分、逐步变化、结果”组织画面，每步突出一个变化。
相同对象跨步骤保持形状、编号和方向一致，颜色只表示约定的角色。
说明箭头、虚线和颜色的含义，保留必要参数和短标签。
交付可编辑SVG，按步骤与部件分组，文字保持文本对象。
检查各步骤是否能对应回整体，是否存在缺失或相互矛盾的关系。
```

### 4. 人工检查仍然是交付的一部分

建议把agent的工作拆成“确认结构或数据映射”、“生成并查看”、“人工调整”三步。运行成功之后，继续核对：

1. **数据与结论**：图中数值能否回到原始数据，单位、样本量和统计处理是否明确。
2. **视觉表达**：坐标范围、线型、图例、字体和布局是否准确传达信息。
3. **编辑能力**：SVG是否能选中独立对象，文字是否仍可修改，Origin工程是否保留工作表与图表。
4. **发布结果**：导出文件能否正常打开，网页缩放和主题切换后是否仍能阅读。
5. **数据边界**：未公开研究数据是否被发送到外部服务。绘图软件在本地运行，并不等于agent的数据处理也全部在本地完成。

图5将本例的脚本路线与Origin工程路线分开表示。

![脚本路线从环境数据与连线表生成原始SVG，再进入Inkscape排版并导出发布文件；Origin路线保留数据与工程后导出，两条路线均在数据变化时回到源文件重新生成](/assets/img/posts/02000001/02000001-004.svg)

_**图5｜源文件、人工编辑稿与发布文件的分工。** **a.** CSV与R脚本生成原始SVG，Inkscape另存人工编辑稿，再导出发布文件。**b.** Origin路线把数据与图表保存在工程中，再导出图片。蓝色实线表示生成或导出，橙色虚线回箭头表示数据变化后返回脚本或工程重新生成，不能用拖动图形代替重新计算。_

## 总结

对于科研数据图，可以使用Matplotlib与Seaborn，也推荐尝试R的ggplot2、patchwork与svglite组合，组织矩阵、连线、主题和可编辑导出。需要网页交互时再考虑Plotly。对于人工编辑，Inkscape适合示意图与版式整理，Origin适合希望在图形界面中保留数据和图表关系的流程。

对于解释方法与结构的图，建议借鉴说明书式的表达：使用具体例子，先展示整体，再拆分步骤与局部，用稳定的视觉对应关系减少文字负担。

工具可以组合使用，但最好明确每一步负责什么：脚本或工程保存数据关系，矢量原稿保存人工编辑，导出文件负责最终展示。agent放在这套流程中协助生成与迭代，交付目标也应是可以检查和接手的源文件，而不只是一张图片。

## 参考资料

以下资料为工具官方文档、SVG规范与出版方图稿指南。

[^mpl-figures]: Matplotlib：[Introduction to Figures](https://matplotlib.org/stable/users/explain/figure/figure_intro.html)。
[^mpl-save]: Matplotlib：[matplotlib.pyplot.savefig](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.savefig.html)。
[^mpl-fonts]: Matplotlib：[Matplotlib configuration — rcParams](https://matplotlib.org/stable/users/explain/customizing.html)，参见SVG backend parameters中的`svg.fonttype`。
[^ggplot-intro]: ggplot2：[Introduction to ggplot2](https://ggplot2.tidyverse.org/articles/ggplot2.html)。
[^ggplot-save]: ggplot2：[Save a ggplot with sensible defaults](https://ggplot2.tidyverse.org/reference/ggsave.html)。
[^patchwork]: patchwork：[Plot Assembly](https://patchwork.data-imaginist.com/articles/guides/assembly.html)。
[^svglite]: svglite：[An SVG Graphics Device](https://svglite.r-lib.org/)，参见Editability与Font support。
[^r-serialization]: R：[Serialization Interface for Single Objects](https://stat.ethz.ch/R-manual/R-devel/library/base/html/readRDS.html)。
[^exploded-view]: Autodesk：[Animation overview](https://help.autodesk.com/cloudhelp/ENU/Fusion-Animate/files/GUID-25E6D2E0-8057-4BFF-93B3-E7AEE2C4404A.htm)，参见部件、装配体与分解视图的组织。
[^time-windows]: TensorFlow：[Time series forecasting](https://www.tensorflow.org/tutorials/structured_data/time_series)，参见Data windowing。
[^inkscape-groups]: Inkscape：[Grouping Objects](https://inkscape-manuals.readthedocs.io/en/latest/grouping.html)。
[^sns-intro]: Seaborn：[An introduction to seaborn](https://seaborn.pydata.org/tutorial/introduction.html)。
[^plotly-html]: Plotly：[Interactive HTML Export in Python](https://plotly.com/python/interactive-html-export/)。
[^plotly-static]: Plotly：[Static Image Export in Python](https://plotly.com/python/static-image-export/)。
[^plotly-json]: Plotly：[plotly.io package](https://plotly.com/python-api-reference/generated/plotly.io.html)，参见`read_json`与`write_json`。
[^inkscape-save]: Inkscape：[Saving Your Work](https://inkscape-manuals.readthedocs.io/en/latest/saving.html)。
[^inkscape-export]: Inkscape：[Exporting to other File Formats](https://inkscape-manuals.readthedocs.io/en/latest/export-other-formats.html)。
[^inkscape-cli]: Inkscape：[Using the Command Line](https://wiki.inkscape.org/wiki/Using_the_Command_Line)。
[^origin-python]: OriginLab：[Python (External)](https://docs.originlab.com/externalpython/)。
[^origin-samples]: OriginLab：[External Python Code Samples](https://docs.originlab.com/externalpython/external-python-code-samples/)。
[^origin-project]: OriginLab：[originpro.project Namespace Reference](https://docs.originlab.com/originpro/namespaceoriginpro_1_1project.html)，参见工程的打开与保存。
[^svg-spec]: W3C：[Scalable Vector Graphics (SVG) 2 — Introduction](https://www.w3.org/TR/SVG/intro.html)。
[^svg-faq]: W3C：[SVG FAQ](https://www.w3.org/Graphics/SVG/WG/wiki/SVG_FAQ)。
[^artwork]: Nature：[Guide to Preparing Final Artwork](https://www.nature.com/documents/aj-artworkguidelines.pdf)。该指南用于说明具体出版方的交付要求，不能替代目标期刊的作者指南。
[^codex-mcp]: OpenAI：[Model Context Protocol](https://developers.openai.com/codex/mcp/)。
[^r-cor]: R：[Correlation, Variance and Covariance (Matrices)](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/cor.html)，参见Spearman方法与缺失值处理。
[^sns-heatmap]: Seaborn：[seaborn.heatmap](https://seaborn.pydata.org/generated/seaborn.heatmap.html)。
[^ggplot-tile]: ggplot2：[Rectangles](https://ggplot2.tidyverse.org/reference/geom_tile.html)。
[^ggplot-curve]: ggplot2：[Line segments and curves](https://ggplot2.tidyverse.org/reference/geom_segment.html)。
[^plotly-heatmap]: Plotly：[Heatmaps in Python](https://plotly.com/python/heatmaps/)。
