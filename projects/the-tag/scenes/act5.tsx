import React from "react";
import { AbsoluteFill } from "remotion";
import { W, H, tb, BEAT, pal, Room, Dust, Cam, prog, easeOutExpo, easeOutBack, easeOutCubic, easeInCubic, easeInOutSine, lerp, clamp, SERIF, HAND, fadeIn, seeded, alpha, gridTimes } from "../lib/core";
import { Draw, DrawSet, Tag, pendulum } from "../lib/draw";
import { BlurReveal } from "../lib/type";
import { Svg, useT, tagKicks, SceneP } from "./act1";
import { DRESS, TICKET, TicketText, MAP_ROUTE } from "./act2";

/** warm sun in the upper right of the dawn act */
const Sun: React.FC<{ t: number; x?: number; y?: number; k?: number }> = ({ t, x = 82, y = 18, k = 1 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% ${y}%, rgba(255,214,150,${0.55 * k}) 0%, rgba(255,214,150,${0.18 * k}) 28%, rgba(255,214,150,0) 60%)`, opacity: 0.9 + 0.1 * Math.sin(t * 1.3) }} />
);

// ---------------------------------------------------------------------------
// s17 — one long line (一辈子) breaks into days (每一天). Night turns to dawn.
// ---------------------------------------------------------------------------
export const S17Everyday: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const draw = easeInOutSine(prog(t, tb(22, 0.2), 1.8));
  const breakAt = tb(23, 2.1);
  const br = easeOutExpo(prog(t, breakAt, 0.7));
  const N = 28, x0 = 260, x1 = 1660, y = 640;
  const copies = Array.from({ length: 5 }).map((_, i) => ({ i, at: breakAt + 0.08 + i * (BEAT_HALF) }));
  return (
    <Room t={t} cx={50} cy={55} glow={0.6}>
      <Sun t={t} k={clamp((t - tb(23, 2)) / 1.2)} />
      <Svg>
        {br <= 0 ? (
          <path d={`M ${x0} ${y} L ${x1} ${y}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} stroke={P.gold} strokeWidth={3} fill="none" strokeLinecap="round" />
        ) : (
          Array.from({ length: N }).map((_, i) => {
            const seg = (x1 - x0) / N;
            const gap = lerp(0, seg * 0.55, br);
            const jitter = (seeded(`dj${i}`) - 0.5) * 14 * br;
            return <line key={i} x1={x0 + i * seg + gap / 2} x2={x0 + (i + 1) * seg - gap / 2} y1={y + jitter} y2={y + jitter} stroke={P.gold} strokeWidth={3} strokeLinecap="round" />;
          })
        )}
        <text x={960} y={y + 90} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={46} letterSpacing={20} fill={P.muted}
          opacity={fadeIn(t, tb(23, 0.1), 0.4) * (1 - br)} style={{ filter: `blur(${br * 8}px)` }}>一 辈 子</text>
      </Svg>
      {/* Codrops "Repetitive Typography": outlined echoes stack around the solid word, one per half beat */}
      <AbsoluteFill style={{ alignItems: "center", top: 260 }}>
        <div style={{ position: "relative", width: 1200, height: 260 }}>
          {copies.map(({ i, at }) => {
            if (i === 0) return null;
            const p = easeOutCubic(prog(t, at, 0.35));
            const dir = i % 2 ? -1 : 1, k = Math.ceil(i / 2);
            return (
              <div key={i} style={{ position: "absolute", inset: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 168, letterSpacing: "0.2em", lineHeight: "260px",
                color: "transparent", WebkitTextStroke: `1.5px ${alpha(P.gold, 0.9 - k * 0.2)}`, transform: `translateY(${dir * k * 150 * p}px) scale(${1 - k * 0.06})`, opacity: p * (1 - k * 0.3) }}>每一天</div>
            );
          })}
          <div style={{ position: "absolute", inset: 0, textAlign: "center", lineHeight: "260px" }}>
            <div style={{ display: "inline-block" }}>
              <BlurReveal text="每一天" t={t} a={breakAt} stagger={0.09} dur={0.4} size={168} color={P.line} font={SERIF} weight={900} spacing={0.2} variant="stretch" lineHeight={1.5} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </Room>
  );
};
const BEAT_HALF = BEAT / 2;

