import React from "react";
import { AbsoluteFill } from "remotion";
import { tbAbs, BEAT, pal, Room, prog, easeOutExpo, easeOutBack, easeInOutSine, easeInCubic, lerp, clamp, SERIF, SANS, fadeIn, kickEnv } from "../lib/core";
import { DrawSet, Tag, pendulum, Stroke } from "../lib/draw";
import { BlurReveal } from "../lib/type";
import { Svg, useT, SceneP } from "./act1";
import { DRESS, TICKET } from "./act2";

// ---------------------------------------------------------------------------
// s00 — 你有多久，没好好享受当下了？  Three everyday vignettes, two beats each.
// ---------------------------------------------------------------------------
const CX = 960, CY = 740; // vignette centre (below the question)

const Phone: React.FC<{ t: number; a: number; c: string; g: string }> = ({ t, a, c, g }) => {
  const press = Math.sin(clamp((t - a - 0.25) / 0.25) * Math.PI);
  return (
    <g>
      <DrawSet t={t} a={a} dur={0.25} stagger={0.02} c={c} paths={[
        { d: `M ${CX - 95} ${CY - 190} Q ${CX - 95} ${CY - 210} ${CX - 75} ${CY - 210} L ${CX + 75} ${CY - 210} Q ${CX + 95} ${CY - 210} ${CX + 95} ${CY - 190} L ${CX + 95} ${CY + 190} Q ${CX + 95} ${CY + 210} ${CX + 75} ${CY + 210} L ${CX - 75} ${CY + 210} Q ${CX - 95} ${CY + 210} ${CX - 95} ${CY + 190} Z`, fill: "rgba(238,229,209,0.05)", fo: 1 },
        { d: `M ${CX - 24} ${CY - 192} L ${CX + 24} ${CY - 192}`, w: 2 },
      ]} />
      <g opacity={fadeIn(t, a + 0.05, 0.15)} fontFamily={SANS}>
        <text x={CX} y={CY - 70} textAnchor="middle" fontSize={64} fill={c}>07:15</text>
        <text x={CX} y={CY - 25} textAnchor="middle" fontSize={20} fill={c} opacity={0.6}>第 3 次闹钟</text>
        <rect x={CX - 70} y={CY + 60} width={140} height={48} rx={24} fill={press > 0 ? g : "none"} stroke={g} strokeWidth={2} opacity={0.9} transform={`translate(0 ${press * 3})`} />
        <text x={CX} y={CY + 92} textAnchor="middle" fontSize={20} fill={press > 0 ? "#14100C" : g}>稍后提醒</text>
      </g>
    </g>
  );
};
const Laptop: React.FC<{ t: number; a: number; c: string; g: string }> = ({ t, a, c, g }) => {
  const badge = easeOutBack(prog(t, a + 0.18, 0.25), 2);
  return (
    <g>
      <DrawSet t={t} a={a} dur={0.25} stagger={0.02} c={c} paths={[
        { d: `M ${CX - 230} ${CY - 170} L ${CX + 230} ${CY - 170} L ${CX + 230} ${CY + 110} L ${CX - 230} ${CY + 110} Z`, fill: "rgba(238,229,209,0.05)", fo: 1 },
        { d: `M ${CX - 290} ${CY + 110} L ${CX + 290} ${CY + 110} L ${CX + 260} ${CY + 150} L ${CX - 260} ${CY + 150} Z` },
        ...[0, 1, 2, 3, 4].map((i) => ({ d: `M ${CX - 190} ${CY - 120 + i * 46} L ${CX + (i % 2 ? 60 : 130)} ${CY - 120 + i * 46}`, w: 1.6, o: 0.55 })),
      ]} />
      <g transform={`translate(${CX + 200} ${CY - 170}) scale(${badge})`}>
        <circle r={46} fill={g} />
        <text y={13} textAnchor="middle" fontFamily={SANS} fontSize={34} fill="#14100C">99+</text>
      </g>
    </g>
  );
};
const Takeaway: React.FC<{ t: number; a: number; c: string; g: string }> = ({ t, a, c, g }) => (
  <g>
    <DrawSet t={t} a={a} dur={0.25} stagger={0.02} c={c} paths={[
      { d: `M ${CX - 170} ${CY - 40} L ${CX + 170} ${CY - 40} L ${CX + 140} ${CY + 140} L ${CX - 140} ${CY + 140} Z`, fill: "rgba(238,229,209,0.05)", fo: 1 },
      { d: `M ${CX - 185} ${CY - 60} L ${CX + 175} ${CY - 92} L ${CX + 180} ${CY - 70} L ${CX - 180} ${CY - 38} Z` },
      { d: `M ${CX + 120} ${CY + 40} L ${CX + 330} ${CY - 60} L ${CX + 340} ${CY - 44} L ${CX + 130} ${CY + 56} Z`, c: g },
      { d: `M ${CX - 300} ${CY + 170} L ${CX + 300} ${CY + 170}`, w: 1.6, o: 0.6 },
    ]} />
    <text x={CX} y={CY + 70} textAnchor="middle" fontFamily={SANS} fontSize={24} fill={c} opacity={fadeIn(t, a + 0.1, 0.15) * 0.75}>已送达 2 小时</text>
  </g>
);
const Night: React.FC<{ t: number; a: number; c: string; g: string }> = ({ t, a, c, g }) => (
  <g>
    <DrawSet t={t} a={a} dur={0.25} stagger={0.02} c={c} paths={[
      { d: `M ${CX - 210} ${CY - 190} L ${CX + 210} ${CY - 190} L ${CX + 210} ${CY + 160} L ${CX - 210} ${CY + 160} Z` },
      { d: `M ${CX} ${CY - 190} L ${CX} ${CY + 160} M ${CX - 210} ${CY - 15} L ${CX + 210} ${CY - 15}`, w: 1.6 },
      { d: `M ${CX + 120} ${CY - 140} A 42 42 0 1 0 ${CX + 150} ${CY - 70} A 32 32 0 1 1 ${CX + 120} ${CY - 140} Z`, c: g, fill: "rgba(212,169,100,0.25)", fo: 1 },
    ]} />
    {[[-150, -120], [-80, -60], [60, 80], [-140, 60], [150, 110]].map(([x, y], i) => (
      <circle key={i} cx={CX + x} cy={CY + y} r={2.4} fill={c} opacity={fadeIn(t, a + 0.1 + i * 0.03, 0.1) * 0.8} />
    ))}
    <text x={CX} y={CY + 215} textAnchor="middle" fontFamily={SANS} fontSize={26} fill={c} opacity={fadeIn(t, a + 0.15, 0.15) * 0.75}>23:40 · 还在加班</text>
  </g>
);
const VIGS = [Phone, Takeaway, Night]; // two beats each (Laptop kept for reuse)

