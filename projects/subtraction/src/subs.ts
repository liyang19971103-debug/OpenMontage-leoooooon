// 讲述者字幕轨 — the single "voice" of the film (no narration audio).
// Rules: fixed position, one line at a time, ≤14 chars, ONE coloured keyword,
// scene-final lines end on "，" or "——" unless they are a conclusion.
// Every line starts on a score CUE (or CUE + whole beats). `to` ends it early
// (e.g. before a big slam takes the screen); otherwise it runs until the next line.
import { CUE } from "./beatmap";
import type { HookId } from "./timeline";

const BEAT = 15; // frames per beat (120 BPM @ 30 fps) — local to avoid an import cycle with timeline.ts

export type Tone = "add" | "red" | "sub" | "plain";
export interface Sub {
  at: number;
  to?: number;
  text: string;
  key?: string;
  tone?: Tone;
  hook?: HookId; // only shown for this opening
}

export const SUBS: Sub[] = [
  // ---- H1 opening (experiment, v3 0–5 s)
  { hook: "H1", at: CUE.hook, text: "两个人，做一模一样的事，", key: "一模一样", tone: "plain" },
  { hook: "H1", at: CUE.h1, text: "给其中一个，加一个念头——", key: "加", tone: "add" },
  { hook: "H1", at: CUE.cmp, text: "一个快烧了，一个很轻松。", key: "轻松", tone: "sub" },
  { hook: "H1", at: CUE.ifA, to: CUE.scan, text: "如果，你是 A——", key: "A", tone: "red" },
  // ---- scan
  { at: CUE.scanList, to: CUE.tree, text: "先看看，你都装了什么——", key: "装", tone: "add" },
  { at: CUE.treeFull, text: "真正的生活，只占 3%，", key: "3%", tone: "sub" },
  { at: CUE.treeNote, to: CUE.add, text: "剩下的，全是附着的东西。", key: "附着", tone: "add" },
  // ---- addition
  { at: CUE.add, to: CUE.curve, text: "你一直用的办法：扩容，", key: "扩容", tone: "add" },
  { at: CUE.refill1, text: "可每扩一次，", key: "扩", tone: "add" },
  { at: CUE.refill2, to: CUE.refill3, text: "就满得更快一次——", key: "满", tone: "red" },
  // ---- 为道日损
  { at: CUE.laoziSay, to: CUE.trans, text: "两千多年前，老子早就说过：", key: "老子", tone: "plain" },
  { at: CUE.trans, text: "学东西，是每天加一点；", key: "加", tone: "add" },
  { at: CUE.trans2, text: "想明白，是每天减一点。", key: "减", tone: "sub" },
  { at: CUE.flip, to: CUE.del + 2 * BEAT, text: "那就反过来——", key: "反过来", tone: "sub" },
  // ---- delete
  { at: CUE.d1, text: "删一个，轻一点，", key: "轻", tone: "sub" },
  { at: CUE.d2, text: "再删一个——", key: "删", tone: "sub" },
  { at: CUE.d4, text: "还有这 999 个——", key: "999", tone: "add" },
  { at: CUE.cache, to: CUE.errSel, text: "这些不是你，只是缓存。", key: "缓存", tone: "sub" },
  // ---- error
  { at: CUE.errSel, to: CUE.err, text: "那，工作也删了吧——", key: "删", tone: "sub" },
  { at: CUE.wrong, text: "要删的不是工作，", key: "工作", tone: "add" },
  { at: CUE.bind, to: CUE.line, text: "是这条绑定——", key: "绑定", tone: "red" },
  // ---- two processes (echoes the H1 opening)
  { at: CUE.proc, text: "两个人，做一模一样的事——", key: "一模一样", tone: "plain" },
  { at: CUE.push, text: "一个把自己押上去，一个没有，", key: "押", tone: "red" },
  { at: CUE.letgo, to: CUE.last, text: "区别只是：做完，松手。", key: "松手", tone: "sub" },
  // ---- last file
  { at: CUE.last, text: "还剩最后一个文件，", tone: "plain" },
  { at: CUE.lastBig, to: CUE.reveal, text: "也是最大的那个——", key: "最大", tone: "red" },
  { at: CUE.fear1, text: "删掉它，我还剩什么？", key: "剩", tone: "sub" },
  { at: CUE.fear2, to: CUE.confirm, text: "我会不会……什么都不是——", tone: "plain" },
  // ---- (86–90 s: no words)
  // ---- drop / remain
  { at: CUE.noCrash, text: "系统没有崩溃，", tone: "plain" },
  { at: CUE.remains, text: "剩下的，是生活本身。", key: "生活本身", tone: "sub" },
  { at: CUE.admin, to: CUE.quote2, text: "它们从来不需要你管理。", key: "不需要", tone: "sub" },
  { at: CUE.noNeed, to: CUE.gold, text: "不用成为谁。", key: "不用", tone: "sub" },
  // ---- outro
  { at: CUE.outro, text: "如果只能删一个，", key: "删", tone: "sub" },
  { at: CUE.outro2, to: CUE.cta, text: "你删什么——", key: "什么", tone: "plain" },
  { at: CUE.cta, to: CUE.end, text: "评论区写下文件名。", key: "文件名", tone: "sub" },
];

/** Active line at frame f for a given opening. */
export const subAt = (f: number, hook: HookId) => {
  const list = SUBS.filter((s) => !s.hook || s.hook === hook);
  let cur: Sub | null = null;
  let next: Sub | null = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i].at <= f) {
      cur = list[i];
      next = list[i + 1] ?? null;
    }
  }
  if (!cur) return null;
  const end = Math.min(cur.to ?? Infinity, next?.at ?? Infinity);
  if (f >= end) return null;
  return { sub: cur, end };
};

export const SUB_TEXT = SUBS.map((s) => s.text).join("");
