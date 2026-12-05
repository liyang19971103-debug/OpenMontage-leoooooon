import React, { useMemo } from "react";
import * as THREE from "three";

// Procedural high-speed train (generic, not a replica): a car-body cross-section
// lofted along the body, then morphed into a long tapered nose. Nose points +z;
// the body runs back to -bodyLen. Units: metres, rail top at y = 0.
export const BW = 3.36;

export const shapeOf = (hgt: number) => {
  const s = new THREE.Shape();
  const l = -BW / 2, r = BW / 2, top = hgt, skirt = 0.3, belt = 1.9, sh = hgt - 0.36;
  s.moveTo(0, skirt);
  s.lineTo(l + 0.1, skirt);
  s.bezierCurveTo(l + 0.04, skirt + 0.75, l - 0.02, belt - 0.64, l - 0.02, belt);
  s.bezierCurveTo(l - 0.02, belt + 1.07, l + 0.03, sh - 0.48, l + 0.21, sh);
  s.bezierCurveTo(l + 0.43, top - 0.03, -1.07, top, 0, top);
  s.bezierCurveTo(1.07, top, r - 0.43, top - 0.03, r - 0.21, sh);
  s.bezierCurveTo(r - 0.03, sh - 0.48, r + 0.02, belt + 1.07, r + 0.02, belt);
  s.bezierCurveTo(r + 0.02, belt - 0.64, r - 0.04, skirt + 0.75, r - 0.1, skirt);
  s.lineTo(0, skirt);
  return s;
};

export type TrainSpec = {
  height: number;      // roof height above rail (m)
  noseLen: number;     // nose length (m)
  tipY: number;        // height of the nose tip
  bodyLen: number;     // body length behind the nose (m)
  paint: string;       // body colour
  band?: string;       // window band colour
  stripe?: string;     // thin side stripe colour
};

const SKIRT = 0.3;
// Nose profile functions (s: 0 at body joint → 1 at tip)
const topAt = (sp: TrainSpec, s: number) => {
  const f = Math.pow(s, 1.55);
  return sp.height - (sp.height - (sp.tipY + 0.25)) * f;
};
const botAt = (s: number) => SKIRT + 0.3 * Math.pow(s, 3);
const widthAt = (s: number) => 1 - 0.42 * Math.pow(s, 2.2);
const closeAt = (s: number) => Math.sqrt(Math.max(0, 1 - Math.pow(s, 7)));

/** Height of the roof centreline at position z (for streamlines). */
export const roofY = (sp: TrainSpec, z: number) => {
  if (z <= 0) return sp.height;
  const s = Math.min(1, z / sp.noseLen);
  const c = closeAt(s);
  return sp.tipY + (topAt(sp, s) - sp.tipY) * c;
};

export const buildTrain = (sp: TrainSpec) => {
  const P = 120;
  const ring = shapeOf(sp.height).getSpacedPoints(P).slice(0, P);
  const paint = new THREE.Color(sp.paint);
  const band = new THREE.Color(sp.band ?? "#121a26");
  const stripe = new THREE.Color(sp.stripe ?? "#8494a8");
  const glass = new THREE.Color("#0b1119");

  const zs: { z: number; s: number }[] = [];
  const bodyRings = 24;
  for (let i = 0; i <= bodyRings; i++) zs.push({ z: -sp.bodyLen + (sp.bodyLen * i) / bodyRings, s: 0 });
  const noseRings = 70;
  for (let i = 1; i <= noseRings; i++) {
    const s = i / noseRings;
    zs.push({ z: s * sp.noseLen, s });
  }

  const pos: number[] = [], col: number[] = [];
  for (const { z, s } of zs) {
    const top = topAt(sp, s), bot = botAt(s), w = widthAt(s), c = closeAt(s);
    for (const p of ring) {
      const v = (p.y - SKIRT) / (sp.height - SKIRT); // 0 bottom → 1 roof
      let y = bot + v * (top - bot);
      let x = p.x * w;
      y = sp.tipY + (y - sp.tipY) * c;
      x = x * c;
      pos.push(x, y, z);
      // livery
      let k = paint;
      const side = Math.abs(p.x) > 1.45;
      if (s === 0 && side && p.y > 2.2 && p.y < 2.78) k = band;
      else if (side && p.y > 1.05 && p.y < 1.16 && s < 0.85) k = stripe;
      else if (s > 0.26 && s < 0.6 && v > 0.7 && Math.abs(p.x) < 1.2) k = glass;
      col.push(k.r, k.g, k.b);
    }
  }
  const idx: number[] = [];
  for (let r = 0; r < zs.length - 1; r++)
    for (let i = 0; i < P; i++) {
      const a = r * P + i, b = r * P + ((i + 1) % P), c2 = (r + 1) * P + i, d = (r + 1) * P + ((i + 1) % P);
      idx.push(a, c2, b, b, c2, d);
    }
  // rear cap
  const cIdx = pos.length / 3;
  pos.push(0, sp.height / 2, -sp.bodyLen);
  col.push(paint.r, paint.g, paint.b);
  for (let i = 0; i < P; i++) idx.push(cIdx, i, (i + 1) % P);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const Train: React.FC<{ spec: TrainSpec; position?: [number, number, number]; lights?: number }> = ({ spec, position = [0, 0, 0], lights = 1 }) => {
  const geo = useMemo(() => buildTrain(spec), [spec]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.15, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), []);
  const ly = spec.tipY + 0.25, lz = spec.noseLen * 0.9;
  return (
    <group position={position}>
      <mesh geometry={geo} material={mat} />
      {/* underframe shadow block */}
      <mesh position={[0, 0.2, -spec.bodyLen / 2]}><boxGeometry args={[BW * 0.86, 0.24, spec.bodyLen]} /><meshStandardMaterial color="#05070a" roughness={0.9} /></mesh>
      {/* headlights */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 0.42, ly, lz]} scale={[0.22, 0.07, 0.12]}>
          <sphereGeometry args={[1, 16, 8]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={lights} />
        </mesh>
      ))}
    </group>
  );
};

export const CR450: TrainSpec = { height: 3.85, noseLen: 14, tipY: 0.95, bodyLen: 26, paint: "#e9edf2" };
export const CR400: TrainSpec = { height: 4.05, noseLen: 10.5, tipY: 1.15, bodyLen: 26, paint: "#e9edf2" };
