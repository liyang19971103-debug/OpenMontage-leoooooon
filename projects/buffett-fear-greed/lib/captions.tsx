import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FPS, SANS, prog, ease } from "./core";
import { TIMELINE } from "./data.gen";

export type VoClip = { id: string; file: string; start: number; duration: number };

// keyword colours: red = greed / 涨, green = fear / 跌, gold = Buffett's side
const KEYS: [string, string][] = [
  ["巴菲特", C.gold],
  ["最心动", C.red],
  ["山顶", C.red],
  ["最害怕", C.green],
  ["最低", C.green],
  ["安全感", C.gold],
  ["贪婪", C.red],
  ["恐惧", C.green],
  ["逆着人群走", C.gold],
  ["所有人都在逃", C.green],
  ["三千多亿美元现金", C.gold],
  ["一动不动", C.gold],
  ["不只是关于股票", C.gold],
  ["先停一停", C.gold],
  ["机会反而最多", C.gold],
];

// lines whose words are already the hero type on screen → no caption (avoid doubling)
const HIDE = new Set(["H1", "H2", "H3", "Q1", "Q2", "A8", "D4", "D5", "E3"]);

const splitPhrases = (text: string) => {
  const out: string[] = [];
  let cur = "";
  for (const ch of text) {
    if ("，。；：？！—".includes(ch)) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  const merged: string[] = [];
  for (let i = 0; i < out.length; i++) {
    if ([...out[i]].length < 3 && i + 1 < out.length) out[i + 1] = out[i] + "，" + out[i + 1];
    else merged.push(out[i]);
  }
  return merged;
};

const Highlighted: React.FC<{ text: string }> = ({ text }) => {
  const parts: { s: string; c?: string }[] = [];
  let i = 0;
  while (i < text.length) {
    let hit: [string, string] | undefined;
    for (const k of KEYS) if (text.startsWith(k[0], i) && (!hit || k[0].length > hit[0].length)) hit = k;
    if (hit) {
      parts.push({ s: hit[0], c: hit[1] });
      i += hit[0].length;
    } else {
      const last = parts[parts.length - 1];
      if (last && !last.c) last.s += text[i];
      else parts.push({ s: text[i] });
      i += 1;
    }
  }
  return (
    <>
      {parts.map((p, k) => (
        <span key={k} style={{ color: p.c ?? C.ink }}>
          {p.s}
        </span>
      ))}
    </>
  );
};

export const Captions: React.FC<{ vo: VoClip[] }> = ({ vo }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  for (const line of TIMELINE.lines) {
    if (HIDE.has(line.id)) continue;
    const clip = vo.find((v) => v.id === line.id);
    const start = clip?.start ?? line.start;
    const dur = clip?.duration ?? line.duration;
    if (t < start - 0.05 || t > Math.min(start + dur + 0.3, line.slot_end - 0.02)) continue;
    const phrases = splitPhrases(line.text);
    const total = phrases.reduce((a, p) => a + [...p].length + 1.5, 0);
    let acc = 0;
    let idx = 0;
    let pStart = start;
    for (let i = 0; i < phrases.length; i++) {
      const w = (([...phrases[i]].length + 1.5) / total) * dur;
      if (t >= start + acc) {
        idx = i;
        pStart = start + acc;
      }
      acc += w;
    }
    const lf = (t - pStart) * FPS;
    const p = prog(lf, -1, 6, ease.out);
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: 160,
            right: 160,
            bottom: 74,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 44,
            lineHeight: 1.3,
            letterSpacing: 3,
            color: C.ink,
            textShadow: "0 0 16px rgba(0,0,0,0.95), 0 3px 0 rgba(0,0,0,0.7)",
            opacity: p,
            transform: `translateY(${(1 - p) * 10}px)`,
          }}
        >
          <Highlighted text={phrases[idx]} />
        </div>
      </AbsoluteFill>
    );
  }
  return null;
};
