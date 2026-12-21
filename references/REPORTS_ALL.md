# Laporan studi gaya

Digabung dari beberapa berkas supaya jumlah file di zip di bawah 200. Tiap bagian diberi judul `## FILE: <path asli>`.



---
## FILE: references/reports/CAMERA_TEST_ALL_2026-11-16.md

# Camera test: our 5 finals vs 6 Rick clips (CB 2026-11-16: "lets test all camera?")

Tool: `python tools/measure/cam_track.py <video> --json <out>` (it tracks pan, zoom and roll from the picture; speed in 720p px/frame). Raw data: `camera_test_all_2026-11-16.json` next to this file.
Films: Rick's Pink Cell, Crash Tree, Cart Army, Ancient Jar, Railroads and Roller Coasters; our lightning spear v2 (approved), Monopoly v1, elevator v2, fake surgery v1 and braking lines v2. Traffic lights has no final yet.

| Film | Parked % | Gentle drift % | Moving % | Typical speed | Moves per 10 s | How hard a move hits (peak) | Frames to full speed | Slow push-in active % |
|---|---|---|---|---|---|---|---|---|
| Rick Pink Cell | 11 | 38 | 51 | 2.1 | 6.0 | 30 | 5 | 74 |
| Rick Crash Tree | 8 | 30 | 62 | 3.1 | 9.8 | 19 | 5 | 69 |
| Rick Cart Army | 9 | 21 | 71 | 5.6 | 9.9 | 18 | 6.5 | 67 |
| Rick Ancient Jar | 10 | 23 | 67 | 4.2 | 7.4 | 15 | 7.5 | 76 |
| Rick Railroads | 3 | 17 | 80 | 7.1 | 10.9 | 21 | 7 | 76 |
| Rick Roller Coasters | 8 | 13 | 80 | 8.1 | 10.0 | 17 | 8 | 66 |
| **Rick's range** | **3-11** | 13-38 | **51-80** | **2-8** | 6-11 | **15-30, mostly about 18** | **5-8** | 66-76 |
| Lightning spear v2 (approved) | **27** | 26 | **47** | 1.7 | 10.2 | 25 | **4** | **45** |
| Monopoly v1 | 6 | 47 | **48** | 1.9 | 7.4 | **32** | 5 | 79 |
| Elevator v2 | **18** | 32 | **50** | 2.0 | 9.9 | 30 | 5 | 59 |
| Fake surgery v1 | **17** | 39 | **44** | **1.4** | 9.3 | 28 | **4** | 68 |
| Braking lines v2 | **26** | 21 | 53 | 2.6 | 11.5 | 26 | **4** | **46** |

Bold = outside Rick's range or at its edge.

## What it shows
1. **Rick's camera is almost never parked** (3-11 % of the time) and moves on 51-80 % of frames, with a slow push-in running about 70 % of the time. Ours parks for 17-27 % of the time (Monopoly 6 %) and moves on only 44-53 %.
2. **Our moves hit harder and start more abruptly.** A typical Rick move peaks at about 18 (15-30) and takes 5-8 frames to reach full speed. Ours peak at 25-32 and take 4-5 frames. That is the "stop, jump, stop" CB sees: parked, then a sudden fast move, then parked again.
3. **The number of moves is not the problem.** Rick makes 6-11 moves per 10 s and so do we. The difference is how they feel: his flow from one into the next with a drift or push-in between them, and ours stop dead between them.
4. **Lightning spear v2 has the same pattern** (most parked of all at 27 %, push-in only 45 %, starts in 4 frames). Its moves are a little softer (peak 25), so it feels calmer, but it is not a clean model. Compare with Rick's range for the kind of scene, not with one film of ours.
5. **Monopoly** parks the least (6 %), but it has the hardest hits (32): its drifts are fine, and the moves themselves are too fast.

## What a stretch's camera should aim for (a range, and the scene decides)
- Parked under about 12 %: every rest keeps a slow push-in or drift.
- Moves start and stop gently: at least 6 frames to full speed and 6 to stop.
- Most move peaks between about 15 and 25. Above 30 only for a planned power hit or a whip at a place change.
- Check each finished stretch with cam_track.py beside a Rick clip of the same kind of scene, then watch the two together at full speed.


---
## FILE: references/reports/CONTEXT.md

# Look-match study: shared context for every agent (read fully before starting)

## Goal
Our original 67 s vertical short "The Bridge That Fell for a Song" (1831 Broughton bridge, 74 marching soldiers) is
rendered in three.js and currently looks flat, pastel and cheap next to the reference channel (the reference channel, studied
privately). The user wants our picture to be as close as possible in QUALITY and STYLE: colourful, high contrast,
"targeted" colours, black ink outlines on the 3D world, painted textures, real shading/lighting on characters and
world, deep blurred backgrounds, lively movement, better character shapes (heads not perfect circles, better body
structure). Story, script, characters and voice stay OURS: derive general rules and numbers, never trace or copy his
specific characters, props or shots.

## Reference material (private study only: never upload, publish or send any of it anywhere)
- 20 reference shorts, 720x1280, 30 fps: `references/vids/NN_<id>.mp4` (01 = newest).
- Contact sheets, each = 2 s = 60 frames: `references/measure/NN_<id>_sheets/sNN.jpg`.
- Earlier summary: `references/STYLE_BIBLE.md`. Quick overview sheet: `references/refs_sheet.jpg`.
- Extract frames yourself, e.g. `ffmpeg -v error -ss 12.4 -i references/vids/01_Mz72MuPgnGY.mp4 -frames:v 1 out.png`
  (use PNG for measurements; JPEG is fine for viewing). Crop/zoom with PIL (nearest-neighbour upscales for line widths).
- Burned-in captions: one white bold word with a black outline, centred, roughly 60-74 % of frame height. MASK that band
  (or detect the white+black text) before any statistics, and do not mistake caption outlines for scene ink lines.

## Our current frames (state before this pass)
- `your Remotion project/out/bridge/test/` b_*.jpg, c_*.jpg (540x960 stills, frame number in the name), contact sheets
  `sheet_c1.jpg`, `sheet_c2.jpg`. Shots: 1-7 soldiers marching on a plank suspension bridge (day), 8 bolt snaps + deck
  drops, 9-10 soldiers sitting in the river, 11-13 golden hour (bridge, park swing, side view), 14 bank + officer
  hammering a sign, 15 tourists strolling (day).
- Do NOT render new stills and do NOT edit anything under `your Remotion project` (other agents and the lead are editing it).

## Our stack (so recommendations are implementable)
- `your Remotion project` Remotion 4.0.290 + three 0.175 + @react-three/fiber 9.1.2 + @react-three/postprocessing 3.0.4 +
  postprocessing 6.37.2, composition `BridgeShort` 1080x1920 30 fps. Source in `src/videos/bridge/` of your Remotion project:
  - `story.ts` timeline, cameras (CAMS), lights (LIGHTS day/golden: sun dir/colour/intensity, hemisphere, fill, sky colours).
  - `world.ts` World: gradient sky sphere, HemisphereLight + DirectionalLight sun (4096 shadow map) + fill, Fog(90,560),
    sprite clouds, water mesh, procedural bridge, per-frame posing; `build.ts` town (boxy gabled houses with canvas
    facade textures, Kenney CC0 low-poly GLB props converted to MeshLambertMaterial); `paint.ts` procedural Canvas2D
    textures (grass, cobble, stone, planks, beam, water, roof, brick, chain, facades).
  - `toon.ts` characters drawn with Canvas2D (a `Pen` helper: poly/ell/line/stroke) on a 600x1000 design canvas,
    soles at y=975: bodyFront / bodySide, outfits (rifleman with shako, officer, kid, parent, townsfolk), expressions,
    effect sprites (notes, bursts, splash, stars...). Current heads are perfect circles, thick uniform outline, flat fills.
  - `cast.ts` sprite pool; each character = camera-facing billboard plane, MeshLambertMaterial with the drawing as
    map + emissiveMap (emissive about 0.36, so it looks pasted-on), alphaTest 0.5; casts shadows via a depth material.
  - `ink.ts` current outline: screen-space Laplacian of 1/viewZ only (no normals), threshold 0.06 -> almost no lines.
  - `Bridge.tsx` EffectComposer chain: Ink -> DepthOfField -> Bloom(0.3, threshold 0.86) -> ToneMapping NEUTRAL, MSAA 4.
- Tools on this machine: python (numpy 2.4, PIL 12, scipy 1.18; no OpenCV), ffmpeg/ffprobe. Do not pip-install anything,
  do not download code or tools from the internet.

## Deliverable (each agent)
1. Work only inside `references/<your-topic>/` (scripts, crops, side-by-side images).
2. Write `references/reports/<your-topic>.md`:
   - measured numbers (tables) from MANY reference frames across the 20 videos (frame-by-frame where it matters),
     and the same measurements on our stills, with the gap stated plainly;
   - paths of the comparison crops / side-by-sides you made;
   - a concrete implementation recipe for OUR stack: exact parameter values, hex colours, GLSL / TypeScript snippets,
     which file/function to change;
   - the top 5 changes ranked by visual impact.
3. Final message: at most 200 words summary + the report path.


---
## FILE: references/reports/CREATORIZE_GUIDE_LESSONS_2026-11-13.md

# What the Creatorize guide teaches us (lead, 2026-11-13)

Source: `~/Downloads\The Town Built Around a Button - Creatorize Guide.pdf` (19 pages, another creator's member guide; read in full as text). It documents one 65.5 s vertical cartoon short made with their tool in 200 minutes over three runs (first run 160.9 min, two fix rounds of 21.7 and 17.7 min).
Format: for each finding HOW they do it, WHY it works, HOW WE do it, and our gap. Method only: their story is not ours to take.

## 1. Acting is built FIRST, detail LAST
- How: five passes in a fixed order. 1 Build (38 min): the cast acting on every word on a basic lit set with depth, opening on the hero's face. "After this pass the story is all there." 2 Camera angles (24 min): the same acting under a new camera. 3 Environment overhaul (40 + 13 min): the real set. 4 Post (8 min). 5 Shading (9 min).
- Why: story and acting faults show after 38 minutes on cheap sets, before any detail is paid for. Each pass keeps what the others made.
- Ours today: sets and props to Rick's detail level first, camera in parallel, acting last. After a whole day the world scores 8.2-8.7 and the acting was never built (100 of 103 poses static).
- Change: stage 6 becomes "acting pass on block sets", shown to CB as an animatic, BEFORE the detailed set build.

## 2. A beat sheet with seconds, exact words, one picture and one action ON A WORD
- How: 18 beats. Each: start and end second in the voice file, the exact words, what we see, and the action on a named word ("On 'nobody's allowed' a guard's stare snaps to him and he flinches"). The tool turns it into a binding shot plan (34 shots) before it builds anything.
- Why: the picture and the acting are decided in words where a change costs nothing; the same list is the checklist afterwards.
- Ours: SCRIPT.md has a picture sentence per line, but the camera plan was not bound to it and the first storyboard showed 1 of 17.
- Change: the shot table is generated from the beat sheet and the plan check fails a line whose doer, thing and action-on-word are missing (already written into CB_RULES section 0 today as PICTURE SENTENCE CHECK; this gives it its form).

## 3. Read the voice line by line against the frames, one frame per second
- How: after the export, for every line ask "do I see what it says?". It found four lines said but not shown ("he lifts the glass" was never on screen through two exports, with every check passing). "Pretty frames hide story bugs."
- Why: it is the silent test done mechanically; no score or gate replaces it.
- Ours: the judge scores stills in 12 categories against Rick frames; the story count came out only as one remark.
- Change: a LINE CHECK sheet (one row per line: the words, frames at 1 per second, yes or no) is made before any judge round and goes to CB with every animatic.

## 4. A whole-film sheet after every pass, fix the worst thing first
- How: one frame per shot on one sheet after each pass; the worst thing is fixed before moving on.
- Ours: sheets per department, a full storyboard only at the end of a round.
- Change: one film sheet after every pass, looked at by the lead.

## 5. Time budgets
- How: 3 h 20 min for the whole run "for quality, not for speed", a limit per pass, a limit per fix round ("35 minutes at most"); the driver holds the builder to them ("You are 9 minutes over this pass's limit ... write up now").
- Ours: no limits; agents ran 60-150 minutes each, four fix rounds.
- Change: every brief carries a time limit and the lead enforces it.

## 6. The fix message
- How: praise what is good, "keep all of that exactly as it is", then numbered fixes, most important first, each named by its seconds, what is wrong, what it must look like, an "if time is left" item, "nothing else changes", a time limit.
- Ours: long fix lists per department with everything at once.
- Change: fix briefs in this form, at most five items.

## 7. One builder, one conversation
- How: one driver and one builder (plus a crew of three only inside the environment pass); every fix goes into the same conversation, so the whole history is known.
- Ours: a fresh agent per round and per department, each re-reading 40,000 tokens of rules and none knowing the last round.
- Change to consider: fewer, longer-lived agents; resume the same agent for a fix round.

## 8. Motion rules they state
- "Every character acts on the words: faces that snap, one clear body move per line, then a hold. No one just stands there."
- "No shot where nothing moves except the planned stillness."
- These match CB's own rules (studio motion, dead still in holds). They enforce them in the first pass; we did not.

## 9. Close-ups of the twist are the weakest frames
- How: their three scratch close-ups (the story's twist) were the flattest frames and became fix round 1. "Close-ups of one detail get less love than wide shots. Check them first."
- Ours: the same happened: the pin macro, the mugs, the counting eye were our lowest scores.
- Change: the twist and proof close-ups are built and checked first.

## 10. Other points
- One colour per hero, everyone else muted (we have this: grey hero, red pins).
- "Open on a face, never on an empty scene or a back."
- Bright, high-key look asked for in words with a test: "if a frame looks dim next to a bright animated video, it is not done."
- Depth in every shot: something close, the characters, a place far behind.
- A foreground blur with nothing recognisable reads as a smudge: a real object or nothing.
- Exact numbers that matter to the story are spelled out and counted on the frame (47 and 48 scratches). Ours: forty pins, twelve out, nine back.
- Ask for an honest "still weak" list at the end.
- Their voice rule is the opposite of ours: the finished voice is used exactly as it is, pauses included; our voice_prep trims pauses. Not a fault on either side; worth a test.

## Where we are ahead (our creativity gap to keep)
A locked 2D cast with views, outfits and props in real fists; a real hero model (our bomber); a measured reference library; effects on the word; the story-driven world lists. Their houses are one script's kit and their effects are post only.

## Their numbers
160.9 min first run; 200.3 min with both fix rounds. 127.8 million tokens in total, of which 123.3 million were cached re-reads and 370,898 were written output. 33 generated pictures for textures. We did not measure our own token use today, so no comparison is claimed.


---
## FILE: references/reports/PERFECT_RAILROADS_STUDY_2026-11-24.md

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


---
## FILE: references/reports/PIPELINE_AUDIT_2026-11-09.md

# Pipeline audit, 2026-11-09: what was tested and what is not proven

CB: "check everything and optimize this for better animation. workflow, effects, make it one of the best animation production pipeline", then "fix all issue we have. camera make a creative agent that can create something incredible". The rules that came out of it are in SKILL.md "THE PIPELINE"; this file is the proof list behind them. Old files: `references/reports/_backup_2026-11-09_pipeline_audit/`.

## Findings, ranked
1. Nothing checked the film as a film. Card Maker passed every look gate with: first face at 14.5 s, camera at rest 9 %, 6 of 19 sentences shown, props floating beside hands.
2. Camera, acting and sound each kept their own typed frame numbers.
3. The camera had rules but no idea: one film froze 35 % of the time (Rick 9 %), the next rested only 9 % (Rick 32 %).
4. "three.js first" had no kit, and the hand-over to Blender was done by eye.
5. SKILL.md held four overlapping workflows that contradicted each other (rulings table in THE PIPELINE).
6. The vector puppets were not wired in; the skill still described toon.ts.
7. The measuring scripts lived inside one episode folder.

## What ran, on what, with which result
All on the example film `templates/film_example/` ("The Station Master Who Stopped Every Clock", 15.3 s, 460 frames, a made-up story to exercise the pipeline, not fact-checked). The film in the folder now carries the camera from the camera-director run (last rows); the earlier rows were measured on its first demo camera.

| Piece | Test | Result |
|---|---|---|
| `tools/measure/film_motion.py` | "Why Perfect Railroads Don't Work" raw data against the stored numbers | identical |
| `tools/film_plan.py check` | 37 gates on the example plan | about 1 s; caught small figures, empty floor and a head under the caption in the first demo camera |
| `templates/threejs_film` | `--storyboard`, `--animatic`, `--frames`, `--visibility`, `--export-lock` | 20 panels in about 5 s; 460 frames at 540x960 in about 75 s; lock 16 MB in about 30 s. Run in the cloud session only (needs node, playwright, ffmpeg on the PC) |
| Plan vs picture | 4 animatics (rest creep x1, x3, x6 and the tuned one) rendered and measured | after the fit: rest share plan 58 / picture 49 %, p90 15.9 / 13.8 px/f, median 1.55 / 2.34 px/f, dead still 4 / 7 % |
| Rest creep | the first demo measured dead still (< 0.3 px/f) on 37 % of frames, Rick 9.3 % (range 1-29) | rests now drift by `REST_PX` (0.6-1.8 px/f by framing): 7 % |
| `tools/check_film.py` | the animatics above, with `--film` | planned mood changes, effects and kicks are no longer counted as cuts (6 false cuts on a one-take film before) |
| `templates/blender_look/from_lock.py` | background Blender 5.2.2 on the PC, `episodes/_test_film_lock/` | glb import 235 objects, clock at (1.5, 0.6, 2.62) = plan coordinates; 16 material kinds mapped; camera lens 16 mm on the 24 mm sensor = the plan's 24 mm on 36; frames 0, 196, 290, 430 rendered; frames 0 and 290 compared with the three.js stills: same layout (`out/blender_test/`). Build 2.2 s, stills under 3 s at half size, 16 samples |
| Bug found there | cards turned magenta after frame 27 | `image_user.frame_duration` must cover every scene frame (Blender clamps before it adds the offset). Fixed |
| Cast by name | example film recast with `cast:pharaoh`, `cast:cowboy`, `cast:sheet03/queen` | costumes, hats, meme faces and lip-sync mouths draw; front view |
| `agents/camera-director.md`, first real run | the agent redid the example film's camera from the brief alone (51 minutes, 15 plan checks, 6 storyboards) | 5 candidates scored, winner "The mainspring" (wind up, unwind, loop on frame 0); plan 0 FAIL, 1 WARN of 37; its note and its list of what no gate sees: `templates/film_example/CAMERA_NOTE.md` |
| What that run exposed, fixed the same night | its report | the automatic rest push drove a close camera 0.4-0.5 m into the subject: rests now use a small push plus a sideways slide (4-28 cm per rest). "Whole body fits" fought "same framing in a row": the run gate now counts the same size on the same person only. No way to end on frame 0: `"loop": true`. The storyboard skipped a `hold: 0` station (frame 0): it is drawn now. Brief: 10 gaps filled (keys explained, short characters and the caption, heard-not-seen action, plan B swap) |
| Example film with that camera, automatic rest motion and `loop` | animatic rendered and measured with `check_film.py` | 0 FAIL, 0 WARN of 21: at rest 41 % (Rick 32), median 4.6 px/f (Rick 4.1), p90 24 (Rick 23), dead still 7 % (Rick 9), heads in the caption band 2.2 %, first face 0.0 s, last frame = first frame. Plan against picture: rest share 47 / 41 %, but median 2.6 / 4.6 and p90 18 / 24 (the plan reads close cameras low) |
| `tools/refresh_installed_skill.py` | run against a copy of the installed skill in a temp home | installs SKILL.md and both agents with absolute paths |

## Not proven
- No real episode has run through all 12 stages. The first one is the test; write what breaks into `library/lessons/`.
- `SEEN` (0.70) and `REST_PX` in `tools/film_plan.py` are fitted on one 15 s film in one set, and on the fifth render (close cameras) the plan read the moving speeds low by about 40 % (median) and 25 % (p90). Re-fit after the first real episode (compare `out/plan/plan_report.json` with `film_check/film_check.json`). The camera director also reported that the speed gate rewards sideways moves over pushes.
- The plan tool trusts the `shows` and `subject` labels; it does not test whether a caption, a hat or another figure covers the noun. Only the storyboard judge and CB catch that. The storyboard-judge agent has not had a real run yet.
- The Blender transfer was proven on the first demo camera of the example film; the lock in the folder is the new camera and has not been rebuilt in Blender.
- The kit has not run on the PC.
- The Blender test is a bare rebuild: no dressing, practical lights, air volume, effects or grade from a locked export yet, and no full frame range render. Card shadows and the half self-lit look were not judged.
- Blinks do not show on meme faces; walk cycles have no leg poses; cast characters are front view only; a held item does not follow a gesture. All four need hooks in the puppet rig (asked of the characters work).
- Action rigs (`blender_cine`) are not driven from `film.json` yet: a take lists them under `rigs` as free text and they are built by hand at stage 9.
- Fine surface detail (about half of Rick's), golden and interior presets, and the dissolve count are as open as before.


---
## FILE: references/reports/REMEASURE_2026-11-05.md

# RE-MEASURE 2026-11-05: the eight specs, re-derived from what is on disk

HANDOFF §4 item 1. The eight measured reports (`characters`, `depth`, `outlines`, `lighting`, `grade`, `textures`,
`motion`, `camera_census`) cited working folders that no longer exist (`references/characters/`, `…/depth/`,
`…/outlines/`, `…/lighting/`, `…/grade/`, `…/textures/`, `…/motion/`, and `cam_census2.py`). Everything below was
re-measured from the material that survived: **`references/frames/` (21 episode folders, 3,864 frames)** and
**`references/video references/` (22 videos, 1,247 s)**, plus our own `rick-shorts/out/ep01/ep01_mixed.mp4`.

**Everything new lives in one folder that exists: `references/remeasure/`**
- `scripts/` — every script used (listed per section below), each with its method in its docstring
- `data/` — every raw and summary output (JSON / NPZ)
- `out/` — review sheets (`heads_sheet_*.jpg`, `label_check.jpg`) and synthetic calibration images (`calib/`)

The reports as they were before this pass are kept in `references/reports/_backup_2026-11-05_pre-remeasure/`.
Nothing was rendered, nothing in `rick-shorts` or `templates` was changed, nothing was uploaded.

**Rule followed throughout (HANDOFF §6): verify the instrument before trusting the reading.** Every tool below was run on
synthetic ground truth first. One tool failed its check (multi-scale DOF) and was not used; that is recorded in 5.

---

## 0. The answer in one table

| Spec | Old claim | Re-measured | Verdict |
|---|---|---|---|
| **Camera bands (motion.md §2.1)** | hold 10 %, drift 24 %, move 65 % | **hold 9.3 %, drift 22.5 %, move 67.5 %** (22 videos) | **§2.1 CONFIRMED** |
| Camera bands (camera_census.md §3) | hold 39 %, move 26 % | the census estimator was locked by the **burned-in caption** | **census §3-§5 WRONG** — retracted |
| Moves per 10 s | 6.0 | 6.8 | confirmed |
| Our film vs his, same estimator | census: hold 56 vs 39, p90 4.1 vs 12.1 ("3x too slow") | **hold 35 vs 9, move 26 vs 68, p90 3.9 vs 24 px/f — about 6x too slow** | gap is **twice as big** as reported |
| Quiet-frame push-in rate | 0.14 %/f | estimator reads true zoom at **68 %** → true rate ≈ **0.2 %/f** | §2.1 is an under-read |
| **Ink colour** (open item 3) | characters.md #241726 vs toon.ts #322228 | character outline core **#231218** (IQR (24,9,13)–(54,36,40)), 651 heads | **#231218; toon.ts #322228 is too light** |
| **Eye spacing** (open item 4) | 0.26 W (code 0.286) | **0.265 W** (IQR 0.235–0.281, n 296) | 0.26 confirmed; code too wide |
| Face fill luma | 0.93 | **0.955** (IQR 0.895–0.976) | confirmed |
| Head side gradient \|lr\| | 0.14 | **0.055**; top brighter tb −0.05 | report over-states the side gradient ~2.5x |
| Head H/W | 0.93 (bare-head fits) | visible face fill **0.76** (hair/hats included) | not comparable; 0.93 unconfirmed |
| Outline width | 5.0 % W | **6.9 % W** (IQR 5.1–8.2) | a bit thicker than spec |
| Grade, all frames | Y′p50 .449, sat .465, lit C* p50 31.9 | **.451, .463, 31.9** | **confirmed to the third decimal** |
| Grade, day sky | upper #5e93d9, low/upper 1.28 | **#5b96d3, 1.24** | confirmed |
| Black point (all) | (25,13,22) | **(28,13,20)** | confirmed |
| Vignette corner/centre (all) | 0.719 | **0.702** | confirmed |
| Edge-ink coverage | 45.1 % | **40.6 %** all, **44.3 %** day | confirmed |
| DOF: above-head blur median | 0.57 | **0.59** | confirmed |
| DOF: share of frames blurred | 27 % > 1.0 | **7 %** > 1.0 (lower bound, see 5) | **not reproduced** — treat "DOF on ~1/3 of shots" as unconfirmed |
| Torso width, body HH, shadow ratios, texture patches, step/blink timing | various | — | **not re-derived** (needed hand crops / hand labels; see 9) |

---

## 1. Camera — motion.md §2.1 vs camera_census.md (the main question)

Scripts: `cam_raw.py` (per-frame fit, same estimator as `tools/measure/cam_track.py`), `cam_bands.py` (statistics under
three definitions, plus `--validate`), `census_recon.py` (the lost census estimator rebuilt from its own description).
Data: `data/cam_raw/*.npz` (22 videos), `data/cam_raw_ours/ep01_mixed.npz`, `data/cam_bands.json`,
`data/cam_bands_ours.json`, `data/cam_validate.json`, `data/census_recon.json`, `data/census_caption_test.json`.

### 1.1 Instrument check (synthetic, through the same code)

| case | measured, motion.md definition (A) | translation only (B) |
|---|---|---|
| static frame + noise | 0.018 px/f → hold | 0.013 → hold |
| static + a character moving inside one tile | 0.020 → hold (outlier tile rejected) | 0.012 → hold |
| pan 1.0 px/f @720 | 0.996 → drift | 0.995 |
| pan 4.0 px/f @720 | 3.97 → move | 3.97 |
| push-in 0.14 %/f | zoom reads **0.095 %/f**; speed 0.71 → **drift** | 0.05 → **hold** |
| push-in 0.05 %/f | zoom reads 0.028 %/f; 0.22 → hold | hold |

Translation is exact. **Zoom is under-read to about 2/3** (tile phase correlation sees a zoom as small opposing shifts).
So every zoom rate in motion.md §2.1 is low by roughly a third.

### 1.2 Result, 22 reference videos (median over videos)

| definition | hold | drift | move | median px/f | p90 | moves / 10 s | peak median |
|---|---|---|---|---|---|---|---|
| **A** motion.md (translation + zoom×734, 720 px, 30 fps) | **9.3** (1.2–25.3) | 22.5 | **67.5** (42–95) | 4.1 | 24.1 | **6.8** | 20.4 |
| B translation only | 18.0 | 32.0 | 51.2 | 2.1 | 12.5 | 5.0 | 13.3 |
| C translation only, 1080 px, 15 fps step | 7.7 | 19.4 | 73.2 | 6.3 | 38.4 | — | — |
| motion.md §2.1 as written | 10 (1–27) | 24 | 65 (34–94) | 3.6 | 16.9 | 6.0 | 13.7 |
| camera_census.md §3 as written | 39.1 | 30.6 | 26.4 | 0.46 | 12.1 | 5.3 | — |
| **census estimator rebuilt** (`census_recon.py`) | **39.2** | **30.7** | **26.4** | **0.46** | **12.2** | | |

The rebuilt census reproduces the census exactly (and our film exactly: 56.2 / 25.7 / 18.1, p90 4.05). So the census is
now auditable — and wrong. Two faults, both measured:

1. **The burned-in caption.** The census correlates the whole frame and does not mask the caption band. The caption
   is a large, high-contrast, screen-fixed object, so it drags the estimate toward zero motion. Masking only the caption
   band, same estimator: Slot Machines hold 31 → **14 %**, Second Draw 51 → **16 %**, Winning Tickets 34 → **17 %**
   (`census_caption_test.json`). This is most of the gap.
2. **No zoom term.** Zoom is active (≥ 0.05 %/f, either direction) in **84 %** of his frames (median over videos). A whole-frame translation estimator
   cannot see a push-in at all.

Our film has no captions, which is why the census measured *us* correctly-ish while measuring *him* wrongly — and why
the census made the gap look smaller than it is.

### 1.3 Our film against his, same estimator (definition A)

| | his (22 videos) | ours (ep01_mixed) | gap |
|---|---|---|---|
| hold | 9.3 % | **35.4 %** | 26 points too still |
| move | 67.5 % | **25.9 %** | |
| p90 speed | 24.1 px/f | **3.9** | **~6x too slow** |
| moves per 10 s | 6.8 | 2.5 | under half |
| zoom active | 84 % of frames | 55 % | |

HANDOFF item 2 ("hold 56 vs 39, p90 4.1 vs 12.1, three times too slow") should be read as **hold 35 vs 9, p90 3.9 vs 24**.
The direction of the fix is unchanged (more, faster, decisive moves between parks); the size of it doubles.

### 1.4 What in motion.md §2.1 stands

- Bands, speeds, moves/10 s: **confirmed** (definition A).
- "Move peak 13.7 px/f" matches the **translation-only** peak (13.3); with the zoom term peaks are 20.4. Keep 13.7
  for translation and note the definition.
- Quiet-frame zoom "0.14 %/f median": an under-read; the true rate is about **0.2 %/f**.
- p90 under definition A is 24 (range 12–34) against the written 16.9 (9.7–29.4): the written p90 is low, probably
  measured before smoothing settled or on a subset. Use 24 for A, 12.5 for translation only.
- Character-animation rows (§3: step 9–12 f, bob 3–7 %, blinks, reaction lead): **not re-measured** (needed tracking by hand).

---

## 2. Ink colour and the character heads (characters.md §1.1–1.4, lighting.md §5, open items 3 and 4)

Scripts: `heads.py` (harvest), `head_sheets.py` (numbered review sheets), `heads_clean.py` (rejects, tracks, summary),
`heads_calibrate.py` (synthetic check). Data: `data/heads.json` (2,458 detections), `data/heads_clean.json` (1,523),
`data/head_tracks.json` (**651 tracks from 20 episodes** — consecutive frames of one character count once),
`data/heads_summary.txt`, `data/heads_calibrate.json`. Review: `out/heads_sheet_00…22.jpg`.

**Line-pixel detector.** The failed attempt sampled the darkest 0.4 % of the frame and got letterboxing. This one
casts 72 rays outward from each head's centre and keeps only rays where a **thin** dark run (Y < 0.40, at most 0.20 W
long) starts right at the face edge — a dark mass (hair, hat, shadow) is rejected. Ink = darkest pixel on each run,
median over rays. Width = run length.

**Instrument check:** synthetic heads (W 90/160/300 px, outline 4/5/7 % W, ink #231426, H/W 0.93, eyes 0.26 W),
anti-aliased: read back H/W 0.925–0.933, outline within 0.002 W, ink (34–36, 19–21, 37–40), eyes 0.259–0.260. Exact.
**Review by eye:** sheets 00 and 11 (160 crops) were ~92 % real heads; the false hits (paper, shield face, a target ring)
are rejected by id and by rule.

| measure | spec | re-measured (median over 651 tracks, IQR) | |
|---|---|---|---|
| **ink core** | #241726 (characters.md) / #322228 (toon.ts) | **#231218** — (35,18,24), IQR (24,9,13)–(54,36,40); bright-lit heads #221318; big heads #24131a | **use #231218** |
| eye spacing | 0.26 W (code 0.286) | **0.265** (0.235–0.281, n 296) | 0.26 stands |
| eye height | 0.00 from centre | −0.10 W (above centre) | eyes sit higher than spec |
| eye-pair shift to facing side | +0.08 W | +0.008 (−0.03…+0.05) | report's +0.08 not found on the average head |
| outline width | 5.0 % W | **6.9 %** (5.1–8.2) | slightly thicker |
| thick/thin p90/p10 | 2.9–3.5 | 5.0 (hair-adjacent rays inflate p90) | direction not trustworthy here |
| fill luma | 0.93 | **0.955** (0.895–0.976); fill (252,242,241) | confirmed |
| side gradient \|lr\| | 0.14 | **0.055** | softer than spec |
| top–bottom tb | −0.11 (top brighter) | **−0.050** | same sign, half the size |
| H/W | 0.93 bare | 0.76 of the visible face fill | hair/hat caps cut the crown; the bare-head test is unreliable, so **0.93 is unconfirmed, not refuted** |

The ink is **less blue** than #241726: R and G agree, B is 24 not 38. On screen it reads as near-black plum-brown.

---

## 3. Grade (grade.md §2) — confirmed

Scripts: `frames_pass.py` (every frame: `tools/measure/grade_metrics.frame_metrics` + `ink_scan.frame_mode` + zones +
sky), `frames_summary.py`. Data: `data/frames_pass.json`, `data/frames_summary.json`.

grade.md's day/golden/night/interior hand labels are lost. A first automatic rule (from mid-tone colour) was checked by
eye on 10 frames (`out/label_check.jpg`) and got **5 of 10 wrong** (a classroom as golden, a moonlit castle as day), so
it was replaced by a rule on **sky colour only**: D = blue sky visible, G = warm sky visible, O = everything else. D is
reliable; G also catches warm pale walls, so G numbers are indicative only. "all" needs no labels and is the fair
comparison.

| per-frame median | grade.md ref all | **re-measured all (3,863)** | grade.md ref day | **re-measured D (692)** |
|---|---|---|---|---|
| Y′ p1 / p5 / p50 / p95 / p99 | .095 / .137 / .449 / .857 / .943 | **.101 / .152 / .451 / .858 / .948** | .134 / .205 / .571 / .895 / .967 | .118 / .195 / .554 / .890 / .959 |
| Y′ mean | .474 | **.475** | .558 | .542 |
| non-ink p5 | .151 | .167 | .234 | .229 |
| HSV S mean / p50 | .465 / .467 | **.463 / .467** | .439 / .429 | .452 / .451 |
| lit C* p50 / p90 | 31.9 / 56.6 | **31.9 / 54.8** | 33.8 / 54.9 | 33.0 / 50.7 |
| black point | (25,13,22) | **(28,13,20)** | (35,19,20) | (29,17,25) |
| corner / centre | .719 | **.702** | .856 | .806 |
| shadows a*/b* | +16.5 / −13.4 | +15.3 / −4.1 | +12.5 / −2.5 | +12.1 / −4.7 |
| ink fraction | .023 | .023 | .026 | .026 |

Per-video Y′ mean spans **0.23–0.63** and saturation **0.38–0.61** over all 21 frame folders (STYLE_BIBLE says 0.43–0.54
and 0.38–0.65: the luma range is wider because night-heavy episodes are now included).

---

## 4. Sky and atmosphere (depth.md §2, textures.md §3.12, lighting.md sky row)

From `frames_pass.py` (sky = smooth bright region connected to the top edge, depth.md 2.1 method).

| | depth.md day | **re-measured D (692 frames)** |
|---|---|---|
| upper sky | #5e93d9 | **#5b96d3** |
| sky just above skyline | #9fb6e6 | #85b7e7 |
| low / upper luminance | 1.28 (1.18–1.40) | **1.24** (1.11–1.37) |

Confirmed. The haze bands (dark floor, dA) were not re-run.

---

## 5. Depth of field (depth.md §1) — partly confirmed

Script: `dof.py` (vectorised edge-spread fit, same estimator as `tools/measure/blur_fit.py`, every 2nd frame,
1,782 frames with edges; `--validate`). Data: `data/dof.json`, `data/dof_validate.json`.

Instrument: blur 0/1.5/3/6 reads 0.54/2.16/3.43/6.35 (the known +0.3–0.5 bias at small sigma, same as GATE0); a frame
with only its top third blurred by 2 / 4 reads **2.52 / 4.67** there and 0.51 / 0.54 below. Passes.
**A multi-scale (1, 2, 4) version was also tried and failed** — on a sharp frame it read 4.67, because coarse scales
fit smooth shading ramps as blurred edges. It was not used.

| | depth.md | re-measured |
|---|---|---|
| above-head median | 0.57 (IQR 0.38–1.07, p90 2.75) | **0.59** (0.37–0.79, p90 1.04; n 334 frames with a detected head) |
| share of frames > 1.0 | 27 % | **7 %** |
| sharp baseline p10 | 0.33 | 0.25 (grid floor; PNG frames are sharper than the study's decodes — same note as GATE0) |

The typical frame agrees; **the blurred tail does not.** The 27 % / "DOF on in about a third of shots" came from hand
boxes and hand shot labels that are lost. Until re-labelled, build DOF as a **chosen-beat** effect (that part of the
report is consistent with both measurements), not as a third-of-the-film default.

---

## 6. Outlines (outlines.md §2.3)

| | outlines.md | re-measured |
|---|---|---|
| strong edges carrying ink | 45.1 % | **40.6 %** all frames, **44.3 %** day |
| dark-stroke pixels | 1.70 % | 2.76 % (different stroke threshold; trend only) |

Frame-wide claim confirmed. The 66 per-edge scans (EW 3.09 / 3.04 / 2.17 px by edge type) were hand-placed and are not
re-derived; `tools/measure/ink_scan.py --scan` can redo any one of them.

---

## 7. Lighting (lighting.md)

Re-derived: heads (section 2: V .955, |lr| .055, tb −.05) and the grade rows (section 3). Not re-derived: same-surface
shadow ratios (hand boxes), key direction (by eye), glows, contact profiles.

## 8. Textures (textures.md)

Re-derived: day sky stops (section 4). Not re-derived: every material patch (planks, stone, roofs, water, clouds) —
those were hand boxes.

## 9. What was NOT re-derived, and why

| item | report | why | how to redo |
|---|---|---|---|
| torso width 0.80 W, body 3.5 HH, limb widths | characters.md 1.5 | read by eye from 15 lost crops | crop 15 full figures from `frames/`, read on a grid |
| shot types CU/MS/FS/WS, camera height 0.79 | depth.md 4 | 539 hand labels | label a frame sample by eye |
| shadow/lit ratios, key direction | lighting.md 2–4 | hand boxes | `ink_scan`-style boxes per frame |
| material patches | textures.md 3 | hand boxes | |
| step 9–12 f, bob, blinks, reaction lead | motion.md 3 | hand tracking | |
| per-edge ink scans | outlines.md 2.1 | hand-placed scans | `tools/measure/ink_scan.py --scan` |

These numbers stay in their reports, marked **carried, not re-derived**. They remain unauditable until someone redoes them.

---

## 10. What this changes for the build

1. **Ink:** set the character outline to **#231218** (toon.ts has #322228). Open item 3 is settled.
2. **Eyes:** spacing **0.265 W** (toon.ts 0.286). Open item 4, half settled; torso width still open.
3. **Camera:** build to motion.md §2.1, not to the census. Our film needs to move in about two frames of three, and its
   p90 speed needs to rise about six-fold (3.9 → ~24 px/f at 720, translation + zoom). Push-ins in quiet frames ~0.2 %/f.
4. **Heads:** soften the side gradient (|lr| ≈ 0.05, not 0.14); keep fill near 0.95.
5. **DOF:** a chosen-beat effect; the one-third frequency is unconfirmed.


---
## FILE: references/reports/RICK_CAMERA_FX_LATEST3_2026-11-16.md

# Rick's camera and "super power" effects in his latest 3 clips (2026-11-16, CB: "for camera and also for effects. the last 3 clips. prison pink. the car drive the castle fire work. he add like super power effects to it")

Clips: The Pink Prison Cell Experiment (65 s), The Instinct That Makes You Crash (60 s), How One Cart Stopped an Entire Army (67 s).
Sheets at 1 frame a second, with the second written on each: `references/reports/latest3/*_1fps.jpg`.
Cuts measured with ffmpeg scene detection (threshold 0.32).

## 1. Camera: one flying take, almost no cuts
| Clip | Hard cuts | Average "shot" |
|---|---|---|
| Cart army | **0** | the whole 67 s is one move |
| Pink cell | 1 | about 33 s |
| Crash tree | 6 | 8.5 s (the cuts are the drive POV and the eye) |

He never cuts between ideas. The camera FLIES from one picture to the next. Where a cut would come he uses:
- **A dissolve with motion.** The next scene fades through while the camera keeps moving (pink cell s11, s20, s30; cart s43).
- **A fly-through object.** Into an eye's black pupil and out as the driver's POV (crash s43-44). Into a CRT monitor and out inside the cell (pink s44-46).
- **An aerial pull-out to the whole country** for "jails all over the country". A map with fields, then down onto a truck loaded with pink paint (pink s39-42).
- **Macro inserts on the hands' work**, top-down: paint pouring (pink s6-7), drilled holes and paper tubes (cart s16-19).
- **POV shots for the "you" part:** behind the wheel, with the windscreen and dashboard filling the frame (crash s44-58).

Our rules already ask for "shots, not panels" and fly-through transitions (CB_RULES 6 and 10). These three clips show the target number: **at most 1 hard cut per 10 s**. The rest are flights, dissolves on motion, and fly-throughs into an object from the story.

## 2. The "super power" effects (CB's word): cartoon power on the story's big word
| Clip, second | Word | Effect |
|---|---|---|
| Pink s27-28 | "laughing" | **Red crack veins** shoot out over the pink walls and floor from the 300 lb inmate (his strength made visible) |
| Pink s51 | "bench" | A **dark aura or shadow** grows behind the angry inmate |
| Pink s55-56 | "the fight" | The cell door **shakes**, debris and sparkles fly, pink glow (power breaking out) |
| Crash s30-35 | "axe … down" | The sheriff's axe fells the tree: a **white shockwave ring**, **radial light rays** bursting from the stump, a debris storm and the sky warped like a dome |
| Crash s46-48 | "nothing … lighthouse" | **Tunnel vision:** the world dark grey, only the tree lit, a red glow on the road |
| Crash s53-54 | "onto it … let go" | The sheriff's eyes become **glowing, hypnotised spirals**, his face lit orange in the dark |
| Cart s51-54 | "races … splits … tiny flames" | The **spark trail** races down the rope with a glow and bursts into a **golden fan of light rays** |
| Cart s61-63 | "every which way" | The sky fills with **white smoke trails** in all directions |
| Cart s64-66 | "not a single one misses" | A **giant mushroom explosion** behind the calm hero, who stands big in front: the LAST FRAME |

The pattern:
- **3-5 "power" moments per film,** always on a story word: the mocker's strength, the hero's act, the turn, the climax.
- **They are drawn, not physical:** rings, rays, veins, auras, spiral eyes. Anime and cartoon language on top of the 3D world.
- **The last frame is often the hero calm and big in front of the huge result** (mushroom cloud, wrecked stump).
- **Between power moments the picture is calm and real.** The effect works because it breaks that calm.

## 3. Words in the world name the idea (no captions needed)
- Crash: **"TARGET FIXATION" on a green highway sign** at the moment the term is said (s44-45). Also "HIT THIS TREE" in neon arrows, "DAYS SINCE LAST CRASH 0", "YOUR SPEED 15", "TREE TOWING CASH ONLY".
- Pink: the paint spec sheet "P-618 BAKER-MILLER PINK, 1 PINT RED, 1 GALLON WHITE, EXACTLY!" (s3), and the colour swatch held up (s10).
- Each sign carries a fact or a joke and turns the word into a picture.

## 4. Exaggerated props carry the joke
- Crash: the giant flashing neon arrow nailed to the tree; the car standing straight up on its nose against the stump (s41).
- Pink: the calm inmate knitting a pink-striped scarf so long it trails off the bench (s57-63, "calm").
- Cart: rope coils on the ground; a slap with shock lines (s25).

## What this means for our skill (proposed, needs CB's OK)
1. **Power-effects library (new pieces).** Build 6 drawn effects once as tested code in `templates/pieces/fx/`, so every picture plan can call them on its big words:
   - shockwave ring;
   - radial light-ray burst;
   - crack veins;
   - aura or shadow;
   - spiral or glowing eyes;
   - glowing spark trail with a burst.
   The big explosion and the smoke trails build on our existing fly-and-hit and burst pieces. This is NOT the old "effects round on stills": it is a library, used inside the moving takes.
2. **Picture-plan rule:** every plan names **3-5 power moments** (word, effect, why in this story). The LAST FRAME is a picture that proves the hero right, often the hero calm in front of the result.
3. **Camera rule, measured:** at most 1 hard cut per 10 s. Every place change is a flight, a dissolve on motion, or a fly-through into a story object (an eye, a screen, a map). There is an aerial "whole country" move when the voice says the idea spread.
4. **Sign rule:** each film puts its key term and one key number on a sign or prop in the world, on its word.
5. **First use:** the waiting-list films' picture plans get a power-moment column and a sign line added before their builds. The elevator and Monopoly builds use the library once it exists, if CB wants that mid-build.


---
## FILE: references/reports/RICK_LATEST_2026-11-16.md

# Rick's latest videos: what to take into our skill (2026-11-16, CB: "check the latest rick click vieddei and what we can take to improve aour skill")

## What I checked
- The channel page (youtube.com/@RicksClips3000/shorts, read 2026-11-16). Its newest Shorts, newest first: The Instinct That Makes You Crash, How Mine Salting Worked, How One Cart Stopped an Entire Army, Why Drivers Started Filming The Road, This Shape Saved Roller Coasters…
- **All 27 story-format Shorts are already in `references/video`.** There is no newer upload yet. Older than those are 3 "what if" clips and a run of meme clips from before he found the format.
- Two of the newest had no transcript, so I made them now (faster-whisper): `Why Drivers Started Filming The Road.txt` and `This Shape Saved Roller Coasters.txt`.
- The view counts below come from the channel page on 2026-11-16. The newest clips have had less time to collect views.

## Views per Short (the clearest data we have on what works)
| Views | Short | Kind |
|---|---|---|
| 34 M | The Ancient Jar That Warned an Empire | inventor mocked → disaster proves him right |
| 29 M | Why Perfect Railroads Don't Work | young engineer mocked → rival's rails buckle |
| 18 M | The Job Nobody Wants in Japan | loophole, second person |
| 16 M | Why Sailors Carried Storm Oil | hero mocked → the giant wave passes |
| 16 M | Your Brain's Secret Idea Zone | science trick (Edison) |
| 15 M | The Window That Breaks Japan's Gambling Law | loophole |
| 13 M | What the Grave Bell Really Meant | dark twist |
| 11 M | This Shape Saved Roller Coasters | two rivals, sabotage backfires |
| 10 M | The Pink Prison Cell Experiment | experiment with a limit |
| 9.4-9.8 M | Burglar, Cannonballs, Second Draw, Cashiers, Spear vs Shield, Random Numbers | tricks and twists |
| 8.2 M | How One Cart Stopped an Entire Army | inventor mocked → rockets |
| 6.5-6.7 M | Winning Tickets, Time Test | |
| 5.6 M | Mirror Horse Race | |
| 4.4-4.5 M | Mine Salting, Drivers Filming the Road | newest, still growing |
| 3.6-3.8 M | Instinct That Makes You Crash, Town Built Around a Button | newest / fiction |
| 1.6 M | This Knight Found the Ultimate Loophole | |
| 558 K | Every Memory Has a Price | sad fiction |
| 323 K | How Painkillers Actually Work | pure explainer, no hero |
| 141 K | The Science Behind Slot Machines | pure explainer, no hero |

## What to take (each with how we apply it)
1. **Never a pure explainer. Always a person doing a strange thing.**
   - Why: the two clips with no hero and no mocker ("how do painkillers work", "the slot machine…") got 0.1-0.3 M views; every story with a hero got millions.
   - How: the writer's check fails any script whose frame 0 is not a person acting. All our current scripts pass.
2. **The biggest hits end on a physical disaster or rescue that proves the mocked person right:** the palace in rubble, the rails kicking sideways under a train, the wave lifting the ship, the rival's cart at the bottom of the loop.
   - Why: the payoff is a PICTURE, not a fact.
   - How: the last line of every script must be an image you can read with the sound off.
   - To check on the waiting list: fake surgery ends on a statement ("the patients never missed it"). It needs a final image, e.g. the veteran running up the hospital stairs past the surgeon.
3. **Rival or mocker structure: the mocker's own action causes his fall.** In Roller Coasters the rival squeezes the loop to sabotage it and rides the death loop himself. In Railroads the rival's "perfect" rails buckle.
   - How: the twist should come FROM the mocker's own action where possible, not only land on him.
4. **Rick freely invents characters around a true mechanism, and even an origin-legend last line** ("[line from a reference film left out]"). The mechanism is real (insurance fraud, dash cams); the characters and their order are story.
   - How: this backs our "told as lore" approach (elevator) and allows invented heroes on top of a checked mechanism. We keep our fact check for every number and claim.
5. **"You see" can come twice:** once early as a one-line setup ("[line from a reference film left out] once late for the reveal (Roller Coasters).
   - How: allowed in our scripts; the late one stays at about 70-80 %.
6. **Length: his newest are 62-63 s (median 64).** Ours are longer: Monopoly 78 s, elevator 72 s, the waiting list 74-76 s now that the pauses are back.
   - How: make films shorter by writing FEWER WORDS (about 195-210 instead of 226-263), never by cutting audio (CB: "you trim too much").
7. **Titles that won:**
   - "The Ancient Jar That Warned an Empire", "Why Perfect Railroads Don't Work", "Why Sailors Carried Storm Oil". The pattern is "Why <ordinary thing> <surprising verb>" or "The <object> That <did something>", 4-7 words.
   - The weakest titles explain ("How Painkillers Actually Work", "The Science Behind Slot Machines").
   - How: YOUTUBE.md titles follow the winning pattern and never "How X works" or "The science behind".
8. **Sad or dark fiction did worst** (Memory 0.56 M; Button 3.8 M). Clever-trick and disaster-proof stories did best.
   - How: prefer clever trick or proof stories when picking ideas. Our waiting list fits.

## Proposed changes to the skill (need CB's OK before they go into CB_RULES)
- **Writer rule:** the last line is a picture (point 2), the twist comes from the mocker's own action where the story allows (point 3), 195-210 words (point 6), no pure explainers (point 1).
- **Idea scoring:** add "ends on a picture that proves the hero right" and "a person, not 'you'" to the viral score.
- **Waiting list:** give fake surgery a final image (point 2); trim the three scripts to about 210 words only if CB wants shorter films. The voices are approved, so that would mean new takes.


---
## FILE: references/reports/RULES_GAP_AUDIT_2026-11-13.md

# RULES GAP AUDIT, 2026-11-13 (librarian; read-only on CB_RULES.md and SKILL.md)

Question: which lessons sit in the side notes (`cloud_rules/`, `memory/`, `HANDOFF.md`) but not in `CB_RULES.md`?
**This audit is NOT complete.** The run was stopped before every source was read. Section 7 "NOT READ" lists what was skipped. Counts below cover only what was read.

Read in full: `CB_RULES.md` (all 262 lines), `cloud_rules/` except `look/TEXTURE_3D_2026-11-08.md` (fireworks `SHOT_SPEC.md`: about 60 %), 67 of about 107 `memory/` notes, `HANDOFF.md` sections 0c to 1a. `SKILL.md`: headings only, plus greps.
Code checks were done by looking: `templates/`, `tools/`, `episodes/` listings and greps of `film.js`, `render.mjs`, `puppets.mjs`, `poses.mjs`, `tools/film_plan.py`.

## 1. Summary

| Class | Meaning | Count (of what was read) |
|---|---|---|
| A | already in CB_RULES.md in substance | about 70 lessons (not listed one by one; see 1a) |
| B | MISSING, said or approved by CB | 14 rules + 1 block of 12 build fixes |
| C | MISSING, draft or agent proposal, CB has not approved | 9 |
| D | contradicted by a newer rule, or CB_RULES contradicts itself / its own tool | 9 outdated side notes + 6 contradictions inside CB_RULES or its tools |
| Tools | named in a note or rule, not on this PC | 19 |
| Dead references | CB_RULES / SKILL / agents name a file that is not here | 16 |

### 1a. Class A, where the big side lessons already are
- Cart army camera table (100 % moving, 6 cuts, 1 pull back in 8, half speed): CB_RULES 6 "CAMERA MOVEMENT, ALWAYS" (line 211). Hands on 3D tools, marching crowd, grass wind: section 5 "HANDS ON OBJECTS, MARCHING CROWDS, GRASS" (196).
- Roller coaster round 2 (9 points): section 8 "MECHANICS, BANNERS, EFFECTS" (261); point 9 costume shade: section 4 (142).
- Roller coaster handover point 7 (storyboard carries grade, haze, detail; the note says "NOT yet in CB_RULES"): now section 3 "ALWAYS GRADE" (83).
- Magic bell rebuild v4 notes: sections 2, 5, 6 (45-51, 173-177, 202-205) and section 8 (247-260).
- STUDIO_MOTION: the sequence names, on ones, snap 70 % in 5 frames, head leads / lags, arcs, counter-move, prop settle, dead still, smears, head pop are in section 5 (170, 171, 177, 188, 191). What is NOT covered: B1, B2 and C1 below.
- Grips, kneel, lying, grip logic, acting faces, long cloth motion, costume shade, three sizes, bible, hair, hats, face gear, outfits: section 4 (146-164) and 5 (189). The side notes that say "NOT on the PC yet, waits for CB's OK" for these are outdated: the files and keys are on the PC (checked: `grips.mjs`, `cloth_live.mjs`, `lie_cam.mjs`, `test_faces.mjs`, `costume_shade` in `film.js`, face presets in `char2d.mjs`).
- Feature-film finish, 16-frame check, signature detail, storyboard early, Blender layers, Blender never weaker, coded light: sections 3, 4, 6, 7.

---

## 2. CLASS B: missing from CB_RULES.md, said or approved by CB (ready to paste)

### Section 1, Script and voice

**B10. One narrator voice, also for quotes.** Source: `cloud_rules/episode_lessons/baboon-signalman/notes_memory_full_2026-11-10.md` (00:41).
```
- [ ] ONE VOICE, ALSO FOR QUOTED LINES (CB 2026-11-10, baboon film: "just tag different tone for speaker", "use same voice"). A character's quoted line is read by the same narrator voice with its own tone tag ([angry], [soft] ...). No second or third voice for characters, no cloned real-person voices. Reason: CB heard separate character voices and found them weird. Apply: the writer tags the quote line; the voice take is one speaker. Enforced by: writer check (one speaker id in the voice request).
```

**B11. Caption detail.** Source: `memory/cb-captions-face-shadow-rick.md` (measured on 30 frames after CB "make caption font and size like ricks"). Add to the existing caption line (42):
```
  Caption detail (measured on 30 reference frames, CB 2026-11-11 "make caption font and size like ricks"): lowercase as spoken, punctuation kept, soft dark drop shadow; one word, or two only when the first has 3 letters or fewer ("a ball", "get out."). Enforced by: kit film.js default caption style (caption_style "old" is the old look; caption_scale is ignored).
```

### Section 4, Characters

**B3. No shade on faces (needs one word from CB because it strikes older lines).** Sources: `cloud_rules/episode_lessons/cart-army/CB_FIXES_2026-11-13.md` row 1 (CB 2026-11-13 08:42 Bangkok: "shadow on his face (rule: no face shadow)"); `memory/cart-army-cb-notes-v2.md` (CB 09:13: "sometimes his face is darker"); `memory/crew-test-shot-fireworks.md` ("Face side shadow off (card_shade amount 0, CB 2026-11-12 22:36Z), rim kept"). CB's exact 22:36Z words are not in the notes.
```
- [ ] NO SHADE ON FACES (CB 2026-11-13 08:42 Bangkok on cart army animatic v2, fix list row 1: "shadow on his face"; 09:13: "sometimes his face is darker"; fireworks test 2026-11-12 22:36Z: face side shadow off, rim kept). A face is never darkened: no brim band (hat_shadow 0), no costume shade on skin, no card light that dims the face, and film.json card_shade amount 0. The pale rim on the lit edge stays. Reason: CB has now removed a face shadow in three films. Apply: on every storyboard sheet zoom into each face; a grey patch = fix before sending. Enforced by: film.json card_shade.amount 0 and hat_shadow 0; costume_shade skips skin (kit film.js).
  OLDER LINES THIS TOUCHES (the lead asks CB which stand): "RICK EDGE SHADOW on every head" (line 132), "Face 3D shadow is now drawn by the template" (140), "The template's thin soft side crescent on the face stays" (141), "at night ... the face goes darker with the scene" (166).
```

**B12. Shoes.** Source: `memory/memory-index-more-4.md`.
```
  Footwear (CB 2026-11-10, Wrong Helmet cast): no shoes; if a story ever needs footwear it covers the whole foot.
```
(append to line 135)

**B13. One character first.** Source: `memory/character-long-outfits-2026-11-12.md` (CB 2026-11-12 01:52: "show only one charcter template first").
```
- [ ] ONE CHARACTER FIRST (CB 2026-11-12 01:52 Bangkok: "show only one charcter template first"). A new outfit idea, body idea or finish is shown to CB on ONE standard character in the four views, and only after his OK rolled out to other forms and the cast. Reason: CB corrected each step live; a full sheet of a wrong idea wastes a round.
```

**B14. Personality lives per film.** Source: `cloud_rules/crew/pending_not_yet_approved/char_id_rule_lines_2026-11-13.md` (CB 2026-11-13 02:57 Bangkok: "but this depends on the story"). The rest of that file is class C (C2). Edit inside CHARACTER PRESETS (153), section 3 of the preset:
```
  (CB 2026-11-13 02:57 Bangkok: "but this depends on the story") The personality profile belongs to the FILM: it is written in that film's CAST_PERSONALITY.md under the character's ID. A profile stored in the preset is only an optional default. A costume for a new story becomes an approved variant of the same ID after CB has seen it.
```

### Section 5, Movement and acting

**B1. Faces change as a step.** Source: `cloud_rules/motion/STUDIO_MOTION.md` section 1 rule 4 and `memory/studio-motion-2026-11-11.md` (CB 2026-11-11 17:37Z sent the five rules himself; measured: one-frame face changes at f1194-1195). CB_RULES says WHEN a face changes (on the word) but not HOW.
```
- [ ] FACES CHANGE AS A STEP (CB 2026-11-11 17:37Z, one of his five measured rules: "faces change as a step"). A face, eye, mouth shape, lamp or button state changes in ONE frame, with no in-between drawings; the head pop (HEAD WOBBLE) sells it. Reason: measured on the reference button film, breath-hold face to squeezed eyes in one frame. This replaces the 2026-11-10 pick of an 8-frame face blend. Apply: film.json "tween": { "face_frames": 0 }. Enforced by: film.js tween.face_frames; the motion gate "face in-betweens" that STUDIO_MOTION names is NOT in tools/film_plan.py on this PC (see section 5 of the audit).
```

**B2. Cut on the word.** Same sources (rule 5; "our baboon film already passes the new gate (every cut within 2 f of a word)").
```
- [ ] CUT AND CHANGE ON THE WORD (CB 2026-11-11 17:37Z, one of his five measured rules: "cut on the word"). Every cut, blend start and place change starts within 2 frames of a narration word. Enforced by: the plan gate named in STUDIO_MOTION ("cuts on the word"); it is NOT in tools/film_plan.py on this PC.
```

**B4. Every narrated verb is seen.** Sources: `memory/cart-army-cb-notes-v2.md`, `cloud_rules/episode_lessons/cart-army/CB_FIXES_2026-11-13.md` (14 misses: drill not visible, board not carried, strings twist not seen, foot line, coat teleports, rope lit with no fire).
```
- [ ] EVERY NARRATED VERB IS SEEN (CB 2026-11-13 08:42 Bangkok on cart army animatic v2: "there so many details you missed. even we give the new rules. did you take the rules yet?"; 14 notes, most of them a spoken action that was not acted: drill, carry the board, twist the strings, mark the line with his foot, take the coat off, rip it off, light the rope). Before an animatic is shown, walk the script word by word: each verb has a shot where the doer does it with hands on the object, close enough to read (a close shot of the hands when the act is small). A prop that changes owner or place is carried there (NO TELEPORT). Fire, dust or sparks come with the act that makes them. Reason: the camera and effects were polished while the actions were missing. Enforced by: a "verb" column in the shot table (verb, shot, frame where it reads); a row without a frame = not sent. It extends PICTURE SENTENCE CHECK (section 0).
- [ ] FEET AND EYES ZOOM SHEET (CB 2026-11-13 09:13 Bangkok on the fix sheet: "soldier still stuck in the ground", "his face is on the side cant see eyes", "sometimes his face is darker"). Before any sheet or animatic goes to CB, make one sheet that zooms into every character's feet and every character's eyes: soles on the ground, both eyes readable, no face darker than the others.
```

**B8. One action or one feeling per beat.** Source: `memory/cb-motion-feedback-2026-11-10.md` (CB 2026-11-10 on baboon animatic v1: "one motion one feeling", "too many expression changes", "give me samples so I can pick").
```
- [ ] ONE ACTION OR ONE FEELING PER BEAT (CB 2026-11-10, baboon animatic: "one motion one feeling", "too many expression changes"). Each shown character plays ONE action or ONE feeling per narration beat: no stacked gags, about one face change per line on the word that earns it. For an open motion question CB gets side-by-side samples to pick from ("give me samples so I can pick").
```

### Section 6, Camera, transitions, effects, sound

**B6. A hold is a creep.** Source: `cloud_rules/episode_lessons/cart-army/LESSONS_FOR_FUTURE.md` section 1 (CB 2026-11-12 13:49Z "always remember the camera movement"), fireworks `SHOT_SPEC.md` ("every rest is a creep under 2 px/f ... the push continues at the same speed (no hop) ... the turn stays one way"). Add to CAMERA MOVEMENT, ALWAYS (211):
```
  A HOLD IS STILL A CREEP: the camera is never parked. On a face or a word it slows to a creep (about 0.3 to 2 px per frame at plan size) and keeps the same direction of travel into the next move: no hop to a new station, no change of turn direction inside a beat. His "whip up the wall" at 2.1 s is ONE move, not a cut. Reason: measured, the reference camera moves 100 % of the time. Enforced by: tools/film_plan.py gates "dead still % of frames" and "rests per 10 s" (the second one must be retuned, see D-T1).
```

**B5. Animatic at full size.** Source: `memory/no-teleport-follow-camera-move.md` (CB 2026-11-11 17:03Z: "character need to be sharp everytime he is in the frame"; cause: animatic rendered at 540x960 and upscaled). The kit README says `--animatic` writes half size by default.
```
- [ ] ANIMATICS ARE RENDERED AT FULL SIZE (CB 2026-11-11 17:03Z, roller coaster: "character need to be sharp everytime he is in the frame"). The soft characters came from a half-size animatic scaled up. Render every animatic CB sees with `render.mjs --animatic --scale 1` (1080x1920).
```

**B7. Highlight on the named object is light, not a sticker.** Source: `memory/cb-physical-and-highlight-rules.md` (CB 2026-11-10 04:21 "what about highlight vfx i didnt see anything?"; 05:11 "you use too much cartoon highlight effects. like stars etc. that looks too cartoonish. it needs to look cool. like ricks clips."; 05:49 on the light-only version: "Perfect now").
```
- [ ] THE HIGHLIGHT IS LIGHT ON THE NAMED OBJECT (CB 2026-11-10: "what about highlight vfx i didnt see anything?", then "too much cartoon highlight effects. like stars etc. that looks too cartoonish. it needs to look cool", then on the light-only version "Perfect now"). When a line names an object, that object's own surface glows in a flat saturated colour with a soft bloom for about a second, seen at first viewing. Metal gets ONE thin horizontal lens streak, never a cross (a cross reads as a star). No glow washed over a character; a face may change colour, only the face. Enforced by: film.json "highlights" (film.js: emissive tint + bloom, "flare": true).
  CONFLICT FOR CB: line 195 CARTOON POWER VFX (2026-11-12) lists "stars after a hit" and "shock lines"; line 191 says "never ... stars or clip-art bursts". See D-I3.
```

**B9. Places, light and scale (the 2026-11-10 cinematic rules).** Source: `cloud_rules/episode_lessons/wild-office/CINEMATIC_RULES_2026-11-10.md`, `memory/rick-compare-2026-11-10.md`, `HANDOFF.md` 0a (CB: "apply all to knowledge. but the camera movements really depends on the scene and situation"). They are in SKILL.md "Cinematic rules" but CB_RULES has no line for places or scale.
```
- [ ] PLACES, LIGHT AND SCALE ARE DECIDED BEFORE ANYTHING IS BUILT (CB 2026-11-10 on the baboon film: "our is less cinematic", "apply all to knowledge"). A film of 55 s or more uses 5 to 8 places and 2 to 3 kinds of light; a one-place story gets more views of it as places of their own (from the air, inside the vehicle, under the machine, the same set at dusk). A third to a half of the film is led by the world or the story object, with at least three towering shots; then go very close; the middle size is the dull one (about 20 % of the time). The beat list names place and light for every beat. Full text: SKILL.md "Cinematic rules". Enforced by: tools/film_plan.py gates places >= 4, most used light <= 75 %, world-led 25-40 %, medium <= 28 % (films under 30 s exempt).
  NOT CARRIED OVER: that rule's "aim for 3 rests per 10 s" is replaced by CAMERA MOVEMENT, ALWAYS (D-T1).
```

**B15. Crowd faces vary.** Source: `CB_FIXES_2026-11-13.md` row 11 (CB: "soldiers all look the same"); fix that worked: 8 face x beard cards as 64 instanced meshes. Add to 6b CROWDS AND TEAMS (224):
```
  Crowd figures are not clones (CB 2026-11-13 08:42 Bangkok, cart army: "soldiers all look the same"): vary eyes, mouths, beards and expressions across the crowd cards (cart army: 8 face and beard variants), and the crowd walks on its own step phases, never glides (CB 2026-11-12 11:59Z: "the arme need to walk not gliding").
```

**B16. Music folder and sound index.** Source: `memory/final-render-sound-notes.md` (library on the PC: `templates/sound_kit/` (index_library.py, find_sound.py, mix.py; see SOUND_AND_MUSIC.md), music in `<your music folder>`; all three exist, checked). Add to SOUND EFFECTS COME FROM CB'S LIBRARY (208):
```
  Music comes from <your music folder, set in templates/sound_kit/sound_config.json> the same way. Search both folders through the index first (`templates/sound_kit/` (index_library.py, find_sound.py, mix.py; see SOUND_AND_MUSIC.md)) before any synthetic sound.
```

### Section 0, How to work

**B17. Every thread links the PC first.** Source: `memory/connect-pc-at-thread-start.md` (CB 2026-11-11: "Every thread in this project should connected").
```
- [ ] EVERY THREAD LINKS THE PC IN ITS FIRST TURN (CB 2026-11-11: "It should connect to the skill", "Every thread in this project should connected"). A cloud thread posts the connect card before other work; until linked it works from project files and queues PC writes. Reason: rules could not be written to the skill and CB had to be asked mid-work.
```

### Section 8, Build fixes (CB's standing order: 2026-11-11 "make sure every problem is solve and upograde to the skill"; OPTIMIZE FIRST; LESSONS LIVE IN THIS FILE). No single CB quote per line.

```
- [ ] PLAN AND RENDER TRAPS (cart army, baboon, magic bell, roller coaster, 2026-11-10 to 11-13; sources cloud_rules/episode_lessons and memory notes of those films):
  1. After every `python plan/gen_film.py` run `python tools/film_plan.py check film.json` before rendering: the renderer reads the baked plan in out/plan, so without the check the OLD plan is rendered (cart army round 3).
  2. Never regenerate film.json while a render runs (the resume script skips frames by film.json time). Delete out/.puppet_cache after any cast change.
  3. Never add a `//` or `#` comment in the middle of a line when patching .mjs, .js or one-line Python: it swallows the rest of the line (hit three times: baboon kit, cart army fort.js lost its launch events, magic bell got a black silhouette). Comments go at the line end or in /* */.
  4. A push-in can carry the hit hand or the head out of frame: check the hit frame at the END of the push, and check head and subject inside the frame on EVERY frame of a move with a dense strip, not one still (CB 2026-11-11 20:30Z: "half of his head is missing in the first second").
  5. Compare with the reference in dense strips between the matched seconds too: the roller coaster film matched at the 33 chosen frames and differed a lot between them.
  6. Two characters shown one after the other at the same angle read as a morph: give each its own angle (magic bell booth shots).
  7. A library walk drawn with dir -1 still advances the same way, so the feet slide: draw dir 1 and flip the card.
  8. Blender mask pass: set the world to holdout, do not hide it, or the cast is pasted over things that stand in front of it (boy through the cookie jar).
  9. Screen direction: with the camera looking south, plan +X is screen LEFT. Pose names must be unique across kit and episode.
  10. Card light colour must be a THREE.Color (a Vector3 multiply gives NaN and a black card).
  11. Blender on the PC: start long jobs with subprocess.Popen, never subprocess.run inside the open Blender (it blocks the UI); a card image sequence needs image_user.frame_duration to cover every scene frame or cards turn magenta.
  12. An episode that patched the plan tool (per-station dof, aim_via) must be baked with ITS plan tool: re-running the master tools/film_plan.py drops the patch silently (fireworks round 5).
```

---

## 3. CLASS C: missing, draft or agent proposal, CB has not approved (CB decides)

- **C1. STUDIO_MOTION numbers** (`cloud_rules/motion/STUDIO_MOTION.md`, header "draft v1, waiting for CB's OK"). CB approved the principle on 2026-11-13 evening (CB_RULES 170-171). NOT approved and NOT in CB_RULES: the per-beat frame table (notice 4-5 f + settle 6-8 f; read hold 8-18 f; anticipate 6 f at 25-35 % of the strike distance; hold 4-10 f; strike 7 f; impact dip 6-10 px; settle 8-12 f); per-move numbers (walk 12 / 17 / 7 f per step, run 3-6 f per step with a 2 f crouch and a 6-10 f skid, eyes lead the head by 2-3 f, blink 4 f every 0.5-2.3 s and never mid-line, take: freeze 6-10 f then hold 18-30 f, double take); squash on props only; key pose lean 8-15 degrees and readable as a black silhouette; hands on an arc with 15-25 % bend. Recommendation: CB sees the proof clip named in the guide (`studio-motion/press_old_vs_studio_v1.mp4`, not on this PC) and says OK; then the table goes into section 5 as "STUDIO MOTION NUMBERS".
- **C2. Character ID "HOW IT IS BUILT"** (`cloud_rules/crew/pending_not_yet_approved/`): registry path, `char:CHAR_xxx` in film.json, render stops on a look key, `char_id.mjs check` and `film` gates, new character = draft then lock. HOLD until CB OKs the install; the tool is not on the PC.
- **C3. Clean plate**: 40-50 % of the frame a plain calm area (`memory/picture-mechanism-rick.md` point 3, an agent measurement on one film). It pulls against ALWAYS GRADE / "more detail on EVERYTHING". CB to say which wins per shot kind.
- **C4. Same-kind frames beat the 6b medians**: fireworks lead used night sat 0.50-0.60 because his snow nights measure 0.59-0.73 against 6b's 0.40-0.50 (`LOOK_BIBLE.md` "Grade (lead's call)"; the note says "Tell CB"). No CB answer recorded.
- **C5. Card light by three rays** toward the key light (cart army `ep_card_light`). After CB's "sometimes his face is darker" the shade colours were moved close to the sun colour. Technique only; depends on B3.
- **C6. Honest time estimates** on long runs, updated when they slip (`memory/show-preview-early.md`; the agent's own conclusion from CB's "why it take so long?").
- **C7. Single writer and staged write** of the rule files (coordinator's decision 2026-11-11 after two overwrites; `memory/rule-files-single-writer.md`). CB_RULES line 5 says "add it HERE first" but not who writes or how. Note: the CB_RULES header still says "Last update 2026-11-11".
- **C8. Look-pass numbers of the 2026-11-10 cinematic rules** (sun 25-40 degrees, blue shadows b* -4 to -12, vignette 0.65-0.75, haze lift 6-14). They are in SKILL.md; the vignette number pulls against line 111 "no added contrast or dark corners in the finishing step".
- **C9. Night light**: roller coaster handover, CB decision 4 of 2026-11-11: "Night: light on platform and character; background trees and field stay dark". CB_RULES 111 says "Night = an evenly lit scene tinted blue". Both recorded as CB's; CB to say which.

### Proposed hard gates (the lead applies; nothing here was changed)
1. **Static pose gate** in `tools/film_plan.py`: count acts whose pose does not start with `m:` (walk exempt only if it is a library walk); FAIL above 0. CB_RULES 169 already says this gate exists; it does not (D-T2).
2. **Drawings per second gate**: after the bake, per character, unique drawn states per second while acting; FAIL under a set number when `tween.ones` is true (CB_RULES 171 "CHECK before any storyboard" has no script).
3. **Camera gate retune** (D-T1): "rests per 10 s" PASS band 0.5-2.0, "dead still" FAIL above 10 %, drop the fix text "add or lengthen station holds".
4. **Read gate**: the plan check refuses to run unless `episodes/<name>/crew/lead/RULES_READ.md` lists CB_RULES.md, `cloud_rules/episode_lessons/` and `cloud_rules/motion/` with the file dates read.

---

## 4. CLASS D: contradicted

### 4a. Side notes that a newer CB_RULES line replaces (newest wins)
| Side note | Says | Replaced by |
|---|---|---|
| `memory/cb-motion-feedback-2026-11-10.md` | tween 7 frames ease-out, face_frames 8, "no 1-frame snaps" | section 5 lines 170-171 (ones, snap) and B1 |
| same; `memory/cb-video-preferences.md` | captions 50 % smaller (`caption_scale` 0.5) | section 1 line 42 (3.9 % of frame height) |
| `memory/picture-mechanism-rick.md` point 4 | no haze, no dust | section 3 HAZE AND DUST (75) |
| `memory/cb-face-no-drawn-shading.md`, `cb-white-face-edge-shadow.md` | plain white, then self-lit lock | section 4 line 166, and B3 |
| `memory/no-rough-blockins-to-cb.md` | never show a rough block-in, depth first | section 7 STORYBOARD TO CB AS EARLY AS POSSIBLE (229) |
| `memory/body-sizes-2026-11-12.md` | four sizes, never thin | THREE BODY SIZES (151) |
| `cloud_rules/characters/style_change_2026-11-11` rule 22 | thighs become part of the outfit | SITTING / KNEELING legs lock (144) |
| `roller-coaster/README_HANDOVER.md` decision 2 | old Stage 1 / Stage 2 workflow stays | BLENDER = ONLY THE LAYERS (113) |
| `memory/cb-motion-feedback` rule 6, baboon notes | opening camera from above onto the hero | FULL BODY FORM: camera cranes down to character height (194) |

### 4b. CB_RULES.md against itself (the lead should strike or merge)
- **D-I1 Faces.** Line 131 "self-lit ... LOCKED ... Do not let scene light shade the heads" and line 132 "RICK EDGE SHADOW ... made by edge_shadow.py" are still unstruck; line 166 says it "replaces the 15:30 self lit lock"; lines 140 and 259 say do not use edge_shadow.py on v12+ cards. Then B3.
- **D-I2 Grain.** Lines 75, 77, 80: "no grain". Line 112 (2026-11-13): "fine film grain".
- **D-I3 Stars.** Line 191: "never ... stars or clip-art bursts". Line 195: "stars after a hit". CB 2026-11-10 rejected stars (B7).
- **D-I4 Held props.** Line 252: "Held props are drawn AT the hand in the card ... Never a separate floating prop". Line 124: "Held and near props are real 3D objects ... never drawn inside the flat character card". The kit now has `held3d` (README "Added 2026-11-13").

### 4c. Tools against the rules
- **D-T1 Camera gates reward stations.** `tools/film_plan.py` line 497: "at rest (< 2 px/f), % of frames" PASS at >= 30, fix text "add or lengthen station holds"; line 499: "rests per 10 s" PASS 2.2-4.5, "aim 3"; line 583: "at rest while a face is on screen" >= 40 %; line 534: word stations must be at rest. CB_RULES 96 says about 1 rest per 10 s (ours 4.9 was the fault) and 211 says the camera moves 100 % of the time. A plan that passes these gates hops between stations.
- **D-T2 A gate the rule claims does not exist.** CB_RULES 169: "GATE: the plan check counts acts that are not library moves; any above 0 fails the plan". `tools/film_plan.py` has no such gate (grep for library, m:, static: no gate). Its acting gates count pose or face CHANGES per 10 s, which static poses pass.

---

## 5. TOOLS, kit keys and code paths a note names that are NOT on this PC (checked by looking)

| Named in | Thing | Found |
|---|---|---|
| STUDIO_MOTION s7, `agents/animator.md` lines 24 and 30, SKILL.md line 105 | `templates/motion_styles/studio.mjs` (snap, step, arc, squash, kick, pop, blink) | MISSING |
| same | `templates/motion_styles/check_motion.mjs` (the animator's gate "0 twos, 0 linear, settles present") | MISSING |
| STUDIO_MOTION s7 | `compare.mjs`, `moves/act_button_studio.mjs` | MISSING |
| STUDIO_MOTION s7, `agents/animator.md` line 30 | motion gates in `tools/film_plan.py` (cuts on the word, face in-betweens, tween curve, moves on ones, idle sway) | NOT in the file |
| CB_RULES 169 | plan gate counting non-library acts | NOT in the file |
| CB_RULES 194 "compute the down-angle to every character per shot" | down-angle check | NOT in `tools/film_plan.py` (the fireworks `frame_check.json` came from its episode patch) |
| fireworks SHOT_SPEC round 5 | per-station `dof` pass-through in the plan tool | `film.js` reads `c.dof`; `tools/film_plan.py` has no `dof` |
| `memory/cart-army-episode.md` | `aim_via` in `tools/film_plan.py` | NOT in the file |
| CB_RULES 171 (episode moves "played by the kit's motion-library bridge") | a way to load an EPISODE move | `puppets.mjs` line 110 looks moves up only in the master library; `render.mjs` copies only `templates/motion_styles/moves/`. No episode hook found |
| CB_RULES 171 (the fireworks boy's moves kneel, pocket, flick, light, take, brave, flee, lookup, rise, home) | the source of those moves | `episodes/fireworks-test/` on the PC holds only `look/`, `out/lock`, `out/held3d`, `final/`, `assets_log.md`: no plan, sets, cast, film.json or kit_patch. The one worked example of "every action is a move" has no source here |
| CB_RULES 153; cloud_rules char_id README | `tools/char_id.mjs`, `templates/vector2d_characters/code/char_id/` | MISSING (waits for CB's OK) |
| `memory/no-teleport-follow-camera-move.md`, cart army WHAT_IT_TAKES | `ep_dissolves` / `renderCoast` (quick cross blends with both cameras moving) | NOT in `film.js` or `render.mjs` |
| cart army notes | `ep_arms`, `ep_card_light`, `ep_grade`, `ep_detail`, `fx_force`, `preview_grass` | NOT in master `film.js`; `ep_kit.js` exists only under `episodes/roller-coaster/fxkit` and `episodes/wild-office/sets` |
| CB_RULES 196, 211, 142; SKILL.md | `episodes/cart-army/` (LESSONS_FOR_FUTURE.md, `kit_patch/film_costume_shade.js`, render_resume.sh) | whole folder MISSING; the lessons file is at `cloud_rules/episode_lessons/cart-army/` |
| CB_RULES 217, SKILL.md, one agent | `research/rick-ref-2026-11-11/tools` (tr.py, measure.py, summ.py: the camera tracker for the side-by-side) | MISSING. `tools/measure/cam_track.py` exists; not checked whether it does the same |
| CB_RULES 247, 259, 260 | `proj.py`, `hall_head.py`, `post6b.py` (magic bell) | none found anywhere in the skill folder |
| CB_RULES 132 | `edge_shadow.py` | MISSING (`templates/blender_look/card_edge_shadow.py` exists) |
| kit README | head wobble on plain poses | fires only on `m:` poses in films with `tween.frames` |
| librarian brief | `~\Documents\claude-animated-shorts\library\` | path not found from this session; the skill's own `library/` exists and was not read |

## 6. DEAD REFERENCES in CB_RULES.md, SKILL.md and agents

1. SKILL.md line 116: `crew/TEST_SHOT_PLAN.md`. Not at the skill root; it is at `cloud_rules/crew/TEST_SHOT_PLAN.md`.
2. SKILL.md (2 places) and one agent: `tools/measure/script_stats.py`. The script exists but reads `references/scripts/*.txt` (folder missing) and `references/video references/` (the folder here is `references/video`).
3. `agents/animator.md` lines 24 and 30: `studio.mjs`, `check_motion.mjs`, "film_plan.py check motion gates" (section 5).
4. CB_RULES 169: the static-pose plan gate (D-T2).
5. CB_RULES 247: `proj.py tune.json` "before EVERY render". No proj.py here.
6. CB_RULES 259, 260: `hall_head.py`, `post6b.py`.
7. CB_RULES 132: `edge_shadow.py`.
8. CB_RULES 217 and 216: `research/rick-ref-2026-11-11`.
9. CB_RULES 196, 211: `episodes/cart-army/LESSONS_FOR_FUTURE.md`.
10. CB_RULES 142: `episodes/cart-army/kit_patch/film_costume_shade.js` (the key itself is in the master `film.js`).
11. CB_RULES 261: `episodes/roller-coaster/final/LESSONS_round2_2026-11-13.md` (copy at `cloud_rules/episode_lessons/roller-coaster/`).
12. CB_RULES 141: `episodes/roller-coaster/blender_check_2026-11-12/eye_shadow_before_after.png`.
13. CB_RULES 262: `episodes/fireworks-test crew/LEAD_QUEUE.md`, `look/hybrid_v1/README.md`, `look/dump_decals.mjs` (LOOK_LOG.md exists; dump_decals.mjs is in `templates/threejs_film/`).
14. CB_RULES 144: `new-characters/style_change_2026-11-11/v23_bigger_fists/`.
15. CB_RULES 153: "the master registry lives in the kit" (not installed).
16. HANDOFF.md open point 7: `library/lessons/` (the library has `pitfall/` and `solution/`, no `lessons/`).
Point of order: `START_HERE.md` line 14 already tells a new account to read `memory\` and `cloud_rules\episode_lessons\`; CB_RULES section 0 line 30 says "Notes and memory are not the skill" and names only CB_RULES, SKILL and HANDOFF. The two start instructions disagreed until line 172 was added today.

## 7. NOT READ (the audit does not cover these)

- **SKILL.md bodies**: only headings and greps. A rule that is in SKILL.md but not CB_RULES.md was caught only for the 2026-11-10 cinematic rules.
- **cloud_rules**: `look/TEXTURE_3D_2026-11-08.md`; about 40 % of `episode_lessons/fireworks-test/SHOT_SPEC.md` (blocks 4 to 11 and the beat-frame tables).
- **memory/** (about 40 notes): baboon-signalman-episode, blenderkit, cast-hair-review-2026-11-12, cinematic-master-qa-loop, creatorize-comparison, creatorize-video-2026-11-09, episode-files-lost-2026-11-06, explainer-video-skool, face-gear-2026-11-12, face-white-history, hair-library-2026-11-12, hand-grips-kneel-lie-2026-11-12, hands-grip-kneel-lying-2026-11-12, head-fit-body-test-2026-11-12, head-wear-2026-11-12, lock-v2-look-pass, magic-bell-episode, mix-and-match-wardrobe-rule, motion-styles-history-2026-11-10, niche-research-2026-11-10, night-witches-episode, onoda-episode, other-creator-formula-comparison, other-skills-comparison-2026-11-09, outfit-library-2026-11-12, outfit-library-applies-everywhere, pipeline-audit-2026-11-09, pov-survival-pilot, premium-finish-all-characters-2026-11-12, production-materials-blender, rick-3d-texture-style, rick-painted-style, roller-coaster-history, roller-coaster-history-2, roller-coaster-history-3, story-driven-world-building, vector2d-character-rig, vector2d-rig-hook-requests, wild-office-episode, wrong-helmet-episode. Several notes that were read were cut at about 2,400 characters per paragraph.
- **HANDOFF.md** lines 120-273 (the 2026-11-05 state): grepped only.
- **library/** (17 pitfalls, 4 solutions, INDEX.md, README.md, blenderkit_assets.md): not read. No library note was written or bumped by this audit.
- **references/reports/**: none read (gravebell_lessons.md, railway_notes.md, PIPELINE_AUDIT_2026-11-09.md, RICK_SCRIPT_PATTERN_2026-11-13.md, REMEASURE_2026-11-05.md, creatorize_comparison.md and the measurement reports).
- **rules/** (CB_cinematic_master_2026-11-13.md, CB_feature_film_prompt_2026-11-13.md), **agents/** (only greps), **episodes/** own notes (BLUEPRINT_NOTES, SET_NOTES, NOTES*.md, armor-no-holes `crew/`), CINEMATOGRAPHY.md, WORKFLOW.md, DENSITY_RULES.md, START_HERE.md (grep only).
- Not verified in code: whether `film.js` "ease": "snap" is the studio curve; whether `rig.mjs` has the face-as-parts and head-pop hooks; whether `tools/measure/cam_track.py` replaces the missing tracker.


---
## FILE: references/reports/TEXTURE_3D_2026-11-08.md

# 3D texture style in the three new references (2026-11-08)

Videos: **This Shape Saved Roller Coasters** (63.2 s), **Why Drivers Started Filming The Road** (62.2 s),
**The Pink Prison Cell Experiment** (65.3 s). All 1080x1920, 30 fps. CB's frames in `references/frames/<title>/`
are 5 fps and match the videos frame for frame (316 / 311 / 326).
**Note:** in the Drivers folder, `frame_297.png` to `frame_311.png` are **0-byte files** (the export stopped early).
The measurements here used frames decoded straight from the video, so nothing is missing.

Baseline, measured with the same scripts: 40 frames from 4 older episodes (Spear vs Shield, Job Nobody Wants in Japan,
Every Memory Has a Price, Pirate Cannonballs) and the camera of 3 older videos. Where a metric matches one in
`REMEASURE_2026-11-05.md`, that number is quoted too.
Private study only. Nothing was uploaded anywhere; nothing in `rick-shorts` or `templates` was changed or rendered.

---

## 0. Bottom line

He has changed the **world**, not the **characters**.

- **Characters: unchanged.** Same flat 2D toon figures: white head, dark plum ink outline, noodle limbs, flat fills.
  New detail is small: stitched seams on caps and pockets, and heads now pick up the colour of the scene light
  (the guard's face is blue-grey under the prison skylights).
- **World: a game-engine 3D look instead of painted flat fields.** Real materials (glossy car paint with reflections,
  chrome rims, wet asphalt, galvanised coaster steel, glazed tile, gravel, grass with blades), real-time lighting
  (hard sun shadows, god rays through windows, bloom on lamps and headlights, rain), and **no ink outlines on the
  world**. Foliage stays stylised (painted tree cards, soft cel-like clouds), which keeps it from looking like a photo.
- **Camera: unchanged.** Same bands as motion.md §2.1 (hold ~6-21 %, move ~55-77 %, p90 18-25 px/f).
- **Grade: darker, cooler, deeper blacks.** The warm orange/amber share collapses and blue/cyan takes over.

In one line: *flat toon characters standing in a stylised-PBR game world, lit like a real-time engine.*

---

## 1. Measured, new vs old (median per frame, IQR in brackets)

Caption band (rows 64-76 % of height) masked in every metric. Scripts in §6.

| metric | old 4 eps (40 f) | Coaster | Drivers | Pink | **new, all 477 f** | what it means |
|---|---|---|---|---|---|---|
| **Fine-detail share** (16 px blocks with detail σ > 0.015) | 0.31 | 0.43 | 0.44 | 0.32 | **0.39** (0.30-0.48) | ~+25 % more of the frame carries texture |
| **Flat-field share** (blocks σ < 0.004) | 0.56 | 0.47 | 0.48 | 0.54 | **0.48** | fewer pure flat colour fields |
| Fine-detail median σ | 0.0026 | 0.0056 | 0.0061 | 0.0028 | **0.0048** | ~2x the high-frequency energy (Coaster, Drivers) |
| Edge density (Canny) | 0.023 | 0.043 | 0.044 | 0.020 | 0.031 | busier geometry |
| **Specular sparkle** (small bright spots, top-hat) | 0.011 | 0.034 | 0.034 | 0.007 | **0.018** | 3x more glints in the PBR scenes |
| Clipped pixels (Y > 0.97) | 0.27 % | 0.47 % | 0.92 % | 1.70 % | **0.90 %** | 3x more blown highlights (bloom, lamps, headlights) |
| Film grain (residual σ in smooth areas, grey levels) | 0.13 | 0.13 | 0.15 | 0.14 | **0.14** | **no grain overlay**, old or new |
| Y′ mean | 0.54 (REMEASURE all: 0.475) | 0.43 | 0.40 | 0.54 | **0.46** | darker overall |
| Y′ p1 / p5 | 0.108 / 0.189 | 0.055 / 0.114 | 0.009 / 0.053 | 0.108 / 0.198 | **0.050 / 0.133** | blacks go much deeper |
| **Black point** (mean RGB of darkest 1 %) | (25,13,24) (REMEASURE: (28,13,20)) | (4,6,12) | (0,0,6) | (24,14,30) | **(7,4,15)** | lifted plum black → near-true blue-black (except Pink) |
| HSV saturation mean | 0.47 (REMEASURE 0.463) | 0.53 | 0.46 | 0.35 | 0.45 | similar on average, wider per video |
| Lit C* median | 27.8 (REMEASURE 31.9) | 26.4 | 19.6 | 17.1 | **21.2** | lit surfaces less chromatic |
| Shadow a* / b* (Y 0.06-0.30) | +12.5 / −4.5 (REMEASURE +15.3 / −4.1) | +6 / −5 | +8 / −7 | +5 / −14 | **+6 / −8** | shadows lose the magenta, go blue |
| Vignette corner/centre (12 % corner boxes) | 0.80 | 0.69 | 0.58 | 0.69 | **0.67** | stronger vignette |
| Ink-like thin dark strokes, share of frame | 0.022 (REMEASURE 0.023) | 0.049 | 0.029 | 0.013 | 0.025 | **misleading**: see §2.4 |
| Strong edges carrying dark stroke | 0.59 (REMEASURE 0.41-0.44) | 0.74 | 0.59 | **0.38** | 0.58 | Pink, the clean test, is well below old |
| Background sharpness, top quarter ÷ middle | 0.18 | 0.25 | 0.26 | 0.53 | **0.40** | backgrounds blurred/hazed less than before |

**Hue share of saturated pixels (S > 0.25):**

| | red/pink | orange/yellow | green | cyan/blue | violet |
|---|---|---|---|---|---|
| old 4 eps | 0.16 | **0.27** | 0.08 | 0.43 | 0.06 |
| Coaster | 0.11 | 0.08 | 0.22 | 0.58 | 0.01 |
| Drivers | 0.11 | 0.07 | 0.10 | 0.64 | 0.07 |
| Pink | 0.34 | 0.05 | 0.04 | 0.52 | 0.04 |
| **new** | 0.19 | **0.07** | 0.12 | **0.58** | 0.04 |

The warm amber "storybook" light of the older episodes (27 % of saturated pixels) is almost gone (7 %).
Each new video is built on one dominant cool base (sky blue, asphalt blue-grey, cell-block blue) plus **one loud accent**
(coaster red/orange, car red/teal, Baker-Miller pink).

**Instrument checks** (synthetic frames through the same code, `calib/`): Gaussian noise σ 2 and 5 reads grain 1.75 and
4.36 (≈0.87x, consistent); a noise-free flat image reads grain 0.0 and flat share 0.96; a 6 px ink rectangle is found
(edge-ink 1.0). The camera estimator reads pans of 1.33 / 5.33 px/f exactly and a 0.20 %/f push-in as 0.199 %/f
(unlike the old tile estimator, which read zoom at ~68 %).

---

## 2. Materials, texture, grain (by eye on full-res crops, backed by §1)

### 2.1 Surfaces are now real materials, not painted fields
- **Car paint:** glossy clear-coat with environment reflections and a sharp specular streak; chrome/alloy rims; glass
  that shows the interior. Emissive headlights and LED bars with bloom.
- **Asphalt / concrete:** fine noisy albedo (aggregate), painted lane lines as decals, wet-road reflections in the rain scene.
- **Coaster steel:** lattice girders with real thickness and cast shadows; galvanised grey with small highlights.
- **Prison:** glazed concrete block with mortar joints in geometry/normal map, polished floor with soft reflections,
  steel doors with panel detail; the pink cell is one saturated matte paint over the same block.
- **Ground:** grass is a textured terrain with scattered blades/clumps and painted dirt decals (orange patches).
- **Gravel roof (aerial):** extreme fine noise that **aliases and shimmers** when the camera moves. This is a weakness
  in his render, not something to copy.

### 2.2 What stays stylised
- Trees: stylised foliage cards with soft painted shading (not photo trees).
- Clouds: soft white cel-like puffs with a light grey underside.
- Sky: smooth painted gradient (day blue, dusk violet-pink in Drivers).
- Props with text/signage stay clean and readable.

### 2.3 Grain
None. Residual noise in smooth areas is 0.13-0.15 grey levels in both old and new (h264 smoothing). The "texture"
feeling comes from **surface albedo detail and speculars**, not from a film-grain overlay. Do not add grain.

### 2.4 Ink
- **Characters keep ink** exactly as before (not re-measured here; REMEASURE's #231218, 6.9 % W stands).
- **The world has no outlines.** The Coaster and Drivers stroke counts are high only because thin dark *geometry*
  (lattice, rails, tyres, window frames) reads like ink to the detector. Pink, whose world has few thin dark parts,
  gives the honest number: 38 % of strong edges near a dark stroke, against 59 % in the older episodes with the same tool.
  By eye, cars, walls, doors, tracks and trees carry **no drawn line**.
- So the line contrast is now **character vs world**: inked toon figures pop off an un-inked 3D set.

---

## 3. Lighting and shading

- **Physically lit world:** a strong key (sun or skylights) with **hard cast shadows** of windows, railings and
  characters on the floor; soft ambient fill; ambient occlusion in corners.
- **Volumetrics:** god rays through windows (prison), sun shafts in the haze (Drivers suburb), rain streaks and mist
  on the highway.
- **Bloom:** lamps, headlights, string lights on the coaster, the lit loop at night. Clipped pixels 3x the old rate.
- **Aerial perspective:** distant hills and trees fade to blue-grey haze in the wide shots.
- **Characters are lit by the scene:** cast shadows on the floor, and head/clothing tint toward the key colour
  (cool blue in the prison, pink in the cell, warm at dusk). Their own shading stays flat (one soft gradient).
- **Night:** deep navy, near-black shadows, moon + warm practical lights. Blacks go to (0-7, 0-6, 6-15).

## 4. Palette

- Cooler and darker than the old look: Y′ mean 0.46 vs 0.54, blue/cyan 58 % of saturated pixels, warm 7 %.
- Shadows blue (b* −8), not plum-magenta (a* +6 vs +12.5).
- One dominant accent per episode: red/orange (Coaster), red + teal cars (Drivers), hot pink (Pink, 34 % of saturated pixels).
- Lit C* lower (21 vs 28-32): surfaces are more naturalistic; saturation lives in the accent objects and the sky.

## 5. Camera

Same estimator for old and new (`cam.py`: 720x1280, 30 fps, |translation| + |zoom|·734, caption masked, cuts and
dissolves dropped).

| video | hold % | drift % | move % | median px/f | p90 px/f | zoom active % | of which push-in % |
|---|---|---|---|---|---|---|---|
| old: Every Memory | 6.2 | 39.5 | 54.3 | 2.7 | 18.9 | 83 | 81 |
| old: Pirate Cannonballs | 7.6 | 17.9 | 74.5 | 6.4 | 25.5 | 84 | 61 |
| old: Spear vs Shield | 9.5 | 25.2 | 65.3 | 3.4 | 18.5 | 84 | 68 |
| **Coaster** | 8.2 | 15.0 | **76.7** | 6.3 | 24.6 | 82 | 75 |
| **Drivers** | **21.2** | 23.5 | 55.3 | 3.0 | 17.8 | 65 | 57 |
| **Pink** | 5.9 | 30.1 | 64.1 | 3.1 | 23.0 | 87 | 79 |
| motion.md §2.1 (22 videos, REMEASURE) | 9.3 | 22.5 | 67.5 | 4.1 | 24.1 | 84 | |

The camera grammar has **not** changed. The older videos through this new tool land on REMEASURE's numbers, which also
validates the tool. Drivers holds more because of locked dash-cam and windshield POV shots (the dash-cam overlay is a
screen graphic, not a camera move). Coaster rides the track: long travelling moves, the most motion of all six.
New 3D-only camera habits seen by eye: **POV and vehicle-mounted shots** (driver's seat, coaster car, dash-cam),
**aerial top-downs**, and transitions by **dissolve / double exposure** between scenes rather than hard cuts, which
fits CB's "fewer cuts" note. (A hard-cut counter was tried and failed its sanity check on dissolves, so no cut rate is reported.)

---

## 6. What this changes for the build (recommendations, nothing applied)

Ranked by visual impact. For the Blender pipeline (Night Witches rebuild and later).

1. **Drop Freestyle ink on the environment; keep it on characters only.** This is the single biggest change, and it
   also removes the CPU-bound Freestyle cost on the whole scene (put sets on a view layer / line set that excludes them).
2. **Real PBR materials on hero props:** glossy clear-coat for vehicles, metal with roughness 0.25-0.4, glazed tile,
   wet asphalt; rely on albedo/normal detail for "texture", not on a grain overlay.
3. **Light like an engine:** one strong sun/area key with hard shadows, volumetric shafts in interiors, bloom on
   practicals, haze in wide shots. Let characters receive scene light colour and cast shadows.
4. **Grade cooler and deeper:** black point toward (7,4,15) instead of (28,13,20); shadows blue (b* ≈ −8, a* ≈ +6);
   one saturated accent colour per episode on a cool base; vignette corner/centre ≈ 0.67.
5. **Keep foliage, clouds and sky stylised** so the world stays "toon-adjacent", and keep characters exactly as specified.
6. **Avoid his aliasing:** fine high-frequency textures (gravel) need mipmapping / higher samples, or they shimmer.
7. **Camera: no change** from motion.md §2.1. Add POV/vehicle-mounted and aerial angles where the story allows.

**Conflicts with existing specs:** textures.md ("every surface as a few flat colour fields", thin painted lines) and
outlines.md (40-45 % of strong edges inked) describe the older look. For the new 3D style, treat those as superseded
for environments; the character specs (characters.md, REMEASURE §2) are unchanged.

## 7. Caveats

- The old baseline here is a small sample (40 frames, 4 episodes); REMEASURE's 3,864-frame numbers are quoted beside it
  where the definitions match. My vignette uses corner boxes, so it is not identical to grade.md's.
- Material descriptions in §2-3 are by eye on full-resolution crops; the numbers in §1 support the direction, not
  per-material albedos (those would need hand boxes, as in textures.md).
- Character head metrics (fill luma, gradient) were not re-measured on the new videos.

## 8. How the characters are made (added 2026-11-08, after CB: "I think it is a mix of coded and 3D")

CB is right: it is a **hybrid**. The world is 3D; the characters are **2D vector drawings (the same flat, coded-looking
style as before) placed as flat cut-out cards inside the 3D scene**, not 3D models. Evidence, frame by frame:
- **Heads stay perfect circles/beans from every camera angle** (high-angle cell shot Pink f235, low car-interior Drivers f1):
  a 3D head would foreshorten; a camera-facing card does not.
- **3D objects pass in front of them:** benches and tables cut across legs (Pink f170/183), car seats and the steering
  wheel overlap the driver (Drivers f1, f261). So the cards sit at a real depth in the 3D scene, not pasted on top afterwards.
- **They ride with 3D objects:** the coaster rider hangs upside down with the car (Coaster f287); the card is parented to it.
- **Poses are drawn for the shot:** seated with legs to the pedals, seat-belt across the chest, hand on the wheel,
  sitting on a bench edge. Custom 2D poses per beat, then placed in 3D.
- **Light only tints them** (face-fill samples, median of the bright pixels):
  | scene | face fill RGB |
  |---|---|
  | day coaster, car interior | (255,248,250), (253,249,243): white |
  | **night coaster** | **(251,245,233): still white at night** |
  | blue prison hall, in shade | (151,152,168): dimmed + cool |
  | rain highway | (215,220,225): cool grey |
  | **pink cell** | **(232,191,214): tinted pink** |
  So the cards are mostly **self-lit** (they stay readable at night) but pick up the colour of strong coloured light
  and darken in shade. They are not fully lit like the 3D world.
- **Screen devices on top:** CCTV scan-lines over a cell shot (Pink f235), the dash-cam overlay, the captions.

**For our build:** draw characters with OUR system (toon.ts Pen drawings, the 4 views, bean head h/w 0.93, plum ink #231218),
export them as transparent cards, place them in Blender as camera-facing cards at real depth (so props can overlap
them), parent them to vehicles, and shade the card as about half emission + half lit, so they stay bright at night and
still take a tint from coloured light.

## Files

Scripts (`scripts/`): `look.py` (per-frame texture/grain/ink/light/palette), `summ.py` (table), `cam.py` (camera,
with `--synth` check), `camsum.py`, `cuts.py` (failed check, kept for the record), `sheet.py` (contact sheets).
Data (`data/`): `look_*.json`, `look_summary.json`, `cam_*.json`, `cam_summary.json`.
No contact sheets or crops are saved: they would be copies of his frames. `sheet.py` rebuilds them from `references/frames/` in seconds.


---
## FILE: references/reports/VIDEO_MAP.md

# v01–v20 ↔ video title map (rebuilt 2026-11-04)

The reports cite videos as vNN / dNN (01 = newest at study time, 2026-10-30). The shipped files use titles.
Mapping recovered by matching the 20 contact sheets (`references/sheets/shortNN_sheet.jpg`, shortNN = vNN) to the
videos' content and transcripts. All 20 matched with certainty.

| vNN | Title (file/folder/script name) | Sheet evidence |
|---|---|---|
| v01 | Why Sailors Carried Storm Oil | chef pouring oil on ship deck |
| v02 | How a Mirror Rigged a Horse Race | racetrack, mirror frame on hill |
| v03 | The Town Built Around a Button | glass-cased button, guards, "47 tiny scratches" |
| v04 | Why the Second Draw Always Wins | noon duel, "Eddie", draw/reaction beats |
| v05 | Every Memory Has a Price | "MEMORIES bought & sold" shop |
| v06 | He Could Spot Winning Tickets Just by Looking | "Vault Buster" scratchers |
| v07 | What the Grave Bell Really Meant | coffins with bells, night ringing |
| v08 | Why Cashiers Keep Winning The Lottery | cashier pockets ticket, "Our Winners" wall |
| v09 | The Job Nobody Wants in Japan | "impossible to fire", Career Development Room |
| v10 | The Burglar Who Only Moved Furniture | burglar shifts couch inch by inch, officer, bed scene |
| v11 | The Ancient Jar That Warned an Empire | bronze dragon-and-frog jar, pendulum, quake |
| v12 | Levels of Pirate Cannonballs | langrage / hot shot / carcass rounds |
| v13 | This Knight Found the Ultimate Loophole | "Pardons" booth, chest carriers |
| v14 | An Unstoppable Spear vs an Unbreakable Shield | "pierces anything" vs "pierced by nothing" |
| v15 | How Painkillers Actually Work | pill's journey, body-as-house corridors |
| v16 | The Window That Breaks Japan's Gambling Law | pachinko hall, prize counter window |
| v17 | The Science Behind Slot Machines | Lucky 7s reels, stop list |
| v18 | The Scientist's Insane Time Test | free-fall tower, CHRONO-2 wrist display |
| v19 | Why Humans Can't Pick Random Numbers | faked check digits, audit, coin flips |
| v20 | Your Brain's Secret Idea Zone | napping with steel balls, Edison, hypnagogia |

**Not in the study (added later as a 21st reference):** Why Perfect Railroads Don't Work.

Report cross-checks that now resolve:
- motion.md "v04 cowboy walk" = the duel short's cowboy (Why the Second Draw Always Wins) ✓
- motion.md "v10 officer / jump / bed" = The Burglar Who Only Moved Furniture ✓
- characters.md "v14 spear" = An Unstoppable Spear vs an Unbreakable Shield ✓
- outlines.md "v15 receding arches" = How Painkillers Actually Work (body-as-house corridors) ✓
- motion.md "v13 carriers" = This Knight Found the Ultimate Loophole (chest carriers) ✓
- motion.md "v20 sleeper" = Your Brain's Secret Idea Zone ✓
- lighting.md "v08 cashier mouth" = Why Cashiers Keep Winning The Lottery ✓

New full-coverage contact sheets (every 2 s, 60 frames each, all 21 videos, 582 sheets) are in
`references/measure/sheets/<Title_slug>/sNNN.jpg`.


---
## FILE: references/reports/acting.md

# REACTIONS — acting beats, timed against the word

Built 2026-11-05, the third of CB's three: "Now animate all faces, then all movents, reactions etx."
Composition: `src/videos/bridge/Reacts.tsx` (Remotion id `Reacts`).

A face is a state. A **reaction is a shape in time**: something arrives, the body answers before the
mind does, the face lands, then it settles. Twelve complete beats, 2.4 s each.

## The law each beat is built to (measured, `motion.md` §3)

1. **The change lands 0–3 frames BEFORE the word onset** — measured at −1, −3, 0 and 0 across four
   reference episodes. Never on the word, never after it.
2. **The swap is instant** — one frame. A reaction never cross-fades.
3. **A blink covers the swap.** That is his own habit, and it is why an instant change doesn't read as
   a cut.
4. **The body takes the hit first and settles slowly** — rise over 3 f, monotonic decay over ~26 f.
   (CB 2026-11-05: a short settle is a hiccup; a damped cosine rings into a wobble.)

## The twelve

| beat | the idea | lead before the word |
|---|---|---|
| DOUBLE TAKE | looks away, snaps back | 3 f |
| FLINCH | the body answers before the face | 1 f |
| REALISATION | the penny drops — slow in, hard landing | 2 f |
| STARTLE | whole-body jolt, pupils collapse | 0 f |
| SLOW BURN | **no hit at all** — anger arrives, it doesn't land | 3 f |
| DEFLATE | the smile doesn't snap off, it drains | 1 f |
| PERK UP | bored to interested in one frame | 0 f |
| BRACE | sees it coming, clenches, survives | 2 f |
| EYE ROLL | disdain, then back to not caring | 1 f |
| RECOIL | leans IN, then away — the smell arrives late | 3 f |
| RELIEF | the held breath goes out | 0 f |
| TOLD YOU SO | lands small, then grows | 2 f |

**Verified against the data, not by eye:** all twelve fall inside 0–3 f. The leads are deliberately
**spread across 0, 1, 2 and 3** rather than set to one value — the reference's own measurements vary,
and twelve beats all landing at exactly 2 f reads as machine timing. My first pass did exactly that and
had to be redone.

Two beats carry **no impact at all** (SLOW BURN, RELIEF, EYE ROLL): a feeling that arrives is not a
thing that hits, and giving it a jolt is the commonest way to make acting look fake.

The composition prints a **timing ribbon** under each beat — every expression swap as a tick, the word
as the tall marker, the playhead moving across — so the timing can be judged directly instead of
trusted.


---
## FILE: references/reports/camera_census.md

# CAMERA CENSUS — all 22 reference episodes

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). **§3–§5 RETRACTED.** `cam_census2.py` was rebuilt from §2 (`references/remeasure/scripts/census_recon.py`) and reproduces this report exactly — and the cause of its 39 % hold is now measured: it correlates the whole frame without masking the burned-in caption, which pins the estimate to zero (masking the caption alone: hold 31→14 %, 51→16 %, 34→17 %), and it has no zoom term (zoom active in 84 % of his frames). motion.md §2.1 stands. Our film vs his on the validated estimator: hold **35 vs 9 %**, p90 **3.9 vs 24 px/f** (≈6x too slow, not 3x). §6 (stations, parks) is unaffected in method but its reference park/travel counts used the same estimator and should be re-run.
> The working folders this report cites (`references/motion/…` *(lost)*, `cam_census2.py`, `camera_census.json` method) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Rebuilt 2026-11-05 after the first attempt came back unusable.
Script: `cam_census2.py`. Data: `camera_census.json`.

---

## 1. What was broken

v1 decided "moving" with `(mag > 0.55) | (abs(scale) > 0.006)`, where `scale` was the best of five
discrete picks (0.975, 0.99, 1.0, 1.01, 1.025). The scale estimator is noisy and almost never lands
exactly on 1.0, so the second clause was true on nearly every frame: **every episode reported
"100 % moving, 1 segment"**. The scale term is gone — dolly is reported separately and never decides
stillness.

v1 also searched integer pixel shifts on a 128-px-wide thumbnail. Its finest measurable motion was
1 px = **0.78 % of frame width per frame** — coarser than the thing it was trying to measure. It could
not have worked even with the threshold fixed.

## 2. What v2 does, and the proof it works

Phase correlation on a 256-wide thumbnail with a parabolic sub-pixel peak fit, at 15 fps, reported in
pixels at 1080-wide. Cuts (frame difference > 0.085) are detected and excluded rather than counted as
enormous moves.

**Verified against synthetic ground truth before any number was trusted** — a frame shifted by a known
amount with an FFT phase ramp, then measured:

| true shift | measured | error |
|---|---|---|
| 0.00 px | 0.000 | 0.000 |
| 0.50 px | 0.504 | +0.004 |
| 1.00 px | 1.000 | 0.000 |
| 4.00 px | 4.000 | 0.000 |
| 8.00 px | 7.999 | −0.001 |

(At 0.25 px the parabolic fit reads 0.143 — sub-pixel fitting is weakest below half a pixel. Everything
above that is exact.)

## 3. The result — 22 episodes

> **RETRACTED 2026-11-05.** The table below is what this estimator reads, but the estimator is locked by the unmasked burned-in caption and blind to zoom (see the box at the top and `REMEASURE_2026-11-05.md` §1). Do not build to it.

Bands as `motion.md` §2.1 defines them: hold < 0.3 px/f, drift 0.3–2, move ≥ 2.

| | hold % | drift % | move % | median px/f | p90 px/f | moves/10 s |
|---|---|---|---|---|---|---|
| **median over 22 episodes** | **39.1** | **30.6** | **26.4** | **0.46** | **12.1** | **5.3** |
| range (min–max) | 29–61 | 17–54 | 14–39 | 0.17–0.80 | 3.4–30.9 | 3.0–8.3 |
| `motion.md` §2.1 (20 vids) | 10.0 | 24.0 | 65.0 | 3.60 | 16.9 | 6.0 |
| **OURS — ep01_mixed** | **56.2** | **25.7** | **18.1** | **0.22** | **4.1** | — |

Busiest: *The Burglar Who Only Moved* (39 % move), *The Science Behind Slot Machines* (38.7 %, p90 30.9).
Stillest: *The Window That Breaks Japan* (16.5 % move) and *He Could Spot Winning Tickets* (14.4 %).

## 4. The disagreement with `motion.md` §2.1, stated plainly

> **Resolved 2026-11-05, in §2.1's favour.** The "could not audit it" below is no longer true: §2.1's method was re-run on all 22 videos and reproduces it (hold 9.3 %, move 67.5 %). The "higher tracker noise floor" read below was wrong; the census was the measurement with the bias.

The two measurements **agree about the moves** — moves per 10 s 5.3 vs 6.0, p90 speed 12.1 vs 16.9,
same order of magnitude. They **disagree entirely about what counts as still**: §2.1 says the reference
moves in 65 % of frames and holds in 10 %; this census says it holds in 39 % and genuinely moves in 26 %.

What I did to resolve it:

- **Tested the obvious explanation and ruled it out.** I suspected §2.1 came from an integer-pixel
  tracker whose quantisation noise inflated everything — its median of 3.6 px/f is suspiciously close to
  one pixel of a ~300-wide thumb. Re-running the same footage with integer rounding gives hold 88 %, not
  10 %. **Hypothesis wrong.**
- **Found a partial reconciliation on speed.** §2.1's 3.60 px/f median matches my 4.61 px/f median *if
  dead-still frames are excluded from the denominator* (and its p90 of 16.9 matches my 15.2 on the same
  basis). So its speed figures are probably medians over moving frames, not over all frames.
- **Could not audit it.** §2.1 cites `references/motion/scripts/` *(lost)*, `camstats.json` and `*_rob.npy`.
  **None of those exist on disk** — only the markdown survives. §2.1 cannot be re-derived or checked.

**My read:** the band percentages in §2.1 are inflated by a higher tracker noise floor pushing quiet
frames up into drift and move; its move-level statistics (moves per 10 s, peak speeds, attack/release
shape) are probably sound, since those agree with this census. Where the two conflict on stillness,
this one is the measurement whose estimator has been verified against ground truth.

## 5. What it means for us

> **Superseded 2026-11-05.** On the validated estimator we hold 35 % against his 9 % and our p90 is 3.9 against 24 px/f — about six times too slow, not three.

We have been building to "65 % of frames move". On this measurement **the reference is still in about
two frames out of five**, and our own film is stiller still:

- we hold **56 %** of frames against his 39 % — **17 points too static**
- we move in **18 %** against his 26 %
- our p90 move speed is **4.1 px/f against his 12.1** — when we do move, we move **three times too slowly**

This is the opposite of the error I reported earlier in the session. I measured our camera as "moving
96.7 % of frames", added `holdEase` to hold the camera still through the action — and overshot. The
grammar (move → hold → move) was right; the amount was not. The fix is not fewer holds but **faster,
more decisive moves between them**.

---

## 6. Continuous moves that carry from one object to another (CB, 2026-11-05)

**How our code handles it: it can't.** A beat in `Storyboard.tsx` is `cam: (w) => ({ pos, look })` —
**one** look target. A beat can push or track, but it always aims at a single point. To change subject
you must end the beat and dissolve or cut. A camera that leaves A, travels, and arrives on B inside one
uncut shot has no representation in the model.

**What happens in practice anyway.** Measured on the speed track — inside each uncut stretch, count the
PARKS (runs under 0.5 px/f lasting ≥ 0.4 s) and the real travels between them (≥ 2 px/f):

| | median uncut stretch | 2+ parks | a real travel between parks | longest chain |
|---|---|---|---|---|
| reference (8 episodes, 122 stretches) | **2.1 s** | 22 % | 17 % | 9 |
| ours (ep01_mixed, 7 stretches) | **4.7 s** | 57 % | 43 % | 6 |

So we already do park → travel → park *more often than he does* — but that is not authored
subject-to-subject movement. It is a long drifting beat that happens to pass things. **His travels
arrive on something and stop.** And his takes are less than half as long: his grammar is a short uncut
piece, usually about one thing, then a transition.

**Method caveat, stated rather than buried:** the cut detector (frame difference > 0.085) cannot tell a
hard cut from a fast whip, and almost certainly misses our own 8-frame cross-dissolves. So the *number*
of stretches is unreliable for both sides. The within-stretch structure — parks and travels — is the
part that holds.

**What it would take to do it properly:** a beat would need a LIST of look targets with dwell times
rather than one point, so a single shot can park on A, ease across, and arrive dead still on B. Plus
shorter takes.

### 6.1 Built — `aim.ts`, and what it cost to get the speed right

`src/videos/bridge/aim.ts` adds **stations**: a shot is a list of `{pos, look, dwell}` with a travel
time between them. `Beat` in `Storyboard.tsx` now takes `stations?: (w) => Station[]` and `travel?`,
and `Ep01Film`'s `poseAt` honours it — the run is scaled to fill the beat, so the authored
park/travel proportions survive whatever length the beat ends up being. A new `TRAVEL A-B-C` sample in
the camera study parks on three different objects inside one uncut shot.

Two details that decide whether it reads:
- the **park is held exactly** — `stationAt` returns the identical value every frame inside a dwell, so
  a still park is still, not nearly still. Measured: **0.00 px/f, max 0.00**. Our old beats drifted on
  arrival, which is why they read as wandering past things rather than arriving at them.
- the **arrival has zero velocity and zero acceleration** (smootherstep, not smoothstep), so the camera
  settles onto the subject rather than stopping at it. Measured deceleration into a park:
  27 · 27 · 23 · 22 · 17 · 17 · 13 · 9 · 9 · 4 · 4 · 4 · 0 · 0 …

**The speed took three passes, and the first was the old mistake again.** v1 swung the aim ~140° in 18
frames and peaked at **206 px/f** against his p90 of 12 — seventeen times too fast, exactly the "8x too
fast" error `motion.md` already caught us on once. The arithmetic that fixes it: at fov 42 on a
1080-wide frame **one degree of camera rotation is about 26 px**, so his measured move size of ~101 px
is **under four degrees of swing**. A travel between two subjects therefore has to be mostly camera
TRANSLATION with a small aim change, and it needs real time — 40 frames a leg.

| pass | aim spread | travel | peak px/f |
|---|---|---|---|
| v1 | ~140° | 18 f | **206** |
| v2 | ~45° | 40 f | 51 |
| v3 | ~22° | 40 f | **32 and 26** |

His move peaks: median 13.7, p75 24.6, p90 36. So v3 sits between his p75 and p90 — a strong move, but
inside his range.

**The lesson is in the numbers, not the code:** he reframes between NEIGHBOURS. He does not sweep the
room. A three-station travel costs about 5 seconds at his speeds, which is why only 17 % of his takes
contain one at all.


---
## FILE: references/reports/character_style.md

# Reference character style law (studied 2026-11-04: railway frame_030, cashiers + burglar contact sheets)

HOW he does it / WHY it works / HOW WE do it:

1. **Head = same warm WHITE for everyone** (~#fffaf7 measured). Identity never lives in head colour.
   WHY: one face system, infinite cast, zero uncanny skin politics. WE: toon.ts SKIN/SKINS locked white.
2. **One ROLE ICON worn high, readable from across the street**: cop's star cap, burglar's balaclava
   band, fisherman's bucket hat with lures, clerk's huge curly mop. The icon is role-born, not random.
   WHY: thumbnails and wides must cast the scene instantly. WE: every lead carries one (Eli = white
   card tucked in the hat band; Royce = pale silk tophat; Bigelow = bowler; Pip = oversized cap+satchel;
   crews = straw discs vs kepis).
3. **Hair is a major identity shape** when there is no hat (acorn swoosh, afro mop, bun, side-part) and
   it stays CONSISTENT across views (fringe/sideburns front ↔ nape/full back).
4. **One vibrant signature colour block per character** (pure red polo, bright cop blue, yellow raincoat)
   + role details ≥5 (name tag, collar, placket, badge, chain). Shade is a clear two-tone CRESCENT
   shape, not a faint gradient. WHY: flat painted look + readable depth. WE: vibrant cast palette pass,
   cloth shade ratio ≈ [0.80,0.78,0.88].
5. **All four limbs the same dark tone** (near-ink sticks), leg+foot one bending line, no shoes
   (footwear appears only as a STORY prop, e.g. the burglar in the family's slippers).
6. Faces vary by lids/brows/specs/stubble/freckles on the one face system (our FaceDNA).

## FULL-ATLAS STUDY (CB-ordered round 3): every face in every folder — 152 face crops auto-detected
## across 19 episodes (sheets: C:\remotion-tmp\face_atlas\faces_1-4.jpg; detector: white-head blobs)

### Face taxonomy (the complete range he uses)
- EYES carry the emotion and CHANGE SIZE with it: deadpan = heavy-lid flat bars or small dots ·
  innocent/excited = big outlined circles + centred dot pupils (clerk, kid, Second-Draw cowboy) ·
  worried = round outline + tiny pupil · happy-closed = deep arcs · pain = X-scrunch. Never one
  fixed eye size across moods.
- BROWS: thick bold bars sitting CLOSE to the eyes (often touching the lid line); the ANGLE does the
  acting. (Our fix: brow weight 5u→6.5u, height 20u→16u above the eye line.)
- MOUTHS: deadpan tiny flat line · small talk = soft grey oval · big emotion = white teeth row +
  red/pink interior · full grin = teeth band · worry = wavy line.
- BLUSH EXISTS: kids, grandmas and embarrassment carry soft pink cheek ovals (Painkillers boy,
  Job grandma, Science kid). Freckles and stubble as dot marks.
- FACIAL HAIR: huge readable shapes — handlebar, walrus (covers the mouth), horseshoe, pencil,
  chin-ring beard; brown/grey/orange.
- HAIR (no hat): a FLAT FILLED SHAPE hugging the skull — bowl/helmet with ear arcs, side-part slab,
  centre-part, spiky fringe tufts, bun; cut straight or curved across the forehead. With a hat:
  usually NOTHING in front, or a temple sliver at the rim (railway bowler).
- HEAD: round/egg; features cluster centre-low; big empty forehead = the hat/hair zone.
- INK: all face features drawn BOLD; faces read at thumbnail size.

### Outfit taxonomy (CB-ordered: how everything is designed)
- Torso = the garment as ONE flat colour block with a simple neckline (V or round); layering reads as
  a second colour at the neckline/vest outline, never as drawn fabric.
- FRONT PLACKETS: vertical line + button dots / zip line (cop, fisherman, engineer) = cheapest
  "real clothes" signal.
- ROLE ICON ON THE CHEST or HEAD: name tag, badge star, apron bib, bowtie+vest+watch-chain,
  neckerchief; the costume states the JOB at a glance.
- PATTERNS are allowed and loved: pirate stripes, engineer's striped cap, plaid/check suit (Mirror),
  pinstripes — one pattern per character max.
- HATS always carry a BAND line; hat zoo: toque, bowler, tophat, kepi, crown, bandana, bucket, cap.
- ARMS: always bare dark sticks off the torso — ALL costume detail lives on the torso/head.
- ARM LENGTH: hands end at the hip (adults) / mid-torso (kids) — short, never knee-length.
  (Our fix: armK = (torso+0.08)/1.12 scales every arm drop; kid ≈ 0.83.)
- Front-view hair under a hat = EDGE SLIVERS hugging the head silhouette below the brim (fisherman's
  brown temples, railway bowler's grey patch) — clipped by the head outline, NEVER a mark inside the
  face area ("grey dot" failure).
- Arms: NO shoulder stubs after all — the dominant pattern (cop, clerk, fisherman, watchman) is clean
  dark stick arms straight off the torso; Kyle's polo stub is torso-integrated, a rare exception not
  worth the armpit misread. Costume detail lives on the TORSO (plackets, zips, tags), never the arms.
- Specs = THICK dark rings centred exactly on the eyes + bridge (clerk) — thin offset wire reads wrong.
- Mouths: small talk-mouth interior is soft GREY (Kyle); saturated red/pink interiors are reserved for
  big emotional mouths (fisherman shout, clerk wow, + teeth band on grins).
- Brows thick and close to the eyes; excited eyes = round + dot pupil; default = heavy-lidded almond.

CREATIVITY GAP: the reference never uses the hat-band as a story pocket — Eli's card-in-hatband is
ours alone; later episodes can rotate what lives in the band (telegram, flower, pay stub) as a
character-state signal the audience learns to read.

## ROUND 3 — the geometry CB signed off (2026-11-05). Measured, not guessed.
Source of truth: `~\Documents\claude-animated-shorts` — `references/reports/characters_v3.md`
("hair or a hat covers the top 25-30 %"; bare head H/W 0.95), `lab/chars_v2/heads_manual.json`
(315 measured heads), `lab/characters/toon_v3.ts` (working engine), `lab/chars_v2/rick_face_zoom.jpg`.
- HAT SEAT 0.28-0.30 of head height — and NEVER lower: eyes sit at ~0.5 and brows ~0.35, so a deeper
  seat puts the brim on the brows. There must be clear white forehead between hat edge and brows.
- HAT BODY must clear the skull by ~7 % so the head's own ink outline never shows above the hat.
- HAIRLINE IS STRAIGHT. No arch. (An arched hairline dips over the eyes in 3/4 and side = blindfold.)
- HAIR UNDER A HAT = temple wedges at the head's outer edge (outer ~18 % of head width only), from the
  seat line down to about eye height — beside the face, never across it, in any view.
- NO NOSE TICK on the side or 3/4 face.
- SIDE VIEW: stance legs SPREAD (far leg back ~-17u, near leg forward ~+19u) so both read, each with a
  filleted knee. One stilt = wrong.
- LIMB LINES: 5.5u strokes, 6u hand dots (CB's +10 % pass).
- ARMS ANCHOR TO THE TORSO'S WIDTH **AT SHOULDER HEIGHT**, not to a fraction of its widest point —
  these bodies are eggs, so wide builds are narrower at the shoulder and a fixed fraction leaves the
  arm starting in mid-air (`halfWAt()` in toon.ts).
- A ROLE ICON NEEDS A MARK: a blank white rectangle read as "what is that square?" — the playing card
  only works with card proportions, a tilt and a red pip. If the viewer has to ask, the icon failed.
- LEG SHAPE (CB ref image, 2026-11-05): a leg is ONE SMOOTH SHALLOW BOW — nearly straight, the knee a
  gentle forward curve in the line, feet as short forward ticks. NOT a dog-leg: IK with a dropped hip
  produced a zig-zag (hip forward, knee out, shin back) which CB rejected. Implementation: hip at
  ~0.975 of leg length, knee placed by hand ~7u forward of the hip-ankle midline, legLine fillets
  rounding it into a continuous curve.


---
## FILE: references/reports/characters.md

# Characters: how the reference builds its 2D cast vs. our bridge cast

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). Re-derived: ink core **#231218** (not #241726; toon.ts #322228 too light), eye spacing **0.265 W** (confirmed), fill luma 0.955 (confirmed), outline 6.9 % W (spec 5.0), side gradient 0.055 (spec 0.14). H/W 0.93 unconfirmed (hair/hats). **Carried, not re-derived:** §1.5 bodies (torso width 0.80, 3.5 HH, limbs).
> The working folders this report cites (`references/characters/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Private study. Reference frames, crops and side-by-sides stay inside `references/characters/` *(lost)*.
No files under `your Remotion project` were edited and no new stills were rendered. Our numbers come from `toon.ts` (read only) and from stills already in `your Remotion project/out/bridge/test/`.
Only general construction rules were taken from the reference. None of its characters (chef, cowboy, potato-heads and so on) is copied.

**Short answer:** the user is right about the bodies, but the head diagnosis needs correcting.

- **Heads.** The reference heads are actually *rounder* than ours. They are slightly wider than tall (H/W 0.93); ours are tall ellipses (H/W 1.17). What makes theirs look hand-drawn is that the shape is not a perfect ellipse:
  - a slightly pointed crown and a fuller jaw that narrows toward the chin,
  - about 10% left/right asymmetry and a few degrees of tilt,
  - a plum outline about 3 times thicker on the bottom/shadow side than at the top,
  - eyes and mouth shifted toward the side the character faces,
  - no blush and no catchlights in the eyes.
- **Bodies.** Their adults are about 3.5 head-heights tall: a bean-shaped torso on long legs drawn as single thin ink strokes, with ink-dot hands. Ours are 2.7 head-heights, with limbs about 5 times too thick, skin-coloured ball hands and big oval boots. That reads as "chibi sticker".

Coverage:
- 96 frames, taken from all 20 reference videos.
- 38 head-contour fits from 19 videos: 23 front views and 8 three-quarter views are usable after removing bad fits.
- 15 full-body crops from 9 videos.
- 3 of our stills measured (riflemen, officer, crowd).

---

## 1. Measurements

Units:
- `W` = head width (the face fill inside the outline).
- `HH` = head height.
- Angles are canvas angles: 0 = right, 90° = down.
- Reference pixels are from 720×1280 frames; ours are from 540×960 stills.

### 1.1 Head contour

The fit model is a superellipse with separate exponents for the crown and the jaw, an egg taper and a left/right bulge. Points are generated as:
`X = sgn(c)|c|^(2/n), Y = sgn(s)|s|^(2/n)`, then `X *= (1+egg*Y)*(1+asym*sgnX)`, then `x = aX, y = bY`, then rotate by `rot`.
`n` is `n_top` for the upper half and `n_bot` for the lower half. Fits are in `data/heads2.json` (script `scripts/heads2.py`).

| param | ref front, median (IQR), n=23 | ref "reliable" 10 | ref 3/4 view, n=8 | **ours** (design / still) | gap |
|---|---|---|---|---|---|
| H/W | **0.93** (0.83–1.01) | 0.96 (0.94–1.02) | 1.04 | **1.17** (150/128; still fit 1.16) | ours 25% too tall |
| egg (neg = narrower at chin) | **−0.125** (−0.15…−0.04) | −0.12 | 0.00 | 0 | missing chin taper |
| n_top (crown; <2 = slightly pointed) | **1.70** (1.40–1.97) | 1.76 | 2.31 | 2 | missing |
| n_bot (jaw; >2 = fuller) | **2.26** (2.08–2.52) | 2.27 | 1.88 | 2 | missing |
| asym (one side wider) | **+0.10** (0.05–0.12) | +0.10 | ±0.1 | 0 | missing |
| tilt `rot` | −1° (−8.6…+3.0), per character | ±2.5° | **+19°** | 0 (only `headTilt`) | missing |
| contour wobble RMS | **1.0% W** (0.5–1.5) | 1.2% | 0.7% | 0 (48-gon ellipse) | smooth curves; only shape variety is needed |

Rules taken from this:
- The silhouette bulges on the side the face is turned to (jaw/cheek), and the eyes and mouth shift to that same side.
- The mean shift of the eye pair is **+0.08 W** (range +0.03 to +0.13); ours is 0.
- See `crops/compare_heads.png`. In it, cyan is the fitted contour and magenta is a circle of the same mean radius.

### 1.2 Outline (ink)

| | reference | **ours** | gap |
|---|---|---|---|
| median width / W | **5.0% W** (reliable 10), 5.9% W (all 23); IQR 4.8–6.9% | 4.9% (12 / 244 design); **3.3–4.6% on screen** (5 px on a 140 px face, `c_1745`) | slightly thin on screen |
| thick/thin ratio (p90/p10 around one head) | **2.9–3.5** (IQR 2.5–4.2) | ~1.0–1.25 | uniform line, no taper |
| width by direction (normalised to the head's own median; octant medians) | top-right (−68°) **0.65**, top-left (−112°) 0.74, left-up (−158°) 0.88, right-up (−22°) 1.02, right-down (22°) 1.05, **bottom-right (68°) 1.11**, bottom-left (112°) 1.00, left-down (158°) 0.73 | flat 1.0 | no weight at the bottom or shadow side |
| angle of the thickest point | clusters at **50–90°**, median **64°** (bottom-right). It moves to the left-bottom when the light comes from the right (`10_018`: left 20 px vs right 7 px on a 361 px head) | — | |
| ink colour (darkest core) | **#201628 … #2f1d28** dark plum (median core rgb 47,29,40). Under orange light it goes warm (#5d2c19…#6e3e30) | design #221f2e; **on screen #0a0014**, crushed to black | lift it and make it plum |
| inner detail lines (brows, mouth, clothing) | ≈0.6–0.9× of the outline; clothing seams/pockets ≈0.4× | brows 9, mouth 8 (0.75× of 12); belts drawn in solid ink | ok |

### 1.3 Face colour and shading (front heads; on-screen values)

| | reference | **ours** |
|---|---|---|
| fill | white **#fef9f6 / #e7edf5–#fffcfc**; cream/skin **#ffe0b4, #f6b988, #e9c8ae**; median luma **0.93** (0.76–1.0) | design SKIN #f7d6b6. On screen **#af9886, luma 0.62** (riflemen `c_1745`); #e8c5a5, 0.81 (officer `c_1800`) |
| shading | **soft crescent** on the side away from the light. Flat out to r≈0.6R, then falls off over 0.6→0.8R to **0.88–0.89×** the lit value. Angular FWHM ≈150° around the shadow direction (mostly 45–105°). Not a hard cel edge | none (flat) |
| shadow tint | white heads ×(0.92, 0.90, **0.96**), i.e. lavender (#fffcfc→#f1e6f0, #edf1f7→#d9dcf2). Skin ×(0.96, 0.86, 0.84) (#ffe7bd→#f5c69f). It follows the scene light (orange rim at the casino) | — |
| texture / grain | none measurable (residual is at JPEG-noise level); faces are clean | none |
| blush cheeks | **0 of ~40 faces inspected**. One character has brown freckle/stubble dots | **blush on 11 of 14 expressions** (#f3aa98) |
| catchlight dots in the eyes | **0 of ~40** | white r4 highlight on every dot eye |

### 1.4 Features (÷ W; y measured from the head centre, + = down)

| | reference (13 heads) | **ours** (`faceFront`, s=1, W=244) | gap |
|---|---|---|---|
| eye spacing, centre to centre | **0.26** (0.19–0.28) | **0.38** | +45%, eyes too far apart |
| eye height | **0.00** (−0.06…+0.03) | +0.025 | ok |
| default eye | **lidded half-disc**: lid line 0.18 wide plus a dark half-disc below it (0.18×0.10–0.12), giving a deadpan look. Also flat dashes 0.16–0.18×0.03–0.05, and dot eyes as vertical ovals ≈0.09×0.13 | round dot 0.107 + white highlight | wrong default |
| shock eyes | white sclera circles **0.21–0.24 diameter**, almost touching (gap ≈0.02); small pupil dots ≈0.06 | white ellipses 0.17×0.2, gap 0.2 | eyes too small and too far apart |
| brows | **0.17–0.18 long × 0.045–0.055 thick**, tapered, at **y −0.20** (0.18–0.24 above the eyes). Often one brow higher (skeptical) | 0.17 × 0.037, uniform, at y −0.12 | thin, low, symmetric |
| mouth position | **y +0.19** (0.17–0.31), x shifted to the facing side | y +0.24, centred | |
| neutral mouth | short dash **0.09–0.14 × 0.04–0.06**, often tilted (smirk) | 0.18 × 0.033 | too wide |
| grin / open | 0.22–0.42 × 0.10–0.17 with a white **teeth box** and ink dividers; O-mouth 0.19–0.21 × 0.24–0.29 | D-mouth 0.28×0.18 + tongue | ok-ish |
| mouth interior | **#54212a / #5c222b** | #5a1e28 | ok |
| nose / ears | none in front view. 3/4 view: a small nose tick on the facing side; hair wraps the back of the head | side view: skin-coloured bump ellipse (potato nose) | remove the bump |

### 1.5 Bodies

Read by eye from gridded crops (±5 px, about ±3% HH). Measured to the head top under any hat. Crops are `crops/bodies/b01…b15`.

| figure | total HH | chin → torso bottom (HH) | torso bottom → sole (HH) | torso width / W |
|---|---|---|---|---|
| woman 03_064.5 | 3.66 | 1.14 | 1.51 | 0.74 |
| bald man 04_031.5 | 3.5 | 1.05 | 1.48 | 0.90 |
| hat man 04_031.5 | ~3.4 | 1.12 | 1.39 | 0.97 |
| dad 10_012.0 | 3.3 | 0.90 | 1.39 | 0.85 |
| coat 18_015.0 | 3.45 | (coat) | — | 0.80 |
| cap guy 18_015.0 | 3.3 | 1.17 | 1.18 | 0.69 |
| walker 3/4 19_016.5 | 3.6 | 1.10 | 1.54 | 0.68 |
| uniform soldier 12_057.0 | ~3.6 | 1.06 | ~1.4 | 0.71 |
| robe 13_009.0 | 3.5 | 2.0 (robe) | 0.48 | 0.87 |
| sitting 12_003.0 | — | 1.23 | (sitting) | 0.58 |
| **adult median** | **3.5** (3.3–3.7) | **1.1** (0.9–1.23) | **1.4** (1.2–1.54) | **0.80** (0.58–0.97) |
| kids 03_033.0 (×3) | **2.7–3.0** | 0.7–1.0 | 1.0–1.15 | 0.47–0.84 |
| **ours, every adult** (`bodyFront`) | **2.7** | **0.83** | **0.86** | 0.77 |

Limbs (÷ W):

| part | reference | **ours** | gap |
|---|---|---|---|
| legs | **one ink stroke 0.05–0.08 W (median 0.055)**, no knees, slight curve, A-stance (feet ≈0.45 W apart, hips ≈0.3 W). Close-ups sometimes show a thin outlined tube of the same total width | tube 46 + ink rim 21.6 = **0.28 W** (on screen 35 px on a 124 px face) | **5× too thick** |
| arms | ink stroke **≈0.05 W**, start inside the torso sides, no shoulders or elbows | 40 + 21.6 = **0.25 W** | 5× |
| hands | **filled ink dots 0.08–0.15 W** (median ≈0.11), no fingers; props held by the dot | skin balls r24 + outline = **0.23 W** | 2× too big, wrong colour |
| feet | short round-capped strokes **0.15–0.25 W long, ≈0.07 W thick**, pointing outward (front) or forward (side) | boot ovals **0.39 × 0.26 W** | ~2× |
| neck | none; the head overlaps the torso top | none | ok |

Torso shape:
- **Reference:** a vertical **bean/capsule**. The top is narrower and hidden under the head. It is widest at 60–70% of its height, and the bottom is fully round (radius ≈ half the width). The outline has the same thick-thin behaviour as the head.
- **Ours:** a rounded rectangle with corner radius 58 (0.33 of the width), which reads boxy.

Torso shading (column profiles, `scripts/torso_profile.py`):
- Much stronger than on faces: from the lit side to the shadow side **1.0 → 0.55–0.66**, as a smooth gradient.
- About half the torsos have a **light rim** (0.8–0.97) just inside the shadow-side edge (robe 13_009, yellow 19_016.5, blue soldier 12_057).
- Ours: one flat colour plus a hard 30-unit darker band at the bottom (`shade 0.8`).

Clothing detail:
- At most about 5 elements per torso: buttons (dots ≈0.04–0.06 W), pocket, belt, tie, collar, stripes.
- Drawn as flat fills with thin inner lines (≈0.4× the outline).
- The uniformed soldier (12_057) has 4 brass dots, a dark belt with a small buckle, and a soft cap.
- Ours is the same level of detail (cross belts and 4 buttons). That part is fine.

Hats and props:
- Hats sit **low**, covering the top 25–40% of the head. Their base edge follows the skull as a shallow "smile" curve (sag ≈0.05 W). They tilt with the head, carry the same outline, and the brim sticks out on the facing side.
- Props are held by dot hands on thin arms, with props outlined at ≈0.6–1.0× weight.
- Our shako is a flat-bottom trapezoid wider than the head. Our rifle is a 22-unit tube with a 21.6 rim (0.18 W).

Poses:
- Torso lean 3–8°. Head tilt typically ±5° (3/4 views up to 19°).
- One arm usually doing something (pointing, holding, raised) while the other hangs.
- Feet turned outward. Bodies are rarely perfectly symmetric.
- Ours: upright and mirror-symmetric.

Ground shadows:
- Real 3D cast shadows of the cards (long at sunset, `04_031.5`), plus soft dark contact blobs under the feet (`03_033.0`).
- This is a lighting topic. Keep our cast shadow and add a contact blob of 0.5 W × 0.06 W, alpha 0.3, blurred.

Side and 3/4 views:
- Features slide 0.1–0.15 W toward the facing side; there is a small nose tick; hair or hats wrap the back.
- The torso turns into a narrower bean (≈0.6 W).
- Legs are still two thin strokes, the far one darker.

### 1.6 The gap in plain words

1. **Proportions.** Our adults have kid proportions: 2.7 HH, with legs at 61% and torso at 75% of the reference lengths.
2. **Limbs.** Arms and legs are 5× too thick, hands are 2× too big and skin-coloured, and the boots are big ovals. This is the "cheap sticker" look the user is reacting to.
3. **Heads.** They are perfect symmetric ellipses 25% too tall: no chin taper, no crown/jaw difference, no tilt or side bulge, features dead-centre.
4. **Outline.** Uniform width, and crushed to pure black on screen. The reference is plum with about 3:1 thick/thin, weighted to the bottom and shadow side.
5. **Faces.** Eyes are 45% too far apart. Every face has blush and catchlights (the reference has neither). The default eye is a cute dot instead of a lidded deadpan eye. Brows are thin and mouths wide.
6. **Values.** Faces render at luma 0.62–0.81 against the reference 0.93. There is no crescent shading on heads and no gradient on torsos.

---

## 2. Drawing spec for our cast (600×1000 design units, soles at y=975)

### 2.1 Builds

`W = 2a` is the head's path width; `HH = 2b`.

| build | used for | head a / b (W × HH) | chin→torso bottom | legs (torso bottom→sole) | total | torso width |
|---|---|---|---|---|---|---|
| **adult** | riflemen, parent, townsfolk | 118 / 111 (236 × 222) | 1.10 HH = 244 | 1.40 HH = 311 | **3.5 HH**; crown at y≈198 | 0.80 W = 189 |
| **stout** | officer | 118 / 111 | 1.15 HH = 255 | 1.32 HH = 293 | 3.47 HH | 0.92 W = 217, rounder belly |
| **kid** | kid | 112 / 108 (224 × 216) | 0.85 HH = 184 | 1.00 HH = 216 | **2.85 HH**; crown at y≈359 | 0.72 W = 161 |

Kid heads are almost adult-sized; only the body is shorter, as in the reference. The current `head: 1.15` should become a `build` flag.

### 2.2 Head contour (`blobPts` / `headBlob`)

Base values, plus a per-character variation from a seed (`who.i`):

| param | front base | per-character spread | side view | 3/4 view |
|---|---|---|---|---|
| b/a | 0.94 | ±0.04 | 0.94 | 1.02 |
| egg | −0.12 | ±0.03 | −0.10 | 0 |
| nTop | 1.75 | ±0.15 | 1.8 | 2.2 |
| nBot | 2.30 | ±0.15 | 2.3 | 1.9 |
| asym | +0.08 × facing (random sign when facing = 0) | 0.06–0.10 | **+0.12** (jaw toward the front) | +0.08 |
| rot | ±4° random | — | +3° | ±12° toward the facing side |
| noise | 0.8% radius, harmonics 2–4, seeded phases | — | same | same |

### 2.3 Line weights (u = 1% of W ≈ 2.36 units for adults)

| line | width | rule |
|---|---|---|
| head and torso outline | **w0 = 5u ≈ 11.8** | `w(θ) = w0·(1 + 0.45·cos(θ − θthick))`, giving thin 6.5 and thick 17.1. `θthick = atan2(−sin(light) + 0.8, −cos(light))`, which is 65° for upper-left light (matches the measured 64°) |
| hats and props | 0.85 × w0, uniform with round joins | — |
| legs | 5.8u ≈ 13.7, colour `mix(pants, INK, 0.55)` | no tube or rim; slight bow |
| feet | 7.5u ≈ 17.7 thick, 16u ≈ 38 long | outward in front view, forward in side view |
| arms | 5.2u ≈ 12.3, colour `mix(jacket, INK, 0.5)` | back arm drawn before the torso, front arm after |
| hands | ink dot r = 5.5u ≈ 13 | — |
| brows | tapered 5u inner → 2.5u outer, 17u long | — |
| eye lid / dash / arcs | 3.8u | — |
| mouth line | 4u | — |
| clothing internal lines (belt rims, pockets) | 1.5–1.8u | — |

Minimum width: at texture tier k=0.4, keep every line ≥ 1.5 / k design units (≈4) so lines survive mip-mapping.

### 2.4 Colours

| role | hex | note |
|---|---|---|
| INK | **#241726** | replaces #221f2e; reference core is #201628–#2f1d28 |
| skins (fills) | **#ffe2c2, #f5c9a0, #ecd0b6, #c99067** | brighter and cleaner than now; must land at luma ≥0.85 on screen |
| skin shadow | `mul(skin, [0.96, 0.86, 0.84])`, e.g. #ffe2c2 → #f5c2a3 | soft crescent only |
| optional pale "townsfolk white" head | #fbf8f4 / shadow `mul(…, [0.92, 0.90, 0.96])` = #e7dfea | lavender |
| rifle-green coatee | **#357650** | lifted from #2f6a43 so it still reads after the render; shadow `mul(…, SH_CLOTH)` = #234e3b |
| cross belts | **#f1efe6**, rim INK 1.8u | white belts as briefed |
| rifleman buttons | #d9dde0 (pewter) | officer: #e8c45a (brass) |
| trousers / leg strokes | #3d4440 → stroke #2f2b32 | — |
| boots / feet | INK | kid: #f4f1ea with ink rim |
| shako | body **#3a3d47**, shadow #24262d, peak #16171b, badge #c9ccd2, tuft #2b7a4b; officer band #e8c45a | lighter than black so the plum outline reads |
| officer sash | #c0353a | moustache #4a3020 |
| kid | jacket #f08a2c, pants #3b5b9a, cap #e2453c (brim ×0.8) | — |
| parent | coat #7b5ac9, hair #5a3b2a, shoes #5a3b2a | — |
| mouth / tongue / sclera / sweat | #5a1e28 / #e86e78 / #ffffff / #9fd4ff | keep |
| CHEEK #f3aa98 | **drop** | the reference has no blush |

### 2.5 Face library

Layout:
- Eyes at x = cx + 7u·facing ± 13u (shock: ±12u), y = cy.
- Brows at y = cy − 20u.
- Mouth at x = cx + 8u·facing, y = cy + 20u.

Brow numbers are `[inner, outer]` offsets in u; + = down.

| expr | eyes | brows | mouth |
|---|---|---|---|
| neutral | **lidded** half-disc (rx 7u, ry 6u under an 18u lid line) | [0, −1] | dash 11u, tilted 0.8u (smirk) |
| stern | lidded | **[+3, −2]** (V) | frown arc 13×3.5u |
| grin | happy ∩ arcs 16×6u | [−3, −3] | D 24×8u + white teeth band 3u |
| laugh | squeeze > < | [−4, −4] | open D 32×11u + tongue |
| whistle | closed dashes | [−2, −4] | small "o" 7×8u, shifted +4u |
| nervous | small ovals 6×9u | **[−3, +2]** (worried) | wave 18u, amplitude 1.5u; sweat drop |
| shock | **white circles 22u almost touching**, pupils r3u | raised arcs −7u | tall O 18×22u |
| relief | happy ∩ | [−2, +1] | wide smile arc 22×6u |
| relief_open | happy ∩ | [−2, +1] | D 24×8u |
| dazed | spirals r≈8u | [−3, +2] | small wave |
| pained | squeeze (back eye) + lidded (front eye) | [−3, +2] | teeth box 24×8u, 3 dividers |
| smile | dot ovals 7.6×11u | [0, −1] | smirk arc 14×4u |
| smile_closed | happy ∩ | [0, −1] | smile arc 16×4.5u |
| lick | dot ovals, look sideways | [0, −1] | smile + tongue 7×9u at the corner |

Across all expressions: no blush, no catchlights. Optional per-character quirk: the facing-side brow sits 2u higher (skeptical).

### 2.6 Body construction, front view

Draw order:
1. Legs and feet.
2. Both arms and their dot hands. They come out from behind the bean; draw an arm after the torso only when the hand is in front of the body (holding a prop).
3. Torso: shaded fill → clothing clipped to the torso → ink ring.
4. Head: shaded fill → ink ring.
5. Hat.
6. Face, drawn last so brows can overlap a brim.

Placement:
- Hips at torsoBot − 0.12 HH, x ±15u; feet at x ±22u.
- Arms hang **outside** the bean, as in the reference:
  - shoulder at (±0.85·Ta, chin + 0.12 HH),
  - elbow at ±(1.12·Ta + 4u), y + 0.48 HH,
  - hand 3u further out, at chin + 1.04 HH.
- The first preview put the arms inside the torso; they vanished behind it.
- Torso blob: `a = (tw/2)·W/1.06, b = (torsoBot − (chin − 0.25 HH))/2, nTop 2.2, nBot 2.6, egg +0.12, asym 0.04·facing`.
- Body lean: rotate everything above the hips 3–6° (marchers alternate ±2° with the step).

### 2.7 Side view (`bodySide`)

- **Head:** same blob with asym +0.12 and rot +3°.
- **Face:** one eye at hx + 27u, y = hy (lidded or dot). Brow is a taper from [ex−7u, ey−20u] to [ex+8u, ey−21u]. Mouth is a dash from [hx+26u, hy+21u] to [hx+36u, hy+20u]. Optional nose tick from [hx+44u, hy+4u] to [hx+47u, hy+9u] to [hx+43u, hy+10u] at 3u. **No skin bump nose and no ear.**
- **Torso:** bean with a = 0.31 W, egg +0.10, asym +0.06 (belly forward), lean +4° when marching.
- **Legs:** thigh = shin = 0.72 HH (160), stroke 5.8u. Far leg is `mix(pants, INK, 0.75)`, near leg 0.55. Feet are 16u strokes pointing forward. The current march kinematics stay; only the lengths and widths change.
- **Arm:** one 5.2u stroke of length 0.95 HH, swinging ±30°, ending in a dot hand.
- **Shako:** trapezoid with the peak as a forward wedge (16u long) and the tuft at the front-top.

### 2.8 Shading layer

- **Head:**
  - flat fill, then a soft crescent: the shape filled with the shadow colour, then a copy shifted toward the light by 0.30R in the base colour with `blur(0.09R)`, clipped to the shape;
  - this gives full shadow only in the outer ~30% on the far side and fades by ±75–110°;
  - multipliers SH_SKIN [0.96, 0.86, 0.84] or SH_WHITE [0.92, 0.90, 0.96].
- **Torso:**
  - same method but broader: shift 0.55R, blur 0.18R, SH_CLOTH [0.64, 0.66, 0.74];
  - optional rim light: a 2u sliver along the shadow-side edge in `mix(jacket, #ffffff, 0.45)` at 55% alpha.
- **Light direction:**
  - `light` = canvas angle the key light comes from, worked out per shot in cast.ts and quantised to 45°;
  - the outline's thick side follows `thickAngle(light)`.
- **Grain:**
  - not measurable in the reference;
  - if wanted, at most 2% multiply noise clipped to the shapes; default **off**.
- **Not a hard cel step:** the measured edge is soft.

### 2.9 Fitting the cast into the rules

**Riflemen (1831):**
- Adult build. Coatee bean #357650 with white cross belts:
  - two 5.5u bands from the shoulder top (±0.75·Ta at chin − 0.05 HH) to the opposite hip (±0.8·Ta at torsoBot − 0.1 HH),
  - clipped to the torso, so they wrap the bean;
  - a small 7u pewter plate where they cross is optional.
- 4 pewter buttons r 2.2u, spaced 0.2 HH, shifted 2u toward the facing side.
- Legs are dark trouser strokes; feet are ink strokes.
- **Shako:**
  - base sits **0.25 HH below the crown**, half-width 46u, base edge sags 3u (follows the skull);
  - bell top half-width 52u, height 0.56 HH (≈124);
  - black-felt fill #3a3d47 with a crescent shadow; peak is a half-ellipse 34u × 0.045 HH, #16171b;
  - badge is a 6u bugle ring #c9ccd2; green tuft r 7u on top;
  - tilts with the head ±2° extra.
  - Under any brimmed hat the brows drop to −17u, matching the reference (police cap 10_018: brows at −0.15 W). The face is drawn after the hat.
- **Rifle:** wood band 5u (#7a4b2a, rim 1.5u) from (300+30u, torsoBot − 0.05 HH) up past the crown by 0.35 HH. Steel band 2.4u (#8d949c) over the top 40%. The front dot-hand sits on the stock at 45% of its height.
- Moustache variants (skins 1 and 3): two tapered commas 9u long each, 4u→1.5u, #4a3426 / #2a201a, total width ≈0.36 W. The current ones are 0.53 W.

**Officer:**
- Stout build, same face rules.
- `shako_tall`: height 0.66 HH, gold band 0.06 HH at 0.07 HH below the top, brass badge.
- Crimson sash: a 0.13 HH band at torsoBot − 0.32 HH, clipped to the bean, with the knot hanging on the facing side.
- Sword: a 3u silver band (rim 1.2u) from the back hip, angled 25°.
- Handlebar moustache: two tapers of 10u each, 5u→1.5u, #4a3020.
- Stern default: lidded eyes with a V brow.

**Kid:**
- Kid build (2.85 HH). Orange bean torso 0.72 W, blue trouser strokes, white shoe strokes (with a 1.5u ink rim).
- **Cap:**
  - dome = the head's own crown above 0.30 HH, pushed out by 3%, in #e2453c;
  - front peak is a half-ellipse 32u × 0.06 HH, ×0.8 shade, shifted 4u toward the facing side;
  - a side wedge brim covered one eye in the preview, so it was dropped.
- `swingKid` currently translates by design (360, 715). With the new build the hip is at y ≈ 975 − 1.0·216 − 0.12·216 ≈ 733, so update the seat offset to `rope + 20 − 733·0.92`.

**Parent:**
- Adult build, purple coat bean, brown shoes.
- Hair: the head's crown above 0.42 HH pushed out by 3%, #5a3b2a, with 3 scallops on the lower edge and 1–2 ink strands at 1.2u. The part sits on the facing side.

**Townsfolk:**
- Adult build. Coats as now; skins from the new SKINS list.
- **Top hat:** base 0.31 W half-width, seated 0.22 HH below the crown; 0.8 HH tall with a slight flare; brim ellipse 0.45 W × 0.05 HH; band = coat ×0.9.
- **Bonnet:** a blob 1.15× the head drawn behind it, a 7u brim band arc over the forehead, and a 2u ribbon under the chin.
- **Dress:** a bell bean (`egg +0.35`, nBot 3) from chin − 0.2 HH down to 0.35 HH above the soles, with two short ink ankle strokes below.

---

## 3. Implementation recipe (TypeScript, toon.ts style)

Where each change goes:

| file / place | change |
|---|---|
| `toon.ts`: `INK`, `SKINS`, `CHEEK` | `INK = "#241726"`, new SKINS, `CHEEK` unused |
| `toon.ts`: `Outfit`, `RIFLEMAN`, `OFFICER`, `KID` | add `build?: "adult" \| "stout" \| "kid"`. RIFLEMAN gets `belt: "#f1efe6"`, `jacket: "#357650"`. OFFICER gets `build: "stout"`. KID gets `build: "kid"` (the `head: 1.15` drops) |
| `toon.ts`: class `Pen` | add `clip`, `shadedFill`, `inkRing`, `band`, `rimLight` |
| `toon.ts`: helpers | new `mix`, `mul`, `rnd`, `Blob`, `blobPts`, `headBlob`, `thickAngle`, `taper`, `rotPts` |
| `toon.ts`: faces | `faceFront` → `faceV2` + `FACE` table |
| `toon.ts`: hats | `hatFront` → `hatV2` |
| `toon.ts`: bodies | `bodyFront` → `bodyFrontV2` (march/stroll/stand below; sit/fall/dress use the same parts with the old poses rescaled). `bodySide` per §2.7. `swingKid` gets the new offset |
| `toon.ts`: `FrontOpts` / `SideOpts` | add `light?: number; facing?: -1 \| 0 \| 1; seed?: number` |
| `cast.ts`: `person()` | pass `seed: who.i`, `facing` (sign of walk direction · `cam.right` for diagonal walkers, else 0) and `light: light2D(cam, sunDir, mirror)` into `fo`/`so`. They enter the texture key through `fkey()` automatically |
| `cast.ts`: material (line 65) | faces render at luma 0.62–0.81 because of `MeshLambert + emissiveIntensity 0.36`. Target is ≥0.85 lit and ≈0.75 in shade, e.g. `emissiveIntensity: 0.75` with `color: 0x808080`. The painted crescent then carries the form. This overlaps with the lighting/grade reports; check with them before changing it |

```ts
// ===================== toon.ts — character construction v2 =====================
export const INK = "#241726";                         // dark plum; reference ink core #201628..#2f1d28
export const SKINS = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"];
const SH_SKIN: [number, number, number] = [0.96, 0.86, 0.84];   // measured shadow/lit ratio, skin heads
const SH_WHITE: [number, number, number] = [0.92, 0.9, 0.96];   // white heads: lavender shadow
const SH_CLOTH: [number, number, number] = [0.64, 0.66, 0.74];  // torsos: lit -> shadow side ~0.6

export const mul = (c: string, m: [number, number, number]) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);

// ---------------- contour ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen), 96 per contour. */
export const blobPts = (cx: number, cy: number, B: Blob, n = 96): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8% bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64° measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};
```

Add these methods inside `class Pen`:

```ts
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }

  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  shape in the shadow colour, then a copy moved toward the light in the base colour, blurred, clipped. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.3, soft = 0.09) {
    const g = this.g, m = g.getTransform(), k = Math.hypot(m.a, m.b);
    const dx = Math.cos(light) * shift * R, dy = Math.sin(light) * shift * R;
    this.clip(pts, () => {
      this.path(pts, true); g.fillStyle = shadow; g.fill();
      g.filter = `blur(${(soft * R * k).toFixed(1)}px)`;
      this.path(pts.map(([x, y]) => [x + dx, y + dy] as P2), true); g.fillStyle = base; g.fill();
      g.filter = "none";
    });
  }

  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];                       // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }

  /** flat strap with a thin ink rim (cross belts, sash, rifle parts) */
  band(pts: P2[], fill: string, w: number, rim: number) {
    const g = this.g; g.lineCap = "butt"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }

  /** optional: thin light rim just inside the shadow-side edge (seen on about half the reference torsos) */
  rimLight(pts: P2[], col: string, light: number, w: number, alpha = 0.55) {
    const g = this.g, dx = Math.cos(light) * w, dy = Math.sin(light) * w;
    this.clip(pts, () => {
      g.beginPath(); g.rect(-5000, -5000, 10000, 10000);
      pts.map(([x, y]) => this.P(x + dx, y + dy)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath(); g.globalAlpha = alpha; g.fillStyle = col; g.fill("evenodd"); g.globalAlpha = 1;
    });
  }
```

Face library:

```ts
type EyeK = "dot" | "small" | "lid" | "happy" | "dash" | "squeeze" | "shock" | "spiral";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: string }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
};

/** face v2. u = 1% of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u down,
 *  everything slid toward the facing side. No blush, no catchlights. */
export const faceV2 = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing = 0, look = 0, blink = false, brim = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, lw = 3.8 * u;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex, lx = x + look * 3 * u;
    const kind: EyeK = blink ? "dash" : F.eye[(facing ? side === facing : side > 0) ? 1 : 0];
    if (kind === "dot") p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0);
    else if (kind === "small") p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0);
    else if (kind === "lid") { p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); }
    else if (kind === "happy") p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
    else if (kind === "dash") p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw);
    else if (kind === "squeeze") p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw);
    else if (kind === "shock") { p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u); }
    else { const s: P2[] = []; for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]); p.stroke(s, 2.4 * u); }
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;           // under a brim the brows sit lower
    if (kind === "shock") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u, mw = 4 * u;
  const dmouth = (rx: number, ry: number, y: number, tongue = false) => {        // open "D" with teeth band (+ tongue)
    p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
    p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
    if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
    p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
  };
  switch (F.mouth) {
    case "dash": p.stroke([[mx - 5.5 * u, my], [mx + 5.5 * u, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(12 * u, 8 * u, my - u); break;
    case "laugh": dmouth(16 * u, 11 * u, my, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u, my - 4 * u], [mx + 12 * u, my - 4 * u], [mx + 11 * u, my + 4 * u], [mx - 11 * u, my + 4 * u]], WHITE, 3 * u);
      for (const k of [-1, 0, 1]) p.stroke([[mx + k * 6 * u, my - 4 * u], [mx + k * 6 * u, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
```

Body (front), shown for march/stroll/stand. Sit, fall and dress reuse the same parts.

```ts
const BUILD = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};
export type FrontOpts2 = FrontOpts & { light?: number; facing?: -1 | 0 | 1; seed?: number };

export const bodyFrontV2 = (p: Pen, o: Outfit & { build?: keyof typeof BUILD }, { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, tilt = 0, headTilt = 0, light = rad(-135), facing = 0, seed = 1 }: FrontOpts2) => {
  const B = BUILD[o.build ?? "adult"], skin = o.skin ?? SKINS[0], two = Math.PI * 2;
  const H = headBlob(seed, B.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const bob = mode === "march" ? 5 * Math.cos(2 * two * phase) : mode === "stroll" ? 3 * Math.cos(2 * two * phase) : 0;
  const sole = 975, torsoBot = sole - B.legs * HH + bob, chin = torsoBot - B.torso * HH, hc = chin - H.b;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots === INK ? INK : mix(o.boots, INK, 0.3);
  // legs: single thin strokes, no knees, slight A-stance; feet = short outward strokes
  const L = mode === "march" ? lift : mode === "stroll" ? lift * 0.45 : 0;
  for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
    const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
    const hx = 300 + side * 15 * u, hy = torsoBot - 0.12 * HH, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke([[hx, hy], [(hx + fx) / 2 + side * 1.5 * u, (hy + fy) / 2], [fx, fy]], 5.8 * u, legCol);
    p.stroke([[fx, fy], [fx + side * 16 * u, fy + 0.5 * u]], 7.5 * u, footCol);
  }
  p.rot = tilt ? [rad(tilt), 300, torsoBot] : null;
  // torso: bean, widest low, round bottom, top hidden under the head (no neck)
  const T: Blob = { a: (B.tw / 2) * W / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // arms hang OUTSIDE the bean (shoulder on its edge, elbow/hand clear of it) and come out from behind it
  const arm = (side: number, swing: number): P2[] => {
    const x = tcx + side * 0.85 * T.a, y = chin + 0.12 * HH, out = tcx + side * (1.12 * T.a + 4 * u);
    return [[x, y], [out, y + 0.48 * HH], [out + side * 3 * u + swing * 14 * u, y + 0.92 * HH - Math.abs(swing) * 8 * u]];
  };
  for (const [side, s] of [[-1, -sw], [1, sw]] as const) {      // draw a hand-in-front arm after the torso instead
    const a = arm(side, s);
    p.stroke(a, 5.2 * u, armCol); p.dot(a[2][0], a[2][1], 5.5 * u);
  }
  p.shadedFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light, T.a, 0.55, 0.18);
  p.clip(tp, () => {                                                     // clothing wraps the bean
    if (o.belt) for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt, 5.5 * u, 1.8 * u);
    for (let i = 0; i < 4; i++) p.dot(tcx + 2 * u * facing, chin + 0.12 * HH + i * 0.2 * HH, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
    if (o.sash) p.band([[tcx - 1.2 * T.a, torsoBot - 0.32 * HH], [tcx + 1.2 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
  });
  p.rimLight(tp, mix(o.jacket, "#ffffff", 0.45), light, 2 * u);
  p.inkRing(tp, ow, thick);
  // head: tilts around the chin; hat sits low and follows the skull; face last (brows may overlap a brim)
  p.rot = tilt || headTilt ? [rad(tilt + headTilt), 300, chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, skin === WHITE ? SH_WHITE : SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatV2(p, o, hp, H, 300, hc, light, seed);
  faceV2(p, 300, hc, W, expr, facing, look, blink, !!o.hat && o.hat !== "hair" && o.hat !== "bonnet");
  p.rot = null;
};
```

Hats (shako, cap, hair; the top hat and bonnet follow §2.9 numbers):

```ts
const hatV2 = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));                     // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    const body = R([...base.reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt);
    if (tall) p.clip(body, () => p.band(R([[cx - wt, yb - ht + 0.07 * HH], [cx + wt, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const [px, py] = R([[cx, yb + 3 * u]])[0];
    p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, (a * 180) / Math.PI);      // peak
    const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
    p.arc(bx, by, 6 * u, 5 * u, 200, 520, 2.4 * u, "#c9ccd2");                            // bugle-horn badge, simplified
    const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
    p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);                                       // green tuft
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const dome = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (o.hat === "hair") {                                                 // scalloped lower edge
      const [x0, y0] = dome[dome.length - 1], [x1] = dome[0];
      for (let i = 1; i < 6; i++) dome.push([x0 + ((x1 - x0) * i) / 6, y0 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(dome, col, shade(col, 0.78), light, H.a);
    p.poly(dome, null, ow);
    if (o.hat === "cap") {                                                  // short front peak, nudged to one side
      const s = rnd(seed, 21) < 0.5 ? -1 : 1, [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
      p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, (a * 180) / Math.PI);
    }
  }
};
```

Light direction in `cast.ts`. Billboards stand upright, so their "up" is world +Y:

```ts
/** canvas angle the sun comes FROM on an upright card facing the camera; 45-degree steps keep the texture cache small */
const light2D = (cam: CamInfo, sunDir: THREE.Vector3, mirror = false) => {
  const sx = sunDir.dot(cam.right) * (mirror ? -1 : 1), sy = -sunDir.y;  // sunDir = normalize(sun.position - sun.target.position)
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
```

Notes:
- `ctx.filter = "blur()"` works in Chromium canvases, which is what Remotion renders with. Texture draws are cached per key in `cast.ts`, so the blur cost is paid once per pose, light and expression.
- Characters drawn with `p.rot` rotate their light shift with the tilt. That is negligible for tilts under 8°.
- For a quick visual check after implementing, render one still each of rifleman, officer and kid next to `crops/compare_bodies.png`.

---

## 4. Top 5 changes, ranked by visual impact

1. **Body build and limbs.**
   - Adults go to 3.5 HH (head 1 : torso 1.1 : legs 1.4); the kid to 2.85 HH.
   - Legs become single 0.058 W strokes, arms 0.052 W strokes, hands 0.055 W ink dots, feet short 0.16 W strokes. This replaces the 0.25–0.28 W tubes, skin ball hands and boot ovals.
   - The torso becomes a bean (round bottom, wider low) instead of a rounded box.
   - This is the biggest single change in silhouette, and it is the "poor body structure" complaint.
2. **Head contour.**
   - Superellipse bean: H/W 0.94, egg −0.12, crown n 1.75 / jaw n 2.3, 8% bulge to the facing side, tilt ±4°.
   - Per-character seed variation and 0.8% soft noise, instead of the symmetric 1.17 ellipse.
   - The fix is *not* "less round"; it is taper plus asymmetry plus tilt.
3. **Thick-thin plum outline.**
   - `INK #241726`, w0 = 5% W, thickness `1 + 0.45·cos(θ − θthick)`, thick side away from the light and toward the ground.
   - Inner details at 0.4–0.9×. Lift the on-screen ink from #0a0014 toward #2a1b28.
4. **Face library.**
   - Eyes 0.26 W apart on the centre line; lidded deadpan default; shock eyes 0.22 W and almost touching.
   - No blush, no catchlights; thicker tapered brows at −0.20 W; small mouths at +0.20 W.
   - Features slide 0.07–0.08 W toward the facing side.
5. **Value and shading.**
   - Faces must render light: luma ≥0.85, against 0.62 now (`cast.ts` emissive/material, coordinate with lighting/grade).
   - Soft crescent on heads (×0.89, lavender or warm tint).
   - Broad gradient on torsos (→ ×0.6) with an optional rim on the shadow edge.
   - Grain off, or ≤2%.

---

## 5. Files

Everything is under `references/characters/` *(lost)*.

**Side-by-sides:**
- `crops/compare_heads.png`: 8 reference heads with the fitted contour vs 3 of ours with their ellipse.
- `crops/compare_bodies.png`: 5 reference bodies vs our officer and rifleman, all scaled to the same head height with HH guide lines.
- `crops/spec_preview.png`: the proposed construction drawn in PIL with the numbers in this report (`scripts/spec_preview.py`), showing rifleman ×2, officer, kid and townsperson. It is a check that the spec holds together, not a render of the reel. The TS snippets in §3 type-check under `tsc --strict` against `toon.ts` (harness in `tscheck/check.ts`).

**Reference crops (private):**
- `crops/heads2/*.png`: 38 heads with rays and fits.
- `crops/bodies/b01…b15*.png`: gridded full bodies.
- `crops/zoom_10_018_outline.png`, `crops/head_shading_stretched.jpg`.
- `data/bodies_a…e.png`, `data/fits_0..2.jpg`, `data/angles_0..3.jpg`, `data/grid_00..15.jpg`, `data/cand_crops*.jpg`.

**Ours (read-only copies with grids):**
- `crops/ours/c_1745_grid.png`, `crops/ours/sheet_1800_1470.png`.

**Data:**
- `data/heads2.json` (contour, outline, feature and colour fits per head)
- `data/heads.json`
- `data/ours_heads.json`
- `data/face_candidates.json`

**Scripts:**
- `scripts/extract.py`, `overview.py`, `faces.py` (ink map and face finder)
- `heads.py`, `heads2.py` (contour model, ray widths, inner/outer fits)
- `angle_sheet.py`, `bodycrops.py`, `torso_profile.py`
- `ours_grid.py`, `ours_measure.py`, `compare_sheets.py`


---
## FILE: references/reports/creatorize_comparison.md

# What the Creatorize engine does better than our skill

Read 2026-11-08 from `Documents\Creatorize Suite\projects\the-saddle-makers-two-needles`.
~10,200 lines of engine across 35 modules, with four API documents. It studies the **same reference
channel we do** — it cites his frame numbers directly ("his f420-431", "his f1369-77", "his cup
f828-845") — so this is a like-for-like comparison, not a different genre.

**The summary:** ours is a *drawing* engine plus a reference study. Theirs is an *animation system*.
We are competitive on how a character looks and on how well the reference is measured. We are far
behind on how a character is driven.

---

## 1. Animation is DATA, evaluated through a documented layer stack

Theirs: `evalPose(timeline, t, rest) -> Pose`. Pure, stateless, seekable anywhere, hashed noise,
compiled and cached at ~0.01 ms per frame. A timeline holds `base` tracks, `clips` (with `in`/`out`
blend frames, `hold`, `weight`, `mask`, additive channels, `'@'` = whatever is underneath),
`walk` paths, `face` keys, `say`, `blink`, `look`, `plants`, `sit_on`. The layer order is written
down: rest → base → face → walk root → clips in t0 order → walk legs/bob/arms → planted feet →
plants → look.

Ours: every composition hand-codes its own motion. `Faces.tsx`, `Moves.tsx` and `Reacts.tsx` each
define their own `held()`, `settle()`, `osc()`, `effort()`. There is no timeline, no clip, no
blending, no masking, no additive channel. `poseAt(name, t)` blends one base pose toward one key —
that is the whole system.

**This is the biggest gap and everything below follows from it.**

## 2. World-space constraints and IK

- `plants: [{ leg, t0, t1, at: [x,0,z] }]` — a foot pinned to a world point across a span.
- `armX.reach = { at: spot, w }` — the *drawn* hand pulled onto a world coordinate.
- `reachBend(rest, spot, root, side)` — solves the smallest torso bend that brings the shoulder
  within .85 armLen of a target, and prints `COMPOSE WARNING` when it is unreachable at 40°.
- `grab_collar` — a hand that finds another character's collar and **stays on it every frame** while
  that character turns, leans, steps or walks, via a pre-evaluated `_track` of the target's pose.

We have none of this. Our walk is mathematically planted, but nothing in our engine can touch,
hold, or reach a point in the world.

## 3. Props exist in the world and change hands

`props.<id>` flips between `{in:'world', at, rot}` and `{in:'hand:R'}` **on the contact frame**, with
grips, rotations, and `armEnds` bookkeeping so the giver's arm clip stops writing when the prop
leaves. `pick_up`, `put_down`, `eat`/`bite`, `sign`, `raise_prop`, a cane whose tip stays planted
between steps.

Ours draws props attached to a character. No world placement, no transfer, no contact frame.

## 4. Real lip sync, not a mouth flap

`say: [{ t0, words: [{ word, start, end }] }]` → nine visemes (`v_rest v_M v_E v_A v_O v_F v_L`),
2-frame lead, ~2.3 f per shape, vowel holds ≤ 5 f and consonants ≤ 3 f, the longest O promoted to
his big `o`, every second short closing drawn as his slanted line. It also returns `stress` — the
phrase's longest word — which drives a single brow raise.

Ours: `talkMouthK(open)` picks between three shapes from an amplitude number.

## 5. A deterministic face-rhythm limiter

This is the one that should sting. `compose.js faceLimiter` re-times the **combined** face once per
compiled timeline, forward over the frame grid: eyes hold ≥ 8 f, brows ≥ 8 f, mouth ≥ 6 f outside
speech; blinks and ≤ 2 f squints pass as in-betweens without resetting the clock; brows are LOCKED
during a character's own line except one raise on the stressed word; a closed-eye smile inside
dialogue is an accent that decays after 8 f.

That is the automated, tested version of the law I spent this session deriving by hand and then
enforcing with a hard-coded `HOLD = 34`. They made it a rule with a switch (`faceLimit: false`) and
a before/after trace tool.

## 6. Height, gravity and place

`height` keys with `over`/`ease`, `fall` under gravity (g = 20 D/s²) with knee-bend landings, jumps
with anticipation and apex, `legs: 'float' | 'tread' | 'hang' | 'climb' | 'stand'`, floor levels that
move when he stands somewhere, `place` keys that snap position and facing on one frame and correctly
end earlier clips' roots.

Ours has `fall` as a static pose.

## 7. Regression safety we do not have at all

- `node lab/eng10/same.mjs` — **every film's poses compared frame by frame, old vs new**, with the
  diffs named ("only blind6/bea differs: hips .003 D onto the seat").
- Per-change test suites: `lab/eng5/test.mjs`, `lab/eng7/`, `lab/eng8/`, `lab/fx1/`, `lab/motion/`.
- Contact sheets and before/after strips per clip and per walk.
- `tools/checks.py` over rendered frames: `same`, `calm`, `flicker`, `face`.

Ours is not under version control, and every measurement I ran this session was a throwaway script.

## 8. Typed, validated wardrobe

Layered garments (`shirt jumper vest jacket coat apron tie bowtie scarf belt`) with checked colour
keys: `"buckle": true` prints one warning line and falls back instead of silently painting the whole
torso in ink. `node lab/fx2/validate_specs.mjs` checks specs without rendering.

Our `Outfit` is a flat bag of optional strings. A wrong value draws something wrong in silence —
exactly the class of bug that produced the blank white hat card and the armpit stubs.

---

## Where WE are ahead

Not many places, but real ones:

- **Measurement depth.** 1,445 harvested faces, 2,275 harvested bodies, and a camera census over all
  22 episodes. They cite individual frames; we have distributions.
- **Verified instruments.** Our camera census validates its estimator against synthetic ground truth
  (0.5 px reads 0.504) before producing a number, and we caught a published spec (`motion.md` §2.1)
  being wrong because of it. Their `lessons/camera.md` is qualitative craft notes, not measurement.
- **Camera census and stride measured in head widths** — I see no equivalent on their side;
  `camera_moves.js` is 110 lines.

## What to take first, in order

1. **The timeline/clip model.** Replace per-composition hand-coded motion with
   `evalPose(timeline, t, rest)`. Everything else depends on it.
2. **The face-rhythm limiter.** We already know the law; make it a function with a switch and a test
   instead of a hand-tuned constant.
3. **`same.mjs`-style regression checking.** Compare every rendered frame before and after a change.
   Cheap to build, and it would have caught three of my mistakes this session.
4. **Visemes from word timings.** We already produce word times for the voice track.
5. **World props with a contact frame**, then reach/plants.

---

# PORTED — `anim.ts`, 2026-11-08

CB: "Port it." Item 1 and item 2 of the take-first list are in.

## What was built

| file | what |
|---|---|
| `rick-shorts/src/videos/bridge/anim.ts` | the system: `Pose`, channels, clips, `evalPose`, the face limiter, adapters |
| `rick-shorts/src/videos/bridge/timelines.ts` | performances as DATA — no React, no canvas, no engine |
| `rick-shorts/src/videos/bridge/TimelineDemo.tsx` | the `Anim` composition: a character driven only by a timeline |
| `rick-shorts/src/videos/bridge/animcheck.ts` | 8 contract checks |

**This is a port of the ARCHITECTURE, not of their rig.** Their channels (`body.bend`, `armR.hand` as
a 3-vector, shoulder sockets) belong to a 3D skeleton; ours is a 2D drawing engine whose parameters are
`FrontOpts` and `PoseDef`. The channel set is ours. The stack, the blending rules and the
snap-never-tween law for drawings are theirs.

## The one call

`evalPose(timeline, f) -> Pose`, then `toFront(pose)` or `toPose(pose)` hands it to our two rigs.
Layer order: **rest → base tracks → face keys → clips in t0 order → blink → face limiter.**

A timeline holds `base` tracks (constant or keyed with easing), `clips` (with `in`/`out` blend frames,
`hold`, `dur`, `mask`, `weight`), `face` keys, `blink` and `faceLimit`. Numbers blend; strings snap.
A channel name ending in `+` is additive, so a shake can ride a held prop without ending the hold.
A clip with no `out` holds its end pose forever — dead still, the identical value every frame.

## Verified, not asserted — `node C:/remotion-tmp/animcheck.cjs`

```
OK  pure: frame 137 identical after seeking all over
OK  seek: forwards and backwards agree on every frame
OK  limiter: shortest expression run 9 f (minimum 8)
OK  limiter: raw 8 swaps -> limited 8
OK  hold: body.tilt identical at f500 and f505 (2.199914)
OK  speed: 0.0040 ms per frame
OK  limiter bites: flicker 11 swaps -> 3
OK  limiter bites: shortest run 9 f (raw was 3 f)
```

Checks 7 and 8 exist because check 4 proves nothing on its own: the demo timeline's keys are already
well spaced, so the limiter changes nothing there. The adversarial case — 12 expression swaps three
frames apart — is what shows it working.

## Two mistakes made and fixed during the port

1. **The limiter was O(n²).** The first version rescanned from frame 0 on every frame, which made a
   520-frame render crawl and threw away the one property that makes this architecture worth having —
   that a pose is cheap and seekable. It now compiles once per timeline into a cached array:
   **0.0040 ms per frame**, and seeking backwards is free.
2. **The timeline lived inside the React component.** A timeline you can only evaluate inside a render
   is not data — it cannot be tested, diffed or reused, which is the whole point. Moved to
   `timelines.ts`, which imports nothing but a type. That is also what let the checks run at all.

Also, `Anim.tsx` had to become `TimelineDemo.tsx`: Windows treats it as the same filename as `anim.ts`.

## Not done

- The clip library is a **starter set** (`react`, `burn`, `drift`, `gesture`, `travel`, `sit`,
  `blink`). Their library is far larger (`pick_up`, `put_down`, `eat`, `sign`, `glasses_*`,
  `grab_collar`, `raise_prop`, `shake`, `sit_on`…).
- No world-space IK, no props that change hands, no visemes, no height/gravity — items 4 and 5 on the
  take-first list.
- The existing catalogues (`Faces`, `Moves`, `Reacts`) still use their own hand-coded motion. They
  work, so I left them; porting them onto the timeline is the natural next step.
- `src/videos/onoda/Bridge.tsx` has 6 pre-existing TypeScript errors (`EffectComposer` children typed
  as non-null). **Not mine, not touched.**

---

# CATALOGUES PORTED — 2026-11-08

All three catalogues now run on the timeline system. The motion helpers they had each grown
separately — five copies of `held()`, three of `settle()`, three blink shapes, two gaze models — are
one implementation in `anim.ts`.

| file | was | now |
|---|---|---|
| `faces_data.ts` | — | 49 expressions + ONE timeline that plays them all |
| `Faces.tsx` | own `held` `gazeAt` `weightAt` `settle` + blink | `evalPoseLimited(TL, f)` |
| `reacts_beats.ts` | — | the 12 beats + `beatTimeline(beat, index)` |
| `Reacts.tsx` | own `settle` `sm` + expression-track walk | `evalPose(TIMELINES[i], into)` |
| `moves_data.ts` | — | the 44 items + `itemTimeline(item)` |
| `Moves.tsx` | 5 inline sine expressions | channels from the timeline |

New clips carrying the laws: `idle` (hold → drift 26 f → hold, no sine), `gaze` (saccades),
`weight` (a step, not a wave), `breathe` (the one continuous channel, because it is non-rotational),
`bodypose` (a named pose played as an action into the `pose.*` channels).

**RIDES are deliberately not ported.** `ridePose` is a third rig that takes a vehicle name and a crank
phase rather than a Pose; forcing it through the channel set would be worse than leaving it honest.

## Verified — `node C:/remotion-tmp/catcheck.cjs`

```
OK  Faces: all 49 expressions on screen in their own slot (0 wrong)
OK  Faces: the idle law — head dead still on 57% of frames (a sine gives 0%)
OK  Faces: a SNAP throws the head 3.03 deg (an ARC must not)
OK  Reacts: all 12 beats land 0-3 f before the word (0 out of law)
OK  Reacts: leads spread across 4 distinct values 0/1/2/3
OK  Reacts: the 3 no-impact beats carry no head impulse (0 leaked one)
OK  Reacts: "DOUBLE TAKE" throws the head 7.00 deg
OK  Moves: all 50 items move between f5 and f25 (0 frozen)
OK  Moves: all 7 gait items advance their walk phase
```

## The regression check that earned its keep

Every frame compared before and after the port, then the motion laws re-measured end to end:

| | mid-hold still | idle motion | swap/idle | frozen frames |
|---|---|---|---|---|
| Faces pre-port | 58 % | 1.455e-3 | 5.7x | 0 |
| **Faces ported** | 53 % | **1.091e-3** | **7.6x** | 0 |
| Reacts pre-port | 60 % | 2.501e-3 | 0.7x | 0 |
| Reacts first port | 60 % | — | — | **11** ← caught here |
| **Reacts ported** | 62 % | 3.286e-3 | 0.5x | **0** |

**It caught a real regression.** The first port gave each beat its own breath track peaking at the
beat's midpoint — where a smootherstep has ZERO derivative, so 11 frames were completely frozen. The
pre-port version never had this because its breath sine ran on the GLOBAL frame and was never at a
turning point in the same place twice. Fixed by giving the `breathe` clip a negative `t0` of
`index x HOLD`, which makes its local frame the global frame: the breath now runs continuously across
the whole catalogue, as it used to, and the system expresses that rather than a special case.

Pixel-identical frames after the port: Faces 0 %, Reacts 0 %, Moves 34.5 % (the unported rides). The
motion is generated differently, so the picture moved; what had to survive — every expression in its
slot, the 0-3 f timing law, the no-impact beats staying impact-free, every gait cycling — did, and is
now checked by a test rather than by me looking at it.


---
## FILE: references/reports/depth.md

# Depth cues, glow and framing: reference vs ours

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). Re-derived: above-head blur median **0.59** (confirmed 0.57); day sky upper #5b96d3, low/upper 1.24 (confirmed). **Not reproduced:** blurred share — 7 % of frames > 1.0 against 27 %; treat "DOF on in ~1/3 of shots" as unconfirmed. **Carried, not re-derived:** shot-type labels, camera height, §1.3 boxes, §2 haze bands.
> The working folders this report cites (`references/depth/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Private study. Only general rules and numbers are taken from the 20 reference videos: no traced shots, characters or props.
Working folder: `references/depth/` *(lost)* (scripts, data, crops).
Units: blur is a Gaussian sigma in **720p px** (reference 720x1280) unless marked. Our stills are 540x960 and are scaled ×720/540.
To get a blur-disc radius at our 1080x1920 output, use **R(px @1080p) ≈ 3 × sigma720** (a uniform disc has sigma = R/2, and 1080p is ×1.5).

## 0. The gap in one table

| Cue | Reference (539 frames, every 2 s, 20 videos) | Ours (56 test stills, `out/bridge/test`) | Gap |
|---|---|---|---|
| Background DOF | On in about 1/3 of shots. When on, background sigma720 is CU 4.2, MS 4.0, FS 2.7, WS 1.9 | Background sigma720 0.71-0.99. Excess over subject ≤ 0.71 (median 0.48) | **No visible DOF anywhere.** `DepthOfFieldEffect` caps the blur radius at `bokehScale` px (0.9-2.2 px) |
| Foreground blur | 20% of frames have a near foreground object, which is blurred to sigma720 3.7-7.8 | Almost no foreground objects. Tourist heads in b_200 are sharp (0.96) | Missing |
| Rack focus | None inside shots. Whole-frame blur pulses (sigma 3.6-5) of 0.3-1 s at some cuts | None | Transition-level only; see the motion report |
| Aerial perspective | Things at the skyline sit 40% closer to the horizon colour than near things (dA 0.41 vs 0.69). Darkest far pixels are lifted to 15% of the horizon colour | Far things are *further* from the horizon colour than near ones (0.80 vs 0.70). Dark floor 0.02 | **No haze.** `Fog(#cfe3f2, 90, 560)` hardly reaches the town (40-200 m) |
| Sky gradient (day) | Horizon/upper-sky luminance 1.28. Upper sky #5e93d9 (S 0.54), horizon #9fb6e6 (S 0.32) | 1.04. Upper #8cb6e7 (S 0.39), horizon #9abfe8 | Our upper sky is washed out and too flat |
| Sky (golden) | 1.55 (n = 3). Upper #9a7e7f mauve, horizon #ffd18a bright yellow-orange | 1.05. Upper #b5919f, horizon #cfa197 muddy pink | Orange and purple mix too early |
| Glow | Emissive sources only (moon, lamp, fire, sun): e-fold 14-21 px at 720p, +0.23-0.50 of (source − bg) next to the edge. White faces never glow: hot edges are *sharper* (0.38) than normal edges (0.52) | Nothing reaches the threshold. p99.9 luminance is 0.81 and the maximum is 0.85, so the bloom does nothing | Bloom is inert. There are no emissive sources and no pure whites |
| Camera height | Median 0.79 × character height. 82% eye level, 11% high, 3% low, 3% top-down | Median 0.80 × (1.6 m / 2.0 m), but 29% of shots are below 0.5 × | Slightly too many low shots |
| Headroom / horizon | Head top at y = 0.28 (CU), 0.35 (MS), 0.38 (FS), 0.50 (WS). Horizon at 0.45 | 0.33-0.41. Horizon 0.43-0.48 | OK |
| FOV | Not reliably measurable (see 4.4) | 34-46°, median 40 | No evidence to change |

Comparison sheets (reference on top, ours below):
- `depth/crops/sbs_dof.jpg`: DOF.
- `depth/crops/sbs_haze.jpg`: sky and haze, with swatches for upper sky, sky just above the skyline, and the colour of the first band below the skyline.
- `depth/crops/glow_sources_ref.jpg`: glow around the moon, a lamp, a fireball and the sun.
- `depth/crops/boxes_ref_1..6.jpg` and `boxes_ours_1..3.jpg`: every measured box with its sigma.
- `depth/crops/r04_t6_blurmap.jpg` and `blurviz_A.jpg`: per-edge blur maps.
- `depth/crops/z_*.png`: 2x zooms of blurred reference backgrounds and foregrounds.
- `depth/crops/rack_strip.jpg`: the rack-focus candidates.

---

## 1. Depth of field

### 1.1 Method
- **Edge-spread fit.** At every strong edge, a profile across the edge is fitted with `a + b·Φ((t−t0)/σ) + c·t` using batched Levenberg-Marquardt.
  - Fits are kept only if the relative RMS ≤ 0.07.
  - Detection runs at scales 1, 2 and 4 so that very soft edges are still found.
  - The method was validated on synthetic edges with sigma 0.6-16.
- **Caption mask.** The caption band (white word with a black outline, 55-86% of frame height) is masked out before any statistics.
- **Frame statistics.** Per frame, 40 px tiles take the 30th percentile of their edges. "Above head" is the median tile value above the labelled head top. Shot labels (type, head top/feet, horizon, camera height, foreground, background distance, dutch) were assigned by hand for all 539 frames (`data/labels.csv`).
- **Curated boxes.** On 47 reference frames and 22 of our stills, subject (S), background (B) and foreground (F) boxes were measured with dense sampling (`data/box_stats_ref.csv`, `data/box_stats_ours.csv`).

Scripts: `scripts/blurlib.py`, `batch_blur.py`, `analyze_ref.py`, `box_measure.py`.

### 1.2 How often and how strong (all 530 non-transition frames)

| Type | n | Share with DOF on (bg sigma720 > 1.2) | bg sigma720 when on, median (IQR) | R @1080p | Share > 1.0 overall |
|---|---|---|---|---|---|
| CU | 12 | 42% | 4.2 (2.8-4.4) | ~12.5 px | 58% |
| MS | 121 | 21% | 4.0 (1.9-4.9) | ~12 px | 29% |
| FS | 131 | 18% | 2.7 (2.0-3.4) | ~8 px | 23% |
| WS | 55 | 24% | 1.9 (1.4-2.5) | ~5.7 px | 25% |
| Inserts (tile p80) | 117 | 46% | 2.8 | ~8.3 px | — |
| **All** | 530 | — | above-head median 0.57 (IQR 0.38-1.07, p90 2.75) | — | 27% |

**Sharp baseline.** The 10th percentile of edge sigma per frame is 0.33 (IQR 0.30-0.37). Reference line work is crisp, so blur is a deliberate per-shot choice.

**Per video.** The above-head median ranges from 0.38 (videos 09 and 10, 0-5% of frames blurred) to 2.12 (video 04, 64% blurred).

**DOF is not a fixed lens.** In FS with a far background, the median is only 0.62 (20% > 1.0, 0% > 2.0). In MS with a near wall it is 0.60 (30% > 1.0). DOF is switched on for chosen beats, mostly intimate CU/MS moments, inserts and foreground-framed shots, and switched off for establishing and most full shots.

### 1.3 Measured examples (sigma720, p30 of each box)

| Frame | Type | Subject | Background | Foreground |
|---|---|---|---|---|
| 05_f2010 | MS | 0.30 | 6.97 (photo wall behind) | — |
| 13_f0930 | CU | 0.34 | 5.33 (forest, also hazed) | — |
| 05_f2250 | MS | — | 4.92 | — |
| 08_f0210 | MS over-the-shoulder | 0.36 | 4.53 | 3.71 (head in front) |
| 11_f0150 / 03_f0810 | MS | sharp | 3.16 / 2.76 | — |
| 03_f0930 / 04_f0210 / 04_f0390 / 04_f0330 | FS | ~0.35 | 2.80 / 2.54 / 2.35 / 1.85-2.74 | ground 10.8 (04_f0210) |
| 17_f0270 | MS | 0.44 | 1.77 | **7.79** (slot machines in front) |
| 16_f0990 | MS | 0.29 | 0.32 (sharp booth) | **5.52** (cat in front) |
| 14_f0030 / 01_f0210 / 07_f0750 | FS | sharp | 0.99 / 0.96 / 0.75 | — |
| 16_f0150 / 14_f0390 | WS | sharp | 1.27 / 0.74 | — |
| 10_f1650 | CU | 3.26 | 3.42 | focus on a foreground key |
| 01_f0570 | FS | 1.81 (near character) | focus on the far ship | — |

Ours (all 21 stills with S+B):
- Subject 0.60-1.02 (median 0.76).
- Background 0.71-0.99 (median 0.89).
- Excess background blur sqrt(B² − S²) has a median of 0.48 and a maximum of 0.71.
- Only foreground: b_200 tourist heads at 0.96.
- Our stills are half resolution, so their absolute sharpness is not comparable. The B−S difference is the fair measure, and it is about zero.

### 1.4 How blur grows behind the subject
- **Thin-lens shape with saturation.** CoC(d) = C∞·|1 − F/d| fits the reference.
  - Crowd 03_f1830: heads of diameter 200 → 135 → 110 → 70 px (distance ratio 1 → 1.5 → 1.8 → 2.9) have sigma 0.33 → 0.33 → 1.14-1.31 → 1.55.
  - Thin lens with C∞ = 2.4 sigma predicts 0, 0.8, 1.07 and 1.58.
- **Saturation.** In the western street (04 at 6 s), every building from mid to far distance sits at sigma 1.85-2.0. Blur reaches its limit within about 3× the focus distance and then stays flat.
- **Near walls.** A wall about 1 m behind a character is blurred much less than the sky or town in the same kind of shot. This follows from thin-lens geometry and does not need a separate rule.

### 1.5 Rack focus
Three candidate windows were checked frame by frame (`scripts/rack.py`, `crops/rack_strip.jpg`, 6 horizontal bands per frame):
- 04 frames 100-220.
- 10 frames 1600-1700.
- 01 frames 540-620.

**No focus pulls inside shots were found.**

- In 04, a new shot starts with the whole frame at sigma 3.6 for 0.8 s, then 1.8 for 1.1 s, then a whip pan.
- In 10, a push-in blurs the whole frame to sigma 4-5 for 0.8 s, then cuts to sharp.

These are transition blurs (motion report), not DOF.

### 1.6 Why ours shows nothing (code)
postprocessing 6.37.2 `DepthOfFieldEffect` works like this:
- CoC = `smoothstep(0, focusRange, |d − F|)` in world units.
- Bokeh is a 64-tap Vogel disc of radius `coc × bokehScale × texelSize`, and the bokeh materials are sized to the **full** 1080x1920 buffer.
- So the maximum disc radius is `bokehScale` px.
- Our 2.2 / 1.5 / 0.9 px gives sigma720 ≈ 0.7 / 0.5 / 0.3, which is below the baseline.

Raising `bokehScale` to the 8-20 px we need has three problems:
- 64 taps spread over a 20 px disc look grainy.
- The far buffer is premultiplied by CoC without renormalising, which risks dark halos around the subject.
- The smoothstep CoC under-blurs foreground objects. At d = F/2 it gives 0.16 where the thin lens gives 1.0.

**Replace it with a thin-lens gather effect (recipe 6.1).**

---

## 2. Atmosphere

### 2.1 Method
`scripts/atmos.py` writes `data/atmos_ref.csv` and `data/atmos_ours.csv`.

- **Sky mask.** The sky is the smooth (|∇L| < 0.01/px), bright (L > 0.35) region connected to the top edge.
- **Skyline.** The median of the lowest sky pixel per column.
- **Sky colours.**
  - "Upper" is the median colour of the top 15% of the visible sky.
  - "Low" is the band just above the skyline (the airlight A).
- **Haze below the skyline**, in 5 bands (0-4, 4-10, 10-20, 20-35, 35-100% of frame height below it):
  - **Dark floor:** p10 of the normalised dark channel minfilter(min_c I_c/A_c). 0 means full-strength ink or shadow; 1 means everything is lifted to the horizon colour.
  - **dA:** the RGB distance from the band's median colour to A.
- Reference frames are restricted to the 40 exteriors with a labelled horizon. All 43 of our stills that contain sky are used.

### 2.2 Results

| Metric | Ref day (n 37) | Ours day (n 30) | Ref golden (n 3) | Ours golden (n 13) |
|---|---|---|---|---|
| Upper sky | **#5e93d9**, L 0.53, S 0.54 | #8cb6e7, L 0.69, S 0.39 | **#9a7e7f**, L 0.55 | #b5919f, L 0.60 |
| Sky above skyline | **#9fb6e6**, L 0.72, S 0.32 | #9abfe8, L 0.73, S 0.34 | **#ffd18a**, L 0.84 | #cfa197, L 0.67 |
| Low/upper luminance | **1.28** (1.18-1.40) | 1.04 (1.01-1.05) | **1.55** (1.49-1.87) | 1.05 |
| Dark floor just below skyline | 0.15 (0-0.24) | 0.02 | 0.12 | 0.00 |
| dA: far band → near band | **0.41 → 0.69** | 0.80 → 0.70 | 0.60 → 0.78 | 0.77 → 0.82 |
| Band colour just below skyline | #b2b0a1 (pale grey-beige) | #7c4d4b (dark brick red) | #be755f | #87270b |

### 2.3 What this means
- **Day, reference.** Skyline objects are blended about 40% toward the horizon colour (k ≈ 1 − 0.41/0.69). Their ink and shadows lift by about 15%. Near objects keep full colour.
- **Ours.** Our skyline town (40-180 m away) is darker and more saturated than the foreground.
- **Why our fog does nothing.** Fog 90 → 560 is 0 at 70 m, 0.085 at 130 m and 0.19 at 180 m. Its colour #cfe3f2 is also a pale cyan that does not match our horizon.
- **Sky gradient.** The reference keeps a pale horizon and reaches a deep, saturated blue within about 20° elevation. Our shader `mix(hor, top, pow(h, 0.55))` (h = sin(elevation)) hits about 50% at the top of a 40° frame, so the whole visible sky looks the same pale blue.
- **Golden.** Our sky is muddy because the orange horizon is already 30-40% mixed with the purple-blue top at the skyline.

---

## 3. Bloom and glow

### 3.1 Method
`scripts/bloom.py`, `scripts/glow_crops.py`, `scripts/sim_bloom.py`.

**(a) Edge widths.** ESF sigma of edges whose bright side is hot (local max L ≥ 0.95) vs normal edges (0.45-0.85), per frame.
- Reference: hot 0.38, normal 0.52. Per frame hot/normal = 0.80; only 2% of frames are above 1.5.
- **White surfaces (heads, eyes, walls, white clouds) do not bloom.** Their edges are the crispest in the frame.
- Ours: 1.01. No hot pixels exist at all.

**(b) Emissive sources** (`crops/glow_sources_ref.jpg`). The radial profile from the centroid of the L ≥ 0.85 blob. "Excess" = (L − bg)/(L_src − bg).

| Source | Disc r0 (px720) | Excess at r0+4 | r0+10 | r0+20 | r0+40 | e-fold (px720) |
|---|---|---|---|---|---|---|
| Moon, 11_f1350 | 38 | 0.37 | 0.32 | 0.22 | 0.10 | 19.6 |
| Moon, 11_f1050 | 40 | 0.23 | 0.21 | 0.15 | 0.05 | 18.0 |
| Ceiling lamp, 05_f0210 | 42 | 0.46 | 0.38 | 0.30 | 0.14 | 20.9 |
| Fireball, 12_f0930 | 36 | 0.42 | 0.23 | — | 0.05 | 14.4 |
| Sun, 11_f0930 | 58 | 0.50 | 0.49 | 0.41 | 0.11 | 19.7 |

**Target glow.** A broad, flat halo:
- excess 0.25-0.5 right at the edge;
- still 0.15-0.4 at +20 px (720p);
- e-fold 14-21 px at 720p, which is **21-31 px at 1080p** (about 1.5% of frame height).
- The sun scene washes 7% of the frame to L ≥ 0.93.

**Peak white.**
- Reference: p99.9 luminance 0.99, and the maximum is 1.0 in nearly every frame.
- Ours: p99.9 0.81, maximum 0.85 (p90 of frames: 0.97).
- Nothing in our frames crosses `luminanceThreshold 0.86`. This is a grade/exposure issue for the colour report, but it is the reason our bloom is invisible.

### 3.2 Calibrating the mipmap bloom (numpy port of MipmapBlurPass)
The port uses the same 13-tap downsample (inner 4 at 0.125, outer 9 at 1/18), the 9-tap tent upsample, and `mix(down[i], up, radius)`. Output is at half resolution. g(d) is the glow d px (1080p) outside a 60 px source of unit masked value.

| levels | radius | g(4) | g(20) | g(60) | g(150) | e-fold (px1080) |
|---|---|---|---|---|---|---|
| 8 (our current) | 0.85 | 0.14 | 0.049 | 0.017 | 0.0067 | 40 (long thin tail) |
| 6 | 0.5 | 0.13 | 0.022 | 0.004 | 0.0004 | 24.5 |
| **6** | **0.6** | ~0.15 | ~0.04 | ~0.011 | ~0.001 | **~30** |
| 6 | 0.7 | 0.18 | 0.057 | 0.019 | 0.002 | 35 |
| 5 | 0.85 | 0.26 | 0.124 | 0.022 | 0.00001 | 21 |

- **levels 6, radius 0.6** matches the reference e-fold.
- The reference halo is flatter near the source than any mip kernel. For the few big sources, add an additive glow sprite (recipe 6.4).
- Small sparks (r0 6 px) get only g(4) ≈ 0.045, so they need a much higher HDR value.

---

## 4. Composition

From `data/labels.csv` (530 frames) and our CAMS (`story.ts`, character card height 2.0-2.1 m with `SU = 0.00216`).

### 4.1 Shot mix and framing (reference)

| Type | Share | Head-top y (IQR) | Visible character height | Feet y | Foreground object |
|---|---|---|---|---|---|
| CU | 3% | 0.28 (0.21-0.35) | 0.65 | cut | 39% |
| MS | 27% | 0.35 (0.25-0.38) | 0.50 | cut at ~0.80 | 38% (s 46, b 9) |
| FS | 28% | 0.38 (0.35-0.42) | 0.35 (0.27-0.45) | 0.75 | 16% |
| WS | 12% | 0.50 (0.42-0.55) | 0.15 | 0.64 | 16% |
| EWS | 8% | 0.51 | 0.10 | 0.59 | 5% |
| Inserts | 22% | — | — | — | 9% |

Other reference framing numbers:
- **Horizon** (FS/WS/EWS): y = 0.45 (IQR 0.39-0.50).
- **Background distance:** near wall 58%, mid 23%, far 20%.
- **Dutch tilt:** 2% (11 of 530).
- **Placement:** characters sit in the middle of the vertical frame, with the caption over their lower body.

### 4.2 Camera height
**Reference.**
- Labels: eye level 82%, high 11%, low 3.4%, top-down 3.2%.
- From horizon geometry (34 FS/WS/EWS frames, level camera): camera height = (feet − horizon)/(feet − head) = **0.79 × character height**, IQR 0.67-1.00.
- 10% of these frames are below 0.5×. High shots run 1.5-1.9×.

**Ours (CAMS).**
- Height above the deck: median 1.6 m = **0.80 ×** (matches).
- But 29% of shots are below 0.5× (≤ 1.0 m):
  - f48: 0.6 m
  - f88: 0.4 m
  - f353 and f440: 0.36 m
  - f823: 0.7 m
  - f1685: 0.8 m
- 47% are at 1.0-2.2 m. The rest are high shots and aerials.

### 4.3 Ours vs targets (from CAMS geometry; feet and head projected for a character at the look point)
- **Head top.** Our MS shots (f585/640/925/984) have the head top at 0.35-0.40 and a full-height equivalent of 0.74-0.77, which is the same as the reference MS. Our FS shots (f283, f768, f1729, f1857) have the head top at 0.29-0.41 and character height 0.32-0.41, matching the reference FS.
- **Horizon** 0.42-0.49 on level shots (matches).
- **Foreground objects:** essentially none (reference: 38% of MS and CU).
- **Inserts:** we have about 3 (anchor, snap, boots) vs 22% in the reference. This is out of scope here, but those shots carry most of the reference's DOF.

### 4.4 FOV
- I tried vanishing points: straight segments, RANSAC, then f² = −(v1−c)·(v2−c).
- It failed validation on our own stills: on c_1800 it estimated 25° against a true 42°.
- On reference frames it gave inconsistent values (1-73°), because stylised architecture is rarely orthogonal and many segments sit on frame edges.
- The ground-plane cues (horizon vs feet vs character size) cancel the focal length.
- Character sizes and positions at our distances already match the reference at fov 36-44.
- **Recommendation: keep fov 34-46; there is no measurable reason to change it.**

---

## 5. Gaps ranked by visual impact (top 5)

1. **DOF on chosen shots.**
   - Ours: zero. Reference: about 1/3 of shots.
   - Use a thin-lens gather effect: C∞ 12-14 px (CU/MS/inserts), 8 (FS when used), 5 (WS when used); foreground 15-24 px.
   - Focus on the subject's eyes.
2. **Aerial perspective.**
   - Fog colour = horizon colour; linear fog 25 → 420 m (day) and 20 → 360 m (golden).
   - The skyline town is then pulled 20-40% toward the horizon, and the ink is fog-tinted.
   - This takes our skyline from #7c4d4b-dark to the reference's pale grey-beige.
3. **Sky gradient.**
   - Deep upper blue #5e93d9 at about 20° elevation, pale horizon (luminance ratio 1.28).
   - Golden: bright #ffd08a horizon that holds to about 3°, then mauve/indigo.
4. **Foreground framing objects in about 1/3 of MS/CU.**
   - Rail post, chain link, flag, a spectator's shoulder or hat, at 0.3-0.5 × the focus distance and covering 10-25% of a frame edge.
   - The new DOF blurs them to the reference's 4-8 sigma720.
5. **Glow only on emissive sources and real whites.**
   - Bloom: threshold 1.0, levels 6, radius 0.6, intensity 0.5.
   - Emissive HDR ×3 (sun, lamps, fire), ×8 for sparks.
   - Faces stay crisp.
   - Pair with the colour report's exposure fix so white heads and clouds reach 0.97-1.0.
   - Minor: raise f48 and f823 to about 1.4 m so fewer than 15% of shots are low-angle.

---

## 6. Recipe (our stack: three 0.175, postprocessing 6.37.2, @react-three/postprocessing 3.0.4)

### 6.1 New file `src/videos/bridge/lensblur.ts`: thin-lens DOF, single gather pass
- `@react-three/postprocessing` 3.0.4 puts any `CONVOLUTION` effect into its own `EffectPass` automatically, so `<primitive object={fx.lens} />` can replace `fx.dof` in place (after ink, before bloom).
- `getViewZ`, `readDepth`, `texelSize` and `inputBuffer` are provided by `EffectPass`, as `ink.ts` already relies on.

```ts
// Thin-lens depth of field in one gather pass (scatter-as-gather), for the reference's soft backgrounds.
// CoC radius in output px = cInf * |1 - focus / depth| (near side x nearScale), clamped to maxCoC.
// Pass 1 gathers the pixel's own disc; samples farther than the pixel may not spread over it (keeps the subject's
// silhouette clean). Pass 2 lets a blurred foreground spread over sharper pixels behind it.
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform } from "three";

const frag = /* glsl */ `
uniform float focus;      // focus distance along the view axis (m)
uniform float cInf;       // blur-disc radius (px, output res) of things at infinity; 0 = off
uniform float nearScale;  // extra blur for things in front of the focus plane
uniform float maxCoC;     // px
#define TAPS 64
#define NEAR_TAPS 32
#define GOLDEN 2.39996323

float cocAt(float d) {
  float c = cInf * (1.0 - focus / max(d, 1e-3));
  if (c < 0.0) c *= nearScale;
  return clamp(c, -maxCoC, maxCoC);
}
float distAt(vec2 uv) { return -getViewZ(readDepth(uv)); }
float hash12(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (cInf < 0.25) { outputColor = inputColor; return; }
  float d0 = -getViewZ(depth);
  float r0 = abs(cocAt(d0));
  float rot = hash12(gl_FragCoord.xy) * 6.2831853;   // fixed per pixel: no frame-to-frame shimmer
  vec3 acc = inputColor.rgb; float wsum = 1.0;
  if (r0 > 0.5) {
    for (int i = 0; i < TAPS; i++) {
      float rr = sqrt((float(i) + 0.5) / float(TAPS)) * r0;
      float a = float(i) * GOLDEN + rot;
      vec2 suv = uv + vec2(cos(a), sin(a)) * rr * texelSize;
      float ds = distAt(suv);
      float rs = abs(cocAt(ds));
      if (ds > d0) rs = min(rs, r0);                // background never bleeds over a nearer pixel
      float w = clamp(rs - rr + 0.5, 0.0, 1.0);      // does the sample's disc reach us?
      acc += texture2D(inputBuffer, suv).rgb * w; wsum += w;
    }
  }
  vec3 col = acc / wsum;
  vec3 fg = vec3(0.0); float fw = 0.0, cov = 0.0;
  for (int i = 0; i < NEAR_TAPS; i++) {
    float rr = sqrt((float(i) + 0.5) / float(NEAR_TAPS)) * maxCoC;
    if (rr <= r0) continue;                          // already covered by pass 1
    float a = float(i) * GOLDEN + rot + 1.0;
    vec2 suv = uv + vec2(cos(a), sin(a)) * rr * texelSize;
    float ds = distAt(suv);
    if (ds >= d0 * 0.97) continue;                   // only things in front of us
    float rs = abs(cocAt(ds));
    float w = clamp(rs - rr + 0.5, 0.0, 1.0);
    fg += texture2D(inputBuffer, suv).rgb * w; fw += w;
    cov += w * (maxCoC * maxCoC) / max(rs * rs, 1.0);
  }
  if (fw > 0.0) col = mix(col, fg / fw, clamp(cov / float(NEAR_TAPS), 0.0, 1.0));
  outputColor = vec4(col, inputColor.a);
}`;

export class LensBlurEffect extends Effect {
  constructor({ maxCoC = 24, nearScale = 1.2 } = {}) {
    super("LensBlurEffect", frag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([
        ["focus", new Uniform(10)], ["cInf", new Uniform(0)],
        ["nearScale", new Uniform(nearScale)], ["maxCoC", new Uniform(maxCoC)],
      ]),
    });
  }
  set focus(v: number) { this.uniforms.get("focus")!.value = v; }
  set cInf(v: number) { this.uniforms.get("cInf")!.value = v; }
}
```

**Cost.** About 96 taps × 2 fetches per pixel at 1080x1920. This is fine on the ANGLE GPU path.

**Sky.** Depth 1.0 means the far plane (1500 m), so the sky and clouds get the full `cInf`, which matches the soft clouds in reference DOF shots.

**Fallback if you only want a quick test with the built-in effect:**
`new DepthOfFieldEffect(camera, { resolutionScale: 1 })`, `worldFocusRange = 2 * focus`, `bokehScale = cInf`. This approximates the far side of the thin lens but under-blurs foreground objects. Expect grain and dark rims above 8 px.

### 6.2 `Bridge.tsx` (replaces the `dof` lines)

```ts
import { LensBlurEffect } from "./lensblur";
import { dofAt } from "./story";
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();   // module scope

const fx = useMemo(() => ({
  ink: new InkEffect(),
  lens: new LensBlurEffect({ maxCoC: 24, nearScale: 1.2 }),
  bloom: new BloomEffect({ intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }),
  tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
}), []);
// <primitive object={fx.lens} dispose={null} />  in place of fx.dof

// per frame, after target.copy(world.update(id, f, cam, scene)):
const d = dofAt(f);
cam.getWorldDirection(fwd);
if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));   // view-axis distance, not Euclidean
fx.lens.cInf = d.cInf;
```

### 6.3 `story.ts`: a DOF table next to CAMS (same `f`/`dur` as the camera entries, so blur ramps with camera moves)

```ts
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Reference: DOF on in ~1/3 of shots; when on, background sigma720 CU 4.2, MS 4.0, FS 2.7, WS 1.9,
 *  foreground objects 4-8 (disc radius at 1080p = 3 x sigma720). Establishing/wide/most full shots stay sharp. */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyes = (id: number) => (f: number): V3 => [0, D0 + 1.6, Fz(id, f)];
const boots = (id: number) => (f: number): V3 => [0, D0 + 0.3, Fz(id, f)];
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                   // establishing
  { f: 88, dur: 9, cInf: 12, focus: eyes(1) },          // low MS, front soldier
  { f: 126, cInf: 0 },                                  // aerial wides, FS
  { f: 353, dur: 10, cInf: 16, focus: boots(3) },       // boots CU
  { f: 440, cInf: 16, focus: boots(4) },
  { f: 444, dur: 13, cInf: 0 },                         // side WS / FS
  { f: 534, dur: 13, cInf: 10, focus: eyes(5) },        // MS
  { f: 585, dur: 10, cInf: 12, focus: eyes(5) },
  { f: 640, cInf: 12, focus: eyes(6) },
  { f: 643, dur: 11, cInf: 14 },                        // CU, focus = look (the face)
  { f: 717, dur: 12, cInf: 0 },                         // high WS, FS, low WS
  { f: 871, dur: 11, cInf: 8 },                         // high MS, focus = look
  { f: 925, dur: 11, cInf: 12, focus: eyes(7) },        // MS
  { f: 984, cInf: 12, focus: eyes(8) },
  { f: 987, dur: 12, cInf: 14 },                        // anchor insert, focus = look
  { f: 1039, dur: 8, cInf: 10 },                        // snap insert
  { f: 1062, dur: 18, cInf: 0 },                        // aerial, river, park, bank FS
  { f: 1770, dur: 12, cInf: 10 },                       // officer MS, focus = look
  { f: 1857, cInf: 0 },
  { f: 1905, dur: 10, cInf: 10 },                       // MS
  { f: 1962, dur: 24, cInf: 0 },                        // closing aerial
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
```

**Notes on the DOF table.**
- **Coverage.** These values put DOF on about 35% of screen time: CU/MS beats, inserts and the boots shot. That matches the reference share.
- **Fallback.** If a shot reads too soft, halve `cInf` before turning it off. Reference "on" shots never go below sigma720 1.2 (about 4 px radius).
- **Foreground objects.** For the reference's foreground framing, place an object at 0.3-0.5 × the focus distance in DOF shots. With nearScale 1.2 it lands at 15-24 px, the same as the reference's 4-8 sigma720.

### 6.4 Bloom: glow only where light is emitted
- **Bloom settings.**
  - `luminanceThreshold 1.0`: no lit surface crosses it, so white heads stay crisp as in the reference.
  - `luminanceSmoothing 0.2`, `intensity 0.5`, `mipmapBlur true`, `levels 6`, `radius 0.6`.
  - This gives an e-fold of about 30 px at 1080p, the reference's 14-21 px at 720p.
  - The current `levels 8 / radius 0.85` makes a thin, long, frame-wide veil instead.
- **Emissive sources.**
  - Use HDR colours (the composer buffer is half-float, and r3f-postprocessing turns renderer tone mapping off).
  - Big sources: `new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.6, 2.0) })` for the sun disc (golden shots), lanterns and fire.
  - Sparks: `(8, 6, 3)`, for example where the bolt snaps.
  - Expected excess next to a big source: 3 × 0.5 × g(4 px) ≈ 0.22 linear, which is the reference's +0.25-0.5 of (source − bg).
- **Big sources (sun, lamp): add a flat halo sprite** to match the reference's flat glow:
  - additive `Sprite` of radius 2.2 × the source radius;
  - texture alpha = 0.35 × exp(−(r/(1.1·r_src))²);
  - `blending: THREE.AdditiveBlending`, `depthWrite: false`, `fog: false`.
- **Exposure (colour report).** Whites must reach 0.97-1.0, as in the reference (p99.9 0.99). Ours peak at 0.85.

### 6.5 Fog and sky (`world.ts` + the `LIGHTS` table)
**LIGHTS table.**

```ts
// LIGHTS (where top / hor / fog live)
day:    { /* … */ top: "#4284d3", hor: "#c9cdee", skyCurve: [0.0, 0.5, 0.6],  fog: "#b0c0e8", fogNear: 25, fogFar: 420 },
golden: { /* … */ top: "#443876", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#f4c68c", fogNear: 20, fogFar: 360 },
```

**Sky shader** (constructor; `h` = sin(elevation)).

```ts
uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, curve: { value: new THREE.Vector3(0, 0.5, 0.6) } },
fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 curve; varying vec3 vP;
  void main(){ float h = clamp(vP.y, 0.0, 1.0);
    float k = pow(clamp((h - curve.x) / (curve.y - curve.x), 0.0, 1.0), curve.z);
    gl_FragColor = vec4(mix(hor, top, k), 1.0); }`,
```

**`update()`.**

```ts
this.skyMat.uniforms.curve.value.set(...L.skyCurve);
this.fog.color.set(L.fog); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
```

**Check of the sky values.**
- Day: at 4° elevation the sky is #a0b7e6, and at 20° it is #5e93d9. Both match the reference.
- Golden: it stays #ffd08a up to 3°, and is #9c807f at 20° (reference #9a7e7f).
- NEUTRAL tone mapping compresses linear values above 0.76, so check one still per light.

**What the new fog does.**

| Distance | Fog amount |
|---|---|
| Soldiers (≤ 15 m) | 0 |
| Far tower (~57 m) | 0.08 |
| Far-bank riverfront (70 m) | 0.11 |
| Back rows (100-140 m) | 0.19-0.29 |
| Main street (180 m) | 0.39 |
| Aerial shots of the town (250 m) | 0.57 |

**Fog-tinted ink (`ink.ts`, coordinate with the ink report).** The reference lifts far ink by about 15%. Add `fogColor`, `fogNear` and `fogFar` uniforms and replace `ink` in the final mix:

```glsl
float fogK = clamp((dist - fogNear) / (fogFar - fogNear), 0.0, 1.0);
vec3 inkC = mix(ink, fogColor, fogK * 0.6);
outputColor = vec4(mix(inputColor.rgb, inkC, k), inputColor.a);
```

Also raise `farFade` to about 600, so far outlines haze out instead of vanishing at 260 m.

### 6.6 Composition rules for CAMS
- **Keep:**
  - head top at y ≈ 0.28 (CU), 0.35 (MS), 0.38 (FS), 0.50 (WS);
  - horizon at 0.40-0.50;
  - fov 34-46.
- **Camera height.**
  - Default: 0.7-1.0 × character height = **1.4-2.0 m above the deck** (reference median 0.79×).
  - Keep the deliberately low beats (boots f353/440, f88).
  - Raise f48 (0.6 → 1.4 m) and f823 (0.7 → 1.4 m). That brings low shots (below 0.5×) from 29% to about 15%. The reference has 3% labelled low and 10% below 0.5×.
- **Foreground framing.** In about 1/3 of MS/CU (for example f534, f585, f925, f1770), put a near object at 0.3-0.5 × the focus distance covering 10-25% of a frame edge. Reference: 38% of MS/CU, blurred to sigma720 4-8.
- **Dutch tilt.** The reference uses it in 2% of frames. Keep our rolls ≤ 0.05 rad and use them on at most 2-3 shots.
- **No focus pulls inside shots.** Change DOF only at cuts, or ramp it with camera moves (the `dur` in the table).

---

## 7. Files

**Report:** `references/reports/depth.md`

**Data** (`references/depth/data/` *(lost)*):
- `labels.csv`: 539 labelled frames.
- `frame_stats.csv`: per-frame DOF statistics.
- `edges/*.npy`: per-edge fits.
- `box_stats_ref.csv`, `box_stats_ours.csv`: curated boxes.
- `atmos_ref.csv`, `atmos_ours.csv`.
- `bloom_ref.csv`, `bloom_ours.csv`.
- `dense/`: dense per-frame fits.

**Scripts** (`references/depth/scripts/` *(lost)*):
- `blurlib.py`: ESF fit and caption mask.
- `batch_blur.py`, `analyze_ref.py`, `box_measure.py`.
- `rack.py`, `atmos.py`, `bloom.py`, `glow_crops.py`.
- `sim_bloom.py`: numpy MipmapBlurPass.
- `vp_fov.py`: the failed FOV attempt, kept for the record.
- `sbs.py`: comparison sheets.

**Crops** (`references/depth/crops/` *(lost)*):
- `sbs_dof.jpg`, `sbs_haze.jpg`, `glow_sources_ref.jpg`, `glow_top.jpg`, `rack_strip.jpg`.
- `boxes_ref_1..6.jpg`, `boxes_ours_1..3.jpg`, `r04_t6_blurmap.jpg`, `blurviz_A.jpg`, `z_*.png`.

**Caveats.**
- Our stills are half-resolution JPEG test renders, so compare blur *differences* (background vs subject), not absolute sharpness.
- Golden-hour reference n = 3.
- Bloom calibration is a CPU port of the shader. Verify on one emissive still.
- Nothing was rendered and nothing under `your Remotion project` was edited.


---
## FILE: references/reports/expressions.md

# EXPRESSION CENSUS — the reference's face vocabulary

**Method.** `face_harvest.py` pulled frames at 2 fps from all 22 reference episodes, found near-white
head blobs by flood fill, cropped them to 190×190 and dropped near-duplicates (16×16 signature
correlation > 0.80). **1,445 distinct faces, 19 contact sheets.** I read sheets 03, 07, 11, 13, 16
and 19 — **about 420 faces, 6 of 19 sheets, 5 episodes heavily represented**
(He Could Spot Winning, How Painkillers Actual, The Burglar Who Only…, The Job Nobody Wants,
The Scientist's Insane, Why Humans Can't Pick, Why Perfect Railroads, The Window That Breaks,
This Knight Found the…). Counts below are my read by eye, not a classifier — they are stated as
dominant / common / rare, not as percentages I can defend to a decimal.

Private study material. The vocabulary is a drawing grammar, not artwork: we take the grammar and
draw our own faces with it. Nothing here is traced.

---

## 1. THE HEADLINE — three facts that change our engine

**1. The lid IS the brow.** The overwhelming majority of his faces have **no separate eyebrow
stroke at all**. A thick slanted bar over (or instead of) the eye carries the whole read. A floating
brow line appears only on anger and on raised-brow surprise — maybe one face in six.
*Ours draws two brow strokes on every single face.* That one difference is why our faces read busy
and interchangeable and his read clean.

**2. A large share of faces have NO MOUTH.** Not a dash — nothing. Deadpan reaction shots, listening
shots, most of the "camera holds on a face while the narrator talks" beats: eyes only. By eye this is
roughly a third of all faces, and it is the most common single mouth state in the corpus.
*Our `MouthK` has no "none" value.* Every face we draw has a mouth.

**3. Features sit LOW and WIDE.** The eyes are around 55–62 % down the head, not centred; the forehead
is a big empty dome. Eyes sit near the outer thirds. The mouth is small — about a fifth of head width
except on the open shapes — and close under the eyes. Everything lives in the bottom 40 % of the head.

---

## 2. EYE SHAPES — the complete set I can find

| # | Name | Drawing | Carries | Frequency |
|---|------|---------|---------|-----------|
| E1 | **flat lid bar** | one thick horizontal-to-slightly-slanted bar, no pupil under it | deadpan, dry, listening, "go on then" | **dominant** — the single most common eye in the corpus |
| E2 | **half-lidded disc** | filled black disc with a heavy lid cutting its top third | unimpressed, tired, sly | **dominant** |
| E3 | **ring eye** | white sclera circle, ink outline, black pupil dot inside | alert, attentive, sincere, speaking | common |
| E4 | **solid dot** | small filled disc, no sclera | plain / background read | common |
| E5 | **wide ring, shrunk pupil** | big sclera, pupil shrunk to a small dot | shock, terror, "oh no" | occasional, always on a beat |
| E6 | **up-arc closed** `^ ^` | an arc bowing upward | joy — rides with every big smile | common |
| E7 | **down-arc closed** `v v` | an arc bowing downward | content, eyes shut, asleep | occasional |
| E8 | **angry wedge** | a steep diagonal where lid and brow have merged into one thick wedge, inner corner down | anger, glare, determination | common (the railroad conductor's default) |
| E9 | **scrunch** | a short double curve, eyes pressed shut hard | pain, effort, strain, hard laugh | occasional |
| E10 | **side glance** | pupil shoved to one side inside the ring | suspicion, side-eye, "really?" | occasional |

That is **ten shapes**. He gets his whole emotional range out of them. There is no eleventh.

**What is NOT in the set:** no spiral/dizzy eyes, no heart eyes, no star eyes, no X eyes, no pie-eye
cartoon takes. (Ours has `spiral`.)

## 3. MOUTH SHAPES

| # | Name | Drawing | Carries | Frequency |
|---|------|---------|---------|-----------|
| M0 | **none** | nothing drawn | deadpan, listening, reaction | **dominant** |
| M1 | **short dash** | a thin short line, often tilted a few degrees | neutral, speaking softly | common |
| M2 | **shallow up-arc** | a gentle closed smile | pleased, warm | common |
| M3 | **shallow down-arc** | a gentle frown | concern, disapproval | common |
| M4 | **squiggle** | a `~` wave | unease, cringe, discomfort | occasional |
| M5 | **grit rectangle** | a wide rounded rectangle filled with 5–6 vertical tooth divisions | strain, fear, effort, terror, forced smile | common — one of his signatures |
| M6 | **open D-grin** | a big arc, dark inside, horizontal tooth row across the top | laughing, delight | common |
| M7 | **small open oval** | a little dark oval | speaking, "oh" | common |
| M8 | **smirk** | an asymmetric short curve, lifted on one side only | smug, sly, scheming | occasional |

**No tongue-out mouths** in anything I read. (Ours has `lick`.)

## 4. MARKS — he is far more restrained than we are

| Mark | Seen? | Note |
|------|-------|------|
| **sweat bead** | **yes** — the one mark he actually uses. A single blue teardrop at the upper temple, half outside the head outline | nervous, strained, caught out |
| steam / cloud puff | yes, but as a *prop* beside the head (an exhaling puff), not a face mark | |
| anger cross at the temple | **not seen in ~420 faces** | **we draw one on angry / rage / irritated.** Ours, not his |
| tear streams | **not seen** | **we draw them on `crying`.** Ours, not his |
| blush on adults | **not seen** — confirms `characters.md` ("0 of ~40 faces") | we draw blush on drunk / shame / flirty |
| shiver lines | not seen | ours |
| green sick blob | not seen | ours |

He carries pain, rage and grief with **eye shape and mouth alone**. The mark vocabulary is one item long.

## 5. GEOMETRY

- **eye height** ≈ 0.55–0.62 of head height from the top → the empty forehead is the signature
- **eye spacing** wide — pupils near the outer thirds of the head width
- **mouth** ≈ 0.72–0.78 down, width ≈ 0.18–0.25 W closed, up to ≈ 0.45 W on the open shapes
- **glasses** are a frequent character marker and ride over the eye unchanged — the eye shape is still
  readable through the lens; the lens never replaces the expression
- **3/4 view**: the whole feature cluster slides toward the near side and the far eye compresses.
  The features are not rotated or re-drawn.

## 6. WHAT OURS GETS WRONG — the fix list

| # | Our engine | His reference | Fix |
|---|-----------|---------------|-----|
| 1 | a brow stroke on **every** face | no brow on most faces | make the brow optional; draw it only on the anger and raised-surprise families |
| 2 | a mouth on **every** face | no mouth on roughly a third | add `MouthK = "none"`, use it as the default for deadpan/listening states |
| 3 | 48 expressions separated mostly by **brow angle** | ~10 eye shapes × 9 mouths | re-map every expression onto an eye shape + mouth pair; brow angle stops being the carrier |
| 4 | anger cross, tear streams, shiver lines, green blob, adult blush | sweat bead only | delete the invented marks; keep the sweat bead |
| 5 | `spiral` eyes, `lick` mouth | neither exists | drop them from the vocabulary |
| 6 | no merged brow+lid angry wedge | his default angry eye | add eye kind `wedge` |
| 7 | `teeth` = 3 dividers, shallow | 5–6 dividers, taller, rounder | re-cut the grit rectangle |
| 8 | `calm` and `smile_closed` draw almost identically | every state is distinct | separate by **eye shape**, not brow |

## 7. THE DEFAULT FACE

If there is one face to get right, it is this, because it is the most common frame in the corpus:

> **flat lid bar eyes, slightly slanted, set low and wide — and no mouth at all.**

Dry, patient, slightly unimpressed. It is the face the camera holds on while the narrator talks, and
it is the face our engine currently cannot draw.


---
## FILE: references/reports/grade.md

# Grade: colour and tone, reference vs ours

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). Re-derived over all 3,863 frames: Y′p50 **.451** (.449), sat mean **.463** (.465), lit C* p50 **31.9** (31.9), black point (28,13,20) (25,13,22), corner/centre .702 (.719). **Confirmed.** Hand labels D/G/N/I are lost; the re-measure labels by sky colour (day reliable, golden indicative).
> The working folders this report cites (`references/grade/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Folder: `references/grade/` *(lost)*. Scripts are in `scripts/`, data in `data/`, images in `out/`.

All reference material stays private and local. No stills were rendered and nothing under `your Remotion project` was edited; the stills were only read.

## 0. The gap in plain words

Compared with the reference day frames, our day frames have four problems:

- **Too dark in the mids and top.**
  - Median Y' is 0.436 against 0.571.
  - p99 is 0.783 against 0.967, so we have no near-whites.
- **Big pure-black areas.**
  - Non-ink p5 is 0.026 against 0.234.
  - The reference has no black areas; its darks are coloured and lifted.
- **Low-chroma lit surfaces.** Lit C* p50 is 23 against 34, and p90 is 37 against 55.
- **No vignette.** Our corners are brighter than the centre at 1.46, against the reference's 0.86 darkening.

Two more gaps:

- **Black point.** Reference blacks are warm-lifted, with a black point of (35,19,20). Ours is blue-black, (2,0,13).
- **Golden.** Ours is much darker (median 0.33 against 0.52) and over-saturated orange (HSV S p50 .71 against .45). Its shadows are brown (dark-zone b* +11), where the reference's are violet (b* −6). It is also missing the reference's roughly 25 % share of violet, blue, magenta and rose hues.

A grade fixes the tone curve, blacks, overall saturation, cast and vignette. It cannot fix pastel or dark albedo, brown or black cast shadows, or missing hue families. See section 6.

## 1. Method

- **Frames.**
  - Reference: every 15th frame of all 20 videos, 2164 frames.
  - Decoding: ffmpeg `scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int`, then area-scaled to 540x960. That is the same grid as our stills; the default ffmpeg conversion was 1 level off, so it was replaced.
  - Ours: 39 stills in `your Remotion project/out/bridge/test`, b_*/c_*: 28 day, 9 golden (shots 11-13), plus the 2 dark bolt close-ups c_1000 and c_1036.
- **Luma.** Y' = 0.2126 R' + 0.7152 G' + 0.0722 B' on sRGB-encoded 0..1 values. These are Rec.709 weights on encoded values, i.e. luma, not linear luminance.
- **Caption mask.** Caption text sits at rows 662-694 in 99.5 % of frames, at the same place in all videos. Full-width rows 650-706 are removed from every statistic, and local contrast also drops ±5 rows. No other overlay was found.
- **Ink mask.** Black top-hat (7x7 grey closing − Y' > 0.12) AND Y' < 0.30. "Non-ink" stats drop the ink dilated by 1 px.
- **Per-frame metrics** (`scripts/metrics.py`):
  - Y' p1/5/25/50/75/95/99, mean and std;
  - HSV S mean/p50/p90 over V > 0.15;
  - Hasler-Süsstrunk colourfulness;
  - local contrast = std(Y' − 9x9 box mean);
  - a saturation-weighted 12-bin hue histogram and Lab means per zone: shadows Y' < 0.3, mids, highlights Y' > 0.7;
  - black point = mean RGB of the darkest 0.5 %;
  - vignette = mean Y' in 10 normalised-radius bins (r = 1 at the corners), plus corner/centre (r ≥ 0.9 vs r < 0.3) and mid-row edge/centre;
  - lit chroma C*ab p50/p90 over L* 40-85 non-ink pixels.
- **Clusters.** Manual per-video range labels from timeline strips (`scripts/labels.py`, `out/strips/NN_lab.jpg`), with k-means only as an aid.

  | Label | Meaning | Frames |
  |---|---|---|
  | D | day exterior | 552 |
  | G | golden/sunset | 162 |
  | N | night | 352 |
  | I | interior | 835 |
  | X | excluded (graphics, documents, flashes, body-interior, scope) | 263 |

  Overview: `out/clusters_overview.jpg`.
- **Raw data.**
  - `data/ref_frames.csv`: every reference frame with its label.
  - `data/ours_frames_before.csv`.
  - `data/summary.json`: per-cluster aggregates.
  - `data/samples.npz`: pooled pixels.

## 2. Measured tables

Per-frame medians per cluster, then ours before and after the fitted grade. The "+grade" columns are our stills graded in numpy with exactly the shader maths (section 5), then re-measured with the same ink mask.

| per-frame median | ref day | ref golden | ref night | ref interior | ref all | OURS day now | OURS day +grade | OURS golden now | OURS golden +grade |
|---|---|---|---|---|---|---|---|---|---|
| frames | 552 | 162 | 352 | 835 | 1901 | 28 | 28 | 9 | 9 |
| Y' p1 | 0.134 | 0.124 | 0.068 | 0.084 | 0.095 | 0.012 | 0.051 | 0.016 | 0.056 |
| Y' p5 | 0.205 | 0.180 | 0.087 | 0.121 | 0.137 | 0.026 | 0.071 | 0.072 | 0.138 |
| Y' p25 | 0.417 | 0.356 | 0.150 | 0.257 | 0.278 | 0.253 | 0.366 | 0.212 | 0.324 |
| Y' p50 | 0.571 | 0.516 | 0.243 | 0.448 | 0.449 | 0.436 | 0.577 | 0.329 | 0.467 |
| Y' p75 | 0.706 | 0.668 | 0.366 | 0.607 | 0.618 | 0.554 | 0.696 | 0.459 | 0.631 |
| Y' p95 | 0.895 | 0.828 | 0.669 | 0.870 | 0.857 | 0.746 | 0.844 | 0.688 | 0.778 |
| Y' p99 | 0.967 | 0.912 | 0.817 | 0.942 | 0.943 | 0.783 | 0.886 | 0.812 | 0.818 |
| Y' mean | 0.558 | 0.508 | 0.295 | 0.460 | 0.474 | 0.415 | 0.533 | 0.358 | 0.473 |
| Y' std | 0.202 | 0.182 | 0.176 | 0.221 | 0.205 | 0.213 | 0.228 | 0.195 | 0.197 |
| non-ink Y' p5 | 0.234 | 0.211 | 0.088 | 0.129 | 0.151 | 0.026 | 0.071 | 0.090 | 0.166 |
| non-ink Y' p50 | 0.583 | 0.526 | 0.244 | 0.459 | 0.463 | 0.451 | 0.599 | 0.329 | 0.467 |
| HSV S mean | 0.439 | 0.459 | 0.586 | 0.436 | 0.465 | 0.455 | 0.450 | 0.649 | 0.452 |
| HSV S p50 | 0.429 | 0.448 | 0.611 | 0.422 | 0.467 | 0.373 | 0.345 | 0.714 | 0.458 |
| HSV S p90 | 0.737 | 0.671 | 0.840 | 0.764 | 0.762 | 0.843 | 0.844 | 0.969 | 0.655 |
| colourfulness (H-S) | 82.8 | 71.2 | 66.6 | 68.0 | 71.7 | 65.6 | 85.9 | 62.6 | 61.5 |
| C*ab lit p50 (L* 40-85) | 33.8 | 36.8 | 36.7 | 28.4 | 31.9 | 23.5 | 26.2 | 22.7 | 25.4 |
| C*ab lit p90 | 54.9 | 53.0 | 64.4 | 54.9 | 56.6 | 37.4 | 52.8 | 48.9 | 42.5 |
| local contrast (std 9x9 HP) | 0.072 | 0.051 | 0.048 | 0.066 | 0.062 | 0.063 | 0.072 | 0.035 | 0.042 |
| ink fraction | 0.026 | 0.019 | 0.018 | 0.025 | 0.023 | 0.048 | 0.048 | 0.015 | 0.015 |
| vignette corner/centre | 0.856 | 0.754 | 0.461 | 0.671 | 0.719 | 1.458 | 1.222 | 1.430 | 1.148 |
| vignette mid-edge/centre | 0.975 | 0.952 | 0.753 | 0.866 | 0.904 | 1.093 | 1.046 | 0.912 | 0.862 |

| zone (non-ink pixels) | ref day | ref golden | ref night | ref interior | ref all (D+G+N+I) | ours day | ours golden |
|---|---|---|---|---|---|---|---|
| shadows Y'<0.3 share | 0.17 | 0.20 | 0.61 | 0.36 | 0.34 | 0.34 | 0.45 |
| shadows Y'<0.3 mean a*/b* | +12.5 / -2.5 | +19.1 / -5.8 | +19.7 / -33.1 | +14.8 / -2.5 | +16.5 / -13.4 | +1.0 / -3.2 | +5.3 / +11.4 |
| shadows Y'<0.3 S-weighted hue (strength) | 331 deg (0.32) | 322 deg (0.54) | 239 deg (0.86) | 333 deg (0.42) | 277 deg (0.41) | 164 deg (0.19) | 43 deg (0.41) |
| mids share | 0.55 | 0.54 | 0.34 | 0.39 | 0.44 | 0.53 | 0.52 |
| mids mean a*/b* | +4.0 / +8.1 | +19.4 / +15.8 | +21.3 / -32.4 | +10.3 / +7.1 | +10.5 / +2.7 | +2.4 / +4.2 | +14.1 / +23.1 |
| mids S-weighted hue (strength) | 56 deg (0.20) | 14 deg (0.71) | 242 deg (0.66) | 17 deg (0.31) | 9 deg (0.18) | 53 deg (0.16) | 27 deg (0.95) |
| highlights Y'>0.7 share | 0.28 | 0.26 | 0.05 | 0.24 | 0.22 | 0.13 | 0.03 |
| highlights Y'>0.7 mean a*/b* | -0.5 / +6.2 | +12.3 / +23.3 | +6.0 / +1.6 | +2.8 / +13.1 | +2.7 / +11.1 | -2.2 / -11.6 | +11.5 / +21.6 |
| highlights Y'>0.7 S-weighted hue (strength) | 58 deg (0.27) | 25 deg (0.93) | 1 deg (0.26) | 36 deg (0.71) | 37 deg (0.55) | 207 deg (0.63) | 25 deg (1.00) |
| after grade: ours day / ours golden | sh a*/b* +11.2/+0.6 +16.8/-5.6, hue 349/311 | mid a*/b* +2.7/-3.2 +10.2/+12.8, hue 184/24 | hi a*/b* -2.6/-4.0 +14.4/+9.7, hue 193/8 |
| black point RGB (darkest 0.5 %) | 35,19,20 | 48,16,22 | 9,10,38 | 23,12,20 | 25,13,22 | 2,0,13 | 4,0,7 |
| darkest 0.5 % of non-ink area | 40,27,33 | 47,22,34 | 10,12,40 | 26,16,27 | 28,18,31 | 2,0,14 | 4,0,7 |
| white point RGB (brightest 0.5 %) | 254,251,246 | 254,240,220 | 242,230,236 | 253,246,239 | 253,247,240 | 230,206,218 | 240,201,170 |

| ref day hue histogram (S-weighted, %) | red 0 | orange 30 | yellow 60 | chartr. 90 | green 120 | spring 150 | cyan 180 | azure 210 | blue 240 | violet 270 | magenta 300 | rose 330 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sh | 25 | 26 | 1 | 1 | 1 | 0 | 5 | 13 | 17 | 3 | 3 | 6 |
| mid | 7 | 40 | 4 | 9 | 4 | 1 | 4 | 28 | 3 | 0 | 0 | 1 |
| hi | 1 | 50 | 8 | 2 | 1 | 1 | 5 | 29 | 2 | 0 | 0 | 0 |

| ours day hue histogram (S-weighted, %) | red 0 | orange 30 | yellow 60 | chartr. 90 | green 120 | spring 150 | cyan 180 | azure 210 | blue 240 | violet 270 | magenta 300 | rose 330 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sh | 8 | 26 | 3 | 0 | 2 | 15 | 13 | 29 | 3 | 0 | 0 | 2 |
| mid | 2 | 53 | 1 | 1 | 0 | 1 | 3 | 37 | 1 | 0 | 0 | 0 |
| hi | 0 | 17 | 0 | 0 | 0 | 4 | 2 | 76 | 0 | 0 | 0 | 0 |

| ref golden hue histogram (S-weighted, %) | red 0 | orange 30 | yellow 60 | chartr. 90 | green 120 | spring 150 | cyan 180 | azure 210 | blue 240 | violet 270 | magenta 300 | rose 330 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sh | 29 | 14 | 0 | 0 | 0 | 0 | 0 | 8 | 12 | 14 | 9 | 12 |
| mid | 21 | 49 | 7 | 2 | 0 | 0 | 1 | 2 | 6 | 2 | 4 | 5 |
| hi | 12 | 77 | 6 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 3 |

| ours golden hue histogram (S-weighted, %) | red 0 | orange 30 | yellow 60 | chartr. 90 | green 120 | spring 150 | cyan 180 | azure 210 | blue 240 | violet 270 | magenta 300 | rose 330 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sh | 8 | 45 | 5 | 14 | 1 | 1 | 1 | 24 | 0 | 0 | 1 | 0 |
| mid | 12 | 80 | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 |
| hi | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

| radial bin r | 0.0-0.1 | 0.1-0.2 | 0.2-0.3 | 0.3-0.4 | 0.4-0.5 | 0.5-0.6 | 0.6-0.7 | 0.7-0.8 | 0.8-0.9 | 0.9-1.0 |
|---|---|---|---|---|---|---|---|---|---|---|
| ref day | 1.00 | 1.00 | 1.00 | 1.02 | 1.01 | 1.00 | 0.97 | 0.95 | 0.90 | 0.86 |
| ref golden | 1.01 | 1.00 | 1.00 | 0.98 | 0.97 | 0.94 | 0.89 | 0.85 | 0.80 | 0.75 |
| ref night | 1.06 | 1.00 | 0.94 | 0.86 | 0.79 | 0.70 | 0.62 | 0.55 | 0.51 | 0.46 |
| ref interior | 1.03 | 1.00 | 0.97 | 0.94 | 0.90 | 0.85 | 0.80 | 0.77 | 0.71 | 0.67 |
| ref all (D+G+N+I) | 1.02 | 1.00 | 0.98 | 0.96 | 0.94 | 0.89 | 0.84 | 0.81 | 0.76 | 0.72 |
| ours day | 0.86 | 1.01 | 1.11 | 1.18 | 1.26 | 1.35 | 1.35 | 1.39 | 1.38 | 1.46 |
| ours golden | 1.03 | 1.00 | 1.02 | 1.04 | 1.06 | 1.24 | 1.29 | 1.39 | 1.47 | 1.43 |

### 2b. Per-video consistency (day frames)

Every video agrees on the direction:

- warm-rose dark zone, with a* positive in all 13 videos;
- lifted, warm black point;
- near-white tops, with p99 ≥ 0.94.

The size varies: median Y' runs 0.38-0.68, non-ink p5 0.09-0.38, and lit C* p50 18-53.

| video | D | G | N | I | X | day Y' p50 | day non-ink Y' p5 | day Y' p99 | day C*lit p50 / p90 | day colourf. | day corner/centre | day dark-zone a*/b* | day black pt RGB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01 | 54 | 0 | 56 | 19 | 1 | 0.39 | 0.09 | 1.00 | 53 / 77 | 99 | 0.65 | +13 / -2 | 16,4,9 |
| 02 | 64 | 11 | 0 | 50 | 4 | 0.51 | 0.27 | 0.96 | 37 / 53 | 77 | 0.77 | +8 / -4 | 26,13,19 |
| 03 | 69 | 5 | 20 | 5 | 32 | 0.59 | 0.23 | 0.95 | 26 / 64 | 67 | 0.93 | +8 / -0 | 25,14,18 |
| 04 | 63 | 11 | 10 | 26 | 3 | 0.51 | 0.19 | 0.95 | 32 / 59 | 86 | 0.90 | +13 / -6 | 38,24,38 |
| 05 | 22 | 0 | 90 | 33 | 11 | 0.65 | 0.29 | 0.94 | 33 / 52 | 88 | 0.88 | +10 / -9 | 37,18,10 |
| 06 | 0 | 0 | 0 | 87 | 40 | - | - | - | - | - | - | - | - |
| 07 | 12 | 31 | 46 | 23 | 7 | 0.38 | 0.21 | 0.98 | 49 / 75 | 100 | 0.98 | +24 / +6 | 18,10,19 |
| 08 | 0 | 4 | 12 | 89 | 11 | - | - | - | - | - | - | - | - |
| 09 | 0 | 0 | 6 | 112 | 3 | - | - | - | - | - | - | - | - |
| 10 | 12 | 0 | 24 | 73 | 8 | 0.61 | 0.25 | 0.96 | 35 / 73 | 91 | 0.90 | +10 / -0 | 58,32,28 |
| 11 | 14 | 30 | 26 | 60 | 0 | 0.68 | 0.29 | 0.97 | 18 / 36 | 58 | 0.83 | +23 / +5 | 49,29,34 |
| 12 | 78 | 33 | 0 | 5 | 11 | 0.57 | 0.27 | 0.95 | 32 / 43 | 87 | 0.99 | +9 / +1 | 34,20,20 |
| 13 | 63 | 4 | 3 | 0 | 12 | 0.48 | 0.22 | 0.98 | 42 / 59 | 93 | 0.84 | +15 / +14 | 44,23,24 |
| 14 | 51 | 3 | 6 | 30 | 0 | 0.65 | 0.35 | 0.98 | 27 / 41 | 69 | 0.79 | +14 / +14 | 52,32,28 |
| 15 | 0 | 0 | 0 | 12 | 57 | - | - | - | - | - | - | - | - |
| 16 | 0 | 0 | 53 | 38 | 0 | - | - | - | - | - | - | - | - |
| 17 | 0 | 0 | 0 | 38 | 24 | - | - | - | - | - | - | - | - |
| 18 | 40 | 6 | 0 | 21 | 13 | 0.56 | 0.19 | 0.99 | 48 / 73 | 90 | 0.96 | +9 / -8 | 31,16,15 |
| 19 | 10 | 24 | 0 | 54 | 7 | 0.66 | 0.38 | 0.96 | 21 / 36 | 67 | 0.81 | +8 / +1 | 48,31,25 |
| 20 | 0 | 0 | 0 | 60 | 19 | - | - | - | - | - | - | - | - |
| **all day** | 552 | 162 | 352 | 835 | 263 | 0.57 | 0.23 | 0.97 | 34 / 55 | 83 | 0.86 | +11 / +0 | 35,19,20 |
Y_p50 per-video day median range 0.38 - 0.68 over 13 videos
A_p5 per-video day median range 0.09 - 0.38 over 13 videos
C_lit_p50 per-video day median range 17.68 - 52.80 over 13 videos
colourfulness per-video day median range 58.31 - 99.51 over 13 videos

### 2c. Per-hue lit colour (pooled pixels; brightest 30 % of the S > 0.25 pixels in each 30° hue bin)

These are the albedo and lighting targets for section 6.

| hue (day) | ref share | ref lit colour (L*, C*) | ours share | ours now (L*, C*) | ours + grade (L*, C*) |
|---|---|---|---|---|---|
| red 0 | 9 % | #e85648 (56, 69) | 3 % | #983c22 (38, 52) | #c55c4f (51, 40) |
| orange 30 | 38 % | #e3b684 (77, 31) | 37 % | #b7906f (62, 23) | #daad89 (73, 24) |
| yellow 60 | 3 % | #d3c677 (80, 44) | 1 % | #6d6b3f (45, 20) | #e4d283 (84, 40) |
| chartreuse 90 | 7 % | #7cbb48 (70, 66) | 1 % | #6fb03a (66, 66) | #80d23e (77, 80) |
| green 120 | 3 % | #58af47 (65, 66) | 1 % | #246014 (36, 50) | #3b9f27 (58, 72) |
| spring 150 | 1 % | #93cdb6 (78, 24) | 6 % | #0e5c2e (34, 39) | #0b8550 (49, 48) |
| cyan 180 | 5 % | #6dc7ce (75, 28) | 7 % | #32938a (55, 31) | #30c3c5 (72, 38) |
| azure 210 | 27 % | #8fc4fa (77, 29) | 42 % | #9abfe9 (76, 25) | #addaff (85, 23) |
| blue 240 | 5 % | #6d76aa (51, 28) | 1 % | #4d5384 (36, 27) | #767aac (53, 27) |
| violet 270 | 1 % | #5d4c72 (36, 24) | 0 % | #543f60 (31, 20) | #261f2b (13, 9) |
| magenta 300 | 1 % | #713e74 (34, 43) | 0 % | - | #2d132c (10, 19) |
| rose 330 | 1 % | #733d56 (34, 25) | 1 % | #5f0622 (19, 40) | #920f38 (32, 53) |

| hue (golden) | ref share | ref lit colour (L*, C*) | ours share | ours now (L*, C*) | ours + grade (L*, C*) |
|---|---|---|---|---|---|
| red 0 | 20 % | #f09a93 (71, 33) | 6 % | #d0a296 (70, 20) | #b06762 (48, 21) |
| orange 30 | 47 % | #ffc590 (83, 37) | 66 % | #d0a377 (70, 28) | #e5b992 (78, 27) |
| yellow 60 | 5 % | #fee792 (92, 41) | 4 % | #536008 (38, 45) | #7f8c37 (56, 46) |
| chartreuse 90 | 1 % | #6e8f35 (55, 51) | 8 % | #3e5405 (33, 43) | #637636 (47, 37) |
| green 120 | 0 % | #628e62 (55, 28) | 1 % | #2e6e1e (41, 49) | #448145 (48, 43) |
| spring 150 | 0 % | #76b197 (68, 26) | 1 % | #09422a (24, 24) | #36784f (45, 37) |
| cyan 180 | 1 % | #36aaae (64, 32) | 0 % | #304849 (29, 10) | #175961 (34, 20) |
| azure 210 | 4 % | #668cbe (58, 37) | 13 % | #283f50 (25, 13) | #475f8e (40, 28) |
| blue 240 | 7 % | #717be8 (54, 56) | 0 % | - | #5a648d (43, 24) |
| violet 270 | 5 % | #8967b1 (49, 48) | 0 % | - | #5a307a (30, 35) |
| magenta 300 | 5 % | #a065a0 (50, 38) | 0 % | #4c1357 (19, 46) | #442645 (20, 22) |
| rose 330 | 6 % | #d588a5 (65, 34) | 0 % | #3e2a34 (20, 13) | #60293e (25, 28) |

### 2d. Lit vs shadow on the same material

Hand-picked patches, Otsu split. Crops: `out/shadow_crops_ref.jpg` and `out/shadow_crops_ours.jpg`.

| frame | lit | shadow | linear lit/shadow |
|---|---|---|---|
| ref 04, day sand | #d2ac81 (L* 73) | #6a6d92 (L* 47, b* −21) | 2.8 |
| ref 18, day pavement | #edd8bf (L* 87) | #7481b8 (L* 55, b* −30) | 3.1 |
| ref 12, day deck | #e1c38d (L* 80) | #5e6474 (L* 42) | 4.4 |
| ref 04, golden sand | #d28d4a (L* 64) | #514d74 (L* 35) | 4.0 |
| ours b_1900, deck | #a76d30 (L* 51) | #452512 (L* 19, b* +19, brown) | 7.5 |
| ours b_100 | #b17332 (L* 54) | #5f4116 (L* 30) | 3.4 |

The reference shadows are lighter than ours and blue-violet. Their B channel is often higher than the lit side's: lit B 129 against shadow B 146. That cannot come from a darker version of one albedo, so it is a painted shadow colour.

Sky, top 10 % / 10-20 % / 20-30 % of rows:

| | top 10 % | 10-20 % | 20-30 % |
|---|---|---|---|
| ref day | #5997e2 (S .61) | #70adf1 | #82b8f5 |
| ours day | #8db7e7 (S .39) | #95bce8 | #9dc1e9 |

- Ref golden: the top is violet, #937b80 (IQR #61426f to #da97a1); rows 20-40 % are #d99d83 peach.
- Ours golden: the top is #b6919e to #d2a294, pink-mauve.

## 3. Side-by-sides and sheets

Each side-by-side is three panels: ours now | ours + fitted grade | reference frame with similar content.

- Day: `out/side_by_side/sbs_c_140.jpg`, `sbs_b_470.jpg`, `sbs_c_1745.jpg`, `sbs_b_1180.jpg`, `sbs_c_1075.jpg`.
- Golden: `out/side_by_side/sbs_c_1340.jpg`, `sbs_c_1450.jpg`, `sbs_c_1650.jpg`, `sbs_b_1500.jpg`.
- All 39 stills, before on top and graded below: `out/graded_overview.jpg`. Full-size graded PNGs are in `out/graded/`.
- Tone curves and Y' CDFs (ref, ours now, ours graded): `out/curves_cdf.png`.
- Clusters: `out/clusters_overview.jpg`, `out/clusters/`.

What the side-by-sides show:

- **Day.** The grade reads clearly better: brighter, a punchy blue sky and water, warmer deck, near-whites, and a light vignette.
- **Golden.** It gets brighter and loses the orange-soup cast, but it turns lilac and slightly washed. The reference golden keeps saturated reds and oranges under a violet sky, and grading cannot add those hues (section 6).

## 4. The fitted grade

The fit is `scripts/fit2.py`, staged and regularised. The model works on sRGB-encoded values and is identical in numpy (`scripts/grade.py`) and GLSL. Steps, in order:

1. **Tone curve.** One RGB curve, a monotone cubic Hermite (Fritsch-Carlson) through 7 knots at x = 0, .1, .25, .5, .75, .9, 1.
   - It is fitted to the non-ink Y' quantiles of the matching reference cluster.
   - Constraints: smoothness penalty, slope ≥ 0.35, y(1) = 1, black point Y' ≈ 0.035.
2. **Saturation around Y'.** Separate amounts for shadows, mids and highlights.
   - Masks: wS = 1 − smoothstep(0, .55, Y'), wH = smoothstep(.45, 1, Y'), wM = rest.
   - Fitted to zone chroma, lit chroma, HSV S and colourfulness, bounded to 0.6-1.6.
3. **Three-way tint.** A zero-luma BT.709 Cb/Cr offset per zone.
   - Fitted to the a*/b* of near-neutral pixels (C* < 20), the dark-zone colour and the per-frame black point.
   - Penalties: chroma preservation, L2, and a cap of 28/255 per channel.
4. **Vignette.** × (1 − k·smoothstep(r0, 1, r)), fitted to the reference cluster mean images after content normalisation.
   - Measured: D k = 0.06, r0 = 0.50; G k = 0.11, r0 = 0.39.
   - Used slightly stronger, because our sky brightens the corners.

| | DAY (fit to ref D) | GOLDEN (fit to ref G) |
|---|---|---|
| curve y at x = 0, .1, .25, .5, .75, .9, 1 | 0.0345, 0.1828, 0.3812, 0.6605, 0.8814, 0.9631, 1 | 0.0311, 0.1877, 0.4017, 0.6754, 0.8750, 0.9582, 1 |
| curve tangents | 1.483, 1.404, 1.220, 0.987, 0.661, 0.435, 0.369 | 1.567, 1.498, 1.253, 0.924, 0.645, 0.472, 0.418 |
| saturation sh / mid / hi | 0.983 / 1.273 / 1.457 | 0.832 / 0.880 / 1.706 |
| shadow tint (Cb, Cr) | (−0.0291, +0.0411): hue 20° warm red, RGB (+16.5, −3.5, −13.8)/255 | (+0.0528, +0.0004): hue 246° blue-violet, RGB (+0.2, −2.6, +25.0)/255 |
| mid tint (Cb, Cr) | (+0.0376, −0.0104): hue 230° cool, RGB (−4.2, −0.6, +17.8)/255 | (+0.0583, −0.0003): hue 245°, RGB (−0.1, −2.7, +27.6)/255 |
| highlight tint (Cb, Cr) | (+0.0144, −0.0047): RGB (−1.9, −0.1, +6.8)/255 | 0 (see note) |
| vignette k, r0 | 0.10, 0.45 | 0.16, 0.40 |

Reading the presets:

- **Day.** Lift blacks warm, and brighten the mids by about +0.2 at 0.25-0.5. Roll off the top. Boost mid and highlight saturation, cool the yellow mids, and add a light vignette.
- **Golden.** Brighten hard. Pull saturation down in shadows and mids, where our orange is over-saturated. Cancel the orange cast with blue-violet in the shadows and mids, so they move from brown to violet. Use a stronger vignette.

Golden highlight tint: the fit wanted a violet highlight tint, but it was driven by only 754 neutral highlight pixels and moved the highlight mean away from the reference's orange. It was therefore set to 0.

Golden is the weaker fit. The golden look depends on hue content our golden scenes do not have. Use `amount` 0.8 for golden.

Stability: a first run with neutral-only tint targets reproduced the same day preset to within 0.01 (`data/grade_params_v1_neutral_only.json`). It made golden explode to a +71/255 magenta shadow tint, which is why the tint stage got its chroma, black-point and cap terms. Logs: `data/fit2_v2.log`. Presets: `data/grade_params.json`.

## 5. Implementation recipe (our stack)

**A. New file `src/videos/bridge/grade.ts`.**

- Copy `references/grade/GradeEffect.ts` *(lost)* verbatim. It needs postprocessing 6.37.2 and three 0.175.
- It contains the GLSL `mainImage` with the uniforms `gradeKy[7]`, `gradeKm[7]`, `gradeSat`, `gradeTintS/M/H`, `gradeVig` and `gradeAmount`. It also has the `GradeEffect` class with `set(p, q?, t)` for blending presets and an `amount` dial, plus the `GRADE_DAY` / `GRADE_GOLDEN` constants from the table above.
- The core of the shader:

```glsl
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 src = gradeEncode(inputColor.rgb);                 // linear (after tone mapping) -> sRGB
  vec3 c = vec3(gradeCurve(src.r), gradeCurve(src.g), gradeCurve(src.b));
  const vec3 W = vec3(0.2126, 0.7152, 0.0722);
  float y = dot(c, W);
  float wS = 1.0 - smoothstep(0.0, 0.55, y), wH = smoothstep(0.45, 1.0, y), wM = 1.0 - wS - wH;
  float s = gradeSat.y + (gradeSat.x - gradeSat.y) * wS + (gradeSat.z - gradeSat.y) * wH;
  c = vec3(y) + s * (c - vec3(y));
  c += wS * gradeTintS + wM * gradeTintM + wH * gradeTintH;
  float r = length(uv * 2.0 - 1.0) * 0.70710678;          // 1 at the corners (same as the numpy fit)
  c *= 1.0 - gradeVig.x * smoothstep(gradeVig.y, 1.0, r);
  c = clamp(c, 0.0, 1.0);
  outputColor = vec4(gradeDecode(mix(src, c, gradeAmount)), inputColor.a);
}
```

**B. `Bridge.tsx`, inside `Inner`.** Put the grade last, after `fx.tone`, and choose the preset from the shot's `light`:

```tsx
import { GradeEffect, GRADE_DAY, GRADE_GOLDEN } from "./grade";
import { SHOTS } from "./story";
// in the fx useMemo:
  grade: new GradeEffect(GRADE_DAY, 1.0),
// in <EffectComposer>, AFTER <primitive object={fx.tone} dispose={null} />:
  <primitive object={fx.grade} dispose={null} />
// every render (the "base"/"over" Inner instances change shot id over time):
const light = (SHOTS.find((s) => s.id === id) ?? SHOTS[0]).light;
fx.grade.set(light === "golden" ? GRADE_GOLDEN : GRADE_DAY);
fx.grade.amount = light === "golden" ? 0.8 : 1.0;
```

The grade is display-referred and expects tone-mapped input in 0..1, so it must come after `ToneMappingEffect(NEUTRAL)`. Bloom stays before tone mapping, as now.

**C. Re-fit after the lighting and albedo work lands.** The grade was fitted to today's stills, so once renders get brighter or more colourful it will over-correct. Either:

- lower `amount` (0.5-0.7); or
- re-fit in about 5 minutes. Put the new stills in a folder and point `SRC` in `scripts/run_ours.py` and `scripts/validate.py` at it. Then run `run_ours.py` → `samples.py` → `fit2.py day golden` → `emit_ts.py` → `validate.py data/grade_params.json`.

**D. Cheap source-side wins.** These reduce how hard the grade has to work.

- `lights.ts` day sky: `hor: "#c4e0f7"` → `"#8fc0f2"`.
- `world.ts` sky shader: change the exponent `pow(h, 0.55)` → `pow(h, 0.4)`. The frame top is only about 20° above the horizon, so today the pale horizon colour dominates and the sky top reads #8db7e7 instead of #5997e2.
- `lights.ts` golden sky: `top: "#5a66b8"` → `"#6a4f8c"` (violet) and `hor: "#ffc48c"` → `"#f7a27e"` (peach).
- These are untested starting points (no renders allowed in this pass). Check the final frame against the sky targets in 2d.

## 6. What a grade cannot fix: targets for the lighting and texture work

Measure these on the final graded frame. The reference numbers are final-frame values.

1. **Cast shadows.** Ours are brown and near-black: L* 19-30, b* +19, lit/shadow ratio up to 7.5:1.
   - Target: a sunlit/shadow linear ratio of 2.8-4.4:1 on the same material, median about 3.5:1 day and 4:1 golden.
   - Shadow L* 42-55 day, about 35 golden, blue-violet with b* −20 to −30. Examples: #6a6d92, #7481b8, #5e6474; golden #514d74.
   - A grade cannot separate shadow from lit at equal luma. Do it in the material: a shadow-tint term added where sun visibility is below 1, plus a blue-violet hemisphere ground/sky. For example, in `onBeforeCompile`: `outgoingLight = mix(outgoingLight, outgoingLight * 0.55 + vec3(0.20, 0.21, 0.36) * 0.35, 1.0 - sunVis)`.
2. **Albedo chroma and lightness** (table 2c).
   - Even after the grade, our lit reds are #c55c4f (L* 51, C* 40) against #e85648 (L* 56, C* 69), and our greens are dark spring green.
   - Paint targets for lit day surfaces:
     - red #e85648
     - orange/wood #e3b684 (L* 77)
     - yellow #d3c677
     - green #7fbc4e / #5ab04c (L* 65-70, C* 64)
     - azure #93c6f9
     - blue #7980b0
   - Lit-surface chroma targets: C* p50 ≥ 32 and p90 ≥ 55 (graded day: 26 / 53).
3. **Large black areas** (shakos, coats, chains, thick outlines).
   - Ours have non-ink p5 = 0.026, and 0.071 even after the grade; the reference is 0.234.
   - Dark materials must be coloured darks at L* 16-22, not black: navy #262c51, aubergine #2e2439, plum #3d2530, oxblood #4d2725.
   - Ink should be about 2-2.6 % of pixels (ours is 4.8 %), as thin lines with warm near-black cores of about (35,19,20).
4. **Missing hue families in golden.**
   - The reference golden is about 20 % red/rose (#f09a93, #d588a5) and about 17 % blue/violet/magenta (#717be8, #8967b1, #a065a0). Ours is 66 % orange, with almost no violet or blue.
   - The grade only shifts the cast. Golden needs violet sky and shadow fill (`ground: "#4f3f84"` is right; make the shadow term violet) and red/rose accents in the set dressing.
5. **Flat, emissive-looking characters.** cast.ts uses emissive ≈ 0.36, which flattens their tone range, so no curve can create real form shading on them. Lower emissive to ≤ 0.12 and let the sun and hemisphere shade them (the lighting report owns this).

## 7. Top 5 changes, ranked by visual impact

1. **Add `GradeEffect` after tone mapping**, with the day/golden presets per shot (section 5 A-B).
   - Day: median Y' goes .436 → .577 (ref .571), p99 .78 → .89, colourfulness 66 → 86 (ref 83), lit C* p90 37 → 53 (ref 55).
   - Day: vignette and the warm lifted black point come for free.
2. **Recolour cast shadows in the material:** lighter, blue-violet, lit/shadow ratio about 3.5:1, shadow L* 42-55 (6.1).
3. **Replace black materials with coloured darks** (L* 16-22, hex above) and thin the ink to 2-2.6 %. This removes our biggest remaining tonal gap: non-ink p5 0.07 against 0.23.
4. **Raise albedo chroma and lightness** to the per-hue targets (red #e85648, green #7fbc4e, wood #e3b684), and saturate the day sky toward #5997e2 at the top (6.2, 5D).
5. **Golden-specific:** violet sky top #6a4f8c with peach horizon, violet shadow fill and red/rose accents. Then re-fit the grade (5C) so golden stops needing the strong blue tint.


---
## FILE: references/reports/gravebell_lessons.md

# Grave Bell deconstruction — the craft laws we were missing (studied 2026-11-05)

Source: a walkthrough of how that episode was built + verification against our own 119 frames of it
(`references/frames/What the Grave Bell Really Meant*`). Method only — never the content.
Every item: HOW he does it / WHY it works / HOW WE do it / CREATIVITY GAP.

## 1. FACES CHANGE ON THE WORD  ← our biggest gap
HOW: ~49 expressions; the face swaps exactly on the word that earns it ("the wind" = smug lids /
"faster," = alarm / "dead." = flat grin / "she knows" = stillness). Verified frame by frame against
the burned-in captions.
WHY: the viewer reads feeling in a split second; the face is the second narrator. It is also what
makes a second watch pay (the wife already knows before the words say so).
WE: we have word timings (words.json) and ~35 expressions, but our acting plan is BEAT-level. New
required artifact per episode: an **EXPRESSION TRACK** — a word→(character, expression) map built
from words.json, so every swap is authored on a word, not a beat. Reaction lands 0-3 f before onset.
GAP: our two-speed law (1-frame swaps for reactions, 15-25 f arcs for feelings) is richer than his
on/off swaps — keep the word-locking, add arcs between the locked keys.

## 2. MOUTHS MOVE WITH THE VOICE
HOW: whenever the narration quotes a character, that character's mouth animates through the line.
WHY: it ties the picture to the voice continuously, not only at beats; silence looks dead.
WE: EP01 has two quoted lines ("I paid for a railroad — you built me a xylophone!", "wait for
summer"). Both MUST be mouth-animated across their word spans; a mouth channel driven by syllable
timing from words.json.
GAP: our characters can also "speak" with the body (the investor's trolley plinking under him).

## 3. SOUND LANDS ON ITS WORD, AND HAS A SIGNATURE RHYTHM
HOW: the bell rings on the word "rings"; its pattern is fixed and plot-bearing — three short, one
long — so the audience learns to read it.
WHY: a sound with a pattern becomes information, not texture; the payoff is recognition.
WE: our click is the same device. The click must hit on the word "click"; the rail heave on "snake";
the card slide on "card". The click pattern is our signature: an even 30-foot tick that spaces out
and quiets as the gaps close, then returns in October — the rhythm IS the thermometer.
GAP: his pattern is a code between two people; ours is a physical measurement the audience can hear
changing — a rhythm that tells the temperature.

## 4. SHOTS, NOT PANELS (11 shots → 33 framings)
HOW: inside one shot the camera flies through the set from framing to framing; it only CUTS when the
story jumps to a new place.
WHY: travel is the edit; it keeps the world continuous and the energy up (matches our measured
11.4 dissolves/min vs 0.6 cuts/min).
WE: our 15 beats are currently 15 separate framings. Regroup them into ~5-6 continuous SHOTS that
travel between framings, with hard cuts only at location jumps (flats → town → mine).
GAP: our object-carry dissolves can make even the location jumps feel travelled.

## 5. COLOUR TELLS YOU WHERE YOU ARE  (verified on the contact sheet)
HOW: each location owns a colour — amber-earth underground, blue-violet night street, candle-amber
bedroom, dark violet front room with a hot window, green daylight flashback, teal-pink sunrise.
WHY: one glance places the viewer; no establishing shot needed.
WE: we have TIME states (spring/august/october). Add PLACE identity on top: flats = ochre + hard blue
sky · mine = purple rock + orange ore scar · town = oxide red + cream. Each cut must land in a
different colour family from the one before it.
GAP: our story is a temperature story — place colour stays fixed while the heat state slides across
all three, so colour carries place AND season at once.

## 6. ONE SPOT-FROM-ACROSS-THE-ROOM DETAIL PER CHARACTER
HOW: nightcap + lantern (neighbour) · specs + white shirt (doctor) · teal dress + bun (wife) ·
orange hair (husband). Four named characters, no more.
WHY: each new face costs the viewer a second of "who is that".
WE: already our role-icon law. Count discipline is the new part: EP01 has 4 named + 2 crew types —
at the limit. Pip is the weakest (his gag was already cut); he is the trim candidate.

## 7. COMPOSITION WE DO NOT HAVE: THE CUTAWAY — *conditional, not automatic*
HOW: the grave is drawn in cross-section — coffin below the ground line, bell posts above, in ONE
frame; the mechanism and the reaction share the shot.
WHY: it works because the drama is genuinely HIDDEN — the audience cannot otherwise see the man and
the bell at the same time. The section is the only way to hold cause and effect in one frame.
WE: add CUTAWAY to the catalogue **with a trigger condition** (CB, 2026-11-05: "adapt the cutaway
only if it makes sense and matches the story"). Use it ONLY when the mechanism is concealed behind a
surface the camera cannot cross — underground, inside a machine or body, behind a wall, underwater.
**EP01 VERDICT: NOT USED.** Our mechanism (a gap closing between two rails) is fully visible from
above at macro; nothing is hidden, so a section through the ballast would add geology, not story.
The card refusing to enter already shows cause and effect in one frame.
GAP (for the episode that earns it): animate the section — the state travelling across the cut —
instead of holding it static.

## 7b. THE GENERAL LAW THIS PROVED
Every device adopted from the reference needs a **trigger condition** written beside it: the story
situation that earns it. A device used because the reference used it is decoration, and decoration
is the generic failure the anti-generic law exists to stop. When an episode has no beat that meets
the trigger, the device is not used that episode — and that is a pass, not a gap.

## 8. THE SOUND-OFF TEST  (adopt as a gate)
HOW: watch once with sound, once muted; with sound off every face must still tell the story. The
shot that fails is the first one to fix.
WE: new QA gate before any CB review, beside the measured checks (saturation, head size).
Also his check "is anything blocking the face the shot is about?" → added to render QA.

## 9. SCRIPT SHAPE (confirms ours)
Setup in one line · the turn (what is really going on) · the twist just before the end · ~60 s with
no idle second · the strangest picture in the first 2 seconds · every line must name a picture, or
the line gets rewritten · the twist must not be guessable at halfway.
EP01 check: hook = a man putting a playing card into a railroad ✓ strange · turn = "wait for summer"
· twist at 83 % ✓ · 63.9 s ✓ · every line boarded ✓.


---
## FILE: references/reports/lighting.md

# Lighting: reference vs ours

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). Re-derived: heads V 0.955 (confirmed .97), side gradient |lr| **0.055** (report .14, about 2.5x too strong), top brighter tb −0.05; day sky and grade rows (confirmed). **Carried, not re-derived:** same-surface shadow ratios, key directions, glows, contact.
> The working folders this report cites (`references/lighting/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


This is a private study. Numbers come from 67 reference study frames (20 videos, 720x1280, captions masked), 539
frames taken every 2 s for the grade stats, and 36 of our stills (540x960, scaled to 720-wide equivalents where pixel
widths are quoted). Scripts, CSVs and crops are in `references/lighting/` *(lost)*. No stills were rendered and
nothing under `your Remotion project` was edited. The recipe values are starting points: they come from a numerical model of our
render path (`scripts/model.py`), and the calibration loop in 9.8 tunes them on the first real render.

## 0. The gap in one table

| What | Reference (measured) | Ours (measured) | Gap |
|---|---|---|---|
| Day shadow on the same surface, shade/lit | Y **0.49-0.52** on wood (0.37-0.65 overall). Per channel R .54-.56, G .46-.50, B .47-.50: slightly redder and **more** saturated (sat +.02-.13) | Y **0.25-0.38**. Deck B ratio .11-.18 (muddy orange). Paving goes grey (sat .17 → .07, hue 40° → 176°) | Our shadows are ~2x too dark, lose their colour and turn grey/blue |
| Sunset shadow, shade/lit | Y **0.15-0.27**. Per channel R .08-.15, G .16-.30, **B 1.35-3.04**: violet-blue shadow on orange ground (#db9044 → #5b5173). Not possible with additive light, so it is a stylised shadow colour | Golden ground is V .30-.47, sat .74-.95 dark olive/brown everywhere, with no light/shadow pattern. Model: ground shade/lit ≈ (.55, .64, .81) | We have no golden shadows at all |
| Key direction vs camera | Day: 6/20 frames side-back from screen right (az ~50-70°), 7 frontal-soft (facade shots), 2 top. Sunset: **10/15 backlit** (sun ahead, az 0-40°, el ~3-15°), long shadows toward the camera | 29 of 41 camera keys **front-lit** (sun 116-163° from the view axis), 9 side, 3 back. All 6 golden keys 114-156°: **no backlight** | Flat front light by day; golden is lit from behind the camera |
| In-focus shadow edges (10-90 %, px @720) | 3-12 px (d03 sun patch 7-12, blobs 3-12). Foreground shadows look 16-124 px soft only because of **DOF** | 3-10 px | Same range. Edge softness is not a lighting gap; DOF is (depth.md) |
| Contact / AO | No SSAO-like darkening. Contact = ink line + cast/blob shadow. Small props get a short ramp (bowl: 25 % darker, gone in 8 px) | None | Nothing to add except blobs under characters |
| Character ground shadow | Day: soft **blob** offset away from the sun, Y ratio .52-.74, edge 3-12 px. Sunset: long soft figure shadows | Hard full-silhouette shadows of the cards (rifles, legs) in every light | Need blobs (day) and soft long shadows (golden) |
| Heads | V **.97** (.86-1.0) in every light; sat .03 day → .23 sunset → .21 night (tinted by the scene); side gradient \|lr\| **.14** (.05-.36) toward the key; top brighter (tb −.11); rim 1.03 (none) | V .82 (.65-.92). Shade heads grey #ae9786 (V .68). Golden heads #bd7c48 / #a46d41 (sat .61-.62, V .64-.74). Gradient .008 (flat) | Ours go grey in shade and orange-dark at golden, and are flat |
| Sky in frame (day top) | #238bf4 / #0a6beb / #377ff1 / #5ca3e0 (sat .59-.96) over a pale horizon (#b5d9fb-#f1e3d4) | #8bb5e6 top, #9abfe9 low (sat .34-.40, no gradient) | Washed out. Fix in depth.md 6.5 |
| Grade (day) | L* p2 15.5, p98 95.3, vivid .28, dark hue 39° C 12 (warm darks) | L* p2 1.2, p98 79.6, vivid .05, dark C 4 (grey darks) | Darks crushed and grey, highlights dull |
| Specular | Only on metal: copper pot (d01), cannon (d12), armour (d15), iron ball (d20) | none (all Lambert) | Iron and steel could get one highlight |

## 1. Method (short)

- **Same-surface pairs.**
  - Lit and shade patches are taken on one material: hand boxes (M, P rows) or an Otsu 2-cluster split of log-luminance inside a region (R, Q rows).
  - Values are averaged in linear light. Ratios are per channel, linear.
  - Scripts: `scripts/run_pairs.py`, `scripts/run_auto.py`. Checks: `crops/pairs_check.jpg`, `crops/pairs_auto_check.jpg`.
- **Edges.**
  - A logistic fit (soft-L1) across a shadow edge; 10-90 % width = 4.394·σ.
  - Script: `scripts/edges.py`, plus the extra fits in section 4. Check: `crops/edges_check.jpg`.
- **Heads.**
  - Pale round blobs inside a dark ring (`scripts/heads.py`, `scripts/heads_ours.py`).
  - 30 reference heads were checked by eye; the false hits (hats, sails, snow, paper) were dropped.
  - A plane fit of linear luminance gives grad_lr and grad_tb: the change across the head in fractions of its mean.
  - Checks: `crops/heads_check_0.jpg`, `crops/heads_ours_check.jpg`.
- **Glows.** Radial median profile around each source (`scripts/glows.py`, `crops/glows_check.jpg`).
- **Grade.** Lab percentiles, plus the hue and chroma of the dark, mid and bright bands (`scripts/grade.py`).
- **Contact / AO.** Profiles from inside an object out across its base (`scripts/contact.py`).
- **Our sun vs camera.** Each camera key in `story.ts` is parsed against `LIGHTS` (`sun_vs_cam.txt`).
- **Model.** `scripts/model.py`: three r175 Lambert + hemisphere + directional, then PBR-Neutral tone map, then sRGB.
  - It reproduces our measured shadows: slab predicted #687175 vs measured #616868; rail-post deck #52391f vs #5a3b12.
  - It is then used to solve the new values.

## 2. Key light: direction and elevation

Estimates read from cast-shadow direction and length and from the lit and dark sides. Az is measured from the view
axis: 0° = sun straight ahead (backlight), 90° = side, 180° = behind the camera. All values are approximate (±15°).

| Frame | Scene | Key (screen) | az | el | Evidence | Shade colour / local lights / haze / spec / rim |
|---|---|---|---|---|---|---|
| d01 | ship deck | right-back | ~60 | ~45 | rail-post shadows fall lower-left | warm wood shade (R02 Y .37); pale blue-grey island haze; big soft highlight on copper pot; no rim |
| d02 | chef on deck | left | ~100 L | ~40 | mast lit left, dark right (M06 Y **.07**, deep form shadow) | – |
| d03 | deck wide | upper-right-back | ~50 | ~50 | sun patches through rigging, crisp 7-12 px | dark warm shade (R01 Y .28); navy sky top |
| d04 | race track | right, slightly back | ~70 | ~40 | horse shadow to lower-left | – |
| d05 | town from above | top | – | ~65 | very short shadows | strong blue haze on hills #94cefe |
| d07 | plaza | front-top, soft | ~150 | ~55 | large soft off-screen shadow | blue-grey stone shade |
| d08 | grass + crowd | soft front | ~160 | ~60 | almost no cast shadows | – |
| d09 | western street | right | ~95 | ~60 | left-hand facades lit; small blob under figure | pale horizon #b5d9fb; DOF |
| d10 | cowboy close | right-front | ~120 | ~55 | facades lit from the right | – |
| d12 | deck + cannon | right-back | ~60 | ~50 | carriage shadow lower-left | warm shade (R03 Y .49); lavender cliffs #a7a3af; cannon highlight |
| d13 | deck characters | right | ~70 | ~55 | blob offset left of the feet | warm (R04 Y .52) |
| d14 | chest | right | ~70 | ~50 | chest shadow to the left | warm (R05 Y .49) |
| d15 | market knight | front-top, soft | ~160 | ~60 | canopy shadow only | armour highlights |
| d16 | field king | flat | – | – | almost none | pale horizon #e5e7f2 |
| d17 | steel grating | front-top | ~150 | ~60 | soft shadows behind figures | bluish shade on grey metal (M02 B .81) |
| d18 | house door | front | ~170 | ~50 | evenly lit facade | – |
| d19 | castle gate | front-top | ~160 | ~60 | even facade | small wall torches |
| d20 | fort grass | high | – | ~65 | round blob under soldier | green shade (R06 Y .65); black ball highlight |
| s01 | western riders | **ahead, in frame** | ~5 | ~8 | long shadows toward camera | violet (M01 B x2.95); dust haze; bloom, no rim lines |
| s02 | western street | ahead | ~10 | ~8 | long shadows toward camera | violet (R07 B x3.0); orange haze |
| s03 | fallen | ahead-right | ~20 | ~10 | long shadows | violet (R08 B x2.8) |
| s04 | two characters | ahead | ~10 | ~10 | long figure shadows on sand | violet (R09 B x1.35); blue-violet blurred facade |
| s05 | hill | ahead-left (behind castle) | ~20 | ~15 | backlit jar, lavender shade side | fire + lantern; pink haze #db9594 |
| s06 | palace | left, at frame edge | ~40 | ~15 | backlit | lantern; peach haze #d1a57c |
| s07 | deck | behind characters | ~10 | ~10 | characters flat-lit, glowing fuse | purple sky |
| s09 | road | **ahead, at horizon** | 0 | ~3 | long shadows toward camera | sun glow core 90 px, r50 188 px |
| s11 | interior window | ahead (window behind figure) | ~10 | low | figure shadow on floor toward camera | warm-neutral (M05 Y .51) |
| s13 | dawn street | ahead (sun top, ring halo) | ~10 | ~25 | shadow toward camera | heavy orange haze |
| s15 | field haze | front-ish, soft | – | ~30 | crate shadow (DOF-soft) | brown-violet (R10 B .66) |
| n02 | night town | blue ambient | – | – | – | warm windows, street lamps (G01/G02) |
| n04 | night western | warm lamp right | – | – | boot shadow purple | shade (R11) (.47, .51, **.91**) |
| n06 | lanterns on snow | warm lanterns + door | – | – | – | glow G04 |
| n07 | moonlit field | moon top-left | – | – | – | violet ambient, moon glow G05 |
| n08 | castle wall | moon top + torch | – | – | – | head tinted lavender #b1ace7 |
| n09 | blacksmith | foggy moon behind | – | – | – | violet fog #877aea, warm windows |
| i02 | room | sun shaft from window left | – | – | dusty, soft (E09 48 px) | shade (M03) orange-warmer than the pale shaft |
| i08 | moonlit room | window | – | – | **window light pattern crosses the face** | characters receive light patterns |
| i10 | office | sun patch on wall | – | – | yellow patch on green wall (M04 B **x4.85**) | light patch = colour replacement |
| i11 | wall sconce | warm lamp top-left | – | – | – | glow G10 |
| i15/i16 | bare bulb | overhead | – | – | pool of light | glow G11/G12 |

**Ours.** The current `LIGHTS.day.sun` is (−0.45, 0.8, −0.4) at el 53°. Against our cameras (`sun_vs_cam.txt`):

| Class | Our camera keys (41) |
|---|---|
| Front, sun behind camera (>115°) | **29** (shots 1-3, 5-8, 10, 14, 15) |
| Side (87-115°) | 9 |
| Back (<60°) | 3 (shot 4 only) |
| Golden keys (shots 11-13) | 114-156° (none backlit) |

The sun is on screen right in 38 of the 41 keys (the exceptions are the three golden keys of shots 11-12).

## 3. Shadow colour on the same surface

Ratios are shade/lit per channel, in linear light.

| ID | Frame | Surface | Lit | Shade | R | G | B | Y | Hue lit → shade | Sat lit → shade |
|---|---|---|---|---|---|---|---|---|---|---|
| R02 | d01 | deck, rail shadow (day) | #e8b471 | #9f6f39 | .43 | .34 | .25 | .37 | 34 → 31 | .51 → .64 |
| R03 | d12 | deck, carriage shadow | #c08e5d | #936240 | .55 | .46 | .47 | .49 | 30 → 25 | .52 → .56 |
| R04 | d13 | deck, blob under character | #cb9563 | #9c6c46 | .56 | .50 | .48 | .52 | 29 → 27 | .51 → .55 |
| R05 | d14 | deck, chest shadow | #d19c65 | #9f6d48 | .54 | .46 | .50 | .49 | 31 → 26 | .52 → .54 |
| R01 | d03 | deck under sails (deep) | #d6933d | #785221 | .28 | .29 | .32 | .28 | 34 → 34 | .71 → .72 |
| R06 | d20 | grass, soldier blob | #6ca937 | #518c27 | .55 | .66 | .53 | .65 | 92 → 95 | .67 → .72 |
| M02 | d17 | steel grating | #444a54 | #32384c | .56 | .58 | .81 | .60 | 217 → 226 | .19 → .34 |
| M06 | d02 | mast, lit vs turned-away side (form) | #de9c41 | #3e2b1d | .07 | .07 | .24 | .07 | 35 → 25 | .71 → .53 |
| M01 | s01 | sand, long shadow (sunset) | #db9044 | #5b5173 | .15 | .30 | **2.95** | .27 | 30 → 258 | .69 → .29 |
| R07 | s02 | sand, long shadow | #da9043 | #524e73 | .12 | .27 | **3.04** | .24 | 30 → 247 | .69 → .32 |
| R08 | s03 | sand, long shadow | #df9545 | #524e72 | .11 | .25 | **2.82** | .22 | 31 → 246 | .69 → .32 |
| R09 | s04 | sand, figures' shadow | #bc7d52 | #38325f | .08 | .16 | **1.35** | .15 | 25 → 248 | .56 → .47 |
| R10 | s15 | dirt path, crate (hazy) | #bd874a | #6e4e3c | .31 | .32 | .66 | .32 | 32 → 22 | .61 → .46 |
| M05 | s11 | cream floor, figure (sunset interior) | #dfc5a8 | #ab8e81 | .55 | .49 | .56 | .51 | 31 → 20 | .25 → .25 |
| M03 | i02 | floor, sun shaft vs room | #fdf6cc | #cda479 | .62 | .40 | .32 | .45 | 52 → 30 | .19 → .41 |
| M04 | i10 | green wall, sun patch vs wall | #d6c33b | #76b27f | .27 | .82 | **4.85** | .69 | 53 → 129 | .73 → .34 |
| R11 | n04 | night sand under warm lamp | #a77065 | #765161 | .47 | .51 | .91 | .51 | 9 → 334 | .39 → .31 |
| **Q01** | **b_1900** | **our deck, rail posts (day)** | #a67041 | #5a3b12 | .27 | .27 | .11 | .27 | 28 → 34 | .61 → .80 |
| **Q02** | **b_100** | **our deck, soldier band (day)** | #b37736 | #794913 | .42 | .36 | .18 | .38 | 31 → 32 | .70 → .84 |
| **P01** | **b_1810** | **our paving, sign shadow (day)** | #ccc0a9 | #616868 | .20 | .26 | .35 | .25 | 40 → 176 | .17 → .07 |
| **P02** | **b_2010** | **our river, bridge shadow** | #3f7db7 | #0f4b87 | .09 | .34 | .51 | .36 | 209 → 210 | .65 → .89 |

**Why ours look like this** (model check).
- Our shade is hemisphere + fill only: physically (0.28, 0.36, 0.50) of the lit value.
- The PBR-Neutral toe then subtracts `x − 6.25x²` from every channel whose minimum is below 0.08. That crushes the small blue channel of warm shadows (deck B ratio .11-.18) and greys out the stone.
- In golden, the 14.5° sun adds little to horizontal ground, so the ground is shade-level everywhere.

**Rule taken from the reference.**
- **Day.** Shadow = about 0.5 × lit, keeping the surface's own hue with a little more saturation (warm on wood, green on grass, bluish only on grey metal).
- **Sunset.** Shadow = a violet-blue replacement colour (blue up to 3x the lit blue).
- **Interiors.** Light patches are colour replacements too (yellow patch on a green wall).
- Ratios like these need a shader that mixes a lit colour and a shadow colour. Light intensities alone cannot produce them.

## 4. Shadow edges, contact and AO

**Penumbra, 10-90 % width in px @720.**

| ID | Frame | Edge | Width | In focus? |
|---|---|---|---|---|
| new | d03 | sun patch through rigging, top / right edge | **7.1 / 12.5** | yes |
| E05 | d13 | blob under character | **9.2** | yes |
| E06 / new | d20 | soldier blob (side / lower edge) | **11.5 / 2.8** | yes |
| new | d14 | chest shadow, side edge | **5.0** | yes |
| E01-E03 | s01-s03 | long sunset shadows, near the bottom of frame | 15.8 / 20.2 / 57.4 | no, foreground DOF |
| E10 | s15 | crate shadow, foreground | 39.0 | no, DOF |
| E11 | s11 | figure shadow on floor strip | 69.2 | no, DOF |
| E12 | s04 | figures' shadow on sand | 123.8 | no, DOF |
| E09 | i02 | sun-shaft edge (dusty air) | 48.1 | volumetric |
| O01 | ours b_1900 | rail-post shadow on deck | **10.0** | – |
| O02 | ours b_1810 | sign shadow on paving | **2.9** | – |

Excluded: E04 (box inside the patch), E07, E08, O03, O04 (fit failed: plank lines, water).

**Result.**
- In-focus reference shadows are crisp, at 0.4-1.7 % of frame width. That is our range too.
- The very soft shadows in the reference all sit in DOF-blurred foreground.
- So keep a crisp shadow map. The softness comes from depth.md's lens blur, not from a big light.

**Contact darkening / AO** (`contact.csv`; distances in px @720 after the ink line).

| ID | Frame | Contact | Darkening next to base | Back to 90 % at |
|---|---|---|---|---|
| C01 | i01 | bowl on counter | **25 %** | 8 px |
| – | d11 | boardwalk front → sand | black gap under boards, then a soft ramp | 11 px |
| C03 | d14 | chest base on deck | ink line only | 3 px |
| C04 | d16 | box base on ground | none | 2 px |
| – | d12 | bucket base on deck | none (plateau right after the ink) | 0 |
| C02 | i12 | under counter-top lip | none (face slightly brighter) | 1 px |
| – | i10 | wall toward floor | 15 % gradient over 110 px (lighting, not AO) | – |

**Result.**
- The reference has no screen-space-AO look. Contact is the ink line plus cast or blob shadows.
- Only small props get a short 8-11 px ramp, and that is their cast shadow.
- Our stills have no AO either. Do not add SSAO.

**Character ground shadows** (`crops/sbs_contact.jpg`).

| | Reference | Ours |
|---|---|---|
| Day | Soft elliptical **blob** offset away from the sun (d13, d20, d09). Y ratio .52-.74 (R04 .52, R06 .65, E05 .63, E06 .74). Edge 3-12 px | Full card silhouettes with rifles and legs. Hard, 3-10 px |
| Sunset | Long soft figure silhouettes (s04, s11), DOF-softened | Same hard silhouettes |
| Interiors | Often no shadow at all (i14 forge, d17 grating) | – |

## 5. Characters (flat cards) under scene light

**Heads, valid set** (`heads_auto.csv`).

| Set | n | V median [range] | Sat median [range] | \|grad_lr\| median [range] | grad_tb | Rim |
|---|---|---|---|---|---|---|
| ref day | 10 | **.97** [.95-1.0] | .03 [.01-.09] | .114 [.05-.20] | −.12 (top brighter) | 1.02 |
| ref sunset | 2 | .99 | .23 [.18-.28] | .168 | −.06 | 1.03 |
| ref night | 6 | .98 [.88-.99] | .21 [.02-.26] | .119 [.03-.36] | −.13 | 1.04 |
| ref interior | 12 | .97 [.86-1.0] | .14 [.01-.29] | .174 [.005-.36] | −.11 | 1.03 |
| **ref all** | 30 | **.97 [.86-1.0]** | .08 | **.142** | **−.109** | 1.03 (no rim) |
| ours lit | 11 | .90 [.84-.92] | .31 | .011 | +.015 | 1.02 |
| ours shade | 8 | **.69** [.65-.70] | .24 | .018 | −.002 | 1.03 |
| ours golden | 2 | **.64-.74** | **.61-.62** | – | – | – |

**Measured head colours** (white albedo, so they read as the light colour).
- Day: #f8f1ef, #f7f1f0.
- Sunset: #fddeb6, #fde7d0.
- Warm lamp: #fcdfbd, #fbdeb5.
- Moonlight: #b1ace7, #edd9f7.
- Window light: #d9b5e7. In i08 a bright window stripe crosses the face.

**What the reference does with the cards.**
- Heads stay bright (never below V .86).
- They take the scene light colour as a tint.
- They have a soft side gradient toward the key (~14 % across the head) and a slightly brighter top.
- They receive shadows and light patterns (i08, i09) but only dim a little.
- There is no rim line.
- characters.md adds a soft crescent on the shadow side (0.88-0.89x, lavender ×(0.92, 0.90, 0.96)) and a stronger torso gradient (1.0 → 0.55-0.66).

**Ours.**
- Flat. The pasted-on look comes from emissive 0.36.
- Grey in shade (#ae9786).
- Over-orange and dark in golden (#bd7c48, #a46d41).

## 6. Local lights, glow, specular, rim, haze

**Glows** (`glows.csv`; px @720 from the brightest point; r50/r10 = where the glow excess falls to 50/10 %).

| Source | Core | r50 | r10 | Core / glow colour |
|---|---|---|---|---|
| street lamps n02 | 4-8 | 12 | 18-42 | #ffeac8 / #e1baac |
| lit window n05 | 8 | 34 | 114 | #f2d7a4 / #e9bf8a |
| paper lantern n06 | 24 | 42 | 46 | #fac777 / #efb56a |
| moon n07 / n08 / n09 (fog) | 20 / 10 / 14 | 30 / 38 / 32 | 64 / 108 / 144 | #e6eef7 / #bdd4f7 |
| wall lamp n12 | 2 | 4 | 24 | #f8d5c8 |
| ship lantern i01 | 28 | 34 | – | #f4e8d8 / #e8cda3 |
| sconce i11 | 32 | 68 | 204 | #f5efe9 / #e7c8a4 |
| bare bulbs i15 / i16 | 10 / 30 | 18 / 34 | 66 / 78 | #e0d4c5 |
| setting sun s09 | 90 | **188** | – | #e6cfc3 / #e5c195 |
| low sun s13 | 58 | 94 | 164 | #fceecf / #fbddae |
| candle i07 | 6 | 42 | 174 | #fef7f0 / #e8b57e |

Our film needs only the golden sun. Its glow should be r50 ≈ 13-26 % of frame width at the frame edge (see depth.md 6.4 for the bloom settings).

**Other observations.**
- **Specular.** Only metal props have it, as one soft broad highlight. Wood, ground and characters have none.
- **Rim / back light.** None on heads (rim 1.02-1.04 in both). Sunset backlight shows as bloom and haze around silhouettes, not as rim lines.
- **Haze.**
  - Day distance is blue: hills #94cefe, cliffs lavender #a7a3af.
  - Sunset distance is pink and peach: castle #db9594, palace #d1a57c.
  - Night fog is violet #877aea.
  - Exact sky and fog numbers are in depth.md 2.2/6.5; my in-frame top-of-sky samples agree with them (`sky.txt`).

## 7. Grade numbers that come from the lighting (`grade_*.csv`)

| Set | n | L* p2 | L* p50 | L* p98 | Vivid (C*>40) | Dark band hue / C | Bright band hue / C | split_b (warm brights − darks) |
|---|---|---|---|---|---|---|---|---|
| ref day | 20 | 15.5 | 63.7 | 95.3 | .28 | 39° / 12.4 | 79° / 6.7 | −0.2 |
| ref sunset | 15 | 15.7 | 59.2 | 92.1 | .28 | 8° / 15.4 (magenta-red) | 60° / 37.0 | **+26** |
| ref night | 14 | 8.3 | 32.2 | 83.8 | .45 | 300° / 33.3 (violet) | 320° / 20.5 | +17 |
| ref interior | 18 | 6.1 | 33.5 | 91.6 | .20 | 330° / 15.4 | 53° / 19.1 | +22 |
| ref all 539 | 539 | 10.2 | 48.7 | 92.2 | .23 | 340° / 15.1 | 44° / 10.0 | +11 |
| **ours day** | 28 | **1.2** | 48.6 | **79.6** | **.05** | 2° / **4.1** | 268° / 2.8 | 0.7 |
| **ours golden** | 9 | 3.2 | 37.1 | 73.2 | .24 | **57°** / 12.7 (orange) | 46° / 21.2 | **4.2** |

The two-tone shadow colours below fix the dark-band hue and chroma (warm by day, violet at sunset). Exposure and highlights belong to the grade report.

## 8. Comparison crops

Each sheet has the reference on the left, a magenta bar, then ours.

| File | What it compares |
|---|---|
| `lighting/crops/sbs_day_deck.jpg` | Deck shadows: soft, warm, light vs dark, hard stripes |
| `lighting/crops/sbs_golden.jpg` | Sunset s02/s04/s09 vs our golden b_1500/c_1340/b_1680 (sun ahead + violet shadows vs dim front-lit orange) |
| `lighting/crops/sbs_heads.jpg` | Reference heads in day / sunset / moon / lamp / window light vs ours (day, shade, golden) |
| `lighting/crops/sbs_contact.jpg` | Character contact blobs vs our hard silhouettes |
| `lighting/crops/sbs_sky.jpg` | Sky |
| `pairs_check.jpg`, `pairs_auto_check.jpg`, `edges_check.jpg`, `heads_check_0.jpg`, `heads_ours_check.jpg`, `glows_check.jpg` | Measurement checks (boxes and lines drawn) |
| `lighting/view/dir/s00-s11.jpg` | All 67 study frames (direction table source) |
| `lighting/view/dir/ours0-2.jpg` | Our stills |

## 9. Recipe for our stack (three 0.175, postprocessing 6.37.2)

The idea:
- Every world material (Lambert from `lam()` / `toLambert()`) gets a stylised **two-tone** shading: `albedo × mix(shadeCol, litCol, sunTerm)`.
  - `sunTerm` = the real shadow-map visibility × a soft N·L terminator.
  - The shadow colour is chosen per preset from the measured ratios.
- The character cards get their own light-colour tint with a bright floor and a side gradient. No emissive.
- The sun is placed **relative to each shot's camera** and frozen for the whole shot.

Shadow-map visibility is captured inside three's own light loop, so nothing is computed twice.

### 9.1 `lights.ts`: full replacement

The sky and fog fields are depth.md's values, so both recipes merge into one table.

```ts
// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export const LIGHTS: Record<"day" | "golden", LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.54, 1.47, 1.35], shade: [0.80, 0.71, 0.83], lift: [0, 0, 0], lambert: 0.35, sideK: 0.82, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#4284d3", hor: "#c9cdee", skyCurve: [0.0, 0.5, 0.6], fog: "#b0c0e8", fogNear: 25, fogFar: 420, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.3, sky: "#dcecff", ground: "#b49a78", hemiI: 0.9,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 15, el: 9,
    lit: [1.42, 0.79, 0.48], shade: [0.176, 0.206, 0.72], lift: [0.035, 0.03, 0.075], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#443876", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#f4c68c", fogNear: 20, fogFar: 360, sunDisc: "#ffd9a0",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#b9a4e0", ground: "#7a5a6a", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
};
```

Predicted results (`scripts/model.py`, section 5 of its output; up-facing ground; then the camera-facing wall). These
include the Neutral tone map:

| Material | Day lit | Day shade | Day Y ratio | Golden lit | Golden shade | Golden Y ratio |
|---|---|---|---|---|---|---|
| wood (deck) | #db9349 | #a76832 | .50 (ref #c08e5d/#936240) | #bd6010 | #45232e | .14 |
| sand | #f2d291 | #c7a57b | .60 | **#dc9244** | **#565072** | .25 (ref #db9044 / #5b5173) |
| stone / paving | #efdfbf | #bfaba3 | .57 | #d49864 | #515598 | .28 |
| grass | #82c44f | #5d8f37 | .50 (ref #6ca937/#518c27) | #708213 | #14483a | .26 |
| brick wall in shade | – | #973114 | – | – | #450620 + lift → plum | – |

**Notes on the presets.**
- **Per-shot override.** Allow per-shot `sunAz?` / `sunEl?` in `SHOTS` (story.ts) when a facade must be front-lit. Example: shot 2 town wide, az 120.
- **Golden backlight.** az 15 / el 9 puts the sun just outside the right frame edge for every golden camera. Its halo enters the frame, and 2 m cards cast ~13 m shadows toward the camera, as in s01-s04.
- **Head tints.** `charTint` values are the measured light colours for WHITE heads, which is what the reference uses. If our heads keep the peach skin #f7d6b6, use golden `[1.0, 0.88, 0.76]` and day `[1.0, 0.97, 0.96]` so head saturation stays ≤ .37 instead of .46.

### 9.2 New file `src/videos/bridge/shade.ts`: two-tone world shading + card shading

```ts
// Stylised two-tone lighting shared by all world materials and the character cards (three r175 chunk names).
import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.54, 1.47, 1.35) }, uShadeCol: { value: new THREE.Vector3(0.8, 0.71, 0.83) },
  uShadeLift: { value: new THREE.Vector3() }, uLambert: { value: 0.35 }, uSideK: { value: 0.82 }, uTerm: { value: 0.2 },
};
export const CHAR = {
  uCharTint: { value: new THREE.Vector3(1, 0.94, 0.92) }, uCharShade: { value: 0.86 }, uGrad: { value: 0.07 },
  uBodyGrad: { value: 0.2 }, uSideTint: { value: new THREE.Vector3(0.92, 0.9, 0.96) },
};

// Capture the sun's shadow visibility inside three's light loop (directional light 0 = the only shadow caster;
// three sorts shadow-casting lights first). Only the UNROLLED index 0 compiles the shadow block.
export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace("directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
           "sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]")
  .replace("vDirectionalShadowCoord[ i ] ) : 1.0;", "vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;");
if (!LFB.includes("directLight.color *= sunVis")) throw new Error("shade.ts: three lights_fragment_begin changed");

const TWO_TONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                               // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );                     // 0 = cast/form shadow, 1 = lit
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );    // up-facing a bit brighter
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );                             // keep some cosine modelling
  reflectedLight.directDiffuse = diffuseColor.rgb * mix( uShadeCol, lit, sunTerm ) * skyK + uShadeLift * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse = vec3( 0.0 );                               // hemisphere/fill no longer used here
}
#endif
`;
const DECL = "#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm;";

/** Lambert (or Phong: its specular term is kept) -> two-tone. Call once per material, before first render. */
export function twoTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(m: T): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + TWO_TONE);
  };
  m.customProgramCacheKey = () => "twoTone1";
  return m;
}

// Character card: bright floor, scene tint, side gradient toward the sun (head soft, torso strong), lavender
// shadow side; receives shadows but only dims to uCharShade. Replaces the whole outgoing light (no emissive).
const CARD = /* glsl */ `
vec3 outgoingLight = diffuseColor.rgb * uCharTint;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = clamp( sunV.x * 1.4, -1.0, 1.0 );                                       // + = sun on screen right
  float u = clamp( ( vMapUv.x - 0.5 ) / 0.21, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 ); // -1..1 left..right
  float t = u * side;                                                                    // +1 = edge facing the sun
  float head = smoothstep( 0.55, 0.62, vMapUv.y );                                       // head zone vs torso
  float g = mix( uBodyGrad, uGrad, head );
  float dark = smoothstep( 0.1, 1.0, -t );                                               // crescent on the far side
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * ( g / max( uGrad, 1e-3 ) ) * 0.5 );
  float top = 1.0 + 0.055 * clamp( ( vMapUv.y - 0.72 ) / 0.15, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.03 * max( t, 0.0 );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift;
}
#endif
`;
export function cardShade(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;")
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", CARD);
  };
  m.customProgramCacheKey = () => "card1";
  return m;
}
```

What the card shader gives, using the model with our skin #f7d6b6:
- **Day.** Lit head #ecc6a4 (V .93). In shadow #e2bb9c (V .89), against today's #ae9786 (V .68).
- **Gradient.** Head about −14 % at the far edge (matches the .14 median); torso about −20 to −25 %, close to characters.md's 0.55-0.66 at the far edge with `bodyGrad` .2-.25.
- **Head zone.** The 0.55-0.62 v split and the 0.72 head centre assume the 600x1000 card with the head in the top third. Adjust them if characters.md changes the proportions.

### 9.3 `build.ts`: apply it everywhere the world gets a material

- `lam()`: `m = twoTone(new THREE.MeshLambertMaterial(make()))`.
- `toLambert()`: wrap the new Lambert the same way: `twoTone(new THREE.MeshLambertMaterial({...}))`.
- **Metal highlights** (the reference shows one soft highlight on metal only):
  - In `world.ts` use `M.iron = twoTone(new THREE.MeshPhongMaterial({ color: "#2c2f36", specular: "#8a8a8a", shininess: 60 }))` and `M.steel = twoTone(new THREE.MeshPhongMaterial({ color: "#9aa3b3", specular: "#b0b0b0", shininess: 45 }))`.
  - Phong keeps `directSpecular`, which is masked by the shadow because the sun colour was multiplied by `sunVis`.
- The water `MeshLambertMaterial` in world.ts should also go through `twoTone()`, so the bridge shadow on the river takes the shade colour.

### 9.4 `world.ts`: rig, sun per shot, uniforms, blobs

In the constructor:

```ts
import { TONE, CHAR, twoTone } from "./shade";
// sun disc direction for depth.md's sky/sun sprite: keep a vector
private sunDir = new THREE.Vector3();
// contact blobs: one instanced multiply-decal, drawn after ground (renderOrder 0.5) and before cards (renderOrder 1)
private blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: { uRatio: { value: new THREE.Color(0.62, 0.58, 0.58) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform vec3 uRatio; varying vec2 vUv; void main(){ float r = length(vUv * 2.0 - 1.0); float m = 1.0 - smoothstep(0.72, 1.0, r); gl_FragColor = vec4(mix(vec3(1.0), uRatio, m), 1.0); }",
  transparent: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
}), 160);
// ...in the constructor body: this.blobs.renderOrder = 0.5; this.blobs.frustumCulled = false; R.add(this.blobs);
// and give every Actor mesh renderOrder = 1 (cast.ts), so cards are drawn over the multiplied ground.
```

In `update()`, replace the "light, sky, fog" block:

```ts
const L = LIGHTS[s.light];
// camera-relative sun, frozen per shot: use the camera at the shot's first frame
const c0 = camAt(id, s.a);
let fx = c0.look[0] - c0.pos[0], fz = c0.look[2] - c0.pos[2]; const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
const sunDir = this.sunDir.set(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el));
this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
this.fill.intensity = 0;                                    // not used by the two-tone shading
const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
// (shadow camera as today)
this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
(this.blobs.material as THREE.ShaderMaterial).uniforms.uRatio.value.setRGB(...L.blob);
// sky + fog: depth.md 6.5 (top/hor/skyCurve/fog/fogNear/fogFar); sun disc sprite (depth.md 6.4) at cam + sunDir*900, colour L.sunDisc
```

In the actor loop:
- Delete `a.mat.emissive.set(tint)`.
- Add `a.mesh.castShadow = L.actorShadow;`.
- Add one blob per standing card (skip `crowd: "water"` shots and swing riders):

```ts
const hl = Math.hypot(sunDir.x, sunDir.z) || 1, ox = -sunDir.x / hl, oz = -sunDir.z / hl;   // away from the sun
this.e.set(-Math.PI / 2, Math.atan2(-ox, -oz), 0, "YXZ");                                     // long axis along shadow
this.m4.compose(this.v.set(p.x + ox * 0.25 * sc2, p.y + 0.012, p.z + oz * 0.25 * sc2), this.q.setFromEuler(this.e),
                this.s3.set(0.7 * sc2, 1.1 * sc2, 1));
this.blobs.setMatrixAt(bi++, this.m4);
// after the loop: this.blobs.count = bi; this.blobs.instanceMatrix.needsUpdate = true;
```

Blob values: an ellipse 0.7 × 1.1 m offset 0.25 m away from the sun. Its multiply is `L.blob` (day Y ≈ .59 = the
reference .52-.74). The soft rim is the outer 28 % of the radius, ≈ 0.1 m, which is ~10-14 px @720 in a medium shot (reference 3-12).

**Day vs golden card shadows.**
- In day the cards do not cast: with az 75 the sun is only 15° off the card plane, so the card would cast a thin sliver of a shadow. Reference day frames show blobs instead.
- In golden they cast long silhouettes plus a light contact blob, as in s01-s04.
- This refines characters.md's "keep the cast shadow + blob".

### 9.5 `cast.ts`: Actor material

```ts
import { cardShade } from "./shade";
this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
this.mat.alphaToCoverage = true;
this.mesh.receiveShadow = true;           // keeps sunVis (dims to 0.86-0.88 only)
this.mesh.renderOrder = 1;                // drawn after the contact blobs
bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }   // no emissiveMap any more
```

The `customDepthMaterial` (RGBADepthPacking, alphaTest 0.5) stays as it is. It also works with VSM if that is ever turned on.

### 9.6 Shadow-map settings

- **Keep `shadows` (PCFSoftShadowMap).** mapSize 4096 and the existing focus-fitted frustum `Rr = clamp(dist·1.15 + 7, 12, 95)`.
  - Texel = 2Rr/4096 (6 mm close-up, 4.6 cm wide).
  - In-focus edges stay 3-10 px @720, the same as the reference's 3-12. Do not add PCSS or big blur radii; DOF supplies the foreground softness.
- **Bias.**
  - Day: `bias −0.00025`, `normalBias 0.015·Rr/12` (as today).
  - Golden, with the sun at 9°: `bias −0.0006`, `normalBias 0.03·Rr/12` against acne on the grazing ground.
  - With two-tone colours, acne shows as violet speckles, so check the swing shot first.
- **Shadow reach.** At el 9° a 2 m card throws a ~13 m shadow, so keep `Rr ≥ 14` in golden shots. The existing clamp of 12 is just enough near the camera; use `Math.max(Rr, 16)` when `s.light === "golden"`.
- **Optional, only if edges still look too crisp after DOF.** `<ThreeCanvas shadows="variance">` with `sun.shadow.radius = 3`, `sun.shadow.blurSamples = 12`. It costs a blur pass; light bleed is fine at these ratios.

### 9.7 AO

**Do not add SSAOEffect.**
- The reference has no AO darkening (section 4).
- In postprocessing 6.37 it needs a `NormalPass`: a second full scene render that ignores our alpha-tested cards. It would add grime the reference does not have.
- If it is ever wanted for interiors:

```ts
new SSAOEffect(camera, normalPass.texture, { worldDistanceThreshold: 1, worldDistanceFalloff: 0.3,
  worldProximityThreshold: 0.4, worldProximityFalloff: 0.1, intensity: 1.2, radius: 0.05, samples: 9, rings: 4,
  luminanceInfluence: 0.7, resolutionScale: 0.5, color: new Color("#5b4a6a") })
```

Contact comes from:
- the blobs (9.4);
- the ink line (ink report);
- the two-tone cast shadows.

### 9.8 Calibration loop (first render after implementing)

1. Render the same test stills (b_100, b_1810, b_1900, c_1450, b_1500, b_1680, c_1745).
2. Run, in `references/lighting`:
   - `python scripts/run_auto.py` (Q01/Q02) and `python scripts/run_pairs.py` (P01/P02). Boxes are in pixel coordinates, so re-pick them if the framing moved.
   - `python scripts/heads_ours.py`
   - `python scripts/grade.py`
3. Check these targets:

| Measure | Target |
|---|---|
| Day deck/paving shade/lit Y | **.45-.55**; per-channel R ≥ G ≈ B; sat not lower than lit |
| Golden ground lit | V ≥ .75, hue 25-35° |
| Golden shade | B ratio ≥ 1.3 (aim 2-3), hue 240-260° |
| Heads | V ≥ .86 everywhere, \|grad_lr\| .10-.17, grad_tb −.05 to −.13 |
| Day dark-band chroma | C ≥ 10, hue 20-60° |
| Sunset split_b | ≥ +15 |

If a shade ratio misses, scale that channel of `shade` by target/measured and repeat. The Neutral toe makes it slightly non-linear, so 2 rounds are usually enough.

## 10. Top 5 changes ranked by visual impact

| # | Change | Where | What it fixes |
|---|---|---|---|
| 1 | **Two-tone shadow colours** | `shade.ts` + `twoTone()` in `lam` / `toLambert` + LIGHTS lit/shade | Every frame: day shadows go from grey-muddy Y .25-.38 to warm Y .50 with saturation kept; golden shadows become violet-blue (B ≈ 3x lit) |
| 2 | **Golden as backlight** | camera-relative sun az 15° / el 9° + depth.md sunset sky and sun disc | Long shadows toward the camera, lit ground V ≥ .75, violet shade, sun glow at the frame edge. Shots 11-13 change from "dim orange day" to the reference's signature sunset |
| 3 | **Card shading** | `cardShade()`: no emissive, tint per scene, bright floor .86, side gradient toward the sun (head ~14 %, torso ~20-25 %), lavender far side | Heads stop going grey (V .68 → .89) or orange-dark (sat .62 → ~.3); characters belong to the light |
| 4 | **Day key from the side, frozen per shot** | az 75 / el 48 | Deck and rail shadows run across the frame and facades get a lit and a shade side, instead of flat front light in 29/41 keys |
| 5 | **Character ground shadows** | Offset soft multiply blobs (Y ~.6) under every standing card; card shadow casting off by day, on at golden | Replaces the hard rifle-and-leg silhouettes; grounds the crowd like the reference blobs |

Sky and fog (depth.md 6.5) rank next to #4 but are already specified there. Metal highlights (9.3) are small.

## 11. Files

| Path | What |
|---|---|
| `lighting/scripts/` | `lib.py`, `frames.py` (67 study frames), `run_pairs.py`, `run_auto.py`, `edges.py`, `contact.py`, `heads.py`, `heads_ours.py`, `glows.py`, `grade.py`, `sbs.py`, `model.py` (render-path model + solvers), `zooms.py`, `gridview.py` |
| `lighting/` (data) | `pairs.csv`, `pairs_auto.csv`, `edges.csv`, `contact.csv`, `heads_auto.csv`, `heads_ours.csv`, `glows.csv`, `grade_ref_study.csv`, `grade_ref_all.csv`, `grade_ours.csv`, `sky.txt`, `sun_vs_cam.txt` |
| `lighting/crops/` | `sbs_*.jpg` side-by-sides and `*_check.jpg` measurement overlays |


---
## FILE: references/reports/locomotion.md

# LOCOMOTION — what the engine can do, and where the run came from

Built 2026-11-05 on CB's "now movement walking running etc".
Catalogue composition: `src/videos/bridge/Moves.tsx` (Remotion id `Moves`).

---

## 1. What was already right, and what was missing

`bodySide`'s walk was **already correct** and already built to the measured spec in `motion.md` §3:
stance/swing split, a cycloid swing path so the foot leaves and lands at zero ground speed, hip height
solved from the planted foot (so the bob falls out of the mechanics instead of being a sine laid on
top), and the measured lean cycle — 1° at passing, 7° at contact.

**Three real gaps:**

1. **There was no RUN.** Not in `bodyFront`, not in `bodySide`, not anywhere. The mode list was
   march / stroll / stand / sit / fall / kneel.
2. `bodyFront`'s walk is a simple alternating foot lift — no stance/swing, no planting. Acceptable
   walking toward camera, where lateral skate is nearly invisible, but it is not the same machine.
3. Arm swing was gated on `mode === "march"`, so a running figure would have had one arm undrawn.

## 2. The run

**A run is not a fast walk — it is a different duty factor.** In a walk each foot is on the ground for
half the cycle or more, so one foot is always planted. In a run each foot is down for about 36 % of the
cycle, which leaves two windows per cycle where **neither foot is on the ground**. That flight phase is
what the eye reads as running. Implemented in `bodySide`:

| | walk | run |
|---|---|---|
| duty factor (foot planted) | 0.50 | **0.36** |
| stride | 1.07 head widths | 1.68 head widths |
| swing foot lift | 34 u | 64 u, arc peaking earlier (heel tucks toward the hip) |
| support-leg compression | 3.5 % | 8 % |
| lean | 4° ± 3° with the step | **10°** ± 3°, held into the travel |
| arm swing | ±30° | ±44° |
| airborne | never | a ballistic parabola across each flight window |

`bodyFront` run: bob 9 % peak-to-peak (walk 5 %, stroll 3 %), foot lift ×2.1, lateral sway ×1.6,
arm swing ×1.9.

## 3. Verified, not assumed

Rendered the catalogue, then measured the lowest figure pixel per frame against the ground line:

| gait | cycle | max foot lift off the ground |
|---|---|---|
| stroll | 26 f | 6 px |
| walk | 22 f | 6 px |
| march | 18 f | **0 px** |
| **run** | 14 f | **76 px** |
| **sprint** | 11 f | **79 px** |

A 12× separation between the walks and the runs. The walks keep a foot down; the runs leave the ground.

**One honest caveat on that measurement:** it also reports "43 % of the cycle airborne" for the run
where the design says 28 %. That figure is inflated — the measurement window clips the stance foot when
it is extended far behind the body on the long run stride, so some stance frames are counted as flight.
The lift column above is sound; the percentage is not, and is not quoted anywhere as a result.

## 4. Where the run is NOT measured off the reference — stated plainly

`motion.md` §3 measured his **walks** (v04 cowboy, v13 carriers, v03 kid) and nothing else. I also
harvested **2,275 full figures across all 22 episodes** (`body_harvest.py`, 3 fps, deduplicated;
sheets at `C:\remotion-tmp\bodies_out`) and read through them. **I did not find a running figure.**

So the run's mechanics come from real running, not from him. What comes from him is the *drawing*: thin
near-straight single-line legs, noodle arms ending in a dot, a narrow capsule torso, the head dominating
the silhouette. If a run turns up later in the corpus, this is the thing to re-measure first.

What the body harvest **did** confirm about his figures, consistent across sheets:
- legs are two very thin, nearly straight lines with no visible knee joint, even mid-stride
- standing feet sit essentially under the hips — never splayed
- arms hang as thin curves ending in a small dark dot
- the torso capsule is far narrower than the head

## 5. Gait rates (from `motion.md` §3, measured on him)

9–12 frames per step, i.e. 2.5–3.3 steps/s. Ours used to be 15 f per step — 25–65 % too slow.
The catalogue now runs walk 11 f, march 9 f, run 7 f, sprint 5.5 f per step. Drawing is on ones:
a moving character changes every frame, never held for 2s or 3s.


---

## 6. CB's corrections, 2026-11-05 — "he do small steps, also running dont spread legs too much"

Both were right. Measured off the render, in head widths:

| | before | now | stand, for scale |
|---|---|---|---|
| walk | 1.57 HW | **1.07 HW** | 0.36 HW |
| run | 2.37 HW | **1.68 HW** | |

The run also lost its athleticism: knee pitch 58° → 40°, lean 13° → 10°, support-leg compression
10.5% → 8%, swing lift 96 → 64, arm swing ±56° → ±44°. It still has its flight phase — that is what
makes it a run — but it no longer scissors.

**An error of mine, corrected here.** I first wrote in `toon.ts` that stride `S` was in `u` units, so
"240 u = 2.4 head widths". It is in canvas units, where one head width is ~236, so those were really
1.0 and 1.4 HW. I also measured his figures at a median 1.76 HW apart and nearly tuned to that number —
but the harvest crop is only 2.9 HW wide, so that distribution is censored at the top, and the
bottom-of-cell band picks up props and background edges as well as feet. **The stride numbers above are
set to CB's correction and to what the body sheets plainly show, not to that percentile.**

## 7. "Other movement also need to animate. Natural human"

Every pose and ride was a frozen photograph. Now:

- **`poseAt(name, t)`** in `toon.ts` turns each of the 12 named poses into an ACTION over a 0..1 cycle,
  blending the base `POSE_DEFS` entry toward one opposite key. The jump crouches, launches, flies and
  absorbs the landing; crawl and climb move their limbs in opposition; kick and throw wind up, **HOLD**,
  then go through — that held wind-up is measured on the reference in `motion.md` §3 (3 f to load,
  ~6 f held, a 1-frame strike) and it is what sells effort.
- **`gesture` on `FrontOpts`** drives the arm poses that are a movement rather than a position (wave,
  panic, cheer, scratch). This fixed a real bug: the ArmPose branch does `arms.length = 0`, so the older
  `wave` channel could never reach a posed arm — passing it did nothing at all.
- **`phase` on `ridePose`** turns the bicycle crank and travels the oar handle along its stroke. Because
  the legs and arms are IK'd to those points, the rider genuinely pedals and genuinely rows.
- **`breath` on `SideOpts`** so a side-view figure is not a photograph, and a standing figure sways
  about the ankles with the hold-then-shift law rather than a sine.

**Verified:** per-frame change measured inside every one of the 38 items. **Nothing is frozen.**
The near-still ones are the ones that should be — knockout 0.10, lie 0.13, sleep 0.17 (×10⁻³ per frame);
a sleeping body barely moves. Held arm poses sit at 0.26–0.32, gestures at 0.55–0.85, walks 8–11,
runs ~20.


## 8. CB 2026-11-05 — "natural more human, also the knee is curved not eckig"

**The knee was angular.** `legLine` filleted each joint with a radius of 14 against leg segments of
~150 units, so the knee read as a hard corner with a tiny chamfer on it. `smoothPath` clamps the radius
to 0.45 x the shorter adjacent segment, so the radius is now **70** — which means "as round as this
joint can be" at any scale: on a bent leg it becomes one long bow, on a near-straight leg the shallow
angle means it changes nothing. Arc segments raised 6 -> 10 so the curve itself is not faceted. The
ANKLE keeps a tighter radius (13), because a foot is a turn, not a bow.

**The arms were painted on the body.** The elbow sat at 1.12x the torso half-width, so the arm hugged
the capsule. In the reference the arm bows clearly OUTSIDE the body with daylight between the two, then
the hand comes back toward the hip. Elbow moved to 1.30x + 7u.

**The front-view swing leg flicked its heel backwards.** The knee control point only rose by 0.08 of the
lift, so the foot went up but the knee did not — which is not how a person walks toward you. Knee rise
is now 0.34 of the lift and the sideways bow dropped from 0.16 to 0.10, so the knee leads and the shin
hangs under it.

### A measurement error of mine, recorded so it is not repeated

I twice reported a gait as frozen by measuring "the lowest non-background pixel per frame". The
catalogue draws a **ground line spanning the full width**, so that measurement returns the ground line
every time and reads 0-1 px of movement no matter what the legs do. I claimed on that basis that the
front-view walk and run were static. **They were not** — looking at the frames showed a normal cycle.
Any future foot measurement must exclude the ground line's row explicitly (as `gaitcheck.py` does) or
track the figure's own pixels only.

## 9. CB 2026-11-05 — "the armelbow also curved" + seated behaviour

**The elbow was a corner.** `bodyFront` and `bodySide` already drew arms as a quadratic through the
elbow, but `bodyPose` — which draws every body pose AND every ride — used `p.stroke([s, e, h])`, a raw
3-point polyline. Hard corner at the elbow, while the legs beside it were filleted. Now filleted the
same way as the knee (radius 60, 10 segments).

**Seated behaviour.** Six new poses, because sitting is where a character's state shows most — the body
has nowhere to go, so the attitude has to carry it:

| pose | the shape | the tell (what MOVES) |
|---|---|---|
| `sit_nervous` | perched forward, knees together, hands clasped between them | the knee bounce — fast, small, never stops |
| `sit_afraid` | shrunk back into the seat, arms clamped across the chest, knees up | a held flinch that never finishes unclenching |
| `sit_rub` | elbows on knees, hands working together in front | the hands rub, fast and rhythmic |
| `sit_ready` | on the very edge, feet back under, weight forward | rocking, gathering to stand |
| `sit_slump` | poured in, legs stretched out, arm hanging | breathing, and a slow slide deeper |
| `sit_wait` | upright, hands on the lap | a weight shift every so often, nothing more |

**A geometry bug found and fixed.** The thigh and shin are each HALF the leg length, so a seated figure's
foot drops by `0.5L × (cos(thigh) + cos(shin))`. For the feet to reach the floor that must equal
`hipY × L` — which means a seated pose with a horizontal thigh (90°) and a vertical shin (0°) needs
**hipY = 0.50 exactly**. My first pass used 0.46–0.56 with tilted shins: some figures floated and the
slumped one's feet went through the ground. The catalogue's seat was also hard-coded at `sole − 250`
instead of being read from the actual leg length, so the stool floated behind the sitter.

**Still open, flagged not hidden:** at `sit_rub`'s extreme forward lean the torso overlaps the head and
slices its edge; `sit_slump`'s two legs overlap into one thick line; `panic` and `cheer` read very
similarly; and the `car` ride sits the rider's head oddly in the windscreen.

## 10. CB 2026-11-05 — "now sit from front also. leg spread to side, ad on move tap nervous with foot"

`bodyPose` is a profile rig, so the seated behaviours only existed in side view. Front-on sitting is a
different machine — `bodyFront` with mode `"sit"` — and it had ONE fixed posture for everybody: knees at
24u, feet at 27u, arms down the sides. Added `SitPose` and `tap` to `FrontOpts`.

**Knee spread is the whole tell front-on.** The torso half-width is only ~39u, so the old 24u knee sat
*inside* the body and no spread could read at all. The range now runs from well inside to well outside:

| | knee | foot | hands |
|---|---|---|---|
| afraid | 10u | 10u | wrapped across the chest |
| nervous | 14u | 15u | clasped down between the knees |
| wait | 40u | 44u | resting on the thighs |
| ready | 46u | **34u** — feet pulled BACK under the seat | braced on the knees |
| rub | 52u | 54u | together in the gap between the knees |
| slump | 68u | 80u | hanging outside the body |

**The foot tap** is the toe lifting while the heel stays planted — lifting the whole foot would read as
a kick. It runs on an 11-frame beat: **snaps up in 2 f, drops in 2 f, then waits.** Deliberately not a
sine; a tap is a beat, and a sine makes the foot look like it is swimming. This is the one place in the
whole catalogue where fast, hard motion is correct — everywhere else the law is slow and smooth.

**Still open:** `sit_rub`'s hands sit in the right place but read faintly against the torso;
`sit_ready` and `sit_wait` are close front-on; plus the four from §9.


---
## FILE: references/reports/motion.md

# Motion: reference vs ours (camera grammar + character animation)

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). **§2.1 CONFIRMED** on all 22 videos with the same estimator: hold 9.3 %, drift 22.5 %, move 67.5 %, 6.8 moves / 10 s. camera_census.md's contrary 39 % hold is retracted (its estimator was locked by the burned-in caption). Corrections: quiet push-in is under-read (true ≈ 0.2 %/f, not 0.14); p90 with zoom is 24 px/f (not 16.9); 13.7 peak is translation-only. Our film on this estimator: hold 35 %, p90 3.9 px/f. **Carried, not re-derived:** §3 character animation.
> The working folders this report cites (`references/motion/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Units: **px = pixels at the reference size 720x1280** (multiply by 1.5 for our 1080x1920). **f** = frame at 30 fps.
Reference = 20 shorts, 32,337 frames, burned-in caption band excluded from every camera measurement.
Ours = `story.ts` / `cast.ts` / `toon.ts` as of 2026-10-31. Rendering was off-limits, so ours is measured **from the code with
the same maths**: `ourcam.py` runs the exact `CAMS` + `run()` + `camAt()` (a private copy, executed with node) through the same
per-frame similarity fit and the same statistics as the reference; `ourwalk.py` evaluates the `bodyFront` / `bodySide` formulas.

## 0. Verdict

1. **Our camera moves are 3-frame snaps; the reference glides.** Our key moves peak at a median 115 px/f (up to 488) with a 3 f
   attack. Reference moves are symmetric ease-in-out: ~10 f in, ~10 f out, ~23 f total, with a median peak of 14-16 px/f.
   The "ease-out burst" grammar in STYLE_BIBLE.md (and in the `story.ts` header comment) came from an integer phase
   correlation that cannot see motion below ~4 px/f. It is wrong.
2. **The reference camera is almost never dead still.** 65 % of frames move. Even in quiet frames it keeps pushing in
   (0.14 %/f median). There is no hand-held float at all. Impacts are 6-7 frame kicks that flip sign every frame.
3. **Characters are animated on ones.** No line boil, no squash/stretch, no smears, no idle loops. Everything happens on
   acting beats that land 0-3 f before the word.
4. **Walks are bouncy and planted.**
   - Body bob is 3-7 % of height; ours is 1.7 % in front view.
   - Lean swings from 1° to 7° every step.
   - A step takes 9-12 f; ours takes 15 f, and 20-38 f for the tourists.
   - The stance foot sticks to the ground; ours skate 13-60 % in side views.
5. **Blinks are frequent and shaped:** every 0.5-2.3 s, 4 frames (half / shut / shut / half), plus one on every expression
   swap. Ours blink every 4 s and only open/shut.

## 1. Method (scripts in `references/motion/scripts/` *(lost)*)

- **Camera (`cam2.py`, `camstats.py`, `camshape.py`)**
  - Each frame is fitted against the previous one: a robust 9-tile sub-pixel phase-correlation similarity fit (translation,
    zoom, roll) at 360x640. Tile bands are 3-29 %, 29-56 % and 80-97 % of the height, so captions are excluded. Outlier tiles
    are rejected.
  - The fits are integrated into a path and smoothed with a Gaussian of σ = 1.2 f.
  - Speed is translation combined with zoom × 734 px (the frame-corner radius).
  - Classes: hold < 0.3 px/f, drift < 2, move ≥ 2.
  - Bursts are local peaks ≥ 6 px/f. Attack and release are measured to 10 % of the peak.
- **Ours (`ours/dump.mjs`, `ourcam.py`)**
  - `camAt()` is projected through a 5x5 point grid on the subject plane into the next frame, then fitted the same way.
  - Shot boundaries with no on-screen cut (shots 3-8 and 10 start from the previous framing) are kept as moves.
  - Real cuts (flash, crossfades) are masked like the reference cuts.
- **Characters**
  - Contact sheets of 2-4 s at 30 fps. 
  - NCC template tracking (`track.py`), compensated for camera motion with background patches (`idle.py`, `walkstat.py`).
  - Frame-diff hold detection (`uniq.py`).
  - Eye-strip dark-pixel counts (`blink.py`).
  - Mouth blob area vs the voice RMS envelope, tested at lags −4..+4 f (`mouth.py`).

## 2. Camera

### 2.1 Reference vs ours

> **2026-11-05 re-measure of this table (22 videos, `references/remeasure/data/cam_bands.json`):** hold **9.3 %** (1.2–25.3), drift 22.5 %, move **67.5 %** (42–95), median 4.1 px/f, p90 **24.1** (12–34), **6.8** moves / 10 s, peak 20.4 with zoom / **13.3 translation only**. The bands stand. Zoom rates in this table are under-read by about a third (synthetic 0.14 %/f reads 0.095), so the quiet push-in is really ≈ 0.2 %/f. The "Ours" column below is from the 2026-10-31 code; the film as rendered now (`ep01_mixed`) measures hold 35.4 %, move 25.9 %, p90 3.9 px/f, 2.5 moves / 10 s.

| Measure | Reference (median, range over 20 videos) | Ours (computed from story.ts) | Gap |
|---|---|---|---|
| Hold (< 0.3 px/f) | 10 % (1-27 %) | 22 % | more dead-still frames |
| Drift (0.3-2 px/f) | 24 % (4-38 %) | 22 % | ≈ |
| Move (≥ 2 px/f) | 65 % (34-94 %) | 55 % | ≈ |
| Median speed | 3.6 px/f (1.3-12.9) | 2.9 px/f | ≈ |
| p90 speed | 16.9 px/f (9.7-29.4) | 28.1 px/f | ours has spikes |
| Moves per 10 s | 6.0 (2.9-8) | 2.2 | half as many |
| Move peak speed | 13.7 px/f (p25 5.9, p75 24.6, p90 36) | **115 px/f** (79-488 on the big ones) | **8x too fast** |
| Burst attack (10 % to peak) | 10 f (p25 6, p75 18) | **3 f** | snap |
| Burst release (peak to 10 %) | 10 f (p25 6, p75 19) | 6 f | |
| Attack / release | 1.0; 62 % symmetric, 18 % ease-out, 20 % ease-in | 0.57; quartic ease-out puts 26-41 % of the move in frame 1 (dur 14-8) | wrong curve |
| Speed at ±10 f from the peak (median profile) | 0.6 of peak (full width at half max > 20 f) | 0.03-0.05 of peak (full width at half max ≈ 5 f) | see the profile plot |
| Size of one move | 101 px, zoom 23 % | 331 px, zoom 46 % | 3x bigger moves in 1/4 of the time |
| Strong moves (peak ≥ 25 px/f) | attack 8 f, release 7 f; e.g. v14 160-240: 1→38 px/f in 16 f, 12 f plateau, 13 f release | 3 f attack, 5-7 f release | |
| Zoom in quiet frames (translation < 2 px/f) | active (≥ 0.05 %/f) in 70 % of frames, 83 % of those push in; rate median 0.14 %/f, p75 0.34, p90 0.70 | active 55 %, 63 % push in; median 0.06 %/f, p75 0.16 | pushes 2.4x slower, often lateral drift instead |
| Push-in runs (≥ 12 f) | 336 push-ins vs 180 pull-outs; median 35 f, +22 %, 0.61 %/f. Slow ones (< 0.3 %/f): 25 f, +3.7 % | linear `drift()` | no deliberate push-ins |
| Snap zoom / crane | v08 snap zoom 0.4→5.9 %/f (+38 % in 14 f); v03 crane pull-back up to −4.6 %/f, ~45 f speeding up, ~60 f slowing down | 13 moves that zoom by up to 275 % or travel 0.7-3.7 frame widths in 3-8 f | |
| Roll moves | 3.2 per 10 s, median 3.6° over 18 f (p75 8.1°, p90 17.5°) | 3.0 per 10 s, ~2.5° over ~9 f (max 9.6°) | half as long, a bit small |
| Hand-held float | **none**: high-frequency residual 0.08 px median (0.05-0.29) | 0.006 m sine float = 0.03 px/f median (invisible) | delete it |
| Impact shake | v14 spear: offset flips sign **every frame** (15 Hz), ~3 px offset (≈5 px/f), roll ±0.1-0.35°, gone in 6-8 f; the push-in stops at the hit | 6.4 Hz sine, linear decay over 15 f: bolt 28.7 px/f, deck→water 15.5, hammer 10.7 on the first frame | 2-5x stronger, 2x longer, slow wobble |
| Whip pans | 0.45 per minute (5 real ones in 18 min). 45-93 px/f for 7-25 f, 2-3 f ramp up and down, **strong directional motion blur**: v13 175-183 (30→93→25), v07 58-90 (~47 vertical), v09 1334-1343 (peak 56) | none on purpose, but 13 un-blurred "fly" moves at 79-488 px/f | |
| Crowd beats | formations stand still while a crane or truck move supplies the motion (v03 51 s, v14 0 s and 125 s) | marching column (story), townsfolk waving and hopping nonstop | keep the march, still the extras |

### 2.2 Our key moves (`story.ts` CAMS)

Each move is measured as above. "Needed" is the glide length that keeps the peak at ≤ 25 px/f (the reference p75), using
smootherstep (peak = 1.875 × distance / duration).

| Key f | Shot | Move | Zoom | Peak now | Needed | Do |
|---|---|---|---|---|---|---|
| 48 | 1 | 129 px | +64 % | 106 px/f | 37 f | glide 37 f |
| 88 | 1 | 338 | +34 % | 94 | 31 f | glide 32 f |
| 190 | 2 | 36 | +24 % | 37 | 13 f | glide 18 f |
| 246 | 2 | 97 | +26 % | 47 | 16 f | glide 18 f |
| 283 | 3 | 150 | +170 % | 164 | 94 f | **cut** (delete the copy of shot 2's framing) |
| 353 | 3 | 346 | +54 % | 112 | 40 f | glide 40 f |
| 444 | 4 | 1574 | −104 % | 373 | 120 f | **cut** (delete key 440) |
| 497 | 4 | 606 | +39 % | 80 | 50 f | **cut** |
| 534 | 5 | 898 | −6 % | 203 | 68 f | **cut** (delete key 530) |
| 585 | 5 | 22 | +20 % | 35 | 11 f | glide 18 f |
| 643 | 6 | 486 | −39 % | 79 | 42 f | **cut** (delete key 640) |
| 717 | 6 | 317 | −126 % | 218 | 73 f | **cut** |
| 768 | 6 | 254 | +38 % | 76 | 28 f | glide 29 f |
| 823 | 7 | 204 | −57 % | 84 | 35 f | glide 35 f (or cut) |
| 871 | 7 | 411 | +88 % | 159 | 58 f | **cut** |
| 925 | 7 | 1437 | −1 % | 276 | 108 f | **cut** |
| 987 | 8 | 2011 | −275 % | 427 | 160 f | **cut** (delete key 984) |
| 1039 | 8 | 2631 | +39 % | 488 | 198 f | **cut**, and kick on the snap |
| 1062 | 8 | 826 | −86 % | 230 | 78 f | **cut** |
| 1099 | 8 | — | — | — | — | already a cut (dur 1) |
| 1217 | 10 | 57 | +24 % | 39 | 14 f | glide 18 f |
| 1560 | 12 | 49 | −35 % | 45 | 20 f | glide 20 f |
| 1685 | 13 | 1045 | +28 % | 115 | 80 f | **cut** |
| 1770 | 14 | 1928 | +75 % | 392 | 150 f | **cut** |
| 1905 | 15 | 15 | +46 % | 76 | 26 f | glide 26 f |
| 1962 | 15 | 164 | −153 % | 202 | 85 f | **crane pull-out**: start ~1935, glide 90 f to the end (peak ≈3 %/f; reference cranes reach 4.6 %/f) |

## 3. Character animation

| Item | Reference (measured) | Ours (from code) | Gap |
|---|---|---|---|
| Drawing rate | **on ones**. A moving character changes every frame; no 2s or 3s holds. Static characters are pixel-identical (mean abs diff 0.15 grey levels). | March poses quantised at 1/120 of a cycle (ones). **Tourists use `q(…, 24)` at 0.39-0.75 Hz, so each pose holds 1.7-3.2 f.** | tourists are on 2s/3s |
| Step length in time | 9-12 f per step (2.5-3.3 steps/s): v04 cowboy 10.6 f, v13 carriers ~9 f, v03 kid ~12 f | march 15 f (2.0 steps/s); tourists 20-38 f (0.8-1.5 steps/s) | march 25-65 % slower; tourists 2-3x slower |
| Body bob, peak to peak | 3-7 % of height, lowest at contact: cowboy 47 px on a 617 px figure = 7.6 % (0.32 head heights); carriers ~4 %; kid ~3 % | front march 14 units = **1.7 %**, stroll **1.0 %**. Side view (from leg geometry) 4.1 % at stomp 1.0 → 9.0 % at stomp 1.5. Lowest at contact (correct). | front view 3-4x too flat |
| Lean | 1° at passing → 5-7° forward at contact, in phase with the bob (cowboy) | side: a constant 3°; front: none | no lean cycle |
| Leg action | side walk: big stride, thigh swings about ±35-45°, and the knee rises until the thigh is nearly level at passing (high-knee strut, v04 650-651 and 661-662; visual estimate) | side: thigh 30°×stomp + 16°×stomp lift, knee 70°×stomp. Front: foot lift 60 u for the march, 27 u for the stroll. | close enough at stomp ≥ 1.35 |
| Feet | **planted**. The stance foot moves with the ground at ≤ 1.1 px/f while the ground moves 7.2 px/f (v04 649-651, tracked). A soft blue-grey contact shadow sits under the foot. | **Side views skate**: column 39 % (stomp 1.0), 20 % (1.35), 13 % (1.5); tourists ~60 %. The legs (250 u = 0.54 m) cannot cover 0.8 m steps at 1.6 m/s and 2 steps/s. | visible in shots 4, 13, 15 |
| Arms | noodle arms hang or hold props; swing too small or hidden to measure on the studied walkers | front: hand ±16 u (±4°); side: hand ±90 u (±22°) | no data, leave as is |
| Idle in holds | **none**: frozen to 0.01-0.8 px over 32 f (v20 sitting). Only acting idles, e.g. the v20 sleeper's head lolls 10-15° in 8-10 f, holds ~20 f, then returns. | standing figures frozen (good); water bob 0.03 m at 0.35 Hz (motivated, good). **Townsfolk wave at 1.4 Hz and the kid hops at 1.1 Hz without a break.** | extras too busy |
| Blinks | 3-4 f long: half, shut ×1-2 (a line), half. Gaps 0.2-2.3 s, typically 0.5-1.5 s (v19: 7 blinks in 4 s, v06: 6 in 4 s). Blinks cover expression swaps. | `blinkAt`: every 3.98 s, 4.3 f, open/shut only, not tied to swaps | 3-5x fewer, no in-between frames |
| Mouth (talking) | smooth shapes changing on ones (line, rect with teeth, open with tongue, wide); r ≈ 0.47 with the voice RMS; the mouth leads by 0-1 f (v10 officer) | no talking characters; expression mouths are static | n/a (narration only) |
| Reaction timing | expression or action change lands 0-3 f **before** the word onset (v03 −1 / −3, v10 0, v14 0). Swaps are instant (1 frame). | `exprMarch` swaps at the onset −1.6..+2.0 f (median ~0), instant | about 2 f late |
| Squash / stretch, smears | none | none | keep |
| Anticipation / impact | jump: 2-3 f crouch (v10). Spear (v14): 3 f to lower, **~6 f held back, a 1-frame thrust**, impact flash + 4-5 f ring, contact on the word onset. No overshoot frames in these sequences. | hammer: 6 f smooth raise, 2 f hold, **3 f** ease-in strike, 9 f burst; contact on the word (good) | no held wind-up, strike too slow, burst too long |
| Line boil | **none** (amplitude 0) | none | keep 0 |
| Turns | real 3D bodies (capsule + sphere); turns take 1-4 f with the face decal sliding round the head (v10). Front→back ~2 f (v16 759→761); back→front can be a 1-frame swap (v16 801→802). | yaw billboards. Front↔side swap and mirror flip happen in 1 f whenever the camera crosses cos 0.57, **including in the middle of a camera move**. | pops during glides |

## 4. Files

**Comparison plots (ours vs reference, same method)**
- `references/motion/ours/burst_profile_ref_vs_ours.png` *(lost)*: median speed profile of a move, aligned on its peak
  (306 reference moves in blue, our 30 in red).
- `references/motion/ours/ours_speed.png` *(lost)*: our whole-film speed timeline, in the same format as the reference
  `references/motion/cam/NN_*_speed.png` *(lost)* and `cam/speed_combo.png`.
- Data: `cam/camstats.json`, `cam/NN_*_rob.npy` (reference) and `ours/ours_rob.npy`, `ours/ours_run_rob.npy` (ours).

**Reference sequences (`references/motion/sheets/` *(lost)*)**

| Topic | Sheets |
|---|---|
| Walks | `v04_640_cowboywalk.jpg`, `v04_645_legs.jpg`, `v04_645_feet.jpg`, `v04_649_footzoom.png`, `v03_465_kidwalk.jpg`, `v03_459_kidbody.jpg`, `v13_846_carrier.jpg`, `v03_44.5_walk_full.jpg`, `v04_21_walk_full.jpg`, `v11_14_walk_full.jpg`, `v13_27_walk_full.jpg`, `v16_24.5_walk_full.jpg` |
| Turns | `v10_8_turn.jpg`, `v16_755_turn_purple.jpg`, `v16_796_turn_orange.jpg` |
| Blinks | `blink_v19_490.jpg`, `blink_v06_30.jpg`, `blink_v10_571.jpg`, `blink_v17_120.jpg`, `v19_blink_zoom.jpg`, `v10_blink_zoom.jpg` |
| Mouths | `v05_1795_mouth.jpg`, `v08_128_cashier_mouth.jpg`, `v10_538_officer_face.jpg` |
| Actions | `v14_40_spear.jpg`, `v10_34_jump.jpg`, `v10_36_jumpzoom.jpg`, `v01_45_arm.jpg` |
| Idle | `v20_30_sit_idle.jpg`, `v20_30_sleep.jpg`, `v10_767_bed.jpg` |
| Crowds | `v03_51_crowd.jpg`, `v14_0_soldiers.jpg`, `v14_125_field.jpg` |
| Whips | `v07_60_whip.jpg`, `v09_1328_whip.jpg` |

Overviews are in `overview/small_*.jpg` and the coordinate grids in `grid/combo*.jpg`.

## 5. Implementation recipe

### 5.1 `story.ts`: camera

**a) Key blend: ease-in-out glides and real cuts.** This replaces the quartic `easeOut` inside `run()`. Keep `easeOut`
itself, because `snapEnd` uses it for the cable physics. Also replace the header comment (line 3) with: "continuous slow
push-ins; symmetric ease-in-out moves ~23 f (10 in / 10 out), peak ~15 px/f at 720p; big reframes are cuts".

```ts
/** reference camera ease: symmetric smootherstep. Peak speed = 1.875 x distance / dur, so keep dur >= 0.075 x distance (720p px) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Partial<Cam> & { pos: V3; look: V3 } };
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
```

Then apply the table in 2.2 to the keys:
- Moves of at most half a frame width (≤ 360 px) and at most 40 % zoom become `glide` with `dur` 18-40.
- Anything bigger becomes `cut: true`. For the boundary keys, simply delete the key that copies the previous shot's framing.

So that the move's fastest frame lands where the snap used to land, start each glide about `dur/2` earlier. This is a
judgment call: camera-to-word timing was not measured.

**b) Holds: push in instead of sliding sideways.** Use this in place of the lateral `drift(...)` on hold keys:

```ts
/** slow dolly toward the look point; the subject grows ~rate per frame.
 *  Reference quiet frames: 0.14 %/f median, 0.34 p75. Emphasis pushes: ~0.6 %/f for ~35 f (+22 %). */
const push = (pos: V3, look: V3, f: number, f0: number, rate = 0.0025): V3 => {
  const k = (1 - rate) ** Math.max(0, f - f0);
  return [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k];
};
// e.g. shot 2: { f: 190, dur: 18, s: (f) => { const look: V3 = [0, 8, 8]; return { pos: push([10, 10.5, -42], look, f, 190, 0.002), look, fov: 42 }; } },
```

Rates:
- 0.0015-0.0035 on every hold.
- 0.006 for about 35 f on the punch words: "pride of the whole town", "starts bouncing", the bolt line, "the best drilled soldiers".

The push stops on an impact: cut, or end the key at the hit frame. On emphasis keys, set `roll` to ±0.06-0.14 rad
(3.6-8°) with `dur` ≥ 18. The current ±0.02-0.06 is fine on calm keys.

**c) Impacts: frame-alternating kicks, no float.** This replaces `SHAKES`, the `k` / `n()` float and the sine shake in
`camAt`:

```ts
// impact kicks (reference v14): image offset flips sign every frame, ~3 px at 720p per unit, gone in 7 f, roll +-0.23 deg per unit
const KICKS: [number, number][] = [[SNAP, 1], [DROP1, 1.6], [59.79, 0.5], [60.33, 0.5], [61.69, 0.7]];
const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.round((t - t0) * FPS);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
```

**d) March cadence (optional, needs the sound agent).**
- **Option A**, closest to the reference (2.6 steps/s = 11.5 f per step):
  `export const MARCH_HZ = 1.3; export const marchPhase = (tau: number) => (((tau * MARCH_HZ) % 1) + 1) % 1;`
  - The deck bounce follows automatically, at 2.6 Hz.
  - Any footstep or stomp sound timed to 2 steps/s must be re-timed to `marchPhase` 0 and 0.5.
  - Together with the stride in 5.2, skating drops to within about ±5 %.
- **Option B**: keep 2 steps/s, the historical quick march. Use stride ×1.25 at stomp ≥ 1.35 (slide ≤ 7 %), and reframe
  shot 4 to a 3/4 front view, where the 28 % slide at stomp 1.0 does not read.

**e) Stable views for billboards (optional).** Pick front or side per key, not per frame, so a soldier never pops in the
middle of a glide:

```ts
/** frame at which the current key's move has finished; world.ts builds the CamInfo for viewOf() from camAt(id, keyEnd(id, f)) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};
```

### 5.2 `toon.ts`: body mechanics

**`bodyFront`: bob.** The reference bobs 3-7 % of height, lowest at contact. Set the march to 5 % (40 u p-p) and the stroll to
3 % (24 u):

```ts
const bob = mode === "march" ? 20 * Math.cos(2 * two * phase) : mode === "stroll" ? 12 * Math.cos(2 * two * phase) : mode === "sit" ? 170 : 0;
```

The legs are drawn from `hipY`, so the low point reads as a knee bend. Nothing else needs to change.

**`bodySide`: lean cycle and stride.**

```ts
export type SideOpts = { phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; stride?: number; pose?: number };
// signature: { ..., stomp = 1, stride = 1, pose = 0 }
legs.push([rad(30 * stomp * stride * Math.sin(q) + 16 * stomp * lift), rad(70 * stomp * lift), k]);
// lean swings with the step like the reference walk: 1 deg at passing, 7 deg at contact (phase 0 / 0.5)
const lean = mode === "push" ? 14 * pose : mode === "march" ? 4 + 3 * Math.cos(2 * two * phase) : 0;
```

**`faceFront` / `bodySide` eyes: half-lid in-between.** `blink` becomes `boolean | number`, where 1 is shut and 0.5 is half.
Pass `skin` in from `bodyFront`.

```ts
const faceFront = (p: Pen, cx: number, cy: number, s: number, expr: Expr, look = 0, blink: boolean | number = false, skin = SKIN) => {
  const lid = blink === true ? 1 : Number(blink) || 0;
  // ... in the eye loop: shut = the existing arc when lid >= 1 (or whistle); default dot eyes get a half-lid when 0 < lid < 1:
  //   p.dot(x + look * 9 * s, ey, 13 * s);
  //   if (lid > 0) { p.ell(x + look * 9 * s, ey - 7 * s, 17 * s, 10 * s, skin, 0); p.stroke([[x - 15 * s, ey - 1 * s], [x + 15 * s, ey - 1 * s]], lw * 0.8); }
  //   else p.dot(x + look * 9 * s - 4 * s, ey - 5 * s, 4 * s, WHITE);
```

In `bodySide`, test `lid >= 1` for the shut arc. For `0 < lid < 1`, draw a 30 u horizontal ink line through the eye instead
of the dot.

### 5.3 `cast.ts`: cast behaviour

**Blinks.** This replaces `blinkAt`:

```ts
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, and a blink across every expression swap */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = { 4: [16.17, 17.3], 5: [19.48, 20.6], 6: [21.9, 23.7], 7: [29.4, 30.6], 8: [SNAP] };
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  for (const ts of swaps) { const k = Math.floor((t - ts + LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; } // shut frames hide the swap
  let s = -2 * hh(i, 9);
  for (let n = 0; s <= t && n < 400; n++) {
    const k = Math.floor((t - s) * FPS);
    if (k >= 0 && k < 4) return LID[k];
    s += 0.5 + 1.8 * hh(i * 31 + n, 13); // next gap 0.5-2.3 s
  }
  return 0;
};
// column(): const blink = expr !== "whistle" ? lidAt(t, i, SWAPS[id]) : 0;   (sitters / townsfolk / officer / park: lidAt(t, i))
```

The pool key already quantises numbers, so this adds only two drawing variants per face: half and shut.

**Reactions land 2 f early.** In `exprMarch`, subtract `LEAD` from every switch time:

```ts
const LEAD = 2 / FPS; // reference expression and action changes land 0-3 f before the word onset
case 4: return t < 16.17 - LEAD ? { expr: i % 2 ? "neutral" : "stern", look: 0 } : t < 17.3 - LEAD ? { expr: lau ? "shock" : "nervous", look: 0 } : { expr: "neutral", look: 0 };
```

Do the same for the times in cases 5-8. Define `LEAD` once at the top of the module, before `lidAt` and `CHEER` use it.

**Column: stride matched to the walking speed.** In `column()`:

```ts
// side-view stride so the stance foot keeps pace with the column (Option A cadence 2.6 steps/s: slide within about +-5 %)
const so: SideOpts = { phase: mode === "march" ? ph : 0, expr, mode: mode === "march" ? "march" : "stand", blink, stomp: st, stride: Math.max(0.9, 1.4 - (st - 1)) };
// Option B (2 steps/s): stride: st >= 1.3 ? 1.25 : 1.4
```

**Tourists: on ones, a real stroll cadence, no skating.** In `tourists()`:

```ts
const phase = q(((t - t0) * 1.2 + hh(i, 5)) % 1, 30); // 2.4 steps/s, 25 f per cycle, a new pose every frame (was sp/1.4 Hz, 24 poses = 2-3 f holds)
const so: SideOpts = { mode: "march", phase, expr, stomp: 0.82 * sp }; // stride grows with walking speed: no skating
```

**Extras hold still except on cue.** The reference background crowds are frozen. In `townsfolkAt`, gate the wave and the hop
with these cue windows (taken from `words.json`):

```ts
const CHEER: [number, number][] = [[8.01 - LEAD, 9.45], [65.96 - LEAD, 67.5]]; // "pride of the whole town", "like a crowd of tourists"
const on = CHEER.some(([a, b]) => t >= a && t < b);
const hop = kid && on ? Math.max(0, Math.sin(t * 7 + i)) * 0.18 : 0;
const fo: FrontOpts = { mode: "stand", expr, arms: i % 3 === 2 || !on ? undefined : wave(t, i, 420), blink: lidAt(t, i + 40) };
```

**Sitters.**
- Water sitters keep the bob; it is motivated by the water.
- Bank sitters stay frozen apart from one acting beat, the reference sleeper loll:

```ts
/** head loll: 12 deg in 9 f, hold 20 f, back in 9 f (reference v20 sleeper); use as FrontOpts.headTilt for "dazed" sitters, staggered by hh(i) */
const loll = (t: number, t0: number) => { const n = (t - t0) * FPS; return n < 0 || n > 38 ? 0 : 12 * (n < 9 ? smooth(n / 9) : n < 29 ? 1 : 1 - smooth((n - 29) / 9)); };
```

**Officer hammer: held wind-up, 1-frame strike, short burst.** This replaces `hammerK`:

```ts
// reference action timing (v14 spear): short wind-up, ~6 f held at the top, 1-frame strike, contact on the word onset
const hammerK = (t: number) => {
  let k = 1;
  for (const th of HITS) {
    const n = (t - th) * FPS; // frames to contact
    if (n >= -11 && n < -7) k = Math.min(k, 1 - smooth((n + 11) / 4)); // wind-up 4 f
    else if (n >= -7 && n < 0) k = 0; // held at the top 7 f; first frame with n >= 0 is the hit
  }
  return k;
};
// officer(): burst window th .. th + 5 / FPS (was 0.3 s = 9 f); reference ring is 4-5 f
```

**Settings to leave as they are:**
- line boil 0;
- no squash/stretch or smears;
- no breathing or idle loops on standing figures;
- march poses on ones;
- whistle notes.

### 5.4 `Bridge.tsx`: whip blur (optional, at most one whip)

Only add a whip if it gets blur. The reference whips are 45-93 px/f over 7-25 f with a 2-3 f ramp, always smeared. Set `vel`
each frame to the camera's screen motion between `f` and `f+1` (in UV units) × 0.5 shutter, and 0 otherwise:

```ts
import { Effect } from "postprocessing";
import { Uniform, Vector2 } from "three";
const frag = /* glsl */ `
uniform vec2 vel;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (dot(vel, vel) < 1e-8) { outputColor = inputColor; return; }
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 12; i++) acc += texture2D(inputBuffer, uv + vel * (float(i) / 11.0 - 0.5));
  outputColor = acc / 12.0;
}`;
export class WhipBlur extends Effect { constructor() { super("WhipBlur", frag, { uniforms: new Map([["vel", new Uniform(new Vector2())]]) }); } }
```

## 6. Top 5 changes, ranked by visual impact

1. **Turn the fly-snaps into cuts and everything else into glides** (`story.ts`: `run`, `Key`, `CAMS`; table 2.2).
   - Today, 13 key moves travel 0.7-3.7 frame widths or zoom by up to 275 % in 3-8 frames, at 79-488 px/f with no blur.
   - The reference moves peak at 14-16 px/f and ease in and out over ~23 f. Its whips (≤ 93 px/f) always carry heavy blur.
   - This is the biggest "cheap" tell in our film.
2. **Push in on every hold; roll on emphasis beats** (`story.ts` CAMS: `push()` instead of `drift()`).
   - Base 0.15-0.35 %/f, and 0.6 %/f for ~35 f on punch words.
   - Rolls of 4-8° glided over ≥ 18 f.
   - Stop the push on impacts.
3. **Walk and march mechanics** (`toon.ts` `bodyFront` / `bodySide`; `cast.ts` `column` / `tourists`; optional
   `marchPhase`).
   - Front bob 1.7 % → 5 % (march) and 1 % → 3 % (stroll).
   - Side lean cycles from 1° to 7°.
   - Stride tied to speed, so feet stop skating.
   - Tourists stroll at 2.4 steps/s on ones.
4. **Blinks and reaction lead** (`cast.ts` `lidAt` / `exprMarch`; `toon.ts` `faceFront`).
   - Blink gaps of 0.5-2.3 s.
   - 4-frame half / shut / shut / half shape.
   - A blink across every expression swap.
   - Swaps 2 f before the word.
5. **Impact grammar** (`story.ts` `camAt` → `kickAt`; `cast.ts` `hammerK`).
   - Replace the 15-frame 6.4 Hz wobble with 7-frame kicks that flip sign every frame (~3 px at 720p, roll ±0.23°).
   - Hammer: held wind-up, a 1-frame strike on the word, a 5-frame burst.
   - Delete the invisible float.

Next in line:
- background townsfolk frozen except on cue;
- stable billboard views during glides;
- at most one blurred whip.

## 7. Limits

- **Ours is computed, not rendered.** The camera numbers are exact to the code; the walk numbers are exact to the drawing
  formulas.
- **The stride / slide figures are approximate.** They come from `bodySide`'s lowest-foot rule; the true contact depends on
  the boot ellipse.
- **Reference walk numbers rest on few clean walkers** (v04 cowboy, v13 carriers, v03 kid), because most of the reference
  is acting rather than walking. Leg angles are visual estimates from the sheets. Arm swing could not be measured.
- **Judgment calls, not measurements:**
  - starting glides `dur/2` early;
  - the cue windows for the extras;
  - the loll staggering;
  - keeping 2 steps/s as Option B.


---
## FILE: references/reports/outlines.md

# Outlines (black ink lines on the 3D world): reference vs ours

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). Re-derived: edge-ink coverage **40.6 %** all frames / **44.3 %** day (confirmed 45.1 %); character outline core #231218. **Carried, not re-derived:** the 66 per-edge scans of §2.1 (re-run any one with `tools/measure/ink_scan.py --scan`).
> The working folders this report cites (`references/outlines/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Work folder: `references/outlines/` *(lost)* (scripts, crops, sheets, results, recipe, toy test harness).
Private study only. Nothing under `your Remotion project` was edited; no new stills were rendered.

## 1. The gap in one paragraph

In the reference, **74 % of the geometry edges I scanned carry a black line (36 of 49)**: silhouettes against sky,
depth jumps between objects, convex creases (box corners, table tops, wall tops, window frames) and contacts
(object on floor). Lines are **~3 px wide at 1080p**, near-black in focus, crisp (anti-aliased only), and they
**stay about the same width on screen** as objects get smaller, so the depth of field later blurs them along with
the background. **In our stills, 0 of 20 scans across the same kinds of edges show a line.** The "lines" you see
in our frames are the characters' own Canvas2D outlines and texture strokes. The current `ink.ts` cannot work in
the current chain: the DOF in the same merged EffectPass erases it, and its Laplacian of 1/z cannot see creases at
all (see section 4).

## 2. Measurements

Method: perpendicular luma scans (averaged over 5 px across the scan, 0.25 px steps) through single edges.
`EW` = equivalent full-ink width (area of the dip / (background - ink luma 12)), which does not depend on blur.
A line counts as "present" if it is at least 35 % darker than the lighter side and FWHM ≤ 5 px at 720p. Reference
frames are 720x1280, so x1.5 gives 1080p. Ours are 540x960, so x2. The caption band (60-74 % of height) is masked
in all frame statistics. Caption outlines were measured separately only for calibration.
Scripts: `scanline.py`, `scans.py`, `scan_defs.py` (66 reference scans), `ours_scan_defs.py` (20 of ours),
`rise.py`, `density.py`, `edgeink.py`, `lineprof.py` (first pass, 32 boxes). Raw results: `results/*.json|csv`.

### 2.1 Reference, per edge type (66 scans, 8 videos with scans + 6 more in the first pass)

| edge type | scans | with line | EW @1080 px median (IQR) | FWHM @1080 | core luma median | core RGB median |
|---|---|---|---|---|---|---|
| depth jump (object vs farther object) | 26 | 19 | **3.09** (2.38-4.46) | 3.4 | 19 | (48,13,9) |
| silhouette vs sky | 8 | 6 | **3.04** (2.06-3.73) | 3.4 | 51 | (68,46,38) |
| convex crease (same object, no depth jump) | 10 | 8 | **2.17** (1.85-3.16) | 3.2 | 34 | (50,29,10) |
| contact (object meets floor or ground) | 5 | 3 | **2.42** (1.70-3.04) | 3.4 | 30 | (58,24,17) |
| painted texture line (planks, tiles, grout) | 7 | 1 | 3.66 (soft) | 6.4 | 68 | (111,60,17) |
| expected but absent: wall/floor, baseboard, sea horizon | 3 | **0** | - | - | - | - |
| character outline (drawn, not from the 3D) | 5 | 4 | 4.57 (3.57-5.17) | 5.4 | 41 | (42,40,33) |
| caption outline (calibration) | 2 | 2 | 5.87 | 5.4 | 0 | (0,0,0) |

* **Colour:** the ink is black or near-black. In-focus near lines reach luma 0-10 (v15 arch: core 6-7). The
  coloured core RGB medians come from 4:2:0 chroma subsampling, which smears the neighbouring surface hue into
  lines 2-3 px wide, and from DOF and atmosphere lightening the farther ones. Use a neutral near-black, `#0b0a0c`.
* **Softness:** the 10-90 % rise of world lines is **1.45 px @720** (median, n=46 flanks), against **1.58 px** for
  the crisp vector captions. So the lines are as sharp as the encode allows: anti-aliased, not blurred. They only
  go soft where the DOF blurs the whole background (v12 rock arch, v07 near snow mound).
* **Distance:** geometry lines near / mid / far have median EW **3.09 / 2.82 / 3.04 px** (n = 17 / 15 / 4 with
  line). The clean series is v15's receding arches: **3.36 → 2.82 → 2.15 px**, with core **7 → 16 → 50**, while
  the arch geometry shrinks about 4x. So the width stays nearly constant on screen, with a mild thinning and
  lightening far away. It does not scale with perspective.
* **Doubles:** none. The world ink never draws a box around the character cards, and characters are not
  outlined twice. Character outlines are their own drawn, thicker strokes (4.6 px).
* **Which edges get lines:** silhouettes, depth jumps, convex creases and object contacts do. Room-shell concave
  junctions (wall/floor, baseboard) and the sea horizon do not. Contacts behave like an object's own contour
  meeting the floor (barrel/deck 3.7 px, stump/floor), and they are weak for walls standing on grass.
* **Texture lines are painted.** Plank seams, tile grout and ceiling grids are soft, wide, tinted dark bands
  (core luma ~68, dark brown on wood). They scale with perspective and blur with DOF. Only 1 of 7 passes the
  "line" test. They are part of the textures, not the ink pass.

### 2.2 Ours, same scans (20 scans on c_1042, c_1050, c_1075, c_140, c_1340, c_1450, c_1800, b_470)

| edge type | scans | with line |
|---|---|---|
| silhouette vs sky (tower cone, parapets, roof) | 6 | **0** |
| depth jump (lamp posts vs water, wheel rim, far towers) | 10 | **0** |
| convex crease (quay wall top, railing box, deck beam) | 3 | **0** |
| contact (plinth on cobble) | 1 | **0** |

### 2.3 Whole frames (all 20 reference videos, one frame every 3 s ≈ 357 frames; 39 of our b_/c_ stills; 540x960 scale)

| metric | reference | ours | ours, world shots c_ |
|---|---|---|---|
| dark-stroke pixels (`density.py`), line % / black % | 1.70 / 0.81 | 1.95 / 0.96 | - |
| share of strong edges with ink on them (`edgeink.py`) | **45.1 %** | **33.4 %** | **27.4 %** (world-only shots 6-23 %) |

Our stroke density looks similar only because of the character outlines and the painted facade strokes. On the
3D edges themselves, ours have no ink.

## 3. Technique decision

* The lines sit on **geometry edges** (contours, silhouettes, depth jumps, convex creases, contacts). Their
  **screen width is nearly constant** (3.4 → 2.2 px from near to far). They are **anti-aliased and crisp**,
  near-black, applied **before the depth of field** (they blur with the background), and **not drawn on the
  character cards**. This looks like Blender Freestyle or Grease Pencil Line Art output (constant-pixel thickness
  for contour, crease and border lines) composited before the DOF.
* **Not an inverted hull.** A hull only gives silhouettes, scales with perspective, cannot draw crease or contact
  lines, and would outline the billboards.
* **Our equivalent:** a screen-space **depth + normal edge pass**. Render a world-only normal and depth buffer,
  detect edges with a scale-normalised depth test and a normal-angle test, set the width with the sampling
  radius, anti-alias, and composite before the DOF. Painted texture lines stay in `paint.ts`.

## 4. Why ours shows almost none (old `ink.ts` + `Bridge.tsx`)

1. **DOF erases it.** R3F's `<EffectComposer>` merges consecutive Effects into one EffectPass, so Ink, DOF, Bloom
   and Tone run in one shader. The DOF output is `inputColor*(1-cocFar) + colorFar`, where `colorFar` is blurred
   from the EffectPass input buffer, which has no ink. So wherever the CoC > 0, the ink is replaced by un-inked
   blur. Most of the world is out of focus, so most lines vanish, and the background has none at all.
2. **Creases and contacts are mathematically invisible.** On a plane, the Laplacian of 1/z is 0. Across a box
   corner it is only |tanθ1 − tanθ2| / f_px (f = 2637 px for a 40° FOV at 1920 px). For a 45° corner that is
   **7.6e-4, 79x below the 0.06 threshold**. Only real depth jumps can fire.
3. **The two-sided Laplacian** puts half of each line on the far side (sky or background), which the DOF then
   erases. What is left is ≤ 2 px wide.
4. **`farFade` 130-260 m** removes towers and hills completely.
5. **`#221f2e` at strength 0.92, blended in linear light**, gives a grey core (luma 60-80) and a line that looks
   ~30 % thinner.

## 5. Recipe for our stack (postprocessing 6.37.2, three 0.175, R3F postprocessing 3.0.4)

### 5.1 Replace `src/videos/bridge/ink.ts` with `recipe/ink.ts`

The file is complete and type-checked (tsc against reel-kit's three and postprocessing types). It has been run in
WebGL with this exact stack: MSAA 4, HalfFloat buffers, DOF, Bloom, Neutral tone mapping, with 0 GL errors. Full
source is in the appendix.

Design:

* **`InkPass extends Pass` (not an Effect),** so R3F keeps it as its own pass and does not merge it with the DOF.
  `needsSwap = false`: it composites into a temp target and copies back into the input buffer (colour only), so
  the composer's depth texture is untouched. `needsDepthTexture = true` gives it the main depth for occlusion
  tests.
* **Own world-only normal + depth target** (HalfFloat, Nearest, `DepthTexture` UnsignedInt, no MSAA). The scene is
  rendered once more with `scene.overrideMaterial = normalMat`, the camera with layer `NOINK` (3) disabled,
  `background = null`, and `shadowMap.autoUpdate = false`, so shadow maps are not re-rendered and keep the
  billboards' shadows. `normalMat.onBeforeRender` copies each object's `map` + `alphaTest` (including
  multi-material groups), so cut-out world planes like the sign board and church clock keep their shape. Verified:
  a round alpha-tested disc gets a round outline (`test/shots/harness_cutout_disc_4x.jpg`). It works for Mesh and
  InstancedMesh, and for geometry without normals (it falls back to derivative normals).
* **Depth edges:** the signed 2nd difference of 1/z, `s = (1/z1 + 1/z2 - 2/zc)·zc`, is linearised and
  scale-normalised. It is exactly 0 on any plane, so grazing floors produce no false lines. Only the **near side**
  is inked: `smoothstep(depthLo 0.02, depthHi 0.05, -s)`. Thin ropes and poles become solid lines, as in the
  reference.
* **Crease edges:** a normal-angle test at the same depth (|Δz| < 2 % of z), `1 - smoothstep(cos 65°, cos 50°, n0·nq)`.
  It is two-sided, its width is `creaseScale` 0.64 x the silhouette width, and concave folds (the neighbour is in
  front of the tangent plane) are drawn at `concaveGain` 0.7. That gives contact lines where objects meet the
  ground. Set it to 0 for interiors, where the reference has none.
* **Width from the sampling radius:** 4 directions (x, y and both diagonals), 1..6 px steps, with continuous
  coverage `clamp(w + 0.5 - d, 0, 1)`. That gives no width popping and built-in AA. The width follows the
  measured screen-constant behaviour: `widthNear 3.4 px @ 6 m → widthFar 2.2 px @ 90 m` (log distance), opacity
  ×0.75 at 90 m, faded out over **150-450 m**.
* **Occlusion by characters:** if the main depth has something nearer than the world (a billboard), no world ink
  is drawn there. Characters keep only their own outlines, with no doubles and no rectangles.
* **Composite:** a 3x3 tent filter (AA) over the mask, blended in display gamma like Canvas2D, colour `#0b0a0c`,
  strength 1.0. Measured EW in the toy scene: **3.7 / 3.2 / 2.6 / 1.5 / 1.1 px at 3 / 12 / 25 / 90 / 200 m**
  (silhouettes, 1080p) and **2.3 → 0.9 px** for creases. The reference is 3.4 → 2.8 → 2.2 px for silhouettes and
  depth jumps, and 2.2 px for creases.

### 5.2 `Bridge.tsx` (`Inner`), the only wiring change

```tsx
import { InkPass } from "./ink";                     // was: import { InkEffect } from "./ink";
// const { camera, scene } = useThree();             // already there
const fx = useMemo(() => {
  const dof = new DepthOfFieldEffect(camera, { worldFocusRange: 4, bokehScale: 2, resolutionScale: 0.5 });
  dof.target = target;
  return {
    dof,
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),   // was: new InkEffect()
    bloom: new BloomEffect({ intensity: 0.3, luminanceThreshold: 0.86, luminanceSmoothing: 0.1, mipmapBlur: true }),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
  };
}, [camera, scene, target]);
useEffect(() => () => fx.ink.dispose(), [fx]);

const post = useMemo(() => (
  <EffectComposer multisampling={4}>
    <primitive object={fx.bloom} dispose={null} />   {/* 1. own EffectPass: bloom from the un-inked image */}
    <primitive object={fx.ink} dispose={null} />     {/* 2. InkPass (a Pass, never merged)             */}
    <primitive object={fx.dof} dispose={null} />     {/* 3. DOF + tone merged: DOF blurs the lines too  */}
    <primitive object={fx.tone} dispose={null} />
  </EffectComposer>
), [fx]);
```

* **Order: bloom → ink → DOF + tone.** If bloom runs after the ink, the bloom halo lifts the line cores (core 0 →
  53) and thins lines by 22-28 % near bright sky. With bloom first, I measured EW 3.65 and core 0.
* **Keep `multisampling={4}`.** InkPass reads the resolved MSAA colour and writes back into it, which is safe. With
  `multisampling={0}`, the bloom-first order creates a depth-texture feedback loop. In that case use
  ink → dof → bloom → tone and raise the bloom `luminanceThreshold` to ≥ 0.95.
* The existing per-frame DOF code (`worldFocusRange = max(2.5, dist*0.55)`, `bokehScale`) is unchanged.
* The InkPass constructor calls `camera.layers.enable(NOINK)`, so the main render and the shadow maps still
  include NOINK objects.

### 5.3 Layers: keep camera-facing cards, sky and smoke out of the ink

```ts
import { NOINK } from "./ink";
// cast.ts  Actor constructor and Fx constructor, after the mesh is created:
this.mesh.layers.set(NOINK);          // billboards: no rectangle outline, no holes in world lines
// world.ts
this.sky.layers.set(NOINK);           // gradient sky sphere
cloudMesh.layers.set(NOINK);          // every sprite cloud (loop where they are created)
smokeMesh.layers.set(NOINK);          // every smoke card
// optional: the hammered sign board (it has its own drawn outline) -> NOINK
```

* `layers.set` does not propagate to children. For groups, use `g.traverse(o => o.layers.set(NOINK))`.
* Water stays on layer 0 (quay and water contact lines). If the water uses vertex displacement in a custom
  shader, put it on NOINK, or the occlusion test will drop lines on wave crests.
* Any `THREE.Line` or `Points` objects go on NOINK.
* Lazily created actors and effects go through the Actor and Fx constructors, so they are covered automatically.

### 5.4 Tuning and debugging (live: `fx.ink.set({...})`; view: `fx.ink.debug = 1` mask, `2` world normals)

| option | default | meaning | sensible range |
|---|---|---|---|
| `color` | `#0b0a0c` | ink colour (sRGB) | keep neutral near-black |
| `strength` | 1.0 | max opacity | 0.9-1.0 |
| `widthNear` / `widthFar` | 3.4 / 2.2 px | silhouette width at `distNear` 6 m / `distFar` 90 m (1080x1920) | 3.0-4.0 / 1.8-2.6 |
| `creaseScale` | 0.64 | crease width / silhouette width | 0.55-0.75 |
| `depthLo` / `depthHi` | 0.02 / 0.05 | relative 1/z jump where lines start / are full | raise if floors get lines |
| `angleLo` / `angleHi` | 50° / 65° | crease angle start / full | 40-60 / 60-75 |
| `concaveGain` | 0.7 | contact / inner-corner lines | 0 indoors, 0.5-0.8 outdoors |
| `farOpacity` | 0.75 | opacity at 90 m | 0.6-0.9 |
| `fadeNear` / `fadeFar` | 150 / 450 m | far fade-out | keep far towers inked |

Cost: one extra world render (normals) plus a full-resolution mask with ≤ 96 depth fetches per pixel. That is
~30-60 ms per frame in the toy harness, which is fine for Remotion's offline render.

### 5.5 Painted texture lines (yes, needed, in `paint.ts`, not in the post pass)

The reference paints plank seams and butt joints, tile grout, ceiling grids, roof-tile rows and cobble gaps into
the textures. They are dark **tints** of the material, not black (wood seams ≈ (111,60,17) on a lighter brown,
core luma ~60-70), soft, and they scale with perspective.

* Deck planks: seams and butt joints. Quay and bridge stone: mortar. Roofs: tile rows. Facades: window and
  shutter frames. Cobbles: gaps.
* Colour = local colour × 0.35-0.45, alpha 0.8-0.9. Width chosen to land at **1.2-2 px at 1080p** at the typical
  shot distance: texture px = screen px × texels per metre / screen px per metre.
* Never paint a border along an edge that is also a geometry edge (box edges, plank ends at a beam). The InkPass
  already draws that one, and painting it too gives the double line the reference never has.
* The facade `INKL` stroke `rgba(40,30,40,0.85)` should become a warmer tint of the facade colour, kept lighter
  than the geometry ink.

## 6. Comparison images (all in `references/outlines/` *(lost)*)

* `sheets/final_crops_1.jpg`, `final_crops_2.jpg`, `final_crops_3.jpg`: **76 crops from 14 videos**, 64x64 source
  px at 4x nearest-neighbour, each labelled with edge type, EW @1080 and core.
* `sheets/side_by_side.jpg`: **7 reference-vs-ours pairs** at the same share of frame width. Pairs: roof vs sky,
  shed vs sky, barrel depth jump, wall-top crease, window-frame crease, contact, far arch. Ours show no line in
  every pair.
* `sheets/scan_01..09.jpg`: 66 reference scans, each with the scan line and the detected line marked.
  `sheets/ours_01..03.jpg`: our 20 scans. `sheets/pass1_01..04.jpg`: 32-box first pass.
  `sheets/v01..v20.jpg`: frame grids. `crops/`: 118 single crops.
* `test/shots/harness_final.jpg`: the new InkPass in the toy scene (bloom → ink → DOF), with the actor card
  excluded and its own outline intact. `test/shots/harness_mask.jpg`: the ink mask (silhouettes, creases,
  contacts, rail). `test/shots/harness_cutout_disc_4x.jpg`: the alpha cut-out keeps a round outline.
* Test harness: `test/main.ts` + `test/index.html` (bundle `test/bundle.js`; params `?debug=1|2`, `?dof=0`,
  `?ink=0`, `?bloomfirst=1`, `?calib=1`, `?crop=x,y,w,h`). It is a standalone toy scene, not our video.

## 7. Top 5 changes by visual impact

1. **Swap `InkEffect` for `InkPass` and order the composer bloom → ink → DOF + tone** (section 5.2). The lines then
   survive the DOF and blur with the background, as in the reference. This is the difference between no lines
   and lines everywhere.
2. **Normal-based creases and contacts** (built into InkPass). Box and house corners, stairs, deck and beam edges,
   wall tops and objects standing on the ground get lines. That is about a third of the reference's lines, and the
   old Laplacian cannot see them at all.
3. **Reference widths and colour:** silhouettes 3.4 → 2.2 px (6 → 90 m, log distance), creases ×0.64, `#0b0a0c`
   at strength 1.0 blended in display gamma, far opacity 0.75, fade 150-450 m instead of 130-260 m.
4. **`NOINK` layer for billboards, effect cards, sky, clouds and smoke, plus alpha cut-out support** (section
   5.3). No rectangles or holes around characters, no double outlines, and characters keep their own 4.6 px
   drawn outline.
5. **Painted texture lines in `paint.ts`** (section 5.5): plank seams, mortar, roof rows and window frames as soft
   dark tints, never duplicating geometry edges.

## Appendix: full `recipe/ink.ts` (drop-in replacement for `src/videos/bridge/ink.ts`)

```ts
// Ink outlines for the 3D world, matched to the reference measurements (reports/outlines.md).
// Drop-in replacement for src/videos/bridge/ink.ts (postprocessing 6.37.2 + three 0.175).
//
// How it works
//  1. Re-render the WORLD ONLY (camera layer 0) into a non-MSAA target: view-space normal (rgb), coverage (a) and
//     a depth texture. Character billboards, effect cards, sky, clouds and smoke live on layer NOINK, so they never
//     get rectangle outlines and never cut holes into the world's lines.
//  2. Edge mask (full resolution), pixel steps 1..6 along x, y and both diagonals:
//       depth  - signed 2nd difference of 1/z (exactly 0 on any plane, so no grazing-angle false lines) -> only the
//                NEAR side of a depth jump is inked, as a band `width` px wide (silhouettes vs sky, object vs object,
//                thin ropes become solid lines like the reference);
//       crease - normal angle > ~50 deg to a neighbour at the same depth, two-sided band ~0.64*width px wide,
//                concave folds (object meets ground, inner corners) at 0.7 strength;
//       coverage is continuous in the width (no width popping when the camera moves), width shrinks a little with
//       distance (3.4 px at 6 m -> 2.2 px at 90 m, log-distance), opacity to 0.75, fades out by 450 m;
//       no ink where the main depth buffer has something nearer than the world (characters / cards in front).
//  3. Composite: 3x3 tent-filtered mask (anti-aliasing), near-black ink blended in display gamma (like Canvas2D),
//     written back into the input buffer (colour only; the composer's depth texture stays intact).
//     This is a Pass (not an Effect), so R3F's <EffectComposer> keeps it as its own pass BEFORE the merged
//     DOF + Bloom + ToneMapping EffectPass: the depth of field then blurs the lines together with the background.
// Verified in a toy scene with this exact stack (MSAA 4, HalfFloat, DOF/Bloom/Neutral): compiles, no GL errors,
// measured EW 3.7 / 3.2 / 2.6 / 1.5 / 1.1 px at 3 / 12 / 25 / 90 / 200 m (silhouettes) and 2.3 -> 0.9 px (creases).
import * as THREE from "three";
import { Pass } from "postprocessing";

/** Layer for things that must never be outlined (camera-facing sprites, sky, clouds, smoke). */
export const NOINK = 3;

export type InkOptions = {
  color?: THREE.ColorRepresentation; // sRGB hex of the ink
  strength?: number; // max opacity
  widthNear?: number; // silhouette / depth-jump line width in px at distNear (1080x1920 output)
  widthFar?: number; // ... at distFar
  distNear?: number; // m
  distFar?: number; // m
  creaseScale?: number; // crease line width / silhouette line width
  depthLo?: number; // relative depth jump (1 - z_near / z_far) where lines start
  depthHi?: number; // ... where they are full strength
  angleLo?: number; // crease angle (deg) where lines start
  angleHi?: number; // ... where they are full strength
  concaveGain?: number; // strength of concave folds (object meets ground, inner corners)
  farOpacity?: number; // opacity multiplier reached at distFar
  fadeNear?: number; // m: start of the far fade-out
  fadeFar?: number; // m: lines gone
};

const DEF: Required<InkOptions> = {
  color: "#0b0a0c", strength: 1.0,
  widthNear: 3.4, widthFar: 2.2, distNear: 6, distFar: 90, creaseScale: 0.64,
  depthLo: 0.02, depthHi: 0.05, angleLo: 50, angleHi: 65, concaveGain: 0.7,
  farOpacity: 0.75, fadeNear: 150, fadeFar: 450,
};

const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// world-only normal pass (scene.overrideMaterial); works for Mesh and InstancedMesh. Cut-out materials
// (map + alphaTest, e.g. the sign board, the church clock) keep their shape: see onBeforeRender in the constructor.
const NORMAL_VERT = /* glsl */ `
#include <common>
uniform mat3 cutUv;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  vN = transformedNormal;
  vCut = (cutUv * vec3(uv, 1.0)).xy;
  #include <begin_vertex>
  #include <project_vertex>
  vV = mvPosition.xyz;
}`;
const NORMAL_FRAG = /* glsl */ `
uniform sampler2D tCut;
uniform float cut;
varying vec3 vN;
varying vec3 vV;
varying vec2 vCut;
void main() {
  if (cut > 0.0 && texture2D(tCut, vCut).a < cut) discard;
  vec3 n;
  if (dot(vN, vN) < 1e-8) n = normalize(cross(dFdx(vV), dFdy(vV)));   // geometry without normals
  else n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);            // back faces of double-sided planes
  gl_FragColor = vec4(n, 1.0);
}`;

const MASK_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform sampler2D tMainDepth;
uniform vec2 texel;
uniform float cNear;
uniform float cFar;
uniform float p00;
uniform float p11;
uniform float wNear;
uniform float wFar;
uniform float dNear;
uniform float dFar;
uniform float creaseScale;
uniform float depthLo;
uniform float depthHi;
uniform float cosLo;
uniform float cosHi;
uniform float concaveGain;
uniform float farOpacity;
uniform float fadeNear;
uniform float fadeFar;
uniform float strength;
uniform float useMain;
varying vec2 vUv;

// pixel steps along x, y and both diagonals, and their length in px
const vec2 STEP[4] = vec2[4](vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0), vec2(1.0, -1.0));
const float SLEN[4] = float[4](1.0, 1.0, 1.41421, 1.41421);
#define RMAX 6

// textureLod: explicit LOD inside loops (nearest-filtered targets, no derivatives needed)
float dist(sampler2D t, vec2 uv) { return -perspectiveDepthToViewZ(textureLod(t, uv, 0.0).x, cNear, cFar); }
vec3 viewPos(vec2 uv, float d) { vec2 n = uv * 2.0 - 1.0; return vec3(n.x * d / p00, n.y * d / p11, -d); }

// crease strength between this pixel (n0, P0) and a neighbour
float crease(vec3 n0, vec3 P0, float zc, vec2 uq, float zq) {
  vec4 nq = textureLod(tNormal, uq, 0.0);
  if (nq.a < 0.5 || abs(zq - zc) > zc * depthLo) return 0.0;       // sky / depth jump: not a crease
  float k = 1.0 - smoothstep(cosHi, cosLo, dot(n0, nq.xyz));
  if (dot(viewPos(uq, zq) - P0, n0) > 0.0) k *= concaveGain;        // neighbour in front of our tangent plane: concave
  return k;
}

void main() {
  vec4 nc = textureLod(tNormal, vUv, 0.0);
  if (nc.a < 0.5) { gl_FragColor = vec4(0.0); return; }          // sky / empty: ink lives on the near object only
  float zc = dist(tDepth, vUv);

  // characters, cards etc. (not in the world buffer) in front of this pixel: no world ink over them
  if (useMain > 0.5) {
    float zm = dist(tMainDepth, vUv);
    zm = min(zm, dist(tMainDepth, vUv + vec2(texel.x, 0.0)));
    zm = min(zm, dist(tMainDepth, vUv - vec2(texel.x, 0.0)));
    zm = min(zm, dist(tMainDepth, vUv + vec2(0.0, texel.y)));
    zm = min(zm, dist(tMainDepth, vUv - vec2(0.0, texel.y)));
    if (zm < zc * 0.985 - 0.03) { gl_FragColor = vec4(0.0); return; }
  }

  float t = clamp(log(zc / dNear) / log(dFar / dNear), 0.0, 1.0);
  float w = mix(wNear, wFar, t);                     // silhouette line width (px) at this distance, near side only
  float hc = 0.5 * w * creaseScale;                  // crease line half width (px), drawn on both faces
  float Wc = 1.0 / zc;
  vec3 n0 = nc.xyz;
  vec3 P0 = viewPos(vUv, zc);
  float eD = 0.0, eN = 0.0;
  for (int a = 0; a < 4; a++) {
    for (int r = 1; r <= RMAX; r++) {
      vec2 o = STEP[a] * texel * float(r);
      float d = (float(r) - 0.5) * SLEN[a];          // distance of this pixel's centre to an edge first seen at r
      float cw = clamp(w + 0.5 - d, 0.0, 1.0);       // continuous coverage -> no width popping, built-in AA
      float ch = clamp(hc + 0.5 - d, 0.0, 1.0);
      if (cw <= 0.0 && ch <= 0.0) break;
      float z1 = dist(tDepth, vUv - o), z2 = dist(tDepth, vUv + o);
      // depth jump: this pixel is in front of its neighbours (2nd difference of 1/z < 0; exactly 0 on planes)
      float s = (1.0 / z1 + 1.0 / z2 - 2.0 * Wc) / Wc;
      eD = max(eD, smoothstep(depthLo, depthHi, -s) * cw);
      // crease: normal turns towards a neighbour at the same depth
      if (ch > 0.0) eN = max(eN, max(crease(n0, P0, zc, vUv - o, z1), crease(n0, P0, zc, vUv + o, z2)) * ch);
    }
  }

  float ink = max(eD, eN) * strength * mix(1.0, farOpacity, t) * (1.0 - smoothstep(fadeNear, fadeFar, zc));
  gl_FragColor = vec4(ink, 0.0, 0.0, 1.0);
}`;

const COMP_FRAG = /* glsl */ `
uniform sampler2D inputBuffer;
uniform sampler2D tMask;
uniform sampler2D tNormal;
uniform vec2 texel;
uniform vec3 inkColor;
uniform int debug;
varying vec2 vUv;
float m(float x, float y) { return texture2D(tMask, vUv + vec2(x, y) * texel).r; }
void main() {
  float a = (4.0 * m(0.0, 0.0)
    + 2.0 * (m(1.0, 0.0) + m(-1.0, 0.0) + m(0.0, 1.0) + m(0.0, -1.0))
    + m(1.0, 1.0) + m(-1.0, 1.0) + m(1.0, -1.0) + m(-1.0, -1.0)) / 16.0;   // 1-2-1 tent = anti-aliasing
  vec4 c = texture2D(inputBuffer, vUv);
  if (debug == 1) { gl_FragColor = vec4(vec3(1.0 - a), 1.0); return; }               // mask only
  if (debug == 2) { gl_FragColor = vec4(texture2D(tNormal, vUv).xyz * 0.5 + 0.5, 1.0); return; } // world normals
  // blend in display (gamma) space like Canvas2D does for the character drawings: coverage -> darkness is linear
  // on screen, so the measured line widths equal the coverage widths (a linear-light blend reads ~30 % thinner)
  vec3 g = pow(max(c.rgb, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(pow(mix(g, pow(inkColor, vec3(1.0 / 2.2)), a), vec3(2.2)), c.a);
}`;

const COPY_FRAG = /* glsl */ `
uniform sampler2D tSrc;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(tSrc, vUv);
  #include <colorspace_fragment>
}`;

export class InkPass extends Pass {
  /** 0 = normal, 1 = show the ink mask, 2 = show the world normal buffer */
  debug = 0;
  private world: THREE.Scene;
  private cam: THREE.PerspectiveCamera;
  private rt: THREE.WebGLRenderTarget;
  private maskRT: THREE.WebGLRenderTarget;
  private tmpRT: THREE.WebGLRenderTarget;
  private normalMat: THREE.ShaderMaterial;
  private maskMat: THREE.ShaderMaterial;
  private compMat: THREE.ShaderMaterial;
  private copyMat: THREE.ShaderMaterial;
  private fsScene = new THREE.Scene();
  private fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh;
  private clearCol = new THREE.Color();

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, options: InkOptions = {}) {
    super("InkPass");
    const o = { ...DEF, ...options };
    this.world = scene;
    this.cam = camera;
    this.cam.layers.enable(NOINK); // the main render still shows the NOINK layer (and its shadows)
    this.needsSwap = false; // writes back into the input buffer (keeps the composer's depth texture intact)
    this.needsDepthTexture = true;

    this.rt = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      generateMipmaps: false, depthBuffer: true, samples: 0,
      depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType),
    });
    this.maskRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      generateMipmaps: false, depthBuffer: false,
    });
    this.tmpRT = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
      generateMipmaps: false, depthBuffer: false,
    });

    this.normalMat = new THREE.ShaderMaterial({
      vertexShader: NORMAL_VERT, fragmentShader: NORMAL_FRAG, side: THREE.DoubleSide,
      uniforms: { tCut: { value: null }, cut: { value: 0 }, cutUv: { value: new THREE.Matrix3() } },
    });
    // per object: copy the original material's cut-out (map + alphaTest) so alpha-tested world planes keep their shape
    this.normalMat.onBeforeRender = (_r, _s, _c, _g, object, group) => {
      const mat = (object as THREE.Mesh).material as THREE.Material | THREE.Material[];
      const gi = (group as unknown as { materialIndex?: number } | null)?.materialIndex ?? 0; // geometry group at runtime
      const src = (Array.isArray(mat) ? mat[gi] : mat) as THREE.MeshLambertMaterial;
      const u = this.normalMat.uniforms;
      const map = src && src.alphaTest > 0 ? src.map : null;
      u.tCut.value = map; u.cut.value = map ? src.alphaTest : 0;
      if (map) { map.updateMatrix(); (u.cutUv.value as THREE.Matrix3).copy(map.matrix); }
      this.normalMat.uniformsNeedUpdate = true;
    };
    const fs = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    const texel = new THREE.Vector2(1, 1);
    this.maskMat = fs(MASK_FRAG, {
      tNormal: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture }, tMainDepth: { value: null },
      texel: { value: texel }, cNear: { value: 0.2 }, cFar: { value: 1500 }, p00: { value: 1 }, p11: { value: 1 },
      wNear: { value: o.widthNear }, wFar: { value: o.widthFar }, dNear: { value: o.distNear }, dFar: { value: o.distFar },
      creaseScale: { value: o.creaseScale }, depthLo: { value: o.depthLo }, depthHi: { value: o.depthHi },
      cosLo: { value: Math.cos((o.angleLo * Math.PI) / 180) }, cosHi: { value: Math.cos((o.angleHi * Math.PI) / 180) },
      concaveGain: { value: o.concaveGain }, farOpacity: { value: o.farOpacity },
      fadeNear: { value: o.fadeNear }, fadeFar: { value: o.fadeFar }, strength: { value: o.strength }, useMain: { value: 0 },
    });
    this.compMat = fs(COMP_FRAG, {
      inputBuffer: { value: null }, tMask: { value: this.maskRT.texture }, tNormal: { value: this.rt.texture },
      texel: { value: texel }, inkColor: { value: new THREE.Color(o.color) }, debug: { value: 0 },
    });
    this.copyMat = fs(COPY_FRAG, { tSrc: { value: this.tmpRT.texture } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.maskMat);
    this.quad.frustumCulled = false;
    this.fsScene.add(this.quad);
  }

  /** live tuning, e.g. ink.set({ widthNear: 4.2, concaveGain: 0.5 }) */
  set(options: InkOptions) {
    const u = this.maskMat.uniforms;
    const map: [keyof InkOptions, string][] = [["widthNear", "wNear"], ["widthFar", "wFar"], ["distNear", "dNear"], ["distFar", "dFar"],
      ["creaseScale", "creaseScale"], ["depthLo", "depthLo"], ["depthHi", "depthHi"], ["concaveGain", "concaveGain"],
      ["farOpacity", "farOpacity"], ["fadeNear", "fadeNear"], ["fadeFar", "fadeFar"], ["strength", "strength"]];
    for (const [k, n] of map) if (options[k] !== undefined) u[n].value = options[k];
    if (options.angleLo !== undefined) u.cosLo.value = Math.cos((options.angleLo * Math.PI) / 180);
    if (options.angleHi !== undefined) u.cosHi.value = Math.cos((options.angleHi * Math.PI) / 180);
    if (options.color !== undefined) (this.compMat.uniforms.inkColor.value as THREE.Color).set(options.color);
  }

  override setDepthTexture(depthTexture: THREE.Texture) {
    this.maskMat.uniforms.tMainDepth.value = depthTexture ?? null;
    this.maskMat.uniforms.useMain.value = depthTexture ? 1 : 0;
  }

  override setSize(width: number, height: number) {
    this.rt.setSize(width, height);
    this.maskRT.setSize(width, height);
    this.tmpRT.setSize(width, height);
    (this.maskMat.uniforms.texel.value as THREE.Vector2).set(1 / width, 1 / height);
  }

  override render(renderer: THREE.WebGLRenderer, inputBuffer: THREE.WebGLRenderTarget) {
    const scene = this.world, cam = this.cam;
    const autoClear = renderer.autoClear, shadowAuto = renderer.shadowMap.autoUpdate;
    const mask = cam.layers.mask, override = scene.overrideMaterial, background = scene.background;
    renderer.getClearColor(this.clearCol);
    const clearAlpha = renderer.getClearAlpha();
    renderer.autoClear = false;

    // 1) world-only normals + depth (no characters / sprites / sky; shadow maps are not re-rendered)
    cam.layers.disable(NOINK);
    scene.overrideMaterial = this.normalMat;
    scene.background = null;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(this.rt);
    renderer.clear(true, true, false);
    renderer.render(scene, cam);
    cam.layers.mask = mask;
    scene.overrideMaterial = override;
    scene.background = background;
    renderer.shadowMap.autoUpdate = shadowAuto;
    renderer.setClearColor(this.clearCol, clearAlpha);

    // 2) edge mask
    const u = this.maskMat.uniforms, e = cam.projectionMatrix.elements;
    u.cNear.value = cam.near; u.cFar.value = cam.far; u.p00.value = e[0]; u.p11.value = e[5];
    this.quad.material = this.maskMat;
    renderer.setRenderTarget(this.maskRT);
    renderer.render(this.fsScene, this.fsCam);

    // 3) composite into a temp target, 4) copy back into the input buffer (colour only; depth untouched)
    this.compMat.uniforms.inputBuffer.value = inputBuffer.texture;
    this.compMat.uniforms.debug.value = this.debug;
    this.quad.material = this.compMat;
    renderer.setRenderTarget(this.tmpRT);
    renderer.render(this.fsScene, this.fsCam);
    this.quad.material = this.copyMat;
    renderer.setRenderTarget(this.renderToScreen ? null : inputBuffer);
    renderer.render(this.fsScene, this.fsCam);

    renderer.autoClear = autoClear;
  }

  override dispose() {
    this.rt.depthTexture?.dispose();
    this.rt.dispose(); this.maskRT.dispose(); this.tmpRT.dispose();
    this.normalMat.dispose(); this.maskMat.dispose(); this.compMat.dispose(); this.copyMat.dispose();
    this.quad.geometry.dispose();
  }
}
```


---
## FILE: references/reports/railway_notes.md

# Texture + VFX study notes (railway, lottery, slots, random-numbers, jar eps; CB-directed 2026-11-04)

## WHEN to give something a VFX / highlight effect (the decision rules)
An effect is never decoration — it marks a STORY FUNCTION, exactly one effect per beat, landing on the
word onset (0-3 f early, like every reaction). The trigger table, measured from the reference:

| Story function (the trigger) | The effect | Seen in |
|---|---|---|
| A REVEAL — the audience learns what something is | light-sweep reveal (repaint, not brighten) or spotlight/halo | yacht v08 s010; trash-POV halo v08 s007 |
| A REWARD / prize / "the good thing" on screen | the object carries its own light: string bulbs, glow-from-within, warm palette vs cool world | yacht v08 |
| A COUNT the narration speaks | emissive number device ticks per word: LED counter, tally slots, drum digits (+SFX tick) | v17 CREDITS, v19 board, button ep 0047 |
| An OBJECT OF DESIRE / temptation pulling a character | emissive device lighting the character's face; hot button in dark surround | v17 slots |
| An IMPACT / hit / break | impact flash + 4-5 f ring/burst + camera kick (flip-sign, 7 f) | v14 spear; our SNAP |
| SPEED / a throw / a dash | speed lines + whip blur (only with real motion ≥45 px/f) | whips v07/v09 |
| MAGIC / value / "special" sparkle moment | 4-6 four-point stars, 4-5 f life, at the object's edge | v19 board, tickets |
| A MOOD/TIME shift the story needs | whole-scene palette change (noon→sunset→night-blue), or dawn→day THROUGH a shot | duel s026, v08 s013 |
| DANGER / catastrophe far away | dust plume (3-tone flipbook) + debris specks + birds scatter | jar ep s024 |
| Nothing is being revealed, counted, rewarded, hit or feared | **NO effect.** Holds stay clean; the camera push-in is the only emphasis | 80 % of all reference frames |

Rules: never two effects on one beat; never an effect on a beat the narration doesn't mark; the effect's
light obeys the scene palette (warm reward in cool scene, etc.); every effect is a WORLD object or a
NOINK sprite card, never a screen overlay.

CB pointed at this clip as a texture/effects reference (2026-11-04). Sheets: `references/measure/sheets/Why_Perfect_Railroads_Don_t_Work/` (33). Evidence frames: s008 (ballast + inspector), more to mine.

## Railway textures, full-res pass (frame_030, CB asked twice - this is the texture bar)
**HOW:** 1) BALLAST: every stone individually drawn - own base hue from a 5-hue set (terracotta/peach/
slate-blue/cream/brown), a simple 2-tone form shade (lit top, dark bottom), thin dark contour, dark gap
between stones, sizes varying ~2x; in shadow the stones go cool blue-grey but KEEP the 2-tone structure.
2) RAIL: dark desaturated iron body with a near-white WORN BAND along the running surface (the painted
matcap convention our chainHD already uses). 3) SLEEPERS: pale weathered grey-brown, long grain streaks,
ink edges. 4) The purple viaduct band behind striped horizontally, hazing toward the edges. 5) Big soft
SUN GLOW in the day sky. 6) The white measuring tab at the rail joint = in-world explainer prop.
**WHY:** ground planes carry the premium feel - the camera lives at knee height in this style, so the
floor is the biggest surface on screen; per-unit shading makes it painterly instead of tiled.
**HOW WE do it:** paint.ts `stoneField()` generator (packed rounded polys, 5-hue palette, 2-tone split
by a wobbled horizontal, gap ink) or a Blender bake for very dense fields (PIPELINE job 2); apply the
worn-band convention to every edge-on iron prop; sleepers = planksHD variant with grey-brown fills.
**CREATIVITY GAP:** our stones get occasional story litter (a dropped button, a horseshoe) - 1-2 per
episode, findable on freeze-frame; the ref's ballast is uniform.

## What it sets the bar for
1. **Ground texture density — the ballast rule.** Track ballast is painted as INDIVIDUAL stones: warm
   terracotta / brown / grey-blue mixed per stone, each stone with its own light side and a dark gap
   ring around it. No two neighbours the same tone. This is the density target for any ground plane
   (gravel, riverbank, cobble fields). Implementation: paint.ts stone-field generator or a Blender bake
   (PIPELINE.md job 2); the dark gaps are part of the texture, never the ink pass.
2. **Soft sun glow by DAY.** A broad soft bright region in the day sky (upper centre), ~1/4 frame wide,
   reading as sun-through-haze — not only at golden hour. Ours currently has no day glow. Candidate:
   an HDR-ish soft sprite near the sun azimuth so bloom catches it gently (threshold 1.0 stays).
3. **Rail-level insert staging.** Camera ON the rail looking down its length: extreme low angle, strong
   diagonal convergence, heavy dutch, foreground ballast in DOF. A reusable insert-shot pattern for
   hero props lying on/along a line (rails, chains, planks). Take the METHOD, never the shot.
4. **Acting micro-changes on ones.** The inspector's brow angles shift nearly every frame during the
   "measuring the gap" beat while the silhouette stays locked; features slide with the 3/4 view exactly
   per the view grammar. Confirms: expression life comes from brows/eyes, not from body noise.
5. **Costume as prop language.** Bowler + yellow waistcoat + pocket-watch chain = the inspector read in
   one silhouette. Every named character should carry one such wearable prop.

## Lottery ep (Why Cashiers Keep Winning The Lottery, v08) — VFX / highlight effects
Sheets: s003 (mouth sync), s010 (the yacht reveal, ~18-20 s). The "reward moment" grammar:
1. **Light-sweep reveal.** The yacht sits in night blue; a lighting boundary TRAVELS bow->stern over
   ~15 f, and everything behind it is REPAINTED warm (cream hull, gold lettering, glowing cyan pool) —
   not brightened, re-palettized. The world around stays night purple/blue. Implementation: a second
   "lit" material set + a moving world-space clip plane (or shader mix by x), swept by story.ts.
2. **String-light bulbs**: emissive HDR dots with soft halos along the rails — feed the bloom
   (threshold 1.0). The reference uses rows of them to outline the prized object.
3. **Glow-from-within**: the pool water is a soft cyan emissive — prized objects carry their own light.
4. **Moon/sun halo**: huge pale disc with a wide radial gradient halo (depth.md glow: e-fold 14-21 px
   @720, +0.23-0.50 near the edge). Also usable for the day soft sun glow (railway notes above).
5. **Night reward palette**: purple->pink horizon bands, teal water, pink lotus accents; the lit object
   is the only warm thing in frame. Lighting arc: this is the "payoff" beat's look.
6. **Mouth sync evidence** (s003): Kyle's mouth changes shape nearly every frame while talking —
   line / small-o / wide-o / tongue — Phase 4.1's frame source.

## Highlight / number VFX kit (CB: "the lottery number effects and other highlight VFX matter")
In-world emphasis effects (props and numbers are world objects, never caption overlays — the no-captions
rule stands): number/digit pop (scale-up 2-3 f + settle, with a glint), ticket/sign SHINE SWEEP (a bright
diagonal band crossing the face once), sparkle burst on reveals (4-6 four-point stars, 4-5 f life),
radial glow pulse behind the hero object, gold-glint dots on money/metal. All flat sprite cards on NOINK,
same as the drawn fx; Blender flipbooks welcome (PIPELINE.md job 3). Grammar: ONE highlight effect per
reveal beat, on the word onset, 0-3 f early like every reaction.

## Emotion micro-movement grammar (CB-asked; memory ep s020 + railway s008 + lottery s003/s008 + motion.md)
The reference has TWO acting speeds, and the difference IS the humanity:
1. **REACTIONS (gags, shocks): instant.** 1-frame expression swap, hidden under a blink, landing 0-3 f
   BEFORE the word (measured, motion.md). No in-betweens. Comedy = suddenness.
2. **FEELINGS (warmth, sadness, longing, smugness): gradual.** Confirmed across FOUR episodes:
   - Memory ep s020 (warmth): the seller's smile builds ~15-20 f through lid in-betweens (half-lid ->
     easing closed -> contented closed-eye smile) + a small head tip.
   - Japan-job s014 (resentment): the fired man holds DEAD STILL ~3 s while his eyes narrow over
     ~20 f; his happy replacement's face bubbles beside him - **contrast staging: the sad one is the
     still one**, the busy-happy neighbour makes the stillness read.
   - Memory ep s036 (loss, "Jerry has no idea"): a CHAIN of small expression steps - blank -> unease ->
     brow-knit -> hollow stare - each step a near-neighbour expression held 8-15 f, ~2.5 s total,
     face only, body frozen; the warm->cold-blue dissolve carries half the emotion (grade = feeling).
   - Railway s008 (thinking): brow angles micro-shift near-every-frame during the inspect beat.
   So: single arcs 15-25 f for simple feelings; CHAINED STEPS (8-15 f holds, 2-3 s total) for complex
   ones; stillness + micro-change for grief/resentment; colour shift paired with the big ones.
   (Our lid system already has 0 / 0.5 / 1 states - the arc helper and step-chain are what's missing.)
Supporting rules, all observed:
- The FACE acts, the body stays still (no idle noise; the body only joins for big beats - loll, slump).
- Brow micro-angles may shift near-every-frame during a thinking/inspecting beat (railway inspector).
- Eye darts (look +-1) = nervous/shifty; tiny pupils = shock; half-lids = deadpan/smug; closed+smile
  = warmth. Head tilt accompanies tenderness; head loll = dazed (12 deg in 9 f, hold, return).
- Emotional REVERSALS are staged as two-expression cuts (celebrating -> caught-deadpan, lottery s008):
  no in-between, the gap IS the joke.
- One emotion prop at a time, sparse: sweat drop, music note, "!" - never cluttered.
**HOW WE do it:** add an `emote(from, to, dur 12-20f)` arc helper in cast.ts that eases lid (0->0.5->1
or reverse), mouth shape index and a 1-3 deg headTilt together, quantized to ~6 steps for the card
cache; keep instant swaps + blink-cover for reactions. Brow micro-angle param (+-3 deg on ones) for
inspect/think beats.
**CREATIVITY GAP:** the "afterglow" micro-beat - 6-8 f after a big swap, one small secondary settle
(brows relax one step) - human without breaking the no-idle law; and let one emotion arc CROSS a
camera glide (the ref always acts in holds).

## BONUS transition from the same sheet (memory ep): ENTER-THE-PHOTO
Camera pushes into a held Polaroid until its image fills the frame (light-ray sweep crosses it),
the white border slides off, and the STILL IMAGE COMES ALIVE as the flashback scene. Flashback carries
its own dreamy grade (higher key, warm, soft rays) vs the present's night blue - two time layers
distinguished by grade alone. Handwritten caption + smiley on the border = humor signage again.
Ours: the photo-enter variant of TRANSIT (static texture of scene B's first frame on the prop, swap to
live scene at border-exit). GAP: let one element move INSIDE the photo a beat BEFORE entry (the frog
blinks in the still) - a wink the ref never does.

## Smart transitions: pull in/out through a connected object (CB-asked; painkillers s003 measured)
Four reference variants, one grammar — **something continuous carries the eye across the change**:
1. **Object-carry dissolve** (painkillers: swallow -> stomach): the object (pill) is visible and MOVING
   in scene A; a ~4-6 f dissolve happens AROUND it while its screen trajectory continues unbroken into
   scene B; the camera is attached to the object; arrival lands on an event (splash + burst + gag).
2. **Fly-through** (duel porthole): camera pushes INTO an opening until it fills the frame; the dissolve
   hides inside the push; camera exits moving in scene B along the same axis.
3. **POV dive** (lottery trash can): push into a container, white ring flash, continue as inside-POV.
4. **Follow-the-stream** (storm oil): camera tracks a poured/thrown stream from hand to destination.
**WHY:** the channel almost never hard-cuts (0-1 per video) - travel IS the edit; the carried object
makes two places feel like one world.
**HOW WE do it (story.ts spec):** a TRANSIT entry { fMid, dur 6-8, objPath(f): V3 } - both shots' CAMS
lock `look` to objPath around fMid; XFADE at fMid (both layers already render with their own DOF -
keep blur matched, the burglar-ep rule); the object exists in BOTH worlds during the overlap (same
screen position, cast.ts fx card or real prop); arrival event + SFX on the landing word.
**Bridge demo candidate:** shot 8->9 - follow the SNAPPED BOLT (our hero prop) falling off the bridge,
dissolve mid-fall, it splashes in among the sitting soldiers. Story-true and reuses the Blender bolt.
**CREATIVITY GAP:** chain two carries in one breath (object A hands off to object B mid-dissolve, e.g.
bolt -> ripple ring -> hat floating by) - the ref only ever carries one object at a time.
**Bonus from the same sheet:** in-world humor signage as world-building ("ACID SPA 98.6 F / NO PILLS
AFTER 9", "TO BLOOD ->") - signs carry jokes and wayfinding; our sets should each have 1-2.

## The one-accent interior (CB-directed: Pink Prison Cell Experiment, s010 — added 2026-11-04)
**HOW:** the entire prison is a controlled institutional two-tone — teal/grey-blue block walls, pale
floor, clean overhead strip fixtures, soft even top light, long soft contact shadows — and the PINK
cell door is the ONLY saturated thing in frame, its window slits GLOWING pink from inside (the
glow-from-within family: the experiment radiates its own colour). A yellow floor line leads the eye
straight to the door. The warden's pocket watch gets the full hero-prop insert (the "15 minutes"
count — number-device grammar again), its face tinted by the scene.
**WHY:** colour IS the story — pink means the experiment; keeping everything else desaturated makes
one hue carry the whole premise, readable at thumbnail size.
**HOW WE do it:** an "accent interior" lighting pattern for day interiors: muted two-tone set palette
+ exactly ONE story-coloured element with a mild emissive core (untone target) so bloom lifts it;
graphic floor lines as leading lines in institutional sets.
**CREATIVITY GAP:** let the accent colour LEAK as the story progresses — a faint pink spill on the
floor that grows a touch each time the door opens (the experiment spreading), which the ref never does.

## Night lighting + the REAL vignette (CB-directed: burglar ep v10 s001; also the blur/dissolve match s005)
**HOW:** the night scene is lit as ONE elliptical POOL of cool blue-white moonlight centred on the
action; the house wall takes a soft diagonal light slash; everything outside the pool falls to deep
navy. The "vignette" is DIEGETIC - made by the light, not a post overlay (that is why it never reads
as a cheap filter; our post vig must stay at the measured 0.86 corner and no more). The burglar plays
as a near-silhouette inside the pool, only the mask's white eye-band bright - dark-on-dark staging
with one readable feature. Scene changes are LONG (~15 f) dissolves where BOTH layers share the same
softness (the blur match CB noticed), and time-passage dissolves sweep a sun-pool across the floor
(s005 kitchen checkerboard).
**WHY:** the pool directs the eye like a stage spot, makes night readable without raising ambient, and
the matched-blur dissolve keeps transitions feeling continuous instead of layered.
**HOW WE do it:** night preset (Phase 4 lighting arc): a wide SpotLight/elliptical gradient pool +
wall-slash gradient instead of flat hemisphere; characters in pools keep face luma via their card
lighting; XFADE layers already render with their own shot's DOF (verify both sides' blur levels match
at the cut points). Post vignette stays subtle; mood vignettes come from LIGHT.
**CREATIVITY GAP:** let the pool BREATHE - a barely visible 0.3 %/f radius drift synced to the music's
bar, and in our night scenes one warm counter-pool (a window, a lantern) so night frames always carry
a warm/cool dialogue the ref only sometimes has.

## The ticket-glow highlight (CB's crown example: v06 frame_080 — "the VFX here is nice")
**HOW he did it:** scratch tickets as dark navy panels of DOT-MATRIX digits (LED-dot font), every number
a different cool pastel hue (pink/blue/lavender/mint) at low brightness — and the WINNING numbers glow
warm GOLD with a soft radial halo behind each. Three tickets tiled in one frame, gold numbers recurring
→ the pattern reads at a glance. A coins/vault emblem with a ray burst crowns the frame.
**WHY:** the story is "he can SEE which tickets win" — the glow turns the character's PERCEPTION into a
visible layer. The repetition across tickets proves system-not-luck without a word of narration.
**HOW WE do it:** Canvas2D dotted-digit font on a near-black prop face; per-digit hue jitter from a cool
palette at low V; winner digits drawn #ffd27a at HDR (untone, feeds bloom) + an additive radial glow
sprite per digit; tile the prop 2-3x in frame.
**CREATIVITY GAP (ours):** animate the glows ON in sequence following a scan path — the character's gaze
visualized as a moving reveal (the ref's glow is static), one soft SFX tick per ignition from CB's
library; and let the LAST number flicker before it commits (micro-suspense the ref never does).

## Number-count VFX, completed (CB: slot-machines ep v17 s006/s008 + random-numbers ep v19 s012)
The reference's rule: **a number is always an EMISSIVE DEVICE in the world, never a flat overlay.**
1. **Seven-segment LED counter** (v17 "CREDITS" display): glowing red digits on a near-black housing,
   heavy glow; counts roll digit-by-digit (2-3 f per step, ease-out at the end). Build: an emissive
   7-segment texture (untone target) on a counter prop; digits driven from story.ts.
2. **The tally board** (v19): arched golden board, slots LIGHT UP one per counted word, sparkle accents
   at the newly lit slot, whole board emissive + halo.
3. **Mechanical counter** (button ep "0047"): rolling drum digits, snap per increment.
4. **Device light on the face**: the machine's glow lights the character's head warm-white (local light
   pool tinting the card — STYLE_BIBLE's "light pools tint characters").
5. **Glass sweep**: a diagonal white reflection streak crossing the reel/screen glass once per beat.
6. **Emissive button** (SPIN): hot red button in a dark surround = the "press me" cue before a payoff.
Grammar: the count lands ON the narration's number words; each increment is a hit (SFX tick + light).

## Landscape wide ("the guy on the hill" — Ancient Jar ep, sheet s024, ~46-48 s)
The reference's scenic-wide grammar, and how we build it in our stack:
1. **Three depth bands.** (a) FOREGROUND hill: saturated grass, a path, the figure plus 2-3 camp props
   (cauldron, lantern pole, drying fish) — full colour, sharp. (b) MID: patchwork farm fields — a quilt
   of 4-5 greens/ochres with hedge lines and a winding road (paint.ts "fields quilt" ground texture on a
   far plane). (c) FAR: the city/palace + mountain nearly washed to sky luminance (albedo pale + the
   re-gated fog; far ink faded per ink.ts fade).
2. **A framing tree** over a top corner, close to the lens, mildly blurred (Kenney canopy scaled up).
3. **Big sky with a visible soft sun glow** off one corner; birds as 2-3 px accents.
4. **The event in the far band** (the palace collapse): dust plume = 3-tone cloud-style flipbook,
   debris specks arcing, THEN the dissolve-to-aftermath. The figure in the foreground reacts small.
5. Night->morning time changes as a 2 s cross-dissolve on the whole landscape (row 1 of the sheet).
Build list for our stack: fields-quilt texture (paint.ts or Blender bake), hill mound mesh, far-city
block cluster with pale albedo, framing canopy, dust flipbook, birds sprite. Use for any "meanwhile,
across the valley" beat and for episode establishing shots.

## Status
- This video has frames/, full sheets, loudness and script stats like the rest, but NO per-topic
  measurements (it joined after the study). Treat these notes as visual evidence pointers.
- CB also mentioned a "pink paint in prison" episode (likely the drunk-tank-pink story) — NOT in the
  reference folder. If it lands in `video references/`, run sheets + loudness + transcript like the others.

## HOW HE HANDLES TRAINS (studied 2026-11-05 after CB: "the train looks so cheap")
Scanned the whole railroad episode: **he almost never shows a locomotive in the open.** Across 119
frames the train appears as (a) a dark SILHOUETTE in a tunnel mouth with one hot headlamp, (b) a tiny
shape far down the line, or (c) off-screen entirely while the rails, the people and the structures
carry the story. There is no clean, fully-lit, mid-distance locomotive anywhere in the episode.
WHY: a flat-shaded cartoon loco has nothing to look at up close, and he knows it. Rails, ballast,
canyon walls and faces are where his detail budget goes.
WE: two rules from this.
1. **Stage trains the way he does** — backlit silhouette with an emissive headlamp and steam, or small
   with atmosphere between. A plainly-lit hero loco at mid-size is the one framing that exposes the
   model (exactly what EP01's B14 did).
2. If a prop must be shown big and lit, it has to carry real geometry at that scale — detail where the
   camera looks (for a loco head-on: smokebox door, lamp, number plate, buffer beam, cowcatcher slats).
GAP: his trains stay mysterious; ours can earn ONE properly detailed hero loco reveal per series,
precisely because he never gives one.


---
## FILE: references/reports/script_stats.md

# Script statistics, measured per episode (generated by tools/measure/script_stats.py)

Raw transcripts in references/scripts/ (auto-transcribed; [music] tags stripped).
Duration from the video file; wps = words / duration. 'You see %' = word position of
the pivot as a share of total words (proxy for time position).

| Episode | words | dur s | w/s | hook words | 'You see' at % | sent. median | ?s |
|---|---|---|---|---|---|---|---|
| An Unstoppable Spear vs an Unbreakable Shield | 164 | 45.103265 | 3.64 | 23 | 73.2 | 15.0 | 1 |
| Every Memory Has a Price | 287 | 77.889841 | 3.68 | 11 | 3.8 | 12 | 0 |
| He Could Spot Winning Tickets Just by Looking | 231 | 63.35415 | 3.65 | 6 | — | 11.0 | 2 |
| How Painkillers Actually Work | 137 | 34.538186 | 3.97 | 8 | — | 15.5 | 4 |
| How a Mirror Rigged a Horse Race | 244 | 64.166848 | 3.8 | 12 | 71.7 | 12 | 1 |
| Levels of Pirate Cannonballs | 220 | 63.586349 | 3.46 | 16 | — | 18.5 | 0 |
| The Ancient Jar That Warned an Empire | 220 | 64.933107 | 3.39 | 25 | 11.4 | 10.0 | 1 |
| The Burglar Who Only Moved Furniture | 220 | 58.454739 | 3.76 | 19 | 93.6 | 18.5 | 1 |
| The Job Nobody Wants in Japan | 224 | 60.590975 | 3.7 | 13 | 83.5 | 11.0 | 1 |
| The Pink Prison Cell Experiment | 227 | 65.327846 | 3.47 | 6 | 85.5 | 8 | 1 |
| The Science Behind Slot Machines | 112 | 31.008753 | 3.61 | 15 | — | 13.0 | 0 |
| The Scientist's Insane Time Test | 143 | 40.087755 | 3.57 | 19 | 80.4 | 16 | 0 |
| The Town Built Around a Button | 244 | 65.606485 | 3.72 | 14 | — | 11 | 0 |
| The Window That Breaks Japan's Gambling Law | 160 | 45.126485 | 3.55 | 5 | 67.5 | 13 | 0 |
| This Knight Found the Ultimate Loophole | 158 | 40.714694 | 3.88 | 13 | 8.2 | 13 | 0 |
| What If Humans Invented Teleportation | 200 | — | — | 14 | — | 14 | 2 |
| What the Grave Bell Really Meant | 220 | 59.592517 | 3.69 | 12 | 5.5 | 12 | 1 |
| Why Cashiers Keep Winning The Lottery | 200 | 57.8278 | 3.46 | 17 | 78.5 | 20.0 | 0 |
| Why Humans Can't Pick Random Numbers | 164 | 47.193061 | 3.48 | 16 | — | 9.0 | 1 |
| Why Perfect Railroads Don't Work | 217 | 65.258186 | 3.33 | 9 | 4.1 | 10.0 | 0 |
| Why Sailors Carried Storm Oil | 233 | 64.654467 | 3.6 | 21 | 71.2 | 12.0 | 2 |
| Why the Second Draw Always Wins | 218 | 56.155964 | 3.88 | 9 | 64.7 | 12 | 1 |
| Would You Upload Your Brain | 214 | — | — | 18 | — | 7.5 | 2 |
| Your Brain's Secret Idea Zone | 122 | 39.158957 | 3.12 | 14 | 11.5 | 9.5 | 0 |

## Aggregates
- words/s: median **3.62**, range 3.12–3.97 (STYLE_BIBLE claim: 3.5–4.1, median 3.7)
- hook length: median **14.0** words, range 5–25 (claim: 10–16)
- 'You see' present in **16/24** scripts (claim: 14/20), median position **69.35 %** of words

Use for OUR scripts: hook inside the claimed band; place the pivot at the measured median position;
keep w/s 3.5–4.1 when timing the voice.


---
## FILE: references/reports/sound.md

# Sound: loudness and mix, measured per episode (2026-11-04)

The one study the original 8th agent never shipped. Phase A below is measured on all 21 videos
(ffmpeg ebur128, full program = voice + music + SFX as published). Phase B (cue alignment) is specified
but needs stem separation; do it before our second episode.

## A. Loudness, measured (all 21 videos)

| Episode | Integrated LUFS | LRA (LU) | True peak dBFS |
|---|---|---|---|
| An Unstoppable Spear vs an Unbreakable Shield | −15.1 | 2.3 | −3.1 |
| Every Memory Has a Price | −14.1 | 1.9 | −2.0 |
| He Could Spot Winning Tickets Just by Looking | −14.0 | 2.1 | −2.0 |
| How Painkillers Actually Work | −14.1 | 1.8 | −2.0 |
| How a Mirror Rigged a Horse Race | −14.0 | 2.6 | −2.1 |
| Levels of Pirate Cannonballs | −14.0 | 2.1 | −1.9 |
| The Ancient Jar That Warned an Empire | −14.1 | 2.1 | −2.2 |
| The Burglar Who Only Moved Furniture | −14.1 | 1.7 | −2.1 |
| The Job Nobody Wants in Japan | −14.1 | 1.8 | −2.1 |
| The Science Behind Slot Machines | −15.1 | 2.5 | −2.7 |
| The Scientist's Insane Time Test | −15.1 | 1.6 | −3.6 |
| The Town Built Around a Button | −14.1 | 1.8 | −2.2 |
| The Window That Breaks Japan's Gambling Law | −14.3 | 2.4 | −1.3 |
| This Knight Found the Ultimate Loophole | −15.0 | 2.4 | −3.0 |
| What the Grave Bell Really Meant | −14.0 | 2.3 | −1.9 |
| Why Cashiers Keep Winning The Lottery | −15.1 | 2.0 | −3.5 |
| Why Humans Can't Pick Random Numbers | −15.1 | 2.6 | −2.7 |
| Why Perfect Railroads Don't Work (not in v-study) | −14.1 | 3.2 | −2.2 |
| Why Sailors Carried Storm Oil | −14.0 | 2.4 | −2.1 |
| Why the Second Draw Always Wins | −14.0 | 1.7 | −2.4 |
| Your Brain's Secret Idea Zone | −15.6 | 3.5 | −3.1 |

**Aggregates:** integrated median **−14.1 LUFS** (range −14.0…−15.6); LRA median **2.1 LU**
(range 1.6–3.5 — heavily compressed, confirms STYLE_BIBLE's "LRA ~2.4"); true peak median
**−2.1 dBFS** (range −1.3…−3.6, i.e. ~2 dB of headroom, never slammed to 0).

**Mix targets for our episodes** (add to templates/audio/mix.py checks):
- Integrated: **−14.0 ± 0.5 LUFS** (YouTube normalizes to −14; the reference masters exactly there).
- LRA: **1.6–2.6 LU**. If our mix comes out above ~3, compress the bus harder.
- True peak: **≤ −1.5 dBFS** (median −2.1). Keep the limiter ceiling at −2.0.
- Voice/bed relation (from STYLE_BIBLE): music+SFX only 5–10 dB under speech — the bed is loud,
  presence comes from compression, not from a quiet bed.
- Dead air: word gaps > 0.25 s total under 1 s per video. The mix never breathes.

## B. Cue alignment — specified, not yet measured

What to measure (per episode, after separating voice from the bed with a source separator, or by
band-passing: narration dominates 150 Hz–4 kHz mono-centred):
1. **SFX hit offset vs picture event** on 10 visible events per episode (door, impact, splash):
   expected within ±2 f of the frame event, consistent with the reaction rule (0–3 f early).
2. **Duck depth and shape**: bed level during speech vs in gaps; expected ~5–10 dB, with fast
   (<150 ms) recovery, since LRA stays ~2.
3. **Music grammar**: when the score changes (hook, pivot "You see,", payoff), instrument family per
   act, tempo vs cut rhythm.

Method reference: templates/audio/timeline.py already defines the event-table format; the comparison
is the same table extracted from a reference episode by ear+waveform on its new full contact sheets
(references/measure/sheets/) next to the audio.

## C. What the bridge template already satisfies
- mix.py targets −14 LUFS with ducking; matches A.
- User rules (SKILL.md): music +3 dB, SFX −6 dB relative — within the measured bed-under-voice window.
- Picture time-constants locked before sound: keep; the reference's ±2 f hit discipline demands it.


---
## FILE: references/reports/textures.md

# Textures: reference surface painting vs ours, and how to paint ours procedurally

> **RE-MEASURED 2026-11-05** — see [`REMEASURE_2026-11-05.md`](REMEASURE_2026-11-05.md). Re-derived: day sky stops only (upper #5b96d3, confirmed). **Carried, not re-derived:** every material patch, water and clouds (hand boxes).
> The working folders this report cites (`references/textures/…` *(lost)*) **no longer exist**; every re-derived number, its script and its data are in `references/remeasure/`. Paths to the lost folders below are kept only as history.


Topic folder: `references/textures/` *(lost)* (scripts, crops, data, side-by-sides, prototype).
Private study only. Nothing here was uploaded, and nothing under `your Remotion project` was edited or rendered.

## 0. Bottom line

The reference paints every surface as a few flat colour fields. Painted lines (board gaps, mortar, tile joints) are
thin, about 3-5 px at 1080p. Sun and shade sit in a narrow, bright, saturated range, and only big shapes vary in tone.
Our surfaces miss in five ways:

1. **Too dark.** Our deck renders at L* 50, the reference at L* 72-80. Iron and side beams render at L* 3-7, where the reference never goes below L* 19.
2. **Too dull.** Our sky has C* 22-29 where the reference has 40-89. Our golden sky is a grey-mauve at C* 16-19.
3. **Lines too heavy and blurry.** Our gaps and mortar are 1.5-2.5x wider, and their 10-90 % edge ramps are 4-6 px.
4. **Water texture wrong.** Ripple marks are spread evenly at 4-12 % area and form vertical streaks, and there is no depth gradient.
5. **Flat clouds.** Ours are one flat tone. The reference uses three tones with a lavender underside.

Everything below is measured. The recipe in section 5 has been type-checked, and its water and deck output was measured
in a CPU preview against the reference numbers (section 5.6).

## 1. Method

- **Reference:** 91 frames from 14 videos (01 02 03 04 05 07 08 10 11 12 13 14 18 19), named `VV_SS.s` (video, second).
  I made 99 crops from 13 of those videos, full resolution in `crops/` and 2x in `crops/x2/`, and 30 zoom crops (`crops/z_*`).
  The measurements cover 79 + 14 surface patches (`data/patches*.json`), 40 line profiles (`data/lines.json`),
  11 water regions, 17 sky spans and 11 cloud crops.
- **Ours:** the 61 test stills in `your Remotion project/out/bridge/test/` (540x960 JPEG previews, read only).
- **Scale:** every pixel number is given at 1080x1920. Reference frames (720p) are scaled x1.5 and our stills x2.
  Our stills are half-resolution previews, so our edge widths include about 2 px of upscale blur. I took that out
  where the magnification is estimated.
- **Captions:** the reference word captions sit at rows 874-934 of 1280. `scripts/captions.py` detects them
  (`data/captions.json`). Water statistics mask rows 760-952. Three patch and line boxes that touched a caption were
  moved off it and measured again (grass 12_57.5, metal 12_52.5, dock edge 05_40.5).
- **Colour:** hex values are sRGB. L* and C* are CIE Lab (D65). "Clusters" are k-means with k = 4 in Lab, given as
  colour : area share. FWHM is the full width at half depth of a dark painted line, measured perpendicular to the line
  with band medians. "Edge" is the 10-90 % ramp width of that line's flank.
- **Scripts** (all in `textures/scripts/`):
  - `extract.py`, `crops.py`, `mosaic.py` make the frames, crops and atlases.
  - `measure_patches.py` and `tm.py` give colour, noise and line fraction.
  - `lines.py` and `lines_batch.py` measure line width, edge and depth.
  - `profile.py` gives board profiles, `water.py` water, `sky.py` sky and `clouds.py` clouds.
  - `sidebyside.py` makes the comparison sheets.

## 2. Files to look at

| What | Path (under `references/textures/` *(lost)*) |
|---|---|
| Ref vs ours side-by-sides at the same 1080p scale | `side/sbs_planks.png`, `sbs_beam.png`, `sbs_stone.png`, `sbs_water.png`, `sbs_sky.png`, `sbs_facade_roof.png`, `sbs_grass.png`, `sbs_metal.png`; all in one: `side/sbs_overview_half.jpg` |
| Surface atlases (every crop of a surface) | `mosaic/atlas_planks.jpg`, `atlas_woodwall`, `atlas_dirt`, `atlas_stone`, `atlas_facade`, `atlas_window`, `atlas_roof`, `atlas_grass`, `atlas_water`, `atlas_cloud`, `atlas_rock`, `atlas_metal` |
| Full-res and 2x crops | `crops/*.png`, `crops/x2/*_x2.png`, index `crops/crops.json` |
| Zoom crops (detail) | `crops/z_planks_0125.png`, `z_planks_0540.png`, `z_stone_1255.png`, `z_stone_1409.png`, `z_brick_1220.png`, `z_water_1205.png`, `z_water_1305.png`, `z_cloud_0412.png`, `z_cloud_1415.png`, `z_roof_1312.png`, `z_window_1052.png`, `z_metal_1255.png` ... ; ours `o_planks_b100.png`, `o_cobble_b1810.png`, `o_tower_b1810.png`, `o_water_b470.png` |
| Board profiles | `side/prof_planks_all.png`, `prof_planks_0125.png`, `prof_dock_0540.png`, `prof_porch_0206.png`, ours `prof_planks_b100.png` / `b380` / `b1900` |
| Water mark maps (magenta = crest, green = trough) | `side/watermarks_cmp.png`, `side/watermarks_<frame>.png` |
| Sky row-median strips | `side/sky_strips.png` |
| Numbers | `data/patches.json`, `patches_extra.json`, `lines.json`, `water.json`, `sky.json`, `clouds.json`, `captions.json` |
| Recipe prototype (type-checked) | `proto/paint_recipe.ts` (code in the appendix), swatch page `proto/swatches_inline.html`, previews `proto/views_inline.html`, `proto/build.sh` |

## 3. Measurements, reference vs ours

### 3.1 Deck planks (wooden planks / decks)

| | Reference | Ours | Gap |
|---|---|---|---|
| Sunlit board colours | #f8bb60 (64 %) / #dea04b (01_25.5); #e28c29 / #db983e (01_17.5); #ffab49 / #fe983b (01_50.5); muted ship deck #cd9a66 / #bf8c5c (12_13.5). Median L* 61-74, C* 35-68 | #b77a37 (64 %) / #a46826 (b_100); #c28844 / #ac6d29 (b_380). L* 50-54, C* 47 | ours 20-25 L* too dark, slightly over-orange |
| Shade | rigging and wheel shadow bands #7d4e1c / #875c27 (01_20.5, 01_22.5); porch under a roof #916351 / #a27864, L* 45 (02_06.5) | not measured | |
| Golden hour | dock #c18d61 / #a57651, L* 51 (05_40.5); deck #805345 / #714c46, L* 35 (12_41.5) | #8a440a / #663107 with 32 % #1f0904, L* 20 (b_1680) | ours 15-30 L* too dark |
| Board-to-board L* std | 1.2-4.2 | 5-6 (a staircase of 4 fills) | ours too varied |
| Within-board L* std (grain) | 1.3-2.6, broad, soft | 2-3; dark bezier strokes at alpha 0.35 read as extra gaps | |
| Gap width / board pitch | core about 3.3 %, FWHM 4.6-5.5 % (01_25.5 4.75 / 96 px, 01_50.5 7.67 / 166 px) | core 6.5 %, FWHM about 12 % (b_100 6.57 / 52 px) | ours about 2x too wide |
| Gap FWHM at 1080 | near 3.6-4.8 px, mid and far 3.3-3.5 px (they fade rather than thin), extreme close 7.7 px | near 5.0-6.6 px, mid and far 7.5-9.1 px | ours 1.5-2.5x |
| Gap colour, depth | #571e00 / #591e00 / #6b2903; ΔL* 40-48 in sun, 17-37 in shade, golden or DOF | #582e02 / #703f05 / #794308; ΔL* 16-21 | ours half the contrast |
| Board edges | dock: sunlit lip +4..+7 L* on one side, shaded lip -3..-6 on the other; porch: -6 / -7 on both | flat | missing |
| Details | small dark nails, rare knot rings (05_40.5), butt joints | 2 nails per board at fixed x, one 3 px cut | |
| Edge ramp 10-90 % | 3.2-3.3 px near, 4.8 px extreme close | 3.6-4.9 px | |
| Fine noise (hf) | 0.5-0.8 | 0.7-0.8 | same; keep it clean |

Style: hand-painted but flat. The colour fields are flat with a gentle broad drift, the lines are thin and dark, and there
is no photographic grain. Side by side: `side/sbs_planks.png`, profiles `side/prof_planks_all.png`.

### 3.2 Wood walls, hulls, side beams

| | Reference | Ours |
|---|---|---|
| Painted clapboard | aqua #a0c5c5 with lines #72a0aa / #57797a, FWHM 3.0-3.1 px, ΔL* 15-19, every 23-28 px (10_48.5, 10_52.5); purple #7a3c70, 4.1 px lines (07_43.5) | (none) |
| Painted hull planks | #d33414 (66 %) / #b82e10, C* 77, almost no lines (01_01.5) | (none) |
| Timber in shade or lamp light | #692c1a / #883b1c, L* 30 (12_31.5); #642717 / #411513, L* 27 (01_45.5) | deck side beam #231001, L* 6.7, std 2.3: a flat black band (b_470) |
| Golden | | swing beam #9c602b / #221a05, L* 32 (c_1450) |

Gap: our side beam is 20-25 L* darker than any reference timber, and it has no plank structure at all.

### 3.3 Stone, brick, cobbles, slabs

| | Reference | Ours | Gap |
|---|---|---|---|
| Block colours | bridge wall #c2b2a5 (44 %) / #9a8c7f (35 %) + #f4e2c6 highlights (14_09.5); castle #cdbdb0 / #9c908f, shade #533f47 (11_28.5); flagstones #c4b6b3 / #b5a8a5 / #a79998 (12_55.5); plaza slabs #eadabc / #d7c5aa (03_09.5). C* 5-16, L* 60-73 | tower #9d8d74 / #8d795a, L* 52, C* 18.5 (b_1810); far #927f63 / #59534c, L* 43 (c_140); golden #995d22 / #7a3f09, L* 31 | ours 10-20 L* darker, yellower |
| Mortar | #87796c, FWHM 3.6 px, depth 14 (14_09.5); #6c5b52, 2.8 px, depth 21 (11_28.5); #807270, 4.5 px, depth 20 (12_55.5); edge 2.1-2.9 px | #503f26, FWHM 5.4 px, edge 4.0, depth 22 (b_1810); far 9.4 px, edge 5.7 (c_140) | ours 1.5-2.6x wider, darker and browner |
| Block shading | light top bevel about +5 L*, dark bottom about -3 | flat block plus a thin white top band (alpha 0.12) | |
| Surface detail | dark and light speckles 2-4 px, hairline cracks, chipped corners | dark specks | |
| Brick | #cf5e30 (40 %) / #dca55f, light mortar #f6d9b1 (35 %), L* 67 (12_20.5) | #b5543c family on cream mortar, bricks 1.2 m long at 48 px/m (mill) | ours oversized |
| Cobbles | (no cobbles in the reference; ground is flat slabs or dirt with pebble dabs) | regular grid of ellipses with dark rims: #c3b18f / #756446 / #3d2d17, L* std 20, line fraction 0.13 (b_1810) | reads as a polka-dot pattern |

### 3.4 Plaster facades, windows, shutters

| | Reference | Ours |
|---|---|---|
| Walls | cream plaster #f3e6d2, salmon #e58e6e, red #df585d, timber #804937 / #785248 (13_00.5, 13_12.5); aqua clapboard #a3cdc7 / #b4dbd4 with trim #fceed5, L* 81 (10_48.5) | #879590 (44 %) / #4f4347 (34 %) / near-black #0b0d18 (17 %), L* 40 (b_1810) |
| Window trim | white or cream #d6dfcf / #fceed5, thin dark outline | white #f4efe2 frame with a 2.5 px ink stroke |
| Glass | mid-tone blue-violet #7b7ea0 / #6670b0 with light reflections #a9c2d2 / #9ebacd (10_52.5), two diagonal glints | gradient #8fd0f5 to #3f7fc0; renders near-black in shade |
| Shutters | louvred, violet-blue #816e89 / #5a5f9a, slat lines | flat colour plus ink outline |
| Curtains | pink #f0d5df / #f5c0c8 in some windows | none |
| Texel density | crisp trim lines about 3 px at 1080 | 48 px/m: 2-4 px per texel at 15-30 m, soft |

### 3.5 Roofs

| | Reference | Ours |
|---|---|---|
| Terracotta | #dc8872 (41 %) / #c87563 (31 %) / #ec9c87 (26 %), L* 64, joints 3.3 px, ΔL* 10, no outline per tile (13_12.5) | #92391b family, L* about 40, joints 9.4 px, ΔL* 15, INKL outline on every tile (c_1050) |
| Slate (from above) | #bdbfc6 / #dbe0e9, darks #9292a4 / #705960, L* 74 (11_15.5) | #5b6470 base |
| Thatch | #d49934 / #f0bd59 with #80593d streaks (13_04.5) | |
| Sunset / night | snowy #fab8b8 (07_55.5); cone roof #2e5ccd (11_42.5) | golden #bc949c (c_1450) |

Gap: our roofs are about 20 L* too dark. The tile pattern is drawn with ink outlines 3x the reference joint width.

### 3.6 Grass

| | Reference | Ours |
|---|---|---|
| Sun | #71b038 (44 %) / #7dbf3f (42 %) / #588646, L* 66, C* 64 (10_52.5); #75b43b / #5da12e (12_57.5); plaza #488e2e, L* 53 (03_52.5) | #70b13b / #67a832, L* 64, C* 66 (c_140): **hue and level match** |
| Variation | broad: low-frequency variance 5.7-10, autocorrelation 16-40 px at 1080 | fine and uniform: low-frequency variance 1.6, autocorrelation 6 px |
| Shadow | teal #305c54 (10_48.5) | golden #405106 / #1f0f09, L* 26 (c_1450) |
| Details | sparse flowers and dabs (white, yellow, orange), short tuft strokes | noise only |

### 3.7 Sand and dirt roads

The reference is flat and very low in noise:
- western sand #b0937f (L* 63, std 3.7) in 04_02.5;
- town road #c58b43 / #cc9247 in 02_13.5;
- castle road #b99260 in 11_28.5;
- golden road #e3b46b / #ce9c5d in 13_39.5.

Shadows on the ground turn blue-violet (#4b3c5a in 02_02.5) or warm mauve (#806154 in 13_39.5). The only detail is
sparse cream pebble dabs. Ours: `M.sand` is a flat #e2c992, which renders #774f1c (L* 36) at golden hour (c_1450).
The approach is fine; it is just too dark at golden hour.

### 3.8 Rocks

Every reference rock uses two flat planes: a warm lit face and a cool shade face, with almost no lines (line fraction 0-0.04).
- sea cliffs (12_05.5): lit #caae98, shade #60737c;
- pillars (12_01.5): lit #ddc0a6, shade #868784;
- mountain at sunset (11_58.5): #feb682 / #a67f99;
- pebbles (04_18.5): #bf9d7f / #745a55.

We have no rocks in the bridge scene, so I did not write a rock recipe.

### 3.9 Metal and iron

| | Reference | Ours |
|---|---|---|
| Cannon | bright band #e8e7df (30 %), #8790a6 (27 %), #586076 (23 %), darkest #282f41 (20 %, L* 19) (12_55.5); #e3d5c6 band (27 %) (12_00.5) | |
| Riveted hull | #596474 (84 %), rivets #2d3442 with highlight #f1ddb2 (12_52.5) | |
| Chains, iron | | chain links #040d16 (56 %, L* 3), chains overhead #050b1b, anchorage near-black (c_1042, b_470, d_1030) |

The reference paints iron like a matcap: blue-grey mids, a broad bright band on 25-30 % of the area, and darks that
stop at L* 19. Ours renders 16 L* below the reference's darkest iron. `M.iron` is #2c2f36, and the chain texture
draws #565c66 rings on #2c2f36.

### 3.10 Painted lines vs geometry ink (all at 1080p)

| Line | Reference FWHM / edge / ΔL* | Ours FWHM / edge / ΔL* |
|---|---|---|
| Plank gaps, near | 3.6-4.8 / 2.5-3.3 / 25-48 | 5.0-6.6 / 3.6-4.9 / 16-21 |
| Mortar | 2.8-4.5 / 2.1-2.9 / 14-21 | 5.4-9.4 / 4.0-5.7 / 13-22 |
| Tile joints | 3.3 / 2.7 / 10 | 9.4 / 5.7 / 15 |
| Clapboard | 3.0-4.1 / 2.2-4.0 / 15-19 | (none) |
| Geometry ink outlines (for scale) | 4.1-5.8 / 2.7-3.8 / 23-55, #32221f / #4c3234 | (see the outlines report) |

Rule: painted texture lines are thinner and lighter than the ink outline. They are about 0.7-0.9x the ink width and
half its contrast, so surfaces never compete with silhouettes.

### 3.11 Water

The reference was measured in 11 regions (`data/water.json`). Marks count when L* is more than 6 above the local median
(crest) or more than 6 below it (trough).

| Frame | Gradient stops, far to near | Crest area far / mid / near | Marks per 100x100 px | Crest w / h (px), aspect, angle | Crest colour, ΔL* | Trough colour, ΔL* |
|---|---|---|---|---|---|---|
| 12_18.5 teal sea | #1194b6, #087fa2, #05678f, #035077 | 1.9 / 0.2 / 0.0 % | 0.67 | 12 (p90 47) / 3, 3.0, -9° | #43b7d3, +8.8 | #0e819e, -8.9 |
| 12_05.5 teal sea | #1d97b2, #097fa2, #05668c, #034f77 | 4.9 / 1.6 / 0.9 % | 0.94 | 21 (p90 84) / 3, 4.0, -4° | #47abbd, +8.4 | #267285, -8.4 |
| 01_01.5 azure sea | #81acf1, #4bbbff, #30abff, #27a4ff | 1.5 / 0 / 0 % | 0.32 | 6 (p90 38) / 3, 2.0 | #a8d0f5, +10.4 | |
| 01_02.5 by the hull | #4bbdff, #7dcaff, #1a94fa | 4.0 / 0.4 / 0.0 % | 1.54 | 12 / 1.5, 5.7, 0° | #c0feff, +7.1 | |
| 13_05.5 harbour | #1e70bb, #1663af, #1357a0, #0d4e97 | 4.9 / 1.5 / 0.4 % | 1.28 | 30 (p90 97) / 4.5, 6.0, 0° | +11.0 | |
| 12_52.5 at the hull | #06628b, #045e88, #04557f, #02466f | 1.8 / 0.2 / 0.6 % | 0.24 | 52 / 10, 2.8 | #3d6b94, +12.4 | |
| 14_10.5 river from above | #8fb8d3, #8cb5d2, #87b0d2, #7c9ebc | 2.5 / 7.4 / 1.1 % | 5.38 | 9 / 3, 2.0, 0° | #bccec4, +10.4 | |
| 14_09.5 river under the arch | #0d2138 in shade, #7294b4 lit | 0.4 / 0 / 0.2 % | 0.4 | 13.5 / 1.5, 7.5 | +7.3 | |
| 05_40.5 lake, sunset | #77a5c3, #4482b3, #396362, #5c87a8 | 9.5 / 7.4 / 11.4 % (reflections) | 10.5 | 7.5 / 4.5, 1.5 | +13.3 | |
| 12_34.5 sea, dusk | #262246, #171841, #0a0f38, #040a2d | 10.0 / 1.0 / 0.8 % | 0.99 | 25.5 / 9, 2.1 | #783b52, +13.3 | |
| 08_18.5 night | #1c6ec8, #105fb6, #0a4a99, #083a7c | 5.3 / 2.3 / 0 % | 2.02 | 13.5 / 4.5, 3.0, 0° | #3494a1, +9.7 | #0f5e74, -11.0 |
| **ours b_470** (side view) | #3f7cb7 flat | 11.2 / 12.4 / 12.2 % | 3.94 | 12 / **18, 0.7, -14°** | #619ac9, +10.7 | |
| **ours b_200** (from the bank) | #275690, #2b76af, #3b7bb6 | 7.4 / 6.7 / 9.1 % | 10.2 | 14 / 2, 4.3 | +8.3 | |
| **ours b_1045, c_1050** | #457fb8 / #4a85bc, about flat | 2-4 / 2-9 / 4-6 % | 2.5-3.5 | 12-16 / 6-8, 2.3-2.8 | +7-8 | |
| **ours golden b_1350, b_1680** | #213b4e flat (L* 24, C* 14) | 5-9 % everywhere | 2.9-7.0 | 12 / 4-18, **0.7-4.0** | #3f525d | |

What the reference water does:
- **Base colour.** A flat, saturated vertical gradient: lighter and more cyan towards the horizon, darker and deeper
  near the camera. The top-to-bottom drop is 10-35 L*.
- **Marks.** Sparse and horizontal on screen, with an aspect of 2-7 and an angle within ±9°. They thin out towards the
  camera: about 1.5-5 % of the area far away, 0-1.6 % in the middle, 0-0.9 % near.
- **Crest and trough.** Each crest is +8..+13 L* and has a dark trough right under it (-8..-9 L*).
- **Glints.** A few long, thin glint lines, 1-3 px by 30-100 px.
- **No reflections.** No mirrored geometry. The lake at sunset only has the sky colour and blobs of warm light.

Where ours differs:
- No depth gradient.
- Marks are 2-10x too dense near the camera.
- In side views the marks are vertical streaks (aspect 0.7), because 30-100 px strokes along u face the camera.
- Golden water is a dull navy, C* 14. Reference sunset water is saturated: blue #4482b3 or violet-navy #262246.

### 3.12 Sky gradients (row medians over clean sky; `data/sky.json`, `side/sky_strips.png`)

| Light | Reference stops, top of frame to horizon (C*) | Ours (C*) |
|---|---|---|
| Day | #59abff, #208cfb, #3e9bff, #66baff (49-58) in 04_06.5; #0b6ced, #0f7af9, #1881fd (54-76) in 04_12.5; #266ac1 to #2a88df (52-54) in 18_25.5; #5ba8f0 to #82c4fc (35-43) in 02_13.5; #4d96d5, #7fbcf1, then a thin haze #d7e0e6 (39 to 5) in 12_18.5; #0a4ce6, #1975fd, #4991fc (61-89) in 01_00.5 | #8ab6e7 to #a0c3e9 (22-29) in b_200, c_140, b_1810: half the chroma, 5-10 L* paler |
| Golden / sunset | coral #d27472, #e27d7c, #fda77d, #ffca83 (43) in 13_39.5; lilac to pink #c18dde, #eb9ede, #feb0c6 (48 to 31) in 07_55.5; magenta #312384, #70339f, #ec5080 (63-67) in 02_53.5; blue to cream to peach #508bce, #d5cdbd, #f0bd97 in 05_40.5 | #ab89a1, #b9929d, #ca9d97 (16-19) in b_1350; #c69a99 to #dca890 in b_1680: dusty mauve |
| Dusk / night | #365296 to #a59ba9 (02_48.5); #1849b4 to #1857c8 (C* 66-69) in 11_42.5 | |

Why ours is pale: `mix(hor, top, pow(h, 0.55))` with h = sin(elevation). A level camera with vfov 36° only sees
elevations 0-18°, so the top of the frame is a 52 % mix, #7cb5ec. The saturated `top` colour never shows.

Why our golden sky is grey: mixing blue #5a66b8 with orange #ffc48c passes through grey. The reference turns its hue
through coral, pink and lilac instead.

### 3.13 Clouds (`data/clouds.json`)

| | Lit crown | Mid | Underside | Edge ramp 10-90 % | Dark rim |
|---|---|---|---|---|---|
| 04_12.5, 04_06.5 day | #f1f6fc / #f2f6fb (L* 97) | #e5edf9 | #cfe3fc / #ada7ad | 8.6 / 10.6 px | none |
| 02_02.5 big cumulus | #faedd7 (warm, 63 %) | #dadae9 (30 %) | #b6c1f2 lavender-blue (7 %), bottom third 12.5 % vs top 0.3 % | 16.2 px | none |
| 14_15.5 big cumulus | #fbfafd | #ecedf6 | #d1d4e1 (47 %) | 19.5 px | none |
| 12_01.5, 13_05.5 bands | #ece6e8 / #e2e8f1 | #e6e1e4 / #d3dae8 | #d6d6e0 / #c7cedf | 3.3-8.4 px | none |
| 12_55.5, 18_25.5 small, crisp | #f9eedc / #f7fafe | #ebebec | #d1d8e5 / #ccd6e9 | 1.9-2.1 px | **yes**, -13 L* ink rim |
| 02_48.5 dusk puffs | #daa07e | #9e96ab | #7b88af | 13.4 px | none |
| 13_39.5 sunset | #f99a84 | #ea827c | #cf727c | 25.2 px | none |
| **ours b_200, b_1810 day** | #f0f0f0 for everything (83 % one tone) | | | 4.3-4.8 px | none |
| **ours b_1350 golden** | #f0c9aa flat | | | 4.2 px | none |

The reference cloud shape is a chain of round lobes that is biggest in the middle, with a cauliflower crown and a flat
bottom. It is 100-640 px wide at 1080. Nine of eleven clouds have no outline. Small far crisp clouds sometimes get the
ink rim.

## 4. Texel density

Screen density for our lens is px/m = 1920 / (2 · D · tan(18°)) = **2954 / D**, at vfov 36° on 1080x1920, for a surface
facing the camera. Along the depth axis of a grazing surface, multiply by sin(grazing angle).

| D (m) | 0.5 | 1 | 2 | 5 | 10 | 20 | 50 | 100 |
|---|---|---|---|---|---|---|---|---|
| px/m | 5908 | 2954 | 1477 | 591 | 295 | 148 | 59 | 30 |

**What the reference does.** I estimated the reference's magnification (screen px per texel) from its painted-edge
ramps, after removing the 720p video blur:
- ramp 10-90 % ≈ sqrt((0.8 M)² + 1.5²);
- mortar and clapboard: M ≈ 2-3;
- plank gaps near: M ≈ 3.7;
- extreme close deck (01_50.5): M ≈ 5.7.

So the reference textures are magnified 2-6 px per texel and never more. **Target: M ≤ 6 at the closest lens, M ≤ 3 at
working distances.** Required texels/m = px/m / M.

| Surface | Now | Typical D | Now: px per texel | Target texels/m | Recipe |
|---|---|---|---|---|---|
| Deck top | 512 px / 4 m = 128 /m | 0.5-3 m (lens 0.36 m above the deck, nearest deck about 1.05-1.3 m, grazing about 18°) | 46 at 0.5 m facing; about 6-10 along z at 1.2 m | ≥ 1000 (0.5 m), ≥ 500 (1 m) | `planksHD` 2048 px / 2 m = **1024 /m** (M = 5.8 at 0.5 m, 2.9 at 1 m); anisotropy 16 |
| Deck side beam | 256 px / 3 m = 85 /m | 1-5 m | 35 at 1 m | ≥ 300 | `beamHD` 1024 / 3 m = 341 /m along, 512 /m vertical |
| Tower blocks | 512 / 2 m = 256 /m | 3-60 m | 3.8 at 3 m | ≥ 500 for 3 m close-ups | `stoneHD` 1024 / 2 m = **512 /m** |
| Quay wall | 512 / 4 m = 128 /m | 5-40 m | 4.6 at 5 m | ≥ 200 | `stoneHD` on the 4 m tile = 256 /m (0.5 m blocks) |
| Cobbles | 512 / 4 m = 128 /m | 3-30 m | 7.7 at 3 m | ≥ 250 | `cobbleHD` 1024 / 4 m = 256 /m |
| Grass | 512 / 4 m = 128 /m | 3-60 m | 7.7 at 3 m | ≥ 250 | `grassHD` 1024 / 4 m = 256 /m |
| Roofs | 512 / 4 m = 128 /m | 15-200 m | 1.5 at 15 m | ≥ 100 | `roofHD` 1024 / 4 m = 256 /m (no ink) |
| Facades | 48 px/m | 15-100 m | 4.1 at 15 m | ≥ 96 | `facadeHD` **96 px/m**, capped at 2048 px a side |
| Chain | 512 / 2 m = 256 /m | 1-10 m | 11.5 at 1 m | ≥ 500 | `chainHD` 1024 / 2 m = 512 /m |
| Water | 512 / 8 m = 64 /m | 6-500 m | see section 3.11 | marks keep a constant on-screen size | 2 bands: 1024 / 8 m near, 1024 / 40 m far |
| Clouds | 600x300 per 110-185 m sprite | 620-740 m | sprite 500-840 px on screen | about 1 texel per px | `cloudHD` 1024x512 |

Memory, RGBA plus mips:
- `planksHD` 22 MB;
- each 1024² texture 5.6 MB (towers, cope and wall stones, cobbles, grass, 5 roof colours, 2 water textures: about 75 MB);
- beam, chain and 8 cloud sprites together about 25 MB;
- facades at 96 px/m, about 4 MB for a 10x10 m front.

If the house count makes facades too heavy, use 72 px/m. That still halves the current blur.

## 5. Implementation recipe (our stack: three.js 0.175, Lambert materials, CanvasTexture via `ctex`)

All painters are in `proto/paint_recipe.ts` and listed in full in the appendix. They use `ctex(key, w, h, (g, r) => ...)`
and `rng` exactly as `paint.ts` does, and need no images. `tsc --strict` passes. To install them, paste the helpers
(`U`, `wrapX`, `wrap2`, `rr`, `blotch`, `grain`, `nail`) and the painters into `src/videos/bridge/paint.ts`. Change the
import to the local `ctex` / `rng`. All painters tile seamlessly in x, and scattered marks also wrap in y.

### 5.1 Parameters at a glance

| Painter | Canvas | Covers | Colours / strokes (key values) |
|---|---|---|---|
| `planksHD()` | 2048² | 2 m x 2 m, 8 boards of 256 px (0.25 m) | **Boards:** fills #efbd82 #e8b47a #f4c58b #e3ae74 #ecb97e (L* 75-82, std 2.6, hue 71-75°). With today's pipeline use the lighter set in 5.4; 5 drift blotches per board (r 120-260, x3 stretch, α 0.08-0.12); 10 grain strokes (500-1500 px long, amplitude 2-7, lw 1.5-3.5, rgba(140,82,36,.13) or light rgba(255,238,205,.14)); knot on 35 % of boards. **Edges:** sunlit lip 3 px rgba(255,238,200,.35); shaded lip 18 px gradient to rgba(80,35,10,.24). **Joints and nails:** 1 butt joint per board (6 px #66300f) with 4 nails (r 5, #3a2212 plus a glint); joist nails every 1 m. **Gaps:** 8 px #66300f plus a 1 px rim rgba(102,48,15,.5) (about 4 % of the pitch, as measured) |
| `beamHD()` | 1024x512 | 3 m x 1 m | 7 timbers (0.143 m), fills #a8743f #9e6b39 #b07a44; 6 grain strokes, α 0.12-0.16; top lip rgba(255,235,195,.30); bottom shade rgba(60,28,8,.26); seams #4a2510; one joint per timber with 2 bolts #2f2a2a |
| `stoneHD(key, cols, mortar)` | 1024² | 2 m tile: 0.25 m courses | towers ["#ddd0bf","#d3c5b3","#e5d9c9","#cabba8"], mortar #a39584; joint 7 px (5.5 %); blocks 200-360 px, running bond; top bevel 6 px α 0.22, left 4 px α 0.10, bottom 5 px rgba(70,55,45,.14); 16 speckles (r 1-2.2); cracks on 15 % of blocks; per-block ±7 % tone |
| `cobbleHD()` | 1024² | 4 m: 24 courses of 0.167 m | joints #8c7e69; setts 48-72 px, radius 7-12, #c4baa8 #b9ae9b #cfc5b3 #b3a793 #c9bfae #bdb4a6; light top-left and dark bottom-right gradient (α 0.20 / 0.16); no rim |
| `roofHD(col, slate)` | 1024² | 4 m: 0.25 m courses | tiles 77 px (slate 52); ±10 % tone per tile; pan gradient; joint 2 px α 0.22; lip light 3 px; course shadow 5 px rgba(55,22,18,.32); **no INKL outline** |
| `grassHD()` | 1024² | 4 m | base #73b23d; 16 patches r 120-320 (#8cc650 / #5c9a30 at α 0.35); 1400 V-tufts (7-16 px, lw 2); 12 flowers r 3.5 (#f7f3e8 #f4d24a #f3a9bb) |
| `facadeHD(key, wm, hm, o)` | 96 px/m (cap 2048) | same options as `facade()` | plaster blotches r 0.4-1.5 m (α 0.05-0.07), hairline cracks, plinth 0.45 m; timber #6e4a30, 0.18 m, with posts; windows 0.85x1.25 m: trim #f7f2e8 0.08 m with a 1.5 px rgba(60,45,40,.6) line; glass #8d9cdb to #5761a8; 2 glints at 45° (0.07 / 0.035 m, white α 0.5); curtains on 35 % (#f5c4c8 #f3e3c6 #d7e6cf); louvred shutters (slats every 0.06 m); brick at true size 0.25x0.085 m on #e9d3b4 |
| `waterNear()` / `waterFar()` | 1024² data texture (R crest, G trough, B glint) | 8 m and 40 m | arcs 18-44 px, sag 0.3-0.45 w, lw 3-5, random rotation; trough at +1.5 lw; near has 28 arcs and 5 glints, far 220 arcs and 30 glints; glints 40-140 x 1.2-2.4 px. Set `colorSpace = THREE.NoColorSpace` |
| `cloudHD(seed, pal)` | 1024x512 | one sprite | 6-9 lobes biggest in the middle, plus a crown; 3 layers: underside (blur 6), mid shifted (-.04, -.12)r x0.9 (blur 8), lit shifted (-.10, -.26)r x0.72 (blur 10); flat bottom fade 24 px; `CLOUD_DAY` #fbf8f1 / #e1e5f3 / #c3cbe9, `CLOUD_GOLD` #ffd2a8 / #f2a08f / #a98fc4 |
| `chainHD()` | 256x1024 | 4 faces x 2 m | background #262c3e; face-on rings lw 15 #5f6880 with #20263a edges; highlight arc lw 5 #d4d6de (upper left); glint #fbfaf4; edge-on links #56607a with stripe #c9ccd6 |
| `SKY` | | | day #d8ecf7 (0°), #8ccbf8 (3°), #4aa3f2 (12°), #2a7fe6 (30°+); golden #ffd08a (0°), #ffad7e (4°), #e9849a (14°), #8c78c4 (32°+) |

### 5.2 `world.ts` changes (file and lines as of this study)

1. **Deck top, line 194.** Change the uv to `ZS.flatMap((z) => [0, z / 2, 2.5, z / 2])`. On line 209, change the
   material to `lam("planksHD", () => ({ map: planksHD() }))`. Afterwards set `map.anisotropy = 16` (WebGL clamps it).
2. **Deck side, line 209.** Give `this.deckSide` its own `lam("deckSide", () => ({ map: beamHD() }))`. Do not swap
   `M.wood`: posts, ribs, rails and the sign use box UVs, and the 7-timber layout would be wrong there. Lift `M.wood`
   itself by editing `beam()`:
   - base `#6b4428` becomes `#a8743f`;
   - strokes `rgba(40,22,12,.45) lw 2` become `rgba(85,48,20,.16) lw 2-3`.
   This keeps any wood above L* 25 in shade.
3. **Materials, lines 127-134.**
   - `M.grass` uses `grassHD()`, `M.cobble` uses `cobbleHD()`.
   - `M.wall` uses `stoneHD("wallHD", ["#c9bcaa","#bfb19f","#d1c5b4","#b8aa97"], "#958776")`.
   - `M.cope` uses `stoneHD("copeHD", ["#e6dccd","#ddd3c3","#ece4d6","#d6cbba"], "#aea293")`.
   - `M.tower` uses `stoneHD("towerHD")`, which defaults to the tower colours.
   - **`M.iron` colour `#2c2f36` becomes `#4b5468`.**
   - Line 217: `chainM` map is `rep(chainHD(), 1, 1)`.
4. **Water, lines 185-188, plus the per-frame line about 283** (`this.waterMap.offset.set(...)`): replace the material with this shader:

```ts
const wNear = waterNear(), wFar = waterFar();
for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
this.WU = {
  wNear: { value: new THREE.Color() }, wMid: { value: new THREE.Color() }, wFar: { value: new THREE.Color() },
  wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
  wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
};
const waterM = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.9 });
waterM.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, this.WU);
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", `#include <common>
varying vec3 vWP;
uniform vec3 wNear, wMid, wFar, wCrest, wTrough, wGlint;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`)
    .replace("#include <map_fragment>", `
  vec3 V = vWP - cameraPosition;
  float d = length(V);
  float dep = asin(clamp(-V.y / d, 0.0, 1.0));        // depression angle of the view ray
  float f = 1.0 - smoothstep(0.0, 0.42, dep);         // 1 at the horizon .. 0 at 24 deg down (spreads over the frame)
  vec3 c = mix(mix(wNear, wMid, smoothstep(0.0, 0.55, f)), wFar, smoothstep(0.55, 1.0, f));
  vec2 p = vWP.xz + vec2(0.35 * wTime, 0.0);          // slow river, 0.35 m/s along +x
  vec4 mk = mix(texture2D(wNearTex, p / 8.0), texture2D(wFarTex, p / 40.0 + 0.37), smoothstep(25.0, 90.0, d));
  c = mix(c, wTrough, mk.g * 0.6);
  c = mix(c, wCrest, mk.r * 0.7);
  c = mix(c, wGlint, mk.b * (0.3 + 0.5 * f));
  diffuseColor.rgb = c;`);
};
const wm = new THREE.Mesh(quadUp(-900, 900, -30, 30, 1, 1, -D0), waterM);
// per frame: this.WU.wTime.value = t; and set the six colours from the light preset (table below)
```

Water colours per light. The day and golden values were checked in the preview (5.6):

| Preset | wNear | wMid | wFar | wCrest | wTrough | wGlint |
|---|---|---|---|---|---|---|
| day | #0c5a8c | #1679ad | #2a9cc8 | #5fcfe6 | #0a4774 | #e8fbff |
| golden | #23306a | #3e5594 | #b98a9e | #d9a088 | #1a2350 | #ffe2b0 |

5. **Sky, lines 102-107 and 279.** Use 4 stops by elevation in place of `mix(hor, top, pow(h, .55))`:

```ts
this.skyMat = new THREE.ShaderMaterial({
  uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
              c3: { value: new THREE.Color() }, e: { value: new THREE.Vector3() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 c0, c1, c2, c3; uniform vec3 e; varying vec3 vP;
    void main(){ float el = asin(clamp(vP.y, -1.0, 1.0));
      vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
      c = mix(c, c2, smoothstep(e.x, e.y, el));
      c = mix(c, c3, smoothstep(e.y, e.z, el));
      gl_FragColor = vec4(c, 1.0); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
// per frame (replaces top/hor): const S = SKY[s.light]; const u = this.skyMat.uniforms;
// S.c.forEach((h, i) => u["c" + i].value.set(h)); u.e.value.set(...S.e.map((deg) => (deg * Math.PI) / 180));
```

   Keep `L.fog` for the fog. Its colour should sit near `c0` of the active preset: day #d8ecf7, golden #ffd08a.

6. **Clouds, line 119 and lines 282-283.** Build two sets: `cloudHD(i % 4, CLOUD_DAY)` and `cloudHD(i % 4, CLOUD_GOLD)`.
   Swap the map per light, and drop the `#ffd6b8` multiply tint. The sprite aspect stays 2:1 (w, w/2).

### 5.3 `build.ts` changes

- Lines 204-205, 300-301: change `facade(...)` to `facadeHD(...)`, keeping the same options.
- Line 196: change `roof(col)` to `roofHD(col, col === "#5b6470")`.
  - Lift the roof palette in `STYLES` towards the reference: #b5503c to #d27a62, #8a4a3a to #b8644f, #a35a3a to #c9775a,
    #6b5a7a to #8e7aa0, slate #5b6470 to #8f97a8.
  - The reference terracotta measures #dc8872 / #c87563, and slate #bdbfc6 / #9292a4.
- Line 286: change the church tower `stone("tstone", ...)` to `stoneHD("tstoneHD", ["#e2d8c2","#d6cbb2","#ece3cf","#cfc4aa"], "#a99d8b")`.

### 5.4 Shot-level rules (for whoever tunes lights)

- **Sunlit deck:** L* 72-80 on screen.
  - Today's albedo-to-screen transfer, measured on the deck, is about **-8 L\* and +7 C\***: fills #c68a52 / #b97c46 /
    #d39a5f / #bf8550 (L* 62 mean) land at #b77a37 / #a46826 / #c28844 / #ac6d29 (L* about 54) in b_100 and b_380.
  - So unless the lighting or grade reports lift exposure, use the lighter fills
    `["#fdd3a0", "#f7ca96", "#ffdaa8", "#f2c48e", "#fad09b"]` (L* 82-89, C* 30-35). These should land at L* 74-81,
    C* about 40.
  - The default fills in `paint_recipe.ts` (L* 75-82) assume a neutral pipeline.
  - If the deck is still short, raise the albedo before the sun.
- **Shade:** timber at L* 27-35, deck shade at L* about 45, iron no lower than L* 19. Only ink and gap cores may go darker.
- **Painted lines:** 3-5 px at 1080, and at most half the ink outline's contrast.

### 5.5 Acceptance checks after the first render (re-run `scripts/measure_patches.py` / `water.py` / `sky.py` on the new stills)

| Check | Target |
|---|---|
| Deck sunlit board median | L* 72-80, C* 35-55, hue 70-78° |
| Deck gaps | FWHM 3.5-5 px near, ΔL* 40-48, ≤ 5 % of the pitch |
| Water | gradient spread over the whole water area (≥ 10 L* drop top to bottom); crest area far 1.5-5 %, mid ≤ 1.6 %, near ≤ 0.9 %; marks aspect 3-6 |
| Sky, day | top-of-frame C* ≥ 45 |
| Sky, golden | C* ≥ 40 on every stop, no grey midband |
| Clouds | 3 tones: underside L* 79-86, lavender hue 250-280°; edge ramp 8-20 px |
| Iron and chains | darkest 10 % at L* ≥ 18; bright band present |
| Mortar and tile joints | FWHM ≤ 4 px |

### 5.6 Prototype check (CPU preview, `proto/views_inline.html`, 540x960, 4x4 supersampled)

**River**, camera 6 m above the water, pitch 8°, vfov 36°:

| Heading / light | Gradient, top to bottom | Crest area far / mid / near | Marks per 100² | Width (p90) | Height | Aspect | Crest ΔL* |
|---|---|---|---|---|---|---|---|
| along the flow, day | #2e9dc8, #2591be, #1575a9, #0d5c8e, #0c5a8c | 1.6 / 1.0 / 0.8 % | 1.75 | 10 (28) px | 4 px | 4 | +12.3 |
| across, day | | 1.6 / 1.0 / 0.8 % | 1.64 | 10 (30) px | 4 px | 3 | +12.6 |
| golden | | | | | | | +16.4, before the crest was lowered to #d9a088 |

All of these are inside the reference ranges in 3.11. Mark width is at the low end, so widen the arcs by about 20 % if
they look small.

**Deck** from the 0.36 m lens: boards L* 74-76, gaps 2-4 % of the pitch, gap depth 52 L*. I then lightened the gap
core to #66300f, which should bring the depth to about 45 (reference 40-48). At 0.5-0.9 m the gap FWHM is about
24 px, 3.2 % of the pitch.

## 6. Top 5 changes, ranked by visual impact

1. **Sky gradient (world.ts sky shader + `SKY` stops).** The sky covers 20-35 % of most wide frames. Ours is at half
   the reference chroma (C* 22-29 vs 40-89), and the golden preset is grey-mauve (C* 16-19). Use the 4 stops by
   elevation in 5.2, so the frame top reads #3d95ee in day light, and golden passes through coral and lilac.
2. **River water (shader + `waterNear` / `waterFar`).** Water covers 20-40 % of the river shots. Make three changes:
   - a depression-angle gradient (deep near, light cyan at the horizon);
   - sparse horizontal crest and trough marks that thin out towards the camera (1.6 / 1.0 / 0.8 %, not 4-12 %);
   - no vertical streaks.
   Golden water should be saturated violet-blue, not #213b4e.
3. **Deck planks (`planksHD` + deck uv).** Brighten the sunlit boards to L* 72-80 (now 50). Make the gaps half as
   wide and twice as dark, about 4 % of the pitch. Add the lit and shaded lips. Grain must never read as a gap. 1024
   texels/m keeps the 0.5 m lens within 5.8 px per texel.
4. **Stone (`stoneHD` for towers, cope and quay, `cobbleHD`).** Use neutral, lighter blocks (C* about 10, L* about 75
   in sun). Make the mortar a third thinner and much lighter (ΔL* about 18, not a #503f26 trench). Replace the polka-dot
   cobbles with staggered setts.
5. **Iron and timber out of black (`M.iron` #4b5468, `chainHD`, `beamHD`, lighter `beam()`).** The chains, anchorages
   and deck side beams render at L* 3-7. The reference never goes below L* 19 except in ink lines. Painted highlight
   bands are what make the reference iron read as metal.

Next, in order:
6. `facadeHD` at 96 px/m: mid-tone glass, white trim, no heavy ink.
7. `roofHD`: no ink on each tile, lighter palette.
8. `cloudHD`: three tones with a lavender underside.
9. `grassHD`: broad patches and sparse flowers.

## 7. Caveats

- Our stills are 540p JPEG previews. The edge and line numbers for ours carry about 2 px of upscale blur, so the true
  1080 render will be slightly sharper than reported. The colour numbers are not affected.
- Screen colours combine albedo, lights and the grade. The recipe gives albedos tuned to the current day light (a flat
  deck under it gets about x0.93-1.03 per channel, linear) and on-screen targets for checking. If the lighting or grade
  reports change exposure, keep the on-screen targets and re-tune the albedos.
- The reference has no cobbles and no suspension chains. Those recipes follow the reference's general rules (flat
  tones, thin light joints, painted highlight bands), not a measured counterpart.
- The CPU previews have no mipmaps or lighting. Re-measure on real renders (5.5).

## Appendix: `proto/paint_recipe.ts` (type-checked with `tsc --strict`; in reel-kit import `ctex` / `rng` from `./paint`)

```ts
// Texture recipe for the bridge short: Canvas2D painters in the style of reel-kit/src/videos/bridge/paint.ts
// (ctex + rng, no external images). Prototype copy for checking only; in reel-kit they go into paint.ts next to
// the old painters (import line becomes `from "./paint"` / local). Numbers in comments are the reference
// measurements each value is tuned to (reports/textures.md). All sizes assume the uv scales noted per function.
import { ctex, rng } from "./shim";

type R = () => number;
type G = CanvasRenderingContext2D;
const pick = <T,>(r: R, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;

/** run fn at x and again one tile over when [x, x + w] crosses the left / right edge (seamless repeat in x) */
const wrapX = (W: number, x: number, w: number, fn: (x: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};
/** same for a scattered mark of radius rad, in x and y */
const wrap2 = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
/** rounded-rectangle path */
const rr = (g: G, x: number, y: number, w: number, h: number, k: number) => {
  k = Math.max(0, Math.min(k, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k);
  g.closePath();
};
/** soft elliptical blotch (radial gradient) stretched sx along x */
const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};
/** long, soft wood-grain stroke along +x; random offsets drawn once so the wrapped copy matches */
const grain = (g: G, r: R, W: number, x: number, y: number, len: number, amp: number, lw: number, col: string) => {
  const n = Math.max(2, Math.round(len / 180));
  const dy = Array.from({ length: n + 1 }, () => (r() - 0.5) * 2 * amp);
  wrapX(W, x, len, (xx) => {
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
    g.beginPath(); g.moveTo(xx, y + dy[0]);
    for (let i = 1; i <= n; i++) {
      const x1 = xx + (len * i) / n;
      g.quadraticCurveTo(x1 - len / n / 2, y + (dy[i - 1] + dy[i]) / 2 + (i % 2 ? 0.3 : -0.3) * amp, x1, y + dy[i]);
    }
    g.stroke();
  });
};
/** nail / bolt head with a small painted glint (ref: dark dots with a white catch-light) */
const nail = (g: G, x: number, y: number, rad: number, col = "#3a2212") => {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,240,215,0.55)"; g.beginPath(); g.arc(x - rad * 0.32, y - rad * 0.32, rad * 0.36, 0, TAU); g.fill();
};

// ---------------------------------------------------------------------------------------------------------------
/** Deck top, transverse boards. 2048 px = 2 m x 2 m (1024 texels/m: the 0.5 m lens then magnifies ~5.8 px per
 *  texel, the same as the reference's closest deck shot, 10-90 % edge ramp ~4.8 px at 1080p).
 *  Canvas y runs along the bridge (z): 8 boards of 0.25 m = 256 px. world.ts deckTop uv -> [0, z / 2, 2.5, z / 2].
 *  Ref: board-to-board L* std 1.2-4.2 (ours 5-6), within-board 1.3-2.6, gaps ~4 % of the pitch (FWHM) dark brown
 *  #571e00-#6b2903 (dL* 40-48), sunlit lip +4..7 L*, shaded lip -3..-6 L*, nails + rare knots. */
export const planksHD = () => ctex("planksHD", 2048, 2048, (g, r) => {
  const S = 2048, B = 256, GAP = 8;
  // albedo: under the current day light sunlit boards must then measure L* 72-80 on screen (ref #f8bb60, #dea04b,
  // #cd9a66); if they come out darker, raise these (up to #ffd08a) before touching the light
  const fills = ["#efbd82", "#e8b47a", "#f4c58b", "#e3ae74", "#ecb97e"];
  for (let i = 0; i < 8; i++) {
    const y = i * B;
    g.save(); g.beginPath(); g.rect(0, y, S, B); g.clip();
    g.fillStyle = pick(r, fills); g.fillRect(0, y, S, B);
    for (let k = 0; k < 5; k++) { // broad tone drift along the board, +-2 L*
      const x = U(r, 0, S), rad = U(r, 120, 260), light = r() > 0.5;
      wrapX(S, x - rad * 3, rad * 6, (xx) => blotch(g, xx + rad * 3, y + B / 2, rad, 3, light ? "255,236,200" : "150,90,40", light ? 0.12 : 0.08));
    }
    for (let k = 0; k < 10; k++) { // grain: long, thin, low contrast; never as dark as a gap
      const light = r() < 0.3;
      grain(g, r, S, U(r, 0, S), y + U(r, 16, B - 16), U(r, 500, 1500), U(r, 2, 7), U(r, 1.5, 3.5),
        light ? "rgba(255,238,205,0.14)" : "rgba(140,82,36,0.13)");
    }
    if (r() < 0.35) { // knot, about one board in three
      const kx = U(r, 120, S - 120), ky = y + U(r, 70, B - 70), rx = U(r, 14, 24), ry = rx * U(r, 0.45, 0.6);
      g.strokeStyle = "rgba(140,82,36,0.20)"; g.lineWidth = 2;
      g.beginPath(); g.ellipse(kx, ky, rx * 2.3, ry * 1.9, 0, 0, TAU); g.stroke();
      g.fillStyle = "rgba(150,88,38,0.30)"; g.beginPath(); g.ellipse(kx, ky, rx, ry, 0, 0, TAU); g.fill();
      g.strokeStyle = "rgba(105,55,22,0.55)"; g.lineWidth = 2.5; g.stroke();
    }
    for (let k = 0; k < 3; k++) blotch(g, U(r, 100, S - 100), y + U(r, 40, B - 40), U(r, 40, 110), 1.6, "120,70,30", 0.06); // wear
    // board edges: sunlit lip on one side, soft darkening on the other
    g.fillStyle = "rgba(255,238,200,0.35)"; g.fillRect(0, y + GAP / 2 + 1, S, 3);
    const sh = g.createLinearGradient(0, y + B - GAP / 2 - 18, 0, y + B - GAP / 2);
    sh.addColorStop(0, "rgba(80,35,10,0)"); sh.addColorStop(1, "rgba(80,35,10,0.24)");
    g.fillStyle = sh; g.fillRect(0, y + B - GAP / 2 - 18, S, 18);
    // one butt joint per board per tile (staggered), nailed both sides; joist nails every 1 m
    const jx = U(r, 90, S - 90);
    g.fillStyle = "#66300f"; g.fillRect(jx - 3, y, 6, B);
    g.fillStyle = "rgba(255,238,200,0.30)"; g.fillRect(jx + 3, y, 2, B);
    for (const nx of [jx - 24, jx + 24]) for (const f of [0.28, 0.72]) nail(g, nx, y + B * f, 5);
    for (const nx of [512, 1536]) for (const f of [0.3, 0.7]) nail(g, nx + U(r, -3, 3), y + B * f, 5);
    g.restore();
  }
  for (let i = 0; i <= 8; i++) { // gaps last: 8 px core + 1 px soft rim = ~4 % of the 256 px pitch
    g.fillStyle = "rgba(102,48,15,0.5)"; g.fillRect(0, i * B - GAP / 2 - 1, S, GAP + 2);
    g.fillStyle = "#66300f"; g.fillRect(0, i * B - GAP / 2, S, GAP);
  }
});

/** Deck side beams / stringers: 1024 x 512 = 3 m along the beam x 1 m (matches the side uv: z / 3, height in m).
 *  Ours rendered #231001 (L* 7, reads as a black hole); ref timber in shade stays at L* 27-34 (#77331b, #632918). */
export const beamHD = () => ctex("beamHD", 1024, 512, (g, r) => {
  const W = 1024, H = 512, T = H / 7; // 0.143 m timbers
  for (let k = 0; k < 7; k++) {
    const y = k * T;
    g.save(); g.beginPath(); g.rect(0, y, W, T); g.clip();
    g.fillStyle = pick(r, ["#a8743f", "#9e6b39", "#b07a44"]); g.fillRect(0, y, W, T);
    for (let i = 0; i < 6; i++) {
      const light = r() < 0.3;
      grain(g, r, W, U(r, 0, W), y + U(r, 8, T - 8), U(r, 250, 700), U(r, 1.5, 4), U(r, 1.5, 3), light ? "rgba(255,232,190,0.12)" : "rgba(85,48,20,0.16)");
    }
    g.fillStyle = "rgba(255,235,195,0.30)"; g.fillRect(0, y + 3, W, 3);
    const sh = g.createLinearGradient(0, y + T - 12, 0, y + T);
    sh.addColorStop(0, "rgba(60,28,8,0)"); sh.addColorStop(1, "rgba(60,28,8,0.26)");
    g.fillStyle = sh; g.fillRect(0, y + T - 12, W, 12);
    const jx = U(r, 120, W - 120);
    g.fillStyle = "#4a2510"; g.fillRect(jx - 2, y, 4, T);
    for (const bx of [jx - 30, jx + 30]) nail(g, bx, y + T / 2, 7, "#2f2a2a");
    g.restore();
    g.fillStyle = "#4a2510"; g.fillRect(0, y - 1.5, W, 3); // seam between timbers
  }
});

/** Ashlar courses, 1024 px per tile: with boxGeo tile 2 (towers) courses are 0.25 m at 512 texels/m; with the 4 m
 *  quad tile (quay walls) 0.5 m blocks. Ref: blocks #c2b2a5 / #cdbdb0 (C* 5-12), mortar dL* -14..-20 and only
 *  2.8-3.6 px wide at 1080p (ours #503f26, 5.4 px, yellow C* 18), top bevel +5 L*, bottom -3 L*, 2-4 px speckles,
 *  hairline cracks. Joint = 7 px = 5.5 % of a course. */
export const stoneHD = (key = "stoneHD", cols = ["#ddd0bf", "#d3c5b3", "#e5d9c9", "#cabba8"], mortar = "#a39584") =>
  ctex(key, 1024, 1024, (g, r) => {
    const S = 1024, RH = 128, J = 7;
    g.fillStyle = mortar; g.fillRect(0, 0, S, S);
    for (let row = 0; row < S / RH; row++) {
      const y = row * RH, ws: number[] = [];
      let sum = 0;
      while (sum < S) { const w = U(r, 200, 360); ws.push(w); sum += w; }
      const k = S / sum; // stretch so every course closes exactly on the tile width
      let x = (row % 2) * 140 + U(r, 0, 60);
      for (const w0 of ws) {
        const w = w0 * k, col = pick(r, cols), dl = U(r, -1, 1);
        const sp = Array.from({ length: 16 }, () => [r(), r(), U(r, 1, 2.2), r() < 0.6 ? 1 : 0]);
        const crack = r() < 0.15 ? Array.from({ length: 4 }, () => [r(), r()]) : null;
        wrapX(S, x % S, w, (xx) => {
          const X = xx + J / 2, Y = y + J / 2, BW = w - J, BH = RH - J;
          rr(g, X, Y, BW, BH, 5); g.fillStyle = col; g.fill();
          g.fillStyle = dl > 0 ? `rgba(255,252,245,${0.07 * dl})` : `rgba(70,55,45,${-0.06 * dl})`; g.fill();
          g.fillStyle = "rgba(255,252,245,0.22)"; g.fillRect(X + 3, Y, BW - 6, 6);        // top bevel
          g.fillStyle = "rgba(255,252,245,0.10)"; g.fillRect(X, Y + 4, 4, BH - 8);        // left bevel
          g.fillStyle = "rgba(70,55,45,0.14)"; g.fillRect(X + 3, Y + BH - 5, BW - 6, 5); // bottom shade
          for (const [u, v, s, dark] of sp) {
            g.fillStyle = dark ? "rgba(95,82,72,0.38)" : "rgba(255,255,255,0.35)";
            g.beginPath(); g.arc(X + 6 + u * (BW - 12), Y + 8 + v * (BH - 16), s, 0, TAU); g.fill();
          }
          if (crack) {
            g.strokeStyle = "rgba(110,95,85,0.45)"; g.lineWidth = 1.2; g.beginPath();
            crack.forEach(([u, v], i) => { const px = X + 10 + u * (BW - 20), py = Y + 10 + v * (BH - 20); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
            g.stroke();
          }
        });
        x += w;
      }
    }
  });

/** Cobbled quay: granite setts in staggered courses, 1024 px = 4 m (256 texels/m; setts 0.19-0.28 x 0.167 m).
 *  Replaces the polka-dot ellipses (ours: regular grid, dark rims, L* std 20): low tone spread, sand-coloured
 *  joints, a soft top-left light and bottom-right shade per sett, no outline ring. */
export const cobbleHD = () => ctex("cobbleHD", 1024, 1024, (g, r) => {
  const S = 1024, N = 24, CH = S / N, J = 5;
  g.fillStyle = "#8c7e69"; g.fillRect(0, 0, S, S);
  const cols = ["#c4baa8", "#b9ae9b", "#cfc5b3", "#b3a793", "#c9bfae", "#bdb4a6"];
  for (let row = 0; row < N; row++) {
    const y = row * CH, ws: number[] = [];
    let sum = 0;
    while (sum < S) { const w = U(r, 48, 72); ws.push(w); sum += w; }
    const k = S / sum;
    let x = U(r, 0, 60);
    for (const w0 of ws) {
      const w = w0 * k, col = pick(r, cols), dy = U(r, -1.5, 1.5), rad = U(r, 7, 12);
      const sp = Array.from({ length: 3 }, () => [r(), r(), r() < 0.5 ? 1 : 0]);
      wrapX(S, x % S, w, (xx) => {
        const X = xx + J / 2, Y = y + J / 2 + dy, W = w - J, H = CH - J;
        rr(g, X, Y, W, H, rad); g.fillStyle = col; g.fill();
        g.save(); rr(g, X, Y, W, H, rad); g.clip();
        const gr = g.createLinearGradient(X, Y, X + W * 0.6, Y + H);
        gr.addColorStop(0, "rgba(255,250,240,0.20)"); gr.addColorStop(0.5, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(70,58,45,0.16)");
        g.fillStyle = gr; g.fillRect(X, Y, W, H);
        g.restore();
        for (const [u, v, d] of sp) {
          g.fillStyle = d ? "rgba(90,80,68,0.35)" : "rgba(255,255,255,0.3)";
          g.beginPath(); g.arc(X + 5 + u * (W - 10), Y + 5 + v * (H - 10), 1.4, 0, TAU); g.fill();
        }
      });
      x += w;
    }
  }
  for (let i = 0; i < 14; i++) { // damp / worn patches
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 60, 160);
    wrap2(S, S, x, y, rad * 1.3, (xx, yy) => blotch(g, xx, yy, rad, 1.3, "80,70,55", 0.07));
  }
});

/** Roof tiles (or slates with slate = true), 1024 px = 4 m (256 texels/m; keep the 4 m roof uv), courses 0.25 m.
 *  No per-tile ink outline: ref tile joints are 3.3 px at 1080p and only dL* 10 (ours 9.4 px, dL* 15, INKL stroke);
 *  the course shadow carries the pattern. Canvas y runs down the slope (flip the course if v runs the other way). */
export const roofHD = (col: string, slate = false) => ctex("roofHD" + col, 1024, 1024, (g, r) => {
  const S = 1024, C = 64, TW = slate ? 52 : 77;
  g.fillStyle = col; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / C; row++) {
    const y = row * C, off = (row % 2) * TW / 2 + U(r, -6, 6);
    const n = Math.ceil(S / TW) + 1;
    for (let i = 0; i < n; i++) {
      const x = i * TW - off, tone = U(r, -1, 1);
      const fill = tone > 0 ? `rgba(255,240,225,${0.10 * tone})` : `rgba(60,25,20,${-0.10 * tone})`;
      wrapX(S, x, TW, (xx) => {
        g.fillStyle = fill; g.fillRect(xx, y, TW, C);
        const gr = g.createLinearGradient(xx, 0, xx + TW, 0); // rounded pan: light left, darker right
        gr.addColorStop(0, "rgba(255,240,225,0.12)"); gr.addColorStop(0.55, "rgba(255,240,225,0)"); gr.addColorStop(1, slate ? "rgba(20,25,35,0.10)" : "rgba(60,25,20,0.12)");
        g.fillStyle = gr; g.fillRect(xx, y, TW, C);
        g.fillStyle = slate ? "rgba(20,25,35,0.25)" : "rgba(60,25,20,0.22)"; g.fillRect(xx, y, 2, C); // thin soft joint
      });
    }
    g.fillStyle = slate ? "rgba(220,230,245,0.18)" : "rgba(255,235,220,0.22)"; g.fillRect(0, y + C - 9, S, 3); // lower-lip light
    g.fillStyle = slate ? "rgba(15,20,30,0.32)" : "rgba(55,22,18,0.32)"; g.fillRect(0, y + C - 5, S, 5);        // course shadow
  }
  for (let i = 0; i < 18; i++) { // weathering
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 120);
    wrap2(S, S, x, y, rad * 1.5, (xx, yy) => blotch(g, xx, yy, rad, 1.5, "70,60,40", 0.08));
  }
});

/** Grass bank: 1024 px = 4 m (256 texels/m). Ref lawns: flat, saturated (#71b038 / #7dbf3f, L* 62-66, C* 55-64),
 *  broad soft variation (autocorrelation ~40 px at 1080p, +-4 L*), sparse tufts and flowers, low fine noise.
 *  Ours had the right hue (#6dad37) but only fine uniform noise (autocorrelation 6 px). */
export const grassHD = () => ctex("grassHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#73b23d"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 120, 320), light = r() > 0.5;
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, light ? "140,198,80" : "92,154,48", 0.35));
  }
  g.lineWidth = 2; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 1400; i++) { // tufts ~90 per m2
    const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 7, 16), lean = U(r, -3, 3), light = r() < 0.4;
    wrap2(S, S, x, y, 20, (xx, yy) => {
      g.strokeStyle = light ? "rgba(165,218,98,0.35)" : "rgba(78,138,38,0.45)";
      g.beginPath(); g.moveTo(xx - 3 + lean, yy - h); g.lineTo(xx, yy); g.lineTo(xx + 3 + lean, yy - h * 0.8); g.stroke();
    });
  }
  for (let i = 0; i < 12; i++) { // flowers ~0.75 per m2
    const x = U(r, 0, S), y = U(r, 0, S), c = pick(r, ["#f7f3e8", "#f4d24a", "#f3a9bb", "#f7f3e8"]);
    wrap2(S, S, x, y, 8, (xx, yy) => {
      g.fillStyle = c; g.beginPath(); g.arc(xx, yy, 3.5, 0, TAU); g.fill();
      g.fillStyle = "rgba(240,190,60,0.9)"; g.beginPath(); g.arc(xx, yy, 1.3, 0, TAU); g.fill();
    });
  }
});

/** Plaster / timber / brick facade at 96 px/m (2x the old 48, capped at 2048 px a side). Windows as in the ref:
 *  white trim with a thin dark line (no heavy ink), mid-tone blue-violet glass (never near-black), two diagonal
 *  glints, curtains in about a third, louvred shutters. Same options object as facade(). */
export const facadeHD = (key: string, wm: number, hm: number, o: { wall: string; shutter: string; door?: boolean; timber?: boolean; brick?: boolean }) => {
  const PX = Math.min(96, 2048 / Math.max(wm, hm));
  const W = Math.round(wm * PX), H = Math.round(hm * PX), m = (v: number) => v * PX;
  return ctex("facHD" + key, W, H, (g, r) => {
    if (o.brick) { // real-size bricks 0.25 x 0.085 m with light mortar (ref brick #cf5e30 / mortar #f6d9b1)
      g.fillStyle = "#e9d3b4"; g.fillRect(0, 0, W, H);
      const bw = m(0.25), bh = m(0.085);
      for (let y = 0, row = 0; y < H; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
        g.fillStyle = pick(r, ["#c0583a", "#b44f35", "#c8643f", "#a94a33", "#cf6e45"]);
        g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      }
    } else {
      g.fillStyle = o.wall; g.fillRect(0, 0, W, H);
      const n = Math.round((wm * hm) / 3) + 6;
      for (let i = 0; i < n; i++) {
        const light = r() > 0.5;
        blotch(g, U(r, 0, W), U(r, 0, H), m(U(r, 0.4, 1.5)), 1.5, light ? "255,255,255" : "120,90,60", light ? 0.07 : 0.05);
      }
      for (let i = 0; i < 4; i++) { // hairline cracks
        let x = U(r, 0, W), y = U(r, 0, H * 0.8);
        g.strokeStyle = "rgba(120,100,80,0.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += m(U(r, -0.08, 0.08)); y += m(U(r, 0.04, 0.12)); g.lineTo(x, y); }
        g.stroke();
      }
    }
    const floors = Math.max(1, Math.floor(hm / 2.8));
    const nWin = Math.max(1, Math.floor(wm / 2.2));
    g.fillStyle = "rgba(70,55,45,0.28)"; g.fillRect(0, H - m(0.45), W, m(0.45)); // plinth
    g.fillStyle = "rgba(70,55,45,0.35)"; g.fillRect(0, H - m(0.45), W, 2);
    const timberBeam = (x: number, y: number, w: number, h: number) => {
      g.fillStyle = "#6e4a30"; g.fillRect(x, y, w, h);
      g.strokeStyle = "rgba(40,25,15,0.5)"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = "rgba(255,230,200,0.22)"; g.fillRect(x + 2, y + 2, w - 4, 2);
    };
    if (o.timber) {
      const t = m(0.18);
      timberBeam(0, 0, t, H); timberBeam(W - t, 0, t, H); timberBeam(0, 0, W, t);
      for (let fl = 1; fl < floors; fl++) timberBeam(0, H - m(fl * 2.8) - t / 2, W, t);
      for (let i = 1; i < nWin; i++) timberBeam((i * W) / nWin - t / 2, 0, t, H - m(2.8)); // posts, upper floors
    }
    const door = (cx: number) => {
      const dw = m(1.1), dh = m(2.1);
      const path = (k: number) => {
        g.beginPath(); g.moveTo(cx - dw / 2 - k, H); g.lineTo(cx - dw / 2 - k, H - dh + dw / 2);
        g.arc(cx, H - dh + dw / 2, dw / 2 + k, Math.PI, 0); g.lineTo(cx + dw / 2 + k, H); g.closePath();
      };
      path(m(0.1)); g.fillStyle = "#e9e2d4"; g.fill(); g.strokeStyle = "rgba(60,45,40,0.6)"; g.lineWidth = 1.5; g.stroke();
      path(0); g.fillStyle = "#7a4a2c"; g.fill();
      g.save(); path(0); g.clip();
      for (let x = cx - dw / 2 + m(0.14); x < cx + dw / 2; x += m(0.14)) {
        g.fillStyle = "rgba(40,20,10,0.45)"; g.fillRect(x - 1, H - dh, 2, dh);
        g.fillStyle = "rgba(255,225,190,0.15)"; g.fillRect(x + 1, H - dh, 2, dh);
      }
      g.restore();
      path(0); g.strokeStyle = "rgba(40,25,15,0.7)"; g.lineWidth = 2; g.stroke();
      nail(g, cx + dw / 3, H - dh / 2, m(0.035), "#d9b04a");
    };
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < nWin; i++) {
      const cx = ((i + 0.5) * W) / nWin, by = H - m(fl * 2.8 + 0.9);
      if (o.door && fl === 0 && i === Math.floor(nWin / 2)) { door(cx); continue; }
      const ww = m(0.85), wh = m(1.25), x0 = cx - ww / 2, y0 = by - wh, tr = m(0.08), sw = m(0.45);
      for (const sx of [x0 - tr - sw - m(0.02), x0 + ww + tr + m(0.02)]) { // louvred shutters
        g.fillStyle = o.shutter; g.fillRect(sx, y0, sw, wh);
        const lw = Math.max(1.5, m(0.012));
        for (let ly = y0 + m(0.06); ly < y0 + wh - m(0.04); ly += m(0.06)) {
          g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(sx + m(0.04), ly, sw - m(0.08), lw);
          g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(sx + m(0.04), ly + lw, sw - m(0.08), 1);
        }
        g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = m(0.03); g.strokeRect(sx + m(0.015), y0 + m(0.015), sw - m(0.03), wh - m(0.03));
        g.strokeStyle = "rgba(40,30,40,0.55)"; g.lineWidth = 1.5; g.strokeRect(sx, y0, sw, wh);
      }
      g.fillStyle = "#f7f2e8"; g.fillRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr); // trim
      const gl = g.createLinearGradient(0, y0, 0, y0 + wh);
      gl.addColorStop(0, "#8d9cdb"); gl.addColorStop(1, "#5761a8"); // ref glass #6670b0
      g.fillStyle = gl; g.fillRect(x0, y0, ww, wh);
      if (r() < 0.35) { // curtains from the top corners
        g.fillStyle = pick(r, ["#f5c4c8", "#f3e3c6", "#d7e6cf"]);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ww * 0.42, y0); g.lineTo(x0, y0 + wh * 0.75); g.fill();
        g.beginPath(); g.moveTo(x0 + ww, y0); g.lineTo(x0 + ww * 0.58, y0); g.lineTo(x0 + ww, y0 + wh * 0.75); g.fill();
      }
      g.save(); g.beginPath(); g.rect(x0, y0, ww, wh); g.clip(); // two diagonal glints
      g.fillStyle = "rgba(255,255,255,0.5)";
      for (const [a, b] of [[0.3, m(0.07)], [0.58, m(0.035)]]) {
        g.save(); g.translate(x0 + ww * a, y0 + wh * 0.5); g.rotate(Math.PI / 4); g.fillRect(-b / 2, -wh, b, wh * 2); g.restore();
      }
      g.restore();
      g.fillStyle = "#f7f2e8"; g.fillRect(cx - m(0.02), y0, m(0.04), wh); g.fillRect(x0, y0 + wh * 0.45 - m(0.02), ww, m(0.04)); // mullions
      g.strokeStyle = "rgba(60,45,40,0.6)"; g.lineWidth = 1.5; g.strokeRect(x0 - tr, y0 - tr, ww + 2 * tr, wh + 2 * tr);
      g.strokeStyle = "rgba(60,45,40,0.45)"; g.strokeRect(x0, y0, ww, wh);
      g.fillStyle = "#ebe3d4"; g.fillRect(x0 - tr - m(0.06), by + tr, ww + 2 * tr + m(0.12), m(0.07)); // sill
      g.fillStyle = "rgba(60,45,40,0.35)"; g.fillRect(x0 - tr - m(0.06), by + tr + m(0.07), ww + 2 * tr + m(0.12), m(0.03));
    }
  });
};

/** River marks as a DATA texture for the water shader (world.ts): R = crest, G = trough, B = glint; 1024 px = 8 m.
 *  Two instances: a sparse one for the near band and a dense one sampled at 40 m tiles for the far band, because the
 *  ref thins the marks out towards the camera (area far 1.5-5 %, mid 0-1.6 %, near 0-0.9 %; ours 4-12 % everywhere).
 *  Ref marks: 12-30 px wide at 1080p (p90 36-97), 3-6 px tall, aspect 3-6, crest +8..+13 L* with a trough
 *  -8..-9 L* right under it, thin glint lines 1-3 x 30-100 px. The marks are short, deep, randomly turned arcs
 *  (isotropic on average): foreshortening alone then makes horizontal dashes on screen from ANY heading (aspect
 *  1 / sin(grazing) = 3.4 at 17 deg, 5.8 at 10 deg); ours drew 30-100 px strokes along u, which turn into dots /
 *  vertical streaks when the camera looks along the river. In reel-kit set colorSpace = THREE.NoColorSpace. */
export const waterMarks = (key: string, nCrest: number, nGlint: number) => ctex("waterMarks" + key, 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = "lighter"; // channels add independently
  g.lineCap = "round";
  for (let i = 0; i < nCrest; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), w = U(r, 18, 44), sag = w * U(r, 0.3, 0.45), lw = U(r, 3, 5), a = U(r, 0, Math.PI);
    wrap2(S, S, x, y, w, (xx, yy) => {
      g.save(); g.translate(xx, yy); g.rotate(a);
      const arc = (dy: number, col: string, k: number) => {
        g.strokeStyle = col; g.lineWidth = lw * k;
        g.beginPath(); g.moveTo(-w / 2, dy); g.quadraticCurveTo(0, dy - sag * 2, w / 2, dy); g.stroke();
      };
      arc(0, "rgb(255,0,0)", 1);          // crest
      arc(lw * 1.5, "rgb(0,255,0)", 0.9); // trough right under it
      g.restore();
    });
  }
  for (let i = 0; i < nGlint; i++) { // glints: long thin straight lines
    const x = U(r, 0, S), y = U(r, 0, S), len = U(r, 40, 140), lw = U(r, 1.2, 2.4), a = U(r, 0, Math.PI);
    wrap2(S, S, x, y, len, (xx, yy) => {
      g.save(); g.translate(xx, yy); g.rotate(a); g.strokeStyle = "rgb(0,0,255)"; g.lineWidth = lw;
      g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke(); g.restore();
    });
  }
  g.globalCompositeOperation = "source-over";
});
export const waterNear = () => waterMarks("near", 28, 5);  // ~0.3 % crest area
export const waterFar = () => waterMarks("far", 220, 30);  // ~2.5 % crest + glints, at 40 m tiles

/** Cloud sprite, 1024 x 512, three painted tones and a flat soft bottom, no outline.
 *  Ref cumulus: lit crown #f1f6fc-#fbfafd (L* 96-98, warm in haze #faedd7), mid #dadae9-#e5edf9, lavender-blue
 *  underside #b6c1f2 / #c7cedf / #d1d4e1 (L* 79-86) mostly in the bottom third, edge ramp 8-20 px at 1080p
 *  (median ~10), no dark rim in 9 of 11 clouds. Ours: one flat tone (#f0f0f0 = 83 % of the cloud), 4-5 px edge.
 *  Golden: use CLOUD_GOLD instead of multiplying the white sprite by #ffd6b8 (a tint cannot make the cool belly). */
export const CLOUD_DAY = { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" };
export const CLOUD_GOLD = { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" };
export const cloudHD = (seed: number, pal = CLOUD_DAY) => ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
  const r = rng(seed * 7919 + 17); // own seed: ctex keys of equal length would otherwise share shapes
  const W = 1024, H = 512, base = 400;
  const n = 6 + Math.floor(r() * 4), lobes: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) { // main row, biggest in the middle
    const t = (i + 0.5) / n, rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
    lobes.push({ x: 150 + t * 724 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) { // crown
    const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
    lobes.push({ x: 150 + t * 724, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad });
  }
  const layer = (dx: number, dy: number, k: number, col: string, blur: number) => {
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.beginPath();
    for (const l of lobes) { const x = l.x + dx * l.r, y = l.y + dy * l.r; g.moveTo(x + l.r * k, y); g.arc(x, y, l.r * k, 0, TAU); }
    g.fill(); g.restore();
  };
  layer(0, 0, 1.0, pal.shade, 6);         // silhouette in the underside tone
  layer(-0.04, -0.12, 0.9, pal.mid, 8);   // mid band
  layer(-0.1, -0.26, 0.72, pal.lit, 10);  // sunlit crown, offset up-left
  g.globalCompositeOperation = "destination-in"; // flat, soft bottom
  const m = g.createLinearGradient(0, base - 18, 0, base + 6);
  m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = m; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over";
});

/** Chain strand: 4 faces side by side (Strand uv: u = k / 4 around the tube), 1024 px = 2 m along (512 texels/m).
 *  Ref iron: blue-grey with a painted matcap-like bright band (#e3d5c6-#e8e7df, ~25-30 % of the area), mids
 *  #586076 / #8790a6, darks #282f41 (L* 19). Ours renders #040d16 / #050b1b (L* 3-5). */
export const chainHD = () => ctex("chainHD", 256, 1024, (g) => {
  const F = 64, P = 128; // face width, link pitch 0.25 m
  g.fillStyle = "#262c3e"; g.fillRect(0, 0, 256, 1024);
  for (let f = 0; f < 4; f++) {
    const cx = f * F + F / 2;
    for (let i = 0; i < 1024 / P; i++) {
      const cy = i * P + P / 2;
      if (i % 2 === 0) { // face-on link
        g.lineWidth = 15; g.strokeStyle = "#5f6880"; g.beginPath(); g.ellipse(cx, cy, 22, 58, 0, 0, TAU); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = "#20263a";
        for (const d of [-7.5, 7.5]) { g.beginPath(); g.ellipse(cx, cy, 22 + d, 58 + d, 0, 0, TAU); g.stroke(); }
        g.lineWidth = 5; g.strokeStyle = "#d4d6de"; g.beginPath(); g.ellipse(cx, cy, 22, 58, 0, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
        g.fillStyle = "#fbfaf4"; g.beginPath(); g.arc(cx - 15, cy - 40, 2.5, 0, TAU); g.fill();
      } else { // edge-on link
        rr(g, cx - 8, cy - 62, 16, 124, 8); g.fillStyle = "#56607a"; g.fill();
        g.strokeStyle = "#20263a"; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = "#c9ccd6"; g.fillRect(cx - 5, cy - 52, 3, 104);
      }
    }
  }
});

/** Sky colour stops by elevation (degrees), for the 4-stop sky shader in world.ts. Values are on-screen targets
 *  (check after the grade): ref day C* 40-89 (#208cfb, #0b6ced, #5ba8f0 -> #82c4fc), ours C* 22-29 (#8ab6e7);
 *  ref golden C* 40-67 through coral / pink / lilac, ours C* 16-19 dusty mauve (blue-to-orange mix through grey). */
export const SKY = {
  day: { c: ["#d8ecf7", "#8ccbf8", "#4aa3f2", "#2a7fe6"], e: [3, 12, 30] },
  golden: { c: ["#ffd08a", "#ffad7e", "#e9849a", "#8c78c4"], e: [4, 14, 32] },
};
/** CPU copy of the shader's stop interpolation (for checking / preview strips) */
export const skyAt = (p: { c: string[]; e: number[] }, el: number) => {
  const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const srgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const C = p.c.map((s) => hex(s).map(lin));
  const e = [0, ...p.e];
  let c = C[0];
  for (let i = 1; i < 4; i++) { const t = ss(e[i - 1], e[i], el); c = c.map((v, k) => v + (C[i][k] - v) * t); }
  return c.map((v) => Math.round(srgb(v) * 255));
};
```
