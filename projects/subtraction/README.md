# 《减法》— 120 秒竖屏 · Remotion Atelier（纯代码）· 原创程序化配乐

> 你的人生是一台存储已满的设备。扫描发现占满它的不是生活，而是附着在生活上的东西；
> 你一直在"扩容"，可越扩越满。于是反过来——开始删除。删到最后一个、最大的文件时，
> 系统没有崩溃：剩下的，是生活本身。

- 规格：1080×1920 · 30fps · 3600 帧 = **120.0 秒**
- 无旁白（理由见 `decision_log.json` d-006），静音可看懂
- 3 个可替换开头（0–119 帧不同，120 帧起完全共用）
- 点子池与备选：[`ideas.md`](ideas.md) · 视觉方向与素材库映射表：[`art-direction.md`](art-direction.md)

---

## 片子在讲什么（逻辑链，普通观众可复述）

| 时间 | 画面 | 因果 |
|---|---|---|
| 0–4s | **开头**（三选一）：⚠ 存储空间已满 99.8% ／ 越往人生里加东西，为什么越空？／ 别再努力了 → 别再往里**加**了 | 你觉得满、累 |
| 4–14s | 扫描：别人的期待.zip、比较.log、证明自己.exe、"如果……就好了".tmp ×999、过去的后悔.bak、🔒我应该成为的样子.exe → **真正的生活，只占 3%** | 所以：占满你的不是生活，是附着在生活上的东西 |
| 14–26s | 你一直用的办法：**扩容**（再买一个 / 再升一级 / 再证明一次）→ 折线：扩容一次，满得更快一次 → **加法，解决不了满** | 所以：继续加是死循环 |
| 26–36s | ＋ 的竖笔掉落成 －。老子："为学日益，为道日损"（原典①）→ 学东西是每天加一点；想明白是每天减一点 | 所以：换方向，做减法 |
| 36–50s | **开始删除**（30% 再钩子）：五个缓存被逐个删除，每删一个画面少一种颜色、音乐少一层 → **这些不是你，只是缓存** | 删掉它们，你还在 |
| 50–62s | 想删"工作"→ **删除失败：对象错误**。要删的是绑定"工作 = 我的价值"→ 绑定断开，两个都还在 → **减的是执着，不是生活** | 所以：不是辞职、不是躺平 |
| 62–72s | 任务管理器：A 做事 + 必须成功才配存在（CPU 100%）／ B 做事（CPU 12%），产出一样 → **同样全力去做，区别只是：做完，松手** | 所以：减法之后照样做事，只是不再押上自己 |
| 72–86s | **还剩最后一个文件，也是最大的那个**（60% 再钩子）：我应该成为的样子.exe 占用 74% · 创建于很小的时候 → 删掉它，我还剩什么？ | 最深的执着是"我得成为谁" |
| 86–90s | **近静音**：只剩确认框和光标 → 点击 | 反差 |
| 90–102s | 纸白。76.9% → **3.0%**：系统没有崩溃，剩下的是生活本身。心跳 / 呼吸 / 愈合 —— 从不需要你管理 → 慧能"何期自性，本自具足"（原典②）→ **你本来就够。不用成为谁。** | 删掉"应该"，剩下的是活着本身 |
| 102–110s | **金句截图帧**：你不是不够，是太满了。／减的是执着，不是生活。 | 结论 |
| 110–120s | 如果只能删一个，你删什么？［______.exe］评论区写下文件名 ↓ | 开放提问 + 评论引导 |

---

## 本地渲染

### 0. 一次性准备

```bash
cd remotion-composer && npm install && cd ..
```

```bash
pip install -r requirements.txt
```

`npm install` 会装上本片新增的字体包（`@fontsource/noto-sans-sc`、`@fontsource/noto-serif-sc`、`@fontsource/ibm-plex-mono`，已写入 `remotion-composer/package.json`），字体本地打包，渲染时不联网。配乐 `public/music.mp3` 已随仓库提供；改配乐才需要 `numpy` + `scipy`。

### 1. 成片（默认开头 H1）

```bash
python projects/subtraction/render.py
```

