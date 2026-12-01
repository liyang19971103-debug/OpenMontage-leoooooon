// Canvas painting kit: 山水 ridges with mist at their feet, 皴 texture strokes,
// mist bands, 点景人物 (斗笠 / 油纸伞 figures), arched bridge, 扁舟, the red
// thread, Go board and stones, ink splats. Everything is seeded → deterministic.

export const hash = (n: number, seed = 0) => {
  const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
export const vnoise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  return hash(i, seed) * (1 - smooth(f)) + hash(i + 1, seed) * smooth(f);
};
export const fbm = (x: number, seed = 0, oct = 5) => {
  let a = 0.5, s = 0, n = 0, fr = 1;
  for (let o = 0; o < oct; o++) {
    s += a * vnoise(x * fr, seed + o * 17);
    n += a;
    a *= 0.5;
    fr *= 2.03;
  }
  return s / n;
};

export type Cam = { x: number; y: number; z: number; rot?: number }; // world point at screen centre, zoom
export const applyCam = (ctx: CanvasRenderingContext2D, cam: Cam, W: number, H: number, parallax = 1) => {
  const z = 1 + (cam.z - 1) * parallax;
  const cx = W / 2 + (cam.x - W / 2) * parallax;
  const cy = H / 2 + (cam.y - H / 2) * parallax;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(W / 2, H / 2);
  if (cam.rot) ctx.rotate(cam.rot * parallax);
  ctx.scale(z, z);
  ctx.translate(-cx, -cy);
};

const ink = (a: number) => `rgba(22,20,15,${a})`;

