---
lang: zh-CN
translation_key: "02000005"
title: Docker安装与使用：命令行和图形界面
date: 2026-11-30 00:00:00 +0800
categories: [学习笔记, 开发工具]
tags: [Docker, Docker Desktop, 容器, Docker Compose, 开发环境]
description: 从Docker的基本概念和安装开始，以静态网页为例，介绍Docker CLI、Docker Desktop图形界面、端口映射、数据挂载、镜像构建和Compose的使用。
toc: true
math: false
---

Docker是一套构建、分发和运行容器化应用的工具。它把程序及其运行所需的文件组织为镜像，再根据镜像创建容器，适合搭建开发环境、运行数据库和服务，以及交付应用。对初学者而言，可以先用它启动一个独立服务，再逐步理解网络、文件和运行配置。[^container][^engine]

本文面向Docker初学者，先介绍安装，再分别说明命令行界面（Command-Line Interface，CLI）和图形用户界面（Graphical User Interface，GUI）的操作。GUI以Docker Desktop为例，示例围绕一个由Nginx提供服务的静态网页展开。

**环境与核对范围：**安装说明按2026年11月30日查阅的官方文档整理。Windows采用Docker Desktop的WSL 2后端，macOS采用Docker Desktop，Linux命令行安装以Ubuntu 24.04长期支持版（Long-Term Support，LTS）为例。后文均使用Linux容器和现代的`docker compose`命令，不讨论Windows容器。本文未在这些系统上逐项验证所有安装步骤和示例。文中截图为作者提供的实际界面，其余命令结果按预期现象说明，实际版本号与界面位置以本机为准。

## 一、Docker的基本组成

### 1. 镜像、容器和镜像仓库

开始操作前，先区分三个对象：[^container]

| 对象 | 含义 | 本文中的例子 |
| --- | --- | --- |
| 镜像（Image） | 包含程序、依赖文件和默认启动配置的只读模板 | `nginx:stable-alpine` |
| 容器（Container） | 根据镜像创建的运行实例，带有自己的可写层 | 名为`web-demo`的网页服务 |
| 镜像注册服务（Registry） | 保存和分发镜像的服务，其中按仓库（Repository）组织镜像 | Docker Hub上的`library/nginx`仓库 |

例如，下载Nginx镜像后，可以用同一个镜像创建两个容器，各自使用不同的名称、端口和数据。停止其中一个容器，不等于删除镜像，也不会直接停止另一个容器。

`nginx:stable-alpine`中，`nginx`是镜像仓库名，`stable-alpine`是标签（Tag）。这个简写默认指向Docker Hub的官方Nginx仓库。标签可以随着维护更新而指向新内容，因此它适合本文的入门练习，但不是精确版本锁定。需要严格复现时，应记录实际镜像摘要（Digest），并按项目要求固定版本。[^container][^nginx]

### 2. Docker Engine、CLI和Desktop

Docker Engine是管理容器、镜像、网络和存储的核心运行组件，包含后台运行的守护进程（Daemon）。Docker CLI把终端命令发送给引擎。Docker Desktop则把引擎、CLI、Compose等工具和图形管理界面打包在一起。[^engine][^desktop]

因此，“CLI版本”和“GUI版本”更适合理解为两种操作入口，而不是两套互不相干的容器技术。安装Docker Desktop后，也可以在终端中执行`docker`命令。**当CLI和Desktop连接到同一个引擎时，它们看到的是同一组对象。**[^desktop][^contexts]

![Docker CLI与Docker Desktop图形界面连接同一个Docker Engine，引擎管理本地镜像与容器；远程镜像仓库向本地提供镜像，一个镜像可以创建多个容器](/assets/img/posts/02000005/02000005-001.svg)

_**图1｜Docker的操作入口与运行对象。** CLI和GUI向同一个引擎发送管理请求，引擎维护本地镜像和容器。虚线表示从远程仓库拉取镜像，实线表示管理或创建关系。图中省略了网络、存储及Desktop内部的虚拟化组件，仅作为概念示意。_

容器也不等于完整的虚拟机（Virtual Machine，VM）。Linux容器共享其运行环境的Linux内核，而不是为每个容器启动一套独立内核。Windows和macOS上的Docker Desktop会提供运行Linux容器所需的Linux环境。容器减少了环境配置差异，但仍要考虑操作系统、处理器架构、外部文件和配置。[^container]

### 3. Compose与镜像构建工具

Docker Compose是定义和管理容器应用的工具。它读取`compose.yaml`这样的配置文件，通过Docker Engine创建、启动和停止其中定义的服务。服务（Service）描述一类容器应使用的镜像、端口和数据挂载等配置。例如，可以把网页服务和数据库服务写在同一份文件中，再用`docker compose up -d`一起启动。只有一个网页服务时，也可以用Compose保存运行配置。本文通过`docker compose`命令使用它，后文安装步骤中的“Compose插件”提供的就是这一入口。[^compose][^compose-spec][^engine-ubuntu]

Dockerfile是描述镜像构建步骤的文本文件，例如指定以Nginx镜像为基础，再把网页文件复制进去。执行`docker build`时，Docker Buildx负责接收构建命令并提交请求，BuildKit负责实际执行构建步骤。后文安装的`docker-buildx-plugin`就是Buildx插件，Docker Desktop也已包含这套构建工具。[^dockerfile][^build-overview]

以本文的网页为例，Dockerfile记录怎样把网页做成镜像，Compose文件记录用哪个镜像、发布哪个端口、挂载哪个目录。Compose还可以引用Dockerfile发起构建，然后交给Docker Engine运行容器。第六章会分别给出这两类文件的完整示例。[^dockerfile][^compose]

图2以网页和数据库两个服务为例，展示Compose、构建工具与Docker Engine的关系。

![Compose读取包含网页和数据库服务的配置，通过Docker Engine管理两个容器；网页服务的构建配置调用Buildx和BuildKit读取Dockerfile，生成用于创建网页容器的镜像](/assets/img/posts/02000005/02000005-002.svg)

