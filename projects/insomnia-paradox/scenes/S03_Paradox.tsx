import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, CanvasLayer, Mono, prog, ease, kickPulse, snarePulse, seeded } from "../lib/core";

// 10–16 s (180 f). "专治这种怪圈". The paradox as two feedback loops, stacked like a split-screen.
// Top: INTENT (想睡) pushes → AROUSAL (清醒) rises with it.
// Bottom: CALM target pushes → hand tremor amplitude rises with it.
const Meter: React.FC<{ label: string; sub: string; v: number; color: string; x: number; y: number; pulse: number }> = ({ label, sub, v, color, x, y, pulse }) => {
  const H = 300;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 200 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color, textAlign: "center" }}>{label}</div>
      <div style={{ fontFamily: MONO, fontSize: 20, color: C.grey, textAlign: "center", letterSpacing: 3, marginTop: 4 }}>{sub}</div>
      <div style={{ position: "relative", margin: "18px auto 0", width: 86, height: H, border: `2px solid ${color}`, background: "rgba(255,255,255,0.03)" }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, bottom: (i / 10) * H, height: 1, background: "rgba(255,255,255,0.12)" }} />
        ))}
        <div style={{ position: "absolute", left: 6, right: 6, bottom: 6, height: Math.max(0, (H - 12) * v), background: color, boxShadow: `0 0 ${20 + 40 * pulse}px ${color}` }} />
      </div>
      <div style={{ fontFamily: MONO, fontSize: 34, color, textAlign: "center", marginTop: 12 }}>{Math.round(v * 100)}%</div>
    </div>
  );
};

export const S03Paradox: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const s = snarePulse(F);
  // top loop: beats 0..3 ; bottom loop: beats 4..7
  const topIn = prog(f, 0, 8);
  const intent = 0.2 + 0.75 * prog(f, 4, 70, ease.inOut);
  const arousal = 0.25 + 0.72 * prog(f, 12, 76, ease.in) + 0.02 * k;
  const botIn = prog(f, 85, 95);
  const calm = 0.15 + 0.8 * prog(f, 92, 165, ease.inOut);
  const tremor = prog(f, 98, 170, ease.in);

  const hand = (ctx: CanvasRenderingContext2D, lf: number) => {
    if (lf < 85) return;
    const x0 = 360, x1 = W - 80, y0 = 1250;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 4;
    ctx.shadowColor = C.red;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const t = (x - x0) * 0.05 + lf * 0.9;
      const amp = 8 + tremor * 70 * (0.6 + 0.4 * Math.sin(t * 0.21));
      const n = (seeded(`h${Math.floor(x / 6)}-${lf}`) - 0.5) * tremor * 50;
      const y = y0 + Math.sin(t * 1.7) * amp + n;
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  const red = (a: number) => `rgba(255,45,85,${a})`;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${red(0.06 + 0.12 * arousal)} 0%, ${C.void} 70%)` }}>
      {/* ── top loop */}
      <div style={{ opacity: topIn }}>
        <div style={{ position: "absolute", left: 80, top: 205, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.red, letterSpacing: 4 }}>⟳ 怪圈 ①<span style={{ fontFamily: MONO, fontSize: 22, color: C.grey, marginLeft: 20, letterSpacing: 2 }}>越用力，越反向</span></div>
        <div style={{ position: "absolute", left: 0, width: W, top: 290, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.white, letterSpacing: 6 }}>
          越想睡 <span style={{ color: C.red, display: "inline-block", transform: `translateX(${k * 14}px)` }}>→</span> <span style={{ color: C.red }}>越清醒</span>
        </div>
        <Meter label="想睡" sub="INTENT" v={intent} color={C.white} x={170} y={430} pulse={k} />
        <Meter label="清醒" sub="AROUSAL" v={Math.min(1, arousal)} color={C.red} x={W - 370} y={430} pulse={k + s} />
        <svg width={W} height={500} style={{ position: "absolute", top: 430 }}>
          <path d={`M 380 230 C 470 ${150 - 40 * k} 610 ${150 - 40 * k} 700 230`} stroke={C.red} strokeWidth={4} fill="none" strokeDasharray="14 10" strokeDashoffset={-f * 3} />
          <polygon points="700,230 678,214 684,240" fill={C.red} />
        </svg>
      </div>

      {/* divider */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 960, height: 2, background: `linear-gradient(90deg, transparent, ${C.redDim}, transparent)`, opacity: botIn }} />

      {/* ── bottom loop */}
      <div style={{ opacity: botIn, transform: `translateY(${(1 - botIn) * 40}px)` }}>
        <div style={{ position: "absolute", left: 80, top: 985, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: C.red, letterSpacing: 4 }}>⟳ 怪圈 ②<span style={{ fontFamily: MONO, fontSize: 22, color: C.grey, marginLeft: 20, letterSpacing: 2 }}>越压，越抖</span></div>
        <div style={{ position: "absolute", left: 0, width: W, top: 1045, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 80, color: C.white, letterSpacing: 4 }}>
          越想不紧张 <span style={{ color: C.red }}>→ 手越抖</span>
        </div>
        <div style={{ position: "absolute", left: 90, top: 1160, width: 230 }}>
          <Mono style={{ color: C.white, fontSize: 22 }}>CALM_TARGET</Mono>
          <div style={{ marginTop: 10, height: 14, border: `2px solid ${C.white}` }}>
            <div style={{ height: "100%", width: `${calm * 100}%`, background: C.white }} />
          </div>
          <Mono style={{ color: C.red, fontSize: 22, marginTop: 30 }}>TREMOR</Mono>
          <Mono style={{ color: C.red, fontSize: 44, marginTop: 4 }}>{(1 + tremor * 8.7).toFixed(1)}×</Mono>
        </div>
      </div>
      <CanvasLayer draw={hand} />
    </AbsoluteFill>
  );
};
