import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { SITE_URL } from "./src/config/site.js";
import { products } from "./src/data/products.js";
import { categories } from "./src/data/categories.js";
import { CARD_SIZES, GALLERY_SIZES, productImageProps } from "./src/utils/image.js";

// absolute URLs in index.html (share previews, canonical) come from one place: src/config/site.js
const siteUrl = () => ({
  name: "dudu-site-url",
  // before Vite's own %ENV% replacement, which would warn about an unknown variable
  transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("%SITE_URL%", SITE_URL) },
});

// Production build only — faster first paint on phones:
// - the main stylesheet goes inside index.html (one request less before anything shows)
// - the two Arabic fonts used in the first screen (body + headings) are preloaded
const fastFirstPaint = () => ({
  name: "dudu-fast-first-paint",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle }) {
      if (!bundle) return html;
      const files = Object.values(bundle);
      const stylesheet = /<link rel="stylesheet" crossorigin href="\/(assets\/index-[^"]+\.css)">/;
      let result = html.replace(stylesheet, (tag, fileName) => {
        const css = files.find((file) => file.fileName === fileName);
        return css ? `<style>${String(css.source)}</style>` : tag;
      });
      const fonts = files
        .filter((file) => /(readex-pro|baloo-bhaijaan-2)-arabic-wght-normal-[^/]+\.woff2$/.test(file.fileName))
        .map((file) => `<link rel="preload" href="/${file.fileName}" as="font" type="font/woff2" crossorigin />`);
      result = result.replace("<title>", `${fonts.join("\n    ")}\n    <title>`);

      // the home page is its own chunk (inner pages don't download the story): on "/" start fetching it,
      // its CSS and its imports (Framer Motion) together with the main bundle — no extra round trip
      const home = files.find((file) => file.type === "chunk" && file.facadeModuleId?.endsWith("/pages/Home/Home.jsx"));
      if (home) {
        const urls = [home.fileName, ...home.imports, ...(home.viteMetadata?.importedCss ?? [])].map((name) => `/${name}`);
        const script = `<script>if(location.pathname==="/")for(const h of ${JSON.stringify(urls)}){const l=document.createElement("link");l.href=h;l.crossOrigin="";if(h.endsWith(".css")){l.rel="preload";l.as="style"}else l.rel="modulepreload";document.head.append(l)}</script>`;
        result = result.replace("</head>", `  ${script}\n  </head>`);
      }
      // the first screen's pictures (the LCP) start loading while the app is still downloading
      result = result.replace("</head>", `  <script>${firstScreenImagesScript()}</script>\n  </head>`);
      return result;
    },
  },
});

// A single-page app only asks for a page's pictures after its JavaScript has run. This tiny script in
// index.html knows each route's first-screen pictures (from the static product data) and preloads them
// right away, with the same srcset / sizes the page uses (so nothing is downloaded twice).
// TODO (Supabase): products won't be static any more — build this map in middleware.js per request instead.
function firstScreenImagesScript() {
  const newestFirst = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const inCategory = (category) => (product) =>
    category.type === "collection" ? product.tags.includes(category.tag) : product.category === category.key;
  const card = (product) => ({ ...productImageProps(product.images[0], CARD_SIZES) });
  const map = {
    "/shop": newestFirst.slice(0, 2).map(card),
    ...Object.fromEntries(categories.map((category) => [`/shop/${category.key}`, newestFirst.filter(inCategory(category)).slice(0, 2).map(card)])),
    ...Object.fromEntries(products.map((product) => [`/product/${product.slug}`, [productImageProps(product.images[0], GALLERY_SIZES)]])),
    "/dress-dudu": ["leg-left", "body", "head"].map((name) => ({ src: `/mascot/${name}.webp` })),
  };
  return (
    `(function(){var m=${JSON.stringify(map)},l=m[location.pathname.replace(/\\/$/,"")]||[];` +
    `l.forEach(function(i){var k=document.createElement("link");k.rel="preload";k.as="image";k.href=i.src;` +
    `if(i.srcSet){k.setAttribute("imagesrcset",i.srcSet);k.setAttribute("imagesizes",i.sizes)}` +
    `k.setAttribute("fetchpriority","high");document.head.append(k)})})()`
  );
}

export default defineConfig({
  plugins: [react(), siteUrl(), fastFirstPaint()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      output: {
        // libraries in their own chunks: smaller app chunk, cached across deploys
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|cookie|set-cookie-parser)[\\/]/ },
            { name: "motion", test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
});
