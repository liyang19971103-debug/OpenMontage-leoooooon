# Art Direction — 《碳与硅的十次对视》(Ten Gazes Between Carbon and Silicon)

## Design Read
High-density, restrained pure-code poetic film (75s, 10 acts, 1920×1080 @ 30fps). Zero external paid visual assets ($0 visual cost). Every frame is deterministically rendered from `useCurrentFrame()` and `frame / fps` using Canvas 2D / procedural shaders / SVG geometry, inspired by the precision and restraint of《地球回音·谢谢你问我》without copying its script or structure.

## Taste Profile
- **visual_variance**: 7 (4 distinct procedural prototype families + transitional voids; never repeat the same visual subject across adjacent acts)
- **motion_intensity**: 6 (calm cosmic holds punctuated by sharp hard-cut kinetic bursts and radial zoom pushes)
- **information_density**: 2 (4–10 Chinese characters per screen + italic English subtitle; >50% negative space)

## Strict Color System
- **Primary Void**: `#07080D`
- **Accent 1 — Molten Gold**: `#F5B951` (breathing cursor `|`, contour highlights, ignition spark)
- **Accent 2 — Electric Blue**: `#2A3BFF` (cosmic noise field, silicon grid pulses, cold contour lines)
- **Accent 3 — Alert Crimson**: `#C92A2A` / `#E03A2E` (full-bleed kinetic typography rupture in Prototype B)
- **Thermal Spectrum (Prototype C only)**: `#14062E` (deep violet) → `#9B1D64` (magenta) → `#FF6B1A` (molten orange) → `#FFF6D6` (white heat)
- **Banned**: cheap neon rainbows, SaaS cards, rounded dark caption pills, corporate gradients, half-baked 3D Earth/terrain meshes.

## Typography & Bilingual Subtitles
- **Chinese**: Centered high-contrast serif / bold sans (`Songti SC` / `PingFang SC` / `Noto Serif SC`), 4–10 characters per screen, crisp letter-spacing.
- **English**: Smaller italic serif/sans directly beneath Chinese, muted warm white (`rgba(245, 243, 238, 0.72)`).
- **Safe Area**: Bottom margin ≥ 18% (`≥ 195px` on 1080p), Left/Right margin ≥ 8% (`≥ 154px`). No rounded black pill boxes.

## Four Local-Library Procedural Prototypes (`local/素材库(motion)/`)
1. **Prototype A — Cursor Voiceprint & Cosmic Noise Field** (`shadertoy:4ddXW4` Noise 3D + `shadertoy:XtlGWs` Galactic Dance + `threejs:webgl_points_waves`): Deep-space indigo/violet fBm noise + wave-modulated star-dust particles + centered concentric topographic contour rings + breathing molten-gold cursor `|`.
2. **Prototype B — Organic Cell Mitosis → Crimson Typography Matrix** (`atlas:voronoi-mosaic` + `atlas:reaction-diffusion-patterns` → `atlas:kinetic-typography` + `atlas:dot-matrix-printout`): Restrained glowing Voronoi cellular division hard-cutting into full-bleed crimson (`#C92A2A`) high-pressure scrolling dot-matrix / kinetic typography wall.
3. **Prototype C — 307° Thermal False-Color Shader** (`atlas:thermal-false-color-look`): Custom deterministic Canvas/pixel thermal LUT (`#14062E` → `#9B1D64` → `#FF6B1A` → `#FFF6D6`), minimalist vertical temperature ruler (`-270°` to `37°`) on the right, luminous glowing hand / dual-silhouette thermal halo centered in frame.
4. **Prototype D — Droste Infinite Recursion & Zeroing Finale** (`atlas:droste-recursion` + `atlas:radial-zoom-blur` + `atlas:contour-extraction`): Centered infinite push-in through nested geometric/pupil rings → particle galaxy → overlapping dual-profile contours, snapping instantaneously to `#07080D` void + blinking molten-gold cursor `|` for a 2-second silent hold.

## Signature Device
The breathing molten-gold vertical cursor `|` (`#F5B951`) — appears ONLY at Act 1 (awakening) and Act 10 (zeroing return), bookending the entire 75-second arc without becoming repetitive scaffolding.
