# The final: plan check, the full film at 1080x1920 (software render), the sound (music, ambience, keyword pops, mix), the mux -> out/norton_final.mp4
set -e; cd "$(dirname "$0")"; bash rebuild.sh
(cd ../../templates/threejs_film && node render.mjs ../../episodes/norton/film.json --animatic --scale 1)
(cd sound && python3 music.py && python3 ambience.py && python3 mix.py)
ffmpeg -y -v error -i out/animatic.mp4 -i sound/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/norton_final.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/norton_final.mp4
