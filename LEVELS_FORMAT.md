# "LEVELS OF X" SHORTS: the pirate cannonball pattern (CB 2026-12-21, "Buat skill seperti ini")

Measured from the reference "Levels of Pirate Cannonballs" (Ricks Clips style, 720x1280, 63.6 s), from stills and the burned-in word captions only (the sound was not heard).
Use it for any escalation story: weapons, armour, locks, rescue tools, medicines, building materials, anything that got better because the other side got better.

## What the reference does
- ONE CAMERA, NO CUTS (measured moves and the six no-cut transitions: `references/camera_moves/RICK_CAMERA_PIRATE.md`). A scene-change scan found no hard cut in 63.6 s. Every change of place is a camera move: along the deck, over the rail to the other ship, up to the sky, into a cannon barrel, across the sea to the fort.
- SIX LEVELS IN ~60 s, SIDES TAKE TURNS. Each level is one new thing, fired by one side, answered by the other side's next level.
- ABOUT 170 WORDS. Word captions, one word at a time, white bold with a black outline, about 70 % down the frame (the kit default).
- LIGHT TELLS THE TIME OF THE STORY. Day for levels 1-3, sunset for the fire level (4), day again for the modern level (6).

| Time (s) | Beat | Who fires | What the viewer sees | Set kit (sets/pirate.js) |
|---|---|---|---|---|
| 0-4.5 | HOOK: a twist on the obvious ("you'd be LUCKY to be hit by a plain cannonball") | - | navy deck, crew beside a cannon, flag, pirate ship across the water | `navy_deck`, cast on deck |
| 4.5-12 | Level 1: round shot | navy | ball through the hull, a storm of splinters through the crew | shot `ammo: round, hit: splinters` |
| 12-18 | Level 2: langrage ("a fancy word for garbage") | pirates | close on labelled barrels LANGRAGE / GARBAGE, junk spraying out | `labels.barrel_a/b`, shot `ammo: langrage` |
| 18-37 | Level 3: hot shot (the longest level: the process is the gag) | navy | brick furnace HOT SHOT, balls glowing red, tongs, a wet plug, ball buried in the hull, minutes later the ship glows from inside "like a giant lantern" | fort furnace, shot `ammo: hot, hit: lantern` |
| 37-48 | Level 4: carcass (sunset) | pirates | crate CARCASS / KEEP FROM FLAME, a ball spitting fire all the way over, navy ship a torch | `labels.crate_a`, shot `ammo: carcass, hit: fire`, place time senja |
| 48-53 | Level 5: iron ships | - | ironclad, balls bounce off | `world.ironclad`, shot `hit: bounce` |
| 53-63.6 | Level 6: the Rodman gun, 1000 lb ball | navy (fort) | fort with flag, tripod crane lifts the ball, the shot, a huge orange blast and black smoke, pirates bobbing in barrels | `crane` keys, shot `gun: fort_gun, ammo: heavy, hit: boom` |

## Writing a levels script
1. Hook (1-2 sentences): the twist that makes the obvious sound safe.
2. Each level: NAME it (a word the viewer can read on a crate, barrel or sign), one sentence on HOW it works (the process is the gag), one sentence on what it DOES (the payoff picture).
3. Answer with the other side: "Not to be outdone ...", "But the Navy had a nastier idea ...".
4. The last level is the biggest picture of the film (the signature shot) and ends on the sound of it.

## film.json (one stretch, as an example of the keys; times are word anchors as everywhere in the kit)
```json
"places": {
  "deck_day":   { "set": "pirate", "time": "siang", "labels": { "barrel_a": "LANGRAGE", "barrel_b": "GARBAGE" },
                  "shots": [ { "at": ["cannonball", 1], "gun": "navy_gun_P3", "to": "pirate_hull", "ammo": "round", "hit": "splinters", "cam": "ride" } ] },
  "deck_sunset":{ "set": "pirate", "time": "senja", "labels": { "crate_a": "CARCASS|KEEP FROM FLAME" },
                  "shots": [ { "at": ["carcass", 2, -6], "gun": "pirate_gun_P3", "to": "navy_deck", "ammo": "carcass", "hit": "fire", "flight": 1.6 } ] },
  "iron":       { "set": "pirate", "world": { "ironclad": [4, 62, 180], "pirate": false },
                  "shots": [ { "at": ["bounced", 1, -10], "gun": "navy_gun_P3", "to": "ironclad_hull", "hit": "bounce" } ] },
  "fort":       { "set": "pirate", "crane": [[["weighing", 1], 0.6], [["1000", 1], 3.6]],
                  "shots": [ { "at": ["punch", 1], "gun": "fort_gun", "to": [4, 60, 1.6], "ammo": "heavy", "hit": "boom", "size": 1.3 } ] }
},
"cast": { "red": { "puppet": "cast:pirate_red", "height": 1.7 }, "officer": { "puppet": "cast:navy_officer", "height": 1.7 } }
```
Cast on a deck stands at deck height: navy and pirate decks are z 2.6, the ironclad 1.6, the fort floor 2.2 (anchors `navy_deck`, `pirate_deck`, `fort_floor`).
Sound: a cannon boom on every muzzle flash, wood crack on splinters, splash, fire crackle bed while a ship burns, a deep boom plus debris rain for `boom`.

## Not built yet (draw with the kit when a story needs them)
The gunpowder bag with a face (a hero object character), tongs as a held 3D prop, pirates floating in barrels, the view from inside the barrel. They are one-off story props; the kit's held3d and cast-card routes cover them.
