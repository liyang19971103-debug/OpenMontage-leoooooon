// Process card — shared by the H1 opening (the experiment) and the 62 s callback,
// so the payoff visibly rhymes with the hook. Port of 素材库 motion:979508 (仪表 HUD:
// read a number like an instrument) — the CPU trace of a "hot" process reads the
// score's HAT envelope, so it really shakes on the beat.
import React from "react";
import { HAT } from "../beatmap";
import { C, F } from "../timeline";
import { Strike, hexA } from "./Type";
import { clamp, hash, lerp } from "./util";

export const ProcCard: React.FC<{
  f: number; // frame used for all motion (pass a clamped frame to freeze)
  id: string;
  top: number;
  hotFrom?: number; // frame the extra thread lands (process overloads)
  hotTo?: number; // frame it is removed (process calms)
  thought?: number; // 0..1 visibility of the extra thread
  selected?: number; // 0..1 lime selection box around the thread
  strikeAt?: number; // frame the thread is struck through
  endedAt?: number; // frame the "已结束线程" badge appears
  h?: number;
}> = ({ f, id, top, hotFrom = Infinity, hotTo = Infinity, thought = 0, selected = 0, strikeAt, endedAt, h = 360 }) => {
  const hotAt = (x: number) => clamp((x - hotFrom) / 6) * (1 - clamp((x - hotTo) / 14));
  const hot = hotAt(f);
  const cpu = Math.round(lerp(12, 100, hot));
  const color = hot > 0.5 ? C.red : C.lime;
  const n = 64;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const fi = f - (n - i) * 2;
    const hv = HAT[Math.max(0, Math.min(HAT.length - 1, fi))] ?? 0;
    const calm = 0.12 + 0.03 * Math.sin(fi * 0.12);
    const busy = clamp(0.8 + hv * 0.3 - hash(fi) * 0.18);
    const v = lerp(calm, busy, hotAt(fi));
    pts.push(`${30 + (i / (n - 1)) * 840},${h - 40 - v * (h - 200)}`);
  }
  const shake = hot > 0.6 ? (hash(f * 3.1) - 0.5) * 6 * hot : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top,
        width: 900,
        height: h,
        background: hot > 0.5 ? hexA(C.red, 0.06) : C.panel,
        border: `3px solid ${hot > 0.5 ? C.red : C.line}`,
        borderRadius: 20,
        transform: `translateX(${shake}px)`,
        boxShadow: hot > 0.6 ? `0 0 ${60 * hot}px ${hexA(C.red, 0.35 * hot)}` : undefined,
      }}
    >
      <div style={{ position: "absolute", left: 30, top: 24, fontFamily: F.mono, fontSize: 30, color: C.dim }}>{id}</div>
      <div style={{ position: "absolute", right: 30, top: 16, fontFamily: F.mono, fontWeight: 700, fontSize: 64, color }}>CPU {cpu}%</div>
      <div style={{ position: "absolute", left: 30, top: 78, display: "flex", alignItems: "center", gap: 18, fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.text }}>
        做事
        {thought > 0 && (
          <span
            style={{
              position: "relative",
              fontSize: 46,
              fontWeight: 900,
              color: C.red,
              opacity: thought,
              transform: `scale(${lerp(1.6, 1, thought)})`,
              transformOrigin: "0 50%",
              padding: "4px 10px",
              outline: selected > 0 ? `3px dashed ${hexA(C.lime, selected)}` : undefined,
              outlineOffset: 4,
            }}
          >
            + 必须成功才配存在
            {strikeAt !== undefined && <Strike f={f} at={strikeAt} color={C.lime} thick={6} />}
          </span>
        )}
      </div>
      {endedAt !== undefined && f >= endedAt && (
        <div style={{ position: "absolute", right: 30, top: 100, fontFamily: F.mono, fontSize: 26, color: C.lime }}>✓ 已结束线程</div>
      )}
      <svg width={900} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={5} />
      </svg>
    </div>
  );
};
