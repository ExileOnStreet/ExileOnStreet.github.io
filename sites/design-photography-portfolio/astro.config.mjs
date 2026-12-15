// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { base, sharedVite, site } from "../../profile/astro-shared.mjs";

export default defineConfig({
  site,
  base: base("design-photography-portfolio"),
  devToolbar: { enabled: false },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Geist",
      cssVariable: "--font-sans",
      weights: ["400 900"],
      styles: ["normal"],
      fallbacks: ["PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", "ui-sans-serif", "system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Geist Mono",
      cssVariable: "--font-mono",
      weights: ["400 700"],
      styles: ["normal"],
      fallbacks: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
    },
  ],
  vite: sharedVite,
  integrations: [sitemap()],
});
