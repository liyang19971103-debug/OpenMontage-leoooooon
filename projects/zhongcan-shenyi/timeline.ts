// Single clock: the score (cand_a, 120 BPM, first beat at 0.06 s ≈ frame 2).
// Every scene is placed with B(n) = frame of beat n. Never write absolute frames in scenes.
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const BEAT = 15; // frames per beat @120 BPM
export const OFFSET = 2; // first downbeat frame
export const B = (n: number) => Math.round(OFFSET + n * BEAT);
export const TOTAL = 2160; // 72 s

// Section boundaries (in beats) — locked to the music's own structure:
// intro b0–16 (dip at b12–16) · groove b16–72 · breakdown b72–104 · drop b104–140 · tail
export const SEC = {
  hook: [0, 8],
  notDish: [8, 16],
  name: [16, 24],
  how: [24, 28],
  when: [28, 32],
  whom: [32, 36],
  seven: [36, 43],
  items: [43, 48],
  globe: [48, 54],
  queue: [54, 62],
  world: [62, 66],
  first: [66, 72],
  who: [72, 80],
  faces: [80, 96],
  build: [96, 104],
  drop: [104, 116],
  you: [116, 122],
  meaning: [122, 132],
  cta: [132, 144],
} as const;
export type SecKey = keyof typeof SEC;
// the hook starts on frame 0 (a complete sentence must be on screen from the very first frame)
export const secFrom = (k: SecKey) => (k === "hook" ? 0 : B(SEC[k][0]));
export const secDur = (k: SecKey) => (k === "cta" ? TOTAL - secFrom(k) : B(SEC[k][1]) - secFrom(k));

// Palette — 金墨夜宴
export const C = {
  ink: "#0b0807",
  ink2: "#16100c",
  paper: "#f2e8d5",
  paperDeep: "#e6d6b8",
  gold: "#e3b867",
  goldHi: "#fbe7b0",
  goldLo: "#a8792f",
  cinnabar: "#c8322a",
  cinnabarHi: "#e0493c",
  cream: "#f6eddc",
  dim: "rgba(246,237,220,0.55)",
};
export const GOLD_GRAD = `linear-gradient(176deg, ${C.goldHi} 0%, ${C.gold} 42%, ${C.goldLo} 78%, #d9a956 100%)`;
