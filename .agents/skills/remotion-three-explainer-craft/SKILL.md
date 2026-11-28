---
name: remotion-three-explainer-craft
description: 本机 Remotion + @remotion/three 电影级 3D 科普视频制作、本地素材库优先协作铁律与 Three.js WebGL 渲染避坑指南。当用户讨论或精修 Remotion 3D 样片、要求参考本地素材库（local/素材库(motion)）优化画面、制作科学数据/基因序列/城市与自然沙盘一镜到底动画时使用。
---

# Remotion + @remotion/three 电影级 3D 科普精修与协作规范

## 一、协作与素材库优先铁律

1. **先讨论后执行（禁止未经确认先改代码/渲染）**：
   - 用户审片反馈或探讨优化思路时，默认停留在**讨论阶段**，先给 grounded 的方案选项，待用户明确拍板（如“执行吧”）后再改代码、出静帧、渲视频。
2. **先查本地素材库，严禁凭直觉空想方案**：
   - 讨论任何视觉/动效/3D 优化方案前，必须先检索以下现成库，明确列出**可直接复用的源码或资产**：
     - 本地动效与源码图鉴：`local/素材库(motion)/assets/threejs-source/`、`local/素材库(motion)/data/cards.js`
     - 本机已安装 Three.js 官方模块：`remotion-composer/node_modules/three/examples/jsm/`（`objects/Sky.js`、`generators/TerrainGenerator.js`、`generators/ForestGenerator.js`、`generators/city/SkyscraperGenerator.js`、`generators/city/PersonGenerator.js`、`geometries/LoftGeometry.js`、`loaders/PDBLoader.js` 等）
     - 当前项目 `素材/` 目录下的已有贴图、锚定图与开源源码（严禁读取 `归档草稿 ai不用看/`）。
3. **关键帧先行 + 定版即归档**：
   - 正式 300 帧渲染前，先用 `npx remotion still ... --gl=angle` 抽 3–5 张关键时间点静帧自检（用 `read_file` 肉眼核对），修完构图/光影/文字遮挡后再出全片。
   - 定版后，样片目录只保留最新终版 MP4 及其直接依赖源码/音轨脚本，历史版本与旧依赖统一移入项目 `归档草稿 ai不用看/`，同时清理 `remotion-composer/` 临时改动并同步更新项目 `AGENTS.md`。

---

## 二、Three.js WebGL + EffectComposer 实战避坑清单

### 1. 官方 `Sky.js` 接入 HDR `EffectComposer`（消除黑白天空断层）
- **太阳尺度必须用 `450000`**：`Sky.js` 内部用 `sunPosition.y / 450000.0` 计算 `vSunfade`；传单位向量会导致天空发黑，必须用 `new THREE.Vector3().setFromSphericalCoords(450000, phi, theta)`。
- **太阳方位角对齐相机朝向**：相机在 `+Z` 朝 `-Z` 看时，太阳方位角需放在前侧（如 `azimuth = 138°`，即 `-Z/+X` 前右方），才能照亮画面上方的暮光云海与背光山脊；若放在 `0°–80°`（相机背后），前景天空会发灰发暗。
- **避免双重 ToneMapping 过曝**：使用 `EffectComposer` + `OutputPass`（已启用 `ACESFilmicToneMapping`）时，需剥离 `Sky.SkyShader` 片元着色器末尾自带的 `#include <tonemapping_fragment>` 和 `#include <colorspace_fragment>`，并将 `texColor` 乘以约 `0.026–0.032` 校准进线性 HDR 管线。
- **叠加项目星空**：高空可极克制叠加 `night-sky.png`（配合 `smoothstep(0.08, 0.42, direction.y)` 仅在天顶暗部显现）。

### 2. 消灭 3D 沙盘“死黑地平线”
- **禁止不透明死黑大平板**：不要在 `y = -0.14` 铺一块不透明暗色大平面延伸到远景，它会在城市/山脉后方切出一条刺眼的死黑带。
- **正确做法**：
  1. 地面用自定义透明 Shader，按径向距离把 **alpha 平滑衰减到 `0.0`**（在到达地平线前就彻底消隐进天空）；
  2. 城市后方用 `SkyscraperGenerator` 补宽幅远景天际线，森林后方用 `TerrainGenerator` 补远山层峦剪影，再配合与天空地平线线性色对齐的 `THREE.Fog`。
- **`THREE.MathUtils.smoothstep(x, min, max)` 顺序坑**：与 GLSL 不同，Three.js 要求 `min < max`；写反会直接返回 `0` 导致整片远山被压平！反向衰减必须写 `1.0 - THREE.MathUtils.smoothstep(x, low, high)`。

### 3. 官方 WebGPU 生成器无缝转 WebGL（零外部下载）
- `SkyscraperGenerator`、`PersonGenerator` 默认内部创建 `MeshStandardNodeMaterial`（WebGPU），在 `@remotion/three` WebGL 下只需在 `.build()` 前挂入自定义 WebGL `MeshStandardMaterial`（例如 `pGen.material = myWebGLMat; pGen.build([new THREE.Matrix4()]);` 即可提取 `pGen.geometries.walk` 和 `pGen.geometries.stand` 供 `InstancedMesh` 复用）。
- **雕塑级轮廓光材质（防过曝白团）**：用 `onBeforeCompile` 注入柔和 Fresnel 边缘光（`emissiveIntensity <= 0.24`、`rimPower >= 2.4`、`rimStrength <= 0.65`），严格控制在 `UnrealBloomPass` 阈值（`0.96`）之下；深色生物（如黑猩猩）保持真实深棕/炭黑基色 + 暖金轮廓光，在绿色草甸上对比极清晰。
- **`LoftGeometry` 肢体防接缝光圈**：用 `LoftGeometry` 构造连续曲面肢体时，插入躯干的近端设 `capStart: false`，可彻底消除关节处的 Fresnel 亮环。

---

## 三、科普 3D 视觉叙事与节奏基线

1. **科学可视化必须像真结构（如 DNA 序列）**：
   - 表现基因比对时，禁用高低乱跳的“音频频谱灰柱”和“尽头歪倒断柱”；
   - 改用**平行双链糖-磷酸骨架管 + 磷酸球节点 + 等高 `A/T/C/G` 四色分子碱基 + 氢键分子桥与配对圆点 + 3D 投影 `A/T/C/G` 字母**；
   - 差异位点放在**绵延序列的中段**（右侧继续延伸配对链），用不同碱基色块 + 断开氢键 + 清晰 `≠` 与科学标注框直观传达“位点错配”，再从错配裂隙劈开左右世界。
2. **1–2 秒扫描推进“由快变慢”**：
   - 使用陡峭指数刹车曲线（如 `1 - Math.pow(1 - u, 3.8)`：前 0.8s 疾速掠过约 75–78%，后 1.6s 明显减速滑入、让碱基字母逐个可读并稳稳刹停）；
   - 随行角色的步频与计数递增同步绑定该位移曲线（物理弧长驱动 `walkPhase`），快走步频快、刹停自然站定。
3. **跨景连续追踪与稳态视觉卫生**：
   - 空间从“上下对照”翻转为“左右两个世界”时，让 3D 主角角色（及 3D 投影跟随标签）全程走到各自世界，并在落地后由**个体演化为群体**（如广场人群 + 森林族群），随后平滑交接给底部安全区标题（避免双重标签叠加）；
   - 中轴分界线仅在撕裂瞬间给一次能量高光，世界展开后彻底关闭 `Math.sin` 高频闪烁与中心强点光源，收束为沉稳暗红细线。
