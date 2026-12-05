# 发给本地 AI 的渲染提示词

在 OpenMontage 仓库里渲染一个已经做好的竖屏视频，不要改任何创意内容。

1. 拉代码：`git fetch origin claude/blissful-gauss-soexxf && git checkout claude/blissful-gauss-soexxf && git pull`
2. 项目在 `projects/btc-quantum-crash/`（1080×1920，30fps，71.5 秒，Remotion atelier）。旁白、音乐、音效、素材、字体和 props 都已在仓库里，**不需要**重新生成 TTS、图片或音乐，也不要运行 tts_all.py / synth_music.py。
3. 确认依赖：`cd remotion-composer && npm install && cd ..`（Node ≥ 22，需要 ffmpeg）。
4. 先出半分辨率草稿检查：`local/run python projects/btc-quantum-crash/render.py --draft`（没有 local/run 就直接用 `python`），输出 `projects/btc-quantum-crash/renders/draft.mp4`。
5. 草稿正常就渲染成片：`local/run python projects/btc-quantum-crash/render.py --concurrency 4`，输出 `projects/btc-quantum-crash/renders/final.mp4`。脚本最后会把响度统一到 −14 LUFS。
6. 验收：用 ffprobe 确认 1080×1920、30fps、时长约 71.5 秒、有音轨。在 0.5s、6.3s、10.7s、19s、24s、37s、50s、58s、63s、68s 各抽一帧看画面，确认文字没有缺字或方块、视频素材有画面、字幕在画面中下部。再听一遍开头 7 秒和 34–39 秒，确认人声清楚，音乐和音效卡在字上。
7. 出封面：`ffmpeg -ss 6.33 -i projects/btc-quantum-crash/renders/final.mp4 -frames:v 1 projects/btc-quantum-crash/covers/cover.jpg`
8. 如果报错：
   - Chrome 启动失败：加 `--browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
   - 内存不足或卡帧：把 `--concurrency` 降到 2
   - 超时：加 `--timeout-min 360`
   只修环境问题，不要改 scenes/、lib/、timeline.json 或 audio/。
9. 完成后告诉我 final.mp4 的路径、时长、文件大小和 final review 输出。
