import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, MONO, W, H, b, pb, prog, ease, kickPulse, CanvasLayer, Marker, Backdrop, Rise, Mono, noise1, clamp, mix, wb, BEAT_F, seeded, dot, lerpColor, designF } from "../lib/core";

// ── part A: the rule is bigger than stocks
const WORDS = [
  { t: "选专业", x: 470, y: 300, n: 95.5 },
  { t: "找工作", x: 1450, y: 300, n: 96.5 },
  { t: "买房子", x: 470, y: 650, n: 97.5 },
  { t: "去哪座城市", x: 1450, y: 650, n: 98.5 },
];

// ── part B/C: the road (素材库 reference:firewater-time-depth — near = now, far = later)
const VP = { x: 960, y: 330 };
const LANE_L = { bl: 230, br: 860, tl: 925, tr: 945 };
const LANE_R = { bl: 1060, br: 1690, tl: 975, tr: 995 };
const ND = 120;
const CROWD = Array.from({ length: ND }, (_, i) => ({ s0: seeded(`s${i}`), u: 0.08 + seeded(`u${i}`) * 0.84, v: 0.0045 + seeded(`v${i}`) * 0.003 }));
const lanePos = (lane: typeof LANE_L, s: number, u: number) => {
  const k = Math.pow(1 - s, 1.7); // 1 near, 0 at the horizon
  const y = VP.y + (H - VP.y) * k;
  const xl = mix(lane.tl, lane.bl, k);
  const xr = mix(lane.tr, lane.br, k);
  return { x: mix(xl, xr, u), y, k };
};

// ── part D: hot / cold dial (素材库 reference:firewater-tether — slow pull, quick snap back, slight overshoot)
const spring = (t: number) => (t <= 0 ? 1 : Math.exp(-7 * t) * Math.cos(7.5 * t));
const needleAngle = (Fb: number, start: number, release: number, target: number) => {
  if (Fb < start) return 0;
  if (Fb < release) return target * ease.soft(clamp((Fb - start) / Math.max(0.5, release - start - 0.3)));
  return target * spring(Fb - release);
};

