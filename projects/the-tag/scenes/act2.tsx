import React from "react";
import { AbsoluteFill } from "remotion";
import { H, tb, pal, Room, Dust, Cam, prog, easeOutExpo, easeOutCubic, easeInOutSine, lerp, clamp, SERIF, HAND, fadeIn, seeded, gridTimes } from "../lib/core";
import { Draw, DrawSet, Tag, pendulum, hanger, Stroke } from "../lib/draw";
import { Svg, useT, tagKicks, SceneP } from "./act1";

// ---------------------------------------------------------------------------
// shared drawings (re-used in the dawn act, where the tags get cut)
// ---------------------------------------------------------------------------
export const DRESS: Stroke[] = [
  ...hanger(960, 150, 120).map((d) => ({ d })),
  { d: "M 878 250 L 884 300 C 870 360 880 410 902 462 C 852 590 800 760 744 900 Q 852 936 960 908 Q 1068 936 1176 900 C 1120 760 1068 590 1018 462 C 1040 410 1050 360 1036 300 L 1042 250", fill: "rgba(238,229,209,0.06)", fo: 1 },
  { d: "M 884 300 Q 960 372 1036 300" },
  { d: "M 902 462 Q 960 478 1018 462" },
  { d: "M 930 480 C 910 620 880 760 860 912", w: 1.4, o: 0.55 },
  { d: "M 990 480 C 1010 620 1040 760 1062 914", w: 1.4, o: 0.55 },
  { d: "M 960 482 L 960 906", w: 1.2, o: 0.35 },
];

export const TICKET = (x: number, y: number): Stroke[] => [
  { d: `M ${x} ${y} L ${x + 640} ${y} L ${x + 640} ${y + 100} A 24 24 0 0 0 ${x + 640} ${y + 148} L ${x + 640} ${y + 260} L ${x} ${y + 260} L ${x} ${y + 148} A 24 24 0 0 0 ${x} ${y + 100} Z`, fill: "rgba(238,229,209,0.06)", fo: 1 },
  { d: `M ${x + 470} ${y + 14} L ${x + 470} ${y + 246}`, w: 1.4, o: 0.6 },
  { d: `M ${x + 36} ${y + 196} L ${x + 300} ${y + 196}`, w: 1.2, o: 0.5 },
];

export const MAP_ROUTE = "M 330 860 C 520 820 560 640 760 640 C 980 640 1000 470 1180 450 C 1330 432 1380 360 1470 300";

