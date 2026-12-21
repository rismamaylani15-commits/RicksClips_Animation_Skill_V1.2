#!/bin/sh
# Satu video manusia -> pelacakan pose + retarget Rigby2D.  sh jalankan.sh VIDEO.mp4 out/NAMA [--treadmill auto|on|off]
set -e
VID="$1"; OUT="$2"; shift 2
python3 -I tools/track.py "$VID" "$OUT" --model models/pose_landmarker_heavy.task --hands models/hand_landmarker.task
node tools/retarget.mjs "$OUT" "$@"
node tools/play_check.mjs "$OUT/rigby2d_rig_with_mocap.json"
