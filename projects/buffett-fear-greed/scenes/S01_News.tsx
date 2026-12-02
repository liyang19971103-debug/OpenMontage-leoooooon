import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, SANS, MONO, W, H, b, pb, prog, ease, kickPulse, CanvasLayer, Rise, Mono, Backdrop, Rule, seeded, noise1, clamp, mix, wb, BEAT_F } from "../lib/core";

// ─── edit here if the news wording needs to change ────────────────────────
export const NEWS = {
  tag: "突发",
  headline: "“股神”沃伦·巴菲特去世，享年96岁",
  sub: "WARREN E. BUFFETT  ·  1930 — 2026  ·  R.I.P.",
  date: "2026.12.02",
};

const BASE_Y = 520;
const HEAD_X = 1480;
const SPEED = 9.5; // px per frame
const FLAT_BEAT = 3;

/** ECG / market-pulse trace height at world frame u (beats every BEAT_F until FLAT_BEAT) */
const traceY = (u: number) => {
  if (u > b(FLAT_BEAT) - 2) return 0;
  const beatIdx = Math.round(u / BEAT_F);
  const d = u - beatIdx * BEAT_F; // frames from the beat
  let y = 0;
  // P-wave, QRS, T-wave
  y += -10 * Math.exp(-(((d + 5) / 1.6) ** 2));
  y += 14 * Math.exp(-(((d - 0.2) / 0.5) ** 2));
  y += -175 * Math.exp(-(((d - 1.2) / 0.55) ** 2));
  y += 46 * Math.exp(-(((d - 2.3) / 0.6) ** 2));
  y += -22 * Math.exp(-(((d - 6) / 2.2) ** 2));
  // market wobble between beats
  y += 6 * noise1(u / 3, 7);
  return y;
};

