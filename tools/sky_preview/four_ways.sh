#!/bin/bash
# four_ways.sh demo time weather [outdir] [5th cam]  -> outdir/four_<demo>_<time>_<weather>.png
# NO EDGE IN SIGHT check (CB 2026-12-16): north, east, south, west from the middle of the set, plus one more view (default from the west edge).
# Needs node, python3 with moderngl and PIL, and xvfb-run (Mesa). Rough preview without textures or characters, not a film render.
T=$(cd "$(dirname "$0")" && pwd); d=$1; t=$2; w=$3; O=${4:-.}; mkdir -p "$O"; cd "$O" || exit 1
[ -f sky_${t}_$w.json ] || node $T/dump.mjs sky_${t}_$w.json $t+$w >/dev/null
node $T/scene_dump.mjs $d $t $w sc_$d | head -1
i=0; for c in "0,-0.5,1.6,0,20,1.0" "0,-0.5,1.6,20,-0.5,1.0" "0,-0.5,1.6,0,-20,1.0" "0,-0.5,1.6,-20,-0.5,1.0" "${5:--30,4,1.6,10,2,0.8}"; do
  xvfb-run -a python3 $T/scene_preview.py sky_${t}_$w.json sc_$d v$i.png --cam $c >/dev/null; i=$((i+1)); done
python3 -c "
from PIL import Image
s=Image.new('RGB',(5*360,640))
for i in range(5): s.paste(Image.open('v%d.png'%i).resize((360,640)),(i*360,0))
s.save('four_${d}_${t}_${w}.png')"
rm -f v?.png; echo "$O/four_${d}_${t}_${w}.png"
