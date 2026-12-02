---
lang: zh-CN
translation_key: "02000006"
title: WSL的功能、适用场景与安装
date: 2026-11-30 00:00:00 +0800
categories: [学习笔记, 开发工具]
tags: [WSL, Windows, Linux, Ubuntu, 开发环境]
description: 介绍WSL的功能、发展背景及其与Windows的关系，说明Linux学习、开发工具链和Docker等适用场景，并给出Windows中的安装与检查步骤。
toc: true
math: false
---

适用于Linux的Windows子系统（Windows Subsystem for Linux，WSL）让Windows电脑能够运行Linux环境，包括命令行工具、开发语言和部分图形应用。它适合希望保留Windows桌面软件，同时使用Linux工具的人，不需要为此把电脑改装成Linux，也不需要在两个系统之间反复重启。[^about]

例如，可以在Windows中使用浏览器、Office和代码编辑器，同时在WSL的Ubuntu环境中编译程序、执行脚本或启动开发服务。**电脑仍然运行Windows，Linux环境是为特定任务增加的一部分。**[^faq]

本文先简述WSL的发展和意义、它与Windows的关系、可完成的任务和适用场景，最后介绍安装。说明以Windows 11、WSL 2和Ubuntu为主，官方资料核对日期为2026年11月30日。本文未逐项验证全部安装步骤和示例。发行版列表截图为作者提供的实际输出，其余命令后的现象按预期结果说明。

## 一、WSL的功能与发展

### 1. 从Linux工具到Linux运行环境

WSL提供的不只是几个命令。安装Ubuntu等Linux发行版（Distribution）后，会得到该发行版的用户、文件系统、软件包管理器和常用工具。发行版可以理解为把Linux内核与一组系统工具、软件包组织起来的系统方案。Ubuntu和Debian都是Linux系统，Ubuntu源于Debian，可以作为不同选择。[^about]

以Ubuntu为例，可以使用Bash命令解释器（Bourne-Again SHell，Bash），通过`apt`安装软件，用`grep`筛选文本，或运行Python、C/C++和Node.js等开发工具。软件的具体版本及可用性可以自己判断发行版和项目依赖而决定。[^about][^environment]

下面是一个安装后可以尝试的Linux终端练习，不需要额外安装开发语言：

```bash
printf 'ok\nerror: missing file\nok\n' | grep 'error'
```

它把三行文本交给`grep`筛选，预期只输出`error: missing file`。这类命令可以组合成脚本，处理日志、文件列表和批量任务。WSL让这类Linux工作方式与Windows桌面共存。[^faq]

### 2. 简短的发展过程

WSL的发展可以抓住三个节点：

| 时间 | 变化 |
| --- | --- |
| 2016年 | Microsoft在Build大会介绍WSL，4月发布首个公开预览，让Bash和Linux命令行工具可以在Windows中运行。[^history-first] |
| 2019年5月 | Microsoft公布WSL 2，改用真实Linux内核和受管理的轻量虚拟机（Virtual Machine，VM），提高系统调用兼容性，并改进Linux文件操作性能。[^history-second] |
| 2020年3月 | Microsoft确认WSL 2将随Windows 10版本2004正式提供。[^history-ga] |

早期的WSL 1通过兼容层处理Linux程序发出的系统调用（System call），让程序与Windows内核交互。WSL 2则在受管理的虚拟机中运行Linux内核。两者是不同的运行架构，不是Ubuntu的两个版本。新安装通常采用WSL 2，其中的Linux内核由WSL提供，这意味着不管用的是Ubuntu、Debian还是Kali，它们在WSL 2里共享同一个底层的Linux内核。[^compare]

### 3. 它的意义

WSL缩短了Windows桌面与Linux开发环境之间的距离。以前遇到依赖Linux工具的项目，可能需要改用另一台电脑、连接远程服务器、配置传统虚拟机，或者安装双系统。WSL增加了一条集成在Windows中的本地路径。[^faq][^compare]