→ `projects/subtraction/renders/final_H1.mp4`（1080×1920，crf 18）

### 2. 草稿（540×960，快）

```bash
python projects/subtraction/render.py --draft
```

→ `renders/final_H1_draft.mp4`。`--draft` 可以和下面任何一种组合，例如 `--draft --hook H3`。

### 3. 三个开头版本，各自单独出片

```bash
python projects/subtraction/render.py --hook H1
```

```bash
python projects/subtraction/render.py --hook H2
```

```bash
python projects/subtraction/render.py --hook H3
```

或者一次出三条：

```bash
python projects/subtraction/render.py --all-hooks
```

→ `renders/final_H1.mp4`、`final_H2.mp4`、`final_H3.mp4`

### 4. 只测开头（每版 8 秒：开头 + 扫描开始），用来先投流测钩子

```bash
python projects/subtraction/render.py --hooktest
```

→ `renders/hooktest_H1.mp4`、`hooktest_H2.mp4`、`hooktest_H3.mp4`

### 5. 直接用 Remotion CLI / Studio（可选）

`render.py` 会自动把工程同步到 `remotion-composer/projects/subtraction/`。想打开 Studio 调画面，先同步一次：

```bash
python -c "from pathlib import Path; from tools.video.video_compose import VideoCompose as V; V()._stage_atelier_project(Path('projects/subtraction/index.tsx').resolve(), Path('remotion-composer').resolve())"
```

```bash
cd remotion-composer && npx remotion studio projects/subtraction/index.tsx --public-dir=../projects/subtraction/public
```

Composition id：`Subtraction-H1` / `Subtraction-H2` / `Subtraction-H3`（全片），`HookTest-H1` / `-H2` / `-H3`（8 秒），`Cover`（封面静帧）。

封面：

```bash
cd remotion-composer && npx remotion still projects/subtraction/index.tsx Cover ../projects/subtraction/renders/cover.png --public-dir=../projects/subtraction/public
```

### 6. 改配乐 / 改节拍

```bash
python projects/subtraction/tools/make_music.py
```

它同时重写 `public/music.mp3` 和 `src/beatmap.ts`。**所有画面时间点都来自 `beatmap.ts` 的 `CUE` 表**，所以只要在 `make_music.py` 里改 `CUE`，配乐和画面会一起移动。改完后跑一遍 `python projects/subtraction/tools/build_artifacts.py` 刷新 `artifacts/`。

### 7. 静帧自检（低分辨率，不出视频）

```bash
projects/subtraction/tools/check.sh Subtraction-H1 300,1200,2700,3200 /tmp/sheet.png 0.4
```

如果 Remotion 提示找不到浏览器，在命令前加 `REMOTION_BROWSER=/path/to/chrome`；`render.py` 对应的参数是 `--browser /path/to/chrome`。

---

## 工程结构

```
projects/subtraction/
├── index.tsx · Root.tsx · Composition.tsx   入口、6 个 Composition、总装（相机/HUD/后期）
├── src/
│   ├── beatmap.ts        ← 自动生成：CUE 帧号 + KICK/SNARE/HAT/BASS/ENERGY 逐帧包络 + 事件帧
│   ├── timeline.ts       画幅、色板、字体、文件清单、全部文案（用于字形预加载）
│   ├── story.ts          唯一的叙事变量：storageAt(f) —— 99.8 → 99.9 → 76.9 → 3.0
│   ├── hooks/Hooks.tsx   三个开头 H1 / H2 / H3
│   ├── scenes/           S1_Full（扫描·扩容·为道日损）S2_Delete（删除·报错·进程）
│   │                     S3_Last（最后一个文件·静音）S4_Remain（剩下的·金句·提问）
│   ├── lib/              Type（砸字/拖影/打字/删除线）UI（窗口/文件/光标/HUD）
│   │                     Fx（像素崩解/Bayer 抖动/＋→－）Post（节拍相机/闪白/网格/故障条）
│   └── Cover.tsx         封面
├── tools/make_music.py   原创配乐 + beatmap 生成器（唯一时钟）
├── tools/build_artifacts.py  生成并按 schemas/ 校验 script / scene_plan / edit_decisions / decision_log
├── tools/stills.mjs · check.sh  低分辨率静帧自检
├── public/music.mp3      配乐（120 BPM，D 小调）
├── artifacts/            canonical 产物（均已通过 JSON Schema 校验）
├── decision_log.json     全部关键决策
├── art-direction.md      视觉方向、场景清单、素材库映射表
├── ideas.md              点子池（备选库）
└── render.py             本地渲染入口
```

