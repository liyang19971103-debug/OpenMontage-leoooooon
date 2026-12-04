// Act 3 — 谁是传承人 → 14亿 → 包括你 → 意义 → 点赞关注评论
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BEAT, C, W } from "../timeline";
import { BRUSH, LATIN, SANS, SERIF, SERIF_M } from "../fonts";
import { BrushReveal, Burst, Center, Clip, Dust, Flash, GoldText, Kicker, Photo, Rule, Seal, clamp, eIn, eIO, eOut, kickAt, lin, rnd, spr } from "../ui";

type P = { f: number; abs: number; dur: number };
const INK = "#1d140e";

const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <Img src={staticFile("paper.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(90,60,25,0.35) 100%)" }} />
    {children}
  </AbsoluteFill>
);

// ───────────────────────── WHO (b72–80) — 宣纸竖排 ─────────────────────────
export const Who: React.FC<P> = ({ f }) => {
  const in0 = lin(f, 0, 12);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: in0 }}>
        <Paper>
          {/* columns right → left */}
          <div style={{ position: "absolute", right: 150, top: 330 }}>
            <BrushReveal p={lin(f, 4, 18)} dir="y">
              <div style={{ writingMode: "vertical-rl", fontFamily: SERIF_M, fontSize: 84, color: INK, letterSpacing: "0.2em" }}>那么，</div>
            </BrushReveal>
          </div>
          <div style={{ position: "absolute", right: 300, top: 330 }}>
            <BrushReveal p={lin(f, BEAT * 1.5, BEAT * 3)} dir="y">
              <div style={{ writingMode: "vertical-rl", fontFamily: SERIF, fontSize: 96, color: INK, letterSpacing: "0.14em" }}>中餐的非遗传承人</div>
            </BrushReveal>
          </div>
          <div style={{ position: "absolute", right: 520, top: 520 }}>
            <BrushReveal p={lin(f, BEAT * 4, BEAT * 4 + 10)} dir="y">
              <div style={{ writingMode: "vertical-rl", fontFamily: BRUSH, fontSize: 250, color: C.cinnabar, lineHeight: 1 }}>是谁</div>
            </BrushReveal>
          </div>
          <div style={{ position: "absolute", right: 560, top: 1080, fontFamily: BRUSH, fontSize: 200, color: C.cinnabar, opacity: lin(f, BEAT * 5, BEAT * 5 + 4),
            transform: `scale(${1.4 - 0.4 * spr(f, BEAT * 5)})` }}>？</div>
        </Paper>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────────────────────── FACES (b80–96) — 一叠照片 ─────────────────────────
const FACES = [
  { src: "img/h_grandma.jpg", t: "包饺子的奶奶" },
  { src: "img/h_father.jpg", t: "掂勺的爸爸" },
  { src: "img/h_kid.jpg", t: "学用筷子的孩子" },
  { src: "img/h_noodle.jpg", t: "拉面的师傅" },
  { src: "img/h_farmer.jpg", t: "种稻的农人" },
  { src: "img/h_fisher.jpg", t: "冬捕的渔民" },
  { src: "img/h_young.jpg", t: "第一次煲汤的你" },
  { src: "img/h_toast.jpg", t: "守岁的一家人" },
];
export const Faces: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const per = BEAT * 2;
  const cur = Math.min(FACES.length - 1, Math.floor(f / per));
  return (
    <AbsoluteFill>
      <Paper>
        {FACES.map((p, i) => {
          if (i > cur) return null;
          const at = i * per;
          const s = spr(f, at, { damping: 15, stiffness: 150 });
          const rot = (rnd(i * 3.3) - 0.5) * 12 * (i === cur ? s : 1);
          const ox = (rnd(i * 5.7) - 0.5) * 70, oy = (rnd(i * 9.1) - 0.5) * 50;
          const depth = cur - i;
          const size = 820;
          return (
            <div key={i} style={{ position: "absolute", left: (W - size) / 2 + ox, top: 260 + oy, width: size, height: size + 120,
              background: "#f7efdf", padding: 28, boxShadow: `0 ${18 + depth}px ${50}px rgba(60,35,15,0.35)`,
              transform: `translateY(${(1 - s) * -900}px) rotate(${rot + (1 - s) * -18}deg) scale(${i === cur ? 1 + k * 0.012 : 1 - Math.min(depth, 3) * 0.02})`,
              filter: depth > 0 ? `brightness(${1 - Math.min(depth, 4) * 0.06})` : undefined }}>
              <div style={{ position: "relative", width: size - 56, height: size - 56, overflow: "hidden" }}>
                <Photo src={p.src} f={f - at} dur={per * 2} zoom={[1.04, 1.14]} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22 }}>
                <span style={{ fontFamily: SERIF, fontSize: 58, color: INK }}>{p.t}</span>
                <span style={{ fontFamily: LATIN, fontSize: 36, color: C.cinnabar, letterSpacing: "0.1em" }}>{`0${i + 1}`}</span>
              </div>
            </div>
          );
        })}
      </Paper>
    </AbsoluteFill>
  );
};

