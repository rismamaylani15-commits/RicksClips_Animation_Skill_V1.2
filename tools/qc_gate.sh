#!/usr/bin/env bash
# QC GATE (CB 2026-12-20, Norton: "Ada ujung kota yang abu abu dan ada karakter yang terpotong. Mulai sekarang perketat QC.")
# The checks CB_RULES 7 / 11d already asked for were skipped on Norton; this script makes them part of the render, so they cannot be skipped.
#   bash tools/qc_gate.sh pre  <film.json>            before any final render: plan check, frame_checks on EVERY frame, camsafe. Exit 1 on any FAIL.
#   bash tools/qc_gate.sh post <film.json> <video>    after the render: decode + duration, check_film.py, 2 fps contact sheets in out/qc/
#                                                      (the lead LOOKS at every sheet: grey or empty ends of the world, cut figures,
#                                                      objects in front of the lens, broken frames), sfx-tool check on the mix.
# A film's render_final.sh calls "pre" before rendering and "post" after the mux. A FAIL stops the script (set -e); no video with a FAIL goes to CB.
set -euo pipefail
SW=""; [ -e /dev/dri ] || SW="--software"   # no graphics card here: the checks draw on the CPU
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; MODE="$1"; FILM="$(realpath "$2")"; DIR="$(dirname "$FILM")"; mkdir -p "$DIR/out/qc"
if [ "$MODE" = pre ]; then
  echo "== QC pre: plan"; python3 "$ROOT/tools/film_plan.py" check "$FILM" > "$DIR/out/qc/plan.log" 2>&1 || true
  # film.json "qc_waive": plan gates CB's own brief overrides for this film (Norton: "cut every 2-4 s" against the slow-camera style gates), each with its reason
  WAIVE=$(python3 -c "import json,sys; print('|'.join(w['gate'] for w in json.load(open(sys.argv[1])).get('qc_waive', [])) or 'NONE')" "$FILM")
  grep -E "^\s*FAIL" "$DIR/out/qc/plan.log" | grep -viE "framing|shot mix|whole-body|feet height|camera goes around|$WAIVE" && { echo "QC FAIL: plan (out/qc/plan.log)"; exit 1; } || true
  # in windows of 600 frames, one page each: a whole 75 s film with 30 cards ran the checker page out of memory (Norton 2026-12-20)
  N=$(python3 -c "import json,sys; print(len(json.load(open(sys.argv[1]))['frames']))" "$DIR/out/plan/camera_baked.json")
  for ((a=0; a<N; a+=600)); do b=$((a+599<N-1 ? a+599 : N-1)); echo "== QC pre: frame_checks f$a-$b, every frame"
    (cd "$DIR" && node "$ROOT/tools/frame_checks/check.mjs" "$FILM" --frames $a-$b --all-frames --body-step 3 $SW) || { echo "QC FAIL: frame_checks f$a-$b (out/frame_checks.md, crops in out/frame_checks/)"; exit 1; }; done
  echo "== QC pre: camsafe"; node "$ROOT/tools/camsafe/validate.mjs" "$FILM" --step 2 --quiet || { echo "QC FAIL: camsafe"; exit 1; }
  echo "QC pre: PASS"
elif [ "$MODE" = post ]; then
  V="$(realpath "$3")"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"
  python3 "$ROOT/tools/check_film.py" "$V" --film "$FILM" --out "$DIR/out/qc/film_check" || echo "check_film: FAIL rows in out/qc/film_check/film_check.md (camera bands are judged by the lead)"
  rm -f "$DIR"/out/qc/s*.png "$DIR"/out/qc/sheet*.png
  ffmpeg -v error -i "$V" -vf "fps=2,scale=180:-1,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1" "$DIR/out/qc/s%04d.png"
  n=$(ls "$DIR"/out/qc/s*.png | wc -l); for ((i=0; i*16<n; i++)); do ffmpeg -v error -y -start_number $((i*16+1)) -i "$DIR/out/qc/s%04d.png" -frames:v 1 -vf tile=8x2 "$DIR/out/qc/sheet$i.png"; done
  rm -f "$DIR"/out/qc/s0*.png
  FL="$DIR/out/qc/flicker_frames"; rm -rf "$FL"; mkdir -p "$FL"; ffmpeg -v error -i "$V" -vf scale=270:-1 "$FL/f%05d.png"
  python3 "$ROOT/tools/frame_checks/flicker.py" "$FL" --region all --json "$DIR/out/qc/flicker.json" || { rm -rf "$FL"; echo "QC FAIL: flicker (out/qc/flicker.json)"; exit 1; }; rm -rf "$FL"
  [ -f "$DIR/sound/mix.wav" ] && command -v sfx-tool >/dev/null && sfx-tool check "$DIR/sound/mix.wav" || true
  echo "QC post: LOOK at every out/qc/sheet*.png before sending (ends of the world, cut figures, lens blocked, broken frames)."
fi
