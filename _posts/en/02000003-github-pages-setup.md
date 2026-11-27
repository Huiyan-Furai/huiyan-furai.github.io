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

> [Image placeholder 01: Draw a flowchart showing local editing → committing to a GitHub repository → Actions build → Pages deployment → reader access. Distinguish source files from build output and show local preview as a separate checking step.]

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

For a website combining professional study notes and personal content, I would start with Chirpy and use categories and tags to distinguish topics. I would prioritize documentation-oriented or academic starters only if a structured knowledge base or academic presentation became the main goal.

> [Image placeholder 02: Place screenshots of the four official demo sites' homepages or navigation structures side by side. Highlight the post timeline, portfolio links, chapter navigation, and academic information areas. Attribute screenshots when adding them and check the projects' license requirements.]

Before choosing, check four things: whether the official demo suits your reading preferences, whether you can follow the installation documentation, whether the deployment workflow suits your needs, and whether you can continue upgrading after customization. Retain any license and copyright notices required by the template.

## 4. Choose the Website Address

GitHub Pages primarily distinguishes user or organization sites from project sites. For the example account `yourname`, the default addresses are as follows. Replace `yourname` with your actual account name.[^pages]

| Type | Example repository name | Default address |
| --- | --- | --- |
| User site | `yourname.github.io` | `https://yourname.github.io/` |
| Project site | `personal-notes` | `https://yourname.github.io/personal-notes/` |

For a long-term personal website, I suggest starting with a user site because the address is simpler. Choose a project site if you already have a user site or want a separate site for a particular project.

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

### 6.1. Select the Publishing Source

Open the repository's `Settings → Pages`. Under `Build and deployment`, set `Source` to `GitHub Actions`. When using Chirpy Starter, inspect its included deployment workflow and current official instructions first rather than creating another workflow that does the same job.[^pages-source][^chirpy-starter]

An Actions workflow typically checks out the repository, installs dependencies, builds and checks the site, uploads the build output, and deploys it. Exact filenames, dependency versions, and trigger branches depend on the current Starter.[^pages-source]

> [Image placeholder 03: Show the Source selection in the repository's Pages settings and the result of an Actions run. Label the build and deployment stages. Hide private repositories, email addresses, tokens, and other sensitive information in the screenshots.]

### 6.2. Commit and Push the Source Files

Return to GitHub Desktop and review the changed files. Select only the posts, images, and configuration ready for publication, enter a commit message, commit, and click `Push origin`. For example, one commit can add the first post, while another changes the avatar. Separate changes make problems easier to locate.[^desktop][^git]

Do not commit Ruby dependency directories, caches, temporary files, passwords, or access tokens to a public repository. In this Actions approach, the workflow uploads the build output, so there is no need to commit `_site/` manually.[^pages-source]

### 6.3. Verify the Live Website

Open the Actions page, find the run associated with the push, and confirm that both the build and deployment stages succeeded. Then visit the address shown in the Pages settings.[^pages-source]

Use a concrete check: open the first post you just published, return to the homepage from it, and confirm that the title, text, and navigation reflect the new version. For a project site, also confirm that links retain the project subpath.

Once the first deployment works, routine updates follow this sequence:

```text
Edit posts or images → preview and build locally → commit → push → verify deployment and live pages
```

The setup steps and example configuration in this article are based on official documentation. They should not be treated as fully reproduced on every operating system and template version. Checking this article's local rendering is a different validation scope from creating a repository, pushing remotely, and publishing through a real GitHub account.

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
