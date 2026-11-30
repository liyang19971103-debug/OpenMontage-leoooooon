import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FPS, SANS, prog, ease } from "./core";
import { TIMELINE } from "./data.gen";

export type VoClip = { id: string; file: string; start: number; duration: number };

// Keywords get the accent colour. Red = the "conscious meddling" side, cyan = system side.
const KEYS: [string, string][] = [
  ["凉的那一面", C.cyan],
  ["说错的那句话", C.red],
  ["还能睡几个小时", C.amber],
  ["听得更清楚", C.red],
  ["刷得更精神了", C.red],
  ["唯独没做一件事", C.cyan],
  ["怪处方", C.cyan],
  ["矛盾意向法", C.cyan],
  ["怪圈", C.red],
  ["越清醒", C.red],
  ["手越抖", C.red],
  ["自动系统", C.cyan],
  ["不归意识管", C.red],
  ["37万亿", C.cyan],
  ["10万次", C.cyan],
  ["没人管", C.cyan],
  ["反而最稳", C.cyan],
  ["你现在试试", C.cyan],
  ["盯着你的呼吸", C.cyan],
  ["有点别扭了", C.red],
  ["逼自己睡着", C.red],
  ["我偏不睡", C.cyan],
  ["当成任务", C.amber],
  ["自己就会接管", C.cyan],
  ["放手", C.cyan],
];

// Lines whose full sentence is already the on-screen hero type → no caption (avoid doubling).
const HIDE = new Set(["H1", "H2", "H3", "H4", "R2", "L08", "L10"]);
// Phrases that the scene already shows as hero type.
const HIDE_PHRASES = new Set(["一盯，就乱"]);

const splitPhrases = (text: string) => {
  const out: string[] = [];
  let cur = "";
  for (const ch of text) {
    if ("，。；：、？！".includes(ch)) {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else if (ch === "—") {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  // fold fragments shorter than 3 chars (e.g. "所以") into the next phrase
  const merged: string[] = [];
  for (let i = 0; i < out.length; i++) {
    if ([...out[i]].length < 3 && i + 1 < out.length) out[i + 1] = out[i] + "，" + out[i + 1];
    else merged.push(out[i]);
  }
  return merged;
};

const estimate = (text: string) => [...text].length / 5.6;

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
        <span key={k} style={{ color: p.c ?? C.white }}>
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
    const dur = clip?.duration ?? estimate(line.text);
    if (t < start || t > Math.min(start + dur + 0.35, line.slot_end + 0.05)) continue;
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
    if (HIDE_PHRASES.has(phrases[idx])) return null;
    const lf = (t - pStart) * FPS;
    const p = prog(lf, 0, 6, ease.out);
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: 70,
            right: 70,
            top: 1395,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 58,
            lineHeight: 1.3,
            letterSpacing: 2,
            color: C.white,
            textShadow: "0 0 18px rgba(0,0,0,0.95), 0 4px 0 rgba(0,0,0,0.9), 0 0 2px #000",
            WebkitTextStroke: "1.5px rgba(0,0,0,0.6)",
            opacity: p,
            transform: `translateY(${(1 - p) * 14}px) scale(${0.96 + 0.04 * p})`,
          }}
        >
          <Highlighted text={phrases[idx]} />
        </div>
      </AbsoluteFill>
    );
  }
  return null;
};