export const S01News: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const flat = pb(F, FLAT_BEAT, FLAT_BEAT + 1.2, ease.inOut); // 0→1 after the line dies
  const toText = pb(F, 4, 5, ease.inOut); // trace contracts into a rule
  const out = pb(F, 11.4, 12, ease.in);

  const draw = (ctx: CanvasRenderingContext2D) => {
    // faint candlesticks behind: the market
    const cAlpha = (1 - flat) * 0.22 * (1 - toText);
    if (cAlpha > 0.01) {
      for (let i = 0; i < 46; i++) {
        const x = ((i * 44 - F * 1.2) % (W + 88) + W + 88) % (W + 88) - 44;
        const r = seeded(`c${i}`);
        const up = r > 0.45;
        const mid = 520 + 140 * noise1(i / 4, 3);
        const hgt = 30 + 90 * seeded(`h${i}`);
        ctx.globalAlpha = cAlpha;
        ctx.strokeStyle = ctx.fillStyle = up ? C.red : C.green;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 9, mid - hgt * 0.8);
        ctx.lineTo(x + 9, mid + hgt * 0.8);
        ctx.stroke();
        ctx.fillRect(x, mid - hgt / 2, 18, hgt);
      }
      ctx.globalAlpha = 1;
    }
    // the trace
    const x0 = mix(0, W / 2 - 110, toText);
    const x1 = mix(HEAD_X, W / 2 + 110, toText);
    const gold = flat < 1 ? C.gold : "#8a7a60";
    ctx.save();
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.strokeStyle = gold;
    ctx.shadowColor = C.gold;
    ctx.shadowBlur = 18 * (1 - flat) + 4;
    ctx.globalAlpha = mix(1, 0.55, flat) * (1 - out);
    ctx.beginPath();
    for (let x = 0; x <= HEAD_X; x += 3) {
      const u = F - (HEAD_X - x) / SPEED;
      const amp = 1 - toText;
      const y = BASE_Y + traceY(u) * amp;
      const sx = mix(x0, x1, x / HEAD_X);
      // fade the tail
      if (x === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }
    ctx.stroke();
    ctx.restore();
    // glowing head
    if (toText < 1) {
      const k = kickPulse(F) * (1 - flat);
      const hx = mix(HEAD_X, W / 2 + 110, toText);
      ctx.save();
      ctx.fillStyle = flat > 0.5 ? "#b9a888" : "#FFE7B0";
      ctx.shadowColor = C.gold;
      ctx.shadowBlur = 30 + 40 * k;
      ctx.globalAlpha = 1 - toText;
      ctx.beginPath();
      ctx.arc(hx, BASE_Y + traceY(F) * (1 - toText), 7 + 5 * k, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // tail fade mask
      const g = ctx.createLinearGradient(0, 0, 420, 0);
      g.addColorStop(0, C.bg);
      g.addColorStop(1, "rgba(12,10,8,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 420, H);
    }
  };

  // chyron
  const chIn = pb(F, 0.6, 1.4, ease.out);
  const chOut = pb(F, 4, 4.8, ease.in);
  const blink = Math.floor(F / (BEAT_F / 2)) % 2 === 0;

  // 1930 — 2026
  const yrs = Math.min(pb(F, FLAT_BEAT + 0.4, FLAT_BEAT + 1.6), 1 - pb(F, 4, 4.7, ease.in));

  // H2/H3 typography
  const l1 = b(wb("H2", "他"));
  const l2 = b(wb("H3", "大"));
  const fanF = b(wb("H3", "反"));
  const flip = prog(F, fanF - 1, fanF + 9, ease.back);
  const grow = pb(F, 9.5, 12, ease.inOut);

  return (
    <AbsoluteFill>
      <Backdrop F={F} intensity={1 - flat * 0.6} />
      <CanvasLayer F={F} draw={draw} />

      {/* top bar */}
      <AbsoluteFill style={{ opacity: 1 - chOut }}>
        <div style={{ position: "absolute", left: 110, top: 84, display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: C.red, opacity: blink ? 1 : 0.25, boxShadow: `0 0 14px ${C.red}` }} />
          <Mono style={{ color: C.ink, letterSpacing: 6 }}>LIVE</Mono>
          <Mono>{NEWS.date}</Mono>
        </div>
        <Mono style={{ position: "absolute", right: 110, top: 84 }}>BREAKING NEWS</Mono>
      </AbsoluteFill>

      {/* lower-third chyron */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 760,
          transform: `translateX(${(1 - chIn) * -80}px) translateY(${chOut * 40}px)`,
          opacity: chIn * (1 - chOut),
        }}
      >
        <div style={{ display: "flex", alignItems: "stretch" }}>
          <div style={{ background: C.red, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 36, padding: "10px 22px", letterSpacing: 4 }}>
            {NEWS.tag}
          </div>
          <div
            style={{
              background: "rgba(237,227,209,0.07)",
              borderTop: `1px solid ${C.faint}`,
              borderBottom: `1px solid ${C.faint}`,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 44,
              color: C.ink,
              padding: "8px 30px",
              letterSpacing: 2,
              whiteSpace: "nowrap",
              clipPath: `inset(0 ${(1 - pb(F, 0.9, 2.2, ease.inOut)) * 100}% 0 0)`,
            }}
          >
            {NEWS.headline}
          </div>
        </div>
        <div style={{ height: 2, background: C.gold, width: `${pb(F, 1.2, 2.6, ease.inOut) * 100}%`, marginTop: 10 }} />
        <Mono style={{ color: C.gold, marginTop: 14, opacity: pb(F, 1.8, 2.6) }}>{NEWS.sub}</Mono>
      </div>

      {/* years, after the flatline */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: yrs }}>
        <Mono style={{ color: C.gold, fontSize: 24, letterSpacing: 14, marginBottom: 18 }}>R . I . P .</Mono>
        <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 84, letterSpacing: 18, color: C.ink, transform: `translateY(${(1 - yrs) * 16}px)` }}>
          1930 — 2026
        </div>
      </div>

      {/* 他留下一句话 / 大多数人，一辈子都做反了。 */}
      <AbsoluteFill style={{ transform: `scale(${1 + grow * 0.05})`, opacity: 1 - out, filter: out > 0 ? `blur(${out * 12}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: C.ink, letterSpacing: 6 }}>
          <Rise text="他留下一句话，" F={F} at={l1} stagger={2.2} />
        </div>
        <Rule y={BASE_Y - 1} w={220} p={toText} color={C.gold} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: C.ink, letterSpacing: 6 }}>
          <Rise text="大多数人，一辈子都做" F={F} at={l2} stagger={2.6} />
          <span
            style={{
              display: "inline-block",
              opacity: prog(F, fanF - 3, fanF + 2),
              transform: `rotate(${flip * 180}deg) scale(${1 + 0.1 * Math.exp(-Math.max(0, F - fanF) / 6) * (F > fanF ? 1 : 0)})`,
              color: flip > 0.5 ? C.gold : C.ink,
              textShadow: flip > 0.5 ? `0 0 30px ${C.goldDim}` : undefined,
            }}
          >
            反
          </span>
          <Rise text="了。" F={F} at={fanF + 4} stagger={2.6} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
