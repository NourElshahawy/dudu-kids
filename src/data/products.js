// The shop's products = the Excel import + what Excel can't express.
//   products.generated.json  ← written by  npm run products:import  (from products-import/products.xlsx) — don't edit by hand
//   product-overrides.js     ← dressAnchor ("لبّس دودو"), pinned slugs, homeSection — edit by hand, keyed by sku
// Same shape as the future Supabase "products" table:
//   id, sku, slug, name{ar,en}, description{ar,en}, category, tags, price, compareAtPrice, images, sizes,
//   colors[{ key, name{ar,en}, hex }], stock{ size: count }, homeSection, dressAnchor, createdAt
// price: number in EGP (null is still handled safely: the price is just not shown)
//
// Only src/services/* read this file — plus the home story scenes (src/sections/*), vite.config.js and
// scripts/sitemap.mjs, which need the list synchronously. Plain JS (+ a JSON import) so Node can read it too.
import generated from "./products.generated.json" with { type: "json" };
import { productOverrides } from "./product-overrides.js";

export const products = generated.map((product) => ({
  ...product,
  ...productOverrides[product.id],
  dressAnchor: productOverrides[product.id]?.dressAnchor ?? product.dressAnchor ?? null,
}));
