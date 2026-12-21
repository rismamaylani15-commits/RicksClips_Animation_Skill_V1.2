# Library: pitfall dan solution

Digabung dari beberapa berkas supaya jumlah file di zip di bawah 200. Tiap bagian diberi judul `## FILE: <path asli>`.



---
## FILE: library/INDEX.md

# Library index — read before every episode

## Pitfalls
- [dispose-null-breaks-video-renders](pitfall/dispose-null-breaks-video-renders.md) — CRITICAL [adopted]: prototype-call dispose for composer passes
- [stale-camera-nearfar-blurs-subject-in-video-only](pitfall/stale-camera-nearfar-blurs-subject-in-video-only.md) — CRITICAL [adopted]: per-frame uniform sync; sequence-vs-still QA
- [backlight-kills-rim-gate](pitfall/backlight-kills-rim-gate.md) — HIGH: on-axis halo fallback for screen-space rim
- [parallel-chrome-renders-kill-batches](pitfall/parallel-chrome-renders-kill-batches.md) — MED: one Chrome render job at a time; count stills vs request
- [sun-elevation-gates-ground-pools](pitfall/sun-elevation-gates-ground-pools.md) — MED: measure the lit-pool rgb before committing a sun change
- Also binding (kept in SKILL.md Gotchas until migrated): teal Kenney materials; cameras inside houses; ink pass before DOF; px params scale with resolution; Remotion temp fills the drive; backslash paths; silent audio track; scratch .ts in out/; film grain off; SFX peak-align not threshold-align [adopted].

- [vertical-frame-narrow-hfov](pitfall/vertical-frame-narrow-hfov.md) — HIGH: 9:16 hfov is ~0.56x; stage in depth, check lateral offsets
- [camera-key-arrive-vs-depart](pitfall/camera-key-arrive-vs-depart.md) — MED: key frame = ARRIVAL; park-creep then move
- [code-colour-is-not-screen-colour](pitfall/code-colour-is-not-screen-colour.md) — MED: measured screen colours are pipeline TARGETS; verify on a render
- [too-many-shots-reads-choppy](pitfall/too-many-shots-reads-choppy.md) — HIGH (CB): ~3-4 shots per 30 s; travel inside a shot, cut only on real jumps
- [captions-required](pitfall/captions-required.md) — HIGH (CB): captions ON, 1 white bold word + black outline at 60-74 % height, word-timed
- [blender-night-pipeline-gotchas](pitfall/blender-night-pipeline-gotchas.md) — HIGH: sRGB->linear, world volume kills sky, Freestyle card borders, absolute render paths, no PIL in Blender
- [density-below-reference](pitfall/density-below-reference.md) — HIGH (CB): measure density per frame (density_check.py G1-G5) and test-render each location before animating
- [floor-zfight-coplanar-surfaces](pitfall/floor-zfight-coplanar-surfaces.md) — CRITICAL (CB, goldrush): floor coplanar with a foundation flickers; 2-3 cm offset; flicker.py + zprobe
- [light-pops-in-one-frame](pitfall/light-pops-in-one-frame.md) — HIGH (CB, goldrush): fast lamp sines, cones/glints/puffs switching in 1 frame; slow curves, fades 10-15 frames
- [body-inside-furniture](pitfall/body-inside-furniture.md) — HIGH (CB, goldrush): marks behind the counter's back edge, only the arm crosses; check.mjs body_in_mesh
- [sliding-walk-linear-glide](pitfall/sliding-walk-linear-glide.md) — HIGH (CB, goldrush): linear move_s glide + leg cycle slides; foot-locked walks, stride matched to distance
- [drawn-face-shading-bands](pitfall/drawn-face-shading-bands.md) — HIGH (CB): card_shade amount/rim/far off in every stretch, forced in the render wrapper
- [shared-plan-folder-serialises-parallel-renders](pitfall/shared-plan-folder-serialises-parallel-renders.md) — HIGH: one shared out/plan + one lock queued 7 builders; never rm -rf a folder with junctions
- [sibling-stretch-folders-copied-sets](pitfall/sibling-stretch-folders-copied-sets.md) — MED: copied sets per stretch folder drift; one episode folder, merged sets with place keys
- [camera-fix-rounds-add-hops](pitfall/camera-fix-rounds-add-hops.md) — HIGH: fix rounds' fly-ins/outs took check_film to 4 FAIL; plan camera flow once per stretch, re-run check_film each round
- [costume-breaks-story-rule](pitfall/costume-breaks-story-rule.md) — MED: a top-hat extra digging read as the hero; costume check against the story's rules, not only the period

## Solutions
- [far-ink-fades-with-haze](solution/far-ink-fades-with-haze.md) — the reference drops ink on far architecture; fadeNear/Far 90/260, farOpacity 0.7
- [diegetic-vignette-light-pool](solution/diegetic-vignette-light-pool.md) — night vignettes are LIGHT POOLS, not post overlays; post vig stays at corner 0.86
- [flicker-scan-flicker-py](solution/flicker-scan-flicker-py.md) — tools/frame_checks/flicker.py: motion-aligned floor/one-frame flicker scan, FAIL = 2+ pop frames; z-probe for the cause
- [private-render-folder-per-stretch](solution/private-render-folder-per-stretch.md) — render_stretch.sh v2: private sNep/ per stretch, junctions to shared sets/cast/moves/voice
- [one-episode-folder-seeded-merge-proof](solution/one-episode-folder-seeded-merge-proof.md) — merge proven pixel-identical with --seed 1 (Math.random needs a seed for any comparison)

