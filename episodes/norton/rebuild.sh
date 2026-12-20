# film.json from make_film.py, then two rounds of: plan check, edge_hide (hides a side figure the frame edge cuts, pans the camera onto a cut lead); then the plan check
set -e; cd "$(dirname "$0")"; python3 make_film.py
for i in 1 2 3 4; do python3 ../../tools/film_plan.py check film.json > /dev/null 2>&1 || true; r=0; python3 ../../tools/edge_hide.py film.json || r=$?; [ $r = 2 ] || break; done
python3 ../../tools/film_plan.py check film.json 2>&1 | grep -E "FAIL|RESULT" || true
