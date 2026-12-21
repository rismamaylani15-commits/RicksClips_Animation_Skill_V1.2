#!/bin/sh
# Satu klip manusia -> human-motion-tests/GERAKAN.  sh uji_gerakan.sh VIDEO GERAKAN [objects.json]
# GERAKAN: running jump-landing bending sitting-standing body-turning arm-raising picking-object hammer-action
set -e
VID="$1"; T="$2"; OBJ="$3"; D=human-motion-tests/$T; W=$(mktemp -d)/kerja.mp4
mkdir -p "$D"; cp "$VID" "$D/input-original.${VID##*.}"
ffmpeg -v error -y -i "$VID" -an -vf "scale='if(gt(iw,ih),1280,-2)':'if(gt(iw,ih),-2,1280)'" -c:v libx264 -crf 18 -pix_fmt yuv420p "$W"
python3 -I tools/track.py "$W" "$D" --model models/pose_landmarker_heavy.task --hands models/hand_landmarker.task ${OBJ:+--objects "$OBJ"}
python3 -I tools/metrics.py "$D" "${T%%/*}"
node tools/retarget.mjs "$D"
python3 -I tools/suite_report.py human-motion-tests human-motion-tests/sources.json
