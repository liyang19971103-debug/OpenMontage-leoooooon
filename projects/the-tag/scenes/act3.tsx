import React from "react";
import { AbsoluteFill } from "remotion";
import { tb, pal, Room, Cam, prog, easeOutExpo, easeOutBack, easeOutCubic, easeInOutSine, lerp, clamp, SERIF, fadeIn, seeded } from "../lib/core";
import { Draw, DrawSet, pendulum, Stroke } from "../lib/draw";
import { BlurReveal, Shuffle } from "../lib/type";
import { Svg, useT, SceneP } from "./act1";

// ---------------------------------------------------------------------------
// s12 — 吃 / 穿 / 用 slam in on the beat, then three 舍不得 seals
// ---------------------------------------------------------------------------
const ICONS: Stroke[][] = [
  [
    { d: "M -92 -8 Q -82 72 0 74 Q 82 72 92 -8" }, { d: "M -92 -8 A 92 16 0 0 0 92 -8" }, { d: "M -72 -12 Q 0 -66 72 -12", w: 1.8, o: 0.8 },
    { d: "M -20 -104 L 130 -40" }, { d: "M -4 -118 L 140 -58" },
  ],
  [
    { d: "M -60 -78 L -92 -44 L -104 62 L -78 64 L -72 -8 L -68 84 L 68 84 L 72 -8 L 78 64 L 104 62 L 92 -44 L 60 -78 L 24 -86 L 0 -24 L -24 -86 Z" },
    { d: "M 0 -24 L 0 84", w: 1.6, o: 0.7 },
  ],
  [
    { d: "M -86 -18 L 86 -18 L 100 84 L -100 84 Z" }, { d: "M -42 -18 C -42 -96 42 -96 42 -18" }, { d: "M -16 10 L 16 10 L 16 30 L -16 30 Z", w: 1.8 },
  ],
];
const COLS = [
  { ch: "吃", sub: "也舍不得吃", at: () => tb(12, 0) },
  { ch: "穿", sub: "也舍不得穿", at: () => tb(12, 2) },
  { ch: "用", sub: "也舍不得用", at: () => tb(13, 0) },
];
export const S12EatWearUse: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  return (
    <Room t={t} cx={50} cy={45} glow={0.8}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.03}>
        <Svg>
          {COLS.map((c, i) => {
            const x = 480 + i * 480, at = c.at();
            const ring = prog(t, at, 0.7);
            return (
              <g key={i}>
                {ring > 0 && ring < 1 && <circle cx={x} cy={420} r={lerp(80, 300, easeOutExpo(ring))} fill="none" stroke={P.gold} strokeWidth={2} opacity={(1 - ring) * 0.6} />}
                <g transform={`translate(${x} 760) scale(0.8)`}>
                  <DrawSet paths={ICONS[i]} t={t} a={at + 0.1} dur={0.6} stagger={0.05} c={P.muted} w={2.6} />
                </g>
              </g>
            );
          })}
        </Svg>
        {COLS.map((c, i) => {
          const x = 480 + i * 480, at = c.at();
          const p = prog(t, at - 0.02, 0.32);
          if (p <= 0) return null;
          const sc = lerp(1.6, 1, easeOutBack(p, 1.4));
          const seal = prog(t, tb(13, 2 + i * 0.5), 0.22);
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x - 220, width: 440, top: 230, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 300, lineHeight: 1, color: P.line,
                transform: `scale(${sc})`, filter: `blur(${(1 - easeOutCubic(p)) * 14}px)`, opacity: clamp(p * 2) }}>{c.ch}</div>
              <div style={{ position: "absolute", left: x - 220, width: 440, top: 878, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 40, letterSpacing: "0.18em", color: P.muted, opacity: fadeIn(t, at + 0.15, 0.4) }}>{c.sub}</div>
              {seal > 0 && (
                <div style={{ position: "absolute", left: x + 60, top: 170, width: 160, height: 160, border: `5px solid ${P.seal}`, borderRadius: 12, color: P.seal, fontFamily: SERIF, fontWeight: 900, fontSize: 46, lineHeight: "50px",
                  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 10, boxSizing: "border-box",
                  transform: `rotate(${10 - i * 6}deg) scale(${lerp(2.2, 1, easeOutBack(seal, 1.2))})`, opacity: clamp(seal * 1.6) * 0.92 }}>舍不<br />得</div>
              )}
            </React.Fragment>
          );
        })}
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s13 — the passbook: savings roll up, then the digits blow away (省下的不是钱)
// ---------------------------------------------------------------------------
const ROWS = [["2009.03", "+500", "3,200"], ["2012.11", "+2,000", "26,800"], ["2016.06", "+1,200", "61,400"], ["2020.01", "+800", "97,300"], ["2024.12", "+600", "128,600"]];
export const S13Ledger: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const blowAt = tb(14, 2.3);
  const bal = Array.from("¥128,600");
  return (
    <Room t={t} cx={50} cy={50}>
      <Cam s={s} e={e} t={t} from={1.02} to={1.08} ox={70} oy={70}>
        <Svg>
          <DrawSet t={t} a={s} dur={0.6} stagger={0.05} c={P.line} paths={[
            { d: "M 470 220 L 955 236 L 955 860 L 470 846 Z", fill: "rgba(238,229,209,0.04)", fo: 1 },
            { d: "M 965 236 L 1450 220 L 1450 846 L 965 860 Z", fill: "rgba(238,229,209,0.04)", fo: 1 },
            ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ d: `M 1000 ${400 + i * 62} L 1420 ${398 + i * 62}`, w: 1, o: 0.35 })),
          ]} />
          <g opacity={fadeIn(t, s + 0.2)} fontFamily={SERIF}>
            <text x={712} y={420} textAnchor="middle" fontWeight={900} fontSize={70} letterSpacing={18} fill={P.line}>储蓄</text>
            <text x={712} y={500} textAnchor="middle" fontWeight={600} fontSize={30} letterSpacing={12} fill={P.muted}>活 期 存 折</text>
            <rect x={612} y={600} width={200} height={140} fill="none" stroke={P.gold} strokeWidth={2} />
            <text x={712} y={684} textAnchor="middle" fontWeight={600} fontSize={30} letterSpacing={6} fill={P.gold}>No.0397</text>
            <text x={1020} y={350} fontWeight={600} fontSize={26} letterSpacing={6} fill={P.muted}>日期</text>
            <text x={1190} y={350} fontWeight={600} fontSize={26} letterSpacing={6} fill={P.muted}>存入</text>
            <text x={1330} y={350} fontWeight={600} fontSize={26} letterSpacing={6} fill={P.muted}>余额</text>
          </g>
        </Svg>
        {ROWS.map((r, i) => {
          const at = s + 0.2 + i * 0.22;
          const y = 360 + i * 62;
          const blow = prog(t, blowAt + i * 0.05, 0.8);
          return (
            <div key={i} style={{ position: "absolute", left: 1010, top: y, width: 430, display: "flex", gap: 0, opacity: fadeIn(t, at, 0.2) * (1 - blow), filter: `blur(${blow * 8}px)`, transform: `translate(${blow * 160}px, ${-blow * 60}px)` }}>
              <div style={{ width: 170 }}><Shuffle text={r[0]} t={t} a={at} dur={0.45} size={26} color={P.muted} font={SERIF} seed={`d${i}`} /></div>
              <div style={{ width: 140 }}><Shuffle text={r[1]} t={t} a={at} dur={0.45} size={26} color={P.line} font={SERIF} seed={`a${i}`} /></div>
              <div><Shuffle text={r[2]} t={t} a={at} dur={0.5} size={26} color={P.line} font={SERIF} seed={`b${i}`} /></div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 1010, top: 700, fontFamily: SERIF, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", color: P.muted, opacity: fadeIn(t, s + 1.2) * (1 - prog(t, blowAt, 0.6)) }}>余额</div>
        <div style={{ position: "absolute", left: 1010, top: 740, display: "flex" }}>
          {bal.map((ch, i) => {
            const at = s + 1.25;
            const blow = prog(t, blowAt + 0.1 + i * 0.06, 0.9);
            const r = (k: string) => seeded(`bl${i}${k}`);
            return (
              <div key={i} style={{ opacity: fadeIn(t, at, 0.2) * (1 - blow), filter: `blur(${blow * 12}px)`, transform: `translate(${blow * (120 + r("x") * 260)}px, ${-blow * (80 + r("y") * 260)}px) rotate(${blow * (r("r") * 80 - 40)}deg)` }}>
                <Shuffle text={ch} t={t} a={at + i * 0.04} dur={0.5} size={84} color={P.gold} font={SERIF} weight={900} seed={`bb${i}`} />
              </div>
            );
          })}
        </div>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s14 — the tag of a life: 一生 · 无价 → struck through → 廉价
// ---------------------------------------------------------------------------
export const S14LifeTag: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const strikeAt = tb(15, 2.6), stampAt = tb(15, 3.35);
  const move = easeInOutSine(prog(t, tb(16) - 0.15, 0.9));
  const cx = lerp(960, 600, move);
  const ang = pendulum(t, [{ t: s, a: 5 }, { t: stampAt, a: -4 }], 3.0, 0.2);
  const st = prog(t, stampAt, 0.2);
  const shake = t > stampAt ? Math.exp(-(t - stampAt) / 0.12) * 12 : 0;
  const sx = shake * (seeded(`sx${Math.floor(t * 30)}`) - 0.5), sy = shake * (seeded(`sy${Math.floor(t * 30)}`) - 0.5);
  const card = (x: number) => `M ${x - 130} 300 L ${x + 130} 300 L ${x + 210} 380 L ${x + 210} 940 L ${x - 210} 940 L ${x - 210} 380 Z`;
  return (
    <Room t={t} cx={lerp(50, 32, move)} cy={50}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <Cam s={s} e={e} t={t} from={1.0} to={1.04}>
          <Svg>
            <g transform={`rotate(${ang} ${cx} 40)`}>
              <Draw d={`M ${cx} 40 C ${cx + 8} 160 ${cx - 8} 260 ${cx} 352`} t={t} a={s} dur={0.5} c={P.gold} w={1.8} />
              <path d={card(cx)} fill="rgba(212,169,100,0.08)" opacity={fadeIn(t, s, 0.5)} />
              <Draw d={card(cx)} t={t} a={s} dur={0.7} c={P.gold} w={3} />
              <circle cx={cx} cy={352} r={14} fill="none" stroke={P.gold} strokeWidth={2.6} opacity={fadeIn(t, s + 0.3)} />
              <text x={cx} y={610} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={150} letterSpacing={0} fill={P.line} opacity={fadeIn(t, s + 0.25, 0.5)}
                style={{ filter: `blur(${(1 - fadeIn(t, s + 0.25, 0.5)) * 10}px)` }}>一生</text>
              <line x1={cx - 160} x2={cx + 160} y1={680} y2={680} stroke={P.gold} strokeWidth={1.2} opacity={0.5 * fadeIn(t, s + 0.5)} />
              <text x={cx - 150} y={740} fontFamily={SERIF} fontWeight={600} fontSize={28} letterSpacing={8} fill={P.muted} opacity={fadeIn(t, s + 0.6)}>标价</text>
              <text x={cx} y={850} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={92} letterSpacing={20} fill={P.line} opacity={fadeIn(t, s + 0.7) * lerp(1, 0.45, prog(t, strikeAt, 0.3))}>无价</text>
              <Draw d={`M ${cx - 130} 826 C ${cx - 40} 812 ${cx + 60} 836 ${cx + 140} 818`} t={t} a={strikeAt} dur={0.3} c={P.gold} w={5} />
              {st > 0 && (
                <g transform={`translate(${cx + 80} 870) rotate(-14) scale(${lerp(2.1, 1, easeOutBack(st, 1.3))})`} opacity={clamp(st * 1.7) * 0.94}>
                  <rect x={-112} y={-70} width={224} height={140} rx={10} fill="none" stroke={P.seal} strokeWidth={6} />
                  <rect x={-100} y={-58} width={200} height={116} rx={6} fill="none" stroke={P.seal} strokeWidth={2} />
                  <text x={0} y={30} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={84} letterSpacing={8} fill={P.seal}>廉价</text>
                </g>
              )}
            </g>
          </Svg>
          <div style={{ position: "absolute", left: 1010, top: 380 }}>
            <BlurReveal text="最好的，都留给了以后；" t={t} a={tb(16, 0.2)} stagger={0.06} dur={0.5} size={66} color={P.line} font={SERIF} weight={600} hi="以后" hiColor={P.gold} />
          </div>
          <div style={{ position: "absolute", left: 1010, top: 540 }}>
            <BlurReveal text="最差的，给了每一个今天。" t={t} a={tb(17, 0.2)} stagger={0.06} dur={0.5} size={66} color={P.line} font={SERIF} weight={600} hi="今天" hiColor={P.gold} />
          </div>
        </Cam>
      </AbsoluteFill>
    </Room>
  );
};
