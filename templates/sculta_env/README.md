# Sculta environments (three.js r187)

Cinematic 3D sets built only from the Sculta asset library (71 assets), with Rigby2D characters acting in them.

```
cd templates/sculta_env && npm install          # three 0.187.0 + playwright
node assets/build.mjs                            # .sculta -> glb/ (+ _lod1.glb) + catalog.json
node scenes/make_examples.mjs                    # example scenes (recipes, Garbo scenes, story, catalog test)
node render.mjs scenes/street_walk.json --out out/street_walk.mp4 [--size 720x1280] [--fps 30] [--gpu]
node render.mjs scenes/bank.json --still 2.5 --out out/bank.png
```

## Asset library (`assets/`)
- `src/<name>.sculta`: the source of each asset (Sculta, Z-up, metres, origin on the floor at the centre, front = -Y).
- `build.mjs`: exports `glb/<name>.glb` (all named parts, Sculta materials kept: colour, roughness, metalness, alpha, emissive) and
  `glb/<name>_lod1.glb` (Sculta `decimate(0.3)` on curved parts over 150 faces; box parts are never decimated). Writes `catalog.json`:
  size in three.js axes (x, height, depth), faces, parts, tags, watertight check.
- The GLB export turns Sculta Z-up into three.js Y-up; the front faces +Z at rotation 0. No scale or axis fix is needed at load.
- Missing object? Write `src/<new>.sculta`, add its tags in `build.mjs` TAGS, run `node assets/build.mjs <new>`. Never stand in a coded box.

## Scene builder (`env/builder.js`, CLI `scene.mjs`)
Scene JSON: `look` (sky, sun, fog, exposure, grade), `objects` (`id, asset, pos, rot (deg), scale, material, layer`),
`characters` (Rigby2D rigs), `camera.shots`. Pure JS, usable from Node or the page.

| Operation | API | CLI |
|---|---|---|
| place | `b.place('counter', { pos, rot, scale, id })` | `scene.mjs s.json place counter 0,0,-1 15 1` |
| move / rotate / scale | `b.move(id, pos)`, `b.rotate(id, deg)`, `b.scale(id, s)` | `move`, `rotate`, `scale` |
| duplicate | `b.duplicate(id, { offset, count })` | `duplicate id 1,0,0 3` |
| material | `b.setMaterial(id, 'oak', { color, roughness, metalness, emissive, opacity, detail })` (`'*'` = all) | `material id oak '{"color":"#a63"}'` |
| rows / scatter | `b.row(asset, from, step, n)`, `b.scatter(asset, n, rect, { seed })` | |
| whole set | `b.recipe('bedroom' / 'living_room' / 'office' / 'bank' / 'street' / 'house', { time })` | `recipe bank` |
| from a story | `b.fromStory('Malam di bank ...')`: place named first wins, time words set the light | `new s.json --story "..."` |
| look | `b.setLook('day' / 'morning' / 'dusk' / 'night' / 'interior')` | `look night` |
| save / load | `b.save()`, `SceneBuilder.load(catalog, json)` | every CLI op saves |

Recipes lay out foreground, midground and background (`layer`), and add an establishing shot.

## Look
- **Materials** (`env/materials.js`): every Sculta material keeps its colour, roughness and metalness. A PBR texture set picked from the material name is added on top. Sets: brick, plaster, concrete, asphalt, wood, wood_floor, metal_painted, metal_brushed, fabric, ceramic, marble, roof_tile, grass, bark, plastic, rubber.
  - Each set has an albedo detail map (its mean is divided out), a normal map and ORM (AO, roughness, metalness). Sets are 1024 px and seamless, made by `assets/make_textures.py` (run by `render.mjs` when missing).
  - Sculta GLBs carry no UVs, so the sets are mapped triplanar in world space at their real tile size. `albedoStrength` and `normalStrength` in `textures/sets.json` tune each set.
  - Glass is physical transmission. Building windows are dark glass, and some light up at night.
  - Leaves sway in the wind. Wet weather darkens ground and makes mirror puddles. Every wall has a grime band at the floor.
  - Override per object: `material: { name: { color, roughness, metalness, texture: '<set>' | 'none' } }`.
- **Light** (`env/sky.js`): an HDR sky dome (sun disc, glow, horizon haze) with fbm clouds that drift. It becomes the PMREM environment; `look.hdri` can name a real `.hdr` instead.
  - A reflection probe (CubeCamera in the lit set) then replaces the environment. It gives local reflections and one bounce of light from walls and floor (a GI approximation).
  - One sun casts PCF shadows fitted to the set (softer under cloud), with a sky fill and practical lamps at lamp assets, which can flicker.
