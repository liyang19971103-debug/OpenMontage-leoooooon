# 《减法》v2 — 120 秒竖屏 · Remotion Atelier（纯代码）· 原创程序化配乐

> 两个人做一模一样的事，给其中一个加一个念头，他就过载了——然后，把它删掉。
> 你的人生也是这样一台存满的设备：占满它的不是生活，是附着在生活上的东西。
> 你一直在扩容，可越扩越满。于是反过来，开始删除。删到最后一个、最大的文件时，
> 系统没有崩溃：剩下的，是生活本身。

- 规格：1080×1920 · 30fps · 3600 帧 = **120.0 秒**
- 无旁白；**讲述者字幕轨**承担叙事（`src/subs.ts`），静音可看懂
- 默认开头：**新 H1 实验型**。旧 H2/H3 原样保留，作为对照组
- 点子池与参考视频拆解：[`ideas.md`](ideas.md) · 视觉方向、字幕规范、素材库映射表：[`art-direction.md`](art-direction.md) · 决策记录：[`decision_log.json`](decision_log.json)

## v2 改了什么（相对 v1）

| 改动 | 内容 |
|---|---|
| 新开头 H1（实验型） | 0s「两个人，做**一模一样**的事，」→ 1s「给其中一个，**加**一个念头——」，A 进程被塞进"必须成功才配存在"，CPU 12%→100% → 2.5s「然后，把它**删**掉——」，光标点下，**画面冻结、配乐硬切**到 4 秒。答案压到 62–68 秒才揭晓 |
| 3–5 秒衔接 | 去掉逐字打字；4s 全屏警报重拍「你的人生，存储已满 99.8%」交代比喻，随后文件每拍落一行 |
| 讲述者字幕轨 | 固定位置、一次一句、≤14 字、一个关键词上色、句末断在逗号或破折号上；大字砸入只留给 7 处结论；UI 只演不说 |
| 配乐 v2 | 从冷 techno 改为电影感混合：太鼓/框鼓 + 弦乐断奏 + 弦乐铺底 + 低音铜管 braam + 钢琴 + 次低音 + 混响。CUE 表和减法弧线不变 |
| 62s 回收 | "两个进程"一场改用和开头相同的进程卡，开头的悬念在这里看得见地揭晓 |
| 不变 | 竖屏、120 秒、逻辑链、2 处原典、签名符号 ＋→－、纸白反相、金句截图帧、节拍表驱动一切 |

---

## 逻辑链（讲述者字幕原文，**加粗**为上色关键词）

| 时间 | 字幕 / 画面 | 因果 |
|---|---|---|
| 0–4s | 两个人，做**一模一样**的事，→ 给其中一个，**加**一个念头——→ 然后，把它**删**掉——（冻结） | 悬念：删掉会怎样？ |
| 4–14s | ⚠ 你的人生 存储已满 99.8% → 先看看，你都**装**了什么——（文件列表 → 树状图）→ 真正的生活，只占 **3%**，→ 剩下的，全是**附着**的东西。 | 占满你的不是生活，是附着物 |
| 14–26s | 你一直用的办法：**扩容**，→ 可每**扩**一次，→ 就**满**得更快一次——→ 大字：加法，解决不了满。 | 加法是死循环 |
| 26–36s | ＋ 的竖笔掉落成 －。两千多年前，**老子**早就说过：→ 大字：为学日益，为道日损。（原典①）→ 学东西，是每天**加**一点；→ 想明白，是每天**减**一点。→ 那就**反过来**—— | 换方向，做减法 |
| 36–50s | 大字：开始删除。（30% 再钩子）→ 删一个，**轻**一点，→ 再**删**一个——→ 还有这 **999** 个——→ 这些不是你，只是**缓存**。 | 删掉它们，你还在 |
| 50–62s | 那，工作也**删**了吧——→ ✕ 删除失败 → 要删的不是**工作**，→ 是这条**绑定**——（工作 = 我的价值，断开）→ 大字：减的是执着，不是生活。 | 不是辞职、不是躺平 |
| 62–72s | 两个人，做**一模一样**的事——→ 一个把自己**押**上去，一个没有，→ 区别只是：做完，**松手**。（线程被删，A 回落到 12%，产出一样） | 回收开头：照样做事，只是不押上自己 |
| 72–86s | 还剩最后一个文件，→ 也是**最大**的那个——（60% 再钩子）→ 我应该成为的样子.exe 占用 74% → 删掉它，我还**剩**什么？→ 我会不会……什么都不是—— | 最深的执着是"我得成为谁" |
| 86–90s | 没有字幕，近静音：只剩确认框和光标 → 点击 | 反差 |
| 90–102s | 纸白。76.9% → 3.0%。系统没有崩溃，→ 剩下的，是**生活本身**。→ 心跳 / 呼吸 / 愈合 → 它们从来**不需要**你管理。→ 大字：何期自性，本自具足。（原典②）→ 大字：你本来就够。→ **不用**成为谁。 | 删掉"应该"，剩下的是活着本身 |
| 102–110s | **金句截图帧**：你不是不够，是太满了。／减的是执着，不是生活。 | 结论 |
| 110–120s | ＋→－ 减法 → 如果只能**删**一个，→ 你删**什么**——→ 删除文件：［______.exe］→ 评论区写下**文件名**。 | 开放提问 + 评论引导 |

