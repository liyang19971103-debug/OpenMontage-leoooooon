// The recurring painting: misty mountains, a river, an arched bridge and two
// little figures — 斗笠 (A, from the left) and 油纸伞 (B, from the right).
// Used by the hook, the flashback, the hand-scroll and the outro.
import { applyCam, bridge, Cam, figure, hash, mist, mountains, ripples, thread } from "./ink";

export type BridgeOpts = {
  t: number; // seconds (for drift / ripples)
  cam: Cam;
  ax: number; // figure A x (world)
  bx: number; // figure B x (world)
  walkA: number;
  walkB: number;
  thread?: "slack" | "burn" | "draw" | "knot" | "none";
  threadLen?: number;
  sagMax?: number;
  burn?: number; // 0..1 burn progress (from the middle outward)
  drawA?: number; // 0..1 how much of the thread figure A has drawn (outro)
  drawB?: number;
  glow?: number;
  sun?: number; // 0..1 vermilion sun opacity (outro)
  inkAlpha?: number; // global ink strength (flashback = lighter)
  W: number;
  H: number;
};

export const WATER_Y = 770;
export const BRIDGE = { cx: 960, w: 820 };

export const paintBridgeScene = (ctx: CanvasRenderingContext2D, o: BridgeOpts) => {
  const { t, cam, W, H } = o;
  const ia = o.inkAlpha ?? 1;
  // sky: vermilion sun (selective colour)
  if (o.sun) {
    applyCam(ctx, cam, W, H, 0.15);
    const g = ctx.createRadialGradient(1500, 400, 0, 1500, 400, 110);
    g.addColorStop(0, `rgba(205,58,36,${0.92 * o.sun})`);
    g.addColorStop(0.92, `rgba(194,49,31,${0.85 * o.sun})`);
    g.addColorStop(1, `rgba(194,49,31,0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(1500, 400, 110, 0, Math.PI * 2);
    ctx.fill();
  }
  // far range
  applyCam(ctx, cam, W, H, 0.25);
  mountains(ctx, { seed: 11, x0: -600, x1: 2500, base: 600, amp: 330, freq: 0.0032, alpha: 0.2 * ia, fade: 160, blur: 2.5, peaks: 0.9, texture: 0.4 });
  mist(ctx, 700 + Math.sin(t * 0.2) * 60, 560, 2200, 180, 0.85);
  // mid range
  applyCam(ctx, cam, W, H, 0.55);
  mountains(ctx, { seed: 23, x0: -500, x1: 2400, base: 690, amp: 230, freq: 0.0045, alpha: 0.42 * ia, fade: 140, blur: 0.8, peaks: 0.7, texture: 0.8 });
  mist(ctx, 1200 - t * 14, 660, 1600, 130, 0.9);
  mist(ctx, 300 + t * 10, 700, 1300, 110, 0.8);
  // near cliffs + pines
  applyCam(ctx, cam, W, H, 1);
  mountains(ctx, { seed: 37, x0: -400, x1: 430, base: 800, amp: 260, freq: 0.006, alpha: 0.85 * ia, fade: 90, peaks: 0.5, texture: 1.6 });
  mountains(ctx, { seed: 41, x0: 1490, x1: 2320, base: 800, amp: 230, freq: 0.006, alpha: 0.82 * ia, fade: 90, peaks: 0.5, texture: 1.6 });
  pine(ctx, 230, 600, 1.0, 5, ia);
  pine(ctx, 1700, 610, 0.8, 9, ia);
  // water
  ripples(ctx, -300, 2200, WATER_Y + 6, 1180, t, 0.16 * ia, 3);
  // bridge
  const deckY = bridge(ctx, BRIDGE.cx, WATER_Y, BRIDGE.w, ia);
  mist(ctx, 960 + Math.sin(t * 0.4) * 80, WATER_Y + 20, 1400, 70, 0.55);
  // figures
  const ya = deckY(o.ax), yb = deckY(o.bx);
  const ha = figure(ctx, o.ax, ya, 118, "hat", o.walkA, 1, ia);
  const hb = figure(ctx, o.bx, yb, 112, "umbrella", o.walkB, -1, ia);
  const A = { x: ha.hx, y: ha.hy }, B = { x: hb.hx, y: hb.hy };
  const d = Math.max(1, B.x - A.x);
  const L = o.threadLen ?? 640;
  const sag = Math.min(o.sagMax ?? 300, d >= L ? 6 : Math.sqrt(Math.max(0, L * L - d * d)) * 0.62 + 6);
  const glow = o.glow ?? 16;
  const mode = o.thread ?? "slack";
  let P: ((u: number) => number[]) | undefined;
  if (mode === "slack" || mode === "knot") {
    P = thread(ctx, A, B, { sag, glow, width: 3.2, tremble: 1.5, t });
  } else if (mode === "burn") {
    const b = o.burn ?? 0;
    P = thread(ctx, A, B, { sag, glow: glow * (1 - b), from: 0, to: 0.5 - b * 0.5, width: 3.2 });
    thread(ctx, A, B, { sag, glow: glow * (1 - b), from: 0.5 + b * 0.5, to: 1, width: 3.2 });
  } else if (mode === "draw") {
    const da = o.drawA ?? 0, db = o.drawB ?? 0;
    P = thread(ctx, A, B, { sag, glow, from: 0, to: 0.5 * da, width: 3.2 });
    thread(ctx, A, B, { sag, glow, from: 1 - 0.5 * db, to: 1, width: 3.2 });
  }
  return { A, B, sag, P, deckY };
};

/** a leaning pine (松) on a cliff */
export const pine = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, seed: number, ia = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = `rgba(22,20,15,${0.9 * ia})`;
  ctx.lineCap = "round";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(10, -50, -20, -90, 30, -150);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const py = -50 - i * 24;
    const px = (i % 2 ? 1 : -1) * 10 + 5 + i * 5;
    const len = 60 + hash(i, seed) * 50;
    const dir = i % 2 ? 1 : -1;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + dir * len, py - 8);
    ctx.stroke();
    // needle clump: flat ink cloud
    ctx.fillStyle = `rgba(22,20,15,${0.72 * ia})`;
    ctx.beginPath();
    ctx.ellipse(px + dir * len * 0.7, py - 14, len * 0.55, 12, dir * -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(22,20,15,${0.5 * ia})`;
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 14; k++) {
      const nx = px + dir * len * (0.25 + k / 18);
      ctx.beginPath();
      ctx.moveTo(nx, py - 14);
      ctx.lineTo(nx - 6 + hash(k, seed + i) * 12, py - 30 - hash(k, seed) * 8);
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(22,20,15,${0.9 * ia})`;
  }
  ctx.restore();
};
