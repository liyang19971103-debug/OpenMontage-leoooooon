# 天问二号小行星采样（tianwen2-sampling）

## 项目现状（2026-12-05）
- 选题：2026-12-05 天问二号在小行星 2016HO3 首次触地采样成功。抖音竖屏，约 48 秒，蹭当日热点与官方流量。
- 已定：钩子（方案 A，0–6 秒）、正文结构、逐句时长、事实核实。见 [`script.md`](script.md)。
- 进行中：官方实拍素材查找，由用户本地 AI 执行，任务说明见 [`FOOTAGE_REQUEST.md`](FOOTAGE_REQUEST.md)，结果提交到本目录 `footage/`。
- 待定：钩子尺寸用「三十米左右」（推荐）还是「二十八米」；30.3–34.0 秒用实拍还是动画（取决于素材结果）。

## 文件
| 文件 | 内容 |
|---|---|
| `script.md` | 定稿钩子 + 正文逐句时间轴 + 画面 + 核实记录 + 来源 |
| `FOOTAGE_REQUEST.md` | 给本地 AI 的找素材任务、导出规格、清单格式、提交方式 |
| `footage/` | 素材与 `manifest.md`（由本地 AI 提交） |

## 风格样帧（v1，2026-12-05）
`snapshots/style1_opening.png`、`style2_sync.png`、`style3_readouts.png`。源码：`index.tsx` / `Root.tsx` / `src/`（Remotion + @remotion/three，程序化小行星，探测器为占位模型）。

渲染一张静帧（先 `cd remotion-composer && npm install`，本目录 `node_modules` 软链到那里）：
```
cd projects/tianwen2-sampling
ln -sfn ../../remotion-composer/node_modules node_modules
./node_modules/.bin/remotion still index.tsx F1Opening snapshots/x.png --frame=90 --gl=swangle
```
