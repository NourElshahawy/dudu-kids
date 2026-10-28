# dudu kids

Online store for **dudu kids**, an Egyptian kids clothing shop. Arabic first (RTL), English too.

Vite + React 19, React Router 7, Framer Motion, plain CSS with custom properties.
**There is no backend yet:** all data is static files or `localStorage`. Supabase comes in a later phase,
and the code is organised so that only `src/services/` has to change.

---

## Run it

Needs Node `^20.19.0 || >=22.12.0`.

```powershell
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/ (+ dist/sitemap.xml, scripts/sitemap.mjs)
npm run preview    # serve the production build → http://localhost:4173
npm test           # unit tests (node --test, no libraries): the gift list share preview
```

Test on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address it prints.

## Deploy (Vercel)

1. Push the project to a GitHub repository (the folder is not a git repository yet: `git init` first).
2. In Vercel: **Add New → Project**, import the repository. Vercel reads `vercel.json`:
   framework Vite, build `npm run build`, output `dist`.
3. Deploy. No environment variables are needed yet.

`vercel.json` sends every path to `index.html` (so `/shop/girls` or a refresh on `/product/...` works; the
app shows its own 404 for unknown paths) and caches the hashed files in `/assets/` for a year.

### Site address, share previews, SEO

- **`SITE_URL`** in `src/config/site.js` is the one place for the public address (https://dudu-kids.vercel.app). It fills the absolute URLs in `index.html` at build time (`vite.config.js`), the canonical
  links, `dist/sitemap.xml` and the gift list previews. Change it together with the `Sitemap:` line in
  `public/robots.txt`.
- `index.html` has the default share tags (og / twitter, `/og/og-image.jpg`), icons and the web manifest.
  `usePageTitle` keeps title, description, og tags and canonical in step per page in the browser.
- **Gift list links**: crawlers (WhatsApp, Facebook) don't run JavaScript, so `middleware.js` (Vercel Routing
  Middleware, only for `/gift-list/:id`) returns `index.html` with `/og/og-gift-list.jpg` and
  "لستة سبوع بيبي <name>" read from the link's `?d=` snapshot. The rewrite itself is `seo/giftListPreview.js`
  (tested by `npm test`). Every other route never reaches the middleware.

**Check after each deploy**

1. `<site>/robots.txt` and `<site>/sitemap.xml` open; the sitemap lists the shop, products and info pages.
2. Facebook Sharing Debugger (developers.facebook.com/tools/debug): paste the home URL → the dudu image and the
   Arabic title. Then a real gift list link (from "ابعتي على واتساب") → "لستة سبوع بيبي …" + the gift list image.
   "Scrape Again" refreshes Facebook's cached copy.
3. Send a gift list link to yourself on WhatsApp: the preview card shows the gift list image and the baby's name
   (WhatsApp caches previews per link — test with a new list if you changed something).
