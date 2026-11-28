---
lang: zh-CN
translation_key: "02000002"
slug: inkscape-codex-cli-setup
title: Windows上搭建Inkscape与Codex CLI绘图环境
date: 2026-11-24 00:00:00 +0800
categories: [学习笔记, 绘图工具]
tags: [Inkscape, Codex CLI, MCP, SVG, 科研绘图, agent]
description: 在Windows上安装Inkscape与Codex CLI，以保存SVG、文件处理和人工编辑为主线配置绘图环境，并说明不推荐实时绘制作为日常方案的原因。
toc: true
math: false
---

Inkscape是矢量图形编辑器，Codex CLI是运行在终端中的智能体（AI Agent）工具。本文推荐由Codex生成或修改已保存的可缩放矢量图形（Scalable Vector Graphics，SVG），调用Inkscape处理文件、预览和导出，再由人在图形界面中检查和修改。双方通过保存后的文件交接，保留可编辑原稿。[^inkscape-save][^codex-cli][^mcp-tools]

下面先安装两个软件，再配置模型上下文协议（Model Context Protocol，MCP）服务。软件安装和Codex操作保留必要命令，创建文件夹、打开图稿与人工调整则使用图形界面。

## 一、安装Inkscape

Windows上可以选择以下任意一种方式：

