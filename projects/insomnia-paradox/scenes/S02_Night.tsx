import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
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

// ── B1 00:30 翻身 + 枕头翻面 (thermal top-down, after Atlas thermal-false-color) ──
const THERMAL = ["#14062E", "#9B1D64", "#FF6B1A", "#FFF6D6"];
export const SB1Pillow: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const turn1 = prog(f, 22, 40, ease.inOut);
  const turn2 = prog(f, 84, 100, ease.inOut);
  const flip = prog(f, 54, 66, ease.inOut); // pillow flip
  const rewarm = prog(f, 70, 120, (x) => x);
  const turns = 21 + (f >= 30 ? 1 : 0) + (f >= 92 ? 1 : 0);
  const pillowTemp = f < 60 ? 34.6 : 24.1 + 2.4 * rewarm;

  const draw = (ctx: CanvasRenderingContext2D) => {
    // bed
    ctx.fillStyle = THERMAL[0];
    ctx.fillRect(200, 560, 680, 740);
    ctx.strokeStyle = "rgba(234,246,255,0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(200, 560, 680, 740);
    ctx.save();
    ctx.filter = "blur(16px)";
    // pillow: hot → flipped cold → slowly re-warming
    const cold = f >= 60 ? 1 - rewarm * 0.6 : 0;
    const sy = f >= 54 && f <= 66 ? Math.abs(Math.cos(flip * Math.PI)) : 1;
    ctx.save();
    ctx.translate(540, 630);
    ctx.scale(1, Math.max(0.05, sy));
    const pg = ctx.createRadialGradient(0, 0, 10, 0, 0, 200);
    if (cold > 0) {
      pg.addColorStop(0, `rgba(57,243,255,${0.85 * cold})`);
      pg.addColorStop(0.6, `rgba(30,58,138,${0.9 * cold + 0.1})`);
      pg.addColorStop(1, "rgba(20,6,46,0)");
    } else {
      pg.addColorStop(0, THERMAL[2]);
      pg.addColorStop(0.6, THERMAL[1]);
      pg.addColorStop(1, "rgba(20,6,46,0)");
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 240, 70, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // body heat blob (head, torso, legs), rotating as the sleeper turns over
    const ang = -0.18 + 0.36 * turn1 - 0.3 * turn2;
    const dx = 60 * turn1 - 80 * turn2;
    ctx.translate(540 + dx, 990);
    ctx.rotate(ang);
    const blob = (x: number, y: number, rx: number, ry: number, k: number) => {
      const g = ctx.createRadialGradient(x, y, 4, x, y, Math.max(rx, ry));
      g.addColorStop(0, THERMAL[3]);
      g.addColorStop(0.35 * k, THERMAL[2]);
      g.addColorStop(0.75, THERMAL[1]);
      g.addColorStop(1, "rgba(20,6,46,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    blob(0, -220, 85, 95, 1);
    blob(0, 0, 170, 200, 1.2);
    blob(-55, 240, 66, 140, 0.9);
    blob(55, 240, 66, 140, 0.9);
    ctx.restore();
  };
  return (
    <NightFrame time="00:30" label="翻来覆去">
      <CanvasLayer draw={draw} />
      <Mono style={{ position: "absolute", left: 210, top: 570, fontSize: 20, color: C.grey }}>{"THERMAL · 俯视"}</Mono>
      <div style={{ position: "absolute", left: 200, right: 200, top: 1320, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 34 }}>
        <span style={{ color: C.white }}>
          翻身 <span style={{ fontFamily: MONO, color: C.amber }}>×{turns}</span>
        </span>
        <span style={{ color: f >= 60 ? C.cyan : "#FF6B1A" }}>
          枕头 <span style={{ fontFamily: MONO }}>{pillowTemp.toFixed(1)}°C</span>
          {f >= 60 ? (rewarm > 0.3 ? " ↑" : " ↓") : ""}
        </span>
      </div>
    </NightFrame>
  );
};

// ── B2 01:15 脑内回放：白天说错的那句话 ──
export const SB2Replay: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const CYC = 16;
  const ph = (f % CYC) / CYC;
  const rewinding = ph > 0.72;
  const head = rewinding ? 0.72 * (1 - (ph - 0.72) / 0.28) : ph;
  const plays = 9 + Math.floor(f / CYC);
  const jitter = rewinding ? (seeded(`rw${f}`) - 0.5) * 18 : 0;
  return (
    <NightFrame time="01:15" label="脑内回放">
      <div style={{ position: "absolute", left: 100, right: 100, top: 560, height: 640, border: "2px solid rgba(234,246,255,0.2)", background: "rgba(8,12,22,0.9)", overflow: "hidden" }}>
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 6px)" }} />
        <Mono style={{ position: "absolute", left: 30, top: 24, fontSize: 22, color: C.grey }}>{"今天 14:32 · 会议室"}</Mono>
        <Mono style={{ position: "absolute", right: 30, top: 24, fontSize: 24, color: rewinding ? C.red : C.grey }}>{rewinding ? "◀◀ 倒带" : "▶ 重播"}</Mono>
        {/* the sentence, in a bubble */}
        <div style={{ position: "absolute", left: 70, right: 70, top: 160, transform: `translateX(${jitter}px)`, filter: rewinding ? "blur(1.5px)" : "none" }}>
          <div style={{ position: "relative", background: "rgba(234,246,255,0.1)", border: `3px solid ${C.white}`, borderRadius: 28, padding: "36px 30px", fontFamily: SANS, fontSize: 48, fontWeight: 700, color: C.white, lineHeight: 1.35, textAlign: "center" }}>
            “那个……我不是那个意思。”
            <div style={{ position: "absolute", left: 90, bottom: -34, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: `34px solid ${C.white}` }} />
          </div>
        </div>
        {/* scrubber */}
        <div style={{ position: "absolute", left: 50, right: 50, bottom: 70, height: 8, background: "rgba(234,246,255,0.15)" }}>
          <div style={{ width: `${head * 100}%`, height: "100%", background: rewinding ? C.red : C.cyan }} />
          <div style={{ position: "absolute", left: `calc(${head * 100}% - 12px)`, top: -8, width: 24, height: 24, borderRadius: 12, background: C.white }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1240, width: W, textAlign: "center", fontFamily: SANS, fontSize: 40, color: C.white }}>
        重播 <span style={{ fontFamily: MONO, color: C.red, fontSize: 52 }}>×{plays}</span>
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
