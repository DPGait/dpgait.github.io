# 🛠️ 科研项目主页维护指南

[仓库首页](../README.md) · [English](README.md) · [最小项目示例](../example/project.json) · [单表示例](../example/results.json)

直接用浏览器打开 [index.html](../index.html) 就能预览。正文、表格和引用信息都已写进静态页面。维护时使用 Node.js 18 或更新版本，无需安装 npm 依赖。下方命令都从仓库根目录运行。

## 🌱 为另一篇论文创建主页

```sh
node scripts/build.mjs --starter ../my-paper
cd ../my-paper
```

命令会新建一个独立目录，包含模板、样式、交互脚本、字体、封面背景、示例和文档。初始页面使用占位内容，不会复制原项目的作者、科研素材或统计 ID。目标目录必须尚未存在，父目录需要已存在。

维护现有主页时，直接编辑 [content/project.json](../content/project.json)，然后运行以下命令。

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node scripts/test.mjs
```

第一条命令重新生成 `index.html`，第二条检查页面与源文件是否一致、资源是否缺失、锚点是否有效，第三条测试模板的典型用法和异常输入。刷新浏览器即可看到结果。请将长期修改保存在配置与模板里，直接编辑生成的 HTML 会在下次构建时被覆盖。

## 🗂️ 常用修改入口

| 想改什么 | 编辑位置 |
| --- | --- |
| 项目名、论文、作者、资源按钮、图文和引用 | [content/project.json](../content/project.json) |
| 论文链接、数据集、方法、分数和表注 | [content/results.json](../content/results.json) |
| 页眉、论文元数据和 BibTeX | [template/paper.mjs](../template/paper.mjs) |
| 页脚、致谢来源和图片查看器外壳 | [template/page.html](../template/page.html) |
| 导航、章节、视频封面和正文 | [template/page.mjs](../template/page.mjs) |
| 步态序列、架构图、结果表格 | [method.mjs](../template/method.mjs)、[render-results.mjs](../template/render-results.mjs) |
| 主题色、字号、间距和手机布局 | [static/css/index.css](../static/css/index.css) |
| 交互 | [导航和复制](../static/js/index.js)、[视频](../static/js/video.js)、[方法切换](../static/js/method.js)、[看图与漫画](../static/js/viewer.js) |

主题变量集中在样式表开头的 `:root`。换色时优先调整 `--accent`、`--active`、`--title-fill`、`--nav-active`、`--highlight` 和三项 `--wave-*`。修改 `--column` 可以同时调整正文栏宽与返回顶部按钮的位置。

`static/images/` 中的四个 `cursor-*.svg` 文件分别对应箭头、手形、放大和缩小光标。替换图形时保留文件名，并按需调整样式表中 `url(...)` 后的两个数字。它们表示点击位置相对图形左上角的水平和垂直像素偏移。纯触屏设备和系统强制颜色模式使用原生光标。

## ✍️ 最小可用页面

只需要四个字段。把以下内容写入 `content/project.json` 即可构建一页只有标题、作者和摘要的主页。

```json
{
  "name": "Your Project",
  "title": ["Your Paper Title"],
  "authors": [{ "name": "First Author" }],
  "abstract": ["Write the abstract here."]
}
```

- `title` 可以写一行或两行。标题、视频封面、论文元数据和 BibTeX 共享它。`venue` 和 `highlight` 分别填写会议名称和报告类型。
- 可用 `"location": "Dublin, Ireland"` 标明举办城市和国家。若要加国旗，把图片放入 `static/images/`，再设置 `"flag": "static/images/ireland.svg"`。地点文字中请保留国名，方便屏幕阅读器朗读。
- 加入 `"titleOrnament": "sprigs"`，项目名两侧会显示枝叶。装饰外缘会对齐论文标题中最长的一行，窄屏上会切换为小叶簇。省略此字段即可关闭装饰。
- 作者可以填写 `url`、引用名 `citeAs`、通讯作者标记 `corresponding` 和单位编号 `affiliations`。编号从 1 开始，按顶层 `affiliations` 数组的顺序对应。
- `highlights` 每项包含 `text` 和可选的 `href`。用 `**关键词**` 表示强调或链接范围。`abstract` 每个字符串对应一段文字。手机上的英文长词可在 `hyphenation` 里用空格分隔，例如 `recog-ni-tion bio-metric`。
- `resources` 中每个按钮包含 `label`、`href`，可选 `icon` 和 `color`。颜色可选 `mint`、`rose`、`sky`、`amber`、`lilac`、`lime`。链接可指向论文官网、页面锚点或 `static/` 中的文件。读者从页首 Paper 按钮访问论文。`paperPdf` 仅用于学术元数据。
- 致谢区 `acknowledgement.links` 每项写项目名 `name` 与仓库地址 `url`，还可填写团队 `team`、说明 `text` 和图标 `icon`。图标可选 `pose`、`steps`、`speed` 或 `project`。
- `citation` 需要 `key`，还可填写 `type`、`year`、`booktitle`、`journal`、`doi` 等字段。标题和作者会自动生成。仓库 README 中如有独立的引用示例，请同步更新。
- 默认顺序为 `["video","abstract","method","results","acknowledgement","bibtex"]`，可用 `order` 调整。保留 `abstract`。移除可选章节时也请移除指向它的按钮。未提供视频或引用时，对应的 `#video`、`#bibtex` 按钮自动隐藏。
- `url` 填公开主页的完整地址，包括项目子路径，以斜杠结尾。`logo` 是标题和视频封面上的图标，`logoFull` 是点击放大的原图，`favicon` 和 `shareImage` 分别用于浏览器标签页和分享卡片。统计功能由 `analytics.host` 与 `analytics.id` 控制，只在域名完全匹配时加载。无需统计时删除整个 `analytics` 字段。

