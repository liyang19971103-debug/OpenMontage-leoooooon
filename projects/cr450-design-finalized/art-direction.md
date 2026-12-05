# CR450 · 艺术指导（Art Direction）

> 本文件是本片画面与镜头的唯一标准。任何镜头、字体、颜色、运动不符合这里的规则，一律返工。
> 依据：`skills/meta/taste-direction.md`、`skills/meta/bespoke-composition.md`、`.agents/skills/shortform-hook-cover`。

## 1. 设计判断（Design Read）

**"图纸上的速度"。** 这不是一条"科技炫酷"片，是一条讲"工程怎么解决问题"的片。
观众要感到的是：**精确、克制、可信，然后在三个瞬间被击中**（486 砸进来、天花板被撞碎、屏幕跳到 400）。

一句话检验：把标题换成别的车、别的产品，这条片子还成立吗？如果成立，说明画面不够专属，返工。

| 刻度 | 值 | 含义 |
|---|---|---|
| visual_variance | 5 | 三个画面家族，每个家族内部语法统一 |
| motion_intensity | 6 | 平时克制、精确；只在 3 个冲击点爆发 |
| information_density | 3 | 一帧一个意思；屏幕上永远只有一个视觉焦点 |

## 2. 签名装置（Signature Device）——必须稀缺

**车厢 LED 速度屏。** 只出现在两拍：开头 sc01（350）与结尾 sc13（跳到 400）。
其余镜头**禁止**使用 LED 点阵字或任何"屏幕"元素。它的分量来自只出现两次。

## 3. 三个画面家族（每个家族的语法不同）

### A. 官方实拍（真实感的锚）
- 只用素材本身的镜头运动；最多叠加 ≤4% 的缓慢推近，**禁止对视频做 Ken Burns**。
- 统一调色：轻微冷调、压高光、暗部微提，所有素材统一一个颗粒度，消除"拼凑感"。
- 画面上最多 1 层图形 + 字幕。车头永远不被文字遮挡。
- 16:9 → 9:16 中心裁切，裁切框必须完整包含车头。

### B. 工程蓝图 3D（原理段）
- 参考：素材库「BP-01 · 杯壁里的三层（蓝图剖面）」「工程蓝图 · 产品拆解」。
- 深蓝图纸底 + 极细网格；结构线冷白，两级线宽（轮廓 2.5px / 细节 1px）；**不用发光泛滥的霓虹线框**。
- 镜头语言：**长焦 / 正交感**（等效 85–135mm），像在看图纸，不像游戏镜头。每个镜头只做**一个**有动机的运动。
- 标注：引线 + 尺寸线 + 等宽数字（IBM Plex Mono），像工程图的标注，而不是"大数字弹出"。
- 信号红只用于"问题"（气墙、紊流）；问题被解决后，红色退场、回到冷白。

### C. 平面数据场（天花板、地图、三步）
- 瑞士版式：左对齐、严格网格、大面积留白；无阴影、无渐变、无 3D。
- 数字：IBM Plex Mono；标题：Noto Sans SC Black。
- 运动：元素沿网格方向进入，像被"排版"上去，而不是飞进来。

## 4. 色彩（严格）

| 名称 | Hex | 用途 |
|---|---|---|
| 图纸夜蓝 | `#0B1626` | B/C 家族底色 |
| 网格蓝 | `#1B2C44` | 网格、次要线 |
| 冷白 | `#EAF1F8` | 主体线、正文、数字 |
| 钢灰 | `#7F90A6` | 复兴号/对比对象、次要信息 |
| 信号红 | `#E5432D` | **只用于**：486、天花板、气墙/紊流。全片出现不超过 4 次 |
| LED 琥珀 | `#FFB547` | **只用于**签名装置（速度屏） |

禁止：紫色/青色渐变、霓虹发光、通用"科技蓝"光效、彩色国旗大面积使用（国旗只做 24px 小标）。

## 5. 字体

| 角色 | 字体 | 规则 |
|---|---|---|
| 钩子/标题 | Noto Sans SC Black | 字距 -2%，最多两行 |
| 字幕 | Noto Sans SC Bold 58px | 无底框，2px 深色描边 + 柔和投影；y 1340–1560；每行 ≤14 字 |
| 数字/标注 | IBM Plex Mono Medium | 工程标注感 |
| LED | 自绘 5×7 点阵 | 只在签名装置里 |

