# 《洞穴》Art Direction

| 维度 | 设定 |
|---|---|
| Design read | **明暗对照（chiaroscuro）的皮影剧场**：一面被火光照亮的岩壁，所有"世界"都是投在墙上的影子；中段墙变成手机屏幕（火光 → 冷蓝），洞外是全片唯一的纸白暖光。 |
| 规格 | 1080×1920 · 30fps · 2940 帧 = 98.0 秒；主体落在 y 120–1240，字幕带 y≈1262 固定 |
| 配色 | 洞内：近黑 `#050405` + 火核 `#FFF1C9` → 金 `#FFB347` → 余烬 `#FF6A1F`；屏幕段：冰蓝 `#BFEAFF` / `#4FB8FF`；洞外：纸白 `#F6EEDD` + 日金 `#FFD27A`；死亡与嘲笑：血红 `#C83A22` |
| 字体 | Noto Serif SC 900（砸字结论、章节）；Noto Sans SC 700（讲述者字幕）；IBM Plex Mono（极少量注记） |
| 签名装置 | **投影装置（projection rig）**：小纸偶 + 火 + 墙上巨影 + 虚线光路。开头（巨兽 vs 一张纸片）用一次，"觉醒"段的三个追问再用三次（墙上：理所当然 / 背后：一只手）——同一个视觉语法讲同一个道理 |
| 节拍 | 全部动效读 `src/beatmap.ts`（`tools/make_music.py` 生成）：砸字、闪光、震屏、kick 缩放、火光闪烁（flicker = 噪声 + KICK 包络） |
| 反模式 | 不用模板场景/图表卡片、不用实拍与人物照片、不用霓虹赛博、不用逐字打字机 |

## 素材库条目 → 用法（`local/素材库(motion)/data/cards.js`）

| 条目 | 用在哪 |
|---|---|
| `atlas:volumetric-light` · `r3f:volumetric-light-godray` | `lib/Cave.tsx › Rays`：洞口光束、洞外日光、结尾"身后的光" |
| `atlas:silhouette-animation` | 全片剪影体系 `lib/shapes.tsx`（同一形状既是纸偶也是墙上影子） |
| `r3f:shader-fire` · `atlas:fractal-flames` | `Fire`：确定性加色粒子火焰（核心白→金→余烬→烟） |
| `threejs:webgl_shadowmap_pointlight` | 点光源投影几何 → `Rig.tsx › ProjectionLines`（火→纸偶→影子边缘的光路） |
| `atlas:particle-systems` | `Embers`：火星 / 尘埃 |
| `atlas:perlin-noise` | `util.noise1/flicker`：火光闪烁、影子摇晃；岩壁浮雕贴图（numpy 分形噪声 + 法线光照） |
| `atlas:film-grain` | `Post.tsx › Grain` |
| `atlas:halation` | 洞外太阳的高光晕、"看见火"的过曝 |
| `atlas:linear-motion-blur` | `Slam` 落字的模糊衰减、`Whip` 甩镜转场 |
