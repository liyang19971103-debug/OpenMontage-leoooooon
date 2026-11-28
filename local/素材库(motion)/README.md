# 视觉图鉴

本地图鉴按用途分为「视频风格」和「动效手法」，收录 LetzAI Atlas 的 504 条技法，以及 MotionGit 的 181 个模板和 1 个展示项目。MotionGit 的 183 个画幅 Demo 入口独立保留在对应卡片的「更多」。

## 打开方式

用 Chrome 等浏览器双击 `index.html` 即可离线翻看。原站链接需要联网。如果浏览器限制本地网页访问剪贴板，可在终端运行：

```sh
cd '/Users/syq/Desktop/账号/visual-atlas' && python3 -m http.server 8765 --bind 127.0.0.1
```

然后打开 [本地网页](http://127.0.0.1:8765/)。

## 内容与许可

- [LetzAI Atlas 目录与公开接口](https://atlas.letz.ai/agents) 提供技法名称、年代和条目编号。原站英文提示词保存在数据中供查证。中文名称和关键词是整理后的检索词。
- [LetzAI Atlas 图像出处](https://atlas.letz.ai/sources) 逐项记录素材权利。离线媒体取自标有公有领域或明确开放许可的来源。作者、许可和素材原页写在对应卡片的「更多」。部分图片做了等比缩放和 WebP 转换，部分原 GIF 转成静音短视频。
- [MotionGit 模板合集](https://motiontemplates.github.io/all/) 的原 Demo 分别由作者发布。该合集没有统一的素材许可，因此本地图鉴保存原 Demo 入口。经过许可的「纸白时基」素材作为改编参考，作者 @nxxxxxx，许可要求保留来源说明。其余图鉴绘制的示意仅演示某个动作，可以对照原站完整效果。 [纸白时基来源](https://motiongit.com/@nxxxxxx/two-clocks)
- 「原始动态示范」来自条目附带的开放素材。「自制动作示意」为教学式 Canvas 动画。离线未取得画面时，卡片会说明原因并保留出处。缺本地画面的逐条清单见[覆盖清单](媒体覆盖.md)。

## 外站参考

外站样品与原模板 Demo 分开标记。MotionGit 的「同类风格参考」只展示注释指出的一项视觉特点，原片可从卡面「原模板 Demo」打开。LetzAI 的「第三方技法示例／动画」来自其他有明确许可的来源。署名和授权放在卡片「更多」及[媒体覆盖](媒体覆盖.md)。补充的图片已转换为 WebP，短动画转换为本地静音 MP4。

## 文件与新增条目

- `index.html`、`styles.css`、`app.js` 管页面、搜索、复制和播放。
- `data/cards.js` 里每条一行。新增时复制一条，更新唯一 `key`、原站 `id`、名字、用途 `kind`、大组 `group` 和可筛选的 `category`。
- `keywords` 用中文短词分组。风格卡可以用年代感、色调、媒介、质感，动效卡用怎么动、节奏、视觉重点。英文标准名保存在 `english`，原站提示词保存在 `sourcePrompt`，供查证。
- 图片、视频放 `assets/`，写相对路径及许可。Canvas 动画函数放 `animations/`，通过 `media.demo` 引用。缺样品时用 `media: {"type":"none","reason":"原因"}`，保留原站入口。
