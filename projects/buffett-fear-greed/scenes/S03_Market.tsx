import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, SANS, MONO, W, H, b, pb, prog, ease, kickPulse, CanvasLayer, Marker, Mono, Backdrop, noise1, clamp, mix, wb, BEAT_F, designF } from "../lib/core";

// ─── price path, in WORLD beats (the chart's own clock) ───────────────────
// greed: 24 → 34 (peak) · freeze (tape-stop) · fear: → 45.2 (bottom) · rebound → 50
const KEYS: [number, number][] = [
  [23, 0.15], [24, 0.16], [25.5, 0.2], [27, 0.27], [28.5, 0.33], [30, 0.42], [31.5, 0.52], [32.5, 0.62], [33.3, 0.74], [34, 0.86],
  [34.8, 0.84], [35.5, 0.8], [36.5, 0.74], [37.5, 0.66], [38.5, 0.58], [39.5, 0.5], [40.5, 0.43], [41.5, 0.36], [42.5, 0.3],
  [43.5, 0.24], [44.3, 0.18], [45.2, 0.1], [46, 0.16], [47, 0.3], [48, 0.42], [49, 0.5], [50, 0.58], [51, 0.62],
];
const PEAK_W = 34;
const BOTTOM_W = 45.2;
const catmull = (w: number) => {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1][0] < w) i++;
  const p0 = KEYS[Math.max(0, i - 1)], p1 = KEYS[i], p2 = KEYS[i + 1], p3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const t = clamp((w - p1[0]) / (p2[0] - p1[0]));
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
};
const price = (w: number) => {
  const wig = 0.014 * noise1(w * 4, 11) + 0.006 * noise1(w * 11, 5);
  const keep = Math.min(Math.abs(w - PEAK_W), Math.abs(w - BOTTOM_W)) < 0.25 ? 0 : 1; // exact extremes
  return catmull(w) + wig * keep;
};
const X = (w: number) => 300 + (w - 24) * 56;
const Y = (p: number) => 960 - p * 640;

/** chart head (world beat) as a function of screen beat: tape-stop freeze 36→38, panic speed-up after */
const head = (Fb: number) => {
  if (Fb < 35) return Fb;
  if (Fb < 36) {
    const x = Fb - 35;
    return 35 + 0.5 * (1 - (1 - x) * (1 - x));
  }
  if (Fb < 38) return 35.5;
  return 35.5 + (Fb - 38) * ((50 - 35.5) / 12);
};

type Card = { beat: number; av: string; name: string; text: [string, string?][] };
const GREED: Card[] = [
  { beat: 26.5, av: "王", name: "同事 · 小王", text: [["这个月又赚了 "], ["+30%", C.red]] },
  { beat: 27.5, av: "群", name: "相亲相爱一家人", text: [["二姨：你怎么还不"], ["上车", C.red], ["？"]] },
  { beat: 28.5, av: "友", name: "朋友圈", text: [["又有 12 个人晒了"], ["收益截图", C.red]] },
  { beat: 29.5, av: "李", name: "楼下 · 李大爷", text: [["我也"], ["开户", C.red], ["了！"]] },
];
const FEAR: Card[] = [
  { beat: 38.6, av: "群", name: "相亲相爱一家人", text: [["又"], ["跌", C.green], ["了……"]] },
  { beat: 39.6, av: "王", name: "同事 · 小王", text: [["赶紧"], ["跑吧", C.green]] },
  { beat: 40.6, av: "新", name: "财经快讯", text: [["市场"], ["恐慌", C.green], ["情绪蔓延"]] },
  { beat: 41.6, av: "友", name: "朋友圈", text: [["这辈子"], ["再也不碰", C.green], ["了"]] },
];

