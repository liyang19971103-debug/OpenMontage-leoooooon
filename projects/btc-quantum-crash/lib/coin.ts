// 3D particle ₿ coin — the film's protagonist.
// Point cloud = two coin faces (embossed ₿ glyph + rim ring) + the edge band, rotated in 3D
// and perspective-projected onto a 2D canvas each frame. Deterministic (seeded), no WebGL,
// so every machine renders identical frames. Reference: 素材库 motion:205178 「3D粒子」
// (particles assemble ↔ disperse around a centre anchor) — re-implemented for one shape.
import { random } from "remotion";

export type P3 = { x: number; y: number; z: number; g: number; vx: number; vy: number; vz: number; s: number };

let CACHE: P3[] | null = null;

/** sample the ₿ glyph (built from primitives, no font dependency) on a 200×200 grid */
const glyphMask = (): boolean[][] => {
  const N = 200;
  const c = typeof document !== "undefined" ? document.createElement("canvas") : null;
  const grid: boolean[][] = [];
  if (!c) return grid;
  c.width = N;
  c.height = N;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, N, N);
  g.fillStyle = "#fff";
  g.strokeStyle = "#fff";
  g.lineWidth = 17;
  g.lineJoin = "round";
  // stem
  g.fillRect(62, 42, 18, 116);
  // upper bowl
  g.beginPath();
  g.moveTo(66, 50);
  g.lineTo(112, 50);
  g.arc(112, 74, 24, -Math.PI / 2, Math.PI / 2);
  g.lineTo(66, 98);
  g.stroke();
  // lower bowl (wider)
  g.beginPath();
  g.moveTo(66, 98);
  g.lineTo(118, 98);
  g.arc(118, 125, 27, -Math.PI / 2, Math.PI / 2);
  g.lineTo(66, 152);
  g.stroke();
  // the two ticks top & bottom
  g.fillRect(78, 26, 12, 22);
  g.fillRect(102, 26, 12, 22);
  g.fillRect(78, 152, 12, 22);
  g.fillRect(102, 152, 12, 22);
  const d = g.getImageData(0, 0, N, N).data;
  for (let y = 0; y < N; y++) {
    grid.push([]);
    for (let x = 0; x < N; x++) grid[y].push(d[(y * N + x) * 4] > 128);
  }
  return grid;
};

export const coinPoints = (): P3[] => {
  if (CACHE) return CACHE;
  const pts: P3[] = [];
  const R = 1;
  const T = 0.11; // half thickness
  const mask = glyphMask();
  let k = 0;
  const vel = () => {
    const a = random(`v${k}a`) * Math.PI * 2;
    const b = random(`v${k}b`) * 2 - 1;
    const sp = 0.6 + random(`v${k}c`) * 1.8;
    const r = Math.sqrt(1 - b * b);
    return { vx: Math.cos(a) * r * sp, vy: b * sp - 0.3, vz: Math.sin(a) * r * sp };
  };
  const push = (x: number, y: number, z: number, g: number) => {
    k++;
    pts.push({ x, y, z, g, ...vel(), s: random(`s${k}`) });
  };
  // faces: glyph points (g=1) densely, background disc sparsely, rim ring dense
  for (const side of [-1, 1]) {
    for (let yy = 0; yy < 200; yy += 3) {
      for (let xx = 0; xx < 200; xx += 3) {
        const u = (xx - 100) / 100;
        const v = (yy - 100) / 100;
        const rr = Math.hypot(u, v);
        if (rr > 0.97) continue;
        const inGlyph = mask.length ? mask[yy][xx] : false;
        const jx = (random(`jx${xx}-${yy}-${side}`) - 0.5) * 0.02;
        const jy = (random(`jy${xx}-${yy}-${side}`) - 0.5) * 0.02;
        if (inGlyph) push((u * 0.72 + jx) * R, (v * 0.72 + jy) * R, side * (T + 0.03), 1);
        else if (rr > 0.84) push(u * R, v * R, side * T, 0.6);
        else if (random(`bg${xx}-${yy}-${side}`) < 0.28) push(u * R, v * R, side * T, 0.15);
      }
    }
  }
  // edge band
  for (let i = 0; i < 520; i++) {
    const a = (i / 520) * Math.PI * 2;
    for (const z of [-T, 0, T]) push(Math.cos(a) * R, Math.sin(a) * R, z, 0.45);
  }
  CACHE = pts;
  return pts;
};

