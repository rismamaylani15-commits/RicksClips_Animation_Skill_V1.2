# Real human video test: WALK (2026-12-21)

Verdict: **walk passes on this one clip.** The other 8 movements are NOT tested: no licensed real-person video for them is here yet. Nothing is integrated into the production pipeline.

Source: `gait_video4` from nihalanas/gait-analysis (MIT). 640x360, 25 fps, 836 frames (33.4 s), side view, person on a treadmill. The repo does not state the video's source or the person's consent, so the video files stay out of git.

## Outputs (this folder; videos and data are local only, not in git)
1. Original: `input.mp4`
2. Skeleton video: `skeleton.mp4` (raw grey, smoothed colour, red where visibility < 0.5)
3. JSON: `track.json` (33 landmarks x, y, z, visibility, presence per frame, timestamps, world points, smoothed, hands)
4. CSV: `landmarks.csv`
5. CPU FPS report: `report.md`
6. Missing landmarks and jitter: `report.md`
7. Rigby2D preview: `preview.mp4` (left the skeleton, right the rig) and the rig `rig/crum_mocap.rigby` (animation `move/mocap_walk`), numbers in `rig/retarget.json`

Commands:
```
python3 tools/mocap/track_pose.py <video> <outdir> --hands
node tools/mocap/retarget.mjs <outdir>/track.json episodes/motion_proto/rigby/crum.rigby <outdir>/rig --name move/mocap_walk --treadmill
python3 tools/mocap/preview.py <outdir>/skeleton.mp4 <outdir>/rig/bones.json <outdir>/preview.mp4
```

## QC
| Check | Result | Verdict |
|---|---|---|
| Video processed | 836/836 frames, pose found in 100 %, 0 lost runs | PASS |
| CPU speed | 35.2 frames/s mean (pose + hands, 4 cores, no GPU); real time needs 25 | PASS |
| Timestamps | from the frame index, monotonic, step 40.00 ms | PASS |
| Skeleton follows | legs, hips, torso, head and near arm follow the person in the overlay | PASS |
| Landmarks stable | smoothed jitter: shoulders 0.2 px, knees 1.4 px, ankles 2.0 px, toes 2.3 px (leg 136 px, so about 1.5 %) | PASS |
| Missing points | far (left) arm hidden behind the body in 100 % of frames; left knee 1.2 %, left ankle 0.6 % | WARN: far arm not tracked |
| Foot sliding | fully pinned frames (r 386, l 365): median 0.1 / 1.4 rig units per frame, p95 2.8 / 3.5 (rig leg 339, so p95 about 1 %); the 4 fade frames at each end of a step roll (heel strike, heel-off) | PASS |
| Gait realism (vs gait-analysis normal gait) | `gait/gait_qc.md`: rig keeps the person's hip range 118 %, knee range 92 %; mean cycle shape person vs rig hip r 0.98, knee r 0.92; knee change per frame p99 rig 12-14 deg, person 15 deg | PASS |
| Playable in Rigby2D | `crum_mocap.rigby` loads, `move/mocap_walk` 836 frames, 5251 keys; the preview plays it | PASS |

## Fixes made during the test
- Torso drawn 90 degrees sideways: the solve runs on a copy with the body bone turned upright, then the keys move to the real rig.
- Legs left behind: the hip motion goes to `root`, which carries the legs.
- Treadmill made the planted foot slide back: `--treadmill` adds the belt speed back. The belt is read from ankles near the floor (-4.23 px per frame); the first version read it from slow feet (-2.50) and strides came out a third short.
- Root drifted 514 units over 33 s: patched copy `tools/mocap/mocap_patched.mjs` (root anchor = lowest foot point; `stillCamera` takes the hip path directly from the fixed camera). The vendored Rigby2D core is not edited.

- Gait QC (`tools/mocap/gait_qc.py`, reference curves from nihalanas/gait-analysis `ideal_data`, MIT) found two retarget faults, both fixed in `mocap_patched.mjs`:
  - PATCH 3: in double support the trailing foot pulled the hips down 18 units (leading knee buckled to -39 deg) and the hips popped back up the frame it lifted. The drop is now capped at 1.2 % of the leg; past it the trailing heel rises.
  - PATCH 4: the foot pin switched on and off in one frame (knee jumps of 40-49 deg). It now fades in and out over 4 frames.
  - PATCH 5: a foot's pin is the actor's ankle over the whole contact (median), not the rig's ankle on the landing frame (the stance knee buckled to -27 deg).
  Before the fixes: knee shape r 0.71, hip range 129 %.

## Still open
- Far arm: the rig's left arm has no data on a side view. Needs a front or 3/4 view, or a mirrored near arm.
- Hand Landmarker runs and its points are in `track.json`, but grasping is not tested (no pick-up clip).
- Not tested: run, jump and land, bend, sit and stand, turn, raise hands, pick up, use a tool. Each needs a real-person clip with a clear licence.