const Feed: React.FC<{ F: number; cards: Card[]; until: number; tone: string }> = ({ F, cards, until, tone }) => {
  const out = pb(F, until, until + 0.8, ease.in);
  return (
    <div style={{ position: "absolute", left: 1290, top: 110, width: 520, opacity: 1 - out, transform: `translateX(${out * 40}px)` }}>
      {cards.map((c, i) => {
        const p = pb(F, c.beat - 0.15, c.beat + 0.35, ease.back);
        if (p <= 0) return null;
        const later = cards.slice(i + 1).reduce((s, c2) => s + pb(F, c2.beat - 0.15, c2.beat + 0.35, ease.out), 0);
        const active = 1 - clamp(later);
        const y = later * 96 + (1 - p) * -24;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top: y,
              width: 520,
              height: 82,
              borderRadius: 16,
              background: `rgba(237,227,209,${0.05 + 0.04 * active})`,
              border: `1px solid ${active > 0.5 ? tone : C.faint}`,
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 20px",
              boxSizing: "border-box",
              opacity: p * (0.45 + 0.55 * active),
              transform: `scale(${0.94 + 0.06 * p})`,
            }}
          >
            <div style={{ width: 48, height: 48, borderRadius: 24, background: C.faint, color: C.ink, fontFamily: SANS, fontWeight: 700, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
              {c.av}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 20, color: C.dim }}>{c.name}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 29, color: C.ink, whiteSpace: "nowrap" }}>
                {c.text.map(([s, col], k) => (
                  <span key={k} style={{ color: col ?? C.ink }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Pin: React.FC<{ x: number; y: number; F: number; at: number; text: string; color: string; up: boolean }> = ({ x, y, F, at, text, color, up }) => {
  const p = pb(F, at, at + 0.6, ease.back);
  if (p <= 0) return null;
  const len = 92 * p;
  if (!up) {
    // horizontal tag to the left (keeps the caption area clear)
    return (
      <div style={{ position: "absolute", left: x, top: y, opacity: clamp(p * 2) }}>
        <div style={{ position: "absolute", left: -len, top: -1, width: len, height: 2, background: `repeating-linear-gradient(90deg, ${color} 0 6px, transparent 6px 11px)` }} />
        <div style={{ position: "absolute", left: -len - 236, width: 228, top: -26, textAlign: "right" }}>
          <span style={{ display: "inline-block", fontFamily: SERIF, fontWeight: 900, fontSize: 36, color: C.bg, background: color, padding: "4px 18px", borderRadius: 6, transform: `scale(${p})`, transformOrigin: "100% 50%" }}>{text}</span>
        </div>
        <div style={{ position: "absolute", left: -9, top: -9, width: 18, height: 18, borderRadius: 9, border: `3px solid ${color}`, background: C.bg }} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: clamp(p * 2) }}>
      <div style={{ position: "absolute", left: -1, top: -len, width: 2, height: len, background: `repeating-linear-gradient(0deg, ${color} 0 6px, transparent 6px 11px)` }} />
      <div style={{ position: "absolute", left: -130, width: 260, top: -len - 62, textAlign: "center" }}>
        <span style={{ display: "inline-block", fontFamily: SERIF, fontWeight: 900, fontSize: 36, color: C.bg, background: color, padding: "4px 18px", borderRadius: 6, transform: `scale(${p})` }}>{text}</span>
      </div>
      <div style={{ position: "absolute", left: -9, top: -9, width: 18, height: 18, borderRadius: 9, border: `3px solid ${color}`, background: C.bg }} />
    </div>
  );
};

export const S03Market: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  const Fb = F / BEAT_F;
  const h = head(Fb);
  const hx = X(h);
  const hy = Y(price(h));
  const frozen = Fb >= 36 && Fb < 38 ? 1 : 0;
  const freezeAmt = Math.min(pb(F, 35.4, 36.2), 1 - pb(F, 37.8, 38.3));

  const draw = (ctx: CanvasRenderingContext2D) => {
    // grid
    ctx.save();
    ctx.strokeStyle = C.ghost;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 10]);
    for (let p = 0.2; p < 1; p += 0.2) {
      ctx.beginPath();
      ctx.moveTo(220, Y(p));
      ctx.lineTo(1840, Y(p));
      ctx.stroke();
    }
    ctx.restore();
    // line, coloured by slope (red 涨 / green 跌)
    const step = 0.08;
    const pts: [number, number, number][] = [];
    for (let w = 23.6; w <= h + 1e-6; w += step) pts.push([X(w), Y(price(w)), w]);
    pts.push([hx, hy, h]);
    // fill
    if (pts.length > 1) {
      const up = price(h) >= price(h - 0.3);
      const g = ctx.createLinearGradient(0, 380, 0, 980);
      g.addColorStop(0, up ? "rgba(229,83,75,0.16)" : "rgba(61,176,125,0.16)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], 980);
      for (const p of pts) ctx.lineTo(p[0], p[1]);
      ctx.lineTo(hx, 980);
      ctx.closePath();
      ctx.fill();
    }
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1, w] = pts[i];
      const rising = y1 <= y0;
      const fade = clamp((w - 23.6) / 1.2);
      ctx.strokeStyle = rising ? C.red : C.green;
      ctx.globalAlpha = fade;
      ctx.shadowColor = ctx.strokeStyle as string;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // head glow
    const rising = price(h) >= price(h - 0.15);
    ctx.fillStyle = rising ? "#FFB0A8" : "#A8F0CF";
    ctx.shadowColor = rising ? C.red : C.green;
    ctx.shadowBlur = 26 + 30 * kickPulse(F);
    ctx.beginPath();
    ctx.arc(hx, hy, 6 + 3 * kickPulse(F), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  // ── 你: sideline → jumps in → rides → jumps out ──
  const SIDE = { x: 140, y: 700 };
  const jIn0 = wb("A3", "冲"), jIn1 = jIn0 + 0.8;
  const jOut0 = 45.4, jOut1 = 46.2;
  let mx = SIDE.x, my = SIDE.y;
  const arc = (a: { x: number; y: number }, z: { x: number; y: number }, p: number, lift: number) => ({
    x: mix(a.x, z.x, p),
    y: mix(a.y, z.y, p) - Math.sin(Math.PI * p) * lift,
  });
  if (Fb >= jIn0 && Fb < jOut0) {
    const ride = { x: hx, y: hy };
    if (Fb < jIn1) {
      const p = ease.inOut(clamp((Fb - jIn0) / (jIn1 - jIn0)));
      const tgt = { x: X(head(jIn1)), y: Y(price(head(jIn1))) };
      ({ x: mx, y: my } = arc(SIDE, tgt, p, 220));
    } else {
      mx = ride.x;
      my = ride.y;
    }
    // fear: shaking while riding down
    const shake = Fb > 38 ? clamp((Fb - 38) / 6) * 9 : 0;
    mx += shake * noise1(F / 1.3, 21);
    my += shake * noise1(F / 1.3, 22);
  } else if (Fb >= jOut0) {
    const p = ease.inOut(clamp((Fb - jOut0) / (jOut1 - jOut0)));
    const from = { x: X(head(jOut0)), y: Y(price(head(jOut0))) };
    ({ x: mx, y: my } = arc(from, SIDE, p, 160));
  } else {
    my += Math.sin((Fb * Math.PI) / 2) * 4;
  }
  const heartAt = wb("A2", "心动");
  const halo = Fb > heartAt && Fb < heartAt + 2.5 ? ((Fb - heartAt) % 1) : 0;

  // camera: push toward the summit, freeze, release; pull back at the end to show both pins
  const push = pb(F, 32.5, 35, ease.inOut) * (1 - pb(F, 37.6, 39, ease.inOut));
  const pull = pb(F, 48, 50, ease.inOut);
  const scale = 1 + 0.1 * push - 0.03 * pull;
  const ox = X(PEAK_W), oy = Y(price(PEAK_W));

  const sideLabel = Math.min(1, 1 - pb(F, jIn0, jIn0 + 0.4) + pb(F, jOut1, jOut1 + 0.5));

  return (
    <AbsoluteFill>
      <Backdrop F={F} glow={Fb < 37 ? "rgba(229,83,75,0.08)" : "rgba(61,176,125,0.08)"} />
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${ox}px ${oy}px`, filter: freezeAmt > 0 ? `saturate(${1 - 0.75 * freezeAmt}) brightness(${1 - 0.15 * freezeAmt})` : undefined }}>
        <CanvasLayer F={F} draw={draw} />
        <Pin x={X(PEAK_W)} y={Y(price(PEAK_W))} F={F} at={wb("A4", "站")} text="你买在这里" color={C.red} up />
        <Pin x={X(BOTTOM_W)} y={Y(price(BOTTOM_W))} F={F} at={wb("A7", "卖")} text="你卖在这里" color={C.green} up={false} />
        {/* sideline */}
        <div style={{ position: "absolute", left: SIDE.x - 70, top: SIDE.y + 34, width: 140, textAlign: "center", opacity: 0.8 * sideLabel }}>
          <div style={{ height: 2, background: C.faint, marginBottom: 10 }} />
          <Mono style={{ fontSize: 20 }}>场 外</Mono>
        </div>
        {halo > 0 && <Marker x={mx} y={my} F={F} color={C.red} r={13} halo={0.5 + halo} alpha={1 - halo} />}
        <Marker x={mx} y={my} label="你" F={F} r={14} labelSize={38} />
      </AbsoluteFill>
      <Feed F={F} cards={GREED} until={31.2} tone={C.redDim} />
      <Feed F={F} cards={FEAR} until={44.5} tone={C.greenDim} />
      <Mono style={{ position: "absolute", left: 110, top: 84 }}>某只热门股 · 日线</Mono>
      <div style={{ position: "absolute", left: 110, top: 124, fontFamily: MONO, fontSize: 26, letterSpacing: 2, color: price(h) >= price(h - 0.2) ? C.red : C.green }}>
        {(12 + price(h) * 40).toFixed(2)}
        <span style={{ fontSize: 20, marginLeft: 14 }}>{`${price(h) >= 0.16 ? "+" : ""}${(((price(h) - 0.16) / 0.4) * 100).toFixed(1)}%`}</span>
      </div>
      {frozen > 0 && (
        <Mono style={{ position: "absolute", right: 110, top: 960, color: C.dim, opacity: freezeAmt }}>{"Ⅱ"}</Mono>
      )}
    </AbsoluteFill>
  );
};
