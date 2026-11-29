import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, W, CanvasLayer, GlitchText, Mono, prog, ease, seeded, Grid } from "../lib/core";

// 0–6 s. Hook: "越努力，……越睡不着。"
// A lock screen at 00:24, held still long enough to read. The viewer's own move — hammering an "立即入睡"
// button — is shown failing: every press adds a minute, raises the heart rate
// and adds "清醒度". At 3.0 s the button shatters and 越睡不着 slams in; the clock
// keeps slipping toward 00:30, where the behaviour montage picks up.
// (First "manual operation" of the film — pays off at 手动挡 in S07.)
const PRESSES = [30, 45, 60, 75]; // 1.0 / 1.5 / 2.0 / 2.5 s (quarters)
const BREAK = 90; // 3.0 s

const pad2 = (n: number) => String(n).padStart(2, "0");

export const S01Hook: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const pressed = PRESSES.filter((p) => f >= p).length;
  const broken = f >= BREAK;
  // time: +1 min per press, then keeps slipping after the break
  const minutes = Math.min(29, 24 + pressed + (broken ? Math.floor((f - BREAK) / 30) : 0));
  const clock = `00:${pad2(minutes)}`;
  const hr = broken ? 120 + Math.round(6 * Math.sin(f * 0.9)) : 72 + pressed * 10;
  const toWake = Math.max(0, (6 * 3600 + 36 * 60) - f * 23); // countdown races
  const wake = `${Math.floor(toWake / 3600)}:${pad2(Math.floor((toWake % 3600) / 60))}:${pad2(toWake % 60)}`;

  // button squash on each press
  let squash = 0;
  for (const p of PRESSES) if (f >= p && f < p + 6) squash = Math.max(squash, 1 - (f - p) / 6);
  const lastPress = [...PRESSES].reverse().find((p) => f >= p) ?? -99;
  const ring = prog(f, lastPress, lastPress + 7);

  const shake = broken ? Math.max(0, 1 - (f - BREAK) / 16) : 0;
  const intro = prog(f, 14, 24); // lock-screen chrome arrives after the slam
  const slamShrink = prog(f, 8, 22, ease.out); // giant 越努力 → its resting size
  const openShake = Math.max(0, 1 - f / 10);
  const sx = (seeded(`sx${f}`) - 0.5) * 44 * Math.max(shake, openShake);
  const sy = (seeded(`sy${f}`) - 0.5) * 44 * Math.max(shake, openShake);
  const alarm = broken && f >= 120 ? (Math.floor((f - 75) / 4) % 2 === 0 ? 1 : 0.35) : 0;
  const slam = prog(f, BREAK, BREAK + 6, ease.back);
  const flash = Math.max(0, 1 - f / 4) * 0.9 + (broken ? Math.max(0, 1 - (f - BREAK) / 4) * 0.85 : 0);

  const shards = (ctx: CanvasRenderingContext2D, lf: number) => {
    if (lf < BREAK) return;
    const t = (lf - BREAK) / 30;
    for (let i = 0; i < 26; i++) {
      const a = seeded(`sa${i}`) * Math.PI * 2;
      const v = 260 + seeded(`sv${i}`) * 700;
      const x = 540 + Math.cos(a) * v * t;
      const y = 1110 + Math.sin(a) * v * t + 500 * t * t;
      const s = 14 + seeded(`ss${i}`) * 38;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * 0.9);
      ctx.translate(x, y);
      ctx.rotate(t * 6 * (seeded(`sr${i}`) - 0.5));
      ctx.fillStyle = i % 3 ? "rgba(234,246,255,0.75)" : C.red;
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.4);
      ctx.lineTo(s * 0.8, -s * 0.6);
      ctx.lineTo(s * 0.3, s * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  };

  const eeg = (ctx: CanvasRenderingContext2D, lf: number) => {
    const y0 = 1330;
    const chaos = lf >= BREAK ? Math.min(1, (lf - BREAK) / 6) : pressed * 0.06;
    ctx.lineWidth = lf >= BREAK ? 4 : 2.5;
    ctx.strokeStyle = lf >= BREAK ? C.red : "rgba(234,246,255,0.55)";
    ctx.shadowColor = lf >= BREAK ? C.red : C.cyan;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 4) {
      const t = x * 0.03 + lf * 0.35;
      let y = Math.sin(t) * 5 + Math.sin(t * 2.7) * 3;
      const n = seeded(`e${Math.floor(x / 12)}-${Math.floor(lf / 2)}`) - 0.5;
      y += n * 230 * chaos;
      if (x === 0) ctx.moveTo(x, y0 + y);
      else ctx.lineTo(x, y0 + y);
    }
    ctx.stroke();
  };

  const red = broken ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: red ? "#140309" : C.void, transform: `translate(${sx}px, ${sy}px) scale(${1 + 0.05 * squash})` }}>
      <Grid opacity={red ? 0 : 0.45} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, rgba(57,243,255,${red ? 0 : 0.07}) 0%, transparent 60%)` }} />

      {/* lock screen */}
      <div style={{ position: "absolute", top: 215, width: W, textAlign: "center", opacity: intro, fontFamily: SANS, color: red ? C.red : C.grey, fontSize: 34, letterSpacing: 6 }}>周三 · 深夜</div>
      <div style={{ position: "absolute", top: 262, width: W, textAlign: "center", opacity: intro, fontFamily: SANS, fontWeight: 200, fontSize: 230, letterSpacing: 4, color: red ? C.red : C.white, lineHeight: 1, textShadow: red ? `0 0 40px ${C.redDim}` : "none" }}>
        {clock}
      </div>
      <Mono style={{ position: "absolute", top: 520, width: W, textAlign: "center", opacity: intro, fontSize: 28, color: red ? C.red : C.grey }}>
        {`距离起床  ${wake}`}
      </Mono>
      {/* heart rate */}
      <Mono style={{ position: "absolute", top: 215, right: 170, opacity: intro, fontSize: 30, color: pressed >= 2 || red ? C.red : C.white, transform: `scale(${1 + ring * 0.15 * (1 - ring)})` }}>
        {`♥ ${hr}`}
      </Mono>

      {/* hero words */}
      <div style={{ position: "absolute", top: 640, width: W }}>
        {!broken && (
          <div
            style={{
              textAlign: "center",
              fontFamily: SANS,
              fontSize: 150,
              fontWeight: 900,
              color: C.white,
              letterSpacing: 16,
              transform: `translateY(${(1 - slamShrink) * 120}px) scale(${2.1 - 1.1 * slamShrink})`,
              textShadow: `0 0 ${60 * (1 - slamShrink)}px rgba(234,246,255,0.6)`,
            }}
          >
            越努力
          </div>
        )}
        {broken && (
          <div style={{ display: "flex", justifyContent: "center", transform: `scale(${2.2 - 1.2 * slam})`, opacity: slam }}>
            <GlitchText amount={Math.max(0.12, 1 - (f - BREAK) / 12)} seed="sbz" color={C.red} style={{ fontFamily: SANS, fontSize: 196, fontWeight: 900, letterSpacing: 8, textShadow: `0 0 60px ${C.redDim}` }}>
              越睡不着
            </GlitchText>
          </div>
        )}
      </div>

      {/* the button */}
      {!broken && (
        <div style={{ position: "absolute", top: 1020, left: 0, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: intro }}>
          <div style={{ position: "relative" }}>
            <div
              style={{
                width: 520,
                height: 150,
                borderRadius: 75,
                background: pressed ? "rgba(255,45,85,0.16)" : "rgba(57,243,255,0.12)",
                border: `3px solid ${pressed ? C.red : C.cyan}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: 60,
                letterSpacing: 10,
                color: C.white,
                transform: `scale(${1 - 0.08 * squash})`,
                boxShadow: `0 0 ${30 + 40 * squash}px ${pressed ? C.redDim : C.cyanDim}`,
              }}
            >
              立即入睡
            </div>
            {/* tap ring */}
            {lastPress > 0 && (
              <div style={{ position: "absolute", left: 260 - 50 - 60 * ring, top: 75 - 50 - 60 * ring, width: 100 + 120 * ring, height: 100 + 120 * ring, borderRadius: "50%", border: `4px solid ${C.white}`, opacity: 1 - ring }} />
            )}
          </div>
          <Mono style={{ marginTop: 26, color: C.red, fontSize: 30, opacity: pressed ? 1 : 0 }}>{`清醒度 +${pressed * 12}%`}</Mono>
        </div>
      )}
      <CanvasLayer draw={shards} />
      <CanvasLayer draw={eeg} />
      {broken && (
        <Mono style={{ position: "absolute", top: 920, width: W, textAlign: "center", color: C.red, fontSize: 30, letterSpacing: 4, opacity: prog(f, BREAK + 8, BREAK + 14) }}>
          {"清醒度 100% · 入睡失败"}
        </Mono>
      )}

      <AbsoluteFill style={{ boxShadow: `inset 0 0 0 ${10 * alarm}px ${C.red}, inset 0 0 160px ${alarm ? C.redDim : "transparent"}` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
