import React from "react";
import { AbsoluteFill } from "remotion";
import { W, H, tb, pal, Room, Dust, prog, easeOutExpo, easeInCubic, easeInOutSine, easeOutCubic, lerp, clamp, SERIF, HAND, fadeIn, fadeOut, seeded } from "../lib/core";
import { Draw, DrawSet, Tag } from "../lib/draw";
import { Svg, useT, SceneP } from "./act1";

// quadratic bezier helpers
type Pt = [number, number];
const qb = (a: Pt, b: Pt, c: Pt, u: number): Pt => [
  (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0],
  (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1],
];
/** sub-curve of quadratic (a,b,c) between u0..u1 as an SVG path */
const qsub = (a: Pt, b: Pt, c: Pt, u0: number, u1: number) => {
  const p0 = qb(a, b, c, u0), p2 = qb(a, b, c, u1);
  // control point of the sub-curve
  const lerpP = (p: Pt, q: Pt, u: number): Pt => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
  const c1 = lerpP(lerpP(a, b, u0), lerpP(b, c, u0), 0); // derivative-based control:
  const d0: Pt = [2 * (1 - u0) * (b[0] - a[0]) + 2 * u0 * (c[0] - b[0]), 2 * (1 - u0) * (b[1] - a[1]) + 2 * u0 * (c[1] - b[1])];
  const k = (u1 - u0) / 2;
  const p1: Pt = [p0[0] + d0[0] * k, p0[1] + d0[1] * k];
  void c1;
  return `M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`;
};

// ---------------------------------------------------------------------------
// s15 — a thread of days runs from 今天 toward 老了… and snaps
// ---------------------------------------------------------------------------
export const S15Path: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const A: Pt = [260, 1010], B: Pt = [820, 600], C: Pt = [1290, 450];
  const grow = easeInOutSine(prog(t, s + 0.2, 2.0));
  const snapAt = tb(19, 0.6), cut = 0.56;
  const snapped = t >= snapAt;
  const sp = prog(t, snapAt, 1.6);
  const recoil = snapped ? cut - 0.12 * (1 - Math.exp(-(t - snapAt) / 0.18)) * (1 + 0.25 * Math.sin((t - snapAt) * 18) * Math.exp(-(t - snapAt) / 0.3)) : grow;
  const farOpacity = snapped ? 1 - easeOutCubic(sp) : 1;
  const dolly = lerp(1, 1.07, easeInOutSine(prog(t, s, e - s)));
  const ticks = Array.from({ length: 30 }).map((_, i) => (i + 1) / 31);
  const chair = fadeIn(t, s + 1.4, 0.8) * (snapped ? 1 - easeOutCubic(prog(t, snapAt + 0.2, 1.8)) : 1);
  return (
    <Room t={t} cx={67} cy={42} glow={lerp(0.9, 0.35, snapped ? easeOutCubic(sp) : 0)}>
      <AbsoluteFill style={{ transform: `scale(${dolly})`, transformOrigin: "67% 42%" }}>
        <Svg>
          {/* ground lines in perspective */}
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={-200 + i * 140} y1={H} x2={1290} y2={450} stroke={P.muted} strokeWidth={0.8} opacity={0.18} />
          ))}
          {/* the thread: near part (recoils after the snap) */}
          <path d={qsub(A, B, C, 0, Math.min(snapped ? recoil : grow, snapped ? cut : 1))} fill="none" stroke={P.gold} strokeWidth={3.2} strokeLinecap="round" />
          {/* far part fades + sags after the snap */}
          {snapped && (
            <g opacity={farOpacity} transform={`translate(0 ${easeInCubic(sp) * 60})`}>
              <path d={qsub(A, B, C, cut + 0.02, 1)} fill="none" stroke={P.gold} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="2 10" />
            </g>
          )}
          {/* day ticks along the thread */}
          {ticks.map((u, i) => {
            if (u > grow) return null;
            const [x, y] = qb(A, B, C, u);
            const sz = lerp(16, 3, u);
            const dead = snapped && u > cut;
            return <line key={i} x1={x} y1={y - sz} x2={x} y2={y + sz * 0.4} stroke={P.gold} strokeWidth={lerp(2.4, 1, u)} opacity={(dead ? farOpacity * 0.5 : 0.9)} />;
          })}
          {/* spark at the break */}
          {snapped && sp < 0.3 && (() => {
            const [x, y] = qb(A, B, C, cut);
            const k = sp / 0.3;
            return Array.from({ length: 10 }).map((_, i) => {
              const a = seeded(`sp${i}`) * Math.PI * 2, r = 10 + k * (40 + seeded(`sr${i}`) * 50);
              return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={2} fill="#F6D49A" opacity={1 - k} />;
            });
          })()}
          {/* rocking chair at the far end */}
          <g transform="translate(1290 400) scale(0.5)" opacity={chair}>
            <DrawSet t={t} a={s + 1.4} dur={0.8} stagger={0.06} c={P.line} w={4.5} paths={[
              { d: "M -60 -170 Q -50 -60 -18 20" }, { d: "M -18 20 L 92 20" }, { d: "M -36 -60 L 84 -60 L 92 20" },
              { d: "M -18 20 L -34 92 M 86 20 L 78 92" }, { d: "M -110 80 Q 20 128 150 62" }, { d: "M -54 -150 Q -44 -80 -26 -10", w: 2.4, o: 0.6 },
            ]} />
          </g>
          <text x={1300} y={480} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={34} letterSpacing={10} fill={P.muted} opacity={chair}>老了</text>
          <text x={300} y={950} fontFamily={HAND} fontSize={64} fill={P.line} opacity={fadeIn(t, s + 0.4, 0.6)}>今天</text>
        </Svg>
      </AbsoluteFill>
      <Dust t={t} n={18} seed="pp" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s16 — 落幕: the tag lies alone in a spotlight; the curtain falls; black.
