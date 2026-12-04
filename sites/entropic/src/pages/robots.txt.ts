import sites from "@sites";
import type { APIRoute } from "astro";
import { requireSite, xmlHeaders } from "../modules/seo/http";
import { absoluteUrl } from "../modules/seo/xml";

// Crawlers only read the root robots.txt, so it lists every sub-site's sitemap too.
const sitemapPaths = [
  "/sitemap.xml",
  ...sites.filter((entry) => entry.mount).map((entry) => `/${entry.mount}/sitemap-index.xml`)
];

export const GET: APIRoute = ({ site }) => {
  const siteUrl = requireSite(site, "Robots");
  const sitemapLines = sitemapPaths.map((path) => `Sitemap: ${absoluteUrl(siteUrl, path)}`).join("\n");

  return new Response(`User-agent: *\nAllow: /\n${sitemapLines}\n`, {
    headers: xmlHeaders("text/plain")
  });
};
