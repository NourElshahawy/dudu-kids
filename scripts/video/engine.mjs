// Frame-by-frame recorder for the promo video (not part of the app).
// Every frame: move the mouse / scroll a little, advance a fake clock by exactly 1/30 s, step every
// CSS / Web Animation to the same time, wait for pictures in view, then take a screenshot.
// Screenshots go straight into ffmpeg (no frame folders on disk).
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const FPS = 30;
export const BASE_URL = process.env.VIDEO_BASE_URL ?? "http://localhost:4173";
export const FFMPEG = process.env.FFMPEG ?? "C:/Users/hp/AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe";
export const FFPROBE = FFMPEG.replace(/ffmpeg(\.exe)?$/, "ffprobe$1");
// every page starts at this (fake) moment, so ages and dates in the features never change between renders
export const START_TIME = new Date("2026-10-28T10:00:00+03:00");

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

export const FORMATS = {
  "16x9": {
    key: "16x9",
    width: 1920,
    height: 1080,
    context: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 },
    mobile: false,
  },
  "9x16": {
    key: "9x16",
    width: 1080,
    height: 1920,
    context: { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true, userAgent: IPHONE_UA },
    mobile: true,
  },
};

export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2); // ease-in-out cubic
export const lerp = (a, b, k) => a + (b - a) * k;

