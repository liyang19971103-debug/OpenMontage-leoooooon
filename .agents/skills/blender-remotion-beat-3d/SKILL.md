---
name: blender-remotion-beat-3d
description: >-
  Live interactive Blender MCP production workflow combining real-time viewport
  modeling, Poly Haven PBR textures, 4-stage visual QA (look), and Blender 5.x
  safety rules with Remotion (@remotion/three + beatmap.ts or RGBA sequences).
  Use whenever a video needs bespoke 3D hero objects, darkroom/shadow projection,
  volumetric lighting, physics fracture, cultural artifacts, or physical metaphors
  driven by Blender MCP. Triggers on Blender MCP, .glb export, @remotion/three,
  3D 主体, 3D 器物, 3D 隐喻, 3D 投影, or 3D 卡点短片.
---

# Blender MCP Live Production Workflow (4-Stage Visual Loop)

Use this workflow instead of the headless outdoor-terrain `blender_world` JSON template whenever live **Blender MCP** (`blender` server) is connected and the piece needs bespoke 3D objects, darkroom/shadow projection, volumetric lighting, physical metaphors, or `.glb` assets synced to `beatmap.ts` (`beat-clock-atelier`).

## 1. Preflight: Verify Live Blender MCP Connection

1. Call `blender` MCP `get_scene_info` first.
2. If `blender` MCP is unavailable or times out:
   - Ask the user to bring Blender to the foreground and click **Connect to MCP server** in the `N` sidebar (`MCP for Blender`, port `9876`).
   - Do **not** silently fall back to 2D primitives or `blender_world` without user approval.

## 2. Four-Stage Visual Feedback Loop (Never One-Shot)

Never dump a 500-line script expecting a finished scene in one call. Work in **4 stages**, saving a `.blend` snapshot and calling `look` for visual QA at the end of each stage:

1. **Stage 1 — Blockout & Camera Framing**
   - Build clean proxy/hero geometry, establish real-world meter scale, set camera lens/aspect (e.g., `1080×1920` for 9:16 vertical shorts), and place key lights to lock silhouette and composition.
   - Save `v1_blockout.blend` via `bpy.ops.wm.save_as_mainfile(...)`.
   - Call `look` from the hero camera + a 3/4 overview to verify layout and clearances.
2. **Stage 2 — Assets & Real PBR Materials (Poly Haven First)**
   - Prefer `search_assets(source="polyhaven", ...)` + `import_asset` for real PBR rock, wood, metal, fabric textures, HDRIs, and realistic props instead of flat single-color Principled BSDF materials.
   - For complex realistic humans/animals/props that code cannot sculpt cleanly, generate a base `.glb` via `fal_3d` / `atlas_3d` (see `3d-asset-generation`) or source from Poly Haven / Sketchfab, then import and refine in Blender.
   - Save `v2_materials.blend` and call `look` to check scale, UV tiling, and specular/roughness response.
3. **Stage 3 — Lighting, Atmosphere & Shadows**
   - Tune key/rim/fill lighting, shadow softness (`light.shadow_soft_size`), World strength (`0.0` for darkroom/cave projection), and optional Volumetric Scatter / Compositor glare.
   - Save `v3_lit.blend` and call `look` to confirm contrast, readability, and safe zones for 2D Remotion typography.
4. **Stage 4 — Motion, Normalization & Delivery**
   - Save `v4_final.blend` before exporting or rendering.
   - Choose the right output contract below based on the shot's technical needs.

## 3. Blender 5.3 + Localized (Chinese) UI Pitfall Checklist

The workspace runs **Blender 5.3** with a localized (Traditional Chinese) UI. Always obey these rules in `execute_blender_code`:

1. **Never look up shader/world nodes by English name** (e.g., `nodes["Principled BSDF"]` or `nodes["Background"]` fails in localized UIs). Always look up by `node.type`:
   ```python
   bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
   bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
   ```
2. **Eevee engine enum**: Use `"BLENDER_EEVEE"` in Blender 5.x (fall back to `"BLENDER_EEVEE_NEXT"` only for 4.2–4.5):
   ```python
   try:
       scene.render.engine = "BLENDER_EEVEE"
   except TypeError:
       scene.render.engine = "BLENDER_EEVEE_NEXT"
   ```
3. **Layered Actions (Blender 5.x)**: Do not assume `action.fcurves` exists directly; iterate `action.layers -> strips -> channelbags -> fcurves` when `not hasattr(action, "fcurves")`.
4. **Transparent RGBA renders**: Explicitly set `scene.render.film_transparent = True`, `scene.render.image_settings.file_format = "PNG"`, and `scene.render.image_settings.color_mode = "RGBA"` when exporting overlays for Remotion.
5. **No fine-grained undo via MCP**: Always `bpy.ops.wm.save_as_mainfile(...)` at milestones before destructive modifiers (Boolean, Cell Fracture, Remesh).

## 4. Choose Output Contract: `.glb` vs Rendered Sequence

| Shot type | Export path | Why |
|---|---|---|
| Beat-synced hero object, symbol, phone, artifact needing frame-exact `KICK` / `CUE` transforms in Remotion | Export `.glb` to `projects/<slug>/public/models/<name>.glb` | Fast iteration in Remotion `@remotion/three`, exact beat lock |
| Real-time shadow projection, darkroom firelight, volumetric God rays, glass refraction, rigid-body fracture | Render Cycles/Eevee MP4 or transparent RGBA PNG sequence from Blender into `projects/<slug>/public/renders/` | Preserves film-grade optics/physics WebGL cannot match cheaply |

### `.glb` Normalization & Export Rules
- Set origin to geometric center (floating metaphors) or bottom center `Z=0` (grounded artifacts).
- Apply rotation & scale: `bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)`.
- Normalize `target_height` in meters (e.g. `2.0` m for props, `1.25` m for child characters).
- Keep hero prop triangles `< 80k` tris for smooth WebGL playback.
- Export with `bpy.ops.export_scene.gltf(filepath=..., export_format="GLB", use_selection=True, export_apply=True, export_materials="EXPORT")`.

## 5. Remotion Integration & Keyframe QA

1. **Asset loading**: Load `.glb` via `staticFile("models/<name>.glb")` + `GLTFLoader` with `delayRender` / `continueRender` (or `useGLTF`) inside `<ThreeCanvas>`.
2. **Frame-locked motion**: Drive scale/rotation/position/camera strictly from `useCurrentFrame()` and `beatmap.ts` (`KICK[frame]`, `CUE`, `spr(frame, CUE.x)`) — never `useFrame` wall-clock time or `Math.random()`.
3. **2D typography outside WebGL**: Keep `NarratorLine` / subtitles (`src/subs.ts`) and HUD overlays in normal DOM layers above `<ThreeCanvas>` or `<OffthreadVideo>` so text stays sharp.
4. **WebGL pitfalls**: Consult `remotion-three-explainer-craft` if using `EffectComposer`, `Sky.js`, or custom shaders.
5. **Still QA before full render**: Render 3–5 `CUE` stills via `npx remotion still <CompositionId> out/still.png --frame=<F> --gl=angle` and inspect with `read_file` before full MP4 export.
