# 《别等以后》— art direction (atelier, Remotion, 1920×1080 · 30 fps · 108 s)

## Design read
A late-night letter about the things we keep "for later". Warm, intimate, unhurried in feeling but
**locked to a 70 BPM soul hip-hop groove**: every object enters on a downbeat, every tag ticks on a
backbeat, the frame breathes on the kick. Premium editorial restraint — never "PPT 情感号".

## Taste dials
- visual_variance **6** — every scene has its own primary subject; the recurring anchor is the gold 吊牌.
- motion_intensity **5** — micro-motion everywhere (sway, breath, dust, draw-on), big moves only on bar downbeats.
- information_density **2** — one object + one phrase per frame.

## Palette (two acts of light)
| token | night (s01–s16) | dawn (s17–s23) |
|---|---|---|
| bg | `#14100C` warm black, radial lift `#221A13` | `#F1E8D8` cream paper, sun glow `#F7D9A6` |
| line | `#EEE5D1` warm white, 2.6 px round caps | `#2B241C` ink |
| gold (the tag) | `#D4A964` | `#C8923F` |
| muted | `#7A6C5A` | `#9C8B74` |
| seal red (one use: 廉价) | `#B4432F` | — |

The arc of the film *is* the palette: lamplight in a dead room → the curtain falls to black → dawn on
cream paper when the tags get cut.

## Type
- **Noto Serif SC** 900/700 — hero phrases, slams (吃 穿 用, 一生, 每一天). Tracking +0.04em.
- **LXGW WenKai TC** — anything handwritten: grandma's tag notes, 今天.
- **Noto Sans SC** 400 — captions only, 34 px, `rgba(238,229,209,.86)`, bottom 92 px, no box.
- Captions are suppressed on lines whose words are already the hero type (avoid doubled text).

## Signature device — the gold 吊牌 (price tag)
A cardstock tag on a thin string, gold rim, punched hole, hand-written note. It **swings as a damped
pendulum kicked on the backbeat**. It carries the story's setups (舍不得穿 / 等瘦了 / 一生 · 无价) and
its payoff is literal: scissors cut it off (s18). It is the motif, never the scene: each scene's
primary subject is an object, a room, a word, a line, a curtain.

## Line-drawing language
Objects are single-weight line drawings that **draw themselves** (stroke-dashoffset), like a gold
thread growing (MotionGit 线稿故事 idea, Firewater 暗底线描 palette). Fills are rare, low-alpha.

## Texture / lens (LetzAI Atlas references)
film-grain (animated, seeded), halation on highlights, soft vignette, light-leaks only on act
transitions (s06→s07, s16→s17), dust motes in the night rooms, bokeh specks in the dawn act.

## Motion grammar
- Downbeat (every bar): scene cut or hero entrance, `spring({damping:14})` overshoot ≤ 4%.
- Backbeat (beats 1 & 3): tag impulse, caption accent, 0.6% frame breath.
- Kick envelope: global `scale 1 → 1.004` + grain flash, decays 180 ms.
- Text reveals: per-character blur → sharp (Codrops ScrollBlurTypography fx-1/fx-3, time-driven).
- Numbers: character shuffle settle (Codrops TypeShuffle fx).
- 每一天: repeated stacked typography (Codrops RepetitiveTypography), one copy per beat.
- Breakdown (s15–s16): no beat-motion at all — stillness is the effect.
- Easings used: `cubic-bezier(.16,1,.3,1)` (expo-out) for entrances, `sine.inOut` for sway/breath,
  `back.out(1.6)` for slams, linear for draw-on.

## Anti-patterns (forbidden)
stock text cards, purple gradients, emoji, bouncing everything, boxed subtitles, more than one
accent colour per frame, clip-art icons, text that repeats the caption.
