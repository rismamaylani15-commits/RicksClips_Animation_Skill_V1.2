# Master Command audit (CB 2026-12-20): what the kit really does

Rule text: CB_RULES section 7 "MASTER COMMAND". Full wording: rules/CB_WORDING_ARCHIVE.md.
CB decided on 2026-12-20: the output stays 9:16 (1080x1920); no depth of field and no particles.

| # | Asked | Status | Where |
|---|---|---|---|
| 1 | Story per scene, a goal for each character, a list of actions | ready, as a process | PICTURE_PLAN.md, CREATIVE.md, CB_RULES 5 "every word acted as a process" |
| 2 | Shot system (establishing to POV, reaction) | ready | camera v2 stations, move library M00-M26, film_plan.py shot mix gate |
| 3 | Clear action per scene, no sudden moves | ready | `walk: true` + walk_pose, move_blend crossfade, film_plan snaps pop-ins to cuts |
| 4 | Rigby2D performance: face, eyes, head, hands, walk and run, anticipation, secondary motion, blending | ready | rigby_rig, micro.mjs, motion_styles (walk, run, run_front, sit, jump, fall, crawl, turn...), tween.move_blend |
| 5 | Object interaction: pick up, hold, open and close, push and pull, tools, grip points, sound in sync | ready, three.js only | interact.mjs (PRESETS hammer, knife, saw, cup, bottle, pen...; open/close a hinge), held3d + tip_at, hand_at, act_push / act_carry; Rapier physics |
| 5b | The same interaction inside Sculta scenes | ready (2026-12-20) | `RigbyCard.hold()` + scene key `characters[].held` (asset, bone, grip, angle, from, to); hammer.sculta; test `node templates/sculta_env/tests/held_phase11.mjs` PASS |
| 6 | Camera: tracking, pan, tilt, dolly, orbit, crane, cuts on action | ready | stations with travel, via, follow, drift, whip, kicks |
| 6b | Focus transitions and depth of field | not used, CB 2026-12-20 | |
| 7 | Feet contact, objects react, doors and furniture usable, shadows, wind | ready | frame_checks feet and slide, interact open, wind.mjs, sun shadows |
| 7b | Dust, leaves and particles | not used, CB 2026-12-20 | |
| 8 | HDRI, directional light, soft shadows, fog, grade, reflections | ready | real_assets.mjs (HDRI), atmos.mjs, look3d PBR, grade |
| 8b | Ambient occlusion in the three.js kit | ready (2026-12-20) | film.js final pass: depth-pair AO on set pixels only, `post.ao` (default 0.55, 0 = off); bench: 5.5 % of pixels darker in corners and under the table edge, flat floors and characters unchanged |
| 9 | Sound: footsteps, handling, doors, tools, ambience, music, transitions | ready | earshot, sfx-tool, sound_kit, woosh on cuts, foley.py (sculta) |
| 10 | Editing: shot variety, reasoned cuts, rhythm | ready | film_plan gates, check_film.py |
| 11 | Anti-static | checked in part | motion gate (frozen moves), film_plan "camera goes around a figure but its view never changes". plus (2026-12-20) the gate "longest stand facing the lens doing nothing" (WARN > 3 s, FAIL > 6 s) |
| 12 | CPU only, no Blender | ready | software render (SwiftShader); frame_checks and camsafe with `--software`. Speed measured on Norton: about 1.07 s per frame at 1080x1920, so a 75 s film renders in about 45 min |
| 13 | Output | 9:16 1080x1920, 30 fps, H.264, AAC | render_final.sh |
| 14 | QC before the final | ready, enforced | tools/qc_gate.sh: pre = plan, frame_checks every frame (clipping, occlusion, cut heads and bodies, feet, body in mesh, prop in hand), camsafe; post = check_film (frozen spans, flashes, A-B-A flicker), flicker.py, 2 fps sheets the lead looks at, sfx-tool check |

All three gaps of the first audit were built on 2026-12-20.
