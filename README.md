# 个人网站

基于 Chirpy Starter 和 Jekyll Theme Chirpy 7.6 系列搭建。

## Windows 本地预览

```powershell
bundle install
bundle exec jekyll serve
```

浏览器访问终端输出的地址，通常为 `http://127.0.0.1:4000`。
修改 `_config.yml` 后需要重启预览服务。
依赖安装路径通过本地 `.bundle/config` 设置为 `vendor/bundle`，不提交到 Git。
首次安装依赖需要连接 RubyGems；也可以自行配置镜像。

## 内容与配置

- `_config.yml`：主头像、网站名称、简介、语言、时区和社交账号。
- `_data/accounts.yml`：主资料区下方的副账号列表。
- `_tabs/about.md`：个人介绍。
- `_posts/01000001-machine-learning-overview.md`：文章，以8位编号和2～3个英文主题词命名，顶部填写标题、日期、分类、标签、语言及带引号的文章编号`translation_key`。
- `_data/contact.yml`：侧栏底部联系方式。
- `_data/share.yml`：文章分享选项。
- `assets/img/`：图片资源，头像放在 `avatars/`，联系二维码放在 `contact/`，文章配图按文章分目录放在 `posts/`。

网站显示名称和作者署名统一为`Huiyan Furai`，GitHub个人账号保留为`QiaokunLiu`。
站点地址为`https://huiyan-furai.github.io`，`baseurl`留空，对应组织标识`Huiyan-Furai`和仓库`Huiyan-Furai/huiyan-furai.github.io`。显示名称中的空格不用于GitHub标识、仓库名或域名。
未配置本地静态资源子模块，暂时使用主题默认的 CDN 资源。

## 文章与附件编号

文章文件名、8位ID类别、流水号分配、双语文件对应关系，以及图片和附件的命名规则，统一维护在[AGENTS.md的Content File Naming章节](AGENTS.md#content-file-naming)。类别登记及分配计数保存在`_data/article_categories.yml`。

## 副账号区域

位置：主头像/名称/简介下方、导航菜单上方。采用原主题的圆形头像、标题字重、
灰色斜体简介和侧栏配色，不使用独立卡片底色、边框或分隔线。
副账号头像为 40×40，位于名称和简介左侧。
当前显示名为“Furai”的QQ副账号，头像路径为`/assets/img/avatars/furai.jpg`。

编辑 `_data/accounts.yml`，例如：

```yaml
- name: 我的副账号
  avatar: /assets/img/avatars/my-account.png
  bio: 一两行简短介绍
  url: https://example.com/my-profile
```

- 一个列表条目就显示一个副账号；默认不需要写 `enabled`，也不需要设置显示数量。
- 需要第二个账号时，在文件末尾追加一个同样的 `- name:` 条目，保存后自动重新生成页面。
  这是 Jekyll 构建时按数据生成，不是网页访问时实时读取文件；线上修改需要重新部署。
- 删除一个条目即可减少一个账号；将文件内容改为 `[]` 可全部隐藏。
- 如需保留资料但暂时不显示，可选写 `enabled: false`。
- 将头像图片放到 `assets/img/avatars/` 并填写路径；也支持完整的 HTTPS 图片网址。
- `avatar` 留空或图片加载失败时，会显示名称首字。
- `url` 留空时不可点击；完整网址在新标签页打开，站内 `/about/` 路径自动适配 `baseurl`。
- 简介自动换行、不做截断，建议保持一两行。
- 颜色跟随主题的深浅色模式，手机端在展开侧栏后显示。

## 各个入口适合放什么

| 入口 | 建议内容 | 编辑位置 |
| --- | --- | --- |
| 主头像、名称、简介 | 主要身份与网站的一句话介绍 | `_config.yml` 的 `avatar`、`title`、`tagline` |
| 副账号 | 另一个身份、创作账号或其他平台主页 | `_data/accounts.yml` |
| 首页 | 自动汇总文章，适合更新日志、项目复盘、学习笔记、生活随笔 | `_posts/` |
| 分类 | 少量长期内容栏目，例如技术、项目、生活 | 文章顶部的 `categories` |
| 标签 | 更细的主题关键词，例如 Ruby、摄影、读书 | 文章顶部的 `tags` |
| 归档 | 按时间查找历史文章，无需手工整理 | 自动生成 |
| 关于 | 个人介绍、兴趣、经历、联系方式 | `_tabs/about.md` |
| 底部社交图标 | GitHub、邮箱、其他社交平台快捷入口；RSS 用于订阅文章 | `_data/contact.yml` 与 `_config.yml` |

“分类”和“标签”不是写文章的目录，正文统一写在 `_posts/`。
以后需要作品集、简历、友链等独立入口时，再在 `_tabs/` 中新增页面；不必挤进副账号区。

## 模板与样式修改

主题通过 Gemfile 安装，不需要保留 `chirpy-starter-main/`，也不要直接修改 `vendor/bundle/`。
项目中相同路径的文件会覆盖主题内的文件：

- `_includes/sidebar.html`：从 Chirpy 7.6.0 复制的侧栏模板，仅在主简介后插入附加账号组件。
- `_includes/sidebar-accounts.html`：附加账号组件。
- `assets/css/jekyll-theme-chirpy.scss`：保留原主题样式入口，在末尾追加本地样式。

升级 Chirpy 时，请对比上游 `sidebar.html` 和样式入口是否变化，保留本地插入点与样式。
主站导航、深浅色切换、底部联系方式沿用主题原有逻辑。

## 以后部署到 GitHub Pages

`.github/workflows/pages-deploy.yml` 已保留。
建立 Git 仓库并关联 GitHub 后，按最终站点地址设置 `_config.yml` 的 `url` 与 `baseurl`，
在仓库的 Settings → Pages 中选择 GitHub Actions，然后推送到 `main` 或 `master`。

保留上游 MIT 许可证，见 `LICENSE`。
