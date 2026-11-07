// Excel → site products.
//   npm run products:import    reads products-import/products.xlsx → src/data/products.generated.json
//                              + copies the photos from products-import/images/ to public/products/
//   npm run products:import -- --check   only validates the sheet (writes nothing)
//   npm run products:template  writes products-import/products-template.xlsx (header + 3 sample rows)
//
// Rows with problems are skipped and listed; the rest still import. The exit code is non-zero only when
// nothing could be imported (the site's current products are then left as they are).
// The xlsx files the shop edits are never deleted or overwritten (the template command only writes the template).
// Uses SheetJS (devDependency) — Node only, never part of the browser bundle.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as XLSX from "xlsx";
import { sizes as SIZE_LIST } from "../src/data/sizes.js";
import { productOverrides } from "../src/data/product-overrides.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const IMPORT_DIR = join(ROOT, "products-import");
// --file <path>: read another workbook · --check: report only, write nothing
const argValue = (name) => {
  const index = process.argv.indexOf(name);
  return index > 0 ? process.argv[index + 1] : null;
};
const WORKBOOK = argValue("--file") ? resolve(argValue("--file")) : join(IMPORT_DIR, "products.xlsx");
const CHECK_ONLY = process.argv.includes("--check");
const TEMPLATE = join(IMPORT_DIR, "products-template.xlsx");
const IMAGES_DIR = join(IMPORT_DIR, "images");
const PUBLIC_DIR = join(ROOT, "public", "products");
// the site also uses a 480px and a 320px copy of every photo (src/utils/image.js)
const IMAGE_COPIES = ["480", "320"];
const OUTPUT = join(ROOT, "src", "data", "products.generated.json");

export const COLUMNS = [
  "sku", "name_ar", "name_en", "description_ar", "description_en", "category", "tags",
  "price", "compare_at_price", "sizes", "colors", "stock", "images", "home_section",
];
const REQUIRED_COLUMNS = ["sku", "name_ar", "name_en", "category", "price", "sizes", "stock", "images"];

const SIZE_KEYS = SIZE_LIST.map((size) => size.key);
const HOME_SECTIONS = ["clothesline", "wardrobe"];
const IMAGE_TYPES = [".webp", ".jpg", ".jpeg", ".png", ".avif"];
const NEUTRAL_HEX = "#d9d4cc"; // a colour written without a hex code

// ---------------------------------------------------------------- text helpers

// Arabic letters normalised so "أولاد" = "اولاد", "مواليد " = "مواليد"
const normalizeArabic = (text) =>
  text.replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const clean = (value) => normalizeArabic(String(value ?? "").trim().toLowerCase()).replace(/\s+/g, " ");

const CATEGORIES = {
  newborn: "newborn", "new born": "newborn", "new-born": "newborn", مواليد: "newborn", "حديثي الولاده": "newborn",
  girls: "girls", girl: "girls", بنات: "girls", بنت: "girls",
  boys: "boys", boy: "boys", ولاد: "boys", اولاد: "boys", ولد: "boys",
};

