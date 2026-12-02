---
name: beat-clock-atelier
description: >-
  Build a hand-authored (atelier) Remotion short where an original procedural score is
  the single clock: a Python synth writes the music AND a beatmap.ts (named CUE frames,
  per-frame envelopes, event lists) that every slam, flash, zoom and subtitle reads.
  Covers the narrator-subtitle track for no-voiceover pieces, shifting the whole body
  when an opening changes length, low-res still checks without rendering video, and
  render-environment pitfalls. Use when making a music-synced Remotion atelier video,
  a no-narration subtitle-led short, or when asked to keep visuals frame-locked to music.
---

# Beat-Clock Atelier（配乐即时钟的手写短片）

来源：《减法》（`projects/subtraction/`）v1–v3 的实际做法。只复用**机制**，不复用外观。

## 1. 唯一时钟：配乐脚本导出 CUE
- `tools/make_music.py` 里定义 `CUE = {name: frame}`，全部落在节拍网格上（120 BPM @30fps → 15 帧一拍、60 帧一小节）。
- 同一个脚本：按 CUE 编曲 → 混音 → 写 `public/music.mp3` → 写 `src/beatmap.ts`：
  - `CUE`（as const）、`KICK/SNARE/HAT/BASS/ENERGY` 逐帧包络（按 99 分位归一化）、`*_FRAMES` 事件列表、`IMPACT_WEIGHT`。
- 画面**只认 CUE**：场景里不写绝对帧号；次级元素用 `CUE.x + n*BEAT`，光标预备动作用 `CUE.x - n`。
- 节拍驱动的工具函数：`kickAt(f)` 读包络做缩放；`impactPulse(f)` 读最近冲击 × 权重做闪白/震屏；`spr(f, CUE.x)` 把 spring 锚在 CUE 上。
- 每次改编曲后重跑脚本，画面自动跟着走；再跑 `build_artifacts.py` 刷新 script/scene_plan/edit_decisions 并按 `schemas/` 校验。

## 2. 开头改长度时：整体平移正片
开头从 4s 变 5s 时，不要逐个改正片 CUE：
- 正片 CUE 保持旧值（"body time"），加 `BODY_SHIFT = 30`、全局 `OFF`；
- `Track.add()` 放置时加 `OFF/FPS` 秒，所有事件记录走 `ev(name, frame)` 自动加 `OFF`；
- 导出 `beatmap.ts` 时 hook 键原样、正片键 `+BODY_SHIFT`；静音窗口、结尾淡出同样 `+BODY_SHIFT`；
- `TOTAL_FRAMES` 与 `timeline.ts › TOTAL` 同步改。

## 3. 用编曲"做减法"
信息量、配色、音乐层数同向变化最有说服力：前段每小节加一层 → 最密点 → 每删一个对象减一层乐器 → 高潮前 3–4 秒近静音（只留心跳 + 一次点击，实测约 −27 dB）→ 高潮用最少元素最重击（约 −8 dB）。用 RMS 分段打印验证弧线。

## 4. 无旁白时：讲述者字幕轨
- 一张表 `src/subs.ts`：`{ at: CUE, to?, text, key, tone, hook? }`；`subAt(f, hook)` 取当前句；在相机层**之外**渲染（不随震屏抖）。
- 规范：固定位置（竖屏 y≈1236–1356，避开平台底部文案区）、一次一句、≤14 字、只给一个关键词上色、句末断在"，"或"——"上；大字砸入只留给结论句；UI 只演不说（文件名、百分比、按钮）。
- 每句至少停留 1.2 秒；第一句最容易太快。
- 纸白/浅色段落：青柠等亮色关键词改成荧光笔底色，否则没有对比度。
- 防循环导入：`subs.ts` 不要从 `timeline.ts` 取运行时常量（本地定义 `BEAT`），字形预加载在 `Composition.tsx` 里拼 `ALL_TEXT + SUB_TEXT`。

## 5. 不出成片也能自检
- 一次打包、批量出低清静帧：`tools/stills.mjs`（`@remotion/bundler` + `renderStill`）+ `tools/check.sh <compId> <frames> <out.png> 0.4`，用 ffmpeg `tile` 拼成拼图看。
- `.mjs` 必须放在 `remotion-composer/` 下运行（ESM 按脚本位置找 node_modules），check.sh 先 stage 项目再复制脚本。
- 冒烟：`npx remotion render … --frames=a-b --scale=0.25`，再 `ffprobe` 看 video/audio 两路流都在。
- 严格类型检查：`npx tsc --noEmit --strict --noUnusedLocals … projects/<slug>/index.tsx`。

## 6. 环境坑
- 云端容器 Remotion 会去 remotion.media 下载浏览器（被网络策略拦）：传 `browserExecutable` / `--browser-executable=/opt/pw-browsers/chromium`。
- 中文字体用 `@fontsource/*` 本地打包（写进 `remotion-composer/package.json`），并 `delayRender` 等 `document.fonts.load(…, ALL_TEXT)`，否则首帧会闪回退字体。
- `projects/*` 默认 gitignore：新项目在 `.gitignore` 加 `!projects/<slug>/`，同时忽略 `public/*.wav`、`assets/`、`renders/`、`snapshots/`。
- 只提交 `music.mp3`；wav/stems 可重生成。
- 给本地 AI 的渲染提示词写明：分支、提交号、项目目录、预期时长，"时长不对立刻停下"——曾因复制错提示词渲染成另一个项目。
