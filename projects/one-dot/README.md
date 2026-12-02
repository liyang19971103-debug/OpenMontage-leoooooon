# 《一个点 ONE DOT》 — 75 s horizontal, atelier Remotion

Plan / storyboard / sync map: **[art-direction.md](art-direction.md)**.

Everything needed to render is in this folder (code, `public/` with music, fonts, grain). No API keys, no network needed at render time.

## Render (on your machine)

Requires Node ≥ 22 and `remotion-composer/node_modules` (`cd remotion-composer && npm ci` once).

### Option A — the OpenMontage tool (recommended)

From the repo root:

```bash
python -c "from tools.video.video_compose import VideoCompose; from pathlib import Path; P=Path('projects/one-dot').resolve(); r=VideoCompose().execute({'operation':'render','output_path':str(P/'renders/final.mp4'),'edit_decisions':{'render_runtime':'remotion','composition_mode':'atelier','bespoke':{'entry':str(P/'index.tsx'),'composition_id':'OneDot','props_path':str(P/'artifacts/props.json'),'public_dir':str(P/'public'),'art_direction':str(P/'art-direction.md'),'crf':18,'concurrency':8}}}); print(r.success, r.error or r.data)"
```

### Option B — plain Remotion CLI

```bash
bash projects/one-dot/stage.sh
```

```bash
cd remotion-composer && npx remotion render projects/one-dot/index.tsx OneDot ../projects/one-dot/renders/final.mp4 --public-dir=../projects/one-dot/public --crf=18 --concurrency=8 --gl=angle --timeout=120000
```

On 8 GB machines use `--concurrency=4`. Release covers (3:4 and 4:3 PNG):

```bash
cd remotion-composer && npx remotion still projects/one-dot/index.tsx CoverVertical ../projects/one-dot/renders/cover_3x4.png --public-dir=../projects/one-dot/public && npx remotion still projects/one-dot/index.tsx CoverHorizontal ../projects/one-dot/renders/cover_4x3.png --public-dir=../projects/one-dot/public
```

Draft first if you like: add `--scale=0.5` (Option B) or `'scale':0.5` (Option A).
Preview in the browser: `cd remotion-composer && npx remotion studio projects/one-dot/index.tsx --public-dir=../projects/one-dot/public` (after `stage.sh`).

## Files
- `Composition.tsx` — master timeline, tone per section, kick camera, HUD, grain
- `scenes.tsx` — the 7 sections (Hook, Point, Line, Plane, Volume, Drop, Outro)
- `primitives.tsx` — dot lattice / halftone / phyllotaxis, harmonograph, op-art lines, sunburst, Bauhaus poster, CSS-3D cube, truchet tiles, big glyph
- `ui.tsx` — palette, kinetic captions, HUD, grain, registration mark
- `timeline.ts` — the shared beat grid + envelopes; `beatmap.ts` — generated hit list
- `fonts.ts` / `fontManifest.ts` — offline OFL fonts, gated with `delayRender`
- `audio_src/make_music.py` — synthesizes `music_master.wav` + `beatmap.ts` (numpy/scipy/soundfile)
- `audio_src/build_assets.py` — grain tiles, font subsets, copies audio into `public/`
- `tools/stills.mjs` — QA: bundle once, render many stills

Regenerate audio (only if you change the arrangement):
```bash
python projects/one-dot/audio_src/make_music.py && python projects/one-dot/audio_src/build_assets.py <dir-with-fontsource-packs>
```
