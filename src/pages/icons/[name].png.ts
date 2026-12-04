/**
 * Favicon and app icons, generated at build time from the brand icon file
 * (public/brand/AIFUTURENAMA-icon.svg). The icon is scaled to fit, never
 * stretched or recoloured. Uses sharp, which Astro already ships.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { BRAND } from "../../lib/site";

const iconSvg = fs.readFileSync(path.join(process.cwd(), "public", BRAND.icon));

/** size in px; pad = share of the square left clear on each side; bg = solid background or none. */
export const ICONS: Record<string, { size: number; pad: number; bg?: string }> = {
  "favicon-32": { size: 32, pad: 0 },
  "apple-touch-icon": { size: 180, pad: 0.12, bg: "#FFFFFF" },
  "icon-192": { size: 192, pad: 0.12, bg: "#FFFFFF" },
  "icon-512": { size: 512, pad: 0.12, bg: "#FFFFFF" },
};

export const getStaticPaths: GetStaticPaths = () =>
  Object.keys(ICONS).map((name) => ({ params: { name } }));

export const GET: APIRoute = async ({ params }) => {
  const { size, pad, bg } = ICONS[params.name as string];
  const inner = Math.round(size * (1 - 2 * pad));
  const mark = await sharp(iconSvg, { density: 600 })
    .resize({ width: inner, height: inner, fit: "inside" })
    .png()
    .toBuffer();
  const png = await sharp({
    create: { width: size, height: size, channels: 4, background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: mark, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
