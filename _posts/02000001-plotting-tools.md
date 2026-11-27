---
lang: zh-CN
translation_key: "02000001"
slug: plotting-tools
title: 绘图工具
date: 2026-11-23 00:00:00 +0800
categories: [学习笔记, 绘图工具]
tags: [科研绘图, 数据可视化, Matplotlib, R语言, Inkscape, Origin]
description: 介绍Python与R的绘图工具、Inkscape和Origin，讨论可编辑源文件、说明书式图解、图片格式，以及如何引入agent辅助。
toc: true
math: false
---

图表相比文字能直观地表示内容，并且信息更密集。除了展示实验数据，还可以借鉴工程插图和乐高说明书的表达方式，用具体对象、分步变化和局部拆解解释内容，让读者通过看图理解过程。

本文先介绍代码脚本绘图，再介绍图形界面软件，最后讨论智能体（AI Agent，以下简称agent）如何参与。选择工具时，重点考虑图稿能否在生成后继续人工编辑，而不只是能否导出一张图片。

本文考虑两种“可编辑”：

- **数据层面的编辑**：修改数据、坐标范围、统计方法或图例后，图表可以重新计算和生成。
- **图形对象层面的编辑**：在编辑器中选中文字、线条、箭头和模块，修改位置、样式或内容。

例如，把实验曲线导出后放入矢量编辑器，可以调整标签和版面，但通常不会保留原绘图库中“数据与坐标轴联动”的关系。为此，本文建议同时保存**数据与脚本、可编辑图稿、最终发布文件**。

## 一、代码脚本绘图

代码绘图把输入数据、绘图逻辑和样式写成程序。对于需要更新数据、统一多张图的风格，或反复生成相同结构图表的任务，本文建议优先考虑这条路线。

例如绘制损失曲线，可以先把坐标轴、颜色和导出尺寸写进脚本。补充实验后修改输入数据，再重新生成图，避免逐张手工调整。

### 1. Matplotlib：精细控制科研数据图

Matplotlib是Python绘图库，可以通过画布（Figure）和坐标区域（Axes）组织单图与多子图。画布对应整张图，坐标区域承载曲线、刻度、标签等内容。例如，一张左右排列的实验对比图，可以由一个Figure和两个Axes组成。[^mpl-figures]

对于折线图、散点图、误差棒和需要细调布局的论文图，建议先了解Matplotlib。它的优势在于能明确设置各项样式，代价是复杂排版需要编写更多代码。保存时可按扩展名输出PNG、可缩放矢量图形（Scalable Vector Graphics，SVG）和便携式文档格式（Portable Document Format，PDF）等文件。[^mpl-save]

#### 示例：绘制两条训练损失曲线

下面脚本是示例。假设环境为Python 3.10或以上、Matplotlib 3.6或以上。安装依赖后，将代码保存为`plot_loss.py`，在该文件所在目录运行。

```shell
python -m pip install matplotlib
python plot_loss.py
```

```python
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

out = Path('figures')
out.mkdir(exist_ok=True)

# 保留普通SVG文字，便于后续在编辑器中修改。
plt.rcParams.update({
  'font.family': 'DejaVu Sans',
  'font.size': 10,
  'svg.fonttype': 'none',
})

epochs = [1, 2, 3, 4, 5]
loss_a = [0.90, 0.66, 0.49, 0.38, 0.31]
loss_b = [0.88, 0.61, 0.43, 0.32, 0.26]

fig, ax = plt.subplots(figsize=(5, 3.2), layout='constrained')
ax.plot(epochs, loss_a, 'o-', color='#0072B2', label='Method A')
ax.plot(epochs, loss_b, 's--', color='#D55E00', label='Method B')
ax.set(xlabel='Epoch', ylabel='Loss', xticks=epochs, ylim=(0, 1))
ax.grid(axis='y', alpha=0.25)
ax.legend(frameon=False)

for extension in ['svg', 'pdf', 'png']:
  fig.savefig(out / f'loss.{extension}', dpi=300, facecolor='white')
plt.close(fig)
```

预期生成`figures/loss.svg`、`loss.pdf`和`loss.png`。两种方法同时用颜色、点形与线型区分，便于在灰度或颜色不易辨认的情况下阅读。

