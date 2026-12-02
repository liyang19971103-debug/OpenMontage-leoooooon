import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { C, Tone, fg } from "./ui";
import { clamp, easeInExpo, easeOutExpo, lerp, snap } from "./timeline";
import { CJK_HEAVY } from "./fonts";

const W = 1920;
const H = 1080;

/** Canvas that redraws synchronously every frame (deterministic, no rAF). */
export const Canvas2D: React.FC<{
  draw: (ctx: CanvasRenderingContext2D) => void;
  deps: unknown[];
  style?: React.CSSProperties;
}> = ({ draw, deps, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    draw(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: W, height: H, ...style }} />;
};

// =============================================================== DOT LATTICE
// Binary cell-division: generation g has 2^g dots; each split moves a child
// a quarter-cell away from its parent, alternating x / y. Gen 9 = 32 x 16.
export const LAT_W = 1600;
export const LAT_H = 740;

export function latticePos(i: number, g: number): [number, number] {
  let xi = 0;
  let yi = 0;
  let xb = 0;
  let yb = 0;
  for (let k = g - 1; k >= 0; k--) {
    const bit = (i >> k) & 1;
    const level = g - 1 - k; // 0 = MSB
    if (level % 2 === 0) {
      xi = xi * 2 + bit;
      xb++;
    } else {
      yi = yi * 2 + bit;
      yb++;
    }
  }
  const cols = 1 << xb;
  const rows = 1 << yb;
  const fx = (xi + 0.5) / cols;
  const fy = (yi + 0.5) / rows;
  return [W / 2 + (fx - 0.5) * LAT_W, H / 2 + (fy - 0.5) * LAT_H];
}

/** Phyllotaxis (sunflower) position for dot i. */
export function phylloPos(i: number, rot: number, scale = 23): [number, number] {
  const a = i * 2.39996323 + rot;
  const r = scale * Math.sqrt(i + 0.5);
  return [W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a)];
}

/** Sphere shading in [0,1] — light from upper-left. Used as a halftone source. */
export function sphereField(x: number, y: number, cx = W / 2, cy = H / 2, R = 380): number {
  const dx = (x - cx) / R;
  const dy = (y - cy) / R;
  const d2 = dx * dx + dy * dy;
  if (d2 > 1) return 0.03 + 0.06 * Math.max(0, 1 - (Math.sqrt(d2) - 1) * 4); // contact shadow
  const z = Math.sqrt(1 - d2);
  const L = [-0.5, -0.55, 0.67];
  const lam = clamp(dx * L[0] + dy * L[1] + z * L[2]);
  return 0.3 + 0.7 * (1 - lam); // darker = bigger dot; highlight keeps a mid dot so the disc reads
}