例如，一份项目说明使用Bash脚本和Linux软件包。开发者可以在WSL中按Linux环境准备依赖，同时继续使用Windows中的编辑器和浏览器。[^faq]

## 二、WSL与Windows的关系

### 1. Windows仍是日常使用的系统

使用WSL后，Windows仍负责原来的桌面、Windows应用及设备使用。WSL 2通过Windows的虚拟化能力运行Linux内核，相关虚拟机由系统在后台管理。**它使用了虚拟化技术，但通常不要求用户像配置传统虚拟机那样，手工创建一台机器并安装完整桌面系统。**[^compare]

![Windows主机中，PowerShell通过wsl.exe启动受管理的WSL 2虚拟机内的Ubuntu环境；Windows文件与Linux文件各有存放位置，并可通过互操作机制访问](/assets/img/posts/02000006/02000006-001.svg)

_**图1｜Windows与WSL 2的协作关系。** Windows应用与Linux环境并存。实线箭头表示从Windows终端启动Linux命令环境，虚线表示Windows文件可通过挂载路径被Linux工具访问。Linux项目可保存在Ubuntu自己的文件系统中。图中只画一个发行版，省略了内核实现、网络和图形应用集成细节，不表示每个发行版各有一台独立虚拟机。_

### 2. WSL、Ubuntu、终端与Shell分工不同

初次接触时，容易把打开的窗口与里面运行的环境当作同一个东西：[^about][^terminal][^faq]

| 对象 | 作用 | 例子 |
| --- | --- | --- |
| WSL | 在Windows中提供Linux环境的运行与集成能力 | 管理发行版，提供WSL 2运行环境 |
| Ubuntu | 一个具体的Linux发行版 | 提供Ubuntu软件包、用户目录和系统工具 |
| Windows Terminal | 承载命令行会话的终端应用 | 在不同标签页打开PowerShell或Ubuntu |
| Shell（命令解释器） | 解释输入的命令并启动程序 | Windows中常用PowerShell，Ubuntu中常用Bash |

例如，同一个Windows Terminal窗口的两个标签页，一个可以运行PowerShell，另一个可以运行Ubuntu中的Bash。换标签页改变的是正在操作的会话，不是给整台电脑切换操作系统。[^terminal]

因此，看到教程中的`sudo apt install`时，需要先确认自己已经进入Ubuntu等使用`apt`的环境，不能把它直接当成普通PowerShell命令。反过来，本文用于安装和管理WSL的`wsl`命令，均明确安排在Windows PowerShell中执行。[^environment][^commands]

### 3. 文件互通，但环境并不相同

Windows和Linux文件可以互相访问。例如，Windows的`C:\Users`目录在WSL中通常对应`/mnt/c/Users`。在Linux终端执行`explorer.exe .`，还可以用Windows文件资源管理器打开当前目录。[^files]

需要记住三个区别：

- **账号不同。**Ubuntu首次启动时建立的Linux用户名和密码，独立于Windows登录账号。Linux中的`sudo`权限也不能直接理解为Windows管理员权限。[^environment][^files]
- **软件分开准备。**Windows中的Python和Ubuntu中的Linux版Python是不同的运行环境。互操作机制允许调用部分Windows程序，但不代表两边的软件包和依赖自动共用。[^environment][^files]
- **路径与文件规则不同。**Linux通常区分文件名大小写，路径使用`/`。以Linux工具为主的项目，通常优先保存在`~/projects`这类Linux目录中，避免大量跨文件系统读写。[^files]

这里的`~`表示当前Linux用户的主目录。比如用户`Furai`的`~/projects`通常是`/home/Furai/projects`，不是Windows的`C:\Users\Furai`。

文件互通也意味着要谨慎运行脚本。程序可能访问当前用户有权限读取或修改的Windows文件，不应仅因为它在WSL里运行，就把它当作与个人文件完全隔离的安全测试环境。[^files]

