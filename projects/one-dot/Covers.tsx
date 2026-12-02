import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import "./fonts";
import { C, Grain } from "./ui";
import { CJK_HEAVY, LATIN_DISPLAY, MONO } from "./fonts";

// Release covers. Same visual language as the film: paper, ink, signal red,
// risograph halftone sphere made of phyllotaxis dots, one red dot.
// 3:4 = 1440x1920 (小红书/抖音/视频号竖封面)  ·  4:3 = 1440x1080 (B站/横封面)

const Halftone: React.FC<{ w: number; h: number; cx: number; cy: number; R: number; n: number; misreg?: number }> = ({
  w,
  h,
  cx,
  cy,
  R,
  n,
  misreg = 7,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const scale = R / Math.sqrt(n);
    const pts: [number, number, number][] = [];
    for (let i = 1; i < n; i++) {
      const a = i * 2.39996323;
      const r = scale * Math.sqrt(i + 0.5);
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      // sphere shading, light from upper-left
      const dx = (x - cx) / R;
      const dy = (y - cy) / R;
      const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      const lam = Math.max(0, -0.5 * dx - 0.55 * dy + 0.67 * z);
      const s = 0.25 + 0.75 * (1 - lam);
      pts.push([x, y, scale * 0.62 * s]);
    }
    const plate = (col: string, ox: number, oy: number) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (const [x, y, r] of pts) {
        ctx.moveTo(x + ox + r, y + oy);
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };
    ctx.globalAlpha = 0.9;
    plate(C.red, misreg, misreg * 0.6);
    ctx.globalAlpha = 1;
    plate(C.ink, 0, 0);
    // the dot
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }, [w, h, cx, cy, R, n, misreg]);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} />;
};

const Chain: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.45, fontFamily: CJK_HEAVY, fontWeight: 900, fontSize: size, color }}>
    {["点", "线", "面", "体", "动"].map((w, i) => (
      <React.Fragment key={w}>
        {i > 0 ? <span style={{ fontFamily: MONO, fontWeight: 500, fontSize: size * 0.5, opacity: 0.5 }}>→</span> : null}
        <span style={{ color: i === 4 ? C.red : color }}>{w}</span>
      </React.Fragment>
    ))}
  </div>
);

const Meta: React.FC<{ left: number; right: number; top: number; bottom: number; w: number }> = ({ left, right, top, bottom }) => {
  const st: React.CSSProperties = { position: "absolute", fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: "0.24em", color: C.ink, opacity: 0.8 };
  return (
    <>
      <div style={{ ...st, left, top, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: LATIN_DISPLAY, fontSize: 40, letterSpacing: 0 }}>00</span>ONE DOT
      </div>
      <div style={{ ...st, right, top }}>
        75s <span style={{ color: C.red }}>●</span> 120 BPM
      </div>
      <div style={{ ...st, left, bottom }}>POINT · LINE · PLANE · VOLUME · MOTION</div>
    </>
  );
};

/** 3:4 vertical — 1440 x 1920 */
export const CoverVertical: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <Halftone w={1440} h={1920} cx={720} cy={720} R={520} n={1400} misreg={9} />
    <div style={{ position: "absolute", left: 120, right: 120, top: 150, height: 2, background: C.ink, opacity: 0.18 }} />
    <div style={{ position: "absolute", left: 120, top: 1290, fontFamily: CJK_HEAVY, fontWeight: 900, fontSize: 250, lineHeight: 1, color: C.ink, letterSpacing: "0.02em" }}>
      一个点<span style={{ display: "inline-block", width: "0.2em", height: "0.2em", marginLeft: "0.06em", borderRadius: "50%", background: C.red }} />
    </div>
    <div style={{ position: "absolute", left: 124, top: 1570, fontFamily: CJK_HEAVY, fontWeight: 900, fontSize: 88, lineHeight: 1, color: C.ink }}>
      能变成什么？
    </div>
    <div style={{ position: "absolute", left: 124, top: 1700 }}>
      <Chain size={52} />
    </div>
    <Meta left={120} right={120} top={86} bottom={60} w={1440} />
    <Grain f={7} tone="paper" />
  </AbsoluteFill>
);

/** 4:3 horizontal — 1440 x 1080 */
export const CoverHorizontal: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <Halftone w={1440} h={1080} cx={1090} cy={570} R={330} n={850} misreg={7} />
    <div style={{ position: "absolute", left: 100, right: 100, top: 140, height: 2, background: C.ink, opacity: 0.18 }} />
    <div style={{ position: "absolute", left: 100, top: 330, fontFamily: CJK_HEAVY, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.ink }}>
      一个点<span style={{ display: "inline-block", width: "0.2em", height: "0.2em", marginLeft: "0.06em", borderRadius: "50%", background: C.red }} />
    </div>
    <div style={{ position: "absolute", left: 104, top: 520, fontFamily: CJK_HEAVY, fontWeight: 900, fontSize: 62, lineHeight: 1, color: C.ink }}>
      能变成什么？
    </div>
    <div style={{ position: "absolute", left: 104, top: 660 }}>
      <Chain size={40} />
    </div>
    <Meta left={100} right={100} top={80} bottom={56} w={1440} />
    <Grain f={7} tone="paper" />
  </AbsoluteFill>
);
