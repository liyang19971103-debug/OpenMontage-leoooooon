import React, { useMemo } from "react";
import { rng } from "./three/noise";
import { W, H, C } from "./theme";

// Deterministic star field drawn under the transparent WebGL canvas.
// trail > 0 draws concentric arcs around (cx, cy): stars streaking while the camera co-rotates.
export const Stars: React.FC<{ seed?: number; count?: number; trail?: number; cx?: number; cy?: number; squash?: number }> = ({
  seed = 7, count = 520, trail = 0, cx = W / 2, cy = H * 0.72, squash = 0.32,
}) => {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => {
      const m = Math.pow(r(), 5);
      return { x: r() * W, y: r() * H, s: 0.6 + m * 2.2, a: 0.18 + m * 0.75, warm: r() < 0.18 };
    });
  }, [seed, count]);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, background: C.space }}>
      <defs>
        <radialGradient id="haze" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#0b0d10" />
          <stop offset="100%" stopColor="#020203" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#haze)" />
      {stars.map((s, i) => {
        const fill = s.warm ? "#ffe6cc" : "#e8eef8";
        if (trail <= 0) return <circle key={i} cx={s.x} cy={s.y} r={s.s} fill={fill} opacity={s.a} />;
        // arc around rotation centre, with squash to read as a tilted spin axis
        const dx = s.x - cx, dy = (s.y - cy) / squash;
        const R = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx), a1 = a0 + trail;
        const p = (a: number) => `${cx + R * Math.cos(a)} ${cy + R * Math.sin(a) * squash}`;
        return (
          <path key={i} d={`M ${p(a0)} A ${R} ${R * squash} 0 0 ${trail > 0 ? 1 : 0} ${p(a1)}`} stroke={fill}
            strokeWidth={s.s * 0.9} strokeLinecap="round" fill="none" opacity={s.a * 0.85} />
        );
      })}
    </svg>
  );
};