## 三、可以用WSL完成的任务

### 1. 学习Linux命令和脚本

WSL适合练习目录操作、文本处理、用户权限、软件包管理和Bash脚本。例如，可以在主目录下新建练习目录，使用`grep`筛选一份日志，再把几条命令组合成脚本。练习失败时通常不必切换或重装Windows。[^faq]

它也有范围：命令和开发工具练习适合放在WSL中，涉及系统安装、引导流程或特定硬件的课程，应按课程要求选择原生Linux或虚拟机。不能因为能打开Ubuntu终端，就认为所有Linux实验都与真实机器相同。[^compare][^usb]

### 2. 使用Linux开发工具链

如果开源项目主要面向Linux，安装说明包含Bash、`apt`、`make`或Linux依赖库，WSL可以提供与这些步骤对应的环境。例如，在Ubuntu中安装编译工具后，可以在Linux环境编译一个C程序，而Windows继续承担文档阅读和编辑工作。[^faq][^environment]

Visual Studio Code（VS Code）配合WSL扩展，可以让编辑器界面运行在Windows，代码分析、终端和部分扩展运行在Linux环境中。这样不只是“在Windows编辑Linux文件”，而是把相关开发工具也放到项目使用的环境里。[^vscode]

对于本来就完整支持Windows的项目，WSL不是必需条件。是否采用它，取决于依赖、团队工作流和部署目标，不应只因使用Python或Node.js就默认需要多装一套环境。[^faq]

### 3. 运行本地服务并准备Linux部署

可以在WSL中运行Web开发服务、数据库或测试脚本。例如，在Linux环境启动一个监听8000端口的开发服务后，通常可以从同一台电脑的Windows浏览器访问`http://localhost:8000`。[^network]

这种工作方式适合“Linux中执行程序，Windows中查看结果”。但本机可访问，不代表局域网中的其他设备也能访问；Windows与WSL之间的反向连接、代理和防火墙，也受网络模式影响。[^network]

WSL是本地开发环境的选择，不会自动把电脑变成长期在线的服务器。项目最终部署到哪里、如何启动和备份，仍需要单独安排。

### 4. 为Docker提供Linux运行环境

Windows上的Docker Desktop可以使用WSL 2后端运行Linux容器。这时，WSL提供底层Linux运行能力，Docker负责镜像、容器、网络和卷等对象的管理。**安装WSL不等于安装Docker，安装Ubuntu也不等于已经具备Docker命令。**[^docker-wsl]

如果只想在PowerShell和Docker Desktop中管理容器，不一定要额外安装一个供自己操作的Ubuntu发行版。需要在Ubuntu终端中进行Linux开发时，再准备该发行版并启用Docker Desktop的WSL集成。采用Desktop路线时，也不应再向同一发行版中重复安装独立Docker Engine。[^docker-wsl]

具体Docker操作可接着阅读[《Docker安装与使用：命令行和图形界面》]({% post_url 02000005 %})。

### 5. 按需运行图形或计算应用

WSL 2还支持把Linux图形应用的窗口集成到Windows桌面。例如，可以在Ubuntu中安装并启动一个受支持的Linux文本编辑器，像普通窗口一样切换和使用。这个能力不是完整Linux桌面会话的替代品，仍有系统版本、驱动和应用兼容性条件。[^gui]

对部分机器学习或科学计算任务，WSL也提供图形处理器（Graphics Processing Unit，GPU）加速路径。但是否可用取决于显卡、Windows驱动和计算框架，不能由“安装成功”推断“所有GPU程序都能运行”。有明确计算需求时，再按对应官方文档配置。[^gpu]

## 四、哪些场景值得安装

下面是结合上述功能的选择建议，不是所有Windows用户都需要WSL。

