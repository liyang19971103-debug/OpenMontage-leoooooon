import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY, SANS, MONO, W, H, hit, prog, ease, decay, mix, clamp, kickPulse, Slam, Split, Tag, CanvasLayer, fmt, Flash, noise1, seeded, win } from "../lib/core";
import { drawCoin } from "../lib/coin";

// 0–7 s · 天塌了，投资客们！巴菲特刚走两天，比特币就跌出了天际！两天砸穿五万美元，最深一度跌超百分之二十五！
// Frame 0 already states the whole claim (header). Main stage: 天塌了 rows collapse (素材库 codrops:RepetitiveTypography)
// → Buffett card → particle ₿ assembles, then plunges → price line smashes 50,000 → −25% counter (reference:firewater-counter).

const Header: React.FC<{ F: number }> = ({ F }) => {
  const k = kickPulse(F);
  const blink = Math.floor(F / 8) % 2 === 0 ? 1 : 0.35;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 190 }}>
      <Tag solid color={C.red} style={{ opacity: 0.75 + 0.25 * blink }}>
        ● 突发 · BTC · 12.02 → 12.04
      </Tag>
      <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 86, color: C.ink, lineHeight: 1.08, letterSpacing: 2 }}>
        巴菲特刚走两天
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 86, lineHeight: 1.12, letterSpacing: 2, transform: `scale(${1 + k * 0.015})`, transformOrigin: "left center" }}>
        <span style={{ color: C.orange }}>比特币</span>
        <span style={{ color: C.red, textShadow: `0 0 ${24 + 30 * k}px ${C.red}88` }}>跌出天际</span>
      </div>
    </div>
  );
};

/** 天塌了 ×5 rows, the middle one filled red; at 投资客们 they fall like the sky collapsing */
const SkyFalls: React.FC<{ F: number }> = ({ F }) => {
  const t0 = hit("tiantale");
  const fall = hit("touzike") + 2;
  const rows = [0, 1, 2, 3, 4];
  if (F > fall + 40) return null;
  return (
    <AbsoluteFill>
      {rows.map((r) => {
        const inP = r === 2 ? 1 : prog(F, t0 - 4 + r * 1.2, t0 + 3 + r * 1.2, ease.snap);
        const delay = (4 - r) * 2.2;
        const fp = clamp((F - fall - delay) / 22);
        const y = 560 + r * 172 + fp * fp * 1500;
        const rot = fp * (r % 2 ? 9 : -7);
        const filled = r === 2;
        const d = decay(F, t0, 6);
        return (
          <div
            key={r}
            style={{
              position: "absolute",
              left: 0,
              width: W,
              top: y,
              textAlign: "center",
              fontFamily: DISPLAY,
              fontSize: 196,
              lineHeight: 1,
              letterSpacing: 10,
              color: filled ? C.red : "transparent",
              WebkitTextStroke: filled ? undefined : `3px ${r === 1 || r === 3 ? "rgba(255,46,63,0.85)" : "rgba(244,242,238,0.35)"}`,
              opacity: inP,
              transform: `translateX(${(1 - inP) * (r % 2 ? 300 : -300)}px) rotate(${rot}deg) scale(${1 + d * 0.06})`,
              textShadow: filled ? `0 0 ${40 + 60 * d}px ${C.red}` : undefined,
            }}
          >
            天塌了
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const BuffettCard: React.FC<{ F: number }> = ({ F }) => {
  const a = hit("buffett") - 3;
  const z = hit("btc") - 9;
  if (F < a || F > z + 8) return null;
  const p = prog(F, a, a + 9, ease.snap);
  const o = 1 - prog(F, z, z + 8, ease.in);
  const h48 = prog(F, hit("liangtian"), hit("liangtian") + 14, ease.out);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 690, opacity: o, transform: `translateY(${(1 - p) * 80}px)` }}>
      <div style={{ border: `2px solid ${C.gold}`, padding: "44px 40px", background: "rgba(10,9,6,0.72)", textAlign: "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: C.gold }}>IN MEMORIAM</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 100, color: C.ink, marginTop: 14, letterSpacing: 6 }}>沃伦·巴菲特</div>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 48, color: C.gold, marginTop: 6, letterSpacing: 4 }}>1930 — 2026.12.01</div>
      </div>
      <div style={{ marginTop: 34, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 18, opacity: h48 }}>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.dim }}>离开后仅</span>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 112, color: C.red, textShadow: `0 0 30px ${C.red}88` }}>{String(Math.round(48 * h48)).padStart(2, "0")}</span>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: C.red }}>小时</span>
      </div>
    </div>
  );
};