// ---------------------------------------------------------------------------
export const S16Curtain: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const fallA = tb(20, 2), fallB = tb(21, 0.5);
  const f = easeInCubic(prog(t, fallA, fallB - fallA));
  const settle = t > fallB ? Math.exp(-(t - fallB) / 0.15) * Math.sin((t - fallB) * 30) * 10 : 0;
  const edge = lerp(-60, 1000, f) + settle; // curtain bottom edge y
  const spot = fadeIn(t, s, 0.8) * (1 - easeOutCubic(prog(t, fallB + 0.2, 1.6)));
  const folds = 16;
  const scallop = Array.from({ length: folds + 1 }).map((_, i) => `${(i * W) / folds} ${edge + (i % 2 ? 26 : 0)}`).join(" L ");
  return (
    <AbsoluteFill style={{ background: "#0B0806" }}>
      <Svg>
        <defs>
          <radialGradient id="spot" cx="50%" cy="100%" r="70%">
            <stop offset="0%" stopColor="#F6DDAA" stopOpacity={0.42} />
            <stop offset="100%" stopColor="#F6DDAA" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F6DDAA" stopOpacity={0.0} />
            <stop offset="100%" stopColor="#F6DDAA" stopOpacity={0.16} />
          </linearGradient>
        </defs>
        <g opacity={spot}>
          <path d="M 900 -20 L 1020 -20 L 1240 880 L 680 880 Z" fill="url(#beam)" />
          <ellipse cx={960} cy={880} rx={300} ry={54} fill="url(#spot)" />
          <line x1={0} x2={W} y1={880} y2={880} stroke={P.muted} strokeWidth={1.2} opacity={0.5} />
          <g transform="translate(960 868) rotate(-78)">
            <Tag x={0} y={0} angle={0} scale={0.9} t={t} text="以后用" textSize={46} stringLen={30} drawAt={-99} />
          </g>
        </g>
        {/* proscenium */}
        <path d="M 0 60 Q 960 -10 1920 60" fill="none" stroke={P.gold} strokeWidth={1.6} opacity={0.35 * fadeIn(t, s, 0.6)} />
        {/* the curtain */}
        <path d={`M 0 -40 L ${W} -40 L ${scallop.split(" L ").reverse().join(" L ")} Z`} fill="#120D09" />
        {Array.from({ length: folds * 2 }).map((_, i) => {
          const x = (i * W) / (folds * 2) + 30;
          return <path key={i} d={`M ${x} -40 C ${x + 18} ${edge * 0.3} ${x - 18} ${edge * 0.7} ${x + (i % 2 ? 6 : -6)} ${edge + (i % 4 < 2 ? 0 : 26)}`} fill="none" stroke={i % 2 ? P.gold : P.muted} strokeWidth={i % 2 ? 1 : 1.6} opacity={(i % 2 ? 0.18 : 0.3) * clamp(f * 4)} />;
        })}
        <path d={`M ${scallop}`} fill="none" stroke={P.gold} strokeWidth={2} opacity={0.5 * clamp(f * 4) * fadeOut(t, fallB + 0.6, 1.2)} />
      </Svg>
    </AbsoluteFill>
  );
};
export { easeOutExpo };
