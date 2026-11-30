import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, W, GlitchText, Mono, prog, ease, kickPulse, snarePulse, seeded } from "../lib/core";
import { GearShift } from "../lib/gear";

// 76–84 s. The drop + the truth: "所以，问题从来不是你睡不着，而是你一直在逼自己睡着。"
// The lever is slammed 自动 → 强制 on the drop, 逼自己睡着 lands on the next
// beat, the "sleep engine" redlines and stalls. Red = the conscious side.
const SHIFT = [3, 9]; // frames
const WORD = 30; // 39.0 s
const HUD = [
  { at: 90, t: "睡眠：被你强行接管" },
  { at: 110, t: "清醒度：100%" },
  { at: 130, t: "入睡：反复熄火" },
];

export const S07Rename: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const s = snarePulse(F);
  const shift = prog(f, SHIFT[0], SHIFT[1], ease.back);
  const shake = Math.max(0, 1 - Math.abs(f - SHIFT[1]) / 10) * (f >= SHIFT[0] ? 1 : 0);
  const sx = (seeded(`g7x${f}`) - 0.5) * 36 * shake;
  const sy = (seeded(`g7y${f}`) - 0.5) * 36 * shake;
  const word = prog(f, WORD, WORD + 6, ease.back);
  const flash = Math.max(0, 1 - f / 5) + (f >= WORD ? Math.max(0, 1 - (f - WORD) / 4) * 0.7 : 0);
  const speed = (F * 40) % 160;

  // tachometer needle: thrashes in the red zone, drops to 0 on "stall" every bar
  const barPhase = (f % 60) / 60;
  const stalled = f > 60 && barPhase > 0.78;
  const needle = stalled ? -100 : 55 + 30 * Math.sin(f * 0.9) + 15 * (seeded(`nd${Math.floor(f / 2)}`) - 0.5) + 20 * k;

  return (
    <AbsoluteFill style={{ background: "#0E0306", overflow: "hidden", transform: `translate(${sx}px, ${sy}px) scale(${1 + k * 0.018})` }}>
      <AbsoluteFill style={{ opacity: 0.5, backgroundImage: "linear-gradient(rgba(255,45,85,0.13) 2px, transparent 2px)", backgroundSize: "100% 160px", backgroundPosition: `0 ${speed}px` }} />
      <AbsoluteFill style={{ background: C.red, opacity: s * 0.1 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,45,85,0.14), transparent 60%)" }} />

      {/* the lever */}
      <div style={{ position: "absolute", top: 250, width: W, display: "flex", justifyContent: "center" }}>
        <GearShift p={shift} scale={1.25} />
      </div>
      <Mono style={{ position: "absolute", top: 640, width: W, textAlign: "center", color: C.red, fontSize: 30, letterSpacing: 6, fontFamily: SANS, opacity: prog(f, SHIFT[1], SHIFT[1] + 6) }}>
        {"自动 → 强制"}
      </Mono>

      {/* the name */}
      {f >= WORD && (
        <div style={{ position: "absolute", top: 690, width: W, display: "flex", justifyContent: "center", transform: `scale(${(2.3 - 1.3 * word) * (1 + k * 0.03)})`, opacity: word }}>
          <GlitchText amount={Math.max(0.06, 1 - (f - WORD) / 10)} seed="sdd" color={C.red} style={{ fontFamily: SANS, fontSize: 180, fontWeight: 900, letterSpacing: 10, textShadow: `0 0 70px ${C.redDim}` }}>
            逼自己睡着
          </GlitchText>
        </div>
      )}

      {/* tachometer */}
      <div style={{ position: "absolute", left: 90, top: 1010, width: 380, height: 260, opacity: prog(f, WORD + 10, WORD + 20) }}>
        <svg width={380} height={230}>
          <path d="M 30 200 A 160 160 0 0 1 350 200" stroke="rgba(234,246,255,0.18)" strokeWidth={14} fill="none" />
          <path d="M 296 87 A 160 160 0 0 1 350 200" stroke={C.red} strokeWidth={14} fill="none" />
          {Array.from({ length: 9 }).map((_, i) => {
            const a = Math.PI + (i / 8) * Math.PI;
            return <line key={i} x1={190 + Math.cos(a) * 135} y1={200 + Math.sin(a) * 135} x2={190 + Math.cos(a) * 150} y2={200 + Math.sin(a) * 150} stroke="rgba(234,246,255,0.5)" strokeWidth={3} />;
          })}
          <g transform={`rotate(${needle}, 190, 200)`}>
            <line x1={190} y1={200} x2={190} y2={62} stroke={stalled ? C.grey : C.white} strokeWidth={5} strokeLinecap="round" />
          </g>
          <circle cx={190} cy={200} r={12} fill={C.red} />
        </svg>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34, color: stalled ? C.white : C.red, marginTop: -8 }}>入睡引擎：{stalled ? "熄火" : "过载"}</div>
      </div>

      {/* HUD */}
      <div style={{ position: "absolute", left: 540, top: 1050 }}>
        {HUD.map((h) => (
          <div key={h.t} style={{ fontFamily: SANS, fontSize: 34, fontWeight: 600, color: C.white, marginBottom: 22, opacity: prog(f, h.at, h.at + 6), transform: `translateX(${(1 - prog(f, h.at, h.at + 6)) * 30}px)` }}>
            <span style={{ color: C.red, marginRight: 12 }}>▸</span>
            {h.t}
          </div>
        ))}
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
