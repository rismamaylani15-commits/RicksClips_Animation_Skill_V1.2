# Production system: 2D characters in 3D environments, without Blender (audit and phase 1, 2026-12-17)

Goal (the skill owner's master command): describe a story, and the system prepares assets, materials, a 3D environment, 2D characters,
animation, camera and the final 1080p video. Controlled from an iPhone; heavy work runs on a cloud machine.

## Technical audit (what runs today, measured in this container: 4 CPU, 15 GB RAM, no GPU)

| Part | Tool | State | Notes |
|---|---|---|---|
| 3D assets | Sculta (WASM, `node bin/sculta.mjs`) | WORKS | 71 assets in `assets/src/*.sculta` -> `assets/glb` + `_lod1`. GLB, named parts, Sculta materials. Sculta GLBs carry no UVs: textures are mapped triplanar in world space (env/materials.js). No rock asset yet. |
| Materials | Material Maker (github.com/RodZill4/material-maker, Godot 4.7) | WORKS headless | `tools/material_maker.mjs`: Godot 4.7 + Xvfb + Vulkan (lavapipe, CPU). 9 of 11 example materials export (albedo, normal, ORM); `rusted_metal` and `tiles` write no maps (not looked into). The opengl3 driver gives blank maps: Material Maker renders with compute shaders. About 2 min startup, then seconds per material at 1024 px. |
| Material binding | env/materials.js | WORKS | By material name: a Sculta material `mm_<set>` gets that set; other names by keyword (oak, brick, grass...). Per object: `material: { '*': { texture: 'mm_stone_wall' } }`. |
| Procedural world | FastNoiseLite (npm fastnoise-lite 1.1.1) | WORKS | `env/terrain.js`: hills, mountains (ridged), valley, warp, dirt road, splat (grass / dirt / rock by slope, height, cellular noise), seeded scatter. Same seed = same world (checked). Built once, never per frame. The npm port's DomainWrap() is unusable, so the warp is done by hand. |
| Mesh optimisation | gltfpack / meshoptimizer 1.3.0 | WORKS | `tools/optimize.mjs`: 2559 KB -> 768 KB (70 % smaller), 96 files; names, materials, vertex counts and bounds checked per file; render diff original vs optimised equals the noise of rendering the same file twice. No simplification (the library has its own LOD files). Scene key `optimized: true` loads `assets/opt`. |
| Engine | three.js r187 (WebGL, Playwright Chromium) | WORKS | PBR, sky, PMREM environment, soft sun shadows, GTAO, mist, sun shafts, DOF, bloom, grade (README.md). Software WebGL here: about 1-3 s a frame at 960x540; `--gpu` on a machine with a GPU. |
| 2D characters | Rigby2D rigs (`characters/*.rigby`) | WORKS | Lit cards with sun shadow and contact shadow, root motion. On sloped terrain the card keeps the height it starts at (walk on the flat road). |
| HDRI | Poly Haven (CC0) via GitHub | WORKS | `node tools/hdri.mjs`: polyhaven.com itself is not on this network's allow list, so the 9 Poly Haven HDRIs kept in github.com/mrdoob/three.js and the one in Material Maker are fetched into `assets/hdri` (20 MB, not in git). Each one's sun is found and written to `hdri.json`. Scene: `look.hdri: 'spruit_sunrise'` (venice_sunset, spruit_sunrise, blouberg_sunrise, quarry, pedestrian_overpass, moonless_golf, san_giuseppe_bridge, ferndale_studio, monochrome_studio, epping_forest): the photo becomes the sky dome, the PMREM environment and the reflections; the sun light and shadows take its direction and colour (`hdri_sun: false` keeps the scene's own sun), `hdri_intensity` scales it. DEFAULT (2026-12-19): a scene with no `look.hdri` gets one by `look.preset` (morning spruit_sunrise, day quarry, overcast pedestrian_overpass, dusk venice_sunset, night moonless_golf, interior monochrome_studio; toon none), `hdri: false` keeps the drawn sky; and every part whose name picks brick, plank floor, dirt, asphalt, marble, grass, concrete, brushed metal or fabric wears that Material Maker set (at the drawn set's strength), `look.mm: false` keeps the drawn sets (`env/materials.js` MM_FOR; wood and plaster stay drawn). The full Poly Haven library needs dl.polyhaven.org allowed in the environment's network settings. |
| iPhone control | Claude app / claude.ai | WORKS (chat) | A browser control page is a later phase. |

## Phase 1 prototype (done, tested)
```
cd templates/sculta_env && npm install
node tools/optimize.mjs                       # gltfpack every GLB, check, table
node tools/material_maker.mjs                 # Material Maker examples -> assets/textures/mm_*
node scenes/make_valley.mjs                   # FastNoiseLite valley + scatter + houses + character + shots
node render.mjs scenes/valley.json --size 1920x1080 --out out/valley.mp4
```
Machine setup for Material Maker (once): `apt-get install -y mesa-vulkan-drivers xvfb`, Godot 4.7 from
github.com/godotengine/godot-builds (check SHA512-SUMS.txt), Material Maker source from GitHub, then
`godot --headless --editor --import --path material-maker` once.

## Phase 2 (2026-12-17, done, tested)
- **Own Material Maker graphs** (`tools/mm_graphs.py` -> `assets/mm_src/*.ptex`, exported by `tools/material_maker.mjs`): 19 sets, all PASS:
  mm_wood_new, mm_wood_old, mm_concrete (+ _dirty, _wet), mm_asphalt (+ _wet), mm_stone_natural (+ mm_stone_wet), mm_steel (+ _dirty), mm_rust, mm_glass,
  mm_earth (+ _wet), mm_grass_plain, mm_fabric, mm_wall_plaster, mm_wall_brick. Each graph: a height field (grain, aggregate, cracks, weave, bricks)
  -> normal map, AO, albedo gradient, roughness gradient; dirt and wet are masks laid over it. Material Maker's blend node takes its BASE on input 2.
- **Rocks and vehicles** (Sculta): rock_small, rock_medium, boulder, cliff_rock, rock_slab (material mm_stone_natural), pickup_truck, bus, bicycle, scooter.
  Sculta exports every named variable as a part: helper shapes must be named `_x` (local), or they show as white untextured copies.
- **Characters follow the ground**: on a scene with `terrain`, each Rigby2D card's height is the terrain height under it on every frame (env/rigby_card.js `ground`).
  Test scene `scenes/make_walk_test.mjs` (a walk over a 3.8 m rise): feet within 0.0 cm.
- **Quality gate** (`env/qc.js`, run by render.mjs before every video; `--no-qc` skips, `--force` renders after a FAIL, every video 30+ fps (default 30), `--final` demands 1920x1080):
  textures loaded, object scale, objects on the ground (floating / sunk > 0.4 m), shadows and sun height, feet on the ground (> 5 cm), smooth camera
  (jumps outside cuts), the camera or a character inside an object or the camera under the ground, objects through each other (tree crowns may mingle),
  frame time, resolution. Writes `<out>.qc.json`. Tested on a broken scene: a floating building and a camera inside a store both stop the render.

## Rigby2D + three.js hybrid character pipeline (2026-12-19, phases 1-10, each tested before the next)
The character is a Rigby2D rig drawn by its own runtime into a card in the three.js world; every part below is a file
with its test (`node tests/<test>`; the browser ones start Chromium themselves).

| Phase | What | Where | Test |
|---|---|---|---|
| 1 adapter | animation data apart from the renderer: pose at frame / fps, `drawSkeletonGeometry` (regions, meshes, deform, IK, skins, draw order, clipping), events in (t0, t1], drawn bounds | `env/rigby_adapter.js`, `env/rigby_card.js` | `card_phase1.mjs` |
| 2 ground | the card never sinks: lifted by the lowest drawn point, a hop stays in the air | `env/rigby_card.js` | `ground_phase2.mjs` |
| 3 camera | CharacterBounds (pose now + up to 2 s ahead, within the shot) and CameraFramingController: aim at the silhouette's middle, pull back horizontally, at most 2.4 m/s, stop 0.3 m before the set and widen the lens; follow shots keep their character, `frame: [ids]` any shot | `env/framing.js`, `env/camera.js` | `frame_phase3.mjs` |
| 4 depth | DepthOcclusionController: each fragment tested in metres against the character's body plane (along its walk, max 0.4 m from its middle, one depth edge-on), `depth_slack` 6 cm; alpha-tested edges | `env/rigby_card.js`, `env/atmos.js` | `occlusion_phase4.mjs` |
| 5 feet, shadow | FootContactController: planted feet (pure in t), foot lock, legs raised onto uneven ground by their IK, raycast floor; silhouette shadow from a caster in the body plane, contact shadows under each foot | `env/feet.js`, `env/rigby_card.js`, `env/world.js` | `feet_phase5.mjs`, `shadow_phase5.mjs` |
| 6 colour | ColorMatchController: a white probe ball at the chest drawn with every light (sun + shadow, HDRI, lamps) gives the card's light; ground sets saturation and contrast; highlights roll off under bloom (`highlight`, `color_match`) | `env/colormatch.js` | `color_phase6.mjs` |
| 7 world | terrain, Sculta assets, Material Maker, meshoptimizer, HDRI with the character: the quality gate over every frame | `scenes/valley.json` | `world_phase7.mjs` |
| 8 frame QC | ten questions per frame per character, report `<out>.frameqc.json` with timestamps, stop on FAIL, `--frames` re-renders flagged frames | `env/frameqc.js`, `render.mjs` | `frameqc_phase8.mjs` |
| 9 sequence | four-shot test sequence; foot events saved with the render (`<out>.events.json`); footsteps, fall and ambience mixed by FFmpeg at -16 LUFS | `scenes/make_hybrid_test.mjs`, `tools/foley.py` | both gates 0 FAIL |
| 10 final | `node render.mjs scenes/hybrid_test.json --size 1920x1080 --fps 30 --final --out out/x.mp4 && python3 tools/foley.py out/x.mp4 --fall 8.27` | | both gates, ffprobe |
| 11 held props | a prop rides the Rigby2D hand bone in the card plane, in front of the fist, mirrored with the card, shown from / to (CB 2026-12-20 master command 5); scene key `characters[].held` = [{ asset, bone, grip, angle, depth, from, to, scale }] | `env/rigby_card.js` hold(), `env/engine.js`, `assets/src/hammer.sculta` | `node tests/held_phase11.mjs` PASS |

Added 2026-12-20: Rapier rigid bodies for set objects (`env/physics.js`, scene key `physics`, `tests/physics_rapier.mjs`;
impacts -> `tools/foley.py` thuds), pmndrs postprocessing SMAA / chromatic aberration (`look.post`, `tests/post_pmndrs.mjs`),
and the same scene key in the R3F film (`templates/r3f_film/src/FilmPhysics.tsx`, @react-three/rapier).

Honest limits: the shadow is the silhouette of a flat card (shadow map) plus contact shadows, not a volumetric shadow;
the card turns to the camera around Y, so feet seen from a moving camera shift a little in depth; no part-by-part
occlusion (one body plane for the whole character); slot tint RGB is not drawn (alpha is).

## Next phases (not built yet)
1. Height maps exported from the graphs (parallax), per-material detail tiers for close objects.
2. A small control page for the phone: story text in, scene preview stills, render button, video out.
