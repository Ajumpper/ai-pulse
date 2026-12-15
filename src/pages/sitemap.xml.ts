// Sitemap. Hand-written to avoid a dependency.
import type { APIRoute } from "astro";
import { getIssues } from "../lib/issues";
import { getCourses, coursePath, lessonPath } from "../lib/learn";
import { getSections } from "../lib/sections";
import { absolute } from "../lib/site";

export const GET: APIRoute = async ({ site }) => {
  const issues = await getIssues();
  const has = await getSections();
  const courses = await getCourses();
  const pages = [
    "/",
    "/newsletter/",
    "/issues/",
    ...(has.opportunities ? ["/opportunities/"] : []),
    ...(has.movies ? ["/movies/"] : []),
    "/movies/submit/",
    ...(has.learn ? ["/learn/"] : []),
    ...courses.flatMap((c) => [coursePath(c), ...c.lessons.map(lessonPath)]),
    "/about/",
  ];
  const urls = [
    ...pages.map((p) => `<url><loc>${absolute(p, site)}</loc></url>`),
    ...issues.map(
      (i) => `<url><loc>${absolute(`/issues/${i.date}/`, site)}</loc><lastmod>${i.date}</lastmod></url>`,
    ),
  ].join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
