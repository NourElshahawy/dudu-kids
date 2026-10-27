// Writes dist/sitemap.xml after `vite build` (npm run build runs it). No libraries.
// The public pages only — account, checkout, cart, orders and gift lists stay out (see public/robots.txt).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { absoluteUrl } from "../src/config/site.js";
import { products } from "../src/data/products.js";
import { categories } from "../src/data/categories.js";

const PAGES = [
  "/",
  "/shop",
  ...categories.map((category) => `/shop/${category.key}`),
  ...products.map((product) => `/product/${product.slug}`),
  "/sizes",
  "/shipping",
  "/returns",
  "/contact",
  "/about",
  "/faq",
  "/dress-dudu",
  "/grow-with-dudu",
  "/dudu-again",
  "/gift-list/new",
  "/privacy",
  "/terms",
];

const escapeXml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((path) => `  <url><loc>${escapeXml(absoluteUrl(path))}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;

const target = fileURLToPath(new URL("../dist/sitemap.xml", import.meta.url));
writeFileSync(target, xml);
console.log(`sitemap: ${PAGES.length} pages → dist/sitemap.xml`);
