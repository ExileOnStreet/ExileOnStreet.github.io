# Design / Photography Portfolio

The visual log of <https://exileonstreet.github.io>, served at `/design-photography-portfolio/`.

- `/` is the contact sheet: every album's photos in one wall, near-grayscale until hovered, in a
  random order. The Shuffle button at the bottom reshuffles it. Album covers aren't on this wall.
- `/works/` lists the albums as numbered cards, each with its cover cropped to 3:2, and
  `/<album>/` shows that album's text and photos.
- Clicking a photo opens it full screen, with its position and album in the top bar; arrow keys or
  swipes step through the wall it belongs to.
- The look is editorial: Geist and Geist Mono (self-hosted through Astro's `fonts` setting in
  `astro.config.mjs`), square buttons with an offset shadow, striped rules (`SwissBars.astro`), an
  orange accent and a faint paper grain. Colours and layout are in `src/styles/global.css`.
- Simplified Chinese is the default language at `/`; Traditional Chinese, English and Japanese are
  under `/zh-hant/`, `/en/` and `/ja/`. Interface strings are in `src/i18n.ts`.

The four albums named `placeholder-*` are generated stand-ins, not photographs.

## Content

- `src/data/works/<album>.md`: one file per album. The frontmatter holds `base` (the album's image
  folder, `/images/works/<album>`), an optional `title` (the file name otherwise) and an optional
  `date` (albums are listed newest first). The body is shown above the album's photos.
- `public/images/works/<album>/`: every image as `<name>.webp` and `<name>.avif`, plus smaller
  `<name>-sm.webp` and `<name>-sm.avif` copies used by the walls. `main` is the album cover, shown
  only on `/works/`; frame counts don't include it.
- `src/data/imageInfo.json`: each image's width and height, by album, so the walls lay out before
  the images load. The album's photos are shown in this order.
- `src/data/pages/about_<locale>.md`: the About page, one file per language.

### Adding an album

1. Put the original photos in `source-image/<album>/` (JPEG, PNG, WebP or TIFF), including a
   `main.jpg` cover. Album names may only use lowercase letters, digits and hyphens. `source-image/`
   is not committed.
2. Optionally add `source-image/<album>/main.md` with the frontmatter above and a description.
3. Run `npm run add-photos` (or `npm run add-photos -- <album>` for just that one).

The script resizes each photo to at most 2560px on its long edge, writes the four files, replaces
that album's entry in `src/data/imageInfo.json` (other albums are kept), and copies `main.md` to
`src/data/works/<album>.md`, or writes a stub there if there is no `main.md` and no page yet. It
drops EXIF metadata, including GPS positions.

To remove an album, delete its Markdown file, its `public/images/works/<album>/` folder and its
entry in `src/data/imageInfo.json`.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and
`npm run dev:design-photography-portfolio` serves this one on its own. In this directory, `npm ci`
installs dependencies and `npm run build` builds into `dist/`.