---

## 本地渲染

### 0. 一次性准备

```bash
cd remotion-composer && npm install && cd ..
```

```bash
pip install -r requirements.txt
```

`npm install` 会装上本片用到的字体包：`@fontsource/noto-sans-sc`、`@fontsource/noto-serif-sc`、`@fontsource/ibm-plex-mono`。配乐 `public/music.mp3`（v2）已随仓库提供。

### 1. 成片（新 H1）

```bash
python projects/subtraction/render.py
```

→ `projects/subtraction/renders/final_H1.mp4`（1080×1920，crf 18）

### 2. 草稿（540×960）

```bash
python projects/subtraction/render.py --draft
```

### 3. 只出开头 8 秒，用于先投流测钩子

```bash
python projects/subtraction/render.py --hooktest
```

→ `renders/hooktest_H1.mp4`（新）、`hooktest_H2.mp4`、`hooktest_H3.mp4`（旧开头对照）

### 4. 旧开头对照版（可选）

```bash
python projects/subtraction/render.py --hook H2
```

`--hook H3` 同理；`--all-hooks` 一次出三条。旧 H2/H3 的前 4 秒未改动，第 4 秒之后与新版完全一致，可以用来对比新旧开头的 5 秒完播率。

### 5. Studio / 封面 / 改配乐 / 静帧自检

```bash
python -c "from pathlib import Path; from tools.video.video_compose import VideoCompose as V; V()._stage_atelier_project(Path('projects/subtraction/index.tsx').resolve(), Path('remotion-composer').resolve())"
```

```bash
cd remotion-composer && npx remotion studio projects/subtraction/index.tsx --public-dir=../projects/subtraction/public
```

```bash
cd remotion-composer && npx remotion still projects/subtraction/index.tsx Cover ../projects/subtraction/renders/cover.png --public-dir=../projects/subtraction/public
```

发布封面（v2，已渲染在 `covers/`）：`CoverV`（9:16，1080×1920）、`CoverH`（16:9，1920×1080）、`Cover34`（3:4，1080×1440，小红书和抖音主页网格用）、`Cover43`（4:3 横版，1440×1080）。改完重新出图：

```bash
cd remotion-composer && for c in CoverV CoverH Cover34 Cover43; do npx remotion still projects/subtraction/index.tsx $c ../projects/subtraction/covers/$c.png --public-dir=../projects/subtraction/public; done
```

改配乐或改节拍：`make_music.py` 会同时重写 `public/music.mp3` 和 `src/beatmap.ts`，画面全部跟着 `CUE` 表移动。改完再跑一次 `build_artifacts.py` 刷新 `artifacts/`：

```bash
python projects/subtraction/tools/make_music.py
```

```bash
python projects/subtraction/tools/build_artifacts.py
```

低分辨率静帧自检（不出视频）：

```bash
projects/subtraction/tools/check.sh Subtraction-H1 60,300,1200,2700,3200 /tmp/sheet.png 0.4
```

找不到浏览器时：命令前加 `REMOTION_BROWSER=/path/to/chrome`；`render.py` 加 `--browser /path/to/chrome`。

---

## 工程结构

```
projects/subtraction/
├── index.tsx · Root.tsx · Composition.tsx   入口、Composition 注册、总装（相机/HUD/字幕轨/后期）
├── src/
│   ├── beatmap.ts        ← 自动生成：CUE 帧号 + KICK/SNARE/HAT/BASS/ENERGY 逐帧包络 + 事件帧
│   ├── subs.ts           讲述者字幕轨（每句起点 = CUE 或 CUE + 整拍）
│   ├── timeline.ts       画幅、色板、字体、文件清单、UI 文案（字形预加载）
│   ├── story.ts          唯一的叙事变量：storageAt(f) —— 99.8 → 99.9 → 76.9 → 3.0
│   ├── hooks/Hooks.tsx   新 H1（实验型）+ 旧 H2 / H3（对照）
│   ├── scenes/           S1_Full（警报·扫描·扩容·为道日损）S2_Delete（删除·报错·进程）
│   │                     S3_Last（最后一个文件·静音）S4_Remain（剩下的·金句·提问）
│   ├── lib/              Type（砸字/字幕轨/删除线）UI（窗口/文件/光标/HUD）Proc（进程卡）
│   │                     Fx（像素崩解/Bayer 抖动/＋→－）Post（节拍相机/闪白/网格/故障条）
│   └── Cover.tsx
├── tools/make_music.py · build_artifacts.py · stills.mjs · check.sh
├── public/music.mp3 · artifacts/ · decision_log.json · art-direction.md · ideas.md · render.py
```

