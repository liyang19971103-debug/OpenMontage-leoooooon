import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, CanvasLayer, GlitchText, KineticLine, Mono, prog, ease, kickPulse, seeded, Grid } from "../lib/core";

// 0–4 s. Hook. A flat EEG trace (the sleeper trying to be calm) — the moment
// "太想睡了" lands, the trace spikes into red noise and the frame alarms.
const SLAM = 75; // beat 5 → 2.5 s (glitch cue)

export const S01Hook: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const slam = prog(f, SLAM, SLAM + 6, ease.back);
  const after = f >= SLAM;
  const shake = after ? Math.max(0, 1 - (f - SLAM) / 18) : 0;
  const sx = (seeded(`sx${f}`) - 0.5) * 40 * shake;
  const sy = (seeded(`sy${f}`) - 0.5) * 40 * shake;
  const flash0 = Math.max(0, 1 - f / 6);
  const alarm = f >= 90 ? (Math.floor((f - 90) / 4) % 2 === 0 ? 1 : 0.35) : 0;
  const k = kickPulse(F);

  const eeg = (ctx: CanvasRenderingContext2D, lf: number) => {
    const y0 = 1040;
    const chaos = after ? Math.min(1, (lf - SLAM) / 8) : 0;
    ctx.lineWidth = after ? 5 : 3;
    ctx.strokeStyle = after ? C.red : "rgba(234,246,255,0.85)";
    ctx.shadowColor = after ? C.red : C.cyan;
    ctx.shadowBlur = after ? 24 : 10;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 4) {
      const t = x * 0.03 + lf * 0.35;
      let y = Math.sin(t) * 6 + Math.sin(t * 2.7) * 3;
      // a little "trying to relax" bump each kick
      y += -k * 30 * Math.exp(-((x - 540) ** 2) / 9000);
      if (chaos > 0) {
        const n = seeded(`e${Math.floor(x / 12)}-${Math.floor(lf / 2)}`) - 0.5;
        y += n * 520 * chaos * (0.4 + 0.6 * Math.exp(-((x - 540) ** 2) / 120000));
      }
      if (x === 0) ctx.moveTo(x, y0 + y);
      else ctx.lineTo(x, y0 + y);
    }
    ctx.stroke();
  };

  return (
    <AbsoluteFill style={{ background: after ? "#12030A" : C.void, transform: `translate(${sx}px, ${sy}px)` }}>
      <Grid opacity={after ? 0 : 0.6} />
      <CanvasLayer draw={eeg} />

      <Mono style={{ position: "absolute", top: 250, left: 80, color: after ? C.red : C.grey, fontSize: 24 }}>
        {after ? "● REC  EEG / CH-03   ERR" : "● REC  EEG / CH-03   02:58:41"}
      </Mono>

      {!after && (
        <div style={{ position: "absolute", top: 470, width: W, fontFamily: SANS, color: C.white }}>
          <KineticLine text="失眠的人" start={4} stagger={3} style={{ fontSize: 150, fontWeight: 800, letterSpacing: 12 }} />
          <KineticLine
            text="都犯了同一个错"
            start={28}
            stagger={2}
            from="up"
            style={{ fontSize: 76, fontWeight: 600, letterSpacing: 10, marginTop: 40, color: C.grey }}
          />
        </div>
      )}

      {after && (
        <>
          <div
            style={{
              position: "absolute",
              top: 560,
              width: W,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${2.2 - 1.2 * slam})`,
              opacity: slam,
            }}
          >
            <GlitchText
              amount={Math.max(0.15, 1 - (f - SLAM) / 14)}
              seed="slam"
              color={C.red}
              style={{ fontFamily: SANS, fontSize: 230, fontWeight: 900, letterSpacing: 6, textShadow: `0 0 60px ${C.redDim}` }}
            >
              太想睡了
            </GlitchText>
          </div>
          <Mono style={{ position: "absolute", top: 870, width: W, textAlign: "center", color: C.red, fontSize: 30, opacity: prog(f, SLAM + 6, SLAM + 12) }}>
            ERROR · SLEEP_REQUEST_OVERFLOW
          </Mono>
        </>
      )}

      {/* alarm frame */}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 0 ${10 * alarm}px ${C.red}, inset 0 0 160px ${alarm ? C.redDim : "transparent"}` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash0 + (after ? Math.max(0, 1 - (f - SLAM) / 4) * 0.8 : 0) }} />
    </AbsoluteFill>
  );
};
