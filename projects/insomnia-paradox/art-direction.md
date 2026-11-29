# Art Direction — 《失眠的人都太想睡了》

## Design read
Douyin 9:16 hook-driven explainer, 59 s. The body runs like an **operating system**: breath, heartbeat and sleep
are kernel processes owned by `AUTONOMIC`; the conscious "you" is a user account without permission
that keeps trying to `sudo sleep`. Tense and glitchy while "you" meddle, then calm as control is handed back.

## Taste profile
- visual_variance **8**: every scene has its own subject (see table)
- motion_intensity **8**, with one deliberate breakdown (44–50 s) where the motion level drops to 2
- information_density **3**: one idea per beat, hero type + one HUD layer + caption

## Colour = meaning
| Token | Hex | Means |
|---|---|---|
| void | `#03050A` | background |
| cyan | `#39F3FF` | the autonomic system (calm, in charge) |
| red | `#FF2D55` | conscious override / loss of control |
| amber | `#FFB020` | overtime, KPI, warning |
| white | `#EAF6FF` | neutral type |

Banned: purple AI gradients, rounded SaaS cards, stock `cut.type` scenes.

## Type
Hero: PingFang SC (weight 800–900, faux-heavy on macOS), mono HUD: SF Mono / Menlo. Captions 58 px at y≈1395,
inside the Douyin safe area (bottom ~22 % and right icon rail kept clear). When a scene's hero type already says the line, the caption is hidden.

## Rhythm
120 BPM. Bar = 2 s = 60 frames. `timeline.json` is the single source of truth for scene cuts, VO slots, music
sections and SFX cues. The score is synthesized from the same file, so cuts, slams, stamps and pulses land on
the kick/snare (from `lib/data.gen.ts`). The drop at 36 s is the rename beat (半夜加班). The silence at 35.5 s is the blackout.

## Signature device
The **permission stamp**. It appears only twice: `无需签字 / NO SIGNATURE REQUIRED` (28 s), and its inverse
`ACCESS RETURNED · 权限已归还系统` (55.5 s).

## Scenes (primary subject differs every beat)
| # | time | subject | library source adapted |
|---|---|---|---|
| 1 | 0–4 | EEG trace → red ERROR slam 太想睡了 | atlas:kinetic-typography, atlas:rgb-split |
| 2 | 4–12 | Clinical dossier decrypt 矛盾意向法 over a points-wave field | threejs:webgl_points_waves (ported to Canvas 2D), scramble decode |
| 3 | 12–16 | Two feedback gauges (intent→arousal, calm→tremor) | motion:979508 HUD gauges |
| 4 | 16–22 | Body-OS process monitor, ECG driven by the score's lub-dub | atlas:oscilloscope-art, HUD |
| 5 | 22–30 | Particle swarm → 37万亿 → pumping heart ring 10万次 → stamp | atlas:particle-systems, motion:941301 particle typography |
| 6 | 30–36 | Cursor grabs the calm wave → corruption → blackout | atlas:scanline-displacement, motion:638039, threejs:webgl_postprocessing_glitch |
| 7 | 36–44 | Drop: 睡不着 struck out → 半夜加班 + 03:47 punch clock | atlas:kinetic-typography |
| 8 | 44–50 | Breakdown: breathing ring (4 s cycle), outline 我偏不睡 | — (self-authored) |
| 9 | 50–54 | KPI sheet items struck and flung out | — (self-authored) |
| 10 | 54–59 | Red lines relax into one cyan wave, quote, permission returned | callback to scene 6 |
