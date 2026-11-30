import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { S01Hook } from "./S01_Hook";
import { C, SANS, MONO, W, CanvasLayer, Mono, prog, ease, seeded, Grid, kickPulse } from "../lib/core";

// 6–26 s. Five 4-second screens, one per insomnia behaviour, in the order a
// real sleepless night goes: adjust the body → mind starts replaying → first
// look at the clock → try a fix → give up and pick up the phone.
// Shared chrome: a big night-log timestamp; the "剩余睡眠" readout only
// appears from the clock screen on (you don't know the time until you look).

const pad2 = (n: number) => String(n).padStart(2, "0");

const NightFrame: React.FC<{
  time: string;
  label: string;
  remain?: string;
  remainAt?: number;
  children: React.ReactNode;
}> = ({ time, label, remain, remainAt = 0, children }) => {
  const f = useCurrentFrame();
  const inP = prog(f, 0, 8, ease.out);
  const r = prog(f, remainAt, remainAt + 8, ease.out);
  return (
    <AbsoluteFill style={{ background: "#04060C" }}>
      <Grid opacity={0.35} />
      <div style={{ position: "absolute", left: 80, top: 190, opacity: inP }}>
        <Mono style={{ fontSize: 22, color: C.grey, letterSpacing: 4 }}>{"● 夜间记录"}</Mono>
        <div style={{ fontFamily: MONO, fontSize: 88, fontWeight: 700, color: C.white, letterSpacing: 2, lineHeight: 1.1 }}>{time}</div>
      </div>
      {remain && (
        <div style={{ position: "absolute", right: 150, top: 205, textAlign: "right", opacity: r, transform: `translateY(${(1 - r) * 16}px)` }}>
          <div style={{ fontFamily: SANS, fontSize: 26, color: C.grey, letterSpacing: 4 }}>剩余睡眠</div>
          <div style={{ fontFamily: MONO, fontSize: 52, fontWeight: 700, color: C.amber, textShadow: "0 0 20px rgba(255,176,32,0.4)" }}>{remain}</div>
        </div>
      )}
      <div style={{ position: "absolute", top: 360, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 104, color: C.white, letterSpacing: 10, opacity: inP, transform: `translateY(${(1 - inP) * 30}px)` }}>
        {label}
      </div>
      <AbsoluteFill style={{ opacity: inP, transform: `translateY(${(1 - inP) * 40}px)` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 6–8 s. Meme freeze-frame: "接下来的你 be like：" (no voice, record scratch) ──
export const SBelike: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const jolt = Math.max(0, 1 - f / 6);
  const t1 = prog(f, 2, 8, ease.back);
  const t2 = prog(f, 12, 18, ease.back);
  const meme: React.CSSProperties = {
    position: "absolute",
    width: W,
    textAlign: "center",
    fontFamily: `Impact, "Haettenschweiler", ${SANS}`,
    fontWeight: 900,
    color: "#fff",
    WebkitTextStroke: "8px #000",
    paintOrder: "stroke fill",
    textShadow: "0 6px 0 #000",
    letterSpacing: 4,
  };
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {/* the hook's last moment, frozen like a meme screenshot */}
      <AbsoluteFill style={{ transform: `scale(${1.08 + 0.04 * jolt}) rotate(${-1.5 + 3 * jolt * (f % 2 ? 1 : -1)}deg)`, filter: "grayscale(0.9) contrast(1.2) brightness(0.4) blur(2px)" }}>
        <Freeze frame={150}>
          <S01Hook at={0} />
        </Freeze>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.75) 100%)" }} />
      <div style={{ ...meme, top: 230, fontSize: 150, transform: `scale(${1.6 - 0.6 * t1})`, opacity: t1 }}>接下来的你</div>
      <div style={{ ...meme, top: 1080, fontSize: 170, transform: `scale(${1.6 - 0.6 * t2})`, opacity: t2 }}>be like：</div>
      <AbsoluteFill style={{ background: "#fff", opacity: jolt * 0.5 }} />
    </AbsoluteFill>
  );
};

