import { KICK, SNARE, HAT, BASS, ENERGY, IMPACT_FRAMES, KICK_FRAMES, HIT_FRAMES } from "../beatmap";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number) => clamp((f - a) / (b - a));

export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInExpo = (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number) => {
  const c1 = 2.2;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Deterministic hash → [0,1). Never use Math.random in a frame. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const sample = (arr: number[], f: number) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(f)))] ?? 0;
export const kickAt = (f: number) => sample(KICK, f);
export const snareAt = (f: number) => sample(SNARE, f);
export const hatAt = (f: number) => sample(HAT, f);
export const bassAt = (f: number) => sample(BASS, f);
export const energyAt = (f: number) => sample(ENERGY, f);

/** Frames since the most recent event at or before f (Infinity if none). */
export const sinceLast = (events: number[], f: number) => {
  let best = Infinity;
  for (const e of events) {
    if (e <= f) best = Math.min(best, f - e);
  }
  return best;
};
export const sinceImpact = (f: number) => sinceLast(IMPACT_FRAMES, f);
export const sinceKick = (f: number) => sinceLast(KICK_FRAMES, f);
export const sinceHit = (f: number) => sinceLast(HIT_FRAMES, f);

/** Exponential decay pulse after an event: 1 at the hit → 0. */
export const pulse = (since: number, decayFrames = 8) => (since === Infinity ? 0 : Math.exp(-since / decayFrames * 2.3));

/** Shrink font size so a string fits a max width (CJK ≈ 1em per glyph). */
export const fitSize = (text: string, base: number, maxW = 900) => {
  let units = 0;
  for (const ch of text) units += /[\u0000-ÿ]/.test(ch) ? 0.6 : 1;
  return Math.min(base, maxW / Math.max(1, units));
};