| 场景 | 本文建议 |
| --- | --- |
| 课程要求练习Linux命令、Bash或Linux工具链 | 可以优先考虑WSL，硬件和内核实验另按课程要求 |
| 项目主要在Linux开发，依赖Linux软件包或脚本 | 适合用WSL准备本地开发环境 |
| 保留Windows桌面，同时运行Linux开发服务 | 适合用WSL配合Windows编辑器和浏览器 |
| 使用Docker Desktop的WSL 2后端 | 需要对应的WSL 2能力，但未必需要个人Ubuntu发行版 |
| 只使用Windows办公软件、游戏或Windows原生开发工具 | 通常不必为这些任务专门安装 |
| 只需要登录已有的远程Linux服务器 | 可先使用Windows现有的远程连接工具，不必先增加本地Linux环境 |
| 需要完整Linux桌面、特定硬件或接近部署机器的系统行为 | 先评估传统虚拟机、原生Linux或远程环境 |

WSL 2也会占用磁盘、内存和处理器资源，安装发行版和依赖后还需要维护更新。资源较紧张的电脑，应结合实际任务决定是否增加本地环境。[^compare][^environment]

简单的判断方法是：**先看任务是否需要本地Linux环境，再决定是否安装WSL。**如果现有Windows工具已经完成工作，可以暂时不增加它。若准备安装，先选一个发行版熟悉基本操作，不必同时安装多套。

## 五、Windows中的安装方法

### 1. 检查系统和已有环境

本文以Windows 11为主要路线。Microsoft的一键安装文档也覆盖Windows 10版本2004、内部版本19041及以上，但这是该安装方法的技术前提，不是对Windows版本维护状态的说明。按`Win+R`，输入`winver`，可以查看本机版本。[^install]

WSL 2还需要硬件虚拟化支持。在任务管理器的“性能 > CPU”中可查看虚拟化状态。若未启用，应先查看电脑厂商的固件设置说明；组织管理的电脑先确认管理策略，不要盲目修改其他启动或安全选项。[^troubleshoot]

**先检查，再决定是否安装。**如果以前安装过Docker Desktop、Ubuntu或WSL，在普通Windows PowerShell中执行：

```powershell
wsl --status
wsl --list --verbose
```

若已经列出需要使用的Ubuntu，且`VERSION`为`2`，可以跳过下面的首次安装，直接打开它。若只看到Docker相关发行版，不要把它当作自己的日常Ubuntu，也不要删除它；需要独立Linux终端时，可以再安装一个用户发行版。[^commands][^docker-wsl]

没有安装WSL时，命令可能提示未安装或需要启用组件，此时继续下一步。

### 2. 首次安装：采用默认Ubuntu路线

从开始菜单搜索PowerShell，选择“以管理员身份运行”，执行：

```powershell
wsl --install
```

这个默认路线会安装所需组件和Ubuntu，新安装的发行版默认采用WSL 2。按提示完成操作，并在要求时重启Windows。不要在重启提示出现后立即继续执行所有检查命令。[^install]

如果**已经有WSL，但没有自己的Linux发行版**，或者`wsl --install`只显示帮助信息，则查看可安装列表，再安装所选项。下面以列表中的`Ubuntu`为例：[^install]

```powershell
wsl --list --online
wsl --install -d Ubuntu
```

名称必须与本机在线列表一致。需要明确Ubuntu版本时，可从列表选择带版本的名称，后文命令中的`Ubuntu`也要对应替换。**首次安装和已有WSL时添加发行版，是两种情况，不要求把两套命令都执行一遍。**

图2展示`wsl --list --online`返回的可安装发行版列表。

![PowerShell执行wsl --list --online，列出Ubuntu、Debian等可安装发行版的名称与显示名称，Windows用户名已遮盖](/assets/img/posts/02000006/02000006-002.png)

_**图2｜WSL可安装发行版列表。** `NAME`列用于指定安装名称，`FRIENDLY NAME`列给出显示名称，实际列表可能变化。此图是在线可安装列表，不是已安装发行版的检查结果，也不能据此判断安装是否完成或是否采用WSL 2。Windows用户名已遮盖。_

