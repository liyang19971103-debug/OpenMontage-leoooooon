import { spring, SpringConfig } from "remotion";
import { KICK, SNARE, HAT, BASS, ENERGY, IMPACT_FRAMES, HIT_FRAMES, KICK_FRAMES, IMPACT_WEIGHT } from "../beatmap";
import { FPS } from "../timeline";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const inv = (a: number, b: number, x: number) => clamp((x - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const backOut = (t: number, s = 1.9) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
/** progress 0→1 over [a, a+dur] frames with an easing. */
export const prog = (f: number, a: number, dur: number, ease: (t: number) => number = easeOut) => ease(inv(a, a + dur, f));

/** Deterministic hash → [0,1). */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const at = (arr: number[], f: number) => arr[Math.max(0, Math.min(arr.length - 1, Math.round(f)))] ?? 0;
export const kickAt = (f: number) => at(KICK, f);
export const snareAt = (f: number) => at(SNARE, f);
export const hatAt = (f: number) => at(HAT, f);
export const bassAt = (f: number) => at(BASS, f);
export const energyAt = (f: number) => at(ENERGY, f);

/** Frames since the most recent event in `list` at or before f (Infinity if none). */
export const since = (list: number[], f: number) => {
  let best = Infinity;
  for (const e of list) {
    if (e <= f) best = f - e;
    else break;
  }
  return best;
};
export const lastOf = (list: number[], f: number) => {
  let v = -1;
  for (const e of list) {
    if (e <= f) v = e;
    else break;
  }
  return v;
};
/** exponential decay 1 → 0 after an event. */
export const pulse = (s: number, decay = 8) => (s === Infinity ? 0 : Math.exp((-s / decay) * 2.3));
export const impactPulse = (f: number, decay = 8) => {
  const e = lastOf(IMPACT_FRAMES, f);
  if (e < 0) return 0;
  return pulse(f - e, decay) * (IMPACT_WEIGHT[e] ?? 1);
};
export const hitPulse = (f: number, decay = 6) => pulse(since(HIT_FRAMES, f), decay);
export const kickPulse = (f: number, decay = 5) => pulse(since(KICK_FRAMES, f), decay);

/** Remotion spring anchored at a cue frame. */
export const spr = (f: number, start: number, config: Partial<SpringConfig> = { damping: 14, stiffness: 170, mass: 0.9 }) =>
  f < start ? 0 : spring({ frame: f - start, fps: FPS, config });

/** CJK-aware font fit: shrink so `text` fits maxW. */
export const fit = (text: string, base: number, maxW = 900) => {
  let u = 0;
  for (const ch of text) u += /[\x00-\xff]/.test(ch) ? 0.58 : 1;
  return Math.min(base, maxW / Math.max(1, u));
};

/** Smooth 1-D value noise in [-1, 1] (deterministic; atlas:perlin-noise, simplified). */
export const noise1 = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const t = x - i;
  const a = hash(i * 1.7 + seed * 91.3) * 2 - 1;
  const b = hash((i + 1) * 1.7 + seed * 91.3) * 2 - 1;
  return a + (b - a) * smooth(t);
};
/** Fire flicker 0..1: two octaves of noise + the kick envelope. */
export const flicker = (f: number, seed = 0) => clamp(0.78 + 0.07 * noise1(f * 0.045, seed) + 0.03 * noise1(f * 0.11, seed + 3) + 0.03 * kickAt(f));
/** frames-local window: 0 before a, 1 after a+d. */
export const win = (f: number, a: number, b: number, fi = 8, fo = 8) => clamp(inv(a, a + fi, f)) * (1 - clamp(inv(b - fo, b, f)));
