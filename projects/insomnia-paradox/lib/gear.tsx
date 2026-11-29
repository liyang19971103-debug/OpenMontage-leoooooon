import React from "react";
import { C, SANS, MONO } from "./core";

/**
 * Shift gate with two positions: AUTO (left, cyan) and MANUAL (right, red).
 * `p` = 0 → AUTO, 1 → MANUAL (values outside 0..1 give overshoot).
 * Drawn from divs only, 520×300 at scale 1.
 */
export const GearShift: React.FC<{ p: number; scale?: number; style?: React.CSSProperties }> = ({ p, scale = 1, style }) => {
  const x = 110 + 300 * p; // knob centre along the slot
  const manual = p > 0.5;
  const glowA = manual ? 0.25 : 1;
  const glowM = manual ? 1 : 0.25;
  return (
    <div style={{ position: "relative", width: 520, height: 300, transform: `scale(${scale})`, transformOrigin: "center top", ...style }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(180deg, #0B111C, #05080F)", border: "2px solid rgba(234,246,255,0.14)", boxShadow: "inset 0 8px 30px rgba(0,0,0,0.6)" }} />
      {/* labels */}
      <div style={{ position: "absolute", left: 40, top: 28, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: C.cyan, opacity: glowA, textShadow: glowA > 0.5 ? `0 0 18px ${C.cyan}` : "none", letterSpacing: 4 }}>AUTO</div>
      <div style={{ position: "absolute", right: 34, top: 28, fontFamily: MONO, fontSize: 40, fontWeight: 700, color: C.red, opacity: glowM, textShadow: glowM > 0.5 ? `0 0 18px ${C.red}` : "none", letterSpacing: 4 }}>MANUAL</div>
      <div style={{ position: "absolute", left: 52, top: 80, fontFamily: SANS, fontSize: 24, color: C.grey, opacity: 0.8 }}>自动</div>
      <div style={{ position: "absolute", right: 60, top: 80, fontFamily: SANS, fontSize: 24, color: C.grey, opacity: 0.8 }}>手动</div>
      {/* slot */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 186, height: 26, borderRadius: 13, background: "#010203", boxShadow: "inset 0 3px 8px rgba(0,0,0,0.9)" }} />
      {/* knob */}
      <div
        style={{
          position: "absolute",
          left: x - 52,
          top: 147,
          width: 104,
          height: 104,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 30%, #ffffff 0%, #9aa7b8 28%, #2a3340 75%)`,
          boxShadow: `0 10px 24px rgba(0,0,0,0.7), 0 0 ${manual ? 40 : 30}px ${manual ? C.redDim : C.cyanDim}`,
          border: `3px solid ${manual ? C.red : C.cyan}`,
        }}
      />
    </div>
  );
};