`figsize=(5, 3.2)`以英寸指定画布尺寸。PNG以300的每英寸点数（Dots Per Inch，DPI）导出时，预期尺寸为1500×960像素。DPI主要影响栅格输出及矢量文件中的栅格化部分，不会让一条纯矢量曲线变得“更精细”。[^mpl-figures][^mpl-save]

#### 怎样保留人工编辑能力

Matplotlib默认可以把SVG文字转成路径。简单来讲设置`svg.fonttype='none'`后，普通文字以文本形式保留，更方便在Inkscape等编辑器中修改，但接手编辑或显示的设备需要具有相应字体。公式和特殊文字的输出还需单独检查。[^mpl-fonts]

例如，修改纵轴名称与曲线数据时，应回到脚本重新生成。只需移动说明标签、增加分图编号时，可以在SVG副本中处理。本文建议把后者另存为`loss_edited.svg`，保留脚本生成的原稿，避免下次运行时覆盖人工修改。

> **配图预留 1｜同一张数据图的两种编辑方式**：左侧展示脚本修改坐标范围后重新生成图表，右侧展示在Inkscape中选中SVG标签进行编辑。标明脚本负责数据映射，编辑器负责对象与版式。

### 2. Seaborn：围绕数据分组绘制统计图

Seaborn建立在Matplotlib之上，侧重统计图与数据字段之间的对应关系。例如，用一个字段表示方法名称、一个字段表示实验得分，就能按方法分组绘制图表。生成结果仍可用Matplotlib进一步调整。[^sns-intro]

它适合比较分组结果与观察数据分布。使用时需要先确认函数是否自动聚合数据，以及误差棒表示什么。标准差（Standard Deviation，SD）描述数据的离散程度，置信区间（Confidence Interval，CI）描述估计的不确定性，两者应按分析目的区分。[^sns-errors]

#### 示例：展示三次运行的均值和标准差

假设两种方法各运行三次，得分分别为A组的0.80、0.82、0.84，以及B组的0.84、0.85、0.86。下面将点的位置设为算术均值，误差棒设为均值上下一个标准差。[^sns-point]

假设已安装Matplotlib，并使用Seaborn 0.13或以上与pandas。将代码保存为`plot_scores.py`后运行：

```shell
python -m pip install seaborn pandas
python plot_scores.py
```

```python
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

scores = pd.DataFrame({
  'method': ['A', 'A', 'A', 'B', 'B', 'B'],
  'score': [0.80, 0.82, 0.84, 0.84, 0.85, 0.86],
})

sns.set_theme(style='whitegrid', rc={'svg.fonttype': 'none'})
fig, ax = plt.subplots(figsize=(4, 3), layout='constrained')
sns.pointplot(
  data=scores, x='method', y='score',
  estimator='mean', errorbar='sd',
  linestyles='none', capsize=0.15, ax=ax,
)
ax.set(xlabel='Method', ylabel='Score', ylim=(0.75, 0.90))
fig.savefig('scores.svg', facecolor='white')
plt.close(fig)
```

预期生成`scores.svg`，A组均值为0.82，B组均值为0.85。

### 3. R：用ggplot2组织图形，用扩展工具完善排版

R语言有丰富的数据可视化工具。如果希望获得配色协调、层次清楚、版式统一的统计图，建议尝试以ggplot2为核心的绘图流程。它的主题机制便于将字体、网格和图例统一为可复用的样式，再按图的用途调整。[^ggplot-intro]

ggplot2基于图形语法（Grammar of Graphics）组织图表，将数据、视觉映射、几何对象和主题等部分组合起来。例如，将训练轮次映射到横轴、损失映射到纵轴，再用颜色区分方法，最后叠加曲线和数据点。[^ggplot-intro]

入门时可以先使用下面三个工具，不必一次安装大量扩展包：

| 工具 | 主要用途 | 具体例子 |
| --- | --- | --- |
| ggplot2 | 用图层和主题组织统计图，统一颜色、字体与网格 | 为两种方法绘制损失曲线，并让一组文章配图共用主题 |
| patchwork | 组合多个图，控制排列与子图编号 | 左侧放训练过程，右侧放最后一轮的结果对比 |
| svglite | 导出适合继续编辑的SVG，保留文字对象 | 在Inkscape中修改导出图的标签，而不必重画文字 |

