// Web app manifest. Icons come from src/pages/icons/[name].png.ts.
import type { APIRoute } from "astro";
import { SITE, href } from "../lib/site";

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: SITE.name,
      short_name: SITE.name,
      description: SITE.description,
      start_url: href("/"),
      display: "browser",
      background_color: "#FFFFFF",
      theme_color: "#FFFFFF",
      icons: [
        { src: href("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
        { src: href("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      ],
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
