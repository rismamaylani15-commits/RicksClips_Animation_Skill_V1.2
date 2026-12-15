# Sculta environments (three.js r187)

Cinematic 3D sets built only from the Sculta asset library, with Rigby2D characters acting in them.

```
cd templates/sculta_env && npm install          # three 0.187.0 + playwright
node assets/build.mjs                            # .sculta -> glb/ (+ _lod1.glb) + catalog.json
node scenes/make_examples.mjs                    # example scenes (recipes, Garbo scenes, story, catalog test)
node render.mjs scenes/street_walk.json --out out/street_walk.mp4 [--size 720x1280] [--fps 24] [--gpu]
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

## Look (`env/world.js`)
- PBR: the Sculta materials, plus a procedural detail layer in the shader picked from the material name (wood grain, plaster,
  brick bond, concrete/asphalt speckle, fabric weave, brushed metal). The layer adds bump, roughness breakup and a grime band at the floor. `detail` overrides it.
- HDR light: a procedural equirect HDR sky (sun disc about 40x the sky) through PMREM as environment and background, or `look.hdri` = an `.hdr` file.
- One sun with PCF shadows fitted to the set, a sky/ground fill, warm practical point lights at lamp assets (up to 8), and exponential fog for depth.
- Post: GTAO ambient occlusion, light bloom (HDR highlights only), grade (neutral/warm/cool) + vignette, ACES tone mapping.
- Speed: an asset used 3+ times without material overrides is one `InstancedMesh` per part. Other objects are `THREE.LOD` (full detail -> Sculta lod1). GLBs load once and share geometry; materials are cloned only when overridden.

## Camera (`env/camera.js`)
Shots: `static, dolly, pan, tilt, zoom, orbit, follow` with `from/to` (pos, target, fov), `ease`, `blend` (seconds of smooth move from the previous shot; 0 = cut) and `handheld` drift.
`follow` tracks a character with a spring (stiffness), leads its velocity, and uses offset/look scaled to the character height.

## Rigby2D characters (`env/rigby_card.js`)
`b.addCharacter('garbo', '../characters/garbo.rigby', { pos, dir, height: 1.75, clips: [{ anim: 'walk', at: 0, loop: true }, { anim: 'idle', at: 4, loop: true }] })`
- The Rigby2D runtime (`templates/rigby2d_core`) poses the rig each frame (IK, attachments, faces, visemes). The pose is drawn into a canvas texture on a card in the world.
- Root motion moves the card along `dir`, so planted feet stay planted. The card turns to the camera around Y and mirrors when walking screen-left.
- The card is lit by the same sun, sky and lamps, with a rim on the silhouette edge facing the sun. An invisible sun-facing copy casts the real silhouette shadow, and a soft contact shadow sits under the feet.
- Cards are hidden from GTAO's depth pass, which ignores `alphaTest` and would otherwise darken a rectangle around them.

## Page API (for agents in a browser)
`env/page.html?scene=/sculta_env/scenes/x.json&w=720&h=1280`. It exposes `window.ENV` (world, chars, cine, doc, builder, stats) and `window.renderAt(t, dt)`, which returns draw calls and triangles.
