import { glob } from "astro/loaders";
import { defineCollection, z } from "astro:content";

const art = defineCollection({
  // The body of each file is the art itself, shown as-is; it is never rendered as Markdown.
  loader: glob({ base: "./src/content/art", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    credit: z.string().optional(),
    // Both set: the card gets a "remix" link that opens the piece in the generator.
    text: z.string().optional(),
    style: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { art };
