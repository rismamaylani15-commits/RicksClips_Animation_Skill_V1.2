# The final: plan, QC gate (frame_checks every frame + camsafe, stops on FAIL), the full film at 1080x1920 (software render),
# the sound (music, ambience, keyword pops, mix), the mux -> out/norton_final.mp4, then QC post (check_film, 2 fps sheets, sfx-tool check).
set -e; cd "$(dirname "$0")"; bash rebuild.sh
bash ../../tools/qc_gate.sh pre film.json
(cd ../../templates/threejs_film && node render.mjs ../../episodes/norton/film.json --animatic --scale 1)
(cd sound && python3 music.py && python3 ambience.py && python3 mix.py)
ffmpeg -y -v error -i out/animatic.mp4 -i sound/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/norton_final.mp4
bash ../../tools/qc_gate.sh post film.json out/norton_final.mp4