// "٣٫٥" / "1,050" / "1050 ج.م" → number (or NaN)
function toNumber(value) {
  if (typeof value === "number") return value;
  const text = String(value ?? "")
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    .replace(/٫/g, ".")
    .replace(/[,،٬\s]/g, "")
    .replace(/(ج\.?م\.?|جنيه|egp|le)$/i, "");
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

// "a, b، c" → ["a", "b", "c"]
const splitList = (value) =>
  String(value ?? "")
    .split(/[,،]/)
    .map((part) => part.trim())
    .filter(Boolean);

export const kebab = (text) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// ---------------------------------------------------------------- one row → one product

/**
 * Returns { product, errors, warnings }. errors / warnings = [{ column, message }].
 * The product is null when the row has an error.
 */
function parseRow(row, imageFiles) {
  const errors = [];
  const warnings = [];
  const fail = (column, message) => errors.push({ column, message });
  const warn = (column, message) => warnings.push({ column, message });
  const cell = (column) => String(row[column] ?? "").trim();

  const sku = cell("sku");
  if (!sku) fail("sku", "missing (every product needs its own code)");
  else if (/\s/.test(sku)) fail("sku", `"${sku}" has spaces — use letters, numbers and - only`);

  const name = { ar: cell("name_ar"), en: cell("name_en") };
  if (!name.ar) fail("name_ar", "missing");
  if (!name.en) fail("name_en", "missing");
  const description = { ar: cell("description_ar"), en: cell("description_en") };

  const rawCategory = cell("category");
  const category = CATEGORIES[clean(rawCategory)];
  if (!rawCategory) fail("category", "missing (newborn / girls / boys — مواليد / بنات / ولاد)");
  else if (!category) fail("category", `unknown "${rawCategory}" (use newborn / girls / boys — مواليد / بنات / ولاد)`);

  const tags = [...new Set(splitList(row.tags).map(kebab).filter(Boolean))];

  const price = toNumber(row.price);
  if (cell("price") === "") fail("price", "missing");
  else if (Number.isNaN(price)) fail("price", `"${cell("price")}" is not a number`);

  let compareAtPrice = null;
  if (cell("compare_at_price") !== "") {
    const value = toNumber(row.compare_at_price);
    if (Number.isNaN(value)) fail("compare_at_price", `"${cell("compare_at_price")}" is not a number`);
    else if (!Number.isNaN(price) && value <= price) warn("compare_at_price", `${value} is not higher than the price ${price} — ignored`);
    else compareAtPrice = value;
  }

  // sizes, in the site's order (smallest first)
  const listedSizes = splitList(row.sizes).map((size) => size.toLowerCase().replace(/\s+/g, ""));
  const unknownSizes = listedSizes.filter((size) => !SIZE_KEYS.includes(size));
  if (!listedSizes.length) fail("sizes", "missing");
  if (unknownSizes.length) fail("sizes", `not in src/data/sizes.js: ${unknownSizes.join(", ")} (allowed: ${SIZE_KEYS.join(", ")})`);
  const productSizes = SIZE_KEYS.filter((key) => listedSizes.includes(key));

  // stock: one number for every size, or "0-3m:5, 3-6m:2"
  const stock = Object.fromEntries(productSizes.map((size) => [size, 0]));
  const rawStock = cell("stock");
  const single = toNumber(row.stock);
  if (rawStock === "") fail("stock", "missing (one number, or per size like 0-3m:5, 3-6m:2)");
  else if (!Number.isNaN(single)) {
    if (!Number.isInteger(single)) fail("stock", `"${rawStock}" must be a whole number`);
    else productSizes.forEach((size) => (stock[size] = single));
  } else {
    for (const part of splitList(rawStock)) {
      const [rawSize, rawCount, extra] = part.split(":").map((piece) => piece.trim());
      const size = (rawSize ?? "").toLowerCase().replace(/\s+/g, "");
      const count = toNumber(rawCount);
      if (extra !== undefined || rawCount === undefined || !Number.isInteger(count)) fail("stock", `"${part}" should look like 3-6m:2`);
      else if (!productSizes.includes(size)) fail("stock", `size "${rawSize}" is not in this row's sizes`);
      else stock[size] = count;
    }
    const missing = productSizes.filter((size) => !splitList(rawStock).some((part) => part.split(":")[0].trim().toLowerCase() === size));
    if (missing.length && !errors.some((error) => error.column === "stock")) warn("stock", `no stock given for ${missing.join(", ")} — set to 0`);
  }

  // colours: "وردي|Pink|#f4b6c2", "وردي|Pink", "Pink", "Pink|#f4b6c2"
  const colors = [];
  splitList(row.colors).forEach((entry, index) => {
    const parts = entry.split("|").map((part) => part.trim()).filter(Boolean);
    const hexPart = parts.at(-1)?.startsWith("#") ? parts.pop() : null;
    if (hexPart && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hexPart)) {
      fail("colors", `"${hexPart}" in "${entry}" is not a valid hex colour (e.g. #f4b6c2)`);
      return;
    }
    if (!parts.length || parts.length > 2) {
      fail("colors", `"${entry}" should look like وردي|Pink|#f4b6c2`);
      return;
    }
    const [ar, en = parts[0]] = parts;
    const key = kebab(en) || `color-${index + 1}`;
    if (colors.some((color) => color.key === key)) {
      fail("colors", `"${en}" is listed twice`);
      return;
    }
    colors.push({ key, name: { ar, en }, hex: (hexPart ?? NEUTRAL_HEX).toLowerCase() });
  });

  // images: file names in products-import/images/ (first = main picture). Exact spelling: the live server
  // is case-sensitive even though Windows is not.
  const images = [];
  const listedImages = splitList(row.images);
  if (!listedImages.length) fail("images", "missing (at least one photo)");
  for (const file of listedImages) {
    if (/\s/.test(file)) fail("images", `"${file}" has spaces in its name — rename the file without spaces`);
    else if (!IMAGE_TYPES.includes(extname(file).toLowerCase())) fail("images", `"${file}" — use ${IMAGE_TYPES.join(" / ")}`);
    else if (!imageFiles.includes(file)) {
      const sameIgnoringCase = imageFiles.find((name) => name.toLowerCase() === file.toLowerCase());
      fail("images", sameIgnoringCase ? `"${file}" — the file is called "${sameIgnoringCase}" (capital letters must match)` : `"${file}" not found in products-import/images/`);
    } else images.push(file);
  }

  const rawHome = clean(row.home_section);
  const homeSection = rawHome ? (HOME_SECTIONS.includes(rawHome) ? rawHome : undefined) : null;
  if (homeSection === undefined) fail("home_section", `unknown "${cell("home_section")}" (clothesline / wardrobe, or leave empty)`);

  if (errors.length) return { product: null, errors, warnings };

  return {
    product: {
      id: sku,
      sku,
      slug: null, // set once every row is read (duplicates need the whole sheet)
      name,
      description,
      category,
      tags,
      price,
      compareAtPrice,
      images: images.map((file) => `/products/${file}`),
      sizes: productSizes,
      colors,
      stock,
      homeSection,
      dressAnchor: null, // from src/data/product-overrides.js
    },
    imageFiles: images,
    errors,
    warnings,
  };
}

