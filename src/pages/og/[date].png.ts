/**
 * Share images, generated at build time: one per issue (date, issue number
 * and top headline) and /og/default.png for every other page.
 * Uses sharp, which Astro already ships, so there is no extra dependency.
 * The logo is composited from the brand file as is: never redrawn, and no
 * text sits on the gradient.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { getIssues, type Issue } from "../../lib/issues";
import { issueMeta } from "../../lib/dates";
import { SITE, BRAND } from "../../lib/site";

const W = 1200;
const H = 630;
const PAD = 80;
const LOGO_H = 56;
const INK = "#14161D";
const MUTED = "#5B6070";

const root = process.cwd();
const fontDir = path.join(root, "src", "assets", "og-fonts");
const HEAD = { font: "Montserrat Bold", fontfile: path.join(fontDir, "montserrat-700.ttf") };
const BODY = { font: "Inter Medium", fontfile: path.join(fontDir, "inter-500.ttf") };
const logoSvg = fs.readFileSync(path.join(root, "public", BRAND.onLight));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function text(content: string, face: { font: string; fontfile: string }, size: number, color: string) {
  return sharp({
    text: {
      text: `<span foreground="${color}">${esc(content)}</span>`,
      font: `${face.font} ${size}`,
      fontfile: face.fontfile,
      width: W - 2 * PAD,
      dpi: 72,
      rgba: true,
      spacing: Math.round(size * 0.12),
    },
  })
    .png()
    .toBuffer();
}

function clip(s: string, max: number) {
  return s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

async function render(issue?: Issue): Promise<Buffer> {
  const line = issue ? issueMeta(issue.date, issue.number) : "The daily AI briefing";
  const head = issue ? clip(issue.stories[0]?.headline ?? issue.title, 90) : SITE.promise;
  const foot = issue ? "Five stories · Why they matter · Opportunities · AI films" : SITE.subPromise;

  // White card with a thin gradient accent bar under the logo's clear space.
  const base = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#7C2CF5"/><stop offset=".4" stop-color="#D61FB0"/>
        <stop offset=".7" stop-color="#FF5E5E"/><stop offset="1" stop-color="#FF9418"/>
      </linearGradient></defs>
      <rect width="${W}" height="${H}" fill="#FFFFFF"/>
      <rect x="${PAD}" y="218" width="72" height="6" rx="3" fill="url(#g)"/>
    </svg>`,
  );

  const logo = await sharp(logoSvg, { density: 300 }).resize({ height: LOGO_H }).png().toBuffer();

  return sharp(base)
    .composite([
      { input: logo, left: PAD, top: PAD },
      { input: await text(line, BODY, 26, MUTED), left: PAD, top: 250 },
      { input: await text(head, HEAD, head.length > 60 ? 56 : 70, INK), left: PAD, top: 300 },
      { input: await text(foot, BODY, 24, MUTED), left: PAD, top: H - 90 },
    ])
    .png({ compressionLevel: 9 })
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