// ── B1 00:30 十二点半，翻到被子拧成了麻花 ──
// Top-down bed. Every turn on the beat twists the blanket one more round —
// it narrows, gains twist stripes, and finally becomes a braided 麻花 rope
// wrapped around the sleeper.
const TURNS = [12, 36, 60, 84];
export const SB1Pillow: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  let tw = 0; // continuous twist count 0..4
  TURNS.forEach((t0) => (tw += prog(f, t0, t0 + 10, ease.back)));
  const n = TURNS.filter((t0) => f >= t0 + 5).length;
  const dir = n % 2 ? 1 : -1;
  const lastTurn = [...TURNS].reverse().find((t0) => f >= t0) ?? -99;
  const jolt = f >= lastTurn && f < lastTurn + 10 ? Math.sin(((f - lastTurn) / 10) * Math.PI) : 0;
  const CX = 540, TOP = 790, BOT = 1240;
  const bw = Math.max(170, 560 - 100 * tw); // blanket width shrinks as it twists
  const braid = prog(f, 86, 100, ease.out); // final 麻花 look
  const tilt = dir * 8 * jolt + dir * 2 * Math.min(1, tw);
  const stripes = Math.round(tw * 3);
  return (
    <NightFrame time="00:30" label="翻来覆去">
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* bed + pillow (top-down) */}
        <rect x={220} y={560} width={640} height={720} rx={30} fill="#0B1220" stroke="rgba(234,246,255,0.35)" strokeWidth={4} />
        <rect x={330} y={585} width={420} height={110} rx={50} fill="#16203A" stroke="rgba(234,246,255,0.55)" strokeWidth={4} />
        {/* head turning on each roll */}
        <g transform={`translate(${CX + dir * 18 * Math.min(1, tw)}, 700) rotate(${tilt * 3})`}>
          <circle r={58} fill="#0A0F1A" stroke={C.white} strokeWidth={5} />
          <path d="M -40 -30 Q 0 -70 40 -30" stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
        {/* the blanket */}
        <g transform={`rotate(${tilt}, ${CX}, ${(TOP + BOT) / 2})`}>
          <rect x={CX - bw / 2} y={TOP} width={bw} height={BOT - TOP} rx={Math.min(60, bw / 2)} fill="#22304A" stroke={C.white} strokeWidth={5} opacity={1 - braid * 0.9} />
          {Array.from({ length: stripes }).map((_, i) => {
            const y = TOP + 40 + ((BOT - TOP - 80) * (i + 0.5)) / Math.max(1, stripes);
            return <line key={i} x1={CX - bw / 2 + 8} y1={y - 30} x2={CX + bw / 2 - 8} y2={y + 30} stroke="rgba(234,246,255,0.55)" strokeWidth={4} opacity={1 - braid} />;
          })}
          {/* braided rope */}
          {braid > 0 &&
            Array.from({ length: 9 }).map((_, i) => {
              const y = TOP + 30 + i * 50;
              const side = i % 2 ? 1 : -1;
              return (
                <ellipse key={i} cx={CX + side * 26} cy={y} rx={62} ry={34} transform={`rotate(${side * 28}, ${CX + side * 26}, ${y})`} fill="#2A3A5A" stroke={C.amber} strokeWidth={5} opacity={braid} />
              );
            })}
        </g>
        {/* feet poking out once it's a rope */}
        {braid > 0 && (
          <g opacity={braid}>
            <ellipse cx={CX - 34} cy={BOT + 6} rx={22} ry={30} fill="#0A0F1A" stroke={C.white} strokeWidth={4} />
            <ellipse cx={CX + 34} cy={BOT + 6} rx={22} ry={30} fill="#0A0F1A" stroke={C.white} strokeWidth={4} />
          </g>
        )}
      </svg>
      {/* motion marks on each turn */}
      {jolt > 0 && (
        <div style={{ position: "absolute", top: 940, left: dir > 0 ? 880 : 110, fontFamily: SANS, fontSize: 70, fontWeight: 900, color: C.white, opacity: jolt }}>
          {dir > 0 ? "⟳" : "⟲"}
        </div>
      )}
      <div style={{ position: "absolute", top: 1300, width: W, textAlign: "center", fontFamily: SANS, fontSize: 40, color: C.white }}>
        翻身 <span style={{ fontFamily: MONO, color: C.amber, fontSize: 56 }}>×{21 + n}</span>
        <span style={{ marginLeft: 36 }}>被子拧了</span> <span style={{ fontFamily: MONO, color: C.amber, fontSize: 56 }}>{n}</span> 圈
      </div>
    </NightFrame>
  );
};

