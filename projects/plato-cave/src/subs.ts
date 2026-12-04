// 讲述者字幕轨 — generated from the narration (src/vo.ts, written by tools/make_music.py).
// A line with empty `text` is voiced over big on-screen type, so no subtitle is shown.
import { VO_LINES } from "./vo";

export type Tone = "fire" | "cold" | "gold" | "red" | "plain";
export interface Sub {
  at: number;
  to?: number;
  text: string;
  key?: string;
  tone?: Tone;
}

export const SUBS: Sub[] = VO_LINES.filter((l) => l.text).map((l) => ({ at: l.at, to: l.end, text: l.text, key: l.key || undefined, tone: l.tone as Tone }));

export const SUB_TEXT = SUBS.map((s) => s.text).join("");

export const subAt = (f: number): { sub: Sub; end: number } | null => {
  for (let i = SUBS.length - 1; i >= 0; i--) {
    const s = SUBS[i];
    if (f >= s.at) {
      const nxt = SUBS[i + 1]?.at ?? Infinity;
      const end = Math.min(s.to ?? nxt, nxt);
      return f < end ? { sub: s, end } : null;
    }
  }
  return null;
};
