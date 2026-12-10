# Token Template

A terminal-styled blog of <https://exileonstreet.github.io>, served at `/token-template/`. It still
carries the template's demo posts.

## Content

- `src/content/blog/*.{md,mdx}`: blog posts; the frontmatter schema is in `src/content.config.ts`.
- `src/consts.ts`: the site title (from `profile/profile.json` at the repo root), description,
  about text, tech list and navigation links.
- `public/`: images and other static files.

Root-absolute links and images in posts, such as `![](/image.jpg)`, get the `/token-template` base
added at build time, so write them as if the site were served at `/`.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and `npm run dev:token-template`
serves this one on its own. In this directory, `npm ci` installs dependencies and `npm run build`
builds into `dist/`.

## Credits

Based on [Token Template](https://github.com/ArnavK-09/token-template) by ArnavK-09 (ISC License,
see `LICENSE`).