## Recipes / modules
- (grows per episode: hero props in templates/props/, transitions in story.ts TRANSIT, VFX cards)
- solution/render-lock-file-for-parallel-builders.md — lock file serializes only the Chrome render step, builders stay parallel
- pitfall/pale-heat-palette-breaks-sat-bar.md — heat states must stay saturated (ref 0.30-0.47); measure every new palette state before boarding; heads ≥22% frame width on character beats
- pitfall/headwear-eats-brow-acting.md — under a brim, brow-only expressions read identical; vary eye or mouth kind, and strip-test keys before animating
- solution/locked-look-package.md — the approved look is a package plus one check runner; episodes supply only props, staging and preset
- pitfall/old-gates-punish-no-ink.md — score no-outline frames with --style 3d; weave aliasing, grain direction, f/5.6, clamped lamps
- pitfall/materials-before-dense-scene.md — finish Stage A (full Python build in the toon look, polished until the gates pass) before any Stage B work


---
## FILE: library/README.md

# Learning library — how we get better with every episode (CB rule, 2026-11-04)

One markdown file per note in `library/<kind>/`. Kinds:
- **pitfall** — something that went wrong. Fields: Symptom, Cause, Fix, Detect (how to catch it
  automatically), Root cause, Permanent rule, Automation opportunity, Priority (CRITICAL/HIGH/MED/LOW).
- **solution** — a reusable technique that worked (what, why it works, reusable pattern).
- **recipe** — a story/staging structure that worked.
- **module** — a reusable prop/set/effect (code path or GLB).

## The loop (non-negotiable)
1. **BEFORE every episode and every big step:** read `INDEX.md`, open every note whose tags match.
2. **THE MOMENT something breaks and gets fixed:** write the pitfall right away — not at the end.
3. **AFTER every episode:** harvest — new solutions/modules/recipes, one line each into INDEX.md.
4. **A fix seen twice becomes code**: a kit helper, a preset, or a check in `tools/qa/` (the Detect
   line of every pitfall is written so a script can test it).
5. Never delete a note — supersede it (note the replacement in both files).

Provenance: notes marked [adopted] were taken from CB's production library (claude-animated-shorts)
after verification; everything else was earned here.


---
## FILE: library/pitfall/backlight-kills-rim-gate.md

# pitfall: a true backlight zeroes the rim light's own gate — HIGH (earned here)

**Symptom:** golden-hour characters show no rim exactly in backlit shots — the shots the rim exists for.
**Cause:** the rim gain was gated by `length(sunV.xy)` (screen-space sun direction); with the sun near the view
axis (az ~6°) that length is ~0.16 and `smoothstep(0.1,0.4,sl)` smothers the rim.
**Fix (cardshade.ts P2.7):** blend to a whole-silhouette HALO as the sun approaches the axis:
`back = 1 - smoothstep(0.12, 0.35, sl)` and `rim = warm * max(sideRim, 0.85 * back * halo) * ...` where halo
tests the alpha edge in ±x. The reference uses the same halo read (lottery ep trash-can POV).
**Detect:** render one backlit CU per episode; sample the silhouette edge for the rim colour; fail if absent.
**Root cause:** screen-space direction degenerates at the singularity. **Permanent rule:** every directional
screen-space effect needs an on-axis fallback. **Priority:** HIGH.


---
## FILE: library/pitfall/blender-night-pipeline-gotchas.md

# pitfall: Blender night-short gotchas (earned NIGHT WITCHES, 2026-11-05) — HIGH

1. **Colours written as sRGB but fed to Blender as linear** -> every set rendered 2-3x too bright. Blender colour sockets
   are LINEAR. Write palette values as sRGB (what you see) and convert once (`lin()` in build_nw.py).
2. **EEVEE world volume swallows the sky**: a world Principled Volume (even density 0.0009) attenuated the background
   to black and darkened every frame. Use the compositor mist pass for depth haze instead (cheap, keeps the sky).
3. **Freestyle draws card borders**: flat image cards (characters) got a rectangle ink box. Turn `select_border` off
   and keep cards in the excluded (NoInk) collection.
4. **`bpy.ops.render.render(write_still=True)` with a relative output path wrote nothing** (no error). Always pass
   absolute paths.
5. **Blender's bundled Python has no PIL**: any helper imported inside Blender must import PIL lazily (only when it
   actually paints a texture) or Blender aborts the build.
6. **Toon clouds from fused spheres**: voxel Remesh + Smooth modifiers turn sphere piles into one painted shape; without
   it Freestyle inks every internal intersection. Painterly noise on the toon band must be large-scale (object coords
   scale ~0.025 for 100 m clouds) or it reads as speckle.
7. **9:16 framing**: horizontal FOV is ~0.56x the vertical; aim at the subject, stage in depth (see
   vertical-frame-narrow-hfov.md).
8. **Billable cloud actions are blocked by the auto-mode permission guard** in this harness even with the user's go in a
   relayed note: plan a local fallback (parallel Blender processes, Freestyle is single-threaded per process).
**Priority:** HIGH.


---
## FILE: library/pitfall/body-inside-furniture.md

# pitfall: bodies stand inside counters and tables — HIGH (earned GOLDRUSH v2, CB 2026-11-15)

**Symptom:** CB on v2: "bodies in counter/table" (store counter, restaurant table). v3 still has the s5 Miner 2 % in the counter
for 3 frames of a whip (waived).
**Cause:** the character card planes stood inside the furniture's volume, and the characters are short next to a counter whose
top sits at their shoulder height, so the top runs on behind the body and reads as "she is IN the table".
**Fix:** marks behind the counter's/table's back edge; only the reaching arm crosses the top; move the props (coins, scale,
tag) to within reach instead of moving the body into the furniture. Walking past is no excuse.
**Detect:** `node tools/frame_checks/check.mjs <film.json>` test `body_in_mesh`: FAIL at 10 %+ of torso-hips-thighs inside a solid,
or one part cutting 15 %+ of the body width with 8 cm+ running on behind the card; tested on rests AND every 2nd frame between
rests (`--body-step 2`). Seats are known by name only (`seat|stool|bench|saddle|sofa|couch`, `--seat`). Proof copies:
`episodes/continue-goldrush-from-handoff-md-section-0f-bui/out/checker_test/`. A version with a FAIL is not sent to CB.
**Permanent rule:** CB_RULES 5 NO BODY INSIDE FURNITURE. **Priority:** HIGH.


