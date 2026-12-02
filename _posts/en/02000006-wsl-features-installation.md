---
lang: en
translation_key: "02000006"
title: WSL Features, Use Cases, and Installation
date: 2026-11-30 00:00:00 +0800
categories: [Study Notes, Development Tools]
tags: [WSL, Windows, Linux, Ubuntu, Development Environment]
description: WSL features and background, its relationship with Windows, use cases for Linux learning, development tools and Docker, and installation and verification steps on Windows.
toc: true
math: false
---

The Windows Subsystem for Linux (WSL) lets a Windows computer run a Linux environment, including command-line tools, programming languages, and some graphical applications. It suits people who want to keep their Windows desktop software while using Linux tools, without replacing Windows or repeatedly rebooting between two operating systems.[^about]

For example, you can use a browser, Office, and a code editor on Windows while compiling programs, running scripts, or starting development services in Ubuntu under WSL. **The computer still runs Windows. The Linux environment is an additional part used for particular tasks.**[^faq]

This article covers WSL's development and purpose, its relationship with Windows, available tasks and use cases, and installation. It focuses on Windows 11, WSL 2, and Ubuntu. Official sources were checked on November 30, 2026. Not every installation step or example has been tested. The distribution-list screenshot is actual output supplied by the author. Other command results are described as expected outcomes.

## 1. WSL Features and Development

### 1. From Linux tools to a Linux environment

WSL provides more than a few commands. Installing a Linux distribution such as Ubuntu gives you that distribution's users, file system, package manager, and common tools. A distribution brings together the Linux kernel, system utilities, and software packages. Ubuntu and Debian are both Linux systems. Ubuntu is derived from Debian, and either can be a possible choice.[^about]

In Ubuntu, for example, you can use the Bourne-Again SHell (Bash), install software with `apt`, filter text with `grep`, and run development tools for Python, C/C++, or Node.js. Available software and suitable versions depend on the distribution and your project's dependencies.[^about][^environment]

After installation, try this Linux terminal exercise, which requires no additional programming language:

```bash
printf 'ok\nerror: missing file\nok\n' | grep 'error'
```

It passes three lines to `grep` and is expected to print only `error: missing file`. Commands like these can be combined into scripts for logs, file lists, and batch tasks. WSL allows this Linux workflow to coexist with the Windows desktop.[^faq]

### 2. A brief history

Three milestones explain WSL's development:

| Date | Change |
| --- | --- |
| 2016 | Microsoft introduced WSL at Build and released the first public preview in April, enabling Bash and Linux command-line tools on Windows.[^history-first] |
| May 2019 | Microsoft announced WSL 2, using a real Linux kernel in a managed lightweight virtual machine (VM) to improve system-call compatibility and Linux file-operation performance.[^history-second] |
| March 2020 | Microsoft confirmed that WSL 2 would become generally available with Windows 10 version 2004.[^history-ga] |

WSL 1 handles Linux system calls through a compatibility layer that interacts with the Windows kernel. WSL 2 runs a Linux kernel inside a managed virtual machine. These are different runtime architectures, not two versions of Ubuntu. New installations normally use WSL 2, whose Linux kernel is provided by WSL. Ubuntu, Debian, and Kali under WSL 2 therefore share the same underlying Linux kernel.[^compare]

### 3. Why it matters

WSL brings the Windows desktop closer to a Linux development environment. Previously, a project requiring Linux tools might mean using another computer, connecting to a remote server, configuring a traditional VM, or installing a dual-boot system. WSL adds a local option integrated into Windows.[^faq][^compare]

For example, when project instructions use Bash scripts and Linux packages, a developer can prepare those dependencies in WSL while continuing to use a Windows editor and browser.[^faq]

## 2. WSL and Windows

### 1. Windows remains the everyday operating system

Windows continues to manage the desktop, Windows applications, and devices. WSL 2 uses Windows virtualization capabilities to run a Linux kernel, with the virtual machine managed in the background. **It uses virtualization, but normally does not require you to manually create a machine and install a complete desktop system as you would with a traditional VM.**[^compare]

![PowerShell uses wsl.exe to start Ubuntu in a managed WSL 2 virtual machine on Windows, with separate Windows and Linux file locations accessible through interoperability](/assets/img/posts/02000006/02000006-001.svg)

_**Figure 1. Windows and WSL 2 working together.** Windows applications coexist with a Linux environment. Solid arrows show Windows starting a Linux command session. Dashed arrows show Linux tools accessing Windows files through mount paths. Linux projects can reside in Ubuntu's own file system. Only one distribution is shown. Kernel implementation, networking, and graphical integration are omitted, and the diagram does not imply a separate VM for every distribution._

