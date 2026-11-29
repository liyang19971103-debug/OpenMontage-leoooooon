import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

/** Block the still until the cover glyphs are loaded. */
export const useCoverFonts = () => {
  const [h] = useState(() => delayRender("cover fonts"));
  useEffect(() => {
    const t = setTimeout(() => continueRender(h), 20000);
    Promise.all([
      document.fonts.load(`900 100px "Noto Sans SC"`, "AI有欲望吗？人类的欲望vsAI的欲望"),
      document.fonts.load(`500 28px "JetBrains Mono"`, "SIGNAL://DESIRE.EXE"),
      document.fonts.load(`800 100px "JetBrains Mono"`, "∞×0=?"),
    ])
      .then(() => document.fonts.ready)
      .finally(() => {
        clearTimeout(t);
        continueRender(h);
      });
  }, [h]);
};
