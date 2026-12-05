# Art direction — 《巴菲特刚走两天，比特币跌出天际》

**Format** 1080×1920 · 30 fps · 71.5 s · 120 BPM (1 beat = 15 frames). Remotion atelier.

## Palette: "Q-DAY 红色警报"
| colour | hex | meaning (never used for anything else) |
|---|---|---|
| void black | `#050506` | ground |
| crash red | `#FF2E3F` | loss, danger, leverage, 爆仓 |
| quantum cyan | `#3FE7FF` | quantum, cryptography, the calm facts |
| bitcoin orange | `#F7931A` | the coin itself |
| gold | `#E9C46A` | Buffett only (card, tribute quote) |

Real footage (Pixabay) is crushed to black and tinted into this palette. Both Seedream stills share one prompt suffix
(pitch-black void, crimson rim light left, icy cyan rim light right, haze, film grain), so they sit in the same grade.

## Type
- **得意黑 Smiley Sans** (oblique display): the slams: 天塌了, 量子, 市场炸了, 信心, 抄底/跑路.
- **Noto Sans SC 900/700/500**: headlines, cards, captions.
- **JetBrains Mono 800**: every number (counters roll at a fixed width, then hold the final value).

## Motion rules
1. Every slam lands on the **spoken frame** of its word (`timeline.json → hits`, from Doubao timestamps). The SFX cue sits on the same frame.
2. Every scene cut sits on a **beat**, with a 2-frame flash and a 1.08× → 1× punch-in.
3. Hits get **RGB split** (red/cyan ghosts) plus camera shake that decays over about 5 frames. Everything idle breathes with the kick.
4. Information density: one idea per beat, with captions in a fixed safe band (y≈1350). Nothing important sits below y 1500 or at the far right, where the Douyin UI covers it.

## 素材库 references used (and how)
| card | used for |
|---|---|
| `codrops:RepetitiveTypography` | 天塌了 ×5 rows (outline / red / outline) that collapse like a falling sky |
| `reference:firewater-counter` (数字递增后停留) | −25%, $3.6B, ≈1,700,000, ≈10,000,000,000,000 年, −$6.2B: count fast, hold |
| `motion:205178` 3D粒子 (散点聚合 ↔ 扩散) | the particle ₿ coin: assembles, spins, cracks red, shatters (Canvas2D point cloud, no WebGL) |
| `atlas:chromatic-aberration`, `codrops:CSSGlitchEffect`, `atlas:block-glitch` | RGB split on hits, scrambling "$??,???" price |
| `atlas:crash-zoom` | cut punch-ins, 量子 slam from 2.4× |
| `atlas:crt-scanlines` + grain | global overlay |
| `motion:844614` 片尾关注卡 | CTA: pills bounce in on beat, breathe with the kick |

## Stills / footage
`public/media/quantum.jpg` (Seedream: gold dilution-refrigerator "chandelier") · `tribute.jpg` (Seedream: reading glasses on
a newspaper, candle; it evokes Buffett without depicting him) · `selloff.mp4` / `chip.mp4` / `qubits.mp4` (Pixabay #338956 / #321537 / #387110).
