import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, MONO, W, H, b, pb, prog, ease, CanvasLayer, Backdrop, Rise, Mono, Rule, noise1, clamp, mix, BEAT_F, seeded, dot, wb, designF } from "../lib/core";
import { NEWS } from "./S01_News";

const ND = 110;
const RUN = Array.from({ length: ND }, (_, i) => ({ x0: seeded(`tx${i}`) * (W + 300), y: 180 + seeded(`ty${i}`) * 720, v: 3 + seeded(`tv${i}`) * 3, r: 3 + seeded(`tr${i}`) * 4 }));

export const S08Tribute: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  const Fb = F / BEAT_F;
  const inn = pb(F, 121, 122.2, ease.inOut);
  const lineY = mix(560, 830, pb(F, 129.4, 130.6, ease.inOut));
  const lineW = 1400 * pb(F, 121, 123, ease.inOut);
  const him = 1 - pb(F, 121.8, 124, ease.inOut); // the dot on the line fades: 他走了
  const run = Math.min(pb(F, 124.3, 125.3), 1 - pb(F, 129.2, 130.4, ease.in));
  const beatAt = 139;
  const end = pb(F, 142.6, 144, ease.in);

  const draw = (ctx: CanvasRenderingContext2D) => {
    // everyone running one way
    if (run > 0) {
      for (let i = 0; i < ND; i++) {
        const s = RUN[i];
        let x = s.x0 + s.v * (F - b(124));
        x = ((x % (W + 300)) + W + 300) % (W + 300) - 150;
        const y = s.y + 6 * noise1(F / 8 + i, i);
        ctx.save();
        ctx.globalAlpha = 0.12 * run;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = s.r * 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - s.v * 9, y);
        ctx.stroke();
        ctx.restore();
        dot(ctx, x, y, s.r, C.ink, 0, 0.3 * run);
      }
    }
    // the flat line from the opening — and, at the very end, one last heartbeat
    const x0 = W / 2 - lineW / 2, x1 = W / 2 + lineW / 2;
    const p = pb(F, beatAt, beatAt + 2.2, (t) => t);
    const sx = mix(x0, x1, p);
    const glow = Math.exp(-Math.abs(Fb - beatAt - 0.4) * 1.2) * (Fb > beatAt - 0.2 ? 1 : 0);
    ctx.save();
    ctx.strokeStyle = C.gold;
    ctx.globalAlpha = (0.45 + 0.5 * glow) * (1 - end);
    ctx.shadowColor = C.gold;
    ctx.shadowBlur = 8 + 26 * glow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 3) {
      const d = (x - sx) / 9;
      let y = 0;
      if (Fb > beatAt && p < 1) {
        y += 12 * Math.exp(-(((d + 3) / 0.7) ** 2));
        y += -150 * Math.exp(-((d / 0.55) ** 2));
        y += 40 * Math.exp(-(((d - 1.4) / 0.6) ** 2));
      }
      if (x === x0) ctx.moveTo(x, lineY + y);
      else ctx.lineTo(x, lineY + y);
    }
    ctx.stroke();
    ctx.restore();
    if (him > 0.01) dot(ctx, W / 2, lineY, 12, C.gold, 30, him * inn);
  };

  const q1 = b(130);
  const q2 = b(131.6);
  const tr = b(133.4);
  return (
    <AbsoluteFill style={{ opacity: 1 - end }}>
      <Backdrop F={F} intensity={0.6 + 0.4 * pb(F, 130, 132)} />
      <AbsoluteFill style={{ opacity: inn }}>
        <CanvasLayer F={F} draw={draw} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + pb(F, 130, 144, ease.soft) * 0.03})` }}>
        <Mono style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", color: C.gold, fontSize: 24, letterSpacing: 14, opacity: pb(F, 130, 131) }}>R . I . P .</Mono>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 86, letterSpacing: 8, color: C.ink }}>
          <Rise text="别人" F={F} at={q1} stagger={2.4} />
          <Rise text="贪婪" F={F} at={q1 + 5} stagger={2.4} colorFor={() => C.red} />
          <Rise text="时，我" F={F} at={q1 + 10} stagger={2.4} />
          <Rise text="恐惧" F={F} at={q1 + 17} stagger={2.4} colorFor={() => C.green} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 86, letterSpacing: 8, color: C.ink }}>
          <Rise text="别人" F={F} at={q2} stagger={2.4} />
          <Rise text="恐惧" F={F} at={q2 + 5} stagger={2.4} colorFor={() => C.green} />
          <Rise text="时，我" F={F} at={q2 + 10} stagger={2.4} />
          <Rise text="贪婪" F={F} at={q2 + 17} stagger={2.4} colorFor={() => C.red} />
        </div>
        <Rule y={540} w={160} p={prog(F, tr - 6, tr + 10, ease.inOut)} color={C.goldDim} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 580, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 46, letterSpacing: 12, color: C.gold }}>
          <Rise text="致敬 · 沃伦·巴菲特" F={F} at={tr} stagger={2} />
        </div>
        <Mono style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", opacity: pb(F, 134.5, 135.5), letterSpacing: 8 }}>{NEWS.sub.replace("  ·  R.I.P.", "")}</Mono>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