4. `curl -s <site>/gift-list/<id>?d=<…> | grep og:title` shows the name; `curl -s <site>/shop | grep og:title`
   still shows the default title (the middleware didn't touch it).
5. On a phone: "Add to home screen" uses the dudu icon (`site.webmanifest`).

---

## How the code is organised

```
public/
  brand/  mascot/  sky/  scene/     artwork (WebP / SVG)
  products/                         product photos (~900px) + products/480/ and products/320/ (smaller copies)
src/
  main.jsx  App.jsx                 entry + routes (every page except home is lazy-loaded)
  config/shop.js                    contact details, social links, payment details, policy numbers
  data/                             static "database": products, categories, sizes, shipping
  services/                         ← the ONLY code that reads data/ or localStorage (async functions)
  context/                          Language, Auth, Cart, Favorites
  hooks/                            useAsync, useForm, usePageTitle, useDialog, useNearViewport
  locales/ar.js  locales/en.js      every visible text (t("group.key"))
  components/                       shared UI (one folder + one CSS file per component)
  sections/                         the home scroll story: Clothesline → Wardrobe → Gift → Night
  pages/                            one folder per page
  styles/                           variables.css (all tokens), base.css, buttons.css
  utils/                            small helpers (validation, storage, images, …)
src/assets/                         original PNG photos (not used by the code — see TODO)
```

### Moving to Supabase

Pages and components never import `data/` — they call `src/services/*` (all async). To switch, rewrite:

| service | today | later |
|---|---|---|
| `products.js`, `catalog.js`, `shipping.js` | static files in `data/` | Supabase tables |
| `auth.js` | fake auth in localStorage (same API as Supabase Auth) | Supabase Auth |
| `orders.js`, `addresses.js`, `favorites.js`, `cart.js`, `contact.js` | localStorage | Supabase tables |
| `duduAgain.js` | localStorage (pickup requests, UI only) | a `dudu_again_requests` table + a WhatsApp note to the shop |
| `orders.js` → `subscribeToNewOrders` | demo balloons in development only; the visitor's own last order | Supabase Realtime on `orders` (governorate only) |
| `childProfiles.js` | localStorage (month + year of birth only, no photos) | a `child_profiles` table owned by the customer |
| `giftLists.js` | localStorage + a snapshot in the share link (`?d=`, address → governorate only) | `gift_lists` + reservations tables, realtime for `subscribeToGiftList`; the owner token checked by a policy |
| `utils/image.js` | `/products/480/` + `/products/320/` copies | Supabase Storage image resizing |

**One known exception:** the home story (`src/sections/`) reads `data/products.js` directly, because its
layouts are built before the first frame. With Supabase, the home page loads the products first and passes
them to the sections as props.

**Two more static reads, at build time** (`vite.config.js`): the sitemap (`scripts/sitemap.mjs`) and the
"first-screen pictures" map that preloads each page's main photo from `index.html`. With Supabase, build both
from the database (the sitemap at build time; the preload per request in `middleware.js`).

### Languages

Arabic is the default; the choice is saved in `localStorage` and sets `<html lang dir>`.
Texts live in `src/locales/` (both files must have the same keys — except the extra Arabic plural forms).
Prices: `٤٥٠ ج.م` / `EGP 450`.

- **Counts**: `tn("plural.pieces", 3)` → "٣ قطع" / "3 pieces" (Arabic: واحدة / اتنين / ٣-١٠ / ١١+).
- **Numbers next to Arabic text**: number ranges use `formatRange()` (and the size labels in `data/sizes.js` carry
  the same isolate), and lines that mix sizes, quantities and prices wrap each part in `<bdi>`.

### Rules we follow

- Plain CSS with the tokens in `src/styles/variables.css`; `clamp()` sizes; logical properties
  (`margin-inline-start`) so RTL and LTR both work; class names describe what they style.
- Mobile first; `prefers-reduced-motion` is respected (CSS and Framer Motion).
- The home story's animation, layout and timing logic is not changed without a good reason.

---

## Status

| phase | | |
|---|---|---|
| 1 | Foundation (data, services, router, ar/en, titles) | ✅ |
| 2 | Shop: categories + filters, product page, search, favourites | ✅ |
| 3 | Cart drawer, cart page, checkout (UI only), order success | ✅ |
| 4 | Account (mock): login, register, orders, addresses | ✅ |
| 5 | Sizes, shipping, returns, contact, about, FAQ, 404 | ✅ |
| 6 | Dudu features: لبّس دودو ✅, لستة السبوع ✅ (reservations sync per device until Supabase), دودو بيكبر معاك ✅ (reminders saved, not sent yet), order balloons ✅, دودو تاني ✅ (UI only) | ✅ |
| 7 | Polish: all widths, keyboard, contrast, iPhone safe areas, performance, error page, offline | ✅ |

---

## TODO

### Real data from the shop (before launch)

- [ ] **Legal review**: the privacy policy and terms (`locales`: `privacyPage`, `termsPage`) are a DRAFT — they need
      review by a lawyer before launch (Egypt's Personal Data Protection Law, Law 151 of 2020). Update
      `LEGAL_UPDATED` in `src/config/legal.js` whenever they change; add analytics / pixels to the privacy policy first

- [ ] **Prices** — every price is a placeholder → `src/data/products.js`
- [ ] **Sizes and stock** per product → `src/data/products.js`
- [ ] **Size chart** height / weight ranges (newborn – 12 years) → `src/data/sizes.js`
- [ ] **دودو تاني** (donation to children in need, no resale): points per piece, minimum pieces, points validity → `src/config/shop.js` (`duduAgainRules`, not shown to customers yet); the charity names → `duduAgainCharities` (shown on the page once filled); the "your clothes arrived" message and real points on the account page
- [ ] **Shipping fees and delivery times** for the 27 governorates → `src/data/shipping.js`
- [ ] **Contact details**: WhatsApp number, phone, email, working hours, address → `src/config/shop.js`
- [ ] **Social links**: Instagram, Facebook → `src/config/shop.js` (until then the footer links go to /contact)
- [ ] **Vodafone Cash wallet number, InstaPay address**, and the payment notes' wording → `src/config/shop.js`
- [ ] **Exchange & refund policy**: days, who pays the courier, refund method → `src/config/shop.js` (`policies`)
      and the texts in `locales` (`returnsPage`)
- [ ] **About page**: the shop's real story → `locales` (`aboutPage.story`)
- [ ] Product photos: more than one photo per product when available (the gallery is ready for it)

### Backend phase (Supabase)

- [ ] Replace each file in `src/services/` (see the table above); pass products into the home sections as props
- [ ] **Sign-in method**: keep email + password, or add Google sign-in / WhatsApp OTP → `src/services/auth.js`.
      Guest checkout (no account) stays the main, easiest path
- [ ] Real password reset (today "forgot password" points to the contact page)
- [ ] **Admin dashboard** for the shop: orders + statuses (new → confirmed → on the way → delivered / cancelled),
      products, prices, stock
- [ ] **Real payments**: Vodafone Cash / InstaPay flow, online card payment (today UI only, nothing is charged)
      → `src/pages/Checkout/checkoutForm.js`
- [ ] Notify the shop of new orders and contact messages (email / WhatsApp)
- [ ] Order numbers and stock checks on the server

### Decide

- [ ] `src/assets/` (19 MB of original PNG photos) is not used by the code. Keep it in the repository as the
      source photos, move it outside the project, or delete it.
