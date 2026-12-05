import "@fontsource/noto-sans-sc/chinese-simplified-700.css";
import "@fontsource/noto-sans-sc/chinese-simplified-900.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/noto-sans-sc/chinese-simplified-400.css";
import "@fontsource/noto-sans-sc/chinese-simplified-500.css";
import "@fontsource/noto-sans-sc/400.css";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-serif-sc/chinese-simplified-900.css";
import "@fontsource/noto-serif-sc/900.css";
import "@fontsource/inter-tight/200.css";
import "@fontsource/inter-tight/300.css";
import "@fontsource/inter-tight/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import { continueRender, delayRender } from "remotion";

let started = false;
// Block rendering until the glyphs this piece uses are actually loaded.
export const ensureFonts = (text: string) => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("fonts");
  Promise.all([
    document.fonts.load('700 58px "Noto Sans SC"', text),
    document.fonts.load('900 80px "Noto Sans SC"', text),
    document.fonts.load('400 40px "Noto Sans SC"', text),
    document.fonts.load('500 46px "Noto Sans SC"', text),
    document.fonts.load('900 80px "Noto Serif SC"', text),
    ...["200", "300", "400"].map((w) => document.fonts.load(`${w} 120px "Inter Tight"`, "0123456789.,+-−%kmhc /")),
    document.fonts.load('500 40px "IBM Plex Mono"', "0123456789.+-−%·kmh/KMH "),
    document.fonts.load('600 40px "IBM Plex Mono"', "0123456789.+-−%·kmh/KMH "),
  ])
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
};
