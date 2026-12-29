# 🌱 A project page for your paper

[Editing guide](../docs/README.md) · [中文维护指南](../docs/README-zh.md)

Open [index.html](../index.html) for a preview. The names, title, year and results are placeholders. Replace them before sharing your page.

1. Edit [content/project.json](../content/project.json) for the paper, authors, affiliations, links and figures.
2. Edit [content/results.json](../content/results.json) for the experiments, or remove the `results` field and corresponding resource button.
3. Run the following commands from this folder with Node.js 18 or later. No packages need to be installed.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node scripts/test.mjs
```

Publish the generated `index.html` with its `static/` directory. To export only the files visitors need, use `node scripts/build.mjs --dist ../public-page` with a new folder.

## 💚 Credits

This template grew out of the [DPGait project page](https://dpgait.github.io/), with inspiration from [Nerfies](https://github.com/nerfies/nerfies.github.io) and [Gaussian Wardrobe](https://eth-ait.github.io/GaussianWardrobe/). Keep the [Outfit font notice](../static/fonts/Outfit-OFL.txt) with the font. Use figures, videos and data you have permission to share.