/** ffmpeg process that turns piped JPEG frames into one (near-lossless) scene clip */
export function clipWriter(file) {
  mkdirSync(dirname(file), { recursive: true });
  const ff = spawn(FFMPEG, [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-vf", "scale=in_range=full:out_range=limited,format=yuv420p",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-r", String(FPS), "-color_range", "tv",
    file,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((resolve, reject) => ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code} for ${file}`)))));
  return {
    frames: 0,
    async write(buffer) {
      this.frames += 1;
      if (!ff.stdin.write(buffer)) await new Promise((resolve) => ff.stdin.once("drain", resolve));
    },
    async close() {
      ff.stdin.end();
      await done;
    },
  };
}

// ---- injected into every recorded page (before the app runs) ----
function recorderInit({ mobile }) {
  // the fake cursor / touch dot: plain DOM, positioned by the recorder each frame (never animated by CSS)
  const install = () => {
    if (document.getElementById("__rec-cursor")) return;
    const cursor = document.createElement("div");
    cursor.id = "__rec-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.style.cssText =
      "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;opacity:0;";
    cursor.innerHTML = mobile
      ? '<div style="width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(122,85,163,.85);box-shadow:0 2px 10px rgba(0,0,0,.25)"></div>'
      : '<svg width="28" height="34" viewBox="0 0 28 34" style="display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"><path d="M2 2v26l7-6 5 11 5-2-5-11h9z" fill="#fff" stroke="#3b2a4a" stroke-width="2.4" stroke-linejoin="round"/></svg>';
    const ring = document.createElement("div");
    ring.id = "__rec-ring";
    ring.style.cssText =
      "position:fixed;left:0;top:0;z-index:2147483646;pointer-events:none;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:4px solid rgba(224,99,127,.9);opacity:0;";
    document.documentElement.append(ring, cursor);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();

  // animation stepping: each animation is paused and placed at (virtual now - its virtual start)
  let starts = new WeakMap();
  /** every running animation starts again from 0 at `now` (intro / outro pages) */
  window.__recRestart = (now) => {
    starts = new WeakMap();
    for (const animation of document.getAnimations()) {
      starts.set(animation, now);
      animation.pause();
      animation.currentTime = 0;
    }
  };
  window.__recSync = (now) => {
    for (const animation of document.getAnimations()) {
      // scroll-driven animations already follow the scroll position we set
      if (animation.timeline && animation.timeline !== document.timeline) continue;
      if (!starts.has(animation)) {
        const progressed = Number(animation.currentTime) || 0;
        starts.set(animation, now - progressed);
        animation.pause();
      }
      if (animation.playState === "finished") continue;
      const end = animation.effect?.getComputedTiming().endTime ?? Infinity;
      const time = (now - starts.get(animation)) * (animation.playbackRate || 1);
      if (Number.isFinite(end) && time >= end) {
        try {
          animation.finish();
        } catch {
          animation.currentTime = end;
        }
      } else {
        animation.currentTime = Math.max(0, time);
      }
    }
  };

  window.__recCursor = (state) => {
    install();
    const cursor = document.getElementById("__rec-cursor");
    const ring = document.getElementById("__rec-ring");
    cursor.style.opacity = String(state.opacity);
    cursor.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
    ring.style.opacity = String(state.ring);
    ring.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.ringScale})`;
  };

  /** true when every picture that is (nearly) in view has loaded */
  window.__recImagesReady = () => {
    const height = window.innerHeight;
    const width = window.innerWidth;
    return [...document.images].every((image) => {
      if (image.complete) return true;
      const box = image.getBoundingClientRect();
      const visible = box.bottom > -50 && box.top < height + 50 && box.right > -50 && box.left < width + 50 && box.width > 0;
      return !visible || image.loading === "lazy" && box.top > height;
    });
  };
}

export class Recorder {
  constructor(browser, format) {
    this.browser = browser;
    this.format = format;
  }

  /**
   * Opens a page for one shot. seed = { "dudu:key": value } written to localStorage before the app starts.
   */
  async open(path, { seed = {}, language = "ar", time = START_TIME } = {}) {
    this.context = await this.browser.newContext({
      ...this.format.context,
      locale: language === "ar" ? "ar-EG" : "en-US",
      reducedMotion: "no-preference",
      colorScheme: "light",
    });
    const page = await this.context.newPage();
    this.page = page;
    const storage = { "dudu:language": JSON.stringify(language), ...Object.fromEntries(Object.entries(seed).map(([key, value]) => [key, JSON.stringify(value)])) };
    await page.addInitScript((entries) => {
      try {
        if (sessionStorage.getItem("__rec-seeded")) return; // seed once per shot, not on every navigation
        sessionStorage.setItem("__rec-seeded", "1");
        localStorage.clear();
        for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
      } catch {
        // file:// pages (intro / outro) have nothing to seed
      }
    }, storage);
    await page.addInitScript(recorderInit, { mobile: this.format.mobile });
    await page.clock.install({ time });
    await page.clock.pauseAt(new Date(time.getTime() + 1000));
    this.now = time.getTime() + 1000;
    this.mouse = { x: this.format.context.viewport.width * 0.62, y: this.format.context.viewport.height * 0.7 };
    this.cursor = { opacity: 0, scale: 1, ring: 0, ringScale: 0.4, rippleAt: null };
    await page.goto(/^(file|https?):/.test(path) ? path : BASE_URL + path, { waitUntil: "domcontentloaded" });
    await this.settle(1500);
    return page;
  }

  async close() {
    await this.context?.close();
    this.context = null;
  }

  /** lets the page load and run its first effects (not recorded) */
  async settle(ms = 800) {
    const page = this.page;
    for (let spent = 0; spent < ms; spent += 100) {
      await page.clock.runFor(100);
      this.now += 100;
      await page.evaluate((now) => window.__recSync?.(now), this.now);
      await page.waitForTimeout(25);
    }
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((now) => window.__recSync(now), this.now);
    await this.waitImages();
  }

  async waitImages() {
    await this.page.waitForFunction(() => window.__recImagesReady(), null, { timeout: 15000, polling: 30 }).catch(() => {
      console.warn("  ! pictures still loading after 15s");
    });
  }

  /** starts writing a clip; every frame() after this is one video frame */
  begin(file) {
    this.writer = clipWriter(file);
    return this.writer;
  }

  async end() {
    const frames = this.writer.frames;
    await this.writer.close();
    this.writer = null;
    return frames;
  }

  /** one video frame: hook(k) runs first (to scroll / move), then time moves by 1/30 s */
  async frame(hook) {
    const page = this.page;
    if (hook) await hook();
    // exact 1/30 s steps without drift: 33 / 33 / 34 ms
    this.frameIndex = (this.frameIndex ?? 0) + 1;
    const target = Math.round((this.frameIndex * 1000) / FPS);
    const step = target - Math.round(((this.frameIndex - 1) * 1000) / FPS);
    await page.clock.runFor(step);
    this.now += step;
    await page.evaluate(({ now, cursor }) => {
      window.__recSync(now);
      window.__recCursor(cursor);
    }, { now: this.now, cursor: this.cursorState() });
    await this.waitImages();
    if (this.writer) await this.writer.write(await page.screenshot({ type: "jpeg", quality: 93, scale: "device" }));
  }

  cursorState() {
    const cursor = this.cursor;
    let ring = 0;
    let ringScale = 0.4;
    if (cursor.rippleAt != null) {
      const k = (this.now - cursor.rippleAt) / 450;
      if (k >= 0 && k <= 1) {
        ring = 1 - k;
        ringScale = 0.4 + k * 0.9;
      }
    }
    // the touch dot only shows around a tap; the arrow stays while visible
    const pressed = cursor.rippleAt != null && this.now - cursor.rippleAt < 160;
    return { x: this.mouse.x, y: this.mouse.y, opacity: cursor.opacity, scale: pressed ? 0.85 : 1, ring, ringScale };
  }

  async hold(seconds, hook) {
    const frames = Math.round(seconds * FPS);
    for (let index = 0; index < frames; index += 1) await this.frame(hook ? () => hook(index / Math.max(1, frames - 1)) : null);
  }

  /** eased value from → to over `seconds`, calling apply(value) every frame */
  async tween(seconds, from, to, apply) {
    const frames = Math.max(1, Math.round(seconds * FPS));
    for (let index = 1; index <= frames; index += 1) {
      const value = lerp(from, to, ease(index / frames));
      await this.frame(() => apply(value));
    }
  }

  async scrollY() {
    return this.page.evaluate(() => window.scrollY);
  }

  /** eased page scroll (instant jumps per frame, so smooth CSS scrolling never interferes) */
  async scrollTo(y, seconds) {
    const from = await this.scrollY();
    await this.tween(seconds, from, y, (value) => this.page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), value));
  }

  async scrollBy(dy, seconds) {
    await this.scrollTo((await this.scrollY()) + dy, seconds);
  }

  async showCursor(seconds = 0.3) {
    const from = this.cursor.opacity;
    await this.tween(seconds, from, this.format.mobile ? 0 : 1, (value) => (this.cursor.opacity = value));
  }

  async hideCursor(seconds = 0.3) {
    await this.tween(seconds, this.cursor.opacity, 0, (value) => (this.cursor.opacity = value));
  }

  async box(selector, { nth = 0 } = {}) {
    const locator = this.page.locator(selector).nth(nth);
    await locator.waitFor({ state: "attached", timeout: 15000 });
    const box = await locator.boundingBox();
    if (!box) throw new Error(`no box for ${selector}`);
    return box;
  }

  async center(selector, options) {
    const box = await this.box(selector, options);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }

  /** eased mouse move (hover effects follow, the arrow is drawn on top) */
  async moveTo(point, seconds = 0.7) {
    const from = { ...this.mouse };
    const frames = Math.max(1, Math.round(seconds * FPS));
    if (this.format.mobile) {
      // no pointer on a phone: the dot simply appears where the finger lands
      this.mouse = { ...point };
      await this.page.mouse.move(point.x, point.y);
      return;
    }
    for (let index = 1; index <= frames; index += 1) {
      const k = ease(index / frames);
      // a slight arc looks like a hand, not a robot
      const arc = Math.sin(Math.PI * k) * Math.min(40, Math.hypot(point.x - from.x, point.y - from.y) * 0.08);
      this.mouse = { x: lerp(from.x, point.x, k), y: lerp(from.y, point.y, k) - arc };
      await this.frame(() => this.page.mouse.move(this.mouse.x, this.mouse.y));
    }
  }

  /** click / tap at the current position, with a ring; then `after` seconds of frames */
  async click(after = 0.5) {
    const { x, y } = this.mouse;
    this.cursor.rippleAt = this.now;
    if (this.format.mobile) {
      this.cursor.opacity = 1;
      await this.page.touchscreen.tap(x, y);
    } else {
      await this.page.mouse.click(x, y);
    }
    await this.hold(Math.min(after, 0.3));
    if (this.format.mobile) await this.tween(0.25, 1, 0, (value) => (this.cursor.opacity = value));
    if (after > 0.3) await this.hold(after - 0.3 - (this.format.mobile ? 0.25 : 0));
  }

  async clickOn(selector, { seconds = 0.7, after = 0.6, nth = 0 } = {}) {
    await this.moveTo(await this.center(selector, { nth }), seconds);
    await this.click(after);
  }

  /** press, move with the mouse (pointer events), release */
  async drag(to, seconds = 1.1) {
    const page = this.page;
    const from = { ...this.mouse };
    if (this.format.mobile) this.cursor.opacity = 1;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await this.hold(0.15);
    const frames = Math.max(2, Math.round(seconds * FPS));
    for (let index = 1; index <= frames; index += 1) {
      const k = ease(index / frames);
      const arc = Math.sin(Math.PI * k) * 50;
      this.mouse = { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) - arc };
      await this.frame(() => page.mouse.move(this.mouse.x, this.mouse.y, { steps: 1 }));
    }
    await page.mouse.up();
    await this.hold(0.1);
    if (this.format.mobile) await this.tween(0.25, 1, 0, (value) => (this.cursor.opacity = value));
  }
}