这些工具分别负责绘图、组合和导出。patchwork可以用运算符组合图表，svglite则明确以输出文件的可编辑性为设计目标。[^ggplot-intro][^patchwork][^svglite]

#### 示例：生成风格统一的双子图

沿用前面的两组示例损失数据。假设已安装R，并使用相互兼容的ggplot2、patchwork与svglite版本。示例需要ggplot2 3.4或以上。先在R控制台安装依赖：

```r
install.packages(c('ggplot2', 'patchwork', 'svglite'))
```

将下面代码保存为`plot_loss.R`，在文件所在目录执行`Rscript plot_loss.R`。如果系统找不到`Rscript`，需要使用R安装目录中的可执行文件，或在R会话中运行`source('plot_loss.R')`。

```r
library(ggplot2)
library(patchwork)

losses <- data.frame(
  epoch = rep(1:5, times = 2),
  loss = c(0.90, 0.66, 0.49, 0.38, 0.31,
           0.88, 0.61, 0.43, 0.32, 0.26),
  method = rep(c('A', 'B'), each = 5)
)
colours <- c(A = '#0072B2', B = '#D55E00')
paper_theme <- theme_minimal(base_size = 10) +
  theme(
    panel.grid.minor = element_blank(),
    legend.position = 'bottom'
  )

p_curve <- ggplot(losses, aes(epoch, loss, colour = method,
                             linetype = method, shape = method)) +
  geom_line(linewidth = 0.7) +
  geom_point(size = 1.8) +
  scale_colour_manual(values = colours) +
  scale_x_continuous(breaks = 1:5) +
  labs(x = 'Epoch', y = 'Loss', colour = 'Method',
       linetype = 'Method', shape = 'Method') +
  paper_theme

p_final <- ggplot(subset(losses, epoch == 5),
                  aes(method, loss, fill = method)) +
  geom_col(width = 0.55, show.legend = FALSE) +
  scale_fill_manual(values = colours) +
  scale_y_continuous(limits = c(0, 1)) +
  labs(x = 'Method', y = 'Final loss') +
  paper_theme

figure <- (p_curve | p_final) +
  plot_layout(widths = c(2, 1)) +
  plot_annotation(tag_levels = 'A')

dir.create('figures', showWarnings = FALSE)
ggsave('figures/r_loss.svg', plot = figure,
       device = svglite::svglite, width = 18, height = 8,
       units = 'cm', bg = 'white')
ggsave('figures/r_loss.pdf', plot = figure,
       width = 18, height = 8, units = 'cm', bg = 'white')
ggsave('figures/r_loss.png', plot = figure,
       width = 18, height = 8, units = 'cm', dpi = 300, bg = 'white')
saveRDS(figure, 'figures/r_loss.rds')
writeLines(capture.output(sessionInfo()), 'figures/r_session.txt')
```

预期生成带A、B编号的组合图：左侧是训练曲线，右侧比较最后一轮的损失，分别为0.31和0.26。颜色在两个子图中保持一致，左图同时使用线型和点形区分方法。`ggsave()`负责指定导出尺寸和格式，patchwork负责图的排列与编号。[^ggplot-save][^patchwork]

#### 导出之后怎样继续修改

数据和图形逻辑保存在`.R`脚本中，`.rds`保存R图形对象，`r_session.txt`记录运行环境。重新载入对象仍依赖兼容的R与包环境，`.rds`不是可以在任意软件中拖拽修改的工程文件。原始数据和脚本仍应作为主要依据。[^r-serialization]

svglite输出的SVG将普通文字保留为文本对象，适合再用Inkscape整理标签和版式。接手设备仍需具备相应字体，中文和公式应检查实际效果。修改数据、分组或统计方法时回到R，修改图中说明的位置时再处理SVG副本。[^svglite]

> **配图预留 2｜R绘制的双子图与后续编辑**：左侧展示训练曲线，右侧展示最终损失，保持颜色和字体一致。另放一个局部，展示svglite导出的文字在矢量编辑器中可以选中修改。

