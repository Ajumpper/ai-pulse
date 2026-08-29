import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    sources: z.array(
      z.object({
        name: z.string(),
        url: z.string(),
      }),
    ),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
