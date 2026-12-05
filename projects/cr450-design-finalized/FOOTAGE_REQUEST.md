# CR450 素材需求（给本地 AI 的任务说明）

## 项目现状（2026-12-05）
- 选题：世界最快高铁 CR450 完成设计定型。抖音竖屏 1080×1920，约 63 秒，OpenMontage 流程。
- 已完成：idea → script → scene_plan 已审批。assets 阶段的样片已通过：sc01 开场 LED 屏、sc04 三车竞速 3D、sc06 车头气流 3D。
- 样片和截图见 `snapshots/v2/`（`motion_preview_r4.mp4`）。美术规范见 `art-direction.md`。
- 旁白已生成（豆包 3.0 · 温暖阿虎），在 `assets/audio/vo/`。
- **缺的只有官方实拍素材**，用在 sc02 / sc03 / sc10 / sc12 / sc14，sc01 的背景也要用。

## 要的镜头（每类 2～3 个候选，每段比要求时长前后各多留 1 秒）
| 类别 | 用途 | 内容 | 时长 |
|---|---|---|---|
| A | sc02 | CR450 高速驶过，斜向 / 对角线构图 | ≥4s |
| B | sc03 | 车头正面或前方 3/4 角度，缓慢推近或静止特写 | ≥5s |
| C | sc10 | 侧面行驶，车从画面左往右开，跟拍或固定机位 | ≥4s |
| D | sc12、sc01 背景 | 车厢内景（有车内速度显示屏最好）或站台停靠 | ≥5s |
| E | sc14 | 大远景、低地平线（田野 / 高架桥 / 山间），列车驶过 | ≥4s |

## 来源要求
- 只用官方或权威媒体发布的视频：央视新闻 / CCTV、新华社、人民日报、国铁集团、中国中车。
- 不要自媒体搬运、AI 生成或粉丝剪辑。
- 必须是 CR450（AF / BF 都可以），不能拿复兴号 CR400 冒充，拿不准就跳过。
- 画面尽量没有台标、角标、大字幕；避不开的要在清单里写明位置。

## 导出
```
ffmpeg -ss 开始 -to 结束 -i 源文件 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -an -movflags +faststart A1.mp4
ffmpeg -i A1.mp4 -vf "fps=2,scale=320:-2,tile=4x3" -frames:v 1 A1_sheet.jpg
```
- 命名为 A1.mp4、A2.mp4、B1.mp4……；保持原分辨率，不裁剪，不加效果，不要声音。
- 单个文件小于 90MB，超过就把 crf 改成 22。

## 清单 `footage/manifest.md`
每个片段一行：文件名 | 类别 | 时长 | 分辨率 | 一句话描述画面 | 来源机构 | 原视频标题 | 原视频链接 | 原视频中的起止时间 | 台标 / 字幕位置

## 放哪里、怎么提交
- 所有 mp4、jpg 和 manifest.md 放在 `projects/cr450-design-finalized/footage/`。
- `projects/` 目录被 .gitignore 忽略了，提交时要用 `git add -f`。
- 推送到分支 `claude/great-faraday-ujlqft`。push 前先 `git pull`；不要 force push，不要推到 main。
