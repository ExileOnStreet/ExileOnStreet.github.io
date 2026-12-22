# AA Corner (Token Template)

An ASCII / AA text-art corner of <https://exileonstreet.github.io>, served at `/token-template/` and
listed as "AA Corner" on the home page. The page has three parts:

- **Hero:** the title and an art slot. The slot shows the AA portrait until something is typed in the
  generator, then the generated art in the same place.
- **Generator** (`#generator`): style tags and a terminal. Typed text is drawn live into the hero; Enter
  keeps it and logs it. `/help` lists the commands (`/styles`, `/style <name>`, `/random`, `/copy`,
  `/save`, `/clear`), and up/down recall earlier lines. The text and style are kept in the URL
  (`?text=hello&style=slant`), so a result can be linked.
- **Corner** (`#corner`): saved pieces, newest first, filterable by tag.

Everything runs in the browser. figlet loads with the page, and each font only when it's first picked.

## Adding a piece

Add a Markdown file to `src/content/art/`; its name becomes the piece's id and the `#id` link. The
body is the art exactly as it should appear, never rendered as Markdown:

```text
---
title: hello
date: 2026-12-22
tags: [slant]
credit: made with the generator   # optional
text: hello                       # optional; with style, adds a "remix" link to the generator
style: slant                      # optional
draft: false                      # optional; true hides the piece
---
    __         ____
   / /_  ___  / / /___
  ...
```

`/save` in the generator downloads the current art as a `.txt` to paste in. The two pieces that ship
with the site are placeholders.

## Adding a style

Add an entry to `src/lib/aa/styles.ts` with a FIGlet font from `figlet/fonts/` (the list is in
`node_modules/figlet/fonts/`). The art is shown in Gohu (`src/assets/fonts/gohu-subset.woff`), because the
site's VCR font has no block or box-drawing characters; check a new font's characters are in that subset.
Bloody gets the repo's hand-drawn digits and `- ? :` from `profile/figlet-glyphs.ts`.

Converting images to text art is planned as a later step.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and `npm run dev:token-template`
serves this one on its own. In this directory, `npm install` installs dependencies (the site has no
lockfile) and `npm run build` builds into `dist/`.

## Credits

Based on [Token Template](https://github.com/ArnavK-09/token-template) by ArnavK-09 (ISC License,
see `LICENSE`). The generator uses [figlet.js](https://github.com/patorjk/figlet.js) and its fonts (MIT).