/** One mountain range. Ridge drawn dark, washing out to paper (mist) below. */
const paintMountains = (
  ctx: CanvasRenderingContext2D,
  o: { seed: number; x0: number; x1: number; base: number; amp: number; freq: number; alpha: number; fade: number; blur?: number; peaks?: number; texture?: number; color?: string },
) => {
  const { seed, x0, x1, base, amp, freq, alpha, fade } = o;
  const pts: [number, number][] = [];
  let top = base;
  for (let x = x0; x <= x1; x += 5) {
    const u = x * freq;
    const r = fbm(u, seed, 5);
    const ridged = 1 - Math.abs(fbm(u * 0.55, seed + 9, 4) * 2 - 1);
    const pk = Math.pow(Math.max(0, Math.sin(u * 0.9 + seed) * 0.5 + 0.5), 3) * (o.peaks ?? 0.6);
    const y = base - amp * (0.35 * r + 0.55 * ridged * ridged + pk);
    pts.push([x, y]);
    top = Math.min(top, y);
  }
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, base + fade);
  const col = o.color ?? "22,20,15";
  g.addColorStop(0, `rgba(${col},${alpha})`);
  g.addColorStop(0.35, `rgba(${col},${alpha * 0.75})`);
  g.addColorStop(0.75, `rgba(${col},${alpha * 0.18})`);
  g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], base + fade);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(pts[pts.length - 1][0], base + fade);
  ctx.closePath();
  ctx.fill();
  // ridge line: a dry brush contour
  ctx.strokeStyle = `rgba(${col},${Math.min(1, alpha * 1.25)})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + (hash(i, seed) - 0.5) * 1.5) : ctx.moveTo(x, y)));
  ctx.stroke();
  // 皴 texture strokes
  const n = Math.floor((o.texture ?? 1) * (x1 - x0) / 14);
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const k = Math.floor(hash(i, seed + 3) * pts.length);
    const [x, y] = pts[k];
    const len = 10 + hash(i, seed + 4) * 50;
    const dir = (hash(i, seed + 5) - 0.5) * 0.9;
    const d = hash(i, seed + 6) * (base - y) * 0.55;
    ctx.strokeStyle = `rgba(${col},${alpha * (0.12 + hash(i, seed + 7) * 0.25)})`;
    ctx.lineWidth = 0.8 + hash(i, seed + 8) * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y + d);
    ctx.quadraticCurveTo(x + dir * len * 0.5, y + d + len * 0.5, x + dir * len, y + d + len);
    ctx.stroke();
  }
  // 苔点 moss dots on near ridges
  if ((o.texture ?? 1) > 1.2) {
    for (let i = 0; i < n / 3; i++) {
      const k = Math.floor(hash(i, seed + 13) * pts.length);
      const [x, y] = pts[k];
      ctx.fillStyle = `rgba(${col},${alpha * 0.8})`;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 2 + hash(i, seed) * 3, 1.5 + hash(i, seed + 1) * 2, hash(i, 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  return pts;
};

type MountainOpts = Parameters<typeof paintMountains>[1];
const MOUNTAIN_CACHE = new Map<string, { img: HTMLCanvasElement; ox: number; oy: number; pts: [number, number][] }>();

/** One mountain range (cached). The layer is static in world space, so it is
 * painted (and blurred) once into an offscreen canvas and then just drawn
 * through the current camera transform every frame — ~10× faster renders. */
export const mountains = (ctx: CanvasRenderingContext2D, o: MountainOpts) => {
  const key = JSON.stringify(o);
  let c = MOUNTAIN_CACHE.get(key);
  if (!c) {
    const pad = 40 + (o.blur ?? 0) * 4;
    const ox = o.x0 - pad, oy = o.base - o.amp * 2.2 - pad;
    const w = Math.ceil(o.x1 - o.x0 + pad * 2), h = Math.ceil(o.base + o.fade - oy + pad);
    const raw = document.createElement("canvas");
    raw.width = w;
    raw.height = h;
    const rc = raw.getContext("2d")!;
    rc.translate(-ox, -oy);
    const pts = paintMountains(rc, o);
    let img = raw;
    if (o.blur) {
      img = document.createElement("canvas");
      img.width = w;
      img.height = h;
      const bc = img.getContext("2d")!;
      bc.filter = `blur(${o.blur}px)`;
      bc.drawImage(raw, 0, 0);
    }
    c = { img, ox, oy, pts };
    MOUNTAIN_CACHE.set(key, c);
  }
  ctx.drawImage(c.img, c.ox, c.oy);
  return c.pts;
};

/** Soft horizontal mist band drifting with time. */
export const mist = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, a: number, color = "238,231,216") => {
  ctx.save();
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${color},${a})`);
  g.addColorStop(0.6, `rgba(${color},${a * 0.5})`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.translate(x, y);
  ctx.scale(w / 2, h / 2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

/** Little figure (点景人物). kind: 'hat' (斗笠) or 'umbrella' (油纸伞). x,y = feet. */
export const figure = (ctx: CanvasRenderingContext2D, x: number, y: number, h: number, kind: "hat" | "umbrella", walk: number, facing: 1 | -1, alpha = 1, color = "22,20,15") => {
  const c = (a: number) => `rgba(${color},${a * alpha})`;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const s = h / 100;
  ctx.scale(s, s);
  const bob = Math.abs(Math.sin(walk * Math.PI)) * 2.2;
  ctx.translate(0, -bob);
  // legs (only the lower part shows under the robe)
  const sw = Math.sin(walk * Math.PI) * 9;
  ctx.strokeStyle = c(0.9);
  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-3, -16);
  ctx.lineTo(-3 + sw, 0 + bob);
  ctx.moveTo(3, -16);
  ctx.lineTo(3 - sw, 0 + bob);
  ctx.stroke();
  // robe — brushy trapezoid
  ctx.fillStyle = c(0.92);
  ctx.beginPath();
  ctx.moveTo(-7, -62);
  ctx.quadraticCurveTo(-14, -40, -17 - sw * 0.25, -12);
  ctx.quadraticCurveTo(0, -8, 16 + sw * 0.25, -13);
  ctx.quadraticCurveTo(12, -40, 7, -62);
  ctx.closePath();
  ctx.fill();
  // sleeve
  ctx.fillStyle = c(0.75);
  ctx.beginPath();
  ctx.moveTo(5, -58);
  ctx.quadraticCurveTo(18, -46, 15, -34);
  ctx.quadraticCurveTo(8, -38, 3, -46);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.fillStyle = c(0.95);
  ctx.beginPath();
  ctx.arc(0, -70, 7.5, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "hat") {
    ctx.fillStyle = c(0.95);
    ctx.beginPath();
    ctx.moveTo(-22, -70);
    ctx.quadraticCurveTo(0, -92, 22, -70);
    ctx.quadraticCurveTo(0, -74, -22, -70);
    ctx.fill();
  } else {
    // umbrella held over the shoulder
    ctx.strokeStyle = c(0.9);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -44);
    ctx.lineTo(-4, -104);
    ctx.stroke();
    ctx.fillStyle = c(0.55);
    ctx.beginPath();
    ctx.moveTo(-40, -96);
    ctx.quadraticCurveTo(-6, -128, 30, -106);
    ctx.quadraticCurveTo(-5, -104, -40, -96);
    ctx.fill();
    ctx.strokeStyle = c(0.9);
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-4, -104);
      ctx.lineTo(-40 + i * 17, -97 - i * 2.3);
      ctx.stroke();
    }
  }
  ctx.restore();
  // hand point (for threads) in world coords
  return { hx: x + facing * 14 * s, hy: y - 36 * s - bob * s };
};