_**图2｜Compose、镜像构建与容器运行。** 左侧为配置读取和容器管理流程，右侧为网页镜像的构建流程。虚线表示配置了`build`时发起的构建。绿色区域表示同一Compose项目中的容器及其网络。图中配置仅示意服务关系，省略了数据库镜像的获取流程和详细运行参数。_

## 二、安装路径

### 1. 先选择安装方式

以下是本文建议的选择：

| 使用场景 | 安装路径 |
| --- | --- |
| Windows或macOS个人电脑，需要GUI，也需要CLI | 安装Docker Desktop |
| Linux桌面，需要Docker Desktop的图形功能 | 安装对应发行版的Docker Desktop |
| Linux服务器，或只需要终端管理 | 安装Docker Engine、CLI和Compose插件 |

**本章各系统的安装步骤是不同的可选路径，不需要依次全部执行。**Windows用户可以按照本章第2节安装Docker Desktop与WSL 2，再从第6节“安装后的共同检查”继续，随后依次学习CLI、文件挂载、GUI、Dockerfile和Compose。

采用这条Windows路线时，不要再按Ubuntu安装章节向WSL发行版中重复安装独立Docker Engine。本文的Ubuntu Engine步骤面向独立Linux主机，不是Docker Desktop安装后的补充步骤。[^desktop-wsl]

Docker Desktop有独立的订阅条款，不能把Docker Engine的开源许可直接等同于Desktop的使用许可。安装时应阅读当前协议，组织使用还应确认自身适用条件。[^desktop-windows]

### 2. Windows：Docker Desktop与WSL 2

适用于Linux的Windows子系统（Windows Subsystem for Linux，WSL）可在Windows中提供Linux运行环境。这里使用WSL 2作为Docker Desktop的后端，电脑本身仍运行Windows。安装前，先在Docker官方Windows安装页核对系统版本、WSL版本、处理器架构和硬件虚拟化要求。[^desktop-windows]

**先准备好WSL 2，再安装Docker Desktop。**安装、更新与检查方法见[《WSL的功能、适用场景与安装》]({% post_url 02000006 %})的“Windows中的安装方法”一节，按要求重启并确认WSL满足Docker Desktop要求后，再继续下面的步骤。已有符合要求的WSL的电脑不必重新安装。[^desktop-windows][^desktop-wsl]

按以下顺序安装和配置Docker Desktop：[^desktop-windows][^desktop-wsl]

