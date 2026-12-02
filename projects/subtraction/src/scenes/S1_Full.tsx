// 4–36 s: SCAN → ADD (扩容) → 为道日损.  Density peaks at CUE.full, then collapses.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BLIP_FRAMES, CUE } from "../beatmap";
import { BEAT, C, F, FILES, LIFE_PCT, LOCKED_PCT } from "../timeline";
import { EXPANSIONS, storageAt } from "../story";
import { Rise, Slam, hexA } from "../lib/Type";
import { Center, FileRow } from "../lib/UI";
import { PlusMinus } from "../lib/Fx";
import { backOut, clamp, easeOut, hitPulse, inv, kickAt, lerp, prog, spr } from "../lib/util";

const ROWS = [
  ...FILES.map((x) => ({ name: x.name, size: x.size, color: x.color, lock: false })),
  { name: "我应该成为的样子.exe", size: "系统文件 · 无法查看", color: C.dim, lock: true },
];
const ROW_CUES = [CUE.row0, CUE.row1, CUE.row2, CUE.row3, CUE.row4, CUE.row5];

/**
 * SCAN. Rows land on the scan blips; a circular lens (port of 素材库
 * reference:firewater-lens — fixed observation window over a moving strip)
 * rides down the list and highlights whichever row it is over.
 * At CUE.tree the list re-forms into a treemap (data-viz shift).
 */
export const Scan: React.FC<{ f: number }> = ({ f }) => {
  const toTree = prog(f, CUE.tree, 14);
  const listY = 470;
  const rowH = 124;
  // lens target = latest landed row
  let li = -1;
  ROW_CUES.forEach((c, i) => {
    if (f >= c) li = i;
  });
  const lensY = li < 0 ? listY : listY + lerp(Math.max(0, li - 1), li, prog(f, ROW_CUES[li], 8)) * rowH;
  return (
    <AbsoluteFill>
      {/* 4 s alarm: establishes 人生 = 存储 for the new opening, then collapses into the HUD */}
      {f < CUE.scanList + 8 && <Alarm f={f} />}
      {/* header (UI label only — the narrator line does the talking) */}
      {f >= CUE.scanList && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 300, opacity: prog(f, CUE.scanList, 6) }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 32, color: C.dim, letterSpacing: "0.06em" }}>
            <span>{f >= CUE.tree ? "扫描完成" : "扫描中 · 你的人生"}</span>
            <span style={{ color: C.lime }}>{Math.round(prog(f, CUE.scanList, CUE.tree - CUE.scanList, (t) => t) * 100)}%</span>
          </div>
          <div style={{ marginTop: 18, height: 6, background: C.panel2 }}>
            <div style={{ height: "100%", width: `${prog(f, CUE.scanList, CUE.tree - CUE.scanList, (t) => t) * 100}%`, background: C.lime }} />
          </div>
        </div>
      )}

      {/* list */}
      {toTree < 1 && (
        <div style={{ position: "absolute", left: 90, top: listY, opacity: 1 - toTree, transform: `scale(${1 - toTree * 0.08})` }}>
          {ROWS.map((r, i) => {
            const at = ROW_CUES[i];
            if (f < at) return null;
            const p = spr(f, at, { damping: 16, stiffness: 260 });
            const inLens = i === li ? 1 - clamp(inv(ROW_CUES[i] + 26, ROW_CUES[i] + 40, f)) : 0;
            return (
              <div key={r.name} style={{ position: "absolute", top: i * rowH, transform: `translateX(${(1 - p) * 120}px)`, opacity: p }}>
                <FileRow name={r.name} size={r.size} color={r.color} lock={r.lock} hi={inLens} />
              </div>
            );
          })}
          {/* lens ring */}
          {li >= 0 && (
            <div
              style={{
                position: "absolute",
                left: 640,
                top: lensY - listY - 58,
                width: 220,
                height: 220,
                borderRadius: "50%",
                border: `5px solid ${C.lime}`,
                boxShadow: `0 0 0 9999px ${hexA(C.bg, 0.0)}`,
                transform: `scale(${1 + 0.08 * hitPulse(f)})`,
              }}
            />
          )}
        </div>
      )}

      {/* treemap */}
      {f >= CUE.tree && <Treemap f={f} />}
    </AbsoluteFill>
  );
};