/** Arched stone bridge (拱桥). centre x, water y, span w. Returns deck height function. */
export const bridge = (ctx: CanvasRenderingContext2D, cx: number, wy: number, w: number, alpha = 1, color = "22,20,15") => {
  const c = (a: number) => `rgba(${color},${a * alpha})`;
  const rise = w * 0.17;
  const deckY = (x: number) => {
    const u = (x - cx) / (w / 2);
    return wy - rise - 28 + Math.pow(Math.abs(u), 2.2) * rise * 0.85;
  };
  ctx.save();
  ctx.lineCap = "round";
  // body wash
  ctx.fillStyle = c(0.16);
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 - 40, wy);
  for (let x = cx - w / 2 - 40; x <= cx + w / 2 + 40; x += 6) ctx.lineTo(x, deckY(x));
  ctx.lineTo(cx + w / 2 + 40, wy);
  // arch hole
  ctx.lineTo(cx + w * 0.3, wy);
  ctx.ellipse(cx, wy, w * 0.3, rise * 0.95, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();
  // deck line, double
  ctx.strokeStyle = c(0.9);
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = cx - w / 2 - 40; x <= cx + w / 2 + 40; x += 6) (x === cx - w / 2 - 40 ? ctx.moveTo(x, deckY(x)) : ctx.lineTo(x, deckY(x)));
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = c(0.6);
  ctx.beginPath();
  for (let x = cx - w / 2 - 30; x <= cx + w / 2 + 30; x += 6) (x === cx - w / 2 - 30 ? ctx.moveTo(x, deckY(x) + 14) : ctx.lineTo(x, deckY(x) + 14));
  ctx.stroke();
  // railing posts
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = c(0.7);
  for (let i = -6; i <= 6; i++) {
    const x = cx + (i / 6) * (w / 2 + 10);
    ctx.beginPath();
    ctx.moveTo(x, deckY(x));
    ctx.lineTo(x, deckY(x) - 16);
    ctx.stroke();
  }
  ctx.beginPath();
  for (let x = cx - w / 2 - 10; x <= cx + w / 2 + 10; x += 6) (x === cx - w / 2 - 10 ? ctx.moveTo(x, deckY(x) - 14) : ctx.lineTo(x, deckY(x) - 14));
  ctx.stroke();
  // arch ring
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = c(0.85);
  ctx.beginPath();
  ctx.ellipse(cx, wy, w * 0.3, rise * 0.95, 0, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, wy, w * 0.3 + 14, rise * 0.95 + 12, 0, Math.PI, 0);
  ctx.stroke();
  // reflection of arch
  ctx.strokeStyle = c(0.18);
  ctx.lineWidth = 3;
  for (let k = 0; k < 7; k++) {
    const yy = wy + 10 + k * 9;
    const ww = w * 0.3 * (1 - k * 0.07);
    ctx.beginPath();
    ctx.moveTo(cx - ww + Math.sin(k * 2.1) * 8, yy);
    ctx.lineTo(cx - ww + 40 + Math.sin(k * 2.1) * 8, yy);
    ctx.moveTo(cx + ww - 40 + Math.cos(k * 1.7) * 8, yy);
    ctx.lineTo(cx + ww + Math.cos(k * 1.7) * 8, yy);
    ctx.stroke();
  }
  ctx.restore();
  return deckY;
};

