// Share preview for gift list links (/gift-list/<id>?d=<snapshot>).
// WhatsApp / Facebook crawlers don't run JavaScript, so middleware.js puts these tags into index.html
// on the server. Pure functions only (no DOM, no Node APIs): they run on Vercel's edge and in `npm test`.

export const FALLBACK_TITLE = "لستة هدايا السبوع";
export const INVITE = "اختاروا هدية للبيبي من اللستة 🎁 واللي اتشرى بيتعلّم عليه علشان محدش يجيب نفس الحاجة مرتين.";
const NAME_MAX = 40;

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

/** the baby's / parent's name from the ?d= snapshot (same format as src/services/giftLists.js), or null */
export function namesFromSnapshot(value) {
  if (!value || value.length > 8000) return null;
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    const clean = (name) => (typeof name === "string" ? name.trim().slice(0, NAME_MAX) : "") || null;
    const babyName = clean(data?.b);
    const parentName = clean(data?.p);
    return babyName || parentName ? { babyName, parentName } : null;
  } catch {
    return null;
  }
}

/** "لستة سبوع بيبي ليلى" (the baby's name, else the parent's), or the generic title */
export function giftListTitle(names) {
  const name = names?.babyName || names?.parentName;
  return name ? `لستة سبوع بيبي ${name}` : FALLBACK_TITLE;
}

/** replaces the content of <meta {attribute}="{key}" content="…"> (as written in index.html) */
function setMeta(html, attribute, key, value) {
  const pattern = new RegExp(`(<meta\\s+${attribute}="${key.replace(/[.:]/g, "\\$&")}"\\s+content=")[^"]*(")`);
  return html.replace(pattern, (match, start, end) => `${start}${value}${end}`);
}

/**
 * index.html with the gift list's share tags.
 * pageUrl: the requested URL (kept with its ?d= so the preview opens the same list); siteUrl: SITE_URL.
 */
export function giftListPreviewHtml(html, { pageUrl, siteUrl }) {
  const url = new URL(pageUrl);
  const title = escapeHtml(giftListTitle(namesFromSnapshot(url.searchParams.get("d"))));
  const description = escapeHtml(INVITE);
  const image = escapeHtml(`${siteUrl}/og/og-gift-list.jpg`);
  const link = escapeHtml(`${siteUrl}${url.pathname}${url.search}`);

  let result = html.replace(/<title>[^<]*<\/title>/, `<title>${title} | دودو كيدز</title>`);
  result = setMeta(result, "name", "description", description);
  result = setMeta(result, "property", "og:title", title);
  result = setMeta(result, "property", "og:description", description);
  result = setMeta(result, "property", "og:url", link);
  result = setMeta(result, "property", "og:image", image);
  result = setMeta(result, "property", "og:image:alt", title);
  result = setMeta(result, "name", "twitter:title", title);
  result = setMeta(result, "name", "twitter:description", description);
  result = setMeta(result, "name", "twitter:image", image);
  // a private list: keep it out of search results
  return result.replace("</head>", `  <meta name="robots" content="noindex" />\n  </head>`);
}
