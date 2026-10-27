// Filters live in the URL so links are shareable:
// /shop/girls?size=2y,3y&color=pink&min=200&max=600&stock=1&sort=price-asc

export const SORT_OPTIONS = ["newest", "price-asc", "price-desc"];

const list = (value) => (value ? value.split(",").filter(Boolean) : []);
const number = (value) => (value === null || value === "" || Number.isNaN(Number(value)) ? undefined : Number(value));

export function readFilters(searchParams) {
  const sort = searchParams.get("sort");
  return {
    tag: searchParams.get("tag") ?? undefined,
    sizes: list(searchParams.get("size")),
    colors: list(searchParams.get("color")),
    minPrice: number(searchParams.get("min")),
    maxPrice: number(searchParams.get("max")),
    inStock: searchParams.get("stock") === "1",
    sort: SORT_OPTIONS.includes(sort) ? sort : "newest",
  };
}

export function writeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.sizes.length) params.set("size", filters.sizes.join(","));
  if (filters.colors.length) params.set("color", filters.colors.join(","));
  if (filters.minPrice != null) params.set("min", filters.minPrice);
  if (filters.maxPrice != null) params.set("max", filters.maxPrice);
  if (filters.inStock) params.set("stock", "1");
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  return params;
}

/** How many filters are on (sort and tag don't count) — shown on the mobile button */
export const activeFilterCount = (filters) =>
  filters.sizes.length + filters.colors.length + (filters.minPrice != null || filters.maxPrice != null ? 1 : 0) + (filters.inStock ? 1 : 0);

export const toggleInList = (values, value) =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
