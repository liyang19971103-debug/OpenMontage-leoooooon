// Layout, palette, scene ranges. ALL timing comes from ./beatmap (CUE), generated
// by tools/make_music.py — the score is the clock.
import { CUE, TOTAL_FRAMES } from "./beatmap";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = TOTAL_FRAMES;
export const BEAT = 15;
export const BAR = 60;

export const SCENES = {
  hook: [CUE.hook, CUE.cave],
  cave: [CUE.cave, CUE.absurd],
  mirror: [CUE.absurd, CUE.brk],
  escape: [CUE.brk, CUE.white],
  outside: [CUE.white, CUE.back],
  ret: [CUE.back, CUE.socr],
  socr: [CUE.socr, CUE.what],
  awaken: [CUE.what, CUE.meta],
  meta: [CUE.meta, CUE.cta],
  cta: [CUE.cta, TOTAL_FRAMES],
} as const;

export const C = {
  black: "#050405",
  cave: "#0B0806",
  ember: "#FF6A1F",
  fire: "#FFB347",
  core: "#FFF1C9",
  blood: "#C83A22",
  screen: "#4FB8FF",
  ice: "#BFEAFF",
  sun: "#F6EEDD",
  sunGold: "#FFD27A",
  ink: "#0B0A09",
  text: "#F3EEE6",
  dim: "#9A8F82",
  faint: "#4E463E",
} as const;

export const F = {
  serif: '"Noto Serif SC", serif',
  sans: '"Noto Sans SC", sans-serif',
  mono: '"IBM Plex Mono", "Noto Sans SC", monospace',
} as const;

/** Every on-screen string that is not a subtitle (font preloading). */
export const TEXT = [
  "你看到的世界，", "是真的吗？", "墙上", "一头巨兽", "真相", "一张纸片", "洞穴寓言", "柏拉图《理想国》· 卷七", "约公元前 375 年",
  "影子，", "就是世界。", "马", "树", "陶罐", "鸟", "人",
  "墙", "屏幕", "火", "算法", "影子", "别人剪辑过的人生", "锁链", "舒适", "→", "＝",
  "年入百万", "完美身材", "说走就走的旅行", "30岁前必须买房", "别人家的孩子", "人生赢家", "精致生活", "标准答案", "你应该……",
  "我们，", "就是洞里的人。", "屏幕使用时间", "今日 5 小时 12 分", "23:47",
  "真相，", "第一眼总是刺眼的。", "哈哈哈", "疯了吧", "影子才是真的", "别听他的",
  "苏格拉底", "公元前 399 年 · 雅典", "以“败坏青年、不敬城邦之神”被判处死刑",
  "不是看到更多，", "而是开始怀疑，", "你看到的。", "30岁前必须结婚", "别人的完美生活",
  "你不必走出洞穴，", "只需要，", "先转过头。",
  "点赞", "关注", "评论", "觉得有收获", "带你读懂更多思想实验", "你墙上最大的影子是什么？", "—— 柏拉图《理想国》卷七",
  "你看到的，是真的吗？", "洞穴里的人", "是真实的吗？", "就是世界的", "全部真实。", "你的墙", "舒适圈", "点赞关注，", "带你看点不一样的", "带你了解更多思想实验", "异类", "闭嘴", "滚出去", "骗子", "真实 →", "← 影子", "0123456789:.%·—…「」“”？！，。、；（）",
].join("");
