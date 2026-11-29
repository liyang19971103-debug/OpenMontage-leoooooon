# Art Direction — 《越努力，越睡不着》

## Design read
Douyin 9:16 hook-driven explainer, 61 s. The body runs like an **operating system**: breath, heartbeat and sleep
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
| amber | `#FFB020` | KPI, warnings |
| white | `#EAF6FF` | neutral type |

Banned: purple AI gradients, rounded SaaS cards, stock `cut.type` scenes.

## Type
Hero: PingFang SC (weight 800–900, faux-heavy on macOS), mono HUD: SF Mono / Menlo. Captions 58 px at y≈1395,
inside the Douyin safe area (bottom ~22 % and right icon rail kept clear). When a scene's hero type already says the line, the caption is hidden.

## Rhythm
120 BPM. Bar = 2 s = 60 frames. `timeline.json` is the single source of truth for scene cuts, VO slots, music
sections and SFX cues. The score is synthesized from the same file, so cuts, slams, stamps and pulses land on
the kick/snare (from `lib/data.gen.ts`). The drop at 38 s is the rename beat (手动挡). The silence at 37.5–38 s is the blackout (the "cut" cue). 30–32 s is deliberately sparse so the viewer can try the breath test.

## Signature device — the AUTO / MANUAL thread
One plain idea carries the film: sleep belongs to the automatic system, and insomnia is switching it to manual.
It is planted three times and paid off once:
- the hook's 立即入睡 button (the first manual operation),
- the 全自动 · 没人管，反而最稳 stamp (28 s),
- 检测到人工干预 → 一盯就乱 (32–34 s).
The payoff: the lever slammed AUTO → MANUAL = **手动挡** on the drop (38–39 s), then pushed back to AUTO under 放手 (57 s).
The prescription slip (4–10 s) promises 用法：最后揭晓, and the 我偏不睡 beat comes back to it with an "Rx 用法" stamp (50 s).

## Scenes (primary subject differs every beat)
| # | time | subject | library source adapted |
|---|---|---|---|
| 1 | 0–4 | Lock screen 03:12, 立即入睡 pressed 4× on 8ths → shatters → 越睡不着 | atlas:kinetic-typography, atlas:rgb-split, atlas:particle-systems (shards) |
| 2 | 4–10 | Playful prescription slip, Rx 矛盾意向法, 睡眠科 stamp, over a points-wave field | threejs:webgl_points_waves (ported to Canvas 2D) |
| 3 | 10–16 | 怪圈 ①② feedback gauges (intent→arousal, calm→tremor) | motion:979508 HUD gauges |
| 4 | 16–22 | Body-OS process monitor, ECG driven by the score's lub-dub, 意识 管不了 | atlas:oscilloscope-art, HUD |
| 5 | 22–30 | Particle swarm → 37万亿 → pumping heart ring 10万次 → 全自动 stamp | atlas:particle-systems, motion:941301 particle typography |
| 6 | 30–38 | Live test: watch your breath → gaze reticle locks → stutter → 一盯就乱 → collapse → blackout | atlas:scanline-displacement, motion:638039, threejs:webgl_postprocessing_glitch |
| 7 | 38–46 | Drop: lever AUTO → MANUAL, 手动挡, sleep-engine tachometer stalls | self-authored (lib/gear.tsx) |
| 8 | 46–52 | Breakdown: breathing ring, outline 我偏不睡 + Rx 用法 stamp | self-authored |
| 9 | 52–56 | KPI sheet items struck and flung out | self-authored |
| 10 | 56–61 | Red lines relax into one cyan wave, quote, lever back to AUTO | callback to scenes 6 + 7 |
