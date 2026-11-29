// 90–120 s on paper: what remains → 本自具足 → golden line → open question.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F } from "../timeline";
import { storageAt } from "../story";
import { Rise, Slam } from "../lib/Type";
import { Center } from "../lib/UI";
import { PlusMinus } from "../lib/Fx";
import { clamp, easeOut, kickPulse, lerp, prog, spr } from "../lib/util";

const ink = C.ink;

/**
 * DROP. The screen has become paper. The number falls to 3.0% — life itself.
 * Then the processes that never needed an administrator appear on the drop's kicks.
 */
export const Remain: React.FC<{ f: number }> = ({ f }) => {
  const toQuote = prog(f, CUE.quote2 - 6, 12);
  const up = prog(f, CUE.p1 - 6, 14, easeOut);
  const v = storageAt(f);
  const procs = [
    { n: "心跳", v: "72 次/分", at: CUE.p1 },
    { n: "呼吸", v: "16 次/分", at: CUE.p2 },
    { n: "愈合", v: "进行中", at: CUE.p3 },
  ];
  const beat = kickPulse(f, 6);
  return (
    <AbsoluteFill style={{ color: ink }}>
      <div style={{ opacity: 1 - toQuote }}>
        <Center top={lerp(560, 300, up)}>
          <div
            style={{
              fontFamily: F.mono,
              fontWeight: 700,
              fontSize: lerp(260, 150, up),
              letterSpacing: "-0.04em",
              transform: `scale(${lerp(1.25, 1, spr(f, CUE.drop, { damping: 12, stiffness: 200 }))})`,
            }}
          >
            {v.toFixed(1)}%
          </div>
          <Rise f={f} at={CUE.drop + BEAT} style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 44, color: C.inkDim, marginTop: 6 }}>
            系统没有崩溃。
          </Rise>
          <Rise f={f} at={CUE.drop + 3 * BEAT} style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 64, marginTop: 22 }}>
            剩下的，是生活本身。
          </Rise>
        </Center>
        <div style={{ position: "absolute", left: 120, right: 120, top: 900 }}>
          {f >= CUE.p1 && (
            <div style={{ fontFamily: F.mono, fontSize: 32, color: C.inkDim, marginBottom: 26, opacity: prog(f, CUE.p1, 8) }}>仍在运行：</div>
          )}
          {procs.map((p, i) => {
            if (f < p.at) return null;
            const s = spr(f, p.at, { damping: 15, stiffness: 220 });
            return (
              <div
                key={p.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 30,
                  height: 120,
                  borderTop: `2px solid #D9D8D2`,
                  transform: `translateX(${(1 - s) * 60}px)`,
                  opacity: s,
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    background: C.lime,
                    border: `3px solid ${ink}`,
                    transform: `scale(${1 + 0.45 * beat * (i === 0 ? 1 : 0.4)})`,
                  }}
                />
                <span style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 64 }}>{p.n}</span>
                <span style={{ flex: 1 }} />
                <span style={{ fontFamily: F.mono, fontSize: 38, color: C.inkDim }}>{p.v}</span>
              </div>
            );
          })}
          {f >= CUE.admin && (
            <div style={{ borderTop: `2px solid #D9D8D2`, paddingTop: 34 }}>
              <Slam f={f} at={CUE.admin} size={50} weight={500} color={ink} from={1.15}>
                以上进程，从不需要你管理。
              </Slam>
            </div>
          )}
        </div>
      </div>
      {/* classical quote #2 */}
      {f >= CUE.quote2 - 6 && (
        <AbsoluteFill style={{ opacity: toQuote }}>
          <Center top={560}>
            <Slam f={f} at={CUE.quote2} size={112} font={F.serif} weight={900} color={ink} from={1.12} letterSpacing="0.08em">
              何期自性，
            </Slam>
            <Slam f={f} at={CUE.quote2 + 2 * BEAT} size={112} font={F.serif} weight={900} color={ink} from={1.12} letterSpacing="0.08em" style={{ marginTop: 12 }}>
              本自具足。
            </Slam>
            <Rise f={f} at={CUE.quote2 + 4 * BEAT} style={{ fontFamily: F.serif, fontSize: 34, color: C.inkDim, marginTop: 26 }}>
              —— 慧能
            </Rise>
          </Center>
          <Center top={1120}>
            <Slam f={f} at={CUE.trans3} size={110} color={ink} from={1.4}>
              你本来就够。
            </Slam>
            <Rise f={f} at={CUE.trans3 + 2 * BEAT} style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 52, color: C.inkDim, marginTop: 20 }}>
              不用成为谁。
            </Rise>
          </Center>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * GOLDEN LINE — the screenshot frame. Typography only; one lime minus.
 * Designed to read as a complete poster at any single frame after CUE.gold2.
 */