---

## 验收自检（v2）

### ① 逻辑链能否复述 ✅
见上表，字幕连起来读就是完整的论证：两个人做同样的事，多一个念头就过载 → 人生满了，满的是附着物 → 扩容越扩越满 → 反过来做减法 → 删掉缓存你还在 → 但不删生活，只删"工作 = 价值"的绑定 → 回到开头：线程删掉，A 回到 12%，产出一样 → 最深的执着是"我应该成为的样子" → 删掉后剩下生活本身 → 你本来就够。
- "减的是执着，不是生活"以大字出现在 59s，在金句帧（102s）和封面再出现两次。
- 原典仍是 2 处（《道德经》第四十八章、慧能），都紧跟白话。
- 不涉及原对话中的任何个人信息。

### ② 前 3 秒 / 每 8–12 秒的变化 ✅
- **0–3s**：第 0 帧就是一句完整的话 + VS 画面；1s 出现干预（加一个念头，过载）；2.5s 句子断在破折号上；3s 冻结并硬切，配乐实测 −38 dB；4s 警报重拍 −8 dB。
- 变化点（秒）：0 · 1 · 1.5 · 2.5 · 3 冻结 · **4** 警报 · 5.5 扫描 · 5.5–8 逐拍落行 · **9** 树状图 · 12 · 13 · **14** 扩容 · 15/17/19 卡片 · **20** 折线 · 21 · 23 · 25 · **26** 塌缩成＋ · 28 竖笔掉落 · 29 · 30/32 引文 · 33 · 34 · 35 · **36** 开始删除 · 38/40/42/44/46 逐个删除 · 48 · **50** 拖拽 · 52 报错 · 54 · **56** 绑定 · 58 断开 · 59 大字 · **62** 进程卡回收 · 65 · 68 线程结束 · **72** 最后一个文件 · 73 · 74 · 79 · 81 · 84 确认框 · **86** 静音 · 89.5 点击 · **90** 纸白 · 90.5 · 91.5 · 92–95 进程 · **96** 引文 · 99 · 100 · **102** 金句 · 106 · **110** 提问 · 111 · 112 · 114 · 116 ＋→－。
- 除 86–89.5 的刻意留白（3.5s）外，最长间隔约 4–5 秒（74–79s 文件图标持续抖动推近、102–110s 金句停留），都远小于 8 秒。再钩子：36s（30%）、72s（60%）。高潮前近静音：86–90s（−27 dB，高潮 −8 dB）。

### ③ 素材库映射是否完整 ✅
`art-direction.md` 共 17 行映射：12 行对应素材库条目（`motion:233154 / 257987 / 979508 / 423997`、`reference:firewater-lens / copies / curve`、`atlas:linear-motion-blur / bayer-cfa-mosaic / pixelation-2 / chromatic-aberration / scanline-displacement / bayer-ordered-dither / color-inversion`，以及 `animations/effects.js` 的 `particles`、`glitch`），全部移植为 `useCurrentFrame` 驱动的确定性代码；5 行标注为**自写**并写明原因（签名符号、近静音段、纸白段、4s 警报、讲述者字幕轨）。

### ④ 开头能否单独渲染 ✅
`Subtraction-H1`（全片）与 `HookTest-H1`（8 秒）独立注册；旧 H2/H3 也仍可单独出片。本会话对新 H1 的 0–4 秒及全片各场景渲染了低分辨率静帧；`--noUnusedLocals` 严格类型检查通过；4 份产物通过 JSON Schema 校验。

### 其他
- 节拍驱动：砸字、字幕、闪白、缩放、震屏、删除、点击、冻结都读 `beatmap.ts`；源码中没有绝对帧号，所有时间都相对某个 CUE（次级文字用"CUE + 整数拍"，光标的预备移动用"CUE 前若干帧"）。
- 本会话**没有渲染成片**。本地第一次出片后建议重点看两处：**3–4 秒的冻结与硬切**、**86–90 秒的静音接 90 秒高潮**。