**字幕与画面文字二选一**：同一句话不能同时以字幕和画面大字出现。钩子 sc01 用画面大字，当拍不出字幕。

## 6. 运动与节奏

- 三种缓动，各司其职：
  - 数据家族：`expo.out`（排版落位，干脆）
  - 蓝图家族：`sine.inOut`（机械、平稳、可信）
  - 冲击点：硬切 + `back.out(1.8)` 回弹 + 2 帧震屏（全片只用 3 次）
- 剪辑节奏：平均 2.5–4 秒一个镜头；文字停留 ≥1.2 秒。
- 转场：默认硬切。只有两处特殊转场——sc03→sc04 的"空气线"、sc10 的"线框溶解成实拍"。**不允许同一种转场重复出现。**

## 7. 逐镜头差异清单（scene_distinctness inventory）

| 镜头 | 主视觉主体 | 首帧 | 构图 | 景别 | 运动 | 家族 |
|---|---|---|---|---|---|---|
| sc01 | 车厢速度屏 350 + 486 砸入 | 屏幕 + 钩子大字已在屏 | 居中 | 特写 | 缓推 | 签名 |
| sc02 | 真车高速驶过 | 车头入画 | 对角线 | 中全景 | 素材跟拍 | A |
| sc03 | 车头正面 + "设计定型"印章 | 车头正面 | 居中对称 | 特写 | 素材推近 | A |
| sc04 | 速度轴 + 红色天花板带 | 空白网格上一条横轴 | 左对齐瑞士版式 | 全景 | 静止→刻度生长 | C |
| sc05 | 车头前方的空气（粒子气墙） | 黑蓝空间中的粒子 | 车头位于左三分线 | 中景 | 缓慢环绕 30° | B |
| sc06 | 车体**横截面**对比（迎风面积） | 两个截面轮廓重叠 | 居中正交 | 中景 | 静止，截面形变 | B |
| sc07 | 车底转向架挡板 + 流线 | 车底仰视 | 低机位 | 近景 | 下潜→拉出 3/4 | B |
| sc08 | 车体材料分层（爆炸图） | 完整车段 | 3/4 视角 | 中景 | 分层展开 | B |
| sc09 | 牵引电机（外层退去露出） | 转向架外观 | 构图上移 | 大特写 | 推进 | B |
| sc10 | 真车（线框溶解成实拍） | 线框整车 | 与实拍同角度 | 全景 | 加速 + 溶解 | B→A |
| sc11 | 地图上的两条线 | 一个起点 | 俯视 | 大全景 | 静止，线生长 | C |
| sc12 | 四格清单（站台为底） | 第一格已打勾 | 左对齐 | 中景 | 静止 | C |
| sc13 | 车厢速度屏 350→400 | 同 sc01 构图（呼应） | 居中 | 特写 | 缓推 + 数字跳变 | 签名 |
| sc14 | 列车大远景 + 互动问题 | 空旷远景 | 低地平线 | 大远景 | 素材原运动 | A |

**检查结论**：14 个镜头没有两个共享同一主视觉；签名装置只出现在 sc01、sc13 两拍。

## 8. 素材库参考映射（只借做法，不搬外观）

| 镜头 | 参考条目 | 借什么 |
|---|---|---|
| sc01/sc13 | 火水「数字递增后停留」；Atlas「针式打印」 | 数字滚动后停留的节奏；点阵字形 |
| sc04 | Three.js `physics_ammo_break`（本地源码，MIT） | 天花板碎裂的物理（压成 2D 碎片） |
| sc05 | Three.js `webgl_points_waves`（本地源码） | 粒子场的写法 |
| sc06–09 | Three.js `webgl_lines_fat_wireframe`、`webgl_postprocessing_outline`（本地源码）；MotionGit「BP-01 蓝图剖面」 | 两级线宽、轮廓线；蓝图标注版式 |
| sc07 | Atlas「光流向量」「长曝光轨」 | 流线由乱变顺的画法 |
| sc09 | 火水「外层退去，内部显露」 | 先外观→外壳淡出→构图上移露出内部 |
| sc10 | Atlas「变速剪辑」；Three.js `webgpu_postprocessing_motion_blur` | 加速与运动模糊 |
| sc12 | 火水「任务框逐项勾选」 | 已完成项保留、逐项推进 |

MotionGit 模板无统一许可：只借鉴做法，代码全部重写。

