---
lang: en
translation_key: "02000005"
title: "Docker Installation and Usage: CLI and GUI"
date: 2026-11-30 00:00:00 +0800
categories: [Study Notes, Development Tools]
tags: [Docker, Docker Desktop, Containers, Docker Compose, Development Environment]
description: Docker concepts and installation, followed by CLI and Docker Desktop workflows for a static website, port publishing, mounts, image builds, and Compose.
toc: true
math: false
---

Docker is a set of tools for building, distributing, and running containerized applications. It packages a program and its required files into an image, then creates containers from that image. It is useful for development environments, databases and services, and application delivery. Beginners can start with one independent service and gradually learn networking, files, and runtime configuration.[^container][^engine]

This article introduces installation before explaining the command-line interface (CLI) and graphical user interface (GUI). Docker Desktop provides the GUI, and the examples use a static website served by Nginx.

**Environment and verification scope:** Installation instructions follow official documentation consulted on November 30, 2026. Windows uses Docker Desktop's WSL 2 backend, macOS uses Docker Desktop, and the Linux CLI instructions use Ubuntu 24.04 Long-Term Support (LTS). The examples use Linux containers and the modern `docker compose` command, not Windows containers. Not every installation step or example has been tested on these systems. Screenshots show actual interfaces supplied by the author. Other command results are described as expected outcomes. Check versions and interface locations on your own computer.

## 1. Docker's Main Components

### 1. Images, containers, and registries

Distinguish three objects before starting:[^container]

| Object | Meaning | Example in this article |
| --- | --- | --- |
| Image | A read-only template containing a program, dependencies, and default startup configuration | `nginx:stable-alpine` |
| Container | A running instance created from an image, with its own writable layer | A web service named `web-demo` |
| Registry | A service storing and distributing images, organized into repositories | Docker Hub's `library/nginx` repository |

For example, after downloading an Nginx image, you can create two containers from it, each with its own name, ports, and data. Stopping one container neither deletes the image nor directly stops the other container.

In `nginx:stable-alpine`, `nginx` is the repository name and `stable-alpine` is the tag. This shorthand refers to the official Nginx repository on Docker Hub. A tag may point to new content as maintainers update it, making it suitable for this exercise but not an exact version lock. For strict reproducibility, record the image digest and pin versions as required by the project.[^container][^nginx]

### 2. Docker Engine, CLI, and Desktop

Docker Engine manages containers, images, networks, and storage, including a background daemon. Docker CLI sends terminal commands to the engine. Docker Desktop bundles the engine, CLI, Compose, other tools, and a graphical management interface.[^engine][^desktop]

The “CLI version” and “GUI version” are therefore better understood as two ways to operate Docker, rather than unrelated container technologies. After installing Docker Desktop, you can also run `docker` commands in a terminal. **When the CLI and Desktop connect to the same engine, they see the same objects.**[^desktop][^contexts]

![Docker CLI and the Docker Desktop GUI connect to one Docker Engine, which manages local images and containers; a remote registry supplies an image from which multiple containers can be created](/assets/img/posts/02000005/02000005-001.svg)

_**Figure 1. Docker interfaces and managed objects.** The CLI and GUI send management requests to the same engine. Dashed arrows represent pulling an image from a remote registry, and solid arrows represent management or creation relationships. Network, storage, and Desktop's internal virtualization components are omitted from this conceptual diagram._

Containers are also different from complete virtual machines (VMs). Linux containers share the Linux kernel of their runtime environment instead of starting an independent kernel for every container. Docker Desktop supplies the Linux environment on Windows and macOS. Containers reduce environment differences, but operating systems, processor architectures, external files, and configuration still matter.[^container]

### 3. Compose and image-building tools

Docker Compose defines and manages container applications. It reads a configuration file such as `compose.yaml` and uses Docker Engine to create, start, and stop the defined services. A service describes the image, ports, mounts, and other configuration for a type of container. For example, web and database services can share one file and start together with `docker compose up -d`. Compose can also store the runtime configuration of a single web service. This article uses the `docker compose` command, provided by the Compose plugin mentioned in the installation instructions.[^compose][^compose-spec][^engine-ubuntu]

A Dockerfile is a text file describing image-building steps, such as starting from an Nginx image and copying website files into it. When you run `docker build`, Docker Buildx receives the command and submits the request, while BuildKit executes the build steps. The `docker-buildx-plugin` package installed later provides Buildx. Docker Desktop also includes these build tools.[^dockerfile][^build-overview]

For this website example, the Dockerfile records how to package the website into an image, while the Compose file records which image to use, which port to publish, and which directory to mount. Compose can also reference a Dockerfile to initiate a build, then have Docker Engine run the containers. Chapter 6 provides complete examples of both files.[^dockerfile][^compose]

