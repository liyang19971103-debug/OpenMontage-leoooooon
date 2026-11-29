import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, FPS, CanvasLayer, Mono, prog, ease, heartPulse, accentPulse, Grid } from "../lib/core";
import { BEATS } from "../lib/data.gen";

// 16–22 s. The body as an operating system. Three processes — breath,
// heartbeat, sleep — all owned by AUTONOMIC. The conscious user is listed
// last and gets ACCESS DENIED. The heartbeat trace is driven by the actual
// lub-dub hits in the score.
const ROW_Y = [470, 690, 910];
const LOCK = 105; // 19.5 s
const ROWS = [
  { zh: "呼吸", en: "BREATH", pid: "0001" },
  { zh: "心跳", en: "HEARTBEAT", pid: "0002" },
  { zh: "睡眠", en: "SLEEP", pid: "0003" },
];

const ecg = (t: number) => {
  // a P-QRS-T template, t in seconds since last heart hit
  const g = (c: number, w: number, a: number) => a * Math.exp(-((t - c) ** 2) / (2 * w * w));
  return g(0.0, 0.012, -0.15) + g(0.02, 0.01, 1) + g(0.045, 0.012, -0.35) + g(0.2, 0.04, 0.25);
};

export const S04Autonomic: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const hp = heartPulse(F);
  const lockP = prog(f, LOCK, LOCK + 8, ease.back);
  const lockAcc = accentPulse(F, "lock");

  const traces = (ctx: CanvasRenderingContext2D, lf: number) => {
    const x0 = 470, x1 = W - 70;
    ROWS.forEach((_, i) => {
      const appear = prog(lf, 8 + i * 15, 20 + i * 15);
      if (appear <= 0) return;
      const yc = ROW_Y[i] + 70;
      ctx.save();
      ctx.globalAlpha = appear;
      ctx.strokeStyle = C.cyan;
      ctx.lineWidth = 3.5;
      ctx.shadowColor = C.cyan;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      const xEnd = x0 + (x1 - x0) * appear;
      for (let x = x0; x <= xEnd; x += 2) {
        // time at this pixel: right edge = now, scroll window 3s
        const tAbs = (lf + at) / FPS - ((x1 - x) / (x1 - x0)) * 3;
        let y = 0;
        if (i === 0) y = Math.sin(tAbs * Math.PI * 2 * 0.25) * 48;
        if (i === 1) {
          let last = -99;
          for (const h of BEATS.heart) if (h.t <= tAbs) last = h.t;
          let v = ecg(tAbs - last);
          if (tAbs - last - 0.24 >= 0) v += 0.7 * ecg(tAbs - last - 0.24);
          y = -v * 70;
        }
        if (i === 2) y = Math.sin(tAbs * Math.PI * 2 * 0.5) * 40 + Math.sin(tAbs * Math.PI * 2 * 1.3) * 10;
        if (x === x0) ctx.moveTo(x, yc + y);
        else ctx.lineTo(x, yc + y);
      }
      ctx.stroke();
      ctx.restore();
    });
  };

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <Grid opacity={0.7} />
      <Mono style={{ position: "absolute", left: 70, top: 230, fontSize: 26, color: C.grey, opacity: prog(f, 0, 8) }}>
        {"BODY_OS v37.0  //  PROCESS MONITOR"}
      </Mono>
      <div style={{ position: "absolute", left: 70, top: 285, fontFamily: SANS, fontSize: 92, fontWeight: 900, color: C.cyan, letterSpacing: 8, textShadow: `0 0 40px ${C.cyanDim}`, opacity: prog(f, 2, 12), transform: `translateX(${(1 - prog(f, 2, 12)) * -30}px)` }}>
        自动系统
        <span style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 4, marginLeft: 24, color: C.cyanDim }}>AUTONOMIC</span>
      </div>
      {/* header row */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 420, display: "flex", fontFamily: MONO, fontSize: 20, color: C.grey, letterSpacing: 3, borderBottom: `1px solid ${C.cyanFaint}`, paddingBottom: 10, opacity: prog(f, 4, 12) }}>
        <div style={{ width: 120 }}>PID</div>
        <div style={{ width: 280 }}>PROCESS / OWNER</div>
        <div>LIVE SIGNAL</div>
      </div>
      {ROWS.map((r, i) => {
        const p = prog(f, 8 + i * 15, 18 + i * 15);
        return (
          <div key={r.en} style={{ position: "absolute", left: 70, right: 70, top: ROW_Y[i], height: 190, opacity: p, transform: `translateX(${(1 - p) * 60}px)`, borderBottom: `1px solid ${C.cyanFaint}` }}>
            <Mono style={{ position: "absolute", left: 0, top: 30, color: C.grey, fontSize: 24 }}>{r.pid}</Mono>
            <div style={{ position: "absolute", left: 120, top: 18, fontFamily: SANS, fontSize: 64, fontWeight: 800, color: C.white, transform: i === 1 ? `scale(${1 + hp * 0.06})` : undefined, transformOrigin: "left center" }}>{r.zh}</div>
            <Mono style={{ position: "absolute", left: 120, top: 105, fontSize: 20, color: C.grey }}>{r.en}</Mono>
            <Mono style={{ position: "absolute", left: 120, top: 138, fontSize: 22, color: C.cyan }}>{"OWNER ▸ AUTO ●"}</Mono>
          </div>
        );
      })}

      {/* conscious user — denied */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 1140, height: 170, opacity: prog(f, LOCK - 18, LOCK - 8), border: `2px solid ${lockP > 0 ? C.red : C.grey}`, background: lockP > 0 ? "rgba(255,45,85,0.08)" : "transparent", boxShadow: `0 0 ${40 * lockAcc}px ${C.red}` }}>
        <Mono style={{ position: "absolute", left: 30, top: 24, color: C.grey, fontSize: 24 }}>9999</Mono>
        <div style={{ position: "absolute", left: 150, top: 18, fontFamily: SANS, fontSize: 60, fontWeight: 800, color: C.white }}>意识 <span style={{ fontFamily: MONO, fontSize: 24, color: C.grey }}>YOU</span></div>
        <Mono style={{ position: "absolute", left: 150, top: 110, color: C.red, fontSize: 26 }}>{"sudo sleep --now"}</Mono>
        <div
          style={{
            position: "absolute",
            right: 30,
            top: 36,
            fontFamily: SANS,
            fontWeight: 900,
            fontSize: 58,
            color: C.red,
            opacity: lockP,
            transform: `scale(${2 - lockP})`,
            letterSpacing: 4,
          }}
        >
          <span style={{ display: "inline-block", position: "relative", width: 44, height: 50, marginRight: 16, verticalAlign: "-4px" }}>
            <span style={{ position: "absolute", left: 8, top: 0, width: 28, height: 30, border: `6px solid ${C.red}`, borderBottom: "none", borderRadius: "16px 16px 0 0", boxSizing: "border-box" }} />
            <span style={{ position: "absolute", left: 0, top: 22, width: 44, height: 28, background: C.red }} />
          </span>
          无权限
        </div>
      </div>
      <CanvasLayer draw={traces} />
    </AbsoluteFill>
  );
};
