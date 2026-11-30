# 《越努力，越睡不着》— 9:16 · 108 s · Remotion atelier

Status: **done** — final cut rendered locally (1080×1920, 30 fps, 108 s, −16.6 LUFS); narration (23 Doubao 3.0
lines) is in `public/vo/`. Publish kit (covers + titles/captions/hashtags) is in [`covers/`](covers/README.md).

## On your machine (from the repo root)

```bash
local/run python projects/insomnia-paradox/audio/prepare_audio.py
```
This cut has new line ids and per-line pacing, so if you generated narration for an earlier cut, re-synthesize
everything once with `--force`. Later, `--only <ids>` re-does just the lines you name.

The script generates 10 Doubao TTS clips, trims silence, normalizes loudness to -16 LUFS, speeds up any clip that
overruns its beat slot (max 1.18×) and writes `artifacts/props.json`. Useful flags:
`--voice <SpeakerID>`, `--speech-rate 8` (the default for lines without their own `"speech_rate"` in `timeline.json`),
`--model-id doubao-seed-tts-3.0 --instructions` (passes each line's delivery note to 3.0), `--force` (re-synthesize everything). A line in `timeline.json` may carry its own `"speech_rate"`.

```bash
local/run python projects/insomnia-paradox/render.py --draft
```
```bash
local/run python projects/insomnia-paradox/render.py
```
The output goes to `renders/final.mp4` (1080×1920, 30 fps, crf 18).
Preview in Studio: `cd remotion-composer && npx remotion studio ../projects/insomnia-paradox/index.tsx`
(after one render has staged the sources, or point it at `remotion-composer/projects/insomnia-paradox/index.tsx`).

## Files
- `timeline.json`: the **single source of truth**. It holds the 120 BPM grid, scene cuts, VO lines and slots, music sections and SFX cues.
- `music/synth_music.py` regenerates `public/music.wav`, `public/sfx.wav` and `lib/data.gen.ts` from the timeline. Re-run it after editing the timeline.
- `Composition.tsx` holds the 10 scenes, the cut tears, captions, overlays and audio. Music ducks under the VO.
- `scenes/S01…S10`: one file per beat. `lib/core.tsx` holds the palette, beat envelopes and FX. `lib/captions.tsx` handles the captions.
- `audio/prepare_audio.py` (TTS + slot fit) and `render.py` (video_compose atelier render).
- `art-direction.md`, `artifacts/` (research → proposal → script → scene_plan → asset_manifest, decision_log), `snapshots/` (one still per scene).

## Tuning knobs (`artifacts/props.json`)
`musicVolume` 0.55 · `duckTo` 0.2 (music under VO) · `sfxVolume` 0.7 · `voVolume` 0.92 · `showCaptions`.