### 3. 首次启动并建立Linux账号

重启后，按安装提示继续，或从开始菜单打开Ubuntu。首次初始化可能需要解压文件并等待，然后按提示创建Linux用户名和密码。[^environment]

用户名可使用简单的小写英文，例如`lin`。密码输入时通常**不显示字符或星号**，属于正常现象。这个密码用于Ubuntu中的登录和`sudo`操作，不要求与Windows密码相同。[^environment]

完成后，终端会进入Linux命令环境。此时可执行：

```bash
whoami
pwd
cat /etc/os-release
```

预期分别看到当前Linux用户名、工作目录和Ubuntu发行版信息。`pwd`显示的目录由启动方式决定，不必强求它一定是主目录；需要回到主目录时执行`cd ~`。[^commands][^environment]

### 4. 分别更新WSL与Ubuntu

WSL本身和发行版的软件包是两个更新层面。先在**Windows PowerShell**中更新WSL；如果提示需要提升权限，再使用管理员PowerShell：[^commands]

```powershell
wsl --update
```

再在**Ubuntu终端**中更新软件包：[^environment]

```bash
sudo apt update
sudo apt upgrade
```

第一条更新可安装软件包的索引，第二条升级已安装的软件包。看到确认提示时，阅读变更内容后再决定继续。`apt`适用于这里选择的Ubuntu，不应原样套用到所有Linux发行版。

### 5. 检查版本并掌握进入、退出

回到**Windows PowerShell**，执行：

```powershell
wsl --version
wsl --status
wsl --list --verbose
```

三个命令查看的对象不同：[^commands]

| 命令 | 查看什么 |
| --- | --- |
| `wsl --version` | WSL软件及相关组件的版本，可能显示`2.x`或其他版本号 |
| `wsl --status` | 默认发行版、默认运行架构等总体配置 |
| `wsl --list --verbose` | 已安装发行版、运行状态，以及每个发行版采用WSL 1还是WSL 2 |

例如，`wsl --version`显示某个WSL软件版本，不能代替对发行版`VERSION`列的检查。本文希望Ubuntu对应的`VERSION`为`2`，`Stopped`则只是当前未运行，不代表安装失败。[^commands]

如果原有Ubuntu显示`VERSION 1`，不要为改变数字而直接卸载。先备份重要数据，再按官方说明评估转换。`wsl --set-default-version 2`只影响之后新装发行版的默认架构，不会自动转换已有发行版。[^commands]

以后可以在普通PowerShell中进入指定Ubuntu：

```powershell
wsl -d Ubuntu
```

进入Linux后，用`cd ~`回到主目录。输入`exit`退出当前Shell，会回到原来的Windows会话；这不会卸载Ubuntu，也不保证所有后台程序都已经停止。[^commands]

如需停止全部WSL发行版和WSL 2运行环境，先保存工作、结束相关任务，再在PowerShell执行`wsl --shutdown`。这也会影响使用WSL的Docker等工具，不要把它当作每次退出终端都必须执行的步骤。[^commands][^docker-wsl]

### 6. 安装遇到问题时

| 现象 | 先检查什么 |
| --- | --- |
| 提示需要提升权限 | 初次安装是否从管理员PowerShell运行 |
| 提示虚拟机无法启动 | 硬件虚拟化是否启用，相关组件是否安装，是否按要求重启 |
| 下载停在0%或失败 | 网络、代理及下载源是否可达，按官方安装页排查 |
| 要求输入密码却没有显示 | 这是Linux密码输入的常见表现，继续输入并回车 |
| `wsl --version`选项不可用 | 可能使用较旧的系统内置WSL，核对系统和WSL更新路径 |
| 容器可用，但没有个人Ubuntu终端 | Docker环境与用户发行版不是同一个安装对象 |

