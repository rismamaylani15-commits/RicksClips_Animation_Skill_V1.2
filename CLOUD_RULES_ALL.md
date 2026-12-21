# Cloud rules: karakter, pelajaran episode, motion, look

Digabung dari beberapa berkas supaya jumlah file di zip di bawah 200. Tiap bagian diberi judul `## FILE: <path asli>`.



---
## FILE: cloud_rules/README.md

# cloud_rules: rule notes that lived only in the cloud project (copied 2026-11-13)

These files were in the cloud project's shared files and not yet on this PC. Nothing here replaces CB_RULES.md or SKILL.md: when they disagree, CB_RULES.md wins, then SKILL.md, then the newest dated note.

| Folder | What it holds |
|---|---|
| crew/ | First test shot plan for the 16-agent crew, the CREW section draft for SKILL.md |
| crew/pending_not_yet_approved/ | Character ID rule lines. NOT a rule yet: they wait for CB's OK of the Character ID install |
| characters/ | READMEs of the character upgrades: grips (2026-11-12), acting faces and Character ID (2026-11-13), three-size bible, the 2026-11-11 style change handover |
| motion/ | Studio motion rules (STUDIO_MOTION.md) and the long cloth rule |
| look/ | 3D texture style report (2026-11-08) |
| episode_lessons/<episode>/ | Lessons, CB fixes and handovers from each episode (cart army, roller coaster, magic bell, wild office, baboon, fireworks test). Read the LESSONS and CB_FIXES files before a new episode |

Already on the PC, so not copied again: CB_RULES.md, SKILL.md, HANDOFF.md, WORKFLOW.md, DENSITY_RULES.md, CINEMATOGRAPHY.md, rules\CB_cinematic_master_2026-11-13.md, agents\ (16 crew agents), templates\ (VIEW_RULES.md, CAST_BRIEF, motion_styles, LOOK_BIBLE_template.md), library\ (pitfalls, solutions, BlenderKit log).
Old dated copies of SKILL.md and CB_RULES.md in the cloud were left out on purpose: they are outdated.


---
## FILE: cloud_rules/characters/acting_faces_2026-11-13/README.md

