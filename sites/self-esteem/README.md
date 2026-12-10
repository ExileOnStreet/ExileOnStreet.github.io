# Self Esteem

A magazine-style site of <https://exileonstreet.github.io>, served at `/self-esteem/`. It still
carries the template's demo articles.

## Content

- `src/content/posts/*.md`: blog posts, listed at `blog/` and by tag.
- `src/content/featured/*.md`: the articles featured on the home page.
- `src/content/work/*.md`: the issues on the `work/` page.
- `src/site.ts`: the site name and brand, taken from `profile/profile.json` at the repo root.

The collection schemas are in `src/content.config.ts`, and `src/pages/_template.astro.example` is a
starting point for new pages.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and `npm run dev:self-esteem`
serves this one on its own. In this directory, `npm ci` installs dependencies and `npm run build`
builds into `dist/`.

## Credits

Based on [Self Esteem](https://github.com/m-durana/self-esteem-astro) by Miro Durana (MIT License,
see `LICENSE`), itself built on a layout by [Aysenur Turk](https://codepen.io/TurkAysenur/pen/gOmMgpx).
