// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwind from "@astrojs/tailwind";
import { base, rehypeBase, sharedVite, site } from "../../profile/astro-shared.mjs";

// https://astro.build/config
export default defineConfig({
  output: "static",
  site,
  base: base("token-template"),
  integrations: [mdx(), sitemap(), tailwind()],
  vite: sharedVite,
  markdown: {
    rehypePlugins: [rehypeBase("token-template")],
    shikiConfig: {
      theme: "github-dark-high-contrast",
    },
  },
});
