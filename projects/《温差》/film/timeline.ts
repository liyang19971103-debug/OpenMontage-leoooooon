/**
 * 《温差》60s film — single source of truth for timing (30fps, 1800 frames).
 * Mirrors the storyboard doc v1 (5 acts, 14 shots).
 */
import { interpolate, Easing } from "remotion";

export const FPS = 30;
export const FILM_FRAMES = 1800;

/** Cross-dissolve length between acts (frames). */
export const DISSOLVE = 18;

/** Act ranges [from, to) in global frames. */
export const ACTS = {
  cosmos: { from: 0, to: 360 },     // shots 1–3   0:00–0:12  -270°
  water: { from: 360, to: 660 },    // shots 4–5   0:12–0:22  0°
  life: { from: 660, to: 960 },     // shots 6–7   0:22–0:32  15°→30°
  human: { from: 960, to: 1320 },   // shots 8–9   0:32–0:44  37°
  flow: { from: 1320, to: 1740 },   // shots 10–13 0:44–0:58
  title: { from: 1740, to: 1800 },  // shot 14     0:58–1:00
} as const;

/** Shot start frames (global), for reference / scene-internal timing. */
export const SHOTS = {
  s1: 0, s2: 120, s3: 240,
  s4: 360, s5: 510,
  s6: 660, s7: 810,
  s8: 960, s9: 1110,
  s10: 1320, s11: 1440, s12: 1590, s13: 1680,
  s14: 1740,
} as const;

export interface Line {
  zh: string;
  en: string;
  from: number;
  to: number;
  tone?: "dark" | "thermal";
}

/** Narration / subtitles (8 lines). */
export const LINES: Line[] = [
  { zh: "在一切开始之前，光先抵达。", en: "Before all things began, light arrived first.", from: 130, to: 236 },
  { zh: "然后，宇宙开始变冷。", en: "Then, the universe began to cool.", from: 256, to: 352 },
  { zh: "水，是它第一次学会流动。", en: "Water — the first time it learned to flow.", from: 540, to: 650 },
  { zh: "细胞分裂——一小块地方，拒绝冷却。", en: "Cells divide — one small place refusing to cool.", from: 680, to: 806 },
  { zh: "三百零七度，是宇宙到掌心的距离。", en: "307 degrees: the distance from cosmos to palm.", from: 1124, to: 1302, tone: "thermal" },
  { zh: "宇宙正在慢慢变冷。", en: "The universe is slowly growing cold.", from: 1334, to: 1434, tone: "thermal" },
  { zh: "而温暖，永远流向更冷的地方。", en: "And warmth always flows toward the colder.", from: 1452, to: 1586, tone: "thermal" },
  { zh: "所以，握住它。", en: "So, hold on to it.", from: 1598, to: 1680, tone: "thermal" },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeInOut = Easing.inOut(Easing.cubic);

export const T_COSMOS = -270.4; // CMB, 2.725 K
export const T_BODY = 37.0;

/**
 * Right-hand ruler. Returns the temperature in °C, or a "pre-cosmic" value
 * above 37 during the light burst (shot 2) and the fall (shot 3).
 * `hot` 0..1 = how far the reading still sits in the off-scale hot regime.
 */
export function rightTemp(f: number): { temp: number; hot: number } {
  if (f < 120) return { temp: T_COSMOS, hot: 0 };
  if (f < 240) return { temp: T_BODY, hot: 1 };
  if (f < 360) {
    // shot 3: cools from off-scale to -270.4, lingering near the cold end
    const p = interpolate(f, [240, 350], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    return { temp: T_COSMOS, hot: 1 - p };
  }
  if (f < 660) {
    const temp = interpolate(f, [370, 520, 610], [T_COSMOS, -60, 0], { ...clamp, easing: easeInOut });
    return { temp, hot: 0 };
  }
  if (f < 960) {
    const temp = interpolate(f, [670, 800, 950], [0, 15, 30], { ...clamp, easing: easeInOut });
    return { temp, hot: 0 };
  }
  if (f < 1440) {
    const temp = interpolate(f, [960, 1060, 1100], [30, 36.9, 37.0], { ...clamp, easing: easeInOut });
    return { temp, hot: 0 };
  }
  // shot 11: warmth leaves the hand for the first time; shot 12: both settle
  const temp = interpolate(f, [1440, 1590, 1680], [37.0, 36.4, 36.6], { ...clamp, easing: easeInOut });
  return { temp, hot: 0 };
}

/** Left (cold hand) ruler, shots 10–12. */
export function leftTemp(f: number): number {
  return interpolate(f, [1320, 1440, 1590, 1680], [12.0, 12.0, 31.0, 36.6], { ...clamp, easing: easeInOut });
}

/** Value shown during the fall: 10^(32·hot) − 271.4 → lands on −270.4 at hot = 0. */
export function fallValue(hot: number): number {
  return Math.max(T_COSMOS, Math.pow(10, 32 * hot) - 271.4);
}

/** Display string for the off-scale regime: 10³² … down to the CMB. */
export function formatReading(temp: number, hot: number): string {
  if (hot <= 0.0001) return `${temp.toFixed(1)}°C`;
  // log fall: 10^32 → ~10^0, then the numeric tail is handled by hot→0
  const exp = Math.round(32 * hot);
  if (exp >= 3) return `10${toSuperscript(exp)}°C`;
  return `${fallValue(hot).toFixed(1)}°C`;
}

function toSuperscript(n: number): string {
  const map = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  return String(n)
    .split("")
    .map((c) => map[Number(c)])
    .join("");
}
