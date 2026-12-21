# RICK CAMERA, PIRATE FILM (CB 2026-12-21 "Pergerakan kamera di buat seperti ini")

Measured from "Levels of Pirate Cannonballs" (720x1280, 63.6 s): picture motion between every two frames (phase correlation on 15 patches, a pan / tilt / zoom / roll fit), plus stills at 4 fps. The sound was not used. Fire, smoke and splinters move too, so the numbers are rough, not exact.

## The numbers
| What | Pirate film | Use |
|---|---|---|
| Hard cuts | 0 in 63.6 s | one camera; every change of place is a move (below) |
| Camera still | 16 % of the time; 13 rests, median 0.5 s, longest 1.6 s | rests are short beats, the camera is almost always moving |
| Moves | 24, median 1.6 s, longest about 7 s (the slow creep on the burning ship) | |
| Whips (fast pan or tilt) | 17, about one every 3.7 s; pan up to 1.5 frame widths per second | `whip: true` stations |
| Push in / pull out | 26 % / 28 % of the time; up to about 2x per second | most moves travel toward or away from the subject, not across it |
| Roll | some roll 35 % of the time; banks on fast moves | `travel_roll`, ride shots bank by themselves |

## Six ways to change place without a cut
1. **RIDE THE BALL** (0-3 s, 6.5-8.5 s, 59.5-61 s): the gun fires, the lens swings in behind the ball and flies with it across the water to the hit, pulls back on the result, then hands back to the plan. Kit: `places.<p>.shots[].cam: "ride"` (sets/pirate.js `camOver`, film.js applies it after the planned camera). A blast pushes the lens about 11 m back.
2. **WATCH IT GO** (40-44 s): the camera stays, turns with the ball all the way to the far ship, then pushes on to it. Kit: `cam: "watch"`, then the next station pushes in.
3. **SMOKE WIPE** (19 s, 52.3 s, 59.5 s): muzzle smoke fills the lens, the next place is behind it. Kit: put a station (or a ride) right at a firing muzzle, or `transitions: [{ "kind": "steam" }]` with the place change on its middle frame.
4. **UP THE SAILS AND DOWN** (4.5-6 s): whip tilt up the masts into the sky, come down on a wide somewhere else. Kit: a `whip: true` station aimed high, a `via` point in the sky, then the wide.
5. **INTO A HOLE** (22-24 s furnace, 28-31 s cannon bore): push into the furnace mouth or the barrel until it fills the frame, open out in the next place (inside the barrel: the powder bag). Kit: a station 0.5 m from the glow, the next place starts on the same colour.
6. **FOREGROUND WIPE** (47.5-49 s): the lens tracks along a hull so close it fills the frame, the far side reveals the next thing (wood ship to iron ship). Kit: a `via` path that grazes the hull or a mast.

## Moves inside a place
- **Low foreground hero:** the camera low behind the cannon or barrel, the object huge in the near frame, the action beyond it (25-27 s, 40-44 s, 54-57 s).
- **Label push-in on its word:** CARCASS, LANGRAGE, HOT SHOT fill the frame on the word (15-19 s, 37 s).
- **Reveal tilt:** from the crate up the body to the face (37.5-39 s).
- **Slow creep for time passing:** "a few minutes later" = a 4-5 s slow push on one wide while the light changes (32.5-37 s).
- **Arc reveal:** pull back and arc round the gun to show the crane behind it (54-57 s).

## One-take example (tested without a browser)
`tools/node_render/test_meriam.mjs <out> 720 1280 0_` renders 23 s in one camera: low arc round a deck gun, RIDE to the pirate deck and the splinters, whip tilt up the sails and down to a wide, WATCH the hot shot in, creep while the hull glows, whip pan to the fort, push INTO the furnace glow, pull out low behind the Rodman gun, RIDE the 1000 lb ball to the blast, hold wide. The keys are in its `ONE` list (t, pos, aim, fov, roll; `flow` = curve through, else ease in and out and rest at the key).
