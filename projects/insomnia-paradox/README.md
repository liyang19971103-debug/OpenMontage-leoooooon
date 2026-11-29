# 《越努力，越睡不着》— 9:16 · 61 s · Remotion atelier

Status: **render-ready**. Visuals, score and SFX are done and committed. Only the narration still has to be
generated, and it must be generated on your machine because the Doubao keys live in your local `.env`.

## On your machine (from the repo root)

```bash
local/run python projects/insomnia-paradox/audio/prepare_audio.py
```
If you already generated narration for an earlier cut, only re-synthesize the changed lines:
`--only L01,L02,L03,L05,L06,L07,L08` (the others are reused and re-timed).

The script generates 10 Doubao TTS clips, trims silence, normalizes loudness to -16 LUFS, speeds up any clip that
overruns its beat slot (max 1.18×) and writes `artifacts/props.json`. Useful flags:
`--voice <SpeakerID>`, `--speech-rate 12` (the default; raise it if a slot warning appears),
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