- **Looks** (`builder.js` LOOKS): day, morning, dusk, night, overcast, interior. Each sets the sun, sky, fog, weather (`clouds`, `wet`, `wind`) and atmosphere (`mist`, `height`, `shafts`, `dof`). Story words such as hujan, malam, pagi or senja pick one.
- **Post** (`env/atmos.js`, `world.js`):
  1. GTAO.
  2. Character cards, drawn after AO.
  3. Atmosphere: aerial perspective with height falloff, drifting ground mist, sun in-scatter and screen-space light shafts.
  4. Depth of field from a depth prepass: focus on the camera's subject, gathered bokeh, character silhouettes exact.
  5. Bloom, then grade, vignette and fine grain, then ACES.
- **Effects** (`env/effects.js`, scene `effects`): dust motes (`look.dust`), `{ type: 'steam' | 'smoke', pos }` plumes, and `{ type: 'flicker', pos }` for the nearest lamp. All run on scene time, so renders are deterministic.
- **Speed**:
  - Instanced repeats, LODs from Sculta decimate, and frustum culling.
  - Shadow map updated once per frame (`autoUpdate` off).
  - Textures loaded once per set, with anisotropy and mipmaps.
  - Shared programs per material kind, and the probe rendered once at build.

## Cartoon look (`look: 'toon'`, recipe `frontier`)
- `toon`: deep blue sky with flat two-tone clouds and a strong warm sun. The grade is saturated and contrasty. Ink outlines come from depth jumps and creases, with line width scaled to frame height; `atmos.ink` sets the strength.
- Nature (`assets/gen/nature.py`): `grass_tuft` (bent leaf blades in two greens), `flowers` (daisies, buttercups, cornflowers), `tree_round` (dense cartoon crown) and `poplar`. Blades and leaves sway in the wind.
  - Spread meadows with `b.field(asset, count, rect, { seed, skip })`; thousands of tufts become one InstancedMesh per part.
  - Grass and petals stay out of the ink depth, so blades are not outlined, matching the reference.
- No dust, no particles: looks carry no `dust`, and the recipes and examples add no steam or bills. The effects still exist for a scene that asks for them explicitly.
- `frontier` recipe: an old main street with a dirt road, raised boardwalks, and five false-front stores with lettered signs (`assets/gen/frontier.py` writes their sources). It adds utility poles with wires, bunting across the street, a wagon, barrels, hitching rails, paper litter and trees.
- `scenes/town_reference.json` shows the camera language: a slow push-in with dutch sway, a whip push into a truck that tracks the walker past townsfolk, then a whip into the bank interior. It opens low in a meadow, then whips into the street establishing shot. The bank is built in the same scene with `withOffset`, with a push-in on the surprise.

## Camera (`env/camera.js`)
Shots: `static, dolly, pan, tilt, zoom, orbit, follow` with `from/to` (pos, target, fov, roll), `ease`, `blend` (seconds of smooth move from the previous shot; 0 = cut), `handheld` drift and `sway` (roll drift, degrees).
`whipOut: { dur, dist }` pushes fast forward at the end of a shot, and `whipIn` arrives from a fast push. Both add zoom blur; it is the push-through transition of the reference.
Characters take `show: [from, to]`, so one rig can play in several places.
`follow` tracks a character with a spring (stiffness), leads its velocity, and uses offset/look scaled to the character height.

## Rigby2D characters (`env/rigby_card.js`)
`b.addCharacter('garbo', '../characters/garbo.rigby', { pos, dir, height: 1.75, clips: [{ anim: 'walk', at: 0, loop: true }, { anim: 'idle', at: 4, loop: true }] })`
- The Rigby2D runtime (`templates/rigby2d_core`) poses the rig each frame (IK, attachments, faces, visemes). The pose is drawn into a canvas texture on a card in the world.
- Root motion moves the card along `dir`, so planted feet stay planted. The card turns to the camera around Y and mirrors when walking screen-left.
- The card is lit by the same sun, sky and lamps, with a rim on the silhouette edge facing the sun. An invisible sun-facing copy casts the real silhouette shadow, and a soft contact shadow sits under the feet.
- Cards live on layer 1. A cards pass draws them after GTAO and tests them against the set's depth, so the set's AO never prints on a character and objects in front still hide it. The depth prepass gives them exact silhouettes for haze and depth of field.

## Characters from the skill cast
`templates/cast_rigs/make.mjs <cast name>` turns any cast member of `vector2d_characters/code/sheets` into a Rigby2D rig in `characters/`. It writes the parts as layers (`cast_layers.mjs`), builds the side-view rig (`build_rig.mjs`), adds IK, and adds the nine moves (`anims.mjs`). Built: cowboy, sheriff, prospector, farmer (plus garbo). Cast members with a different body form (for example `knitgran`) do not fit this rig yet.

## Page API (for agents in a browser)
`env/page.html?scene=/sculta_env/scenes/x.json&w=720&h=1280`. It exposes `window.ENV` (world, chars, cine, doc, builder, stats) and `window.renderAt(t, dt)`, which returns draw calls and triangles.