### 4. Plotly：需要交互时再使用

Plotly适合读者需要悬停查看数值、缩放坐标轴或切换曲线的网站图表。它可以生成交互式超文本标记语言（HyperText Markup Language，HTML）文件，也能另行导出静态图片。[^plotly-html][^plotly-static]

例如，网站中的训练曲线可以让读者放大某个区间，而论文仍使用同一组数据生成的静态图。如果只需要展示几条曲线，本文建议先评估静态图是否已经足够。

#### 示例：保存交互图与图表描述

假设使用Python 3.10或以上与Plotly 6。将代码保存为`plot_interactive.py`，安装并运行：

```shell
python -m pip install plotly
python plot_interactive.py
```

```python
import plotly.graph_objects as go

fig = go.Figure()
fig.add_scatter(
  x=[1, 2, 3, 4, 5],
  y=[0.90, 0.66, 0.49, 0.38, 0.31],
  mode='lines+markers', name='Method A',
)
fig.update_layout(
  template='plotly_white',
  xaxis_title='Epoch', yaxis_title='Loss',
)
fig.write_html('loss_interactive.html', include_plotlyjs=True)
fig.write_json('loss_interactive.json')
```

预期生成一个可在浏览器中打开的交互图，以及一个JavaScript对象表示法（JavaScript Object Notation，JSON）图表文件。

HTML用于展示，JSON用于重新载入图表描述。例如，在相同兼容环境中调用`plotly.io.read_json('loss_interactive.json')`，可以读取图表后继续用代码调整。它不是通用的拖拽编辑工程文件，跨版本兼容性也需要检查。[^plotly-json]

如果需要导出SVG或PDF，可使用`fig.write_image(...)`。按本文查阅的官方文档，静态导出使用Kaleido，并需要兼容的Chrome或Chromium。部分使用Web图形库（Web Graphics Library，WebGL）渲染的图形即使导出为SVG，其中也可能包含栅格图像，不能逐点作为矢量对象编辑。[^plotly-static]

自包含HTML会把绘图库一起写入文件，便于分享，但体积更大。网站发布时应按需要选择内嵌、共用本地依赖或外部加载方案，检查移动端尺寸，并给重要结论保留文字说明或静态替代图。[^plotly-html]

## 二、软件绘图

软件绘图侧重通过鼠标和设置面板修改图稿。这里优先介绍两个定位不同的工具：Inkscape负责矢量示意图与版式整理，Origin负责保留数据关系的科研图表。它们也能与前面的脚本流程结合。

### 1. Inkscape：绘制示意图与整理矢量图稿

Inkscape以SVG作为主要工作格式。Inkscape SVG可以保存编辑器使用的额外信息，普通SVG适合交换与发布。官方指南建议保留Inkscape SVG原稿，再另存或导出其他格式，以免丢失图层、参考线等编辑信息。[^inkscape-save][^inkscape-export]

本文建议用它绘制方法示意图、系统模块图，以及整理多个实验子图。例如，将两张脚本生成的SVG并排放置，再增加统一的分图编号和说明箭头。

#### 示例：绘制一个三阶段处理示意图

假设已安装Inkscape，绘制步骤的示例：

1. 新建文档，先确定页面宽高。或直接打开svg图片。
2. 绘制三个矩形，分别添加“输入数据”“处理模块”“输出结果”三个独立文字对象。
3. 用带箭头的线段表示处理顺序，通过对齐与分布功能整理间距。
4. 按模块组织对象，保留文字，不在编辑原稿中将其全部转成轮廓。
5. 保存为`pipeline.svg`，选择Inkscape SVG作为工作格式，再导出供网站使用的副本或PDF。

> **配图预留 3｜可编辑的三阶段示意图**：展示三个横向排列的模块及连接箭头，旁边显示对象或图层面板，说明模块、文字和连线分别保留，而非一张嵌入的截图。

#### 与脚本输出配合时的边界

例如，把Matplotlib生成的`loss.svg`放入Inkscape后，可以整理标签和增加注释。但如果需要改变数据点或坐标变换，本文建议回到脚本修改，再更新排版稿中的对应部分。

