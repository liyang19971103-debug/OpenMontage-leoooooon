import React from "react";
import { clamp, easeOutCubic, prog, HAND, SERIF, pal, lerp } from "./core";

// ---------------------------------------------------------------------------
// Self-drawing line art (MotionGit 线稿故事: "一根金线逐笔生长").
// Every path uses pathLength=1 so dashoffset 1->0 draws it regardless of size.
// ---------------------------------------------------------------------------

export type Stroke = { d: string; w?: number; c?: string; o?: number; fill?: string; fo?: number };

/** One path drawing itself between t=a and t=a+dur */
export const Draw: React.FC<{ d: string; t: number; a: number; dur?: number; w?: number; c: string; o?: number; fill?: string; fo?: number; ease?: (x: number) => number }> = ({
  d, t, a, dur = 0.9, w = 2.6, c, o = 1, fill, fo = 0, ease = easeOutCubic,
}) => {
  const p = ease(prog(t, a, dur));
  if (p <= 0) return null;
  return (
    <>
      {fill && <path d={d} fill={fill} opacity={fo * p} />}
      <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={o} />
    </>
  );
};

/** A group of strokes drawn in sequence (stagger seconds between paths) */
export const DrawSet: React.FC<{ paths: Stroke[]; t: number; a: number; dur?: number; stagger?: number; c: string; w?: number }> = ({ paths, t, a, dur = 0.8, stagger = 0.08, c, w = 2.6 }) => (
  <>
    {paths.map((p, i) => (
      <Draw key={i} d={p.d} t={t} a={a + i * stagger} dur={dur} w={p.w ?? w} c={p.c ?? c} o={p.o ?? 1} fill={p.fill} fo={p.fo} />
    ))}
  </>
);

// ---------------------------------------------------------------------------
// Pendulum: damped oscillation, kicked by impulses (backbeats).
// angle(t) = Σ A_i · e^{-ζω(t-t_i)} · sin(ω(t-t_i))
// ---------------------------------------------------------------------------
export const pendulum = (t: number, kicks: { t: number; a: number }[], omega = 5.2, zeta = 0.16, rest = 0) => {
  let ang = rest;
  for (const k of kicks) {
    const d = t - k.t;
    if (d <= 0) continue;
    ang += k.a * Math.exp(-zeta * omega * d) * Math.sin(omega * d);
  }
  return ang;
};

