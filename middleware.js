// Vercel Routing Middleware (works with Vite on Vercel). Runs ONLY for gift list links — see `config` —
// so every other route is served exactly as before, without this code.
// It returns index.html with the list's own share preview (crawlers like WhatsApp don't run JavaScript).
import { giftListPreviewHtml } from "./seo/giftListPreview.js";
import { SITE_URL } from "./src/config/site.js";

export const config = { matcher: "/gift-list/:id" };

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === "/gift-list/new") return undefined; // the create page: untouched

  const page = await fetch(new URL("/index.html", url));
  if (!page.ok) return undefined; // anything unexpected: fall back to the normal response

  const html = giftListPreviewHtml(await page.text(), { pageUrl: request.url, siteUrl: SITE_URL });
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
