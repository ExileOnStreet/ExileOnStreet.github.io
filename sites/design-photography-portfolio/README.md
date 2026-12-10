# Design / Photography Portfolio

An image gallery of <https://exileonstreet.github.io>, served at `/design-photography-portfolio/`.
It still carries the template's demo portfolios.

## Content

- `src/data/works/*.md`: one file per portfolio, with its metadata.
- `public/images/works/`: the compressed images for each portfolio.
- `src/data/imageInfo.json`: image dimensions, used to lay out the masonry grid without shifting.
- `src/data/pages/about_*.md`: the About page, one file per language.

To add a portfolio, put its original images in `source-image/<portfolio-name>/` (`png` or `jpg`,
including a `main.[png|jpg]` cover) together with a `main.md` holding its metadata, then run
`npm run compress-images`. The script writes WebP and AVIF versions to `public/images/works/`, records
their sizes in `src/data/imageInfo.json`, and copies `main.md` to `src/data/works/<portfolio-name>.md`.

`source-image/` is not committed, and the script rewrites `src/data/imageInfo.json` from whatever is
in it. Running it with only a new portfolio there drops the sizes of every existing one, so merge
the new entries into the committed file instead of replacing it.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and
`npm run dev:design-photography-portfolio` serves this one on its own. In this directory, `npm ci`
installs dependencies and `npm run build` builds into `dist/`.

## Credits

Based on [DesignPhotographyPortfolio](https://github.com/pysunday/DesignPhotographyPortfolio) by
pysunday, which has no licence file upstream; its author describes it as a free template. The files
in `src/components/hdud/` and `src/layouts/BaseLayout.astro` adapt parts of
[@hdud/common](https://github.com/pysunday/hdud-common) by pysunday (ISC License).
