import "@fontsource/noto-sans-sc/chinese-simplified-400.css";
import "@fontsource/noto-sans-sc/chinese-simplified-500.css";
import "@fontsource/noto-sans-sc/chinese-simplified-700.css";
import "@fontsource/noto-sans-sc/chinese-simplified-900.css";
import "@fontsource/noto-sans-sc/400.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/jetbrains-mono/300.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { continueRender, delayRender } from "remotion";

let started = false;
export const ensureFonts = (text: string) => {
  if (started || typeof document === "undefined") return;
  started = true;
  const h = delayRender("fonts");
  const mono = "0123456789.,:+-−≈%·°/ msMSABCDEFGHIJKLMNOPQRSTUVWXYZ";
  Promise.all([
    ...["400", "500", "700", "900"].map((w) => document.fonts.load(`${w} 60px "Noto Sans SC"`, text)),
    ...["300", "400", "500", "700"].map((w) => document.fonts.load(`${w} 40px "JetBrains Mono"`, mono)),
  ])
    .then(() => document.fonts.ready)
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
};
