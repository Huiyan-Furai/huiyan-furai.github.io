---
lang: en
translation_key: "02000003"
title: Building a Personal Website with GitHub Pages
date: 2026-11-24 00:00:00 +0800
categories: [Study Notes, Website Setup]
tags: [GitHub Pages, Jekyll, Chirpy, GitHub Actions, Personal Website]
description: A guide to choosing tools and templates, previewing a site locally, organizing posts, deploying with GitHub Actions, and troubleshooting common issues, using Chirpy Starter as an example.
toc: true
math: false
---

GitHub Pages is GitHub's static website hosting service. It publishes web files from a repository as an accessible website and is suitable for personal blogs, study notes, project introductions, and documentation. With a static site generator (SSG), you can write content in Markdown and let the generator produce the pages instead of creating each web page individually.[^pages][^pages-jekyll]

This article explains the roles of the tools, compares several templates, and then uses Chirpy Starter to walk through the process from creating a repository to publishing a website. The example is a personal blog built with Jekyll and deployed through GitHub Actions.

## 1. How a Website Is Built and Published

### 1.1. Content, Templates, and Hosting

The process has four stages:

```text
Markdown posts, images, and site configuration
                    ↓
Jekyll reads the content and applies Chirpy's page layouts
                    ↓
Static web pages are generated
                    ↓
GitHub Pages hosts the files for readers to access in a browser
```

Jekyll is the static site generator that converts source files into a website. Chirpy is the theme that provides page layouts, styling, and related features. GitHub Pages hosts the generated files. Each handles a different part of the process.[^pages-jekyll][^chirpy-starter]

For example, after you change a post's title, rebuilding updates the post page and related pages that reference the title. Readers access the generated web pages, not the Markdown source in the repository.

Here, “static” means that the published files are generated at build time. It does not mean that pages can only display text. Browser scripts can still provide search, theme switching, and other interactions. Features that require a continuously running server program, account storage, or database writes need a separate backend. Pages is not a general-purpose application server.[^pages]

![Local preview and publishing workflow: Jekyll and Chirpy render local source files for browser preview; local commits are pushed to a GitHub repository, built and checked by Actions, and deployed to GitHub Pages for readers](/assets/img/posts/02000003/02000003-001.svg)

_**Figure 1. Local preview and website publishing.** **a.** Jekyll and Chirpy render local source files for checking in a local browser. **b.** After the source files are committed and pushed, Actions reads the repository, builds and checks the site, uploads the static site artifact, and deploys it to Pages. Blue indicates source files, and green indicates generated output and hosting. Neither local preview nor a local commit alone updates the live website. The browsers are schematic illustrations, not screenshots._

### 1.2. Git and GitHub Are Different

Git is a distributed version control system (DVCS) that records file changes. GitHub is a platform for hosting repositories. A commit saves a set of changes locally, while a push sends those commits to the remote repository.[^git][^desktop]

For example, after you correct a formula in a post and commit the change, your local history records it, but the live website has not changed yet. Readers see the new version only after you push to GitHub and deployment finishes. Keep editing, checking, committing, pushing, and confirming deployment as distinct steps in routine maintenance.

## 2. Tools to Prepare

The following tools are required or optional for the Jekyll approach. Other generators have different dependencies, so do not apply one template's installation checklist to every website.

| Tool | Purpose | Example use |
| --- | --- | --- |
| GitHub account and browser | Create a repository, configure Pages, and check Actions | Select the publishing method in repository settings and inspect build results on the Actions page[^pages-source] |
| Git | Version control and synchronization | Clone the repository, review changes, commit posts, and push them[^git] |
| GitHub Desktop, optional | Operate Git through a graphical interface | Select changed files, enter a commit message, and click Push origin. This is useful if you prefer not to enter Git commands frequently[^desktop] |
| Visual Studio Code (VS Code) | Edit Markdown, configuration, and code | Use the article outline and built-in Markdown preview to check basic structure[^vscode] |
| Ruby | Run Jekyll and its dependencies | Install a version compatible with the template and keep it aligned with the deployment workflow where possible[^local-test] |
| Bundler | Manage Ruby dependencies | Install dependencies from `Gemfile` and run the project's Jekyll through `bundle exec`[^local-test] |
| Docker and Dev Containers, optional | Provide an isolated development environment | Install dependencies and preview the site inside a container rather than mixing container and host Ruby environments[^chirpy-start] |