// ── B2 01:15 脑子开始复盘白天说错的那句话 ──
// A closed-eye profile; rumination bubbles pop out of the head faster and
// faster and pile up until they crowd the screen.
const THOUGHTS: { t: string; x: number; y: number; at: number; hot?: boolean }[] = [
  { t: "那句话是不是说错了？", x: 260, y: 880, at: 6 },
  { t: "他是不是不高兴了？", x: 90, y: 760, at: 34 },
  { t: "我当时应该说……", x: 520, y: 700, at: 56 },
  { t: "大家会怎么想我", x: 120, y: 610, at: 74 },
  { t: "完了，明天怎么见他", x: 470, y: 560, at: 88, hot: true },
  { t: "要不发个消息解释一下？", x: 80, y: 500, at: 100 },
  { t: "算了，越解释越乱", x: 380, y: 820, at: 110, hot: true },
];
export const SB2Replay: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const shown = THOUGHTS.filter((b) => f >= b.at).length;
  return (
    <NightFrame time="01:15" label="脑内回放">
      {/* the sleeper: face on a pillow, eyes closed, blanket up to the chin */}
      <svg width={400} height={270} style={{ position: "absolute", left: (W - 400) / 2, top: 1010 }} viewBox="0 0 400 270">
        <rect x={20} y={60} width={360} height={170} rx={60} stroke="rgba(234,246,255,0.35)" strokeWidth={4} fill="rgba(234,246,255,0.04)" />
        <circle cx={200} cy={135} r={82} stroke={C.white} strokeWidth={5} fill="#0A0F1A" />
        <path d="M 120 118 Q 132 50 200 52 Q 268 50 280 118 Q 250 88 200 90 Q 150 88 120 118 Z" fill={C.white} opacity={0.85} />
        <path d="M 160 142 Q 172 152 184 142" stroke={C.white} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 216 142 Q 228 152 240 142" stroke={C.white} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 188 180 Q 200 173 212 180" stroke={C.white} strokeWidth={4} fill="none" strokeLinecap="round" />
        <rect x={0} y={200} width={400} height={70} rx={20} fill="#0D1424" stroke="rgba(234,246,255,0.35)" strokeWidth={4} />
      </svg>
      {/* small trail bubbles rising from the head */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", left: 560 + i * 22, top: 1000 - i * 40, width: 16 + i * 10, height: 16 + i * 10, borderRadius: "50%", border: `3px solid ${C.white}`, opacity: prog(f, 2 + i * 2, 6 + i * 2) }} />
      ))}
      {THOUGHTS.map((b, i) => {
        if (f < b.at) return null;
        const p = prog(f, b.at, b.at + 6, ease.back);
        const age = shown - 1 - i; // newer = 0
        const dim = Math.max(0.45, 1 - age * 0.16);
        return (
          <div
            key={b.t}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y,
              padding: "20px 30px",
              borderRadius: 40,
              background: b.hot ? "#2A0C16" : "#111826",
              border: `3px solid ${b.hot ? C.red : C.white}`,
              fontFamily: SANS,
              fontSize: 46,
              fontWeight: 700,
              color: b.hot ? C.red : C.white,
              whiteSpace: "nowrap",
              opacity: p * dim,
              transform: `scale(${(0.4 + 0.6 * p) * (1 - age * 0.03)})`,
              transformOrigin: "left bottom",
              boxShadow: b.hot ? `0 0 24px ${C.redDim}` : "none",
            }}
          >
            {b.t}
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 110, top: 1180, textAlign: "right", fontFamily: SANS, fontSize: 36, color: C.white }}>
        复盘 <span style={{ fontFamily: MONO, color: C.red, fontSize: 56 }}>×{9 + Math.floor(f / 10)}</span>
      </div>
    </NightFrame>
  );
};

