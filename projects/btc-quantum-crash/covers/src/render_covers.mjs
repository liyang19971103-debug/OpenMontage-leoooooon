// Render the 6 covers (A/B/C × 3:4 / 4:3) as PNG, plus JPG copies via ffmpeg.
//   python-free:  PROJ=<abs path to projects/btc-quantum-crash> node <this file copied into remotion-composer/>
// Easiest: run  bash projects/btc-quantum-crash/covers/src/render_covers.sh
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "child_process";
import path from "path";
import fs from "fs";
const PROJ = process.env.PROJ;
const STAGE = path.join(path.resolve(PROJ, "../.."), "remotion-composer/projects/btc-quantum-crash-covers");
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(path.join(STAGE, "covers"), { recursive: true });
fs.cpSync(path.join(PROJ, "lib"), path.join(STAGE, "lib"), { recursive: true });
fs.cpSync(path.join(PROJ, "covers/src"), path.join(STAGE, "covers/src"), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(STAGE, "covers/src/index.tsx"), publicDir: path.join(PROJ, "public") });
const browserExecutable = process.env.BROWSER || null;
const names = { A: "A_crash_25", B: "B_quantum_lock", C: "C_buffett_contrast" };
for (const k of ["A", "B", "C"]) {
  for (const r of ["3x4", "4x3"]) {
    const id = `Cover${k}-${r}`;
    const composition = await selectComposition({ serveUrl, id, browserExecutable });
    const png = path.join(PROJ, "covers", `${names[k]}_${r}.png`);
    await renderStill({ composition, serveUrl, output: png, imageFormat: "png", browserExecutable });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-q:v", "2", png.replace(/\.png$/, ".jpg")]);
    console.log(png);
  }
}
