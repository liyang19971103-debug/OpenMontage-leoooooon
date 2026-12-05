import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, CUE, LINE, MONO, SERIF, SANS, clamp, ease, prog, kick, hit, lerp, Plate, Grade } from "../lib/core";

const CX = 540;
const CY = 930;
const R1 = 372; // outer
const R0 = 262; // inner

const ang = (h: number) => (h / 24) * 2 * Math.PI - Math.PI / 2;
const pt = (h: number, r: number) => [CX + Math.cos(ang(h)) * r, CY + Math.sin(ang(h)) * r];
const arc = (h0: number, h1: number, r0 = R0, r1 = R1) => {
  if (h1 - h0 <= 0.0001) return "";
  const large = h1 - h0 > 12 ? 1 : 0;
  const [ax, ay] = pt(h0, r1), [bx, by] = pt(h1, r1), [cx, cy] = pt(h1, r0), [dx, dy] = pt(h0, r0);
  return `M${ax},${ay} A${r1},${r1} 0 ${large} 1 ${bx},${by} L${cx},${cy} A${r0},${r0} 0 ${large} 0 ${dx},${dy} Z`;
};

export type Claim = { h0: number; h1: number; who: string; at: number; plate?: string; left: number; stamp?: boolean; r?: number; mh?: number };
const sleepAt = LINE.L14.start + 36;
export const CLAIMS: Claim[] = [
  { h0: 7, h1: 8, who: "闹钟", at: CUE.c7, plate: "p02_alarm", left: 23, r: R1 + 96, mh: 6.6 },
  { h0: 8, h1: 9, who: "地铁", at: CUE.c8, plate: "p03_subway", left: 22, r: R1 + 96, mh: 9.2 },
  { h0: 9, h1: 18, who: "老板", at: CUE.c9, plate: "p04_office", left: 13 },
  { h0: 18, h1: 21, who: "消息", at: CUE.c18, plate: "p05_messages", left: 10 },
  { h0: 21, h1: 24, who: "累", at: CUE.chome, plate: "p06_sofa", left: 7 },
  { h0: 2, h1: 7, who: "睡觉 · 为了明天", at: sleepAt, left: 2, stamp: false, r: (R0 + R1) / 2 + 6 },
];

