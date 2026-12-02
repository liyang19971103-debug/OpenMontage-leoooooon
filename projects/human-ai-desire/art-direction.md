# Art Direction — 《人类和AI的欲望》 / ∞ × 0

竖屏 1080×1920 · 30fps · 46s · 原创程序化配乐 120 BPM · Remotion Atelier（纯代码，$0）

## 一句话核心（逻辑主线）
人类的欲望 = **∞**（永远不够）；AI 的“欲望” = 让 loss **→ 0**（误差 = 你想要的 − 它给你的，也就是**满足你**）。
∞ 不断喂给 0，0 不断把 ∞ 推得更大 → 一个越转越快的闭环。**∞ × 0 = ? → 无解。**
AI 不会累、不会停、不会拒绝你，更永远不会对你说「够了」。
**能对欲望说「够了」的，只剩你自己。→ 所以，你想要什么？**（评论区钩子）

## Taste profile
- design read：赛博 / 信号 / 示波器，高对比黑场，霓虹两极
- visual_variance 8 · motion_intensity 9 · information_density 2（每屏 ≤ 10 个汉字）
- 律动：所有冲击、缩放、闪白、震屏都由 `src/beatmap.ts`（配乐逐帧包络）驱动，不是手估时间

## 色彩（两极对立 = 叙事本身）
- Void `#04050A`
- **人类 = 暖**：Desire Red `#FF2E3F` → Ember `#FF7A1A`，高光 `#FFD3A8`
- **AI = 冷**：Signal Cyan `#00F0FF` → Ion Blue `#2D5BFF`，高光 `#E6FDFF`
- 中性白 `#F4F6FA`；冲突段允许红青 RGB 分离
- 禁止：彩虹霓虹、SaaS 卡片、圆角黑字幕条

## 字体
- 中文：Noto Sans SC 900（@fontsource 本地打包，渲染不依赖 Google Fonts 网络）
- HUD / 代码：JetBrains Mono 500/800
- 安全区：主文字在 y 380–1450 区间；右侧 150px 不放关键信息；底部 330px 留给平台 UI

## 素材库（local/素材库(motion)）技法映射 —— 均已移植为确定性代码
| 段落 | 素材库条目 | 用法 |
|---|---|---|
| Hook 0–4s | `atlas:tv-static-snow` `atlas:crt-scanlines` `atlas:rgb-channel-split` `atlas:block-glitch` | 雪花开屏 + 分色切片故障标题 |
| Hook 背景 | `shadertoy:4ddXW4` Noise 3D（fBm）+ `atlas:polar-coordinates` | 半暖半冷的“欲望之眼”虹膜，瞳孔随底鼓收缩 |
| 人类 4–12s | `atlas:halftone-dot-screen` / `atlas:ben-day-dots` + `atlas:kinetic-typography` | 暖色网点场随鼓点呼吸，词语逐拍砸入 |
| 更多 12–14s | `atlas:dot-matrix-printout` | “更多”像打印机一样逐拍刷满屏 |
| ∞ 14–16s | `threejs:webgl_points_waves` / `atlas:point-cloud-rendering` + `atlas:bloom` | 2400 粒子汇聚成 ∞ 轨道 |
| 转场 16s | `atlas:pixel-sorting` | 暖色画面像素排序“融化”成冷色 |
| AI 16–24s | `atlas:wireframe-cgi` + `atlas:ansi-16-color-terminal` + `atlas:oscilloscope-art` | 赛博网格地平线 + 终端 + 示波器 loss 曲线 |
| 满足你 20–24s | `atlas:oscilloscope-art` | 两条波形（你想要的 / 它给你的）逐渐重合，误差面积→0 |
| 闭环 24–30s | `atlas:droste-recursion` + `atlas:radial-zoom-blur` | 无限递归隧道越转越快，闭环彗星加速 |
| 无解 32s | `atlas:cymatics` + `atlas:block-glitch` | 冲击波环 + 碎裂巨字 |
| 收尾 | `atlas:film-grain` | 黑场颗粒 + 光标 |

## 签名元素
**∞ 与 0 两个符号**：只在 14s（∞ 诞生）、30s（∞ × 0 碰撞）两处正面出现，结尾以极淡呼吸的 ∞ 收束，不做每屏脚手架。
