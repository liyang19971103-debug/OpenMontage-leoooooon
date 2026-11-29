// Three interchangeable openings (frames 0–119). All three land on the same
// score cues (hook / h1 / h2 / h3) and hand over to the shared scan at CUE.scan.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { C, F, HookId } from "../timeline";
import { Slam, Strike, hexA } from "../lib/Type";
import { Center, StorageBar } from "../lib/UI";
import { Side } from "../Covers";
import { ProcCard } from "../lib/Proc";
import { clamp, easeOut, hash, inv, kickPulse, lerp, prog, spr } from "../lib/util";

/**
 * H1 — 实验型 (v3, 0–5 s). Reference grammar: setup → add one condition → show the
 * contrast as numbers (数字 VS 数字) → turn it on the viewer.
 * 0      two identical processes, CPU 12% / 12%
 * h1     a thought is ADDED to A → A overloads to 100%
 * cmp    CONTRAST: the cards give way to two big numbers, 100% vs 12% (same as the cover)
 * ifA    "如果，你是 A——": B recedes, A moves to centre and swells; at CUE.scan it
 *        becomes the full-screen alarm (你的人生，存储已满).
 */
const H1: React.FC<{ f: number }> = ({ f }) => {
  const thought = prog(f, CUE.h1, 5, easeOut);
  const aIn = spr(f, CUE.hook, { damping: 15, stiffness: 220 });
  const bIn = spr(f, CUE.hook + 4, { damping: 15, stiffness: 220 });
  const toCmp = prog(f, CUE.cmp, 8, easeOut);
  const cmpIn = spr(f, CUE.cmp, { damping: 12, stiffness: 240, mass: 0.8 });
  const toA = prog(f, CUE.ifA, 16, easeOut);
  const swell = prog(f, CUE.ifA, CUE.scan - CUE.ifA, (t) => t * t);
  const k = kickPulse(f, 6);
  const shakeA = (hash(f * 1.9) - 0.5) * (6 + 22 * swell);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 30, color: C.dim, letterSpacing: "0.06em" }}>
        <span>实验 · 同一个任务</span>
        <span style={{ color: f >= CUE.h1 ? C.red : C.dim }}>{f >= CUE.h1 ? "⚠ 过载" : "● 运行中"}</span>
      </div>
      {/* phase 1: the two process cards */}
      {toCmp < 1 && (
        <div style={{ opacity: 1 - toCmp, transform: `scale(${1 - 0.08 * toCmp})` }}>
          <div style={{ opacity: aIn, transform: `translateY(${(1 - aIn) * 60}px)` }}>
            <ProcCard f={f} id="A" top={380} hotFrom={CUE.h1 + 2} thought={thought} h={340} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 728, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 40, color: C.faint, opacity: bIn }}>VS</div>
          <div style={{ opacity: bIn, transform: `translateY(${(1 - bIn) * 60}px)` }}>
            <ProcCard f={f} id="B" top={800} h={340} />
          </div>
        </div>
      )}
      {/* phase 2–3: the contrast, then A alone */}
      {f >= CUE.cmp && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 620, height: 520, opacity: toCmp, transform: `scale(${lerp(1.25, 1, cmpIn)})` }}>
          <div
            style={{
              position: "absolute",
              left: lerp(80, 270, toA),
              top: 0,
              transform: `translate(${shakeA}px, ${shakeA * 0.4}px) scale(${1 + 0.04 * k + 0.5 * swell})`,
              transformOrigin: "30% 40%",
            }}
          >
            <Side id="A" cpu="100%" hot s={0.88} traceW={400} label={f >= CUE.ifA + 8 ? "你 · 人生" : undefined} />
            <div
              style={{
                display: "inline-block",
                marginTop: 34,
                fontFamily: F.sans,
                fontWeight: 900,
                fontSize: 40,
                color: "#FFFFFF",
                background: C.red,
                padding: "10px 22px",
                borderRadius: 10,
                boxShadow: `0 0 50px ${hexA(C.red, 0.45)}`,
                whiteSpace: "nowrap",
              }}
            >
              + 必须成功才配存在
            </div>
          </div>
          <div style={{ position: "absolute", left: 540, top: 100, fontFamily: F.mono, fontWeight: 700, fontSize: 50, color: C.faint, opacity: 1 - toA }}>VS</div>
          <div style={{ position: "absolute", left: lerp(680, 760, toA), top: 0, opacity: 1 - prog(f, CUE.ifA, 8) }}>
            <Side id="B" cpu="12%" hot={false} s={0.88} traceW={260} />
          </div>
        </div>
      )}
      {f >= CUE.ifA && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${hexA(C.red, 0.35 * swell)} 0%, transparent 65%)`, pointerEvents: "none" }} />}
    </AbsoluteFill>
  );
};

/** H2 — 反常识提问：owning goes up, satisfaction goes down, on the same beats. */
const H2: React.FC<{ f: number }> = ({ f }) => {
  const steps = [CUE.hook, CUE.h1, CUE.h2, CUE.h3];
  const k = steps.filter((s) => f >= s).length; // 1..4
  const tween = (a: number[], i: number) => lerp(a[Math.max(0, i - 2)] ?? a[0], a[i - 1], clamp(prog(f, steps[i - 1], 8)));
  const haveV = tween([12, 37, 68, 99], k);
  const joyV = tween([82, 51, 23, 4], k);
  const bar = (label: string, v: number, color: string, at: number) => (
    <div style={{ width: 860, marginTop: 34, opacity: prog(f, at, 6) }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 34, color: C.dim, marginBottom: 12 }}>
        <span style={{ fontFamily: F.sans, fontWeight: 500, color: C.text }}>{label}</span>
        <span style={{ color }}>{Math.round(v)}%</span>
      </div>
      <StorageBar value={v} w={860} h={36} color={color} cells={30} />
    </div>
  );
  return (
    <AbsoluteFill>
      <Center top={470}>
        <Slam f={f} at={CUE.hook} size={92} from={1.35}>越往人生里加东西，</Slam>
        <Slam f={f} at={CUE.h1} size={150} from={1.8} color={C.amber} style={{ marginTop: 18 }}>
          为什么越空？
        </Slam>
      </Center>
      <Center top={1010}>
        {bar("拥有", haveV, C.amber, CUE.h1)}
        {bar("满足感", joyV, joyV < 10 ? C.red : C.cyan, CUE.h1)}
        <div style={{ fontFamily: F.mono, fontSize: 30, color: C.faint, marginTop: 36, opacity: prog(f, CUE.h3, 8) }}>+ 1 · + 1 · + 1 · + 1 …</div>
      </Center>
    </AbsoluteFill>
  );
};

/** H3 — 挑衅反转：a provocation, struck through on the beat, corrected. */
const H3: React.FC<{ f: number }> = ({ f }) => {
  const swap = f >= CUE.h2;
  const tail = prog(f, CUE.h3, 10);
  return (
    <AbsoluteFill>
      <Center top={760}>
        {!swap ? (
          <div style={{ position: "relative" }}>
            <Slam f={f} at={CUE.hook} size={148} from={2.0}>
              别再努力了。
            </Slam>
            <Strike f={f} at={CUE.h1} dur={10} thick={18} />
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            <Slam f={f} at={CUE.h2} size={128} from={1.4}>
              别再往里<span style={{ color: C.amber }}>加</span>了。
            </Slam>
          </div>
        )}
        <div
          style={{
            marginTop: 60,
            fontFamily: F.mono,
            fontSize: 34,
            color: C.red,
            letterSpacing: "0.06em",
            opacity: tail,
            transform: `translateY(${(1 - tail) * 20}px)`,
          }}
        >
          你的人生 · 存储空间已满 99.8%
        </div>
        {f >= CUE.h1 && !swap && (
          <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 40, color: C.dim, marginTop: 40, opacity: inv(CUE.h1 + 6, CUE.h1 + 14, f) }}>
            ——不对。
          </div>
        )}
      </Center>
    </AbsoluteFill>
  );
};

export const Hook: React.FC<{ f: number; id: HookId }> = ({ f, id }) => (id === "H1" ? <H1 f={f} /> : id === "H2" ? <H2 f={f} /> : <H3 f={f} />);