// ── B3 02:00 看一眼时间，算还能睡几个小时 ──
export const SB3Clock: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const l2 = prog(f, 15, 22, ease.out);
  const res = prog(f, 30, 36, ease.back);
  const tickMin = Math.max(0, Math.floor((f - 60) / 8));
  const remainMin = 300 - tickMin;
  const resText = tickMin === 0 ? "5小时" : `${Math.floor(remainMin / 60)}小时${pad2(remainMin % 60)}分`;
  const red = tickMin > 0;
  const row: React.CSSProperties = { fontFamily: MONO, fontWeight: 700, fontSize: 130, color: C.white, textAlign: "right", lineHeight: 1.15 };
  return (
    <NightFrame time="02:00" label="算时间" remain={`${Math.floor(remainMin / 60)}h${pad2(remainMin % 60)}m`} remainAt={60}>
      <div style={{ position: "absolute", left: 160, right: 160, top: 560 }}>
        <div style={row}>07:00</div>
        <div style={{ ...row, opacity: l2, color: C.grey }}>− 02:00</div>
        <div style={{ height: 6, background: C.white, margin: "18px 0 24px", transform: `scaleX(${l2})`, transformOrigin: "right" }} />
        <div style={{ textAlign: "right", fontFamily: SANS, fontWeight: 900, fontSize: 140, color: red ? C.red : C.amber, opacity: res, transform: `scale(${1.4 - 0.4 * res})`, transformOrigin: "right center", textShadow: `0 0 40px ${red ? C.redDim : "rgba(255,176,32,0.4)"}` }}>
          = {resText}
        </div>
      </div>
      <div style={{ position: "absolute", top: 1240, width: W, textAlign: "center", fontFamily: SANS, fontSize: 38, color: C.grey, opacity: prog(f, 70, 80) }}>
        越算，越少
      </div>
    </NightFrame>
  );
};

