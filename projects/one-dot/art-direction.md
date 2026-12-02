# 《一个点 ONE DOT》— Art Direction & Plan

75 s · 1920×1080 · 30 fps · 120 BPM · Remotion atelier (hand-authored) · $0 (pure code, self-synthesized music)

## Idea (the logic a viewer follows)
A video *about motion design, made of motion design*. Kandinsky's "point → line → plane", extended by one dimension:

| 时间 | 章节 | 画面上的话 | 视觉在做什么 |
|---|---|---|---|
| 0–6 s | 00 钩子 | 这是一个点。/ 看它能变成什么。 | 一个红点，随心跳脉动；十字参考线从点里长出来（瑞士网格诞生） |
| 6–18 s | 01 点 | 点，重复——/ 就成了图案。 | 每个音符分裂一次 1→2→4…→512 点阵 → 半调球体 → 随底鼓扩散的同心波 → 向日葵螺旋 → 塌缩回一个点 |
| 18–30 s | 02 线 | 点，移动——/ 就成了线。 | 红点作笔画出谐振摆曲线（镜头从特写拉远）→ 30 条线被看不见的“透镜”顶起（欧普艺术），随 16 分音符逐条画出 |
| 28–30 s | | 线，围合—— | 放射线 → 被红线圈起来 → 圆变方 → 填满红色 → 放大成满屏红 |
| 30–42 s | 03 面 | 就成了面。 | 包豪斯海报：每个和弦 stab 砸进一个面（纸面 / 黑圆 / 钴蓝四分圆 / 巨字「面」/ 横杠 / 小红点），之后每个 stab 换一次版式；拍手 = 孔版套色错位 → Truchet 拼砖按拍子旋转 → 收拢成一个红方块 |
| 42–48 s | 04 体 | 面，折叠——/ 就成了体。/ 再加上时间—— | 红方块展开成立方体展开图（各面是点阵 / 线条 / 色块 = 前几章）→ 折起 → 盖上 → 每个军鼓转 90°，越来越快；背景变黑；最后半拍全静音，只剩一个点 |
| 48–64 s | 05 动 (DROP) | 动 / MOTION · 这就是动效。 | 白闪 + 巨大「动」+ 残影；12 拍 12 刀快剪回顾全部章节（反白版本 + 急推）；6 瓣镜像万花筒按拍转 30°；弹跳球连续摄影（挤压 / 拉伸 / 时间 / 弧线）；随音频“磁带停转”减速塌缩回一个点 |
| 64–75 s | 06 回到点 | 点 线 面 体 动 / 而这一切，/ 都只是一个点。 | 心跳回来，五个词按心跳依次出现；红点落下变成句号「。」，正好落在最后一个音上；最后回到画面正中 —— 最后一帧 = 第一帧，可无缝循环 |

为什么这样能火：第一秒就有悬念（“看它能变成什么”），之后每 6–12 秒兑现一次变化；全片有一个持续上升的结构（点→线→面→体→动），有明确的 drop；结尾句号是一个小巧思，且首尾可循环（完播 + 复看）。

## Taste profile
- design read: Swiss poster × Bauhaus × risograph print, restrained, designer-to-designer
- visual_variance 8 · motion_intensity 7 (calm → violent → calm) · information_density 2
- reference strategy: motion library techniques adapted as code, never copied looks
- anti-patterns: SaaS cards, rounded pills, gradients, neon, generic particles, stock transitions

## System
- **Palette**: paper `#ECE8DE` · ink `#121212` · signal red `#E5341D` (= the dot, always) · cobalt `#2A45D8` (rare) · drop inverts to night `#0A0A0A`
- **Type**: Noto Sans SC Black (Chinese, kinetic rise-from-mask, 2-frame stagger = 16th notes) · JetBrains Mono (English sub-line types one glyph per frame) · Archivo Black (chapter numbers). All OFL, subset & bundled in `public/fonts/` — renders offline.
- **Layout**: 120 px margins, hairline rules at y=140 / y=940, HUD = chapter · title · BAR n/37 · 4 beat squares · timecode · 120 BPM (the beat square is visibly locked to the music)
- **Texture**: 4 baked grain tiles re-dealt every 2 frames (multiply on paper / screen on night) + vignette; risograph misregistration of the red plate pulses on kicks/claps
- **Signature device**: the red dot — it is the subject in 00, the pen in 02, the mark on the poster in 03, the bouncing ball in 05, the full stop in 06.

## Sync doctrine (律动)
Music and picture share one grid: 120 BPM @ 30 fps → **15 frames per beat, 60 per bar**. `audio_src/make_music.py` writes the audio *and* `beatmap.ts` (every kick / clap / snare / hat / ping / stab / impact / whoosh as frame numbers) from the same arrangement. Every motion event in the composition reads from `HITS.*` — nothing is hand-timed against the audio.

| sound | what moves |
|---|---|
| heartbeat (lub-dub) | dot pulse + ripple ring (hook/outro), camera breath |
| FM ping | each cell division (01) |
| kick | camera bump, halftone shock-wave, lens strength (02), echo smear (05), ball contact |
| 16th hat | op-art lines draw on, sunburst flicks |
| clap | risograph plate misregistration |
| stab | poster planes slam in / layout jumps |
| snare roll | cube faces fold, then 90° turns, accelerating |
| silent beat + tick | black void, one dot |
| impact | white flash + 「动」 |
| tape-stop | ball scene time-warps to zero, collapses to a dot |

## Motion library usage (`local/素材库(motion)/`)
halftone-dot-screen / ben-day-dots / spiral-halftone → 01 · harmonograph, op-art, moire-pattern → 02 · Swiss Grid 257987, Color Geometry 118272, Geometric Collage 907345, risograph / risograph-register-error → 03 · kinetic-typography, crash-zoom, jump-cut, match-cut → throughout · temporal-echo, mirror-repeat (kaleidoscope), chronophotography / stroboscopic-photography → 05 · iris/match-cut through the dot → section transitions. All re-implemented as deterministic Canvas/CSS driven by `frame`, no assets copied.
