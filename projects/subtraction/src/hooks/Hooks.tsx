// Three interchangeable openings (frames 0–119). All three land on the same
// score cues (hook / h1 / h2 / h3) and hand over to the shared scan at CUE.scan.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { C, F, HookId } from "../timeline";
import { Slam, Strike, hexA } from "../lib/Type";
import { Center, StorageBar } from "../lib/UI";
import { chroma } from "../lib/Post";
import { clamp, hash, hitPulse, impactPulse, inv, lerp, prog, spr } from "../lib/util";

/** H1 — 视觉警报：the meme everyone has seen on their own phone. */
const H1: React.FC<{ f: number }> = ({ f }) => {
  const s = spr(f, CUE.hook, { damping: 11, stiffness: 260, mass: 0.7 });
  const shake = impactPulse(f, 8) * 18;
  const notices = ["无法再存入：周末", "无法再存入：睡眠", "无法再存入：发呆"];
  const handoff = prog(f, CUE.h3 + 15, 14);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${hexA(C.red, 0.2 + 0.25 * hitPulse(f))} 0%, transparent 60%)` }} />
      <Center top={520} style={{ transform: `translate(${(hash(f) - 0.5) * shake}px, 0) scale(${lerp(1.5, 1, s) * (1 - handoff * 0.1)})`, opacity: 1 - handoff * 0.6 }}>
        <svg width={200} height={180} viewBox="0 0 100 90">
          <path d="M50 4 L96 86 H4 Z" fill="none" stroke={C.red} strokeWidth={7} strokeLinejoin="round" />
          <rect x={46} y={30} width={8} height={30} fill={C.red} />
          <rect x={46} y={67} width={8} height={8} fill={C.red} />
        </svg>
        <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 132, color: C.text, marginTop: 34, textShadow: chroma(impactPulse(f, 6)) }}>存储空间已满</div>
        <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 120, color: C.red, marginTop: 6 }}>99.8%</div>
        <div style={{ marginTop: 28 }}>
          <StorageBar value={99.8} w={860} h={44} jitter={f * 0.9} />
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 34, color: C.dim, marginTop: 22, letterSpacing: "0.08em" }}>设备：你的人生</div>
      </Center>
      {notices.map((n, i) => {
        const at = [CUE.h1, CUE.h2, CUE.h3][i];
        const p = spr(f, at, { damping: 15, stiffness: 240 });
        if (f < at) return null;
        return (
          <div
            key={n}
            style={{
              position: "absolute",
              left: 90,
              right: 90,
              top: 1270 + i * 118,
              height: 98,
              borderRadius: 16,
              background: C.panel2,
              border: `2px solid ${C.line}`,
              display: "flex",
              alignItems: "center",
              padding: "0 30px",
              gap: 22,
              transform: `translateY(${(1 - p) * 60}px)`,
              opacity: p * (1 - handoff),
              fontFamily: F.sans,
              fontWeight: 500,
              fontSize: 40,
              color: C.text,
            }}
          >
            <span style={{ width: 18, height: 18, background: C.red, borderRadius: 4 }} />
            {n}
          </div>
        );
      })}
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
