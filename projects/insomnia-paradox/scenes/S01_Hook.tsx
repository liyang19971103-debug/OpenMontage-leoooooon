import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, prog, ease, seeded } from "../lib/core";

// 0–6 s. Hook, said and shown literally:
//   "关灯，" (0.5 s click) → "躺下，" (1.5 s flop onto the pillow) → "闭眼——" (2.5 s lids close)
//   → half a beat of silence → 3.5 s the eyes snap open: "然后，你醒了。"
const OFF = 15; // 0.5 s light switch
const LIE = [44, 52]; // 1.47–1.73 s fall onto the bed
const CLOSE = [75, 92]; // 2.5–3.07 s lids close
const SNAP = 105; // 3.5 s eyes snap open

const WORDS = [
  { t: "关灯", a: 12, b: 42 },
  { t: "躺下", a: 42, b: 72 },
  { t: "闭眼", a: 72, b: 103 },
];

const Eye: React.FC<{ cx: number; open: number; wide: number; pupil: number; veins: number }> = ({ cx, open, wide, pupil, veins }) => {
  const rx = 140, ry = 74 * open * wide;
  const cy = 0;
  return (
    <g transform={`translate(${cx},0)`}>
      {open > 0.04 ? (
        <>
          <defs>
            <clipPath id={`eye${cx}`}>
              <ellipse cx={0} cy={cy} rx={rx} ry={ry} />
            </clipPath>
          </defs>
          <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="#E9EEF5" />
          <g clipPath={`url(#eye${cx})`}>
            {veins > 0 &&
              [0, 1, 2, 3, 4, 5].map((i) => {
                const side = i % 2 ? 1 : -1;
                const y0 = (i - 2.5) * 18;
                return <path key={i} d={`M ${side * 150} ${y0} q ${-side * 40} ${8 - i * 3} ${-side * 80} ${-4 + i * 2}`} stroke="#E0455A" strokeWidth={3} fill="none" opacity={veins} />;
              })}
            <circle cx={0} cy={cy} r={56} fill={veins > 0 ? "#4A2B33" : "#2B3A4F"} />
            <circle cx={0} cy={cy} r={pupil} fill="#05070C" />
            <circle cx={-18} cy={cy - 20} r={10} fill="#fff" opacity={0.9} />
          </g>
          <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="none" stroke={C.white} strokeWidth={6} />
        </>
      ) : (
        <>
          <path d={`M ${-rx} 0 Q 0 46 ${rx} 0`} stroke={C.white} strokeWidth={6} fill="none" strokeLinecap="round" />
          {[-90, -45, 0, 45, 90].map((x) => (
            <line key={x} x1={x} y1={22 + Math.abs(x) * -0.12} x2={x * 1.12} y2={46 + Math.abs(x) * -0.05} stroke={C.white} strokeWidth={4} strokeLinecap="round" />
          ))}
        </>
      )}
    </g>
  );
};