# Acting habits on the faces (CB 2026-11-13 02:21 Bangkok, "CHARACTER ACTING & MICRO-EXPRESSION RULES")
Not on the PC yet: waits for CB's OK. This kit_patch includes the grip-logic round (characters/grips_2026-11-12/kit_patch_logic), which is waiting for CB's OK too.
New face presets in char2d.mjs FACES (use as face 'k:<name>' in film.json acts):
think, concentrate, aim, lipBite, holdBreath, browUp, frozenTongue, glanceCam, nervousSmile, proud.
New parts: eyes squint, shut, lookSide; mouths tongueCorner, lipBite, pressed, nervous, proud; fx puff (cheeks), held.
F.side = which mouth corner / glance side (1 = screen right). It defaults to the facing side when the head is turned.
Fix: faceKit no longer mutates a shared preset when a face is passed as a string.
New pose kneel_hammer_hit (poses.mjs): the hammer head comes down on the work.
Tests: threejs_film/test_faces.mjs (face close-ups x views); test_grips.mjs pose tuple 4th element takes {face, side, turn, extra svg}.
check_views PASS 20/20.
Gaps: no real head tilt or breathing in one picture (they come from the film's head rotation and timing); the face turn to the camera at the end of the gag is weak in side view.
- Side view (CB 02:31 Bangkok): only the near arm is fully seen; the far (back) arm and its prop are drawn behind the body (poses.mjs S.arms side branch, under[]).
- Side view v2 (CB 02:33 'it need to be shown but correctly'): the far arm starts a little behind and above the near shoulder, behind the body; with a two-hand hold the far arm takes the hand further out; when both bare hands meet at one spot the far hand reaches a little higher and further, so its forearm and fist show past the body. When the far hand is exactly behind the near one on a held thing (cart handles, sign) it stays hidden behind the near fist.


---
## FILE: cloud_rules/characters/bible_three_sizes_2026-11-12/README.md

# LOCKED NEW CHARACTER STYLE (CB 2026-11-09 22:53: "lock, that is so good ... this will be our new style")
Coded 2D vector puppets (SVG in Node), our own designs in a Rick-like cartoon look.
- code/char2d.mjs: rig (body, head shapes, ink, views). bodies.mjs: 14 body forms. memes.mjs (28 meme faces), memes2.mjs (female/baby/elder + lip-sync + blinks), memes3.mjs + faces_*.mjs (teen/villain/monster).
- code/castkit.mjs: build a character from a spec; code/sheets/sheet01-15.mjs: the 150 characters (CAST arrays, find by name).
- Render a sheet: node castsheet.mjs sheets/sheetNN.mjs (needs playwright). One character: drawCharacter(buildChar(spec, x)).
Rules: limbs always one ink colour, white skin, meme-level expressions, one giant silhouette signature per character, no copyrighted characters.
- VIEWS (CB locked 2026-11-10): front, 3/4, side, back. Rules and approved pictures: VIEW_RULES.md and views_golden/. Guard: node tools/check_views.mjs (from the skill root) must PASS after any change to this package or to templates/threejs_film/puppets.mjs.
- LONG CLOTH (CB locked 2026-11-12): code/long_cloth.mjs presets (gown, tabard, robe; doctor, knight, emperor costumes) on char2d S.skirt; castkit spec.longCloth. Rule 24 in VIEW_RULES.md, pictures in views_golden/long_cloth/.
- HAIR LIBRARY v2 (CB locked 2026-11-12 03:01): code/hair_lib.mjs, 32+ era-labelled styles, head pieces and hats on top (withHair). Rule 25 in VIEW_RULES.md, pictures in views_golden/hair_v2/
- HAIR v4 + HELMETS + MASKS (CB locked 2026-11-12 03:23): hair_lib.mjs has 74 styles; code/head_gear.mjs withGear(spec, hairKey, {helmet, mask}) with 18 helmets and 13 masks; code/gear_sheet.mjs. Rule 26 in VIEW_RULES.md, pictures in views_golden/hair_v4_gear/.
- FACE GEAR (CB locked 2026-11-12 03:34): code/face_gear.mjs withFace(spec, {beard, stache, acc, marks}) with 13 beards, 9 moustaches, 24 face accessories, 12 tattoos, 16 face paints; code/face_sheet.mjs. Rule 27 in VIEW_RULES.md, pictures in views_golden/face_gear/.
- THREE BODY SIZES (CB locked 2026-11-12 19:24, replaces the four): castkit spec.size thin | standard | fat (bodies.mjs SIZES; thin = the old standard width, standard = the old fat, fat = the old extreme fat). The body gets longer and the head bigger with each size (SIZE_LONG, SIZE_HEAD). Cast mostly standard and fat; other body forms only when the story needs them. Old look for films in animation: oldThin, oldStandard, oldFat, oldExtremeFat. Rule 32 in VIEW_RULES.md, picture views_golden/standard_body/APPROVED_three_body_sizes.png, sheet: node code/size_lock_sheet.mjs.
- HEAD ITEMS FIT THE HEAD (CB 2026-11-12 19:24): beards never wider than the head, closed helmet and hood shells sit on the head outline (head_gear.mjs SHELL_FIT). Rule 33 in VIEW_RULES.md, picture views_golden/head_fit_before_after.png.
- HATS + HEAD PIECES v3 (CB locked 2026-11-12 04:12): code/head_wear.mjs wear(spec, hairKey, {hat, pieces, hatCol, pieceCol}) with 34 hats and 16 head pieces, any colour (mix and match to fit the story); sheets: node code/wear_sheets.mjs. Rule 30 in VIEW_RULES.md, pictures in views_golden/head_wear/. Sheets 11 and 12 fixed the same day (duplicate SVG attributes on the wizard and the cookie scout).
- OUTFIT LIBRARY (CB approved the first 100 on 2026-11-12 04:32): code/outfit_lib.mjs dress(S, key, {a,b,c}) + code/outfits_100.mjs; LOCKED at 500 outfits 2026-11-12 05:03 (code/outfits_200.mjs plain, outfits_300.mjs modern + jobs, outfits_400.mjs cultures + history, outfits_500.mjs costumes, colours in outfit_cols.mjs); fits all three body sizes, any colours; check with node code/of_check.mjs, sheets with node code/outfit_sheet.mjs. Rule 31 in VIEW_RULES.md, pictures in views_golden/outfits/.
- CHARACTER BIBLE IN THE THREE SIZES (CB approved 2026-11-12 19:49 Bangkok, "all correct"): code/bible_sizes.mjs bibleSpec / bibleCast(n) / bibleChar(name) put the 150 cast on the standard body in the three sizes (noodle -> thin, standard and dad -> standard, chad, bigboi and brute -> fat; lady, kid, elder, baby, toddler, teen, teengirl, ghost unchanged). The sheets/sheetNN.mjs files are unchanged, so films already in animation keep their cast; new films use bibleCast / bibleChar. Sheets: node code/bible_sheet.mjs sheets/sheetNN.mjs -> sheets_png/three_sizes/. Outfit sheets in the three sizes: views_golden/outfits/three_sizes/ (node code/outfit_sheet.mjs out.png 0:100 '{"sizes":["thin","standard","fat"],"vb":"20 60 560 960","tw":160,"th":240}'). NO premium texture finish on characters (CB 2026-11-12 19:41 "before better"); the master char2d.mjs has no finish code.


---
## FILE: cloud_rules/characters/char_id_2026-11-13/README.md

# Character ID system (CB 2026-11-13: "preserve identity, vary performance")
Not on the PC yet: waits for CB's OK. Built in the cloud on the newest kit copies in project files (the PC master may be a little newer).

## What it is
Every character has one ID, CHAR_001 to CHAR_187, and one preset file `templates/vector2d_characters/code/char_id/registry/CHAR_xxx.json` with the 5 sections of CB_RULES section 4:
1. **ID**: id, name, label, style family, source, status (locked / draft), who approved it.
2. **Visual blueprint (locked)**: the designer's note, body form and bible size, exact proportions (headK, bodyTop, bodyBot, widths, height in px and in metres), head shape, face, hair, face items, headwear, outfit, costume length (+ reason if long), palette, limb style, line style, skin, art style, views, side-view arms. Linked to the **master asset**: the frozen castkit spec (sheet module + name) and the golden pictures per view (`assets/CHAR_xxx/{front,34,side,back}.{svg,png}`), plus the Blender card and an optional GLB.
3. **Personality**: the 13-point profile (temperament, confidence vs skill, fears, motivations, quirks, posture, rhythm, signature gestures, micro-behaviours, reaction speed, relationships). Written now for 3 (Inventor, Napoleon, the fireworks Boy); the other 184 are drafts that the writer fills in `personality_seed.json` before a character is first used. PERSONALITY DEPENDS ON THE STORY (CB 2026-11-13 02:57 "but this depends on the story"): the film's own CAST_PERSONALITY.md holds each character's profile for that story, headed with its ID; the film check fails only when that is missing. Preset profiles are optional defaults. Costumes for a new story are added as approved variants of the same ID after CB sees them.
4. **Allowed variations**: kit faces and face sets, the 10 lip-sync mouths, blinks, motion-library poses, the four views, any camera angle, scene light, held props, and the approved costume variants (e.g. CHAR_152@inventor_shirt).
5. **Forbidden deviations**: plus the "hardest locked" list.

IDs: CHAR_001-150 = the 150 bible cast in sheet order (bible three sizes). CHAR_151-187 = the casts of the 8 episodes (their sheets frozen into `code/sheets/ep_<episode>__<file>.mjs`), with hand and costume variants grouped under one ID. An ID never changes once given.

## How a film uses it
film.json: `"puppet": "char:CHAR_152"` or `"char:CHAR_152@inventor_shirt"`. film.js (patched, `CID.resolveCast`) loads the preset, draws the exact frozen spec and sets the locked height. A look key on the entry (coat, outfit, hair, height, look_bible, ...) or an unknown ID, an unlocked preset or an unapproved costume **stops the render**. Films already in animation keep `cast:`; they pass the film check only with `"legacy_cast": true`.

## Tools (from the skill root)
- `node tools/char_id.mjs register --all` registers everything (keeps existing IDs) and makes the golden pictures from the kit.
- `node tools/char_id.mjs register --sheet sheets/x.mjs --name foo` adds a NEW character as a draft. Show CB the sheet, then `lock CHAR_xxx --by "CB <date> <his words>"`.
- `node tools/char_id.mjs check` is the **drift check**: all 187 x 4 views are rebuilt and compared with the golden pictures (exact SVG after id renumbering, then pixels at 0.001 % and a silhouette grid). It exits 1 on drift and says whether the sheet or the kit moved. Run it after any kit change and before any render.
- `node tools/char_id.mjs film episodes/x/film.json` is the **preset compliance check** for a film.
- `node tools/char_id.mjs sheet CHAR_xxx ... --out f.png` makes the preset sheet (four views, 8 faces, 4 mouths, palette, the five sections).
- `node tools/char_id.mjs find <word>`.
- Blender: `code/char_id/blender/char_id_blender.py` has `load_char(id, view)` (image card at the locked height, hash checked), `load_char_svg`, `load_glb` and `verify`. Not run yet: there is no Blender in the cloud.

## Proof (cloud)
- check: PASS 187 x 4 views. With two deliberate changes (Napoleon's coat colour in his sheet; fat heads +6 % in bodies.mjs) it reports DRIFT on Napoleon's 4 views and on 33 fat characters (pictures/drift_demo.jpg).
- Browser path (tests/browser_film_test.mjs): film.json char: -> resolveCast -> puppets.svgFor gives drawings identical to the golden ones (16 of 16), and the render is stopped for coat, look_bible, CHAR_999 and an unapproved costume.
- film check: tests/film_ok PASS; tests/film_bad FAIL with 5 named problems.

## Gaps (said to CB)
- Side view draws one arm on all 187: CB's new rule says both arms. That is a kit change for the character threads; the check lists it as a note.
- 7 long costumes have no reason written yet (CB: short by default). 45 episode characters have no design note (label only).
- Personality profiles: 3 written, 184 drafts.
- On the PC: run `register --all` there so the golden pictures come from the PC master. The assets (about 140 MB) are not sent from the cloud.

## Install (after CB's OK)
Back up first (<your backup folder>\char_id_2026-11-13\before: templates\threejs_film\film.js). Copy `install/` into the skill root, EXCEPT film.js: apply its two small edits (the `cast|char` test and the CHARACTER ID block before `memes3 = ...`) to the PC's own film.js, which may be newer. Then run `register --all` and `check` on the PC, then check_views.


---
## FILE: cloud_rules/characters/grips_2026-11-12/README.md

# Real hand grips, kneel and lying (2026-11-12, waiting for CB's OK)

pictures/  hands_rick_vs_ours, grips_before_after_4views, grips_8kinds_3sizes, grips_two_hands_4views,
           closeup_real_hands, kneel_before_after, lying_v1_before, lying_v2_legs_feet_bed
kit_patch/ new vector2d_characters/code/grips.mjs; changed char2d.mjs (kneel legs only), threejs_film/poses.mjs
           (grip_* and lie_* poses, kneel), puppets.mjs, film.js (lying card turn), motion_styles rig.mjs, rig_cast.mjs,
           moves/act_hammer.mjs (wrap); test sheet tool threejs_film/test_grips.mjs

How it works
- Hand on a handle: the object is drawn first, then a round black fist ON TOP with a thumb lobe and finger creases,
  centred on the shaft; the shaft comes out both sides. Two hands = both fists on one straight shaft.
- Kinds: pole, two-hand, shoulder pole, edge (sign/box held by fists on the front corners), behind (shield covers
  the hand), hang (lantern/bucket straight down from the fist), handles (cart push).
- Close-up shots: realHand = black glove with four fingers wrapped round the handle and the thumb along it.
- Motion library moves: held entry gets `wrap: <handle angle>` (or `grip: {obj}`) and the fist closes round it.
- Kneel: body upright, thighs straight down, knees on the floor (side: shin back along the floor).
- Lying legs (v2, CB 13:14Z): own leg drawing in char2d (S.liePose): heels on the floor line, toes up on the back, soles up on the belly, knee-up and kick (belly on a bed) variants, no standing foot shadow.
- Lying: whole card turned 90 degrees in film.js and resting on the floor, always the side view, head at one end,
  face to the lens. Top-down camera: pose lie_flat, card laid flat on the floor.
Install on the PC only after CB's OK; back up the originals to <your backup folder>\grips_2026-11-12\before;
re-read PC files and merge (other threads change them); run tools\check_views.mjs after.

Lying in perspective (v3, CB 13:39Z "the camera view angle. perpective"): new threejs_film/lie_cam.mjs.
- The body lies along a real line on the floor (act key lie_yaw in degrees; without it the body lies across the shot as before).
- Every frame the camera decides the drawing: camera high = top drawing (front view on the back, back view on the belly)
  laid along that line; body across the shot = side lying drawing turned to the floor line (diagonal in 3/4 shots);
  body pointing at the lens = 'feet' drawing (big soles in front, belly, head peeking behind) or 'head' drawing.
- Card never squashed; it is slid toward the lens along its own ray when it would dip under the floor.
- Test: node threejs_film/test_lie3d.mjs out.png (three.js scene, 6 cameras, floor and bed). Not yet tried in a full film render.

## Logic round (CB 18:58-19:01Z: "which grip which side", kneel working on the side, body-mechanics rule)
Files: kit_patch_logic/ (grips.mjs, char2d.mjs, poses.mjs, test_grips.mjs). Pictures: pictures/logic_*.png. NOT on the PC yet (waits for CB's OK).
- Same hand in every view: items default to the RIGHT hand; shield on the LEFT arm (GRIP_OBJECTS.shield.hand 'L'); state.hand or grip.hand overrides.
- Near/far: facing right, the right hand is near; facing left it is far. A one-hand hold in the far hand (side, 3/4) is drawn behind the body (arm in back[], item under).
- Back view: hands mirrored; shield shows its wooden inside with the fist on the strap.
- Kneel to work: poses kneel_work (both hands low to the work) and kneel_hammer (right hand raises the hammer). One knee up on the work side, the other knee on the floor; side view leans to the work, front view does not lean (rotSide). toolHand 'R' puts the work on the right-hand side in front, 3/4 and back.
- Body mechanics: arms never stretch past full length (arm() clamp); foot shadow stays on the floor when the body drops (S.shadowDy).
- check_views PASS 20/20 on the PC files plus these changes.


---
## FILE: cloud_rules/characters/style_change_2026-11-11/README_HANDOVER.md

# Character template upgrade: handover (2026-11-11, 15:40Z)

## Locked by CB
- **Standard template v12** (CB: "Lock this as standard template").
  - Ink line is thicker on the side away from the light, on head and body.
  - Bigger face parts, with the brows following the 3D geometry.
  - Soft grey face shadow on the side away from the light.
  - Legs set wider; toes 45 degrees down in front and 3/4, toes up in the back view.
  - Thicker limbs and fists.
  - In the back view, the arms sit behind the body and the outfit has its own back design.
- **Rules** (VIEW_RULES 6-22, CB_RULES section 4):
  - Line shadow comes from the light source.
  - Leg and feet direction follow the camera view.
  - Limbs act like human limbs.
  - Outfit and face match the environment colour, light and reflections. The face reflects light sources and goes darker at night (this replaces the self-lit lock).
  - Hats, hair, fur, ears and snouts turn with the view.
  - Hair colour is the same in every view, with the pink hair tie.
  - Back clothing is its own design.
  - Tails sit at the back.
  - Rule 22: when sitting, kneeling or crouching, the thighs become part of the outfit and the ink legs start at the knee (ref: Rick's seated cashier).
- **Locked package:** new-characters/vector2d/LOCKED_cast_v2_NEW_STYLE/ (code, VIEW_RULES.md, views_golden v8).
- **Scope:** new episodes only. Roller coaster and magic bell finish on the old cast.

## Built, waiting for CB's verdict
- **Rule 22 seated thighs.** Pictures and code are in v13_seated/ (poses_before.png, poses_after.png, char2d.mjs, bodies.mjs, poses.mjs).
  - check_views PASSES, so the standing views are unchanged.
  - The front sit and kneel come out short, because the knees point at the camera. CB may want more thigh showing.
  - After CB's OK, copy the v13 code into the LOCKED package too.

## Queued for the PC (rules/pc_push/; the PC link dropped at about 15:16Z)
- CB_RULES.md: the face-follows-light update, v12 and rule 22.
- character_template_v12/:
  - code/: char2d, bodies (v13), castkit
  - threejs_film/: puppets.mjs, poses.mjs
  - episode_jack/jack.mjs
  - views_golden v8
  - VIEW_RULES.md
  - REF jpg
- Before pushing:
  - Re-read the PC files.
  - Back up to <your backup folder>\character_template_upgrade_2026-11-11.
  - Diff puppets.mjs and poses.mjs against the PC copies, because the cloud base came from the magic-bell kit (puppets_BASE_was_magicbell_copy.mjs).
- After pushing:
  - Run tools\check_views.mjs on the PC.
  - Run tools\refresh_installed_skill.py.
  - Add the new rules to SKILL.md.

## Open
- Meme faces (e.g. the inspector) are not scaled up like faceKit.
- Most cast characters still need their own backDetails. Only standard, dad and lady have them.
- The Blender edge_shadow may stack on the new face shadow. Check this on the first Blender frame.
- Full log: memory character-limb-change-2026-11-11.md.

## Update 15:41Z: CB rejected the front seated legs
CB's words, with Rick's cashier frame: "totally wrong. Every limb is viewed by camera angle. This is front sitting, the leg line will move to the lower body part".

So in the front, 3/4 and back views there is no thigh shape. The ink leg starts ON the lower body, drawn over the coat. It goes out to a knee at the body's bottom edge, then the shin goes down to the floor with 45° toes. The side view keeps the outfit-coloured thigh.

Work in progress is in v13b_front_sit_wip/:
- char2d.mjs: the front branch builds `seatFront` paths and draws them after the body ink.
- poses.mjs: new pose `sit_chair` (drop .42, spread .08).
- poses_after2.png and poses_sheet.mjs: the test sheet.

Still to do:
- Spread the knees wider. In Rick's frame the legs splay out past the body edge, starting from near the centre of the lower body.
- Check the 3/4 and back views.
- The front kneel legs come out very short.
- Show CB, re-run check_views, then update pc_push.


---
## FILE: cloud_rules/episode_lessons/baboon-signalman/notes_memory_full_2026-11-10.md

---
name: baboon-signalman-episode
description: First episode on the new pipeline + locked vector2d cast: "The Signalman Who Was a Baboon" (Jack, South Africa 1880s), picked by CB 2026-11-10
metadata:
  type: project
  modified: 2026-11-10T00:04:38.308Z
---
CB 2026-11-10 00:04 picked the baboon signalman story (of 3 pitched: baboon, Scharff interrogator/Disney mosaics, Lockheed factory camouflage) for the first full episode "with all new sets".

Facts: James Wide, railway signalman near Uitenhage/Port Elizabeth, lost both legs; trained baboon Jack to push his trolley, work signal levers and hand keys to drivers by whistle count. A passenger complained, the railway tested Jack, hired him: 20 cents a day + half a bottle of beer a week; 9 years, no mistakes (died 1890).

Status: script draft v1 in project files episodes/baboon-signalman/script_draft_v1.txt (20 lines, ~281 words, ~80 s at 3.65 w/s) sent to CB for approval. Needs ONE new cast puppet (baboon) drawn with castkit in the locked style, shown to CB before use. Station master puppet has all 4 views.
PC tooling (2026-11-10): node v24.20, ffmpeg 9.0.2, Python 3.13; Playwright 1.49.1 + Chromium installed in templates/threejs_film; kit proven on PC (film_example: film_plan 0 FAIL 1 WARN, storyboard rendered). Run PC commands via execute_blender_code + subprocess.Popen(shell=True, cwd=skill root, stdout to a log file).
Done 00:08: 5 baboon options (cast/baboon.mjs, baboon_options_v1.png, recommend A kid size; muzzle hides mouth, OK since Jack never talks) and Rick reference board (refs/REFERENCE_BOARD.md + jpg, from railroads + horse race frames). CB 00:08 picked baboon D (toddler); final spec = project files episodes/baboon-signalman/cast/sheets/jack.mjs (name "jack"; use film.json puppet_pkg [cast dir, locked pkg] + "cast:jack"). Waiting on CB: script OK.
00:18 CB approved the script. Voice: Fish facty f8fb3d11726f44849b9ebc07f499abe6, s2.1-pro, ONE take (1463 credits), raw on PC episodes\\baboon-signalman\\voice\\voice_raw_v1.mp3 (83 s). tools/voice_prep.py <raw> <tempo> <outdir> trims + atempo + faster-whisper words.json (decode via ffmpeg; PC PyAV mismatch). voice/ = 1.2x (69 s, 281 words); voice/pace_1.0/ = 1.0 (83 s). CB 00:23 asked "Try pace 1.0"; both previews sent, waiting for CB to choose the pace before film.json timing. Cloud cannot download from fish.audio (403): download on the PC with urllib.
00:26 CB: "No i use energetic storyteller" = his narrator is Fish voice "Energetic Storyteller" id 635422906ee24a058b6f5e3908698207 (NOT facty; SKILL.md still names facty, rule file change needs CB OK). Second take made (1463 credits): voice_raw_v2_energetic.mp3, voice/energetic_1.0 (77.5 s) and energetic_1.2 (64.6 s), both sent. CB 00:29 chose PACE 1.0 with Energetic Storyteller = the film voice (77 s); script-aligned words in project files episodes/baboon-signalman/voice_final/words.json.
Sets: SET_MAP.md in the episode folder (places junction + office); cloud working copy of the skill at /home/user/skill (ephemeral; copy results to project files + PC).
00:30 CB: 1.0 take "too flat", then "Add matching tags and someone speak" = emotion tags per line + separate voices for quoted character lines. Take v3 (drama-3 + free directions) came out 107 s, too slow, not sent. Take v4 SENT 00:33: s2.1-pro, tags [excited]/[soft]/[chuckling]/[angry]/[emphasis]/[pause], 3 speakers via <|speaker:N|>: narrator Energetic Storyteller, inspector "Documentary" c3958f083c2d407982263c77cfa831e3, signalman "Sleepless historian" beb44e5fac1e4b33a15dfcdcc2a9421d; 76.9 s; PC voice\\tags3_1.0. Waiting for CB's verdict; the film voice in the cloud copy is still the flat 1.0 take (word-anchored, so a swap = new words.json + re-bake).
00:35 CB on take v4: "Much better" (narrator take v4 = keep) but the spoken character voices were weird; "with accent from the matching story will be cool". Method: keep v4 narrator, splice only the 2 quoted lines (words 140-146, 153-154) with ffmpeg (PC voice\\spoken_options\\voice_accent_N.wav, full length). Sent 00:38 as 12 s excerpts: accent_1 = inspector "Pompous British man" fcfd5ebf496949ed9f76b3a533ee4738 + signalman "Youthful South African" bc9bc68c888c485c8fa5e30cb7659e66; accent_2 = same inspector + "Passievolle Afrikaanse Stem" 2f92e554e1804ffdb1b385a2d22b26ab. After CB picks: run voice_prep-style whisper on the spliced wav for words.json, copy to voice/, re-bake. Avoid Fish voices cloned from real people/known characters.
00:41 CB rejected separate character voices ("just tag different tone for speaker", "use same voice") and said Ok to: narrator take v4 + the two quoted lines re-read by Energetic Storyteller with [angry] / [soft]. THIS IS THE FINAL VOICE (77 s): PC voice\\final\\voice.wav + words.json; project files episodes/baboon-signalman/voice_final/ (voice_final.mp3, script-aligned words.json). VOICE RULE learned: one narrator voice (Energetic Storyteller, pace 1.0, s2.1-pro with mood tags per line; quotes = same voice with a tone tag); flat untagged reads and extra character voices are out.
00:50 both three.js sets built by agents and saved to project files episodes/baboon-signalman/sets/ (office.js, junction.js; SET_MAP.md, SCRIPT.md, BLUEPRINT_NOTES.md beside them). Junction facts: stop the cab at x~6 (hut hides it at 3.4), train cards use anchors cab_stand/window_stand, rail top z=0.29, levers tilt toward -Y (shoot 3/4). Camera-director agent (general-purpose, reading pipeline-upgrade/agents/camera-director.md) is writing film.json in the cloud copy /home/user/skill (container restarted once at ~00:45; files survived; save film.json to project files when it lands). Not yet on the PC: sets, final voice copy to voice\\voice.wav, film.json.
See [[pipeline-audit-2026-11-09]], [[character-style-locked]].
01:25 film plan DONE: camera idea "He never looks up" (camera at Jack's eye height looks up for him), 36 stations, 3 takes, 2329 f; film_plan check 0 FAIL 0 WARN. film.json is generated: edit episodes/baboon-signalman/out/gen_film.py (project files copy: plan/gen_film.py) and re-run it, never hand-edit film.json. Kit patch (cloud copy + project files episodes/baboon-signalman/kit_patch/poses.mjs, NOT yet on the PC; back up the PC poses.mjs first): new poses reach_up, hold_up, hold_out, push, write, knock; drawn hand props key, coin, bottle, letter, notebook; a prop arm with over:1 is drawn in front of the head (needed for Jack, whose mane hid his arms). Storyboard v2 rendered (project files episodes/baboon-signalman/storyboard/); storyboard-judge agent running; next = fix under-8.5 stations, then CB sees every scene. Camera lesson: near the hut the lamp post [.78,1.75] and key-board post [1.25,1.1] block low cameras north of y=0.6; shoot the cab from y=-0.7.
01:45 storyboard-judge pass 1: NOT PASS (11 of 36 at 8.5+). Its unrendered camera numbers mostly made frames worse (cut heads, caption FAIL); kept only stations 18, 19, 24, 27, 30, 32 (fx() overrides at the end of gen_film.py). Moving Jack to y=0.7 puts the levers across his face: keep MARK [-0.6,0.35]. Plan check now 0 FAIL 1 WARN. Open judge points: Jack's hand never touches a lever (needs a lever-pull pose or a lever within reach), st 15 "whole carriage writes" shows one lady and no letters, st 7 Jack small beside the trolley, st 9/11 driver small, st 25-26 no face, stray fx rings, blinks on rest frames. Storyboard v3 (all 36 scenes: project files storyboard/storyboard_scenes_1.jpg, _2.jpg) SENT to CB 01:47 for the every-scene gate.
01:19 CB on the 36-scene storyboard: "ok think looks good" = storyboard gate PASSED (he also asked if grading/density match Rick: answered no, that is the Blender look pass; offered a one-scene look test). Next: animatic (cloud, running), tools/check_film.py, CB watches the full preview.
01:5x animatic v1 (cloud, 540x960, 15 min render: run in background with a 40 min limit) checked with tools/check_film.py: first run 1 FAIL (camera flew through the lever frame at 16 s and the hut roof at 60 s; fixed with via points on stations 8 and 27), second run 0 FAIL 4 WARN (roll p99 2.11, one 5.5 s travel at 12.4 s = trolley ride, Jack hop past the lens at 74.97 s, heads in caption band 4.2 %). Sent to CB as project files episodes/baboon-signalman/preview/animatic_v1.mp4 for the full-preview gate. After his OK: --export-lock, sync everything to the PC, Blender look pass.
02:12-02:19 CB reviewed animatic v1: wants object/form transitions, opening from above, drawn vfx, natural non-gliding whole-body acting in every scene, start on an action (Jack pulls the lever), captions 50 % smaller: see [[cb-motion-feedback-2026-11-10]].
02:40 MOTION UPGRADE built in the cloud copy (project files episodes/baboon-signalman/kit_patch/: poses.mjs, film.js, char2d_motion_hooks.mjs; NOT on the PC, locked package on the PC untouched, CB has not yet OK'd changing it): rig hooks S.legPose (per leg [foot dx, lift, knee]) + S.headTilt (defaults = locked look); poses with legs/head/drop: walk0/1 with real steps, hang0/1, heave, crouch, crouch_low, kneel, sit, shrug, cool, dust, tiltL/R, lean_in; combos "sit+reach_up"; bothDir 'aboveHead'/'besideHead'; film.js draws real 2D fx by kind (impact, puffs, glint, sparks, sound arcs, drops, paper) and reads film.json caption_scale (0.5). gen_film.py: opening = camera drops from above while Jack hangs on lever 5 and tips it, lands, dusts hands; signalman now SITS in the trolley (act() wrapper adds "sit+" and SEAT 0.42); loop end = Jack jumps back on the lever. Proof (first 12.5 s) sent to CB: preview/proof_motion_v1.mp4. Still to do after his OK: per-line acting for lines 4-20, object transitions (wheel to wheel, steam wipe, letter to letter), full animatic v2, film check.


---
## FILE: cloud_rules/episode_lessons/cart-army/CAST_PERSONALITY.md

# Cast personality (cart army)

| who | wants | how he shows it | contrast |
|---|---|---|---|
| inventor (and inventor2, same man in shirt) | to finish the machine, alone | calm, tongue out when he concentrates, never hurries, does not explain; one sharp burst (the slap) | the only still person in a panicking fort |
| commander | order, a real fight | big gestures, skeptical squint, loud; turns to cheering only at the end | doubts the inventor all film |
| s1 kettle-helmet soldier | to be useful | eager, open mouth, copies the commander | |
| s2 blue soldier | to touch the rope | curious, reaches, gets slapped, sulks | the gag victim |
| s3 / s4 coif soldiers | safety | nervous, happy too fast, scream on the ladders | |
| s5 bearded soldier | to look tough | hands on hips, skeptical | |
| general (enemy) | a quick win | proud on his litter under the parasol, angry face, telescope | carried, never walks |
| e1-e3 enemy soldiers | to charge | angry cheer, packed tight | |

Costumes are short (rule: short by default). The general's long robe is kept because it marks his rank and era.


---
## FILE: cloud_rules/episode_lessons/cart-army/CB_FIXES_2026-11-13.md

# CB notes on animatic v2 (2026-11-13 08:42 Bangkok), fix list

| # | time | CB note | fix |
|---|---|---|---|
| 1 | all | shadow on his face (rule: no face shadow) | remove every shadow/shade on faces (hat_shadow 0, costume shade not on face, card light not darkening face) |
| 2 | 3 s | general floats, sword not in hand, army sunk in the soil, enemy static | general seated on litter properly, fist on sword, army feet on ground, army walking |
| 3 | 9 s | corner drilling: no visible action, angle wrong; commander talks but mouth not moving | camera on the drill action; lip sync on the commander line |
| 4 | 14 s | he must hold the board and put it on the cart | carry + place action, hands on the board |
| 5 | 21 s | he twists all the strings together: can't see | close shot of hands twisting the strings into one rope |
| 6 | 23 s | he marks a line with his foot nobody may cross; soldier reaches the wrong direction | foot-drawn line on the ground; soldier reaches toward the rope |
| 7 | 27 s | charged super power slam on the soldier, floor becomes an earthquake crater | charge-up + slam, crater stays |
| 8 | 31 s | coat: really take it off and put it on the cart (now teleports); lying not natural | coat off action, carried, thrown over; natural lying pose |
| 9 | 37 s | castle has no detail, no morning sun reflection | wall detail + warm low sun glints |
| 10 | 40 s | army charge has no dust | dust clouds behind the charge |
| 11 | 47 s | soldiers all look the same | varied eyes, mouths, expressions |
| 12 | 49 s | rips off the coat: not shown; lights the rope: no fire; spark rising: missing | rip-off action, torch/fire at the rope, visible spark climbing |
| 13 | 56 s | show one sample arrow and how it is built | macro of one rocket arrow (tube, twine, fuse) |
| 14 | 65 s | explosion weak | bigger, layered explosion |


---
## FILE: cloud_rules/episode_lessons/cart-army/LESSONS_FOR_FUTURE.md

# Cart army match: lessons for every future film (2026-11-12)

Learned by matching Rick's "How One Cart Stopped an Entire Army" (66.8 s) shot for shot. CB 2026-11-12 13:48Z: "do you learn his camera movement and set build and motion? and save for future projects", 13:49Z: "always remember the camera movement".

## 1. Camera movement (measured, feature tracking 10 samples per second, caption band masked)

| | Rick, whole film | Rick, 0-7.7 s | Ours, 0-7.7 s (v4) |
|---|---|---|---|
| camera moving | 100 % of the time | 100 % | 99 % |
| hard cuts per 10 s | 0.9 (6 in the film, ALL after 39 s) | 0 | 2.6 |
| soft blends per 10 s | 0.45 | 1.3 | 1.3 |
| push in / pull back | 69 % / 12 % | 57 % / 9 % | 76 % / 1 % |
| move speed (px per sample at 270 px wide) | 2.6 | 1.4 | 2.9 |

Rules taken from this:
- The camera never stops. Every picture has one slow continuous move; a hold is still a slow creep.
- Join pictures with the move itself (whip up the wall, ride over the gate, orbit) or a 6-14 frame blend. Hard cuts only for a shock beat late in the film (he has none in the first 39 s). His "whip up the wall" at 2.1 s is ONE continuous move, not a cut.
- Mostly push in, but pull back about one move in eight to reveal (we almost never pull back).
- Move half as fast as we think: his opening moves are 1.4, ours 2.9.
- With a character in frame the camera stays at character height (chest to eye, or low looking up), at most 10 degrees down; high views only for places and objects, and a shot that starts high cranes down to the character.
- Before CB sees an animatic: side-by-side video (his left, ours right, his sound), measured with the same tracker, every move compared per second.

## 2. Set build
- ONE connected world: fort yard, wall walk, gate, valley road are one model shot from many sides.
- Deep grass from hundreds of thousands of instanced blades, thickest at the character's feet and path edges; the grass moves in the wind (vertex shader wind waves in world space, costs nothing).
- Big foreground in most frames (grass, board, wheel, wall edge).
- Real parts: block joints, battlements, banners with words and animals, lanterns, carved litter rails, parasol fringe.
- His grade: saturation 0.38 (ours 0.46 = too saturated), brightness range 0.22 (ours 0.11 = too flat), darkest 1 % at 0.15 (ours 0.06 = too black), about 37 colours per frame.

## 3. Motion and hands
- Hands always end ON the object: a 2D pose cannot follow a 3D tool, so draw 3D arms from the card shoulder to named points on the tool, each ending in a round fist (ep_arms + noArms pose). Arm tube width = the 19 px limb line.
- Carried things: bearers stand at the pole ends, feet on the ground, one arm out to the pole, a fist on the pole at shoulder height; poles hang under the deck at shoulder height.
- Spears and shields: the fist is drawn on the shaft (spec.arms to the shaft point), the other hand behind the shield; no loose fist dots.
- A crowd marches with four walk frames per soldier (step, pass, step, pass), each soldier on his own step phase. From the front only a HIGH knee lift reads as walking, plus a small body rock.
- Cast cards take the scene light: three rays per card toward the key light, lit = warm sun colour, blocked = cool shade colour.
- Head pieces, hair and beards sit inside the head outline; check every hat on the cast sheet before a film frame.

## 4. Look choices CB made on this film
- Body sizes: the new three locked sizes (thin, standard, fat), never the old thin.
- Premium texture finish on outfits (weave, flecks, thicker outlines): CB "keep before better" 12:40Z, so not used.


---
## FILE: cloud_rules/episode_lessons/cart-army/README_HANDOVER.md

# Cart army match: handover (2026-11-11 about 18:25Z)
CB: "lets copy exact same. and learn from it what it takes to create the same." Shot-for-shot learning match of Rick's "How One Cart Stopped an Entire Army", his voice track, our flat cast.
## Rebuild the cloud workspace
    mkdir -p /home/user/sk && tar xzf /mnt/project-files/episodes/roller-coaster/kit/kit_latest/skill_kit_latest.tar.gz -C /home/user/sk
    K=/mnt/project-files/episodes/roller-coaster/kit/kit_latest/character_template_v13_merged
    cp $K/{char2d,bodies,castkit}.mjs /home/user/sk/templates/vector2d_characters/code/; cp $K/{poses,puppets}.mjs /home/user/sk/templates/threejs_film/
    cp -r /mnt/project-files/episodes/cart-army /home/user/sk/episodes/
Two small kit patches in templates/threejs_film/film.js (needed by sets/fort.js): line 77 camera far plane 600 -> 1500; line 86 ctx gets `camera: cam` (the army cards turn to the lens).
Run from episodes/cart-army: `python3 plan/gen_film.py && python3 ../../tools/film_plan.py check film.json` then `node ../../templates/threejs_film/render.mjs film.json --frames 15,165`.
His video: stage from the PC references\video\How One Cart Stopped an Entire Army - Ricks Clips (1080p, h264)\ (mp4, mp3, cart_words.json).
## State
- SHOT_TABLE.md (36 pictures), WHAT_IT_TAKES.md: done.
- sets/fort.js: ONE world (yard, wall, gate, pavilion, tower, wall walk, valley, mountains, clouds), the rig (board, holes, cart, arrows, tubes, strings, rope, coat, glow) driven by place events, army of 320 instanced cards, rain, ladders, ground crack, smoke trails, fireball. Light names: day, golden (dusk), night, morning (sunrise). First version, runs, far below his look.
- cast/sheets/cartarmy.mjs: inventor (+ coat-off version), commander, 5 fort soldiers, general, enemy.
- plan/gen_film.py: shots 1-11 only (0-19.4 s), rough cameras; sun set with light_over dir [-5, 9, -6] so the yard face of the wall is lit.
- preview/blockin_v1.jpg: his frames over ours at 0.5, 5.5, 8.5, 11, 13.7, 15 s.
## Known gaps after block-in v1 (fix in this order)
1. Grass blades are fat and cover the lower frame at low cameras: thinner, shorter, a clear patch near each camera spot; his grass is fine and dense with light and dark patches.
2. Characters too small and wrong pose: inventor must be side view, bent over the hand drill (new move), about 40 % of frame height in shot 1; commander big at left in shot 8.
3. Stone wall: bigger rough blocks with bevels, lighter warm grey; arch niche with the warm light shaft is in the wrong place and shape.
4. Valley: lush terraces, road, river, haze; general on a litter under a parasol; army cards need shields and banners.
5. Shots 12-36, the four other lights, all effects timing, dissolves, held props (drill, torch, hammer), new motions (list in WHAT_IT_TAKES.md).
6. Then: dense strips against his (plan/strip.py from the kit), side-by-side animatic at --scale 1, Blender look.

## Round 3 (2026-11-11 about 19:10Z): block-in v2 of shots 1 to 11
Files here are now round 3 (sets/fort.js, sets/ep_kit.js, plan/gen_film.py, plan/cmp.py). Sheet: preview/blockin_v2.jpg (his on top, ours below).
- IMPORTANT: after every `python3 plan/gen_film.py` run `python3 ../../tools/film_plan.py check film.json`. The renderer reads the baked plan in out/plan, so without the check the old plan is rendered.
- `python3 plan/cmp.py out/x.jpg 15 36 110 ...` builds his frame over ours for the given frames (needs his mp4 staged in the cloud).
- Screen direction: with the camera looking south (at the yard face of the wall) plan +X is screen LEFT.
- New in the set: real stone blocks on the wall in the inventor's corner, warm arched doorway at x 10.9 with light spill, hand drill (event `drill`), bent drilling poses drill0..3, stable fence and second tower in the east, general's litter with parasol (object `litter`, the general rides it with ep_seats), army_front_1..3 seat objects, march dust, roadside grass, gate arch fill, valley terrain 280 segments with its own lift.
- Places: fort_day (sun dir [-9, 7, -1.5], rakes the wall) and fort_valley (same set, sun from the south west, for shots 3 and 5).
- Still weaker than his in shots 1 to 11: grass (short, flat lit), no long cast shadows on the grass, inventor has a cap instead of hair and headband, commander face kinds (only standard, open, smirk, happy, angry, sad, surprised, talk exist as k: faces), general small on the litter, no sword, army cards plain (no shields, spears), gate shot wall face dark, cart shafts and stand detail, paper tubes with fuses, held hammer, crowd soldiers walking by.
- Not started: shots 12 to 36.

## Round 4 (2026-11-11 20:15Z): all 36 shots blocked, side-by-side v1
sets/fort.js and plan/gen_film.py here are round 4. preview/side_by_side_v1.mp4 = his film left, our animatic right, his voice (animatic rendered with --step 3, about 8 s per frame in the cloud, 45 minutes; run it in the background with a 2 hour limit).
- Places: fort_day, fort_valley, fort_dusk (golden), fort_night (rain), fort_rise (morning), fort_charge, fort_battle. Wall scenes play on a new paved terrace west of the gate (WALK = [-10, 2.6]); gen_film.py shifts the wall-top coordinates by SH = -18 at the end.
- inventor2 = the inventor in his shirt (coat off), swapped at 31.7 s; he lies on the coat with an ep_seats roll of 90.
- Rough in shots 12 to 36: slap effect lines, crack blocks, coat cloth, torch, lantern, ladders seen from the walk, the single rocket label picture (31), front row army faces (26), fly-through (30) is washed out, trails and fireball shapes, the enemy helmet at the wall (24).


---
## FILE: cloud_rules/episode_lessons/cart-army/WHAT_IT_TAKES.md

# Cart army match: what it takes (2026-11-11)
## Places (ONE connected world)
1. Fort: grey block wall with battlements, arched gate with wooden doors, red-pillar gate pavilion with dark tiled roof, round tower with red cone roof, wall walk paved in big stone slabs with a wooden rail, yard with deep grass and a dirt path, blue tiger banners, lanterns.
2. Valley: terraced green and yellow fields, winding dirt road, river, tree clumps, layered mountains, cloud sky.
## Hero object (built in 8 states)
Board plain, board with holes (82), board on the two-wheel cart, arrows going in, paper tubes on shafts, strings at the back, strings twisted to one rope, coat over it, lit and glowing, empty after launch. Plus one arrow close-up model (tube, straps, arrowhead).
## Cast (our flat 2D puppets, new outfits)
Inventor (red quilted coat, later white undershirt), commander (blue dot armour, plume helmet, beard), 6-8 fort soldiers (kettle hats, coifs), enemy general (black armour, horned helmet, litter and parasol), enemy soldier in 4-5 variants for a crowd of about 300 (instanced cards, yellow shields, boar banners).
## Motion (library first, new moves to add)
Have: walk, run, laugh, shrug, hammer, cheer, point. Must make: hand drill crank, twist rope, slap, reach down, throw coat, climb on and lie flat, sleep, rip cloth off, light with torch, arms-crossed smug, march in a block, carry litter.
## Effects
Wood chips, dust on the march, light shaft from the arch, slap impact lines + flash + helmet flying, ground cracking into blocks, rain sheets + wet stone + lantern glow, ladders slamming, spark running on a rope, 82 flame tips with glow, fly-through, 82 smoke trails, row of blasts, big fireball.
## Lights
Day, pink dusk, blue rain night with warm lanterns, sunrise with long shadows, bright day.
## Camera and edit
36 pictures, 19 quick blends (kit has ep_dissolves from the roller coaster round 7; not yet on the PC kit), whip rise over the wall, long pull back over the fort, follow shots, fly-through.
## Biggest risks
Crowd of 300 at speed in three.js and Blender; the ground cracking; the smoke trails; a detailed fort that holds up at macro distance (grass, stone, wood).


---
## FILE: cloud_rules/episode_lessons/fireworks-test/LOOK_BIBLE.md

# LOOK BIBLE: fireworks-test (owned by the lead; every crew agent reads it, none edits it; requests go to the lead)

Source: refs/REFERENCE_BOARD.md (rick-researcher, 2026-11-12). Voice: voice/voice.wav + voice/words.json (20.13 s, pace 1.0, Energetic Storyteller, CB-approved script SCRIPT.md).

## Story world
Today, a family back garden on a winter night (any small town). ONE connected world: the boy's garden seen from every side. Landmarks visible from every angle: the house back wall with ONE warm kitchen window and a back door with a porch lamp (west side of the garden), a picket fence with snow caps around the lawn, a bare tree with a branch framing the sky (north east), strings of colourful paper lanterns zig-zagging from the house eaves to the tree and to fence posts, a garden shed (south), far neighbour roofs with snow and a few warm windows, far pale hills in haze, moon disc.
Hero object: the fireworks rack in the middle of the lawn on a cleared patch of snow: a wooden launch rack (planks, bolts, legs pushed into the snow) holding TWELVE rockets in a row (paper wraps in burst colours, cone caps, sticks), one shared fuse line running along the front to a single lead fuse. The lighter: a chunky metal flip lighter, big enough to read in the fist.
Words in the world (short, hand-painted, from this story): rocket wraps carry "BOOM", "SKY KING", "12 SHOT"; a box by the rack "BIG BANG CO."; a small sign on the shed "DAD'S SHED". Nothing else.

## Palette (from the reference board, sRGB)
- Night sky top #2A50B4 (42,80,180), low near horizon #4664BE, moon white (225,215,240) with soft glow, few small stars.
- Set blues: mid #1E3680 (walls, hedge shade, snow in shade), shadow #1E204A, darkest 1 % about 0.12 (never below 0.10). Never purple ground, never black.
- Snow: moonlit #D4D0E6, inside a lamp pool #F0D6C4, glints 245+ only as tiny sparkles. Grass tips through the snow: dark cool green (60,96,70) on the blue, lit green (85,143,83) inside warm pools.
- Lantern glow + pools: Rick amber #F0AE70, white-hot core #FFF2D6. Lantern PAPER colours (CB "colour full"): red #D6483A, teal #34AAA0, yellow #F0C450, pink #E26E96, green #6EB45A, alternating along each string. Each pool = amber tinted lightly by its paper colour, small and round (BELL 24.5); no oversized bulbs.
- Flame: lighter flame #EB8525 with yellow-white core; fuse sparks gold #EABD60 to white tips.
- Bursts: gold #FFCD5A, red #F05046, green #5ADC78, blue-white #96C8FF, magenta #E65AC8, white-hot centres; smoke trails #CDCDDC lit by the burst colour.
- ONE loud story accent = the rockets' paper wraps (red/gold) and later the bursts. Everything else cool blue + warm practicals.
- The boy (bible character, standard body, child proportions if the bible has a child size; else standard): winter outfit from the library, a red-orange puffy coat (picks up the rocket red, separates from the blue night), teal knitted scarf, yellow bobble hat (the lantern colours), dark trousers = leg lines only per rules. Face clean white template, takes the light: cool moon on one side, warm lantern/flame on the lit side, burst colours at the end.

## Grade (lead's call, 2026-11-12)
The rule is Rick frames of the SAME kind of shot (Rule No. 1). His snow nights measure sat 0.59-0.73, bri 0.31-0.44; CB_RULES 6b film median is sat 0.40-0.50, bri 0.42-0.50. We take the middle:
| Part | sat | bri | darkest 1 % | colours | white-hot |
|---|---|---|---|---|---|
| quiet night (0-4.6 s) | 0.50-0.60 | 0.40-0.48 | 0.10-0.14 | 30-45 | <0.5 % |
| ignition medium (4.6-8.4 s) | 0.45-0.52 | 0.46-0.52 | 0.11-0.14 | 45-50 | about 1 % at the flare |
| pull back (8.4-13 s) | 0.50-0.58 | 0.42-0.48 | 0.10-0.14 | 35-45 | <0.5 % |
| bursts (13-21.2 s) | 0.30-0.45 (Rick CART 60.5 .38, 62.5 .28, 66.3 .40; lead re-call 2026-11-12 20:10Z) | 0.53-0.63 | 0.15-0.19 (smoke haze) | 40-50 | 1-3 %, flash frame up to ~14 % for 1-2 frames |

## Light per beat (the story clock: one night, the light changes with the action)
| Beat / words | Key | Fill / bounce | Practicals |
|---|---|---|---|
| B1-B2 0-4.6 s "kneels ... pocket" | moon, high back-left (from north west), cool white-blue, hard long shadows on the snow toward the camera-right | sky blue fill, even, readable | lantern pools on the snow, kitchen window warm rectangle on the snow, porch lamp |
| B3 4.6-8.4 s "Flick, flame ... cat" | the lighter flame then the fuse sparks become the key on face, hands and rack (warm, flickering) | moon stays as rim | lanterns |
| B4 8.4-13 s "So he ... ears" | moon + the burning fuse glow at the rack | | lanterns |
| B5 13-21.2 s "Whoosh ... face" | each burst lights the whole garden in its colour from above (big soft key from the sky), the frame brightness rises; between bursts the ground falls back to blue | colour bounce on the snow and the boy | lanterns, smoke haze lit by bursts |

## Shadows
Cast shadow: hard, long, from the key, full figure (shadow pass), on the snow. Contact shadow: a small, soft, DARK patch under each boot sole (about the foot's width, fading within a few cm) and under every rack leg, lantern post, shed corner, fence post; slight snow dent / footprints where he stands and kneels. Corners and wall-snow lines darken softly.

## Camera (the film's idea: ONE continuous move, never stops; detail from camera-director)
Lens about 35 mm equivalent for the wide, 28 mm low for the ignition orbit; character height always (chest to eye, or low near the snow looking up), down-angle to the boy's chest at most 10 degrees. Moves per beat and speeds: REFERENCE_BOARD.md "Measured camera move" and camera_track.json (B1 push +2-4 %/s; B3 low orbit; B4 pull back with JAR's ease-out -5 / -3.5 / -0.6 %/s; B5 tilt up +10-40 px/s at 270 px with a slow push, then settle into a creep on the face). Frame 0 = the hook: the boy at the rack, hand on it, rockets readable, lighter about to come out.

## Air and motion of the world
Light snowfall, flakes in 2-3 sizes (near flakes bigger, soft), slow drift. Grass tips and dry seed heads poking through the snow sway in a light wind, out of phase. Lanterns sway a little on their strings, tassels swing. Thin cool haze toward the far roofs and hills. Breath puffs from the boy at the action words (cold night). After the bursts: smoke drifting, glitter falling.

## Chosen Rick frames (private, never published)
B1: BELL 17.9, BELL 12.5, JAR 36.5. B2: BELL 24.5, CART 33.5. B3: CART 51.5, 52.3, 52.8, 58.5. B4: JAR 35.5, CART 31.5, PIR 43.3, 44.3. B5: CART 60.5, 62.5, 66.3, PIR 47.5. Sheets: refs/board_b1..b5_*.jpg.

## Timeline (from voice/words.json, 30 fps; film ends at 21.2 s = 636 frames, last 1.5 s holds on the face with the sky full)
| Beat | s | anchor words (s) |
|---|---|---|
| B1 wide push in + kneel | 0-2.4 | kneels 0.46, rockets 1.50 |
| B2 lighter out of the pocket | 2.4-4.6 | pulls 2.46, lighter 2.86, pocket 3.56 |
| B3 low turn, ignition | 4.6-8.4 | Flick 4.64, flame 5.12, fuse 6.04, sparks 6.60, cat 7.72 |
| B4 pull back, he runs, fingers in ears | 8.4-13.0 | bravest 9.24, runs 10.70, ears 12.02 |
| B5 launch, tilt up, bursts, face | 13.0-21.2 | Whooosh 13.08, lanterns 14.92, boom 15.70, lights 17.02, red 17.78, green 18.12, gold 18.46, face 19.68 |


---
## FILE: cloud_rules/episode_lessons/fireworks-test/SHOT_SPEC.md

# SHOT_SPEC: fireworks-test (camera-director, 2026-11-13; CB_RULES s7 REFERENCE STILL APPROVAL BEFORE ANIMATION, s6 HIGH-QUALITY VFX AND CAMERA WITH A PURPOSE)

PRIVATE references: the Rick frames named below are the LOOK_BIBLE "Chosen Rick frames" and are on `refs/board_b1..b5_*.jpg`. They are never published.

One block per camera rest. The film is one take with no cuts, and the camera never stops: every "rest" is a creep under 2 px/f, and the travels between rests are the moves.

## How the numbers were measured
- **Source.** All numbers come from the current plan: `out/plan/camera_baked.json` and `out/plan/frame_check.json`, after fix round 3 (0 FAIL, 1 WARN), plus projections of the SET points through each rest camera.
- **Screen positions** are given as (x, y), each running 0-1. x runs left to right and y runs top to bottom. The caption band is y 0.58-0.76.
- **Yaw** is the plan azimuth the lens looks along (0 = east, 90 = north). **Pitch** is positive when the lens looks up.
- **Down** is the frame_check angle from the lens down to his chest (negative = the lens looks up at him). The rule is at most 10 deg down.

## Light rig, shared by every block
The light rig is owned by the lighting-director (gen_film.py MOODS, LIGHT_RIG and CARD_SHADE; sets/lighting.js):
- **Moon key / rim:** az 150, el 28, #c4d0ff. Seen from our lenses (yaw 78-142) it is high back-left, so on him it reads as the cool rim on his screen-left edge. It casts the one hard shadow.
- **Fill:** SE sky fill (az -60, el 18, #8096e0), which sits nearly behind the lens, plus a soft camera fill riding above the lens. Shadows stay navy, never black.
- **Warm practicals:**
  - lantern pole LP_E [2.9,-1.4,2.7], front-right of his mark (warm amber rim on his screen-right side);
  - LP_W [-2.6,-3.4,2.5];
  - the porch lamp;
  - the kitchen window [-0.95,6.0,1.55], the ONE warm window behind the rack.
- **Story light on his card:**
  - lighter flame f141-208 (key on fist, face and rack);
  - fuse spark f209-391 (gold, low);
  - burst flashes from f471 (whole garden in the burst colour, then back to moon blue).
- **Haze:**
  - fog #5a72c4 from 1 m to 38 m (far roofs, hedge and tree go pale);
  - haze 0 until "Whooosh", then 0.03, then 0.06 from "boom", plus the lit smoke dome;
  - the cast takes no fog.
- **Depth of field:** post `dof` is 0, so every block gets its depth from layering, fog and lens choice, not from blur (see Proposed change 5).

---

## 1. HOOK f0 (the push starts at f1 and runs to f80)
Rick frames: BELL 17.9 (main: snow street read in one look, a warm window, ruts leading the eye), BELL 12.5 (the big close post at the edge), JAR 36.5 (night garden, moon, branch).
- **Camera:** pos [1.74,-3.76], 0.90 m high (character height, he stands about 1.2 m). Yaw 118, pitch -4.1, down 4.5 deg. 35 mm, 4.0 m from him. Then a slow push in at about +2-4 %/s along the path.
- **Subject:**
  - The boy stands at his mark K [0.25,-0.05] with his fist ON the rack's east rail. His head centre is at (0.69,0.45) and his feet at (0.69,0.65): about a quarter of the frame height, right of centre.
  - The rack spans x 0.22-0.57 at y 0.44-0.64 (left of centre), with the 12 rockets readable above its deck.
- **Foreground:**
  - the bird table post, full height, at the right edge (x 0.98, 1.24 m from the lens);
  - snow ruts and his bootprints leading in from the bottom;
  - the dry tufts by the fuse (0.34,0.65).
- **Midground:**
  - the rack, the BIG BANG CO. box (0.04,0.60), the sand bucket (0.16,0.57) and the burnt sparkler (0.11,0.67);
  - the instruction sheet under its stone in front of the rack, with the drag line running to it.
- **Background:**
  - the brick kitchen extension with the warm window behind the rack at (0.89,0.37);
  - the blue clapboard house on the left and the LS2 lantern string over him;
  - the moon, and the far roofs in haze.
- **Light:** the moon rim is back-left, cool. LP_E gives the warm amber on his right side. The SE fill is front. Cold_moon mood.
- **Depth and haze:** four layers (post, boy and rack, extension, sky). Fog pales the far roofs. No smoke yet.
- **Story action / focal point:** "This kid kneels by 12 rockets". The focal point is the boy's hand on the rack, then the rockets. The path leads the eye there.
- **Key props / mechanics:**
  - The rack is planks with bolts and a cross brace, 1.04 m long. The 12 rockets carry wrappers (BOOM / SKY KING / 12 SHOT).
  - The fuse rail runs along the front of the rack. The lead fuse runs to the 0.34 m stake.
  - The props are snow-capped.
- **VFX:** falling snow in 2-3 sizes, with near flakes soft. Purpose: the cold night, and depth in front of the lens.
- **Pose / expression:** kneel/L. He leans on the rack, then kneels on f14 and settles on f22. Face: standard, then smug on "rockets".
- **Cat:** on the extension eave, cat_spot (0.50,0.24): a small loaf silhouette against the sky, centre-top, with a half-lidded stare.

## 2. LIGHTER, medium on his hands, f81-97
Rick frames: BELL 24.5 (main: a figure in a warm lantern pool on snow, the face warm on the lamp side), CART 33.5 (character on the hero object at night).
- **Camera:** pos [0.60,-1.90], 0.62 m high. Yaw 107, pitch -2.1, down 1.1 deg. 35 mm, 1.9 m. The push continues at the same speed (no hop); it creeps at f81-97, then pushes on to the flick.
- **Subject:**
  - He kneels whole, head (0.69,0.35), feet (0.68,0.78), about half the frame height, on the right.
  - The fist with the lighter is at chest height, above the caption band. The rack's east end is at x 0.38-0.41, and the rockets stand beside him on the left.
- **Foreground:** snow with knee prints, his bootprints, and the bird table sliding out at the right.
- **Midground:** the rack's east end, the fuse stake (0.53,0.64) and the lead fuse.
- **Background:** the kitchen window (0.65,0.35), lanterns on the top edge, and the cat at (0.16,0.20), top-left.
- **Light:** cool moon rim on his left side, LP_E warm on his right cheek and fist. Cold_moon mood.
- **Depth and haze:** the boy is near, the rack is mid, the window glow is far. Light fog.
- **Story action / focal point:** "pulls a lighter out of his pocket". The hand digs into the coat pocket, gives two tugs and YANKS on "out" (f94). Focal point: the fist with the lighter.
- **Key props:** the lighter (props-hero 3D model, its grip anchor locked in the fist; metal body and lid), the coat pocket flap, the rack's end planks and bolts.
- **VFX:** a metal glint (one thin streak) at f97 after the yank. Purpose: the lighter reads as the new object.
- **Pose / expression:** pocket/L. A sly glance one way, then the other (f74), the dig, the yank. Then skeptical, with one brow up, on "pocket" (f107, during the next push).

## 3. FLICK f134-148
Rick frames: CART 51.5 (lens at rope height, the hero object rising behind), CART 33.5.
- **Camera:** pos [0.90,-1.51], 0.46 m high (his chest height when he kneels). Yaw 120, pitch +1.4, down -4.4 deg (slightly up at him). 35 mm, 1.6 m. The low arc keeps turning the same way (yaw 107 -> 120 -> 140).
- **Subject:** He is big, head (0.68,0.29), feet (0.68,0.81), about 0.6 of the frame height, right of centre. The lighter is in his fist at about chest height. The fuse stake top (0.44,0.62) is below the fist.
- **Foreground:** snow and tufts at the bottom edge.
- **Midground:** the rack's east end planks and rockets (x 0.38-0.41) on the left, behind his fist.
- **Background:** the extension wall, lanterns on the top edge, and the cat near the top centre (0.51,0.24).
- **Light:** the moon rim stays. From f141 the flame becomes the warm key under his face and on the fist and rack (warm_flame mood, from f154).
- **Depth and haze:** low lens and shallow ground, so the rack and the house sit behind him.
- **Story action / focal point:** "Flick, flame". The lid SNAPS open on f139 and the flame pops on f141. Focal point: the flame in his fist.
- **Key props:** the lighter (the lid hinge, the flint wheel, the flame), the fuse stake with its wrapped tip below.
- **VFX:** a flint spark fan with a 2-frame flash. The flame pops f141-144 with overshoot, settles on f147 and flickers. Purpose: the tiny success that starts the danger.
- **Pose / expression:** flick/L, thumb cocked, small chin-up. Face: smug half-smile with one brow up, then focus on "flame" (f154: one eye squinted, lips pressed).

## 4. IGNITION MACRO f175-199
Rick frames: CART 52.3 (main: the spark lights the wood around it, fine lines on every plank), CART 52.8 (the flare: thin gold streaks, about 1 % white-hot, the rope still sharp).
- **Camera:** pos [0.90,-0.92], 0.36 m high (fuse height). Yaw 142, pitch -7.4 (he is out of frame, so the down-angle rule does not apply). 85 mm, about 1.0 m from the stake. A slow arc plus push (creep), the aim nudged left and down in fix round 3.
- **Subject:**
  - The wrapped fuse tip is at (0.65,0.29), right of centre in the upper third. The flame touches it and rises above it.
  - The fist and the lighter body are under and right of the tip. His head is fully out of the top of the frame.
- **Foreground:** the fuse stake and its binding rings, sharp.
- **Midground:** the rack's east end leg, planks, bolts and the cross brace, filling the left half.
- **Background:** the rockets' feet and the snow under the rack, cool blue.
- **Light:** the flame and then the fuse spark are the KEY (warm #ffb060, then gold #eabd60), lighting the stake and the planks from the tip outward. The moon stays a cool rim on the edges of the planks.
- **Depth and haze:** three layers from the long lens: stake, rack, snow. No blur in post (see Proposed change 5).
- **Story action / focal point:** "and the fuse spits sparks". The flame meets the tip on f181 and the fuse catches. It spurts on "sparks" (f198). Focal point: the tip.
- **Key props / mechanics:** the wrapped paper fuse tip (twisted wrap, binding), the lead fuse running down the stake to the rail, the rack joinery (bolt heads, plates).
- **VFX:**
  - A catch flash ON the tip at f181. The spray is born AT the tip.
  - Gold streaks with white-hot heads. They have real emission, speed, drag and lifetime, and fall on the snow.
  - A spurt of 1.35x speed and 2x density at f198.
  - Purpose: the danger starts here. The spray must come FROM the tip, not float near it.
- **Pose / expression:** light/L. He leans in, makes two tiny wrist corrections, then is dead still. The face is off screen: focus, then tongue out (f177), then frozen on "sparks" (f198).
- **Open:** the flame is drawn over the tip (hand_at) and a sliver of his arm sits at the top-right edge. See Proposed changes 1 and 2.

## 5. CAT take f229-243
Rick frames: CART 52.8 (spark density at the object), PIR 43.3 (reaction staging: one figure's take beside the hazard).
- **Camera:** pos [1.63,-1.21], 0.46 m high. Yaw 141, pitch +5.0, down -3.9 deg. 26 mm, 1.8 m. A straight pull back on the same yaw out of the macro (no reversal).
- **Subject:**
  - The whole take, head (0.52,0.41), feet (0.52,0.75), about 0.4 of the frame height, centred.
  - The rack is on the left (x 0.14-0.41). The spitting fuse stake (0.34,0.62) is at his knees.
- **Foreground:** snow with spark burns and tufts.
- **Midground:** the rack and rockets, the sand bucket (0.17,0.63), and the porch lamp (0.15,0.36).
- **Background:** the blue house wall and back door, and the extension at the right edge. The cat is at cat_spot (0.87,0.35), right edge, small.
- **Light:** the gold fuse spark lights him from low left. The moon is straight behind (rim on the top of the hat and the shoulders). The SE fill is front.
- **Depth and haze:** low lens, the house close behind, light fog.
- **Story action / focal point:** "like an angry cat". The delayed, over-fast bolt: off the fuse, lid shut, up tall, fists up. Focal point: his shocked face, with the spitting fuse beside it.
- **Key props:** the fuse stake and the lit fuse running to the rail, the closed lighter in his fist.
- **VFX:** two bold whisker spark fans (7 a side, 2x size) left and right at knee height on "cat" (f232). Purpose: the sparks act out the words "angry cat" (whiskers).
- **Pose / expression:**
  - The boy: take/L, k:shocked, eyes wide, mouth open, then dead still.
  - The cat: on the eave, full puff-up (arched back, bottle-brush tail), locked on the sparks.

## 6. BRAVEST f272-287
Rick frames: CART 31.5 (night pull back off the hero object, which stays the focal point), JAR 35.5 (pull back in a night garden; subject and object stay centred as the garden comes in).
- **Camera:** pos [0.90,-2.00], 0.60 m high. Yaw 120, pitch -2.6, down 0.5 deg. 26 mm, 2.1 m. This is one long JAR-style ease-out pull back: fast start, settle to a creep. It continues through the run to the ears.
- **Subject:**
  - The boy is on the right, head (0.76,0.38), feet (0.75,0.68), about 0.35 of the frame height.
  - The whole rack is in frame (x 0.13-0.58). The burning spark is on its rail at about x -0.2 (plan) at f277.
- **Foreground:** snow, tufts (0.21,0.69), his knee prints.
- **Midground:** the rack, the bucket (0.08,0.57) and the box.
- **Background:** the kitchen window (0.86,0.38) behind him, lanterns, moon, and the cat at the top centre (0.50,0.27).
- **Light:** the cold moon returns, with the gold spark glowing low on the rail, LP_E warm on his right side.
- **Depth and haze:** the full garden layers come in; fog on the far roofs.
- **Story action / focal point:** "So he does the bravest thing he knows". Fake bravado. Focal point: the boy's puffed chest, set against the creeping spark (the threat he is pretending to ignore).
- **Key props:** the spark travelling on the fuse rail, the lighter going into his pocket (seen).
- **VFX:** the fuse spark (a point with a gold glow and small streaks), creeping along the rail. Purpose: the countdown clock.
- **Pose / expression:** brave/L. He pockets the lighter, fists on hips, elbows out, chest and chin up. Face: smug.

## 7. EARS f356-370 (the run f312-354 plays in the pull back before it)
Rick frames: PIR 43.3 (main: crouched, both hands ON his ears, eyes shut), PIR 44.3 (holding the cover after the bang).
- **Camera:** pos [1.20,-4.00], 0.75 m high (his crouch height). Yaw 106, pitch 0, down 1.8 deg. 24 mm, 1.9 m. A creep, then the push to the launch.
- **Subject:**
  - He has run at the lens to RUN_TO and crouches on the right: head (0.76-0.81,0.40), feet (0.77), about 0.4 of the frame height.
  - The rack is in the left third (x 0.19-0.47). The spark is near the rail's west end.
- **Foreground:** his run prints, kick scuffs and trodden snow, from f324.
- **Midground:**
  - the rack, the box (0.06,0.60), the bucket and the sparkler;
  - the LS2 lantern string top-left (0.15,0.15).
- **Background:** the kitchen window (0.56,0.45). The cat's perch is empty and dented: it bolted at f310 and knocked the snow puff off.
- **Light:** moon rim, cold_moon_fuseglow mood, the spark the warm point at the rack.
- **Depth and haze:** deep: the boy near, the rack mid, the house far.
- **Story action / focal point:** "He runs, fingers in his ears". Focal point: his fingers in his ears, then the rack, which is about to go.
- **Key props:** the rack, the burning rail fuse; the snowman's ear muffs (out of frame; the echo is in the dialogue only).
- **VFX:** snow kicks on each of the 6 run steps (f324-354; clumps plus a powder puff), and the fuse spark. Purpose: panic speed, and the clock still ticking.
- **Pose / expression:** flee/L into a crouch, fingers ON his ears (f361), k:brace (eyes screwed shut, teeth gritted), dead still. One eye peeks at f378.

## 8. LAUNCH f404-413 (the push lands here; "Whooosh" is f392)
Rick frame: CART 60.5 (main: the rockets leave the hero object in a smoke puff and spark spray; low lens; the object big).
- **Camera:** pos [-0.10,-1.95], 0.50 m high. Yaw 103, pitch +15.4 (looking up at the rack and the trails). 24 mm, 2.0 m from the rack. Then the tilt up rides with the rockets.
- **Subject:** He is out of frame (behind the lens, right). The whole rack fills about two thirds of the width (x 0.19-0.81, y 0.55-0.90), nothing cut. The 12 rockets are leaving it.
- **Foreground:** snow, scorch and melt appearing from f404, and tufts at the bottom edge.
- **Midground:** the rack in its launch puff, with the gold spark fountain at each nozzle.
- **Background:**
  - the kitchen window (0.64,0.59) glowing through the smoke;
  - the house wall on the left;
  - the LS2 lanterns and the moon in the upper half, where the trails rise.
- **Light:**
  - a white launch flash (white_launch_flash mood);
  - the nozzle flares light the rack and the snow from inside the puff;
  - the moon is back-left.
- **Depth and haze:** haze 0.03. The smoke puff is see-through at its edges; trails go up into the frame top.
- **Story action / focal point:** "Whooosh! All 12 shoot". Focal point: the rack launching, with the trail heads leaving its top.
- **Key props / mechanics:**
  - The 12 rockets are real meshes with sticks. Each nozzle pre-lights at f389.
  - They lift off f392-400 in launch order. The empty slots stay empty.
- **VFX:**
  - A launch puff with a plume shape that turns over and fades.
  - Spark fountains of 0.45 s per nozzle.
  - Bold moon-bright trails aligned to each rocket's velocity, tapering and curling.
  - Falling sparks.
  - Purpose: the event dominates the frame (the loaded rack firing, not the wall).
- **Pose:** his lookup/L happens off screen.

## 9. BOOM f466-480 (the lanterns pass is at f440 during the tilt)
Rick frame: CART 62.5 (main: the sky FILLS with smoke trails, each with a bright head; the world below stays readable). PIR 47.5 for the burst light.
- **Camera:** pos [0.50,-3.45], 0.70 m high. Yaw 92, pitch +51 (the tilt up). 24 mm. Creep and drift back.
- **Subject:** The first big gold and red peony [1.2,9.5,21] fills the top of the frame. The 12 trails come up from the bottom into it.
- **Foreground:** the lantern string LS2 at the bottom-left edge (0.05,0.69).
- **Midground:** the trails and smoke columns.
- **Background:** the deep blue sky with stars, and the burst.
- **Light:** the f471 flash: a hot core, 8 star rays and coloured bloom, 2 frames. The whole garden takes the gold (gold_burst_flood), and the trails are lit in the burst colour.
- **Depth and haze:** haze 0.06 and the lit smoke dome; the far trails are paler.
- **Story action / focal point:** "and boom". Focal point: the burst centre.
- **Key props:** the rocket heads at the top of their climb.
- **VFX:**
  - A 640-star peony with stars that have drag and fall. Glitter, and smoke left as haze.
  - Never a flat disc.
  - Purpose: the big payoff; the frame's light changes.
- **Pose:** his lookup/L is off screen (he is below the frame); k:shocked on "boom".

## 10. RED f528-543 (the eased tilt down runs f481-527 through "millions of lights")
Rick frames: PIR 47.5 (main: fire light on a surface, reflection streaks), CART 62.5 (the sky full).
- **Camera:** pos [0.62,-3.95], 0.72 m high. Yaw 78, pitch +6.6, down 2.5 deg. 24 mm, 1.9 m. Creep.
- **Subject:**
  - He stands up in awe in the centre: head (0.54,0.50), feet (0.54,0.85), about 0.4 of the frame height.
  - The red peony [3.0,10,10.5] is at the top of the frame above him.
- **Foreground:** the bird table at the right edge (0.92,0.46), and snow with burst-colour bounce.
- **Midground:** the boy, the rack's east end at the left edge (0.02,0.62), and the fuse stake (0.08,0.66).
- **Background:** the kitchen window at the left edge, the hedge and fence in haze, and the sky full of bursts.
- **Light:**
  - The red burst key from above-front (#F08048 at f533). The ground goes red, then back to blue.
  - The moon is a side-back rim on the left.
  - The face and coat take the burst colour.
- **Depth and haze:** smoke haze lifts the darkest tones. Glitter falls behind him.
- **Story action / focal point:** "millions of lights, red". Focal point: his awed face, lit red.
- **Key props:** none new. Scorch and melt remain at the rack.
- **VFX:** red peony, glitter falling 3-5.5 s, crackles. Purpose: the colours land ON him (the next words are "all over his face").
- **Pose / expression:** rise/L (fingers out of his ears, standing, arms opening). Face: excited, then happy on "red".

## 11. FACE + LOOP f585-635 (green f544 and gold f554 play in the travel before it)
Rick frame: CART 66.3 (main: the hero's smug face, arms crossed, centred in front of the giant result, rimmed by the result's light).
- **Camera:** arcs from [1.35,-4.34] to the frame-0 pose [1.74,-3.76], 0.90 m high. Yaw 110 -> 118, pitch -4.0, down 7-8 deg. 35 mm. It ends exactly ON the f0 camera, so f635 joins f0.
- **Subject:**
  - The animator's current plan has him trot home (home/LB, f587-617) and lean on the rack at K. At f635 he is in the f0 spot: head about (0.69,0.45), a quarter of the frame height, right of centre, with the rack left of centre.
  - From the current bake, the f585 head is at the right edge (0.91).
- **Foreground:** the bird table at the right edge, and the tufts and flower pot at the bottom (FG_tufts_end).
- **Midground:** the boy and the rack (empty slots, scorch), the bucket, the box and the sparkler.
- **Background:**
  - the kitchen window and lanterns;
  - the cat peeking back on the eave (0.43-0.50,0.25), impressed despite itself;
  - gold willow trails and haze over him.
- **Light:**
  - warm_multi_face mood: glow 0.22 #ffb850. The burst light rims him from above.
  - For the loop, the last 1.5 s must ease back to the f0 cold_moon blue (lighting-director).
- **Depth and haze:** sky haze with glitter falling behind him.
- **Story action / focal point:** "all over his face". Focal point: his face lit by the colours, then the rack, as the loop lands.
- **Key props:** the empty rack, the smouldering scorch (fades by about f635).
- **VFX:** the gold willow drooping over his head, sky haze and glitter holding to the end, a crossette splitting at about f594. Purpose: the result above the hero.
- **Pose / expression:** cross/home (arms crossed, smug) on "face", then home to the rack, the awe face, one slow blink. The cat: two eyes peeking.

---

## Narration: what each sentence is about, and whether the framing shows it

| # | Sentence | What it is about | Shown in | Framing check |
|---|---|---|---|---|
| S1 | "This kid kneels by 12 rockets, and pulls a lighter out of his pocket." | the kid + his rack, then the lighter | f0-97 | YES: the hook shows kid + rack + rockets; f81-97 is a medium on the hands with the pocket yank. "pocket" (f107) falls on the push, but the hands stay in frame. |
| S2 | "Flick, flame, and the fuse spits sparks like an angry cat." | the lighter flame, then the fuse catching, then the angry-cat sparks | f134-243 | MOSTLY: flick shows the flame; the macro shows the tip catching and the spurt; the cat take shows his face plus the whisker fans. NOT YET: the flame covers the tip (Proposed change 1), and the real cat is tiny at the right edge (Proposed change 4). |
| S3 | "So he does the bravest thing he knows." | his fake bravery next to the creeping spark | f272-287 | YES: the boy in a hero pose, the whole rack and the spark on the rail; the pull back sets up the joke (he runs). |
| S4 | "He runs, fingers in his ears." | the panic run, then the ear cover | run f312-354, ears f356-370 | YES: he runs at the lens during the pull back; the ears rest has him crouched with his fingers on his ears and the rack in the left third. |
| S5 | "Whooosh! All 12 shoot past the lanterns and boom, millions of lights, red, green, gold, all over his face." | launch, then rockets past the lanterns, then the sky full, then the colours on his face | f392-635 | MOSTLY: the launch rack is big at f404; the tilt passes LS2 at f440; boom fills the sky; red lights him. NOT YET: the rest lands 12 f after "Whooosh" (Proposed change 3), and "face" is a wide, not CART 66.3's medium on the face (Proposed change 6). |

## Proposed changes (NOT applied: the animator is mid-round; gen_film.py untouched)
1. **Animator (acts):** aim hand_at for f168-216 about 3-4 cm ABOVE `fuse_end`, i.e. [0.14,-0.28,0.355]. Then the flame touches the tip from above and the wrapped tip reads sharp. Today hand_at lays the flame exactly over the tip as the lens sees it.
2. **Camera (macro):**
   - Move the macro lens 4 cm lower: pos z 0.36 -> 0.32, aim z 0.23 -> 0.24.
   - Swing yaw 142 -> 146.
   - This puts the tip against the rack planks and pushes the last arm sliver out of the top-right. Re-check the head-out and the lens gate.
3. **Camera (launch):** arrive at f398 instead of f404, i.e. station `S(WS("whooosh")) + 6`, so the rack is big while the 12 lift off (f392-400). Today the push is still landing during the lift-off.
4. **Camera (cat):**
   - Aim 0.25 m further right: aim [0.30,0.10,0.75], pitch about +7.
   - This brings the eave cat from x 0.87 to about x 0.75, readable at the right third while the boy stays whole. CAST_PERSONALITY's cat must be seen locked on the sparks.
   - Needs a check of the head cut on his right.
5. **Lighting-director / post:** a world-only shallow depth of field on the macro (f170-200: rack planks soft, tip sharp), as CART 52.8. The cast stays unblurred (CB_RULES 6b pass 3).
6. **Camera + animator (face):**
   - CB_RULES ENDING and CART 66.3 want a medium on his smug face on "face" (f590). Our face rest is a 35 mm wide whose loop pose shows him at a quarter of the frame height.
   - Proposal: at f585-605, a medium push to about 1.4 m, 35 mm, his head in the upper third. Then one 1.0 s pull back that lands on the f0 pose at f635 (check the peak speed ≤60).
   - This needs the animator to move the home trot later (f605-630).

## Fix round 4 (camera-director, applying the SHOT_SPEC proposals)

**Result.** Plan check 0 FAIL, 3 WARN of 41 gates:
- speed peak 83 px/f on the f204-210 pull-out (WARN band ≤90, over 60 for about 7 f);
- head width p90 0.55;
- feet height median 0.72.

frame_check:
- down-angle max 7.8 deg with him in frame;
- the real head in the caption band only on f516-520;
- the camera inside no solid.

Renders: episode kit, `preview/camera/fix4/` (f0, 90, 150, 185, 210, 216, 220, 236, 280, 360, 398, 410, 470, 535, 560, 586, 610, 635) and `sheet_fix4.png`.

I touched only the camera stations, plus a block of camera-director knobs right above `ST` in plan/gen_film.py. I made no SET change this round. The acts, moods and sets are untouched.

### The five changes
1. **Macro f175-199.**
   - Change: yaw 142 -> 146 (pos [0.94,-0.86,0.36], aim [0.13,-0.29,0.22], 85 mm), looking 8 deg down.
   - Result: the frame top runs under his chin, and the stake, the flame and the fist round the lighter sit together in the centre.
   - Why not lower: I tried the lens at 0.32 m, and his head came in at the top. The lens stays at 0.36 m.
   - Still open: on f185 the 3D lighter still sits upper-left of the fist circle. That is the animator's grip fix.
   - **Depth of field:** the kit's look pass (kit_patch/threejs_film/film.js, renderLook) already blurs the world only. It uses a character mask, so cards stay crisp, and focus = the aim distance. But `dof` is set for the whole film or place only (film.post / places.post); the lighting-director's post has dof 0. **Proposed one-line kit patch:** in renderLook, `u.dof.value = c.dof ?? cfg.dof` (the baked camera frame `c`). film_plan would then need to pass a station's `dof` into its baked frames, so the macro station can carry `dof: 1.2` and nothing else changes. Note: the 3D lighter is a world mesh, not a card. It sits at the focus distance, so it stays sharp.
2. **Launch.** Now arrives on **f398** (`S(WS("whooosh")) + 6`, rest f398-407). The whole rack is big while the 12 lift off f392-400, with the trails rising.
3. **Cat take f229-243.**
   - Change: the aim is now [0.30,0.06,0.70]. cat_spot moves from x 0.87 to **(0.76,0.39)**, on the kitchen-extension roof edge in the right third, and the boy stays whole.
   - **Note:** film.json cast has only the boy. No cat card or mesh exists yet, so the perch is empty in every render.
4. **f200-229 re-route.**
   - Change: a new waypoint at f216 (pos [1.10,-1.35,0.42], aim [0.14,-0.32,-0.32], 26 mm). The lens goes WIDE while looking DOWN at the spitting stake, then tilts up into the cat take.
   - Result: every frame where his head would be big (head width 0.5-2.0 of the frame, f200-217) has the head fully out of frame. It enters only at width 0.40, at the top for f219-222, and is whole from f223.
   - Cost: f210-217 is mostly snow with the stake and his coat at the top, and the travel peaks at 83 px/f (f204-210, WARN).
5. **Ending.**
   - The red rest is shortened to f528-536.
   - **Medium on his face f548-586** (35 mm, 1.6 m in front of him at RUN_TO, lens 0.85 m): his head half the frame width, centred at (0.50,0.40) above the captions, through green f544 and gold f554 with the burst light on him (CART 66.3).
   - Then one pull back (travel 1.4 s, f586-628) while he walks home, landing on a creep that ends exactly on the f0 pose (f628-635).
   - His head x stays at 0.37-0.69 on f584-635, never near the right edge (the old f585 cut is gone).

### Beat frames, round 4
| Beat | Frames |
|---|---|
| hook | f0 (push f1-80) |
| lighter | f81-97 |
| flick | f134-148 |
| macro | f175-199 |
| wide pull-out | f200-216 |
| tilt up | f217-228 |
| cat | f229-243 |
| bravest | f272-287 |
| ears | f356-370 |
| launch | f398-407 |
| lanterns pass | f440 |
| boom | f466-480 |
| red | f528-536 |
| punchline medium | f548-586 |
| pull back to the loop | f587-627 |
| loop creep | f628-635 (= f0 camera) |

## Fix round 5 (camera-director: world-only DOF on the macro + the "angry cat" re-route)

**Result.** Plan check (`python3 kit_patch/film_plan.py check film.json`): 0 FAIL, 3 WARN.
- speed peak 82 px/f on f197-202, the pull-out pass;
- head width p90 0.55;
- feet height median 0.72.

frame_check: down-angle max 7.8 deg. Renders are in `preview/camera/fix5/` (f185, 190, 200, 204, 208, 212, 216, 224, 232, 240) plus `sheet_fix5.png`.

### Depth of field
The world-only depth of field is IN and works.
- **Kit line:** one line in kit_patch/threejs_film/film.js renderLook: `u.dof.value = c.dof ?? cfg.dof`.
- **Bake:** the episode copy **kit_patch/film_plan.py** (tools/film_plan.py plus one pass-through) writes a station's `dof` into its REST frames only.
- **Setting:** macro station `dof=MACRO_DOF` (3.0), giving dof on f175-192.
- **Look:** on f185 and f190 the rack planks and bars are soft. The fuse stake, the 3D lighter (it sits at the focus distance) and the card are crisp. The cards are masked, so they never blur.
- **WARNING:** anyone who re-runs `../../tools/film_plan.py check` bakes WITHOUT the dof. I saw this happen once this round. Use `python3 kit_patch/film_plan.py check film.json` from now on.

### Angry-cat re-route, f193-243
- **Macro:** yaw 146 -> **133** (pos [0.812,-1.021,0.36], aim [0.13,-0.29,0.22], 85 mm). The rest is shortened to f175-192 (hold 0.6), so the turn stays one way: flick 120 -> macro 133 -> cat take 133.
- **Pull back f193-218:** one pull back through a fast pass point at f207 (28 mm, low, looking down the spitting stake). The lens widens while his head is above the frame. Then it tilts up.
- **Cat take f219-243:**
  - Framing: one low rest, 26 mm, lens 0.30 m, about 12 deg up past the stake. pos [1.70,-1.40,0.30], aim [0.336,0.063,0.725].
  - Contents: the spitting stake low-left (0.23,0.65); his frozen tongue-out face mid-left, head (0.41,0.46) and width 0.33; the extension eave at upper right with cat_spot at **(0.68-0.73,0.44)** from "angry" (f221) through "cat" (f232); house, lanterns and moon behind.
- **Still open:**
  - His head comes in sliced at the top for about 5 frames (f204-208) during the fast pass. It is whole from f212.
  - f200-208 is mostly snow under the stake.
  - There is still no cat in film.json's cast, so the eave is empty in the renders.
  - The brown bits on the snow belong to the vfx.

### Beat frames, round 5
| Beat | Frames |
|---|---|
| macro | f175-192 |
| pull back | f193-218 (pass point f207) |
| cat take | f219-243 |

Every other beat is as in round 4.

## Fix round 6 (camera-director, storyboard-judge report r2)

**Result.** Plan check (`python3 kit_patch/film_plan.py check film.json`): 0 FAIL, 3 WARN.
- speed peak 77 px/f on the macro pull-out pass;
- speed p90 27;
- feet height median 0.75.

frame_check: down-angle max 7.8 deg; the real head in the caption band only on f516-521.

**Renders** (`preview/camera/fix6/`):
- rests f0, 89, 141, 185, 236, 280, 363, 532, 627;
- dense strips f300-318 and f370-388;
- phone-size (about 360 px tall) sheets `rests_fix6_360.png`, `strip_f300-318_360.png` and `strip_f370-388_360.png`.

All changes are in the camera stations, as knobs above `ST`.

### The eight items
1. **Hook f0.**
   - Change: lens 0.70 m (was 0.90), 0.2 m closer, tilted up (`HOOK_POS/HOOK_AIM`). The loop end uses the same pose.
   - Result: feet at y 0.75, so snow is about 25 %. Head at (0.70,0.53), width 0.23.
   - The bird-table post now sits just past the right edge.
2. **Lighter f81-97 and flick f134-148.**
   - Change: backed off to 3.0-3.3 m at 35 mm, so the whole kneeling body is in frame with head width 0.26-0.29. Head is at (0.60,0.41), and the aim is at chest height so the fist sits around y 0.50.
   - Yaw goes 104 (lighter) -> 110 (flick) -> 133 (macro); the flick station stays off the bird-table line.
3. **Macro.** The aim moved 7 cm left (`MACRO_AIM`), putting the tip and flame right of centre. Seen from the SE, the coat card is always about 3 cm right of the stake, so it can never leave the frame entirely. It is now only a dark sliver at the right edge (f185).
4. **Bravest.** Aimed 0.3 m right and pulled back 0.3 m. Head (0.57,0.37-0.40), width 0.27, whole for the whole rest. The hold is shortened to 0.3 s (f272-281) to make room for the cat beat.
5. **Ears.**
   - The rest runs f356-382 (hold 0.87), and the aim moved 0.25 m right.
   - He is whole through the peek, head x 0.67-0.77 up to f384.
   - He slides out only on the fast push to the launch, f385-389.
6. **CAT BEAT, f301-318 (new station).**
   - Framing: 55 mm from [2.52,-2.41,0.90], with the boy as the foreground left (head (0.33-0.40,0.41-0.51), width 0.42). The eave cat is upper right, crouching, then leaping off at f310 (cat top (0.72-0.80,0.08-0.14)).
   - Size: the cat is **about 8 % of frame height**. 12 % is not reachable with him in the foreground: the cat is 3 m up and 7 m behind him, and the lens gate caps us at 55 mm. Cat size over head width is fixed at about 0.2 by that geometry, so a 12 % cat would need a head width of about 0.6.
   - Cat take f219-243: pulled back 0.8 m. The cat is still small, about 4 % of frame height.
7. **Red.** Orbited 14 deg west round him (`RED_POS`). The red burst now sits behind his head, clear of the post, which stays at the right edge (f532).
8. **Pull back and loop.** The new hook pose keeps the post out of frame at f627 (lo1 0.137; f0 lo1 0.133). The loop still ends exactly on the f0 pose.

### Beat frames, round 6
| Beat | Frames |
|---|---|
| hook | f0 |
| lighter | f81-97 |
| flick | f134-148 |
| macro | f175-193 |
| pull-out | f194-218 |
| cat take | f219-243 |
| bravest | f272-281 |
| **cat beat** | **f301-318** |
| ears | f356-382 |
| launch | f398-407 |
| lanterns | f440 |
| boom | f466-480 |
| red | f528-536 |
| face medium | f548-586 |
| pull back | f587-627 |
| loop | f628-635 |

## Fix round 7 (camera-director, storyboard-judge report r3)

**Result.** Plan check (`python3 kit_patch/film_plan.py check film.json`): 0 FAIL, 2 WARN.

**Renders:** `preview/camera/fix7/` (f165, 175, 185, 193, 300, 310, 318, 532) and `sheet_fix7.png`.

All changes are in the camera stations only.

1. **Macro f175-193.**
   - Change: same lens position, yaw about 133, 85 mm, and the world-only depth of field (dof 3.0) is kept. `MACRO_AIM` moves back right to [0.151,-0.270,0.22].
   - Why it now works: the hand target FUSE_AIM_T sits 6 cm to screen-right of the tip, so the fist lands BESIDE the stake and the stake never hides the case. Measured from the animator's hands.json: the tip is at (0.44,0.26) and the fist/case target at (0.69,0.17).
   - Result: fist, case, flame and tip read together on f175-193.
   - Cost: the coat card is back in the right fifth. That is the price of keeping the fist in frame.
   - The turn stays one way: flick 110 -> macro 133 -> cat take 133.
2. **Red f528-536.** Panned 7 deg left (`RED_AIM` [0.796,-1.911,0.95]). The bird-table post is out of frame. The red burst fills the upper left behind him, and his head is whole on the right. The hook is unchanged.
3. **Cat beat f301-318.** Checked against the animator's new cat bake:
   - crouch f296-310 at (0.77-0.82, top 0.08-0.10);
   - leap f312-318 at (0.78->0.74, 0.10-0.12);
   - the arc stays in frame on the travel out, landing at (0.39,0.52) on f336.
   - The cat is about 8 % of frame height, and the boy is the foreground on the left.

### Fix round 7b (re-check against preview/anim/fix6/hands.json, lighter cheat removed)
Aim unchanged. On f170-196 the fist (0.62-0.69) and the flame (0.51-0.58) sit beside the tip (0.44), all in frame; renders are in `preview/camera/fix7b/`. On f188-196 the stake still crosses the left edge of the case, while the fist, the flame on the tip and most of the case read.


---
## FILE: cloud_rules/episode_lessons/magic-bell/HANDOVER_ANIM.md

# Magic bell animation handover (from the "apply new rules" thread, 2026-11-12 05:00 Bangkok)

## Where things are (project files episodes/magic-bell/)
- look_build/hall/: every builder and tool. build_hall.py, build_night.py, build_kitchen.py (all exec hall_head.py), r_hall.py / r_night.py / r_kitchen.py (render + grade + post6b), post6b.py (Rick 6b colour pass, 'ink' mode keeps the black bell black), one.sh (proj check + one still), anim_hook.py + anim_chunk.sh (animation), fx_slap.py (2D hit overlay), cards_gen.mjs (cards from the motion library), rig_cast.mjs (v13 limbs; goes in /home/user/skill/templates/motion_styles/), tune_*.json, jobs_*.json.
- look_build/cards/: all card PNGs + meta.json (v13 template), incl. the slap sequence sl_00..sl_29 and guard_grip (curtain held in the fist).
- look/v13_full_set.jpg: the 14 approved-direction stills; tunes: hP1c, hR2, hB3, hT2b, hT3b, hT4b, hH2, hL2, hV2, hJ, hW2, kA2, kB2, nT2.
- anim/slap_test_v1.mp4 + slap_test_v1_frames.png: first animated shot.

## Setup in a fresh container
apt-get install -y libegl1 libegl-mesa0 ; copy look_build/hall to the work dir (paths in scripts assume /home/user/work/bell), cards to ./cards, rig_cast.mjs into /home/user/skill/templates/motion_styles/. Run one render per foreground call (container restarts kill background jobs).

## Animation method (slap test)
1. Character frames: cards_gen.mjs with one job per frame (jobs_sl.json). Hand path as wx/wy targets; slap override fx none|smear|hit and burst scale; face changes on the hit (sus -> k:smirk).
2. Tune gets "anim": {name, card (the card in "cast" to swap), seq "sl_%02d", frames, hit, push, swing, from, to}. anim_hook.py: camera push over the whole shot + 4-frame shake on the hit, bell pendulum from its hang point (hang_z 3.4), lanterns sway out of phase + kick on the hit, card image swapped per frame.
3. ./anim_chunk.sh tune_aSlap.json <from> <to>  (res 30, samples 6, ~60 s/frame on cloud EEVEE; 8 frames per call fits the 10 min limit).
4. grade_day.py per frame, then fx overlay (fx_slap.py: rings, flash, dust; hit point is a screen coordinate, set per shot), ffmpeg at 12 fps on twos -> 24 fps.
Known gaps: no sound yet, wind-up could be bigger, grade darker than Rick (no cast mask in anim, so post6b is not used; add a mask pass per frame or a global lift).

## Rules
The PC rule files are written only by the crew thread. New CB rules applied here: light on characters, micro motion, air life/weather, studio motion, satisfying VFX, physics + body angle by camera, traits + cartoon power VFX, foot contact shadows, no motion blur (smears), quick blends between shots (6b).


---
## FILE: cloud_rules/episode_lessons/magic-bell/PASS2_GAGS.md

# Magic bell: second pass after the full render (CB chose 2026-11-12 22:01 "finish this render, then add")

Turn on costume shadow side (hall_head T costume_shade {amount .45, start .35, cool .15}) for every re-rendered shot.

| shot | problem seen in pass 1 | acting gag / fix |
|---|---|---|
| lo | "blows out every lamp": judge never blows, flames barely change | judge leans to each candle, cheeks puff, flame snaps out with a smoke curl; last one he pinches out and shakes his burnt finger |
| op | judge's back cut at the left edge (re-framed tune_aOp2 queued) | straining push: one eye squinted, tongue out of the mouth corner, sled nudges his heel on the stop |
| th | thief too small (re-framed tune_aTh2 queued) | thief freezes mid-step when a coin clinks, eyes slide to the camera, then tiptoes on |
| su | guards shove, row reads | shaky man's knees knock; big guy grins at the guard who shoves him |
| mk | lean-in reads | judge dead still, one brow slowly rises while big guy laughs |
| kB | boy sneaks with cookie | holds breath (cheeks puffed) while tiptoeing; freezes, cookie crumb drops |
| rb | thief cries on "thief" | others' eyes turn in a staggered cascade, big guy shuffles a step away |


---
## FILE: cloud_rules/episode_lessons/magic-bell/REBUILD_V4_NOTES.md

# Magic bell: rebuild v4 (lead's notes after CB's review of animatic v3, 2026-11-11)

CB's words: "there are so many issue", "start frame should be something noticeable, a hook. you had a closed up frame to the bell. thats so bad", "we did train body movement character movement you didn't use any of them here", "treasure flying in, that's also wrong", "the expression made at the same time of narration, not before", "background blur is too much" (fixed in film.js: wides and mediums sharp), "asleep and why standing sleeping, that not make sense", "touch this it rings: zoom to the hand and bell, light pointing, same as the dragon jar when he gives the ball in the mouth or points", "when hang black curtain why not like the reference video: the 2 guards walk in and surround the curtain, looks more fun", "camera need to match story some wide some closed".

Standing rules (memory): frame 0 = the hook picture (character doing the strange act + hero object readable); faces start calm, change ON the word, blink when idle; characters never blur; stay in old China; bodies never pass through objects; hands END ON what they touch; held things are held (never float); every move picked from the trained motion library by action + feeling + energy + character, always comedy; no faces with drawn text; captions Rick style (film.js default); voice = take 2, pace 1.0 (new words.json coming from the PC; gen_film.py is word-anchored).

## Beat list v4 (what the picture must show)
| Line | Picture |
|---|---|
| 1 "A judge ... dragged a temple bell into court to catch a thief" | FRAME 0: low wide (24-28 mm, lens ~0.6 m) inside the gate: four guards hauling the bell in its frame on rollers TOWARD the lens (funny strain haul from the library), the bell TOWERING over them, the judge strolling calmly in front, hands behind his back, face readable in the first second. Crowd heads turn. No macro of the bell anywhere in the film. |
| 2 "Somebody walked off with a whole chest of silver" | night house: the hooded thief CARRIES the chest in both arms over the wall top (sneak/tiptoe + heavy carry; hands on the chest, chest never floats), silver glints on "silver". |
| 2b "guards rounded up five men" | wide of the hall: guards shove/march the five into ONE row, all five whole bodies in frame. |
| 3 "nobody saw a thing, and all five swear they were home asleep" | the five in the row swearing innocence: hand on chest, hands up "not me", head shakes, one shrug; nobody sleeps. Slow truck along the faces is fine; no bodies cut by the frame edge. |
| 4 "So the judge pats the bell and goes, If a thief touches this, it rings" | medium on the judge beside the bell; on "touches this" PUSH IN to his hand flat ON the bronze, a light pool on the hand and bell (highlight on "rings": bronze glow + thin glint). |
| 5 "The whole court bursts out laughing" | crowd laugh, medium-wide, heads filling the upper half (lens lower/closer; floor not half the frame); laugh faces start ON "laughing". |
| 5b-6 "biggest suspect leans right into his face ... my rooster is smarter than that bell" | mocker two-shot then his close-up, lip-sync; judge calm. |
| 7 "But the judge doesn't even blink" | close on the judge, no blink for the whole hold. |
| 7b "He hangs a thick black curtain around the bell" | TWO GUARDS run in with the black cloth from both sides, circle the bell in opposite directions and wrap it into a curtain BOOTH in the hall (set mover `booth` 0..1). Fun, readable, wide-medium. The bell stays in the hall; the side chamber is no longer used. While hidden, bell_ink goes 1 (unseen). |
| 7c "and blows out every lamp" | judge front or 3/4 (not from behind) blows; lamps 1 -> ~0.35: the hall goes blue-dim but characters and booth stay readable. |
| 8 "One at a time. Put your hand on it." | judge medium-close, calm, pointing at the booth. |
| 9 "The first man creeps in shaking so hard his sandals rattle, and the bell stays silent" | shaky tiptoes to the booth shaking (library: scared creep), slips through the curtain slit; INSIDE view: tight on his shaking hand reaching and pressing ON the bell (hand insert, a slit of light on the hand; the bell reads dark, NO handprints visible yet, no ink colour reveal); beat of stillness on "silent". |
| 10 "The second man slaps it like it owes him money. Silence." | slapper winds up and SLAPS (hand lands on the bell, kick), smug dust-off; "Silence" hold. |
| 11 "Then the big guy strolls in whistling, and he's back out in two seconds, bowing to the crowd. Silence." | big guy struts in (proud strut), INSIDE: he looks at the bell, hand hovers a few cm away then goes behind his back (the audience sees he does NOT touch; do not explain), struts out and bows on "bowing". |
| 12 "By the fifth man the crowd is howling, Arrest the bell! It's in on it!" | crowd howling ON "howling", the farmer shouts the line pointing at the booth (lip-sync). |
| 13 "The judge just smiles and goes, Hands up." | close on the judge's small smile ON "smiles"; on "Hands" lamps back + golden shafts (sun 1), flash. |
| 14-15 cookies analogy | old Chinese kitchen: mom points at the JAR, jar big in frame beside her (counter level, medium). Boy 1st pass: walks happily right past the jar (jar in frame, same shot). 2nd pass: crumbs on his mouth, tiptoes in a wide arc AROUND the jar, sweating, eyes away. One flowing shot, jar always visible. |
| 16 "So four men hold up palms as black as coal" | medium-wide on the row from chest height, close enough that the black palms are BIG beside each face (palms at head height, clearly hands, not earmuffs: arms up, palms toward the lens, fingers spread); pan along the four; highlight on the palms on "black". |
| 17 "and the big guy holds up a hand that's perfectly clean" | close on the big guy: white clean palms, grin melts to sweat ON "clean". |
| 18 reveal | guards pull the curtain away (booth 1 -> 0): the bell is glossy JET BLACK with four clear white-ish/bronze handprints wiped out of the ink (prints are the absence of ink = bronze colour showing, on a black bell), ink drips at the rim; judge beside it holding a big ink brush on "painted". LAST FRAME / LOOP: must cut cleanly back to frame 0 (same low wide composition or a matching element), never a macro. |

## Picture rules for v4
- No frame may be empty of story (25-26 s of v3 was an empty hall).
- Wides: lens low and close enough that characters fill at least a third of the frame height; floor never more than about a third of the frame.
- No back view on a character who is the subject of the line (v3 30 s blank head).
- Nobody stands on set dressing (v3 47 s judge on a pillar base).
- Light shafts must be soft and transparent (v3: opaque white slabs crossing bodies).
- The hall is very red/orange: characters must separate (darker/cooler floor and far wall behind them, or frame them against the teal/green parts).


---
## FILE: cloud_rules/episode_lessons/roller-coaster/LESSONS_round2_2026-11-13.md

# What I learned from CB's roller coaster notes (2026-11-12 18:50Z)

1. A crank is turned, not held. The handle must go round with the fists ON the grip every frame. Method: measure the two fists per frame in the storyboard, put the crank hub at their centre, and drive the crank angle from that measurement (plan/park_crank.json). A hand-made 8-pose loop alone slides off the grip.
2. Words on a banner never move. Banners are stretched painted canvas on wooden battens, no wind, no folds. Paint the letters INTO the cloth's own material; a see-through word plane in front gets cut by a close character card. Nothing hangs in front of the words (the work lamp was moved above the banner).
3. Mechanical motion follows the sound. The ratchet clicks three times, so the loop squeezes in three steps (24.20, 24.49, 24.74 s), each with a small overshoot, never one smooth bend. When a part changes shape, hide every other version of it (the old round loop showed through as "two roller coasters").
4. Drivers sit INSIDE the car: whole face in the windscreen, hat under the roof edge. Check the close shot of every vehicle with a person in it.
5. Highlights on metal travel. The glow at the top of the loop starts small and spreads outward along the rail, and its light slides along it; it never sits still.
6. An effect never freezes before the end. The last explosion keeps rising and spreading, the ring keeps opening and the bits keep flying out until the final frame.
7. Wood must read as wood: grain along each part, darker knots, warm brown, not a flat beige.
8. Camera (kept from the earlier measurements): one slow continuous move per beat, never a still frame, joins by the move or a short blend, pull back to reveal about one move in eight, half our usual speed.
9. Costume shadow side (CB rule, cart army version): hats, clothes and accessories get a darker side, the face never does.


---
## FILE: cloud_rules/episode_lessons/roller-coaster/README_HANDOVER.md

# Roller coaster match demo: handover (2026-11-11, about 10:20Z)

Everything from the old thread's cloud machine is in this folder. A new machine can rebuild it like this.

## Rebuild the cloud workspace
    mkdir -p /home/user/skill/episodes /home/user/skill/templates /home/user/skill/tools
    cp -r /mnt/project-files/episodes/roller-coaster /home/user/skill/episodes/            # episode (film.json, sets, plan, out/lock, out/stills, out/plan)
    cp -r /mnt/project-files/episodes/roller-coaster/work_2026-11-11/kit_threejs_film /home/user/skill/templates/threejs_film
    cp -r /mnt/project-files/episodes/roller-coaster/work_2026-11-11/templates/vector2d_characters /home/user/skill/templates/
    cp -r /mnt/project-files/episodes/roller-coaster/work_2026-11-11/tools/* /home/user/skill/tools/
(The kit in work_2026-11-11 is a copy of the PC skill's templates/threejs_film and tools; the PC is the master. Playwright and Chromium are pre-installed in the cloud; do not install them.)

## Storyboard (three.js)
Run from /home/user/skill/episodes/roller-coaster:
- `python3 plan/gen_film.py` writes film.json (all look values are here: SKY_DAY, SKY_NIGHT, "ep_grade", "ep_detail").
- `python3 ../../tools/film_plan.py check film.json` runs the plan gates and bakes out/plan (9 camera/framing gates still FAIL: camera re-plan is not done).
- `node ../../templates/threejs_film/render.mjs film.json --frames 90,444,870` renders stills to out/stills/f_#####.png (about 2 s each).
- `python3 plan/match_sheets.py v5` renders the 46 key frames and builds preview/match_v5_part1-5.jpg (his frame left, ours right). It reads Rick's video from the PC skill folder staged at /mnt/user-data/uploads/Downloads/Ricks Clips Animation Skill/references/video/ (stage it with device_stage_files) and caches frames in REF_CACHE.
- `sets/ep_kit.js` is the episode layer over the untouched set files. New on 2026-11-11: RICK GRADE (film.json ep_grade: fog/haze, greens, dirt, night desaturation, sky dome) and SURFACE DETAIL (film.json ep_detail: procedural grain, plank seams, nails, bark, grass, pebbles by material label). Backups from before: work_2026-11-11/ep_kit.before_grade.js, gen_film.before_grade.py.
- Latest sheets: preview/match_v4_part1-5.jpg.

## Blender look (runs on the PC, GPU, seconds per frame)
- Script: look/look_rc.py (same file on the PC at episodes\roller-coaster\look\look_rc.py). Painted banner images: look/banners/.
- Usage: `blender --background --factory-startup --python look_rc.py -- <place> <tag> <res %> <samples> <frames csv> [options]` -> out\look\<tag>\<place>\f_#####.png + result.json.
  Places: road, midway, station_night, station_day, park, field. Options: style=real (BlenderKit car and trees, natural grass), seat_z2= glass_refl= (driver in car), spot= nt=r,g,b bulb= (night light), sky_light= exposure= (day brightness), held=<who>:<x>,<y>,<r px>:<hex> (3D balloon in front of a 2D held one), brick= clump= trees=alder banner=font.
- Settings that gave the frames CB saw: road `road rN 75 48 1260,1311 style=real seat_z2=-.12 glass_refl=.12`; night `station_night nN 75 48 444 spot=90 nt=.2,.25,.46 bulb=40`; midway `midway mN 75 48 870 sky_light=.5 exposure=-.1 held=girl:680,920,36:e3242b`.
- On the PC start it from the Blender connector with subprocess.Popen on a .bat (pattern: out\run_r3.bat, writes out\LOOK_WAITING.txt while it runs). One Blender job at a time; check other episodes' out\RENDER_RUNNING.txt / *WAIT*.txt first. After changing look_rc.py in project files wait 10 s, then device_commit_files to the PC.
- The lock (out/lock) on the PC is from BEFORE the grade and detail pass. The Blender look does not read ep_grade/ep_detail; it has its own materials. Re-export the lock only if set geometry changes.
- BlenderKit models on the PC in library\blenderkit: studebaker_1953, pine_siberian_a3, alder_tall, alder_medium, toon_tree_bushy, toon_tree_wide, toon_tree_spreading, spruce_7m, hot_rod_cenek (not placed yet), maple_trees and grass_small_patch (not used).
- Blender test frames copied here: work_2026-11-11/blender_frames (r7, r9 road; n4, n7 night; m2, m5 midway). m6 (midway with the 3D balloon and mesh colours) is rendered on the PC at out\look\m6\midway\f_00870.png and has NOT been looked at yet.
- Pair builder: work_2026-11-11/post/post_pairs logic is in look/post_pairs.py (grade(), caption()); Rick stills rick_14.8/29.0/42.0/43.7.png in work_2026-11-11/post. Since CB's rule of 10:00Z do NOT apply grade() (no added contrast or dark corners).

## What CB decided on 2026-11-11 (all in CB_RULES.md section 3 unless noted)
1. Toon/paint Blender finish rejected. Real BlenderKit models, detailed landscape, natural colour: "yes thats looks much better".
2. Workflow: the old Stage 1 / Stage 2 workflow stays for this film; the simple-stand-in workflow is tested on a later episode.
3. Light and brightness are finished in the coded storyboard; Blender only adds materials, textures and effects and keeps the coded look. No dark spotlight nights, no added contrast.
4. Night: light on platform and character; background trees and field stay dark.
5. Banner lettering must look hand-painted and part of the cloth (done: look/banners).
6. Props near the character need a real material; "you need to make a real balloon" (held props are 2D cards today).
7. Storyboard must carry Rick's grade, saturation and haze, plus more surface detail (done in v4, CB has not answered yet). NOT yet in CB_RULES.md or SKILL.md.

## Open work, in order
1. CB's verdict on match_v4 sheets (colour, haze, detail).
2. Storyboard content: night field dirt path and grass tufts, leafy trees instead of ball trees, UPSIDE-DOWNER lettering on the cart, fire-and-smoke explosion, held props (balloon) as 3D objects that follow the hand.
3. Blender: look at m6; midway stalls/flags colours (mesh_colours step), stump too dark at night, night banner letters small and grainy, road: orange bank from the land's vertex colours (done in code, r10 rendered on PC, not looked at), camera on his spot.
4. Camera re-plan (fewer stops, long slow moves, low and high angles), one joined park, motion library, full Blender look for all places, final render. Rick's audio is the voice track.
5. Write rule 7 into CB_RULES.md and SKILL.md (back up first, refresh the installed skill), after CB's verdict.
This thread can no longer attach files (24 of 24 used); pictures must be shown in the new thread.


---
## FILE: cloud_rules/episode_lessons/wild-office/CINEMATIC_RULES_2026-11-10.md

RULES = '''### Cinematic rules (CB 2026-11-10 on the finished baboon film: "our is less cinematic", then "apply all to knowledge. but the camera movements really depends on the scene and situation but we should make it more cinematic like his")
**Why.** The baboon film passed every gate and still read less cinematic than Rick's. Measured against five of his films (data and script: `references/remeasure/compare_2026-11-10/`), brightness, saturation and the camera gates matched, but the world never changed: two places and one noon light for 77 s, a face on 89 % of the frames, a middle-sized character in front of the same backdrop, a camera that hopped between 39 stations, no haze, a weak vignette, neutral shadows and plain ground. Several of these were already rules (moods, an analogy gets its own place, MAIN LOOK vignette 0.67 and blue shadows) that nothing enforced. The seven rules below are ranked by effect. Rules 1-3 are decided before anything is built; rules 4-7 are the look pass.
1. **Places and light.** A film of 55 s or more uses 5-8 places and 2-3 kinds of light (his Railroads about 8 places, Roller Coasters 7, Drivers and Pink Prison 5; noon, low sun, dusk, night). A story that happens in one place still gets more views of it as places of their own: from the air, inside the vehicle, under the machine, the same set at dusk or at night. The light changes at the turn of the story. An analogy, a cutaway or a time jump is a small 3D place with its own light, never a flat drawn card. Decided at the pitch and in the script: the beat list names place and light for every beat. Plan gates: places >= 4, most used light <= 75 % of the film.
2. **Scale.** A third to a half of the film is led by the world or the story object: a wall that towers, the machine, the vehicle, rails to the horizon, a view from the air, with the character tiny or absent. Then go very close. The middle size is the dull one (medium about 20 % of the time; the baboon film had 33). Behind a character stands something big and close, not open sky. At least three towering shots per film. Plan gates: frames with a face 45-68 %, world-led frames 25-40 %, medium <= 28 %.
3. **Camera flow, led by the scene.** CB: the camera depends on the scene and the situation, so these are bands, not laws, and their gates warn before they fail. The camera still rests on faces and on the named nouns, but it must not hop from station to station. Aim for 3 rests per 10 s, not 4-5. Wherever the scene has something to follow (a train, a walker, a thrown or falling thing, a line of rails, a rising structure), ONE move flows with it for 3-7 s: an explicit `travel` of 4-6 s on the landing station, or a chain of `hold: 0` stations. Push in slowly on about 45 % of the frames. A calm talk scene may stay on short moves (his Pink Prison: 4.1 rests per 10 s, long travels 2.2 s); a travel or action scene must flow (his Railroads and Roller Coasters: 2.5-2.7 rests, long travels 4.7 s). Gates: plan rests 2.2-4.5 per 10 s and a longest travel of 3-7 s; picture rests 2.2-3.8 and travel p90 2.1-6.3 s. A cinematic gate may stay on WARN only with the scene's reason written in CAMERA_NOTE.md. Scene by scene: CINEMATOGRAPHY.md section 6.
4. **Low sun, real shadows, a light that changes.** Outdoors the sun stands low (25-40 degrees), from the side or three-quarter back, so characters and structures throw long hard shadows on the ground and on walls; the sun disc and its glare are in frame in two or three shots; shadows are blue (b* -4 to -12). Every `moods` entry of film.json is rendered in Blender as a real light or grade key (in three.js it is only a placeholder wash): a mood that is not in the final picture does not count. One stretch of the film goes dark (night, deep shade, an interior with one window).
5. **Air and sky.** The sky is pale at the horizon and deeper above, with soft painted clouds (not small popcorn puffs); everything far is lifted by haze (haze lift 6-14); outdoors the sky is brighter than the ground.
6. **Grade.** Vignette 0.65-0.75 measured on the picture (the baboon film's 0.87 was too weak), big surfaces calm (lit C* 20-30) with one loud accent, deep blacks.
7. **Detail where the lens is.** Dense ground cover near the camera (ballast, pebbles, grass blades), grain on the big planes, gloss and a bright edge on rails, metal and glass (glints 1-3 % of the frame), and a sharp picture outdoors: depth comes from haze and light, blur only behind close-ups.

**Checks.** Plan (stage 5): the cinematic gates inside `film_plan.py check`. Look frames (stage 9) and final (stage 10): `python tools/measure/cine_look.py <folder of frames | final.mp4> [--interior]`, bands in `references/measure/gates_cine.json`, 0 FAIL. A FAIL there is a value outside all five of his films. __BABOON_LINE__
The characters stay as locked. Stronger cast shadows and the scene's light tint on the cards belong to rule 4 and do not change the puppets.

'''
## 6. Camera flow in every scene (CB 2026-11-10)

CB after the baboon film: "the camera movements really depends on the scene and situation but we should make it more cinematic like his". So the scene picks the move, and the numbers are bands that warn, not laws. What was measured (same instrument, `references/remeasure/compare_2026-11-10/`):

| Film | Rests per 10 s | Long travels (p90), s | Frames pushing in | What the scenes are |
|---|---|---|---|---|
| Our baboon film | 4.1 | 2.0 | 32 % | one junction, talk and lever pulls |
| Railroads | 2.5 | 4.6 | 47 % | travel along a line, canyon, bridge |
| Roller Coasters | 2.7 | 4.7 | 51 % | rides, loops, fly-overs |
| Storm Oil | 2.0 | 3.5 | 42 % | ship, sea, storm |
| Drivers | 3.5 | 2.4 | 21 % | car interiors, locked dash-cam views |
| Pink Prison | 4.1 | 2.2 | 31 % | rooms, talk |

His talk films sit where ours sat; his travel films flow twice as long. Our film had trains, a trolley and a walk in it and still hopped, so it read as a slideshow of stations.

| The scene | The camera |
|---|---|
| Talk, a reaction, a joke on a face | Rest on the face with a slow push; short hops of 1-2 s between faces. |
| Something travels (train, cart, walker, letter, ball) | One move rides or follows it for 3-7 s and lands on a face or on the noun. No rest in the middle. |
| A place is introduced | Start on a detail and rise or pull back until the place towers over the character (or the reverse). The world leads the frame. |
| A mechanism is explained | Follow the force through the machine in one move (hand, lever, rod, signal). |
| Time passes | A dissolve with a double exposure, or the light changes in the shot. Not a flat card. |
| A big thing arrives | Low and close, the thing rises over the lens; the character is small at the bottom. |
| The payoff | Very close after a wide, or the object comes to the lens. |

In film.json: a flowing move is an explicit `travel` of 4-6 s on the landing station, or a chain of `hold: 0` stations with `via` points; `follow` trucks with a walker. Count the stations before writing them: about 3 rests per 10 s. Gates: plan rests 2.2-4.5 per 10 s and a longest travel of 3-7 s (`film_plan.py`); picture rests 2.2-3.8 and travel p90 2.1-6.3 s (`check_film.py`). A value outside the band is kept only with the scene's reason in CAMERA_NOTE.md.
'''

A = "agents/camera-director.md"
rep(A, "(37 gates, about 1 s, so run it after every change)", "(about 42 gates, about 1 s, so run it after every change)")


---
## FILE: cloud_rules/look/TEXTURE_3D_2026-11-08.md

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
## FILE: cloud_rules/motion/STUDIO_MOTION.md

# STUDIO MOTION: the animation style guide (draft v1, 2026-11-11, waiting for CB's OK)

Why: CB asked what we can take from the "12 principles / studio animation" text, then sent five rules measured on a Rick film. This guide turns both into numbers that the kit plays and a check that measures them. Proof clip: `studio-motion/press_old_vs_studio_v1.mp4` (old library press left, new right, with sound). Curve: `studio-motion/strike_curve.png`.
Rick wins where the studio text and Rick disagree (CB Rule No. 1). Everything is in frames at 30 fps.

## 1. CB's five Rick rules, checked on Rick's own films

| Rule | What I measured | Verdict |
|---|---|---|
| 1. A new pose on every frame, no motion blur | "Town Built Around a Button": 0.3 % of 1966 frames repeat the one before; "Railroads": 0.4 % of 1800. No twos. | Holds. Our kit draws library moves on twos (every 2nd frame repeats): fix in the kit. |
| 2. Snap: 60-70 % of a move in the first 4-5 frames, then a slow settle | His button press, body tracked frame by frame: 5 % after f1, 16 % f2, 31 % f3, 48 % f4, **66 % f5**, 79 % f6, 88 % f7, then a slow settle to 100 % by about f16. The head is faster (79 % at f5) and overshoots about 8 % before settling. | Holds. Note it is not a pure ease-out: it builds speed for 2 frames first. |
| 3. Dead still when a character stops | After the press settles he moves 0.1-0.3 px per frame for 20+ frames, and that is the camera creeping. No breathing, no sway. | Holds. Clashes with tonight's "holds keep breathing" line (section 6). |
| 4. Faces change as a step | Breath-hold face to squeezed eyes in one frame (f1194 to f1195); one eye opens in one frame (about f1234). | Holds. Clashes with the kit's 8-frame face blend (`face_frames: 8`). |
| 5. Cut on the word | Not measured here (no word timings for his films on the PC). His press lands 0-2 f before the caption "presses" appears. Our baboon film already passes the new gate (every cut within 2 f of a word). | Taken as CB gave it. |

## 2. The 12 principles against our flat puppets in 3D sets (honest)

| Principle | We already have | Weak or missing | What changes |
|---|---|---|---|
| Squash and stretch | Head wobble pop rule | Cards may never squash (CB lock). Props never squash either. | Squash goes on PROPS and effects only (button cap, bell, ball, dust), volume kept, 10-12 f damped. The head pop stays the only "squash" on a character. |
| Anticipation | A few library moves wind up (button A, hammer) | No system; the kit's pose change goes straight A to B | Every strike gets a counter-move: 25-35 % of the strike distance, the opposite way, 6 f, then a 4-10 f hold. (Rick: 13 px back over 6 f before a 40 px press.) |
| Timing and spacing | Word-anchored beats, 7 f tween | One timing for everything; library moves on twos; reaches in slow ease-in-out (button A takes 1.6 s to reach) | `snap` curve for every pose change, holds as long as the story needs, all on ones. |
| Follow-through and overlap | Nothing | Head, hands and props arrive on the same frame as the body | Head leads a NOTICE by 1 f, lags a STRIKE by 1 f and rebounds 5-10 %; held props and hanging things settle 6-10 f after the hand stops. The body itself never overshoots (Rick). |
| Strong poses and silhouettes | Lean in library poses, four locked views | Kit hand poses are often symmetric front poses | Every key pose: lean 8-15 deg toward the action, arms off the body, side or 3/4 view for actions. Check: the pose reads as a black silhouette. |
| Arcs | Arms are curves | Hand paths are straight lines between poses | Hands travel on an `arc()` with 15-25 % bend. |
| Character acting (think before acting) | Calm face, change on the word, blinks | No NOTICE beat; eyes do not look before the body moves | Every action starts with NOTICE: face step + head turns to the thing, then a read hold, then the move. |
| Exaggeration | Meme faces, funny library styles | Timing is never exaggerated | Longer holds before the strike, shorter strikes, bigger leans. |
| Slow in and slow out | Ease-out tween | Everything eased the same; nothing fast; library uses symmetric ease-in-out | Strikes `snap`; ease-in-out only for camera travels and slow drifts. Never linear. |
| Staging and camera | Strong (measured camera rules, station rests, push-ins) | Camera does not react to hits | 3-4 f camera kick on big hits (amp 6-10 px), push-in on the hand for key actions (already a rule). |
| Secondary action | Micro motion rule for the WORLD (wind, hit reactions) | Characters have none during a move | Secondary moves happen DURING and right after a move (hand settles, hat shakes, prop swings); never in a held pose. |
| Appeal and consistency | Locked cast, persona per character | No shared timing across films | This guide's numbers are the house timing for every film. |

## 3. The action sequence (every meaningful action)

NOTICE, READ, ANTICIPATE, HOLD, STRIKE, IMPACT, REACT, SETTLE, DEAD STILL. Frames below are the defaults; the band is what is allowed.

| Beat | Frames | What moves | Curve |
|---|---|---|---|
| Notice | 4-5 f snap + 6-8 f settle | Face STEP, head turns to the thing first, body follows 1 f later | snap |
| Read hold | 8-18 f | Nothing. One blink allowed (4 f: half, shut, shut, half) | still |
| Anticipate | 6 f snap + settle | Opposite way, 25-35 % of the strike distance; face STEP (squeeze, breath hold) | snap |
| Hold | 4-10 f (longer = funnier) | Nothing | still |
| Strike | 7 f, 70 % in 5 f, on an arc | Hand or body to the target; head lags 1 f | snap |
| Impact | contact frame + 3 f | Body dips 6-10 px and back; prop squashes; light STEPS on with a glow flash that fades over 20 f; 5-7 sparks fall; camera kick 3-4 f; SFX on the contact frame | steps + damped |
| React | on the word, 0-3 f before it | Face STEP + head pop (6 %, settles in 6 f); a small lean | snap |
| Settle | 8-12 f | Parts rebound 5-10 % and come to rest; body never overshoots | snap tail |
| Dead still | until the next beat | Nothing moves on the character. The camera may creep. | still |

## 4. Curves (code: `templates/pieces/motion_core.mjs`)

- `snap(f)`: body moves. Builds speed 2 f, 70 % on f5, settles over 10 f. Matches Rick's body within 4 % on frames 1-10 (graph); after that his press dips, which the IMPACT beat adds.
- `snap(f, {hit: 6, share: .95, settle: 8, os: .08})`: head, hands, hair, held props (Rick's head curve, with its rebound).
- `step()`: faces, eyes, mouth shapes, lamps, button states, view changes. Zero in-between frames.
- `arc(a, b, u, bend)`: hand and head paths.
- `squash()`: props and effects only. `kick()`: camera on a hit. `pop()`: head wobble on a face change. `blink()`: Rick's 4-frame blink.
- Ease in-out: camera travels and slow drifts only. Linear: never.

## 5. Per move (numbers for the library and the kit)

- **Walk**: steps 12 f (normal), 17 f (strut), 7 f (nervous); planted feet, the body bobs once per step; starting and stopping a walk is a snap with a settle. Rick has no running figure in his corpus, so runs are ours: 3-6 f per step.
- **Run**: 3-6 f per step, lean 10-20 deg, a 2 f anticipation crouch before the first step, a 6-10 f skid settle at the stop.
- **Head turn**: the view change is a STEP (front to side in one frame, the locked rule), framed by a 4 f head snap and a 1 f head-pop; eyes look first: pupils lead the turn by 2-3 f (the face kit can slide pupils; the rig hook for it is still to build).
- **Hand gesture** (point, wave, shrug): anticipation 4 f the other way, gesture 5 f snap on an arc, hold 12+ f dead still, release 6 f.
- **Eyes**: the eyes move first, then the head, then the body (each 1-3 f apart). Blinks 4 f, every 0.5-2.3 s, never mid-line, one on every big face change.
- **Comedy reactions** (take): see it, freeze 6-10 f, face STEP to the big face with a 6 % head pop, the body jolts back in 3-4 f (snap), hold 18-30 f dead still. A double take = look away 8 f, snap back.
- **Camera**: unchanged CB rules (one slow continuous move per beat, push-in on key actions); add a 3-4 f kick on hits and keep the camera moving through character holds so the frame is never frozen.
- **Transitions**: the change starts on the word (gate: within 2 f). Rick often uses a quick 6-13 f blend there instead of a hard cut (seen in the button film, frames 478-485; see rick-reference-lessons); form or object match and zoom into an object stay as the rules say.

- **Smears and speed lines** (CB 2026-11-11, decided in the studio crew thread): characters never get motion blur. The fastest moves (a strike over about 40 px per frame, a whip turn) get one or two smear frames in the middle of the strike, never on the contact frame; speed lines are allowed but thin and premium, 2-4 f, fading.

## 6. Clashes for CB to decide

1. DECIDED by CB 2026-11-11 18:13Z: "Dead still, like Rick". **Dead still vs tonight's "holds keep breathing and blinks" + "secondary motion on hair, cloth and held props".** Rick is dead still once he stops (measured). Recommendation: characters are dead still in holds (blinks allowed, they are steps); hair, cloth and props move only during a move and its settle; WIND and hit reactions stay on the world (grass, banners, lanterns), which is what the micro-motion rule asks.
2. **Faces as a step vs the kit's 8-frame face blend.** Recommendation: step (CB's rule 4, measured).
3. **Head wobble pop** stays (CB asked for it); it is the only size change a character ever gets.

## 7. What is wired in and what is not yet

- `templates/pieces/motion_core.mjs`: the curves above (snap, tr, dip, ring).
- `templates/motion_styles/moves/act_button_studio.mjs`: the new press, plus the old press as the kit plays it; `compare.mjs` renders old vs new with a spacing graph.
- `templates/motion_styles/rig.mjs`: two small hooks (a face given as parts; head pop). Old moves draw exactly as before.
- `tools/motion_gate/check_motion_ep.mjs` (copied into the film's moves/tools/): plays every move frame by frame. Library today: 195 styles, 481 moves: 40 on-twos frames, 60 linear runs, 103 creeping holds, 126 slow starts, 138 stops with no settle. The new press: 0 twos, 0 linear.
- `templates/threejs_film/film.js`: `"tween": {"ease": "snap", "frames": 15, "face_frames": 0, "ones": true}` (all opt-in, so running episodes do not change).
- `tools/film_plan.py`: new motion gates (cuts on the word, face in-betweens, tween curve, moves on ones, idle sway).
- Not done yet: re-timing the 195 library moves to the sequence (the check lists them; do the most used ones first: walk, idle, react, push, hammer, point); a NOTICE helper that the plan tool adds before every act; Blender look pass unchanged (it plays the same baked cards).


---
## FILE: cloud_rules/motion/long_cloth/README.md

# Long cloth motion (thread "Rework character motion for long cloth", 2026-11-12)

CB: "we need to work on the character motion again since we add long cloth to it".

Problem: the motion library (templates/motion_styles) and the film bridge (threejs_film/puppets.mjs moveDraw) draw their own legs with S.noLegs,
so char2d never saw the legs and a long cloth (S.skirt, 233 of the 500 outfits) stayed a stiff standing tube in every move: through stools and the
floor when sitting, kneeling, crawling or lying, no swing in walks, leaning with the body in runs. Capes (S.behind) stuck up in the air on a crawl.

Fix (kit_patch/, NOT on the PC yet, waits for CB's OK on the clip):
- motion_styles/cloth_live.mjs (new): applyLive(S, legsW, toLocal, rot, G, lag, ox) passes the rig's legs to char2d in body coords (S.legsLive),
  world-down (S.clothG), the floor (S.clothFloor), leg length (S.legLen) and a follow-through offset (S.clothLag). clothLag(poseAt, t, ch) is stateless:
  a damped spring over the last 14 frames of hip motion, so cloth trails, settles in about 8-12 frames and is dead still in holds.
- vector2d_characters/code/char2d.mjs: only active with S.noLegs + S.legsLive. Three cases:
  upright = the approved A-line, hem corners make room for the feet, edge curves pass just outside a lifted knee, hangs to gravity, never below the floor;
  every thigh bent past 55 deg (sit, tuck) or hips low in front view (kneel) = the approved lap drapes fed with the rig's knees;
  hips low in side view (kneel, crouch) or body tipped 35 deg+ (crawl, fall, lie) = the cloth wraps the legs (hull), sags, is cut at the floor.
  Capes: skew with the lag and gravity, lie along the back when face down, clipped at the floor.
  Static characters are pixel-identical: tools/idt.mjs compared 1,728 drawings (72 outfits x 2 sizes x 4 views x stand/chair/kneel) against the old file, 0 different.
- motion_styles/rig_cast.mjs: calls applyLive before drawCharacter; accepts P._lag.
- threejs_film/puppets.mjs (moveOf + moveDraw), film.js (loads motion/cloth_live.mjs), render.mjs (copies it into the cache).
Rick check: in "How One Cart Stopped an Entire Army" his robes are simple shapes that barely flutter, so the follow-through is kept small.
Open: lap drape on crossed legs (sit/C front) is a wide wedge; horse riding and ladder not tuned; 3/4 and back views only as far as the library has them.
Tools: tools/sheet.mjs (stills grid), tools/clip.mjs (before | after clip; needs a kit_before copy with the old char2d + rig_cast).
