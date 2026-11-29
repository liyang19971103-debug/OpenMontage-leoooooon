import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, CanvasLayer, Brackets, Mono, prog, ease, kickPulse, accentPulse } from "../lib/core";

// 4–10 s. "心理学给失眠开过一张怪处方：矛盾意向法。"
// A playful prescription slip (fictional clinic inside the film's Body-OS
// world) handwrites itself line by line on the beat; Rx 矛盾意向法 is the
// big reveal; 睡眠科 stamp lands at 9.0 s. "用法…视频最后揭晓" sets up the
// payoff in S08. Background: points-wave field (port of three.js
// webgl_points_waves, hand-projected on Canvas 2D).
const ROWS: { at: number; label: string; text: string; color?: string }[] = [
  { at: 15, label: "患者", text: "凌晨三点还醒着的你" },
  { at: 30, label: "诊断", text: "过度努力型失眠（重度）", color: C.red },
  { at: 45, label: "用法", text: "睡前默念一句话（视频最后揭晓）" },
  { at: 60, label: "禁忌", text: "数羊 / 看时间 / 跟自己较劲" },
  { at: 75, label: "副作用", text: "可能会很快睡着", color: C.cyan },
];
const RX = 90; // 7.0 s
const SOURCE = 118;
const SIGN = [124, 146];
const STAMP = 150; // 9.0 s