// ───────────────────────── BUILD (b96–104) — 拉远成马赛克 ─────────────────────────
// mosaic image is 36×64 tiles, 3x resolution, displayed at 1080×1920 when scale = 1.
export const Build: React.FC<P> = ({ f, dur }) => {
  const t = clamp(f / dur);
  const sc = 4.2 - 3.2 * eIn(t); // accelerate out of the tiles
  const paperOut = lin(f, 0, 10, 1, 0);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})`, transformOrigin: "52% 33%" }}>
        <Img src={staticFile("mosaic_dim.jpg")} style={{ width: "100%", height: "100%", filter: `brightness(${0.85 + 0.5 * t})` }} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, transparent 30%, rgba(11,8,7,${0.7 - t * 0.4}) 100%)` }} />
      <AbsoluteFill style={{ opacity: paperOut }}>
        <Paper />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────────────────────── DROP (b104–116) — 14亿 ─────────────────────────
export const Drop: React.FC<P> = ({ f, abs, dur }) => {
  const k = kickAt(abs);
  const lit = lin(f, 0, 6);
  const drift = 1 + 0.035 * eIO(clamp(f / dur));
  const s2 = spr(f, BEAT * 2, { damping: 12, stiffness: 220 });
  const sweep = (f % (BEAT * 4)) / (BEAT * 4);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${drift * (1 + k * 0.012)})`, transformOrigin: "50% 40%" }}>
        <Img src={staticFile("mosaic_dim.jpg")} style={{ position: "absolute", width: "100%", height: "100%", filter: "brightness(1.15)" }} />
        <Img src={staticFile("mosaic_lit.jpg")} style={{ position: "absolute", width: "100%", height: "100%", opacity: lit, filter: `brightness(${1.1 + k * 0.25})` }} />
        <Img src={staticFile("mosaic_glow.png")} style={{ position: "absolute", width: "100%", height: "100%", opacity: lit * (0.75 + 0.25 * k), mixBlendMode: "screen" }} />
        {/* light ribbon sweep across the glyph */}
        <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${sweep * 160 - 40}%, rgba(255,240,200,0.35) ${sweep * 160 - 30}%, transparent ${sweep * 160 - 20}%)`,
          WebkitMaskImage: `url(${staticFile("mosaic_glow.png")})`, maskImage: `url(${staticFile("mosaic_glow.png")})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", mixBlendMode: "screen" }} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(11,8,7,0.92) 66%, rgba(11,8,7,0.92) 100%)" }} />
      <Center y={1060} style={{ opacity: lin(f, 4, 12), transform: `translateY(${lin(f, 4, 16, 30, 0, eOut)}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 104, color: C.cream, letterSpacing: "0.08em" }}>14亿中国人</div>
      </Center>
      {f >= BEAT * 2 - 1 && (
        <Center y={1210} style={{ transform: `scale(${1.5 - 0.5 * s2})`, opacity: clamp(s2 * 2) }}>
          <GoldText size={104} font={BRUSH} glow={0.8} sheen={lin(f, BEAT * 5, BEAT * 6.5)}>都是中餐非遗传承人</GoldText>
        </Center>
      )}
      <Seal id="drop" text="传承" size={130} f={f} at={BEAT * 4} style={{ left: 475, top: 1370 }} rot={6} />
      <Burst f={f} at={0} x={540} y={760} n={170} power={820} seed={61} life={50} />
      <Burst f={f} at={BEAT * 2} x={540} y={1250} n={70} power={420} seed={71} life={36} />
      <Flash f={f} at={0} len={12} k={0.85} />
      <Dust f={f} n={70} opacity={0.8} />
    </AbsoluteFill>
  );
};

