# Pose tracking report: input.mp4

- Input: 1920x1080, 25.000 fps, 66 frames (2.64 s). Model: pose_landmarker_full.task, delegate CPU, x86_64, 4 cores.
- CPU speed: 23.5 frames/s mean, 24.3 median (42.6 ms/frame, pose + hands); real time needs 25.
- Pose found in 66/66 frames (100.0 %). Lost runs: 0 (longest 0 frames).
- Timestamps: from the frame index, monotonic yes, step 40.00 ms (std 0.000, min 40, max 40).
- Actor scale: hip to ankle about 578 px (jitter below is in px; relative to the leg it is jitter / 578).

## Points under visibility 0.5 (counted as missing)

| point | frames | % |
|---|---|---|
| elbow_l | 66 | 100.0 |
| wrist_l | 9 | 13.6 |
| pinky_l | 14 | 21.2 |
| index_l | 8 | 12.1 |
| thumb_l | 8 | 12.1 |
| knee_l | 66 | 100.0 |
| ankle_l | 61 | 92.4 |
| heel_l | 66 | 100.0 |

## Jitter: median |second difference| per frame, px (One Euro min_cutoff 1.5, beta 0.05)

| point | raw | smoothed | cut |
|---|---|---|---|
| nose | 6.57 | 5.08 | 23 % |
| shoulder_l | 4.56 | 3.34 | 27 % |
| shoulder_r | 4.21 | 3.40 | 19 % |
| wrist_l | 5.05 | 3.24 | 36 % |
| wrist_r | 3.45 | 2.10 | 39 % |
| hip_l | 1.22 | 0.52 | 58 % |
| hip_r | 0.72 | 0.28 | 61 % |
| knee_l | nan | nan | nan % |
| knee_r | 1.02 | 0.42 | 59 % |
| ankle_l | 20.82 | 10.51 | 50 % |
| ankle_r | 1.39 | 0.70 | 49 % |
| toe_l | 16.91 | 8.41 | 50 % |
| toe_r | 2.35 | 1.01 | 57 % |
