// Act 1 — 祝贺 → 申的不是一道菜 → 申的是什么（怎么做 / 何时吃 / 和谁吃 / 七字 / 82项）
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BEAT, C, W } from "../timeline";
import { BRUSH, SANS, SERIF, SERIF_M, LATIN } from "../fonts";
import {
  BrushReveal, Burst, Center, Clip, Dust, Flash, GoldText, Kicker, Photo, Rule, Seal, clamp, eIO, eOut, kickAt, lin, rnd, spr,
} from "../ui";

type P = { f: number; abs: number; dur: number };

// ───────────────────────── HOOK (b0–8) ─────────────────────────
export const Hook: React.FC<P> = ({ f, abs, dur }) => {
  const k = kickAt(abs);
  const s1 = spr(f, 0, { damping: 18, stiffness: 120 });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 42%, #3a1a10 0%, ${C.ink} 70%)` }}>
      <Clip src="vid/gold.mp4" style={{ mixBlendMode: "screen", opacity: 0.55 }} grade="saturate(1.1) brightness(0.9)" />
      <Burst f={f} at={-7} x={540} y={700} n={130} power={640} seed={2} />
      <Burst f={f} at={BEAT * 0.5} x={250} y={420} n={70} power={360} seed={5} life={36} />
      <Burst f={f} at={BEAT * 4} x={830} y={380} n={80} power={420} seed={9} life={40} />
      <Burst f={f} at={BEAT * 4.5} x={200} y={1100} n={60} power={360} seed={13} life={38} />
      <Dust f={f} n={70} />
      <Center y={420}>
        <Kicker style={{ opacity: lin(f, 0, 10, 0.4, 1) }}>联合国教科文组织 · 人类非遗代表作</Kicker>
        <Rule p={lin(f, 2, 22, 0.2, 1, eOut)} w={560} style={{ marginTop: 26 }} />
      </Center>
      <Center y={510} style={{ transform: `scale(${1.14 - 0.14 * s1 + k * 0.025})` }}>
        <GoldText size={420} font={BRUSH} sheen={lin(f, BEAT * 2, BEAT * 3.4)} glow={0.5}>中餐</GoldText>
      </Center>
      <Seal id="hook" text="非遗" size={150} f={f} at={BEAT * 2} style={{ left: 820, top: 520 }} rot={8} />
      <Center y={1005} style={{ transform: `scale(${1.08 - 0.08 * s1 + k * 0.03})` }}>
        <div style={{ fontFamily: SERIF, fontSize: 132, color: C.cream, letterSpacing: "0.06em", textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>
          申遗成功了！
        </div>
      </Center>
      <Center y={1185} style={{ opacity: lin(f, 8, 20) }}>
        <div style={{ fontFamily: LATIN, fontSize: 40, letterSpacing: "0.3em", color: C.gold }}>2026 · 12 · 01</div>
      </Center>
      <Flash f={f} at={BEAT * 4} len={8} k={0.25} />
    </AbsoluteFill>
  );
};

// ───────────────────────── NOT A DISH (b8–16) ─────────────────────────
const DISHES = [
  { src: "img/dish_duck.jpg", name: "烤鸭" },
  { src: "img/dish_xlb.jpg", name: "小笼包" },
  { src: "img/dish_hotpot.jpg", name: "火锅" },
];
const Slash: React.FC<{ p: number }> = ({ p }) => {
  const a = clamp(p * 2);
  const b = clamp(p * 2 - 1);
  return (
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="inkedge">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="22" />
        </filter>
      </defs>
      <path d="M 170 520 C 420 800, 650 1050, 920 1380" stroke={C.cinnabar} strokeWidth={64} strokeLinecap="round" fill="none"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} filter="url(#inkedge)" opacity={0.95} />
      <path d="M 900 540 C 700 800, 420 1080, 160 1360" stroke={C.cinnabar} strokeWidth={56} strokeLinecap="round" fill="none"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - b} filter="url(#inkedge)" opacity={0.95} />
    </svg>
  );
};
export const NotDish: React.FC<P> = ({ f }) => {
  const slot = Math.min(2, Math.floor(f / (BEAT * 2)));
  const lf = f - slot * BEAT * 2;
  const quest = f >= BEAT * 6;
  const d = DISHES[slot];
  const slashP = lin(lf, BEAT, BEAT + 7);
  const whip = lin(lf, 0, 5, 1, 0, eOut);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {!quest && (
        <AbsoluteFill style={{ transform: `translateY(${whip * 140}px)`, filter: `blur(${whip * 14}px)` }}>
          <Photo src={d.src} f={lf} dur={BEAT * 2} zoom={[1.2, 1.06]}
            grade={`contrast(1.08) saturate(${1.08 - slashP * 0.7}) sepia(0.12) brightness(${0.92 - slashP * 0.35})`} />
          <Slash p={slashP} />
          <Center y={1060}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
              <span style={{ fontFamily: SERIF_M, fontSize: 64, color: C.dim }}>不是</span>
              <span style={{ fontFamily: SERIF, fontSize: 150, color: C.cream }}>{d.name}</span>
            </div>
          </Center>
          <div style={{ position: "absolute", left: 70, top: 180, fontFamily: LATIN, fontSize: 44, color: C.gold, letterSpacing: "0.2em" }}>
            {`0${slot + 1} / 03`}
          </div>
        </AbsoluteFill>
      )}
      {quest && (
        <AbsoluteFill>
          <AbsoluteFill style={{ opacity: 0.22 }}>
            <Photo src="img/dish_mapo.jpg" f={f} dur={BEAT * 8} zoom={[1.3, 1.36]} grade="blur(18px) brightness(0.6) saturate(0.6)" />
          </AbsoluteFill>
          <Center y={700} style={{ opacity: lin(f, BEAT * 6, BEAT * 6 + 4) }}>
            <div style={{ fontFamily: SERIF_M, fontSize: 84, color: C.cream, letterSpacing: "0.1em" }}>那申的，</div>
          </Center>
          <Center y={830} style={{ transform: `scale(${1.25 - 0.25 * spr(f, BEAT * 6.5)})`, opacity: lin(f, BEAT * 6.5, BEAT * 6.5 + 3) }}>
            <GoldText size={180} font={BRUSH} glow={0.55}>到底是什么？</GoldText>
          </Center>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── THE NAME (b16–24) — 立轴展开 ─────────────────────────
export const Name: React.FC<P> = ({ f, abs, dur }) => {
  const open = lin(f, 0, BEAT * 1.5, 0, 1, eOut);
  const H0 = 980;
  const CY = 750;
  const h = 40 + (H0 - 40) * open;
  const k = kickAt(abs);
  const lines = ["中国人关于食物", "烹饪及享用的", "知识和实践"];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: 0.5, transform: `scale(${1.04 + k * 0.02})` }}>
        <Clip src="vid/brush.mp4" grade="contrast(1.1) sepia(0.4) brightness(0.42) blur(3px)" />
      </AbsoluteFill>
      <Dust f={f} n={40} opacity={0.5} />
      <Center y={170} style={{ opacity: lin(f, 4, 14) }}>
        <Kicker>申 报 项 目 名 称</Kicker>
      </Center>
      {/* scroll */}
      <div style={{ position: "absolute", left: (W - 760) / 2, top: CY - h / 2, width: 760, height: h, overflow: "hidden",
        boxShadow: "0 30px 120px rgba(0,0,0,0.75)", transform: `scale(${1 + k * 0.008})` }}>
        <Img src={staticFile("paper.jpg")} style={{ position: "absolute", width: 760, height: H0, top: (h - H0) / 2, objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 80px rgba(120,80,30,0.35)" }} />
        <div style={{ position: "absolute", left: 0, width: 760, top: (h - H0) / 2, height: H0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <BrushReveal p={lin(f, BEAT * 0.8, BEAT * 2.2)} dir="y" style={{ marginTop: 70 }}>
            <div style={{ fontFamily: BRUSH, fontSize: 300, color: "#1b120c", lineHeight: 1 }}>中餐</div>
          </BrushReveal>
          <div style={{ width: 360 * lin(f, BEAT * 2, BEAT * 2.6), height: 4, background: C.cinnabar, margin: "40px 0 50px" }} />
          {lines.map((t, i) => (
            <BrushReveal key={i} p={lin(f, BEAT * (2 + i), BEAT * (2 + i) + 9)}>
              <div style={{ fontFamily: SERIF_M, fontSize: 68, color: "#2a1d14", letterSpacing: "0.12em", lineHeight: 1.6 }}>{t}</div>
            </BrushReveal>
          ))}
        </div>
        <Seal id="name" text="人类非遗" size={150} f={f} at={BEAT * 5} style={{ left: 575, top: (h - H0) / 2 + 790 }} rot={-4} />
      </div>
      {/* gold rods */}
      {[-1, 1].map((sgn) => (
        <div key={sgn} style={{ position: "absolute", left: (W - 840) / 2, width: 840, height: 26, top: CY + (sgn * h) / 2 - 13, borderRadius: 13,
          background: `linear-gradient(180deg, ${C.goldHi}, ${C.gold} 45%, ${C.goldLo})`, boxShadow: "0 6px 24px rgba(0,0,0,0.6)" }} />
      ))}
    </AbsoluteFill>
  );
};

// ───────────────────────── 章节标 ─────────────────────────
const Chapter: React.FC<{ n: string; t: string; f: number }> = ({ n, t, f }) => (
  <div style={{ position: "absolute", left: 70, top: 150, display: "flex", alignItems: "center", gap: 22, opacity: lin(f, 0, 6), transform: `translateX(${lin(f, 0, 10, -30, 0, eOut)}px)` }}>
    <div style={{ width: 76, height: 76, border: `2px solid ${C.gold}`, borderRadius: 38, display: "grid", placeItems: "center", fontFamily: BRUSH, fontSize: 46, color: C.gold }}>{n}</div>
    <div style={{ fontFamily: SERIF_M, fontSize: 52, color: C.cream, letterSpacing: "0.16em", textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>{t}</div>
  </div>
);

// ───────────────────────── HOW (b24–28) 刀工 / 火候 ─────────────────────────
export const How: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const wipe = lin(f, BEAT * 2 - 2, BEAT * 2 + 6, 0, 1, eOut);
  const s1 = spr(f, 0, { damping: 10, stiffness: 220 });
  const s2 = spr(f, BEAT * 2, { damping: 10, stiffness: 220 });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + k * 0.02})` }}>
        <Clip src="vid/knife.mp4" />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(${100 - wipe * 260}% 0, 100% 0, 100% 100%, ${100 - wipe * 260 + 60}% 100%)` }}>
        <AbsoluteFill style={{ transform: `scale(${1.08 + k * 0.025})` }}>
          <Clip src="vid/wok.mp4" />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,5,4,0.55) 0%, transparent 30%, transparent 62%, rgba(8,5,4,0.75) 100%)" }} />
      <Chapter n="壹" t="怎么做" f={f} />
      <div style={{ position: "absolute", left: 70, top: 300, transform: `scale(${1.6 - 0.6 * s1})`, transformOrigin: "left top", opacity: f < BEAT * 2 ? 1 : 0.0 }}>
        <GoldText size={300} font={BRUSH} glow={0.6}>刀工</GoldText>
      </div>
      <div style={{ position: "absolute", right: 70, top: 300, transform: `scale(${1.6 - 0.6 * s2})`, transformOrigin: "right top", opacity: f < BEAT * 2 ? 0 : 1 }}>
        <GoldText size={300} font={BRUSH} glow={0.6}>火候</GoldText>
      </div>
      <Flash f={f} at={BEAT * 2} len={6} k={0.35} color="#ffb36b" />
    </AbsoluteFill>
  );
};

