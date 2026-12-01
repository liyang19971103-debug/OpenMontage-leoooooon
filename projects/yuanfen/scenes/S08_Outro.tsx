import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrushTitle, CanvasLayer, FPS, H, Paper, Seal, SERIF, W, C, ease, kickPulse, lerp, prog, clapPulse } from "../lib/core";
import { applyCam } from "../lib/ink";
import { BRIDGE, paintBridgeScene } from "../lib/landscape";

// 76–90 s. Dusk, vermilion sun. The two figures walk toward each other again —
// each one's steps leave a red line on the bridge. When they meet (82.0) the two
// lines join into one thread: this time it was made by walking, so it holds.
const MEET = 82.0;

export const S08Outro: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;
  const lf = (s: number) => Math.round(s * FPS) - at;
  const k = kickPulse(at + f);
  const c = clapPulse(at + f);

  const draw = (ctx: CanvasRenderingContext2D) => {
    const p = prog(t, 76.2, MEET, ease.soft);
    const x0a = BRIDGE.cx - BRIDGE.w / 2 - 20, x0b = BRIDGE.cx + BRIDGE.w / 2 + 20;
    const ax = lerp(x0a, 931, p), bx = lerp(x0b, 985, p);
    const cam = { x: 960, y: lerp(560, 600, prog(t, 76, 90, ease.soft)), z: lerp(1.0, 1.22, prog(t, 76, 90, ease.soft)) + k * 0.008 };
    const res = paintBridgeScene(ctx, {
      t, cam, ax, bx, walkA: p * 9, walkB: p * 9 + 0.5, W, H, thread: "none",
      sun: prog(t, 76, 78, ease.out),
    });
    // red trails along the deck (drawn on top of the bridge, under the feet)
    applyCam(ctx, cam, W, H);
    const joined = t >= MEET;
    const glow = 10 + (joined ? 16 * Math.exp(-(t - MEET) / 0.5) + 8 * c : 0);
    ctx.save();
    ctx.strokeStyle = "#C2311F";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(230,72,44,0.85)";
    ctx.shadowBlur = glow;
    for (const [from, to] of [[x0a - 240, ax], [bx, x0b + 240]] as const) {
      ctx.beginPath();
      for (let x = from; x <= to; x += 6) {
        const xx = Math.max(x0a, Math.min(x0b, x));
        const y = res.deckY(xx) - 3 + (x < x0a || x > x0b ? 0 : 0);
        x === from ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    if (joined) {
      const bloom = Math.exp(-(t - MEET) / 0.6);
      const y = res.deckY(958) - 50;
      const g = ctx.createRadialGradient(958, y, 0, 958, y, 160);
      g.addColorStop(0, `rgba(230,72,44,${0.45 * bloom + 0.1})`);
      g.addColorStop(1, "rgba(230,72,44,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(958, y, 160, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const fadeOut = prog(t, 89.0, 90, ease.in);
  return (
    <AbsoluteFill>
      <Paper tone="#ECE1CC" dark={0.08} />
      <CanvasLayer draw={draw} />
      <BrushTitle text="今天就去见" start={lf(79.8)} dur={14} size={150} letterSpacing={0.05}
        style={{ left: 0, right: 0, top: 90, justifyContent: "center" }} />
      <Seal text="事在人为" start={lf(82.3)} size={92} style={{ left: 1440, top: 104 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center", fontFamily: SERIF, fontSize: 34, letterSpacing: 8, color: C.ink2, opacity: prog(t, 83.6, 84.2) }}>— 转给那个你想见的人 —</div>
      <AbsoluteFill style={{ background: C.paper, opacity: fadeOut }} />
    </AbsoluteFill>
  );
};
