import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, W, H, tb, pal, Room, Dust, Cam, prog, easeOutExpo, easeInOutSine, easeOutCubic, lerp, clamp, SERIF, HAND, fadeIn, fadeOut, backbeatEnv, LightLeak, gridTimes } from "../lib/core";
import { Draw, DrawSet, Tag, TagWide, pendulum, hanger, Stroke } from "../lib/draw";
import { BlurReveal } from "../lib/type";

export type SceneP = { s: number; e: number };
export const useT = (s: number) => s + useCurrentFrame() / FPS;
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);
export { Svg };

/** backbeat kicks for a tag between bars a..b (alternating direction) */
export const tagKicks = (a: number, b: number, amp = 7, start?: { t: number; a: number }) => {
  const k = gridTimes(a, b, [1, 3]).map((t, i) => ({ t, a: (i % 2 ? -1 : 1) * amp }));
  return start ? [start, ...k] : k;
};

// ---------------------------------------------------------------------------
// s01 — HOOK: wardrobe opens on a new coat with the tag still on.
// ---------------------------------------------------------------------------
const COAT: Stroke[] = [
  ...hanger(960, 196, 150).map((d) => ({ d })),
  { d: "M 828 300 C 800 318 790 360 786 420 L 772 900 L 1148 900 L 1134 420 C 1130 360 1120 318 1092 300", fill: "rgba(238,229,209,0.05)", fo: 1 },
  { d: "M 828 300 C 788 330 760 420 750 560 L 736 822 L 790 826 L 806 600" },
  { d: "M 1092 300 C 1132 330 1160 420 1170 560 L 1184 822 L 1130 826 L 1114 600" },
  { d: "M 900 296 L 960 468 L 1020 296" },
  { d: "M 900 296 L 872 362 L 936 404" },
  { d: "M 1020 296 L 1048 362 L 984 404" },
  { d: "M 960 468 L 960 900" },
  { d: "M 828 706 L 902 706" },
  { d: "M 1018 706 L 1092 706" },
  { d: "M 742 790 L 792 792", w: 1.6, o: 0.6 },
  { d: "M 1128 792 L 1178 790", w: 1.6, o: 0.6 },
];

