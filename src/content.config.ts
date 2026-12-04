import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: z.object({
    // Written by the pipeline today. Unchanged.
    title: z.string(),
    date: z.coerce.date(),
    sources: z.array(
      z.object({
        name: z.string(),
        url: z.string(),
      }),
    ),
    tags: z.array(z.string()).default([]),

    // Optional. The portal reads these when present and falls back to
    // parsing the markdown body when they are not. See DESIGN.md.
    issue: z.number().int().positive().optional(),
    city: z.string().optional(),
    summary: z.string().optional(),
    image: z.string().optional(),
    stories: z
      .array(
        z.object({
          headline: z.string(),
          summary: z.string().optional(),
          why: z.string().optional(),
          image: z.string().optional(),
          source: z.object({ name: z.string(), url: z.string() }).optional(),
        }),
      )
      .optional(),
  }),
});

const opportunities = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/opportunities" }),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    city: z.enum(["Mumbai", "Delhi NCR", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Remote"]),
    type: z.enum(["Job", "Freelance", "Grant", "Tender", "Hackathon", "Event"]),
    deadline: z.coerce.date(),
    url: z.string().url(),
    summary: z.string(),
    postedDate: z.coerce.date(),
    featured: z.boolean().default(false),
    /** True for placeholder entries. Rendered with a SAMPLE stamp. */
    sample: z.boolean().default(false),
  }),
});

const media = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/media" }),
  schema: z.object({
    title: z.string(),
    type: z.enum(["video", "live", "podcast"]),
    url: z.string().url(),
    date: z.coerce.date(),
    thumbnail: z.string().optional(),
  }),
});

export const collections = { posts, opportunities, media };
