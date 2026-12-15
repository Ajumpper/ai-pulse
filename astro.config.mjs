import { defineConfig } from "astro/config";

// On Vercel the production domain is used when SITE_URL is not set.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// SITE_URL and BASE_PATH are optional. Set BASE_PATH (e.g. "/ai-pulse") when
// the site is served from a sub-folder; every internal link respects it.
export default defineConfig({
  site: process.env.SITE_URL || (vercel && `https://${vercel}`) || "https://ajumpper.github.io/ai-pulse",
  base: process.env.BASE_PATH || "/",
  output: "static",
});