---
## FILE: library/pitfall/camera-fix-rounds-add-hops.md

# pitfall: many small fix rounds, each adding fly-ins and fly-outs, make the measured camera worse — HIGH (earned GOLDRUSH v2 -> v3, 2026-11-15)

**Symptom:** check_film camera gates on goldrush: v2 = 1 FAIL (travel p90 1.48 s vs reference 2.1-6.3 s) + 4 WARN (rests
4.7 per 10 s, speed median, roll p99, one flicker); after the v3 fix rounds = 4 FAIL: rests 4.9 per 10 s, travel p90 1.2 s, roll
p99 2.4, whips 12.9/min. The camera hops between short moves instead of the reference's long flowing moves.
**Cause:** each fix round (gags, close-ups, restaging) patched its beat with its own fly-in/fly-out; nobody re-ran check_film
over the whole stretch after the rounds.
**Fix:** plan the camera flow ONCE per stretch (long travels that carry several beats); a fix round edits inside that flow
instead of adding moves. Goldrush v3 still needs a camera-only pass over all stretches (next big gain, HANDOFF 0i).
**Detect:** re-run check_film after EVERY fix round and compare with the previous round: any gate that got worse (rests per
10 s up, travel p90 down, whips per min up) blocks the round. Related: pitfall/too-many-shots-reads-choppy.md (cuts),
pitfall/camera-key-arrive-vs-depart.md.
**Priority:** HIGH.


---
## FILE: library/pitfall/camera-key-arrive-vs-depart.md

# pitfall: a "move then creep" leg that DEPARTS on its key frame shows each framing too early — MED (earned ONODA r1)

**Symptom:** the letter beat showed the NEXT set-up (the newspaper tree) while the narration was still on "letters".
**Cause:** the leg ease put the fast 92 % move at the START of the segment a->b, so the camera left framing `a` the
moment it arrived and reached `b` long before b.f. Key frames meant "depart", the shot table was written as "arrive".
**Fix (OnodaFilm.tsx camAt):** park first (creep 8 % of the way, never static), then the decisive `move`-frame leg
lands exactly ON b.f. Key frame = arrival frame, so a key can be authored as `word onset - lead`.
**Detect:** render the frame 2 f after each key word: it must show that key's framing.
**Priority:** MED.


---
## FILE: library/pitfall/captions-required.md

# pitfall: delivering without captions — HIGH (CB on ONODA, 2026-11-05)

**Symptom:** CB on ONODA: "is good but you forgot to put captions on it." The old skill rule said "no captions".
**Fix (standing rule, SKILL.md):** captions ON: one white bold word at a time with a black outline, centred at about
60-74 % of frame height (the measured reference style, references/reports/CONTEXT.md), timed to words.json word onsets.
Still no scene labels. Keep the faces the shot is about out of the caption band; mask the band before running any
measurement tool (the old camera census was fooled by an unmasked caption).
**Detect:** a final-QA check that the caption layer exists and that every word in words.json gets a card.
**Priority:** HIGH.


---
## FILE: library/pitfall/code-colour-is-not-screen-colour.md

# pitfall: a measured ON-SCREEN colour pasted as a CODE value lands darker — MED (earned ONODA scorecard r1)

**Symptom:** after setting toon.ts INK to the re-measured reference ink #231218, our rendered outline core read
(25,1,11): darker and greener-starved than the target (35,18,24). Day close-ups also failed the black-crush gate.
**Cause:** a character card's colour passes card shading (CHAR tint x ~0.86), the PBR-Neutral tone map toe and
the grade curve (GRADE_DAY2 ky[0] = 0 pressed blacks to zero) before it reaches the screen. A screen measurement is a
TARGET for the pipeline output, not an input value. The old #322228 was in fact close to right on screen.
**Fix (ONODA copy):** grade ky[0] 0 -> 0.035 (blacks to the measured ref black point (28,13,20)), INK code value
#2b1d21 -> screen core (30,11,18). Same idea as shade.ts `untone()` for sky/fog: invert the pipeline, then set.
**Detect:** after any colour-spec change, render one MCU and sample the darkest 5 % of the character outline.
**Permanent rule:** every spec colour is tagged CODE or SCREEN; SCREEN values are verified on a render. **Priority:** MED.


---
## FILE: library/pitfall/costume-breaks-story-rule.md

# pitfall: an extra's costume makes him read as the hero and breaks the story's rule — MED (earned GOLDRUSH, 2026-11-15)

**Symptom:** a top-hat extra in the digging line read as the hero digging, which contradicts the story's rule (the hero
does not dig).
**Cause:** the cast was checked only against the period (is a top hat right for the decade?), not against the story's rules
(which silhouettes belong to which role).
**Fix:** costume check against the story's rules as well as the period: the hero's signature piece (here the top hat) is never
worn by an extra; extras doing what the hero never does get clearly different silhouettes.
**Detect:** list each role's signature pieces (hat, colour, neckwear) in the cast sheet; before a board or render, grep every
film.json extra for the hero's signature preset/hat key in scenes where the script says the hero is absent or does not act.
**Priority:** MED.


---
## FILE: library/pitfall/density-below-reference.md

# pitfall: shipping at half the reference's detail density — HIGH (earned NIGHT WITCHES, CB 2026-11-07)