// ---------------------------------------------------------------- photos

const sameFile = (a, b) => existsSync(b) && readFileSync(a).equals(readFileSync(b));

/** Copies the photo to public/products/ (+ the 480/320 folders). Returns "copied" | "unchanged". */
function copyImage(file) {
  const source = join(IMAGES_DIR, file);
  const target = join(PUBLIC_DIR, file);
  const changed = !sameFile(source, target);
  if (changed) copyFileSync(source, target);
  // no resizing tool here: a new or changed photo is used as-is for the small copies too
  // (a properly resized copy that is already there is kept as long as the photo doesn't change)
  for (const width of IMAGE_COPIES) {
    const copy = join(PUBLIC_DIR, width, file);
    if (changed || !existsSync(copy)) copyFileSync(source, copy);
  }
  return changed ? "copied" : "unchanged";
}

// ---------------------------------------------------------------- workbook writing (template)

const COLUMN_HELP = [
  ["sku", "كود المنتج (مطلوب، مايتكررش، من غير مسافات)", "Product code (required, unique, no spaces)"],
  ["name_ar", "الاسم بالعربي (مطلوب)", "Arabic name (required)"],
  ["name_en", "الاسم بالإنجليزي (مطلوب، ومنه بيتعمل لينك المنتج)", "English name (required, the product link is made from it)"],
  ["description_ar", "الوصف بالعربي (اختياري)", "Arabic description (optional)"],
  ["description_en", "الوصف بالإنجليزي (اختياري)", "English description (optional)"],
  ["category", "مواليد / بنات / ولاد  (أو newborn / girls / boys)", "newborn / girls / boys (or مواليد / بنات / ولاد)"],
  ["tags", "كلمات مفصولة بفاصلة: jackets, winter, rompers, sets, pants, gift-set", "Comma separated: jackets, winter, rompers, sets, pants, gift-set"],
  ["price", "السعر بالجنيه (رقم، مطلوب)", "Price in EGP (number, required)"],
  ["compare_at_price", "السعر القديم لو في خصم (اختياري، بيظهر مشطوب)", "Old price when on sale (optional, shown struck through)"],
  ["sizes", `المقاسات مفصولة بفاصلة: ${SIZE_KEYS.join(", ")}`, `Comma separated sizes: ${SIZE_KEYS.join(", ")}`],
  ["colors", "الألوان: عربي|English|#hex  مثال: وردي|Pink|#f4b6c2", "Colours: عربي|English|#hex  e.g. وردي|Pink|#f4b6c2"],
  ["stock", "رقم واحد لكل المقاسات، أو لكل مقاس: 0-3m:5, 3-6m:2", "One number for every size, or per size: 0-3m:5, 3-6m:2"],
  ["images", "أسماء الصور في فولدر images مفصولة بفاصلة (الأولى = الأساسية)", "Photo file names in the images folder (first = main photo)"],
  ["home_section", "اختياري: clothesline (حبل الغسيل) أو wardrobe (الدولاب)", "Optional: clothesline or wardrobe (home page story)"],
];

