# interact_check

Checks the character-prop interactions of a film (film.json `"interact"`, compiled by `templates/threejs_film/interact.mjs`) with numbers from the live scene.

    python tools/film_plan.py check <film.json>
    node tools/interact_check/check.mjs <film.json> [--frames a-b] [--step 2] [--software]
    python3 tools/interact_check/events_mix.py <ep>/out/interact_events.json <ep>/sound/map.json <ep>/sound/contacts.wav

Checks (thresholds: `--slide .02 --spin 30 --surf .015 --tip .015 --plane .3`): hand_slide, grip_off, two_hand, spin_jump, rest_float, rest_sink,
in_surface, tip_miss, tip_in, contact_timing, scale, off_plane, grip_fit (what each means: the top of `page_interact.js`).
Writes `out/interact_check.md`, `out/interact_check.json` and `out/interact_events.json` (grab, release, set_down, impact, cut, open, close,
scrape_start, scrape_stop, each with its frame). Exit 1 on any FAIL.

Not checked: finger-by-finger contact (the cast's hands are round fists; the grip style lives in the 3D ink fist), elbow bend angles
(the arm is solved at its fixed length, so it cannot stretch; an arm that cannot reach shows as hand_slide).
