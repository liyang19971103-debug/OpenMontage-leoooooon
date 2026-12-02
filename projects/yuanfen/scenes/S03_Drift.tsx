import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRUSH, C, CanvasLayer, FPS, H, INK, PAPER, Paper, SERIF, W, clamp, ease, lerp, prog } from "../lib/core";
import { applyCam, boat, mist, mountains, ripples } from "../lib/ink";
import { pine } from "../lib/landscape";

// 20–34 s. 后来呢？ Two boats on one river drift apart. Paper slips float past:
// the last message (毕业快乐！以后常联系 · 2022.06.18) washing out, then a ♡ that
// starts to fill with ink and drains back — the like that never gets sent.
const WY = 700;

const Slip: React.FC<{ t: number; t0: number; t1: number; x0: number; x1: number; y: number; rot: number; children: React.ReactNode; w: number; h: number; wash?: number; cut?: boolean }> = ({
  t, t0, t1, x0, x1, y, rot, children, w, h, wash = 0, cut = false,
}) => {
  if (t < t0 || t >= t1 + (cut ? 0 : 0.6)) return null;
  const p = prog(t, t0, t1, (x) => x);
  const a = cut ? 1 : prog(t, t0, t0 + 0.5) * (1 - prog(t, t1 - 0.2, t1 + 0.5));
  const x = lerp(x0, x1, p);
  const bob = Math.sin(t * 2.1 + x0) * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2 + bob,
        width: w,
        height: h,
        opacity: a,
        transform: `rotate(${rot + Math.sin(t * 1.3 + x0) * 1.5}deg) perspective(900px) rotateX(38deg)`,
        background: `linear-gradient(170deg, #F6F0E3, #E8DEC8)`,
        boxShadow: `0 18px 30px ${INK(0.18)}`,
        clipPath: "polygon(0 4%, 6% 0, 40% 3%, 72% 0, 100% 5%, 98% 50%, 100% 96%, 66% 100%, 30% 97%, 3% 100%, 0 60%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        filter: `blur(${wash * 2.2}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Heart: React.FC<{ fill: number }> = ({ fill }) => (
  <svg width={120} height={110} viewBox="0 0 120 110">
    <defs>
      <clipPath id="heartClip">
        <path d="M60 100 C 10 64, 4 30, 26 14 C 42 3, 56 12, 60 26 C 64 12, 78 3, 94 14 C 116 30, 110 64, 60 100 Z" />
      </clipPath>
    </defs>
    <rect x="0" y={100 - 92 * fill} width="120" height="110" fill={C.ink} clipPath="url(#heartClip)" opacity={0.9} />
    <path d="M60 100 C 10 64, 4 30, 26 14 C 42 3, 56 12, 60 26 C 64 12, 78 3, 94 14 C 116 30, 110 64, 60 100 Z" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

export const S03Drift: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;
  const apart = prog(t, 18.3, 27.8, ease.inOut);
  // four shots on the beat: wide → slip close-up (19.3) → ♡ close-up (23.8) → wide, far apart (27.0)
  const shot = t < 19.3 ? 0 : t < 23.8 ? 1 : t < 27.0 ? 2 : 3;

  const draw = (ctx: CanvasRenderingContext2D) => {
    const cams = [
      { x: 960, y: 560, z: lerp(1.3, 1.22, prog(t, 18, 19.3)) },
      { x: 960 + (t - 19.3) * 12, y: 880, z: 2.3 },
      { x: 900 - (t - 23.8) * 10, y: 900, z: 2.6 },
      { x: 960, y: 520, z: lerp(0.98, 0.94, prog(t, 27, 28)) },
    ];
    const cam = cams[shot];
    applyCam(ctx, cam, W, H, 0.3);
    mountains(ctx, { seed: 61, x0: -500, x1: 2400, base: 560, amp: 300, freq: 0.0034, alpha: 0.2, fade: 160, blur: 2.5, peaks: 0.9, texture: 0.4 });
    mist(ctx, 900 + t * 6, 520, 2400, 170, 0.85);
    applyCam(ctx, cam, W, H, 0.6);
    mountains(ctx, { seed: 67, x0: -500, x1: 700, base: 680, amp: 260, freq: 0.005, alpha: 0.5, fade: 120, blur: 0.6, texture: 1.0 });
    mountains(ctx, { seed: 71, x0: 1250, x1: 2500, base: 680, amp: 280, freq: 0.005, alpha: 0.5, fade: 120, blur: 0.6, texture: 1.0 });
    mist(ctx, 960 - t * 10, 650, 1700, 120, 0.8);
    applyCam(ctx, cam, W, H, 1);
    mountains(ctx, { seed: 73, x0: -300, x1: 330, base: 760, amp: 300, freq: 0.007, alpha: 0.88, fade: 80, texture: 1.7 });
    mountains(ctx, { seed: 79, x0: 1600, x1: 2300, base: 760, amp: 280, freq: 0.007, alpha: 0.88, fade: 80, texture: 1.7 });
    pine(ctx, 150, 520, 0.9, 3);
    ripples(ctx, -300, 2200, WY + 4, 1150, t, 0.17, 7);
    // the gap between the boats: a widening band of still water + mist
    const ax = lerp(820, 300, apart), bx = lerp(1100, 1640, apart);
    boat(ctx, ax, 790, 1.55, t, "hat", 1);
    boat(ctx, bx, 810, 1.5, t, "umbrella", -1);
    mist(ctx, 960, 760, 300 + apart * 900, 90 + apart * 40, 0.6 * apart);
  };

  const wash1 = prog(t, 21.6, 23.5, ease.in);
  const fill = prog(t, 25.1, 25.9, ease.inOut) * 0.62 * (1 - prog(t, 26.2, 26.95, ease.inOut));
  return (
    <AbsoluteFill>
      <Paper />
      <CanvasLayer draw={draw} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${PAPER(0)} 70%, ${PAPER(0.35)} 100%)` }} />
      <Slip t={t} t0={19.3} t1={23.8} x0={1060} x1={860} y={520} rot={-4} w={1000} h={260} wash={wash1} cut>
        <div style={{ fontFamily: BRUSH, fontSize: 96, color: C.ink, opacity: 1 - wash1 * 0.8 }}>毕业快乐！以后常联系</div>
        <div style={{ fontFamily: SERIF, fontSize: 34, color: INK(0.55), marginTop: 14, letterSpacing: 4, opacity: 1 - wash1 * 0.4 }}>2022 · 06 · 18</div>
      </Slip>
      <Slip t={t} t0={23.8} t1={27.0} x0={1000} x1={920} y={520} rot={3} w={460} h={380} cut>
        <div style={{ transform: `scale(${1.9 + 0.12 * Math.sin(clamp((t - 25.1) / 1) * Math.PI)})`, marginBottom: 60 }}>
          <Heart fill={fill} />
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 40, color: INK(0.6), letterSpacing: 10 }}>赞</div>
      </Slip>
    </AbsoluteFill>
  );
};