I suggest starting with **VS Code for editing and GitHub Desktop for committing and pushing**, keeping terminal commands to the few needed for dependency installation, preview, and builds. Once the workflow is familiar, decide whether to switch to the Git command line.

VS Code's Markdown preview is useful for checking headings, lists, tables, and code blocks, but it does not fully reproduce the Jekyll theme's layout. Check the final table of contents, navigation, and page styling in the local website.[^vscode][^local-test]

### Environment Choices on Windows

Windows users can consider a development container, or Dev Container. This requires Docker and the VS Code Dev Containers extension. Dependencies and commands run inside the container. Before choosing this approach, check the container configuration provided by the current Starter and its official requirements.[^chirpy-start]

For a native Windows environment, follow Jekyll's Windows instructions to install RubyInstaller's Ruby+Devkit and complete the development toolchain installation through `ridk install`. Jekyll also states that Windows is not an officially supported platform, so native extension and system library issues may require separate troubleshooting.[^jekyll-windows]

Choose one approach. For example, if you use a container, run `bundle install` in its terminal rather than installing one set of dependencies on the host and calling another inside the container. The commands below assume that Ruby and Bundler are available in your terminal.

When using a ready-made theme through Starter, install dependencies according to Starter's documentation first. If you intend to modify the theme source directly and rebuild frontend assets, check whether additional tools such as Node.js are required. There is no need to install every development dependency at the outset.[^chirpy-start]

## 3. Recommended Templates

Choose a template to match how your content is organized before considering colors and decoration. Blogs publish posts over time, documentation organizes pages by topic, and academic websites emphasize research, projects, and scholarly work.