### 2. WSL, Ubuntu, terminals, and shells have different roles

It is easy to confuse the window you open with the environment running inside it:[^about][^terminal][^faq]

| Component | Role | Example |
| --- | --- | --- |
| WSL | Provides Linux runtime and integration capabilities on Windows | Manages distributions and provides the WSL 2 environment |
| Ubuntu | A particular Linux distribution | Provides Ubuntu packages, home directories, and system tools |
| Windows Terminal | A terminal application that hosts command-line sessions | Opens PowerShell or Ubuntu in different tabs |
| Shell | Interprets commands and starts programs | PowerShell on Windows and Bash in Ubuntu |

For example, two tabs in the same Windows Terminal window can run PowerShell and Ubuntu's Bash respectively. Switching tabs changes the session you are working in, not the operating system of the whole computer.[^terminal]

When a tutorial uses `sudo apt install`, first make sure you are inside an environment such as Ubuntu that uses `apt`. It is not an ordinary PowerShell command. Conversely, this article explicitly places WSL installation and management commands in Windows PowerShell.[^environment][^commands]

### 3. Files are accessible across environments, but the environments remain distinct

Windows and Linux can access each other's files. For example, `C:\Users` on Windows normally corresponds to `/mnt/c/Users` in WSL. Running `explorer.exe .` in a Linux terminal opens the current directory in Windows File Explorer.[^files]

Keep three differences in mind:

- **Separate accounts.** The Linux username and password created when Ubuntu first starts are independent of the Windows login. Linux `sudo` privileges are not the same as Windows administrator privileges.[^environment][^files]
- **Separate software environments.** Python on Windows and Linux Python in Ubuntu are different environments. Interoperability can invoke some Windows programs, but does not automatically share packages and dependencies.[^environment][^files]
- **Different paths and file rules.** Linux normally treats filenames as case-sensitive and uses `/` in paths. Projects primarily using Linux tools generally belong in Linux directories such as `~/projects`, avoiding heavy access across file systems.[^files]

Here, `~` means the current Linux user's home directory. For a user named `Furai`, `~/projects` would normally be `/home/Furai/projects`, not Windows' `C:\Users\Furai`.

File interoperability also calls for care with scripts. Programs may access Windows files that the current user can read or modify. Running something in WSL does not make it a testing environment completely isolated from personal files.[^files]

## 3. Tasks WSL Can Support

### 1. Learning Linux commands and scripts

WSL is useful for practicing directory operations, text processing, permissions, package management, and Bash scripts. For example, create a practice directory in your home directory, filter a log with `grep`, and combine commands into a script. A failed exercise normally does not require switching or reinstalling Windows.[^faq]

There are limits. Command-line and development-tool exercises fit WSL, while courses involving system installation, boot processes, or particular hardware may require native Linux or a VM. Opening an Ubuntu terminal does not make every Linux experiment equivalent to one on a physical machine.[^compare][^usb]

### 2. Using a Linux development toolchain

If an open-source project targets Linux and its instructions use Bash, `apt`, `make`, or Linux libraries, WSL can provide the corresponding environment. For example, after installing compilation tools in Ubuntu, you can compile a C program under Linux while using Windows for editing and documentation.[^faq][^environment]

Visual Studio Code (VS Code) with the WSL extension can keep the editor interface on Windows while running code analysis, terminals, and some extensions in Linux. This puts the development tools in the project's environment, beyond simply editing Linux files from Windows.[^vscode]

WSL is not required for projects that already fully support Windows. The choice depends on dependencies, team workflows, and deployment targets. Using Python or Node.js alone is not a reason to install another environment.[^faq]

### 3. Running local services and preparing Linux deployments

WSL can run web development services, databases, and test scripts. For example, after starting a development service listening on port 8000 in Linux, you can usually reach `http://localhost:8000` from the Windows browser on the same computer.[^network]

This supports running programs in Linux and viewing results in Windows. Local access does not imply access from other devices on the network. Connections in the opposite direction, proxies, and firewalls also depend on the networking mode.[^network]

WSL is an option for local development. It does not automatically turn the computer into an always-on server. Deployment location, startup, and backups still need separate planning.

### 4. Providing a Linux environment for Docker

Docker Desktop on Windows can use the WSL 2 backend to run Linux containers. WSL provides the underlying Linux runtime, while Docker manages images, containers, networks, and volumes. **Installing WSL does not install Docker, and installing Ubuntu does not automatically provide Docker commands.**[^docker-wsl]

