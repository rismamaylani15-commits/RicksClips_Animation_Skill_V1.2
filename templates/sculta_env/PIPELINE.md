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
| HDRI | Poly Haven (CC0) via GitHub | WORKS | `node tools/hdri.mjs`: polyhaven.com itself is not on this network's allow list, so the 9 Poly Haven HDRIs kept in github.com/mrdoob/three.js and the one in Material Maker are fetched into `assets/hdri` (20 MB, not in git). Each one's sun is found and written to `hdri.json`. Scene: `look.hdri: 'spruit_sunrise'` (venice_sunset, spruit_sunrise, blouberg_sunrise, quarry, pedestrian_overpass, moonless_golf, san_giuseppe_bridge, ferndale_studio, monochrome_studio, epping_forest): the photo becomes the sky dome, the PMREM environment and the reflections; the sun light and shadows take its direction and colour (`hdri_sun: false` keeps the scene's own sun), `hdri_intensity` scales it. The full Poly Haven library needs dl.polyhaven.org allowed in the environment's network settings. |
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

## Next phases (not built yet)
1. Own Material Maker graphs (.ptex) for the full list: old and new wood, concrete, asphalt, steel, glass, cloth, wet and dirty variants; height maps.
2. Rock and cliff assets in Sculta; vehicles; per-material detail tiers for close objects.
3. Characters that follow the terrain height while walking.
4. Quality gate before the final render (textures present, scale, shadows, feet on the ground, intersections, resolution).
5. A small control page for the phone: story text in, scene preview stills, render button, video out.