**Symptom:** CB asked for "maximum density, no empty space". NIGHT WITCHES measured edge density 0.046 vs the reference
night 0.086 and ~410 distinct shapes vs 736; sky, canyon and moon frames were sparse.
**Cause:** sets were built to look right on the board at half size; detail was never measured per frame, and Freestyle's
cost pushed toward fewer objects.
**Fix (standing rule):** DENSITY_RULES.md — gates G1-G7 per frame with tools/measure/density_check.py, a density
test render per location BEFORE animation, instanced scatter + hull ink so density does not cost render time.
**Detect:** density_check.py on a frame sample per shot at every QA round; any FAIL is reported with its gap.
**Priority:** HIGH.

**Rule update (CB 2026-11-09):** empty cells at or below his median for that light (night 18.8 %, day, golden and interior 14.6 %), measured with density_check.py --style 3d.


---
## FILE: library/pitfall/dispose-null-breaks-video-renders.md

# pitfall: `<primitive dispose={null}>` breaks video renders [adopted] — CRITICAL

**Symptom:** `fx.ink.dispose is not a function` when the React tree remounts mid-render (video only; stills fine).
**Cause:** R3F copies the `dispose={null}` prop onto the pass object itself, overwriting the class method.
**Fix:** never call `obj.dispose()` on a pass used via `<primitive dispose={null}>`; call the class method:
`InkPass.prototype.dispose.call(fx.ink)`. Applied in rick-shorts Bridge.tsx (2026-11-04).
**Detect:** grep for `\.dispose\(\)` on any object also rendered via `<primitive`; render a 2-shot video span crossing a remount.
**Root cause:** R3F prop-forwarding semantics on primitives. **Permanent rule:** prototype-call dispose for composer passes.
**Automation:** add the grep to the pre-render QA script. **Priority:** CRITICAL.


---
## FILE: library/pitfall/drawn-face-shading-bands.md

# pitfall: generated card shading puts shade bands on faces — HIGH (CB, GOLDRUSH v2 + LIGHTNING SPEAR, 2026-11-15)

**Symptom:** CB on goldrush v2: "shade on her face". On the spear hook frame CB had to say it twice (orange face rim,
horizontal streaks in hair).
**Cause:** the kit's generated card shading (card_shade amount / rim / far) draws light bands across the drawn faces.
**Fix:** card_shade amount 0, rim_amount 0, far off in every stretch. Goldrush forces it in the render wrapper
(`episodes/continue-goldrush-from-handoff-md-section-0f-bui/render_stretch.sh`), so a rebuilt film.json cannot bring it back.
The drawn face shadow stays (spear v2: castkit faceShadow, costume_shade.keep_drawn_light).
**Detect:** grep every film_s*.json and the wrapper for card_shade / rim_amount non-zero before a render; a face-crop strip of
each character per stretch before CB sees anything.
**Permanent rule:** CB_RULES 4 (no coloured light rim on a face, no horizontal hair streaks) and CB_RULES 5 (faces clean).
**Priority:** HIGH.


---
## FILE: library/pitfall/floor-zfight-coplanar-surfaces.md

# pitfall: floor flickers because two surfaces sit at exactly the same height (z-fighting) — CRITICAL (earned GOLDRUSH v2, CB 2026-11-15)

**Symptom:** CB on final v2: "0.11 floor is flicker", "0.54 floor flickering". Whole regions of the store's plank floor flipped
to flat grey stone for single frames as the camera crept (s2 f57, 69-72, 79-89; s5 f396-456, 640-700), and also with the camera
at rest (s5 f408-429). flicker.py: s2 f30-90 15 FAIL frames, floor pop max 26.3 grey levels; s5 pop max 10.3-14.1.
**Cause (proven):** the store floor top (FL 0.45 m, sets/store.js) was coplanar with the top of the hero lot's stone foundation
(`inst_stone`, sets/street.js line 344, top = deck zd = 0.45). Raycast probe: 466 of 1008 floor rays (s2) and 423 of 1512 (s5)
hit `floor_plank` and `inst_stone` at the SAME distance. Switching off post, every light or the sun did not remove it. The
builder's first guess (lamp shadows) was wrong: probe before guessing.
**Fix:** the hidden surface moved down: hero lot foundation top = zd - 0.03 (street.js, grep "FLICKER FIX"). After: 0 coplanar
rays, s2 pop max 0.22, s5 static-frame aba 0.12-0.42 (was 0.7-23.6).
**Detect:** `python tools/frame_checks/flicker.py <frames dir> --from a --to b` (exit 1 = FAIL) on every rendered stretch; for the
cause, the z-probe `episodes/continue-goldrush-from-handoff-md-section-0f-bui/out/flicker_fix/zprobe.js` (coplanar ray hits
must be 0). See solution/flicker-scan-flicker-py.md.
**Permanent rule:** CB_RULES 5 NO FLICKERING FLOOR. A surface placed under or inside another (floor over foundation, deck over
lot, decal on ground) gets a 2-3 cm offset; never reuse one height constant for two solids.
**Automation opportunity:** run the z-probe automatically on each set's first test render (needs a permanent scene hook
instead of the temporary `globalThis.__flk` line). **Priority:** CRITICAL.


---
## FILE: library/pitfall/headwear-eats-brow-acting.md

# pitfall: under a hat brim, brow-only expressions collapse into each other — MEDIUM (earned EP01 performance pass)

**Symptom:** two consecutive expression keys on a hatted character rendered as the SAME face
(Eli's "checked" vs "quiet.", Bigelow's "I" vs "built"), even though the Expr names differ.
**Cause:** `faceFront`'s hairline clamp holds brows below the hat/hair line, so a raised-brow
expression cannot raise. Pairs that differ only by brow angle (incredulous vs angry, serious vs
pensive) are identical under a low brim.
**Fix:** for a HATTED character, distinguish consecutive keys by EYE KIND or MOUTH KIND, never brow
angle alone. (EP01: "quiet." became `curious` — wide eyes + small open talk-o, which also reads the
word better; "built" became `wtf` — one eye blown wide.)
**Detect:** render the character's consecutive expression keys as a 3-up strip BEFORE animating —
the strip exposes collapsed pairs in one render. `PerfTest` composition in rick-shorts does this.
**Creativity gap:** the clamp is also an opportunity — a character who removes the hat gets a whole
second register of brow acting, which could mark the one beat where a character drops their guard.


