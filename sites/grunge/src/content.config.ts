import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content'; 
import { z } from 'astro/zod'

const projects = defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
    schema: ({image}) => z.object({
        title: z.string().max(50),
        year: z.string().max(4),
        category: z.string().max(30),
        summary: z.string().max(350),
        cover: image().optional(),
        url: z.url().optional(),
        order: z.number().default(0),
        draft: z.boolean().default(false)
    })
})

export const collections = { projects };