---

## 验收自检

### ① 逻辑链能否复述 ✅
见上表，每一步都由上一步引出：满 → 占满的是附着物 → 加法越加越满 → 所以反过来减 → 删掉缓存你还在 → 但不能删生活，只删"工作=价值"的绑定 → 照样全力做，只是松手 → 最深的执着是"我应该成为谁" → 删掉后剩下生活本身、心跳呼吸自己在跑 → 你本来就够。
- "减的是执着，不是生活" 以全片最大字号出现在 59s，并在金句帧（102s）和封面再出现两次。
- 原典恰好 2 处（《道德经》第四十八章、慧能），都紧跟大白话翻译；其余全部是画面或白话。
- 不涉及原对话中的任何个人信息。

### ② 每 8–12 秒有没有变化 ✅
画面/节奏变化点（秒）：0 · 1 · 2 · 3 · **4** 扫描 · 4.5–8.5 逐行 · **9** 树状图 · 12 结论 · **14** 扩容 · 15/17/19 卡片 · **20** 折线 · 21/23 · 25 · **26** 塌缩成＋ · 28 竖笔掉落 · 30/32 引文 · 34 翻译 · **36** 开始删除 · 38/40/42/44/46 逐个删除 · 48 · **50** 文件夹拖拽 · 52 报错 · 54 · **56** 绑定 · 58 断开 · 59 大字 · **62** 任务管理器 · 66 · 68 结束线程 · **72** 最后一个文件 · 74 · 79 · 81 · 84 确认框 · **86** 静音 · 89.5 点击 · **90** 反相纸白 · 92–95 进程 · **96** 引文 · 99 · **102** 金句 · 106 · **110** 提问 · 112 · 114 · 116 ＋→－。
最长间隔 3.5 秒（86–89.5 的静音段，刻意留白）。再钩子：36s（30%）、72s（60%）。高潮前近静音：86–90s（配乐实测 −28/−30 dB，对比高潮 −8 dB）。

### ③ 素材库映射是否完整 ✅
`art-direction.md` 列出 18 行映射：14 个素材库条目（`motion:233154`、`motion:257987`、`motion:979508`、`motion:423997`、`reference:firewater-lens / copies / curve`、`atlas:linear-motion-blur`、`atlas:bayer-cfa-mosaic`、`atlas:pixelation-2`、`atlas:chromatic-aberration`、`atlas:scanline-displacement`、`atlas:bayer-ordered-dither`、`atlas:color-inversion`，外加 `animations/effects.js` 的 `particles`、`glitch`）全部移植为 `useCurrentFrame` 驱动的确定性代码；4 处标注为**自写**并写明原因（签名符号、近静音段、纸白段、H2 双进度条）。

### ④ 3 个开头版本是否都能单独渲染 ✅
`Subtraction-H1/H2/H3`（全片）与 `HookTest-H1/H2/H3`（8 秒）都是独立注册的 Composition，`render.py --hook Hx` / `--hooktest` 各自出片。本会话已对三版分别渲染低分辨率静帧，并用 0.25× 渲染了 1 秒冒烟片段（音频 + 视频流都在）确认渲染链路可用；`video_compose` 的 atelier 检查通过（未引用 stock 组件，art direction 已声明）。

### 其他
- 节拍驱动：砸字、闪白、缩放、震屏、删除、点击、故障条都读 `beatmap.ts`；场景源码中没有绝对帧号——所有时间都相对某个 CUE（次级文字用"CUE + 整数拍"，光标的预备移动用"CUE 前若干帧"）。
- 本会话**没有渲染成片**（按要求）；首次本地渲染后建议从头到尾看一遍 86–90s 的静音段和 90s 的高潮衔接。
