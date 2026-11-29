// Publishing covers: the hook's conflict as a poster (reference grammar: 数字 VS 数字).
// One design, three layouts: 9:16 (CoverV), 16:9 (CoverH), 3:4 (Cover34).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { C, F } from "./timeline";
import { hexA } from "./lib/Type";

const TXT = "实验·同一个任务两个人做一模一样的事只差一个念头必须成功才配存在删除？减法CPU进程AB0123456789%+−VS";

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

const Pointer: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.28} viewBox="0 0 28 36">
    <path d="M2 2 L2 28 L9 22 L14 33 L19 31 L14 20 L24 20 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** Signature mark: lime minus + 减法 */
const Mark: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16 * s, fontFamily: F.sans, fontWeight: 900, fontSize: 44 * s, color: C.text }}>
    <span style={{ width: 52 * s, height: 12 * s, background: C.lime }} />
    减法
  </div>
);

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

/** The "thought" tag with selection box and pointer: the thing to delete. */
const Thought: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ position: "relative", display: "inline-block" }}>
    <div
      style={{
        fontFamily: F.sans,
        fontWeight: 900,
        fontSize: 54 * s,
        color: "#FFFFFF",
        background: C.red,
        padding: `${14 * s}px ${28 * s}px`,
        borderRadius: 10 * s,
        outline: `${4 * s}px dashed ${C.lime}`,
        outlineOffset: 10 * s,
        boxShadow: `0 0 ${80 * s}px ${hexA(C.red, 0.5)}`,
        whiteSpace: "nowrap",
      }}
    >
      + 必须成功才配存在
    </div>
    <div style={{ position: "absolute", right: -46 * s, bottom: -78 * s }}>
      <Pointer size={64 * s} />
    </div>
    <div
      style={{
        position: "absolute",
        right: -40 * s,
        top: -66 * s,
        fontFamily: F.sans,
        fontWeight: 900,
        fontSize: 40 * s,
        color: C.bg,
        background: C.lime,
        padding: `${4 * s}px ${16 * s}px`,
        borderRadius: 8 * s,
        transform: "rotate(4deg)",
      }}
    >
      删除？
    </div>
  </div>
);

const Bg: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: C.bg }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 28% 58%, ${hexA(C.red, 0.3)} 0%, transparent 55%)` }} />
    <AbsoluteFill
      style={{
        opacity: 0.18,
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(0,0,0,.6) 0 1px, transparent 1px 4px), repeating-linear-gradient(0deg, rgba(0,0,0,.6) 0 1px, transparent 1px 4px)",
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.7) 100%)" }} />
  </>
);

const Title: React.FC<{ s: number; align?: "center" | "left" }> = ({ s, align = "center" }) => (
  <div style={{ textAlign: align, fontFamily: F.sans, fontWeight: 900, color: C.text, lineHeight: 1.12 }}>
    <div style={{ fontSize: 78 * s, color: C.dim, fontWeight: 900 }}>两个人做一模一样的事</div>
    <div style={{ fontSize: 158 * s, marginTop: 10 * s, letterSpacing: "-0.02em" }}>
      只差一个<span style={{ color: C.red }}>念头</span>
    </div>
  </div>
);

/** 9:16 — key content kept inside the centre 3:4 band (y 240–1680) for the profile grid crop. */
export const CoverV: React.FC = () => {
  useCoverFonts();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300 }}>
        <Title s={1} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 760, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Side id="A" cpu="100%" hot s={1} traceW={480} />
        <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 54, color: C.faint, marginTop: 110 }}>VS</div>
        <Side id="B" cpu="12%" hot={false} s={1} traceW={300} />
      </div>
      <div style={{ position: "absolute", left: 80, top: 1240 }}>
        <Thought s={1.12} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center" }}>
        <Mark s={1} />
      </div>
    </AbsoluteFill>
  );
};

/** 3:4 — Xiaohongshu / profile grid. */
export const Cover34: React.FC = () => {
  useCoverFonts();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 110 }}>
        <Title s={0.96} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 520, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Side id="A" cpu="100%" hot s={0.95} traceW={460} />
        <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 52, color: C.faint, marginTop: 105 }}>VS</div>
        <Side id="B" cpu="12%" hot={false} s={0.95} traceW={280} />
      </div>
      <div style={{ position: "absolute", left: 80, top: 980 }}>
        <Thought s={1.05} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", justifyContent: "center" }}>
        <Mark s={0.95} />
      </div>
    </AbsoluteFill>
  );
};

/** 16:9 — title left, VS right. */
export const CoverH: React.FC = () => {
  useCoverFonts();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg />
      <div style={{ position: "absolute", left: 110, top: 230 }}>
        <Title s={0.92} align="left" />
        <div style={{ marginTop: 90 }}>
          <Thought s={1} />
        </div>
      </div>
      <div style={{ position: "absolute", right: 110, top: 250, display: "flex", flexDirection: "column", gap: 70, alignItems: "flex-start" }}>
        <Side id="A" cpu="100%" hot s={1.0} traceW={470} />
        <Side id="B" cpu="12%" hot={false} s={1.0} traceW={470} />
      </div>
      <div style={{ position: "absolute", left: 110, bottom: 90 }}>
        <Mark s={0.9} />
      </div>
    </AbsoluteFill>
  );
};

/** 4:3 landscape — title on top, VS row, thought + mark at the bottom. */
export const Cover43: React.FC = () => {
  useCoverFonts();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg />
      <div style={{ position: "absolute", left: 0, right: 0, top: 80 }}>
        <Title s={0.9} />
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 420, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Side id="A" cpu="100%" hot s={0.95} traceW={470} />
        <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 54, color: C.faint, marginTop: 105 }}>VS</div>
        <Side id="B" cpu="12%" hot={false} s={0.95} traceW={340} />
      </div>
      <div style={{ position: "absolute", left: 140, top: 850 }}>
        <Thought s={0.95} />
      </div>
      <div style={{ position: "absolute", right: 140, top: 885 }}>
        <Mark s={0.95} />
      </div>
    </AbsoluteFill>
  );
};
