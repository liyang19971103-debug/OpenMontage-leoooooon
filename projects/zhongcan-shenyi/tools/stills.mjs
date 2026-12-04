// QA: bundle once, render many low-res stills.  Run from remotion-composer/ (ESM resolves node_modules by script location):
//   cp ../projects/zhongcan-shenyi/tools/stills.mjs ./zc-stills.mjs && node zc-stills.mjs <outDir> <scale> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [outDir, scaleS, ...frames] = process.argv.slice(2);
const entry = path.resolve("projects/zhongcan-shenyi/index.tsx");
const publicDir = path.resolve("../projects/zhongcan-shenyi/public");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: entry, publicDir });
const browserExecutable = fs.existsSync("/opt/pw-browsers/chromium") ? undefined : undefined;
const opts = { serveUrl, chromiumOptions: { gl: "swangle" }, browserExecutable: process.env.ZC_CHROME || null };
const comp = await selectComposition({ ...opts, id: process.env.ZC_COMP || "ZhongcanShenyi", inputProps: {} });
for (const fr of frames) {
  await renderStill({ ...opts, composition: comp, frame: Number(fr), output: path.join(outDir, `f${String(fr).padStart(4, "0")}.png`), scale: Number(scaleS), inputProps: {}, timeoutInMilliseconds: 120000 });
  process.stdout.write(fr + " ");
}
console.log("done");
