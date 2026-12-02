// Render self-check stills without re-bundling per frame.
//   NODE_PATH=remotion-composer/node_modules node projects/the-tag/lib/stills.cjs <outDir> <scale> <t1> <t2> ...   (t in seconds)
const path = require("path");
const { bundle } = require("@remotion/bundler");
const { selectComposition, renderStill } = require("@remotion/renderer");
(async () => {
  const [outDir, scale, ...ts] = process.argv.slice(2);
  const repo = path.resolve(__dirname, "../../..");
  const entry = path.join(repo, "remotion-composer/projects/the-tag/index.tsx");
  const props = require(path.join(repo, "projects/the-tag/artifacts/props.json"));
  const serveUrl = await bundle({ entryPoint: entry, publicDir: path.join(repo, "projects/the-tag/public") });
  const browserExecutable = process.env.CHROME || "/opt/pw-browsers/chromium";
  const composition = await selectComposition({ serveUrl, id: "BieDengYiHou", inputProps: props, browserExecutable });
  for (const t of ts) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(t) * 30));
    const out = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
    await renderStill({ composition, serveUrl, output: out, frame, inputProps: props, scale: parseFloat(scale), browserExecutable, chromiumOptions: { gl: "angle" } });
    console.log("still", t, "->", out);
  }
})().catch((e) => { console.error(e); process.exit(1); });
