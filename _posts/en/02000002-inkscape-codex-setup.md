---
lang: en
translation_key: "02000002"
slug: inkscape-codex-cli-setup
title: Setting Up Inkscape and Codex CLI for Drawing on Windows
date: 2026-11-24 00:00:00 +0800
categories: [Study Notes, Drawing Tools]
tags: [Inkscape, Codex CLI, MCP, SVG, Scientific Illustration, agent]
description: Install Inkscape and Codex CLI on Windows and configure MCP so Codex can draw, edit, and export through Inkscape while retaining manual editing in the graphical interface.
toc: true
math: false
---

Inkscape is a vector graphics editor, and Codex CLI is an AI agent that runs in a terminal. The workflow recommended here lets Codex use Inkscape to arrange objects, adjust styles, preview artwork, and export files. You then inspect and refine the drawing in Inkscape, retaining an editable Scalable Vector Graphics (SVG) original.[^inkscape-save][^codex-cli][^mcp-tools]

The following sections cover installing both applications and configuring a Model Context Protocol (MCP) server. Commands are kept for software installation and Codex operations. Folder creation, opening drawings, and manual adjustments use the graphical interface.

## 1. Installing Inkscape

On Windows, choose either installation method:

1. **Installer from the official website**: Visit the [Inkscape download page](https://inkscape.org/release/), select Windows and a stable installer for your system architecture, and follow the installation wizard.
2. **Microsoft Store**: Search for Inkscape in the store and install it.

Both methods are covered in Inkscape's official introductory documentation. The examples below assume the website installer and Inkscape 1.4.x. For other versions, check the MCP project's compatibility notes.[^inkscape-install][^mcp-troubleshooting]

After installation, open Inkscape and check its version under **Help → About Inkscape**. Use File Explorer to locate the installation directory and note the full path to `inkscape.exe` in its `bin` folder, for example:

```text
C:\Program Files\Inkscape\bin\inkscape.exe
```

This is only an example. Replace it if Inkscape is installed elsewhere. You will pass this path to the MCP server, so you do not need to enter Inkscape export commands manually each time. Microsoft Store installations may use a different location. Do not copy this path without checking it.

## 2. Installing Codex CLI

First, install a Long-Term Support (LTS) release from the [Node.js website](https://nodejs.org/en/download). Reopen PowerShell and run:[^node-download][^codex-cli]

```powershell
node --version
npm.cmd --version
npm.cmd install -g @openai/codex@latest
codex --version
```

The first two commands check Node.js and npm, the third installs Codex CLI globally, and the last checks the installation. The npm commands use the Windows `.cmd` entry point, while Codex commands consistently use `codex`. If `codex` already launches successfully, keep using it. Reinstallation is unnecessary.[^codex-cli]

Start Codex:

```powershell
codex
```

On the first run, follow the prompts to sign in with ChatGPT or another available authentication method. Then exit the session and continue with MCP configuration. Availability depends on your account and service configuration. This article does not cover API key setup. Follow the current official instructions for the Windows sandbox. Drawing does not require disabling permission restrictions.[^codex-cli][^codex-windows]

## 3. Installing and Connecting Inkscape MCP

### 3.1. Choosing a Server and Working Mode

Codex is already an MCP client, so you do not need a separate “Codex MCP server.” What you need is a server that connects to Inkscape and that Codex can launch and call. Codex officially supports registering local servers with `mcp add`.[^codex-mcp]

This article uses the community project [aravindev/inkscape_mcp](https://github.com/aravindev/inkscape_mcp). It is not an official OpenAI or Inkscape plugin. According to its documentation, it can perform object operations through Inkscape, invoke extensions, and export files. It also provides live-canvas tools. Review its source, dependencies, and permissions before use, and verify it with a test drawing first.[^mcp-project][^mcp-tools]

Distinguish between two modes:

- **File processing**: The server invokes Inkscape to process saved files. This suits format conversion, batch operations, and exports, without requiring a visible editor window.
- **Live canvas**: The server connects to an Inkscape window that it manages, providing selection access, canvas editing, and previews. This suits adjustments made while viewing the drawing.

The drawing example in this article prioritizes the live canvas. The project documentation states that live mode on Windows also requires a `dbus-daemon` component and uses an Inkscape instance launched and managed by the server. Do not assume that a manually opened window is connected.[^mcp-project]

![File mode processes saved SVG files through the Inkscape CLI; live mode connects to a server-managed Inkscape window through a Windows bridge](/assets/img/posts/02000002/02000002-001.svg)

_**Figure 1. Connections for file processing and the live canvas.** **a.** Codex calls the Inkscape CLI through the MCP server to process saved files. **b.** Live mode uses a Windows bridge to access the server-managed window, its current document, and its selection._

### 3.2. Preparing Python and Server Dependencies

uv is a Python package and project manager that can install Python and manage environments and dependencies. Its `uvx` command runs Python tools in isolated environments. Here, it launches Inkscape MCP without mixing the server's dependencies into other projects.[^uv-tools][^uv-python]

If you already use conda, a dedicated conda environment can replace uv, with the server itself installed through pip. Choose either approach below. You do not need both. These approaches manage only Python and the server's dependencies. Neither replaces Inkscape or the Windows live-canvas component described later.[^conda-environments][^mcp-project]

#### Option A: Using uv

Run in PowerShell:[^uv-install]

```powershell
winget install --id=astral-sh.uv -e
```

Reopen PowerShell after installation, check uv, and download the server dependencies in advance:

```powershell
uv --version
uvx --python 3.14 --from 'inkscape-mcp==2.0.0' inkscape_mcp --help
```

The example pins `inkscape-mcp 2.0.0` and Python 3.14 to avoid automatically switching to another version in later installations. This package version is available on the project's PyPI release page, and the installation documentation also describes using Python 3.14. uv prepares the corresponding environment as needed. The first run may download Python and dependencies.[^mcp-release][^mcp-install][^uv-python]

#### Option B: Using an Existing conda Installation

Run in a PowerShell session where conda is available, such as Anaconda PowerShell Prompt:

```powershell
conda create -n inkscape-mcp -c conda-forge python=3.14 pip
conda run -n inkscape-mcp python -m pip install 'inkscape-mcp==2.0.0'
conda run --no-capture-output -n inkscape-mcp inkscape_mcp --help
```

The first command creates a dedicated environment. The second installs the server and resolves its Python dependencies within that environment. The third checks the entry point. This example obtains Python from conda-forge. Version availability and dependency compatibility depend on the actual resolution results. Use a new environment rather than installing directly into `base` or another environment. The conda documentation also recommends using pip within an isolated environment.[^conda-environments]

`conda run` uses the specified environment without requiring manual activation. `--no-capture-output` prevents it from capturing subprocess output. Keep this option when connecting the MCP server over standard input and output later.[^conda-run]

### 3.3. Installing the Windows Live-Canvas Component

The live canvas requires the Windows D-Bus daemon, `dbus-daemon.exe`. The selected MCP project supports specifying an existing executable through `INKSCAPE_MCP_DBUS_DAEMON`. MSYS2 is one way to obtain it. The `gdbus.exe` supplied with Inkscape serves a different purpose and cannot replace the daemon.[^mcp-project]

Skip this step if you only need file processing and exports. For the live-canvas workflow below, choose one of these three approaches and use the actual path in the registration command in the next section.

#### Option 1: Downloading and Extracting the Official Package

To minimize additional software installation, you can obtain the executable from an official MSYS2 package without first installing the MSYS2 environment:

1. Open the [MSYS2 dbus package page](https://packages.msys2.org/packages/mingw-w64-x86_64-dbus) and download the binary package whose filename ends in `.pkg.tar.zst`. The `mingw-w64-x86_64` package targets Windows x64. Check compatibility separately for other architectures.[^dbus-package]
2. Extract it through the graphical interface of an archive tool with ZSTD support, such as a recent version of 7-Zip. If this produces a `.tar` file first, extract that layer as well. 7-Zip has supported `.zst` extraction since version 24.01. Use a currently maintained version.[^sevenzip-history]
3. Keep the contents in a fixed directory, initially retaining the full directory structure. Do not extract only the EXE or place the files directly in the Inkscape installation directory and overwrite existing files.
4. Find `dbus-daemon.exe` in the extracted `mingw64/bin` directory and note its full path. The package page's file list documents this location.[^dbus-package]

For example, if the extracted contents are stored under `C:\Tools\dbus`, the actual path might be:

```text
C:\Tools\dbus\mingw64\bin\dbus-daemon.exe
```

Use the actual extraction result. In the next section, set `INKSCAPE_MCP_DBUS_DAEMON` to this path rather than copying the default MSYS2 installation path.

This approach is based on the official package contents and the MCP server's executable-path configuration. Integration of the extracted package with the live canvas has not been tested for this article. If library dependencies or startup errors occur, review the diagnostics first and use the MSYS2 installation approach below if needed. Do not download substitute EXEs or Dynamic-Link Libraries (DLLs) from unknown websites.

#### Option 2: Reusing an Existing dbus-daemon.exe

If another installed application already provides a Windows `dbus-daemon.exe`, you can try reusing it. The MCP project allows an existing executable to be specified through an environment variable, avoiding another installation for the same purpose.[^mcp-project]

Use File Explorer to confirm that the file comes from a trusted software installation directory. Note its full path and set `INKSCAPE_MCP_DBUS_DAEMON` accordingly. Keep the executable and its accompanying files in place. Do not arbitrarily move, delete, or overwrite its dependencies.

The presence of a file does not establish compatibility. After configuration, have Codex run server diagnostics and check the live connection to confirm that the executable starts and canvas operations work. If diagnostics cannot find `gdbus.exe`, the project also provides `INKSCAPE_MCP_GDBUS` to specify its location. Follow the actual diagnostic results.[^mcp-project]

#### Option 3: Installing Through MSYS2

If you prefer package-managed installation and maintenance, or the first two approaches encounter dependency issues, follow the graphical installation wizard on the [MSYS2 website](https://www.msys2.org/) and complete the updates described there. Open an MSYS2 terminal from the Start menu and run:[^msys2][^mcp-project]

```bash
pacman -S mingw-w64-x86_64-dbus
```

Run this command in the MSYS2 terminal, not PowerShell. After installation, check the default location in File Explorer:[^mcp-project]

```text
C:\msys64\mingw64\bin\dbus-daemon.exe
```

If MSYS2 is installed elsewhere, change the configuration below accordingly. MSYS2 is used here to obtain the required component. It does not move the drawing workflow to Linux or WSL.

### 3.4. Registering the Server with Codex

Return to PowerShell and register the server using the environment approach you selected. Choose one of the two launch commands. The following uses uv. Adjust executable paths for your machine. Use the `dbus-daemon.exe` path obtained in Section 3.3. The MSYS2 path in this command is only an example:

```powershell
codex mcp add inkscape --env 'INKSCAPE_BIN=C:\Program Files\Inkscape\bin\inkscape.exe' --env 'INKSCAPE_MCP_DBUS_DAEMON=C:\msys64\mingw64\bin\dbus-daemon.exe' -- uvx --python 3.14 --from 'inkscape-mcp==2.0.0' inkscape_mcp
codex mcp list
```

These commands use Codex's official registration syntax to pass the executable-path settings documented by the project to the local server. `inkscape` is a custom server name. For file mode only, omit the entire `--env 'INKSCAPE_MCP_DBUS_DAEMON=...'` argument.[^codex-mcp][^mcp-install][^mcp-project]

For conda, use the following commands in a PowerShell session where conda is available:

```powershell
$condaExe = Join-Path (conda info --base) 'Scripts\conda.exe'
codex mcp add inkscape --env 'INKSCAPE_BIN=C:\Program Files\Inkscape\bin\inkscape.exe' --env 'INKSCAPE_MCP_DBUS_DAEMON=C:\msys64\mingw64\bin\dbus-daemon.exe' -- $condaExe run --no-capture-output -n inkscape-mcp inkscape_mcp
codex mcp list
```

`$condaExe` obtains the full path to `conda.exe` using the common Windows directory structure for Anaconda or Miniconda. This prevents Codex from depending on an environment activated in another terminal. If the executable is not at that location, replace the path. This approach starts the `inkscape-mcp` environment prepared earlier and does not invoke uv.[^codex-mcp][^conda-run]

If you previously registered a uv server with the same name, run `codex mcp remove inkscape` before registering the conda approach. You do not need to delete the existing conda environment or reinstall Inkscape to switch approaches.

A server appearing in the list means its configuration has been registered. The actual connection still needs to be checked in the next step. Codex launches the server within its session, so you do not need a separate terminal to keep it running.

If the first startup times out while downloading dependencies, first confirm that the entry-point check for your approach (`uvx ... --help` or `conda run ... --help`) completes. Then restart Codex. If necessary, open `.codex/config.toml` in your user directory with a text editor and add the following line to the existing `[mcp_servers.inkscape]` table. Do not create a duplicate table:[^codex-mcp]

```toml
startup_timeout_sec = 120
```

## 4. Preparing a Drawing and Starting Codex

### 4.1. Creating Folders and a Blank Original in the GUI

Create a `diagram-project` folder in a location of your choice, then create two subfolders, `source` and `exports`:

- `source` holds Inkscape originals and revised copies.
- `exports` holds previews and final publication files.

Open Inkscape, set the page size under **File → Document Properties**, and use **File → Save As** to save a blank Inkscape SVG, such as `source/window-draft.svg`. You can then close it. The MCP server will open it in its managed window later. Inkscape SVG retains application-specific editing information.[^inkscape-save]

### 4.2. Starting Codex in the Project Directory

Navigate to `diagram-project` in File Explorer, click the address bar, type `codex`, and press Enter to start Codex CLI in that directory.

Inside the session, enter:

```text
/mcp
```

Check whether the `inkscape` server is connected and provides the relevant tools. `/mcp` is a command inside a Codex session, not a standalone program to run in PowerShell.[^codex-mcp]

### 4.3. Checking the Tools

Provide the full path to `window-draft.svg` and send Codex this request:

```text
First check the inkscape MCP connection and available tools without changing the drawing.
Call diagnostics on inkscape_system to confirm the Inkscape path and runtime status.
Read the drawing workflow guide provided by the server.
Use open_file on inkscape_live to open the full path to window-draft.svg that I provided.
Then call ping to check the live connection and report the current document and window.
If an extension requires a restart, explain the steps first.
If the live canvas is unavailable, report the cause before proceeding.
Do not silently switch to hand-writing the entire SVG.
```

The project provides diagnostics, live-connection checks, and a drawing-workflow resource. Use the actual results from your machine to determine whether the paths are correct, the bridge is ready, or an extension requires a restart. If an extension was installed for the first time, close the relevant windows and reconnect as instructed by the server. An “installation successful” message alone does not establish that live mode works.[^mcp-install][^mcp-tools][^mcp-workflow]

After opening the file, view and edit it in the server-managed window. Do not edit the same file simultaneously in another window.[^mcp-project]

## 5. Drawing and Exporting Through Inkscape with Codex

### 5.1. Describing a Concrete Diagram

The example uses a sliding window to construct prediction samples. From `[2, 4, 6, 8, 10]`, take three consecutive values as the input and the next value as the target. This is a simplified example of pairing a historical segment with a subsequent target.[^time-windows]

In a Codex session with MCP connected, send:

```text
Use inkscape MCP to draw a four-step diagram in the blank original opened earlier.
First confirm the current document path and page to avoid changing another drawing.

The sequence is [2, 4, 6, 8, 10]. Each sample uses three values to predict the next one.
a. Show the full sequence.
b. Enclose [2, 4, 6] in blue and highlight the target 8 in orange.
c. Move the window one position to the right, enclose [4, 6, 8] in blue,
   and highlight the target 10 in orange.
d. Summarize both samples, showing the input-to-target correspondence.

Describe the layout and reading order before drawing with the tools.
Prefer placing basic objects, then use Inkscape to duplicate, align, distribute, and group them.
Do not replace tool operations with a single hand-written, complex SVG.
You may use the server's insertion or extension interfaces to create text and object fragments,
but leave subsequent layout, previews, saving, and exports to Inkscape.

Keep the number cells in b and c at the same positions, sizes, and orientation.
Blue represents the current input, orange the current target; mute the other elements.
Limit text to step labels, values, short labels, and necessary legends.
Group by step and component, use stable unique IDs, and keep text editable.

Save the original through Inkscape, export a PNG preview, and actually inspect it.
Check occlusion, arrows, fonts, whitespace, and value correspondence.
Report the tools called, saved paths, and checks that could not be completed.
```

This separates drawing through tools from merely returning code in a chat. The server's drawing guide likewise recommends organizing basic objects first, then using Inkscape for alignment, distribution, and Boolean operations, followed by inspection of a rasterized preview. Not every object must be created with mouse clicks. The important point is that Inkscape participates in actual editing and rendering, rather than merely opening a file at the end.[^mcp-workflow]

![A length-three sliding window over 2, 4, 6, 8, 10 produces input 2, 4, 6 with target 8 and input 4, 6, 8 with target 10](/assets/img/posts/02000002/02000002-002.svg)

_**Figure 2. Constructing prediction samples with a sliding window.** **a.** The source sequence. **b.** The first window. **c.** The window shifted one position to the right. **d.** The two input–target pairs. Blue outlines indicate input windows, orange cells indicate the next target value, and gray cells are not part of the current sample. The diagram shows sample construction only, not completed model training or prediction._

### 5.2. Asking Inkscape to Export Directly

Readers do not need to copy another long set of export commands. After confirming the original, send Codex:

```text
First save the current drawing through Inkscape, retaining text and groups.
Do not convert text to paths.
Use Inkscape MCP to list the available export formats, then export:
1. exports/window-preview.png: page area, white background, 1600 pixels wide.
2. exports/window-final.pdf: retain the page size.

Use parameters actually supported by the server. Do not guess tool fields.
If the MCP tool lacks a required export option, invoke the local Inkscape CLI yourself.
Do not ask me to run it manually or use another renderer.

Check that the files exist and open the PNG preview.
If you cannot inspect the PDF's appearance, say so explicitly.
Do not treat file generation as complete validation.
```

The server provides file conversion, format discovery, and live-canvas preview tools. Parameters depend on the current tool interface. If the tool does not expose a required export option, Codex can supplement it through Inkscape's official command-line interface. The user only needs to specify the deliverables.[^mcp-tools][^inkscape-cli]

For a transparent PNG, for example, change the background requirement in your request. After export, check the image in both the website's light and dark themes, rather than only in the editor.

### 5.3. Optional: Keeping Conventions in AGENTS.md

For repeated drawing work, create `AGENTS.md` in the project root with a text editor and save conventions such as these. If the file already exists, merge the new content without overwriting existing instructions. Codex reads project instructions.[^codex-agents]

```text
Prefer inkscape MCP for drawing, editing, saving, and exporting through Inkscape.
Before starting, confirm the current document and connection, and read the tool's workflow guide.
Do not default to hand-writing an entire SVG or guess nonexistent tool parameters.
Keep originals in source and publication files in exports, within the project directory.
Group by step and component, keeping editable text and stable object IDs.
After manual edits, reread the document and selection before making local changes.
Save a separate revision before changes. Do not overwrite unconfirmed manual work.
Inspect exports and report honestly any steps that could not be performed or viewed.
```

Restart the Codex session afterward so the new session reads these conventions. For a simple one-off drawing, you can put the requirements directly in the conversation without creating another file.[^codex-agents]

## 6. Manual Adjustments in Inkscape, Followed by Codex

### 6.1. Making Manual Adjustments in the GUI

Wait until Codex finishes its current operations, then inspect the drawing in the server-managed Inkscape window:

1. Use **File → Save As** to create a manual-editing copy, such as `source/window-edited.svg`.
2. Double-click to enter groups and check that number cells, arrows, and text can be selected individually.
3. Use the Text tool to change short labels, and adjust spacing, line weights, and colors.
4. Check fonts, legends, and reading order at the intended output size.
5. Save before asking Codex to continue. Do not edit the same object simultaneously.

Inkscape supports entering nested groups to modify their objects. Keep the working original in Inkscape SVG format. Do not remove groups and editing information prematurely for publication.[^inkscape-groups][^inkscape-save]

![After the author saves the SVG, Codex rereads the document path, selection, and groups, then changes only the second sample's arrow while preserving the input cells and target](/assets/img/posts/02000002/02000002-003.svg)

_**Figure 3. Handoff between manual editing and local changes by Codex.** **a.** The author adjusts and saves the arrow for the second sample in Figure 2d. **b.** Codex rereads the current document, selection, and groups, then saves a separate revision. **c.** Only the selected arrow changes. Inputs and the target stay unchanged, and the gray dashed arrow marks its previous position._

### 6.2. Asking Codex to Continue with a Local Change

Select the objects you want to adjust in Inkscape, then send:

```text
I have saved my manual changes in Inkscape and selected the relevant objects in step d.
First use the live tools to read the current document path, selection, and object structure.
Confirm that this is the manually edited file.
Save a separate revision, then adjust only the alignment of these two target values.
Preserve the layout, colors, text, and groups in the other steps.
Do not regenerate the entire drawing.
Save, export a preview, inspect it, and explain which objects actually changed.
```

Selection access and local editing are part of this project's live-canvas workflow. Whether they work depends on the local connection and actual tool results. If only file mode is available, save and close the drawing first, let Codex process a copy on disk, and reopen it afterward. File processing and the live canvas are distinct workflows.[^mcp-project][^mcp-tools]

## 7. Common Problems and Limitations

### The Server Is Registered, but Tools Are Unavailable

First run `codex mcp list` in PowerShell to check the configuration, then enter `/mcp` inside Codex to check the actual connection. For startup timeouts, let the server's dependencies finish downloading first. If the uv approach cannot find `uvx`, reopen the terminal or configure the full executable path. For conda, check the registered `conda.exe` path and the existence of the `inkscape-mcp` environment, and retain `--no-capture-output`.[^codex-mcp]

If `codex` starts successfully but `codex.cmd` is not found, use `codex` as shown in this article. That is a missing command entry point, not an MCP connection failure. Not every installation provides `codex.cmd`, so it should not be the universal command form. A `.ps1` execution-policy error is a different issue from a missing command. Use a corresponding `.cmd` entry point only after confirming that it exists locally. Do not relax system script-execution policies solely for this purpose.

### Exports Work, but the Visible Canvas Cannot Be Edited

Check that the `dbus-daemon` required for live mode is installed and that the server opened the drawing through `open_file`. A separate Inkscape window launched manually on Windows should not be treated as connected. Ask Codex to report diagnostics before attempting arbitrary operations.[^mcp-project][^mcp-troubleshooting]

### Manual Changes Are Missing from the Export

Confirm that the changes were saved, then check the exported document path. The live document may have been saved under a new name while the export still points to the old file. Ask Codex to reread the current document and verify the relationship between the original and the exported file.

### The Image Displays but Is Difficult to Edit

Check whether text has been converted to paths, the whole drawing is only an embedded image, or objects lack useful grouping. An SVG can contain vector objects, text, and embedded images together. The extension alone does not establish editability. Retain an original with unoutlined text and editable groups.[^svg-structure]

### Permissions and Third-Party Services

The MCP server is a third-party program running locally. Review its file access, network behavior, and dependencies separately. Telling Codex to “modify only the project directory” is a working convention, not proof of enforced server isolation. Start with a test directory and nonsensitive content. Successful installation or local-tool access does not mean a security audit has been completed.

Evaluate Codex permission prompts according to the actual command and access scope. Drawing does not require disabling all sandbox restrictions. Saving an SVG locally also does not imply that model inference and data processing happen entirely on your machine.[^codex-windows]

## Validation Notes

This revision is based on Codex's official MCP documentation, the selected server's installation and tool documentation, and its PyPI release page. The MCP installation commands combine the project's launch instructions with Codex's registration syntax. Neither the uv nor conda dependency-installation and server-launch approach has been executed end to end in the environment used to write this article. Windows live-canvas integration has not been completed either. These configurations should not be treated as successfully tested setups.

Earlier testing with Inkscape 1.4.4 on Windows verified command-line exports of an independent SVG to PNG and PDF. The PNG was viewed, while the PDF was checked only for file generation and its header. This confirms that the local export interface works. It does not replace verification of the MCP connection, live editing, or the complete example. Recheck interfaces and dependencies when the server version changes.

## Summary

The recommended workflow is to install Inkscape and Codex CLI, connect Inkscape MCP, and let Codex use the tools for drawing, editing, previewing, and exporting. You inspect and adjust the result in Inkscape, after which Codex reads the current document and selection before continuing with local changes.

Commands are mainly used for installation, configuration, and starting Codex. Folder creation, opening drawings, and manual editing use the graphical interface. Codex and Inkscape handle the actual drawing and export operations. Keep editable originals and revised copies at each stage so that work can be continued or rolled back.

## References

The following sources include official documentation, documentation for the selected community server, and the SVG specification. The community server is not an official Inkscape or OpenAI product. Check commands against local paths, the versions in use, and the actual tool interfaces.

[^inkscape-install]: Inkscape: [Installing Inkscape on Windows](https://inkscape-manuals.readthedocs.io/en/latest/installing-on-windows.html).
[^inkscape-cli]: Inkscape: [Using the Command Line](https://wiki.inkscape.org/wiki/Using_the_Command_Line).
[^inkscape-save]: Inkscape: [Saving Your Work](https://inkscape-manuals.readthedocs.io/en/latest/saving.html).
[^inkscape-groups]: Inkscape: [Grouping Objects](https://inkscape-manuals.readthedocs.io/en/latest/grouping.html).
[^node-download]: Node.js: [Download Node.js](https://nodejs.org/en/download).
[^codex-cli]: OpenAI: [Codex CLI](https://developers.openai.com/codex/cli/).
[^codex-windows]: OpenAI: [Windows sandbox](https://developers.openai.com/codex/windows/).
[^codex-agents]: OpenAI: [Custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md/).
[^codex-mcp]: OpenAI: [Model Context Protocol](https://developers.openai.com/codex/mcp/). See local STDIO server registration, `/mcp`, and startup timeout settings.
[^mcp-project]: aravindev: [Inkscape MCP project documentation](https://github.com/aravindev/inkscape_mcp). See the Windows live bridge and its managed Inkscape instance.
[^mcp-install]: aravindev: [Installation](https://github.com/aravindev/inkscape_mcp/blob/main/docs/INSTALL.md).
[^mcp-release]: aravindev: [inkscape-mcp 2.0.0](https://pypi.org/project/inkscape-mcp/2.0.0/), the package version pinned in this article.
[^mcp-tools]: aravindev: [Available tools](https://github.com/aravindev/inkscape_mcp/blob/main/docs/TOOLS.md).
[^mcp-workflow]: aravindev: [MCP workflow reference](https://github.com/aravindev/inkscape_mcp/blob/main/src/inkscape_mcp/reference/mcp-workflow.md).
[^mcp-troubleshooting]: aravindev: [Troubleshooting](https://github.com/aravindev/inkscape_mcp/blob/main/docs/TROUBLESHOOTING.md).
[^uv-install]: Astral: [Installing uv](https://docs.astral.sh/uv/getting-started/installation/). See WinGet.
[^uv-tools]: Astral: [Using tools](https://docs.astral.sh/uv/guides/tools/). See `uvx` and isolated tool environments.
[^conda-environments]: conda: [Managing environments](https://docs.conda.io/projects/conda/en/stable/user-guide/tasks/manage-environments.html). See environment creation and “Using pip in an environment.”
[^conda-run]: conda: [conda run](https://docs.conda.io/projects/conda/en/stable/commands/run.html). See running commands in a specified environment and `--no-capture-output`.
[^uv-python]: Astral: [Installing Python](https://docs.astral.sh/uv/guides/install-python/).
[^dbus-package]: MSYS2: [mingw-w64-x86_64-dbus](https://packages.msys2.org/packages/mingw-w64-x86_64-dbus). See the binary-package download and file list.
[^sevenzip-history]: 7-Zip: [History](https://www.7-zip.org/history.txt). See ZSTD extraction support in version 24.01.
[^msys2]: MSYS2: [Getting Started](https://www.msys2.org/).
[^svg-structure]: W3C: [Scalable Vector Graphics (SVG) 2 — Introduction](https://www.w3.org/TR/SVG/intro.html).
[^time-windows]: TensorFlow: [Time series forecasting](https://www.tensorflow.org/tutorials/structured_data/time_series). See “Data windowing.”
