import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, MONO, W, b, pb, prog, ease, kickPulse, Slam, Backdrop, Rise, wb, designF } from "../lib/core";

/** A chunk of the quote that slams on its spoken frame and can flip upside-down later ("做反了"). */
const Chunk: React.FC<{ F: number; t: string; beat: number; color?: string; flipAt?: number }> = ({ F, t, beat, color, flipAt }) => {
  const flip = flipAt !== undefined ? prog(F, b(flipAt) - 1, b(flipAt) + 8, ease.back) : 0;
  return (
    <span style={{ display: "inline-block", transform: `rotate(${flip * 180}deg)`, opacity: 1 - 0.35 * flip }}>
      <Slam text={t} F={F} beat={beat} color={color ?? C.ink} glow={!!color} />
    </span>
  );
};

/** seesaw: 别人 vs 我 — always opposite */
const Seesaw: React.FC<{ F: number; tilt: number; leftColor: string; rightColor: string; alpha: number }> = ({ F, tilt, leftColor, rightColor, alpha }) => {
  const L = 700;
  const cx = W / 2;
  const cy = 900;
  const ang = tilt * 9;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1080, opacity: alpha }}>
      <div style={{ position: "absolute", left: cx - 16, top: cy + 4, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderBottom: `26px solid ${C.goldDim}` }} />
      <div style={{ position: "absolute", left: cx - L / 2, top: cy, width: L, height: 3, background: C.faint, transform: `rotate(${ang}deg)` }}>
        {[
          { x: 0, c: leftColor, label: "别人" },
          { x: L, c: rightColor, label: "我" },
        ].map((e, i) => (
          <div key={i} style={{ position: "absolute", left: e.x - 11, top: -11 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: e.c, boxShadow: `0 0 ${12 + 20 * kickPulse(F)}px ${e.c}` }} />
            <div style={{ position: "absolute", left: -60, width: 144, top: 30, textAlign: "center", fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: C.dim, transform: `rotate(${-ang}deg)` }}>
              {e.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const S02Quote: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  // spoken frames (Doubao timestamps)
  const q = {
    o1: wb("Q", "别人"), g1: wb("Q", "贪婪"), s1: wb("Q", "时"), w1: wb("Q", "我"), k1: wb("Q", "恐惧"),
    o2: wb("Q", "别人", 1), k2: wb("Q", "恐惧", 1), s2: wb("Q", "时", 1), w2: wb("Q", "我", 1), g2: wb("Q", "贪婪", 1),
  };
  const fan = wb("A0", "反");
  const a0 = wb("A0", "可");
  // seesaw tips fast on each half, leaves when the twist starts
  const tilt = pb(F, q.g1, q.g1 + 0.4, ease.back) - 2 * pb(F, q.k2, q.k2 + 0.4, ease.back);
  const lc = F < b(q.k2) ? C.red : C.green;
  const rc = F < b(q.k2) ? (F >= b(q.k1) ? C.green : C.faint) : F >= b(q.g2) ? C.red : C.faint;
  const attr = pb(F, q.g2 + 0.6, q.g2 + 1.2);
  const out = pb(F, 13.6, 14, ease.in);
  const push = pb(F, 5, 14, ease.soft);
  return (
    <AbsoluteFill>
      <Backdrop F={F} intensity={1.1} />
      <AbsoluteFill style={{ transform: `scale(${1 + push * 0.035 + out * 0.04})`, opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 108, letterSpacing: 8, whiteSpace: "pre" }}>
          <Chunk F={F} t="别人" beat={q.o1} />
          <Chunk F={F} t="贪婪" beat={q.g1} color={C.red} />
          <Chunk F={F} t="时，" beat={q.s1} />
          <Chunk F={F} t="我恐惧" beat={q.w1} flipAt={fan} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 370, display: "flex", justifyContent: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 108, letterSpacing: 8, whiteSpace: "pre" }}>
          <Chunk F={F} t="别人" beat={q.o2} />
          <Chunk F={F} t="恐惧" beat={q.k2} color={C.green} />
          <Chunk F={F} t="时，" beat={q.s2} />
          <Chunk F={F} t="我贪婪" beat={q.w2} flipAt={fan + 0.25} />
        </div>
        <div style={{ position: "absolute", right: 380, top: 540, fontFamily: SERIF, fontWeight: 500, fontSize: 38, color: C.gold, letterSpacing: 6, opacity: attr, transform: `translateX(${(1 - attr) * 30}px)` }}>
          —— 沃伦·巴菲特
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 76, letterSpacing: 6, color: C.ink }}>
          <Rise text="可大多数人，正好做" F={F} at={b(a0)} stagger={1.3} dur={8} />
          <Rise text="反" F={F} at={b(fan) - 2} stagger={1} dur={6} colorFor={() => C.gold} />
          <Rise text="了。" F={F} at={b(fan) + 3} stagger={1.3} dur={7} />
        </div>
      </AbsoluteFill>
      <Seesaw F={F} tilt={tilt} leftColor={lc} rightColor={rc} alpha={pb(F, 5, 5.6) * (1 - pb(F, a0, a0 + 0.6)) * 0.9} />
    </AbsoluteFill>
  );
};
