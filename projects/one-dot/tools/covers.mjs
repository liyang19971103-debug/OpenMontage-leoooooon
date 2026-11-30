import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const serveUrl = await bundle({ entryPoint: path.join(root, "projects/one-dot/index.tsx"), publicDir: path.join(root, "../projects/one-dot/public") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
for (const [id, out] of [["CoverVertical", "cover_3x4.png"], ["CoverHorizontal", "cover_4x3.png"]]) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  await renderStill({ composition, serveUrl, output: path.join(root, "../projects/one-dot/renders", out), browserExecutable });
  console.log("ok", out);
}
