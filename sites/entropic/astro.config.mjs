import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { base, sharedVite, site } from "../../profile/astro-shared.mjs";

export default defineConfig({
  site,
  base: base("entropic"),
  vite: {
    ...sharedVite,
    plugins: [tailwindcss()]
  }
});