If you only want to manage containers through PowerShell and Docker Desktop, you do not necessarily need a separate personal Ubuntu distribution. Install one and enable Docker Desktop's WSL integration when you need Linux development in an Ubuntu terminal. With the Desktop route, do not also install a separate Docker Engine in the same distribution.[^docker-wsl]

Continue with [Docker Installation and Usage: CLI and GUI]({% post_url 02000005 %}) for Docker operations.

### 5. Running graphical or computing applications when needed

WSL 2 can integrate Linux application windows into the Windows desktop. For example, you can install and launch a supported Linux text editor in Ubuntu and use it like other application windows. This is not a replacement for a complete Linux desktop session, and system-version, driver, and application compatibility requirements still apply.[^gui]

For some machine-learning and scientific-computing tasks, WSL also supports graphics processing unit (GPU) acceleration. Availability depends on the GPU, Windows driver, and computing framework. Successful installation does not mean every GPU program will run. Follow the relevant official documentation when you have a specific computing need.[^gpu]

## 4. Situations That May Justify Installation

The following recommendations follow from the capabilities above. Not every Windows user needs WSL.

| Situation | Recommendation |
| --- | --- |
| A course requires Linux commands, Bash, or a Linux toolchain | Consider WSL first, with separate arrangements for hardware and kernel experiments |
| A project is developed mainly on Linux and depends on Linux packages or scripts | WSL is suitable for preparing a local Linux environment |
| Keep the Windows desktop while running Linux development services | Combine WSL with Windows editors and browsers |
| Use Docker Desktop's WSL 2 backend | WSL 2 capabilities are required, but a personal Ubuntu distribution may not be |
| Only use Windows office software, games, or native development tools | Usually no need to install WSL for these tasks |
| Only log in to an existing remote Linux server | Try Windows' existing remote-access tools first |
| Need a full Linux desktop, specific hardware, or behavior close to deployment machines | Evaluate a traditional VM, native Linux, or a remote environment |

WSL 2 consumes disk space, memory, and processor resources. Distributions and dependencies also require updates. On a resource-constrained computer, decide whether the local environment is justified by the task.[^compare][^environment]

A practical rule is to **identify the need for a local Linux environment before installing WSL**. If your Windows tools already do the job, you can leave it out. If you proceed, start with one distribution and learn its basics before installing several.

## 5. Installation on Windows

### 1. Check the system and existing environments

Windows 11 is the main route here. Microsoft's one-command installation documentation also covers Windows 10 version 2004, build 19041 or later. That is a technical requirement for the installation method, not a statement about Windows support lifecycles. Press `Win+R` and enter `winver` to check the local version.[^install]

WSL 2 also requires hardware virtualization. Check its status in Windows Task Manager under **Performance > CPU**. If disabled, consult the computer manufacturer's firmware instructions. On an organization-managed computer, check administrative policy first rather than changing unrelated boot or security settings.[^troubleshoot]

**Check before installing.** If you previously installed Docker Desktop, Ubuntu, or WSL, run these in a regular Windows PowerShell session:

```powershell
wsl --status
wsl --list --verbose
```

If the Ubuntu distribution you need is already listed with `VERSION` equal to `2`, skip the first-installation steps and open it. If only Docker-related distributions appear, do not treat them as your everyday Ubuntu or delete them. Install a user distribution if you need a separate Linux terminal.[^commands][^docker-wsl]

If WSL is absent, the commands may report that it is not installed or that components must be enabled. Continue with the next step.

### 2. First installation: the default Ubuntu route

Search for PowerShell in the Start menu, choose **Run as administrator**, and execute:

```powershell
wsl --install
```

This default route installs the required components and Ubuntu. Newly installed distributions use WSL 2 by default. Follow the prompts and restart Windows when requested. Do not immediately run every verification command after a restart prompt appears.[^install]

If **WSL already exists but you have no personal Linux distribution**, or if `wsl --install` only displays help, list available distributions and install your choice. This example uses the listed name `Ubuntu`:[^install]

```powershell
wsl --list --online
wsl --install -d Ubuntu
```

Use the exact name from your local online list. To select a particular Ubuntu version, choose its versioned name and replace `Ubuntu` in later commands accordingly. **First-time installation and adding a distribution to existing WSL are two different cases. You do not need to run both sequences.**

Figure 2 shows the available distributions returned by `wsl --list --online`.

