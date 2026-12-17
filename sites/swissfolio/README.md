# Swissfolio

The "now" page of <https://exileonstreet.github.io>: what the site's owner is focused on at the
moment. It is served at `/swissfolio/` and listed as "Now" on the home page.

## Content

The text comes from `profile/now.json` at the repo root, imported as `@now`:

- `updated`: the date of the last edit, as `YYYY-MM-DD`. It is shown at the top. When it is more
  than about six months old, the page adds a note that it may be out of date; the visitor's browser
  checks this, so the note appears without a rebuild.
- `focus`: one or two sentences on the current focus, shown large under the title.
- `goals`: a list of current goals. An empty list hides it.
- `projects`: current projects, each with a `title`, a `text` and an optional `url`. An empty list
  hides the section.
- `featured`: optional `{ "title", "url" }` link to something worth pointing to, such as a paper,
  talk or post. Remove the key to hide the section.

Name, email and social links come from `profile/profile.json`. The page is `src/pages/index.astro`,
assembled from `Hero.astro`, `Intro.astro`, `Projects.astro` and `Featured.astro` in
`src/components/landing/`; `src/lib/now.ts` types and checks the data.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and `npm run dev:swissfolio`
serves this one on its own. In this directory, `npm ci` installs dependencies and `npm run build`
builds into `dist/`.

## Credits

This is a modified version of [Swissfolio](https://github.com/michael-andreuzza/swissfolio) by
Michael Andreuzza, licensed under the GPL-3.0 (see `LICENSE`). The modified source is published in
this repository under the same licence.
