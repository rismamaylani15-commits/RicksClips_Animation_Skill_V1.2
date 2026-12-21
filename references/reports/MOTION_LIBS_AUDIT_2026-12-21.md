# Audit: four 2D skeletal animation repositories (2026-12-21)

Task from CB: upgrade the 2D character motion toward the Pirate Cannonballs look, using four repositories as technical references, without Blender, CPU only, keeping three.js and Sculta, and without mixing two skeletal runtimes. Each repository was cloned shallow (default branch, 2026-12-21) and its licence, package file, docs and runtime read.

| Repository | Licence | Runtime and dependencies | CPU only? | Verdict |
|---|---|---|---|---|
| jaisurya-dev-art/rigby2d | MIT OR Apache-2.0 | `src/core` plain JS, no dependencies; editor adds paper, MediaPipe tasks-vision (motion from video), Pyodide, Tauri | core yes (we run it in headless Chromium today); MediaPipe pose runs as WASM on the CPU but needs its model file | KEEP. Already our engine (`templates/rigby2d_core`, vendored at commit 20b1f6e). Upstream is newer (d073a78, 2026-12-18): 8 core files differ (binary, clipping, constraintkeys, constraints, draw, interop, machinerefs, model). Update only after the rig and check_views pass on the new copy. |
| UXCentury/open-bone | MIT | its own format, runtime (TS) and renderers (canvas, WebGL, three, pixi, phaser) plus C++, C#, Java, Swift, Flutter, Haxe runtimes | runtime yes; render-webgl no | REFERENCE ONLY. A second skeletal runtime with its own data model: using it next to Rigby2D would mean two runtimes driving the same character (CB: never). Nothing in it that Rigby2D lacks for our use. |
| iamgatz/Bone-2D | MIT (editor) | React editor that writes Spine 4.3 data; `@esotericsoftware/spine-core` only as a test dependency | editor only | REFERENCE ONLY. The format is Spine's: playing it needs the Spine runtimes, whose licence needs a paid Spine licence. Useful to read: its IK, physics (tail, ears, scarf) and graph-editor curves. |
| thomasdullien/boneyard | MIT in each package.json, no LICENSE file at the root | TS library: ARAP mesh deformation (`solver`, pure TS with its own Cholesky), WebGL2 renderer, bake to sprite sheets, MediaPipe-33 motion clips | solver yes; renderer no (WebGL2) | REFERENCE ONLY for now. ARAP is the one thing we lack (a drawing that bends as a whole instead of rotating in pieces); its solver could be ported to bend our char2d parts on the CPU. Its motion recordings have no stated source, so they are not used. Ask the author for a root licence before copying code. |

## What Rigby2D (our engine) already gives, and what the kit already does on top of it
| Asked | Where it is now | State |
|---|---|---|
| video-to-motion | Rigby2D `core/mocap.js`: cleanTrack (smoothing), unswap (left-right swaps), footContacts (foot locking), solveMotion (bones to the actor's limb angles, proportions kept), rootPath | in the vendored core; the pose tracking (MediaPipe) is in the editor, not in our render path. Needs a film of a real person: the Pirate film's stick figures cannot be tracked. |
| smoothing, foot locking | mocap.js; film.js PHASE 4 (walk cycle from the distance walked), frame_checks slide | walk yes; run added 2026-12-21 (below) |
| full-body and hand IK | Rigby2D `ik` constraints; poses.mjs arm solve to hand targets; legs by IK under the weight shift (micro.mjs) | yes |
| walk, run, jump, turn, bend, sit | motion_styles moves: walk A-D, run A-C, jump A-C, turn, kneel, sit, sit_chair, sit_floor, crawl, fall | yes |
| face, eye tracking | micro.mjs phase 1 (saccades, head follows eyes), 41 kit faces, listening turns | yes |
| secondary motion | Rigby2D `physics` constraints; motion_styles cloth_live.mjs; micro.mjs hand pendulum, belly bounce | partly: hair and long cloth only where a move uses cloth_live |
| anticipation, follow-through, overlap | film.js PHASE 5 (6 f anticipation, torso, head, hands on their own beats) | yes |
| blending, pose transitions | film.js PHASE 6 crossfade (move_blend 10 f, 3 f into a walk or run) | yes |
| hand-object interaction | interact.mjs (grab, strike, put, two hands, contact events), held3d, hand_at; interaction checks | yes, 0 FAIL on interact_bench |
| multi-angle poses | char2d views (front, 34, side, back); apply_looks picks the view | partly: walk/D and many react moves are drawn from one or two sides only (camsafe VIEW_MISMATCH) |
| animation events, sound sync | interact events (impact, cut, set_down) -> sound/map.json; foot events | yes |

## Change made in this round
- `m:run/*` now runs on the distance walked like `m:walk/D`: the run styles carry `speed` (card px per s of the treadmill) and film.js PHASE 4 and 6 match `m:(walk|run)`, so a run through the world keeps its planted foot still.

## Not done, with the reason
- No new runtime, no WebGL path: every repository's renderer is GPU based; our render stays three.js in headless Chromium on the CPU.
- ARAP bending of the drawn parts: needs the licence answer from boneyard's author, then a port of its solver; later round.
- MediaPipe pose tracking in our pipeline: needs a video of a real person (the Pirate film cannot be tracked) and the model file; untested on this machine.