## 9. 交付前审美关卡

1. **静帧样片关**：每个家族先做 1 张样片（sc01、sc06、sc04），用户确认质感后才批量做。
2. **逐镜头静帧关**（assets 阶段）：14 张静帧全部过审。
3. **成片审查**：distinctness review——这条片子能不能是别的车的？有没有重复的镜头语言？任何一条"是"，返工。

## 10. v2 修订（样片第 1 轮被否："像 PPT"）——以本节为准

问题诊断：平面矢量 + 无光影无材质 + 图表式排版 = 演示文稿观感。
修订规则（覆盖 §3B、§3C 中与之冲突的条款）：
- **全片统一"暗棚"摄影语言**：深色摄影棚 + 体积感背光 + 高光反射地面 + ACES 色调映射 + 轻 bloom + 统一胶片颗粒/暗角（`src/three/Studio.tsx`）。
- **数据也要是实物**：数字不画成图表，做成有材质、有灯光的物体（sc04：金属柱 + 红色玻璃天花板，CR450 撞碎玻璃）。
- **原理段用真实 3D 体**：车体是有车漆材质的实体，剖切面像工程剖视（sc06：剖开的车厢 + 被削去的 20cm 半透明层 + 引线标注）。
- **签名装置放回场景里**：速度屏是车厢门上方真实存在的那块屏，不再是独立 UI 卡片（sc01/sc13）。车厢底板在官方素材到位后替换为实拍。
- 镜头：长焦（fov 15–17）、低机位或俯角、每镜一个缓慢运动；标注用 HTML 叠加，位置由 3D 投影算出，永远贴着实物。

## 11. 字体层级与红色（样片第 3 轮）——以本节为准，覆盖 §4 红色与 §5 字体

**红色**：信号红改为绯红 `#E0102F`（发光/边缘 `#FF3550`）。原 `#E5432D` 偏橙，在夜蓝底上发粉。
3D 中红色材质 `toneMapped: false` 并压低环境反射，避免 ACES 色调映射和白色高光把它洗成粉色。用法不变：486、天花板、气墙/紊流。

**四层字体，各有字形与动效**（`src/type.tsx`）：

| 层 | 角色 | 字体 | 尺寸 | 动效 |
|---|---|---|---|---|
| L1 | 主数字（每镜只有一个焦点） | Inter Tight ExtraLight 200，等宽数字 | 150–220px | 里程表滚动，快速列带运动模糊，最终值精确落位 |
| L2 | 标题 / 钩子 | 思源宋体 Heavy（Noto Serif SC 900）；句中数字用 Inter Tight 300 | 60–80px | 逐行从遮罩下升起（expo.out，行间隔 0.12s）；钩子首帧完整、不动 |
| L3 | 字幕 | 思源黑体 Medium 500，#F2F5F9，字距 0.04em，柔阴影无描边 | 46px | 每句淡入 + 上移 10px（0.2s），淡出 0.12s |
| L4 | 眉题 / 标注 | IBM Plex Mono 500 大写，字距 0.24em，前置细线（问题项用红点）；中文标注思源黑体 400 #A9B6C8 | 21px / 26px | 细线生长后逐字打出 |

规则：宋体只用于标题；黑体只用于字幕和标注；数字永远不用宋体。同一画面里 L1 只有一个。

## 12. v3 revisions (user feedback, sample round 3)

- **sc04 speed comparison: a train race, not bar columns.** Three procedural trains (generic noses, no replicas) drive up a speed ruler painted on the floor, seen from a high rear angle (cam y≈50, fov 24, ruler at 0.2 m per km/h). France (left) and Japan (right) stop at the 320 line. A crimson glass wall rises at 350 ("天花板"). CR450 drives through it, the wall shatters into slow-motion shards, and the train stops at 400. The hero number sits in the empty lane to the right of the CR450 nose. A bottom scrim keeps captions legible over the train bodies.
- **sc06 aerodynamics: the nose, not a cross-section.** A 3/4 long-lens shot of the CR450 nose (`three/Train.tsx`), with the 复兴号 nose and roof as a pale dashed ghost (shorter nose, 20 cm taller) and comet airflow lines sliding over the nose. −20 cm counts up at the roof.
- The floor in top-down 3D shots must be unlit (`MeshBasicMaterial`). A reflective floor picks up the studio environment and turns grey from above.