---
## FILE: library/pitfall/light-pops-in-one-frame.md

# pitfall: lights and effects that change in one frame read as flicker — HIGH (earned GOLDRUSH v2/v3, CB 2026-11-15)

**Symptom:** floor/water flicker that is NOT z-fighting: the s5 store-night oil lamp pumped +-10 % at 1.5 and 3.8 Hz; a
light-shaft cone in the store switched on in one frame; new river glints flipped on/off at camera rest (s4 f33-61 per-pixel aba
on the water band 0.05 -> 2.18, p95 0.27 -> 6.88; flicker.py WARN frames 8 -> 17 in f16-74); dig puffs popped onto the gravel
at full .55 opacity in one frame.
**Cause:** a fast sine sum on a light intensity (sets/store.js lamp `.9 + .06 sin(9.1t) + .04 sin(23.7t)`), and on/off switches
with no ramp (cone in store.js, glints in sets/river_nature.js, puffs in sets/river.js).
**Fix:** slow, small lamp curve `.95 + .03 sin(2.2t) + .02 sin(3.7t)` (flame sprite unchanged). Every light, cone, glint or puff
fades in/out, never switches: v3 lead rule = fades over 10-15 frames; the shortest fade seen working = 4 frames (puffs
`.42 min(1, (d+1)/4) (1 - d/14)`; glints "fade over 4+ frames", episode FLICKER_FIX.md).
**Not flicker:** a smooth story ramp (s5 "nine weeks" day light, floor 102 -> 135 grey, second difference ~0): flicker.py
passes it on purpose.
**Detect:** flicker.py on the range: FAIL frames (pop) for floor-wide pops; a growing WARN list (aba > 1.5) for local glints.
Look at WARN frames: a flicker covering under half of the floor region never FAILs. Grep set files for a `sin(` factor above
~4 on any light intensity or opacity. **Priority:** HIGH.


---
## FILE: library/pitfall/materials-before-dense-scene.md

# pitfall: skipping the finished toon stage (CB 2026-11-09) — HIGH
The market street test went straight to materials and came out flat. A later test used plain colours as the first stage, which was also wrong. The approved airfield had two full stages: a complete Python build finished in the toon look and polished in rounds (Stage A), then the same scene converted to materials and engine light (Stage B).
**Fix:** finish Stage A and pass the gates before any Stage B work.
**Detect:** an episode with no Stage A page of rounds, scores and grids.


---
## FILE: library/pitfall/old-gates-punish-no-ink.md

# Inked gates misread the no-outline look
The inked-style thresholds scored the CB-approved look 3/7 and 4/7. Gates must be measured on frames in the same style: use density_check.py --style 3d. Also: fine weave (burlap, tarp) aliases to a checker at distance, wood grain bands must run along the plank, f/2.8 kills edges, lamps need a clamped emissive plus bloom threshold or they go white.


---
## FILE: library/pitfall/pale-heat-palette-breaks-sat-bar.md

# pitfall: "white-hot" heat palettes bleach below the reference saturation bar — HIGH (earned EP01 gate)

