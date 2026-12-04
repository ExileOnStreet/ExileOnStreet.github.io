// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';
import { base, sharedVite, site } from '../../profile/astro-shared.mjs';

// https://astro.build/config
export default defineConfig({
  base: base("grunge"),
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Road Rage",
      cssVariable: "--font-grunge",
      fallbacks: ["system-ui"]
    },
    {
      provider: fontProviders.fontsource(),
      name: "JetBrains Mono",
      cssVariable: "--font-mono",
      fallbacks: ["monospace"],
      weights: [400, 500, 600, 700, 800],
    }],
  vite: {
    ...sharedVite,
    plugins: [tailwindcss()]
  },

  integrations: [sitemap()],
  site
});