/** particle ₿: assembles on 比特币, plunges on 天际 */
const Coin: React.FC<{ F: number }> = ({ F }) => {
  const a = hit("btc") - 2;
  const drop = hit("tianji");
  if (F < a || F > drop + 26) return null;
  const asm = prog(F, a, a + 14, ease.out);
  const fp = clamp((F - drop + 2) / 22);
  return (
    <CanvasLayer
      F={F}
      draw={(ctx) =>
        drawCoin(ctx, {
          cx: W / 2,
          cy: 900 + fp * fp * 1300,
          size: 300,
          rotY: F * 0.09,
          rotX: -0.25 + fp * 1.2,
          rotZ: fp * 0.6,
          assemble: asm,
          glow: 1 - fp,
          alpha: 1,
          crack: fp * 0.8,
        })
      }
    />
  );
};

/** price line: 60,000 → crashes through 50,000 → keeps falling; −25% counter */
const Crash: React.FC<{ F: number }> = ({ F }) => {
  const a = hit("zachuan") - 8;
  if (F < a) return null;
  const pw = prog(F, a, hit("wuwan") + 6, (t) => t);
  const pw2 = prog(F, hit("wuwan") + 6, hit("pct25"), ease.out);
  const draw = 0.55 * pw + 0.45 * pw2;
  const x0 = 80, x1 = 1000, yTop = 640, yBot = 1240;
  const priceAt = (u: number) => {
    // a jagged walk 60k → 41.7k
    const base = 60000 - 18300 * Math.pow(u, 1.25);
    return base + noise1(u * 22, 5) * 900 * (1 - u * 0.4) + noise1(u * 60, 9) * 350;
  };
  const yOf = (p: number) => mix(yTop, yBot, (60500 - p) / 20000);
  const breakF = hit("wuwan");
  const shards = F >= breakF;
  const zuishen = hit("zuishen");
  const cnt = prog(F, zuishen, hit("pct25"), ease.out);
  const slam = hit("pct25");
  const d = decay(F, slam, 6);
  return (
    <AbsoluteFill>
      <CanvasLayer
        F={F}
        draw={(ctx) => {
          // grid labels
          ctx.font = `700 26px "QD Mono", monospace`;
          for (const p of [60000, 55000, 50000, 45000]) {
            const y = yOf(p);
            ctx.strokeStyle = p === 50000 ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.12)";
            ctx.setLineDash(p === 50000 ? [14, 10] : [4, 10]);
            ctx.lineWidth = p === 50000 ? 3 : 1.5;
            ctx.beginPath();
            ctx.moveTo(x0, y);
            ctx.lineTo(x1, y);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = p === 50000 ? C.ink : "rgba(255,255,255,0.4)";
            ctx.fillText(`$${fmt(p)}`, x0, y - 12);
          }
          // the line
          const n = Math.max(2, Math.floor(180 * draw));
          ctx.lineWidth = 7;
          ctx.lineJoin = "round";
          ctx.shadowColor = C.red;
          ctx.shadowBlur = 24;
          ctx.strokeStyle = C.red;
          ctx.beginPath();
          let lx = x0, ly = yOf(60000);
          for (let i = 0; i < n; i++) {
            const u = i / 179;
            lx = mix(x0, x1, u);
            ly = yOf(priceAt(u));
            if (i === 0) ctx.moveTo(lx, ly);
            else ctx.lineTo(lx, ly);
          }
          ctx.stroke();
          // area fill
          ctx.shadowBlur = 0;
          const g = ctx.createLinearGradient(0, yTop, 0, yBot + 200);
          g.addColorStop(0, "rgba(255,46,63,0.28)");
          g.addColorStop(1, "rgba(255,46,63,0)");
          ctx.lineTo(lx, yBot + 200);
          ctx.lineTo(x0, yBot + 200);
          ctx.closePath();
          ctx.fillStyle = g;
          ctx.fill();
          // head
          ctx.fillStyle = "#fff";
          ctx.shadowColor = C.red;
          ctx.shadowBlur = 30;
          ctx.beginPath();
          ctx.arc(lx, ly, 11 + 6 * kickPulse(F), 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          // glass shards where it broke 50,000
          if (shards) {
            const e = clamp((F - breakF) / 26);
            const bx = mix(x0, x1, 0.32), by = yOf(50000);
            for (let i = 0; i < 26; i++) {
              const ang = seeded(`sh${i}`) * Math.PI * 2;
              const sp = 120 + seeded(`sp${i}`) * 380;
              const sx = bx + Math.cos(ang) * sp * e;
              const sy = by + Math.sin(ang) * sp * e + 500 * e * e;
              const s = 10 + seeded(`ss${i}`) * 26;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang + e * 6);
              ctx.globalAlpha = (1 - e) * 0.9;
              ctx.fillStyle = i % 3 ? "rgba(255,255,255,0.85)" : C.red;
              ctx.beginPath();
              ctx.moveTo(0, -s);
              ctx.lineTo(s * 0.6, s * 0.7);
              ctx.lineTo(-s * 0.7, s * 0.4);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          }
        }}
      />
      {shards && (
        <div style={{ position: "absolute", left: 380, top: yOf(50000) + 24, opacity: win(F, breakF, zuishen + 4, 3, 5) }}>
          <Tag solid color={C.red}>跌破 $50,000</Tag>
        </div>
      )}
      {F >= zuishen - 2 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 720, textAlign: "center", background: "radial-gradient(ellipse 50% 45% at 50% 55%, rgba(5,5,6,0.85), transparent 75%)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: C.ink, letterSpacing: 8, opacity: prog(F, zuishen - 2, zuishen + 5) }}>
            两天 · 最深一度
          </div>
          <Split amt={d * 30}>
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 800,
                fontSize: 290,
                lineHeight: 1.05,
                color: C.red,
                letterSpacing: -8,
                transform: `scale(${1 + d * 0.18 + kickPulse(F) * 0.02})`,
                textShadow: `0 0 ${40 + 80 * d}px ${C.red}`,
              }}
            >
              −{Math.round(25 * cnt)}%{F >= slam ? <span style={{ fontSize: 150, verticalAlign: "top" }}>+</span> : null}
            </div>
          </Split>
        </div>
      )}
      <Flash F={F} at={slam} color={C.red} max={0.6} />
    </AbsoluteFill>
  );
};

export const S01Hook: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const push = 1.12 + F * 0.0012;
  const crashP = prog(F, hit("zachuan") - 8, hit("zachuan") + 4);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* real market footage, crushed to black and tinted red (Pixabay #338956) */}
      <AbsoluteFill style={{ opacity: 0.42 - 0.18 * crashP, transform: `scale(${push})`, filter: "grayscale(1) contrast(1.5) brightness(0.55) blur(1.5px)" }}>
        <OffthreadVideo src={staticFile("media/selloff.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(158,15,28,0.55) 0%, rgba(5,5,6,0.2) 45%, rgba(5,5,6,0.9) 100%)", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 40% at 50% 55%, rgba(255,46,63,0.18), transparent 70%)" }} />
      <SkyFalls F={F} />
      <BuffettCard F={F} />
      <Coin F={F} />
      <Crash F={F} />
      <Header F={F} />
      <Flash F={F} at={hit("tiantale")} color={C.red} max={0.5} dur={4} />
    </AbsoluteFill>
  );
};