export type CoinOpts = {
  cx: number;
  cy: number;
  size: number; // radius in px
  rotY: number; // radians
  rotX?: number;
  rotZ?: number;
  explode?: number; // 0..1 — points fly apart (with gravity)
  assemble?: number; // 0..1 — 0 = scattered cloud, 1 = formed coin
  color?: string; // glyph colour
  rim?: string;
  alpha?: number;
  glow?: number;
  crack?: number; // 0..1 — red fracture: points of one half drift & redden
  dot?: number;
};

const hexRgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

export const drawCoin = (ctx: CanvasRenderingContext2D, o: CoinOpts) => {
  const pts = coinPoints();
  const { cx, cy, size, rotY, rotX = 0, rotZ = 0, explode = 0, assemble = 1, color = "#F7931A", rim = "#F7931A", alpha = 1, glow = 0, crack = 0, dot = 2.4 } = o;
  const cy_ = Math.cos(rotY), sy = Math.sin(rotY);
  const cx_ = Math.cos(rotX), sx = Math.sin(rotX);
  const cz = Math.cos(rotZ), sz = Math.sin(rotZ);
  const cam = 3.2;
  const [gr, gg, gb] = hexRgb(color);
  const [rr, rg, rb] = hexRgb(rim);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  if (glow > 0) {
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 1.8);
    grd.addColorStop(0, `rgba(${gr},${gg},${gb},${0.22 * glow * alpha})`);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(cx - size * 2, cy - size * 2, size * 4, size * 4);
  }
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    let x = p.x, y = p.y, z = p.z;
    // scattered cloud position for assemble
    if (assemble < 1) {
      const q = 1 - assemble;
      const sc = 2.6;
      x = x + (p.vx * sc) * q * q;
      y = y + (p.vy * sc) * q * q;
      z = z + (p.vz * sc) * q * q;
    }
    if (crack > 0 && x > 0.02 * Math.sin(y * 9)) {
      x += crack * 0.35;
      y += crack * 0.18;
      z += crack * 0.1;
    }
    if (explode > 0) {
      const e = explode;
      x += p.vx * e * 2.2;
      y += p.vy * e * 2.2 + e * e * 2.4;
      z += p.vz * e * 2.2;
    }
    // rotate Z, Y, X
    let x1 = x * cz - y * sz;
    let y1 = x * sz + y * cz;
    let x2 = x1 * cy_ + z * sy;
    let z2 = -x1 * sy + z * cy_;
    let y3 = y1 * cx_ - z2 * sx;
    let z3 = y1 * sx + z2 * cx_;
    const persp = cam / (cam - z3);
    const px = cx + x2 * size * persp;
    const py = cy + y3 * size * persp;
    const depth = 0.55 + 0.45 * ((z3 + 1) / 2);
    const isG = p.g >= 1;
    let r = isG ? gr : rr, g = isG ? gg : rg, b = isG ? gb : rb;
    if (crack > 0 && x > 0) {
      r = Math.round(r + (255 - r) * crack);
      g = Math.round(g * (1 - crack * 0.8));
      b = Math.round(b * (1 - crack * 0.7));
    }
    const a = alpha * depth * (isG ? 1 : p.g + 0.15) * (0.75 + 0.25 * p.s) * (1 - explode * 0.6);
    if (a < 0.02) continue;
    ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
    const d = dot * persp * (isG ? 1.1 : 0.85);
    ctx.fillRect(px - d / 2, py - d / 2, d, d);
  }
  ctx.restore();
};
