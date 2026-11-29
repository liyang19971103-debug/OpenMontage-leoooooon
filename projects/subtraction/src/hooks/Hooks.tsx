// Three interchangeable openings (frames 0–119). All three land on the same
// score cues (hook / h1 / h2 / h3) and hand over to the shared scan at CUE.scan.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { C, F, HookId } from "../timeline";
import { Slam, Strike } from "../lib/Type";
import { Center, Cursor, StorageBar, pathAt } from "../lib/UI";
import { ProcCard } from "../lib/Proc";
import { clamp, easeOut, inv, lerp, prog, spr } from "../lib/util";

/**
 * H1 — 实验型（new）. Structure borrowed from the reference "mouse" video:
 * setup → add one condition → take it away —— (cliff-hanger).
 * 0s two identical processes · h1 a thought is ADDED to A, it overloads ·
 * h2 the cursor selects the thought · h3 click → everything FREEZES and the
 * score cuts to silence until 4 s. The answer is withheld until 62–68 s.
 */
const H1: React.FC<{ f: number }> = ({ f }) => {
  const fz = Math.min(f, CUE.h3 + 1); // freeze clock
  const frozen = f > CUE.h3 + 1;
  const pushIn = frozen ? prog(f, CUE.h3, CUE.scan - CUE.h3, (t) => t) : 0;
  const thought = prog(fz, CUE.h1, 5, easeOut);
  const cur = pathAt(fz, [
    [CUE.h1b, 760, 1560],
    [CUE.h2, 470, 500],
    [CUE.h3, 470, 500],
  ]);
  const aIn = spr(fz, CUE.hook, { damping: 15, stiffness: 220 });
  const bIn = spr(fz, CUE.hook + 4, { damping: 15, stiffness: 220 });
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.05 * pushIn})`, filter: frozen ? "grayscale(0.55) brightness(0.82)" : undefined }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 30, color: C.dim, letterSpacing: "0.06em" }}>
        <span>实验 · 同一个任务</span>
        <span style={{ color: frozen ? C.lime : C.dim }}>{frozen ? "▌▌ 已暂停" : "● 运行中"}</span>
      </div>
      <div style={{ opacity: aIn, transform: `translateY(${(1 - aIn) * 60}px)` }}>
        <ProcCard f={fz} id="A" top={380} hotFrom={CUE.h1 + 2} thought={thought} selected={prog(fz, CUE.h2, 6)} h={340} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 728, textAlign: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 40, color: C.faint, opacity: bIn }}>VS</div>
      <div style={{ opacity: bIn, transform: `translateY(${(1 - bIn) * 60}px)` }}>
        <ProcCard f={fz} id="B" top={800} h={340} />
      </div>
      {f >= CUE.h1b && <Cursor x={cur.x} y={cur.y} f={fz} clicks={[CUE.h3]} />}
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
