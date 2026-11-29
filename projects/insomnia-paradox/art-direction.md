# Art Direction — 《越努力，越睡不着》

## Design read
Douyin 9:16 hook-driven explainer, 106 s (length follows the content: readable holds, a real breathing pause). The body runs like an **operating system**: breath, heartbeat and sleep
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
the kick/snare (from `lib/data.gen.ts`). The behaviour montage (6–26 s) gets busier every 4 s. The reveal (26–32 s) drops to a drone. 58–70 s is near-silent so the viewer can actually try the breath test. The blackout is 75.5–76 s (the "cut" cue); the drop lands at 76 s on 逼自己睡着.

## Narrative spine
越努力，越睡不着 → five real behaviours of one sleepless night (00:30 → 04:00), in the order people actually do them
→ 你做了这么多，唯独没做一件事：什么都不做 → the prescription (矛盾意向法) → 怪圈 → sleep is run by the automatic
system → proof (37万亿 / 10万次, 没人管反而最稳) → live breath test (一盯就乱) → the truth, said plainly:
问题从来不是你睡不着，而是你一直在逼自己睡着 → tonight: 别催自己, 默念 我偏不睡 → why it works: 没了任务，身体自己就会接管 → 放手.

## Signature device
The **自动 / 强制 lever**: slammed 自动 → 强制 on the drop (76 s), pushed back to 自动 under 放手 (101 s). Only a visual —
the voice-over never needs the viewer to decode a metaphor. The prescription slip's 用法：最后揭晓 pays off with the
"Rx 用法" stamp next to 我偏不睡 (≈90 s). The 剩余睡眠 readout appears from the first time the sleeper looks at the clock.

## Readability rule
Every on-screen text holds at least (characters × 0.15 s + 0.6 s); the first screen holds ≥ 2 s before anything moves.

## Scenes (primary subject differs every beat)
| # | time | subject | library source adapted |
|---|---|---|---|
| 1 | 0–6 | Lock screen 00:24, 立即入睡 hammered → shatters → 越睡不着 | atlas:kinetic-typography, atlas:rgb-split, atlas:particle-systems |
| 2 | 6–10 | 00:30 翻来覆去 — thermal top-down bed, pillow flipped cold | atlas:thermal-false-color-look |
| 3 | 10–14 | 01:15 脑内回放 — the awkward sentence rewound ×N | atlas:scanline-displacement (VHS rewind) |
| 4 | 14–18 | 02:00 算时间 — 07:00 − 02:00 = 5小时, ticking down; 剩余睡眠 readout starts | atlas:kinetic-typography |
| 5 | 18–22 | 03:00 助眠音乐 — spectrum sharpening instead of softening | atlas:oscilloscope-art |
| 6 | 22–26 | 04:00 刷到困为止 — phone feed, glare, 清醒度 meter maxing | self-authored |
| 7 | 26–32 | Reveal: five icons go dark, empty box lights 什么都不做 | self-authored |
| 8 | 32–38 | Playful prescription slip, Rx 矛盾意向法, 睡眠科 stamp | threejs:webgl_points_waves (Canvas 2D port) |
| 9 | 38–44 | 怪圈 ①② feedback gauges | motion:979508 HUD gauges |
| 10 | 44–50 | Body-OS process monitor, ECG on the score's lub-dub, 意识 管不了 | atlas:oscilloscope-art |
| 11 | 50–58 | 37万亿 particles → heart ring 10万次 → 全自动 stamp | atlas:particle-systems, motion:941301 |
| 12 | 58–76 | Live breath test with 8 s of silence → reticle → 一盯就乱 → collapse → blackout | atlas:scanline-displacement, motion:638039, threejs:webgl_postprocessing_glitch |
| 13 | 76–84 | Drop: lever 自动 → 强制, 逼自己睡着, stalling sleep engine | self-authored (lib/gear.tsx) |
| 14 | 84–92 | Breathing ring, outline 我偏不睡 + Rx 用法 stamp | self-authored |
| 15 | 92–100 | 今晚任务 struck out → 今晚任务：无 → 身体接管中 | self-authored |
| 16 | 100–106 | Red lines relax into one cyan wave, quote, lever back to 自动 | callback to 12 + 13 |
