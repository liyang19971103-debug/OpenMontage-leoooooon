import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, GOLD_GRAD } from "./timeline";
import { BRUSH, SERIF, SERIF_M, SANS } from "./fonts";
import { GoldText, Seal } from "./ui";

// 封面：三层海报 —— 一个发光主图 · 一句极粗大标题 · 一行核心对比。
// A = 夜宴长桌 + 金色「中餐」（情绪/自豪）；B = 被朱砂划掉的烤鸭（悬念/反差）。

const GRADE = "contrast(1.1) saturate(1.12) sepia(0.1) brightness(0.95)";
const BIG: React.CSSProperties = {
  fontFamily: SERIF, color: C.cream, letterSpacing: "0.02em", lineHeight: 1.05, whiteSpace: "pre",
  textShadow: "0 0 2px rgba(0,0,0,0.9), 0 6px 0 rgba(0,0,0,0.35), 0 10px 40px rgba(0,0,0,0.85)",
};
const Red: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: "#ff5a45", textShadow: "0 0 2px rgba(0,0,0,0.9), 0 8px 36px rgba(200,50,42,0.55)" }}>{children}</span>
);
const Pill: React.FC<{ children: React.ReactNode; size: number }> = ({ children, size }) => (
  <div style={{ display: "inline-block", fontFamily: SERIF, fontSize: size, color: C.ink, backgroundImage: GOLD_GRAD, padding: `${size * 0.16}px ${size * 0.55}px ${size * 0.22}px`,
    borderRadius: size, boxShadow: "0 10px 40px rgba(0,0,0,0.6), 0 0 40px rgba(227,184,103,0.35)", letterSpacing: "0.06em", whiteSpace: "pre" }}>
    {children}
  </div>
);
const Kick: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 30 }) => (
  <div style={{ fontFamily: SANS, fontSize: size, color: C.goldHi, letterSpacing: "0.32em", whiteSpace: "pre", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>{children}</div>
);
const Grain: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain_1.png")})`, backgroundSize: "512px 512px", opacity: 0.08, mixBlendMode: "overlay" }} />
);
const Slash: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <filter id="cv-ink"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="26" /></filter>
    </defs>
    <g filter="url(#cv-ink)" opacity={0.95}>
      <path d={`M ${w * 0.16} ${h * 0.2} C ${w * 0.4} ${h * 0.45}, ${w * 0.6} ${h * 0.62}, ${w * 0.86} ${h * 0.86}`} stroke={C.cinnabar} strokeWidth={w * 0.07} strokeLinecap="round" fill="none" />
      <path d={`M ${w * 0.84} ${h * 0.2} C ${w * 0.62} ${h * 0.42}, ${w * 0.38} ${h * 0.66}, ${w * 0.14} ${h * 0.86}`} stroke={C.cinnabar} strokeWidth={w * 0.062} strokeLinecap="round" fill="none" />
    </g>
  </svg>
);

// ───────── 3:4 竖版 A ─────────
export const Cover34A: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Img src={staticFile("img/feast.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 78%", filter: GRADE }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,8,7,0.94) 0%, rgba(11,8,7,0.82) 38%, rgba(11,8,7,0.25) 64%, rgba(11,8,7,0.55) 100%)" }} />
    <div style={{ position: "absolute", top: 70, width: "100%", display: "flex", justifyContent: "center" }}><Kick>联合国教科文组织 · 人类非遗代表作</Kick></div>
    <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", justifyContent: "center" }}>
      <GoldText size={430} font={BRUSH} glow={0.85}>中餐</GoldText>
    </div>
    <Seal id="c34a" text="申遗成功" size={176} f={60} at={0} style={{ left: 846, top: 150 }} rot={8} />
    <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", ...BIG, fontSize: 138 }}>
      申的<Red>不是</Red>一道菜
    </div>
    <div style={{ position: "absolute", top: 830, width: "100%", textAlign: "center" }}>
      <Pill size={60}>14亿中国人 都是传承人</Pill>
    </div>
    <Grain />
  </AbsoluteFill>
);

