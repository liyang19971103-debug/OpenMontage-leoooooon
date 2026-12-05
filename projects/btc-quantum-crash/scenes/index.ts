import React from "react";
import { S01Hook } from "./S01_Hook";
import { S02Carnage, S03Quantum, S04Lock } from "./S02_S04";
import { S05Nsa, S06Satoshi, S07Fuse } from "./S05_S07";
import { S08Reality, S09You, S10Buffett, S11Cta } from "./S08_S11";

export const SCENES: Record<string, React.FC<{ at: number }>> = {
  s01_hook: S01Hook,
  s02_carnage: S02Carnage,
  s03_quantum: S03Quantum,
  s04_lock: S04Lock,
  s05_nsa: S05Nsa,
  s06_satoshi: S06Satoshi,
  s07_fuse: S07Fuse,
  s08_reality: S08Reality,
  s09_you: S09You,
  s10_buffett: S10Buffett,
  s11_cta: S11Cta,
};
