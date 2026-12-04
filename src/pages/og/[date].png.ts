/**
 * Share images, generated at build time: one per issue (dateline + top
 * headline) and /og/default.png for every other page.
 * Uses sharp, which Astro already ships, so there is no extra dependency.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import path from "node:path";
import sharp from "sharp";
import { getIssues, type Issue } from "../../lib/issues";
import { dateline } from "../../lib/dates";
import { SITE } from "../../lib/site";

const W = 1200;
const H = 630;
const PAD = 80;
const BG = "#FAFAF8";
const INK = "#111110";
const ACCENT = "#C2281B";
const MUTED = "#5E5D57";

const fontDir = path.join(process.cwd(), "src", "assets", "og-fonts");
const SANS = { font: "IBM Plex Sans Bold", fontfile: path.join(fontDir, "plex-sans-700.ttf") };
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
      spacing: Math.round(size * 0.08),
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
  const line = issue
    ? dateline(issue.city, issue.date, issue.number).toUpperCase()
    : "THE DAILY AI BRIEFING FOR INDIA";
  const head = issue ? clip(issue.stories[0]?.headline ?? issue.title, 90) : SITE.promise;

  const base = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="${BG}"/>
      <rect width="${W}" height="12" fill="${ACCENT}"/>
      <g transform="translate(${PAD} 62) scale(1.75)">
        <rect width="32" height="32" rx="7" fill="${ACCENT}"/>
        <path d="M16 8 9 24M16 8l7 16M11.6 18h8.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="16" cy="8" r="2.7" fill="#fff"/><circle cx="9" cy="24" r="2.3" fill="#fff"/><circle cx="23" cy="24" r="2.3" fill="#fff"/>
      </g>
    </svg>`,
  );

  const brandAi = await text("AI", SANS, 40, INK);
  const brand = await text("futurenama", SANS, 40, INK);
  const meta = await text(line, MONO, 24, ACCENT);
  const headline = await text(head, SANS, head.length > 60 ? 62 : 76, INK);
  const foot = await text(
    issue ? "Five stories · Why they matter · AI opportunities near you" : SITE.subPromise,
    SANS,
    26,
    MUTED,
  );

  return sharp(base)
    .composite([
      { input: brandAi.data, left: PAD + 74, top: 72 },
      { input: brand.data, left: PAD + 74 + brandAi.width, top: 72 },
      { input: meta.data, left: PAD, top: 196 },
      { input: headline.data, left: PAD, top: 244 },
      { input: foot.data, left: PAD, top: H - 100 },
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
