# ExileOnStreet.github.io

Personal site served at <https://exileonstreet.github.io>. It is six independent Astro sites built
into one GitHub Pages artifact. [Entropic](sites/entropic) is the home page at `/`; the other sites
live under their own subpath.

| Site | Path |
| --- | --- |
| `sites/entropic` | `/` |
| `sites/design-photography-portfolio` | `/design-photography-portfolio/` |
| `sites/grunge` | `/grunge/` |
| `sites/self-esteem` | `/self-esteem/` |
| `sites/token-template` | `/token-template/` |
| `sites/swissfolio` | `/swissfolio/` |

## Layout

- `sites.json`: the site registry. Each entry's `mount` sets the site's subpath (Astro `base`),
  its place in the build output, and its link on the Entropic home page.
- `profile/profile.json`: name, email, social links and site URL shared by every site. Sites import it
  as `@profile` (and the registry as `@sites`).
- `profile/about.json`: intro, interests, news, education, experience, publications and CV link for the
  self-introduction page ([Grunge](sites/grunge), imported as `@about`). Empty sections are hidden;
  projects are Markdown files in `sites/grunge/src/content/projects/`, and an optional portrait goes
  in `sites/grunge/src/assets/images/me.jpg`.
- `profile/now.json`: the "now" page ([Swissfolio](sites/swissfolio), imported as `@now`). See its
  README for the fields.
- `profile/figlet-glyphs.ts`: hand-drawn digits and `- ? :` for FIGlet's Bloody font, shared by Entropic's
  home banner and the [Token Template](sites/token-template) AA generator (imported as `@figlet-glyphs`).
- `profile/astro-shared.mjs`: helpers every `astro.config.mjs` uses for `site`, `base` and the aliases.
- `scripts/build-all.mjs`: installs and builds every site from `sites.json` into `site/`.
- `.github/workflows/deploy-pages.yml`: runs the build and deploys on every push to `entrance`.

## Commands

Requires Node 24, plus pnpm (Entropic) and npm (the other sites).

```sh
npm run dev                             # every site behind one proxy at http://localhost:4321/
node scripts/dev-all.mjs entropic grunge  # only the listed site ids
npm run dev:entropic                    # one site on its own (see package.json)
node scripts/build-all.mjs              # build every site into site/
node scripts/build-all.mjs grunge       # build only the listed site ids
```

`npm run dev` needs each site's dependencies installed (`pnpm install` in `sites/entropic`,
`npm ci` in the others; `npm run build` does this). It runs each site's dev server on its own port
and routes `http://localhost:4321/<mount>/` to it, so links between sites work as in production.
The proxy remembers the site of the last page loaded, so with tabs open on two different sites,
reload the tab you switch to.

Inside a site, links to its own pages must include the base path. The templates use a
`withBase()` helper in `src/utils/withBase.ts` for this. Markdown content is not covered by it;
a site that adds `rehypeBase(id)` from `profile/astro-shared.mjs` to `markdown.rehypePlugins`
(Token Template does) gets the base added to root-absolute links and images in its Markdown.

To install Entropic's pre-commit hook, which unstages philes marked `redacted: true`:

```sh
git config core.hooksPath sites/entropic/scripts/hooks
```

## Credits

The sites are based on open-source templates; see [CREDITS.md](CREDITS.md). Each site keeps its
original license file.
