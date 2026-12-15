import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

const works = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/data/works" }),
  schema: z.object({
    // Folder of the album's images under `public/`, and its key in `src/data/imageInfo.json`.
    base: z.string(),
    title: z.string().optional(),
    date: z.coerce.date().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/data/pages" }),
  schema: z.object({
    name: z.string(),
  }),
});

export const collections = { works, pages };