// ───────────────────────── WHEN (b28–32) 二十四节气 ─────────────────────────
const TERMS = "立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒".split(" ");
export const When: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const inP = lin(f, 0, 14, 0, 1, eOut);
  const rot = -20 + f * 0.35 + (1 - inP) * -40;
  const cx = 540, cy = 860, R = 430;
  const hi = Math.floor(f / BEAT); // 0..3 → 立春/立夏/立秋/立冬
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #24140c, ${C.ink} 65%)` }}>
      <div style={{ position: "absolute", left: cx - 330, top: cy - 330, width: 660, height: 660, borderRadius: 330, overflow: "hidden",
        transform: `scale(${(0.8 + 0.2 * inP) * (1 + k * 0.02)})`, boxShadow: `0 0 0 3px ${C.goldLo}, 0 0 90px rgba(227,184,103,0.25)` }}>
        <Photo src="img/h_zongzi.jpg" f={f} dur={BEAT * 4} zoom={[1.15, 1.3]} grade="contrast(1.08) sepia(0.15) brightness(0.62)" />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `rotate(${rot}deg)`, transformOrigin: `${cx}px ${cy}px`, opacity: inP }}>
        {TERMS.map((t, i) => {
          const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
          const on = i % 6 === 0 && i / 6 === hi;
          const was = i % 6 === 0 && i / 6 < hi;
          return (
            <div key={i} style={{ position: "absolute", left: cx + Math.cos(a) * R - 60, top: cy + Math.sin(a) * R - 24, width: 120, textAlign: "center",
              transform: `rotate(${(a * 180) / Math.PI + 90}deg) scale(${on ? 1.5 : 1})`, fontFamily: SERIF_M, fontSize: 36,
              color: on ? C.cinnabarHi : was ? C.gold : "rgba(227,184,103,0.55)", textShadow: on ? "0 0 20px rgba(224,73,60,0.7)" : undefined }}>
              {t}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: cx - R - 52, top: cy - R - 52, width: (R + 52) * 2, height: (R + 52) * 2, borderRadius: "50%",
        border: `1.5px solid rgba(227,184,103,${0.45 * inP})` }} />
      <Center y={cy - 150} style={{ transform: `scale(${1.3 - 0.3 * spr(f, 4)})`, opacity: lin(f, 4, 9) }}>
        <GoldText size={150} font={BRUSH} glow={0.7} style={{ textAlign: "center", lineHeight: 1.02 }}>{"不时\n不食"}</GoldText>
      </Center>
      <Chapter n="贰" t="何时吃" f={f} />
    </AbsoluteFill>
  );
};

