# rigby_rig: every character move and face through Rigby2D

Rule: CB_RULES.md section 4, "RIGBY2D FOR EVERY MOVE AND EVERY FACE, MEME FACES REMOVED" (2026-12-15).

- `rig.mjs`: one Rigby2D skeleton per film character, built with the Rigby2D runtime in `../rigby2d_core`.
  - Bones: `root`, `body` (lean pivot), `hips` (the body's own shift), `head`, `brow_r`, `brow_l`, `lids`, arms
    `upperarm/forearm/hand_r|l`, legs `thigh/shin/foot/toe_r|l`, plain-pose hand targets `ik_hand_r|l` and leg channels `leg_r|l`.
  - Marker slots carry what the drawing needs: `view`, `dir`, `layer_arm_*` (front, behind, over), `layer_leg_*` (back, front, `_far`),
    `tgt_*` (a plain pose sets that hand). Face slots on the head: `expr`, `eyes`, `mouth`, `face_fx`.
  - Animations: `move/<library id>|<view>|<dir>|<cs>|<hand target>` keyed at the move's own seconds, `pose/<pose>|<view>|<dir>|...`,
    `face/<kit face>`, `mouth/<viseme>`, `blink/half`, `blink/closed`.
  - `writeMove/readMove`, `writePose/readPose`, `writeFace/writePart/readFace`: seed from the libraries, read back from the rig.
- Used by `templates/threejs_film/puppets.mjs` (every `svgFor`, `moveHands`, `moveFeet`, `poseHands`). `render.mjs` and
  `render_gpu.mjs` serve this folder and `rigby2d_core` with the character package, load `<episode>/rigby/<who>.rigby` when it
  exists, and save the rigs after every render (with PNGs rasterized from each image's SVG source).

## Editing a move or a face

1. Render once (`node templates/threejs_film/render.mjs <film.json> --storyboard`): it writes `<episode>/rigby/<who>.rigby`.
2. Open that file in the Rigby2D editor (or change it with the `rigby` CLI / MCP tools) and edit the animation.
3. Render again: the edit is drawn. To stop the next render from adding keys to an edited animation, set film.json
   `"rigby_locked": true` (all) or a list of animation names.

## Limits (today)

- An arm is stored as shoulder, elbow (the middle of the curve) and hand; the drawing is one smooth curve through those three
  points (the library drew a cubic, so a seeded arm can differ by a few pixels).
- Held props, a move's own drawn props and live cloth follow-through still come from the motion library each frame; they follow
  the rig's hands and legs.
- The 3D legs of `sit_chair` / `sit_floor` (`legs3d`) are drawn by the film from the move module, not from the rig.
- The editor shows each part as a small placeholder image; the film draws the full char2d character from the rig's numbers.
