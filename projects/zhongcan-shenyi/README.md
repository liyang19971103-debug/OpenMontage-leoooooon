# 《中餐申遗：申的不是一道菜》— 竖屏 1080×1920 · 30fps · 72 秒 · Remotion Atelier

热点：2026-12-01，「中餐——中国人关于食物烹饪及享用的知识和实践」在厦门第 21 届非遗大会上列入人类非遗代表作名录，中国人类非遗总数 46 项、世界第一。
无旁白、字幕叙事；全片动效锁在配乐节拍上（120 BPM，每拍 15 帧）。策划、剧本、分镜、对拍表见 **[art-direction.md](art-direction.md)**。

渲染所需的一切都在本目录（代码 + `public/`：配乐混音、实拍片段、生图、字体子集、马赛克、颗粒）。渲染时**不需要网络、不需要 API Key**。

## 在你本地渲染

前提：Node ≥ 22、Python 3、ffmpeg；`remotion-composer/node_modules` 已装好（`cd remotion-composer && npm install`，一次即可）。

### 方式 A — OpenMontage 工具（推荐）
```bash
python projects/zhongcan-shenyi/render.py --draft
```
```bash
python projects/zhongcan-shenyi/render.py
```
成片：`projects/zhongcan-shenyi/renders/final.mp4`。**预期时长 72.0 秒（2160 帧）、1080×1920、30fps、带音轨**；如果时长或尺寸不对，立刻停下检查是否渲错了项目。8 GB 内存的机器加 `--concurrency 2`。

### 方式 B — Remotion CLI
```bash
bash projects/zhongcan-shenyi/stage.sh
```
```bash
cd remotion-composer && npx remotion render projects/zhongcan-shenyi/index.tsx ZhongcanShenyi ../projects/zhongcan-shenyi/renders/final.mp4 --public-dir=../projects/zhongcan-shenyi/public --crf=18 --concurrency=4 --timeout=120000
```
预览/微调（Studio）：先 `stage.sh`，再
```bash
cd remotion-composer && npx remotion studio projects/zhongcan-shenyi/index.tsx --public-dir=../projects/zhongcan-shenyi/public
```

### 封面（已渲好在 `covers/`，说明见 release.md）
竖版 3:4 `Cover3x4A/B.png`（1080×1440）、横版 4:3 `Cover4x3A/B.png`（1440×1080）。改字后重出（Still id 同文件名）：
```bash
cd remotion-composer && npx remotion still projects/zhongcan-shenyi/index.tsx Cover3x4A ../projects/zhongcan-shenyi/covers/Cover3x4A.png --public-dir=../projects/zhongcan-shenyi/public
```

## 文件
- `timeline.ts` — 唯一时钟：`B(n)` 拍号→帧、各段落区间、配色
- `beatmap.ts` — 由配乐生成的逐帧鼓点/高频/能量包络（镜头脉冲、呼吸都读它）
- `subs.ts` — 字幕轨（按拍号）；`Composition.tsx` — 总装、震屏、字幕、颗粒、暗角
- `scenes/act1.tsx` 钩子→不是一道菜→申报名称→怎么做/何时吃/和谁吃→七字→82 子项
- `scenes/act2.tsx` 地球航线→海外排队→全球四宫格→46 项世界第一
- `scenes/act3.tsx` 谁是传承人→照片堆叠→马赛克拉远→14 亿→包括你→一桌饭→点赞关注评论
- `ui.tsx` — 金字（带光带扫过）、朱印、笔触遮罩揭示、粒子、调色、颗粒
- `Cover.tsx` — 封面；`fonts.ts`/`fontManifest.ts` — 离线 OFL 字体（马善政毛笔楷 / 思源宋体 / 思源黑体 / Cormorant）
- `tools/` — 全部可复现脚本：`gen_music.py`（配乐）、`gen_sfx.py`（音效）、`gen_images.py`（Seedream 生图，含提示词）、`analyze.py`（节拍分析）、`build_audio.py`（混音 + beatmap）、`build_media.py`（裁竖屏片段/图片/纸纹/颗粒/地球点阵）、`build_mosaic.py`（14 亿马赛克）、`build_fonts.py`（字体子集）、`stills.mjs`（低清静帧自检）
- `artifacts/` — 剧本、分镜、决策记录、素材来源

改了配乐或音效位置：`python projects/zhongcan-shenyi/tools/build_audio.py`（需 `assets/` 下的原始音频，未入库，可用 tools 脚本重新生成）。改了屏幕文字：`python projects/zhongcan-shenyi/tools/build_fonts.py <fontsource 解包目录>`。