// ───────────────────────── WHOM (b32–36) 团圆 ─────────────────────────
export const Whom: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const inP = lin(f, 0, 16, 0, 1, eOut);
  const words = ["一双筷子", "一张圆桌", "一家人"];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #2b120c, ${C.ink} 68%)` }}>
      <div style={{ position: "absolute", left: 540 - 470, top: 820 - 470, width: 940, height: 940, borderRadius: 470, overflow: "hidden",
        transform: `scale(${(0.86 + 0.14 * inP) * (1 + k * 0.018)}) rotate(${-14 + f * 0.32}deg)`, boxShadow: `0 0 0 4px ${C.goldLo}, 0 30px 120px rgba(0,0,0,0.8)` }}>
        <Photo src="img/reunion.jpg" f={f} dur={BEAT * 4} zoom={[1.08, 1.12]} />
      </div>
      <Chapter n="叁" t="和谁吃" f={f} />
      {words.map((w, i) => {
        const at = i * BEAT;
        const s = spr(f, at, { damping: 12, stiffness: 200 });
        const ang = [160, 20, -90][i] * (Math.PI / 180);
        const x = 540 + Math.cos(ang) * 330, y = 820 + Math.sin(ang) * 470;
        return (
          <div key={i} style={{ position: "absolute", left: x - 200, top: y - 60, width: 400, textAlign: "center", opacity: clamp(s * 1.5),
            transform: `scale(${1.5 - 0.5 * s})` }}>
            <span style={{ fontFamily: SERIF, fontSize: i === 2 ? 92 : 70, color: i === 2 ? C.goldHi : C.cream, padding: "8px 26px",
              background: "rgba(11,8,7,0.72)", border: `1.5px solid ${C.goldLo}`, borderRadius: 60 }}>{w}</span>
          </div>
        );
      })}
      <Center y={1080} style={{ opacity: lin(f, BEAT * 3, BEAT * 3 + 5), transform: `scale(${1.3 - 0.3 * spr(f, BEAT * 3)})` }}>
        <GoldText size={170} font={BRUSH} glow={0.6}>团圆</GoldText>
      </Center>
    </AbsoluteFill>
  );
};