export const S00Now: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const beat = clamp(Math.floor((t - s) / (2 * BEAT)), 0, VIGS.length - 1);
  const at = s + beat * 2 * BEAT;
  const V = VIGS[beat];
  const pop = 1 + 0.05 * (1 - easeOutExpo(prog(t, at, 0.3)));
  const k = kickEnv(t);
  return (
    <Room t={t} cx={50} cy={62} glow={0.9}>
      <AbsoluteFill style={{ transform: `scale(${pop * (1 + k * 0.01)})`, transformOrigin: `50% 68%` }}>
        <Svg>
          <g transform={`translate(${CX} ${CY - 60}) scale(1.55) translate(${-CX} ${-CY})`}>
            <V t={t} a={at} c={P.line} g={P.gold} />
          </g>
        </Svg>
      </AbsoluteFill>
      {/* beat counter dots: 4 vignettes */}
      <Svg>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={940 + i * 20} cy={1052} r={4} fill={i <= beat ? P.gold : "none"} stroke={P.gold} strokeWidth={1.5} opacity={0.8} />
        ))}
      </Svg>
      <AbsoluteFill style={{ alignItems: "center", top: 110 }}>
        <BlurReveal text="你有多久，" t={t} a={s + 0.05} stagger={0.06} dur={0.35} size={76} color={P.muted} font={SERIF} weight={600} spacing={0.08} />
        <BlurReveal text="没好好享受当下了？" t={t} a={s + 0.75} stagger={0.07} dur={0.35} size={96} color={P.line} font={SERIF} weight={900} spacing={0.06} hi="当下" hiColor={P.gold} />
      </AbsoluteFill>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s00b — 我们总说：等以后吧。 Three 以后 tags snap on, one per beat.