1. 从[官方Windows安装页](https://docs.docker.com/desktop/setup/install/windows-install/)下载与处理器架构匹配的安装程序。
2. 按安装向导选择安装范围和WSL 2后端。若提示启用相关功能，按提示处理。
3. 安装完成并按要求重启后，从开始菜单启动Docker Desktop，阅读协议，等待引擎就绪。
4. 打开Docker Desktop的“设置 → 常规”，确认已勾选“使用基于WSL 2的引擎”。
5. 只有还要在个人Ubuntu等WSL发行版内部运行`docker`时，才需要在Docker Desktop的“设置 → 资源 → WSL集成”中启用该发行版的集成。仅在Windows终端和GUI中使用Docker，不需要这一步。

图3展示安装向导中的安装范围与后端选项。

![Docker Desktop安装向导选择仅为当前用户安装，并使用WSL 2后端，未勾选Windows容器选项](/assets/img/posts/02000005/02000005-003.png)

_**图3｜Docker Desktop的Windows安装选项。** 截图中选择仅为当前用户安装及WSL 2后端，未启用Windows容器。此图为安装选项界面，不代表安装已完成。_

**Docker Desktop和个人使用的Ubuntu没有必然关系。**Docker Desktop使用自己管理的`docker-desktop`环境运行引擎。Ubuntu可以另外安装，用于Linux终端开发。启用WSL集成，是让Ubuntu中的Docker CLI连接由Docker Desktop管理的Docker Engine，不是把引擎重新装进Ubuntu。[^desktop-wsl]

图4进一步区分了内核、发行版、镜像与容器：

- **WSL 2中的Linux内核**提供进程、内存和文件访问等底层能力。同一WSL 2运行环境中的发行版共享这个内核。[^wsl-architecture]
- **个人Ubuntu与`docker-desktop`**是并列的环境，各有自己的文件和用途。个人Ubuntu不是Docker容器所在环境的必经上层。[^desktop-wsl]
- **镜像与容器**由Docker管理。比如根据`ubuntu:24.04`镜像创建的容器，使用镜像提供的Ubuntu用户空间（User space）文件，并通过共享内核运行进程，不会启动一套独立内核，也不等于先前安装的WSL Ubuntu。修改其中一个环境，不会自动同步另一个环境的软件和文件。[^container][^ubuntu-image]

![Windows中的Docker Desktop通过WSL 2运行专用docker-desktop环境；可选的个人Ubuntu与其并列，共享WSL 2的Linux内核；Docker引擎根据Ubuntu镜像创建独立容器，个人Ubuntu中的CLI可通过WSL集成连接该引擎](/assets/img/posts/02000005/02000005-004.svg)

_**图4｜WSL 2、发行版与Docker对象的关系。** 图中采用WSL 2后端，左侧为可选的个人Ubuntu，右侧为Docker管理的环境。虚线箭头表示按需启用的CLI集成，右侧实线箭头表示管理或由镜像创建容器的关系，底部向上的箭头表示共享内核提供运行支持。docker-desktop内实际上可以放多个镜像，图示仅展示一个。`ubuntu:24.04`仅为说明镜像与个人发行版区别的例子。_

采用Desktop集成时，不要为了“补全Docker”又在同一个WSL发行版里重复安装独立Docker Engine。官方WSL说明要求先处理已有的直接安装，以免出现冲突。[^desktop-wsl]

### 3. macOS：Docker Desktop

从官方Mac安装页选择Apple silicon或Intel对应的安装包。打开`Docker.dmg`，把Docker拖入Applications，再从Applications启动Docker，按向导完成权限和协议设置，等待引擎就绪。安装前核对当前支持的macOS范围。[^desktop-mac]

这里的CLI示例在macOS终端中执行。Windows专用的`wsl`命令不适用于macOS。

### 4. Ubuntu：Docker Engine与CLI

这一节适用于**独立的Ubuntu 24.04 LTS主机**，使用Bash、`apt`和`systemd`，不是Windows的Desktop安装补充步骤。如果已有容器平台，先备份数据，按官方文档检查冲突软件包，再决定迁移方式。不要直接卸载其他服务正在使用的`containerd`或`runc`。[^engine-ubuntu]

先安装访问软件源所需的工具并保存Docker的软件源签名公钥：

```bash
sudo apt update
sudo apt install ca-certificates curl
sudo install -d -m 0755 /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

再写入Docker官方软件源。下面的`EOF`结束标记必须单独占一行，不要在前面加空格：[^engine-ubuntu]

```bash
sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

这里分别安装引擎、CLI、容器运行依赖、构建插件和Compose插件。检查服务状态，若未运行则启动：[^engine-ubuntu]

```bash
sudo systemctl status docker
sudo systemctl start docker
sudo docker run --rm hello-world
```

`systemctl status`可能进入分页显示，按`q`退出。`hello-world`预期会下载测试镜像，输出包含`Hello from Docker!`的说明后退出。`--rm`表示运行结束后自动删除这个测试容器，不会同时删除下载的镜像。[^engine-ubuntu][^run]

**后文的`docker`命令为简洁省略了`sudo`。如果使用本节安装的常规Docker Engine且尚未配置用户权限，应给这些命令加上`sudo`，包括`docker compose`命令。**

也可以按官方安装后说明配置`docker`用户组，但该组具有接近root的管理能力，不应当作普通低权限用户组使用。不要用`chmod 666 /var/run/docker.sock`解决权限问题。需要降低守护进程权限时，再评估无根模式（Rootless mode）。[^postinstall]

### 5. Linux桌面的GUI选择

如果希望在Linux上使用Docker Desktop，先检查官方Linux安装页要求的桌面环境、基于内核的虚拟机（Kernel-based Virtual Machine，KVM）和发行版支持情况，再使用对应发行版的安装包。Ubuntu安装页提供`.deb`包的安装和启动步骤。不要把这一包复制到Debian或其他发行版后假定同样受支持。[^desktop-linux][^desktop-ubuntu]

以满足前提条件的Ubuntu 24.04桌面、x86-64处理器为例，先按上一节配置Docker官方软件源，然后从Ubuntu安装页下载DEB包。在下载目录打开终端，确认实际文件名后执行：[^desktop-ubuntu]

```bash
sudo apt update
sudo apt install ./docker-desktop-amd64.deb
```

这里只需要复用软件源配置，不必为Desktop另外执行上一节安装`docker-ce`的步骤。安装后从应用菜单启动Docker Desktop并阅读协议。也可以在当前桌面用户的终端启动，不加`sudo`：[^desktop-ubuntu]

```bash
systemctl --user start docker-desktop
```

特别注意：**Docker Desktop for Linux在自己的VM中运行引擎，数据与主机上独立安装的Docker Engine分开。**安装Desktop后看不到原有容器，可能只是连接到了另一个引擎，不代表数据已被删除。初学阶段可以先选择一种运行环境，减少同时维护两套引擎的复杂度。[^desktop-linux]

### 6. 安装后的共同检查

Docker Desktop用户在引擎就绪后打开新终端，Ubuntu Engine用户按上述权限要求执行：

```bash
docker version
docker info
docker compose version
docker run --rm hello-world
```

`docker version`应能显示客户端和服务端信息。只有客户端信息、同时出现连接错误时，不能据此认定引擎已经可用。`hello-world`是Docker官方提供的最小测试镜像，专门用来验证Docker环境是否正常。Desktop已包含Compose，Ubuntu按本文安装的`docker-compose-plugin`提供`docker compose`。[^engine][^desktop][^engine-ubuntu]

## 三、CLI：运行并管理一个网页服务

本节命令以**本机引擎**为前提，适用于Windows PowerShell、macOS终端和Linux Bash。命令保持单行，避免把Bash的反斜杠续行符直接复制到PowerShell。请确保本机8080端口未被其他程序占用。

### 1. 拉取镜像并创建容器

先下载镜像，再启动：

```bash
docker pull nginx:stable-alpine
docker run -d --name web-demo -p 127.0.0.1:8080:80 nginx:stable-alpine
```

这条`run`命令的结构是：[^run][^ports]

| 参数 | 作用 |
| --- | --- |
| `-d` | 后台运行，终端不持续占用当前会话 |
| `--name web-demo` | 给新容器指定名称，便于后续管理 |
| `-p 127.0.0.1:8080:80` | 把宿主机回环地址的8080端口映射到容器的80端口 |
| `nginx:stable-alpine` | 使用的镜像及标签 |

在同一台电脑的浏览器中打开`http://127.0.0.1:8080`，预期看到Nginx默认欢迎页。端口映射的顺序是“宿主机地址:宿主机端口:容器端口”，不是反过来。本文绑定`127.0.0.1`，用于本机练习。[^nginx][^ports]

省略地址而写成`-p 8080:80`时，Docker默认会在宿主机的所有网络接口发布端口，可能让其他设备访问到服务。正式部署还要检查防火墙、路由和Docker的网络规则，尤其不能只凭Ubuntu的ufw状态推断容器端口一定被阻止。[^ports][^engine-ubuntu]

### 2. 查看状态、日志和内部文件

```bash
docker ps
docker ps -a
docker logs --tail 50 web-demo
docker logs -f web-demo
```

`docker ps`列出运行中的容器，`docker ps -a`还包含已停止的容器。`logs --tail 50`查看最后50行日志，`logs -f`持续跟踪输出。在浏览器刷新网页后，通常可以看到新的访问日志。按`Ctrl+C`退出日志跟踪，不会停止后台容器。[^ps][^logs]

需要查看容器内部时，可以启动一个交互式Shell（命令解释器）：

```bash
docker exec -it web-demo sh
```

进入后执行：

```sh
ls /usr/share/nginx/html
cat /usr/share/nginx/html/index.html
exit
```

`exec`在**已经运行的容器中**启动另一个进程。这里的`exit`退出的是刚打开的Shell，不会停止原有Nginx主进程。精简镜像不一定带有`bash`，本文使用该Nginx Alpine镜像可用的`sh`。[^exec][^nginx]

### 3. 停止、启动和删除

```bash
docker stop web-demo
docker ps -a
docker start web-demo
```

停止之后，容器仍存在，随后可以用`start`恢复。需要重新创建时，再停止并删除：[^run][^cli]

```bash
docker stop web-demo
docker rm web-demo
```

`docker run`总是创建一个新容器。重复执行同一个`--name web-demo`，而旧容器还存在时，会出现名称冲突，即使旧容器已经停止。修改端口和挂载等创建配置，通常应重建容器，而不是重复执行`start`。这意味着可以使用一个镜像创建完全相同的容器来运行，注意容器虽然相同但容器名和主机端口不能重复。

清理顺序也应明确：`docker rm`删除容器，`docker image rm`删除本地镜像，`docker volume rm`删除数据卷。这三个对象的生命周期不同，删除其中一个不能概括为“把Docker卸载了”。[^cli][^volumes]

## 四、文件挂载与数据保留

### 1. 用本地文件替换默认网页

绑定挂载（Bind mount）把宿主机上的指定路径放到容器的某个路径中。它适合本地编辑源代码、配置和网页文件。这里建立一个独立练习目录，**不要直接在个人网站仓库根目录操作**：[^bind]

这意味着容器可以直接读取自己电脑上的文件，**代码在宿主机，运行环境在容器**。例如可以本地用编辑器修改网页文件，保存后刷新浏览器便能看到网页变化，不用重建容器。假设你在自己电脑上创建了一个普通的联系文件夹——docker-demo。

```text
docker-demo/
  site/
    index.html
```

用编辑器创建这些目录和文件，把`index.html`保存为UTF-8：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <title>Docker练习</title>
  </head>
  <body>
    <h1>网页正在容器中提供服务</h1>
    <p>这个文件保存在宿主机的site目录中。</p>
  </body>
</html>
```

在`docker-demo`目录打开终端。如果上一节的`web-demo`仍存在，先停止并删除它。然后按当前终端选择**其中一种**写法。

**Windows PowerShell：**

```powershell
docker run -d --name web-demo -p 127.0.0.1:8080:80 --mount "type=bind,source=$($PWD.Path)/site,target=/usr/share/nginx/html,readonly" nginx:stable-alpine
```

**macOS或Linux Bash：**

```bash
docker run -d --name web-demo -p 127.0.0.1:8080:80 --mount "type=bind,source=$(pwd)/site,target=/usr/share/nginx/html,readonly" nginx:stable-alpine
```

`source`是本机已有的`site`目录，`target`是容器内Nginx读取网页的位置。`readonly`让容器只能读取这个挂载，不能通过它修改宿主机文件。上述写法要求源目录存在，且路径中不含逗号。Linux权限或安全策略、Desktop文件共享权限，也可能影响读取。[^bind][^nginx]

再次访问`http://127.0.0.1:8080`，预期显示自定义网页。在宿主机编辑`site/index.html`并保存，刷新浏览器即可查看变化，无需重新构建镜像。

![本机浏览器通过127.0.0.1的8080端口访问web-demo容器的80端口；宿主机site目录以只读方式挂载到容器内的Nginx网页目录](/assets/img/posts/02000005/02000005-005.svg)

_**图5｜网页示例的端口与目录映射。** 实线箭头表示请求经宿主机8080端口到达容器80端口，虚线表示`site`目录的只读挂载关系。容器通过挂载读取`index.html`，不是先把它复制进镜像。图中目录对应本机引擎；若切换到远程引擎，挂载源路径属于远程主机。_

图5中的目录映射会遮住容器路径下原有的默认网页。如果看到目录为空、403或404，应先检查宿主机的`site`目录是否确实包含`index.html`，而不是立即重装Docker。[^bind][^nginx]

### 2. 数据卷适合独立于容器保留的数据

数据卷（Volume）由Docker管理，适合需要随容器重建继续保留的数据。例如数据库文件通常应放入按应用要求配置的数据卷，而不是只保存在容器可写层中。**停止容器会保留可写层，删除容器则会删除它；命名数据卷可以在删除容器后继续存在。**[^volumes]

下面复用已经下载的镜像，运行两个短暂容器，观察命名卷是否保留文件。这是文件持久化练习，不是数据库部署：

```bash
docker volume create demo-data
docker run --rm --mount type=volume,source=demo-data,target=/data nginx:stable-alpine sh -c 'echo saved-in-volume > /data/note.txt'
docker run --rm --mount type=volume,source=demo-data,target=/data,readonly nginx:stable-alpine cat /data/note.txt
```

第二个容器预期输出`saved-in-volume`。第一个容器因`--rm`已经删除，文件仍在，是因为它写入了`demo-data`卷。该练习用的是容器内部Shell重定向，不是让宿主机创建`/data/note.txt`。[^volumes][^run]

不需要练习数据后，先确认没有其他容器使用它，再显式删除：

```bash
docker volume rm demo-data
```

命名卷不是自动备份。删除卷、重置Desktop数据或底层存储损坏仍可能导致数据丢失。保存重要数据前，应另外设计备份和恢复流程。[^volumes]

## 五、GUI：在Docker Desktop中完成对应操作

本节使用前面下载的镜像和创建的容器。先让Docker Desktop保持运行，并确认终端连接的是它所管理的引擎。界面说明依据官方文档整理，未在本机逐项点击验证。[^desktop-containers][^desktop-images]

### 1. 查看镜像并创建容器

先练习一个不发布网络端口的GUI创建流程。在Docker Desktop进入`Images`，找到共同检查步骤下载的`hello-world`，选择`Run`。在`Optional settings`中把名称设为`hello-gui-demo`，保持端口和挂载为空，再运行。到`Containers`打开它的Logs，预期能看到欢迎说明，随后状态变为`Exited (0)`。这个测试程序执行完就退出，不会一直运行。确认日志后可以删除它。[^desktop-images][^desktop-containers][^engine-ubuntu]

接着在`Images`中找到本地的`nginx:stable-alpine`。前面执行的`docker pull`不是另一套安装步骤，它已经为同一个引擎准备好了镜像。[^desktop-images]

选择镜像旁的`Run`，展开`Optional settings`，填写：

| 设置 | 本文示例值 |
| --- | --- |
| 容器名称 | `web-gui-demo`，与CLI练习区分 |
| 宿主机端口 | `8081`，避免与CLI示例的8080冲突 |
| 容器端口 | `80`，以界面显示的Nginx端口为准 |
| 挂载源目录 | 本机`docker-demo/site`的绝对路径 |
| 容器挂载路径 | `/usr/share/nginx/html` |

运行前检查设置。GUI的可选项随版本变化，如果没有绑定宿主机IP或只读挂载的输入框，**不能把只填`8081`认作与CLI中的回环绑定、只读挂载完全相同**。若无法明确限制发布地址，跳过此次GUI创建，使用下一节的Compose配置，再在GUI中管理它。不要在不可信网络上为完成练习而发布不必要的端口。[^desktop-images][^ports]

若已确认绑定地址和挂载权限符合预期，再选择`Run`。创建完成后，在`Containers`中查看`web-gui-demo`，本机浏览器访问`http://127.0.0.1:8081`，预期看到同一份自定义网页。[^desktop-containers][^nginx]

图6展示镜像运行窗口中的名称、端口和挂载输入位置。

![Docker Desktop运行Nginx镜像的配置窗口，容器名为web-gui-demo，宿主机端口为8081，容器路径为/usr/share/nginx/html，本机用户名已遮盖](/assets/img/posts/02000005/02000005-006.png)

_**图6｜Nginx镜像的运行配置。** 截图展示`web-gui-demo`、8081到80的端口映射和挂载输入位置，本机用户名已遮盖。宿主机路径在输入框中未完整显示，实际应选择含`index.html`的`docker-demo/site`目录。图中没有显示回环地址和只读选项，不能据此认定它与CLI示例的限制相同。_

### 2. 查看日志、终端和运行资源

进入`Containers`并选择容器，可查看以下信息或执行对应操作：[^desktop-containers]

| GUI入口 | 用途 | 对应的CLI操作 |
| --- | --- | --- |
| Start、Stop、Restart | 启动、停止或重启已有容器 | `docker start`、`docker stop`、`docker restart` |
| Logs | 查看程序输出和访问记录 | `docker logs` |
| Exec或终端入口 | 在运行中的容器里执行命令 | `docker exec -it web-demo sh` |
| Inspect | 查看端口、挂载和其他底层配置 | `docker inspect web-demo` |
| Stats | 查看处理器、内存、网络等使用情况 | `docker stats web-demo` |
| Delete | 删除选定容器 | `docker rm`，运行中应先停止 |

启用Docker Debug后，界面的终端相关标签可能显示为`Debug`而不是`Exec`。基础练习使用已有Shell即可，不需要为此开启额外功能。[^desktop-containers]

可以做一个交叉观察：在GUI中停止CLI创建的`web-demo`，再到终端执行`docker ps -a`，预期看到它处于停止状态。随后用`docker start web-demo`启动，回到GUI查看状态变化。这个练习展示的是两种入口管理同一个容器，而不是在两个界面里分别安装一次Nginx。

图7以`web-gui-demo`展示容器详情和启动日志。

![Docker Desktop中web-gui-demo容器处于运行状态，显示nginx:stable-alpine镜像、8081:80端口映射，以及Nginx启动工作进程的日志](/assets/img/posts/02000005/02000005-007.png)

_**图7｜容器详情与启动日志。** 顶部显示容器名称、镜像、端口和运行状态，下方为日志、检查、绑定挂载、执行、文件和统计等入口。当前日志记录Nginx工作进程的启动，不是浏览器访问记录。_

### 3. 在GUI中区分容器、镜像和卷

`Containers`管理运行实例，`Images`管理镜像，`Volumes`查看数据卷及其使用情况。删除容器前先看挂载配置，清理镜像前确认是否仍被容器使用，删除卷前确认数据是否还需要。[^desktop-containers][^desktop-images][^desktop-volumes]

对本文而言，可以删除已经停止的`web-gui-demo`，保留`nginx:stable-alpine`镜像继续练习。不要为了让列表“干净”就批量删除不认识的卷。只有在确认旧练习已经结束后，才清理其对应对象。

## 六、把操作保存为可复用文件

### 1. Dockerfile：把网页构建进镜像

绑定挂载适合本地修改文件。如果希望镜像本身就包含网页，可以在`docker-demo`下创建一个**没有扩展名**的`Dockerfile`：[^dockerfile][^nginx]

```dockerfile
FROM nginx:stable-alpine
COPY site/ /usr/share/nginx/html/
```

`FROM`指定基础镜像，`COPY`把构建上下文中的网页复制到镜像里。当前目录结构为：

```text
docker-demo/
  Dockerfile
  site/
    index.html
```

在`docker-demo`目录执行：

```bash
docker build -t local-web:demo .
docker run -d --name web-built-demo -p 127.0.0.1:8082:80 local-web:demo
```

命令末尾的`.`表示当前目录作为构建上下文（Build context）。浏览器访问`http://127.0.0.1:8082`，预期显示构建时复制的网页。这里没有绑定挂载，因此之后修改宿主机文件不会立即改变已有容器的内容，需要重新构建镜像并重建容器。[^dockerfile][^nginx]

这个示例只复制`site/`。真实项目还应合理设置`.dockerignore`，限制参与构建的文件，不要把凭据、私钥或不相关的大目录送入构建上下文。不要把在容器里临时手工修改文件，作为正式交付流程。[^build-context]

### 2. Compose：把运行配置保存在文件中

Docker Compose用YAML文件描述服务、网络和存储等运行配置。它既可以管理多个服务，也可以先从一个服务开始，把容易遗漏的端口和挂载参数保存下来。Dockerfile描述“镜像怎样构建”，Compose描述“服务怎样运行”，两者解决的问题不同。[^compose][^dockerfile]

在`docker-demo`下创建`compose.yaml`，使用前面已有的`site/`目录：

```yaml
name: docker-demo

services:
  web:
    image: nginx:stable-alpine
    ports:
      - "127.0.0.1:8083:80"
    volumes:
      - type: bind
        source: ./site
        target: /usr/share/nginx/html
        read_only: true
        bind:
          create_host_path: false
```

这里用8083端口，避免与前面的例子冲突。`./site`相对于此处的Compose文件所在目录解析，`read_only: true`限制容器写入，`create_host_path: false`在源目录缺失时直接报错，避免拼错路径后自动创建空目录。这个示例不需要顶层`version`字段。[^compose-spec][^compose-services]

在同一目录执行：

```bash
docker compose config
docker compose up -d
docker compose ps
docker compose logs -f web
```

`config`用于查看解析后的配置，`up -d`创建并在后台启动服务。访问`http://127.0.0.1:8083`检查网页，日志跟踪同样用`Ctrl+C`退出。Desktop的`Containers`会将Compose服务按项目分组，之后可用GUI观察和启停。修改Compose配置后，应重新执行`docker compose up -d`应用变更，单纯`restart`不用于应用配置修改。[^compose][^compose-up][^desktop-containers]

结束练习时，在这个项目目录执行：

```bash
docker compose down
```

`down`默认删除该项目的容器和网络，不会删除宿主机的`site/`。如果以后配置了命名卷，默认也会保留它们；加`--volumes`或`-v`则会删除Compose声明的命名卷和相关匿名卷，外部卷不在其删除范围内。不要把带`-v`的命令当作不加区分的常规停止操作。[^compose-down]

### 3. 在Docker Desktop中使用这些文件

**Dockerfile和`compose.yaml`的编写方法与CLI部分相同。**在本机编辑器中打开`docker-demo`，创建或修改前面两份文件即可。Dockerfile用于构建镜像，Compose文件用于创建和管理服务。本节的Compose示例使用现成的Nginx镜像和目录挂载，没有`build`配置，因此不会自动构建旁边的Dockerfile。[^dockerfile][^compose-spec]

在Docker Desktop中，可以按以下流程配合图形界面操作：

1. **准备文件和执行命令。**在本机终端进入`docker-demo`，执行前面的`docker build -t local-web:demo .`，或执行`docker compose config`与`docker compose up -d`。也可以在Docker Desktop的“设置 → 常规”中启用“集成终端”，在其宿主机终端进入同一目录后运行相同命令。这里使用的是本机终端，不是容器详情中的“执行”终端。[^desktop-settings][^desktop-containers]
2. **查看构建和镜像。**执行构建后，在Docker Desktop的“构建”页面查看进度、历史记录和日志，在“镜像”页面找到`local-web:demo`。这些页面展示同一次构建的结果，不需要为GUI再构建一份。运行该镜像时，仍需按第五章检查端口绑定。[^desktop-builds][^desktop-images]
3. **管理Compose项目。**执行`docker compose up -d`后，在Docker Desktop的“容器”页面找到`docker-demo`项目，展开查看`web`服务，也可以对整个项目启动、停止或查看详情。修改`compose.yaml`后，回到同一目录再次执行`docker compose up -d`应用变更。[^desktop-containers][^compose-up]

本文采用“编辑器保存文件、终端执行构建或创建、GUI查看和管理”的流程。Docker Desktop的“构建”页面主要用于观察构建记录，其中的“导入构建”导入的是构建记录，不是选择Dockerfile后创建镜像的入口。[^desktop-builds]

## 七、常见问题与清理边界

### 1. 常见问题定位

| 现象 | 优先检查 |
| --- | --- |
| 提示找不到`docker`命令 | 安装是否完成、CLI路径是否可用，重新打开终端后再检查 |
| 有Client信息但连接不到Server | Desktop或Engine是否运行，当前上下文和权限是否正确 |
| GUI与CLI显示不同的容器 | 是否连接了不同引擎，尤其是Linux主机Engine与Desktop并存时 |
| 提示容器名称已被占用 | 用`docker ps -a`找旧容器，决定启动、删除还是改名 |
| 提示端口被占用 | 更换宿主机端口，例如把8080换成8090，容器端口仍为80 |
| 容器很快退出 | 查看`docker ps -a`和`docker logs`，确认是任务完成还是主进程报错 |
| 本地网页不显示或挂载失败 | 核对绝对路径、文件名、读取权限和Desktop文件共享设置 |
| 镜像拉取超时 | 核对网络、代理、证书和仓库可达性，不要先关闭证书验证 |

这些检查分别对应前文的安装、上下文、运行、挂载和端口文档。镜像拉取失败与容器内程序联网失败也可能属于不同层面，应先确认报错发生在哪一步。[^desktop-windows][^contexts][^run][^bind][^ports][^daemon-troubleshoot]

查看当前连接目标和磁盘占用时，可以执行：

```bash
docker context ls
docker context show
docker system df
```

上下文（Context）保存CLI连接Docker服务的目标配置。列表中的当前项有标记，但`DOCKER_HOST`、`DOCKER_CONTEXT`等环境变量或命令行选项也可能影响实际连接目标。需要切换时，从本机列表确认名称和端点后再操作，不要照抄一个不存在的上下文名。[^contexts]

### 2. 中国内地网络下的镜像加速配置

这里的镜像加速器（Registry mirror）是协助获取Docker Hub镜像的仓库服务。配置`registry-mirrors`后，仍可使用`docker pull nginx:stable-alpine`这样的原始镜像名。它不负责加速容器内的`apt`、`pip`等软件下载，也不会自动替换`ghcr.io`等其他镜像仓库的访问地址。[^registry-mirror]

#### 选择适用的服务

先核对服务提供方的说明、访问范围和镜像覆盖情况。下面以DaoCloud公开项目列出的Docker Hub加速地址`https://docker.m.daocloud.io`为配置示例。该服务有白名单、限流和缓存更新规则，使用前应查看项目公告。本文只核对了文档，未在本机测试下载速度或可用性。[^daocloud-mirror]

不要把旧教程里的地址视为通用可用列表。例如，腾讯云的`https://mirror.ccs.tencentyun.com`只支持内网访问，不能直接作为普通家庭电脑的公网加速源。阿里云当前文档则提示其ACR镜像加速已停止同步最新镜像。云厂商提供的地址应按各自的使用条件选择。[^tencent-mirror][^aliyun-mirror]

如果只想先尝试拉取一个镜像，可以在PowerShell、macOS终端或Linux终端执行项目推荐的加前缀写法：

```bash
docker pull m.daocloud.io/docker.io/library/nginx:stable-alpine
```

此时镜像名包含加速服务的前缀，后续`docker run`也要使用这个完整名称。如果希望保留本文原来的`nginx:stable-alpine`写法，再按下面的方法配置引擎。[^daocloud-mirror]

#### Docker Desktop：通过GUI配置

Windows、macOS和Linux上的Docker Desktop均使用它自己的引擎设置。按照本文Windows安装路线使用WSL集成时，也在Docker Desktop中修改，**不要去个人Ubuntu中创建`/etc/docker/daemon.json`来配置Desktop**。[^desktop-settings][^desktop-wsl]

1. 打开Docker Desktop的“设置 → Docker引擎”。这是Docker Desktop的设置，不是Windows系统设置或WSL设置。
2. 先复制保存当前配置作为备份，再在现有JSON对象中添加或修改`registry-mirrors`。保留其他已有字段，注意字段之间的逗号，不要重复添加同名键。
3. 选择“应用并重启”，等待引擎重新就绪。重启前先保存工作，运行中的容器可能中断。[^desktop-settings][^registry-mirror]

只包含镜像加速配置的最小示例如下。已有其他设置时，只合并其中的`registry-mirrors`字段：

```json
{
  "registry-mirrors": [
    "https://docker.m.daocloud.io"
  ]
}
```

配置作用于当前Docker Desktop引擎。连接到它的CLI、GUI和Compose拉取Docker Hub镜像时共用这一设置。[^desktop-settings][^registry-mirror]

#### 独立Linux引擎：通过命令行配置

以下命令适用于第二章安装的独立Ubuntu主机及常规Docker服务。在终端创建配置目录，并用编辑器打开引擎配置文件：[^daemon-config]

```bash
sudo mkdir -p /etc/docker
sudo nano /etc/docker/daemon.json
```

若文件已有内容，先备份，再把上面的`registry-mirrors`字段合并进原有JSON。若文件不存在或为空，可以写入上面的完整示例。使用nano时，按`Ctrl+O`后回车保存，再按`Ctrl+X`退出。

先检查配置文件，确认成功后再重启服务：[^dockerd]

```bash
sudo dockerd --validate --config-file=/etc/docker/daemon.json
```

预期输出包含`configuration OK`。若报告JSON格式或配置项错误，先修正，不要继续重启。确认当前容器可以中断后执行：[^daemon-proxy]

```bash
sudo systemctl restart docker
sudo systemctl status docker
```

这里只修改Docker配置，不需要重启整台电脑。无根模式的配置文件和服务管理方式不同，不直接套用这组路径与命令。[^daemon-config][^daemon-proxy]

#### 检查结果与适用边界

无论从GUI还是命令行配置，完成后都在连接目标引擎的终端执行：

```bash
docker info
docker pull nginx:stable-alpine
```

独立Linux主机若尚未配置用户权限，给这两条命令加上`sudo`。在`docker info`输出的`Registry Mirrors`项核对地址，再观察镜像能否拉取成功。地址出现在列表中说明引擎已读到配置，不能单凭这一点证明加速服务可用。拉取成功也不证明每次都命中了加速器，还需结合服务端或引擎日志判断。[^system-info][^registry-mirror]

若配置后持续失败，恢复备份，或只移除本次新增的加速地址，再应用并重启。不要为解决超时而关闭证书校验，也不要把不明来源的地址批量加入配置。

镜像加速与网络代理（Network proxy）是不同设置。如果已有可用的HTTP/HTTPS代理，Docker Desktop应在它的“设置”中的“资源”或“虚拟机资源 → 代理”页面配置。若界面区分“Docker Desktop代理”和“容器代理”，还需检查镜像拉取使用的容器代理配置。独立Linux引擎则按守护进程代理文档设置。Docker Desktop会忽略写在`daemon.json`里的代理字段，因此不能把Linux引擎的代理配置原样搬过去。[^desktop-settings][^daemon-proxy]

如果`docker pull`成功，但自定义Buildx构建器仍无法获取基础镜像，可先用`docker buildx ls`确认构建器。采用`docker-container`等驱动的独立BuildKit有自己的镜像加速配置，需要按BuildKit文档设置`buildkitd.toml`，不能假定它自动沿用引擎的配置。[^buildkit-config]

### 3. 练习后的清理边界

如果按本文依次完成练习，并且这些名称确实都是本次创建的，可以清理剩余的普通容器。只对仍存在的对象执行，已经删除的名称会报不存在：

```bash
docker stop web-demo web-gui-demo web-built-demo
docker rm web-demo web-gui-demo web-built-demo
```

Compose项目仍用其目录中的`docker compose down`清理。不再需要本地构建镜像时，再执行`docker image rm local-web:demo`。`nginx:stable-alpine`可以保留供后续练习。不要为节省几个命令就直接运行包含`--volumes`的全局清理，未使用的对象也可能保存待恢复的数据。[^cli][^compose-down][^prune]

最后保留三条使用边界：

- **镜像来源要明确。**优先从可核对维护方和构建说明的仓库获取镜像，不因“能拉取”就认定可信。[^container]
- **只授予练习所需权限。**本文不需要`--privileged`，也不需要把Docker套接字挂载进网页容器。容器隔离不能替代对不可信程序的风险评估。[^security]
- **配置与数据分开管理。**Dockerfile和Compose文件可以记录环境，重要数据仍需要独立备份。使用相同镜像不意味着外部文件、密钥和数据也会自动同步。[^dockerfile][^compose][^volumes]

## 八、小结

入门Docker可以围绕一条完整流程练习：安装可用的引擎，拉取镜像，创建容器，通过端口访问服务，查看日志，再明确停止、删除和保留数据的区别。

CLI适合保存命令、定位问题和自动化操作，Docker Desktop适合直观看状态、日志和资源使用。先用同一个容器理解两种入口的关系，再把稳定的运行配置写进Compose，把需要交付的文件构建进镜像，能让日常操作更容易复现。

## 参考资料

以下为Docker、Microsoft及相关服务提供方的官方资料，主要查阅日期为2026年11月30日。Compose与构建工具的概念、Docker Desktop操作及镜像加速配置于2026年12月2日补充核对。安装支持范围和GUI可能随版本变化，执行前应再核对对应页面。

[^container]: Docker. [What is a container?](https://docs.docker.com/learn/content/what-is-a-container/).
[^engine]: Docker Docs. [Docker Engine](https://docs.docker.com/engine/).
[^desktop]: Docker Docs. [Quick install Docker Desktop](https://docs.docker.com/get-docker/desktop/).
[^desktop-windows]: Docker Docs. [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/).
[^wsl-architecture]: Microsoft Learn. [Comparing WSL Versions](https://learn.microsoft.com/en-us/windows/wsl/compare-versions).
[^ubuntu-image]: Docker Hub. [ubuntu — Docker Official Image](https://hub.docker.com/_/ubuntu).
[^desktop-wsl]: Docker Docs. [Docker Desktop WSL 2 backend on Windows](https://docs.docker.com/desktop/features/wsl/).
[^desktop-mac]: Docker Docs. [Install Docker Desktop on Mac](https://docs.docker.com/desktop/setup/install/mac-install/).
[^engine-ubuntu]: Docker Docs. [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
[^postinstall]: Docker Docs. [Linux post-installation steps for Docker Engine](https://docs.docker.com/engine/install/linux-postinstall/).
[^desktop-linux]: Docker Docs. [Install Docker Desktop on Linux](https://docs.docker.com/desktop/setup/install/linux/).
[^desktop-ubuntu]: Docker Docs. [Install Docker Desktop on Ubuntu](https://docs.docker.com/desktop/setup/install/linux/ubuntu/).
[^run]: Docker Docs. [docker container run](https://docs.docker.com/reference/cli/docker/container/run/).
[^ports]: Docker Docs. [Port publishing and mapping](https://docs.docker.com/engine/network/port-publishing/).
[^nginx]: Docker Hub. [nginx — Docker Official Image](https://hub.docker.com/_/nginx).
[^ps]: Docker Docs. [docker container ls](https://docs.docker.com/reference/cli/docker/container/ls/).
[^logs]: Docker Docs. [docker container logs](https://docs.docker.com/reference/cli/docker/container/logs/).
[^exec]: Docker Docs. [docker container exec](https://docs.docker.com/reference/cli/docker/container/exec/).
[^cli]: Docker Docs. [Docker CLI reference](https://docs.docker.com/reference/cli/docker/).
[^bind]: Docker Docs. [Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/).
[^volumes]: Docker Docs. [Volumes](https://docs.docker.com/engine/storage/volumes/).
[^desktop-images]: Docker Docs. [Explore the Images view in Docker Desktop](https://docs.docker.com/desktop/use-desktop/images/).
[^desktop-containers]: Docker Docs. [Explore the Containers view in Docker Desktop](https://docs.docker.com/desktop/use-desktop/container/).
[^desktop-volumes]: Docker Docs. [Explore the Volumes view in Docker Desktop](https://docs.docker.com/desktop/use-desktop/volumes/).
[^dockerfile]: Docker Docs. [Dockerfile reference](https://docs.docker.com/reference/dockerfile/).
[^build-overview]: Docker Docs. [Docker Build Overview](https://docs.docker.com/build/concepts/overview/).
[^build-context]: Docker Docs. [Build context](https://docs.docker.com/build/concepts/context/).
[^compose]: Docker Docs. [Docker Compose Quickstart](https://docs.docker.com/compose/gettingstarted/).
[^compose-spec]: Docker Docs. [Compose file reference](https://docs.docker.com/reference/compose-file/).
[^compose-services]: Docker Docs. [Container specification](https://docs.docker.com/reference/compose-file/container-spec/).
[^compose-up]: Docker Docs. [docker compose up](https://docs.docker.com/reference/cli/docker/compose/up/).
[^compose-down]: Docker Docs. [docker compose down](https://docs.docker.com/reference/cli/docker/compose/down/).
[^contexts]: Docker Docs. [Docker contexts](https://docs.docker.com/engine/manage-resources/contexts/).
[^daemon-troubleshoot]: Docker Docs. [Troubleshoot the Docker daemon](https://docs.docker.com/engine/daemon/troubleshoot/).
[^prune]: Docker Docs. [Prune unused Docker objects](https://docs.docker.com/engine/manage-resources/pruning/).
[^security]: Docker Docs. [Docker security](https://docs.docker.com/engine/security/).
[^desktop-settings]: Docker Docs. [Change your Docker Desktop settings](https://docs.docker.com/desktop/settings-and-maintenance/settings/).
[^desktop-builds]: Docker Docs. [Explore the Builds view in Docker Desktop](https://docs.docker.com/desktop/use-desktop/builds/).
[^registry-mirror]: Docker Docs. [Mirror the Docker Hub library](https://docs.docker.com/docker-hub/image-library/mirror/).
[^daocloud-mirror]: DaoCloud. [public-image-mirror](https://github.com/DaoCloud/public-image-mirror).
[^tencent-mirror]: 腾讯云. [腾讯云软件源加速软件包下载安装和更新](https://cloud.tencent.com/document/product/213/8623).
[^aliyun-mirror]: 阿里云. [官方镜像加速](https://help.aliyun.com/zh/acr/user-guide/accelerate-the-pulls-of-docker-official-images).
[^daemon-config]: Docker Docs. [Docker daemon configuration overview](https://docs.docker.com/engine/daemon/).
[^dockerd]: Docker Docs. [dockerd](https://docs.docker.com/reference/cli/dockerd/).
[^daemon-proxy]: Docker Docs. [Daemon proxy configuration](https://docs.docker.com/engine/daemon/proxy/).
[^buildkit-config]: Docker Docs. [Configure BuildKit](https://docs.docker.com/build/buildkit/configure/).
[^system-info]: Docker Docs. [docker system info](https://docs.docker.com/reference/cli/docker/system/info/).