// ---------------------------------------------------------------------------
// s18 — snip: the dress tag is cut; the dress swings free. (今天就穿)
// ---------------------------------------------------------------------------
export const S18Snip: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const cutAt = tb(24, 0.5);
  const close = easeInCubic(prog(t, cutAt - 0.14, 0.14));
  const open = t > cutAt ? easeOutCubic(prog(t, cutAt + 0.05, 0.25)) * 0.6 : 0;
  const blade = lerp(22, 0, close) + open * 22;
  const away = easeInCubic(prog(t, cutAt + 0.35, 0.6));
  const fallP = Math.max(0, t - cutAt);
  const tagY = 470 + 0.5 * 2600 * fallP * fallP;
  const sway = pendulum(t, [{ t: s, a: 1 }, { t: cutAt, a: 5 }, ...tagKicks(24, 25, 1.2)], 2.6, 0.12);
  return (
    <Room t={t} cx={50} cy={40} glow={0.5}>
      <Sun t={t} />
      <Cam s={s} e={e} t={t} from={1.0} to={1.05}>
        <Svg>
          <line x1={560} y1={156} x2={1360} y2={156} stroke={P.muted} strokeWidth={2} />
          <g transform={`rotate(${sway} 960 156)`}>
            <DrawSet paths={DRESS} t={t} a={-99} c={P.line} />
            {t < cutAt
              ? <Tag x={1018} y={470} angle={pendulum(t, [{ t: s, a: 6 }], 5.2, 0.16, -24)} scale={1.15} t={t} text="等瘦了" textSize={50} stringLen={46} />
              : <Tag x={1018 + fallP * 120} y={tagY} angle={fallP * 260} scale={1.15} t={t} text="等瘦了" textSize={50} stringLen={46} opacity={1 - clamp(fallP / 0.9)} />}
          </g>
          {/* scissors (local: pivot at 0,0, blades point left) */}
          <g transform={`translate(${1100 + away * 600} ${512 - away * 120}) rotate(-12)`} opacity={1 - away}>
            <g transform={`rotate(${-blade / 2})`}>
              <path d="M 0 0 L -150 -10 Q -160 -4 -150 4 Z" fill={P.bg} stroke={P.line} strokeWidth={2.4} strokeLinejoin="round" />
              <ellipse cx={58} cy={-30} rx={34} ry={22} fill="none" stroke={P.line} strokeWidth={2.4} />
              <path d="M 0 0 L 30 -20" stroke={P.line} strokeWidth={2.4} />
            </g>
            <g transform={`rotate(${blade / 2})`}>
              <path d="M 0 0 L -150 10 Q -160 4 -150 -4 Z" fill={P.bg} stroke={P.line} strokeWidth={2.4} strokeLinejoin="round" />
              <ellipse cx={58} cy={30} rx={34} ry={22} fill="none" stroke={P.gold} strokeWidth={2.4} />
              <path d="M 0 0 L 30 20" stroke={P.line} strokeWidth={2.4} />
            </g>
            <circle cx={0} cy={0} r={5} fill={P.gold} />
          </g>
        </Svg>
      </Cam>
      <Dust t={t} n={22} color="#D9A556" seed="s18" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s19 — the ticket gets its stamp: 出发
// ---------------------------------------------------------------------------
export const S19Go: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const tx = 640, ty = 410;
  const stampAt = tb(25, 1.5);
  const st = prog(t, stampAt, 0.2);
  const route = easeInOutSine(prog(t, s, 3.0));
  const dash = -((t - s) * 60);
  return (
    <Room t={t} cx={50} cy={50} glow={0.5}>
      <Sun t={t} x={20} y={15} />
      <Cam s={s} e={e} t={t} from={1.04} to={1.0}>
        <Svg>
          <path d={MAP_ROUTE} fill="none" stroke={P.gold} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={dash} opacity={0.8}
            style={{ clipPath: `inset(0 ${100 - 100 * route}% 0 0)` }} />
          <g transform={`rotate(-4 ${tx + 320} ${ty + 130})`}>
            <path d={TICKET(tx, ty)[0].d} fill={P.bg} />
            <DrawSet paths={TICKET(tx, ty)} t={t} a={-99} c={P.line} />
            <TicketText t={t} x={tx} y={ty} a={-99} date={
              <text x={tx + 110} y={ty + 238} fontFamily={HAND} fontSize={44} fill={P.gold} opacity={fadeIn(t, stampAt + 0.35, 0.4)}>这周六</text>
            } />
            {st > 0 && (
              <g transform={`translate(${tx + 400} ${ty + 120}) rotate(-16) scale(${lerp(2.2, 1, easeOutBack(st, 1.3))})`} opacity={clamp(st * 1.7) * 0.9}>
                <circle r={92} fill="none" stroke={P.seal} strokeWidth={6} />
                <circle r={78} fill="none" stroke={P.seal} strokeWidth={2} />
                <text y={26} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={66} letterSpacing={6} fill={P.seal}>出发</text>
              </g>
            )}
          </g>
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s20 — the good bowls on today's table; the perfume, sprayed
// ---------------------------------------------------------------------------
export const S20Use: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const sprayAt = tb(26, 2);
  const bowlAt = (x: number, y: number) => [
    { d: `M ${x - 120} ${y} Q ${x - 110} ${y + 92} ${x} ${y + 94} Q ${x + 110} ${y + 92} ${x + 120} ${y}`, fill: "rgba(43,36,28,0.04)", fo: 1 },
    { d: `M ${x - 120} ${y} A 120 20 0 0 0 ${x + 120} ${y}` },
    { d: `M ${x - 98} ${y + 34} Q ${x} ${y + 50} ${x + 98} ${y + 34}`, c: P.gold },
    { d: `M ${x - 96} ${y - 4} Q ${x} ${y - 70} ${x + 96} ${y - 4}`, w: 1.8, o: 0.8 },
  ];
  return (
    <Room t={t} cx={50} cy={50} glow={0.5}>
      <Sun t={t} x={30} y={10} />
      <Cam s={s} e={e} t={t} from={1.3} to={1.36} ox={55} oy={62}>
        <Svg>
          <DrawSet t={t} a={s} dur={0.6} stagger={0.05} c={P.line} paths={[{ d: "M 120 820 L 1800 820", w: 2 }, ...bowlAt(640, 700), ...bowlAt(960, 712)]} />
          <DrawSet t={t} a={s + 0.4} dur={0.5} stagger={0.05} c={P.line} paths={[{ d: "M 1080 790 L 1300 700" }, { d: "M 1090 806 L 1310 718" }]} />
          {/* steam */}
          {[620, 660, 940, 985].map((x, i) => {
            const ph = (t - s) * 0.8 + i * 0.3;
            const d = Array.from({ length: 9 }).map((_, k) => `${x + Math.sin(ph * 3 + k * 0.9) * (8 + k * 2)} ${640 - k * 30 - ((ph * 40) % 30)}`).join(" L ");
            return <path key={i} d={`M ${d}`} fill="none" stroke={P.muted} strokeWidth={2} opacity={0.5 * fadeIn(t, s + 0.6, 0.8)} strokeLinecap="round" />;
          })}
          {/* perfume bottle, sprayed */}
          <g transform="translate(1480 560) scale(0.6)">
            <DrawSet t={t} a={s + 0.2} dur={0.6} stagger={0.05} c={P.line} paths={[
              { d: "M -114 -40 Q -130 -40 -130 -20 L -130 240 Q -130 260 -110 260 L 110 260 Q 130 260 130 240 L 130 -20 Q 130 -40 114 -40 Z", fill: "rgba(200,146,63,0.12)", fo: 1 },
              { d: "M -40 -40 L -40 -90 L 40 -90 L 40 -40" }, { d: "M -30 -90 L -30 -130 L 30 -130 L 30 -90" },
            ]} />
          </g>
          {t > sprayAt && Array.from({ length: 70 }).map((_, i) => {
            const r = (k: string) => seeded(`sp${i}${k}`);
            const p = clamp((t - sprayAt - r("d") * 0.25) / 1.4);
            if (p <= 0) return null;
            const a = Math.PI + (r("a") - 0.5) * 0.7 - 0.25;
            const dist = easeOutCubic(p) * (140 + r("r") * 360);
            return <circle key={i} cx={1480 + Math.cos(a) * dist} cy={480 + Math.sin(a) * dist - p * 40} r={1.5 + r("s") * 3.5} fill={P.gold} opacity={(1 - p) * 0.7} />;
          })}
        </Svg>
      </Cam>
      <Dust t={t} n={16} color="#D9A556" seed="s20" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s21 — tear-off calendar: a page flies off on every beat → 今天
// ---------------------------------------------------------------------------
const PAGES = ["28", "29", "30", "31"];
export const S21Calendar: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const x = 960, y = 250, w = 440, h = 560;
  const tears = gridTimes(27, 28, [0, 1, 2, 3]).map((v) => v + 0.12);
  const page = (label: React.ReactNode, head: string, key: string, tr: string, op = 1) => (
    <g key={key} transform={tr} opacity={op}>
      <rect x={x - w / 2} y={y} width={w} height={h} fill={P.bg} stroke={P.line} strokeWidth={2.4} />
      <rect x={x - w / 2} y={y} width={w} height={96} fill={alpha(P.gold, 0.16)} stroke={P.line} strokeWidth={2.4} />
      <text x={x} y={y + 64} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={36} letterSpacing={14} fill={P.line}>{head}</text>
      {label}
    </g>
  );
  return (
    <Room t={t} cx={50} cy={45} glow={0.5}>
      <Sun t={t} />
      <Cam s={s} e={e} t={t} from={1.0} to={1.04}>
        <Svg>
          {/* final page underneath */}
          {page(<text x={x} y={y + 400} textAnchor="middle" fontFamily={HAND} fontSize={200} fill={P.gold}>今天</text>, "每 一 天", "final", "")}
          {PAGES.map((n, i) => {
            const k = PAGES.length - 1 - i; // draw top page last
            const idx = k;
            const at = tears[idx];
            const p = prog(t, at, 0.7);
            if (p >= 1) return null;
            const tr = `translate(${easeInCubic(p) * (380 + idx * 40)} ${easeInCubic(p) * 520}) rotate(${p * (40 + idx * 8)} ${x - w / 2} ${y})`;
            return page(<text x={x} y={y + 410} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={240} fill={P.line}>{PAGES[idx]}</text>, "十 二 月", `p${idx}`, tr, 1 - clamp((p - 0.6) / 0.4));
          })}
          {[x - 120, x, x + 120].map((cx, i) => <circle key={i} cx={cx} cy={y - 6} r={10} fill={P.bg} stroke={P.gold} strokeWidth={2.4} />)}
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s22 — a new tag, in her handwriting's place: 今天
// ---------------------------------------------------------------------------
export const S22Today: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const ang = pendulum(t, [{ t: s, a: 10 }, ...tagKicks(28, 30, 2.5)], 4.2, 0.14);
  return (
    <Room t={t} cx={35} cy={45} glow={0.6}>
      <Sun t={t} x={30} y={10} />
      <Cam s={s} e={e} t={t} from={1.0} to={1.05} ox={35} oy={50}>
        <Svg>
          <Tag x={620} y={40} angle={ang} scale={2.6} t={t} drawAt={s} text="今天" textSize={60} stringLen={70} writeAt={s + 0.5} writeDur={0.8} paper="rgba(255,250,240,0.7)" />
        </Svg>
        <div style={{ position: "absolute", left: 1000, top: 330 }}>
          <BlurReveal text="因为今天，" t={t} a={tb(28, 0.35)} stagger={0.07} dur={0.5} size={64} color={P.muted} font={SERIF} weight={600} />
        </div>
        <div style={{ position: "absolute", left: 1000, top: 450 }}>
          <BlurReveal text="就是你一直在等的" t={t} a={tb(28, 1.9)} stagger={0.07} dur={0.5} size={64} color={P.line} font={SERIF} weight={600} />
        </div>
        <div style={{ position: "absolute", left: 1000, top: 570 }}>
          <BlurReveal text="那个以后。" t={t} a={tb(29, 0.6)} stagger={0.1} dur={0.55} size={96} color={P.gold} font={SERIF} weight={900} variant="stretch" />
        </div>
      </Cam>
      <Dust t={t} n={26} color="#D9A556" seed="s22" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s23 — end card
// ---------------------------------------------------------------------------
export const S23End: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const sw = pendulum(t, [{ t: s, a: 8 }], 3.4, 0.14);
  return (
    <Room t={t} cx={50} cy={45} glow={0.6}>
      <Sun t={t} x={50} y={0} k={0.7} />
      <Svg>
        <g transform={`rotate(${sw} 960 0)`}>
          <Draw d="M 960 0 C 966 90 954 170 960 250" t={t} a={s} dur={0.6} c={P.gold} w={2} />
          <path d="M 952 250 L 968 250" stroke={P.gold} strokeWidth={2} opacity={fadeIn(t, s + 0.5)} />
        </g>
      </Svg>
      <AbsoluteFill style={{ alignItems: "center", top: 380 }}>
        <BlurReveal text="别等以后" t={t} a={s + 0.25} stagger={0.12} dur={0.6} size={150} color={P.line} font={SERIF} weight={900} spacing={0.28} />
        <div style={{ height: 40 }} />
        <BlurReveal text="过好的不是一辈子，而是每一天" t={t} a={s + 1.1} stagger={0.04} dur={0.5} size={40} color={P.muted} font={SERIF} weight={600} spacing={0.2} hi="每一天" hiColor={P.gold} />
      </AbsoluteFill>
    </Room>
  );
};
export { W, H };
