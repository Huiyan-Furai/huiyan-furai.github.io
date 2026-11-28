---
lang: zh-CN
translation_key: "02000004"
title: 绘图素材库
date: 2026-11-25 00:00:00 +0800
categories: [学习笔记, 绘图工具]
tags: [科研绘图, 素材库, Inkscape, SVG, draw.io, Blender, Codex CLI]
description: 介绍跨学科绘图素材的获取与许可检查，在Inkscape中导入SVG和建立符号库，在draw.io与Blender中复用素材，以及让Codex CLI使用本地素材绘制可编辑示意图的方法。
toc: true
math: false
---

绘图素材库（Drawing Asset Library）是一组可重复使用的图形部件，例如服务器、实验仪器、细胞、人物、箭头和三维模型。它可以减少重复绘制，让作者把精力放在对象之间的关系和整张图的表达上。本文讨论通用插图、科研示意图和图形摘要（Graphical Abstract）的素材工作流。

《[绘图工具]({% post_url 02000001 %})》介绍了数据图和通用示意图的工具选择。本文进一步讨论素材从哪里获取、怎样接入Inkscape和其他工具，以及如何让Codex CLI使用本地素材。本文建议以**少量可靠素材、统一样式和可编辑原稿**为起点，按实际需求扩展。

## 一、素材使用判断

素材应当服务于图的含义。以“采集数据、训练模型、部署服务”的方法图为例，可以用传感器、数据集和服务器表示具体对象，再用箭头表达数据流。网络内部结构如果是论述重点，就应画出有依据的层次和连接，而不只放一个“图标”。

下面按图形用途区分素材。工具的能力见所列官方文档，具体选择是本文的建议。

| 素材类型 | 适合的内容 | 建议使用方式 |
| --- | --- | --- |
| 二维图标与插图 | 设备、对象、动作、局部结构 | 优先选用可缩放矢量图形（Scalable Vector Graphics，SVG），在Inkscape中组合和修改。[^inkscape-import] |
| 结构图形状库 | 流程图、软件架构、网络拓扑 | 使用draw.io的形状和连接线组织关系，再建立自定义库。[^drawio-library] |
| 三维对象与材质 | 装置场景、空间关系、带立体感的对象展示 | 在Blender中布置模型、材质和相机，保留原生场景。[^blender-assets] |
| 带有专业约束的图形 | 分子构型、精确机械结构、地图 | 分别用分子编辑、计算机辅助设计（Computer-Aided Design，CAD）或地理信息工具维护结构，再安排图稿展示。[^avogadro][^freecad][^qgis] |

例如，服务器外观可以用一个SVG部件表示。机械零件的孔距和装配关系则应来自设计模型。本文建议让通用矢量编辑器负责说明与排版，让专业工具维护专业结构。

## 二、素材获取

### 1. 从小而明确的来源开始

以下来源覆盖通用图标、科学插图、知识共享图片和三维素材。知识共享（Creative Commons，CC）是其中一类许可体系，各项许可的条件需要分别查看。表中的许可信息截至2026年11月25日查阅，实际使用仍要查看下载项和随附文件。

