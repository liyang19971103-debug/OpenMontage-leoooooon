import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, MONO, W, b, pb, prog, ease, kickPulse, Slam, Backdrop, Rule, wb, Mono } from "../lib/core";

/** One half of the quote; each chunk lands on the frame it is spoken. */
export const QuoteLine: React.FC<{
  F: number;
  parts: { t: string; beat: number; color?: string }[];
  size?: number;
}> = ({ F, parts, size = 104 }) => (
  <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, letterSpacing: 8, display: "flex", justifyContent: "center", whiteSpace: "pre" }}>
    {parts.map((p, i) => (
      <Slam key={i} text={p.t} F={F} beat={p.beat} color={p.color ?? C.ink} glow={!!p.color} />
    ))}
  </div>
);

/** seesaw: the crowd's side always opposite to "我" */
const Seesaw: React.FC<{ F: number; tilt: number; leftColor: string; rightColor: string; alpha: number }> = ({ F, tilt, leftColor, rightColor, alpha }) => {
  const L = 760;
  const cx = W / 2;
  const cy = 875;
  const ang = tilt * 9; // degrees; positive = left end up
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1080, opacity: alpha }}>
      <div style={{ position: "absolute", left: cx - 18, top: cy + 4, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderBottom: `30px solid ${C.goldDim}` }} />
      <div style={{ position: "absolute", left: cx - L / 2, top: cy, width: L, height: 3, background: C.faint, transform: `rotate(${ang}deg)`, transformOrigin: "50% 50%" }}>
        {[
          { x: 0, c: leftColor, label: "别人" },
          { x: L, c: rightColor, label: "我" },
        ].map((e, i) => (
          <div key={i} style={{ position: "absolute", left: e.x - 12, top: -12 }}>
            <div style={{ width: 24, height: 24, borderRadius: 12, background: e.c, boxShadow: `0 0 ${14 + 20 * kickPulse(F)}px ${e.c}` }} />
            <div style={{ position: "absolute", left: -60, width: 144, top: 34, textAlign: "center", fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: C.dim, transform: `rotate(${-ang}deg)` }}>
              {e.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const S02Quote: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const g1 = wb("Q1", "贪婪");
  const k1 = wb("Q1", "恐惧");
  const g2 = wb("Q2", "恐惧");
  const k2 = wb("Q2", "贪婪");
  // seesaw tilts with each half: +1 (others up / greedy) then −1
  const tilt = pb(F, g1, g1 + 1, ease.back) - 2 * pb(F, g2, g2 + 1, ease.back);
  const lc = F < b(g2) ? C.red : C.green;
  const rc = F < b(g2) ? (F >= b(k1) ? C.green : C.faint) : F >= b(k2) ? C.red : C.faint;
  const attr = pb(F, 23.2, 24);
  const out = pb(F, 23.6, 24, ease.in);
  return (
    <AbsoluteFill style={{ opacity: 1 - out * 0.0 }}>
      <Backdrop F={F} intensity={1.1} />
      <AbsoluteFill style={{ transform: `scale(${1 + pb(F, 12, 24, ease.soft) * 0.04})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300 }}>
          <QuoteLine
            F={F}
            parts={[
              { t: "别人", beat: wb("Q1", "别人") },
              { t: "贪婪", beat: g1, color: C.red },
              { t: "时，", beat: wb("Q1", "时") },
              { t: "我", beat: wb("Q1", "我") },
              { t: "恐惧", beat: k1, color: C.green },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 475 }}>
          <QuoteLine
            F={F}
            parts={[
              { t: "别人", beat: wb("Q2", "别人") },
              { t: "恐惧", beat: g2, color: C.green },
              { t: "时，", beat: wb("Q2", "时") },
              { t: "我", beat: wb("Q2", "我") },
              { t: "贪婪", beat: k2, color: C.red },
            ]}
          />
        </div>
        <div style={{ position: "absolute", right: 360, top: 655, fontFamily: SERIF, fontWeight: 500, fontSize: 40, color: C.gold, letterSpacing: 6, opacity: attr, transform: `translateX(${(1 - attr) * 30}px)` }}>
          —— 沃伦·巴菲特
        </div>
        <Rule y={262} w={140} p={pb(F, 12, 13.5)} color={C.goldDim} />
      </AbsoluteFill>
      <Seesaw F={F} tilt={tilt} leftColor={lc} rightColor={rc} alpha={pb(F, 12.5, 13.5) * 0.9} />
      <Mono style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", opacity: 0 }}>{""}</Mono>
    </AbsoluteFill>
  );
};
