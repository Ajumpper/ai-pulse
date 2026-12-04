// RSS feed of daily issues. Hand-written to avoid a dependency.
import type { APIRoute } from "astro";
import { getIssues } from "../lib/issues";
import { SITE, absolute } from "../lib/site";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = async ({ site }) => {
  const issues = (await getIssues()).slice(0, 30);
  const items = issues
    .map((issue) => {
      const link = absolute(`/issues/${issue.date}/`, site);
      const list = issue.stories.map((s, i) => `${i + 1}. ${s.headline}`).join(" ");
      return `<item>
  <title>${esc(issue.title)}</title>
  <link>${link}</link>
  <guid isPermaLink="true">${link}</guid>
  <pubDate>${new Date(`${issue.date}T01:30:00Z`).toUTCString()}</pubDate>
  <description>${esc(`${issue.introText} ${list}`.trim())}</description>
</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(SITE.name)}</title>
  <link>${absolute("/", site)}</link>
  <description>${esc(SITE.description)}</description>
  <language>en-in</language>
  <atom:link href="${absolute("/rss.xml", site)}" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