// ───────────────────────── YOU (b116–122) ─────────────────────────
export const You: React.FC<P> = ({ f, abs, dur }) => {
  const k = kickAt(abs);
  const push = lin(f, 0, 14, 1, 3.2, eIn);
  const cross = lin(f, 8, 16);
  const s = spr(f, BEAT * 2, { damping: 9, stiffness: 260 });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 40%", opacity: 1 - cross }}>
        <Img src={staticFile("mosaic_lit.jpg")} style={{ width: "100%", height: "100%" }} />
      </div>
      <AbsoluteFill style={{ opacity: cross }}>
        <Photo src="img/chopsticks.jpg" f={f} dur={dur} zoom={[1.15, 1.05]} grade="contrast(1.1) sepia(0.15) brightness(0.7)" />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,8,7,0.6), transparent 40%, rgba(11,8,7,0.7))" }} />
      </AbsoluteFill>
      <Center y={330} style={{ opacity: lin(f, 10, 18) }}>
        <div style={{ fontFamily: SERIF_M, fontSize: 78, color: C.cream, letterSpacing: "0.12em", textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>也包括，屏幕前的</div>
      </Center>
      {f >= BEAT * 2 - 1 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 420, textAlign: "center", transform: `scale(${(2 - s) * (1 + k * 0.03)})` }}>
          <span style={{ fontFamily: BRUSH, fontSize: 380, color: C.cinnabarHi, textShadow: "0 0 60px rgba(224,73,60,0.55), 0 10px 40px rgba(0,0,0,0.8)" }}>你</span>
        </div>
      )}
      <Flash f={f} at={BEAT * 2} len={6} k={0.3} color="#ffd2c2" />
    </AbsoluteFill>
  );
};

