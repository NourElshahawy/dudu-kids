// The storyboard: one entry per scene. record(rec, mobile) drives the site frame by frame.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { LIST_ID, giftList, loggedIn, seed, withChild } from "./seeds.mjs";

const pageUrl = (name) => pathToFileURL(resolve("scripts/video/pages", name)).href;
const cart = (lines) => ({ cart: lines.map((line) => ({ quantity: 1, gift: null, ...line })) });

/** centre of the matching element nearest the middle of the screen (inside it) */
async function middleMost(rec, selector) {
  return rec.page.evaluate((selector) => {
    let best = null;
    let bestDistance = Infinity;
    for (const element of document.querySelectorAll(selector)) {
      const box = element.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      if (!box.width || x < 30 || x > innerWidth - 30 || y < 100 || y > innerHeight - 100) continue;
      const distance = Math.abs(x - innerWidth / 2) + Math.abs(y - innerHeight / 2) * 0.3;
      if (distance < bestDistance) [best, bestDistance] = [{ x, y }, distance];
    }
    return best;
  }, selector);
}

/** eased sideways scroll of a scroller so `item` ends up in the middle (a swipe) */
async function swipeTo(rec, scroller, item, seconds) {
  const delta = await rec.page.evaluate(({ scroller, item }) => {
    const box = document.querySelector(item).getBoundingClientRect();
    const area = document.querySelector(scroller).getBoundingClientRect();
    return box.x + box.width / 2 - (area.x + area.width / 2);
  }, { scroller, item });
  const start = await rec.page.evaluate((scroller) => document.querySelector(scroller).scrollLeft, scroller);
  await rec.tween(seconds, start, start + delta, (value) =>
    rec.page.evaluate(({ scroller, value }) => (document.querySelector(scroller).scrollLeft = value), { scroller, value }),
  );
}

