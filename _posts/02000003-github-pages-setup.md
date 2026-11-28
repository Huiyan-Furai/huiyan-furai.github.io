---
lang: zh-CN
translation_key: "02000003"
title: GitHub Pages搭建个人网站
date: 2026-11-24 00:00:00 +0800
categories: [学习笔记, 网站搭建]
tags: [GitHub Pages, Jekyll, Chirpy, GitHub Actions, 个人网站]
description: 从工具准备和模板选择出发，以Chirpy Starter为例，说明个人网站的本地预览、文章组织、GitHub Actions部署及常见问题。
toc: true
math: false
---

GitHub Pages是GitHub提供的静态网站托管服务，可以把仓库中的网页文件发布为可访问的网站。它适合个人博客、学习笔记、项目介绍和文档站点。配合静态网站生成器（Static Site Generator，SSG），可以用Markdown编写内容，再由程序生成页面，不必逐页制作网页。[^pages][^pages-jekyll]

本文先说明各项工具的作用，再比较几种模板，最后以Chirpy Starter为例，介绍从创建仓库到发布网站的流程。示例以个人博客为目标，采用Jekyll构建、GitHub Actions部署。

## 一、网站的生成和发布

### 1. 内容、模板和托管

可以把整个过程理解为四个环节：

```text
Markdown文章、图片、网站配置
            ↓
Jekyll读取内容，并套用Chirpy的页面布局
            ↓
生成可直接访问的静态网页
            ↓
GitHub Pages托管网页，读者通过浏览器访问
```

Jekyll是静态网站生成器，负责把源文件转换为网站。Chirpy是主题，负责提供页面布局、样式和相应功能。GitHub Pages负责托管最终生成的文件。这三者解决的是不同问题。[^pages-jekyll][^chirpy-starter]

例如，修改一篇文章的标题后，重新构建会更新文章页以及引用该标题的相关页面。读者访问的是生成后的网页，不是仓库中的Markdown源码。

这里的“静态”指发布的文件在构建时已经生成，并不表示页面只能显示文字。浏览器中的脚本仍可以实现搜索、主题切换等交互。但需要服务端持续执行程序、保存账号或处理数据库写入的功能，要另外设计后端服务，不能把Pages当作通用应用服务器。[^pages]

![本地预览与发布流程：本地源文件经Jekyll和Chirpy渲染后在浏览器预览；本地提交推送至GitHub仓库，经Actions构建与检查生成站点产物，再部署至GitHub Pages供读者访问](/assets/img/posts/02000003/02000003-001.svg)

_**图1｜网站的本地预览与发布。** **a.** 本地源文件经Jekyll和Chirpy渲染后，在本机浏览器中检查。**b.** 提交并推送源文件后，Actions读取仓库、构建与检查，再上传静态站点产物并部署到Pages。蓝色表示源文件，绿色表示生成产物与托管。本地预览或仅在本地提交都不会自动更新线上网站。图中浏览器为示意，不是软件截图。_

### 2. Git和GitHub不是同一件事

Git是分布式版本控制系统（Distributed Version Control System，DVCS），用于记录文件修改。GitHub是托管仓库的平台。一次提交（Commit）保存本地的一组修改，推送（Push）才会把这些提交发送到远程仓库。[^git][^desktop]

例如，修正文章中的一个公式并提交后，本地历史已经记录了这次修改，但线上网站还没有更新。推送到GitHub并完成部署后，读者才能看到新版。日常维护应保留“编辑、检查、提交、推送、确认部署”这几个独立步骤。

## 二、需要准备哪些工具

下面按Jekyll路线区分必需工具和可选工具。其他生成器会有不同的依赖，不要把某一种模板的安装清单套用到所有网站上。