export const S01Hook: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const open = easeInOutSine(prog(t, 0.35, 1.5));
  const ang = (open * 78 * Math.PI) / 180;
  const crack = clamp((t - 0.05) / 0.3);
  const glow = clamp(open * 1.2) * (0.85 + 0.15 * Math.sin(t * 2.2));
  // wardrobe doors (outer box 620..1300 x 110..1000)
  const L = 620, R = 1300, T = 110, B = 1000, M = 960, DW = 340;
  const dw = DW * Math.cos(ang), sk = 46 * Math.sin(ang);
  const leftDoor = `M ${L} ${T} L ${L + dw} ${T - sk} L ${L + dw} ${B + sk} L ${L} ${B} Z`;
  const rightDoor = `M ${R} ${T} L ${R - dw} ${T - sk} L ${R - dw} ${B + sk} L ${R} ${B} Z`;
  const push = easeInOutSine(prog(t, 4.45, 2.3));
  const punch = 0.035 * Math.exp(-Math.max(0, t - tb(1)) / 0.25) * (t >= tb(1) ? 1 : 0);
  const kicks = [{ t: 1.2, a: 14 }, { t: tb(1), a: -10 }, ...tagKicks(1, 2, 5)];
  const tagAng = pendulum(t, kicks, 4.6, 0.12);
  return (
    <Room t={t} cx={50} cy={45} glow={0.5 + glow * 0.6}>
      <AbsoluteFill style={{ transform: "translateY(-34px) scale(0.96)" }}>
      <Cam s={0} e={e - s} t={t - s} from={1} to={1.02} punch={punch}>
        <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.85, push)}) translate(${lerp(0, -170, push)}px, ${lerp(0, -230, push)}px)`, transformOrigin: "60% 72%" }}>
          <Svg>
            <defs>
              <radialGradient id="wglow" cx="50%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#F3C77E" stopOpacity={0.55} />
                <stop offset="55%" stopColor="#8A5A2B" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#000" stopOpacity={0} />
              </radialGradient>
            </defs>
            {/* interior glow */}
            <rect x={L} y={T} width={R - L} height={B - T} fill="url(#wglow)" opacity={glow} />
            {/* rod */}
            <Draw d={`M ${L + 24} 206 L ${R - 24} 206`} t={t} a={0.9} dur={0.6} c={P.muted} w={2} />
            <DrawSet paths={COAT} t={t} a={1.0} dur={1.1} stagger={0.07} c={P.line} />
            <Tag x={1158} y={694} angle={tagAng} scale={1.05} t={t} drawAt={1.5} text="二〇〇九" sub="¥ 398" textSize={34} stringLen={70} />
            {/* wardrobe frame */}
            <path d={`M ${L - 30} ${T - 30} L ${R + 30} ${T - 30} L ${R + 30} ${B + 26} L ${L - 30} ${B + 26} Z`} fill="none" stroke={P.muted} strokeWidth={2.4} opacity={0.9} />
            <path d={`M ${L - 30} ${B + 26} L ${L - 10} ${B + 60} M ${R + 30} ${B + 26} L ${R + 10} ${B + 60}`} stroke={P.muted} strokeWidth={2.4} />
            {/* light crack before doors move */}
            <line x1={M} x2={M} y1={T} y2={B} stroke="#F6D49A" strokeWidth={2 + 10 * crack * (1 - open)} opacity={crack * (1 - open) * 0.9} style={{ filter: "blur(3px)" }} />
            {/* doors (opaque, on top) */}
            <path d={leftDoor} fill={P.bg} stroke={P.line} strokeWidth={2.4} strokeLinejoin="round" />
            <path d={rightDoor} fill={P.bg} stroke={P.line} strokeWidth={2.4} strokeLinejoin="round" />
            <circle cx={L + dw - 22} cy={(T + B) / 2} r={6} fill="none" stroke={P.gold} strokeWidth={2} />
            <circle cx={R - dw + 22} cy={(T + B) / 2} r={6} fill="none" stroke={P.gold} strokeWidth={2} />
          </Svg>
        </AbsoluteFill>
        {/* hero punch on the bar-1 downbeat */}
        <AbsoluteFill style={{ left: 1390, top: 430, opacity: fadeOut(t, 4.35, 0.5) }}>
          <BlurReveal text="是新的。" t={t} a={tb(1) - 0.06} stagger={0.07} dur={0.38} size={128} color={P.gold} font={SERIF} weight={900} variant="stretch" />
        </AbsoluteFill>
      </Cam>
      </AbsoluteFill>
      <Dust t={t} n={26} x0={640} x1={1280} seed="w" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s02 — shoes still in the box
// ---------------------------------------------------------------------------
const SHOE = (dx: number, dy: number): Stroke[] => [
  { d: `M ${760 + dx} ${560 + dy} C ${758 + dx} ${505 + dy} ${796 + dx} ${474 + dy} ${858 + dx} ${470 + dy} L ${926 + dx} ${472 + dy} C ${958 + dx} ${446 + dy} ${1006 + dx} ${436 + dy} ${1040 + dx} ${452 + dy} C ${1104 + dx} ${482 + dy} ${1172 + dx} ${502 + dy} ${1190 + dx} ${536 + dy} C ${1198 + dx} ${552 + dy} ${1190 + dx} ${560 + dy} ${1178 + dx} ${560 + dy} Z`, fill: "rgba(238,229,209,0.06)", fo: 1 },
  { d: `M ${926 + dx} ${472 + dy} C ${940 + dx} ${492 + dy} ${990 + dx} ${494 + dy} ${1040 + dx} ${452 + dy}`, w: 1.8 },
  { d: `M ${952 + dx} ${462 + dy} L ${1000 + dx} ${478 + dy} M ${968 + dx} ${452 + dy} L ${1016 + dx} ${468 + dy} M ${984 + dx} ${446 + dy} L ${1028 + dx} ${458 + dy}`, w: 1.4, o: 0.8 },
  { d: `M ${770 + dx} ${532 + dy} L ${1186 + dx} ${540 + dy}`, w: 1.2, o: 0.5 },
];
export const S02Shoes: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const lt = t - s;
  const lift = easeOutExpo(prog(lt, 0.05, 0.75));
  const top = "M 700 560 L 800 480 L 1320 480 L 1220 560 Z";
  return (
    <Room t={t} cx={52} cy={52}>
      <Cam s={s} e={e} t={t} from={1.02} to={1.08} ox={52} oy={55}>
        <Svg>
          {/* tissue paper */}
          <Draw d="M 712 556 C 760 500 820 530 860 470 C 900 500 980 450 1020 476 C 1080 440 1140 486 1210 474 C 1260 470 1300 490 1316 482" t={t} a={s + 0.25} dur={0.7} c={P.muted} w={1.8} />
          <DrawSet paths={[...SHOE(40, -26), ...SHOE(0, 0)]} t={t} a={s + 0.35} dur={0.9} stagger={0.06} c={P.line} />
          {/* box body (front + side), opaque so shoes sit inside */}
          <path d="M 700 560 L 1220 560 L 1220 820 L 700 820 Z" fill={P.bg} />
          <path d="M 1220 560 L 1320 480 L 1320 740 L 1220 820 Z" fill={P.bg} />
          <DrawSet t={t} a={s} dur={0.6} stagger={0.05} c={P.line} paths={[{ d: "M 700 560 L 1220 560 L 1220 820 L 700 820 Z" }, { d: "M 1220 560 L 1320 480 L 1320 740 L 1220 820" }, { d: "M 700 560 L 800 480 L 1320 480", o: 0.6 }]} />
          <text x={960} y={710} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={30} letterSpacing={10} fill={P.muted} opacity={fadeIn(t, s + 0.4)}>皮 鞋 · 39</text>
          {/* lid lifting away */}
          <g transform={`translate(${lerp(0, 150, lift)} ${lerp(0, -300, lift)}) rotate(${lerp(0, -9, lift)} 1010 520)`}>
            <path d={top} fill={P.bg} stroke={P.line} strokeWidth={2.4} strokeLinejoin="round" />
            <path d="M 700 560 L 700 590 L 1220 590 L 1220 560 M 1220 590 L 1320 510 L 1320 480" fill="none" stroke={P.line} strokeWidth={2.4} />
          </g>
          <Tag x={1322} y={500} angle={pendulum(t, tagKicks(2, 3, 6, { t: s + 0.1, a: 9 }))} scale={1.15} t={t} drawAt={s + 0.5} text="舍不得穿" textSize={46} stringLen={50} />
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s03 — the good bowls behind glass
// ---------------------------------------------------------------------------
const bowl = (x: number, y: number, rx = 108): Stroke[] => [
  { d: `M ${x - rx} ${y} Q ${x - rx * 0.92} ${y + rx * 0.7} ${x} ${y + rx * 0.72} Q ${x + rx * 0.92} ${y + rx * 0.7} ${x + rx} ${y}`, fill: "rgba(238,229,209,0.05)", fo: 1 },
  { d: `M ${x - rx} ${y} A ${rx} ${rx * 0.16} 0 0 0 ${x + rx} ${y}`, w: 2 },
  { d: `M ${x - rx * 0.8} ${y + rx * 0.28} Q ${x} ${y + rx * 0.4} ${x + rx * 0.8} ${y + rx * 0.28}`, c: "GOLD", w: 2.2 },
];
export const S03Bowls: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const g = (arr: Stroke[]) => arr.map((p) => (p.c === "GOLD" ? { ...p, c: P.gold } : p));
  const stack = (x: number, y: number) => g([0, 1, 2, 3].flatMap((i) => bowl(x, y - i * 26, 104 - i * 0)));
  const sweep = ((t - s) / 3.4) * 900;
  return (
    <Room t={t} cx={50} cy={40}>
      <Cam s={s} e={e} t={t} from={1.06} to={1.0} ox={50} oy={50}>
        <Svg>
          <DrawSet t={t} a={s} dur={0.7} stagger={0.05} c={P.muted} paths={[
            { d: "M 620 110 L 1300 110 L 1300 930 L 620 930 Z" }, { d: "M 960 110 L 960 930" }, { d: "M 640 430 L 1280 430" }, { d: "M 640 740 L 1280 740" },
          ]} />
          {/* plates standing on the top shelf */}
          {[700, 760, 820, 1100, 1160, 1220].map((x, i) => (
            <Draw key={i} d={`M ${x} 430 A 40 120 0 1 1 ${x + 1} 430`} t={t} a={s + 0.2 + i * 0.05} dur={0.7} c={P.line} w={1.8} o={0.7} />
          ))}
          <DrawSet t={t} a={s + 0.3} dur={0.8} stagger={0.04} c={P.line} paths={[...stack(800, 650), ...stack(1120, 650)]} />
          {/* glass reflections sliding */}
          {[0, 1].map((i) => (
            <line key={i} x1={620 + ((sweep + i * 260) % 900) - 200} y1={130} x2={620 + ((sweep + i * 260) % 900) - 420} y2={970} stroke="#FFF1D6" strokeWidth={i ? 18 : 6} opacity={0.06} />
          ))}
          <circle cx={950} cy={600} r={7} fill="none" stroke={P.gold} strokeWidth={2} />
          <circle cx={970} cy={600} r={7} fill="none" stroke={P.gold} strokeWidth={2} />
          <Tag x={970} y={606} angle={pendulum(t, tagKicks(3, 4, 5, { t: s + 0.1, a: 7 }))} scale={1.05} t={t} drawAt={s + 0.45} text="来客人用" textSize={46} stringLen={40} />
        </Svg>
      </Cam>
      <Dust t={t} n={46} x0={620} x1={1300} seed="b" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s04 — a perfume never opened
// ---------------------------------------------------------------------------
export const S04Perfume: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const rot = (t - s) * 6;
  return (
    <Room t={t} cx={50} cy={55}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.07} ox={50} oy={55}>
        <Svg>
          <g transform={`rotate(${rot} 960 640)`} opacity={0.5 * fadeIn(t, s, 0.8)}>
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i / 24) * Math.PI * 2;
              return <line key={i} x1={960 + Math.cos(a) * 240} y1={640 + Math.sin(a) * 240} x2={960 + Math.cos(a) * 620} y2={640 + Math.sin(a) * 620} stroke={P.gold} strokeWidth={i % 3 ? 0.8 : 1.6} opacity={0.35} />;
            })}
          </g>
          <DrawSet t={t} a={s + 0.05} dur={0.9} stagger={0.06} c={P.line} paths={[
            { d: "M 846 520 Q 830 520 830 540 L 830 800 Q 830 820 850 820 L 1070 820 Q 1090 820 1090 800 L 1090 540 Q 1090 520 1074 520 Z", fill: "rgba(212,169,100,0.10)", fo: 1 },
            { d: "M 862 548 L 1058 548 L 1058 792 L 862 792 Z", w: 1.4, o: 0.6 },
            { d: "M 862 600 Q 960 586 1058 600 L 1058 792 L 862 792 Z", fill: "rgba(212,169,100,0.16)", fo: 1, w: 1, o: 0.4 },
            { d: "M 920 520 L 920 470 L 1000 470 L 1000 520" },
            { d: "M 896 470 L 896 360 L 920 330 L 1000 330 L 1024 360 L 1024 470 Z", fill: "rgba(238,229,209,0.05)", fo: 1 },
            { d: "M 920 330 L 920 470 M 1000 330 L 1000 470", w: 1.2, o: 0.5 },
          ]} />
          {/* ribbon + bow sealing the cap */}
          <DrawSet t={t} a={s + 0.6} dur={0.6} stagger={0.08} c={P.gold} w={2.2} paths={[
            { d: "M 916 486 L 1004 486 L 1030 498" },
            { d: "M 960 486 C 920 450 880 470 900 500 C 915 520 950 500 960 486" },
            { d: "M 960 486 C 1000 450 1040 470 1020 500 C 1005 520 970 500 960 486" },
            { d: "M 958 488 L 936 548 M 962 488 L 990 546" },
          ]} />
          <text x={960} y={700} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={26} letterSpacing={8} fill={P.muted} opacity={fadeIn(t, s + 0.7)}>N° 5 · 50ml</text>
          <Tag x={1030} y={498} angle={pendulum(t, tagKicks(4, 5, 5, { t: s + 0.6, a: 10 }), 5.2, 0.16, -34)} scale={1.1} t={t} drawAt={s + 0.8} text="没开封" textSize={50} stringLen={60} />
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s05 — her handwriting: 留着，以后用
// ---------------------------------------------------------------------------
export const S05Note: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const words = Array.from("留着，以后用");
  const w0 = s + 0.45, step = 0.24;
  const sway = Math.sin((t - s) * 1.2) * 1.2;
  return (
    <Room t={t} cx={50} cy={50}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.05}>
        <Svg>
          <TagWide x={1010} y={545} angle={-5 + sway} t={t} drawAt={s} w={1120} h={430}>
            <text x={-330} y={-110} fontFamily={SERIF} fontWeight={600} fontSize={34} letterSpacing={6} fill={P.muted} opacity={fadeIn(t, s + 0.2)}>她总说</text>
            {words.map((ch, i) => {
              const p = clamp((t - w0 - i * step) / 0.3);
              return (
                <text key={i} x={-330 + i * 135} y={60} fontFamily={HAND} fontSize={132} fill={P.line} opacity={p}
                  style={{ filter: `blur(${(1 - p) * 6}px)` }} transform={`translate(0 ${(1 - easeOutCubic(p)) * 14})`}>{ch}</text>
              );
            })}
            <Draw d="M -340 112 C -150 130 120 100 420 118" t={t} a={w0 + words.length * step} dur={0.5} c={P.gold} w={2.4} />
          </TagWide>
        </Svg>
      </Cam>
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s06 — the room after: the tag swings, slows, stops. 以后 fades.
// ---------------------------------------------------------------------------
export const S06Empty: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const dim = lerp(1, 0.45, easeInOutSine(prog(t, s + 0.8, 2.4)));
  const ang = pendulum(t, [{ t: s, a: 16 }], 3.6, 0.22);
  return (
    <Room t={t} cx={72} cy={40} glow={dim}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.035} ox={45} oy={60}>
        <AbsoluteFill style={{ opacity: lerp(0.55, 1, dim) }}>
          <Svg>
            {/* moonlight on the floor */}
            <path d="M 1150 880 L 1520 880 L 1760 1080 L 1280 1080 Z" fill="#F6E3B8" opacity={0.07 * dim} />
            <DrawSet t={t} a={s} dur={0.8} stagger={0.05} c={P.muted} paths={[
              { d: "M 0 880 L 1920 880", w: 1.6 },
              { d: "M 1240 170 L 1640 170 L 1640 620 L 1240 620 Z" }, { d: "M 1440 170 L 1440 620 M 1240 395 L 1640 395", w: 1.6 },
            ]} />
            <DrawSet t={t} a={s + 0.15} dur={0.8} stagger={0.05} c={P.line} paths={[
              { d: "M 300 250 L 580 250 L 580 880 L 300 880 Z" }, { d: "M 440 250 L 440 880", w: 1.6 },
              { d: "M 760 600 L 760 880 M 930 600 L 930 880 M 760 690 L 930 690 M 760 600 L 930 600" },
              { d: "M 760 600 L 772 380 Q 845 360 918 380 L 930 600", fill: "rgba(238,229,209,0.04)", fo: 1 },
              { d: "M 790 420 L 900 420 M 788 470 L 902 470", w: 1.4, o: 0.6 },
            ]} />
            <circle cx={452} cy={560} r={5} fill="none" stroke={P.gold} strokeWidth={2} />
            <Tag x={452} y={564} angle={ang} scale={0.85} t={t} drawAt={-99} text="以后用" textSize={46} stringLen={40} />
          </Svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ left: 0, top: 120, alignItems: "center" }}>
          <BlurReveal text="以后" t={t} a={s + 0.35} stagger={0.12} dur={0.7} size={96} color={P.gold} font={SERIF} weight={600} spacing={0.5} out={s + 2.35} outDur={0.9} style={{ marginLeft: 0 }} />
        </AbsoluteFill>
      </Cam>
      <Dust t={t} n={20} x0={1150} x1={1700} seed="m" />
    </Room>
  );
};

// ---------------------------------------------------------------------------
// s07 — the mirror turns to us
// ---------------------------------------------------------------------------
export const S07Mirror: React.FC<SceneP> = ({ s, e }) => {
  const t = useT(s);
  const P = pal(t);
  const turn = easeOutExpo(prog(t, s, 0.8));
  const streak = prog(t, s + 0.3, 1.4);
  return (
    <Room t={t} cx={50} cy={48}>
      <Cam s={s} e={e} t={t} from={1.0} to={1.06}>
        <AbsoluteFill style={{ transform: `perspective(1400px) rotateY(${lerp(70, 0, turn)}deg)`, transformOrigin: "50% 50%" }}>
          <Svg>
            <defs>
              <clipPath id="mclip"><ellipse cx={960} cy={530} rx={280} ry={380} /></clipPath>
            </defs>
            <ellipse cx={960} cy={530} rx={280} ry={380} fill="rgba(238,229,209,0.05)" />
            <g clipPath="url(#mclip)">
              <rect x={600 + streak * 900 - 300} y={0} width={60} height={1200} fill="#FFF3DA" opacity={0.08} transform={`rotate(24 960 540)`} />
            </g>
            <Draw d="M 960 150 A 280 380 0 1 1 959 150" t={t} a={s} dur={0.9} c={P.gold} w={3} />
            <Draw d="M 960 126 A 304 404 0 1 1 959 126" t={t} a={s + 0.1} dur={0.9} c={P.muted} w={1.6} />
            <Draw d="M 900 120 Q 960 70 1020 120" t={t} a={s + 0.4} dur={0.5} c={P.gold} w={2.4} />
          </Svg>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -10 }}>
            <BlurReveal text="？" t={t} a={tb(7, 2.2)} dur={0.5} size={280} color={P.line} font={SERIF} weight={900} variant="stretch" />
          </AbsoluteFill>
        </AbsoluteFill>
      </Cam>
      <LightLeak t={t} at={s + 0.05} dur={1.0} />
    </Room>
  );
};
export { backbeatEnv, H, easeOutCubic };
