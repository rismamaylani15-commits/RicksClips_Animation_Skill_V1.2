# film.json from make_film.py, then the plan check (FAIL lines and the result)
set -e; cd "$(dirname "$0")"; python3 make_film.py
python3 ../../tools/film_plan.py check film.json 2>&1 | grep -E "FAIL|RESULT" || true
