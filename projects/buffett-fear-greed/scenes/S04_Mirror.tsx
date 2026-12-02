import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, b, pb, prog, ease, kickPulse, Backdrop, Rise, wb, Mono, designF } from "../lib/core";

/** The quote, edited live: Buffett's half is struck out and rewritten as what most people actually do. */
const Edited: React.FC<{
  F: number;
  lead: string;
  leadWord: string;
  leadColor: string;
  struck: string;
  struckColor: string;
  fix: string;
  fixColor: string;
  at: number; // beat
}> = ({ F, lead, leadWord, leadColor, struck, struckColor, fix, fixColor, at }) => {
  const strike = pb(F, at - 0.3, at + 0.25, ease.inOut);
  const write = pb(F, at, at + 0.6, ease.back);
  const hit = Math.exp(-Math.max(0, F - b(at)) / 8) * (F >= b(at) ? 1 : 0);
  return (
    <div style={{ display: "flex", justifyContent: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 100, letterSpacing: 8, whiteSpace: "pre" }}>
      <span style={{ color: C.dim }}>{lead}</span>
      <span style={{ color: leadColor, opacity: 0.75 }}>{leadWord}</span>
      <span style={{ color: C.dim }}>时，</span>
      <span style={{ position: "relative", display: "inline-block" }}>
        <span style={{ color: struck.includes("我") ? C.dim : C.dim, opacity: 1 - 0.55 * strike }}>
          我<span style={{ color: struckColor }}>{struck}</span>
        </span>
        {/* the strike */}
        <span
          style={{
            position: "absolute",
            left: -10,
            top: "54%",
            height: 9,
            width: `calc(${strike} * (100% + 20px))`,
            opacity: strike > 0 ? 1 : 0,
            background: fixColor,
            borderRadius: 5,
            transform: "rotate(-3deg)",
            boxShadow: `0 0 18px ${fixColor}`,
          }}
        />
        {/* the rewrite */}
        <span
          style={{
            position: "absolute",
            left: "50%",
            top: -112,
            transform: `translateX(-50%) rotate(-5deg) scale(${0.6 + 0.4 * write + hit * 0.08})`,
            opacity: write,
            color: fixColor,
            fontSize: 84,
            textShadow: `0 0 ${12 + 34 * hit}px ${fixColor}`,
            whiteSpace: "nowrap",
          }}
        >
          {fix}
        </span>
      </span>
    </div>
  );
};

export const S04Mirror: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  const inn = pb(F, 50, 50.6);
  const a1 = wb("A8", "你更贪婪");
  const a2 = wb("A8", "你更恐惧");
  return (
    <AbsoluteFill>
      <Backdrop F={F} />
      <AbsoluteFill style={{ opacity: inn, transform: `scale(${1.04 - 0.04 * inn + pb(F, 50, 58, ease.soft) * 0.03})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 400 }}>
          <Edited F={F} lead="别人" leadWord="贪婪" leadColor={C.red} struck="恐惧" struckColor={C.green} fix="你更贪婪" fixColor={C.red} at={a1} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 680 }}>
          <Edited F={F} lead="别人" leadWord="恐惧" leadColor={C.green} struck="贪婪" struckColor={C.red} fix="你更恐惧" fixColor={C.green} at={a2} />
        </div>
        <Mono style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", color: C.gold, opacity: pb(F, 50.5, 51.5) * 0.8 }}>
          巴 菲 特 的 原 话
        </Mono>
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.gold, letterSpacing: 6 }}>
          <Rise text="—— 大多数人的版本" F={F} at={b(a2 + 2)} stagger={1.4} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
