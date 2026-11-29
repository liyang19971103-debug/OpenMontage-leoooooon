import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, CanvasLayer, Mono, prog, ease, kickPulse, seeded, accentPulse } from "../lib/core";

// 22–30 s. Scale. A swarm of "cells" assembles into 37万亿 (particle
// typography, after MotionGit "DeepSeek 词语粒子" / Atlas particle-systems),
// then re-forms into a heart ring that pumps on every kick for 10万次.
// Lands on the signature device: the 全自动 stamp.
const N = 1500;
const ASSEMBLE = [12, 44];
const TO_RING = [84, 104]; // ~24.8 s
const STAMP = 180; // 28.0 s

let textTargets: [number, number][] | null = null;
const getTextTargets = (): [number, number][] => {
  if (textTargets) return textTargets;
  const cw = 1080, ch = 420;
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 300px ${SANS}`;
  ctx.fillText("37万亿", cw / 2, ch / 2);
  const data = ctx.getImageData(0, 0, cw, ch).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < ch; y += 7) for (let x = 0; x < cw; x += 7) if (data[(y * cw + x) * 4 + 3] > 128) pts.push([x, y + 420]);
  // deterministic subsample/repeat to exactly N
  const out: [number, number][] = [];
  for (let i = 0; i < N; i++) out.push(pts.length ? pts[Math.floor(seeded(`tt${i}`) * pts.length)] : [540, 620]);
  textTargets = out;
  return out;
};

const roll = (target: number, p: number) => Math.floor(target * p).toLocaleString("en-US");

export const S05Scale: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const asm = prog(f, ASSEMBLE[0], ASSEMBLE[1], ease.inOut);
  const ring = prog(f, TO_RING[0], TO_RING[1], ease.inOut);
  const stamp = prog(f, STAMP, STAMP + 7, ease.back);
  const stampAcc = accentPulse(F, "stamp");

  const draw = (ctx: CanvasRenderingContext2D, lf: number) => {
    const T = getTextTargets();
    const kk = kickPulse(lf + at);
    for (let i = 0; i < N; i++) {
      const r1 = seeded(`a${i}`), r2 = seeded(`b${i}`), r3 = seeded(`c${i}`);
      // cloud position (slow drift)
      const ang = r1 * Math.PI * 2 + lf * 0.004 * (r3 - 0.5);
      const rad = Math.sqrt(r2) * 600;
      const cx = 540 + Math.cos(ang) * rad * 0.85 + Math.sin(lf * 0.02 + i) * 8;
      const cy = 760 + Math.sin(ang) * rad * 1.05 + Math.cos(lf * 0.017 + i) * 8;
      // text target
      const [tx, ty] = T[i];
      // ring target (heart ring pumping on kicks)
      const ra = (i / N) * Math.PI * 2;
      const rr = 300 + (r3 - 0.5) * 70 + kk * 70;
      const rx = 540 + Math.cos(ra) * rr;
      const ry = 720 + Math.sin(ra) * rr;
      let x = cx + (tx - cx) * asm;
      let y = cy + (ty - cy) * asm;
      x = x + (rx - x) * ring;
      y = y + (ry - y) * ring;
      const jitter = (1 - asm) * 2 + ring * 0;
      const size = 2.2 + r3 * 2.6 + kk * 1.5 * ring;
      const a = 0.35 + 0.65 * Math.max(asm, ring) * (0.6 + 0.4 * r1);
      ctx.fillStyle = i % 9 === 0 ? `rgba(234,246,255,${a})` : `rgba(57,243,255,${a})`;
      ctx.beginPath();
      ctx.arc(x + jitter * (r1 - 0.5), y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const cellsVis = 1 - ring;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, rgba(57,243,255,${0.06 + 0.1 * k * ring}) 0%, ${C.void} 60%)` }}>
      <CanvasLayer draw={draw} style={{ filter: "drop-shadow(0 0 6px rgba(57,243,255,0.6))" }} />

      {/* cells counter */}
      <div style={{ opacity: prog(f, 20, 30) * cellsVis }}>
        <Mono style={{ position: "absolute", top: 260, width: W, textAlign: "center", color: C.grey, fontSize: 26 }}>{"CELL COUNT // 细胞总数"}</Mono>
        <Mono style={{ position: "absolute", top: 940, width: W, textAlign: "center", fontSize: 60, color: C.white, letterSpacing: 2 }}>
          {roll(37_000_000_000_000, prog(f, 18, 60, ease.out))}
        </Mono>
        <Mono style={{ position: "absolute", top: 1030, width: W, textAlign: "center", fontSize: 24, color: C.cyan }}>{"全部自动运行 · 你没动过手"}</Mono>
      </div>

      {/* heart counter */}
      <div style={{ opacity: ring * (1 - stamp) }}>
        <Mono style={{ position: "absolute", top: 260, width: W, textAlign: "center", color: C.grey, fontSize: 26 }}>{"HEARTBEAT // 每日心跳"}</Mono>
        <div style={{ position: "absolute", top: 610, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 150, color: C.white, transform: `scale(${1 + k * 0.07})`, textShadow: `0 0 40px ${C.cyanDim}` }}>
          10万<span style={{ fontSize: 64, color: C.cyan }}>次</span>
        </div>
        <Mono style={{ position: "absolute", top: 1110, width: W, textAlign: "center", fontSize: 44, color: C.white }}>
          {roll(100_000, prog(f, TO_RING[0], 170, ease.out))}
          <span style={{ color: C.grey, fontSize: 26 }}>{"  BEATS / DAY"}</span>
        </Mono>
      </div>

      {/* signature device: the no-signature stamp */}
      {f >= STAMP && (
        <div style={{ position: "absolute", top: 520, width: W, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              transform: `rotate(-10deg) scale(${2.6 - 1.6 * stamp})`,
              opacity: stamp,
              border: `10px double ${C.cyan}`,
              padding: "26px 46px 18px",
              background: "rgba(3,5,10,0.82)",
              textAlign: "center",
              boxShadow: `0 0 ${50 + 120 * stampAcc}px ${C.cyanDim}`,
            }}
          >
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 132, color: C.cyan, letterSpacing: 12, lineHeight: 1.05 }}>全自动</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.white, letterSpacing: 8, marginTop: 6 }}>没人管，反而最稳</div>
            <div style={{ fontFamily: MONO, fontSize: 28, color: C.cyan, letterSpacing: 8, marginTop: 10 }}>AUTO-RUN · 0 MANUAL INPUT</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