### 给摘要添加阅读提示

把论文原文保存在 `abstract` 中。可选的 `abstractNotes` 数组与原文段落一一对应，某段无需标注时写 `null`。

```json
{
  "abstract": ["We evaluate our model on held-out data.", "The model reaches 85% accuracy on our dataset."],
  "abstractNotes": [null, {"label": "Results", "terms": ["our dataset"], "highlight": "85% accuracy"}]
}
```

`label` 用作小标题，`terms` 标注关键词，`highlight` 标注一个重点短语。两类标注都沿用本段小标题的文字颜色和浅色底纹。三项均可省略。每个短语只标注本段中第一次完全匹配的位置。修改原文后，若出现短语缺失或标注重叠，构建时会提示更新。

## 🎬 图片、视频和漫画

所有文件路径从 `static/` 写起，使用正斜杠，区分大小写。英文指南中有[视频和 Method 的完整配置示例](README.md)。添加或删除素材后重新构建，检查文件路径。

- 视频建议使用 16∶9 的 MP4。示例为 `"video": {"src":"static/videos/talk.mp4","duration":"2:10","width":1920,"height":1080}`。封面标题和 Logo 覆盖在[背景图](../static/images/video-poster.svg)上。点击播放后，页面等首帧就绪再淡出封面。
- `method.motivation` 可填写 `title`、`text`、`image`、`alt` 和 `sequences`。每组序列是图片路径列表，也可使用 `[路径, 宽度, 高度]`。`thumbnail` 用于小图预览。`method.architecture` 的 `image` 为完整静态图，`animation` 可选。提供两组内容时才出现双标签。请为每张图写清楚 `alt`。
- Motivation 左图的标题和简介由 `comparisonTitle` 与 `comparisonText` 控制，右侧序列使用 `title` 与 `text`。Architecture 可以设置 `title`，图下说明可用一段 `text`，也可用 `steps` 数组分步介绍，每步各写 `title` 和 `text`。面板高度随当前标签的内容自动调整，架构图按原始比例铺满可用宽度。
- 漫画按钮可写为 `{"label":"Comic","href":"static/comic/story.pdf","preview":{"prefix":"static/comic/page","pages":3}}`。准备 `page-1.jpg` 至 `page-3.jpg` 即可翻页。只提供 PDF 时，省略 `preview`。

## 📊 实验表格

在项目文件里加入 `"results":"results.json"`。从[单表示例](../example/results.json)开始，先在 `methods` 里定义方法。`url` 指向原论文，`source` 表示会议或期刊，`label` 是显示名称，`ours` 标记需要高亮的行。

每张表需要唯一的 `id`、按钮名 `tab`、指标 `columns`、行数据 `rows` 和表注 `note`。多表时用 `defaultTable` 指定默认表 ID。

- 每一行的 `values` 数量必须与末级指标数量一致。用字符串保留小数末尾的 0。用 `{"bold":"85.0"}` 或 `{"underline":"84.0"}` 标注重点。
- 多级表头可写为 `{"label":"Overall","columns":["R-1","R-5"]}`。需要来源列时增加 `sourceLabel`。行分组使用 `groupLabel` 和 `groups`，每组分别写 `label` 和 `rows`。
- `note` 支持字符串，也可填文字和强调片段组成的数组。`number` 可添加表号。建议保留现有 ID，方便其他人继续使用之前的直达链接。

## 🚀 发布前检查

运行 `node scripts/build.mjs --dist ../public-page` 可导出新目录，只包含页面及其依赖、共享封面和字体许可。也可直接托管仓库根目录的 `index.html` 和 `static/`。这些命令不会上传文件。

发布前建议检查桌面和手机布局、资源链接、首帧过渡、图片放大、Method 切换、表格横滑和引用复制。再开启一次系统的减少动态效果选项，确认静态图和文字仍然可读。构建命令只验证本地文件和页面结构，外部链接需要另行核实。