// ───────── 3:4 竖版 B ─────────
export const Cover34B: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Img src={staticFile("img/dish_duck.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 62%", filter: GRADE }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,8,7,0.9) 0%, rgba(11,8,7,0.35) 30%, rgba(11,8,7,0.1) 52%, rgba(11,8,7,0.92) 82%)" }} />
    <div style={{ position: "absolute", left: 0, top: 330, width: 1080, height: 760 }}><Slash w={1080} h={760} /></div>
    <div style={{ position: "absolute", top: 64, width: "100%", textAlign: "center" }}>
      <div style={{ ...BIG, fontSize: 132 }}>
        <span style={{ backgroundImage: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textShadow: "none", filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.8))" }}>中餐</span>申遗成功！
      </div>
    </div>
    <div style={{ position: "absolute", top: 1116, width: "100%", textAlign: "center", ...BIG, fontSize: 138 }}>
      申的<Red>不是</Red>这道菜
    </div>
    <div style={{ position: "absolute", top: 1290, width: "100%", display: "flex", justifyContent: "center" }}>
      <GoldText size={84} font={BRUSH} glow={0.7}>那申的到底是什么？</GoldText>
    </div>
    <Grain />
  </AbsoluteFill>
);

// ───────── 4:3 横版 A ─────────
export const Cover43A: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Img src={staticFile("img/feast.jpg")} style={{ position: "absolute", right: 0, top: 0, width: 860, height: 1080, objectFit: "cover", objectPosition: "50% 70%", filter: GRADE }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(11,8,7,1) 0%, rgba(11,8,7,0.97) 44%, rgba(11,8,7,0.45) 66%, rgba(11,8,7,0.1) 100%)" }} />
    <div style={{ position: "absolute", left: 86, top: 92 }}><Kick size={28}>联合国教科文组织 · 人类非遗代表作</Kick></div>
    <div style={{ position: "absolute", left: 70, top: 150 }}>
      <GoldText size={360} font={BRUSH} glow={0.85}>中餐</GoldText>
    </div>
    <Seal id="c43a" text="申遗成功" size={160} f={60} at={0} style={{ left: 760, top: 160 }} rot={8} />
    <div style={{ position: "absolute", left: 86, top: 600, ...BIG, fontSize: 118 }}>
      申的<Red>不是</Red>一道菜
    </div>
    <div style={{ position: "absolute", left: 86, top: 790 }}>
      <Pill size={54}>14亿中国人 都是传承人</Pill>
    </div>
    <Grain />
  </AbsoluteFill>
);

// ───────── 4:3 横版 B ─────────
export const Cover43B: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 760, height: 1080, overflow: "hidden" }}>
      <Img src={staticFile("img/dish_duck.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 64%", filter: GRADE }} />
      <div style={{ position: "absolute", left: 0, top: 160, width: 760, height: 760 }}><Slash w={760} h={760} /></div>
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(11,8,7,0) 0%, rgba(11,8,7,0.1) 36%, rgba(11,8,7,0.9) 52%, rgba(11,8,7,1) 60%)" }} />
    <div style={{ position: "absolute", left: 800, top: 150, ...BIG, fontSize: 108 }}>
      <span style={{ backgroundImage: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textShadow: "none" }}>中餐</span>{"\n申遗成功！"}
    </div>
    <div style={{ position: "absolute", left: 800, top: 450, ...BIG, fontSize: 112 }}>
      申的<Red>不是</Red>{"\n这道菜"}
    </div>
    <div style={{ position: "absolute", left: 800, top: 760 }}>
      <GoldText size={70} font={BRUSH} glow={0.7}>那申的是什么？</GoldText>
    </div>
    <Grain />
  </AbsoluteFill>
);