export const SCENES = [
  {
    key: "intro",
    async record(rec) {
      await rec.open(pageUrl("intro.html"));
      await rec.restartAnimations();
      await rec.hold(5);
    },
  },
  {
    key: "clothesline",
    caption: { ar: "دودو بيمشي على حبل الغسيل… دوسي على أي قطعة تقع في السبت", en: "Dudu walks the clothesline… tap any piece and it drops into the basket", icon: "balloon-mint.webp" },
    async record(rec, mobile) {
      await rec.open("/");
      await rec.hold(1.2);
      await rec.scrollTo(await rec.sectionY(".clothesline-section", 0.4), mobile ? 8 : 9);
      await rec.hold(0.3);
      const piece = await middleMost(rec, "button.hanging-garment");
      if (piece) {
        await rec.showCursor();
        await rec.moveTo(piece, 0.8);
        await rec.click(1.6);
        await rec.hideCursor();
      }
      await rec.scrollTo(await rec.sectionY(".clothesline-section", 0.975), mobile ? 7 : 8);
      await rec.hold(0.6);
    },
  },
  {
    key: "wardrobe",
    caption: { ar: "دولاب دودو: كل جاكيت بيتعرض لوحده", en: "Dudu's wardrobe: every jacket gets its own showcase", icon: "balloon-blue.webp" },
    async record(rec, mobile) {
      await rec.open("/");
      await rec.jumpTo(await rec.sectionY(".wardrobe-section", 0));
      await rec.hold(0.6);
      await rec.scrollTo(await rec.sectionY(".wardrobe-section", 0.29), mobile ? 4.5 : 5);
      await rec.scrollTo(await rec.sectionY(".wardrobe-section", 0.7), mobile ? 9 : 10.5);
      await rec.hold(0.8);
    },
  },
  {
    key: "gift",
    caption: { ar: "هدية السبوع بتتفتح قدامك", en: "The newborn gift box opens in front of you", icon: "balloon-peach.webp" },
    async record(rec, mobile) {
      await rec.open("/");
      await rec.jumpTo(await rec.sectionY(".gift-section", 0));
      await rec.hold(0.5);
      await rec.scrollTo(await rec.sectionY(".gift-section", 0.86), mobile ? 10.5 : 11.5);
      await rec.hold(1.8);
    },
  },
  {
    key: "night",
    caption: { ar: "ومميزات مش هتلاقيها في أي متجر تاني ↓", en: "…and features you won't find in any other store", icon: "balloon-lavender.webp" },
    async record(rec, mobile) {
      await rec.open("/");
      await rec.jumpTo(await rec.sectionY(".night-story", 0.07));
      await rec.hold(0.3);
      await rec.scrollTo(await rec.sectionY(".night-story", 0.93), mobile ? 8 : 8.5);
      await rec.hold(1.2);
    },
  },
  {
    key: "menu",
    caption: { ar: "القائمة بلالين", en: "The menu is a bunch of balloons", icon: "balloon-lavender.webp" },
    async record(rec) {
      await rec.open("/");
      await rec.hold(0.6);
      await rec.showCursor();
      await rec.clickOn("button.menu-balloon", { seconds: 0.8, after: 0 });
      await rec.waitFor(".balloon-menu", "attached");
      await rec.hideCursor(0.2);
      await rec.hold(3.6);
    },
  },
  {
    key: "shop",
    caption: { ar: "مقاس طفلك بيتعلّم عليه لوحده", en: "Your child's size is marked for you", icon: "balloon-blue.webp" },
    async record(rec, mobile) {
      await rec.open("/shop/newborn", { seed: seed(withChild) });
      await rec.hold(0.8);
      await rec.showCursor();
      if (mobile) {
        await rec.clickOn("button.shop-filters-toggle", { after: 0.6 });
        await rec.clickOn('.shop-filters label.filter-chip:has-text("٣-٦")', { after: 0.6 });
        await rec.clickOn("button.shop-filters-apply", { after: 0.8 });
      } else {
        await rec.clickOn('.shop-filters label.filter-chip:has-text("٣-٦")', { after: 0.9 });
        await rec.scrollTo(await rec.elementY("article.product-card", 0.18), 1.4);
      }
      await rec.clickOn('.product-card-name a[href="/product/romper-floral-pink"]', { after: 0 });
      await rec.waitFor("fieldset.size-picker");
      await rec.hold(0.8);
      await rec.scrollTo(await rec.elementY("fieldset.size-picker", mobile ? 0.3 : 0.25), 1.6);
      await rec.moveTo(await rec.center(".size-picker-option-child"), 0.8);
      await rec.hold(1.2);
      await rec.click(0.4);
      if (mobile) await rec.scrollTo(await rec.elementY("button.product-add", 0.55), 0.8);
      await rec.clickOn("button.product-add", { seconds: 0.7, after: 2 });
      await rec.hideCursor();
    },
  },
  {
    key: "dress",
    caption: { ar: "لبّس دودو: الطفل يختار، والأم تشتري", en: "Dress Dudu: the child picks, mom buys", icon: "balloon-peach.webp" },
    async record(rec, mobile) {
      await rec.open("/dress-dudu", { seed: seed(withChild) });
      await rec.hold(1);
      await rec.showCursor();
      const piece = (name) => `button.dress-tray-item[aria-label*="${name}"]`;
      const dudu = async () => {
        const box = await rec.box(".dressable-dudu-canvas");
        return { x: box.x + box.width / 2, y: box.y + box.height * 0.55 };
      };
      const dress = async (name) => {
        if (mobile) await swipeTo(rec, ".dress-tray-list", piece(name), 1);
        await rec.moveTo(await rec.center(piece(name)), 0.7);
        await rec.drag(await dudu(), 1.1);
        await rec.hold(1.1); // Dudu jumps
      };
      await dress("شيرلينج بني");
      await dress("جينز كارجو");
      await dress("شيرلينج كحلي");
      await rec.clickOn("button.dress-done", { after: 0 });
      await rec.waitFor(".outfit-card");
      await rec.hideCursor(0.2);
      await rec.hold(3.2);
    },
  },
  {
    key: "giftlist",
    caption: { ar: "لستة السبوع: العيلة تختار الهدية من غير تكرار", en: "Sebou gift list: family picks the gifts, no duplicates", icon: "balloon-peach.webp" },
    async record(rec, mobile) {
      // owner: the ready list and the share bar
      await rec.open(`/gift-list/${LIST_ID}`, { seed: seed(giftList()) });
      await rec.hold(1.2);
      await rec.scrollTo(await rec.elementY("section.share-bar", mobile ? 0.12 : 0.2), 1.6);
      await rec.hold(1.4);
      await rec.scrollTo(await rec.elementY(".gift-list-owner-actions a", 0.62), 2.2);
      await rec.showCursor();
      await rec.clickOn('.gift-list-owner-actions a[href$="?view=guest"]', { after: 0 });
      // family view: buy one gift
      await rec.waitFor("li.guest-gift-item");
      await rec.hold(0.8);
      await rec.scrollTo(await rec.elementY("li.guest-gift-item-available", 0.3), 1.6);
      await rec.clickOn("li.guest-gift-item-available button.guest-gift-item-button", { after: 1.6 });
      await rec.hideCursor();
      // fast cut: after checkout the gift shows as bought for everyone
      await rec.open(`/gift-list/${LIST_ID}?view=guest`, { seed: seed(giftList({ g1: "تيتا", g2: "خالتو سارة" })) });
      await rec.jumpTo((await rec.elementY("li.guest-gift-item-taken", 0.3)) - 120);
      await rec.scrollBy(120, 1.2);
      await rec.hold(2.2);
    },
  },
  {
    key: "grow",
    caption: { ar: "بيقولك إمتى طفلك هيكبر على مقاسه", en: "Know when your child will outgrow their size", icon: "balloon-mint.webp" },
    async record(rec) {
      await rec.open("/grow-with-dudu", { seed: seed(withChild) });
      await rec.hold(1.6);
      await rec.scrollTo(await rec.elementY("article.child-result", 0.12), 2);
      await rec.hold(1.4);
      await rec.scrollTo(await rec.elementY(".child-timeline", 0.2), 2.2);
      await rec.hold(1.2);
      await rec.scrollTo(await rec.elementY(".child-result-products", 0.12), 2.2);
      await rec.hold(1.4);
    },
  },
  {
    key: "again",
    caption: { ar: "هدوم ابنك الصغيرة… تدفّي طفل تاني 🤍", en: "Outgrown clothes can keep another child warm", icon: "balloon-peach.webp" },
    async record(rec, mobile) {
      await rec.open("/dudu-again");
      await rec.hold(2.6);
      await rec.scrollTo(await rec.elementY("#dudu-again-how", 0.06), 2.4);
      if (mobile) {
        await rec.hold(1);
        await rec.scrollTo(await rec.elementY(".dudu-again-step", 0.12, 2), 2.4);
        await rec.hold(1.4);
      } else {
        await rec.hold(3.6);
      }
    },
  },
  {
    key: "balloon",
    caption: { ar: "كل أوردر بيطلع بالونة في السما", en: "Every order sends a balloon into the sky", icon: "balloon-blue.webp" },
    async record(rec, mobile) {
      // fast cut through a checkout that is already filled in (logged-in mom with a saved address)
      await rec.open("/checkout", { seed: seed(loggedIn, cart([{ productId: "romper-floral-pink", size: "3-6m" }])) });
      await rec.hold(0.4);
      await rec.scrollTo(await rec.elementY("button.checkout-submit", 0.6), mobile ? 1.4 : 1.2);
      await rec.showCursor(0.2);
      await rec.clickOn("button.checkout-submit", { seconds: 0.5, after: 0 });
      await rec.waitFor(".order-success-number");
      await rec.hideCursor(0.2);
      await rec.hold(1.6);
      // home: her balloon goes up
      await rec.open("/", { seed: seed(loggedIn, { "order-balloon": { governorate: "cairo" } }) });
      await rec.hold(4.4);
    },
  },
  {
    key: "language",
    caption: { ar: "عربي وإنجليزي", en: "Arabic & English", icon: "balloon-lavender.webp" },
    async record(rec) {
      await rec.open("/");
      await rec.hold(0.3);
      await rec.showCursor(0.2);
      await rec.clickOn("button.menu-balloon", { seconds: 0.6, after: 0 });
      await rec.waitFor(".balloon-menu", "attached");
      await rec.hold(1);
      await rec.clickOn('.language-toggle button[lang="en"]', { seconds: 0.7, after: 0.9 });
      await rec.clickOn("button.balloon-menu-close", { seconds: 0.6, after: 0.3 });
      await rec.hideCursor(0.2);
      await rec.hold(1.2);
    },
  },
  {
    key: "outro",
    async record(rec) {
      await rec.open(pageUrl("outro.html"));
      await rec.restartAnimations();
      await rec.hold(7);
    },
  },
];
