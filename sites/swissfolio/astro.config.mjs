import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import sitemap from "@astrojs/sitemap";
import { base, sharedVite, site } from '../../profile/astro-shared.mjs';

export default defineConfig({
   base: base('swissfolio'),
   vite: {
    ...sharedVite,
    plugins: [tailwindcss()],
  },
  site,
  compressHTML: true,
  integrations: [sitemap()]
});
