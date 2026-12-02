import React from "react";
import { AbsoluteFill } from "remotion";
import { BRUSH, BrushTitle, C, CanvasLayer, INK, RED, SERIF, Seal, useFonts } from "../lib/core";
import { applyCam, board, ring, stone } from "../lib/ink";
import { paintBridgeScene } from "../lib/landscape";
import { drawEmbers } from "../scenes/S01_Hook";
import { PATH } from "../scenes/S05_Moves";

// Publish covers — three directions × 3:4 (1200×1600) / 4:3 (1600×1200), painted
// with the film's own kit so the cover and the first frame feel like one piece.
export type CoverProps = { variant: "A" | "B" | "C"; w: number; h: number };

const Paper: React.FC<{ w: number; h: number; tone?: string }> = ({ w, h, tone = C.paper }) => (
  <AbsoluteFill style={{ background: tone }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <filter id="cpf"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="3" seed="7" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.26  0 0 0 0.9 -0.35" /></filter>
      <filter id="cpg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.6 -0.22" /></filter>
      <rect width={w} height={h} filter="url(#cpf)" opacity={0.35} />
      <rect width={w} height={h} filter="url(#cpg)" opacity={0.5} />
    </svg>
  </AbsoluteFill>
);
const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 50%, rgba(0,0,0,0) 58%, rgba(60,40,20,0.34) 100%)" }} />;

const Big: React.FC<{ text: string; size: number; color?: string; style?: React.CSSProperties; ls?: number }> = ({ text, size, color = C.ink, style, ls = 0.04 }) => (
  <BrushTitle text={text} start={-90} dur={10} size={size} color={color} letterSpacing={ls} style={{ position: "relative", ...style }} />
);
const Sub: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: size, letterSpacing: size * 0.22, color: C.ink2, ...style }}>{children}</div>
);

/** A — 主推：拱桥 + 红线在相遇处烧断 + 「相遇那一刻 / 缘分就用完了」 */
const CoverA: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const tall = h > w;
  const ph = tall ? 1080 : 1200, pw = tall ? w : 1000;
  const draw = (ctx: CanvasRenderingContext2D) => {
    const cam = { x: tall ? 958 : 820, y: tall ? 640 : 620, z: tall ? 2.35 : 2.25 };
    const res = paintBridgeScene(ctx, { t: 3.3, cam, ax: 931, bx: 985, walkA: 7.2, walkB: 7.6, W: pw, H: ph, thread: "burn", threadLen: 660, burn: 0.42, glow: 22 });
    if (res.P) {
      for (const u of [0.29, 0.71]) {
        const [x, y] = res.P(u);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 34);
        g.addColorStop(0, "rgba(255,190,90,0.95)");
        g.addColorStop(1, "rgba(255,90,40,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      drawEmbers(ctx, res.P, 3.55, 3.0, 0.7, 220);
    }
  };
  return (
    <AbsoluteFill>
      <Paper w={w} h={h} />
      <div style={{ position: "absolute", left: tall ? 0 : w - pw, top: tall ? h - ph : 0, width: pw, height: ph,
        WebkitMaskImage: tall ? "linear-gradient(180deg, transparent 0%, #000 22%)" : "linear-gradient(90deg, transparent 0%, #000 22%)" }}>
        <CanvasLayer draw={draw} width={pw} height={ph} />
      </div>
      {tall ? (
        <div style={{ position: "absolute", top: 90, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <Big text="相遇那一刻" size={190} />
          <Big text="缘分就用完了" size={186} color={C.vermilion} />
          <Sub size={48} style={{ marginTop: 18 }}>剩下的，都是事在人为</Sub>
        </div>
      ) : (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 90, display: "flex", flexDirection: "column", justifyContent: "center", gap: 28 }}>
          <Big text="相遇那一刻" size={160} />
          <Big text="缘分就" size={160} />
          <Big text="用完了" size={220} color={C.vermilion} />
          <Sub size={44} style={{ marginTop: 24 }}>剩下的，都是事在人为</Sub>
        </div>
      )}
      <Vignette />
    </AbsoluteFill>
  );
};

