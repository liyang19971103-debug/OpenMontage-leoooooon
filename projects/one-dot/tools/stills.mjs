// QA helper: bundle once, render many stills. Usage: node one-dot-stills.mjs outDir scale f1 f2 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [outDir, scale, ...frames] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const serveUrl = await bundle({
  entryPoint: path.join(root, "projects/one-dot/index.tsx"),
  publicDir: path.join(root, "../projects/one-dot/public"),
});
const browserExecutable = process.env.CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "angle", disableWebSecurity: false };
const composition = await selectComposition({ serveUrl, id: "OneDot", browserExecutable, chromiumOptions });
for (const f of frames) {
  const out = path.join(outDir, `f${String(f).padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, output: out, frame: Number(f), scale: Number(scale), browserExecutable, chromiumOptions });
  console.log("ok", out);
}
