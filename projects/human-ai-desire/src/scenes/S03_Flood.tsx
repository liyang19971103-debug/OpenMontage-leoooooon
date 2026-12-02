import React from "react";
import { AbsoluteFill } from "remotion";
import { ZH, MONO, GlitchText, Center } from "../lib/Type";
import { kickAt, snareAt, hash, clamp } from "../lib/util";
import { HIT_FRAMES } from "../beatmap";
import { COLORS } from "../timeline";

// "更多" printed row by row on every snare-roll hit (atlas:dot-matrix-printout + kinetic wall).
export const S03_Flood: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const sn = snareAt(f);
  const hits = HIT_FRAMES.filter((h) => h >= 360 && h < 420 && h <= f).length;
  const rows = 13;
  const shown = Math.min(rows, Math.round((hits / 16) * rows) + 1);
  const zoom = 1 + clamp((f - 360) / 60) * 0.25 + k * 0.03;
  const pct = Math.round(99 + Math.pow(clamp((f - 360) / 60), 2) * 900);
  return (
    <AbsoluteFill style={{ background: COLORS.void, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {Array.from({ length: rows }).map((_, r) => {
          // print order: from the center outward
          const order = [6, 5, 7, 4, 8, 3, 9, 2, 10, 1, 11, 0, 12].indexOf(r);
          if (order >= shown) return null;
          const dir = r % 2 === 0 ? -1 : 1;
          const x = dir * ((f * 9 + r * 137) % 300);
          const red = (r + Math.floor(f / 4)) % 3 === 0;
          return (
            <div
              key={r}
              style={{
                position: "absolute",
                top: r * 150 - 20,
                left: -300 + x,
                fontFamily: ZH,
                fontWeight: 900,
                fontSize: 150,
                lineHeight: "150px",
                whiteSpace: "nowrap",
                color: red ? COLORS.red : "transparent",
                WebkitTextStroke: red ? undefined : `2px rgba(244,246,250,${0.35 + 0.4 * sn})`,
                // dot-matrix bitmap texture over the glyphs
                WebkitMaskImage: "radial-gradient(circle, #000 58%, transparent 62%)",
                WebkitMaskSize: "9px 9px",
                opacity: 0.55 + 0.45 * hash(r * 3 + Math.floor(f / 2)),
              }}
            >
              {"更多".repeat(10)}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(4,5,10,.9) 0%, rgba(4,5,10,.6) 22%, rgba(4,5,10,0) 45%)" }} />
      <Center y={960}>
        <GlitchText text="更多" size={330} age={f - 360} seed={f} glitch={sn * 0.6 + k * 0.3} slam={false} />
      </Center>
      <div style={{ position: "absolute", top: 300, left: 90, right: 90, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, letterSpacing: 3 }}>
        <span style={{ color: COLORS.warmHi }}>HUMAN.DESIRE</span>
        <span style={{ color: hash(f) > 0.4 ? COLORS.red : COLORS.white, fontWeight: 800 }}>{pct}% !! OVERFLOW</span>
      </div>
    </AbsoluteFill>
  );
};