![PowerShell runs wsl --list --online and lists installable distributions such as Ubuntu and Debian, with their names and friendly names; the Windows username is redacted](/assets/img/posts/02000006/02000006-002.png)

_**Figure 2. Available WSL distributions.** Use the `NAME` column to specify a distribution for installation. `FRIENDLY NAME` gives its display name, and the actual list may change. This is the online list of installable distributions, not a check of installed distributions. It does not establish installation success or use of WSL 2. The Windows username is redacted._

### 3. First launch and the Linux account

After restarting, follow the installation prompts or open Ubuntu from the Start menu. Initial setup may take time to unpack files. Create a Linux username and password when prompted.[^environment]

Use a simple lowercase username such as `lin`. Password entry normally **shows no characters or asterisks**. This is expected. The password is used for Ubuntu login and `sudo`, and need not match the Windows password.[^environment]

Once setup completes, the terminal enters the Linux command environment. Run:

```bash
whoami
pwd
cat /etc/os-release
```

The expected results are the Linux username, working directory, and Ubuntu distribution information. The directory shown by `pwd` depends on how the session started. It need not be the home directory. Run `cd ~` to return home.[^commands][^environment]

### 4. Update WSL and Ubuntu separately

WSL itself and distribution packages are two different update layers. First update WSL in **Windows PowerShell**. Use an administrator session if elevation is requested:[^commands]

```powershell
wsl --update
```

Then update packages in the **Ubuntu terminal**:[^environment]

```bash
sudo apt update
sudo apt upgrade
```

The first command updates package indexes. The second upgrades installed packages. Read the proposed changes before confirming. `apt` applies to Ubuntu in this example and should not be copied unchanged to every Linux distribution.

### 5. Check versions and learn to enter and exit

Return to **Windows PowerShell** and run:

```powershell
wsl --version
wsl --status
wsl --list --verbose
```

The commands inspect different things:[^commands]

| Command | What it shows |
| --- | --- |
| `wsl --version` | Versions of WSL and its components, possibly `2.x` or another version number |
| `wsl --status` | General configuration, including default distribution and runtime architecture |
| `wsl --list --verbose` | Installed distributions, their states, and whether each uses WSL 1 or WSL 2 |

The software version from `wsl --version` does not replace checking a distribution's `VERSION` column. This article expects Ubuntu to show `2`. `Stopped` simply means it is not running, not that installation failed.[^commands]

If an existing Ubuntu shows `VERSION 1`, do not uninstall it merely to change the number. Back up important data and evaluate conversion using the official instructions. `wsl --set-default-version 2` affects subsequently installed distributions, not existing ones.[^commands]

Later, enter the selected Ubuntu from regular PowerShell:

```powershell
wsl -d Ubuntu
```

Inside Linux, use `cd ~` to return home. Entering `exit` closes the current shell and returns to the original Windows session. It does not uninstall Ubuntu or guarantee that all background programs have stopped.[^commands]

To stop all WSL distributions and the WSL 2 environment, save work and finish relevant tasks before running `wsl --shutdown` in PowerShell. This also affects tools such as Docker that use WSL. It is not a required step every time you leave a terminal.[^commands][^docker-wsl]

### 6. Installation problems

| Symptom | First check |
| --- | --- |
| Elevation is required | Whether the first installation was started from administrator PowerShell |
| The virtual machine cannot start | Hardware virtualization, required components, and whether the requested restart was completed |
| Download stays at 0% or fails | Network, proxy, and source accessibility, following the official installation guide |
| No characters appear when entering a password | This is normal Linux password input. Continue typing and press Enter |
| `wsl --version` is unavailable | An older in-box WSL may be installed. Check the system and update route |
| Containers work but there is no personal Ubuntu terminal | The Docker environment and a user distribution are separate installations |

Use the installation, troubleshooting, and Docker integration documentation for each case. Repeatedly uninstalling distributions should not be the first step. They may already contain projects and data, which must be checked and backed up before deletion.[^install][^troubleshoot][^environment][^docker-wsl]

The official installation guide also provides `--web-download` when the default download route fails. After confirming `Ubuntu` is in the online list, try this in administrator PowerShell:[^install]

```powershell
wsl --install --web-download -d Ubuntu
```

This is an alternative download method, not an additional step required for every installation. Follow school or company network policies rather than disabling certificate checks or security software to force installation through.

After installation, practice directory and text commands before preparing compilers, editors, or Docker for actual projects. WSL's value is in coordinating Windows and Linux tools, not installing every development environment at once.

## References

The following sources were consulted on November 30, 2026. Check the local system requirements and official instructions again before installation.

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
