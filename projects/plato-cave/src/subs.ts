// 讲述者字幕轨 — the film's only "voice" (no narration audio).
// Fixed position, one line at a time, ≤14 chars, ONE coloured keyword, scene-final
// lines end on "，" / "——" unless they are a conclusion. Every line starts on a CUE.
import { CUE } from "./beatmap";

const BEAT = 15; // local (avoid import cycle with timeline.ts)

export type Tone = "fire" | "cold" | "gold" | "red" | "plain";
export interface Sub {
  at: number;
  to?: number;
  text: string;
  key?: string;
  tone?: Tone;
}

export const SUBS: Sub[] = [
  // hook — the big title carries line 1 (frame 0 is a complete sentence)
  { at: CUE.reveal, text: "你怕的，可能只是一张纸片——", key: "纸片", tone: "fire" },
  { at: CUE.plato, to: CUE.cave + 2 * BEAT, text: "2400 年前，柏拉图讲过一个洞穴——", key: "柏拉图", tone: "fire" },
  // cave
  { at: CUE.cave + 2 * BEAT, to: CUE.chain, text: "一群人，生来就被锁在洞里，", key: "锁", tone: "fire" },
  { at: CUE.chain + BEAT, to: CUE.turn, text: "头不能转，只能看着面前的墙。", key: "墙", tone: "fire" },
  { at: CUE.turn, to: CUE.parade, text: "身后有火，有人举着东西走过——", key: "火", tone: "fire" },
  { at: CUE.parade + BEAT, to: CUE.believe, text: "他们看到的，只有墙上的影子。", key: "影子", tone: "fire" },
  { at: CUE.believe, to: CUE.world, text: "于是，他们一辈子都相信——", key: "一辈子", tone: "fire" },
  // mirror
  { at: CUE.absurd, to: CUE.morph, text: "听起来很荒谬？", key: "荒谬", tone: "plain" },
  { at: CUE.morph, to: CUE.m1, text: "可如果，把墙换成屏幕——", key: "屏幕", tone: "cold" },
  { at: CUE.m2 + BEAT, to: CUE.m3, text: "它只给你看，你想看的。", key: "想看", tone: "cold" },
  { at: CUE.m3 + 2 * BEAT, to: CUE.m4, text: "你刷到的，全是被剪辑过的。", key: "剪辑", tone: "cold" },
  { at: CUE.m4 + BEAT, to: CUE.us, text: "你不是被锁住，是不想动。", key: "不想动", tone: "cold" },
  // escape
  { at: CUE.brk, to: CUE.glare, text: "直到有一天，有个人挣脱了——", key: "挣脱", tone: "gold" },
  { at: CUE.glare, to: CUE.hurt, text: "他转过头，第一次看见了火，", key: "火", tone: "fire" },
  { at: CUE.hurt, to: CUE.climb, text: "光刺得他眼睛生疼。", key: "疼", tone: "red" },
  { at: CUE.climb, to: CUE.white - 4, text: "可他还是，爬向了洞口——", key: "洞口", tone: "gold" },
  { at: CUE.outside, to: CUE.proj, text: "原来，墙上的一切，", key: "一切", tone: "gold" },
  { at: CUE.proj, to: CUE.back, text: "都只是真东西的影子。", key: "真东西", tone: "gold" },
  // return
  { at: CUE.back, to: CUE.laugh, text: "他跑回洞里，想叫醒所有人——", key: "叫醒", tone: "gold" },
  { at: CUE.laugh, to: CUE.kill, text: "可他们笑他：「你疯了吧。」", key: "疯了", tone: "red" },
  { at: CUE.kill, to: CUE.socr, text: "他再坚持，他们就要杀了他。", key: "杀", tone: "red" },
  { at: CUE.socr2, to: CUE.what, text: "柏拉图的老师，就是这样死的。", key: "老师", tone: "red" },
  // awakening
  { at: CUE.what, to: CUE.notMore, text: "所以，觉醒到底是什么？", key: "觉醒", tone: "gold" },
  { at: CUE.q1, to: CUE.q2, text: "你焦虑的那条线，是谁画的？", key: "谁", tone: "fire" },
  { at: CUE.q2, to: CUE.q3, text: "你羡慕的生活，是谁剪的？", key: "谁", tone: "fire" },
  { at: CUE.q3, to: CUE.noNeed, text: "你信的答案，是谁投在墙上的？", key: "谁", tone: "fire" },
  // meta
  { at: CUE.meta + BEAT, to: CUE.behind, text: "此刻，你也正盯着一面墙。", key: "一面墙", tone: "cold" },
  { at: CUE.behind, to: CUE.cta, text: "要不要，转过头看看？", key: "转过头", tone: "gold" },
  // cta
  { at: CUE.comment + 2 * BEAT, to: CUE.end + 20, text: "评论区，说出你墙上的影子。", key: "影子", tone: "fire" },
];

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
