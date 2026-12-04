import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C } from "../timeline";
import { clamp, flicker, hash, noise1 } from "./util";

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t))).join(",")})`;
};

/**
 * The cave wall. Procedural rock (public/wall.jpg, relief-shaded from below) multiplied
 * over a flickering pool of light. `cold` 0→1 turns the fire into screen-light.
 */
export const Wall: React.FC<{ f: number; light?: number; cold?: number; lx?: number; ly?: number; rx?: number; ry?: number; children?: React.ReactNode; drift?: number }> = ({
  f,
  light = 1,
  cold = 0,
  lx = 540,
  ly = 980,
  rx = 1050,
  ry = 1250,
  children,
  drift = 0,
}) => {
  const fl = cold > 0.5 ? 0.82 + 0.04 * noise1(f * 0.04, 9) : flicker(f);
  const a = mix(C.core, C.ice, cold);
  const m = mix(C.fire, "#8FD3FF", cold);
  const b = mix(C.ember, "#1E6FB8", cold);
  const k = light * (0.45 + 0.65 * fl);
  return (
    <AbsoluteFill style={{ background: C.black, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${rx}px ${ry}px at ${lx + noise1(f * 0.04, 2) * 10}px ${ly}px, ${a} 0%, ${m} 30%, ${b} 55%, ${mix("#3C1406", "#06182C", cold)} 78%, rgba(0,0,0,0) 100%)`,
          opacity: clamp(k),
        }}
      />
      <Img
        src={staticFile("wall.jpg")}
        style={{ position: "absolute", left: -40, top: -40, width: 1160, height: 2000, mixBlendMode: "multiply", transform: `translateY(${drift}px)` }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** A shadow cast on the wall: blurred, flickering with the fire (projection of a puppet). */
export const OnWall: React.FC<{ f: number; children: React.ReactNode; blur?: number; opacity?: number; seed?: number }> = ({ f, children, blur = 7, opacity = 0.88, seed = 0 }) => {
  const s = 1 + 0.012 * noise1(f * 0.05, seed + 4);
  const sk = 0.8 * noise1(f * 0.04, seed + 8);
  return (
    <AbsoluteFill style={{ mixBlendMode: "multiply", opacity, filter: `blur(${blur}px)`, transform: `scale(${s}) skewX(${sk}deg)`, transformOrigin: "50% 100%" }}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Fire — after r3f:shader-fire / atlas:fractal-flames, rebuilt as a deterministic
 * additive particle flame on canvas: each tongue is a looping particle whose colour
 * runs core → gold → ember → smoke as it rises.
 */
export const Fire: React.FC<{ f: number; x: number; y: number; scale?: number; intensity?: number; cold?: number }> = ({ f, x, y, scale = 1, intensity = 1, cold = 0 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const Wc = 420;
  const Hc = 620;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, Wc, Hc);
    ctx.globalCompositeOperation = "lighter";
    const base = Hc - 60;
    const fl = flicker(f, 1);
    const n = 170;
    for (let i = 0; i < n; i++) {
      const per = 18 + hash(i * 3.1) * 22;
      const age = (((f + hash(i * 7.7) * per) % per) + per) % per / per;
      const spread = 120 * (1 - age * 0.85) * (0.5 + hash(i * 1.3));
      const px = Wc / 2 + (hash(i * 5.3) - 0.5) * spread + noise1(f * 0.25 + i, i) * 26 * age;
      const py = base - age * (250 + 260 * hash(i * 2.9)) * (0.75 + 0.45 * fl);
      const r = (34 + 30 * hash(i * 4.1)) * Math.pow(1 - age, 0.9) + 2;
      const al = Math.min(1, (1 - age) * 1.6) * 0.16 * intensity;
      const col =
        age < 0.18 ? [255, 244, 214] : age < 0.42 ? [255, 190, 80] : age < 0.7 ? [255, 106, 31] : [150, 40, 12];
      const cc = cold > 0 ? col.map((v, k) => v + ([200, 235, 255][k] * (age < 0.3 ? 1 : [0.35, 0.72, 1][k]) - v) * cold) : col;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(${cc[0]},${cc[1]},${cc[2]},${al})`);
      g.addColorStop(1, `rgba(${cc[0]},${cc[1]},${cc[2]},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - 520 * scale,
          top: y - 620 * scale,
          width: 1040 * scale,
          height: 1040 * scale,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${cold > 0.5 ? "rgba(79,184,255,.5)" : "rgba(255,140,50,.5)"} 0%, rgba(255,90,20,0) 65%)`,
          opacity: intensity * (0.75 + 0.25 * flicker(f, 2)),
          mixBlendMode: "screen",
        }}
      />
      <canvas
        ref={ref}
        width={Wc}
        height={Hc}
        style={{ position: "absolute", left: x - (Wc / 2) * scale, top: y - (Hc - 60) * scale, width: Wc * scale, height: Hc * scale, mixBlendMode: "screen" }}
      />
    </>
  );
};

/** Embers / dust motes — atlas:particle-systems. Deterministic rising sparks. */
export const Embers: React.FC<{ f: number; n?: number; color?: string; x0?: number; x1?: number; y0?: number; y1?: number; size?: number; speed?: number; opacity?: number }> = ({
  f,
  n = 40,
  color = C.fire,
  x0 = 0,
  x1 = 1080,
  y0 = 0,
  y1 = 1920,
  size = 4,
  speed = 1,
  opacity = 1,
}) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", opacity, pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const per = (160 + hash(i * 3.3) * 200) / speed;
      const age = ((f + hash(i * 9.1) * per) % per) / per;
      const x = x0 + hash(i * 1.7) * (x1 - x0) + noise1(f * 0.03 + i * 3, i) * 60;
      const y = y1 - age * (y1 - y0);
      const tw = 0.7 + 0.3 * Math.sin(f * 0.12 + i);
      const s = size * (0.4 + hash(i * 2.2)) * (1 - age * 0.5);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: s,
            height: s,
            borderRadius: "50%",
            background: color,
            boxShadow: `0 0 ${s * 3}px ${color}`,
            opacity: Math.sin(age * Math.PI) * (0.4 + 0.6 * tw),
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** Volumetric light shafts — atlas:volumetric-light / r3f:volumetric-light-godray (2-D port). */
export const Rays: React.FC<{ f: number; x: number; y: number; color?: string; n?: number; len?: number; spread?: number; angle?: number; opacity?: number; width?: number }> = ({
  f,
  x,
  y,
  color = "255,220,160",
  n = 9,
  len = 2200,
  spread = 70,
  angle = 180,
  opacity = 1,
  width = 70,
}) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", opacity, filter: "blur(18px)", pointerEvents: "none" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`rg${x}${y}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${color})`} stopOpacity={0.55} />
          <stop offset="1" stopColor={`rgb(${color})`} stopOpacity={0} />
        </linearGradient>
      </defs>
      {Array.from({ length: n }).map((_, i) => {
        const a = angle - spread / 2 + (spread * (i + 0.5)) / n + noise1(f * 0.02 + i, i) * 4;
        const w = width * (0.4 + hash(i * 3.7)) * (0.8 + 0.3 * noise1(f * 0.05, i + 20));
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${a - 180})`}>
            <polygon points={`${-w * 0.15},0 ${w * 0.15},0 ${w},${len} ${-w},${len}`} fill={`url(#rg${x}${y})`} opacity={0.35 + 0.4 * hash(i * 5.1)} />
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

const HEAD =
  "M0,360 C4,300 40,262 104,248 C122,244 128,232 128,214 C104,202 92,176 90,146 C88,132 84,138 84,128 C84,118 88,116 90,118 C90,84 114,58 150,58 C186,58 210,84 210,118 C212,116 216,118 216,128 C216,138 212,132 210,146 C208,176 196,202 172,214 C172,232 178,244 196,248 C260,262 296,300 300,360 Z";

/** A prisoner seen from behind: dark silhouette with fire rim-light; `turn` −1..1 rotates the head. */
export const Prisoner: React.FC<{ x: number; y: number; s?: number; rim?: string; rimAmt?: number; turn?: number; bow?: number }> = ({ x, y, s = 1, rim = C.ember, rimAmt = 1, turn = 0, bow = 0 }) => (
  <div style={{ position: "absolute", left: x - 150 * s, top: y - 360 * s, width: 300 * s, height: 360 * s }}>
    <svg viewBox="0 0 300 360" width={300 * s} height={360 * s} style={{ overflow: "visible" }}>
      <defs>
        <filter id="rimblur">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g transform={`rotate(${bow * 6}, 150, 230)`}>
        <path d={HEAD} fill={rim} opacity={rimAmt} filter="url(#rimblur)" transform="translate(0,-5) scale(1.015,1)" />
        <path d={HEAD} fill="#070504" />
        {turn !== 0 && (
          // the face, appearing as the head turns: a lit cheek/nose edge
          <path
            d={turn > 0 ? "M204,96 C216,124 220,150 208,184 C200,198 186,208 176,212 L174,204 C190,190 202,160 198,130 Z" : "M96,96 C84,124 80,150 92,184 C100,198 114,208 124,212 L126,204 C110,190 98,160 102,130 Z"}
            fill={rim}
            opacity={Math.abs(turn) * rimAmt}
            filter="url(#rimblur)"
          />
        )}
      </g>
    </svg>
  </div>
);

/** A row of prisoners (back view) at the bottom of frame, with an optional chain between necks. */
export const PrisonerRow: React.FC<{ f: number; y?: number; s?: number; rimAmt?: number; rim?: string; chain?: number; turns?: number[]; bow?: number; xs?: number[] }> = ({
  f,
  y = 1920,
  s = 1,
  rimAmt = 1,
  rim = C.ember,
  chain = 0,
  turns = [],
  bow = 0,
  xs = [70, 330, 560, 790, 1030],
}) => (
  <>
    {xs.map((x, i) => (
      <Prisoner key={i} x={x} y={y + (i % 2) * 40 * s} s={s * (i % 2 ? 0.92 : 1.05)} rim={rim} rimAmt={rimAmt * (0.85 + 0.15 * flicker(f, i))} turn={turns[i] ?? 0} bow={bow} />
    ))}
    {chain > 0 && <ChainLine x1={xs[0]} x2={xs[xs.length - 1]} y={y - 165 * s} sag={40} links={26} progress={chain} rim={rim} />}
  </>
);

/** Iron chain: oval links along a sagging catenary-ish curve; `progress` draws it in. */
export const ChainLine: React.FC<{ x1: number; x2: number; y: number; sag?: number; links?: number; progress?: number; rim?: string; breakAt?: number; breakT?: number }> = ({
  x1,
  x2,
  y,
  sag = 40,
  links = 24,
  progress = 1,
  rim = C.ember,
  breakAt = -1,
  breakT = 0,
}) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {Array.from({ length: links }).map((_, i) => {
      const u = i / (links - 1);
      if (u > progress) return null;
      const px = x1 + (x2 - x1) * u;
      const py = y + sag * Math.sin(u * Math.PI * 3) * 0.5 + sag * 4 * u * (1 - u) * 0.3;
      const nx = x1 + (x2 - x1) * ((i + 1) / (links - 1));
      const ny = y + sag * Math.sin(((i + 1) / (links - 1)) * Math.PI * 3) * 0.5;
      const ang = (Math.atan2(ny - py, nx - px) * 180) / Math.PI;
      let dx = 0;
      let dy = 0;
      let rot = 0;
      let op = 1;
      if (breakAt >= 0 && breakT > 0 && Math.abs(i - breakAt) < 4) {
        const d = i - breakAt;
        dx = d * 30 * breakT + (hash(i) - 0.5) * 200 * breakT;
        dy = -180 * breakT * (0.5 + hash(i * 2)) + 900 * breakT * breakT;
        rot = (hash(i * 3) - 0.5) * 700 * breakT;
        op = 1 - clamp((breakT - 0.6) / 0.4);
      }
      return (
        <g key={i} transform={`translate(${px + dx},${py + dy}) rotate(${ang + (i % 2 ? 0 : 0) + rot})`} opacity={op}>
          {i % 2 === 0 ? (
            <ellipse cx={0} cy={0} rx={22} ry={11} fill="none" stroke="#2a1d16" strokeWidth={9} />
          ) : (
            <rect x={-20} y={-3} width={40} height={6} rx={3} fill="#2a1d16" stroke={rim} strokeOpacity={0.7} strokeWidth={1.5} />
          )}
          {i % 2 === 0 && <ellipse cx={0} cy={-2} rx={21} ry={9} fill="none" stroke={rim} strokeOpacity={0.9} strokeWidth={3} />}
        </g>
      );
    })}
  </svg>
);
