// npm test — node's built-in test runner, no libraries
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { giftListPreviewHtml, namesFromSnapshot, FALLBACK_TITLE } from "../seo/giftListPreview.js";

const SITE = "https://example.test";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8").replaceAll("%SITE_URL%", SITE);

// same encoding as src/services/giftLists.js
const snapshot = (data) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const meta = (page, key) => page.match(new RegExp(`<meta\\s+(?:property|name)="${key}"\\s+content="([^"]*)"`))?.[1];
const preview = (pageUrl) => giftListPreviewHtml(html, { pageUrl, siteUrl: SITE });

test("uses the baby's name from the snapshot", () => {
  const d = snapshot({ v: 1, id: "abc12345", b: "ليلى", p: "منى", d: "2026-11-01", i: [] });
  const page = preview(`${SITE}/gift-list/abc12345?d=${d}`);
  assert.equal(meta(page, "og:title"), "لستة سبوع بيبي ليلى");
  assert.equal(meta(page, "twitter:title"), "لستة سبوع بيبي ليلى");
  assert.equal(meta(page, "og:image"), `${SITE}/og/og-gift-list.jpg`);
  assert.equal(meta(page, "twitter:image"), `${SITE}/og/og-gift-list.jpg`);
  assert.match(meta(page, "og:url"), /^https:\/\/example\.test\/gift-list\/abc12345\?d=/);
  assert.match(page, /<title>لستة سبوع بيبي ليلى \| دودو كيدز<\/title>/);
  assert.match(page, /<meta name="robots" content="noindex" \/>/);
});

test("falls back to the parent's name, then to the generic title", () => {
  const parentOnly = snapshot({ v: 1, id: "x", p: "منى", i: [] });
  assert.equal(meta(preview(`${SITE}/gift-list/x?d=${parentOnly}`), "og:title"), "لستة سبوع بيبي منى");

  for (const pageUrl of [`${SITE}/gift-list/x`, `${SITE}/gift-list/x?d=not-base64!!`, `${SITE}/gift-list/x?d=${snapshot({ v: 1 })}`]) {
    assert.equal(meta(preview(pageUrl), "og:title"), FALLBACK_TITLE);
  }
});

test("escapes the name (no HTML injection through the link)", () => {
  const d = snapshot({ v: 1, id: "x", b: '"><script>alert(1)</script>', i: [] });
  const page = preview(`${SITE}/gift-list/x?d=${d}`);
  assert.ok(!page.includes("<script>alert(1)"));
  assert.equal(meta(page, "og:title"), "لستة سبوع بيبي &quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;");
});

test("changes only the share tags; the rest of the page stays the same", () => {
  const page = preview(`${SITE}/gift-list/x`);
  assert.ok(page.includes('<div id="root"></div>'));
  assert.ok(page.includes('<link rel="manifest" href="/site.webmanifest" />'));
  assert.equal(meta(page, "og:locale"), "ar_EG");
  assert.equal((page.match(/property="og:title"/g) ?? []).length, 1);
});

test("names are trimmed to a sane length", () => {
  assert.equal(namesFromSnapshot(snapshot({ b: "ل".repeat(200) })).babyName.length, 40);
});
