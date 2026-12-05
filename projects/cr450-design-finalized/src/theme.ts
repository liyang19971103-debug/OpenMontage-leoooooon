// Single source of truth for the art direction (see ../art-direction.md §4–§6).
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  night: "#0B1626",     // blueprint night blue — B/C families
  grid: "#1B2C44",      // grid / secondary lines
  gridMinor: "#122036",
  white: "#EAF1F8",     // cold white — primary line, text, numbers
  steel: "#7F90A6",     // comparison objects (CR400), secondary info
  signal: "#E0102F",    // 绯红 crimson — 486, ceiling, air wall, turbulence (≤4 beats)
  signalGlow: "#FF3550", // its emitted light: glows, edges, markers
  label: "#A9B6C8",     // L4 Chinese labels
  amber: "#FFB547",     // signature device only (LED speed screen)
  amberOff: "#2B1D0A",
};

export const F = {
  serif: '"Noto Serif SC", serif',          // L2 headlines (思源宋体 Heavy)
  num: '"Inter Tight", sans-serif',         // L1 hero numerals (ExtraLight, tabular)
  cn: '"Noto Sans SC", sans-serif',         // L3 subtitles / L4 labels
  mono: '"IBM Plex Mono", monospace',
};

// Safe zones (art-direction §5, scene_plan.metadata.safe_zones)
export const SAFE = { x: 72, subtitleTop: 1340, subtitleBottom: 1560 };

// Easings by family (art-direction §6)
import { Easing } from "remotion";
export const EASE = {
  data: Easing.out(Easing.exp),          // C family: typeset into place
  blueprint: Easing.inOut(Easing.sin),   // B family: mechanical, calm
  impact: Easing.out(Easing.back(1.8)),  // 3 impact beats only
};

export const sec = (s: number) => Math.round(s * FPS);
