# Pose tracking report: input.mp4

- Input: 640x360, 25.003 fps, 836 frames (33.44 s). Model: pose_landmarker_full.task, delegate CPU, x86_64, 4 cores.
- CPU speed: 35.2 frames/s mean, 36.4 median (28.4 ms/frame, pose + hands); real time needs 25.
- Pose found in 836/836 frames (100.0 %). Lost runs: 0 (longest 0 frames).
- Timestamps: from the frame index, monotonic yes, step 40.00 ms (std 0.069, min 39, max 40).
- Actor scale: hip to ankle about 136 px (jitter below is in px; relative to the leg it is jitter / 136).

## Points under visibility 0.5 (counted as missing)

| point | frames | % |
|---|---|---|
| elbow_l | 836 | 100.0 |
| wrist_l | 836 | 100.0 |
| pinky_l | 836 | 100.0 |
| index_l | 836 | 100.0 |
| thumb_l | 836 | 100.0 |
| knee_l | 10 | 1.2 |
| ankle_l | 5 | 0.6 |

## Jitter: median |second difference| per frame, px (One Euro min_cutoff 1.5, beta 0.05)

| point | raw | smoothed | cut |
|---|---|---|---|
| nose | 0.22 | 0.10 | 54 % |
| shoulder_l | 0.54 | 0.23 | 58 % |
| shoulder_r | 0.26 | 0.12 | 53 % |
| wrist_l | nan | nan | nan % |
| wrist_r | 0.96 | 0.73 | 23 % |
| hip_l | 0.93 | 0.49 | 48 % |
| hip_r | 0.57 | 0.24 | 58 % |
| knee_l | 2.18 | 1.33 | 39 % |
| knee_r | 2.28 | 1.41 | 38 % |
| ankle_l | 2.71 | 2.02 | 25 % |
| ankle_r | 2.56 | 2.00 | 22 % |
| toe_l | 3.31 | 2.36 | 29 % |
| toe_r | 3.10 | 2.30 | 26 % |