export const Gold: React.FC<{ f: number }> = ({ f }) => {
  const foot = prog(f, CUE.gold2, 14);
  return (
    <AbsoluteFill style={{ color: ink }}>
      <div style={{ position: "absolute", left: 120, top: 560 }}>
        <Slam f={f} at={CUE.gold} size={136} color={ink} from={1.3} style={{ transformOrigin: "0 50%" }}>
          你不是不够，
        </Slam>
        <Slam f={f} at={CUE.gold + 2 * BEAT} size={136} color={ink} from={1.3} style={{ transformOrigin: "0 50%", marginTop: 8 }}>
          是<span style={{ background: `linear-gradient(transparent 62%, ${C.lime} 62%)` }}>太满</span>了。
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 1080, height: 3, background: ink, transformOrigin: "0 50%", transform: `scaleX(${foot})` }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 1112, display: "flex", alignItems: "center", opacity: foot, fontFamily: F.sans }}>
        <span style={{ fontWeight: 500, fontSize: 44 }}>减的是执着，不是生活。</span>
        <span style={{ flex: 1 }} />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 40 }}>
          <span style={{ width: 40, height: 9, background: C.lime, border: `2px solid ${ink}` }} />
          减法
        </span>
      </div>
    </AbsoluteFill>
  );
};

/** OUTRO — the open question + comment prompt; the signature "+→−" closes the film. */
export const Outro: React.FC<{ f: number }> = ({ f }) => {
  const blink = Math.floor(f / 15) % 2 === 0;
  const inp = spr(f, CUE.input, { damping: 16, stiffness: 220 });
  const fadeEnd = prog(f, CUE.end - 20, 20);
  return (
    <AbsoluteFill style={{ color: ink, opacity: 1 - fadeEnd * 0.0 }}>
      <Center top={420}>
        <Slam f={f} at={CUE.outro} size={84} color={ink} from={1.3}>
          如果只能删一个，
        </Slam>
        <Slam f={f} at={CUE.outro + 2 * BEAT} size={120} color={ink} from={1.5} style={{ marginTop: 10 }}>
          你删什么？
        </Slam>
      </Center>
      {f >= CUE.input && (
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: 860,
            height: 150,
            border: `4px solid ${ink}`,
            borderRadius: 20,
            background: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            padding: "0 36px",
            fontFamily: F.mono,
            fontSize: 60,
            transform: `scale(${lerp(0.92, 1, inp)})`,
            opacity: inp,
          }}
        >
          <span style={{ width: 6, height: 70, background: blink ? ink : "transparent", marginRight: 10 }} />
          <span style={{ flex: 1, borderBottom: `3px dashed #BDBCB6`, height: 0, marginTop: 40 }} />
          <span style={{ color: C.inkDim }}>.exe</span>
        </div>
      )}
      <Center top={1080}>
        <Rise f={f} at={CUE.cta} style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 56 }}>
          评论区写下文件名 ↓
        </Rise>
      </Center>
      {f >= CUE.cta && (
        <div style={{ position: "absolute", left: 540, top: 1360, transform: `translate(-50%,-50%) scale(${clamp(spr(f, CUE.cta))})`, display: "flex", alignItems: "center", gap: 34 }}>
          <PlusMinus size={110} t={f - CUE.mark} color={ink} minusColor={C.lime} thick={0.2} outline={ink} />
          <span style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 72 }}>减法</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