export const DotsLayer: React.FC<{
  pts: { x: number; y: number; r: number; red?: boolean }[];
  tone: Tone;
  misreg?: number; // risograph registration error in px
  deps: unknown[];
}> = ({ pts, tone, misreg = 0, deps }) => (
  <Canvas2D
    deps={deps}
    draw={(ctx) => {
      // red plate (misregistered), then ink plate
      if (misreg > 0.2) {
        ctx.fillStyle = C.red;
        ctx.globalAlpha = tone === "paper" ? 0.85 : 0.9;
        ctx.beginPath();
        for (const p of pts) {
          if (p.r < 0.4) continue;
          ctx.moveTo(p.x + misreg + p.r, p.y + misreg * 0.6);
          ctx.arc(p.x + misreg, p.y + misreg * 0.6, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = fg(tone);
      ctx.beginPath();
      for (const p of pts) {
        if (p.red || p.r < 0.4) continue;
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = C.red;
      ctx.beginPath();
      for (const p of pts) {
        if (!p.red || p.r < 0.4) continue;
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }}
  />
);

// =============================================================== HARMONOGRAPH
// Two damped pendulums per axis. tt is "pendulum time".
export function harmono(tt: number, variant = 0): [number, number] {
  const d = 0.011;
  const e = Math.exp(-d * tt);
  if (variant === 1) {
    return [
      W / 2 + 430 * Math.sin(3.001 * tt) * e + 120 * Math.sin(2.0 * tt + 1.4) * e,
      H / 2 + 330 * Math.sin(2.003 * tt + 0.9) * e + 90 * Math.sin(3.0 * tt + 0.3) * e,
    ];
  }
  return [
    W / 2 + 400 * Math.sin(2.007 * tt + 0.2) * e + 150 * Math.sin(3.0 * tt + 1.2) * e,
    H / 2 + 300 * Math.sin(3.013 * tt + 0.6) * e + 120 * Math.sin(2.0 * tt + 2.3) * e,
  ];
}

export const Harmonograph: React.FC<{
  t0?: number;
  t1: number; // draw from t0..t1 (pendulum time)
  tone: Tone;
  variant?: number;
  width?: number;
  color?: string;
  pen?: boolean;
  penR?: number;
  cam?: { zoom: number; cx: number; cy: number };
}> = ({ t0 = 0, t1, tone, variant = 0, width = 2, color, pen = true, penR = 12, cam }) => (
  <Canvas2D
    deps={[t0, t1, tone, variant, width, color, pen, penR, cam?.zoom, cam?.cx, cam?.cy]}
    draw={(ctx) => {
      if (cam) {
        ctx.translate(W / 2, H / 2);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-cam.cx, -cam.cy);
      }
      const steps = Math.max(2, Math.floor((t1 - t0) * 40));
      ctx.strokeStyle = color ?? fg(tone);
      ctx.lineWidth = width / (cam?.zoom ?? 1) * Math.sqrt(cam?.zoom ?? 1);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const [x, y] = harmono(t0 + ((t1 - t0) * s) / steps, variant);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (pen) {
        const [px, py] = harmono(t1, variant);
        ctx.fillStyle = C.red;
        ctx.beginPath();
        ctx.arc(px, py, penR / Math.sqrt(cam?.zoom ?? 1), 0, Math.PI * 2);
        ctx.fill();
      }
    }}
  />
);

// =============================================================== OP-ART LINES
/** Horizontal lines bent by an invisible lens (sphere). draw[i] in 0..1 = draw-on. */
export const OpLines: React.FC<{
  f: number;
  tone: Tone;
  n?: number;
  amp: number; // lens strength
  lensX: number;
  wave: number; // sine wobble amplitude
  drawOn?: (i: number) => number;
  redIndex?: number;
}> = ({ f, tone, n = 30, amp, lensX, wave, drawOn, redIndex = -1 }) => (
  <Canvas2D
    deps={[f, tone, n, amp, lensX, wave, redIndex, drawOn ? drawOn(0) + drawOn(n - 1) + drawOn(n >> 1) : 1]}
    draw={(ctx) => {
      const top = 170;
      const bottom = 910;
      const cy = H / 2;
      const R = 330;
      for (let i = 0; i < n; i++) {
        const y0 = top + ((bottom - top) * i) / (n - 1);
        const p = drawOn ? drawOn(i) : 1;
        if (p <= 0) continue;
        ctx.strokeStyle = i === redIndex ? C.red : fg(tone);
        ctx.lineWidth = i === redIndex ? 5 : 3.2;
        ctx.beginPath();
        const xEnd = 120 + (W - 240) * p;
        for (let x = 120; x <= xEnd; x += 6) {
          const dx = (x - lensX) / R;
          const dy = (y0 - cy) / R;
          const g = Math.exp(-(dx * dx + dy * dy) * 1.6);
          const y = cy + (y0 - cy) * (1 + amp * g) + wave * Math.sin(x * 0.012 + f * 0.25 + i * 0.35) * g;
          if (x === 120) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }}
  />
);

// =============================================================== SUNBURST -> POLYGON
export const Sunburst: React.FC<{
  f: number;
  tone: Tone;
  rot: number;
  rays: number;
  lens: (i: number) => number; // ray length 0..1
  ring: number; // 0..1 draw-on of the enclosing outline
  squareness: number; // 0 circle -> 1 square
  fill: number; // 0..1 red fill alpha
  scale?: number;
}> = ({ f, tone, rot, rays, lens, ring, squareness, fill, scale = 1 }) => (
  <Canvas2D
    deps={[f, tone, rot, rays, ring, squareness, fill, scale]}
    draw={(ctx) => {
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      const R0 = 70;
      const R1 = 400;
      const outline = (a: number) => {
        // circle -> square (superellipse-ish by projecting to max norm)
        const c = Math.cos(a);
        const s = Math.sin(a);
        const sq = 1 / Math.max(Math.abs(c), Math.abs(s));
        const r = R1 * lerp(1, sq * 0.86, squareness);
        return [r * c, r * s];
      };
      if (fill > 0) {
        ctx.fillStyle = C.red;
        ctx.globalAlpha = fill;
        ctx.beginPath();
        for (let k = 0; k <= 160; k++) {
          const [x, y] = outline(rot + (k / 160) * Math.PI * 2);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = fg(tone);
      ctx.lineCap = "round";
      ctx.lineWidth = 3.2;
      for (let i = 0; i < rays; i++) {
        const a = rot + (i / rays) * Math.PI * 2;
        const [ox, oy] = outline(a);
        const L = clamp(lens(i));
        if (L <= 0) continue;
        const r0 = R0 / R1;
        ctx.beginPath();
        ctx.moveTo(ox * r0, oy * r0);
        ctx.lineTo(ox * lerp(r0, 1, L), oy * lerp(r0, 1, L));
        ctx.stroke();
      }
      if (ring > 0) {
        ctx.lineWidth = 5;
        ctx.strokeStyle = C.red;
        ctx.beginPath();
        const K = Math.floor(200 * ring);
        for (let k = 0; k <= K; k++) {
          const [x, y] = outline(rot - Math.PI / 2 + (k / 200) * Math.PI * 2);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }}
  />
);

// =============================================================== BAUHAUS POSTER
export type PosterLayout = {
  paper: [number, number, number, number]; // x,y,w,h
  circle: [number, number, number]; // cx, cy, r
  quarter: [number, number, number, number]; // x, y, r, rotationDeg
  glyphX: number;
  glyphY: number;
  bar: [number, number]; // y, h
};

export const LAYOUTS: PosterLayout[] = [
  { paper: [0, 0, 880, 1080], circle: [1300, 430, 270], quarter: [120, 600, 360, 0], glyphX: 150, glyphY: 120, bar: [780, 22] },
  { paper: [1040, 0, 880, 1080], circle: [560, 560, 330], quarter: [1460, 120, 340, 90], glyphX: 1180, glyphY: 360, bar: [250, 22] },
  { paper: [0, 540, 1920, 540], circle: [1380, 300, 220], quarter: [180, 560, 420, 270], glyphX: 760, glyphY: 300, bar: [520, 14] },
  { paper: [300, 140, 1320, 800], circle: [960, 540, 300], quarter: [300, 140, 300, 180], glyphX: 1130, glyphY: 170, bar: [900, 22] },
];

const mixLayout = (a: PosterLayout, b: PosterLayout, t: number): PosterLayout => {
  const m = (x: number[], y: number[]) => x.map((v, i) => lerp(v, y[i], t));
  return {
    paper: m(a.paper, b.paper) as PosterLayout["paper"],
    circle: m(a.circle, b.circle) as PosterLayout["circle"],
    quarter: m(a.quarter, b.quarter) as PosterLayout["quarter"],
    glyphX: lerp(a.glyphX, b.glyphX, t),
    glyphY: lerp(a.glyphY, b.glyphY, t),
    bar: m(a.bar, b.bar) as PosterLayout["bar"],
  };
};

export const Poster: React.FC<{
  from: number;
  to: number;
  t: number; // layout morph progress
  show: { paper: number; circle: number; quarter: number; glyph: number; bar: number; dot: number }; // 0..1 entrances
  tone: Tone;
  misreg: number;
  glyph?: string;
}> = ({ from, to, t, show, tone, misreg, glyph = "面" }) => {
  const L = mixLayout(LAYOUTS[from % LAYOUTS.length], LAYOUTS[to % LAYOUTS.length], t);
  const night = tone === "night";
  const base = night ? C.night : C.red;
  const paperC = night ? C.red : C.paper;
  const inkC = night ? C.paper : C.ink;
  const [px, py, pw, ph] = L.paper;
  const [cx, cy, cr] = L.circle;
  const [qx, qy, qr, qrot] = L.quarter;
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      {/* paper plane slides in from the left */}
      <div
        style={{
          position: "absolute",
          left: px - (1 - show.paper) * (pw + px + 40),
          top: py,
          width: pw,
          height: ph,
          background: paperC,
        }}
      />
      {/* cobalt quarter circle */}
      <div
        style={{
          position: "absolute",
          left: qx,
          top: qy,
          width: qr,
          height: qr,
          background: C.cobalt,
          borderTopLeftRadius: qr,
          transform: `rotate(${qrot}deg) scale(${show.quarter})`,
          transformOrigin: "100% 100%",
        }}
      />
      {/* glyph */}
      <div
        style={{
          position: "absolute",
          left: L.glyphX,
          top: L.glyphY,
          height: 640,
          overflow: "hidden",
          fontFamily: CJK_HEAVY,
          fontWeight: 900,
          fontSize: 560,
          lineHeight: "640px",
          color: inkC,
        }}
      >
        <div style={{ transform: `translateY(${(1 - show.glyph) * 105}%)` }}>{glyph}</div>
      </div>
      {/* ink circle */}
      <div
        style={{
          position: "absolute",
          left: cx - cr + misreg,
          top: cy - cr,
          width: cr * 2,
          height: cr * 2,
          borderRadius: "50%",
          background: inkC,
          transform: `scale(${show.circle})`,
          mixBlendMode: night ? "normal" : "multiply",
        }}
      />
      {/* bar slides from the right */}
      <div
        style={{
          position: "absolute",
          left: (1 - show.bar) * 1920,
          top: L.bar[0],
          width: 1920,
          height: L.bar[1],
          background: inkC,
        }}
      />
      {/* the dot */}
      <div
        style={{
          position: "absolute",
          left: cx - 22 - misreg * 0.5,
          top: cy - 22,
          width: 44,
          height: 44,
          borderRadius: "50%",
          background: night ? C.paper : C.red,
          transform: `scale(${show.dot})`,
        }}
      />
    </AbsoluteFill>
  );
};

// =============================================================== CUBE (CSS 3D)
const faceStyle = (bg: string, border: string): React.CSSProperties => ({
  position: "absolute",
  width: 300,
  height: 300,
  background: bg,
  boxSizing: "border-box",
  border: `4px solid ${border}`,
  backfaceVisibility: "visible",
});

const dotsTex = (col: string, bg: string) =>
  `radial-gradient(circle, ${col} 7px, transparent 7.5px) 0 0 / 30px 30px, ${bg}`;
const linesTex = (col: string, bg: string) =>
  `repeating-linear-gradient(0deg, ${col} 0 4px, transparent 4px 20px), ${bg}`;

/**
 * Net -> box -> cube. `unfold`: 0 = flaps tucked under, 1 = flat cross.
 * `fold`: 0 = flat cross, 1 = walls up. `lid`: 0 open, 1 closed.
 */
export const Cube: React.FC<{
  unfold: number;
  fold: number;
  lid: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  tone: Tone;
}> = ({ unfold, fold, lid, rx, ry, rz, scale, tone }) => {
  const ink = tone === "paper" ? C.ink : C.paper;
  const paper = tone === "paper" ? C.paper : C.night;
  // flap angle: 180 tucked, 0 flat, -90 up (towards viewer)
  const a = lerp(180, 0, unfold) + lerp(0, -90, fold);
  const lidA = lerp(0, -90, lid);
  const flap = (
    key: string,
    pos: React.CSSProperties,
    origin: string,
    axis: "X" | "Y",
    sign: number,
    bg: string,
    child?: React.ReactNode,
  ) => (
    <div
      key={key}
      style={{
        ...faceStyle(bg, ink),
        ...pos,
        transformOrigin: origin,
        transform: `rotate${axis}(${a * sign}deg)`,
        opacity: clamp(unfold * 5),
        transformStyle: "preserve-3d",
      }}
    >
      {child}
    </div>
  );
  return (
    <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: "50% 50%" }}>
      <div
        style={{
          position: "absolute",
          left: 960 - 150,
          top: 540 - 150,
          width: 300,
          height: 300,
          transformStyle: "preserve-3d",
          transform: `scale(${scale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) translateZ(${150 * fold}px)`,
        }}
      >
        {/* base */}
        <div style={{ ...faceStyle(C.red, ink), left: 0, top: 0, transformStyle: "preserve-3d" }} />
        {/* top flap (hinge at its bottom edge) carries the lid */}
        {flap(
          "t",
          { left: 0, top: -300 },
          "50% 100%",
          "X",
          -1,
          dotsTex(ink, paper),
          <div
            style={{
              ...faceStyle(C.cobalt, ink),
              left: -4,
              top: -300,
              transformOrigin: "50% 100%",
              transform: `rotateX(${-lidA}deg)`,
            }}
          />,
        )}
        {flap("b", { left: 0, top: 300 }, "50% 0%", "X", 1, linesTex(ink, paper))}
        {flap("l", { left: -300, top: 0 }, "100% 50%", "Y", 1, ink)}
        {flap("r", { left: 300, top: 0 }, "0% 50%", "Y", -1, linesTex(C.red, paper))}
      </div>
    </AbsoluteFill>
  );
};

// =============================================================== TRUCHET TILES
export const Truchet: React.FC<{ f: number; start: number; tone: Tone; collapse?: number }> = ({
  f,
  start,
  tone,
  collapse = 0,
}) => {
  const S = 160;
  const cols = 12;
  const rows = 7;
  const tiles: React.ReactNode[] = [];
  const night = tone === "night";
  const palette = night
    ? [C.night, C.paper, C.red, C.night]
    : [C.paper, C.ink, C.red, C.paper];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const h = Math.sin(idx * 91.7) * 1000;
      const rnd = h - Math.floor(h);
      const bg = palette[(c + r) % 2 === 0 ? 0 : 3];
      const fgc = rnd > 0.86 ? C.red : rnd > 0.8 ? C.cobalt : palette[1];
      // rotation wave: diagonal, one quarter-turn per beat
      const delay = (c + r) * 1.5;
      const local = f - start - delay;
      const steps = Math.max(0, Math.floor(local / 15));
      const within = local - steps * 15;
      const ease = local < 0 ? 0 : easeOutExpo(clamp(within / 6));
      const ang = (Math.floor(rnd * 4) + steps - 1 + ease) * 90;
      const dCenter = Math.hypot(c - (cols - 1) / 2, r - (rows - 1) / 2);
      const col = collapse > 0 ? clamp(collapse * 1.6 - (6 - dCenter) * 0.12) : 0;
      const sc = 1 - easeInExpo(col);
      tiles.push(
        <div
          key={idx}
          style={{
            position: "absolute",
            left: c * S,
            top: r * S - 20,
            width: S,
            height: S,
            background: bg,
            overflow: "hidden",
            transform: `scale(${sc})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `rotate(${ang}deg)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: -S / 2,
                top: -S / 2,
                width: S,
                height: S,
                borderRadius: "50%",
                background: fgc,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: S / 2,
                top: S / 2,
                width: S,
                height: S,
                borderRadius: "50%",
                background: fgc,
              }}
            />
          </div>
        </div>,
      );
    }
  }
  return <AbsoluteFill style={{ background: night ? C.night : C.paper }}>{tiles}</AbsoluteFill>;
};

// =============================================================== BIG GLYPH
export const BigGlyph: React.FC<{ ch: string; color: string; size?: number; dx?: number; dy?: number; scale?: number }> = ({
  ch,
  color,
  size = 760,
  dx = 0,
  dy = 0,
  scale = 1,
}) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div
      style={{
        fontFamily: CJK_HEAVY,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1,
        color,
        transform: `translate(${dx}px, ${dy + size * 0.04}px) scale(${scale})`,
      }}
    >
      {ch}
    </div>
  </AbsoluteFill>
);

export { snap };
