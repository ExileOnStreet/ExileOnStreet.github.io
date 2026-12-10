import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

const profilePath = join(repoRoot, "profile", "profile.json");
const aboutPath = join(repoRoot, "profile", "about.json");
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

export const sharedVite = {
  resolve: {
    alias: {
      "@profile": profilePath,
      "@about": aboutPath,
      "@sites": sitesPath
    }
  },
  server: {
    fs: {
      // Profile and registry live outside each site's own root.
      allow: [repoRoot]
    }
  }
};