const wave = (ctx: CanvasRenderingContext2D, lf: number, F: number) => {
  const AX = 46, AY = 34, SEP = 90;
  const count = lf * 0.11;
  const camY = 520, camZ = 900, focal = 900, horizon = 1180;
  const k = kickPulse(F);
  for (let iy = 0; iy < AY; iy++) {
    for (let ix = 0; ix < AX; ix++) {
      const x = (ix - AX / 2) * SEP;
      const z = iy * SEP - 300;
      const h = Math.sin((ix + count) * 0.3) * 50 + Math.sin((iy + count) * 0.5) * 50;
      const s = (Math.sin((ix + count) * 0.3) + 1) * 2 + (Math.sin((iy + count) * 0.5) + 1) * 2;
      const zz = z + camZ;
      const px = W / 2 + (x * focal) / zz;
      const py = horizon + ((camY - h) * focal) / zz - 260;
      if (px < -10 || px > W + 10) continue;
      const r = Math.max(0.6, (s * focal) / zz * 0.9) * (1 + k * 0.5);
      const a = Math.min(1, 1.6 - zz / 3600);
      ctx.fillStyle = `rgba(57,243,255,${a * (0.35 + 0.15 * s / 8)})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

/** handwriting-style reveal: wipe left→right with a soft edge */
const Hand: React.FC<{ at: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ at, children, dur = 12, style }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, (x) => x);
  return (
    <div style={{ ...style, opacity: p > 0 ? 1 : 0, WebkitMaskImage: `linear-gradient(90deg, #000 ${p * 100}%, transparent ${p * 100 + 6}%)`, maskImage: `linear-gradient(90deg, #000 ${p * 100}%, transparent ${p * 100 + 6}%)` }}>
      {children}
    </div>
  );
};

export const S02Anchor: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const open = prog(f, 0, 12, ease.out);
  const rx = prog(f, RX, RX + 8, ease.back);
  const stamp = prog(f, STAMP, STAMP + 6, ease.back);
  const stampAcc = accentPulse(F, "stamp");
  const k = kickPulse(F);
  const sign = prog(f, SIGN[0], SIGN[1], ease.inOut);
  const L = 90, R = W - 90, TOP = 250, H = 1080;
  const row: React.CSSProperties = { position: "absolute", left: L + 50, right: W - R + 50, fontFamily: SANS, fontSize: 38, color: C.white, lineHeight: 1.3 };
  const lab: React.CSSProperties = { display: "inline-block", width: 130, color: C.grey, fontSize: 32 };

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <CanvasLayer draw={(ctx, lf) => wave(ctx, lf, lf + at)} style={{ opacity: 0.85 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,5,10,0.95) 0%, rgba(3,5,10,0.65) 60%, rgba(3,5,10,0.15) 85%)" }} />

      {/* slip */}
      <div style={{ position: "absolute", left: L, top: TOP, width: R - L, height: H, transform: `translateY(${(1 - open) * 80}px) scale(${1 + k * 0.006})`, opacity: open, background: "rgba(8,14,24,0.82)", border: `2px solid ${C.cyanDim}`, boxShadow: `0 0 60px rgba(57,243,255,0.08)` }}>
        {/* header */}
        <div style={{ position: "absolute", left: 50, top: 38, fontFamily: SANS, fontSize: 34, fontWeight: 700, color: C.cyan, letterSpacing: 4 }}>身体操作系统 · 睡眠科</div>
        <div style={{ position: "absolute", right: 50, top: 30, textAlign: "right" }}>
          <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 900, color: C.white, letterSpacing: 8 }}>处方笺</div>
          <Mono style={{ fontSize: 22, color: C.grey }}>{"No.0312"}</Mono>
        </div>
        <div style={{ position: "absolute", left: 50, right: 50, top: 120, height: 2, background: C.cyanDim }} />
      </div>
      <Brackets x={L - 14} y={TOP - 14} w={R - L + 28} h={H + 28} p={open} len={40} thick={3} />

      {ROWS.map((r, i) => (
        <Hand key={r.label} at={r.at} style={{ ...row, top: TOP + (i < 2 ? 160 + i * 66 : 540 + (i - 2) * 66) }}>
          <span style={lab}>{r.label}</span>
          <span style={{ color: r.color ?? C.white, fontSize: i === 2 ? 34 : 38 }}>{r.text}</span>
        </Hand>
      ))}

      {/* Rx reveal */}
      <div style={{ position: "absolute", left: L + 50, right: W - R + 50, top: TOP + 300, height: 200, opacity: rx, transform: `scale(${1.5 - 0.5 * rx})`, transformOrigin: "left center", display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontWeight: 700, fontSize: 120, color: C.cyan, lineHeight: 1 }}>Rx</div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 112, color: C.white, letterSpacing: 8, textShadow: `0 0 40px rgba(57,243,255,0.45)`, lineHeight: 1.05 }}>矛盾意向法</div>
          <Mono style={{ fontSize: 24, color: C.cyan, letterSpacing: 6, marginTop: 6 }}>{"PARADOXICAL INTENTION  × 1"}</Mono>
        </div>
      </div>

      {/* source + signature */}
      <Hand at={SOURCE} style={{ ...row, top: TOP + 750, fontSize: 32, color: C.grey }}>
        <span style={{ ...lab, fontSize: 30 }}>出处</span>失眠认知行为疗法（CBT-I）
      </Hand>
      <div style={{ position: "absolute", left: L + 50, top: TOP + 860, fontFamily: SANS, fontSize: 32, color: C.grey, opacity: prog(f, SIGN[0] - 4, SIGN[0]) }}>医师</div>
      <svg width={420} height={120} style={{ position: "absolute", left: L + 170, top: TOP + 820 }}>
        <path
          d="M10 80 C 40 20, 60 110, 90 60 S 140 10, 160 70 S 210 100, 230 40 C 245 10, 260 90, 290 60 S 350 30, 400 70"
          stroke={C.white}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - sign}
        />
      </svg>

      {/* stamp */}
      {f >= STAMP && (
        <div
          style={{
            position: "absolute",
            right: L + 40,
            top: TOP + 790,
            width: 210,
            height: 210,
            borderRadius: "50%",
            border: `7px solid ${C.cyan}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(-14deg) scale(${2.4 - 1.4 * stamp})`,
            opacity: stamp * 0.95,
            boxShadow: `0 0 ${30 + 60 * stampAcc}px ${C.cyanDim}, inset 0 0 0 10px rgba(3,5,10,0.9), inset 0 0 0 13px ${C.cyan}`,
            background: "rgba(3,5,10,0.6)",
          }}
        >
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: C.cyan, letterSpacing: 4, textAlign: "center", lineHeight: 1.1 }}>
            睡眠科
            <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3 }}>BODY · OS</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
