// Single source of truth for timing. Mirrors tools/make_music.py (120 BPM → 15 frames per beat).
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const BEAT = 15;
export const BAR = 60;
export const TOTAL = 1380; // 46s

export const COLORS = {
  void: "#04050A",
  red: "#FF2E3F",
  ember: "#FF7A1A",
  warmHi: "#FFD3A8",
  cyan: "#00F0FF",
  ion: "#2D5BFF",
  coldHi: "#E6FDFF",
  white: "#F4F6FA",
};

export const SCENES = {
  hook: [0, 120],
  human: [120, 360],
  flood: [360, 420],
  inf: [420, 480],
  aiq: [480, 540],
  term: [540, 600],
  wave: [600, 720],
  loop: [720, 900],
  clash: [900, 960],
  drop: [960, 1140],
  enough: [1140, 1200],
  outro: [1200, 1380],
} as const;

// Human desire word hits (every 2 beats)
export const HUMAN_WORDS: { f: number; word: string; pct: number }[] = [
  { f: 150, word: "钱", pct: 23 },
  { f: 180, word: "被爱", pct: 38 },
  { f: 210, word: "被看见", pct: 51 },
  { f: 240, word: "赢", pct: 64 },
  { f: 270, word: "更快", pct: 77 },
  { f: 300, word: "永远年轻", pct: 89 },
  { f: 330, word: "全部", pct: 99 },
];

export const DROP_WORDS: { f: number; text: string; style: "inv" | "cyan" | "red" }[] = [
  { f: 990, text: "它不会累", style: "inv" },
  { f: 1020, text: "不会停", style: "cyan" },
  { f: 1050, text: "不会拒绝你", style: "red" },
];

// Every Chinese glyph used on screen — preloaded before first frame.
export const ALL_TEXT =
  "–—…→↓−∞━▌。「」一下不个么也了于人什以会你停先全写剩区只吗呢唯在多够存它对小差己年强归快想意所拒无是更有望标案欲永满爱的目看第答类累给绝能自被要见解让论评误说赢越足转轮轻远那部钱零，：？";