export const S07Life: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  const Fb = F / BEAT_F;

  // ── A
  const aOut = pb(F, 99.5, 100.2, ease.in);
  const stock = pb(F, 94, 94.6);
  // ── B/C
  const road = Math.min(pb(F, 99.8, 100.6), 1 - pb(F, 109.4, 110, ease.in));
  const freezeAt = wb("D3", "不敢动");
  const chanceAt = wb("D3", "机会");
  const pauseAt = wb("D2", "先停");
  const crowdS = (i: number) => {
    const c = CROWD[i];
    const tEnd = Math.min(F, b(freezeAt));
    return (c.s0 + c.v * (tEnd - b(99))) % 1;
  };
  const frozen = pb(F, freezeAt, freezeAt + 1);
  const dawn = pb(F, chanceAt - 0.4, chanceAt + 1.2);
  // gold dot: walks up, stops, then turns into the empty lane
  let gx = 960, gy = H + 40, gk = 1;
  if (Fb < pauseAt) {
    gy = mix(H + 40, 880, ease.out(clamp((Fb - 100) / (pauseAt - 100))));
  } else if (Fb < chanceAt) {
    gy = 880;
  } else {
    const p = ease.inOut(clamp((Fb - chanceAt) / 2.4));
    const tgt = lanePos(LANE_R, 0.42, 0.45);
    gx = mix(960, tgt.x, p);
    gy = mix(880, tgt.y, p);
    gk = mix(1, 0.55, p);
  }
  const drawRoad = (ctx: CanvasRenderingContext2D) => {
    if (road <= 0) return;
    ctx.save();
    ctx.globalAlpha = road;
    // dawn behind the empty lane
    if (dawn > 0) {
      const g = ctx.createRadialGradient(LANE_R.tr, VP.y, 10, LANE_R.tr, VP.y, 620);
      g.addColorStop(0, `rgba(255,214,150,${0.45 * dawn})`);
      g.addColorStop(0.35, `rgba(210,170,95,${0.16 * dawn})`);
      g.addColorStop(1, "rgba(210,170,95,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    // horizon
    ctx.strokeStyle = C.faint;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, VP.y);
    ctx.lineTo(W, VP.y);
    ctx.stroke();
    // lanes
    for (const [lane, fill] of [
      [LANE_L, "rgba(237,227,209,0.035)"],
      [LANE_R, `rgba(210,170,95,${0.03 + 0.1 * dawn})`],
    ] as const) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(lane.bl, H);
      ctx.lineTo(lane.tl, VP.y);
      ctx.lineTo(lane.tr, VP.y);
      ctx.lineTo(lane.br, H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = lane === LANE_R ? `rgba(210,170,95,${0.25 + 0.5 * dawn})` : C.faint;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lane.bl, H);
      ctx.lineTo(lane.tl, VP.y);
      ctx.moveTo(lane.br, H);
      ctx.lineTo(lane.tr, VP.y);
      ctx.stroke();
      // dashed centre marks receding
      ctx.strokeStyle = lane === LANE_R ? `rgba(210,170,95,${0.2 + 0.4 * dawn})` : "rgba(237,227,209,0.10)";
      for (let k = 0; k < 14; k++) {
        const s = ((k / 14 + (lane === LANE_L ? (Math.min(F, b(freezeAt)) * 0.004) % (1 / 14) : 0)) % 1);
        const a = lanePos(lane, s, 0.5), z = lanePos(lane, Math.min(0.999, s + 0.025), 0.5);
        ctx.lineWidth = 1 + 4 * a.k;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(z.x, z.y);
        ctx.stroke();
      }
    }
    // crowd in the busy lane
    for (let i = 0; i < ND; i++) {
      const p = lanePos(LANE_L, crowdS(i), CROWD[i].u);
      const col = lerpColor("#EDE3D1", "#5f8f7a", frozen);
      dot(ctx, p.x + 3 * noise1(F / 6 + i, i) * (1 - frozen), p.y, 2 + 11 * p.k, col, 0, (0.25 + 0.5 * p.k) * (1 - 0.4 * frozen));
    }
    // opportunities glinting along the empty lane
    if (dawn > 0) {
      for (let i = 0; i < 22; i++) {
        const s = seeded(`g${i}`) * 0.85;
        const p = lanePos(LANE_R, s, 0.15 + seeded(`gu${i}`) * 0.7);
        const tw = 0.5 + 0.5 * Math.sin(F / 5 + i * 1.7);
        dot(ctx, p.x, p.y, 1.5 + 4 * p.k, "#FFE2A8", 14, dawn * tw * 0.9);
      }
    }
    ctx.restore();
  };

  // ── D: dial
  const dial = Math.min(pb(F, 109.8, 110.4), 1 - pb(F, 120.4, 121, ease.in));
  const coolAt = wb("D4", "冷静");
  const braveAt = wb("D5", "勇敢");
  const ang = Fb < 114.8 ? needleAngle(Fb, 110, coolAt, 64) : needleAngle(Fb, 115, braveAt, -64);
  const CXd = 960, CYd = 640, R = 360;
  const centred = Fb > coolAt ? Math.exp(-Math.abs(ang) / 6) * (Fb < 115 || Fb > braveAt ? 1 : 0) : 0;
  const drawDial = (ctx: CanvasRenderingContext2D) => {
    if (dial <= 0) return;
    ctx.save();
    ctx.globalAlpha = dial;
    // arc: green (cold) → gold (calm) → red (hot)
    const segs = 80;
    for (let k = 0; k < segs; k++) {
      const p = k / segs;
      const a0 = Math.PI + p * Math.PI, a1 = Math.PI + ((k + 1) / segs) * Math.PI;
      const col = p < 0.5 ? lerpColor("#3DB07D", "#D2AA5F", p * 2) : lerpColor("#D2AA5F", "#E5534B", (p - 0.5) * 2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 10;
      ctx.globalAlpha = dial * (0.35 + 0.65 * Math.exp(-(((p - (0.5 + ang / 180)) / 0.08) ** 2)));
      ctx.beginPath();
      ctx.arc(CXd, CYd, R, a0, a1 + 0.004);
      ctx.stroke();
    }
    ctx.globalAlpha = dial;
    // ticks
    ctx.strokeStyle = C.faint;
    ctx.lineWidth = 2;
    for (let k = 0; k <= 20; k++) {
      const a = Math.PI + (k / 20) * Math.PI;
      const r0 = R + 22, r1 = R + (k % 5 === 0 ? 46 : 34);
      ctx.beginPath();
      ctx.moveTo(CXd + Math.cos(a) * r0, CYd + Math.sin(a) * r0);
      ctx.lineTo(CXd + Math.cos(a) * r1, CYd + Math.sin(a) * r1);
      ctx.stroke();
    }
    // centre glow when back to calm
    if (centred > 0.05) {
      const g = ctx.createRadialGradient(CXd, CYd - R, 0, CXd, CYd - R, 160);
      g.addColorStop(0, `rgba(255,214,150,${0.5 * centred})`);
      g.addColorStop(1, "rgba(210,170,95,0)");
      ctx.fillStyle = g;
      ctx.fillRect(CXd - 200, CYd - R - 200, 400, 400);
    }
    // needle
    const a = -Math.PI / 2 + (ang * Math.PI) / 180;
    const tipCol = ang > 8 ? C.red : ang < -8 ? C.green : C.gold;
    ctx.strokeStyle = tipCol;
    ctx.shadowColor = tipCol;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(CXd, CYd);
    ctx.lineTo(CXd + Math.cos(a) * (R - 40), CYd + Math.sin(a) * (R - 40));
    ctx.stroke();
    ctx.shadowBlur = 0;
    dot(ctx, CXd, CYd, 14, C.gold, 20, 1);
    ctx.restore();
  };
  const d4 = Math.min(pb(F, 110, 110.5), 1 - pb(F, 114.4, 114.9, ease.in));
  const d5 = Math.min(pb(F, 115, 115.5), 1 - pb(F, 120.2, 120.8, ease.in));

  return (
    <AbsoluteFill>
      <Backdrop F={F} />
      {/* A — not only stocks */}
      {aOut < 1 && (
        <AbsoluteFill style={{ opacity: 1 - aOut, transform: `scale(${1 - 0.15 * aOut})` }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            {WORDS.map((w, i) => {
              const p = pb(F, w.n, w.n + 0.6);
              return <line key={i} x1={960} y1={480} x2={mix(960, w.x, p)} y2={mix(480, w.y + 10, p)} stroke={C.goldDim} strokeWidth={2} strokeDasharray="6 10" />;
            })}
          </svg>
          <div style={{ position: "absolute", left: 760, width: 400, top: 400, textAlign: "center", opacity: stock }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 110, color: C.ink, letterSpacing: 10 }}>股票</div>
          </div>
          {WORDS.map((w, i) => {
            const at = w.n;
            const p = pb(F, at, at + 0.5, ease.back);
            return (
              <div key={i} style={{ position: "absolute", left: w.x - 250, width: 500, top: w.y - 40, textAlign: "center", opacity: clamp(p), transform: `scale(${0.7 + 0.3 * p})`, fontFamily: SERIF, fontWeight: 700, fontSize: 64, color: C.gold, letterSpacing: 8 }}>
                {w.t}
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* B/C — the road */}
      <CanvasLayer F={F} draw={(ctx) => { drawRoad(ctx); drawDial(ctx); }} />
      {road > 0 && (
        <>
          <div style={{ position: "absolute", left: 640, width: 300, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.red, opacity: road * 0.85 * (1 - 0.5 * frozen), letterSpacing: 8 }}>热门</div>
          <div style={{ position: "absolute", left: 990, width: 300, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.green, opacity: road * 0.85 * (1 - dawn), letterSpacing: 8 }}>冷门</div>
          <div style={{ position: "absolute", left: 990, width: 300, top: 236, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: C.gold, opacity: road * dawn, letterSpacing: 10, textShadow: "0 0 26px rgba(255,214,150,0.6)", transform: `scale(${0.8 + 0.2 * dawn})` }}>机会</div>
          <AbsoluteFill style={{ opacity: road }}>
            <Marker x={gx} y={gy} label="你" F={F} r={15 * gk} labelSize={38 * gk} halo={Fb > pauseAt && Fb < pauseAt + 1 ? Fb - pauseAt : 0} />
          </AbsoluteFill>
          {/* pause mark on 先停一停 */}
          <div style={{ position: "absolute", left: 1000, top: 846, opacity: Math.min(pb(F, pauseAt, pauseAt + 0.3), 1 - pb(F, chanceAt - 0.5, chanceAt)) * road, display: "flex", gap: 7 }}>
            <div style={{ width: 8, height: 34, background: C.gold, borderRadius: 2 }} />
            <div style={{ width: 8, height: 34, background: C.gold, borderRadius: 2 }} />
          </div>
        </>
      )}

      {/* D — dial labels + words */}
      {dial > 0 && (
        <>
          <div style={{ position: "absolute", left: CXd - R - 150, top: CYd - 60, fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: C.green, opacity: dial }}>冷</div>
          <div style={{ position: "absolute", left: CXd + R + 86, top: CYd - 60, fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: C.red, opacity: dial }}>热</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 84, letterSpacing: 8, opacity: d4 }}>
            <Rise text="热的时候，" F={F} at={b(110)} stagger={2} colorFor={() => C.red} />
            <Rise text="冷静一点。" F={F} at={b(coolAt)} stagger={2.4} colorFor={() => C.gold} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 84, letterSpacing: 8, opacity: d5 }}>
            <Rise text="冷的时候，" F={F} at={b(115)} stagger={2} colorFor={() => C.green} />
            <Rise text="勇敢一点。" F={F} at={b(braveAt)} stagger={2.4} colorFor={() => C.gold} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
