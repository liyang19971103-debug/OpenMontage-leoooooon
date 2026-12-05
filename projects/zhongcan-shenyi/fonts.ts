// Offline OFL fonts — subset by tools/build_fonts.py into public/fonts, gated with delayRender.
import { continueRender, delayRender, staticFile } from "remotion";
import manifest from "./fontManifest";

export const BRUSH = "'ZC Ma Shan Zheng', 'STKaiti', 'KaiTi', serif";
export const SERIF = "'ZC Serif Black', 'Songti SC', 'Noto Serif SC', serif";
export const SERIF_M = "'ZC Serif Semi', 'Songti SC', 'Noto Serif SC', serif";
export const SANS = "'ZC Sans', 'PingFang SC', 'Noto Sans SC', sans-serif";
export const SANS_B = "'ZC Sans Black', 'PingFang SC', 'Noto Sans SC', sans-serif";
export const LATIN = "'ZC Cormorant', 'Times New Roman', serif";

type Face = { family: string; file: string; weight: string; range?: string };
let started = false;
export function ensureFonts() {
  if (started || typeof document === "undefined" || typeof FontFace === "undefined") return;
  started = true;
  const handle = delayRender("zhongcan fonts", { timeoutInMilliseconds: 120000 });
  const faces = (manifest as Face[]).map((m) => {
    const ff = new FontFace(m.family, `url(${staticFile(m.file)}) format('woff2')`, { weight: m.weight, unicodeRange: m.range });
    document.fonts.add(ff);
    return ff.load().catch((e) => console.error("font face failed", m.file, String(e)));
  });
  Promise.all(faces)
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error("font load failed", e);
      continueRender(handle);
    });
}
ensureFonts();