**Symptom:** CB rejected the storyboard: "colors look so fade.. rick clips all strong colors." August
beats measured sat_mean 0.10-0.19 vs the reference railroad's 0.30-0.47 (p75 0.42-0.72).
**Cause:** the set designer's August state used pale alkali ground + bright wash to say "hot" —
but the reference says HOT with saturated warm ochres, deep blue sky and the emissive worn band,
never with bleaching. Desaturation reads as faded, not heat. Compounding miss: character framing
drifted small (heads ~10 % of frame width vs the reference's 25-40 % in mediums).
**Fix:** rebuild hot states as saturated-warm; heat carried by emissives/shimmer/light warmth.
**Detect (gate check, automated):** before any board goes to CB, measure every panel:
PIL 200px thumb, HSV every 2nd px → require sat_mean ≥ 0.30 AND sat_p75 ≥ 0.45 on day exteriors;
and on character beats, key head width ≥ 22 % of frame width.
**Permanent rule:** every NEW palette/light state gets its sat numbers measured against the ref
cluster BEFORE it is boarded — states are style targets, not moods to invent freely.
**Creativity gap:** a "heat ladder" could keep saturation constant while shifting hue temperature
only (sage→ochre→ember) so seasonal cuts read as temperature, never as fading.


---
## FILE: library/pitfall/parallel-chrome-renders-kill-batches.md

# pitfall: a video render running beside a stills batch silently kills the batch — MED (earned here)

**Symptom:** bridge-stills.mjs exits early (24 of 90 stills) with no error in the filtered output; downstream
steps fail on missing files.
**Cause:** a full `remotion render` (30+ Chrome processes) starves the stills renderer's Chrome of RAM/CPU;
it dies mid-loop.
**Fix:** serialize — never run a video render and a stills batch at once; stop one (TaskStop) before the other.
**Detect:** compare the rendered-still count to the requested frame list length before any step that consumes them.
**Permanent rule:** one Chrome-based render job at a time per machine. **Automation:** the count check is one line
in any batch script. **Priority:** MED.


---
## FILE: library/pitfall/shared-plan-folder-serialises-parallel-renders.md

# pitfall: parallel stretch renders sharing one out/plan folder under one lock serialise every builder — HIGH (earned GOLDRUSH v2, 2026-11-15)

**Symptom:** 7 stretch builders queued behind each other; a dead render kept the lock 30 min and stalled all of them.
**Cause:** the kit reads `<film folder>/out/plan/`, and seven films shared one episode folder, so render_stretch.sh v1 copied
`out/plan_sN -> out/plan` and held ONE lock over the whole GPU wait (not only the copy), with no stale-lock release.
**Fix:** render_stretch.sh v2: each stretch renders from its own private folder `sNep/` (own out/plan), with directory
junctions to the shared sets/ cast/ moves/ voice/. No shared plan folder, no film-wide lock. See
solution/private-render-folder-per-stretch.md.
**Danger:** never `rm -rf` a folder that holds junctions: it can reach into the shared sets/cast/moves/voice. Remove the
junction links first, then the folder.
**Detect:** a lock file older than the longest expected render (~15 min) with no live render process = stale, report it;
grep a render wrapper for a lock taken before the GPU queue wait. Two parallel jobs writing the same out/plan = FAIL.
**Permanent rule:** never share one plan/output folder between parallel renders; a lock guards only the step that truly needs
it (see solution/render-lock-file-for-parallel-builders.md). **Priority:** HIGH.


---
## FILE: library/pitfall/sibling-stretch-folders-copied-sets.md

# pitfall: one film split over seven sibling folders, each with its own copy of the sets — MED (earned GOLDRUSH, 2026-11-15)

**Symptom:** goldrush lived in goldrush + goldrush-s2..s7, each with copied sets/cast/moves. The copies drifted: s5 kept an
older store.js (bottle/pans/lamp/scale spots, halo .55, coffee mill, ...); s2/s4/s5 cast.json lacked 2 of 6 roles; ep moves
existed in several versions. A set fix had to be made seven times.
**Fix:** one episode folder with ONE merged sets/ (master file + per-place keys, e.g. `places.store_night.store_v = "s5"`
restores s5's version; `places.<p>.joins {store, wharf}` replaces "file present in that folder"), one cast/, union of moves/,
film_s1..s7.json. Procedure and decisions: episode STATE.md. See solution/one-episode-folder-seeded-merge-proof.md.
**Detect:** more than one folder per film (rule: one folder per film, versions inside); `diff -r` of sets/ between stretch
folders shows any difference = drift.
**Priority:** MED.


---
## FILE: library/pitfall/sliding-walk-linear-glide.md

# pitfall: walks slide because the body glides on a linear move while the legs cycle — HIGH (earned GOLDRUSH v2, CB 2026-11-15)

**Symptom:** CB on v2: "sliding walk".
**Cause:** the character's place was moved by a linear `move_s` glide while the leg cycle ran on its own clock, so the planted
foot drifts over the ground.
**Fix (v3, every walk in the film):** foot-locked walks: the planted foot stays fixed in the world and the stride length is
matched to the distance covered (whole number of steps for the distance, stride retuned to fit).
**Detect:** no automatic check yet. Proposed: in check.mjs or the motion gate, track the planted foot's world position per
frame during a walk; drift over ~1-2 cm per frame = FAIL. Until then: step through every walk at 2 fps watching one foot.
**Permanent rule:** CB_RULES 5 NO SLIDING WALK. **Priority:** HIGH.


---
## FILE: library/pitfall/stale-camera-nearfar-blurs-subject-in-video-only.md

# pitfall: effect passes keep a stale camera near/far — DOF blurs the SUBJECT in video only [adopted] — CRITICAL

**Symptom:** the focus subject renders grey/smeared in the VIDEO while the background stays sharp; a fresh single
still of the same frame is sharp. Looks like a low-res card, impossible to see in still-based review.
**Cause:** EffectPass uniforms `cameraNear/cameraFar` (or `cameraNearFar`) are copied only at pass creation. Any
per-shot change of camera near/far leaves long-running render tabs with stale values → getViewZ mis-decodes depth
→ thin-lens CoC blurs the subject.
**Fix:** every frame after the camera update, sync all passes:
`composer.passes.forEach(p => { const u = p.fullscreenMaterial?.uniforms; if (u?.cameraNear) { u.cameraNear.value = cam.near; u.cameraFar.value = cam.far; } u?.cameraNearFar?.value.set(cam.near, cam.far); })`
plus `cam.updateMatrixWorld()` before `getWorldDirection()`. Guard applied in rick-shorts Bridge.tsx (2026-11-04)
even though our near/far is currently static.
**Detect:** sequence-vs-still check in render QA: render a span starting BEFORE any near/far/fov change and compare a
later frame to a fresh still (SSIM < 0.97 or subject sharpness below background = fail).
**Root cause:** postprocessing caches camera scalars. **Permanent rule:** per-frame uniform sync whenever the lens animates.
**Automation:** the sequence-vs-still check belongs in short_qa.py. **Priority:** CRITICAL.


---
## FILE: library/pitfall/sun-elevation-gates-ground-pools.md

# pitfall: sun elevation gates the warm ground pool non-linearly — MED (earned here)

**Symptom:** lowering the park sun from el 18 to 16 for longer sunset shadows killed the entire warm lawn pool
(ground rgb 131,134,97 warm at el 18 → 111,123,126 grey at el 16); the shot went day-grey, worse than before.
**Cause:** surrounding buildings' shadow line crosses the lawn between el 16 and 18 — occlusion is a hard gate,
not a gradient.
**Fix:** measure the lit-pool mean rgb at each candidate elevation BEFORE committing; get sunset from rim + warm
bounce + grade when geometry blocks the low sun.
**Detect:** patch-sample the hero ground area in a test still on any sun change; fail if chroma drops > 20 %.
**Permanent rule:** never tune sun angles blind; one still + one patch sample per candidate. **Priority:** MED.


---
## FILE: library/pitfall/too-many-shots-reads-choppy.md

# pitfall: one dissolve every ~4 s reads as "too many cuts" — HIGH (CB on ONODA, 2026-11-05)

**Symptom:** CB on ONODA: "i wish it had less cuts". The cut had 0 hard cuts but 8 shots / 18 framings / 7 dissolves
in 32.8 s; CB counts every dissolve as a cut.
**Fix (standing rule, SKILL.md):** travel the camera between framings INSIDE a shot (glides, aim.ts stations, camAt
legs) and hard-cut or dissolve only on a real location / time jump. Target about 3-4 shots per 30 s. Stage the story so
consecutive beats share a set (e.g. the leaflets, the three fakes and the campfire could all be one travelling jungle shot).
**Detect:** count shot changes in the shot table before building: > 1 per 8 s = rework the staging.
**Priority:** HIGH.


---
## FILE: library/pitfall/unloaded-schema-generation-call-wastes-credits.md

# pitfall: calling a paid generation tool with a guessed parameter name silently charges for the wrong output — HIGH (earned EP01)

**Symptom:** text_to_speech charged 1529 credits and returned the DEFAULT voice ("Hannah") instead of the
mandated facty voice — the guessed parameter `reference_id` was silently ignored (real name: `voice_id`).
**Cause:** the tool's schema was deferred/unloaded; the call was made from memory of a similar API.
**Fix:** ALWAYS load a paid generation tool's schema (ToolSearch select:) and read its parameter names
before the first call; verify the result echoes the requested voice/model before using the output.
**Detect:** every TTS/gen result names the voice/model used — compare to the request in the same turn.
**Permanent rule:** no paid call on a guessed schema. **Also learned:** facty voice natural pace ≈ 2.5 w/s
(s2.1-pro); drama-3 with [fast] direction came out SLOWER (122 s vs 95 s) — acting mode stretches; the
working recipe is s2.1-pro + internal-pause tightening + atempo ≤ 1.35. **Priority:** HIGH.


---
## FILE: library/pitfall/vertical-frame-narrow-hfov.md

# pitfall: in 9:16 the HORIZONTAL field of view is tiny — two-shots fall off the frame — HIGH (earned ONODA r1)

**Symptom:** first ONODA stills: 6 of 16 frames had the character half out of frame or missing, though every camera
"looked at" the right place. The stream two-shot had both people completely off-screen.
**Cause:** three.js `fov` is VERTICAL. At 1080x1920 the horizontal half-angle is atan(tan(fov/2) x 0.5625):
fov 34 -> only 19.4 deg wide in total. Visible width at distance d is about 0.34 d (fov 34) / 0.41 d (fov 40).
Two people 1.6 m apart need d >= 4.6 m at fov 34; a subject 13 deg off the look axis is already gone.
**Fix:** aim the look point AT the subject (or between the pair) and size the distance from width = 2 d tan(fov/2) x 0.5625.
Put the second subject behind the first along the view axis (OTS, depth staging) rather than beside it.
**Detect:** before rendering, project every cast position: lateral offset / (d x tan(fov/2) x 0.5625) must stay
within +-0.8. (A one-line check per key in the shot table.)
**Permanent rule:** stage vertical shots in DEPTH, not in width. **Priority:** HIGH.


---
## FILE: library/pitfall/voice-laugh-cut-by-envelope.md

# Pitfall: cutting a laugh out of a voice take by whisper's word times leaves part of it in

**Seen:** goldrush, 2026-11-14. A [laughing] tag turned "He's" into "hee hee hee" right after a shouted "Gold!". The first fix cut from whisper's "Hee" (4.36 s); the laugh really started at 4.08 s, so two laugh bursts stayed in and CB had to ask twice.
**Why:** whisper squeezes shouts and laughs (it put "Gold!" at 3.92-3.94 s); its word times are not the edges of non-speech sounds.
**Fix:** before any splice, print the loudness envelope (20 ms RMS in dB) from 0.5 s before to 0.5 s after the spot and cut at the real silence between the last word and the first burst. Check the envelope of the result: the cut span must read as silence.
**Prevent:** do not put [laughing] on a clause that starts with a short word ("He's", "And") right after a shout; use [excited] or [amused] there. Scan every take's transcript for hee/ha tokens.


---
## FILE: library/solution/diegetic-vignette-light-pool.md

# solution: the real vignette is a light pool in the scene

**What:** the reference's night "vignette" is an elliptical pool of cool light centred on the action (walls get
a soft slash; outside falls to deep navy) — made by LIGHT, not by a post overlay. Verifiers flag post-vignettes
as "cheap filter" the moment they pass ~0.86 corner/centre.
**Why it works:** a pool directs the eye like a stage spot and keeps corners alive (dark but coloured).
**Pattern:** post vig stays at the measured corner 0.86; mood vignetting comes from a wide spot/gradient pool +
one warm counter-pool (window/lantern). Source: burglar ep s001 study (railway_notes.md).


---
## FILE: library/solution/far-ink-fades-with-haze.md

# solution: far ink fades with the haze [adopted, verified against our measurements]

**What:** the reference's world ink is ~2.5-3 px near/mid but FADES toward the horizon and drops off far
architecture entirely; ours stayed constant to the horizon, which is exactly why our frame-wide edge-ink
coverage measured +14 % over the reference for four rounds.
**Why it works:** ink is a near-field clarity device; at distance the haze owns the image. Constant far ink
reads mechanical.
**Pattern:** ink.ts fadeNear 90, fadeFar 260, farOpacity 0.7 (applied 2026-11-04); verify edge-ink coverage
returns to ~45 % on the next full sample.


---
## FILE: library/solution/flicker-scan-flicker-py.md

# solution: flicker.py finds floor and one-frame flicker on rendered frames, camera motion explained away (GOLDRUSH 2026-11-15)

**What:** `python tools/frame_checks/flicker.py <frames dir> [--from a --to b] [--region floor|all] [--json rows.json] [--top 8]`,
about 0.55 s per frame (quarter size, numpy only). Frames t-1 and t+1 are aligned onto t (global phase correlation, block
search +-64 px, then +-2 px), so the camera's own move cancels out.
**Numbers:** pop = second difference of the median block change (a fade or ramp = 0); shim = 75th pct block residual after the
best shift; aba = one-frame up-down flips per pixel. FAIL frame = pop > 1.0 AND pop > 0.25 x shim; the range FAILs (exit 1) with
2+ FAIL frames. WARN = aba > 1.5 where shim < 8 (glints, shadow shimmer, but also acting: look first). Caption band 62-79 % of
height is masked.
**Calibration:** clean s3 harbour f0-238 (pop max 2.06) and s7 restaurant f0-172 (0.53) = 0 FAIL frames; the flagged v2
ranges = 5-15 FAIL frames each.
**Limits:** a flicker on under half of the floor region shows only as WARN; flights over 0.5 m per frame are not fully followed
(v3 still flags 2 fast s2 moves, f265 pull-out and f315 coin flight: motion, not light).
**Cause finder:** z-probe `episodes/continue-goldrush-from-handoff-md-section-0f-bui/out/flicker_fix/zprobe.js` (temporary
`globalThis.__flk = { scene, THREE }` line in the set's build function, then `bash render_stretch.sh sN --frames F --eval <abs path>`,
hook removed after). Bisect by switching off post / lights / sun on a deterministic re-render before blaming a light.
**Reusable pattern:** before/after re-renders at `--seed 1` on the same frames. Full write-up: that episode's FLICKER_FIX.md.
Fixes it led to: pitfall/floor-zfight-coplanar-surfaces.md, pitfall/light-pops-in-one-frame.md.


---
## FILE: library/solution/locked-look-package.md

# Locked look lives in a package, not in an episode
Problem: fine-tuning done inside one episode's script is lost for the next one. Fix: templates/blender_look/ + tools/check_episode.py; each episode only supplies props, staging and a preset. Detect: an episode build that defines its own materials or grade.


---
## FILE: library/solution/one-episode-folder-seeded-merge-proof.md

# solution: merge stretch folders into one episode folder and prove it pixel-identical with --seed 1 (GOLDRUSH 2026-11-15)

**What:** merge the stretch folders' sets into one sets/ with place keys (pitfall/sibling-stretch-folders-copied-sets.md), then
render the same 2 frames per stretch at scale 0.5 from the old folder and from the merged folder, both with `--seed 1`
(render_gpu option), and diff. Goldrush result: all 7 stretches mean 0.0000, max 0-1 grey level = PASS.
**Why the seed:** the kit draws some things from Math.random, so unseeded repeats of the SAME old folder already differ
(s7 mean 2.81 / 1.65, s2 0.12 / 0.05). Without a seed a real regression hides in that noise.
**Bugs the proof caught:** a ternary inside a colour string in the store.js heap rocks (s2 mean 5.8 / 17.7); a hit-flash
sprite created in s5 mode shifted Math.random (UUIDs) and moved the moths (s5 max 145). Rule from it: creating an extra object
changes every later random draw; keep the random order identical across modes.
**Detect / gate:** any refactor of sets, cast or folders = seeded before/after stills, mean < 0.01 and max <= 1 per stretch.
Also use `--seed 1` for every before/after comparison (flicker fixes did the same).


---
## FILE: library/solution/private-render-folder-per-stretch.md

# solution: one private render folder per stretch, junctions to the shared parts (GOLDRUSH render_stretch.sh v2, 2026-11-15)

**What:** `bash render_stretch.sh sN [render_gpu.mjs flags]` in
`episodes/continue-goldrush-from-handoff-md-section-0f-bui/` renders stretch N from `sNep/`: its own out/plan (from
out/plan_sN) and output, with directory junctions to the ONE shared sets/, cast/, moves/, voice/. The wrapper also forces face
shading off (pitfall/drawn-face-shading-bands.md).
**Why it works:** the kit only reads `<film folder>/out/plan/`; giving each stretch its own film folder removes the shared
resource, so parallel builders never wait on each other except in the GPU queue itself, while a set fix is still seen by
every stretch at once.
**Reusable pattern:** shared, read-mostly assets = junctions; per-job, written state = private folder. Delete such a folder
only after removing its junctions (never `rm -rf` through them).
**Replaces:** render_stretch.sh v1 (copy plan under one film-wide lock): pitfall/shared-plan-folder-serialises-parallel-renders.md.


---
## FILE: library/solution/render-lock-file-for-parallel-builders.md

# solution: lock file lets parallel builders share the one-Chrome-render rule

**Problem:** the pitfall "parallel-chrome-renders-kill-batches" forces one Chrome render at a time,
which used to serialize whole build agents even though their CODE work is independent.
**Solution:** run builders in parallel but gate only the render step with a lock file:
before each render, loop while `C:/remotion-tmp/render.lock` exists (sleep 15 s, give up + report
after 10 min), then create the lock, render ONE still, delete the lock. TEMP/TMP=C:/remotion-tmp as always.
**Why it works:** renders are seconds-long; builds are minutes-long. The lock serializes only the
scarce resource (Chrome) and keeps everything else concurrent.
**Used:** EP01 build wave (S1/S4 builder + S2/S3 builder rendering first-light stills concurrently).
**Detect misuse:** a stale lock older than ~15 min means a builder crashed mid-render — delete it.
**Creativity gap:** a tiny render-queue daemon could take named jobs and return stills to all
builders, letting N agents request renders without any waiting loops.

**Update 2026-11-15 (GOLDRUSH v2):** a lock held over the whole GPU queue wait, plus one shared out/plan folder, serialised 7
builders and a dead render kept the lock 30 min. The lock must cover only the scarce step, and parallel jobs must not share a
written folder at all: see pitfall/shared-plan-folder-serialises-parallel-renders.md and
solution/private-render-folder-per-stretch.md. Open (HANDOFF 0h spear): the shared GPU queue is not first-come; a ticket
queue is the planned fix.