| 工具 | 作用 | 具体用法 |
| --- | --- | --- |
| GitHub账号和浏览器 | 创建仓库、配置Pages、检查Actions | 在仓库设置中选择发布方式，在Actions页面查看构建结果[^pages-source] |
| Git | 版本管理和同步 | 克隆仓库、查看差异、提交并推送文章[^git] |
| GitHub Desktop，可选 | 用图形界面操作Git | 选择修改文件，填写提交说明，再点击Push origin，适合不想频繁输入Git命令的情况[^desktop] |
| Visual Studio Code (VS Code) | 编辑Markdown、配置和代码 | 一边查看文章大纲，一边使用内置Markdown预览检查基本结构[^vscode] |
| Ruby | 运行Jekyll及其依赖 | 安装与模板兼容的版本，并尽量与部署工作流保持一致[^local-test] |
| Bundler | 管理Ruby依赖包 | 依据`Gemfile`安装项目依赖，用`bundle exec`运行项目中的Jekyll[^local-test] |
| Docker与Dev Containers，可选 | 提供隔离的开发环境 | 在容器内安装依赖和预览，避免和本机Ruby环境混用[^chirpy-start] |

我的建议是先用**VS Code编辑＋GitHub Desktop提交和推送**，只保留安装依赖、启动预览和构建所需的少量终端命令。熟悉流程后，再决定是否改用Git命令行。

VS Code的Markdown预览适合检查标题、列表、表格和代码块，但它不会完整复现Jekyll主题布局。最终的文章目录、导航和页面样式仍应在本地网站中检查。[^vscode][^local-test]

### Windows上的环境选择

Windows用户可以考虑开发容器（Development Container，Dev Container）路线。这需要Docker以及VS Code的Dev Containers扩展，依赖和命令在容器中运行。采用这一路线前，先确认当前Starter提供的容器配置和官方要求。[^chirpy-start]

如果选择原生Windows环境，可以按Jekyll的Windows文档安装RubyInstaller的Ruby+Devkit，并完成`ridk install`中的开发工具链安装。Jekyll官方也说明Windows不是其正式支持的平台，因此遇到原生扩展或系统库问题时，需要单独排查。[^jekyll-windows]

两种路线选择一种即可。例如，选择容器后就在容器终端中运行`bundle install`，不要在本机安装一套依赖，又到容器中调用另一套。本文后面的命令以已准备好Ruby和Bundler的终端为前提。

通过Starter使用现成主题时，先按Starter文档安装依赖。如果要直接修改主题源码、重新构建前端资源，再检查是否需要Node.js等额外工具，不必一开始把所有开发依赖都装上。[^chirpy-start]

## 三、推荐模板

模板首先要匹配内容组织方式，其次才是配色和装饰。博客按时间发布文章，文档按知识结构组织页面，学术主页则更重视研究、项目和成果展示。

