import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { base, sharedVite, site } from '../../profile/astro-shared.mjs';

export default defineConfig({
  site,
  base: base('self-esteem'),
  trailingSlash: 'ignore',
  integrations: [mdx(), sitemap()],
  vite: sharedVite,
});
