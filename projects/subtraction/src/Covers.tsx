// Publishing covers v2 — poster grammar borrowed from the 《欲望》 covers: ONE glowing hero
// image, ONE short title, ONE contrast line, the rest is black.
// Hero = the signature device: a "+" whose vertical stroke breaks and falls away, leaving
// a lime "−". Four layouts share it: 9:16 (CoverV), 3:4 (Cover34), 16:9 (CoverH), 4:3 (Cover43).
// NOTE: `Side` below is used by the H1 opening (contrast beat) — keep it unchanged.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { C, F } from "./timeline";
import { hexA } from "./lib/Type";

const TXT = "只差一个念头进程你人生CPU0123456789%+−vsVS·";

const useCoverFonts = () => {
  const [h] = useState(() => delayRender("cover fonts"));
  useEffect(() => {
    const t = setTimeout(() => continueRender(h), 20000);
    Promise.all([
      document.fonts.load(`900 100px "Noto Sans SC"`, TXT),
      document.fonts.load(`500 100px "Noto Sans SC"`, TXT),
      document.fonts.load(`700 100px "IBM Plex Mono"`, TXT),
      document.fonts.load(`500 40px "IBM Plex Mono"`, TXT),
    ])
      .then(() => document.fonts.ready)
      .finally(() => {
        clearTimeout(t);
        continueRender(h);
      });
  }, [h]);
};

/** Deterministic CPU trace: calm → spike (hot) or flat (calm). */
const Trace: React.FC<{ w: number; h: number; hot: boolean }> = ({ w, h, hot }) => {
  const pts: string[] = [];
  const n = 48;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * w;
    let v = 0.14 + 0.03 * Math.sin(i * 0.9);
    if (hot && i > n * 0.42) v = 0.78 + 0.16 * Math.abs(Math.sin(i * 2.7) * Math.cos(i * 1.3));
    pts.push(`${x.toFixed(1)},${(h - v * h).toFixed(1)}`);
  }
  return (
    <svg width={w} height={h} style={{ display: "block", overflow: "visible" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={hot ? C.red : C.lime} strokeWidth={hot ? 6 : 5} strokeLinejoin="round" />
    </svg>
  );
};

/** One VS column (also used by the H1 opening's contrast beat). */
export const Side: React.FC<{ id: string; cpu: string; hot: boolean; s: number; traceW: number; label?: string }> = ({ id, cpu, hot, s, traceW, label }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
    <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 30 * s, color: hot ? C.red : C.dim, letterSpacing: "0.08em" }}>{label ?? `进程 ${id} · CPU`}</div>
    <div
      style={{
        fontFamily: F.mono,
        fontWeight: 700,
        fontSize: 190 * s,
        lineHeight: 1,
        marginTop: 10 * s,
        letterSpacing: "-0.04em",
        color: hot ? C.red : C.lime,
        textShadow: hot ? `0 0 ${50 * s}px ${hexA(C.red, 0.55)}` : "none",
      }}
    >
      {cpu}
    </div>
    <div style={{ marginTop: 18 * s }}>
      <Trace w={traceW} h={90 * s} hot={hot} />
    </div>
  </div>
);


const K = { bg: "#050506" };

/**
 * Hero: the plus that becomes a minus. The horizontal stroke (lime) is what remains;
 * the vertical stroke (red) is caught mid-fall — tilted, displaced, its lower end
 * breaking into pixels (same idea as the film's deletions), with a faint motion ghost.
 * Deterministic, pure CSS.
 */
