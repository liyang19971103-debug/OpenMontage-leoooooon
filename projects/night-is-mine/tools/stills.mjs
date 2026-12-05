// Low-res check stills from ONE bundle. Run from remotion-composer/ after tools/stage.sh:
//   node stills-night.mjs <outDir> <frame,frame,...> [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, framesArg = "0", scaleArg = "0.4"] = process.argv.slice(2);
const entry = path.resolve("projects/night-is-mine/index.tsx");
const publicDir = path.resolve("../projects/night-is-mine/public");
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: entry, publicDir });
const browserExecutable = process.env.REMOTION_BROWSER || null;
const inputProps = { showAudio: false };
const comp = await selectComposition({ serveUrl, id: "NightIsMine", inputProps, browserExecutable, chromiumOptions: { gl: "swangle" } });
for (const fr of framesArg.split(",").map(Number)) {
  const out = path.join(outDir, `f${String(fr).padStart(4, "0")}.png`);
  await renderStill({ composition: comp, serveUrl, output: out, frame: fr, scale: Number(scaleArg), inputProps, browserExecutable, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 120000 });
  console.log(out);
}
