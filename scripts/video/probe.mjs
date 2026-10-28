// Development aid: prints positions / attributes of the elements the scenes use, and saves screenshots.
// node scripts/video/probe.mjs [16x9|9x16]
import { chromium } from "playwright";
import { FORMATS, Recorder } from "./engine.mjs";
import { giftList, loggedIn, seed, withChild } from "./seeds.mjs";

const format = FORMATS[process.argv[2] ?? "16x9"];
const browser = await chromium.launch();
const rec = new Recorder(browser, format);

async function probe(name, path, seedData, selectors) {
  await rec.open(path, { seed: seedData });
  const info = await rec.page.evaluate((selectors) => {
    const out = {};
    for (const selector of selectors) {
      out[selector] = [...document.querySelectorAll(selector)].slice(0, 12).map((element) => {
        const box = element.getBoundingClientRect();
        return `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)} | ${element.outerHTML.slice(0, 160).replace(/\s+/g, " ")}`;
      });
    }
    out.scrollHeight = document.documentElement.scrollHeight;
    return out;
  }, selectors);
  console.log(`\n=== ${name} (${format.key})`);
  for (const [key, value] of Object.entries(info)) console.log(key, Array.isArray(value) ? `\n  ${value.join("\n  ")}` : value);
  await rec.page.screenshot({ path: `video-output/work/probe-${format.key}-${name}.png`, scale: "css" });
  await rec.close();
}

await probe("shop", "/shop/newborn", seed(withChild), [
  ".shop-filters label.filter-chip",
  "button.shop-filters-toggle",
  ".product-card-name a",
]);
await probe("dress", "/dress-dudu", seed(withChild), ["button.dress-filter", "button.dress-tray-item", ".dressable-dudu-canvas", "button.dress-done"]);
await probe("giftlist", "/gift-list/leila26a", seed(giftList()), [
  "section.share-bar",
  ".gift-list-owner-actions a",
  "li.owner-gift-item",
]);
await probe("checkout", "/checkout", seed(loggedIn, { cart: [{ productId: "romper-floral-pink", size: "3-6m", quantity: 1, gift: null }] }), [
  "button.checkout-submit",
  "#field-name",
  "#field-street",
]);
await browser.close();
