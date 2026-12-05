# 《白天不属于你》— 9:16 · 76 s · Remotion atelier

状态：**可渲染**。旁白（豆包 3.0 · 深夜播客，22 句）、原创配乐、音效已经混进 `public/mix.mp3`，画面素材在 `public/img/`。
渲染不需要任何 API key。

## 在你的电脑上渲染（仓库根目录）

```bash
cd remotion-composer && npm install && cd ..
```
```bash
python projects/night-is-mine/render.py
```
输出 `projects/night-is-mine/renders/final.mp4`（1080×1920，30 fps，76.0 s，crf 18）。
先看一版半分辨率：`python projects/night-is-mine/render.py --draft`。

封面（单独设计，不是截帧）：
```bash
cd remotion-composer && npx remotion still ../projects/night-is-mine/index.tsx Cover ../projects/night-is-mine/renders/cover.png --public-dir=../projects/night-is-mine/public
```
（`render.py` 会把源码复制到 `remotion-composer/projects/night-is-mine/`；如果直接跑上面的 still 命令前没跑过 render.py，先执行 `bash projects/night-is-mine/tools/stage.sh`，再把路径换成 `projects/night-is-mine/index.tsx`。）

预览：`bash projects/night-is-mine/tools/stage.sh && cd remotion-composer && npx remotion studio projects/night-is-mine/index.tsx --public-dir=../projects/night-is-mine/public`

## 重新生成（一般不需要）
| 步骤 | 命令 | 需要 |
|---|---|---|
| 旁白 | `python projects/night-is-mine/audio/make_vo.py --force` → `audio/post_vo.py` → `audio/build_timeline.py` | 豆包 3.0 key |
| 配乐 + 混音 + beatmap | `python projects/night-is-mine/music/synth_music.py`，再 `ffmpeg -i public/mix.wav -b:a 256k public/mix.mp3` | numpy / scipy / soundfile |
| 画面素材 | `python projects/night-is-mine/tools/gen_images.py` | fal.ai key |
| 流水线记录 | `python projects/night-is-mine/tools/build_artifacts.py` | jsonschema |

## 文件
- `timeline.json`：**唯一时间源**（90 BPM，1 拍 = 20 帧；每句旁白的起止帧、逐字时间戳、所有 CUE）。
- `music/synth_music.py`：读 timeline 合成配乐 + 音效 + 旁白混音（旁白下自动压低 8 dB），并写 `lib/beatmap.gen.ts`（KICK/SNARE/TICK/HIT 逐帧包络，画面的所有脉冲都读它）。
- `Composition.tsx`：8 个场景按 CUE 切换；`scenes/City3D.tsx`（Three.js 窗城）、`scenes/Dial.tsx`（24 小时账本表盘）；`lib/type.tsx`（逐字跟读的字效）；`lib/core.tsx`（调色、颗粒、光晕、粒子）。
- `art-direction.md`、`artifacts/`（script / scene_plan / asset_manifest / edit_decisions / decision_log，已按 schemas 校验）、`publish.md`（标题、简介、话题、置顶评论）。