// ── B4 03:00 助眠音乐，反而听得更清楚 ──
export const SB4Music: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const sharp = prog(f, 10, 110, ease.in);
  const clarity = Math.round(58 + 39 * sharp);
  const draw = (ctx: CanvasRenderingContext2D, lf: number) => {
    const N = 40, x0 = 120, x1 = W - 120, base = 1180, bw = (x1 - x0) / N;
    const k = kickPulse(lf + at);
    for (let i = 0; i < N; i++) {
      const soft = 0.25 + 0.15 * Math.sin(i * 0.35 + lf * 0.08);
      const spiky = seeded(`sp${i}-${Math.floor(lf / 2)}`) * (0.4 + 0.6 * Math.abs(Math.sin(i * 1.7)));
      const h = (soft * (1 - sharp) + spiky * sharp) * 300 + 10 + k * 20 * sharp;
      const c = Math.round(120 + 135 * sharp);
      ctx.fillStyle = `rgba(${Math.round(57 + (234 - 57) * sharp)},${Math.round(243 + (246 - 243) * sharp)},${c + 0},${0.55 + 0.45 * sharp})`;
      ctx.shadowColor = sharp > 0.5 ? "#fff" : C.cyan;
      ctx.shadowBlur = 8 + 14 * sharp;
      ctx.fillRect(x0 + i * bw + 3, base - h, bw - 6, h);
    }
  };
  return (
    <NightFrame time="03:00" label="助眠音乐" remain="4h00m" remainAt={0}>
      <div style={{ position: "absolute", left: 140, right: 140, top: 560, height: 170, border: "2px solid rgba(234,246,255,0.2)", background: "rgba(8,12,22,0.9)", display: "flex", alignItems: "center", gap: 30, padding: "0 36px", boxSizing: "border-box" }}>
        <div style={{ width: 0, height: 0, borderTop: "28px solid transparent", borderBottom: "28px solid transparent", borderLeft: `44px solid ${C.cyan}` }} />
        <div>
          <div style={{ fontFamily: SANS, fontSize: 46, fontWeight: 800, color: C.white }}>雨声 · 深度助眠</div>
          <Mono style={{ fontSize: 22, color: C.grey, marginTop: 6 }}>{"8 小时循环播放中"}</Mono>
        </div>
      </div>
      <CanvasLayer draw={draw} />
      <div style={{ position: "absolute", top: 1240, width: W, textAlign: "center", fontFamily: SANS, fontSize: 40, color: C.white }}>
        听觉清晰度 <span style={{ fontFamily: MONO, color: sharp > 0.5 ? C.red : C.cyan, fontSize: 52 }}>{clarity}%</span> ↑
      </div>
    </NightFrame>
  );
};