1. **官网安装包**：进入[Inkscape下载页](https://inkscape.org/release/)，选择Windows及适合系统架构的稳定版安装包，按安装向导完成安装。
2. **Microsoft Store**：在商店中搜索Inkscape并安装。

这两种安装方式见Inkscape官方入门文档。后续以官网安装包和Inkscape 1.4.x为例，其他版本应结合MCP项目的兼容说明确认。[^inkscape-install][^mcp-troubleshooting]

安装后打开Inkscape，通过“帮助→关于Inkscape”查看版本。再用文件资源管理器查看安装目录，记下`bin`文件夹中的`inkscape.exe`完整路径，例如：

```text
C:\Program Files\Inkscape\bin\inkscape.exe
```

这只是路径示例，安装在其他位置时应替换。后面会把它交给MCP服务，不需要每次手动输入Inkscape导出命令。商店安装的程序位置可能不同，不要直接照抄路径。

## 二、安装Codex CLI

先安装[Node.js官网](https://nodejs.org/en/download)提供的长期支持版（Long-Term Support，LTS），然后重新打开PowerShell，执行：[^node-download][^codex-cli]

```powershell
node --version
npm.cmd --version
npm.cmd install -g @openai/codex@latest
codex --version
```

前两条检查Node.js和npm，第三条全局安装Codex CLI，最后一条检查安装结果。npm命令使用Windows的`.cmd`入口，Codex则统一使用`codex`。如果已经能够通过`codex`启动，就沿用这个命令，不必重新安装。[^codex-cli]

启动Codex：

```powershell
codex
```

首次运行按提示选择ChatGPT登录或其他可用的认证方式，完成后退出本次会话，继续配置MCP。具体可用性取决于账号与服务配置，本文不涉及API密钥设置。Windows沙盒设置按当前官方引导完成，不需要为绘图关闭权限限制。[^codex-cli][^codex-windows]

## 三、安装并连接Inkscape MCP

### 1. 选择服务与工作方式

Codex本身就是MCP客户端，因此不需要再安装一个“Codex MCP服务”。需要增加的是连接Inkscape的服务，由Codex启动并调用。Codex官方支持用`mcp add`注册本地服务。[^codex-mcp]

本文以社区项目[aravindev/inkscape_mcp](https://github.com/aravindev/inkscape_mcp)为例。它不是OpenAI或Inkscape官方插件。按项目文档，它可以通过Inkscape执行对象操作、调用扩展和导出，也提供实时画布工具。使用前应检查项目来源、依赖和权限，先用测试图稿验证。[^mcp-project][^mcp-tools]

需要区分两种方式：

- **文件处理**：服务调用Inkscape处理已保存文件，适合格式转换、批量操作与导出，不要求显示编辑器窗口。
- **实时画布**：服务连接自己管理的Inkscape窗口，支持选区、画布修改与预览，适合边看图边调整。

**本文不推荐在Windows上将实时绘制作为日常绘图方案。** 推荐先让Codex处理已保存的SVG，再用Inkscape检查、人工调整和导出。实时画布作为可选实验功能保留，不作为完成本文示例的前提。

Windows实时模式需要私有D-Bus总线，以及接入同一条总线的Inkscape实例，不能直接假定手动打开的窗口已经连接。[^mcp-project]在2026年11月28日的本机排查中，出现过总线能够响应、但Inkscape没有注册到总线上的状态。地址缓存、进程记录和实际窗口状态需要分别核对，维护这些状态会增加日常绘图的排障成本。这个建议针对本文的Windows工作流程，不等于断言实时功能在所有环境中都不可用。

![文件模式通过Inkscape命令行处理已保存的SVG，实时模式通过Windows桥接连接服务管理的Inkscape窗口](/assets/img/posts/02000002/02000002-001.svg)

_**图1｜文件处理与实时画布的连接方式。** **a.** Codex通过MCP服务调用Inkscape命令行处理已保存文件。**b.** 实时模式通过Windows桥接访问服务管理的窗口及当前文档、选区。_

### 2. 准备Python环境与服务依赖

uv是Python包与项目管理工具，可以安装Python、管理环境和依赖。`uvx`是它用于在隔离环境中运行Python工具的命令。这里用它启动Inkscape MCP，避免把服务依赖混进其他项目。[^uv-tools][^uv-python]

如果已经使用conda，可以用独立的conda环境替代uv，服务本身仍通过pip安装。下面两种方案任选其一，无需同时安装。它们只负责Python环境与服务依赖，不替代Inkscape。后面的Windows实时画布组件仅供可选实验使用。[^conda-environments][^mcp-project]

#### 方案A：使用uv

在PowerShell执行：[^uv-install]

```powershell
winget install --id=astral-sh.uv -e
```

安装后重新打开PowerShell，检查uv并预先下载服务依赖：

```powershell
uv --version
uvx --python 3.14 --from 'inkscape-mcp==2.0.0' inkscape_mcp --help
```

示例固定使用`inkscape-mcp 2.0.0`和Python 3.14，避免后续安装自动切换到另一版本。该版本已在项目的PyPI发布页提供，项目安装文档也说明了使用Python 3.14的方式。uv会在需要时准备相应环境，第一次执行可能需要下载Python和依赖。[^mcp-release][^mcp-install][^uv-python]

#### 方案B：使用已有的conda

在能够运行conda的PowerShell中执行，例如Anaconda PowerShell Prompt：

```powershell
conda create -n inkscape-mcp -c conda-forge python=3.14 pip
conda run -n inkscape-mcp python -m pip install 'inkscape-mcp==2.0.0'
conda run --no-capture-output -n inkscape-mcp inkscape_mcp --help
```

第一条创建专用环境，第二条在该环境中安装服务并解析其Python依赖，第三条检查入口。示例使用conda-forge获取Python，版本是否可用及依赖是否兼容，应以实际解析结果为准。建议将服务放在新环境中，不直接安装到`base`或其他环境。conda官方也建议在隔离环境中结合pip使用。[^conda-environments]

`conda run`可以直接使用指定环境，不必先手动激活。`--no-capture-output`用于不截获子进程输出，后面通过标准输入输出连接MCP时也保留这一参数。[^conda-run]

### 3. 可选：安装Windows实时画布所需组件

实时画布需要Windows版的D-Bus守护进程`dbus-daemon.exe`。所选MCP项目支持通过`INKSCAPE_MCP_DBUS_DAEMON`指定已有程序，MSYS2是获取它的方式之一。Inkscape提供的`gdbus.exe`与守护进程用途不同，不能互相替代。[^mcp-project]

按本文推荐的文件处理流程，可以跳过本节，无需为此安装D-Bus。只有明确需要试验实时画布时，才选择下面三种方式之一，并在注册服务时额外配置守护进程路径。

#### 方案一：下载官方软件包并解压

如果希望少安装软件，可以从MSYS2官方软件包中取得程序，不先安装MSYS2环境：

1. 打开[MSYS2的dbus软件包页面](https://packages.msys2.org/packages/mingw-w64-x86_64-dbus)，下载文件名以`.pkg.tar.zst`结尾的二进制软件包。这里的`mingw-w64-x86_64`包面向Windows x64，其他架构应另行确认兼容性。[^dbus-package]
2. 使用支持ZSTD的解压工具，例如较新版本的7-Zip，通过图形界面解压。若先得到`.tar`文件，再展开一层。7-Zip从24.01起支持`.zst`解压，建议使用当前维护的版本。[^sevenzip-history]
3. 将内容保存在固定目录，先保留完整目录结构，不要只抽出一个EXE，也不要直接放进Inkscape安装目录覆盖现有文件。
4. 在解压后的`mingw64/bin`中找到`dbus-daemon.exe`，记下完整路径。该文件位置可在软件包页面的文件列表中确认。[^dbus-package]

例如，将解压内容保存到`C:\Tools\dbus`后，实际路径可能是：

```text
C:\Tools\dbus\mingw64\bin\dbus-daemon.exe
```

以实际解压结果为准。若为实时实验额外配置`INKSCAPE_MCP_DBUS_DAEMON`，应填入这个路径，不要照抄其他安装方式的默认位置。

这条路线依据官方包文件与MCP的程序路径配置能力整理，本文尚未完成解压包与实时画布的联调。若出现依赖库或启动错误，先查看诊断结果，必要时采用后面的MSYS2安装方式。不要从不明网站补下载同名EXE或动态链接库（Dynamic-Link Library，DLL）。

#### 方案二：复用已有的dbus-daemon.exe

如果其他已安装的软件已经提供Windows版`dbus-daemon.exe`，可以先尝试复用。MCP项目允许通过环境变量指定现有程序，无需为了相同用途再安装一份。[^mcp-project]

用文件资源管理器确认文件来自可信的软件安装目录，记下其完整路径，再填入`INKSCAPE_MCP_DBUS_DAEMON`。保留原程序及其配套文件，不要随意移动、删除或覆盖依赖。

“文件存在”不代表一定兼容。复用后仍需让Codex执行服务诊断与实时连接检查，确认程序可以启动且画布操作正常。若诊断提示找不到`gdbus.exe`，项目另提供`INKSCAPE_MCP_GDBUS`用于指定它的位置，应按实际返回处理。[^mcp-project]

#### 方案三：通过MSYS2安装

如果希望由包管理器安装和维护组件，或前两种方式遇到依赖问题，可以按[MSYS2官网](https://www.msys2.org/)的图形安装向导安装MSYS2，并按其说明完成更新。然后从开始菜单打开MSYS2终端，在其中执行：[^msys2][^mcp-project]

```bash
pacman -S mingw-w64-x86_64-dbus
```

这条命令在MSYS2终端运行，不是在PowerShell中运行。安装后可以在文件资源管理器中检查默认位置：[^mcp-project]

```text
C:\msys64\mingw64\bin\dbus-daemon.exe
```

如果MSYS2装在其他位置，为实时实验配置的程序路径也要对应调整。这里使用MSYS2取得所需组件，不是把整套绘图流程搬到Linux或WSL中。

### 4. 将服务注册到Codex

回到PowerShell，按所选环境方案注册服务，两种启动命令任选其一。下面按文件处理模式注册，只设置Inkscape路径。以下是uv方案，程序路径按本机情况调整：

```powershell
codex mcp add inkscape --env 'INKSCAPE_BIN=C:\Program Files\Inkscape\bin\inkscape.exe' -- uvx --python 3.14 --from 'inkscape-mcp==2.0.0' inkscape_mcp
codex mcp list
```

上面的命令按Codex官方的注册语法，把项目文档提供的程序路径配置传给本地服务。`inkscape`是自定义服务名。若要试验实时画布，可额外加入`--env 'INKSCAPE_MCP_DBUS_DAEMON=实际完整路径'`，路径以可选组件一节的安装结果为准。该参数只指定程序位置，不代表实时连接已经就绪。[^codex-mcp][^mcp-install][^mcp-project]

如果选择conda方案，在能够运行conda的PowerShell中改用以下命令：

```powershell
$condaExe = Join-Path (conda info --base) 'Scripts\conda.exe'
codex mcp add inkscape --env 'INKSCAPE_BIN=C:\Program Files\Inkscape\bin\inkscape.exe' -- $condaExe run --no-capture-output -n inkscape-mcp inkscape_mcp
codex mcp list
```

`$condaExe`按Anaconda或Miniconda常见的Windows目录结构取得`conda.exe`完整路径，让Codex不依赖另一个终端中的激活状态。若该位置不存在，按实际安装位置替换。此方案启动的就是前面安装好依赖的`inkscape-mcp`环境，不再调用uv。[^codex-mcp][^conda-run]

如果之前已经注册了同名uv服务，先运行`codex mcp remove inkscape`移除旧配置，再登记conda方案。无需删除原有conda环境，也无需为切换方案重新安装Inkscape。

列表中出现服务，表示配置已登记，仍需下一步检查实际连接。Codex会在会话中启动服务，不必另开终端让它一直运行。

如果首次启动因下载依赖而超时，先确认所选方案的服务入口检查（`uvx ... --help`或`conda run ... --help`）能够完成，再重启Codex。必要时用文本编辑器打开用户目录下的`.codex/config.toml`，在已有的`[mcp_servers.inkscape]`表中增加以下一行，不要重复创建整个配置表：[^codex-mcp]

```toml
startup_timeout_sec = 120
```

## 四、准备图稿并启动Codex

### 1. 用图形界面准备目录与空白原稿

在想要的位置中创建一个`diagram-project`文件夹，再在其中创建`source`和`exports`两个子文件夹：

- `source`保存Inkscape原稿及修改副本。
- `exports`保存预览图和最终发布文件。

打开Inkscape，通过“文件→文档属性”调整页面大小，再通过“文件→另存为”保存一份空白的Inkscape SVG，例如`source/window-draft.svg`。保存后关闭这份图稿，稍后让Codex处理磁盘上的文件，避免编辑器中的旧内容覆盖Codex的修改。Inkscape SVG适合保留软件的编辑信息。[^inkscape-save]

### 2. 在项目目录启动Codex

在文件资源管理器中进入`diagram-project`，点击地址栏，输入`codex`并按回车，即可从该目录启动Codex CLI。

进入会话后输入：

```text
/mcp
```

检查`inkscape`服务是否已连接，以及是否提供了相应工具。`/mcp`是Codex会话内的命令，不是在PowerShell中单独执行的程序。[^codex-mcp]

### 3. 工具检查

把`window-draft.svg`的完整路径一并提供，向Codex发送：

```text
先检查inkscape MCP的连接和可用文件工具，不修改图稿内容。
确认Inkscape程序路径，读取服务提供的绘图工作流说明。
检查我提供的window-draft.svg完整路径能否读取，并报告页面大小和对象结构。
本次使用文件处理模式，不调用实时画布工具，不启动私有D-Bus总线。
如果所需文件操作或导出选项不可用，报告限制，说明是否需要调用Inkscape命令行。
```

文件模式的检查重点是服务能否读取目标SVG、调用本机Inkscape，以及使用所需的文件处理和导出接口。工具是否可用以本机实际返回为准，不需要用实时画布的连接结果判断文件模式是否可用。[^mcp-install][^mcp-tools][^mcp-workflow]

Codex处理文件期间，不要在Inkscape中同时修改同一份SVG。等本轮保存完成后，再打开结果检查。

## 五、让Codex制作SVG并通过Inkscape导出

### 1. 用明确的示例描述图解

下面以滑动窗口（Sliding Window）构造预测样本为例。从`[2, 4, 6, 8, 10]`中，每次取三个连续数作为输入，下一个数作为目标。它是用历史片段对应后续目标的简化示例。[^time-windows]

在已经连通MCP的Codex会话中发送：

```text
以source/window-draft.svg为起点，使用文件处理模式制作四步图解。
先确认磁盘文件的完整路径与页面，另存工作副本，避免修改其他图稿。
不使用inkscape_live，不依赖编辑器窗口或当前选区。

输入序列为[2, 4, 6, 8, 10]，每次用三个数预测后一个数。
a. 展示完整序列。
b. 蓝色框选[2, 4, 6]，橙色突出目标8。
c. 窗口向右移动一格，蓝色框选[4, 6, 8]，橙色突出目标10。
d. 汇总两条样本，分别显示输入与目标的对应关系。

先给出布局和阅读顺序，再生成或修改SVG中的独立对象。
可以直接编辑SVG或使用MCP支持的文件接口，不猜测工具参数。
已有图稿采用局部修改，保留无关对象与原有结构。
预览和导出使用本机Inkscape，不以XML格式正确代替视觉检查。

b、c中的数值格保持位置、尺寸和方向一致。
蓝色表示当前输入，橙色表示当前目标，其余元素淡化。
文字限于步骤号、数值、短标签和必要图例。
按步骤与部件分组，使用稳定且唯一的id，文字保持可编辑。

完成后保存SVG原稿，再通过Inkscape导出PNG预览并实际查看。
检查遮挡、箭头、字体、留白以及数值对应关系。
报告调用的工具、保存的路径和未完成的检查。
```

这里要求Codex实际写入项目文件，并用Inkscape渲染检查，而不只是把SVG代码贴在聊天中。直接编辑SVG适合文件流程，仍需保持对象独立、文字可编辑和分组清晰。若使用服务中的文件操作，也应先确认接口支持相应任务。[^mcp-tools]

![从序列2、4、6、8、10构造长度为3的滑动窗口，得到输入2、4、6对应目标8，以及输入4、6、8对应目标10](/assets/img/posts/02000002/02000002-002.svg)

_**图2｜滑动窗口构造预测样本。** **a.** 原始序列。**b.** 第一个窗口。**c.** 向右移动一格后的窗口。**d.** 两条输入与目标配对。蓝色框表示输入窗口，橙色格表示下一个目标值，灰色格不参与当前样本。图中只展示样本构造，不表示模型已完成训练或预测。_

### 2. 直接要求Inkscape导出

不需要读者再复制一长串导出命令。确认原稿后，继续向Codex发送：

```text
先确认磁盘上的SVG原稿已保存，保留文字与分组，不转曲。
使用Inkscape MCP列出可用导出格式，再导出以下文件：
1. exports/window-preview.png：按页面范围，白底，宽1600像素。
2. exports/window-final.pdf：保留页面尺寸。

使用服务实际支持的参数，不猜测工具字段。
如果MCP工具没有所需导出选项，再由你调用本机Inkscape命令行完成，
不要让我手动运行，也不要换其他渲染器。

检查文件是否存在并打开PNG预览。
PDF如果无法检查显示效果，要明确说明，不把文件生成当作完整验证。
```

该服务提供文件转换和格式查询工具，具体参数以当前工具接口为准。遇到工具未暴露的导出选项时，Codex仍可调用Inkscape官方命令行接口补充，用户只需提出交付要求。[^mcp-tools][^inkscape-cli]

例如，需要透明背景的PNG时，直接在需求里修改背景要求。导出后在网站浅色和深色主题中检查，不要只看编辑器中的显示。

### 3. 可选：把约定保存在AGENTS.md中

反复绘图时，可以用文本编辑器在项目根目录创建`AGENTS.md`，保存以下约定。如果已有同名文件，则合并内容，不覆盖原有指令。Codex会读取项目指令。[^codex-agents]

```text
默认使用已保存的SVG和文件处理接口，不使用实时画布。
开始前确认文件完整路径与MCP状态，读取工具提供的工作流说明。
可以直接生成或修改SVG，再通过Inkscape渲染和导出，不猜测工具参数。
图稿保存在source，发布文件保存在exports，路径以当前项目为边界。
按步骤与部件分组，保留可编辑文字与稳定的对象id。
人工修改后先保存并关闭图稿，Codex重新读取磁盘文件，按对象id做局部修改。
改动前另存副本，不覆盖未确认的人工稿。
导出后查看实际结果，无法执行或查看的步骤如实说明。
```

写好后重新启动Codex会话，使新会话读取这些约定。对于简单的一次性图稿，也可以直接把要求写在对话里，不必额外创建文件。[^codex-agents]

## 六、在Inkscape中人工调整，再让Codex继续

### 1. 人工调整使用图形界面

等待Codex完成本轮保存后，用Inkscape打开结果文件检查图稿：

1. 通过“文件→另存为”保存人工编辑副本，例如`source/window-edited.svg`。
2. 双击进入分组，检查是否能单独选择数值格、箭头和文字。
3. 用文字工具修改短标签，调整间距、线宽与配色。
4. 在实际使用尺寸下检查字体、图例和阅读顺序。
5. 保存并关闭这份图稿后，再把人工稿的完整路径交给Codex，不要同时修改同一文件。

Inkscape支持进入嵌套组修改组内对象。工作原稿应保留Inkscape SVG格式，不要为了发布而提前清除分组与编辑信息。[^inkscape-groups][^inkscape-save]

![人工保存SVG后，Codex重新读取文档路径、选区和分组，只修改第二条样本的箭头，保留输入格与目标值](/assets/img/posts/02000002/02000002-003.svg)

_**图3｜人工编辑与Codex局部修改的交接。** **a.** 以图2d中第二条样本的箭头为例，人工调整后保存。**b.** 图中以选区定位对象的方式属于可选实时模式。按本文推荐的文件流程，应重新读取已保存的SVG，通过对象id定位，再另存修改副本。**c.** 只修改目标箭头，输入与目标保持不变，灰色虚线标记修改前的箭头位置。本图为交接概念示意，不是实时功能的实测记录。_

### 2. 让Codex读取已保存的文件，再局部修改

保存并关闭人工稿后，把文件路径和对象id交给Codex，例如：

```text
我已在Inkscape中保存并关闭source/window-edited.svg。
先读取这份磁盘文件，检查d步骤的分组和对象id，确认是人工稿。
先另存修改副本，再只调整d步骤中第二条样本的箭头。
如果无法确定对象id，先列出候选对象让我确认，不依赖编辑器选区。
保留其他步骤的布局、颜色、文字和分组，不重新生成整张图。
完成后保存、通过Inkscape导出预览并查看，说明实际修改了哪些对象。
```

文件模式读取的是磁盘中已保存的内容，不依赖当前窗口或选区。人工编辑后先保存并关闭，Codex处理修改副本并完成导出，之后再重新打开检查。文件交接与实时画布是两种工作方式，前者是本文推荐的日常流程。

## 七、常见问题与使用边界

### 服务已登记，但工具不可用

先在PowerShell运行`codex mcp list`确认配置，再进入Codex输入`/mcp`检查实际连接。若是启动超时，先让服务依赖下载完成。uv方案若找不到`uvx`，重新打开终端，或配置完整程序路径。conda方案则检查注册的`conda.exe`路径和`inkscape-mcp`环境是否存在，并保留`--no-capture-output`。[^codex-mcp]

如果能通过`codex`启动，但执行`codex.cmd`提示找不到命令，改用本文中的`codex`即可。这是命令入口未找到，不是MCP连接失败。`codex.cmd`并非所有安装方式都有的入口，不应作为统一写法。若遇到`.ps1`脚本执行策略错误，应与“找不到命令”区分；只有确认本机存在对应的`.cmd`入口时才使用它，不要仅为此放宽系统脚本执行策略。

### 可以导出，但不能修改眼前的画布

文件导出成功不代表实时桥接就绪，文件模式也不需要控制眼前的窗口。按本文推荐的流程，先保存并关闭图稿，再让Codex处理磁盘副本，不必为了继续绘图排查实时连接。

若仍要试验实时模式，需要分别检查总线是否可用、Inkscape是否注册在同一条总线上，以及目标文档窗口是否存在。手动启动的另一个Inkscape窗口不能直接当作已连接窗口。[^mcp-project][^mcp-troubleshooting]本机安装的2.0.0版本中，`ping`只检查Inkscape连接状态，不会启动编辑器，应先通过`open_file`打开目标SVG，再检查连接。仅凭`ping`失败不能判断总线本身已经失效。

### 人工修改没有出现在导出图中

先确认人工修改已经保存，再核对Codex读取和导出的完整文件路径。人工稿可能已经另存为新名字，而导出仍指向旧文件。让Codex重新读取磁盘文件，确认原稿、修改副本与导出文件的对应关系。

### 图能显示，但不好继续编辑

检查文字是否已经转成路径、整图是否只是嵌入图片，以及对象是否合理分组。SVG可以同时包含矢量对象、文字和嵌入图片，扩展名本身不保证可编辑程度。应保留未转曲、可分组编辑的原稿。[^svg-structure]

### 权限与第三方服务

MCP是本机运行的第三方程序，应单独检查其文件访问、网络行为和依赖。给Codex写“只修改项目目录”是工作约定，不等同于对服务完成了强制隔离。先使用测试目录与非敏感内容，不要把安装成功或接入本地工具理解成安全审计已经完成。

Codex的权限提示按实际命令与访问范围判断，不需要为了绘图关闭全部沙盒限制。本地保存SVG也不表示模型推理与数据处理全部在本机完成。[^codex-windows]

## 验证说明

安装与注册命令依据Codex官方MCP文档、所选服务的安装与工具文档，以及PyPI发布页整理。2026年11月28日的本机排查确认了conda环境中的Inkscape MCP 2.0.0服务可运行，但没有重新执行uv与conda两套从零安装流程，不能据此认定所有安装步骤均已验证。

此前已使用Windows上的Inkscape 1.4.4验证独立SVG的PNG与PDF命令行导出，查看了PNG，PDF只检查生成与文件头。这能确认本机导出接口可用，不能替代MCP全部文件工具与完整示例的验证。

实时连接曾在本机排障中短时验证正常，后续又出现总线可用、但Inkscape没有注册的状态，尚未完成持续稳定性验证。结合其额外的进程与总线管理成本，本文改为推荐文件处理流程，不推荐将实时绘制作为日常默认方案。服务版本变化后，应重新核对接口和依赖。

## 总结

推荐的工作方式是：由Codex生成或修改已保存的SVG，通过Inkscape MCP的文件接口或Inkscape命令行处理、预览和导出。人用Inkscape打开结果检查和调整，保存并关闭后，再交给Codex继续局部修改。本文不推荐把Windows实时绘制作为日常方案，实时桥接仅作为有明确需求时的可选实验功能。

命令主要用于安装、配置和启动Codex。日常创建目录、打开图稿与人工编辑使用图形界面，具体绘图和导出调用则交给Codex与Inkscape完成。每轮保留可编辑原稿和修改副本，便于接手与回退。

## 参考资料

以下为官方文档、所选社区服务的项目文档及SVG规范。社区服务不是Inkscape或OpenAI官方产品，命令需结合本机路径、所用版本和实际工具接口核对。

[^inkscape-install]: Inkscape：[Installing Inkscape on Windows](https://inkscape-manuals.readthedocs.io/en/latest/installing-on-windows.html)。
[^inkscape-cli]: Inkscape：[Using the Command Line](https://wiki.inkscape.org/wiki/Using_the_Command_Line)。
[^inkscape-save]: Inkscape：[Saving Your Work](https://inkscape-manuals.readthedocs.io/en/latest/saving.html)。
[^inkscape-groups]: Inkscape：[Grouping Objects](https://inkscape-manuals.readthedocs.io/en/latest/grouping.html)。
[^node-download]: Node.js：[Download Node.js](https://nodejs.org/en/download)。
[^codex-cli]: OpenAI：[Codex CLI](https://developers.openai.com/codex/cli/)。
[^codex-windows]: OpenAI：[Windows sandbox](https://developers.openai.com/codex/windows/)。
[^codex-agents]: OpenAI：[Custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md/)。
[^codex-mcp]: OpenAI：[Model Context Protocol](https://developers.openai.com/codex/mcp/)，参见本地STDIO服务注册、`/mcp`和启动超时设置。
[^mcp-project]: aravindev：[Inkscape MCP项目说明](https://github.com/aravindev/inkscape_mcp)，参见Windows实时桥接及其管理的Inkscape实例。
[^mcp-install]: aravindev：[Installation](https://github.com/aravindev/inkscape_mcp/blob/main/docs/INSTALL.md)。
[^mcp-release]: aravindev：[inkscape-mcp 2.0.0](https://pypi.org/project/inkscape-mcp/2.0.0/)，本文固定使用的包版本。
[^mcp-tools]: aravindev：[Available tools](https://github.com/aravindev/inkscape_mcp/blob/main/docs/TOOLS.md)。
[^mcp-workflow]: aravindev：[MCP workflow reference](https://github.com/aravindev/inkscape_mcp/blob/main/src/inkscape_mcp/reference/mcp-workflow.md)。
[^mcp-troubleshooting]: aravindev：[Troubleshooting](https://github.com/aravindev/inkscape_mcp/blob/main/docs/TROUBLESHOOTING.md)。
[^uv-install]: Astral：[Installing uv](https://docs.astral.sh/uv/getting-started/installation/)，参见WinGet。
[^uv-tools]: Astral：[Using tools](https://docs.astral.sh/uv/guides/tools/)，参见`uvx`与隔离工具环境。
[^conda-environments]: conda：[Managing environments](https://docs.conda.io/projects/conda/en/stable/user-guide/tasks/manage-environments.html)，参见创建环境与Using pip in an environment。
[^conda-run]: conda：[conda run](https://docs.conda.io/projects/conda/en/stable/commands/run.html)，参见按环境运行命令及`--no-capture-output`。
[^uv-python]: Astral：[Installing Python](https://docs.astral.sh/uv/guides/install-python/)。
[^dbus-package]: MSYS2：[mingw-w64-x86_64-dbus](https://packages.msys2.org/packages/mingw-w64-x86_64-dbus)，参见二进制软件包下载与文件列表。
[^sevenzip-history]: 7-Zip：[History](https://www.7-zip.org/history.txt)，参见24.01版本的ZSTD解压支持。
[^msys2]: MSYS2：[Getting Started](https://www.msys2.org/)。
[^svg-structure]: W3C：[Scalable Vector Graphics (SVG) 2 — Introduction](https://www.w3.org/TR/SVG/intro.html)。
[^time-windows]: TensorFlow：[Time series forecasting](https://www.tensorflow.org/tutorials/structured_data/time_series)，参见Data windowing。
