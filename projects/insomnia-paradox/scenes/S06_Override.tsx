import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, H, CanvasLayer, GlitchText, Mono, prog, ease, kickPulse, seeded } from "../lib/core";

// 30–36 s. Override. The calm cyan autonomic wave; a red cursor ("you")
// grabs it and starts steering — the signal corrupts (scanline displacement
// + block glitch, after Atlas scanline-displacement / three.js
// postprocessing_glitch). 34–35.5 riser into total corruption, 35.5 blackout.
const GRAB = 30;
const BIG2 = 62;
const RISER = 120;
const BLACK = 165;

const cursorPos = (lf: number): [number, number] => {
  if (lf < GRAB) {
    const p = ease.inOut(Math.min(1, lf / GRAB));
    return [90 + (540 - 90) * p, 1350 + (780 - 1350) * p];
  }
  const t = (lf - GRAB) / 30;
  // jerky steering: mixed sines + stepped noise
  const n = (seeded(`cur${Math.floor(lf / 3)}`) - 0.5) * 60 * Math.min(1, t);
  return [540 + Math.sin(t * 2.3) * 220 + n, 780 + Math.sin(t * 3.7) * 160 + n * 0.6];
};

const LOG = [
  { at: 34, t: "WARN  breath.rhythm   desync" },
  { at: 49, t: "ERR   heart.rate      +38%" },
  { at: 64, t: "ERR   cortisol        ↑↑↑" },
  { at: 79, t: "ERR   sleep.gate      LOCKED" },
  { at: 94, t: "FATAL manual_override unstable" },
];

export const S06Override: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const corrupt = prog(f, GRAB, RISER, ease.in);
  const riser = prog(f, RISER, BLACK, ease.in);
  const [cx, cy] = cursorPos(f);

  const wave = (ctx: CanvasRenderingContext2D, lf: number) => {
    const [px, py] = cursorPos(lf);
    const grabbed = lf >= GRAB;
    const cor = prog(lf, GRAB, RISER, ease.in);
    const lines = 1 + Math.floor(cor * 6 + prog(lf, RISER, BLACK) * 8);
    for (let L = 0; L < lines; L++) {
      ctx.beginPath();
      const col = cor > 0.15 || L > 0 ? C.red : C.cyan;
      ctx.strokeStyle = col;
      ctx.globalAlpha = L === 0 ? 1 : 0.45;
      ctx.lineWidth = L === 0 ? 5 : 2;
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      for (let x = 0; x <= W; x += 4) {
        const t = x * 0.012 + lf * 0.08;
        let y = 780 + Math.sin(t) * 70 + Math.sin(t * 0.37 + 1) * 30;
        if (grabbed) {
          const infl = Math.exp(-((x - px) ** 2) / 50000);
          y += (py - 780) * infl;
          const n = seeded(`w${L}-${Math.floor(x / 10)}-${Math.floor(lf / 2)}`) - 0.5;
          y += n * (cor * 380 + L * 40) * (0.3 + 0.7 * infl);
        }
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // block glitch slices
    const blocks = Math.floor(cor * 10 + prog(lf, RISER, BLACK) * 30);
    for (let b = 0; b < blocks; b++) {
      const r = (s: string) => seeded(`blk${b}-${s}-${Math.floor(lf / 2)}`);
      ctx.fillStyle = r("c") > 0.5 ? "rgba(255,45,85,0.55)" : "rgba(57,243,255,0.35)";
      ctx.fillRect(r("x") * W, r("y") * H, 80 + r("w") * 500, 6 + r("h") * 40);
    }
  };

  if (f >= BLACK) {
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Mono style={{ position: "absolute", left: 80, top: 900, color: C.white, fontSize: 40, opacity: Math.floor(f / 4) % 2 }}>_</Mono>
      </AbsoluteFill>
    );
  }

  const zoom = 1 + riser * 0.7 + k * 0.015;
  const split = 4 + corrupt * 10 + riser * 40;
  const strobe = riser > 0 && Math.floor(f / 2) % 2 === 0 ? 0.25 * riser : 0;
  return (
    <AbsoluteFill style={{ background: C.void, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <CanvasLayer draw={wave} style={{ transform: `translateX(${-split}px)`, mixBlendMode: "screen", opacity: 0.6 }} />
        <CanvasLayer draw={wave} style={{ transform: `translateX(${split}px)`, mixBlendMode: "screen", opacity: 0.6, filter: "hue-rotate(160deg)" }} />
        <CanvasLayer draw={wave} />

        {/* cursor */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${cx},${cy}) scale(${f >= GRAB ? 1.15 : 1})`}>
            <path d="M0 0 L0 64 L16 49 L28 76 L40 70 L28 44 L50 44 Z" fill={C.red} stroke="#fff" strokeWidth={3} />
          </g>
          <text x={cx + 58} y={cy + 30} fill={C.red} fontFamily={MONO} fontSize={26}>
            {f >= GRAB ? "意识 · 手动接管" : "意识 / YOU"}
          </text>
        </svg>

        <div style={{ position: "absolute", top: 230, width: W, textAlign: "center", opacity: prog(f, GRAB, GRAB + 6) }}>
          <Mono style={{ color: C.red, fontSize: 34, letterSpacing: 8 }}>{"▲ MANUAL OVERRIDE ▲"}</Mono>
        </div>

        {/* error log */}
        <div style={{ position: "absolute", left: 70, top: 1000 }}>
          {LOG.map((l) =>
            f >= l.at ? (
              <Mono key={l.t} style={{ color: l.t.startsWith("WARN") ? C.amber : C.red, fontSize: 24, marginBottom: 10, opacity: prog(f, l.at, l.at + 4) }}>
                {l.t}
              </Mono>
            ) : null,
          )}
        </div>

        <div style={{ position: "absolute", top: 330, width: W, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {f >= 10 && (
            <GlitchText amount={0.1 + corrupt * 0.5} seed="qs" style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, letterSpacing: 8, opacity: prog(f, 10, 18) }}>
              亲手插手的地方
            </GlitchText>
          )}
          {f >= BIG2 && (
            <div style={{ transform: `scale(${2 - prog(f, BIG2, BIG2 + 7, ease.back)})`, marginTop: 10 }}>
              <GlitchText amount={0.4 + riser} seed="sk" color={C.red} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, letterSpacing: 10, textShadow: `0 0 50px ${C.redDim}` }}>
                最失控
              </GlitchText>
            </div>
          )}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: strobe }} />
    </AbsoluteFill>
  );
};