Figure 2 uses web and database services to show the relationship between Compose, build tools, and Docker Engine.

![Compose reads web and database service configuration and manages two containers through Docker Engine; the web build invokes Buildx and BuildKit to read a Dockerfile and produce the web container's image](/assets/img/posts/02000005/02000005-002.svg)

_**Figure 2. Compose, image building, and container execution.** Configuration reading and container management are on the left, and the web-image build is on the right. The dashed arrow represents a build requested when `build` is configured. The green area groups containers and their network in one Compose project. The configuration is schematic, omitting database image retrieval and detailed runtime parameters._

## 2. Installation Routes

### 1. Choose an installation method

These are the recommended routes for this article:

| Situation | Installation route |
| --- | --- |
| A Windows or macOS computer needing both GUI and CLI | Install Docker Desktop |
| A Linux desktop needing Docker Desktop's graphical features | Install Docker Desktop for the distribution |
| A Linux server, or terminal-only management | Install Docker Engine, CLI, and the Compose plugin |

**The operating-system instructions are alternatives, not a sequence to complete in full.** Windows users can install Docker Desktop and WSL 2 using section 2 below, continue with section 6, “Common checks after installation,” then work through the CLI, mounts, GUI, Dockerfile, and Compose chapters.

On this Windows route, do not additionally install an independent Docker Engine inside a WSL distribution using the Ubuntu instructions. Those instructions target a separate Linux host, not additional steps after Docker Desktop.[^desktop-wsl]

Docker Desktop has separate subscription terms. Docker Engine's open-source license does not automatically establish permission to use Desktop. Read the current agreement during installation, and check the applicable terms for organizational use.[^desktop-windows]

### 2. Windows: Docker Desktop and WSL 2

The Windows Subsystem for Linux (WSL) provides a Linux environment within Windows. Here, WSL 2 is Docker Desktop's backend, while the computer itself continues to run Windows. Check the official Windows installation page for system version, WSL version, processor architecture, and hardware virtualization requirements.[^desktop-windows]

**Prepare WSL 2 before installing Docker Desktop.** See “Installation on Windows” in [WSL Features, Use Cases, and Installation]({% post_url 02000006 %}) for installation, updating, and checks. Restart when requested and confirm that WSL meets Docker Desktop's requirements before continuing. An existing installation that meets the requirements need not be reinstalled.[^desktop-windows][^desktop-wsl]

Install and configure Docker Desktop in this order:[^desktop-windows][^desktop-wsl]

1. Download the installer matching your processor architecture from the [official Windows installation page](https://docs.docker.com/desktop/setup/install/windows-install/).
2. Select the installation scope and WSL 2 backend in the wizard. Follow any prompts to enable required features.
3. After installation and any requested restart, launch Docker Desktop from the Start menu, review the agreement, and wait for the engine to become ready.
4. Open Docker Desktop's **Settings > General** and confirm that **Use the WSL 2 based engine** is selected.
5. Only if you also want to run `docker` inside a personal WSL distribution such as Ubuntu, enable that distribution under Docker Desktop's **Settings > Resources > WSL Integration**. This is unnecessary when using Docker only from a Windows terminal and the GUI.

Figure 3 shows the installation scope and backend options.

![Docker Desktop's installation wizard has per-user installation and the WSL 2 backend selected, with Windows containers disabled](/assets/img/posts/02000005/02000005-003.png)

_**Figure 3. Docker Desktop installation options on Windows.** The screenshot selects installation for the current user and the WSL 2 backend, without enabling Windows containers. It shows installation choices, not proof that installation has completed._

**Docker Desktop does not require a personal Ubuntu environment.** It runs the engine in its own managed `docker-desktop` environment. Ubuntu can be installed separately for Linux terminal development. WSL integration connects Ubuntu's Docker CLI to the engine managed by Docker Desktop, rather than reinstalling that engine inside Ubuntu.[^desktop-wsl]

Figure 4 distinguishes the kernel, distributions, images, and containers:

- **The Linux kernel in WSL 2** provides low-level process, memory, and file-access capabilities. Distributions in the same WSL 2 environment share this kernel.[^wsl-architecture]
- **Personal Ubuntu and `docker-desktop`** are peer environments with separate files and purposes. Personal Ubuntu is not a required layer above Docker containers.[^desktop-wsl]
- **Images and containers** are managed by Docker. For example, a container created from `ubuntu:24.04` uses the image's Ubuntu user-space files and runs processes through a shared kernel. It does not start its own kernel and is not the previously installed WSL Ubuntu. Changes to one environment do not automatically update the other environment's files and software.[^container][^ubuntu-image]

![Docker Desktop uses a dedicated docker-desktop environment under WSL 2, alongside an optional personal Ubuntu distribution sharing the Linux kernel; Docker creates containers from an Ubuntu image, and Ubuntu's CLI can connect through WSL integration](/assets/img/posts/02000005/02000005-004.svg)

_**Figure 4. WSL 2, distributions, and Docker objects.** With the WSL 2 backend, optional personal Ubuntu appears on the left and Docker's managed environment on the right. The dashed arrow represents optional CLI integration. Right-side solid arrows represent management or creation from an image, while upward arrows show shared-kernel support. The `docker-desktop` environment can hold multiple images, although only one is shown. `ubuntu:24.04` is an example distinguishing an image from a personal distribution._

With Desktop integration, do not install an additional independent Docker Engine in the same WSL distribution to “complete Docker.” The official WSL instructions require addressing existing direct installations to avoid conflicts.[^desktop-wsl]

### 3. macOS: Docker Desktop

Choose the Apple silicon or Intel installer from the official Mac installation page. Open `Docker.dmg`, drag Docker to Applications, and launch it there. Follow the permission and agreement prompts, then wait for the engine to become ready. Check the currently supported macOS versions before installing.[^desktop-mac]

Run the CLI examples in the macOS terminal. Windows-specific `wsl` commands do not apply to macOS.

### 4. Ubuntu: Docker Engine and CLI

This section targets a **separate Ubuntu 24.04 LTS host** using Bash, `apt`, and `systemd`. It is not an addition to the Windows Desktop installation. If a container platform already exists, back up data, check conflicting packages using the official documentation, and decide on migration before proceeding. Do not uninstall `containerd` or `runc` while other services depend on them.[^engine-ubuntu]

Install repository-access tools and save Docker's repository signing key:

```bash
sudo apt update
sudo apt install ca-certificates curl
sudo install -d -m 0755 /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

Add Docker's official repository. The closing `EOF` below must appear alone, without leading spaces:[^engine-ubuntu]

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

These packages provide the engine, CLI, container runtime dependencies, build plugin, and Compose plugin. Check the service and start it if needed:[^engine-ubuntu]

```bash
sudo systemctl status docker
sudo systemctl start docker
sudo docker run --rm hello-world
```

`systemctl status` may open a pager. Press `q` to exit. `hello-world` is expected to download the test image, print a message containing `Hello from Docker!`, and exit. `--rm` removes the test container after it finishes, without removing the downloaded image.[^engine-ubuntu][^run]

**Later `docker` commands omit `sudo` for brevity. If you use the regular Docker Engine installed here without configuring user permissions, prefix those commands with `sudo`, including `docker compose`.**

You can instead configure the `docker` user group following the post-installation instructions, but its administrative capabilities are close to root and should not be treated as ordinary low-privilege access. Do not solve permission problems with `chmod 666 /var/run/docker.sock`. Consider rootless mode if you need to reduce daemon privileges.[^postinstall]

### 5. GUI options on Linux desktops

For Docker Desktop on Linux, check desktop-environment, Kernel-based Virtual Machine (KVM), and distribution requirements, then use the appropriate installation package. The Ubuntu installation page provides `.deb` instructions. Do not assume that copying that package to Debian or another distribution makes it supported there.[^desktop-linux][^desktop-ubuntu]

For an Ubuntu 24.04 desktop with an x86-64 processor that meets the prerequisites, configure Docker's official repository as above, then download the DEB package from the Ubuntu installation page. Open a terminal in the download directory, confirm the filename, and run:[^desktop-ubuntu]

```bash
sudo apt update
sudo apt install ./docker-desktop-amd64.deb
```

Reuse only the repository configuration. Installing `docker-ce` from the previous section is not an additional Desktop requirement. Launch Docker Desktop from the applications menu and review its agreement. Alternatively, start it in the current desktop user's terminal without `sudo`:[^desktop-ubuntu]

```bash
systemctl --user start docker-desktop
```

**Docker Desktop for Linux runs its engine in its own VM, with data separate from a standalone engine on the host.** Missing old containers after installing Desktop may mean that you are connected to another engine, not that data was deleted. Beginners can choose one environment to avoid maintaining two engines at once.[^desktop-linux]

### 6. Common checks after installation

Desktop users should open a new terminal once the engine is ready. Ubuntu Engine users should apply the permission guidance above:

```bash
docker version
docker info
docker compose version
docker run --rm hello-world
```

`docker version` should show both client and server information. Client information accompanied by a connection error does not establish that the engine works. `hello-world` is Docker's minimal test image for checking the environment. Desktop includes Compose, while `docker-compose-plugin` provides `docker compose` on the Ubuntu route.[^engine][^desktop][^engine-ubuntu]

## 3. CLI: Run and Manage a Web Service

These single-line commands assume a **local engine** and work in Windows PowerShell, the macOS terminal, and Linux Bash. Keeping commands on one line avoids copying Bash continuation backslashes into PowerShell. Make sure local port 8080 is available.

### 1. Pull an image and create a container

Download the image, then start a container:

```bash
docker pull nginx:stable-alpine
docker run -d --name web-demo -p 127.0.0.1:8080:80 nginx:stable-alpine
```

The `run` command contains these parts:[^run][^ports]

| Parameter | Purpose |
| --- | --- |
| `-d` | Run in the background without occupying the terminal session |
| `--name web-demo` | Assign a name to the new container for later management |
| `-p 127.0.0.1:8080:80` | Map host loopback port 8080 to container port 80 |
| `nginx:stable-alpine` | The image and tag to use |

Open `http://127.0.0.1:8080` in a browser on the same computer. The expected result is Nginx's default welcome page. The order is “host address:host port:container port.” Binding `127.0.0.1` keeps this exercise local.[^nginx][^ports]

With the address omitted, `-p 8080:80` publishes on all host network interfaces by default and may expose the service to other devices. Deployments also need firewall, routing, and Docker network-rule checks. In particular, Ubuntu's ufw status alone does not establish that container ports are blocked.[^ports][^engine-ubuntu]

### 2. Inspect status, logs, and internal files

```bash
docker ps
docker ps -a
docker logs --tail 50 web-demo
docker logs -f web-demo
```

`docker ps` lists running containers, while `docker ps -a` includes stopped ones. `logs --tail 50` shows the latest 50 lines, and `logs -f` follows output. Refreshing the browser normally produces an access-log entry. `Ctrl+C` stops following logs without stopping the background container.[^ps][^logs]

To inspect the container, start an interactive shell:

```bash
docker exec -it web-demo sh
```

Inside it, run:

```sh
ls /usr/share/nginx/html
cat /usr/share/nginx/html/index.html
exit
```

`exec` starts another process in an **already running container**. Here, `exit` closes the new shell without stopping Nginx's main process. Minimal images may not include `bash`, so this example uses the `sh` available in the Nginx Alpine image.[^exec][^nginx]

### 3. Stop, start, and remove

```bash
docker stop web-demo
docker ps -a
docker start web-demo
```

The stopped container still exists and can be resumed with `start`. When you need to recreate it, stop and remove it:[^run][^cli]

```bash
docker stop web-demo
docker rm web-demo
```

`docker run` always creates a new container. Reusing `--name web-demo` while the old container exists causes a naming conflict, even if it is stopped. Changes to creation settings such as ports and mounts normally require recreating the container, not repeatedly running `start`. One image can create equivalent container instances, but their names and published host ports must not conflict.

Distinguish cleanup commands too: `docker rm` removes containers, `docker image rm` removes local images, and `docker volume rm` removes volumes. These objects have separate lifecycles. Removing one is not equivalent to “uninstalling Docker.”[^cli][^volumes]

## 4. File Mounts and Data Persistence

### 1. Replace the default website with local files

A bind mount makes a specified host path available at a container path. It is useful for editing source code, configuration, and website files locally. Create a separate practice directory here. **Do not work directly in the root of your personal website repository.**[^bind]

The container can read files on your computer: **code stays on the host, while the runtime is in the container**. For example, edit a website file locally, save it, and refresh the browser to see changes without recreating the container.

```text
docker-demo/
  site/
    index.html
```

Create these directories and the file using an editor, and save `index.html` as UTF-8:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Docker Exercise</title>
  </head>
  <body>
    <h1>This website is served from a container</h1>
    <p>This file is stored in the site directory on the host.</p>
  </body>
</html>
```

Open a terminal in `docker-demo`. If the previous `web-demo` still exists, stop and remove it first. Then choose **one** command matching your terminal.

**Windows PowerShell:**

```powershell
docker run -d --name web-demo -p 127.0.0.1:8080:80 --mount "type=bind,source=$($PWD.Path)/site,target=/usr/share/nginx/html,readonly" nginx:stable-alpine
```

**macOS or Linux Bash:**

```bash
docker run -d --name web-demo -p 127.0.0.1:8080:80 --mount "type=bind,source=$(pwd)/site,target=/usr/share/nginx/html,readonly" nginx:stable-alpine
```

`source` is the existing local `site` directory, and `target` is where Nginx reads website files inside the container. `readonly` lets the container read the mount but prevents it from modifying host files through it. The source directory must exist, and its path must not contain commas. Linux permissions, security policies, or Desktop file-sharing permissions may also affect access.[^bind][^nginx]

Visit `http://127.0.0.1:8080` again. The expected result is the custom website. Edit `site/index.html` on the host, save it, and refresh the browser. No image rebuild is needed.

![A local browser reaches web-demo port 80 through host loopback port 8080, while the host site directory is mounted read-only at Nginx's website directory](/assets/img/posts/02000005/02000005-005.svg)

_**Figure 5. Ports and directory mounts in the web example.** Solid arrows show requests reaching container port 80 through host port 8080. The dashed arrow represents the read-only `site` mount. The container reads `index.html` through the mount instead of copying it into the image. These directories assume a local engine. With a remote engine, the mount source belongs to the remote host._

The mount in Figure 5 hides the default website already present at the container path. If the directory appears empty or you receive 403 or 404, first check that the host's `site` directory contains `index.html` instead of immediately reinstalling Docker.[^bind][^nginx]

### 2. Volumes retain data independently of containers

Docker manages volumes, which suit data that must survive container recreation. Database files, for example, normally belong in an appropriately configured volume rather than only in the container's writable layer. **Stopping a container preserves its writable layer. Removing it deletes that layer, while named volumes can remain.**[^volumes]

Reuse the downloaded image to run two short-lived containers and observe persistence in a named volume. This is a persistence exercise, not a database deployment:

```bash
docker volume create demo-data
docker run --rm --mount type=volume,source=demo-data,target=/data nginx:stable-alpine sh -c 'echo saved-in-volume > /data/note.txt'
docker run --rm --mount type=volume,source=demo-data,target=/data,readonly nginx:stable-alpine cat /data/note.txt
```

The second container is expected to print `saved-in-volume`. The first has already been removed by `--rm`, but its file remains in `demo-data`. Redirection takes place in the container's shell, not in the host at `/data/note.txt`.[^volumes][^run]

When the data is no longer needed, confirm that no other container uses the volume before explicitly removing it:

```bash
docker volume rm demo-data
```

A named volume is not an automatic backup. Removing it, resetting Desktop data, or storage damage can still cause data loss. Plan backups and recovery separately before storing important data.[^volumes]

## 5. GUI: Corresponding Docker Desktop Operations

This chapter uses the images and containers from earlier steps. Keep Docker Desktop running and ensure the terminal connects to its engine. Interface descriptions follow the official documentation and have not all been verified through local clicks.[^desktop-containers][^desktop-images]

### 1. Inspect images and create containers

First practice GUI creation without publishing a network port. Open Docker Desktop's `Images`, find the `hello-world` image downloaded during the common checks, and select `Run`. Under `Optional settings`, name it `hello-gui-demo`, leave ports and mounts empty, and run it. Open its Logs under `Containers`. You should see the welcome message, followed by `Exited (0)`. The test program exits when finished rather than running indefinitely. Remove it after checking the logs.[^desktop-images][^desktop-containers][^engine-ubuntu]

Next, find local `nginx:stable-alpine` under `Images`. The earlier `docker pull` already prepared it for the same engine. It was not a separate installation route.[^desktop-images]

Select the image's `Run` action, expand `Optional settings`, and enter:

| Setting | Example value |
| --- | --- |
| Container name | `web-gui-demo`, distinct from the CLI exercise |
| Host port | `8081`, avoiding the CLI example's 8080 |
| Container port | `80`, following the Nginx port shown in the interface |
| Mount source | Absolute path to local `docker-demo/site` |
| Container mount path | `/usr/share/nginx/html` |

Check the settings before running. GUI options vary by version. If host-IP binding or read-only mount fields are absent, **entering only `8081` is not equivalent to the CLI example's loopback binding and read-only mount**. If you cannot explicitly restrict the published address, skip GUI creation and use the Compose configuration in the next chapter, then manage it in the GUI. Do not publish unnecessary ports on an untrusted network merely to complete an exercise.[^desktop-images][^ports]

Once the binding address and mount permissions meet the intended requirements, select `Run`. Find `web-gui-demo` under `Containers` and visit `http://127.0.0.1:8081` locally. The expected result is the same custom website.[^desktop-containers][^nginx]

Figure 6 shows the name, port, and mount fields in the image's run dialog.

![Docker Desktop's Nginx run dialog shows web-gui-demo, host port 8081, and container path /usr/share/nginx/html, with the local username redacted](/assets/img/posts/02000005/02000005-006.png)

_**Figure 6. Nginx image run settings.** The screenshot shows `web-gui-demo`, the 8081-to-80 port mapping, and the mount fields. The local username is redacted. The host path is not fully visible in the field. Select the actual `docker-demo/site` directory containing `index.html`. Loopback binding and read-only options are not shown, so the screenshot does not establish restrictions equivalent to the CLI example._

### 2. Logs, terminals, and resource usage

Select a container under `Containers` to inspect or perform the following:[^desktop-containers]

| GUI entry | Purpose | CLI equivalent |
| --- | --- | --- |
| Start, Stop, Restart | Start, stop, or restart an existing container | `docker start`, `docker stop`, `docker restart` |
| Logs | Read program output and access logs | `docker logs` |
| Exec or terminal | Execute a command inside a running container | `docker exec -it web-demo sh` |
| Inspect | Inspect ports, mounts, and other low-level settings | `docker inspect web-demo` |
| Stats | Inspect CPU, memory, and network use | `docker stats web-demo` |
| Delete | Remove the selected container | `docker rm`, after stopping it if needed |

With Docker Debug enabled, the terminal-related tab may show `Debug` rather than `Exec`. The existing shell is enough for the basic exercises. No extra feature is required.[^desktop-containers]

Try a cross-interface check: stop the CLI-created `web-demo` in the GUI, then run `docker ps -a` and observe its stopped state. Start it with `docker start web-demo` and check the GUI again. This demonstrates two interfaces managing one container, rather than installing Nginx separately through each interface.

Figure 7 uses `web-gui-demo` to show container details and startup logs.

![Docker Desktop shows web-gui-demo running from nginx:stable-alpine, an 8081:80 port mapping, and logs of Nginx worker processes starting](/assets/img/posts/02000005/02000005-007.png)

_**Figure 7. Container details and startup logs.** The top area shows the name, image, ports, and running state. Below are entries for Logs, Inspect, Bind mounts, Exec, Files, and Stats. The visible logs record Nginx worker startup rather than browser access._

### 3. Distinguish containers, images, and volumes in the GUI

`Containers` manages instances, `Images` manages images, and `Volumes` shows volumes and their use. Check mounts before removing containers, image usage before deleting images, and data requirements before removing volumes.[^desktop-containers][^desktop-images][^desktop-volumes]

For this article, remove the stopped `web-gui-demo` when finished and retain `nginx:stable-alpine` for later exercises. Do not delete unfamiliar volumes merely to make the list look tidy. Clean up objects only after confirming their exercises have ended.

## 6. Save Operations in Reusable Files

### 1. Dockerfile: build the website into an image

Bind mounts suit local edits. To include the website in the image itself, create a file named `Dockerfile`, **without an extension**, under `docker-demo`:[^dockerfile][^nginx]

```dockerfile
FROM nginx:stable-alpine
COPY site/ /usr/share/nginx/html/
```

`FROM` selects the base image. `COPY` copies the website from the build context into the image. The directory now looks like this:

```text
docker-demo/
  Dockerfile
  site/
    index.html
```

Run these in `docker-demo`:

```bash
docker build -t local-web:demo .
docker run -d --name web-built-demo -p 127.0.0.1:8082:80 local-web:demo
```

The final `.` selects the current directory as the build context. Visit `http://127.0.0.1:8082` to see the website copied during the build. There is no bind mount here. Subsequent host-file edits do not immediately change the existing container. Rebuild the image and recreate the container to apply them.[^dockerfile][^nginx]

This example copies only `site/`. Real projects should also use `.dockerignore` to limit build-context contents. Do not send credentials, private keys, or unrelated large directories. Temporary manual edits inside containers should not become the formal delivery process.[^build-context]

### 2. Compose: save runtime configuration in a file

Docker Compose uses YAML to describe services, networks, storage, and other runtime settings. It can manage multiple services or start with one, preserving easily forgotten port and mount options. A Dockerfile describes how an image is built, while Compose describes how services run.[^compose][^dockerfile]

Create `compose.yaml` in `docker-demo`, reusing the existing `site/` directory:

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

Port 8083 avoids conflicts with earlier examples. `./site` is relative to the Compose file's directory. `read_only: true` restricts writes, and `create_host_path: false` reports an error if the source directory is missing instead of creating an empty directory after a typo. This example needs no top-level `version` field.[^compose-spec][^compose-services]

Run these in the same directory:

```bash
docker compose config
docker compose up -d
docker compose ps
docker compose logs -f web
```

`config` displays the resolved configuration, while `up -d` creates and starts services in the background. Check `http://127.0.0.1:8083` and use `Ctrl+C` to stop following logs. Desktop groups Compose services by project under `Containers`, where you can inspect and start or stop them. After changing the configuration, run `docker compose up -d` again to apply it. `restart` alone does not apply configuration changes.[^compose][^compose-up][^desktop-containers]

When finished, run this in the project directory:

```bash
docker compose down
```

By default, `down` removes the project's containers and networks without deleting the host's `site/`. Named volumes, if added later, also remain by default. `--volumes` or `-v` removes Compose-declared named volumes and associated anonymous volumes, while external volumes are excluded. Do not routinely use `-v` without considering the data.[^compose-down]

### 3. Use these files with Docker Desktop

**Dockerfile and `compose.yaml` are written in exactly the same way as in the CLI workflow.** Open local `docker-demo` in an editor to create or change the files. The Dockerfile builds an image, while Compose creates and manages services. This chapter's Compose example uses the existing Nginx image and a bind mount, without a `build` setting. It therefore does not automatically build the Dockerfile beside it.[^dockerfile][^compose-spec]

Use the GUI alongside the commands as follows:

1. **Prepare files and run commands.** Enter `docker-demo` in a host terminal and run `docker build -t local-web:demo .`, or `docker compose config` followed by `docker compose up -d`. Alternatively, enable the integrated terminal in Docker Desktop's **Settings > General**, enter the same directory in its host terminal, and run the same commands. Use the host terminal, not Exec in a container's details.[^desktop-settings][^desktop-containers]
2. **Inspect builds and images.** After building, inspect progress, history, and logs in Desktop's **Builds** view, and find `local-web:demo` in **Images**. These show the same build result. You do not need another image for the GUI. Apply Chapter 5's port-binding checks when running it.[^desktop-builds][^desktop-images]
3. **Manage the Compose project.** After `docker compose up -d`, find the `docker-demo` project under **Containers**, expand its `web` service, and start, stop, or inspect the project. After editing `compose.yaml`, run `docker compose up -d` in the same directory again.[^desktop-containers][^compose-up]

This workflow uses an editor for files, a terminal for builds or creation, and the GUI for inspection and management. Desktop's **Builds** view primarily displays build records. **Import build** imports a build record, rather than selecting a Dockerfile to create an image.[^desktop-builds]

## 7. Troubleshooting and Cleanup Boundaries

### 1. Common problems

| Symptom | First check |
| --- | --- |
| `docker` command not found | Installation, CLI path, and a newly opened terminal |
| Client information appears but Server is unreachable | Engine/Desktop status, context, and permissions |
| GUI and CLI show different containers | Whether they connect to different engines, especially on Linux with both host Engine and Desktop |
| Container name is already in use | Find the old container with `docker ps -a`, then decide whether to start, remove, or rename |
| Port already in use | Change the host port, such as 8080 to 8090, keeping container port 80 |
| Container exits quickly | Inspect `docker ps -a` and `docker logs` for completion or main-process failure |
| Local website missing or mount failure | Absolute path, filename, permissions, and Desktop file-sharing settings |
| Image pull times out | Network, proxy, certificates, and registry accessibility. Do not start by disabling certificate checks |

These checks correspond to the installation, context, runtime, mount, and port documentation above. Pull failures and network failures inside a container can occur at different layers. Identify the failing step first.[^desktop-windows][^contexts][^run][^bind][^ports][^daemon-troubleshoot]

Inspect the current connection target and disk usage with:

```bash
docker context ls
docker context show
docker system df
```

A context stores the CLI's target Docker service configuration. The current entry is marked, but environment variables such as `DOCKER_HOST` and `DOCKER_CONTEXT`, or command options, may affect the actual target. Before switching, confirm the name and endpoint in the local list instead of copying a nonexistent context name.[^contexts]

### 2. Registry mirrors for networks in mainland China

A registry mirror helps retrieve Docker Hub images. After configuring `registry-mirrors`, commands can retain original names such as `docker pull nginx:stable-alpine`. This does not accelerate `apt` or `pip` downloads inside containers or automatically replace addresses of other registries such as `ghcr.io`.[^registry-mirror]

#### Choose an applicable service

Check the provider's instructions, access scope, and image coverage. The example below uses the Docker Hub mirror `https://docker.m.daocloud.io` listed by DaoCloud's public project. The service has allowlist, rate-limit, and cache-update rules, so read its announcements first. Only documentation has been checked here. Download speed and availability have not been tested locally.[^daocloud-mirror]

Do not treat old tutorials as lists of universally available mirrors. For example, Tencent Cloud's `https://mirror.ccs.tencentyun.com` supports internal-network access only, not general public access from home computers. Alibaba Cloud's current documentation states that its ACR mirror has stopped synchronizing the latest images. Select cloud-provider addresses according to their conditions.[^tencent-mirror][^aliyun-mirror]

To try pulling one image first, use the project's prefixed form in PowerShell, the macOS terminal, or a Linux terminal:

```bash
docker pull m.daocloud.io/docker.io/library/nginx:stable-alpine
```

The resulting image name includes the mirror prefix, so later `docker run` commands must use that full name too. To retain this article's original `nginx:stable-alpine` name, configure the engine as below.[^daocloud-mirror]

#### Docker Desktop: GUI configuration

Docker Desktop on Windows, macOS, and Linux uses its own engine settings. On this article's Windows WSL-integration route, configure Desktop too. **Do not create `/etc/docker/daemon.json` in your personal Ubuntu distribution to configure Desktop.**[^desktop-settings][^desktop-wsl]

1. Open Docker Desktop's **Settings > Docker Engine**. These are Docker Desktop settings, not Windows system or WSL settings.
2. Copy the current configuration as a backup, then add or update `registry-mirrors` in the existing JSON object. Preserve other fields, use commas correctly, and avoid duplicate keys.
3. Select **Apply & restart** and wait for the engine. Save work first, as running containers may be interrupted.[^desktop-settings][^registry-mirror]

This minimal example contains only the mirror setting. If other settings exist, merge just the `registry-mirrors` field:

```json
{
  "registry-mirrors": [
    "https://docker.m.daocloud.io"
  ]
}
```

The setting applies to the current Desktop engine. CLI, GUI, and Compose operations connected to it share the setting when pulling Docker Hub images.[^desktop-settings][^registry-mirror]

#### Standalone Linux Engine: CLI configuration

These commands target the separate Ubuntu host and regular Docker service installed in Chapter 2. Create the configuration directory and open the engine configuration file:[^daemon-config]

```bash
sudo mkdir -p /etc/docker
sudo nano /etc/docker/daemon.json
```

If the file contains settings, back it up and merge the `registry-mirrors` field into its JSON. If absent or empty, use the complete example above. In nano, press `Ctrl+O` and Enter to save, then `Ctrl+X` to exit.

Check the file before restarting:[^dockerd]

```bash
sudo dockerd --validate --config-file=/etc/docker/daemon.json
```

The expected output includes `configuration OK`. Fix JSON or configuration errors before proceeding. Once current containers can be interrupted, run:[^daemon-proxy]

```bash
sudo systemctl restart docker
sudo systemctl status docker
```

This changes Docker configuration without requiring a full computer restart. Rootless mode uses different configuration paths and service-management commands, so do not apply this sequence unchanged.[^daemon-config][^daemon-proxy]

#### Check the result and understand the limits

After either GUI or CLI configuration, run these in a terminal connected to the intended engine:

```bash
docker info
docker pull nginx:stable-alpine
```

On a standalone Linux host without configured user permissions, add `sudo`. Look for the address under `Registry Mirrors` in `docker info`, then try pulling the image. An address in the list means the engine loaded the setting, not that the service is available. A successful pull does not establish that every request hit the mirror. Use service or engine logs to determine that.[^system-info][^registry-mirror]

If failures persist after configuration, restore the backup or remove only the newly added address, then apply and restart. Do not disable certificate verification to resolve timeouts or add batches of unknown mirrors.

A registry mirror and a network proxy are different settings. If you have an available HTTP/HTTPS proxy, configure it in Docker Desktop's **Settings**, under **Resources** or **VM resources > Proxies**. If the interface separates Docker Desktop and container proxies, also check the container-proxy configuration used for pulls. For standalone Linux Engine, follow the daemon-proxy documentation. Desktop ignores proxy fields in `daemon.json`, so Linux Engine's proxy configuration cannot simply be copied there.[^desktop-settings][^daemon-proxy]

If `docker pull` works but a custom Buildx builder cannot fetch its base image, inspect the builder with `docker buildx ls`. A separate BuildKit instance using a driver such as `docker-container` has its own mirror configuration in `buildkitd.toml`. Do not assume it automatically inherits the engine's configuration.[^buildkit-config]

### 3. Cleanup after the exercises

If you completed the exercises in order and these names refer to the containers you created, clean up the remaining ordinary containers. Run commands only for objects that still exist. Already removed names produce not-found errors:

```bash
docker stop web-demo web-gui-demo web-built-demo
docker rm web-demo web-gui-demo web-built-demo
```

Use `docker compose down` from the Compose project's directory to clean up that project. Remove the locally built image with `docker image rm local-web:demo` when no longer needed. Keep `nginx:stable-alpine` for later practice if useful. Do not save a few commands by running global cleanup with `--volumes`: unused objects may still contain data you need to recover.[^cli][^compose-down][^prune]

Keep three boundaries in mind:

- **Know image sources.** Prefer repositories whose maintainers and build instructions can be checked. Being downloadable does not establish trust.[^container]
- **Grant only the privileges needed.** These exercises require neither `--privileged` nor mounting the Docker socket into a web container. Container isolation does not replace risk assessment for untrusted programs.[^security]
- **Manage configuration and data separately.** Dockerfile and Compose files record environments, but important data still needs independent backups. Reusing an image does not automatically synchronize external files, keys, or data.[^dockerfile][^compose][^volumes]

## 8. Summary

Learn Docker through a complete workflow: install an available engine, pull an image, create a container, access its service through a published port, inspect logs, and distinguish stopping, removing, and preserving data.

The CLI suits repeatable commands, troubleshooting, and automation. Docker Desktop provides visual inspection of status, logs, and resource use. First use one container to understand the relationship between these interfaces, then save stable runtime settings in Compose and build deliverable files into images for more reproducible operations.

## References

These are official sources from Docker, Microsoft, and the relevant service providers, primarily consulted on November 30, 2026. Compose and build-tool concepts, Docker Desktop operations, and mirror configuration were additionally checked on December 2, 2026. Installation support and GUI locations may change, so check the corresponding pages before proceeding.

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
