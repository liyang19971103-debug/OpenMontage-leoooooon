// Self-check stills: bundle once, render many frames.  (run from remotion-composer/)
//   node ../projects/btc-quantum-crash/tools/stills.mjs OUTDIR 0 30 60 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";
const PROJ = process.env.PROJ;
const REPO = path.resolve(PROJ, "../..");
const STAGE = path.join(REPO, "remotion-composer/projects/btc-quantum-crash");
const [out, ...frames] = process.argv.slice(2);
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(STAGE, { recursive: true });
for (const d of ["lib", "scenes"]) fs.cpSync(path.join(PROJ, d), path.join(STAGE, d), { recursive: true });
for (const f of fs.readdirSync(PROJ)) if (f.endsWith(".tsx")) fs.copyFileSync(path.join(PROJ, f), path.join(STAGE, f));
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(STAGE, "index.tsx"), publicDir: path.join(PROJ, "public") });
const inputProps = JSON.parse(fs.readFileSync(path.join(PROJ, "artifacts/props.json"), "utf8"));
const browserExecutable = process.env.BROWSER || null;
const composition = await selectComposition({ serveUrl, id: "BtcQuantumCrash", inputProps, browserExecutable });
for (const fr of frames) {
  const o = path.join(out, `f${String(fr).padStart(4, "0")}.jpg`);
  await renderStill({ composition, serveUrl, output: o, frame: Number(fr), inputProps, imageFormat: "jpeg", scale: Number(process.env.SCALE || 0.4), browserExecutable });
  console.log(o);
}
