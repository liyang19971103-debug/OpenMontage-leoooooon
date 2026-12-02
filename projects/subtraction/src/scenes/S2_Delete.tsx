// 36–72 s: DELETE (re-hook ~30%) → ERROR (减的是执着，不是生活) → TWO PROCESSES.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F, FILES } from "../timeline";
import { DELETES } from "../story";
import { ProcCard } from "../lib/Proc";
import { Slam, Strike, hexA } from "../lib/Type";
import { Center, Cursor, FileRow, FolderIcon, Win, pathAt } from "../lib/UI";
import { Disintegrate } from "../lib/Fx";
import { chroma } from "../lib/Post";
import { clamp, easeOut, hash, hitPulse, impactPulse, inv, lerp, prog, spr } from "../lib/util";

const ROW_H = 128;
const LIST_X = 90;
const LIST_Y = 620;

/**
 * DELETE. Cursor clicks each cache on its delete cue (the zap in the score);
 * the row disintegrates (Fx.Disintegrate) and the rest slide up.
 * Each deletion also removes a colour from the screen — the palette subtracts.
 */
export const Delete: React.FC<{ f: number }> = ({ f }) => {
  const appear = prog(f, CUE.del + BEAT, 10);
  const doneCount = DELETES.filter((d) => f >= d).length;
  // cursor waypoints: hover each row 12f before its delete cue, click on cue
  const pts: [number, number, number][] = [[CUE.del, 900, 1500]];
  DELETES.forEach((d, i) => {
    const y = LIST_Y + 40; // the target is always the top row (others slide up)
    pts.push([d - 10, 880, y + 6]);
    pts.push([d, 880, y + 6]);
    void i;
  });
  pts.push([CUE.cache, 940, 1560]);
  const cur = pathAt(f, pts);
  const showList = f < CUE.cache + 2 * BEAT;
  return (
    <AbsoluteFill>
      <Center top={300}>
        <Slam f={f} at={CUE.del} size={150} color={C.lime} from={1.8} out={CUE.cache - 8}>
          开始删除。
        </Slam>
      </Center>
      {showList && (
        <div style={{ position: "absolute", left: LIST_X, top: LIST_Y, opacity: appear * (1 - prog(f, CUE.cache, 10)) }}>
          {FILES.map((file, i) => {
            const d = DELETES[i];
            const gone = f >= d;
            // slot index = i minus number of earlier rows already deleted, eased
            let slot = i;
            DELETES.forEach((dd, j) => {
              if (j < i) slot -= easeOut(inv(dd + 6, dd + 16, f));
            });
            const y = slot * ROW_H;
            return (
              <div key={file.id} style={{ position: "absolute", top: y, left: 0 }}>
                {!gone && <FileRow name={file.name} size={file.size} color={file.color} hi={f >= d - 10 ? 1 : 0} />}
                {gone && f < d + 30 && (
                  <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 104 }}>
                    <div style={{ position: "absolute", inset: 0, opacity: 1 - prog(f, d, 5) }}>
                      <FileRow name={file.name} size={file.size} color={file.color} />
                    </div>
                    <Disintegrate f={f} at={d} w={900} h={104} color={file.color} cols={i === 3 ? 60 : 36} rows={i === 3 ? 8 : 5} />
                  </div>
                )}
              </div>
            );
          })}
          {/* the ×999 burst: ghost copies of the tmp file flying out */}
          {f >= CUE.d4 && f < CUE.d4 + 40 &&
            Array.from({ length: 28 }).map((_, k) => {
              const t = (f - CUE.d4) / 40;
              const a = hash(k) * Math.PI * 2;
              const r = easeOut(t) * (260 + hash(k + 9) * 520);
              return (
                <div
                  key={k}
                  style={{
                    position: "absolute",
                    left: 380 + Math.cos(a) * r,
                    top: 40 + Math.sin(a) * r * 0.8,
                    fontFamily: F.mono,
                    fontSize: 24,
                    color: C.violet,
                    opacity: 1 - t,
                    whiteSpace: "nowrap",
                  }}
                >
                  如果……就好了.tmp
                </div>
              );
            })}
        </div>
      )}
      {/* deletion toast */}
      {doneCount > 0 && f < CUE.cache && (
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 1420,
            fontFamily: F.mono,
            fontSize: 32,
            color: C.lime,
            opacity: 0.5 + 0.5 * hitPulse(f, 10),
          }}
        >
          ✓ 已删除 {doneCount} / {FILES.length}　·　{FILES[doneCount - 1].name}
        </div>
      )}
      {f >= CUE.cache && (
        <Center top={700} style={{ opacity: prog(f, CUE.cache, 10) }}>
          <div style={{ fontFamily: F.mono, fontSize: 40, color: C.lime }}>✓ 5 个缓存已清除</div>
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.dim, marginTop: 16 }}>释放 23.0%</div>
        </Center>
      )}
      {f < CUE.cache + 2 * BEAT && <Cursor x={cur.x} y={cur.y} f={f} clicks={DELETES} />}
    </AbsoluteFill>
  );
};

