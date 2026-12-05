import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { makeNoise } from "./noise";

// Procedural small-body geometry. Units: metres. Built once per (kind, seed) and cached.
export type RockKind = "spinningTop" | "elongated" | "moon";

type Opts = {
  kind: RockKind;
  seed: number;
  radius: number; // mean radius in metres
  detail?: number;
  boulders?: number; // rubble-pile surface (Ryugu / Bennu)
  craters?: number;
  albedo?: [number, number, number]; // linear base colour
};

const cache = new Map<string, THREE.BufferGeometry>();

export const buildRock = (o: Opts) => {
  const key = JSON.stringify(o);
  const hit = cache.get(key);
  if (hit) return hit;

  const { noise, fbm, ridged, r } = makeNoise(o.seed);
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, o.detail ?? 96);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);

  const randDir = () => {
    const z = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    return new THREE.Vector3(s * Math.cos(t), z, s * Math.sin(t));
  };
  const craters = Array.from({ length: o.craters ?? 0 }, () => ({
    c: randDir(),
    R: o.kind === "moon" ? 0.015 + Math.pow(r(), 5) * 0.2 : 0.06 + Math.pow(r(), 3) * 0.32,
    d: o.kind === "moon" ? 0.06 + r() * 0.08 : 0.25 + r() * 0.25,
  }));
  const boulders = Array.from({ length: o.boulders ?? 0 }, () => ({
    c: randDir(), R: 0.008 + Math.pow(r(), 5) * 0.075, h: 0.22 + r() * 0.3, cosR: 0,
  }));
  for (const b of boulders) b.cosR = Math.cos(b.R);

  const planes = o.kind === "elongated"
    ? Array.from({ length: 14 }, () => ({ n: randDir(), k: 0.6 + r() * 0.16 }))
    : [];

  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const d = new THREE.Vector3();
  const base = o.albedo ?? [0.16, 0.145, 0.13];

  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    const rho = Math.sqrt(d.x * d.x + d.z * d.z);
    let rad = 1;
    if (o.kind === "spinningTop") {
      // Diamond / spinning-top body with an equatorial ridge (Ryugu, Bennu).
      const diamond = 1 / (Math.abs(d.y) / 0.8 + rho / 1.0);
      rad = THREE.MathUtils.lerp(1, diamond, 0.62);
      rad *= 1 + 0.07 * fbm(d.x * 1.3 + 3, d.y * 1.3, d.z * 1.3, 4);
      rad *= 1 + 0.025 * fbm(d.x * 6, d.y * 6, d.z * 6, 3);
    } else if (o.kind === "moon") {
      rad = 1 + 0.004 * fbm(d.x * 3, d.y * 3, d.z * 3, 4);
    } else {
      // Angular fragment (matches CNSA 262 m image): blocky body, large flat fracture faces, fine grit.
      rad *= 1 + 0.12 * fbm(d.x * 1.0 + 7, d.y * 1.0, d.z * 1.0, 3);
      for (const pl of planes) {
        const c = d.dot(pl.n);
        if (c > 0.02) rad = Math.min(rad, THREE.MathUtils.lerp(rad, pl.k / c, 0.72));
      }
      rad *= 1 + 0.07 * fbm(d.x * 2.3 + 4, d.y * 2.3, d.z * 2.3, 3);
      rad *= 1 + 0.04 * (ridged(d.x * 3.2, d.y * 3.2, d.z * 3.2, 4) - 0.45);
      rad *= 1 + 0.02 * noise(d.x * 18, d.y * 18, d.z * 18) + 0.008 * noise(d.x * 46, d.y * 46, d.z * 46);
    }
    let shade = 0;
    for (const k of craters) {
      const a = Math.acos(THREE.MathUtils.clamp(d.dot(k.c), -1, 1)) / k.R;
      if (a < 1.5) {
        const bowl = a < 1 ? (a * a - 1) * k.d : 0;
        const rim = 0.18 * k.d * Math.exp(-Math.pow((a - 1.05) / 0.16, 2));
        rad += (bowl + rim) * k.R;
        if (a < 1) shade -= 0.12 * (1 - a);
      }
    }
    for (const b of boulders) {
      const dd = d.dot(b.c);
      if (dd < b.cosR) continue;
      const a = Math.acos(THREE.MathUtils.clamp(d.dot(b.c), -1, 1)) / b.R;
      if (a < 1) {
        rad += Math.sqrt(1 - a * a) * b.h * b.R * (0.75 + 0.5 * noise(d.x * 90, d.y * 90, d.z * 90));
        shade += 0.18 * (1 - a);
      }
    }
    const pR = rad * o.radius;
    // elongated fragment: stretch to ~35 × 22 × 20 m proportions
    const sx = o.kind === "elongated" ? 1.5 : 1;
    const sy = o.kind === "elongated" ? 1.0 : 1;
    const sz = o.kind === "elongated" ? 0.9 : 1;
    pos.setXYZ(i, d.x * pR * sx, d.y * pR * sy, d.z * pR * sz);

    let v = 1 + shade + 0.22 * fbm(d.x * 4 + 11, d.y * 4, d.z * 4, 3);
    if (o.kind === "moon") {
      const m = fbm(d.x * 1.6 + 2, d.y * 1.6, d.z * 1.6, 4);
      v = (m > 0.06 ? 0.55 : 1.0) * (1 + 0.6 * shade) * (1 + 0.15 * fbm(d.x * 9, d.y * 9, d.z * 9, 3));
    }
    col[i * 3] = base[0] * v;
    col[i * 3 + 1] = base[1] * v;
    col[i * 3 + 2] = base[2] * v;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  cache.set(key, g);
  return g;
};

// Highest surface point near (x, z) — for placing things on the rock.
export const surfaceY = (g: THREE.BufferGeometry, x: number, z: number, scale = 1, r = 0.9) => {
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  let best = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) * scale, pz = pos.getZ(i) * scale;
    if (Math.abs(px - x) < r && Math.abs(pz - z) < r) best = Math.max(best, pos.getY(i) * scale);
  }
  return best;
};

// Shared bodies (one geometry per process).
export const HO3 = () => buildRock({ kind: "elongated", seed: 5, radius: 1, detail: 128, craters: 6, boulders: 140, albedo: [0.125, 0.122, 0.118] });
export const HO3_SCALE = 12; // ≈ 36 × 21 × 22 m
export const RYUGU = () => buildRock({ kind: "spinningTop", seed: 11, radius: 1, detail: 110, boulders: 1400, craters: 18, albedo: [0.15, 0.14, 0.13] });
export const BENNU = () => buildRock({ kind: "spinningTop", seed: 23, radius: 1, detail: 96, boulders: 1000, craters: 10, albedo: [0.16, 0.15, 0.14] });
export const MOON = () => buildRock({ kind: "moon", seed: 41, radius: 1, detail: 96, craters: 260, albedo: [0.2, 0.195, 0.19] });