/** water ripple strokes */
export const ripples = (ctx: CanvasRenderingContext2D, x0: number, x1: number, y0: number, y1: number, t: number, alpha = 0.18, seed = 1) => {
  ctx.save();
  ctx.lineCap = "round";
  const n = Math.floor(((x1 - x0) * (y1 - y0)) / 9000);
  for (let i = 0; i < n; i++) {
    const y = y0 + hash(i, seed) * (y1 - y0);
    const depth = (y - y0) / (y1 - y0);
    const x = x0 + ((hash(i, seed + 1) * (x1 - x0) + t * (12 + depth * 20)) % (x1 - x0));
    const len = 18 + depth * 60 * hash(i, seed + 2);
    ctx.strokeStyle = `rgba(22,20,15,${alpha * (0.4 + depth * 0.8) * (0.5 + 0.5 * Math.sin(t * 1.3 + i))})`;
    ctx.lineWidth = 1 + depth * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2, x + len, y);
    ctx.stroke();
  }
  ctx.restore();
};

/** 扁舟 small boat with a seated figure. */
export const boat = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, kind: "hat" | "umbrella", facing: 1 | -1) => {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.6 + x * 0.01) * 3 * s);
  ctx.rotate(Math.sin(t * 1.2 + x) * 0.025);
  ctx.scale(s * facing, s);
  ctx.fillStyle = ink(0.88);
  ctx.beginPath();
  ctx.moveTo(-90, -14);
  ctx.quadraticCurveTo(-40, 12, 0, 10);
  ctx.quadraticCurveTo(50, 10, 92, -18);
  ctx.quadraticCurveTo(40, -2, 0, -2);
  ctx.quadraticCurveTo(-45, -2, -90, -14);
  ctx.fill();
  // canopy
  ctx.fillStyle = ink(0.5);
  ctx.beginPath();
  ctx.moveTo(-50, -4);
  ctx.quadraticCurveTo(-25, -40, 5, -40);
  ctx.quadraticCurveTo(25, -40, 30, -4);
  ctx.closePath();
  ctx.fill();
  // pole
  ctx.strokeStyle = ink(0.85);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(60, -10);
  ctx.lineTo(108, -96);
  ctx.stroke();
  ctx.restore();
  figure(ctx, x + 50 * s * facing, y - 6 * s, 68 * s, kind, 0, (-facing) as 1 | -1, 0.95);
  // wake / reflection
  ctx.save();
  ctx.strokeStyle = ink(0.22);
  ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    const yy = y + 14 * s + k * 8 * s;
    ctx.moveTo(x - (80 - k * 10) * s, yy);
    ctx.quadraticCurveTo(x, yy + 3, x + (80 - k * 10) * s, yy);
    ctx.stroke();
  }
  ctx.restore();
};

/** Red thread between two points with sag; p0..p1 portion drawn (for burns/draw-ons). */
export const thread = (
  ctx: CanvasRenderingContext2D,
  a: { x: number; y: number },
  b: { x: number; y: number },
  o: { sag?: number; from?: number; to?: number; width?: number; glow?: number; color?: string; tremble?: number; t?: number } = {},
) => {
  const sag = o.sag ?? 30;
  const from = o.from ?? 0, to = o.to ?? 1;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag;
  const P = (u: number) => {
    const x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mx + u * u * b.x;
    let y = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * my + u * u * b.y;
    y += Math.sin(u * Math.PI) * Math.sin((o.t ?? 0) * 9 + u * 12) * (o.tremble ?? 0);
    return [x, y];
  };
  if (to <= from) return P;
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = o.color ?? "#C2311F";
  ctx.lineWidth = o.width ?? 3;
  if (o.glow) {
    ctx.shadowColor = "rgba(230,72,44,0.9)";
    ctx.shadowBlur = o.glow;
  }
  ctx.beginPath();
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const u = from + (to - from) * (i / steps);
    const [x, y] = P(u);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  return P;
};

/** Ink splat (墨点) — radial blob with tendrils. */
export const splat = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, alpha = 0.9, color = "22,20,15") => {
  ctx.save();
  ctx.fillStyle = `rgba(${color},${alpha})`;
  ctx.beginPath();
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.75 + 0.35 * vnoise(i * 0.7, seed) + (hash(i, seed) > 0.85 ? 0.35 : 0));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const a = hash(i, seed + 2) * Math.PI * 2;
    const d = r * (1.2 + hash(i, seed + 3) * 1.4);
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06 + hash(i, seed + 4) * r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

