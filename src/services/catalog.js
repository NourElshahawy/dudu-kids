// Categories and sizes. Today static files; later Supabase tables.
import { categories } from "@/data/categories.js";
import { sizes } from "@/data/sizes.js";

const respond = (data) => Promise.resolve(structuredClone(data));

export async function getCategories() {
  return respond(categories);
}

export async function getCategory(key) {
  return respond(categories.find((category) => category.key === key) ?? null);
}

export async function getSizes() {
  return respond(sizes);
}