// ---------------------------------------------------------------------------
// s08 — the dress we'll wear "once we're thinner"
// ---------------------------------------------------------------------------
export const S08Dress: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const sway = pendulum(t, [{ t: s + 0.1, a: 3 }, ...tagKicks(8, 9, 0.8)], 2.6, 0.12);
  return (
    <Room t={t} cx={50} cy={40}>
      <Cam s={s} e={e} t={t} from={1.05} to={1.0}>
        <Svg>
          <Draw d="M 560 156 L 1360 156" t={t} a={s} dur={0.6} c={P.muted} w={2} />
          <g transform={`rotate(${sway} 960 156)`}>
            <DrawSet paths={DRESS} t={t} a={s + 0.05} dur={0.9} stagger={0.06} c={P.line} />
            <Tag x={1018} y={470} angle={pendulum(t, tagKicks(8, 9, 6, { t: s + 0.4, a: 10 }), 5.2, 0.16, -24)} scale={1.15} t={t} drawAt={s + 0.5} text="等瘦了" textSize={50} stringLen={46} />
          </g>
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s09 — the place we'll go "once we have time"
// ---------------------------------------------------------------------------
export const TicketText: React.FC<{ t: number; x: number; y: number; a: number; date?: React.ReactNode }> = ({ t, x, y, a, date }) => {
  const P = pal(t);
  const o = fadeIn(t, a, 0.5);
  return (
    <g opacity={o} fontFamily={SERIF}>
      <text x={x + 36} y={y + 62} fontWeight={600} fontSize={26} letterSpacing={8} fill={P.muted}>单 程 车 票</text>
      <text x={x + 36} y={y + 140} fontWeight={900} fontSize={64} letterSpacing={6} fill={P.line}>去 海 边</text>
      <text x={x + 36} y={y + 236} fontWeight={600} fontSize={24} letterSpacing={4} fill={P.muted}>日期</text>
      {date}
      <text x={x + 555} y={y + 120} textAnchor="middle" fontWeight={600} fontSize={22} letterSpacing={4} fill={P.muted}>座位</text>
      <text x={x + 555} y={y + 175} textAnchor="middle" fontWeight={900} fontSize={44} fill={P.gold}>靠窗</text>
    </g>
  );
};

export const S09Place: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const tx = 470, ty = 470;
  const pin = easeOutExpo(prog(t, s + 1.2, 0.5));
  return (
    <Room t={t} cx={60} cy={40}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.06} ox={60} oy={45}>
        <Svg>
          {/* contour map */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Draw key={i} d={`M ${-100} ${250 + i * 120} C ${400} ${150 + i * 130} ${800} ${360 + i * 100} ${1200} ${230 + i * 120} S ${1800} ${320 + i * 110} ${2100} ${200 + i * 120}`} t={t} a={s + i * 0.05} dur={1.2} c={P.muted} w={1} o={0.35} />
          ))}
          <path d={MAP_ROUTE} fill="none" stroke={P.gold} strokeWidth={2.4} strokeDasharray="10 12" opacity={0.85}
            style={{ clipPath: `inset(0 ${100 - 100 * easeInOutSine(prog(t, s + 0.2, 1.1))}% 0 0)` }} />
          <g transform={`translate(1470 300) scale(${pin})`} opacity={pin}>
            <path d="M 0 0 C -26 -30 -34 -52 -34 -66 A 34 34 0 1 1 34 -66 C 34 -52 26 -30 0 0 Z" fill={P.bg} stroke={P.gold} strokeWidth={2.6} />
            <circle cx={0} cy={-66} r={11} fill="none" stroke={P.gold} strokeWidth={2.4} />
          </g>
          <g transform={`rotate(-5 ${tx + 320} ${ty + 130})`}>
            <path d={TICKET(tx, ty)[0].d} fill={P.bg} />
            <DrawSet paths={TICKET(tx, ty)} t={t} a={s + 0.25} dur={0.8} stagger={0.06} c={P.line} />
            <TicketText t={t} x={tx} y={ty} a={s + 0.6} />
            <Tag x={tx + 640} y={ty + 10} angle={pendulum(t, tagKicks(9, 10, 5, { t: s + 0.6, a: 9 }), 5.2, 0.16, -38)} scale={1.1} t={t} drawAt={s + 0.7} text="等有空" textSize={50} stringLen={40} />
          </g>
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s10 — the gift to ourselves, "later"
// ---------------------------------------------------------------------------
export const S10Gift: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  return (
    <Room t={t} cx={50} cy={55}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.06} ox={50} oy={60}>
        <Svg>
          <path d="M 760 560 L 1100 560 L 1100 860 L 760 860 Z M 1100 560 L 1200 490 L 1200 790 L 1100 860 Z" fill={P.bg} />
          <DrawSet t={t} a={s} dur={0.8} stagger={0.05} c={P.line} paths={[
            { d: "M 760 560 L 1100 560 L 1100 860 L 760 860 Z", fill: "rgba(238,229,209,0.05)", fo: 1 },
            { d: "M 1100 560 L 1200 490 L 1200 790 L 1100 860" },
            { d: "M 760 560 L 860 490 L 1200 490" },
            { d: "M 740 560 L 740 520 L 1100 520 L 1100 560 M 1100 520 L 1210 444 L 1210 490 M 740 520 L 850 444 L 1210 444", w: 2 },
          ]} />
          <DrawSet t={t} a={s + 0.35} dur={0.7} stagger={0.06} c={P.gold} w={2.4} paths={[
            { d: "M 930 520 L 930 860" }, { d: "M 1150 482 L 1150 822", o: 0.8 }, { d: "M 800 482 L 1160 482", o: 0.8 },
            { d: "M 1030 470 C 960 400 900 420 930 470 C 950 500 1010 482 1030 470" },
            { d: "M 1030 470 C 1100 400 1160 420 1130 470 C 1110 500 1050 482 1030 470" },
          ]} />
          {/* card */}
          <g transform={`rotate(-8 640 760)`} opacity={fadeIn(t, s + 0.6, 0.5)}>
            <rect x={540} y={650} width={230} height={150} fill={P.bg} stroke={P.line} strokeWidth={2} />
            <text x={655} y={745} textAnchor="middle" fontFamily={HAND} fontSize={50} fill={P.line}>给自己</text>
          </g>
          <Tag x={1030} y={474} angle={pendulum(t, tagKicks(10, 11, 6, { t: s + 0.5, a: 10 }), 5.2, 0.16, 8)} scale={1.12} t={t} drawAt={s + 0.6} text="等以后" textSize={50} stringLen={44} />
        </Svg>
      </Cam>
      <Dust t={t} n={18} seed="gf" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s11 — tags rain down on every beat and pile up (no VO: the music talks)
// ---------------------------------------------------------------------------
const WAITS = ["等发工资", "等忙完这阵", "等孩子大了", "等退休", "等有钱了", "等下次", "等不忙了", "等过年", "等瘦了", "等有空", "等以后", "等明年", "等换了工作", "等买了房", "等身体好点", "等时机到了",
  "等以后", "等周末", "等下个月", "等不累了", "等有人陪", "等以后", "等再攒攒", "等升职了", "等孩子毕业", "等以后", "等老了"];
export const S11TagRain: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const waves = [3, 5, 8, 11]; // per beat: accelerating
  let idx = 0;
  const items: { at: number; i: number }[] = [];
  waves.forEach((n, b) => { for (let k = 0; k < n; k++) items.push({ at: tb(11, b) + k * 0.035, i: idx++ }); });
  return (
    <Room t={t} cx={50} cy={30}>
      <Svg>
        {items.map(({ at, i }) => {
          const r = (k: string) => seeded(`tr${i}${k}`);
          const p = clamp((t - at) / 0.62);
          if (p <= 0) return null;
          const fall = 1 - Math.pow(1 - p, 3); // ease-out landing
          const bounce = p >= 1 ? 0 : Math.sin(p * Math.PI) * 0;
          const x = 140 + r("x") * 1640;
          const restY = H - 170 - (r("h") * 90 + (i / items.length) * 420) + bounce;
          const y = lerp(-420, restY, fall);
          const ang = lerp(r("a0") * 120 - 60, r("a1") * 50 - 25, fall) + pendulum(t, [{ t: at + 0.62, a: 6 }], 7, 0.3);
          const sc = 0.75 + r("s") * 0.55;
          return <Tag key={i} x={x} y={y} angle={ang} scale={sc} t={t} text={WAITS[i % WAITS.length]} textSize={46} stringLen={30} opacity={0.55 + 0.45 * r("o")} />;
        })}
      </Svg>
    </Room>
  );
};