/** B — 棋盘：红线连起一颗颗棋子 + 「缘分只负责相遇 / 剩下的，事在人为」 */
const CoverB: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const tall = h > w;
  const draw = (ctx: CanvasRenderingContext2D) => {
    const CELL = 54, BCX = 960, BCY = 540;
    const cam = { x: BCX + CELL * 0.5 - (tall ? 0 : 150), y: BCY + CELL * 0.3, z: tall ? 1.05 : 1.0, rot: -0.06 };
    applyCam(ctx, cam, tall ? w : 960, tall ? 1000 : h);
    board(ctx, BCX, BCY, CELL, 1);
    const pos = (i: number) => ({ x: BCX - CELL * 9 + PATH[i][0] * CELL, y: BCY - CELL * 9 + PATH[i][1] * CELL });
    const n = Math.min(PATH.length, 30);
    ctx.save();
    ctx.strokeStyle = "#C2311F";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(230,72,44,0.6)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    for (let i = 0; i < n; i++) (i ? ctx.lineTo(pos(i).x, pos(i).y) : ctx.moveTo(pos(i).x, pos(i).y));
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < n; i++) stone(ctx, pos(i).x, pos(i).y, CELL * 0.45, i % 2 === 0);
    ring(ctx, pos(n - 1).x, pos(n - 1).y, CELL * 0.9, 0.35, "22,20,15", 2);
  };
  const bh = tall ? 1000 : h;
  return (
    <AbsoluteFill>
      <Paper w={w} h={h} />
      <div style={{ position: "absolute", left: tall ? 0 : w - 960, top: tall ? h - bh : 0, width: tall ? w : 960, height: bh,
        WebkitMaskImage: tall ? "linear-gradient(180deg, transparent 0%, #000 18%)" : "linear-gradient(90deg, transparent 0%, #000 12%)" }}>
        <CanvasLayer draw={draw} width={tall ? w : 960} height={bh} />
      </div>
      {tall ? (
        <div style={{ position: "absolute", top: 80, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <Big text="缘分只负责相遇" size={140} />
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <Big text="剩下的" size={110} />
            <Big text="事在人为" size={190} color={C.vermilion} />
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 90, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
          <Big text="缘分" size={130} />
          <Big text="只负责相遇" size={130} />
          <Big text="剩下的" size={96} style={{ marginTop: 16 }} />
          <Big text="事在人为" size={150} color={C.vermilion} />
        </div>
      )}
      <Vignette />
    </AbsoluteFill>
  );
};

/** C — 极简留白：巨大竖排「事在人为」+ 朱印 + 小小的桥与两人 */
const CoverC: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const tall = h > w;
  const pw = tall ? w : 960, ph = tall ? 560 : h;
  const draw = (ctx: CanvasRenderingContext2D) => {
    paintBridgeScene(ctx, { t: 1, cam: { x: tall ? 958 : 1080, y: tall ? 640 : 620, z: tall ? 1.1 : 1.75 }, ax: 931, bx: 985, walkA: 0, walkB: 0.4, W: pw, H: ph, thread: "knot", threadLen: 120, glow: 18, sun: 1 });
  };
  return (
    <AbsoluteFill>
      <Paper w={w} h={h} tone="#ECE1CC" />
      <div style={{ position: "absolute", left: tall ? 0 : 0, top: tall ? h - ph : 0, width: pw, height: ph,
        WebkitMaskImage: tall ? "linear-gradient(180deg, transparent 0%, #000 30%)" : "linear-gradient(90deg, #000 70%, transparent 100%)" }}>
        <CanvasLayer draw={draw} width={pw} height={ph} />
      </div>
      {tall ? (
        <>
          <div style={{ position: "absolute", top: 70, right: 150 }}>
            <BrushTitle text="事在人为" vertical start={-90} dur={10} size={235} letterSpacing={0.02} style={{ position: "relative" }} />
          </div>
          <div style={{ position: "absolute", top: 110, left: 170, writingMode: "vertical-rl", fontFamily: BRUSH, fontSize: 96, color: C.vermilion, letterSpacing: 8, lineHeight: 1.3 }}>
            缘分只管相遇
          </div>
          <Seal text="人为" start={-30} size={120} style={{ left: 182, top: 860 }} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 70, right: 130 }}>
            <BrushTitle text="事在人为" vertical start={-90} dur={10} size={235} letterSpacing={0.02} style={{ position: "relative" }} />
          </div>
          <div style={{ position: "absolute", top: 90, right: 440, writingMode: "vertical-rl", fontFamily: BRUSH, fontSize: 118, color: C.vermilion, letterSpacing: 6, lineHeight: 1.3 }}>
            缘分只管相遇
          </div>
          <Seal text="人为" start={-30} size={96} style={{ right: 200, top: 1070 }} />
        </>
      )}
      <Vignette />
    </AbsoluteFill>
  );
};

export const Cover: React.FC<CoverProps> = ({ variant, w, h }) => {
  useFonts();
  const V = { A: CoverA, B: CoverB, C: CoverC }[variant];
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <V w={w} h={h} />
      <AbsoluteFill style={{ boxShadow: `inset 0 0 0 1px ${INK(0.08)}`, pointerEvents: "none", background: RED(0) }} />
    </AbsoluteFill>
  );
};