这些现象应分别对照官方安装、排错和Docker集成文档处理，不要用反复卸载发行版作为第一步。发行版里可能已经保存项目和数据，删除前必须先确认并备份。[^install][^troubleshoot][^environment][^docker-wsl]

默认下载路径遇到问题时，官方还提供`--web-download`选项。例如确认在线列表中有`Ubuntu`后，可在管理员PowerShell尝试：[^install]

```powershell
wsl --install --web-download -d Ubuntu
```

它是下载方式的替代选择，不是每次安装都必须追加执行的步骤。若涉及学校或公司的网络策略，应按管理要求处理，不要通过关闭证书验证或安全软件强行继续。

安装完成后，可以先练习目录和文本命令，再按实际项目准备编译器、编辑器或Docker。WSL的价值在于让Windows与Linux工具协作，不在于一次装齐所有开发环境。

## 参考资料

以下资料查阅于2026年11月30日，安装前应再次核对本机系统条件和官方说明。

[^about]: Microsoft Learn. [What is the Windows Subsystem for Linux?](https://learn.microsoft.com/en-us/windows/wsl/about).
[^faq]: Microsoft Learn. [Frequently Asked Questions about Windows Subsystem for Linux](https://learn.microsoft.com/en-us/windows/wsl/faq).
[^history-first]: Rich Turner. [Bash on Ubuntu on Windows – Download Now!](https://devblogs.microsoft.com/commandline/bash-on-ubuntu-on-windows-download-now-3/). Microsoft Windows Command Line, 2016-04-06.
[^history-second]: Craig Loewen. [Announcing WSL 2](https://devblogs.microsoft.com/commandline/announcing-wsl-2/). Microsoft Windows Command Line, 2019-05-06.
[^history-ga]: Craig Loewen. [WSL 2 will be generally available in Windows 10, version 2004](https://devblogs.microsoft.com/commandline/wsl2-will-be-generally-available-in-windows-10-version-2004/). Microsoft Windows Command Line, 2020-03-13.
[^compare]: Microsoft Learn. [Comparing WSL Versions](https://learn.microsoft.com/en-us/windows/wsl/compare-versions).
[^terminal]: Microsoft Learn. [An overview on Windows Terminal](https://learn.microsoft.com/en-us/windows/terminal/).
[^files]: Microsoft Learn. [Working across Windows and Linux file systems](https://learn.microsoft.com/en-us/windows/wsl/filesystems).
[^environment]: Microsoft Learn. [Set up a WSL development environment](https://learn.microsoft.com/en-us/windows/wsl/setup/environment).
[^vscode]: Microsoft Learn. [Get started using Visual Studio Code with Windows Subsystem for Linux](https://learn.microsoft.com/en-us/windows/wsl/tutorials/wsl-vscode).
[^network]: Microsoft Learn. [Accessing network applications with WSL](https://learn.microsoft.com/en-us/windows/wsl/networking).
[^docker-wsl]: Docker Docs. [Docker Desktop WSL 2 backend on Windows](https://docs.docker.com/desktop/features/wsl/).
[^gui]: Microsoft Learn. [Run Linux GUI apps on the Windows Subsystem for Linux](https://learn.microsoft.com/en-us/windows/wsl/tutorials/gui-apps).
[^gpu]: Microsoft Learn. [Enable NVIDIA CUDA on WSL](https://learn.microsoft.com/en-us/windows/ai/directml/gpu-cuda-in-wsl).
[^usb]: Microsoft Learn. [Connect USB devices](https://learn.microsoft.com/en-us/windows/wsl/connect-usb).
[^install]: Microsoft Learn. [How to install Linux on Windows with WSL](https://learn.microsoft.com/en-us/windows/wsl/install).
[^commands]: Microsoft Learn. [Basic commands for WSL](https://learn.microsoft.com/en-us/windows/wsl/basic-commands).
[^troubleshoot]: Microsoft Learn. [Troubleshooting Windows Subsystem for Linux](https://learn.microsoft.com/en-us/windows/wsl/troubleshooting).
