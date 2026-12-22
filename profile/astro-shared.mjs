import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const profilePath = join(repoRoot, "profile", "profile.json");
const aboutPath = join(repoRoot, "profile", "about.json");
const nowPath = join(repoRoot, "profile", "now.json");
const sitesPath = join(repoRoot, "sites.json");
const profile = JSON.parse(readFileSync(profilePath, "utf8"));
const sites = JSON.parse(readFileSync(sitesPath, "utf8"));

export const site = profile.siteUrl;

export function base(id) {
  const entry = sites.find((candidate) => candidate.id === id);
  if (!entry) {
    throw new Error(`Unknown site "${id}" in sites.json`);
  }
  return `/${entry.mount}`;
}

// Astro applies `base` to its own routes but not to root-absolute links and images written in
// Markdown, so `![](/image.jpg)` would point outside the site's subpath.
export function rehypeBase(id) {
  const prefix = base(id).replace(/\/$/, "");
  const withPrefix = (value) =>
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    value !== prefix &&
    !value.startsWith(`${prefix}/`)
      ? `${prefix}${value}`
      : value;
  const visit = (node) => {
    if (node.type === "element" && node.properties) {
      for (const key of ["href", "src"]) {
        if (key in node.properties) {
          node.properties[key] = withPrefix(node.properties[key]);
        }
      }
    }
    node.children?.forEach(visit);
  };
  return () => visit;
}

export const sharedVite = {
  resolve: {
    alias: {
      "@profile": profilePath,
      "@about": aboutPath,
      "@now": nowPath,
      "@sites": sitesPath,
      "@figlet-glyphs": join(repoRoot, "profile", "figlet-glyphs.ts")
    }
  },
  server: {
    fs: {
      // Profile and registry live outside each site's own root.
      allow: [repoRoot]
    }
  }
};