export const S01Hook: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const lit = f < OFF;
  const snapped = f >= SNAP;

  // ── scene 1: the lamp
  const lampVis = 1 - prog(f, LIE[0] - 6, LIE[0]);
  // ── scene 2: falling onto the bed
  const bedVis = prog(f, LIE[0] - 4, LIE[0]) * (1 - prog(f, CLOSE[0] - 4, CLOSE[0]));
  const fall = prog(f, LIE[0], LIE[1], ease.in); // 0 upright → 1 lying
  const landed = f >= LIE[1];
  const squash = landed ? Math.max(0, 1 - (f - LIE[1]) / 8) : 0;
  const blanket = prog(f, LIE[1] + 4, LIE[1] + 14, ease.out);
  // ── scene 3: the eyes
  const eyeVis = prog(f, CLOSE[0] - 4, CLOSE[0]);
  const openBefore = 1 - prog(f, CLOSE[0], CLOSE[1], ease.inOut);
  const snapP = prog(f, SNAP, SNAP + 3, ease.out);
  const twitch = snapped && (f - SNAP) % 37 > 33 ? 0.85 : 1;
  const open = snapped ? snapP * twitch : openBefore;
  const wide = snapped ? 1.25 : 1;
  const pupil = snapped ? 22 - 10 * snapP : 24;
  const veins = snapped ? prog(f, SNAP + 6, SNAP + 30) : 0;
  const shake = snapped ? Math.max(0, 1 - (f - SNAP) / 12) : 0;
  const sx = (seeded(`hx${f}`) - 0.5) * 40 * shake;
  const sy = (seeded(`hy${f}`) - 0.5) * 40 * shake;
  const flash = snapped ? Math.max(0, 1 - (f - SNAP) / 4) * 0.85 : 0;
  const after = prog(f, SNAP + 2, SNAP + 10, ease.back);

  // clock: 23:30 关灯 → 23:31 躺下 → 23:32 闭眼 → spins forward during the silence → 00:24 on the snap
  const SPIN = [93, SNAP];
  let mins: number; // minutes after 23:00
  if (f < LIE[0] - 2) mins = 30;
  else if (f < CLOSE[0]) mins = 31;
  else if (f < SPIN[0]) mins = 32;
  else if (f < SPIN[1]) mins = Math.round(32 + (84 - 32) * ease.in(prog(f, SPIN[0], SPIN[1], (x) => x)));
  else mins = 84;
  const hh = mins >= 60 ? "00" : "23";
  const mm = String(mins % 60).padStart(2, "0");
  const spinning = f >= SPIN[0] && f < SPIN[1];

  // person pivots at the hips (x 560, y 1080): upright → lying with head on the pillow (left)
  const ang = 90 * (1 - fall); // 90 = sitting up (head up), 0 = lying, head on the pillow
  return (
    <AbsoluteFill style={{ background: lit ? "#120C06" : snapped ? "#0E0306" : "#03050A", transform: `translate(${sx}px, ${sy}px)`, overflow: "hidden" }}>
      {lit && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(255,190,110,0.45) 0%, rgba(255,150,60,0.12) 35%, transparent 65%)" }} />}
      {!lit && !snapped && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 80% 10%, rgba(80,110,180,0.14), transparent 55%)" }} />}
      {snapped && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(255,45,85,0.16), transparent 60%)" }} />}

      {/* night clock (same chrome as the behaviour screens) */}
      <div style={{ position: "absolute", left: 80, top: 150 }}>
        <div style={{ fontFamily: MONO, fontSize: 22, color: snapped ? C.red : lit ? "#C9A877" : C.grey, letterSpacing: 4 }}>{"● 夜间记录"}</div>
        <div style={{ fontFamily: MONO, fontSize: 88, fontWeight: 700, color: snapped ? C.red : lit ? "#FFE2B8" : C.white, letterSpacing: 2, lineHeight: 1.1, filter: spinning ? "blur(2px)" : "none", textShadow: snapped ? `0 0 24px ${C.redDim}` : "none" }}>
          {hh}:{mm}
        </div>
      </div>

      {/* beat words */}
      {!snapped &&
        WORDS.map((w) => {
          if (f < w.a || f >= w.b) return null;
          const p = prog(f, w.a, w.a + 6, ease.back);
          return (
            <div key={w.t} style={{ position: "absolute", top: 330, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 170, letterSpacing: 20, color: lit ? "#FFE2B8" : C.white, opacity: p, transform: `scale(${1.4 - 0.4 * p})` }}>
              {w.t}
            </div>
          );
        })}

      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* 1. pendant lamp + wall switch */}
        <g opacity={lampVis} transform="translate(540 820) scale(1.55) translate(-540 -820)">
          <line x1={540} y1={480} x2={540} y2={700} stroke="rgba(234,246,255,0.5)" strokeWidth={4} />
          <path d="M 420 820 L 470 700 L 610 700 L 660 820 Z" fill={lit ? "rgba(255,200,120,0.25)" : "#0B0F18"} stroke={lit ? "#FFD08A" : "rgba(234,246,255,0.5)"} strokeWidth={5} />
          <circle cx={540} cy={838} r={30} fill={lit ? "#FFE9B0" : "#1A2030"} stroke={lit ? "#FFF" : "rgba(234,246,255,0.4)"} strokeWidth={3} />
          {lit && <circle cx={540} cy={838} r={140} fill="rgba(255,220,150,0.18)" />}
          <rect x={720} y={1000} width={110} height={170} rx={16} fill="none" stroke="rgba(234,246,255,0.6)" strokeWidth={5} />
          <rect x={755} y={lit ? 1025 : 1085} width={40} height={60} rx={8} fill={C.white} />
        </g>

        {/* 2. bed + person flopping down */}
        <g opacity={bedVis} transform="translate(540 1080) scale(1.12) translate(-540 -1080)">
          <rect x={150} y={1090} width={780} height={70} rx={14} fill="#0D1424" stroke="rgba(234,246,255,0.45)" strokeWidth={4} />
          <line x1={150} y1={1160} x2={150} y2={1230} stroke="rgba(234,246,255,0.45)" strokeWidth={6} />
          <line x1={930} y1={1160} x2={930} y2={1230} stroke="rgba(234,246,255,0.45)" strokeWidth={6} />
          <ellipse cx={250} cy={1080 + squash * 6} rx={100 + squash * 14} ry={26 - squash * 8} fill="#1A2336" stroke="rgba(234,246,255,0.6)" strokeWidth={4} />
          {/* legs stay on the bed; the torso falls back from sitting up */}
          <rect x={560} y={1038} width={260} height={44} rx={22} fill="#1B2638" stroke={C.white} strokeWidth={5} />
          <g transform={`translate(560, 1060) rotate(${ang})`}>
            <rect x={-250} y={-26} width={250} height={52} rx={26} fill="#1B2638" stroke={C.white} strokeWidth={5} />
            <circle cx={-305} cy={0} r={46} fill="#0A0F1A" stroke={C.white} strokeWidth={5} />
          </g>
          <rect x={300} y={1010} width={620 * blanket} height={70} rx={20} fill="#22304A" stroke="rgba(234,246,255,0.5)" strokeWidth={4} />
        </g>

        {/* 3. the eyes */}
        <g opacity={eyeVis} transform="translate(540, 860) scale(1.3)">
          <Eye cx={-180} open={open} wide={wide} pupil={pupil} veins={veins} />
          <Eye cx={180} open={open} wide={wide} pupil={pupil} veins={veins} />
        </g>
      </svg>

      {/* the turn */}
      {snapped && (
        <>
          <div style={{ position: "absolute", top: 320, width: W, textAlign: "center", fontFamily: SANS, fontSize: 70, fontWeight: 600, color: C.grey, letterSpacing: 10, opacity: after }}>然后，</div>
          <div style={{ position: "absolute", top: 410, width: W, textAlign: "center", fontFamily: SANS, fontSize: 190, fontWeight: 900, color: C.white, letterSpacing: 12, opacity: after, transform: `scale(${1.5 - 0.5 * after})`, textShadow: `0 0 60px ${C.redDim}` }}>
            你醒了。
          </div>
          <div style={{ position: "absolute", top: 1120, width: W, textAlign: "center", fontFamily: MONO, fontSize: 34, color: C.red, letterSpacing: 4, opacity: prog(f, SNAP + 20, SNAP + 28) }}>
            {"睡意 0%"}
          </div>
        </>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