const SAMPLE_ROWS = [
  {
    sku: "SAMPLE-001", name_ar: "مثال: أفرول قطن", name_en: "Sample Cotton Romper",
    description_ar: "وصف تجريبي — امسحي الصف ده", description_en: "Sample description — delete this row",
    category: "مواليد", tags: "rompers, gift-set", price: 100, compare_at_price: "",
    sizes: "0-3m, 3-6m", colors: "أبيض|White|#ffffff", stock: 5, images: "sample-1.webp", home_section: "",
  },
  {
    sku: "SAMPLE-002", name_ar: "مثال: جاكيت شتوي", name_en: "Sample Winter Jacket",
    description_ar: "", description_en: "",
    category: "girls", tags: "jackets, winter", price: 200, compare_at_price: 250,
    sizes: "2y, 3y, 4y", colors: "وردي|Pink|#f4b6c2, كحلي|Navy", stock: "2y:3, 3y:0, 4y:1", images: "sample-2.webp, sample-2-back.webp", home_section: "",
  },
  {
    sku: "SAMPLE-003", name_ar: "مثال: بنطلون جينز", name_en: "Sample Denim Pants",
    description_ar: "", description_en: "",
    category: "ولاد", tags: "pants", price: 300, compare_at_price: "",
    sizes: "5y, 6y", colors: "جينز|Denim|#3f5470", stock: 4, images: "sample-3.webp", home_section: "",
  },
];

/** A workbook with the "products" sheet (header + rows) and an "تعليمات" sheet explaining the columns. */
export function buildWorkbook(rows) {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(rows, { header: COLUMNS });
  sheet["!cols"] = COLUMNS.map((column) => ({ wch: column.startsWith("description") ? 50 : column === "stock" || column === "colors" ? 34 : 18 }));
  XLSX.utils.book_append_sheet(workbook, sheet, "products");
  const help = XLSX.utils.aoa_to_sheet([["column", "عربي", "English"], ...COLUMN_HELP]);
  help["!cols"] = [{ wch: 18 }, { wch: 70 }, { wch: 70 }];
  XLSX.utils.book_append_sheet(workbook, help, "تعليمات");
  return workbook;
}

const writeWorkbook = (workbook, path) => writeFileSync(path, XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }));

// ---------------------------------------------------------------- report

const pad = (text, width) => {
  const value = String(text);
  return value.length > width ? `${value.slice(0, width - 1)}…` : value.padEnd(width);
};

function printIssues(title, issues) {
  if (!issues.length) return;
  console.log(`\n${title}`);
  console.log(`  ${pad("row", 5)} ${pad("sku", 22)} ${pad("column", 17)} problem`);
  console.log(`  ${"-".repeat(5)} ${"-".repeat(22)} ${"-".repeat(17)} ${"-".repeat(40)}`);
  for (const issue of issues) console.log(`  ${pad(issue.row, 5)} ${pad(issue.sku || "—", 22)} ${pad(issue.column, 17)} ${issue.message}`);
}

// ---------------------------------------------------------------- main

function writeTemplate() {
  mkdirSync(join(IMPORT_DIR, "images"), { recursive: true });
  writeWorkbook(buildWorkbook(SAMPLE_ROWS), TEMPLATE);
  console.log(`✓ Template written: products-import/products-template.xlsx (header + ${SAMPLE_ROWS.length} sample rows)`);
  console.log("  products-import/products.xlsx was not touched.");
}