// ───────────────────────── MEANING (b122–132) ─────────────────────────
export const Meaning: React.FC<P> = ({ f, abs, dur }) => {
  const k = kickAt(abs);
  const at1 = BEAT * 4;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ transform: `scale(${1 + k * 0.01})` }}>
        <Photo src="img/feast.jpg" f={f} dur={dur} zoom={[1.22, 1.04]} pan={[0, 80, 0, 0]} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(11,8,7,${0.25 + 0.5 * lin(f, at1 - 6, at1 + 6)}) 0%, rgba(11,8,7,0.2) 50%, rgba(11,8,7,0.75) 100%)` }} />
      <Dust f={f} n={50} opacity={0.7} />
      <Center y={300} style={{ opacity: lin(f, at1, at1 + 8) }}>
        <Kicker>以 食 为 媒 · 文 明 互 鉴</Kicker>
        <Rule p={lin(f, at1, at1 + 16, 0, 1, eOut)} w={520} style={{ marginTop: 22 }} />
      </Center>
      <div style={{ position: "absolute", left: 0, width: W, top: 420, display: "flex", justifyContent: "center" }}>
        <BrushReveal p={lin(f, at1, at1 + 12)}>
          <GoldText size={250} font={BRUSH} glow={0.7} sheen={lin(f, at1 + 30, at1 + 50)}>一桌饭</GoldText>
        </BrushReveal>
      </div>
      <Center y={720}>
        <BrushReveal p={lin(f, at1 + 10, at1 + 24)}>
          <div style={{ fontFamily: SERIF, fontSize: 92, color: C.cream, letterSpacing: "0.1em", textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>让世界读懂中国</div>
        </BrushReveal>
      </Center>
      <Seal id="meaning" text="中国味道" size={140} f={f} at={BEAT * 6} style={{ left: 850, top: 420 }} rot={-8} />
    </AbsoluteFill>
  );
};

// ───────────────────────── CTA (b132–end) ─────────────────────────
const Icon: React.FC<{ kind: "like" | "follow" | "comment" }> = ({ kind }) => (
  <svg width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {kind === "like" && <path d="M12 20.5s-7.5-4.4-9.3-9.1C1.5 8 3.6 4.5 7.1 4.5c2 0 3.4 1.1 4.9 3 1.5-1.9 2.9-3 4.9-3 3.5 0 5.6 3.5 4.4 6.9-1.8 4.7-9.3 9.1-9.3 9.1z" fill={C.ink} />}
    {kind === "follow" && (<><circle cx="9.5" cy="8" r="3.6" fill={C.ink} /><path d="M2.8 20c.6-3.6 3.4-5.8 6.7-5.8s6.1 2.2 6.7 5.8" fill={C.ink} /><path d="M19 7v6M16 10h6" strokeWidth={2.4} /></>)}
    {kind === "comment" && (<><path d="M4 5.5h16v10.5H10l-4.5 3.6V16H4z" fill={C.ink} /><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" stroke={C.gold} strokeWidth={2.6} /></>)}
  </svg>
);
export const Cta: React.FC<P> = ({ f, abs, dur }) => {
  const k = kickAt(abs);
  const items: { kind: "like" | "follow" | "comment"; t: string }[] = [
    { kind: "like", t: "点赞祝贺" },
    { kind: "follow", t: "关注我" },
    { kind: "comment", t: "评论晒菜" },
  ];
  const endAt = BEAT * 8;
  const iconsOut = lin(f, endAt - 4, endAt + 6, 1, 0);
  const fadeOut = lin(f, dur - 14, dur, 1, 0);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, #2e150d, ${C.ink} 70%)`, opacity: fadeOut }}>
      <Clip src="vid/gold.mp4" style={{ mixBlendMode: "screen", opacity: 0.35 }} />
      <Dust f={f} n={60} />
      <Center y={380} style={{ opacity: lin(f, 0, 8) * iconsOut }}>
        <GoldText size={110} font={BRUSH} glow={0.6}>你家的拿手菜是？</GoldText>
      </Center>
      <div style={{ position: "absolute", top: 720, left: 0, width: W, display: "flex", justifyContent: "center", gap: 70, opacity: iconsOut }}>
        {items.map((it, i) => {
          const at = i * BEAT;
          const s = spr(f, at, { damping: 9, stiffness: 240 });
          const breathe = 1 + k * 0.05;
          const ring = f - at;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: clamp(s * 2), transform: `scale(${(0.4 + 0.6 * s) * breathe})` }}>
              <div style={{ position: "relative", width: 210, height: 210, borderRadius: 105, display: "grid", placeItems: "center",
                background: `linear-gradient(176deg, ${C.goldHi}, ${C.gold} 55%, ${C.goldLo})`, boxShadow: "0 0 50px rgba(227,184,103,0.45)" }}>
                <Icon kind={it.kind} />
                {ring >= 0 && ring < 24 && (
                  <div style={{ position: "absolute", inset: -ring * 2.4, borderRadius: "50%", border: `3px solid ${C.goldHi}`, opacity: 1 - ring / 24 }} />
                )}
              </div>
              <div style={{ fontFamily: SERIF_M, fontSize: 48, color: C.cream, letterSpacing: "0.08em" }}>{it.t}</div>
            </div>
          );
        })}
      </div>
      {f >= endAt - 1 && (
        <AbsoluteFill>
          <Seal id="end" text="中餐非遗" size={300} f={f} at={endAt} style={{ left: 390, top: 560 }} rot={-3} />
          <Center y={940} style={{ opacity: lin(f, endAt + 6, endAt + 16) }}>
            <div style={{ fontFamily: SERIF_M, fontSize: 50, color: C.cream, letterSpacing: "0.3em" }}>十四亿传承人</div>
            <div style={{ fontFamily: LATIN, fontSize: 34, color: C.gold, letterSpacing: "0.35em", marginTop: 18 }}>2026 · 12 · 01</div>
          </Center>
          <Burst f={f} at={endAt} x={540} y={710} n={90} power={460} seed={88} life={40} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