/** 4–5.5 s: full-screen alarm (the old H1, compressed to 1.5 s). */
const Alarm: React.FC<{ f: number }> = ({ f }) => {
  const s = spr(f, CUE.scan, { damping: 11, stiffness: 260, mass: 0.7 });
  const out = prog(f, CUE.scanList - 4, 12, easeOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 44%, ${hexA(C.red, 0.28 * (1 - out))} 0%, transparent 62%)` }} />
      <Center top={lerp(560, 120, out)} style={{ transform: `scale(${lerp(1.45, 1, s) * lerp(1, 0.3, out)})`, opacity: 1 - out }}>
        <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 54, color: C.dim }}>⚠ 你的人生</div>
        <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.text, marginTop: 10 }}>存储已满</div>
        <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 170, color: C.red, lineHeight: 1.05 }}>99.8%</div>
      </Center>
    </AbsoluteFill>
  );
};

/** Treemap of 已用空间 — slice layout, each block lands on a blip. */
const Treemap: React.FC<{ f: number }> = ({ f }) => {
  const x0 = 90;
  const y0 = 440;
  const w = 900;
  const h = 700;
  const blips = BLIP_FRAMES.filter((b) => b > CUE.tree);
  const lockH = h * (LOCKED_PCT / (LOCKED_PCT + 23 + LIFE_PCT));
  const restH = h - lockH;
  const att = FILES.map((x) => x.pct);
  const attTotal = att.reduce((a, b) => a + b, 0) + LIFE_PCT;
  const blocks: { x: number; y: number; w: number; h: number; color: string; label: string; pct: string; at: number; hatch?: boolean }[] = [];
  blocks.push({ x: x0, y: y0, w, h: lockH - 8, color: C.dim, label: "🔒 系统文件", pct: "74%", at: blips[0] ?? CUE.tree, hatch: true });
  let cx = x0;
  FILES.forEach((file, i) => {
    const bw = (w * file.pct) / attTotal;
    blocks.push({ x: cx, y: y0 + lockH, w: bw - 8, h: restH, color: file.color, label: "", pct: `${file.pct}%`, at: blips[i + 1] ?? CUE.tree });
    cx += bw;
  });
  blocks.push({ x: cx, y: y0 + lockH, w: x0 + w - cx, h: restH, color: C.lime, label: "", pct: "3%", at: blips[6] ?? CUE.tree });
  const lifeFocus = prog(f, CUE.treeFull, 10);
  return (
    <AbsoluteFill>
      {blocks.map((b, i) => {
        if (f < b.at) return null;
        const p = backOut(prog(f, b.at, 9, (t) => t), 1.4);
        const isLife = i === blocks.length - 1;
        const dimOthers = !isLife ? 1 - 0.55 * lifeFocus : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y,
              width: Math.max(4, b.w),
              height: b.h,
              transformOrigin: "50% 100%",
              transform: `scaleY(${p})`,
              background: b.hatch ? `repeating-linear-gradient(45deg, ${C.panel2} 0 14px, ${C.panel} 14px 28px)` : hexA(b.color, 0.85),
              border: b.hatch ? `2px solid ${C.line}` : "none",
              opacity: dimOthers,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: 16,
              boxSizing: "border-box",
              fontFamily: F.mono,
              fontSize: 28,
              color: b.hatch ? C.dim : C.bg,
              overflow: "visible",
              boxShadow: isLife ? `0 0 ${40 * lifeFocus}px ${hexA(C.lime, 0.8 * lifeFocus)}` : undefined,
            }}
          >
            {b.hatch && (
              <div style={{ fontFamily: F.sans, fontSize: 42, fontWeight: 500, color: C.dim }}>
                {b.label} <span style={{ fontFamily: F.mono, color: C.text }}>{b.pct}</span>
              </div>
            )}
            {!b.hatch && b.w > 90 && <div style={{ writingMode: "vertical-rl", fontWeight: 700 }}>{b.pct}</div>}
          </div>
        );
      })}
      {/* life label (callout) */}
      {f >= CUE.treeFull && (
        <div style={{ position: "absolute", right: 90, top: 440 + 700 + 22, fontFamily: F.sans, fontWeight: 500, fontSize: 36, color: C.lime, opacity: lifeFocus, textAlign: "right" }}>
          ↑ 生活本身 3%
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * ADD (扩容). Three "expansion" cards land on the install cues — port of 素材库
 * reference:firewater-copies: each copy keeps the previous copy's marks and adds
 * more (here: occupied blocks pile up faster each time). At CUE.curve they give
 * way to a live line chart (port of reference:firewater-curve — one continuous
 * line told in phases) that plots the HUD storage value itself.
 */
export const Add: React.FC<{ f: number }> = ({ f }) => {
  const toCurve = prog(f, CUE.curve, 12);
  const labels = ["再买一个", "再升一级", "再证明一次"];
  const cues = [CUE.inst1, CUE.inst2, CUE.inst3];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, fontFamily: F.mono, fontSize: 32, color: C.dim, letterSpacing: "0.06em", opacity: (1 - toCurve) * prog(f, CUE.add, 6) }}>
        扩容方案 ×3
      </div>
      {toCurve < 1 && (
        <div style={{ position: "absolute", left: 90, top: 400, display: "flex", gap: 30, opacity: 1 - toCurve }}>
          {labels.map((l, i) => {
            const at = cues[i];
            if (f < at) return <div key={l} style={{ width: 280 }} />;
            const p = spr(f, at, { damping: 14, stiffness: 230 });
            const st = clamp(storageAt(f));
            const fillN = Math.min(12, (i + 1) * 3 + Math.floor((f - at) / (10 - i * 2)));
            return (
              <div
                key={l}
                style={{
                  width: 280,
                  height: 660,
                  background: C.panel,
                  border: `2px solid ${i === labels.length - 1 || f < (cues[i + 1] ?? 1e9) ? C.amber : C.line}`,
                  borderRadius: 18,
                  transform: `translateY(${(1 - p) * 80}px)`,
                  opacity: p,
                  padding: 22,
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                }}
              >
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>容量 ×{i + 2}</div>
                <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 46, color: C.text }}>{l}</div>
                <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(4, 1fr)", gap: 8 }}>
                  {Array.from({ length: 12 }).map((_, k) => {
                    const on = k < fillN;
                    // marks carried from earlier copies stay the same colour; new ones are brighter
                    const inherited = k < i * 3;
                    return <div key={k} style={{ background: on ? (inherited ? hexA(C.amber, 0.45) : C.amber) : C.panel2, borderRadius: 4 }} />;
                  })}
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: fillN >= 12 ? C.red : C.dim }}>{fillN >= 12 ? "又满了" : `${Math.round(st)}%`}</div>
              </div>
            );
          })}
        </div>
      )}
      {f >= CUE.curve - 2 && <Curve f={f} />}
      {f >= CUE.refill3 && (
        <Center top={300}>
          <Slam f={f} at={CUE.refill3} size={128} color={C.text} from={1.6}>
            加法，
          </Slam>
          <Slam f={f} at={CUE.refill3 + BEAT} size={128} color={C.red} from={1.6}>
            解决不了满。
          </Slam>
        </Center>
      )}
    </AbsoluteFill>
  );
};

const Curve: React.FC<{ f: number }> = ({ f }) => {
  const x0 = 90;
  const w = 900;
  const y0 = 470;
  const h = 600;
  const t0 = CUE.add;
  const t1 = CUE.full;
  const p = prog(f, CUE.curve, 8);
  const pts: string[] = [];
  for (let t = t0; t <= Math.min(f, t1); t += 2) {
    const x = x0 + ((t - t0) / (t1 - t0)) * w;
    const y = y0 + h - ((storageAt(t) - 60) / 40) * h;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const hot = f >= CUE.refill3;
  return (
    <AbsoluteFill style={{ opacity: p * (hot ? 1 - 0.7 * prog(f, CUE.refill3, 8) : 1) }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={x0} x2={x0 + w} y1={y0 + h - ((100 - 60) / 40) * h} y2={y0 + h - ((100 - 60) / 40) * h} stroke={C.red} strokeWidth={3} strokeDasharray="10 10" />
        <text x={x0 + w} y={y0 - 16} textAnchor="end" fill={C.red} style={{ fontFamily: F.mono, fontSize: 28 }}>
          100% 已满
        </text>
        <line x1={x0} x2={x0 + w} y1={y0 + h} y2={y0 + h} stroke={C.line} strokeWidth={2} />
        <text x={x0} y={y0 + h + 44} fill={C.dim} style={{ fontFamily: F.mono, fontSize: 26 }}>
          使用率 · 每次扩容之后
        </text>
        {EXPANSIONS.map(([at], i) =>
          f >= at ? (
            <g key={i}>
              <line x1={x0 + ((at - t0) / (t1 - t0)) * w} x2={x0 + ((at - t0) / (t1 - t0)) * w} y1={y0 + 40} y2={y0 + h} stroke={C.faint} strokeWidth={2} strokeDasharray="4 8" />
              <text x={x0 + ((at - t0) / (t1 - t0)) * w + 8} y={y0 + h - 14} fill={C.dim} style={{ fontFamily: F.mono, fontSize: 22 }}>
                +{i + 1}
              </text>
            </g>
          ) : null,
        )}
        <polyline points={pts.join(" ")} fill="none" stroke={hot ? C.red : C.amber} strokeWidth={7} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * 为道日损. Everything collapses into one "+"; on CUE.minus its vertical stroke
 * falls away (signature device, use 1 of 2). The only scene with a classical quote #1.
 */
export const Laozi: React.FC<{ f: number }> = ({ f }) => {
  const grow = spr(f, CUE.full, { damping: 12, stiffness: 140 });
  const up = prog(f, CUE.minus + BEAT, 18, easeOut);
  const k = kickAt(f);
  const keepTitle = 1 - prog(f, CUE.minus, 10);
  return (
    <AbsoluteFill>
      <Center top={300} style={{ opacity: keepTitle }}>
        <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 96, color: C.text }}>加法，</div>
        <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 96, color: C.red }}>解决不了满。</div>
      </Center>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: lerp(960, 560, up),
          transform: `translate(-50%, -50%) scale(${lerp(0.2, 1, grow) * lerp(1, 0.45, up) * (1 + 0.03 * k)})`,
        }}
      >
        <PlusMinus size={420} t={f - CUE.minus} color={f < CUE.minus ? C.amber : C.text} minusColor={C.lime} />
      </div>
      <Center top={720}>
        <Slam f={f} at={CUE.quoteA} size={128} font={F.serif} weight={900} from={1.15} letterSpacing="0.06em">
          为学日益，
        </Slam>
        <Slam f={f} at={CUE.quoteB} size={128} font={F.serif} weight={900} from={1.15} letterSpacing="0.06em" color={C.lime} style={{ marginTop: 10 }}>
          为道日损。
        </Slam>
        <Rise f={f} at={CUE.quoteB + 2 * BEAT} style={{ fontFamily: F.serif, fontSize: 32, color: C.faint, marginTop: 24 }}>
          ——《道德经》第四十八章
        </Rise>
      </Center>
    </AbsoluteFill>
  );
};

