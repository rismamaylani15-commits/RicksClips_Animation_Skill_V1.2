# Study: "Why Perfect Railroads Don't Work" (reference #25), two passes, 2026-11-24

CB 2026-11-24: "analyse this video before we start the train video ... analyse it twice to update the skill".
Six points: (1) graphic style and script, (2) character motion, (3) cut rhythm and transitions, (4) camera,
(5) background and scene, (6) text and motion graphics, (7) timing: smooth or choppy, squash and stretch.
Only our own numbers and words are kept here. No frames, transcript or caption text were copied into the skill
(frames stayed in the scratchpad; REFERENCE_VIDEOS.md rule).

## The video and the instruments
1080x1920, 30 fps, 65.17 s, 1955 frames, h264 4.3 Mbps, AAC 44.1 kHz; -14.1 LUFS, LRA 3.2, peak -2.2 dBFS.
Instruments (all ours): `tools/measure/film_motion.py` (speed, holds, travels, whips, cuts), `cam_track.py`
(9-tile sub-pixel camera fit), `density_check.py --style 3d --day` (81 frames), ffmpeg ebur128, faster-whisper
word times (218 words), and the new `tools/measure/caption_stats.py` (made for this study; it reproduces the
numbers below on the video). Pass 2 = frame-by-frame sheets (every frame around each change, 1-frame steps
around the mouth), made to check what pass 1 could not see.

## PASS 1 (numbers) versus PASS 2 (looking): what changed
| Question | Pass 1 said | Pass 2 found |
|---|---|---|
| How many cuts? | 3 hard cuts (0.46 per 10 s) | The 3 hard cuts are all HIDDEN (see point 3). And at least 9 more scene changes are 6-8 frame dissolves the cut detector cannot count while the camera moves. So the place changes are 12 or more, not 3. |
| Captions | first detector found them in 15 % of frames | detector was wrong (white text on a 360 px gray copy); full-width band crop: captions in 99 % of frames. |
| Lip sync | not measurable by number | mouth is a solid dark shape that changes EVERY frame (see point 2). |
| Camera at rest | cam_track: 2.8 % hold, 16 % drift, 81 % move | the old census line (48 % rest / 31 % drift / 21 % move, 5.3 moves per 10 s) uses another definition; both are kept (see point 4). The film is never frozen, but it is not always flying either: the "rest" is a slow constant push-in. |
| Squash and stretch | nothing measured | none on bodies. The stretch comes from lens and perspective (see point 7). |
| Density | 12 % of stills under 0.08 | those are all inside fast blurred flights, the macro and the last frame. Our gate "none under 0.08" is stricter than Rick on moving blur. |

## 1. Graphic style and script (short)
- Look: a toon 3D world, characters are flat drawn cards in it (same as our cast cards). Frame: luma mean 0.45,
  luma std 0.20, saturation median 0.48 (p2 0.13, p98 0.89), chroma 57.9, 3 depth layers, empty-space share 16.7 %.
  Edge density median 0.155 (46 of 81 stills at or above 0.14).
- Script: 218 words in 65.2 s = 3.36 words/s (ours: 2.73 on ship-cannons), 18 sentences, 10 gaps over 0.25 s, 3.1 s
  of gap in total. Hook is the paradox itself in 9 words, an action sentence (somebody sawing gaps into a railroad).
  The setting arrives at 3.5 s with a "You see," pivot. There is a mocking line from the rich character, and the last
  line is the irony payoff; the picture answers it (the track kicks sideways like a snake, then an explosion and two
  shocked faces). The end is a hard cut on a white flash.
- 16 shots listed by eye, 4.1 s on average, range 1.0-8.3 s.

## 2. Character motion
- Lip sync is amplitude-driven, not per-phoneme. At 1-frame resolution the mouth is one dark shape that changes
  every frame between slit, oval, small "o" and wide open, about 5 openings per second. Mouth area against the
  audio envelope: r about 0.55 at lag -1..+1 frame (a crude metric); the mouth is in step with the voice within
  about 1 frame.
- Brows and eyes change as hard swaps and are HELD 3-12 frames (half-lid stare, one raised brow, round wide eyes,
  closed happy eyes while sawing). The mouth moves on ones, the eyes hold: that mix is what reads as acting.
- A "take": smile to wide eyes in 1-2 frames (the rich man). A hat is launched in a ballistic arc with about 200
  degrees of spin over about 8 frames. Anger: the face fills with purple from the chin upward over about 10 frames,
  then steam puffs at both ears; a puff scales up over 4-5 frames and then drifts.
- Characters are on screen about 2/3 of the time (by eye, 130 half-second samples). They walk and glide as sliding
  cards (the engineer slides out of frame with a worried face); there is no walk cycle.

## 3. Cut rhythm and transitions
- 3 hard cuts in 65 s. ALL THREE ARE HIDDEN: at 3.7 s a locomotive and smoke pass the lens and a radial speed streak
  decays for about 10 frames; at 10.0 s the cut sits inside heavy motion blur with the next scene ghosted in; at 64.2 s
  it is a white explosion flash (white-out frames 1929-1931).
- At least 9 dissolves of 6-8 frames (about 11.6 s, 13.6, 21.5, 26.2, 31.2, 36.0, 47.8, 54.4, 59.4 s), always while
  the camera keeps moving through them; some carry a radial streak overlay that decays over 15-20 frames, one is a
  swish through a blank colour field (frames 649-653), one a foreground pole passing the lens and then a push
  through a window (784-790). Total at least 12 place changes in 65 s, about 1.8 per 10 s.
