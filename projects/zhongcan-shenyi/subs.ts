// Narrator subtitle track (no voiceover). {braces} mark the single gold keyword.
// Times are in beats on the score grid (B(n) in timeline.ts). One line at a time, ≥1.2 s each.
export type Sub = { a: number; b: number; text: string };
export const SUBS: Sub[] = [
  { a: 0, b: 8, text: "先让我们一起，说声{恭喜}！" },
  { a: 8, b: 14, text: "可申的，根本不是{哪一道菜}——" },
  { a: 16, b: 20, text: "申的，是这样一个{名字}——" },
  { a: 20, b: 24, text: "中国人{怎么做饭}，{怎么吃饭}" },
  { a: 24, b: 28, text: "刀工火候，是{手上的功夫}" },
  { a: 28, b: 32, text: "应时应季，{不时不食}" },
  { a: 32, b: 36, text: "一双筷子，一张圆桌，{一家人}" },
  { a: 36, b: 43, text: "七个字的讲究：{色香味形器意养}" },
  { a: 43, b: 48, text: "82个子项，一整套{活着的文化}" },
  { a: 48, b: 54, text: "早已走遍了{全世界}" },
  { a: 54, b: 58, text: "海外街头，排队只为{一口中餐}" },
  { a: 58, b: 62, text: "连拍黄瓜，都被叫成{「中式沙拉」}" },
  { a: 62, b: 66, text: "外媒也在刷屏：{中餐申遗成功}" },
  { a: 66, b: 70, text: "中国人类非遗总数，达到{46项}" },
  { a: 96, b: 104, text: "是每一个，{会做饭、会吃饭}的中国人——" },
  { a: 119, b: 122, text: "你吃下的每一顿饭，{都是传承}" },
  { a: 122, b: 126, text: "申遗，不是把中餐{锁进博物馆}——" },
  { a: 132, b: 140, text: "{点赞}祝贺中餐，{关注}我，评论区晒晒你家拿手菜！" },
];
