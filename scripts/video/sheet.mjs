// Checking aid: N evenly spaced frames of a clip in one picture.
// node scripts/video/sheet.mjs <clip.mp4> <out.png> [frames=8] [columns=4]
import { execFileSync } from "node:child_process";
import { FFMPEG, FFPROBE } from "./engine.mjs";

const [clip, out, count = "8", columns = "4"] = process.argv.slice(2);
const total = Number(
  execFileSync(FFPROBE, ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", clip]).toString().replace(/[^0-9]/g, ""),
);
const picks = Array.from({ length: Number(count) }, (_, index) => Math.min(total - 1, Math.round((index * (total - 1)) / (Number(count) - 1))));
const select = picks.map((frame) => `eq(n\\,${frame})`).join("+");
const rows = Math.ceil(Number(count) / Number(columns));
execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-i", clip,
  "-vf", `select='${select}',scale=480:-2,tile=${columns}x${rows}:padding=4:color=white`,
  "-frames:v", "1", "-fps_mode", "passthrough", out,
]);
console.log(`${total} frames → ${out} (frames ${picks.join(", ")})`);