- Our ship-cannons has 13 takes in 48.6 s with 12 HARD cuts. The rate of changes is nearly the same; the KIND is not.
- Shot length 1.0-8.3 s, mean 4.1 s; the long ones are flights, not holds.

## 4. Camera
- Two readings, both true, because the definitions differ.
  film_motion + cam_track at 720p: speed p50 7.26 px/f, p90 27.4, peak 64; hold (under 0.3 px/f) 2.8 %, drift (under 2)
  16.2 %, move (2 or more) 81 %; 10.3 moves per 10 s, move peak median 20.6 px/f (p25-p75 14.5-30.8), attack 7 f,
  release 8 f; HF residual 0.71 px; roll p99 2.68 degrees/f; zoom: quiet push-in active 76.8 % of the time, 81.5 % of it
  a push-in, median 0.273 % per frame.
  Rests (speed under 2 px/f, film_motion): 18.9 % of frames, 2.3 per 10 s, median 0.53 s (p90 1.7, max 2.1).
  Travels: median 1.75 s, p90 6.5 s, max 7.0 s; six travels longer than 3 s (3.2, 13.5, 21.0, 31.9, 48.1, 58.7 s).
  Whips 9.2 per minute (fast flicks, mostly inside flights).
  The old census line (48 % rest, 31 % drift, 21 % move, 5.3 moves per 10 s) uses wider "rest" bands.
- Angles: very low (rail and knee height), wide lens with strong perspective, an orbit plus dolly on the hook, a flight
  along the rail and into a canyon, a fall past a plank, a motion-blur whip forward, a push through a window, a tilt-down
  reveal from tall legs with a big head swinging through the lens, a macro with shallow depth of field, a dutch roll
  during flights, a slow constant push-in on two-shots, an aerial on the bridge.
- Our ship-cannons (check_film) against this: rests 0.82 per 10 s (7.6 % of frames, median 0.27 s) against 2.3 per 10 s
  (18.9 %, 0.53 s); speed median 9.55 against 7.26; whips 0 against 9.2 per minute.

## 5. Background and scene
- Never a flat backdrop: every shot has 3 layers (foreground occluder or prop, the stage, a far layer) and the set
  changes by the camera moving THROUGH it, so the background changes every frame (a continuous push-in; no zero-diff
  frame in the face region during a 57-frame camera rest).
- Places in order: rail and canyon, desert, station, work site, boss's track, competitor's site, carriage, window, station
  hall, calendar and rail-gap macro, two-shot, the perfect railroad flight, the aerial bridge. Complexity changes by
  scale (macro: a coin and a caliper; flight: a long line and a sun glow), not by adding clutter.
- The rail itself is the temperature graphic: it turns purple, pink, orange, yellow with heat (colour as data).
- Texture detail is in `railway_notes.md` (ballast per stone, worn rail band, sun glow).

## 6. Text and motion graphics
- No title card and no UI. All "graphics" are IN THE WORLD and literal: a newspaper headline, an ALL ABOARD sign,
  a banner, train name boards, a calendar page with a month, a thermometer, a caliper, chalk marks on the sleepers.
- The only screen text is the caption: bold rounded sans, thick black outline and soft shadow, sentence case with
  punctuation kept; block centre 70.3 % of the height (rows 69.1-71.6 %), centred; ascender to descender about 52 px
  (2.7 % of the height); hard swap, no pop or scale, drawn on top of dissolves.
  Caption stats (`caption_stats.py`): in 99 % of frames, 175 swaps = 2.69 per second, median length 0.37 s (p10 0.17,
  p90 0.53, max 1.0), swap minus nearest word onset median -0.013 s (75 % within 0.1 s), 1.24 words per caption
  (1 word: 102 times, 2: 45, 3: 8).
- FX sprites at the moment of action: sparks at the saw, steam puffs, speed streaks, dust, a smoke plume, the fireball.

## 7. Timing, smooth or choppy
- Everything on ones: world, camera and face change every frame. Not choppy: nothing is on twos.
- No squash and stretch on bodies. The feeling of stretch comes from (a) a very wide lens with a big head swinging
  near the lens, (b) cards tilting and rotating, (c) ballistic spin on thrown things, (d) motion blur and speed streaks
  on flights, (e) puffs that scale up in 4-5 frames.
- Hits and hard changes sit on a white flash or an occluder, never on a bare frame.

## Gap list: what ours does differently (ship-cannons, the newest film)
1. Hard cuts for every take change; the reference hides its 3 and dissolves the rest.
2. Fewer true rests (0.82 against 2.3 per 10 s) and shorter ones.
3. No whips or blurred flights; the camera moves, but never smears.
4. Slower speech (2.73 against 3.36 words/s, CB's voice take, not ours to change).
5. In-world text: the master rule (CB_RULES section 3, "WORDS IN THE WORLD ARE ALLOWED") already allows signs and
   newspapers. Our newest films (ship-cannons, ghost-boat, giver-getter) have little or none, by their own choice.
   The reference shows what a few literal words on a prop carry that a caption cannot (a date, a headline, a sign).
6. The mouth: our cards use the kit mouth poses; the reference uses an amplitude shape on ones with held brows.

## What was NOT checked
- Lip sync by ear against the reference audio; the r = 0.55 is crude.
- Whether the 3 dissolves my detector found plus 9 by eye are all of them: 16 shots by eye give 15 changes, the 3 hard
  cuts plus 9 dissolves give 12, so about 3 changes were not classified.
- Anything about the sound design beyond loudness (no listening).
- I first wrote "our rule says no letters anywhere"; that was wrong (it is a per-film choice, see gap 5).
- The study is one film. The rules added to CB_RULES section 6c come from this one film and from the earlier 28-film
  census; CB can strike any line.
