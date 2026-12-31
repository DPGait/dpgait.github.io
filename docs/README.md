# 🛠️ Maintaining a research project page

[Repository overview](../README.md) · [中文指南](README-zh.md) · [Example project](../example/project.json) · [Example table](../example/results.json)

Open the checked-in [index.html](../index.html) in a browser. The text and tables are present in the HTML, so visitors never need Node.js or a connection to a build service. Use Node.js 18 or later to edit the page. Run commands in the repository root.

## 🌱 Start a new paper

```sh
node scripts/build.mjs --starter ../my-paper
cd ../my-paper
```

Choose a new directory with an existing parent. The starter includes the layout, common scripts, styles, font, poster design, documentation and examples. Its `content/` folder contains placeholders. No project media or analytics ID is copied.

If you maintain an existing page, edit [the project file](../content/project.json) and rebuild in place.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node scripts/test.mjs
```

Refresh the browser after the build. The builder replaces `index.html`, so keep edits in the source files. The check reports stale HTML, missing local references, invalid table shapes, duplicate IDs and broken page anchors. It does not contact external websites.

## 🗂️ Find the right file

| Task | Source |
| --- | --- |
| Title, authors, links, abstract, figures and citation | [content/project.json](../content/project.json) |
| Method URLs, results, emphasis and captions | [content/results.json](../content/results.json) |
| Header, resource buttons, scholarly metadata and BibTeX | [template/paper.mjs](../template/paper.mjs) |
| Page shell, credits and image viewer | [template/page.html](../template/page.html) |
| Section order, navigation and video markup | [template/page.mjs](../template/page.mjs) |
| Gallery, architecture and result tables | [method.mjs](../template/method.mjs) · [render-results.mjs](../template/render-results.mjs) |
| Colors, typography, motion and responsive breakpoints | [static/css/index.css](../static/css/index.css) |
| Browser behavior | [Navigation and copy](../static/js/index.js) · [Player](../static/js/video.js) · [Method](../static/js/method.js) · [Viewer](../static/js/viewer.js) |

The `:root` block at the top of the stylesheet controls the theme. Start with `--accent`, `--active`, `--title-fill`, `--nav-active`, `--highlight` and the three `--wave-*` colors. Change `--column` to adjust the reading width and the position of the back-to-top button together.

The four `cursor-*.svg` files in `static/images/` control the arrow, hand and zoom cursors. To change their shapes, keep the filenames and adjust the two numbers after each `url(...)` in the stylesheet. They mark the click point in pixels from the top left. Touch-only devices and forced colors use native cursors.

## ✍️ Edit the paper

Only four fields are required. This is a complete minimal `content/project.json`.

```json
{
  "name": "Your Project",
  "title": ["Your Paper Title"],
  "authors": [{ "name": "First Author" }],
  "abstract": ["Write the abstract here."]
}
```

- `title` accepts one or two lines. The same title appears in the header, video cover, metadata and citation. Use `venue` and `highlight` for the conference and presentation type.
- Add `"location": "Dublin, Ireland"` to show the host city and country. For an optional flag, save its image under `static/images/` and set `"flag": "static/images/ireland.svg"`. Keep the country name in the text for screen readers.
- Add `"titleOrnament": "sprigs"` to frame the project name with leaves. They follow the longest visible line of the paper title and simplify on narrow screens. Omit the field for a plain heading.
- Author entries accept `url`, `citeAs`, `corresponding` and `affiliations`. Affiliation numbers start at 1 and refer to the top-level list of organization names.
- `highlights` contains objects with `text` and an optional `href`. Surround a phrase with `**` to emphasize or link it. Each string in `abstract` becomes a paragraph. Optional `hyphenation` takes space-separated words like `recog-ni-tion bio-metric` for narrow screens.
- `resources` is a list of buttons. Each entry takes `label`, `href`, optional `icon` and a color from `mint`, `rose`, `sky`, `amber`, `lilac` or `lime`. Links can use HTTPS, a section anchor or a local path under `static/`. Use the Paper button for readers. The optional `paperPdf` field supplies scholarly metadata only.
- Each item in `acknowledgement.links` has a project `name`, a repository `url`, optional `team` and `text`, and a decorative `icon` from `pose`, `steps`, `speed` or `project`.
- `citation` needs a BibTeX `key`. Supply `type`, `year`, `booktitle` or `journal`, `doi` and any other plain text fields. Title and authors are generated. If you edit the citation, also refresh any copy in your repository README.
- Optional `order` controls the menu and sections together. The default is `["video","abstract","method","results","acknowledgement","bibtex"]`. Keep `abstract`. Omit components you do not need and remove links to missing anchors. A missing `video` or `citation` automatically hides its corresponding resource button.
- Use `url` for your public homepage, including its final slash and project subpath. Set `logo`, `logoFull`, `favicon` and `shareImage` as needed. Only add `analytics` if you have your own `host` and `id`. The tracker loads solely on that exact hostname.

### Annotate an abstract

Keep the paper text in `abstract`. The optional `abstractNotes` array has one entry per paragraph. Use `null` for a paragraph without annotations.

```json
{
  "abstract": ["We evaluate our model on held-out data.", "The model reaches 85% accuracy on our dataset."],
  "abstractNotes": [null, {"label": "Results", "terms": ["our dataset"], "highlight": "85% accuracy"}]
}
```

`label` adds a heading. Use `terms` for key phrases and `highlight` for one main finding. Both use the same text color and background as the paragraph label. Each field is optional. Phrases match the first exact occurrence in that paragraph. The build reports missing or overlapping phrases so you can update the notes when the paper changes.

## 🎬 Add media

Use forward slashes and case-sensitive paths rooted at `static/`. Supply your own files. These examples are fields to add to the project object.

```json
{
  "video": { "src": "static/videos/talk.mp4", "duration": "2:10", "width": 1920, "height": 1080 },
  "method": {
    "motivation": {
      "comparisonTitle": "What Does the Figure Compare?",
      "comparisonText": "Identify the two representations in the figure.",
      "title": "How Does the Signal Change?",
      "text": "Describe the difference between the examples.",
      "image": "static/images/comparison.png",
      "alt": "A comparison of the measured signals",
      "sequences": [["static/images/a.webp", "static/images/b.webp"]],
      "caption": "Two observations from the same trial."
    },
    "architecture": {
      "image": "static/images/model.webp",
      "animation": "static/images/model.gif",
      "alt": "A diagram of the model stages",
      "text": "Explain how the model transforms its inputs."
    }
  }
}
```

- Use a 16∶9 MP4. The title and logo sit over [the poster artwork](../static/images/video-poster.svg). Playback waits for a decoded frame before fading the cover. The original file remains accessible on playback errors.
- A single method panel stands alone. Adding both creates tabs. `thumbnail` can supply a smaller copy of `image`. Include `width` and `height` together when known. Each sequence is a list of paths or `[path, width, height]` triples. Use a still image even when providing an animation.
- In Motivation, `comparisonTitle` and `comparisonText` introduce the left figure. The regular `title` and `text` introduce the sequences. Architecture accepts an optional `title` and either a paragraph in `text` or a list of `steps` with their own `title` and `text`. The panel adjusts to the active tab’s content. The architecture diagram fills the available width and preserves its aspect ratio.
- For a comic, add a resource such as `{"label":"Comic","href":"static/comic/story.pdf","preview":{"prefix":"static/comic/page","pages":3}}`. Supply `page-1.jpg` through `page-3.jpg`. Without `preview` the button opens the PDF directly.

## 📊 Edit results

Set `"results": "results.json"` and start from [the single-table example](../example/results.json). Define each method once in `methods`. Optional `url` opens its paper, `source` fills the venue column, `label` controls the displayed name and `ours` highlights a row.

Each table needs a unique `id`, a `tab` label, `columns`, `rows` and a `note`. Use `defaultTable` to select the initial table when several exist.

- Each metric needs one value per row. Strings preserve trailing zeros. Use `{"bold":"85.0"}` or `{"underline":"84.0"}` for emphasis.
- For nested headers use `{"label":"Overall","columns":["R-1","R-5"]}`. Include `sourceLabel` to show venues. For row groups, replace `rows` with `groupLabel` and `groups`, each containing `label` and `rows`.
- A note accepts plain text or an array of text and emphasis fragments. `number` adds a table number. Keep IDs stable so direct links keep working.

## 🚀 Check and publish

Run `node scripts/build.mjs --dist ../public-page` to build a fresh static folder. This includes referenced assets, the shared poster and the font notice. The command leaves your source and existing folders intact. You can also serve the checked-in `index.html` and `static/` directly. The scripts never upload files.

Before publishing, check the title and links on a phone and desktop. Play through the first frame, switch method tabs, open a figure, scroll tables sideways and copy the citation. Try reduced motion and check your public URL and analytics settings.
