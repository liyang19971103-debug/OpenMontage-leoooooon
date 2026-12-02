# 《人类和AI的欲望》 · ∞ × 0 — 竖屏 46s · Remotion Atelier（纯代码）

## 片子在讲什么（逻辑链）
1. **Hook**：AI 有欲望吗？——先看看人类的。
2. **人类 = ∞**：想要 钱 / 被爱 / 被看见 / 赢 / 更快 / 永远年轻 / 全部 → 更多更多更多 → 人类的欲望 = ∞，永远不够。
3. **AI = 0**：它只有一个欲望 `minimize(loss)`，loss → 0；loss = 你想要的 − 它给你的 → 它存在的唯一目标：**满足你**。
4. **闭环**：你想要 → AI 给你 → 你想要更多 → AI 更强，越转越快。
5. **高潮**：∞ × 0 = ? →（静音一拍）→ **无解**。它不会累 / 不会停 / 不会拒绝你 / 也永远不会对你说——
6. **反转**：（全静音）「够了」 → 能对欲望说「够了」的，只剩你自己。→ **你，想要什么？**（评论区钩子）

## 渲染（在你本地）
```bash
cd remotion-composer && npm install      # 新增了 @fontsource/noto-sans-sc、@fontsource/jetbrains-mono（字体本地打包，不走 Google Fonts）
cd ..
python projects/human-ai-desire/render.py --draft   # 540x960 快速预览
python projects/human-ai-desire/render.py           # 成片 1080x1920 → projects/human-ai-desire/renders/final.mp4
```
预览/微调：把项目复制进 composer 后用 Studio：
```bash
python -c "from pathlib import Path; from tools.video.video_compose import VideoCompose as V; V()._stage_atelier_project(Path('projects/human-ai-desire/index.tsx').resolve(), Path('remotion-composer').resolve())"
cd remotion-composer && npx remotion studio projects/human-ai-desire/index.tsx
```

## 结构
- `tools/make_music.py` — 原创程序化配乐（120 BPM，A 小调，hook→groove→breakdown→build→drop→silence→outro），同时导出 `src/beatmap.ts`（逐帧 kick/snare/hat/bass/energy 包络 + 事件帧）。**改配乐后重新运行它**，画面会自动跟着新鼓点走。
- `src/timeline.ts` — 场景区间、文案、配色（与配乐同一节拍网格：15 帧/拍）。
- `src/scenes/S01…S11` — 12 个手写场景；`src/lib/` — Shader 宿主、粒子场、故障字、后期层。
- `art-direction.md` — 视觉方向 + 素材库技法映射表。
- `artifacts/` — script / scene_plan / decision_log / edit_decisions / props。

## 封面（16:9 · 4:3 · 3:4）
成品：`covers/cover_16x9.png`（1920×1080）、`covers/cover_4x3.png`（1440×1080）、`covers/cover_3x4.png`（1080×1440）。源码 `src/Cover.tsx`（Still id：`CoverLandscape` / `Cover4x3` / `Cover3x4`），改字后重新出图（换 id 和文件名即可）：
```bash
cd remotion-composer && npx remotion still projects/human-ai-desire/index.tsx CoverLandscape ../projects/human-ai-desire/covers/cover_16x9.png --public-dir=../projects/human-ai-desire/public
```
（先按上面 Studio 那段把项目同步进 composer。）
