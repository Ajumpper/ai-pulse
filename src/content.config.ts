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
    type: z.enum(["Job", "Freelance", "Grant", "Hackathon", "Filmmaking", "Event"]),
    /** Free text, shown as a small tag: "Remote", "Worldwide", "Online" or a place. */
    location: z.string().optional(),
    deadline: z.coerce.date(),
    url: z.string().url(),
    summary: z.string(),
    postedDate: z.coerce.date(),
    featured: z.boolean().default(false),
    /** True for placeholder entries. Rendered with a SAMPLE tag. */
    sample: z.boolean().default(false),
  }),
});

const films = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/films" }),
  schema: z.object({
    title: z.string(),
    creator: z.string(),
    /** The creator's channel. Always shown as the credit link. */
    creatorUrl: z.string().url(),
    /** The 11-character YouTube video ID. Videos are embedded, never re-hosted. */
    youtubeId: z.string(),
    runtime: z.string(),
    tools: z.array(z.string()).default([]),
    genre: z.string().optional(),
    summary: z.string(),
    addedDate: z.coerce.date(),
    featured: z.boolean().default(false),
    /** True for placeholder entries. Rendered without a player. */
    sample: z.boolean().default(false),
  }),
});

export const collections = { posts, opportunities, films };
