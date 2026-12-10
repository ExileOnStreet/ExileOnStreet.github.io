# Grunge

The self-introduction page of <https://exileonstreet.github.io>, served at `/grunge/`. It is a single
page with Hero, About, Interests, News, Education, Experience, Publications, Projects and Contact
sections; sections with no content are hidden, along with their nav links.

## Content

- `profile/profile.json` (repo root, `@profile`): name, tagline, email and social links.
- `profile/about.json` (repo root, `@about`): intro, interests, news, education, experience,
  publications and CV link.
- `src/content/projects/*.md`: one file per project; the schema is in `src/content.config.ts`.
- `src/assets/images/me.jpg` (optional): a portrait, which the Hero picks up when present.

`src/data/about.ts` types the `@about` data, and `src/utils/sections.ts` decides which sections
are shown; the page, navigation and footer all read from it.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and `npm run dev:grunge`
serves this one on its own. In this directory, `npm ci` installs dependencies and `npm run build`
builds into `dist/`.

## Credits

Based on [Grunge](https://github.com/jessgaspardev/grunge) by Jess Gaspar (MIT License, see
`LICENSE`), reworked from a multi-page portfolio into a single page.
