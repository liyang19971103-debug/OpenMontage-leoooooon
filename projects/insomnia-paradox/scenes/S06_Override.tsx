import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, W, H, FPS, CanvasLayer, GlitchText, Mono, prog, ease, kickPulse, seeded } from "../lib/core";

// 58–76 s (540 f). Live test, with real silence so the viewer can try it:
//   T1 "不信，你现在试试。"  T2 "盯着你的呼吸。"  (8 s: two 4-second breaths, no voice)
//   T3 "是不是……有点别扭了？"  T4 "睡觉也一样。一盯，就乱。"
// 0–360   calm breathing wave; the first inhale starts at 62.0 s (f120)
// 360     a gaze reticle locks on → the rhythm stutters and reddens
// 480     一盯就乱 slams
// 510     collapse (scanline displacement + block glitch, after Atlas
//         scanline-displacement / three.js postprocessing_glitch)
// 525     blackout (the music cut), the drop lands on the next scene
const LOCK = 360; // 70.0 s
const BIG = 480; // 74.0 s
const RISER = 510; // 75.0 s (一盯就乱 holds a full second first)
const BLACK = 525; // 75.5 s
const BREATH0 = 62; // absolute seconds: first inhale
const CY = 820;

const LOG = [
  { at: 400, t: "WARN  呼吸  节奏乱了", warn: true },
  { at: 430, t: "ERR   呼吸  忘了怎么喘" },
  { at: 460, t: "ERR   大脑  越来越清醒" },
  { at: 486, t: "ERR   睡意  被锁死" },
];

const reticlePos = (lf: number): [number, number] => {
  const p = ease.out(Math.min(1, Math.max(0, (lf - LOCK + 14) / 14)));
  const tx = 540 + (lf > LOCK ? Math.sin(lf * 0.31) * 8 : 0);
  return [W + 200 + (tx - W - 200) * p, 1500 + (CY - 1500) * p];
};

