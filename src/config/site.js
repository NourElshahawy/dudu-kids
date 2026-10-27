// The public address of the site: used for share previews (og:url, og:image), canonical links and the sitemap.
// Plain JS on purpose — vite.config.js, scripts/sitemap.mjs and middleware.js read it too.
// TODO: the real domain before launch (the Vercel URL for now).
export const SITE_URL = "https://dudu-kids.vercel.app";

/** "/product/x" → "https://…/product/x" */
export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
