// Product queries. Today they read the Excel import (data/products.js = products.generated.json + product-overrides.js);
// with Supabase only this file changes.
// Note: the home story scenes (src/sections/*) still read data/products.js directly,
// because their layouts are built synchronously before the first frame.
import { products } from "@/data/products.js";
import { categories } from "@/data/categories.js";
import { isSizeInStock, totalStock } from "@/utils/product.js";

// Copies so callers can never mutate the "database"
const respond = (data) => Promise.resolve(structuredClone(data));


function inCategory(product, categoryKey) {
  if (!categoryKey) return true;
  const category = categories.find((item) => item.key === categoryKey);
  if (category?.type === "collection") return product.tags.includes(category.tag);
  return product.category === categoryKey;
}

const SORTERS = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  // products without a price go last in both directions
  "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  "price-desc": (a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity),
};

/**
 * @param {object} [filters]
 * @param {string} [filters.category]  category or collection key ("gifts")
 * @param {string} [filters.tag]
 * @param {string[]} [filters.sizes]   any of these sizes
 * @param {string[]} [filters.colors]  any of these colour keys
 * @param {number} [filters.minPrice]
 * @param {number} [filters.maxPrice]
 * @param {boolean} [filters.inStock]  only products with stock in at least one (selected) size
 * @param {"newest"|"price-asc"|"price-desc"} [filters.sort]
 */
export async function getProducts({ category, tag, sizes = [], colors = [], minPrice, maxPrice, inStock, sort = "newest" } = {}) {
  const result = products.filter((product) => {
    if (!inCategory(product, category)) return false;
    if (tag && !product.tags.includes(tag)) return false;
    if (sizes.length && !sizes.some((size) => product.sizes.includes(size))) return false;
    if (colors.length && !product.colors.some((color) => colors.includes(color.key))) return false;
    // a price filter hides products whose price isn't set yet
    if (minPrice != null && (product.price == null || product.price < minPrice)) return false;
    if (maxPrice != null && (product.price == null || product.price > maxPrice)) return false;
    if (inStock) {
      const sizesToCheck = sizes.length ? sizes : product.sizes;
      if (!sizesToCheck.some((size) => isSizeInStock(product, size))) return false;
    }
    return true;
  });

  return respond(result.sort(SORTERS[sort] ?? SORTERS.newest));
}

export async function getProductBySlug(slug) {
  return respond(products.find((product) => product.slug === slug) ?? null);
}

export async function getProductsByIds(ids) {
  return respond(ids.map((id) => products.find((product) => product.id === id)).filter(Boolean));
}

/** Other products from the same category, the ones in stock first. */
export async function getRelatedProducts(product, limit = 4) {
  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .sort((a, b) => totalStock(b) - totalStock(a))
    .slice(0, limit);
  return respond(related);
}

// Arabic search: ignore diacritics and the common spelling variants (أ/إ/آ → ا, ة → ه, ى → ي)
export function normalizeSearchText(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // tashkeel + tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u0300-\u036f]/g, "") // Latin accents (é → e)
    .trim();
}

/** Searches names, descriptions, colours, tags and category names in both languages. */
export async function searchProducts(query) {
  const words = normalizeSearchText(query ?? "").split(/\s+/).filter(Boolean);
  if (!words.length) return respond([]);

  const result = products.filter((product) => {
    const category = categories.find((item) => item.key === product.category);
    const haystack = normalizeSearchText(
      [
        product.name.ar, product.name.en,
        product.description.ar, product.description.en,
        ...product.colors.flatMap((color) => [color.name.ar, color.name.en]),
        ...product.tags,
        category?.name.ar, category?.name.en,
      ].join(" ")
    );
    return words.every((word) => haystack.includes(word));
  });

  return respond(result);
}