/**
 * ERROR. The viewer expects "delete work" — the system refuses.
 * Then the real target is shown: not 工作, but the link 工作 = 我的价值.
 * The link snaps on CUE.cut; both nodes stay. → 减的是执着，不是生活。
 */
export const ErrorScene: React.FC<{ f: number }> = ({ f }) => {
  const folders = [
    { n: "工作", c: C.amber },
    { n: "家人", c: C.cyan },
    { n: "爱好", c: C.magenta },
    { n: "吃饭睡觉", c: C.blue },
  ];
  const dragT = prog(f, CUE.errSel + 2, CUE.err - CUE.errSel - 4, easeOut);
  const bounceBack = prog(f, CUE.err, 12, easeOut);
  const workX = 140 + lerp(0, 300, dragT) * (1 - bounceBack);
  const workY = 440 + lerp(0, 600, dragT) * (1 - bounceBack);
  const errAmt = impactPulse(f, 10);
  const toBind = prog(f, CUE.bind - 6, 12);
  const cur = pathAt(f, [
    [CUE.errSel - 10, 700, 1450],
    [CUE.errSel, 230, 520],
    [CUE.err, 530, 1120],
    [CUE.err + 20, 560, 1160],
  ]);
  return (
    <AbsoluteFill>
      {/* folders */}
      <div style={{ opacity: 1 - toBind }}>
        {folders.map((fo, i) => {
          const isWork = i === 0;
          const x = isWork ? workX : 140 + (i % 2) * 460;
          const y = isWork ? workY : 440 + Math.floor(i / 2) * 320;
          return (
            <div key={fo.n} style={{ position: "absolute", left: x, top: y, width: 340, textAlign: "center", opacity: spr(f, CUE.errSel - 30 + i * 4) }}>
              <FolderIcon color={fo.c} size={200} />
              <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 46, color: C.text, marginTop: 8 }}>{fo.n}</div>
            </div>
          );
        })}
        {/* delete zone */}
        <div
          style={{
            position: "absolute",
            left: 340,
            top: 1050,
            width: 400,
            height: 150,
            borderRadius: 20,
            border: `3px dashed ${f >= CUE.err ? C.red : C.faint}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F.sans,
            fontWeight: 500,
            fontSize: 44,
            color: f >= CUE.err ? C.red : C.dim,
            opacity: prog(f, CUE.errSel - 20, 10),
          }}
        >
          − 删除
        </div>
      </div>
      {/* error dialog */}
      {f >= CUE.err && f < CUE.bind && (
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 640,
            transform: `translate(${(hash(f) - 0.5) * 40 * errAmt}px, ${(hash(f + 3) - 0.5) * 20 * errAmt}px) scale(${lerp(1.25, 1, spr(f, CUE.err, { damping: 10, stiffness: 300 })) * (1 - prog(f, CUE.wrong, 10) * 0.22)})`,
            transformOrigin: "50% 0%",
          }}
        >
          <Win title="system · error" w={860} accent={C.red}>
            <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 96, color: C.red, textShadow: chroma(errAmt) }}>✕ 删除失败</div>
            <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 44, color: C.text, marginTop: 18 }}>对象错误：你要删的不是它。</div>
          </Win>
        </div>
      )}
      {f >= CUE.bind - 6 && <Binding f={f} />}
      {f >= CUE.errSel - 10 && f < CUE.err + 24 && <Cursor x={cur.x} y={cur.y} f={f} clicks={[CUE.errSel]} />}
    </AbsoluteFill>
  );
};

const Binding: React.FC<{ f: number }> = ({ f }) => {
  const p = prog(f, CUE.bind - 6, 14);
  const cutT = f - CUE.cut;
  const snapped = cutT >= 0;
  const apart = snapped ? easeOut(clamp(cutT / 16)) : 0;
  const lineY = 700;
  const node = (label: string, x: number, color: string, glow: number) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: lineY - 80,
        width: 300,
        height: 160,
        borderRadius: 24,
        border: `4px solid ${color}`,
        background: hexA(color, 0.1 + 0.15 * glow),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: F.sans,
        fontWeight: 900,
        fontSize: 60,
        color,
      }}
    >
      {label}
    </div>
  );
  const pulseDash = (f * 3) % 40;
  const shrink = prog(f, CUE.line - 6, 12);
  return (
    <AbsoluteFill style={{ opacity: p, transform: `translateY(${-shrink * 260}px) scale(${1 - shrink * 0.25})` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {!snapped && <line x1={390} x2={690} y1={lineY} y2={lineY} stroke={C.text} strokeWidth={12} strokeDasharray="26 14" strokeDashoffset={-pulseDash} />}
        {snapped && (
          <>
            <line x1={390 - apart * 40} x2={540 - apart * 70} y1={lineY} y2={lineY + apart * 120} stroke={C.text} strokeWidth={12} opacity={1 - apart} />
            <line x1={540 + apart * 70} x2={690 + apart * 40} y1={lineY + apart * 120} y2={lineY} stroke={C.text} strokeWidth={12} opacity={1 - apart} />
          </>
        )}
      </svg>
      {node("工作", 90 - apart * 20, C.amber, 0)}
      {node("我的价值", 690 + apart * 20, C.text, snapped ? 1 - apart : 0)}
      <div style={{ position: "absolute", left: 0, right: 0, top: lineY - 170, textAlign: "center", fontFamily: F.mono, fontSize: 36, color: C.dim }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          工作 = 我的价值
          <Strike f={f} at={CUE.cut} color={C.lime} thick={8} />
        </span>
      </div>
      {snapped && (
        <div style={{ position: "absolute", left: 0, right: 0, top: lineY + 130, textAlign: "center", fontFamily: F.mono, fontSize: 30, color: C.lime, opacity: 1 - shrink }}>
          ✓ 已解除绑定 · 两个都还在
        </div>
      )}
      <Center top={860}>
        <Slam f={f} at={CUE.line} size={124} from={1.7}>
          减的是<span style={{ color: C.lime }}>执着</span>，
        </Slam>
        <Slam f={f} at={CUE.line + 2 * BEAT} size={124} from={1.7}>
          不是生活。
        </Slam>
      </Center>
    </AbsoluteFill>
  );
};

/**
 * TWO PROCESSES — the payoff of the H1 opening: the same two cards, the same
 * extra thread. This time we see what deleting it does: A calms to B's 12%,
 * and the output was the same all along.
 */
export const Proc: React.FC<{ f: number }> = ({ f }) => {
  const enter = spr(f, CUE.proc, { damping: 16, stiffness: 180 });
  return (
    <AbsoluteFill style={{ opacity: enter }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, fontFamily: F.mono, fontSize: 30, color: C.dim, letterSpacing: "0.06em" }}>
        任务管理器 · 同一个任务
      </div>
      <ProcCard f={f} id="进程 A" top={380} hotFrom={CUE.proc - 30} hotTo={CUE.letgo + 10} thought={1 - prog(f, CUE.letgo + 14, 10)} strikeAt={CUE.letgo} endedAt={CUE.letgo + 10} h={340} />
      <ProcCard f={f} id="进程 B" top={760} h={340} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 1130, display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 32, color: C.dim, opacity: prog(f, CUE.push, 10) }}>
        <span>产出 A：100</span>
        <span style={{ color: C.text }}>= 一样 =</span>
        <span>产出 B：100</span>
      </div>
    </AbsoluteFill>
  );
};
