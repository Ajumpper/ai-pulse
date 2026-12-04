/**
 * Turns the existing `posts` collection into daily issues.
 *
 * The pipeline writes several posts a day. An issue is every post that shares
 * one IST calendar date, newest first. Stories are read from optional
 * frontmatter (`stories:`) when the pipeline supplies it, otherwise parsed out
 * of the markdown body, where each story is a `##` section containing a
 * `[Source: Name](url)` line and an italic `*Label:* why it matters` line.
 * Nothing here writes to or renames a post.
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { dateKey } from "./dates";
import { SITE } from "./site";

export const STORIES_PER_ISSUE = 5;

export interface Story {
  headline: string;
  /** Body paragraphs as safe inline HTML. */
  summary: string[];
  /** One line of "Why it matters", inline HTML. Empty when the post has none. */
  why: string;
  sourceName: string;
  sourceUrl: string;
  /** Optional image URL. The design shows a plain block when it is missing. */
  image?: string;
  imageAlt?: string;
}

export interface Issue {
  date: string;
  number: number;
  city: string;
  title: string;
  /** Intro paragraphs as safe inline HTML. */
  intro: string[];
  /** Plain-text intro for meta descriptions and feeds. */
  introText: string;
  stories: Story[];
  more: Story[];
  posts: CollectionEntry<"posts">[];
  /** Optional cover image for the whole issue. */
  image?: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Minimal inline markdown: links, bold, italic. Everything else is escaped. */
export function inline(md: string): string {
  return escapeHtml(md.replace(/\s+/g, " ").trim())
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

export function plain(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const SOURCE_LINE = /^\[Source:\s*([^\]]+)\]\((https?:\/\/[^)\s]+)\)\.?$/i;
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const WHY_LINE = /^\*([^*]{3,80}):\*\s*([\s\S]+)$/;

function parseBody(post: CollectionEntry<"posts">): { intro: string[]; stories: Story[] } {
  const body = (post.body ?? "").replace(/\r\n/g, "\n").replace(/^#\s+.*\n/, "");
  const [head, ...sections] = body.split(/^##\s+/m);
  const paragraphs = (chunk: string) =>
    chunk
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

  const stories = sections.map((section, i): Story => {
    const [first, ...rest] = section.split("\n");
    const story: Story = {
      headline: plain(first),
      summary: [],
      why: "",
      sourceName: "",
      sourceUrl: "",
    };
    for (const p of paragraphs(rest.join("\n"))) {
      const source = p.match(SOURCE_LINE);
      const why = p.match(WHY_LINE);
      const image = p.match(IMAGE_LINE);
      if (image) {
        story.imageAlt = image[1];
        story.image = image[2];
      } else if (source) {
        story.sourceName = source[1].trim();
        story.sourceUrl = source[2];
      } else if (why) {
        story.why = inline(why[2]);
      } else {
        story.summary.push(inline(p));
      }
    }
    // Fall back to the frontmatter source in the same position.
    const fallback = post.data.sources[i];
    if (!story.sourceUrl && fallback) {
      story.sourceName = fallback.name;
      story.sourceUrl = fallback.url;
    }
    return story;
  });

  return { intro: paragraphs(head).map(inline), stories };
}

function storiesOf(post: CollectionEntry<"posts">): { intro: string[]; stories: Story[] } {
  const parsed = parseBody(post);
  const supplied = post.data.stories;
  if (!supplied?.length) return parsed;
  return {
    intro: post.data.summary ? [inline(post.data.summary)] : parsed.intro,
    stories: supplied.map((s) => ({
      headline: s.headline,
      summary: s.summary ? [inline(s.summary)] : [],
      why: s.why ? inline(s.why) : "",
      sourceName: s.source?.name ?? "",
      sourceUrl: s.source?.url ?? "",
      image: s.image,
    })),
  };
}

let cache: Issue[] | undefined;

/** All issues, newest first. */
export async function getIssues(): Promise<Issue[]> {
  if (cache) return cache;
  const posts = (await getCollection("posts")).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  const byDate = new Map<string, CollectionEntry<"posts">[]>();
  for (const post of posts) {
    const key = dateKey(post.data.date);
    byDate.set(key, [...(byDate.get(key) ?? []), post]);
  }

  const dates = [...byDate.keys()].sort();
  const issues = dates.map((date, i): Issue => {
    const dayPosts = byDate.get(date)!;
    const parsed = dayPosts.map((post) => ({ post, ...storiesOf(post) }));
    const lead = parsed.find((p) => p.stories.length > 0) ?? parsed[0];
    const all = parsed.flatMap((p) => p.stories);
    return {
      date,
      number: dayPosts.find((p) => p.data.issue)?.data.issue ?? i + 1,
      city: dayPosts.find((p) => p.data.city)?.data.city ?? SITE.filedFrom,
      title: lead.post.data.title,
      intro: lead.intro,
      introText: plain(lead.intro.join(" ").replace(/<[^>]+>/g, "")),
      stories: all.slice(0, STORIES_PER_ISSUE),
      more: all.slice(STORIES_PER_ISSUE),
      posts: dayPosts,
      image: dayPosts.find((p) => p.data.image)?.data.image ?? all.find((s) => s.image)?.image,
    };
  });

  cache = issues.reverse();
  return cache;
}

export async function getLatestIssue(): Promise<Issue | undefined> {
  return (await getIssues())[0];
}

export function storyId(i: number): string {
  return `story-${String(i + 1).padStart(2, "0")}`;
}