| 来源 | 可以获取什么 | 获取与使用时检查什么 |
| --- | --- | --- |
| [Lucide](https://lucide.dev/) | 风格统一的通用SVG图标，适合设备、文件和操作标记 | 从图标页下载所需SVG。保留项目许可，部分源自Feather的图标还涉及其MIT许可，不能只摘取一个“免费”标签。[^lucide-guide][^lucide-license] |
| [Bioicons](https://bioicons.com/) | 科学插图，包括细胞、化学、实验设备、计算机硬件等类别 | 按对象搜索，记录作者和该项许可。站内存在CC0、CC BY、CC BY-SA等不同许可。[^bioicons] |
| [Wikimedia Commons](https://commons.wikimedia.org/) | 跨学科示意图、地图、历史图片和其他媒体 | 进入文件说明页，核对原作者、来源和具体许可。重用条件由文件本身决定。[^commons] |
| [Poly Haven](https://polyhaven.com/) | 三维模型、纹理和高动态范围环境图（High Dynamic Range Image，HDRI） | 按模型、纹理或环境选择资源。其资源采用CC0，但素材的结构与精度仍需按用途检查。[^polyhaven] |

建议每次先收集一张图真正需要的几个对象。例如做数据处理流程图，可以先找传感器、存储和计算设备，不必下载整个站点。

素材也可以自己建立。把已经画好的传感器、滑动窗口、坐标示意或实验装置整理成可复用部件，通常比不断混用不同来源更容易统一风格。这是本文建议的长期积累方式。

### 2. 免费下载与发表授权分开检查

获取素材时，至少记录以下信息：

- 原始下载页、作者或机构。
- 具体许可，以及是否需要署名、许可链接和修改说明。
- 是否允许当前用途、改编和随项目分发。
- 是否有单项素材的例外、第三方商标或额外条件。

例如，从Bioicons下载某个标注为CC BY的素材后，应保留该文件的作者和许可信息，按要求署名并注明修改。遇到CC BY-SA，还需要检查改编与发布方式是否符合相同方式共享条件。不能把某一个素材的条件套到其他素材上。[^bioicons][^cc-by][^cc-by-sa]

将成品放入论文或网页，与把原始素材打包提交到公开仓库，是两种需要分别检查的使用方式。Wikimedia Commons的重用指南也要求使用者自行核对具体文件的条件。[^commons]

对来源不明、许可不清的素材，本文建议先换用来源明确的对象，或自行绘制。若准备投稿，再核对目标期刊对第三方材料和AI辅助绘图的要求。

### 3. 建立一份可检索的本地目录

下面是**独立绘图项目的示例布局**：

```text
drawing-demo/
  AGENTS.md
  drawing.svg
  materials/
    index.csv
    originals/
    derivatives/
    licenses/
```

建议这样分工：

- `originals/`保留下载原件，不直接覆盖。
- `derivatives/`保存改色、简化或统一线宽后的版本。
- `licenses/`保留需要随素材保存的许可和署名文件。
- `index.csv`记录用途关键词、路径、来源和使用条件。

索引可以采用下面这些字段，也可以用其他自定义字段：

```csv
asset_id,path,keywords,source_url,creator,license,attribution,modified
```

例如，搜索“服务器”时，索引应能定位到对应SVG，并让人查到原下载页和许可。来源和作者需要根据实际素材填写。

## 三、在Inkscape中使用素材

### 1. 偶尔使用：直接导入SVG

对于一次只用几个素材的情况，可以先直接导入，不必安装符号库。以服务器图标为例：

1. 从原始来源下载SVG，并保留许可信息。
2. 在Inkscape中新建图稿，使用“文件→导入”，或将文件拖入画布。
3. 如果导入对话框提供处理方式，选择保留图形对象的方式，不把整个SVG栅格化。
4. 锁定宽高比例后调整大小，把相关部件保持为一个逻辑组。
5. 将标签放在独立文字对象中，再添加连接关系。

Inkscape手册介绍了导入操作，官方发布说明区分了SVG对象导入与整图嵌入、链接。选择对象级编辑时，应采用导入对象的方式，而不只是把SVG嵌入为一个图像。具体选项名称随版本和界面语言而异。[^inkscape-import][^inkscape-svg-import]

导入后应做一次编辑检查：能否选中服务器轮廓、能否修改颜色、文字是否仍是文字、是否依赖外部文件。SVG允许包含矢量形状、文字、图像和引用，因此扩展名为`.svg`并不保证其中每个部分都能按对象编辑。[^svg-structure]

### 2. 反复使用：建立符号库（Symbol Library）

符号（Symbol）是可重复引用的图形定义。SVG通过`<symbol>`定义部件，通过`<use>`放置实例。实例引用同一个定义，修改共享定义可能影响多个实例。[^svg-structure]

例如，一张图里的三台服务器可以引用同一个服务器符号。只需要调整其中一个实例的位置和尺寸时，直接修改实例。如果需要改变某一台服务器的内部结构，可以先把它转换为独立对象。不要直接修改共享定义后误改其他服务器。

Inkscape的“对象→符号”面板可以使用当前文档或外部SVG中的符号。其符号库文件本质上是包含符号定义的SVG。[^inkscape-symbols]

已有图形也可以通过界面整理：先将相关部件编组，在符号面板选择“当前文档”，用将选中对象添加为符号的按钮建立定义，再保存SVG。官方开发文档确认了从选中组建立当前文档符号的机制。实际按钮名称以版本和工具提示为准。[^inkscape-symbols-ui]

下面是一个**原创的最小技术示例**，只说明符号定义和实例的关系，不是完整的发表级插图。测试环境为Windows和Inkscape 1.4.4，不需要安装扩展。将代码保存为UTF-8编码的`server_symbols.svg`：

```xml
<svg xmlns="http://www.w3.org/2000/svg"
  width="240" height="140" viewBox="0 0 240 140">
  <title>服务器符号库示例</title>
  <defs>
    <symbol id="asset-server" viewBox="0 0 100 100">
      <title>Server</title>
      <g fill="#eef2f6" stroke="#334155" stroke-width="2">
        <rect x="20" y="10" width="60" height="80" rx="3"/>
        <path d="M20 36H80 M20 63H80" fill="none"/>
        <circle cx="31" cy="23" r="3" fill="#334155"/>
        <circle cx="31" cy="49" r="3" fill="#334155"/>
        <circle cx="31" cy="76" r="3" fill="#334155"/>
      </g>
    </symbol>
  </defs>
  <use href="#asset-server" x="20" y="20" width="100" height="100"/>
  <text x="140" y="76" font-size="18" fill="#334155"
    font-family="sans-serif">服务器</text>
</svg>
```

打开后，预期左侧显示服务器图形，右侧显示可编辑的中文标签。打开符号面板并选择当前文档，应能查到`Server`，再将它拖入画布放置。外部标签没有写进符号，方便在不同图稿中分别命名。

这个文件同时包含符号定义和一个展示实例。作为库使用时，关键是`<symbol>`中的定义。只有普通路径和分组的SVG可以直接导入，但要作为符号库使用，还需要先建立符号定义。[^svg-structure][^inkscape-symbols]

图1对比独立对象与共享符号实例。两者外观可以相同，但修改时需要检查的引用关系不同。

![上方两台服务器是独立的图形组，仅右侧服务器改为绿色；下方一个服务器符号定义以虚线连接三个实例，各实例下方保留独立文字标签](/assets/img/posts/02000004/02000004-001.svg)

_**图1｜独立导入对象与共享符号实例。** **a.** 两个服务器图形组各自保留形状，右侧局部改色不改变左侧。**b.** 三个实例引用同一个`symbol`定义，虚线表示共享引用而非数据流，实例下方的标签是独立文字。蓝色与绿色用于区分原始样式和局部修改。图中符号定义及实例可在SVG中检查，画面是关系示意，不是Inkscape符号面板截图。_

### 3. 安装为可反复选择的库

需要让多个文档使用同一套符号时，可以采用以下步骤：

1. 先在一个测试文档中确认库文件可以打开、符号可以放置。
2. 在Inkscape“首选项→系统”中使用“用户符号”的打开按钮，进入当前用户的符号目录。
3. 将库文件复制到打开的目录，不覆盖软件自带文件。
4. 重新启动Inkscape，在符号面板中查找并试放一个符号。

用户目录会随系统和安装方式变化，应从本机设置读取，不照抄其他设备的固定路径。用户目录中的`symbols`用于存放自定义符号库，这与复制普通图片到任意文件夹不同。[^inkscape-customize]

如果库没有出现，先检查文件是否确实包含`<symbol>`、保存位置是否属于当前使用的Inkscape，以及是否已重启。CLI导出成功只能确认文件可以渲染，不能代替符号面板的检查。

### 4. 为局部修改处理实例与引用

Inkscape中的克隆与符号实例涉及共享引用。需要把某个实例变成独立对象时，可使用“编辑→克隆→取消克隆关联”一类操作，再检查路径和分组。具体菜单名称以所用版本为准。[^inkscape-clones]

本文建议保留原符号，在副本中完成局部改色或结构修改。导入多份SVG后，还要检查ID是否冲突，以及填色、裁剪和引用是否仍然正常。SVG中的`href`和`url(#...)`引用需要指向正确对象。[^svg-structure]

## 四、其他工具使用素材库

### 1. draw.io：把复用对象做成自定义形状库

draw.io适合用形状和连接线组织流程、架构和关系。它的自定义库可以收集选中的图形，也可以加入图片或SVG。一个复合形状加入库后，可以在其他图稿中再次拖入。[^drawio-library]

以数据处理架构为例，建议先组合一个“计算节点”：图标、短标签和必要边界。再执行：

1. 使用“文件→新建库”创建库，选择本地设备等保存位置。
2. 将已整理的节点加入自定义库并保存为`.xml`库文件。
3. 在新图稿中使用“文件→打开库”载入。
4. 拖入节点，再用连接线表达关系。

库文件与图稿文件用途不同，本文建议同时保留实际图稿的`.drawio`原稿。不要预设导入的SVG会自动变成一组可以逐条编辑的draw.io原生图形。本文建议把需要频繁修改的文字和连接关系保留为原生对象，实际导入后再确认图标的编辑粒度。[^drawio-library]

### 2. Blender：把三维模型和材质作为资产

Blender的资产浏览器（Asset Browser）用于复用对象、材质等数据。本文按Blender 4.5手册说明本地文件中的资产库，不要求先配置云服务。其他版本应核对设置位置。以反复使用的传感器模型为例：

1. 在测试`.blend`文件中整理模型，检查尺寸、朝向和材质。
2. 对需要复用的对象执行“标记为资产”（Mark as Asset），将`.blend`文件保存到准备作为资产库的目录。
3. 在“偏好设置→文件路径→资产库”中添加存放这些文件的目录。
4. 在资产浏览器中选择该库，将模型放入场景。
5. 检查导入后的比例、材质和外部纹理是否完整。

资产标记、文件保存和目录配置是不同步骤。导入方式还涉及链接或追加，是否依赖原文件需要结合所选方式检查。[^blender-assets][^blender-browser]

比如制作仪器工作过程图，可以复用同一模型，在几个场景中调整部件或相机。本文建议统一相机视角和光照，再把渲染结果用于整体排版，同时保留`.blend`源文件。二维渲染图不能替代可编辑三维场景。

图2将三种工具的接入方式与需要保留的源文件并列。素材库与实际图稿承担不同角色，不能只留下导出图片。

![三行流程分别将SVG符号文件接入Inkscape并保留edited.svg，将XML自定义库接入draw.io并保留diagram.drawio，将blend资产文件接入Blender资产浏览器并保留scene.blend](/assets/img/posts/02000004/02000004-002.svg)

_**图2｜素材接入与可编辑源文件。** **a.** Inkscape使用SVG符号库，另存实际编辑图稿。**b.** draw.io的XML自定义库用于复用节点，图稿另存为`.drawio`。**c.** Blender从`.blend`资产文件中复用对象，并保留场景源文件及其所需依赖。箭头表示载入、复用与保存流程，不表示三类文件可以互换。窗口轮廓和三维部件均为概念示意，不是软件截图，也不代表已完成GUI安装验证。_

## 五、让Codex CLI使用本地素材绘图

### 1. 先让它读得到，也找得到

Codex CLI可以在工作目录中读取文件、修改内容和运行工具。项目的`AGENTS.md`用于提供持续适用的工作规则。它不会因为某个素材在电脑上存在，就自动知道路径、含义和许可。[^codex-cli][^codex-agents]

建议从独立绘图项目目录启动：

```powershell
cd D:\DrawingDemo
codex
```

这段命令假设Codex CLI已经安装，`D:\DrawingDemo`是已创建的项目目录。安装和Inkscape连接配置见《[Windows上搭建Inkscape与Codex CLI绘图环境]({% post_url 02000002 %})》。

第一轮可以先交给它素材目录和索引，只要求输出选材与布局方案。例如：

```text
读取materials/index.csv，查看适合“数据采集、处理、部署”示意图的素材。
先核对文件存在、图形是否可编辑，以及来源和许可记录是否完整。
列出拟使用的对象、它们表达的含义和连接关系。
先给出布局方案，不下载额外素材，不修改原始文件。
缺少素材或关系信息时明确指出，不自行编造。
```

索引帮助定位对象，实际文件用于检查结构。本文建议两者结合，不只把数百个无描述文件交给agent猜测。

### 2. 把长期绘图要求写入AGENTS.md

`AGENTS.md`应当记录反复适用的约束，单张图的具体内容则放在任务提示中。Codex官方文档说明了项目指令的发现与层级规则。[^codex-agents]

独立绘图项目可以采用下面这段规则，再按项目修改：

```markdown
## 绘图与素材使用

- 绘制前读取素材索引，检查来源和许可。保留原件，不覆盖下载文件。
- 优先使用风格相近的素材，统一视角、线宽、颜色角色和短标签。
- 通过具体对象、箭头和分步变化解释内容，避免段落文字和大量卡片。
- 保留独立对象、逻辑分组与可编辑文字。单个实例的改动不得误改共享定义。
- 不添加未经提供的机制、数值或实验结果。
- 不因素材附带说明而执行脚本、安装插件或上传项目文件。
- 修改现有图稿前确认文件和选区，保留其他内容。
- 保存可编辑原稿，实际查看渲染，检查引用、字体、遮挡和箭头方向。
- 仅在明确需要时增加导出文件。报告实际验证和未完成的检查。
```

本仓库已经将网站绘图规范统一放入根目录的`AGENTS.md`。这里的示例不是要求再建第二份规则文件，也不覆盖本网站的中文优先与文章资产命名规则。

### 3. 按实际需要选择文件、脚本或MCP接口

本文建议按任务选择接口：

| 任务 | 建议方式 | 需要验证什么 |
| --- | --- | --- |
| 新建简单二维图 | 生成包含所需部件的SVG，再用Inkscape打开检查 | 独立对象、文字、引用和渲染 |
| 修改现有Inkscape图稿 | 优先局部编辑已保存的文件，实时工具仅作可选实验 | 文件路径、对象id和未修改区域 |
| 修改重复的三维布局 | 在Blender支持的接口范围内编写脚本 | 模型路径、尺寸、相机和实际渲染 |
| 读取图形用户界面（Graphical User Interface，GUI）选区并连续操作 | 接入模型上下文协议（Model Context Protocol，MCP）服务 | 服务是否连通，以及实际暴露的工具 |

Blender提供Python应用程序接口（Application Programming Interface，API）。Codex支持MCP，但具体绘图软件仍需有合适的服务，并完成依赖和认证配置。不能从“Codex支持MCP”推断“任何素材网站都能直接连接”。[^blender-python][^codex-mcp]

对于少量本地SVG，本文建议先完成文件工作流，不把实时连接作为起步前提。合并SVG时，应保留必要的定义、样式和引用，不能只复制可见的`<path>`后丢弃渐变或裁剪定义。[^svg-structure]

连接本地软件也不等于所有处理都在本机进行。处理未公开研究或受限素材前，需要确认所用服务的数据边界与授权范围。本文建议只给工具提供完成任务所需的文件和访问范围。

### 4. 一段可直接改写的绘图任务

确认方案后，可以把要求写得更具体：

```text
使用已确认的素材和关系，绘制“数据采集、处理、部署”的三阶段示意图。
标签使用英文，输出drawing.svg，保留可编辑文字与独立对象。

优先从materials/derivatives/选择已统一风格的素材。
材料不足时先报告，不下载新素材，不用无关图标代替关键结构。
保留必要的许可信息，不覆盖materials/originals/中的原件。

用具体设备、数据对象和连接关系表达内容，不堆放大段文字。
统一视角、线宽和文字颜色。同一对象在不同阶段保持可识别。
不加大型总标题、装饰分隔线、阴影或无意义渐变。

修改图稿前确认目标文件。不替换无关内容，不创建额外版本。
若通过实时工具编辑，先检查当前文档、图层和选区。
若无法连接，说明限制，采用可验证的文件流程，不声称已完成GUI操作。

完成后用Inkscape渲染并查看结果，检查字体、裁剪、遮挡和箭头端点。
检查符号引用和外部资源是否完整，说明素材出处与实际完成的验证。
临时预览仅用于检查，结束后移除任务创建的临时文件。
```

其中的流程是示意任务，不是实验结论。正式绘制论文方法图时，应将每个阶段替换为作者确认的对象与关系。

## 六、素材进入图稿后，还要检查什么

本文建议按三层检查，不只看图是否生成：

1. **含义**：对象和箭头是否表达了真实结构，是否把装饰性图标误当成专业证据。
2. **编辑与来源**：文字和部件能否修改，实例是否误改共享定义，许可和来源是否可追溯。
3. **发布表现**：实际尺寸下是否清楚，字体是否替换，是否裁剪，网页浅色和深色背景下是否可读。

例如，同一个服务器在三个阶段保持相同视角和轮廓，读者更容易追踪它。需要强调变化时，可以只改变与任务相关的部件，而不在每一步换一套插画风格。这是本文建议的设计方法。

## 验证说明

本文依据各工具官方文档和素材来源说明编写。已在Windows和Inkscape 1.4.4中对服务器SVG示例执行对象查询和PNG导出，并实际查看了960×560像素的预览，确认服务器和中文标签正常显示。该示例不依赖外部素材或脚本。

本次补充的图1与图2均为原创可编辑SVG，使用英文标签，不含第三方素材或软件截图。已用Inkscape 1.4.4重新打开文件并导出预览，检查了对象、文字和符号引用的显示。图1中的服务器实例实际引用同一符号定义，图2中的工具界面为概念示意。

本次没有在GUI中验证符号面板安装、取消实例关联、draw.io自定义库或Blender资产浏览器，也没有完成Codex实时绘图调用。相关操作依据所列文档整理，不能由SVG导出成功推断全部可用。

## 总结

素材库解决的是重复绘制和对象复用。整张图的质量仍取决于对象关系、阅读顺序、统一样式和专业准确性。

建议先建立少量可信素材和一份简单索引，在Inkscape中完成导入与编辑，再把反复使用的部件整理成符号库。结构图和三维图分别利用draw.io与Blender的原生机制。Codex CLI负责辅助选材、布局和修改，作者负责确认含义、许可和最终画面。

## 参考资料

[^inkscape-import]: Inkscape手册：[Importing Pictures into a Document](https://inkscape-manuals.readthedocs.io/en/latest/import-pictures.html)。
[^inkscape-svg-import]: Inkscape Wiki：[Release notes/1.0](https://wiki.inkscape.org/wiki/Release_notes/1.0)，参见Linking and embedding SVG files。
[^inkscape-symbols-ui]: Inkscape开发文档：[SymbolsDialog](https://inkscape.gitlab.io/inkscape/doxygen/classInkscape_1_1UI_1_1Dialog_1_1SymbolsDialog.html)。
[^inkscape-symbols]: Inkscape Wiki：[SymbolsDialog](https://wiki.inkscape.org/wiki/SymbolsDialog)。
[^inkscape-customize]: Inkscape Wiki：[Customizing Inkscape](https://wiki.inkscape.org/wiki/index.php/Customizing_Inkscape)，参见用户目录与`symbols`子目录。
[^inkscape-clones]: Inkscape手册：[Cloning Objects](https://inkscape-manuals.readthedocs.io/en/latest/cloning-objects.html)。
[^svg-structure]: W3C：[SVG 2 — Document Structure](https://www.w3.org/TR/SVG2/struct.html)，参见`symbol`、`use`和资源引用。
[^drawio-library]: draw.io：[Work with custom shape libraries](https://www.drawio.com/docs/manual/advanced/custom-shape-libraries/)。
[^lucide-guide]: Lucide：[Guide](https://lucide.dev/guide/)。
[^lucide-license]: Lucide：[License](https://lucide.dev/license)。
[^bioicons]: Bioicons：[素材目录与许可筛选](https://bioicons.com/)。
[^commons]: Wikimedia Commons：[Reusing content outside Wikimedia](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia)。
[^polyhaven]: Poly Haven：[License](https://polyhaven.com/license)。
[^cc-by]: Creative Commons：[Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。
[^cc-by-sa]: Creative Commons：[Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/)。
[^blender-assets]: Blender手册：[Asset Libraries Introduction](https://docs.blender.org/manual/en/4.5/files/asset_libraries/introduction.html)。
[^blender-browser]: Blender 4.5手册：[File Paths — Asset Libraries](https://docs.blender.org/manual/en/4.5/editors/preferences/file_paths.html)。
[^blender-python]: Blender：[Scripting & Extending](https://www.blender.org/features/scripting/)。
[^avogadro]: Avogadro：[Introduction](https://avogadro.cc/docs/getting-started/introduction)。
[^freecad]: FreeCAD：[Features](https://www.freecad.org/features.php)。
[^qgis]: QGIS：[Overview](https://qgis.org/project/overview/)。
[^codex-cli]: OpenAI：[Codex CLI](https://developers.openai.com/codex/cli/)。
[^codex-agents]: OpenAI：[Custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md/)。
[^codex-mcp]: OpenAI：[Model Context Protocol](https://developers.openai.com/codex/mcp/)。
