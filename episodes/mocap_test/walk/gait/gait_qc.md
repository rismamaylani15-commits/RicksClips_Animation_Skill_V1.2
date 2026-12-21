# Gait QC: hip and knee per gait cycle

| source | cycles | cycle s | hip range deg | knee range deg | knee peak flex deg | hip shape r | knee shape r |
|---|---|---|---|---|---|---|---|
| reference (gait-analysis) | 55 | 2.33 | 27.0 | 42.0 | -45.2 | 1.00 | 1.00 |
| person (MediaPipe, right) | 24 | 1.20 | 29.2 | 55.1 | -57.7 | 0.95 | 0.96 |
| rig (Rigby2D, right) | 23 | 1.36 | 31.9 | 49.5 | -49.7 | 0.94 | 0.87 |
| rig (Rigby2D, left) | 23 | 1.36 | 29.2 | 36.5 | -36.8 | 0.98 | 0.94 |

- Rig keeps the person's hip range 109 %, knee range 90 %; shape match person vs rig: hip r 0.98, knee r 0.89.

r = correlation of the mean cycle curve with the reference (best phase shift). Reference: nihalanas/gait-analysis ideal_data (MIT), its source is not stated.