/** Background plate for the current claim, hard-cut on the stamp beat. */
export const LedgerPlates: React.FC = () => {
  const f = useCurrentFrame();
  let cur: Claim | null = null;
  for (const c of CLAIMS) if (c.plate && f >= c.at - 2) cur = c;
  if (!cur || f >= CUE.sliver) {
    const dim = prog(f, CUE.left, CUE.sliver);
    return cur ? <AbsoluteFill style={{ opacity: 0.62 * (1 - dim) }}><Plate src={cur.plate!} from={cur.at} dur={120} grade={"cold" as Grade} z0={1.12} z1={1.2} /></AbsoluteFill> : null;
  }
  const flash = 1 - prog(f, cur.at - 2, cur.at + 8);
  return (
    <AbsoluteFill style={{ opacity: 0.62 + flash * 0.38 }}>
      <Plate src={cur.plate!} from={cur.at} dur={110} grade="cold" z0={1.18} z1={1.08} breath={0.02} />
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ c: Claim; f: number }> = ({ c, f }) => {
  if (f < c.at - 2) return null;
  const mid = c.mh ?? (c.h0 + c.h1) / 2;
  const [x, y] = pt(mid, c.r ?? (R0 + R1) / 2);
  const q = prog(f, c.at - 2, c.at + 4, ease.out);
  const rot = -10 + random(`rot${c.who}`) * 18;
  const fade = 1 - 0.55 * prog(f, CUE.left + 30, CUE.sliver);
  const isSleep = c.stamp === false;
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.3, 1, q)})`,
      opacity: clamp(q * 1.6) * fade, fontFamily: SANS, fontWeight: 900, fontSize: isSleep ? 26 : 50, background: isSleep ? undefined : "rgba(4,6,11,0.55)",
      color: isSleep ? C.mute : C.red, border: isSleep ? "none" : `5px solid ${C.red}`, padding: isSleep ? 0 : "4px 16px 6px",
      borderRadius: 8, letterSpacing: "0.08em", whiteSpace: "nowrap",
      boxShadow: isSleep ? undefined : "inset 0 0 12px rgba(232,65,47,0.35)",
      
    }}>
      {isSleep ? c.who : <><span style={{ fontSize: 26, letterSpacing: "0.2em", display: "block", marginBottom: -4, fontFamily: MONO, fontWeight: 700 }}>属于</span>{c.who}</>}
    </div>
  );
};

export const Dial: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = LINE.L08.start;
  const appear = prog(f, t0 - 6, t0 + 22, ease.out);
  // exit: zoom into the sliver
  const exit = prog(f, CUE.night - 12, CUE.night + 14, ease.in);
  const [sx, sy] = pt(1, (R0 + R1) / 2);
  const tilt = lerp(26, 12, appear) * (1 - prog(f, CUE.left, CUE.sliver)) + Math.sin(f / 30) * 2;
  const shake = hit(f) * 9;
  const jx = (random(`jx${f}`) - 0.5) * shake, jy = (random(`jy${f}`) - 0.5) * shake;
  const sliver = prog(f, CUE.sliver - 4, CUE.sliver + 10);
  const dimOthers = prog(f, CUE.left + 20, CUE.sliver + 4);
  // counter
  let left = 24;
  for (const c of CLAIMS) {
    const q = prog(f, c.at - 2, c.at + 8, ease.inOut);
    const prev = left;
    left = lerp(prev, c.left, q);
  }
  // hand angle follows the latest claim
  let handH = lerp(0, 7, prog(f, t0 + 10, CUE.c7 - 4, ease.inOut));
  for (const c of CLAIMS.slice(0, 5)) handH = lerp(handH, c.h1, prog(f, c.at - 6, c.at + 6, ease.inOut));
  handH = lerp(handH, 24 + 2, prog(f, sleepAt - 8, sleepAt + 10, ease.inOut));
  const [hx, hy] = pt(handH, R0 - 26);
  const zoom = lerp(1, 7, exit);

  return (
    <AbsoluteFill style={{ opacity: appear * (1 - prog(f, CUE.night + 6, CUE.night + 16)) }}>
      {/* counter */}
      <div style={{ position: "absolute", top: 150, width: 1080, textAlign: "center", opacity: 1 - exit }}>
        <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.32em", color: C.mute }}>今天 · 还属于你的时间</div>
        <div style={{
          fontFamily: MONO, fontWeight: 800, fontSize: 150, lineHeight: 1.1, marginTop: 6,
          color: left < 2.5 ? C.amber : C.white, textShadow: left < 2.5 ? `0 0 ${30 + kick(f) * 40}px ${C.amberDim}` : undefined,
          transform: `scale(${1 + hit(f) * 0.06})`,
        }}>
          {String(Math.round(left)).padStart(2, "0")}<span style={{ fontSize: 60, color: C.mute }}> 小时</span>
        </div>
      </div>
      <AbsoluteFill style={{ perspective: 1800 }}>
        <AbsoluteFill style={{
          transform: `translate(${jx}px,${jy}px) rotateX(${tilt}deg) scale(${zoom})`,
          transformOrigin: `${sx}px ${sy}px`,
        }}>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <defs>
              <filter id="amberGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="14" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <radialGradient id="disc" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0D1528" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#04060B" stopOpacity="0.95" />
              </radialGradient>
            </defs>
            {/* body & extrusion */}
            {[14, 9, 4].map((d) => (
              <circle key={d} cx={CX} cy={CY + d} r={R1 + 6} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={2} />
            ))}
            <circle cx={CX} cy={CY} r={R1 + 6} fill="url(#disc)" stroke="rgba(244,241,234,0.25)" strokeWidth={2}
              strokeDasharray={2 * Math.PI * (R1 + 6)} strokeDashoffset={(1 - appear) * 2 * Math.PI * (R1 + 6)} />
            <circle cx={CX} cy={CY} r={R0} fill="none" stroke="rgba(244,241,234,0.12)" strokeWidth={2} />
            {/* hour ticks */}
            {Array.from({ length: 24 }).map((_, h) => {
              const q = prog(f, t0 + h * 1.2, t0 + h * 1.2 + 8);
              const [ax, ay] = pt(h, R1 - 4), [bx, by] = pt(h, R1 - (h % 6 === 0 ? 34 : 16));
              return <line key={h} x1={ax} y1={ay} x2={bx} y2={by} stroke={C.white} strokeOpacity={0.55 * q} strokeWidth={h % 6 === 0 ? 4 : 2} />;
            })}
            {[0, 6, 12, 18].map((h) => {
              const [x, y] = pt(h, R0 - 46);
              return <text key={h} x={x} y={y + 12} textAnchor="middle" fontFamily={MONO} fontSize={34} fill={C.mute} opacity={appear}>{String(h).padStart(2, "0")}</text>;
            })}
            {/* claimed slices */}
            {CLAIMS.map((c) => {
              const q = prog(f, c.at - 4, c.at + 8, ease.out);
              if (q <= 0) return null;
              const isSleep = c.stamp === false;
              const op = (isSleep ? 0.5 : 0.82) * (1 - dimOthers * 0.55);
              return (
                <path key={c.who} d={arc(c.h0, lerp(c.h0, c.h1, q))}
                  fill={isSleep ? "#2A3245" : "#C3CBD3"} fillOpacity={op}
                  stroke={C.ink} strokeWidth={3} />
              );
            })}
            {/* the sliver that is yours */}
            {sliver > 0 && (
              <path d={arc(0, lerp(0, 2, sliver), R0 - 8 * kick(f), R1 + 14 + 10 * kick(f))} fill={C.amber}
                fillOpacity={0.9} filter="url(#amberGlow)" />
            )}
            {/* hand */}
            <line x1={CX} y1={CY} x2={hx} y2={hy} stroke={C.white} strokeWidth={5} strokeLinecap="round" opacity={appear * (1 - sliver * 0.6)} />
            <circle cx={CX} cy={CY} r={12} fill={C.white} opacity={appear} />
          </svg>
          {CLAIMS.map((c) => <Stamp key={c.who} c={c} f={f} />)}
          {sliver > 0 && (() => {
            const [lx, ly] = pt(1, R1 + 110);
            return (
              <div style={{
                position: "absolute", left: lx, top: ly, transform: `translate(-50%,-50%) scale(${lerp(0.6, 1, sliver)})`,
                fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: C.amber, opacity: sliver,
                textShadow: `0 0 30px ${C.amberDim}`,
              }}>你</div>
            );
          })()}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* amber flood on exit */}
      <AbsoluteFill style={{ background: C.amber, opacity: exit * 0.85, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

