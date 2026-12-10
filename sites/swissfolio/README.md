# Swissfolio

A one-page portfolio of <https://exileonstreet.github.io>, served at `/swissfolio/`. Its landing
sections still carry the template's demo content.

## Content

The page is `src/pages/index.astro`, assembled from the sections in `src/components/landing/`:
`Hero.astro`, `Intro.astro`, `Projects.astro`, `Testimonials.astro` and `FeaturedWork.astro`, in
that order.
Their text and links are written inline in each component.

## Commands

From the repo root, `npm run dev` serves every site behind one proxy and `npm run dev:swissfolio`
serves this one on its own. In this directory, `npm ci` installs dependencies and `npm run build`
builds into `dist/`.

## Credits

This is a modified version of [Swissfolio](https://github.com/michael-andreuzza/swissfolio) by
Michael Andreuzza, licensed under the GPL-3.0 (see `LICENSE`). The modified source is published in
this repository under the same licence.
