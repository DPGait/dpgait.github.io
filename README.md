# 🏃 DPGait · ACM MM 2025 Oral

[Project page](https://dpgait.github.io/) · [Paper](https://dl.acm.org/doi/10.1145/3746027.3755685) · [Research code](https://github.com/DPGait/DPGait) · [Models](https://huggingface.co/pengpenglang/DPGait-Models) · [Comic](static/comic/DPGait_comic.pdf) · [Maintenance guide](docs/README.md) · [中文指南](docs/README-zh.md)

**Beyond Sparse Keypoints: Dense Pose Modeling for Robust Gait Recognition**  
[Wenpeng Lang](https://pengpenglang.github.io/), Saihui Hou and Yongzhen Huang

How much of a person’s walk can we see in a handful of joints? In DPGait, we track 32 points on the body surface alongside skeletal keypoints to capture both shape and motion. On SUSTech1K, DPGait reaches 85.8% Rank-1 accuracy.

This repository contains the source for our project page. You can [watch the presentation](https://dpgait.github.io/#video), explore four walking sequences and the animated architecture, or compare results across benchmarks. For training and evaluation, head to the [DPGait code repository](https://github.com/DPGait/DPGait).

## 🌱 Fork it for your own paper

You’re welcome to adapt this page for your research. We made the text, figures, links and tables editable separately from the layout. You can also read [the paper metadata](content/project.json) and [the benchmark data](content/results.json) directly.

Open [index.html](index.html) locally to see the site. To start a fresh page, run these commands from the repository root with Node.js 18 or later. No package installation is required.

```sh
node scripts/build.mjs --starter ../my-paper
cd ../my-paper
```

Open the new `index.html`. Your copy starts with editable placeholders and a small example table. It leaves out our research media, author details and analytics ID. Choose a new folder name each time so existing work stays safe.

## 🛠️ Edit and preview

1. Edit `content/project.json` to set the title, authors, links and abstract. Add optional sections when you have material for them.
2. Put your assets under `static/` and fill in `content/results.json`. You can omit sections such as video, results or citation.
3. Rebuild the page and refresh `index.html` in your browser.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node scripts/test.mjs
```

The [editing guide](docs/README.md) covers the video poster, animation, comic, tables and publication. Run `node scripts/build.mjs --dist ../public-page` to export just the files needed for static hosting into a fresh folder.

## 📚 Cite DPGait

If DPGait helps your research, please cite our paper.

```bibtex
@inproceedings{peng2025dpgait,
  author    = {Lang, Wenpeng and Hou, Saihui and Huang, Yongzhen},
  title     = {Beyond Sparse Keypoints: Dense Pose Modeling for Robust Gait Recognition},
  booktitle = {Proceedings of the 33rd ACM International Conference on Multimedia},
  year      = {2025},
  doi       = {10.1145/3746027.3755685}
}
```

## 💚 Acknowledgements

Thanks to [Nerfies](https://github.com/nerfies/nerfies.github.io) for the original project page foundation and [Gaussian Wardrobe](https://eth-ait.github.io/GaussianWardrobe/) for design inspiration. The typography and navigation take cues from [Wenpeng’s academic homepage](https://pengpenglang.github.io/).

We’d love to see what you build. Please replace our figures, video, comic and branding with material you can share, preserve upstream credits and keep the [Outfit license](static/fonts/Outfit-OFL.txt) with the font.