需要特别检查两点：

- **是否仍有文字对象**：转成路径后，可以修改轮廓，但不能像普通文字一样更换内容。
- **是否只嵌入了一张图片**：把PNG放进SVG，并不会自动恢复其中的曲线、坐标轴和文字对象。SVG允许同时包含矢量内容与栅格图像。[^mpl-fonts][^svg-spec]

因此，建议在开始排版前检查一次文件结构。对数据图，保留原始脚本。对手绘示意图，保留分组、图层和可修改文字的SVG原稿。

### 2. Origin／OriginPro：保留数据与图表关系

Origin适合希望在图形界面中管理实验数据和科研图表的工作方式。与只接收最终SVG的矢量编辑器相比，Origin工程可以承载工作表与图表，便于继续围绕数据修改。工程文件与导出图片应分别保存。[^origin-samples][^origin-project]

例如，同样绘制两种方法的损失曲线，可以在工作表中放置`epoch`、`loss_a`和`loss_b`三列，设置横纵坐标角色，再生成线与符号图。之后修改坐标轴、图例和线型，并将数据和图表一同保存到`.opju`工程。

#### 示例：从CSV到可继续编辑的工程

输入可以准备为以下逗号分隔值（Comma-Separated Values，CSV）文件，保存为`loss.csv`：

```csv
epoch,loss_a,loss_b
1,0.90,0.88
2,0.66,0.61
3,0.49,0.43
4,0.38,0.32
5,0.31,0.26
```

假设已安装并可正常使用Origin，建议按以下流程操作：

1. 导入CSV并检查列名、数值和缺失值。
2. 指定`epoch`为X列，其余两列为Y列。
3. 选择对应数据，绘制线与符号图。
4. 设置坐标轴名称、范围、图例和两条曲线的样式。
5. 保存为`loss.opju`，关闭后重新打开，检查工作表与图表是否完整保留。
6. 按网站或投稿要求另行导出图片。

预期得到包含数据与图表的工程，而不只是一个导出文件。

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
| A：整体 | 五个等大的数值格，从左到右排列 | 原始序列的顺序与长度 |
| B：第一次取样 | 蓝色框选`[2, 4, 6]`，橙色突出目标`8` | 三个历史数值对应下一个目标 |
| C：向右移动一格 | 保持数值格位置，框选`[4, 6, 8]`，突出目标`10` | 窗口移动一格，取样规则不变 |
| D：汇总 | 把两组输入排成两行，分别对应`8`和`10` | 最终得到两条样本，每条有三个输入值 |

画面中只保留A—D编号、数值、简短标签和移动方向。蓝色表示输入，橙色表示目标，其余数值淡化。同一个数值在不同步骤中可以改变角色，因此颜色应表示当前角色，而不是数值身份。这样读者能够从具体例子追踪规则，不必只看“数据→处理→输出”三个抽象方框。

> **配图预留 4｜说明书式的滑动窗口图解**：绘制上述四个画面，保持数值格尺寸与排列方向一致。用局部展开展示输入与目标的对应，不添加装饰性立体效果。最终画面显示两行输入和各自的目标值。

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

### 2. 有明确需求时再使用MCP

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

> **配图预留 5｜脚本与人工编辑的文件流转**：展示“数据与脚本→原始SVG→人工编辑稿→发布文件”，在旁边单列Origin工程路线。用回箭头标明数据变化后回到脚本或工程修改，避免直接拖动图中数据点代替重新计算。

## 总结

对于科研数据图，可以使用Matplotlib与Seaborn，也推荐尝试R的ggplot2、patchwork与svglite组合，统一图层、主题、多子图和可编辑导出。需要网页交互时再考虑Plotly。对于人工编辑，Inkscape适合示意图与版式整理，Origin适合希望在图形界面中保留数据和图表关系的流程。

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
[^sns-point]: Seaborn：[seaborn.pointplot](https://seaborn.pydata.org/generated/seaborn.pointplot.html)。
[^sns-errors]: Seaborn：[Statistical estimation and error bars](https://seaborn.pydata.org/tutorial/error_bars.html)。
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
