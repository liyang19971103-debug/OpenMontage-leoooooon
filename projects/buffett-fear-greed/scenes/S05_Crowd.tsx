import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, MONO, W, H, b, pb, ease, kickPulse, CanvasLayer, Marker, Backdrop, noise1, clamp, mix, wb, BEAT_F, seeded, dot, lerpColor, designF } from "../lib/core";

const N = 170;
const CX = 960, CY = 480;
const HOME = Array.from({ length: N }, (_, i) => {
  // rejection-sample an ellipse, keep the centre free for 你
  for (let k = 0; k < 50; k++) {
    const x = seeded(`hx${i}-${k}`) * 2 - 1;
    const y = seeded(`hy${i}-${k}`) * 2 - 1;
    const r = x * x + y * y;
    if (r <= 1 && r > 0.012) return { x: CX + x * 430, y: CY + y * 240, r: 5 + seeded(`r${i}`) * 4, sx: seeded(`sx${i}`) * W, sy: seeded(`sy${i}`) * H };
  }
  return { x: CX, y: CY + 200, r: 5, sx: 0, sy: 0 };
});
const SRC_G = { x: CX - 330, y: CY + 40 };
const SRC_F = { x: CX + 340, y: CY - 30 };
const WAVE = 560; // px per beat

export const S05Crowd: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  const Fb = F / BEAT_F;
  const gAt = wb("B3", "贪婪");
  const fAt = wb("B3", "恐惧");
  const tight = pb(F, wb("B2", "跟着"), wb("B2", "安全感"), ease.inOut);
  const safe = pb(F, wb("B2", "安全感"), wb("B2", "安全感") + 1) * (1 - pb(F, gAt - 0.2, gAt + 0.6));
  const drift = 26 * Math.sin(Fb * 0.55);

  const stateAt = (x: number, y: number) => {
    const dg = Math.hypot(x - SRC_G.x, y - SRC_G.y);
    const df = Math.hypot(x - SRC_F.x, y - SRC_F.y);
    const g = Fb > gAt ? clamp(((Fb - gAt) * WAVE - dg) / 60) : 0;
    const f = Fb > fAt ? clamp(((Fb - fAt) * WAVE - df) / 60) : 0;
    return { g, f };
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    // 安全感: a soft warm field around the flock
    if (safe > 0) {
      ctx.save();
      const gr = ctx.createRadialGradient(CX, CY, 40, CX, CY, 460);
      gr.addColorStop(0, `rgba(210,170,95,${0.16 * safe})`);
      gr.addColorStop(1, "rgba(210,170,95,0)");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(CX + drift, CY, 520, 320, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(210,170,95,${0.35 * safe})`;
      ctx.setLineDash([6, 12]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(CX + drift, CY, 470 - 40 * tight, 285 - 25 * tight, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // contagion wave fronts
    for (const [src, t0, col] of [[SRC_G, gAt, C.red], [SRC_F, fAt, C.green]] as const) {
      if (Fb > t0 && Fb < t0 + 3) {
        const r = (Fb - t0) * WAVE;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.35 * (1 - (Fb - t0) / 3);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(src.x, src.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    for (let i = 0; i < N; i++) {
      const h = HOME[i];
      const appear = ease.out(clamp((Fb - 58.2 - (i % 23) * 0.04) / 1.6));
      let x = mix(h.sx, CX + (h.x - CX) * (1 - 0.22 * tight), appear) + drift;
      let y = mix(h.sy, CY + (h.y - CY) * (1 - 0.22 * tight), appear);
      const { g, f } = stateAt(h.x, h.y);
      const excite = g * (1 - f);
      // greed: jittery, leaning right · fear: huddled, leaning left
      x += 12 * noise1(F / (6 - 3 * excite) + i, i) * (1 + 2 * excite) + 50 * excite - 60 * f;
      y += 10 * noise1(F / 7 + i * 3, i + 99) * (1 + excite);
      const col = f > 0 ? lerpColor(lerpColor("#EDE3D1", "#E5534B", g), "#3DB07D", f) : lerpColor("#EDE3D1", "#E5534B", g);
      const alpha = 0.45 + 0.4 * Math.max(g, f);
      dot(ctx, x, y, h.r * (1 - 0.25 * f) * (1 + 0.15 * kickPulse(F)), col, g + f > 0 ? 12 : 0, alpha * appear);
    }
  };
  const me = stateAt(CX, CY);
  const meColor = me.f > 0.5 ? C.green : me.g > 0.5 ? C.red : C.gold;
  const meX = CX + drift + 50 * me.g * (1 - me.f) - 60 * me.f + 6 * noise1(F / 4, 5) * me.g;
  return (
    <AbsoluteFill>
      <Backdrop F={F} />
      <CanvasLayer F={F} draw={draw} />
      <Marker x={meX} y={CY} label="你" F={F} r={15} labelSize={40} color={meColor} alpha={pb(F, 58.5, 59.5)} />
      {[
        { s: SRC_G, t: gAt, label: "贪婪", c: C.red },
        { s: SRC_F, t: fAt, label: "恐惧", c: C.green },
      ].map((e, i) => {
        const p = pb(e.t ? F : F, e.t, e.t + 0.4, ease.back) * (1 - pb(F, 69.4, 70));
        return (
          <div key={i} style={{ position: "absolute", left: e.s.x - 100, width: 200, top: e.s.y - 330, textAlign: "center", opacity: clamp(p), transform: `scale(${0.7 + 0.3 * p})` }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: e.c, textShadow: `0 0 24px ${e.c}` }}>{e.label}</div>
            <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: C.dim, marginTop: 6 }}>会 传 染</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