| Template or starter project | Suitable content | Considerations |
| --- | --- | --- |
| [Chirpy Starter](https://github.com/cotes2020/chirpy-starter) | Personal blogs and technical notes centered on regular writing | Provides the starter files and deployment workflow for a Chirpy website, making it suitable for starting with content. This article uses this approach[^chirpy-starter] |
| [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/) | Sites combining a blog, personal introduction, and portfolio | Provides a configurable two-column layout. It suits sites combining different page formats. I suggest reviewing example pages before choosing a structure[^minimal-mistakes] |
| [Just the Docs](https://just-the-docs.com/) | Course notes, knowledge handbooks, and project documentation | Emphasizes documentation navigation and search. Consider it when readers should work through chapters rather than browse by publication date[^just-docs] |
| [al-folio](https://github.com/alshedivat/al-folio) | Personal sites centered on research experience and academic content | Positioned as an academic website starter. Consider it when you have clear research presentation needs rather than reserving many sections for content that does not yet exist[^al-folio] |

These suitability suggestions are judgments based on each project's positioning, not rankings of features or quality. Their configuration and deployment methods differ. Changing the theme name alone does not complete a migration.

More themes can be found in [GitHub's jekyll-theme topic directory](https://github.com/topics/jekyll-theme). It collects repositories carrying that topic and serves as a discovery starting point, not a certification of GitHub Pages compatibility or quality. Check each project's demo, installation documentation, maintenance status, and deployment method before choosing.

For a website combining professional study notes and personal content, I would start with Chirpy and use categories and tags to distinguish topics. I would prioritize documentation-oriented or academic starters only if a structured knowledge base or academic presentation became the main goal.

![Screenshots of four official Jekyll theme demo sites: a shows Chirpy's post list and sidebar, b shows the Minimal Mistakes introduction and example navigation, c shows Just the Docs chapter navigation and documentation, and d shows the al-folio profile and academic navigation](/assets/img/posts/02000003/02000003-002.png)

_**Figure 2. Interface examples of four Jekyll themes.** **a.** Chirpy's post list and category links. **b.** The Minimal Mistakes introduction homepage and example navigation. **c.** Just the Docs chapter navigation, search, and documentation. **d.** The al-folio profile and academic navigation._

Screenshot sources: [Chirpy](https://chirpy.cotes.page/), [Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/), [Just the Docs](https://just-the-docs.com/), and [al-folio](https://alshedivat.github.io/al-folio/). Page designs, text, and images belong to the respective projects and their original authors.

Before choosing, check four things: whether the official demo suits your reading preferences, whether you can follow the installation documentation, whether the deployment workflow suits your needs, and whether you can continue upgrading after customization. Retain any license and copyright notices required by the template.

## 4. Choose the Website Address

GitHub Pages primarily distinguishes user or organization sites from project sites. For the example account `yourname`, the default addresses are as follows. Replace `yourname` with your actual account name.[^pages]

| Type | Example repository name | Default address |
| --- | --- | --- |
| User site | `yourname.github.io` | `https://yourname.github.io/` |
| Project site | `personal-notes` | `https://yourname.github.io/personal-notes/` |

For a long-term personal website, I suggest starting with a user site because the address is simpler. Choose a project site if you already have a user site or want a separate site for a particular project.

The default `github.io` address is determined by the repository owner, which can be a personal account or an organization. For example, to use `https://huiyan-furai.github.io`, create the `huiyan-furai.github.io` repository under a `Huiyan-Furai` account or organization you control. Creating a repository with that name under another account, or only changing `_config.yml`, does not give you that root address. If the owner's name contains uppercase letters, use lowercase for the site repository name. See [GitHub's instructions for creating a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

In Jekyll, `url` specifies the domain portion, while `baseurl` specifies the subpath where the site is deployed. These represent different parts of a Uniform Resource Locator (URL).[^jekyll-config]

Example configuration for a user site:

```yaml
url: "https://yourname.github.io"
baseurl: ""
```

Configuration for a project site under the same account:

```yaml
url: "https://yourname.github.io"
baseurl: "/personal-notes"
```

For example, an image on the project site needs a path beginning with `/personal-notes/assets/…`. If the generated address starts with `/assets/…` instead, the browser requests a location outside the site's subpath. When troubleshooting, inspect the generated path rather than merely confirming that the local file exists. Do not put the project name in both `url` and `baseurl`, which would duplicate the path.[^jekyll-config]

## 5. Create a Website with Chirpy Starter

### 5.1. Create Your Repository from the Template

Open the Chirpy Starter repository linked above, select `Use this template`, and then select `Create a new repository`. Name the repository according to the address chosen in the previous section. This article uses a public repository, so first confirm that your posts, images, and configuration are suitable for public access. Consult the current Pages documentation for supported configurations and private repository requirements.[^chirpy-start][^pages]

Starter provides the website's initial files, while the theme itself is included as a dependency. Forking the full theme repository is an option for deeper changes to theme source, but it leaves more internal theme files to handle during upgrades. If writing posts is the main goal, I recommend Starter.[^chirpy-starter][^chirpy-start]

After creating the repository, sign in to GitHub Desktop, select `File → Clone repository`, find your repository, and clone it locally. Open that folder in VS Code. Run the following commands from the repository root, which contains `Gemfile` and `_config.yml`.[^desktop]

### 5.2. Install Dependencies and Check the Environment

A simple analogy is that **Ruby is like Python, and Bundler's `bundle install` is like `pip install -r requirements.txt`.**[^ruby-basics][^pip]

If the default RubyGems source is slow to access, you can follow the Tsinghua mirror instructions to switch the download source used by `gem` before installing Bundler:[^tuna-rubygems]

```powershell
gem sources --add https://mirrors.tuna.tsinghua.edu.cn/rubygems/ --remove https://rubygems.org/
gem sources -l
```

The second command lists the current sources. Check that the Tsinghua mirror address is included. This changes the current user's RubyGems source settings. It does not install Ruby itself or change the GitHub repository address.

If Bundler is not installed, run the following in a terminal where Ruby is available:

```powershell
gem install bundler
```

Then check that the tools can be called:

```powershell
ruby --version
bundle --version
```

These commands should display the Ruby and Bundler versions. If a command cannot be found, check the installation and terminal environment before continuing with the build commands. GitHub recommends using Bundler to manage and run Jekyll.[^local-test]

`gem` and Bundler manage their source settings separately. After installing Bundler, run the following if you also want `bundle install` to use the Tsinghua mirror:[^tuna-rubygems]

```powershell
bundle config set --global mirror.https://rubygems.org https://mirrors.tuna.tsinghua.edu.cn/rubygems
```

`--global` applies the setting to the current user. You do not need to change the official source address in the project's `Gemfile`, and this does not automatically change the GitHub Actions environment. This article provides the configuration commands only. It has not changed your sources or tested the mirror's download speed.

Run the following from the repository root:

```powershell
bundle install
bundle exec jekyll --version
```

`bundle install` reads and installs the project's dependencies. The second command should report the Jekyll version used by the project. The exact version depends on the template and dependency constraints. Do not force an upgrade or downgrade merely to match a tutorial's version numbers.[^local-test]

When this article was edited, its repository used Ruby 3.4.13, Jekyll 4.4.1, and Chirpy 7.6.0. These are locally checked versions, not requirements for every other template. The deployment environment also needs to be consistent with the repository's workflow configuration.

### 5.3. Edit the Basic Configuration

Find and edit the existing fields in `_config.yml` rather than repeatedly appending duplicate keys. The following is a configuration fragment for a user site, not a complete configuration file:

```yaml
title: "My Personal Website"
tagline: "Study notes and personal records"
lang: "zh-CN"
timezone: "Asia/Shanghai"
url: "https://yourname.github.io"
baseurl: ""
```

These settings use YAML (YAML Ain't Markup Language), which expresses data through keys, values, and indentation. In the example, `title` is the website title, `tagline` is a short description, `lang` specifies the language, and `timezone` specifies the time zone. Use spaces for indentation rather than mixing in tabs.[^jekyll-config][^chirpy-start]

Configure the avatar, social accounts, and contact links in the locations provided by the theme. Some themes include sample profiles. Check each item before publishing so that the template author's introduction or example links do not appear as your own.

### 5.4. Start the Local Preview

Run:

```powershell
bundle exec jekyll serve
```

On success, the terminal reports a local address, usually `http://127.0.0.1:4000/`. Keep the terminal running and open that address in a browser. For a project site, use the appropriate subpath shown in the terminal. Press `Ctrl+C` to stop the service.[^local-test]

For example, after editing a paragraph, refresh the local page to check its layout. After changing `_config.yml`, stop and restart the preview so that the new configuration is loaded.[^jekyll-config-file]

### 5.5. Add the First Post

Standard Jekyll and Chirpy posts go in `_posts/` and use filenames in the form `YYYY-MM-DD-title.md`. For example, create `_posts/2026-11-24-first-post.md` with the following content.[^jekyll-posts][^chirpy-writing]

```markdown
---
title: "My First Study Note"
date: 2026-11-24 10:00:00 +0800
categories: [Study Notes, Website Setup]
tags: [github-pages, jekyll]
---

This post records how the website was set up.

## What Was Completed

- Created the website repository.
- Configured the website name and address.
- Checked the post layout locally.
```

The section between the first two `---` lines is front matter. It stores metadata such as the title, date, and categories. The main text follows it. In the example, `+0800` records the date in UTC+8, helping avoid differences in how local and deployment environments interpret publication time.[^chirpy-writing]

### 5.6. Check the Build Output

Stop the preview and run the following from the repository root:

```powershell
bundle exec jekyll build
```

A successful build should generate the `_site/` directory. This is build output. Continue editing posts and configuration in the source directories rather than changing generated pages, because the next build will overwrite those changes.[^jekyll-cli][^jekyll-config]

**Generating `_site/` does not mean that the website is running locally on port 4000.** `build` generates files and exits. `serve` starts the local preview service, using port 4000 by default. To check the site in a browser, run `bundle exec jekyll serve` and keep the process running. After you press `Ctrl+C`, the files remain, but that service no longer responds to requests. If a page is still accessible on port 4000, check whether another preview or static file service is running.[^jekyll-cli][^jekyll-config]

If the site has already been built and you only want to view the existing `_site/` without rebuilding, run:

```powershell
bundle exec jekyll serve --skip-initial-build --no-watch
```

This still starts a local service. It simply skips the initial build and disables file watching. After changing source files, you must rebuild the site yourself to see the updates.[^jekyll-config]

Check at least the homepage, About page, post pages, category links, and tag links. Also check narrow-screen layouts, light and dark modes, images, and internal links. For example, code blocks should wrap or scroll horizontally as appropriate, and images should have meaningful alternative text when they cannot be displayed.

If the template provides additional test scripts, run them according to its instructions. A successful local build only confirms that the current environment can generate the files. It does not replace the deployment checks below.

## 6. Publish with GitHub Actions

GitHub Actions is GitHub's workflow automation service. Here, it automatically builds and publishes the website after changes are pushed, avoiding manual uploads of generated files. Pages also supports publishing from a branch, but this article consistently uses the template's Actions workflow.[^pages-source]

### 6.1. Determine the Repository Owner and Remote Repository

If the website is already organized locally, there is no need to create another site from Starter. Upload the existing source files directly to GitHub. For the example target address `https://huiyan-furai.github.io`, the remote repository should be `Huiyan-Furai/huiyan-furai.github.io`, and the signed-in account must have permission to push to it. [GitHub's documentation on adding locally hosted code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) describes this workflow.

If your personal account has a different name and you want to keep it, you can [create an organization named Huiyan-Furai](https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch), provided the name is available, and create the site repository under that organization, managed through your personal account. Confirm name availability and permissions on GitHub. Renaming your personal account is another option, but it affects existing profile information and links. Do not rename it solely to set the website address without evaluating those effects.

For the first upload of a local project, create an **empty repository** on GitHub. If you already created and cloned a repository from Starter, keep using it rather than creating or initializing another one. The following settings apply when the website source files already exist locally and are ready for their first upload. For the interface steps, see GitHub's [repository creation documentation](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository).

1. Sign in to GitHub with a personal account authorized to manage the target organization, then click `+ → New repository` in the upper-right corner.
2. Set `Owner` to the `Huiyan-Furai` organization and `Repository name` to `huiyan-furai.github.io`. An organization site's repository name must match the organization name, with lowercase letters in the repository name. If the owner is still a personal account with another name, entering this repository name alone does not provide the target root address. See the naming requirements in [Creating a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).
3. Fill in `Description` as needed and use the following settings for the remaining options. Interface wording may change, so follow the meaning of the corresponding options.

| Creation option | Setting in this example | Reason |
| --- | --- | --- |
| Visibility | `Public` | This article uses a public site. GitHub Free and the free organization plan require Pages repositories to be public.[^pages] |
| Repository template | `No template` | Upload the existing local website rather than generating another set of files from a template. |
| `Add README` | `Off` | Keep the local `README.md` without generating another one remotely. |
| `Add .gitignore` | `No .gitignore` | Keep the existing local ignore rules without generating another file remotely. |
| `Add license` | `No license` | Keep the existing local `LICENSE` without generating another one remotely. |

GitHub's [documentation on adding locally hosted code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) recommends not initializing the remote repository with a README, `.gitignore`, or license when uploading an existing local project, to avoid introducing remote commits that need merging. Here, `No .gitignore` and `No license` only mean that GitHub does not generate additional files. Retain the local `.gitignore`, `LICENSE`, and original authors' notices and upload them with the source files.

Check the owner, repository name, and options, then click `Create repository`. The new empty repository should display the `Quick setup` page, with the full repository name `Huiyan-Furai/huiyan-furai.github.io`. Select HTTPS for the remote connection described below.

If README files or a commit history already appear after creation, check whether you selected an existing repository or enabled initialization options. If the remote already contains commits, inspect its content and history rather than overwriting it with a force push. At this point, only the remote repository exists. Local commits, pushing, and Pages deployment still remain.

After confirming the owner, set the following in the local `_config.yml`:

```yaml
url: "https://huiyan-furai.github.io"
baseurl: ""
```

Configure the website's display name separately from its hosting identifiers. In this example, the character name and website title use `Huiyan Furai` with a space, the GitHub organization identifier is `Huiyan-Furai`, and the site repository name and default domain are `huiyan-furai.github.io`. You can set `title` and `social.name` to `Huiyan Furai` without changing the default domain.

Here, `url` is only the target address used when generating links. It does not create an account, organization, or remote repository.

### 6.2. Initialize and Commit the Local Files

Run the following commands in PowerShell on Windows, with Git installed and the current directory set to the website root containing `Gemfile` and `_config.yml`. First check:

```powershell
git --version
Test-Path .git
```

If the second command returns `False`, the current directory has no `.git` metadata. For a standalone website directory confirmed not to be inside another Git repository, initialize the `main` branch:

```powershell
git init -b main
```

If it returns `True`, or the website directory is already inside another Git repository, first run `git status` and `git remote -v` to confirm the repository scope, branch, and remote address. Do not initialize it again or change branches blindly. A directory cloned from Starter usually already has Git history.

Set the commit identity. Replace the email below with your own commit email, which can be a GitHub-provided private email address. These commands omit `--global` and configure only the current repository. The commit identity is not a login credential and does not determine the Pages domain. For authentication, see [GitHub's Git setup documentation](https://docs.github.com/en/get-started/git-basics/set-up-git).

```powershell
git config user.name "Huiyan Furai"
git config user.email "replace-with-your-commit-email"
```

Preview the files that would be added to version control:

```powershell
git add --dry-run .
```

Check that `.gitignore` excludes `vendor/`, `_site/`, `.bundle/`, and caches. Review screenshots, personal information, and configuration to ensure they contain no passwords, access tokens, or content you do not intend to publish. Ignore rules do not replace a privacy review. Then stage and inspect the changes:

```powershell
git add .
git status --short
git diff --cached --stat
git diff --cached
```

`git diff --cached` displays staged text changes. Inspect images and other binary files separately, and press `Q` to exit the diff viewer. Once the review is complete, create a commit:

```powershell
git commit -m "Initialize personal website"
```

If a command reports an error, stop and investigate rather than treating the following commands as a fix. When using an existing repository, write a commit message that describes the actual changes instead of reusing the initial commit message.

### 6.3. Connect the Remote Repository and Push for the First Time

Check the existing remotes first:

```powershell
git remote -v
```

Add the following address only if there is no remote named `origin`. The corresponding account or organization repository must already exist, and you must have write access:

```powershell
git remote add origin https://github.com/Huiyan-Furai/huiyan-furai.github.io.git
git remote -v
```

If `origin` already exists, first confirm whether it points to the target repository. After a repository rename, or once you have confirmed that the example address is the intended destination, update the existing remote instead of adding another with the same name:

```powershell
git remote set-url origin https://github.com/Huiyan-Furai/huiyan-furai.github.io.git
git remote -v
```

With `main` as the local branch, push for the first time:

```powershell
git branch --show-current
git push -u origin main
```

Follow the prompts to authenticate with GitHub through a browser or credential manager. For an organization repository, authenticate with a personal account that has the required permissions. Do not use the organization name as a login credential or put a token in the URL. Once the push finishes, the GitHub repository should contain the posts, images, configuration, and deployment files under `.github/workflows/`. This Actions approach does not require committing `_site/` manually because the workflow uploads the build output.[^pages-source]

If the remote already contains commits, the branches differ, or permissions are missing, check the repository and account rather than overwriting with `--force`. GitHub Desktop's commit and `Push origin` operations can perform the same version control steps. There is no need to commit the same changes twice using both tools.[^desktop]

### 6.4. Select the Publishing Source and Check Deployment

Open the repository's `Settings → Pages`. Under `Build and deployment`, set `Source` to `GitHub Actions`. When using Chirpy Starter, inspect its included deployment workflow and current official instructions first rather than creating another workflow that does the same job.[^pages-source][^chirpy-starter]

An Actions workflow typically checks out the repository, installs dependencies, builds and checks the site, uploads the build output, and deploys it. Exact filenames, dependency versions, and trigger branches depend on the current Starter. This repository's `.github/workflows/pages-deploy.yml` runs on pushes to `main` and `master` and also supports manual runs. If the first push fails because Pages was not configured yet, rerun the workflow after completing the settings rather than removing the checks.

![The GitHub repository's Pages settings: Source under Build and deployment is set to GitHub Actions, the live site address appears above, and the most recently used Build and Deploy workflow is listed below](/assets/img/posts/02000003/02000003-008.png)

_**Figure 3. GitHub Pages publishing source and site status.** In the repository settings screenshot supplied by the author, `Source` is set to `GitHub Actions`, the live site address appears above, and the most recently used `Build and Deploy` workflow is listed below. The screenshot does not show the Actions run details. Open the corresponding run to verify the build and deployment stages._

Open the Actions page, find the run associated with this push, and confirm that both the build and deployment stages succeeded. Then visit the address shown in the Pages settings. If a stage fails, inspect that step and its logs. Uploaded files alone do not mean the website has been published.[^pages-source]

Use a concrete check: open the first post you just published, return to the homepage from it, and confirm that the title, text, images, and navigation reflect the new version. For a project site, also confirm that links retain the project subpath.

### 6.5. Subsequent Updates

After the first push has configured the upstream branch, routine updates can use the following commands after reviewing and selecting files:

```powershell
git status --short
git add _posts assets _config.yml
git diff --cached --stat
git diff --cached
git commit -m "Update website content"
git push
```

Adjust the staged paths to match the changes. For example, changes to pages, templates, or data also require selecting the corresponding `_tabs/`, `_includes/`, or `_data/` files. Run the applicable local checks before committing, then check Actions and the live pages after pushing.

The setup steps and example configuration in this article are based on official documentation and should not be treated as fully reproduced on every operating system and template version. During the earlier local checks on Windows, the production build, content naming checks, numbered post checks, and bilingual checks completed. HTMLProofer could not load `libcurl` on this machine, so that check did not complete and full local validation remains incomplete. Those checks did not include initialization, commits, authentication, remote pushing, or live deployment. A successful local build does not establish that the website has been published.

## 7. Common Problems and Maintenance Boundaries

| Symptom | What to check first | Example |
| --- | --- | --- |
| The homepage opens, but images or post links fail | Whether `url`, `baseurl`, and the generated paths agree | A project site's resource address omits `/personal-notes` or includes the prefix twice[^jekyll-config] |
| A new post does not appear | Filename, front matter, publication time, and publication status | A standard Jekyll site uses this website's customized numbered filenames, or the post date is later than the build time[^jekyll-posts][^jekyll-config] |
| Local builds succeed, but Actions fails | Read the failing step's log, then compare Ruby versions and dependencies | The Windows environment works, but dependency platform settings do not match the Linux build environment[^chirpy-start] |
| The website does not update after a push | Whether the pushed branch triggers the workflow and deployment succeeded | The changes were committed to a branch without a configured trigger, or the build failed[^pages-source] |
| Configuration changes do not appear in the preview | Whether Jekyll was restarted | The old preview process is still running after a language or path change[^jekyll-config-file] |

On Windows or another non-Linux system, check the lockfile's platform list if the project commits `Gemfile.lock` but deploys on Linux. For example, if the workflow uses an x86_64 Linux runner and the log reports a missing platform, check whether the following command is needed:[^chirpy-start]

```powershell
bundle lock --add-platform x86_64-linux
```

This is not a universal fix for build errors. If the log identifies an image path or article syntax problem, fix that issue rather than repeatedly changing dependencies.

Two further boundaries matter for maintenance:

- **Public access and privacy.** Do not assume that repository permissions are the same as website access controls. Confirm the access scope in the current Pages settings before publishing. This article uses a public site, so check photos, personal information, and configuration for sensitive content.[^pages-source]
- **Resource size and intended use.** Pages has limits on site size, bandwidth, and builds. Consult the official page for the applicable figures when publishing. For a personal article site, compress images first and avoid accumulating original full-size images, videos, and unrelated downloads. Consider other services if you need an application backend or large-scale file distribution.[^pages-limits]

## 8. Summary

Start by deciding how to organize your content, then choose a template. For regular posts, Chirpy Starter is a reasonable starting point. For chapter-based knowledge, consider Just the Docs. Evaluate Minimal Mistakes for more personal presentation layouts and al-folio for academic presentation.

First complete a small end-to-end workflow: configure your profile, publish a post, add a checked image, and confirm that the website works both locally and online. Add bilingual content, comments, or a custom domain gradually rather than maintaining many features before the content is established.

## References

For the upload and deployment commands, also see GitHub's official documentation on [creating a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [adding locally hosted code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github), [setting up Git](https://docs.github.com/en/get-started/git-basics/set-up-git), and [creating an organization](https://docs.github.com/en/organizations/collaborating-with-groups-in-organizations/creating-a-new-organization-from-scratch).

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
[^tuna-rubygems]: Tsinghua University TUNA Association. [Ruby Gems Mirror Help](https://mirrors.tuna.tsinghua.edu.cn/help/rubygems/)