// ---------------------------------------------------------------------------
// The gold 吊牌 (signature device). Drawn in its own local space:
// pivot (string top) at (0,0); the card hangs below, rotated by `angle` (deg).
// ---------------------------------------------------------------------------
export const Tag: React.FC<{
  x: number; y: number; angle: number; scale?: number; t: number;
  text?: string; sub?: string; textSize?: number; stringLen?: number;
  drawAt?: number; writeAt?: number; writeDur?: number; color?: string; paper?: string; ink?: string; opacity?: number;
}> = ({ x, y, angle, scale = 1, t, text = "", sub, textSize = 40, stringLen = 90, drawAt = -99, writeAt, writeDur = 0.9, color, paper, ink, opacity = 1 }) => {
  const P = pal(t);
  const gold = color ?? P.gold;
  const cardW = 150, cardH = 270;
  const sy = stringLen;
  const draw = easeOutCubic(prog(t, drawAt, 0.6));
  const wp = writeAt === undefined ? 1 : clamp((t - writeAt) / writeDur);
  // tag outline: rectangle with clipped top corners, punched hole
  const k = 34;
  const card = `M ${-cardW / 2 + k} ${sy} L ${cardW / 2 - k} ${sy} L ${cardW / 2} ${sy + k} L ${cardW / 2} ${sy + cardH} L ${-cardW / 2} ${sy + cardH} L ${-cardW / 2} ${sy + k} Z`;
  const chars = Array.from(text);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${angle})`} opacity={opacity}>
      <path d={`M 0 0 C 6 ${sy * 0.35} -6 ${sy * 0.7} 0 ${sy + 22}`} fill="none" stroke={gold} strokeWidth={1.6} opacity={0.85}
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <path d={card} fill={paper ?? "rgba(212,169,100,0.10)"} opacity={draw} />
      <path d={card} fill="none" stroke={gold} strokeWidth={2.4} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <circle cx={0} cy={sy + 22} r={7} fill="none" stroke={gold} strokeWidth={2} opacity={draw} />
      <line x1={-cardW / 2 + 16} x2={cardW / 2 - 16} y1={sy + 52} y2={sy + 52} stroke={gold} strokeWidth={1} opacity={0.45 * draw} />
      <g opacity={draw}>
        {(() => {
          // vertical text auto-fits between the punched hole and the sub line
          const top = sy + 62, bottom = sy + cardH - (sub ? 46 : 22);
          const size = Math.min(textSize, (bottom - top) / Math.max(1, chars.length * 1.06));
          const block = chars.length * size * 1.06;
          const y0 = top + (bottom - top - block) / 2 + size * 0.88;
          return chars.map((ch, i) => {
            const cp = clamp(wp * chars.length - i);
            return (
              <text key={i} x={0} y={y0 + i * size * 1.06} textAnchor="middle" fontFamily={HAND} fontSize={size}
                fill={ink ?? P.line} opacity={cp} style={{ filter: cp < 1 ? `blur(${(1 - cp) * 4}px)` : undefined }}>
                {ch}
              </text>
            );
          });
        })()}
        {sub && (
          <text x={0} y={sy + cardH - 18} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={22} fill={gold} letterSpacing={2} opacity={wp}>
            {sub}
          </text>
        )}
      </g>
    </g>
  );
};

/** horizontal tag variant with handwriting laid out on one row (for big close-ups) */
export const TagWide: React.FC<{ x: number; y: number; angle: number; t: number; w?: number; h?: number; drawAt?: number; children?: React.ReactNode; color?: string; fill?: string }> = ({ x, y, angle, t, w = 900, h = 420, drawAt = -99, children, color, fill }) => {
  const P = pal(t);
  const gold = color ?? P.gold;
  const draw = easeOutCubic(prog(t, drawAt, 0.7));
  const k = h * 0.28;
  const d = `M ${-w / 2} ${-h / 2 + k} L ${-w / 2 + k} ${-h / 2} L ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} L ${-w / 2 + k} ${h / 2} L ${-w / 2} ${h / 2 - k} Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={d} fill={fill ?? "rgba(212,169,100,0.08)"} opacity={draw} />
      <path d={d} fill="none" stroke={gold} strokeWidth={3} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <circle cx={-w / 2 + k * 0.85} cy={0} r={h * 0.055} fill="none" stroke={gold} strokeWidth={2.5} opacity={draw} />
      <path d={`M ${-w / 2 + k * 0.85 - h * 0.055} 0 C ${-w / 2 - 80} ${-30} ${-w / 2 - 200} ${40} ${-w / 2 - 420} ${-20}`} fill="none" stroke={gold} strokeWidth={2} opacity={0.8}
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      <g opacity={draw}>{children}</g>
    </g>
  );
};

/** coat hanger centred at (cx, top=y) with half-width hw */
export const hanger = (cx: number, y: number, hw: number) => [
  `M ${cx - 10} ${y + 8} C ${cx - 12} ${y - 14} ${cx + 14} ${y - 16} ${cx + 12} ${y + 4} C ${cx + 10} ${y + 14} ${cx} ${y + 16} ${cx} ${y + 28}`,
  `M ${cx} ${y + 28} L ${cx - hw} ${y + 88} Q ${cx - hw - 8} ${y + 98} ${cx - hw + 6} ${y + 98} L ${cx + hw - 6} ${y + 98} Q ${cx + hw + 8} ${y + 98} ${cx + hw} ${y + 88} Z`,
];

export const lerpPt = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
