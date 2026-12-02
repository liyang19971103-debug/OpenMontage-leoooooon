// One grid to rule picture and sound.
// 120 BPM @ 30 fps  ->  15 frames / beat, 60 frames / bar.
// beatmap.json is written by audio_src/make_music.py from the exact same
// arrangement that produced music_master.wav, so every hit below is a real
// transient in the soundtrack.
import beatmap from "./beatmap";

export const FPS = 30;
export const FPB = 15; // frames per beat
export const FPBAR = 60; // frames per bar
export const TOTAL = 2250; // 75 s

export const bar = (b: number, beat = 0) => Math.round(b * FPBAR + beat * FPB);

export const SECTIONS = {
  hook: [0, 180],
  point: [180, 540],
  line: [540, 900],
  plane: [900, 1260],
  volume: [1260, 1440],
  drop: [1440, 1920],
  outro: [1920, 2250],
} as const;

type Ev = keyof typeof beatmap.events_frames;
export const HITS = beatmap.events_frames as unknown as Record<Ev, number[]>;

/** Largest hit frame <= f, or -1. Binary search. */
export function lastHit(f: number, hits: number[]): number {
  let lo = 0;
  let hi = hits.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (hits[mid] <= f) {
      ans = hits[mid];
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
}

/** Index of the last hit <= f (count-1), or -1. */
export function hitIndex(f: number, hits: number[]): number {
  let lo = 0;
  let hi = hits.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (hits[mid] <= f) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
}

/** Exponential envelope from the most recent hit (1 at the hit, decaying). */
export function env(f: number, hits: number[], decay = 6, from = -Infinity, to = Infinity): number {
  const h = lastHit(f, hits);
  if (h < 0 || h < from || h >= to) return 0;
  return Math.exp(-(f - h) / decay);
}

/** Envelope on a regular grid (every `every` frames starting at `start`). */
export function gridEnv(f: number, start: number, every: number, decay = 5): number {
  if (f < start) return 0;
  const d = (f - start) % every;
  return Math.exp(-d / decay);
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeInExpo = (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * (clamp(t) - 1)));
export const easeInOutCubic = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutBack = (t: number, s = 1.9) => {
  t = clamp(t) - 1;
  return t * t * ((s + 1) * t + s) + 1;
};
/** progress of f inside [a, a+len] eased */
export const prog = (f: number, a: number, len: number, ease: (t: number) => number = (t) => t) =>
  ease(clamp((f - a) / len));

/** Damped spring response 0->1 starting at frame a (overshoot, settle ~12f). */
export function snap(f: number, a: number, stiffness = 0.42, damping = 0.16): number {
  if (f < a) return 0;
  const t = f - a;
  const w = stiffness;
  return 1 - Math.exp(-damping * t * 1.6) * Math.cos(w * t * 1.6);
}

/** Deterministic hash -> [0,1) */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
