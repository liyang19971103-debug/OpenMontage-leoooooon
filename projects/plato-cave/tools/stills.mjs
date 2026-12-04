// Render low-res check stills from ONE bundle.
//   node projects/plato-cave/tools/stills.mjs <outDir> <compId> <frame,frame,...> [scale]
// Run from remotion-composer/ (needs its node_modules); stage the project first (render.py --stage).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, compId = "Cave", framesArg = "0", scaleArg = "0.4"] = process.argv.slice(2);
const entry = path.resolve("projects/plato-cave/index.tsx");
const publicDir = path.resolve("../projects/plato-cave/public");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: entry, publicDir });
const browserExecutable = process.env.REMOTION_BROWSER || null;
const comp = await selectComposition({ serveUrl, id: compId, inputProps: {}, browserExecutable });
for (const fr of framesArg.split(",").map(Number)) {
  const out = path.join(outDir, `${compId}_${String(fr).padStart(4, "0")}.png`);
  await renderStill({ composition: comp, serveUrl, output: out, frame: fr, scale: Number(scaleArg), inputProps: {}, browserExecutable, chromiumOptions: { gl: "swangle" } });
  console.log(out);
}