const Hero: React.FC<{ size: number }> = ({ size }) => {
  const t = size * 0.2; // stroke thickness
  const L = size * 0.4; // length of the fallen stroke's intact part
  const cell = t / 4;
  const cells = [] as React.ReactNode[];
  for (let i = 0; i < 28; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const h1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
    const fall = row * cell * 1.2 + h1 * cell * 2.4;
    const drift = (h2 - 0.5) * cell * 2.6 * (row / 6);
    const sz = cell * (1 - row * 0.1) * (0.7 + 0.3 * h2);
    cells.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: col * cell + drift,
          top: L + fall,
          width: sz,
          height: sz,
          background: h1 > 0.82 ? "#FFFFFF" : C.red,
          opacity: 1 - row * 0.12,
          boxShadow: `0 0 ${cell}px ${hexA(C.red, 0.6)}`,
        }}
      />,
    );
  }
  const bar = (dy: number, op: number, blur = 0) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: dy,
        width: t,
        height: L,
        background: `linear-gradient(180deg, ${C.red} 0%, ${C.red} 75%, ${hexA(C.red, 0.2)} 100%)`,
        opacity: op,
        filter: blur ? `blur(${blur}px)` : undefined,
        boxShadow: blur ? undefined : `0 0 ${t * 0.6}px ${hexA(C.red, 0.7)}, 0 0 ${t * 2}px ${hexA(C.red, 0.35)}`,
      }}
    />
  );
  const cy = size * 0.36; // minus centre
  return (
    <div style={{ position: "relative", width: size, height: size * 1.25 }}>
      <div style={{ position: "absolute", inset: -size * 0.35, background: `radial-gradient(circle at 56% 66%, ${hexA(C.red, 0.24)} 0%, transparent 50%)` }} />
      <div style={{ position: "absolute", inset: -size * 0.35, background: `radial-gradient(ellipse 45% 18% at 50% 33%, ${hexA(C.lime, 0.22)} 0%, transparent 70%)` }} />
      {/* where the vertical stroke used to be: a faint dashed outline */}
      <div
        style={{
          position: "absolute",
          left: (size - t) / 2,
          top: cy - size / 2,
          width: t,
          height: size,
          boxSizing: "border-box",
          border: `${Math.max(2, size * 0.006)}px dashed ${hexA(C.red, 0.4)}`,
        }}
      />
      {/* the stroke itself, already detached and falling away below the minus */}
      <div style={{ position: "absolute", left: (size - t) / 2 + size * 0.2, top: cy + t * 2.3, width: t, height: L, transform: "rotate(34deg)", transformOrigin: "50% 0%" }}>
        {bar(-size * 0.1, 0.12, 6)}
        {bar(-size * 0.05, 0.22, 3)}
        {bar(0, 1)}
        {cells}
      </div>
      {/* the minus that remains */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: cy - t / 2,
          width: size,
          height: t,
          background: C.lime,
          boxShadow: `0 0 ${t * 0.5}px ${hexA(C.lime, 0.9)}, 0 0 ${t * 1.8}px ${hexA(C.lime, 0.45)}`,
        }}
      />
    </div>
  );
};

/** Title with a restrained red/lime chromatic split (the 《欲望》 covers use a similar RGB fringe). */
const Title2: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      fontFamily: F.sans,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      color: "#FFFFFF",
      letterSpacing: "0.01em",
      whiteSpace: "nowrap",
      textShadow: `${-size * 0.03}px 0 0 ${hexA(C.red, 0.75)}, ${size * 0.03}px 0 0 ${hexA(C.lime, 0.55)}`,
    }}
  >
    只差一个念头
  </div>
);

/** The one contrast line: 100% vs 12%. */
const Versus: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: size * 0.32, fontFamily: F.mono, fontWeight: 700, fontSize: size, lineHeight: 1, whiteSpace: "nowrap" }}>
    <span style={{ color: C.red, textShadow: `0 0 ${size * 0.35}px ${hexA(C.red, 0.7)}` }}>100%</span>
    <span style={{ fontFamily: F.sans, fontWeight: 500, fontSize: size * 0.42, color: C.dim }}>vs</span>
    <span style={{ color: C.lime, textShadow: `0 0 ${size * 0.35}px ${hexA(C.lime, 0.6)}` }}>12%</span>
  </div>
);

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: K.bg, overflow: "hidden" }}>
    {children}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.75) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);

const Col: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>{children}</div>
);

/** 9:16 — everything inside the centre 3:4 band (y 240–1680) so the profile-grid crop keeps it. */
export const CoverV: React.FC = () => {
  useCoverFonts();
  return (
    <Frame>
      <Col top={300}>
        <Hero size={520} />
      </Col>
      <Col top={1140}>
        <Title2 size={150} />
      </Col>
      <Col top={1370}>
        <Versus size={104} />
      </Col>
    </Frame>
  );
};

/** 3:4 — Xiaohongshu / profile grid. */
export const Cover34: React.FC = () => {
  useCoverFonts();
  return (
    <Frame>
      <Col top={110}>
        <Hero size={470} />
      </Col>
      <Col top={900}>
        <Title2 size={150} />
      </Col>
      <Col top={1130}>
        <Versus size={100} />
      </Col>
    </Frame>
  );
};

/** 16:9 — hero left, title + contrast right. */
export const CoverH: React.FC = () => {
  useCoverFonts();
  return (
    <Frame>
      <div style={{ position: "absolute", left: 220, top: 150 }}>
        <Hero size={540} />
      </div>
      <div style={{ position: "absolute", left: 930, top: 360 }}>
        <Title2 size={140} />
        <div style={{ marginTop: 70 }}>
          <Versus size={100} />
        </div>
      </div>
    </Frame>
  );
};

/** 4:3 — hero left, title + contrast right (tighter). */
export const Cover43: React.FC = () => {
  useCoverFonts();
  return (
    <Frame>
      <div style={{ position: "absolute", left: 110, top: 150 }}>
        <Hero size={480} />
      </div>
      <div style={{ position: "absolute", left: 690, top: 380 }}>
        <Title2 size={108} />
        <div style={{ marginTop: 56 }}>
          <Versus size={84} />
        </div>
      </div>
    </Frame>
  );
};
