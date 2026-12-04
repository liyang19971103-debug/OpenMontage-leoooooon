import React from "react";
import { AbsoluteFill } from "remotion";
import { C, F } from "../timeline";
import { SHAPES, ShapeId } from "./shapes";
import { clamp, flicker, noise1 } from "./util";

/** A hand-held puppet: a paper cut-out (shape or text card) on a stick, lit by the fire below. */
export const Puppet: React.FC<{ f: number; x: number; y: number; size?: number; shape?: ShapeId; text?: string; flip?: boolean; lit?: number; cold?: number }> = ({
  f,
  x,
  y,
  size = 220,
  shape,
  text,
  flip,
  lit = 1,
  cold = 0,
}) => {
  const fl = flicker(f, 5);
  const rim = cold > 0.5 ? C.screen : C.fire;
  const sway = noise1(f * 0.08, 7) * 3;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y, width: size, transform: `rotate(${sway}deg)`, transformOrigin: "50% 100%" }}>
      {shape ? (
        <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, filter: `drop-shadow(0 0 ${10 * lit}px ${rim}88)` }}>
          <g fill="#E8DBC2" stroke="#6b5640" strokeWidth={2.5} fillRule="evenodd">
            {SHAPES[shape]}
          </g>
          <g fill={rim} opacity={0.22 + 0.08 * fl * lit} fillRule="evenodd" style={{ mixBlendMode: "multiply" }}>
            {SHAPES[shape]}
          </g>
        </svg>
      ) : (
        <div
          style={{
            margin: "0 auto",
            width: size,
            padding: "18px 10px",
            background: "#E8DBC2",
            border: "2px solid #6b5640",
            textAlign: "center",
            fontFamily: F.serif,
            fontWeight: 900,
            fontSize: size / Math.max(4, Array.from(text ?? "").length) * 0.92,
            color: C.ink,
            boxShadow: `0 0 ${18 * lit}px ${rim}66`,
          }}
        >
          {text}
        </div>
      )}
      {/* stick + fist */}
      <div style={{ margin: "-4px auto 0", width: 10, height: 150, background: "linear-gradient(#5a3f28,#2a1d12)" }} />
      <svg viewBox="0 0 120 120" width={120} height={120} style={{ display: "block", margin: "-30px auto 0" }}>
        <path d="M20,40 C20,22 40,14 60,16 C84,18 100,26 100,44 L100,86 C100,104 84,114 60,114 C36,114 20,104 20,86 Z" fill="#120c09" />
        <path d="M20,40 C20,22 40,14 60,16 C84,18 100,26 100,44" fill="none" stroke={rim} strokeWidth={4} opacity={0.6 * lit} />
        <path d="M30,46 L92,46 M30,64 L92,64 M30,82 L92,82" stroke="#2b1e16" strokeWidth={3} />
      </svg>
    </div>
  );
};

/**
 * Projection rig — the film's recurring "reveal" device (hook, and the three questions):
 * a small puppet in front of the fire throws a giant shadow on the wall; dashed lines
 * trace the light from the fire through the puppet's edges to the shadow's edges
 * (the point-light shadow geometry of threejs:webgl_shadowmap_pointlight, drawn in 2-D).
 */
export const ProjectionLines: React.FC<{ f: number; fx: number; fy: number; pts: [number, number][]; amt: number; color?: string }> = ({ f, fx, fy, pts, amt, color = C.fire }) =>
  amt <= 0 ? null : (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <svg width={1080} height={1920}>
        {pts.map(([x, y], i) => {
          const L = Math.hypot(x - fx, y - fy);
          return (
            <line
              key={i}
              x1={fx}
              y1={fy}
              x2={fx + (x - fx) * clamp(amt)}
              y2={fy + (y - fy) * clamp(amt)}
              stroke={color}
              strokeWidth={2}
              strokeDasharray="10 12"
              strokeDashoffset={-f * 2}
              opacity={0.55}
              data-l={L}
            />
          );
        })}
        <circle cx={fx} cy={fy} r={6} fill={color} />
      </svg>
    </AbsoluteFill>
  );

/** Label in the rig: small mono kicker + serif word. */
export const RigLabel: React.FC<{ x: number; y: number; kicker: string; word: string; color?: string; align?: "left" | "right"; op?: number }> = ({
  x,
  y,
  kicker,
  word,
  color = C.text,
  align = "left",
  op = 1,
}) => (
  <div style={{ position: "absolute", left: align === "left" ? x : undefined, right: align === "right" ? 1080 - x : undefined, top: y, textAlign: align, opacity: op }}>
    <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.3em", color: C.dim }}>{kicker}</div>
    <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 64, color, textShadow: "0 2px 20px rgba(0,0,0,.8)" }}>{word}</div>
  </div>
);
