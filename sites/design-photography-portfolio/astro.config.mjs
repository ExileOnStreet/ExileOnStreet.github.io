// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { base, sharedVite, site } from "../../profile/astro-shared.mjs";

export default defineConfig({
  site,
  base: base("design-photography-portfolio"),
  devToolbar: { enabled: false },
  vite: sharedVite,
  integrations: [sitemap()],
});
