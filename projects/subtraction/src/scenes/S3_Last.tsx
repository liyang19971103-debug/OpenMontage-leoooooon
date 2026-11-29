// 72–90 s: LAST FILE (re-hook ~60%) → NEAR-SILENCE → click.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F } from "../timeline";
import { Rise, Slam } from "../lib/Type";
import { Center, Cursor, Win, pathAt } from "../lib/UI";
import { Dither } from "../lib/Fx";
import { clamp, energyAt, hash, inv, lerp, prog, spr } from "../lib/util";

/**
 * The biggest file, rendered as a 1-bit ordered-dither field (port of 素材库
 * atlas:bayer-ordered-dither). Its luminance = a page silhouette with a
 * person-shaped hole; `dread` pushes the threshold so it crawls and coarsens.
 */
const fileLum = (dread: number, t: number) => (u: number, v: number) => {
  // page body with folded corner
  const inPage = u > 0.16 && u < 0.84 && v > 0.06 && v < 0.94 && !(u > 0.62 && v < 0.06 + (u - 0.62));
  if (!inPage) return -1;
  // a standing figure (head + shoulders) cut into the page = "the self I should become"
  const hx = u - 0.5;
  const head = Math.hypot(hx, v - 0.4) < 0.085;
  const body = v > 0.52 && v < 0.82 && Math.abs(hx) < 0.06 + (v - 0.52) * 0.55;
  const fig = head || body;
  const grad = 0.55 + 0.35 * (1 - v);
  const noise = (Math.sin(u * 40 + t * 0.21) * Math.sin(v * 37 - t * 0.17)) * 0.12 * dread;
  return fig ? 0.12 + noise : grad + noise - dread * 0.25;
};

export const Last: React.FC<{ f: number }> = ({ f }) => {
  const reveal = spr(f, CUE.reveal, { damping: 14, stiffness: 120 });
  const dread = clamp(inv(CUE.fear1, CUE.confirm, f));
  const e = energyAt(f);
  const shake = dread * 10 * e;
  const zoom = lerp(1, 1.35, Math.pow(dread, 1.4));
  const dialog = f >= CUE.confirm;
  const dimIcon = prog(f, CUE.confirm, 10);
  return (
    <AbsoluteFill>
      <Center top={290} style={{ opacity: 1 - prog(f, CUE.reveal + 6 * BEAT, 12) }}>
        <Slam f={f} at={CUE.last} size={92} from={1.5}>
          还剩最后一个文件。
        </Slam>
        <Rise f={f} at={CUE.last + 2 * BEAT} style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 52, color: C.amber, marginTop: 16 }}>
          也是最大的那个。
        </Rise>
      </Center>
      {f >= CUE.reveal && (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 860,
            transform: `translate(-50%, -50%) translate(${(hash(f) - 0.5) * shake}px, ${(hash(f + 1) - 0.5) * shake}px) scale(${lerp(0.6, 1, reveal) * zoom})`,
            opacity: reveal * (1 - dimIcon * 0.75),
          }}
        >
          <Dither f={f} res={150} size={620} lum={fileLum(dread, f)} on={C.text} bias={-0.05 + 0.18 * dread * (0.6 + 0.4 * Math.sin(f * 0.7))} />
        </div>
      )}
      <Center top={1240} style={{ opacity: (1 - prog(f, CUE.fear1 - 6, 10)) }}>
        <Slam f={f} at={CUE.reveal} size={70} from={1.3}>
          我应该成为的样子.exe
        </Slam>
        <Rise f={f} at={CUE.reveal + 2 * BEAT} style={{ fontFamily: F.mono, fontSize: 40, color: C.amber, marginTop: 16 }}>
          占用 74%　·　创建于：很小的时候
        </Rise>
      </Center>
      <Center top={1250} style={{ opacity: 1 - dimIcon }}>
        <Slam f={f} at={CUE.fear1} size={84} from={1.3}>
          删掉它，
        </Slam>
        <Slam f={f} at={CUE.fear1 + 2 * BEAT} size={84} from={1.3}>
          我还剩什么？
        </Slam>
        <Slam f={f} at={CUE.fear2} size={60} from={1.2} color={C.dim} style={{ marginTop: 22 }}>
          我会不会……什么都不是？
        </Slam>
      </Center>
      {dialog && <Confirm f={f} />}
    </AbsoluteFill>
  );
};

/** The dialog — shared by the build-up end and the silence. */
export const Confirm: React.FC<{ f: number }> = ({ f }) => {
  const p = spr(f, CUE.confirm, { damping: 16, stiffness: 240 });
  const hover = clamp(inv(CUE.click - 40, CUE.click - 6, f));
  const pressed = f >= CUE.click;
  return (
    <div style={{ position: "absolute", left: 90, top: 760, transform: `scale(${lerp(0.9, 1, p)})`, opacity: p }}>
      <Win title="确认" w={900}>
        <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.text, lineHeight: 1.35 }}>
          确定要删除
          <br />
          「我应该成为的样子」吗？
        </div>
        <div style={{ display: "flex", gap: 28, marginTop: 44, justifyContent: "flex-end" }}>
          <div style={{ width: 240, height: 100, borderRadius: 14, border: `2px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.sans, fontSize: 42, color: C.dim }}>
            取消
          </div>
          <div
            style={{
              width: 240,
              height: 100,
              borderRadius: 14,
              border: `2px solid ${hover > 0 ? C.lime : C.line}`,
              background: pressed ? C.lime : hover > 0 ? `rgba(198,255,61,${0.12 * hover})` : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.sans,
              fontWeight: 900,
              fontSize: 42,
              color: pressed ? C.bg : C.lime,
              transform: `scale(${pressed ? 0.94 : 1})`,
            }}
          >
            删除
          </div>
        </div>
      </Win>
    </div>
  );
};

/**
 * NEAR-SILENCE (86–90 s). Everything is stripped: no shake, no pixel grid,
 * no icon — only the dialog and a cursor that takes its time.
 */
export const Silence: React.FC<{ f: number }> = ({ f }) => {
  const cur = pathAt(f, [
    [CUE.silence, 400, 1240],
    [CUE.silence + 40, 450, 1180],
    [CUE.click - 30, 780, 1140],
    [CUE.click - 4, 830, 1130],
  ]);
  return (
    <AbsoluteFill>
      <Confirm f={f} />
      <Cursor x={cur.x} y={cur.y} f={f} clicks={[CUE.click]} />
    </AbsoluteFill>
  );
};