/** Go board (19×19) drawn on paper, lines drawn on with progress p. */
export const board = (ctx: CanvasRenderingContext2D, cx: number, cy: number, cell: number, p: number, alpha = 1) => {
  const half = cell * 9;
  ctx.save();
  // wooden-paper slab
  ctx.fillStyle = `rgba(214,196,160,${0.55 * alpha * Math.min(1, p * 2)})`;
  ctx.fillRect(cx - half - cell * 0.9, cy - half - cell * 0.9, (half + cell * 0.9) * 2, (half + cell * 0.9) * 2);
  ctx.strokeStyle = `rgba(22,20,15,${0.75 * alpha})`;
  ctx.lineCap = "round";
  for (let i = 0; i < 19; i++) {
    const d = Math.min(1, Math.max(0, p * 1.6 - i * 0.03));
    if (d <= 0) continue;
    ctx.lineWidth = i === 0 || i === 18 ? 2.6 : 1.4;
    const o = -half + i * cell;
    ctx.beginPath();
    ctx.moveTo(cx - half, cy + o);
    ctx.lineTo(cx - half + half * 2 * d, cy + o);
    ctx.moveTo(cx + o, cy - half);
    ctx.lineTo(cx + o, cy - half + half * 2 * d);
    ctx.stroke();
  }
  if (p > 0.6) {
    ctx.fillStyle = `rgba(22,20,15,${0.85 * alpha})`;
    for (const i of [3, 9, 15]) for (const j of [3, 9, 15]) {
      ctx.beginPath();
      ctx.arc(cx - half + i * cell, cy - half + j * cell, cell * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  return (i: number, j: number) => ({ x: cx - half + i * cell, y: cy - half + j * cell });
};

/** Go stone. black/white, with drop shadow; land: 0..1 landing progress */
export const stone = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, black: boolean, land = 1, alpha = 1) => {
  if (land <= 0 || alpha <= 0) return;
  const lift = (1 - land) * r * 1.2;
  const sc = 1 + (1 - land) * 0.25;
  ctx.save();
  ctx.globalAlpha = alpha;
  // shadow
  ctx.fillStyle = `rgba(30,20,10,${0.28 * land})`;
  ctx.beginPath();
  ctx.ellipse(x + r * 0.12 + lift * 0.3, y + r * 0.18 + lift * 0.4, r * sc * 1.02, r * sc * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();
  const yy = y - lift;
  const g = ctx.createRadialGradient(x - r * 0.35, yy - r * 0.4, r * 0.05, x, yy, r * sc);
  if (black) {
    g.addColorStop(0, "#6b6862");
    g.addColorStop(0.25, "#2b2925");
    g.addColorStop(1, "#090807");
  } else {
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.55, "#F2EEE4");
    g.addColorStop(1, "#C9C1B0");
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, yy, r * sc, 0, Math.PI * 2);
  ctx.fill();
  if (!black) {
    ctx.strokeStyle = "rgba(120,105,80,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
};

/** expanding ink ripple ring (stone landing on water-like paper) */
export const ring = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, color = "22,20,15", w = 2) => {
  if (a <= 0) return;
  ctx.save();
  ctx.strokeStyle = `rgba(${color},${a})`;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

/** Dry-brush stroke along a polyline: many offset hairlines → 飞白 texture. */
export const dryBrush = (ctx: CanvasRenderingContext2D, pts: [number, number][], width: number, color: string, seed = 1, p = 1) => {
  if (pts.length < 2 || p <= 0) return;
  const n = Math.max(2, Math.floor(pts.length * p));
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const hairs = 16;
  for (let h = 0; h < hairs; h++) {
    const off = (h / (hairs - 1) - 0.5) * width;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.25 + 0.6 * hash(h, seed);
    ctx.lineWidth = width / hairs * (1.4 + hash(h, seed + 1));
    ctx.beginPath();
    let drawing = false;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[Math.max(0, i - 1)];
      const [x1, y1] = pts[Math.min(pts.length - 1, i + 1)];
      const dx = x1 - x0, dy = y1 - y0;
      const L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L, ny = dx / L;
      const taper = Math.sin(Math.PI * Math.min(1, (i + 1) / pts.length)) * 0.6 + 0.4;
      const [x, y] = pts[i];
      const gap = vnoise(i * 0.35 + h * 3.1, seed + h) > 0.82 && i > pts.length * 0.4; // 飞白 gaps toward the tail
      if (gap) {
        drawing = false;
        continue;
      }
      const px = x + nx * off * taper, py = y + ny * off * taper;
      if (!drawing) {
        ctx.moveTo(px, py);
        drawing = true;
      } else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
};