// ───────────────────────── SEVEN (b36–43) 色香味形器意养 ─────────────────────────
const SEVEN = "色香味形器意养".split("");
export const Seven: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const cur = Math.min(6, Math.floor(f / BEAT));
  const all = f >= BEAT * 6.5;
  // layout: 竖排 column of 7, centered
  const top = 250, step = 128;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: 0.38, transform: `scale(${1.1 + k * 0.03})` }}>
        <Photo src="img/dish_xlb.jpg" f={f} dur={BEAT * 7} zoom={[1.2, 1.3]} grade="blur(10px) brightness(0.55) sepia(0.3)" />
      </AbsoluteFill>
      {/* light shaft behind current */}
      <div style={{ position: "absolute", left: 540 - 300, top: top + cur * step - 300 + 60, width: 600, height: 600, borderRadius: 300,
        background: "radial-gradient(circle, rgba(251,231,176,0.35), transparent 65%)", opacity: all ? 0 : 0.5 + k * 0.5 }} />
      {SEVEN.map((c, i) => {
        const at = i * BEAT;
        if (f < at) return null;
        const s = spr(f, at, { damping: 12, stiffness: 240 });
        const isCur = i === cur && !all;
        const sc = 3.2 - 2.2 * s;
        return (
          <div key={i} style={{ position: "absolute", left: 540 - 80, top: top + i * step, width: 160, height: 128, display: "grid", placeItems: "center",
            transform: `scale(${sc})`, opacity: clamp(s * 2) }}>
            {isCur || all ? (
              <GoldText size={118} font={SERIF} glow={0.8} sheen={all ? lin(f, BEAT * 6.5 + i * 1.5, BEAT * 6.5 + i * 1.5 + 14) : -1}>{c}</GoldText>
            ) : (
              <div style={{ fontFamily: SERIF, fontSize: 118, color: "rgba(246,237,220,0.42)", lineHeight: 1.08 }}>{c}</div>
            )}
          </div>
        );
      })}
      {SEVEN.map((_, i) => <Burst key={i} f={f} at={i * BEAT} x={540} y={top + i * step + 64} n={36} power={260} seed={i * 4 + 1} life={20} />)}
      <div style={{ position: "absolute", left: 150, top: 300, opacity: lin(f, 6, 14) }}>
        <div style={{ fontFamily: BRUSH, fontSize: 64, color: C.gold, writingMode: "vertical-rl", letterSpacing: "0.2em" }}>七字讲究</div>
      </div>
      <div style={{ position: "absolute", right: 150, top: 700, opacity: lin(f, BEAT * 6.5, BEAT * 6.5 + 8) }}>
        <div style={{ fontFamily: SERIF_M, fontSize: 40, color: C.dim, writingMode: "vertical-rl", letterSpacing: "0.3em" }}>天人相应 · 食治养生</div>
      </div>
      <Flash f={f} at={BEAT * 6.5} len={8} k={0.25} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 82 ITEMS (b43–48) ─────────────────────────
