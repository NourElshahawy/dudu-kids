// Records the raw scene clips (no captions yet) against the running production preview.
//   npm run build && npm run preview          (in another terminal)
//   node scripts/video/record.mjs [16x9|9x16|all] [scene keys...]
// Output: video-output/work/<format>/<nn>-<scene>.mp4
import { chromium } from "playwright";
import { FORMATS, FPS, Recorder } from "./engine.mjs";
import { SCENES } from "./scenes.mjs";

const [which = "all", ...only] = process.argv.slice(2);
const formats = which === "all" ? Object.values(FORMATS) : [FORMATS[which]];
const browser = await chromium.launch();

for (const format of formats) {
  for (const [index, scene] of SCENES.entries()) {
    if (only.length && !only.includes(scene.key)) continue;
    const file = `video-output/work/${format.key}/${String(index + 1).padStart(2, "0")}-${scene.key}.mp4`;
    const started = Date.now();
    const rec = new Recorder(browser, format);
    rec.begin(file);
    try {
      await scene.record(rec, format.mobile);
    } finally {
      const frames = await rec.end();
      await rec.close();
      console.log(`${format.key} ${scene.key}: ${(frames / FPS).toFixed(1)}s in ${Math.round((Date.now() - started) / 1000)}s`);
    }
  }
}
await browser.close();