export const S06Override: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const watched = prog(f, LOCK, BIG, ease.in); // 0..1 how disturbed the breath is
  const corrupt = prog(f, BIG, RISER, ease.in);
  const riser = prog(f, RISER, BLACK, ease.in);
  const [rx, ry] = reticlePos(f);

  const wave = (ctx: CanvasRenderingContext2D, lf: number) => {
    const w = prog(lf, LOCK, BIG, ease.in);
    const cor = prog(lf, BIG, RISER, ease.in);
    const ris = prog(lf, RISER, BLACK, ease.in);
    const lines = 1 + Math.floor(cor * 5 + ris * 9);
    const t0 = (lf + at) / FPS;
    for (let L = 0; L < lines; L++) {
      const mix = Math.min(1, w * 1.4);
      const r = Math.round(57 + (255 - 57) * mix), g = Math.round(243 + (45 - 243) * mix), b = Math.round(255 + (85 - 255) * mix);
      ctx.strokeStyle = `rgb(${r},${g},${b})`;
      ctx.globalAlpha = L === 0 ? 1 : 0.45;
      ctx.lineWidth = L === 0 ? 6 : 2;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        // time at this pixel (scrolls right→left), 4 s breathing cycle
        let tt = t0 - (W - x) / W * 5;
        // being watched: the rhythm gets quantised (stutter) and jittered
        if (w > 0) {
          const q = 0.05 + 0.4 * w;
          tt = tt * (1 - w) + Math.floor(tt / q) * q * w;
        }
        let y = CY - Math.sin(((tt - BREATH0) * Math.PI * 2) / 4) * 130 * (1 - 0.35 * w);
        const n = seeded(`b${L}-${Math.floor(x / 10)}-${Math.floor(lf / 2)}`) - 0.5;
        y += n * (w * 60 + cor * 380 + ris * 300 + L * 30);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const blocks = Math.floor(cor * 10 + ris * 30);
    for (let bk = 0; bk < blocks; bk++) {
      const rr = (s: string) => seeded(`blk${bk}-${s}-${Math.floor(lf / 2)}`);
      ctx.fillStyle = rr("c") > 0.5 ? "rgba(255,45,85,0.55)" : "rgba(57,243,255,0.35)";
      ctx.fillRect(rr("x") * W, rr("y") * H, 80 + rr("w") * 500, 6 + rr("h") * 40);
    }
  };

  if (f >= BLACK) {
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Mono style={{ position: "absolute", left: 80, top: 900, color: C.white, fontSize: 40, opacity: Math.floor(f / 4) % 2 }}>_</Mono>
      </AbsoluteFill>
    );
  }

  const inhale = Math.sin(((F / FPS - BREATH0) * Math.PI * 2) / 4) > 0;
  const zoom = 1 + riser * 0.7 + k * 0.012 * (f >= LOCK ? 1 : 0);
  const split = (f >= LOCK ? 3 : 0) + corrupt * 10 + riser * 40;
  const strobe = riser > 0 && Math.floor(f / 2) % 2 === 0 ? 0.25 * riser : 0;
  const lockP = prog(f, LOCK - 2, LOCK + 6, ease.back);

  return (
    <AbsoluteFill style={{ background: C.void, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <CanvasLayer draw={wave} style={{ transform: `translateX(${-split}px)`, mixBlendMode: "screen", opacity: split ? 0.55 : 0 }} />
        <CanvasLayer draw={wave} style={{ transform: `translateX(${split}px)`, mixBlendMode: "screen", opacity: split ? 0.55 : 0, filter: "hue-rotate(160deg)" }} />
        <CanvasLayer draw={wave} />

        {/* breath label (calm phase) */}
        <div style={{ position: "absolute", top: CY + 190, width: W, textAlign: "center", fontFamily: SANS, fontSize: 84, fontWeight: 300, letterSpacing: 24, color: C.cyan, opacity: (1 - watched) * prog(f, 116, 126), textShadow: `0 0 30px ${C.cyanDim}` }}>
          {inhale ? "吸 ——" : "—— 呼"}
        </div>

        {/* gaze reticle */}
        {f >= LOCK - 14 && (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${rx},${ry}) scale(${1.6 - 0.6 * lockP})`}>
              {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx2, sy2], i) => (
                <path key={i} d={`M ${sx2 * 110} ${sy2 * 70} L ${sx2 * 110} ${sy2 * 110} L ${sx2 * 70} ${sy2 * 110}`} stroke={C.red} strokeWidth={6} fill="none" />
              ))}
              <line x1={-26} y1={0} x2={26} y2={0} stroke={C.red} strokeWidth={3} />
              <line x1={0} y1={-26} x2={0} y2={26} stroke={C.red} strokeWidth={3} />
              <circle r={8} fill="none" stroke={C.red} strokeWidth={3} />
            </g>
            <text x={rx + 128} y={ry - 92} fill={C.red} fontFamily={SANS} fontSize={30} fontWeight={700}>
              注视中
            </text>
          </svg>
        )}

        <div style={{ position: "absolute", top: 220, width: W, textAlign: "center", opacity: prog(f, LOCK, LOCK + 6) }}>
          <Mono style={{ color: C.red, fontSize: 32, letterSpacing: 8 }}>{"▲ 检测到人工干预 ▲"}</Mono>
        </div>

        {/* hero text */}
        <div style={{ position: "absolute", top: 320, width: W, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {f < 72 && (
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, color: C.white, letterSpacing: 6, opacity: prog(f, 6, 16), transform: `translateY(${(1 - prog(f, 6, 16)) * 30}px)` }}>
              不信，你现在试试
            </div>
          )}
          {f >= 72 && f < LOCK && (
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, color: C.white, letterSpacing: 6, opacity: prog(f, 72, 82) * (f > 120 ? 0.7 : 1) }}>
              盯着你的呼吸
            </div>
          )}
          {f >= LOCK && f < BIG && (
            <GlitchText amount={0.12 + watched * 0.3} seed="bbn" style={{ fontFamily: SANS, fontWeight: 900, fontSize: 88, letterSpacing: 4, opacity: prog(f, LOCK + 6, LOCK + 14) }}>
              是不是……有点别扭了？
            </GlitchText>
          )}
          {f >= BIG && (
            <div style={{ transform: `scale(${2 - prog(f, BIG, BIG + 7, ease.back)})` }}>
              <GlitchText amount={0.4 + riser} seed="ydjl" color={C.red} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 200, letterSpacing: 10, textShadow: `0 0 50px ${C.redDim}` }}>
                一盯就乱
              </GlitchText>
            </div>
          )}
        </div>

        {/* error log */}
        <div style={{ position: "absolute", left: 80, top: 1150 }}>
          {LOG.map((l) =>
            f >= l.at ? (
              <div key={l.t} style={{ fontFamily: SANS, fontWeight: 600, color: l.warn ? C.amber : C.red, fontSize: 32, marginBottom: 12, opacity: prog(f, l.at, l.at + 4), whiteSpace: "pre" }}>
                {l.t}
              </div>
            ) : null,
          )}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: strobe }} />
    </AbsoluteFill>
  );
};