| 模板或起步项目 | 适合的内容 | 选择时需要考虑什么 |
| --- | --- | --- |
| [Chirpy Starter](https://github.com/cotes2020/chirpy-starter) | 以持续写作为主的个人博客、技术笔记 | 提供Chirpy网站所需的起步文件和部署工作流，适合从内容开始。本文采用这一路线[^chirpy-starter] |
| [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/) | 兼顾博客、个人介绍和作品展示的网站 | 官方提供可配置的双栏布局。适合希望组合不同页面形式的人，我建议先查看示例页面再确定结构[^minimal-mistakes] |
| [Just the Docs](https://just-the-docs.com/) | 课程笔记、知识手册、项目文档 | 以文档导航和检索为重点。如果希望读者按章节学习，而不是按发表时间浏览，可以优先考虑它[^just-docs] |
| [al-folio](https://github.com/alshedivat/al-folio) | 以研究经历和学术内容为中心的个人主页 | 官方定位是学术网站起步项目。已有明确研究展示需求时再考虑，不必为尚未存在的内容保留大量栏目[^al-folio] |

上表中的适用建议是基于各项目定位作出的选择判断，不代表功能或质量排名。上述模板的配置和部署方法不同，不能只替换主题名称就认为迁移完成。

更多主题可以从[GitHub的jekyll-theme主题目录](https://github.com/topics/jekyll-theme)继续查找。该页面汇集带有这一标签的仓库，适合作为发现主题的入口，不等同于GitHub Pages兼容性或质量认证。选择时仍需查看具体项目的演示、安装文档、维护情况和部署方式。

如果网站同时放专业学习笔记、生活内容，我会优先选择Chirpy，再用分类和标签区分内容。只有当主要目标变成系统化知识库或学术展示时，才优先考虑文档型、学术型起步项目。

![四种Jekyll主题的官方演示站截图：a为Chirpy文章列表与侧栏，b为Minimal Mistakes主题介绍和示例导航，c为Just the Docs章节导航与文档内容，d为al-folio个人简介和学术栏目导航](/assets/img/posts/02000003/02000003-002.png)

_**图2｜四种Jekyll主题的界面示例。** **a.** Chirpy的文章列表与分类入口。**b.** Minimal Mistakes的主题介绍首页及示例导航。**c.** Just the Docs的章节导航、搜索与文档正文。**d.** al-folio的个人简介与学术栏目导航。_

截图来源：[Chirpy](https://chirpy.cotes.page/)、[Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/)、[Just the Docs](https://just-the-docs.com/)、[al-folio](https://alshedivat.github.io/al-folio/)。页面设计、文字与图像归各项目及其原作者所有。

选择前建议检查四件事：官方演示是否符合阅读习惯，安装文档是否能看懂，是否提供适合自己的部署流程，以及修改后能否继续升级。使用模板时保留要求保留的许可证与版权声明。

## 四、确定网站地址

GitHub Pages主要有用户或组织站点，以及项目站点两种形式。以示例账号`yourname`为例，默认地址如下。这里的`yourname`必须替换为实际账号名。[^pages]

| 类型 | 示例仓库名 | 默认访问地址 |
| --- | --- | --- |
| 用户站点 | `yourname.github.io` | `https://yourname.github.io/` |
| 项目站点 | `personal-notes` | `https://yourname.github.io/personal-notes/` |

如果目的是长期使用的个人主页，我建议先用用户站点，地址结构更简单。已有用户站点，或者只是给某个项目建立独立说明页时，可以选择项目站点。

默认的`github.io`地址由仓库所有者决定，所有者可以是个人账号或组织。例如，要使用`https://huiyan-furai.github.io`，需要在自己控制的`Huiyan-Furai`账号或组织下建立`huiyan-furai.github.io`仓库。仅在其他账号下创建同名仓库，或只修改`_config.yml`，不能取得这个根地址。名字含大写字母时，站点仓库名使用小写。参见[GitHub Pages站点创建说明](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)。

Jekyll中的`url`表示域名部分，`baseurl`表示站点部署的子路径。它们是统一资源定位符（Uniform Resource Locator，URL）的两个不同部分。[^jekyll-config]

用户站点的示例配置：

```yaml
url: "https://yourname.github.io"
baseurl: ""
```

同一账号下的项目站点配置：

```yaml
url: "https://yourname.github.io"
baseurl: "/personal-notes"
```

例如，项目站点的图片需要从`/personal-notes/assets/…`访问，如果实际生成的地址却是`/assets/…`，浏览器就会请求到站点根目录之外。排查时应检查最终生成的路径，而不是只看本地文件是否存在。也不要把项目名同时写进`url`和`baseurl`，造成重复路径。[^jekyll-config]

## 五、使用Chirpy Starter创建网站

### 1. 从模板创建自己的仓库

进入前面的Chirpy Starter仓库，选择`Use this template`，再选择`Create a new repository`。按照上一节确定的地址填写仓库名。本文以公开仓库为例，创建前确认文章、图片和配置适合公开。不同模板与私有仓库的支持范围应查看当前Pages文档。[^chirpy-start][^pages]

Starter提供网站的起步文件，主题本体由依赖包引入。直接分叉（Fork）完整主题仓库适合深入修改主题源码，但升级时要处理更多主题内部文件。若主要目的是写文章，我更推荐Starter。[^chirpy-starter][^chirpy-start]

创建完成后，用GitHub Desktop登录账号，选择`File → Clone repository`，找到自己的仓库并克隆到本地，然后用VS Code打开该文件夹。之后的命令都在包含`Gemfile`和`_config.yml`的仓库根目录中运行。[^desktop]

### 2. 安装依赖并检查环境

可以理解为**Ruby像Python，Bundler的`bundle install`像`pip install -r requirements.txt`。**[^ruby-basics][^pip]

如果访问RubyGems默认源较慢，可以先按清华镜像站说明，将`gem`的下载源切换为清华镜像，再安装Bundler：[^tuna-rubygems]

```powershell
gem sources --add https://mirrors.tuna.tsinghua.edu.cn/rubygems/ --remove https://rubygems.org/
gem sources -l
```

第二条命令列出当前源，检查是否已包含清华镜像地址。这会修改当前用户的RubyGems源设置，不是安装Ruby本身，也不会修改GitHub仓库地址。

如果尚未安装Bundler，在已安装Ruby的终端中执行：

```powershell
gem install bundler
```

然后检查工具是否可以调用：

```powershell
ruby --version
bundle --version
```

两条命令应分别显示Ruby和Bundler的版本。若提示找不到命令，先检查安装和终端环境，而不是继续运行后面的构建命令。GitHub官方建议使用Bundler管理和运行Jekyll。[^local-test]

`gem`和Bundler的源配置分别管理。安装Bundler后，如果也要让`bundle install`使用清华镜像，在终端执行：[^tuna-rubygems]

```powershell
bundle config set --global mirror.https://rubygems.org https://mirrors.tuna.tsinghua.edu.cn/rubygems
```

`--global`表示对当前用户生效，不需要修改项目`Gemfile`里的官方源地址，也不会自动改变GitHub Actions运行环境的配置。本文只提供配置命令，未实际切换读者的源或测试镜像下载速度。

在仓库根目录执行：

```powershell
bundle install
bundle exec jekyll --version
```

`bundle install`读取项目依赖并安装，第二条命令应输出当前项目使用的Jekyll版本。具体版本由模板和依赖约束决定，不必为了和教程数字一致而强行升级或降级。[^local-test]

本文所在仓库编辑时使用Ruby 3.4.13、Jekyll 4.4.1和Chirpy 7.6.0。这是一组实际检查到的本地版本，不代表其他模板也必须使用这些版本。部署环境还需要与仓库中的工作流配置相符。

### 3. 修改基本配置

在`_config.yml`中找到并修改现有字段，不要把同名配置反复追加到文件末尾。下面是用户站点的示例片段，不是完整配置文件：

```yaml
title: "我的个人网站"
tagline: "学习笔记与生活记录"
lang: "zh-CN"
timezone: "Asia/Shanghai"
url: "https://yourname.github.io"
baseurl: ""
```

这些配置使用YAML（YAML Ain't Markup Language）格式，通过键值和缩进表达数据。示例中的`title`是网站标题，`tagline`是简短介绍，`lang`指定语言，`timezone`指定时区。用空格缩进，不要混用制表符。[^jekyll-config][^chirpy-start]

头像、社交账号和联系入口按主题提供的配置位置修改。有些主题默认包含示例资料，正式发布前逐项检查，避免把模板作者的介绍或示例链接当作自己的内容。

### 4. 启动本地预览

运行：

```powershell
bundle exec jekyll serve
```

成功后，终端会给出本地访问地址，通常是`http://127.0.0.1:4000/`。保持终端运行，用浏览器打开该地址。项目站点还要按照终端输出访问对应子路径。按`Ctrl+C`停止服务。[^local-test]

例如，修改一段正文后，在本地刷新页面检查排版。修改`_config.yml`后应停止并重新启动预览，确保新配置被读取。[^jekyll-config-file]

### 5. 添加第一篇文章

普通Jekyll和Chirpy的文章放在`_posts/`中，文件名采用`YYYY-MM-DD-title.md`。例如创建`_posts/2026-11-24-first-post.md`，内容如下。[^jekyll-posts][^chirpy-writing]

```markdown
---
title: "第一篇学习记录"
date: 2026-11-24 10:00:00 +0800
categories: [学习笔记, 网站搭建]
tags: [github-pages, jekyll]
---

这篇文章记录网站的搭建过程。

## 本次完成的内容

- 创建网站仓库。
- 配置网站名称和地址。
- 在本地检查文章排版。
```

开头两个`---`之间是头部元数据（Front Matter），用来保存标题、日期、分类等信息，后面才是正文。示例中的`+0800`表示日期按UTC+8记录，避免本地与部署环境对发表时间的理解不同。[^chirpy-writing]

### 6. 检查构建结果

停止预览后，在根目录执行：

```powershell
bundle exec jekyll build
```

成功时应生成`_site/`目录。它是构建产物，文章和配置仍在源目录修改，不要直接编辑生成的页面，否则下次构建会覆盖这些修改。[^jekyll-cli][^jekyll-config]

**生成`_site/`并不意味着网站已经在本地4000端口运行。** `build`只生成文件后退出，`serve`才会启动本地预览服务，默认端口为4000。要在浏览器中检查，仍需运行`bundle exec jekyll serve`并保持进程运行。按`Ctrl+C`停止后，文件还在，但该服务不再响应访问。如果4000端口仍能打开网页，应检查是否有其他预览或静态文件服务正在运行。[^jekyll-cli][^jekyll-config]

如果已经构建完成，只想查看现有`_site/`而不重新构建，可以运行：

```powershell
bundle exec jekyll serve --skip-initial-build --no-watch
```

这仍然是启动本地服务，只是跳过首次构建并关闭文件监听。后续修改源文件时，需要自行重新构建才能看到更新。[^jekyll-config]

至少检查首页、关于页、文章页、分类和标签入口，再检查窄屏布局、深浅色模式、图片和站内链接。例如，一篇带代码块的文章应能正常换行或横向滚动，图片缺失时应有有意义的替代文本。

若模板提供额外测试脚本，也应按其说明执行。本地构建成功只说明当前环境可以生成文件，不能替代后面的线上部署检查。

## 六、通过GitHub Actions发布

GitHub Actions是GitHub提供的工作流自动化服务。这里用它在推送内容后自动构建并发布网站，省去手动上传生成文件的步骤。Pages也支持从分支发布，但本文统一采用模板提供的Actions流程。[^pages-source]

### 1. 确定仓库所有者与远程仓库

如果网站已经在本地整理完成，不需要重新从Starter创建一套网站。可以直接把现有源文件上传到GitHub。下面以目标地址`https://huiyan-furai.github.io`为例，远程仓库应为`Huiyan-Furai/huiyan-furai.github.io`，并且当前登录账号对它有推送权限。[GitHub的本地代码上传文档](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)说明了这条流程。

如果实际个人账号叫其他的，但又想保留该账号名，可以在名称可用时[创建名为Huiyan-Furai的组织](https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch)，再在组织下创建站点仓库，由个人账号管理。组织名的可用性与权限要在GitHub上实际确认。修改个人用户名是另一条路线，但涉及已有资料和链接，不应为了设置网站地址而未经评估直接改名。

首次上传本地项目时，在GitHub创建一个**空仓库**。若前文已经从Starter创建并克隆了仓库，则沿用已有仓库，不再新建或重复初始化。下面的设置适用于网站源文件已经在本地、准备首次上传的情况，界面操作参见GitHub的[创建仓库文档](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)。

1. 用有权限管理目标组织的个人账号登录GitHub，点击右上角的`+ → New repository`。
2. 将`Owner`选为`Huiyan-Furai`组织，`Repository name`填写`huiyan-furai.github.io`。组织站点的仓库名必须对应组织名，仓库名中的字母使用小写。如果Owner仍是另一个名称的个人账号，仅填写这个仓库名并不能获得目标根网址，命名要求参见[创建Pages站点](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)。
3. `Description`按需填写，其他选项按下表设置。界面措辞可能调整，以对应选项的含义为准。

| 创建页选项 | 本例设置 | 原因 |
| --- | --- | --- |
| 可见性 | `Public` | 本文采用公开站点，GitHub Free及组织免费方案要求Pages仓库公开。[^pages] |
| 仓库模板 | `No template` | 直接上传本地已有网站，不再从模板生成另一套文件。 |
| `Add README` | `Off` | 本地已有`README.md`，不在远程额外生成。 |
| `Add .gitignore` | `No .gitignore` | 沿用本地已有的忽略规则，不在远程额外生成。 |
| `Add license` | `No license` | 沿用本地已有的`LICENSE`，不在远程额外生成。 |

GitHub的[本地代码上传文档](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)建议，上传已有本地项目时不要预先生成README、`.gitignore`或许可证，以免引入需要合并的远程提交。这里的`No .gitignore`和`No license`只表示GitHub不额外生成文件，本地已有的`.gitignore`、`LICENSE`及原作者声明仍应保留并随源文件上传。

最后，核对Owner、仓库名和上述选项，点击`Create repository`。创建后应进入空仓库的`Quick setup`页面，仓库完整名称应为`Huiyan-Furai/huiyan-furai.github.io`。选择HTTPS方式，供后文连接远程仓库使用。

如果创建后已经出现README等文件或提交记录，先核对是否选择了已有仓库或启用了初始化选项。远程已有提交时应先检查内容和历史，不使用强制推送覆盖。此时只是创建了远程仓库，还需完成后文的本地提交、推送和Pages部署。

确认所有者后，先在本地`_config.yml`中设置：

```yaml
url: "https://huiyan-furai.github.io"
baseurl: ""
```

网站显示名称与托管标识分开设置。本例中，角色名和网站标题使用带空格的`Huiyan Furai`，GitHub组织标识使用`Huiyan-Furai`，站点仓库名和默认域名使用`huiyan-furai.github.io`。`title`和`social.name`可以填写`Huiyan Furai`，不会改变默认域名。

这里的`url`只是生成链接时使用的目标地址，并不会替你创建账号、组织或远程仓库。配置中的GitHub个人资料链接也不必与托管组织同名，可以继续指向作者实际使用的个人账号。

### 2. 检查本地仓库并创建首次提交

下面命令在Windows的PowerShell中运行，要求Git已安装，并且当前目录是包含`Gemfile`和`_config.yml`的网站根目录。先检查：

```powershell
git --version
Test-Path .git
```

第二条返回`False`时，表示当前目录没有`.git`元数据。对于确认尚未纳入其他Git仓库的独立网站目录，再初始化`main`分支：

```powershell
git init -b main
```

如果返回`True`，或网站目录已经位于其他Git仓库内，先运行`git status`和`git remote -v`确认仓库范围、分支和远程地址，不重复执行初始化或盲目修改分支。前文从Starter克隆的目录通常已具备Git历史。

设置提交署名。下面的邮箱必须替换为自己的提交邮箱，可以使用GitHub提供的隐私邮箱。此处不使用`--global`，只配置当前仓库；提交署名不是登录凭据，也不决定Pages域名。认证方式见[GitHub的Git设置文档](https://docs.github.com/en/get-started/git-basics/set-up-git)。

```powershell
git config user.name "Huiyan Furai"
git config user.email "替换为你的提交邮箱"
```

先预览将纳入版本管理的文件：

```powershell
git add --dry-run .
```

检查`.gitignore`是否排除了`vendor/`、`_site/`、`.bundle/`和缓存，逐项检查截图、个人资料和配置，确认没有密码、访问令牌或不准备公开的内容。忽略规则不能代替隐私检查。确认后再暂存并审阅：

```powershell
git add .
git status --short
git diff --cached --stat
git diff --cached
```

`git diff --cached`显示已暂存的文本修改，图片等二进制文件还需单独查看，按“Q”键结束查看。审阅无误后创建提交：

```powershell
git commit -m "Initialize personal website"
```

命令出现错误时先停止排查，不把后续命令当作错误修复。如果使用已有仓库，则按实际修改填写提交说明，不必重复使用首次提交的文字。

### 3. 连接远程仓库并首次推送

先检查已有远程地址：

```powershell
git remote -v
```

仅在没有名为`origin`的远程时添加下面的地址。它要求前面对应的账号或组织仓库已经创建，并且你有写入权限：

```powershell
git remote add origin https://github.com/Huiyan-Furai/huiyan-furai.github.io.git
git remote -v
```

如果已有`origin`，先确认是否就是目标仓库。仓库重命名后，或确认需要切换到本例地址时，更新已有远程，不要重复添加同名远程：

```powershell
git remote set-url origin https://github.com/Huiyan-Furai/huiyan-furai.github.io.git
git remote -v
```

在本地分支为`main`的前提下首次推送：

```powershell
git branch --show-current
git push -u origin main
```

按提示通过浏览器或凭据管理器完成GitHub认证。推送组织仓库时使用具有相应权限的个人账号认证，不把组织名当作登录凭据，也不将令牌写进URL。完成后，GitHub仓库中应能看到文章、图片、配置和`.github/workflows/`中的部署文件。本文的Actions方案不需要手动提交`_site/`，构建产物由工作流上传。[^pages-source]

如果提示远程已有提交、分支不一致或没有权限，应先核对仓库与账号，而不是使用`--force`覆盖。GitHub Desktop的提交和`Push origin`也可以完成相同的版本管理步骤，不必在两套工具中重复提交。[^desktop]

### 4. 选择发布来源并检查部署

打开仓库的`Settings → Pages`，在`Build and deployment`下把`Source`设为`GitHub Actions`。使用Chirpy Starter时，先检查仓库自带的部署工作流及当前官方说明，不要再创建一个做同样事情的工作流。[^pages-source][^chirpy-starter]

Actions流程通常包含读取仓库、安装依赖、构建、检查、上传构建产物和部署。具体文件名、依赖版本、触发分支以当前Starter为准。本仓库的`.github/workflows/pages-deploy.yml`监听`main`和`master`分支推送，也允许手动触发。若首次推送发生在Pages配置完成之前并失败，在配置完成后重新运行，而不是删除检查步骤。

![GitHub仓库的Pages设置页：Build and deployment下的Source为GitHub Actions，上方显示站点已上线的访问地址，并列出最近使用的Build and Deploy工作流](/assets/img/posts/02000003/02000003-008.png)

_**图3｜GitHub Pages的发布来源与站点状态。** 作者提供的仓库设置截图，`Source`已选择`GitHub Actions`，上方显示站点访问地址，下方列出最近部署所用的`Build and Deploy`工作流。截图不包含Actions运行详情，构建与部署阶段的结果仍需进入对应运行记录确认。_

进入仓库的Actions页面，打开这次推送对应的运行记录，确认构建与部署阶段都成功，再访问Pages设置给出的地址。若失败，查看具体失败步骤和日志，不能把“文件已经上传”视为“网站已经发布”。[^pages-source]

检查时可以用一个明确例子：打开刚发布的第一篇文章，再从文章页返回首页，确认标题、正文、图片和导航都是新版。若是项目站点，还要确认链接保留项目子路径。

### 5. 后续更新

首次推送设置好上游分支后，日常更新可以在检查并选择文件后执行：

```powershell
git status --short
git add _posts assets _config.yml
git diff --cached --stat
git diff --cached
git commit -m "Update website content"
git push
```

暂存路径按本次修改调整，例如修改页面、模板或数据时，还需选择对应的`_tabs/`、`_includes/`或`_data/`文件。提交前运行适用的本地检查，推送后继续检查Actions和线上页面。

本文中的建站步骤和示例配置按官方文档整理，不能视为已经在每种操作系统、每个模板版本上完整复现。本次在Windows本地完成了生产构建，以及内容命名、编号文章和双语检查。HTMLProofer因本机无法加载`libcurl`而未完成，完整本地验证仍未通过。没有执行初始化、提交、认证、远程推送或线上部署，本地构建成功不代表网站已经发布。

## 七、常见问题与维护边界

| 现象 | 优先检查什么 | 示例 |
| --- | --- | --- |
| 首页可以打开，图片或文章链接失败 | `url`、`baseurl`与生成路径是否一致 | 项目站点的资源地址遗漏了`/personal-notes`，或重复拼接了这个前缀[^jekyll-config] |
| 新文章没有出现 | 文件名、Front Matter、发表时间及发布状态 | 普通Jekyll使用了本站定制的编号文件名，或者文章日期晚于构建时间[^jekyll-posts][^jekyll-config] |
| 本地成功，Actions失败 | 先读失败步骤的日志，再比较Ruby版本和依赖 | Windows本地正常，但Linux构建环境的依赖平台配置不一致[^chirpy-start] |
| 推送后网站未更新 | 推送分支是否触发工作流，部署是否成功 | 文件提交在未配置触发的分支上，或构建阶段报错[^pages-source] |
| 修改配置后预览没有变化 | 是否重新启动了Jekyll | 修改语言或路径后仍使用旧预览进程[^jekyll-config-file] |

Windows等非Linux系统上，如果项目提交了`Gemfile.lock`，而部署环境使用Linux，应检查锁文件的平台列表。例如，工作流使用x86_64 Linux运行器、日志提示缺少对应平台时，可以检查是否需要执行：[^chirpy-start]

```powershell
bundle lock --add-platform x86_64-linux
```

这不是所有构建错误的通用修复。如果日志显示图片路径或文章语法错误，就应处理对应内容，而不是反复改依赖。

后续维护还要注意两个边界：

- **公开性与隐私。** 不要把仓库权限直接等同于网站访问控制，发布前应按当前Pages设置确认访问范围。本文采用公开站点方案，需要检查照片、个人资料和配置中的敏感信息。[^pages-source]
- **资源体积与用途。** Pages对站点体积、带宽和构建有使用限制，具体数值应在发布时查阅官方页面。个人文章站可以先压缩配图，避免把原始大图、视频和无关下载长期堆入站点。需要运行应用后端或大量分发文件时，再评估其他服务。[^pages-limits]

## 八、总结

搭建个人网站可以先确定内容组织方式，再选择模板。以文章更新为主，可以从Chirpy Starter开始。以章节化知识为主，可以考虑Just the Docs。需要更多个人展示布局或学术展示时，再分别评估Minimal Mistakes和al-folio。

先完成一个小闭环：设置自己的资料，发布一篇文章，加入一张经过检查的图片，并确认本地和线上都能正常访问。之后再逐步增加双语、评论或独立域名，避免在内容尚未建立时同时维护过多功能。

## 参考资料

上传与部署命令另参见GitHub官方文档：[创建Pages站点](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)、[上传本地代码](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)、[设置Git](https://docs.github.com/en/get-started/git-basics/set-up-git)和[创建组织](https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch)。

[^pages]: GitHub Docs. [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
[^pages-jekyll]: GitHub Docs. [About GitHub Pages and Jekyll](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll)
[^git]: Git. [Pro Git: About Version Control](https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control)
[^desktop]: GitHub Docs. [About GitHub Desktop](https://docs.github.com/en/desktop/overview/about-github-desktop)
[^vscode]: Visual Studio Code. [Markdown and Visual Studio Code](https://code.visualstudio.com/docs/languages/markdown)
[^local-test]: GitHub Docs. [Testing your GitHub Pages site locally with Jekyll](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll)
[^chirpy-starter]: Cotes Chung. [Chirpy Starter](https://github.com/cotes2020/chirpy-starter)
[^chirpy-start]: Cotes Chung. [Getting Started](https://chirpy.cotes.page/posts/getting-started/)
[^jekyll-windows]: Jekyll. [Jekyll on Windows](https://jekyllrb.com/docs/installation/windows/)
[^minimal-mistakes]: Michael Rose. [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/)
[^just-docs]: Just the Docs. [Home](https://just-the-docs.com/)
[^al-folio]: al-folio contributors. [al-folio](https://github.com/alshedivat/al-folio)
[^jekyll-config]: Jekyll. [Configuration Options](https://jekyllrb.com/docs/configuration/options/)
[^jekyll-config-file]: Jekyll. [Configuration](https://jekyllrb.com/docs/configuration/)
[^jekyll-cli]: Jekyll. [Command Line Usage](https://jekyllrb.com/docs/usage/)
[^jekyll-posts]: Jekyll. [Posts](https://jekyllrb.com/docs/posts/)
[^chirpy-writing]: Cotes Chung. [Writing a New Post](https://chirpy.cotes.page/posts/write-a-new-post/)
[^pages-source]: GitHub Docs. [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
[^pages-limits]: GitHub Docs. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

[^ruby-basics]: Jekyll. [Ruby 101](https://jekyllrb.com/docs/ruby-101/)
[^pip]: pip developers. [pip documentation](https://pip.pypa.io/en/stable/)
[^tuna-rubygems]: 清华大学开源软件镜像站. [Ruby Gems镜像使用帮助](https://mirrors.tuna.tsinghua.edu.cn/help/rubygems/)
