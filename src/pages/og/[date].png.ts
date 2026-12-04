/**
 * Share images, generated at build time: one per issue (dateline + top
 * headline) and /og/default.png for every other page.
 * Uses sharp, which Astro already ships, so there is no extra dependency.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";
import { getIssues, type Issue } from "../../lib/issues";
import { dateline } from "../../lib/dates";
import { SITE } from "../../lib/site";

const W = 1200;
const H = 630;
const PAD = 72;
const PAPER = "#F1ECDD";
const INK = "#1C1B17";
const STAMP = "#B3261E";
const OLIVE = "#55603A";

const fontDir = path.join(process.cwd(), "src", "assets", "og-fonts");
const DISPLAY = { font: "Staatliches", fontfile: path.join(fontDir, "staatliches-400.ttf") };
const MONO = { font: "IBM Plex Mono Medium", fontfile: path.join(fontDir, "plex-mono-500.ttf") };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function text(
  content: string,
  face: { font: string; fontfile: string },
  size: number,
  color: string,
  width = W - 2 * PAD,
) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${esc(content)}</span>`,
      font: `${face.font} ${size}`,
      fontfile: face.fontfile,
      width,
      dpi: 72,
      rgba: true,
      spacing: Math.round(size * 0.04),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, height: info.height, width: info.width };
}

function clip(s: string, max: number) {
  return s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

async function render(issue?: Issue): Promise<Buffer> {
  const line = issue ? dateline(issue.city, issue.date, issue.number) : "THE DAILY AI BRIEFING FOR INDIA";
  const head = issue ? clip(issue.stories[0]?.headline ?? issue.title, 96) : SITE.promise;

  const rules = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="${PAPER}"/>
      <rect x="${PAD}" y="150" width="${W - 2 * PAD}" height="4" fill="${INK}"/>
      <rect x="${PAD}" y="${H - 118}" width="${W - 2 * PAD}" height="1" fill="${INK}"/>
    </svg>`,
  );

  const brandAi = await text("AI", DISPLAY, 76, STAMP);
  const brand = await text("FUTURENAMA", DISPLAY, 76, INK);
  const meta = await text(line, MONO, 26, OLIVE);
  const headline = await text(head.toUpperCase(), DISPLAY, head.length > 60 ? 68 : 84, INK);
  const foot = await text(
    issue ? "5 STORIES / WHY THEY MATTER / AI OPPORTUNITIES NEAR YOU" : SITE.subPromise.toUpperCase(),
    MONO,
    24,
    INK,
  );

  return sharp(rules)
    .composite([
      { input: brandAi.data, left: PAD, top: 62 },
      { input: brand.data, left: PAD + brandAi.width + 2, top: 62 },
      { input: meta.data, left: PAD, top: 184 },
      { input: headline.data, left: PAD, top: 244 },
      { input: foot.data, left: PAD, top: H - 86 },
    ])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}

export const getStaticPaths: GetStaticPaths = async () => {
  const issues = await getIssues();
  return [
    { params: { date: "default" }, props: {} },
    ...issues.map((issue) => ({ params: { date: issue.date }, props: { issue } })),
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const png = await render(props.issue as Issue | undefined);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
