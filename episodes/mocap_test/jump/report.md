# Pose tracking report: input.mp4

- Input: 1280x676, 25.000 fps, 496 frames (19.84 s). Model: pose_landmarker_full.task, delegate CPU, x86_64, 4 cores.
- CPU speed: 31.3 frames/s mean, 34.0 median (32.0 ms/frame, pose + hands); real time needs 25.
- Pose found in 496/496 frames (100.0 %). Lost runs: 0 (longest 0 frames).
- Timestamps: from the frame index, monotonic yes, step 40.00 ms (std 0.000, min 40, max 40).
- Actor scale: hip to ankle about 282 px (jitter below is in px; relative to the leg it is jitter / 282).

## Points under visibility 0.5 (counted as missing)

| point | frames | % |
|---|---|---|
| elbow_l | 496 | 100.0 |
| wrist_l | 488 | 98.4 |
| pinky_l | 490 | 98.8 |
| index_l | 488 | 98.4 |
| thumb_l | 486 | 98.0 |
| knee_l | 496 | 100.0 |
| knee_r | 2 | 0.4 |
| ankle_l | 451 | 90.9 |
| ankle_r | 210 | 42.3 |
| heel_l | 372 | 75.0 |
| heel_r | 149 | 30.0 |
| toe_l | 317 | 63.9 |
| toe_r | 215 | 43.3 |

## Jitter: median |second difference| per frame, px (One Euro min_cutoff 1.5, beta 0.05)

| point | raw | smoothed | cut |
|---|---|---|---|
| nose | 3.14 | 2.30 | 27 % |
| shoulder_l | 4.41 | 3.15 | 29 % |
| shoulder_r | 3.60 | 2.66 | 26 % |
| wrist_l | 3.71 | 2.61 | 30 % |
| wrist_r | 7.14 | 5.52 | 23 % |
| hip_l | 3.50 | 2.48 | 29 % |
| hip_r | 2.96 | 2.02 | 32 % |
| knee_l | nan | nan | nan % |
| knee_r | 3.77 | 2.31 | 39 % |
| ankle_l | 2.53 | 1.65 | 35 % |
| ankle_r | 3.40 | 2.54 | 25 % |
| toe_l | 5.95 | 3.57 | 40 % |
| toe_r | 4.93 | 3.38 | 31 % |