// ── B5 04:00 刷手机，越刷越精神 ──
const CARD_COLORS = ["#2A3BFF", "#FF2D55", "#FFB020", "#39F3FF", "#9B1D64", "#3DDC84"];
export const SB5Phone: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const SW = 14; // a swipe every 14 frames
  const n = Math.floor(f / SW);
  const local = (f % SW) / SW;
  const slide = ease.out(Math.min(1, local / 0.45));
  const awake = prog(f, 4, 108, (x) => x);
  const glow = 0.15 + 0.6 * awake;
  const PX = 300, PY = 540, PW = 480, PH = 700;
  return (
    <NightFrame time="04:00" label="刷到困为止" remain="3h00m" remainAt={0}>
      {/* the glow of the screen lighting up the dark */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(220,235,255,${glow * 0.35}) 0%, transparent 55%)` }} />
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 54, border: `5px solid ${C.white}`, overflow: "hidden", background: "#0A0F1A", boxShadow: `0 0 ${60 + 140 * glow}px rgba(220,235,255,${glow})` }}>
        {[0, 1, 2].map((j) => {
          const idx = n + j;
          const y = (j - slide) * 520 + 30;
          return (
            <div key={idx} style={{ position: "absolute", left: 24, right: 24, top: y, height: 480 }}>
              <div style={{ height: 330, borderRadius: 18, background: CARD_COLORS[idx % CARD_COLORS.length], opacity: 0.85 }} />
              <div style={{ marginTop: 22, height: 22, width: "80%", background: "rgba(234,246,255,0.5)", borderRadius: 6 }} />
              <div style={{ marginTop: 14, height: 22, width: "55%", background: "rgba(234,246,255,0.3)", borderRadius: 6 }} />
            </div>
          );
        })}
      </div>
      {/* awake meter */}
      <div style={{ position: "absolute", left: PX + PW + 70, top: PY, width: 46, height: PH, border: `3px solid ${C.red}` }}>
        <div style={{ position: "absolute", left: 5, right: 5, bottom: 5, height: (PH - 16) * awake, background: C.red, boxShadow: `0 0 30px ${C.red}` }} />
      </div>
      <div style={{ position: "absolute", left: PX + PW + 40, top: PY + PH + 14, width: 110, textAlign: "center", fontFamily: SANS, fontSize: 26, color: C.red }}>清醒度</div>
      <div style={{ position: "absolute", top: 1300, width: W, textAlign: "center", fontFamily: SANS, fontSize: 40, color: C.white }}>
        已刷 <span style={{ fontFamily: MONO, color: C.amber, fontSize: 52 }}>{45 + n}</span> 条
      </div>
    </NightFrame>
  );
};

// ── 26–32 s. Reveal: "你做了这么多，唯独没做一件事：……什么都不做。" ──
const ICONS: { label: string; svg: React.ReactNode }[] = [
  { label: "翻身", svg: <rect x={14} y={30} width={72} height={40} rx={18} fill="none" stroke="currentColor" strokeWidth={6} /> },
  { label: "回放", svg: <path d="M70 30 A28 28 0 1 0 78 58 M70 14 L70 32 L52 32" fill="none" stroke="currentColor" strokeWidth={6} /> },
  { label: "算时间", svg: <g fill="none" stroke="currentColor" strokeWidth={6}><circle cx={50} cy={50} r={34} /><path d="M50 30 L50 52 L66 60" /></g> },
  { label: "助眠音乐", svg: <path d="M38 72 A10 10 0 1 1 38 71 M48 72 L48 22 L78 16 L78 64 M78 64 A10 10 0 1 1 78 63" fill="none" stroke="currentColor" strokeWidth={6} /> },
  { label: "刷手机", svg: <rect x={30} y={10} width={40} height={80} rx={10} fill="none" stroke="currentColor" strokeWidth={6} /> },
];
const DIM = [24, 36, 48, 60, 72];
const BOX = 60;
const LIGHT = 105; // 29.5 s

export const SReveal: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const boxIn = prog(f, BOX, BOX + 10, ease.out);
  const lit = prog(f, LIGHT, LIGHT + 8, ease.out);
  return (
    <AbsoluteFill style={{ background: "#020308" }}>
      <div style={{ position: "absolute", top: 420, width: W, display: "flex", justifyContent: "center", gap: 26 }}>
        {ICONS.map((ic, i) => {
          const on = 1 - prog(f, DIM[i], DIM[i] + 6);
          const inP = prog(f, i * 3, i * 3 + 8, ease.out);
          return (
            <div key={ic.label} style={{ width: 160, textAlign: "center", opacity: inP * (0.25 + 0.75 * on), color: on > 0.5 ? C.red : C.grey, transform: `translateY(${(1 - inP) * 20}px)` }}>
              <div style={{ width: 130, height: 130, margin: "0 auto", border: `3px solid ${on > 0.5 ? C.red : "rgba(234,246,255,0.2)"}`, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on > 0.5 ? `0 0 24px ${C.redDim}` : "none" }}>
                <svg width={90} height={90} viewBox="0 0 100 100">{ic.svg}</svg>
              </div>
              <div style={{ fontFamily: SANS, fontSize: 28, marginTop: 14 }}>{ic.label}</div>
            </div>
          );
        })}
      </div>
      {/* the one thing not done */}
      <div
        style={{
          position: "absolute",
          left: 190,
          right: 190,
          top: 800,
          height: 260,
          border: `4px dashed ${lit > 0 ? C.cyan : "rgba(234,246,255,0.35)"}`,
          borderStyle: lit > 0.5 ? "solid" : "dashed",
          opacity: boxIn,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: lit > 0 ? `0 0 ${80 * lit}px rgba(57,243,255,${0.35 * lit}), inset 0 0 ${60 * lit}px rgba(57,243,255,${0.15 * lit})` : "none",
        }}
      >
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, letterSpacing: 10, color: C.white, opacity: lit, transform: `scale(${1.25 - 0.25 * lit})`, textShadow: `0 0 40px rgba(57,243,255,0.6)` }}>
          什么都不做
        </div>
        {lit === 0 && <div style={{ position: "absolute", fontFamily: MONO, fontSize: 80, color: "rgba(234,246,255,0.25)" }}>?</div>}
      </div>
    </AbsoluteFill>
  );
};