// ---------------------------------------------------------------------------
const MINI_PHONE: Stroke[] = [
  { d: "M -80 -160 Q -80 -180 -60 -180 L 60 -180 Q 80 -180 80 -160 L 80 160 Q 80 180 60 180 L -60 180 Q -80 180 -80 160 Z", fill: "rgba(238,229,209,0.05)", fo: 1 },
  { d: "M -20 -164 L 20 -164", w: 2 },
];
export const S00Bridge: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const push = easeInCubic(prog(t, tbAbs(1.5, 2.45), BEAT * 0.55));
  const items = [
    { x: 470, hang: [96, -120] },
    { x: 960, hang: [300, -20] },
    { x: 1450, hang: [60, -10] },
  ];
  const snap = (i: number) => tbAbs(1.5, i);
  return (
    <Room t={t} cx={50} cy={50}>
      <AbsoluteFill style={{ transform: `scale(${lerp(1, 2.6, push)})`, transformOrigin: "75% 50%", opacity: 1 - push * 0.6 }}>
        <Svg>
          <g transform="translate(960 520) scale(1.38) translate(-960 -540)">
          <g transform={`translate(${items[0].x} 540)`}>
            <DrawSet paths={MINI_PHONE} t={t} a={s} dur={0.3} stagger={0.03} c={P.line} />
            <text x={0} y={-30} textAnchor="middle" fontFamily={SANS} fontSize={22} fill={P.muted} opacity={fadeIn(t, s + 0.15)}>待办</text>
            {[0, 1, 2].map((i) => <line key={i} x1={-50} x2={50 - i * 20} y1={10 + i * 34} y2={10 + i * 34} stroke={P.muted} strokeWidth={1.6} opacity={fadeIn(t, s + 0.2)} />)}
          </g>
          <g transform={`translate(${items[1].x - 320 * 0.62} ${540 - 130 * 0.62}) scale(0.62)`}>
            <path d={TICKET(0, 0)[0].d} fill={P.bg} />
            <DrawSet paths={TICKET(0, 0)} t={t} a={s} dur={0.3} stagger={0.03} c={P.line} />
            <text x={36} y={140} fontFamily={SERIF} fontWeight={900} fontSize={60} letterSpacing={6} fill={P.line} opacity={fadeIn(t, s + 0.15)}>去 海 边</text>
          </g>
          <g transform={`translate(${items[2].x - 960 * 0.42} ${540 - 520 * 0.42}) scale(0.42)`}>
            <DrawSet paths={DRESS} t={t} a={s} dur={0.3} stagger={0.02} c={P.line} w={5} />
          </g>
          {items.map((it, i) => {
            const at = snap(i);
            const p = prog(t, at - 0.12, 0.18);
            if (p <= 0) return null;
            const y0 = 540 + it.hang[1];
            const drop = lerp(-260, 0, easeOutBack(p, 1.2));
            const ang = pendulum(t, [{ t: at, a: i % 2 ? -14 : 14 }], 6, 0.18);
            return <Tag key={i} x={it.x + it.hang[0] * (i === 1 ? 0.62 : i === 2 ? 0.42 : 1) * (i === 0 ? 1 : 1)} y={y0 + drop} angle={ang} scale={1.0} t={t} text="以后" textSize={52} stringLen={34} />;
          })}
          </g>
        </Svg>
      </AbsoluteFill>
    </Room>
  );
};
export { easeInOutSine };