const TAGS = ["烹饪技艺", "万年稻作", "查干湖冬捕", "开洋节", "筷子使用", "节令食俗", "人生仪礼", "年夜饭"];
export const Items: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const n = Math.round(82 * lin(f, 0, BEAT * 1.6, 0, 1, eOut));
  const slam = spr(f, BEAT * 2, { damping: 9, stiffness: 260 });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 42%, #2a160d, ${C.ink} 70%)` }}>
      <Dust f={f} n={50} opacity={0.6} />
      {/* orbit ring of chips (3D-ish ellipse) */}
      {TAGS.map((t, i) => {
        const at = 4 + i * 4;
        if (f < at) return null;
        const a = (i / TAGS.length) * Math.PI * 2 + f * 0.018;
        const z = Math.sin(a);
        const x = 540 + Math.cos(a) * 440;
        const y = 720 + z * 320;
        const sc = 0.72 + 0.32 * (z + 1) / 2;
        const p = spr(f, at);
        return (
          <div key={t} style={{ position: "absolute", left: x - 160, top: y - 36, width: 320, textAlign: "center", zIndex: z > 0 ? 3 : 1,
            transform: `scale(${sc * p})`, opacity: (0.45 + 0.55 * (z + 1) / 2) * p }}>
            <span style={{ fontFamily: SERIF_M, fontSize: 42, color: C.cream, padding: "10px 26px", borderRadius: 40, background: "rgba(22,16,12,0.85)",
              border: `1.5px solid ${C.goldLo}` }}>{t}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, width: W, top: 520, display: "flex", justifyContent: "center", alignItems: "flex-end", zIndex: 2,
        transform: `scale(${1 + k * 0.03 + (1 - slam) * 0.25})` }}>
        <GoldText size={400} font={SERIF} glow={0.7} sheen={lin(f, BEAT * 2, BEAT * 3)} style={{ fontVariantNumeric: "tabular-nums" }}>{String(n)}</GoldText>
        <div style={{ fontFamily: SERIF, fontSize: 84, color: C.cream, marginBottom: 70, marginLeft: 10 }}>项</div>
      </div>
      <Center y={1130} style={{ zIndex: 4, opacity: lin(f, BEAT * 2, BEAT * 2 + 6) }}>
        <div style={{ fontFamily: SERIF_M, fontSize: 56, color: C.cream, letterSpacing: "0.18em" }}>子项，不是一张菜谱</div>
      </Center>
      <Seal id="items" text="活态" size={120} f={f} at={BEAT * 2} style={{ left: 850, top: 930, zIndex: 5 }} rot={10} />
    </AbsoluteFill>
  );
};
