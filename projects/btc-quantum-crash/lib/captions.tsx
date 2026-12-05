import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FPS, SANS, prog, ease, kickPulse } from "./core";
import { TIMELINE } from "./data.gen";

export type VoClip = { id: string; file: string; start: number; duration: number };

// keyword colours follow the palette rule: red = loss/danger, cyan = quantum/truth, orange = the coin
const KEYS: [string, string][] = [
  ["比特币", C.orange], ["老币", C.orange], ["巴菲特", C.gold],
  ["天塌了", C.red], ["跌出了天际", C.red], ["砸穿五万美元", C.red], ["百分之二十五", C.red], ["强平", C.red], ["跌到六", C.red],
  ["杠杆", C.red], ["爆仓", C.red], ["出逃的资金", C.red], ["最狠的两天", C.red], ["六十二亿美元", C.red], ["炸了", C.red],
  ["三十六亿美元", C.red], ["火药", C.red], ["信心", C.red], ["割肉", C.red], ["梭哈", C.red], ["跑路", C.red], ["公钥就挂在链上", C.red],
  ["量子计算机", C.cyan], ["抗量子密码", C.cyan], ["抗量子方案", C.cyan], ["抗量子升级", C.cyan], ["逻辑量子比特", C.cyan], ["量子", C.cyan],
  ["数学锁", C.cyan], ["不能", C.cyan], ["差得远", C.cyan], ["闲钱", C.cyan], ["开关", C.cyan], ["看不懂的", C.gold], ["永远别碰", C.gold],
  ["点赞关注", C.orange], ["评论区", C.orange], ["抄底", C.orange],
];

type Word = { w: string; t: number; e: number };
type Phrase = { words: Word[]; text: string; start: number; end: number };

const PUNCT = "，。；：？！、";
const OUTLINE = [0, 45, 90, 135, 180, 225, 270, 315]
  .map((a) => `${(Math.cos((a * Math.PI) / 180) * 5).toFixed(1)}px ${(Math.sin((a * Math.PI) / 180) * 5).toFixed(1)}px 0 #000`)
  .concat(["0 8px 0 rgba(0,0,0,0.7)", "0 0 24px rgba(0,0,0,0.9)"])
  .join(",");
const phrasesOf = (line: (typeof TIMELINE.lines)[number]): Phrase[] => {
  const out: Phrase[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    const text = cur.map((w) => w.w).join("");
    out.push({ words: cur, text, start: cur[0].t, end: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of line.words as readonly Word[]) {
    cur.push(w);
    const last = w.w[w.w.length - 1];
    if (PUNCT.includes(last)) flush();
  }
  flush();
  // merge very short phrases into the next one ("一，" "这周，")
  const merged: Phrase[] = [];
  for (let i = 0; i < out.length; i++) {
    const p = out[i];
    const bare = p.text.replace(/[，。；：？！、]/g, "");
    if ([...bare].length <= 2 && i + 1 < out.length) {
      const n = out[i + 1];
      out[i + 1] = { words: [...p.words, ...n.words], text: p.text + n.text, start: p.start, end: n.end };
    } else merged.push(p);
  }
  return merged;
};
const ALL: Phrase[] = TIMELINE.lines.flatMap((l) => phrasesOf(l));

const colorMap = (text: string): (string | undefined)[] => {
  const col: (string | undefined)[] = [...text].map(() => undefined);
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    let best: [string, string] | undefined;
    for (const k of KEYS) if (text.slice(i).startsWith(k[0]) && (!best || k[0].length > best[0].length)) best = k;
    if (best) {
      for (let j = 0; j < [...best[0]].length; j++) col[i + j] = best[1];
      i += [...best[0]].length - 1;
    }
  }
  return col;
};

/** Karaoke captions in the safe band (y ≈ 1390): each phrase pops in, chars light up as spoken. */
export const Captions: React.FC<{ hidden?: (t: number) => boolean }> = ({ hidden }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (hidden?.(t)) return null;
  let idx = -1;
  for (let i = 0; i < ALL.length; i++) if (t >= ALL[i].start - 0.06) idx = i;
  if (idx < 0) return null;
  const ph = ALL[idx];
  const next = ALL[idx + 1];
  const until = Math.min(ph.end + 0.45, next ? next.start - 0.06 : 1e9);
  if (t > until) return null;
  const lf = (t - ph.start + 0.06) * FPS;
  const p = prog(lf, 0, 5, ease.back);
  const out = 1 - prog(t * FPS, until * FPS - 3, until * FPS, ease.in);
  const cols = colorMap(ph.text);
  // per-char spoken time
  const charT: number[] = [];
  for (const w of ph.words) for (const _ of [...w.w]) charT.push(w.t);
  const k = kickPulse(f);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 1352,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: [...ph.text].length > 17 ? 46 : [...ph.text].length > 13 ? 54 : 62,
          lineHeight: 1.25,
          letterSpacing: 2,
          opacity: p * out,
          transform: `translateY(${(1 - p) * 26}px) scale(${0.92 + 0.08 * p + k * 0.012})`,
          textShadow: OUTLINE,
        }}
      >
        {[...ph.text].map((ch, i) => {
          if (PUNCT.includes(ch)) return null;
          const on = t >= (charT[i] ?? ph.start) - 0.02;
          const c = cols[i] ?? C.ink;
          return (
            <span key={i} style={{ color: on ? c : "rgba(244,242,238,0.38)", transition: "none" }}>
              {ch}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
