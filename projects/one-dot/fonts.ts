// Local, offline fonts (OFL) — subset chunks copied into public/fonts/ by
// audio_src/build_fonts.py. Loaded with the FontFace API and gated with
// delayRender so no frame renders with a fallback face.
import { continueRender, delayRender, staticFile } from "remotion";
import manifest from "./fontManifest";

export const CJK_HEAVY = "'OD Noto Sans SC Black', 'PingFang SC', 'Noto Sans SC', sans-serif";
export const CJK_LIGHT = "'OD Noto Sans SC Regular', 'PingFang SC', 'Noto Sans SC', sans-serif";
export const LATIN_DISPLAY = "'OD Archivo Black', 'Arial Black', sans-serif";
export const MONO = "'OD JetBrains Mono', 'Menlo', monospace";

type Face = { family: string; file: string; weight: string; range?: string };

let started = false;
export function ensureFonts() {
  if (started || typeof document === "undefined" || typeof FontFace === "undefined") return;
  started = true;
  // generous timeout: on low-memory machines with several render tabs the first
  // font fetch can exceed Remotion's 28 s default.
  const handle = delayRender("one-dot fonts", { timeoutInMilliseconds: 120000 });
  const faces = (manifest as Face[]).map((m) => {
    const ff = new FontFace(m.family, `url(${staticFile(m.file)}) format('woff2')`, {
      weight: m.weight,
      unicodeRange: m.range,
    });
    document.fonts.add(ff);
    return ff.load();
  });
  Promise.all(faces)
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error("font load failed", e);
      continueRender(handle);
    });
}
ensureFonts();
