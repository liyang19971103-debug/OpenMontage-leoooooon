// The one number the whole film tracks: how full "你的人生" is.
// Every change is anchored to a score cue.
import { CUE } from "./beatmap";
import { FILES, LIFE_PCT, LOCKED_PCT } from "./timeline";
import { clamp, easeOut, inv, lerp } from "./lib/util";

/** 扩容 attempts: [cue, dip-to %, frames to refill]. Each refill is faster than the last. */
export const EXPANSIONS: [number, number, number][] = [
  [CUE.inst1, 71, 46],
  [CUE.inst2, 74, 38],
  [CUE.inst3, 78, 26],
  [CUE.refill1, 82, 20],
  [CUE.refill2, 86, 15],
  [CUE.refill3, 90, 11],
];

const FULL_A = 99.8;
const FULL_B = 99.9;
const AFTER_CACHE = LOCKED_PCT + LIFE_PCT; // 76.9

export const DELETES = [CUE.d1, CUE.d2, CUE.d3, CUE.d4, CUE.d5];

export const storageAt = (f: number): number => {
  if (f < CUE.inst1) return FULL_A;
  if (f < CUE.full) {
    // most recent expansion governs
    let cur = FULL_A;
    for (const [at, low, refill] of EXPANSIONS) {
      if (f >= at) {
        const t = f - at;
        const dip = easeOut(inv(0, 4, t));
        const back = Math.pow(inv(4, 4 + refill, t), 1.6);
        cur = lerp(lerp(FULL_A, low, dip), FULL_A + 0.05, back);
      }
    }
    return Math.min(cur, FULL_B);
  }
  if (f < CUE.d1) return FULL_B;
  if (f < CUE.drop) {
    let v = FULL_B;
    DELETES.forEach((d, i) => {
      if (f >= d) v -= FILES[i].pct * easeOut(inv(d + 4, d + 16, f));
    });
    return Math.max(v, AFTER_CACHE);
  }
  // drop: the locked file is gone. What remains is life itself.
  return lerp(AFTER_CACHE, LIFE_PCT, easeOut(clamp(inv(CUE.drop, CUE.drop + 24, f))));
};