function importProducts() {
  if (!existsSync(WORKBOOK)) {
    console.error(`✗ ${WORKBOOK} not found.`);
    console.error("  Run  npm run products:template  and save a copy as products.xlsx.");
    process.exit(1);
  }
  mkdirSync(IMAGES_DIR, { recursive: true });
  for (const width of ["", ...IMAGE_COPIES]) mkdirSync(join(PUBLIC_DIR, width), { recursive: true });

  const workbook = XLSX.read(readFileSync(WORKBOOK), { type: "buffer" });
  const sheetName = workbook.SheetNames.includes("products") ? "products" : workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  // headers are matched case/space tolerant: "Name AR" → name_ar
  const header = (XLSX.utils.sheet_to_json(sheet, { header: 1, range: 0 })[0] ?? []).map((name) => String(name ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_"));
  const missingColumns = REQUIRED_COLUMNS.filter((column) => !header.includes(column));
  if (missingColumns.length) {
    console.error(`✗ The "${sheetName}" sheet is missing these columns in its first row: ${missingColumns.join(", ")}`);
    process.exit(1);
  }
  const rows = XLSX.utils.sheet_to_json(sheet, { header, range: 1, defval: "", blankrows: false });

  const imageFiles = readdirSync(IMAGES_DIR);
  const previous = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : [];
  const previousById = new Map(previous.map((product) => [product.id, product]));
  const today = new Date().toISOString().slice(0, 10);

  const skipped = [];
  const warnings = [];
  const imported = [];
  const seenSkus = new Map(); // sku → row
  const photos = new Set();

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // Excel row (1 = header)
    if (Object.values(row).every((value) => String(value).trim() === "")) return;
    const result = parseRow(row, imageFiles);
    const sku = String(row.sku ?? "").trim();

    if (sku && seenSkus.has(sku.toLowerCase())) {
      result.errors.push({ column: "sku", message: `duplicate — already used in row ${seenSkus.get(sku.toLowerCase())}` });
      result.product = null;
    } else if (sku) seenSkus.set(sku.toLowerCase(), rowNumber);

    if (!result.product) {
      result.errors.forEach((error) => skipped.push({ row: rowNumber, sku, ...error }));
      return;
    }
    result.warnings.forEach((warning) => warnings.push({ row: rowNumber, sku, ...warning }));
    // first imported = keeps its date; new products get today's (the "newest" sort)
    result.product.createdAt = previousById.get(result.product.id)?.createdAt ?? today;
    result.imageFiles.forEach((file) => photos.add(file));
    imported.push({ row: rowNumber, product: result.product });
  });

  // slugs: the English name, + the sku when two products share a name (or an override pins one)
  const taken = new Set(imported.map(({ product }) => productOverrides[product.id]?.slug).filter(Boolean));
  for (const { product } of imported) {
    const pinned = productOverrides[product.id]?.slug;
    if (pinned) {
      product.slug = pinned;
      continue;
    }
    const base = kebab(product.name.en) || kebab(product.sku);
    product.slug = taken.has(base) ? `${base}-${kebab(product.sku)}` : base;
    taken.add(product.slug);
  }

  const unknownOverrides = Object.keys(productOverrides).filter((id) => !imported.some(({ product }) => product.id === id));

  // ---- report
  const skippedRows = new Set(skipped.map((issue) => issue.row));
  console.log("\ndudu kids — product import");
  console.log(`  file:      ${WORKBOOK} (sheet "${sheetName}")${CHECK_ONLY ? "  [check only — nothing written]" : ""}`);
  console.log(`  imported:  ${imported.length} product(s)`);
  console.log(`  skipped:   ${skippedRows.size} row(s) with errors`);
  printIssues("✗ Skipped rows (fix them and run the import again):", skipped);
  printIssues("! Warnings (imported anyway):", warnings);
  if (unknownOverrides.length) console.log(`\n! src/data/product-overrides.js has entries for skus that are not in the sheet: ${unknownOverrides.join(", ")}`);

  if (!imported.length) {
    console.error("\n✗ Nothing could be imported — the site's current products were left as they are.");
    process.exit(1);
  }

  if (CHECK_ONLY) return;

  let copied = 0;
  for (const file of photos) if (copyImage(file) === "copied") copied += 1;
  writeFileSync(OUTPUT, `${JSON.stringify(imported.map(({ product }) => product), null, 2)}\n`);

  const byCategory = imported.reduce((counts, { product }) => ({ ...counts, [product.category]: (counts[product.category] ?? 0) + 1 }), {});
  console.log(`\n✓ Photos: ${copied} copied, ${photos.size - copied} unchanged → public/products/`);
  console.log(`✓ Categories: ${["newborn", "girls", "boys"].map((key) => `${key} ${byCategory[key] ?? 0}`).join(" · ")}`);
  console.log("✓ Written: src/data/products.generated.json");
  console.log("\n  Photos go in products-import/images/ with the exact file names written in the images column.");
  console.log("  Next: check the site with  npm run dev , then commit and push.\n");
}

// run only from the command line (other scripts may import buildWorkbook)
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--template")) writeTemplate();
  else importProducts();
}
