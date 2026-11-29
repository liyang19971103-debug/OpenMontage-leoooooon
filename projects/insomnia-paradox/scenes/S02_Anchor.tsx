import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, CanvasLayer, Brackets, Mono, KineticLine, prog, ease, kickPulse, scramble, accentPulse } from "../lib/core";

// 4–12 s. Anchor. A classified clinical file decrypts over a breathing
// points-wave field (ported from three.js `webgl_points_waves`: a grid of
// points whose height/size = sin((ix+count)*0.3)*k + sin((iy+count)*0.5)*k,
// rendered here with a hand-rolled perspective projection on Canvas 2D).
const DECODE_A = 90; // 7.0 s
const DECODE_B = 132;
const STAMP = 180; // 10.0 s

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

export const S02Anchor: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const open = prog(f, 0, 14, ease.out);
  const dec = prog(f, DECODE_A, DECODE_B, (x) => x);
  const title = f < DECODE_A ? "" : scramble("矛盾意向法", dec, "mydx");
  const scanY = 330 + ((f * 9) % 820);
  const stamp = prog(f, STAMP, STAMP + 7, ease.back);
  const stampAcc = accentPulse(F, "stamp");
  const cardTop = 300, cardH = 860;

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <CanvasLayer draw={(ctx, lf) => wave(ctx, lf, lf + at)} style={{ opacity: 0.9 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,5,10,0.95) 0%, rgba(3,5,10,0.6) 55%, rgba(3,5,10,0.1) 80%)" }} />

      {/* dossier frame */}
      <div style={{ position: "absolute", left: 70, top: cardTop, width: W - 140, height: cardH * open, overflow: "hidden", background: "rgba(7,11,20,0.55)", borderTop: `2px solid ${C.cyanDim}` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: scanY - cardTop, height: 3, background: C.cyan, opacity: 0.35, boxShadow: `0 0 30px ${C.cyan}` }} />
      </div>
      <Brackets x={70} y={cardTop} w={W - 140} h={cardH} p={open} />

      <Mono style={{ position: "absolute", left: 110, top: cardTop + 40, opacity: prog(f, 4, 12) }}>
        {"CLINICAL FILE // PSY-0417"}
      </Mono>
      <Mono style={{ position: "absolute", right: 110, top: cardTop + 40, color: Math.floor(f / 8) % 2 ? C.red : "transparent", fontSize: 24 }}>
        {"● DECRYPTING"}
      </Mono>

      {/* tag 1 — on "心理学 ... 真实在用" */}
      <div style={{ position: "absolute", left: 110, top: cardTop + 120, display: "flex", gap: 18, opacity: prog(f, 15, 24), transform: `translateX(${(1 - prog(f, 15, 24)) * -40}px)` }}>
        {["心理学", "临床在用", "不是鸡汤"].map((t, i) => (
          <div key={t} style={{ fontFamily: SANS, fontSize: 34, fontWeight: 600, color: C.cyan, border: `2px solid ${C.cyanDim}`, padding: "8px 20px", opacity: prog(f, 15 + i * 8, 24 + i * 8) }}>
            {t}
          </div>
        ))}
      </div>

      {/* decrypted title */}
      <div style={{ position: "absolute", top: cardTop + 300, width: W, textAlign: "center", fontFamily: SANS, fontSize: 168, fontWeight: 800, letterSpacing: 14, color: C.white, textShadow: `0 0 40px rgba(57,243,255,${0.25 + 0.5 * dec})` }}>
        {title || " "}
      </div>
      <Mono style={{ position: "absolute", top: cardTop + 520, width: W, textAlign: "center", fontSize: 34, letterSpacing: 10, opacity: dec }}>
        {scramble("PARADOXICAL  INTENTION", dec, "pi")}
      </Mono>
      {/* pre-decode lead line (fills 4–7 s while the file is still locked) */}
      {f < DECODE_A + 6 && (
        <div style={{ position: "absolute", top: cardTop + 210, width: W, opacity: 1 - prog(f, DECODE_A - 4, DECODE_A + 6) }}>
          <KineticLine text="一个真实在用的" start={12} stagger={2} style={{ fontFamily: SANS, fontSize: 64, fontWeight: 600, color: C.grey, letterSpacing: 8 }} />
          <KineticLine text="心理学技术" start={30} stagger={3} from="scale" style={{ fontFamily: SANS, fontSize: 110, fontWeight: 900, color: C.white, letterSpacing: 10, marginTop: 14 }} />
        </div>
      )}
      {/* pre-decode placeholder bars */}
      {f < DECODE_B && (
        <div style={{ position: "absolute", top: cardTop + 500, left: 200, right: 200, display: "flex", flexDirection: "column", gap: 26, opacity: 1 - dec }}>
          {[1, 0.7].map((w, i) => (
            <div key={i} style={{ height: 52, width: `${w * 100}%`, margin: "0 auto", background: `repeating-linear-gradient(90deg, ${C.cyanDim} 0 18px, transparent 18px 26px)`, opacity: 0.5 + 0.5 * Math.sin(f * 0.6 + i) }} />
          ))}
        </div>
      )}

      {/* source line */}
      <div style={{ position: "absolute", left: 110, top: cardTop + 640, right: 110, fontFamily: SANS, fontSize: 36, color: C.grey, opacity: prog(f, STAMP - 30, STAMP - 18), lineHeight: 1.5 }}>
        <span style={{ fontFamily: MONO, color: C.cyan }}>SOURCE ▸ </span>CBT-I · 失眠认知行为疗法
      </div>

      {/* verification stamp */}
      <div
        style={{
          position: "absolute",
          right: 120,
          top: cardTop + 700,
          transform: `rotate(-9deg) scale(${2.4 - 1.4 * stamp})`,
          opacity: stamp,
          border: `6px solid ${C.cyan}`,
          padding: "10px 26px",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 56,
          color: C.cyan,
          letterSpacing: 6,
          boxShadow: `0 0 ${30 + 60 * stampAcc}px ${C.cyanDim}`,
        }}
      >
        已验证 ✓
      </div>
    </AbsoluteFill>
  );
};