export const viewport = (format) => format.context.viewport;

// ---- helpers used by the scenes ----
Object.assign(Recorder.prototype, {
  /** scrollY that puts a scroll-story section at progress p (0-1) */
  async sectionY(selector, p) {
    return this.page.evaluate(({ selector, p }) => {
      const section = document.querySelector(selector);
      const top = section.getBoundingClientRect().top + window.scrollY;
      return top + p * (section.offsetHeight - window.innerHeight);
    }, { selector, p });
  },

  /** scrollY that puts an element's top at `ratio` of the screen height */
  async elementY(selector, ratio = 0.2, nth = 0) {
    return this.page.evaluate(({ selector, ratio, nth }) => {
      const element = document.querySelectorAll(selector)[nth];
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(max, element.getBoundingClientRect().top + window.scrollY - window.innerHeight * ratio));
    }, { selector, ratio, nth });
  },

  async restartAnimations() {
    await this.page.evaluate((now) => window.__recRestart(now), this.now);
  },

  /** jump (not recorded) */
  async jumpTo(y) {
    await this.page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await this.settle(400);
  },

  /** waits (in real time, frozen video time) for something after a click that navigates */
  async waitFor(selector, state = "visible") {
    // React reveals lazy content after a timer: nudge the fake clock until it shows (not recorded)
    const locator = this.page.locator(selector).first();
    const deadline = Date.now() + 20000;
    for (;;) {
      const ready = state === "attached" ? (await locator.count()) > 0 : await locator.isVisible().catch(() => false);
      if (ready) break;
      if (Date.now() > deadline) throw new Error(`waitFor ${selector}: timeout`);
      await this.page.clock.runFor(20);
      this.now += 20;
      await this.page.waitForTimeout(30);
    }
    await this.page.waitForLoadState("networkidle").catch(() => {});
    await this.page.evaluate((now) => window.__recSync(now), this.now);
    await this.waitImages();
  },

  /** types into a field a couple of letters per frame */
  async type(selector, text, perFrame = 2) {
    await this.page.locator(selector).first().focus();
    const chars = [...text];
    for (let index = 0; index < chars.length; index += perFrame) {
      await this.frame(() => this.page.keyboard.insertText(chars.slice(index, index + perFrame).join("")));
    }
  },
});
