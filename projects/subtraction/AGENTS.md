# 《减法》单期总账（Single Source of Truth）

> 新开对话先读本文件，再读 `README.md`。本文件与 `README.md` / `decision_log.json` / `art-direction.md` 冲突时，以本文件为准，并修正另外几份。
> 最后更新：2026-11-29 · 阶段性收尾（milestone-wrapup）

## 0. 一句话
竖屏 121 秒纯代码短片：两个人做一模一样的事，多一个念头，一个快烧了，一个很轻松——如果你是 A：你的人生存储已满，满的是附着在生活上的东西；做减法，删掉缓存、删掉"工作=价值"的绑定、删掉"我应该成为的样子"，剩下的是生活本身。**减的是执着，不是生活。**

## 1. 当前定稿（已确认）
| 项 | 定稿 | 位置 |
|---|---|---|
| 版本 | **v3**，分支 `claude/funny-hypatia-kq1ueb`，成片对应提交 `6b3923b`（之后的提交只改封面和文档） | — |
| 规格 | 1080×1920 · 30fps · 3630 帧 = **121.0 秒** | `src/timeline.ts` |
| 引擎 | Remotion · atelier 手写合成（不用 stock 场景） | `index.tsx` / `Root.tsx` / `Composition.tsx` |
| 默认开头 | **H1 v3 四拍**（0–5s）：两个人做一模一样的事 → 加一个念头 → 对比拍 100% VS 12% → 如果，你是 A——（化为"存储已满"警报） | `src/hooks/Hooks.tsx`、`src/subs.ts` |
| 叙事文字 | 讲述者字幕轨：固定位置、一次一句、≤14 字、一个关键词上色、句末断在悬念；大字只留 7 处结论 | `src/subs.ts`、`src/lib/Type.tsx › NarratorLine` |
| 旁白 | **无**（静音可看懂） | `decision_log` d-006 |
| 配乐 | 原创程序化·电影感 v3（太鼓/弦乐/braam/钢琴/次低音），**同时是全片时钟**；开头 5 秒为 hook time，正片按 v2 时间编写、整体 `BODY_SHIFT = 30` 帧 | `tools/make_music.py` → `public/music.mp3` + `src/beatmap.ts` |
| 原典 | 2 处：《道德经》四十八章"为学日益，为道日损"、慧能"何期自性，本自具足" | — |
| 封面 | 海报式三层：＋→－ 主图（竖笔已脱落碎裂，原位虚线）+「只差一个念头」+「100% vs 12%」；四个尺寸 | `src/Covers.tsx` → `covers/CoverV.png`(9:16) `CoverH.png`(16:9) `Cover43.png`(4:3) `Cover34.png`(3:4) |
| 发布物料 | 标题「两个人做一模一样的事，只差一个念头」；简介 + 7 个话题 + 置顶评论"我先删：比较.log" | 见对话记录；可随时从 `README.md` 重建 |

## 2. 资产清单
| 资产 | 路径 | 入库 |
|---|---|---|
| 全部源码 | `projects/subtraction/{index,Root,Composition}.tsx`、`src/**` | ✅ |
| 配乐 | `public/music.mp3`（入库）；`public/music.wav`、`assets/audio/stems/*.wav`（可重生成） | mp3 ✅ / wav ❌ |
| 节拍表 | `src/beatmap.ts`（自动生成，勿手改） | ✅ |
| 封面 | `covers/*.png` | ✅ |
| 流程产物 | `artifacts/{script,scene_plan,edit_decisions,decision_log,props}.json`（`tools/build_artifacts.py` 生成并校验） | ✅ |
| 成片 | `renders/final_H1.mp4`（121.04s，43 MiB）、`final_H1_draft.mp4`、`hooktest_H1/H2/H3.mp4` —— **在用户本地**，已验收 | ❌（gitignore） |
| 点子池 | `ideas.md`（含参考视频拆解、新点子《砍柴人》） | ✅ |

## 3. 已取消（不要再用）
- v1 的三个开头作为默认版（存储警报 / 双进度条 / "别再努力了"）——旧 H2/H3 仅作对照组保留在代码里
- v2 开头"然后，把它删掉——"+ 3 秒冻结硬切（悬念与下一场断开）
- 横屏 16:9 **成片**（只做横版封面）
- TTS 旁白
- 慧能"砍柴人"作为本片开头（会破坏"后面共用"和 2 处原典上限）
- v1 封面（UI 碎片过多）、竖笔穿过横笔的＋封面（读成十字架）
- 原始对话记录与参考截图入库（隐私 / 第三方版权）

## 4. 待定
- 开头第一句是否推后到 1.5s——看发布后 **开头 2 秒跳出率**
- 新开头：数字反差（删掉 97%，什么都没少）、闪前（确定删除「我应该成为的样子」吗？）——看 H1 数据再决定
- 新点子《砍柴人》（独立成片）——见 `ideas.md` 第 6 节

## 5. 下一阶段起点
1. 发布 `final_H1.mp4`（竖版封面 `covers/CoverV.png`），发置顶评论。
2. 24–48 小时后收集：5 秒完播率、2 秒跳出率、37s / 73s 再钩子处留存、87–91s 是否掉台阶、评论率与前几十条评论。
3. 按数据进入下一轮（OpenMontage `publish` 之后的迭代）：先调开头字幕节奏，再决定是否做新开头。

## 6. 本期协作约定（用户明确提出）
- 改动方案**先汇总给用户看**，确认后再执行；用户说"自行决定"时自主推进，但关键决策一律写进 `decision_log.json`（同一 category + subject 追加，不改旧条目）。
- 云端会话**不渲染成片**，只出低分辨率静帧和 1–2 秒冒烟片段自检；成片由用户本地 AI 渲染。
- 给本地 AI 的渲染提示词必须包含防错核对：分支名、提交号、项目目录、预期时长，以及"时长不对立刻停下"。
- 默认竖屏 9:16。
- 收尾按 `.agents/skills/milestone-wrapup/SKILL.md` 执行；根目录 `AGENTS.md` 不改。

## 7. 常用命令
见 `README.md`：成片 `python projects/subtraction/render.py`，草稿 `--draft`，开头测试 `--hooktest`，改配乐 `tools/make_music.py`，刷新产物 `tools/build_artifacts.py`，静帧自检 `tools/check.sh`。
