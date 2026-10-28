// Captions + crossfades + final encode, covers and contact sheets.
//   node scripts/video/compose.mjs [16x9|9x16|all]
// Reads video-output/work/<format>/<nn>-<scene>.mp4 (from record.mjs).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { FFMPEG, FFPROBE, FORMATS, FPS } from "./engine.mjs";
import { SCENES } from "./scenes.mjs";

const FADE = 0.3; // crossfade between scenes
const CAPTION_IN = 0.35; // caption appears after…
const CAPTION_FADE = 0.45;
const OUT = "video-output";
// screenshots are JPEG (full range): convert to normal video range, so every player shows the same colours
const TV_RANGE = "scale=in_range=full:out_range=limited,format=yuv420p";
// scenes whose first seconds need the top of the screen (the caption comes in later)
const CAPTION_DELAY = { "9x16": { clothesline: 2.4 } };

// where the caption sits so it doesn't cover the action (16:9 corners; 9:16 top, or "low")
const POSITIONS = {
  "16x9": { default: "br", gift: "tr", shop: "tl", giftlist: "bl" },
  "9x16": { default: "top" },
};

const [which = "all"] = process.argv.slice(2);
const formats = which === "all" ? Object.values(FORMATS) : [FORMATS[which]];

const ff = (args) => execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const duration = (file) =>
  Number(execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().replace(/[^0-9.]/g, ""));
const fileUrl = (name) => pathToFileURL(resolve("scripts/video/pages", name)).href;

const browser = await chromium.launch();

/** transparent full-frame PNG with the caption card */
async function renderCaption(format, scene, file) {
  const page = await browser.newPage({ viewport: { width: format.width, height: format.height }, deviceScaleFactor: 1 });
  const positions = POSITIONS[format.key];
  const position = positions[scene.key] ?? positions.default;
  const options = { ...scene.caption, portrait: format.mobile, position: position === "top" ? "tc" : position };
  await page.goto(`${fileUrl("caption.html")}#${encodeURIComponent(JSON.stringify(options))}`);
  if (position === "low") await page.evaluate(() => document.getElementById("caption").classList.add("low"));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.getElementById("icon").complete);
  await page.screenshot({ path: file, omitBackground: true });
  await page.close();
}

/** a cover: the chosen frame, the logo and the name */
async function renderCover(format, frame, file) {
  const page = await browser.newPage({ viewport: { width: format.width, height: format.height }, deviceScaleFactor: 1 });
  await page.goto(fileUrl("cover.html") + `#${encodeURIComponent(JSON.stringify({ frame: pathToFileURL(resolve(frame)).href, portrait: format.mobile }))}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  await page.screenshot({ path: file });
  await page.close();
}

for (const format of formats) {
  const work = `${OUT}/work/${format.key}`;
  mkdirSync(`${work}/final`, { recursive: true });
  const clips = [];

  for (const [index, scene] of SCENES.entries()) {
    const name = `${String(index + 1).padStart(2, "0")}-${scene.key}`;
    const raw = `${work}/${name}.mp4`;
    if (!existsSync(raw)) throw new Error(`missing ${raw} — run record.mjs first`);
    const out = `${work}/final/${name}.mp4`;
    const length = duration(raw);
    if (scene.caption) {
      const png = `${work}/final/${name}-caption.png`;
      await renderCaption(format, scene, png);
      const captionIn = CAPTION_DELAY[format.key]?.[scene.key] ?? CAPTION_IN;
      const fadeOut = Math.max(captionIn + CAPTION_FADE, length - FADE - CAPTION_FADE - 0.15);
      const lift = format.mobile ? 26 : 18;
      ff([
        "-i", raw, "-loop", "1", "-framerate", String(FPS), "-i", png,
        "-filter_complex",
        `[1:v]format=rgba,fade=t=in:st=${captionIn}:d=${CAPTION_FADE}:alpha=1,fade=t=out:st=${fadeOut.toFixed(2)}:d=${CAPTION_FADE}:alpha=1[cap];` +
          `[0:v]${TV_RANGE}[base];[base][cap]overlay=x=0:y='if(lt(t,${captionIn}),${lift},if(lt(t,${captionIn + CAPTION_FADE}),${lift}*(1-(t-${captionIn})/${CAPTION_FADE})^2,0))':shortest=1:eval=frame,format=yuv420p[v]`,
        "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-r", String(FPS), "-color_range", "tv", out,
      ]);
    } else {
      ff(["-i", raw, "-vf", TV_RANGE, "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-r", String(FPS), "-color_range", "tv", out]);
    }
    clips.push({ file: out, length: duration(out), key: scene.key });
  }

  // join: every scene crossfades into the next
  const inputs = clips.flatMap((clip) => ["-i", clip.file]);
  let filter = "";
  let previous = "[0:v]";
  let offset = 0;
  clips.slice(1).forEach((clip, index) => {
    offset += clips[index].length - FADE;
    const label = index === clips.length - 2 ? "[joined]" : `[x${index}]`;
    filter += `${previous}[${index + 1}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${label};`;
    previous = label;
  });
  const video = `${OUT}/dudu-kids-${format.key}.mp4`;
  ff([
    ...inputs,
    "-filter_complex", `${filter}[joined]fps=${FPS},format=yuv420p[v]`,
    "-map", "[v]", "-an",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS),
    "-color_range", "tv", "-movflags", "+faststart",
    video,
  ]);

  // contact sheet: the middle of every scene
  const thumbs = clips.map((clip, index) => {
    const thumb = `${work}/final/thumb-${String(index + 1).padStart(2, "0")}.png`;
    ff(["-ss", (clip.length * 0.62).toFixed(2), "-i", clip.file, "-frames:v", "1", "-vf", `scale=${format.mobile ? 270 : 480}:-2`, thumb]);
    return thumb;
  });
  const columns = format.mobile ? 7 : 4;
  const rows = Math.ceil(thumbs.length / columns);
  ff([
    ...thumbs.flatMap((thumb) => ["-i", thumb]),
    "-filter_complex",
    `${thumbs.map((_, index) => `[${index}:v]`).join("")}xstack=inputs=${thumbs.length}:layout=${thumbs
      .map((_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = column === 0 ? "0" : Array.from({ length: column }, () => "w0").join("+");
        const y = row === 0 ? "0" : Array.from({ length: row }, () => "h0").join("+");
        return `${x}_${y}`;
      })
      .join("|")}:fill=white[v]`,
    "-map", "[v]", "-frames:v", "1", `${OUT}/contact-sheet-${format.key}.png`,
  ]);

  // cover: Dudu jumping out of the gift box (raw frame, no caption) + logo
  const giftIndex = SCENES.findIndex((scene) => scene.key === "gift");
  const giftRaw = `${work}/${String(giftIndex + 1).padStart(2, "0")}-gift.mp4`;
  const frame = `${work}/final/cover-frame.png`;
  ff(["-ss", (duration(giftRaw) * 0.86).toFixed(2), "-i", giftRaw, "-frames:v", "1", frame]);
  await renderCover(format, frame, `${OUT}/cover-${format.key}.png`);

  const size = (statSync(video).size / 1024 / 1024).toFixed(1);
  console.log(`${video}: ${duration(video).toFixed(1)}s, ${size} MB`);
}
await browser.close();
