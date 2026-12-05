import { Easing, interpolate } from "remotion";
import TL from "./timeline.json";

export const T = TL as {
  fps: number; total: number;
  segments: { id: string; file: string; start: number; dur: number }[];
  cues: { seg: string; text: string; start: number; end: number; hold: number }[];
  marks: Record<string, number>;
};
export const M = T.marks;
export const FR = (sec: number) => Math.round(sec * T.fps);
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EIO = Easing.bezier(0.65, 0, 0.35, 1);
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, ease = EASE) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t)) as [number, number, number];

export const cueStart = (prefix: string) => {
  const c = T.cues.find((q) => q.text.replace(/[{}]/g, "").startsWith(prefix));
  if (!c) throw new Error("cue " + prefix);
  return c.start;
};

// Scene boundaries (seconds) — every cut sits on a narration beat.
export const SC = {
  S1: [0, M.r1],
  S2: [M.r1, 5.9],
  S3a: [5.9, M.land],
  S3b: [M.land, M.moonTease],
  S4: [M.moonTease, M.spin],
  S5: [M.spin, M.remote],
  S6: [M.remote, M.last30],
  S7: [M.last30, 32.6],
  S8: [32.6, M.why],
  S9a: [M.why, cueStart("因为科学家怀疑")],
  S9b: [cueStart("因为科学家怀疑"), M.follow],
  S9c: [M.follow, M.home],
  S10a: [M.home, M.final],
  S10b: [M.final, T.total],
} as const;

export const HITS = [M.ho3Lock, M.r1, M.r2, M.r3, M.touchdown];
