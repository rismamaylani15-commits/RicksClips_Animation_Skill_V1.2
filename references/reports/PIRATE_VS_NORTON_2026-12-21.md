# Levels of Pirate Cannonballs vs Norton (2026-12-21)

CB uploaded the Pirate film and asked for its camera, story build and character motion. Measured with `tools/measure/cam_track.py` on both videos; watched at 1 fps (whole film) and 5 fps (7-12 s, 39-44 s). No frames are kept here (references are private).

## Camera (cam_track, px per frame at 720 px wide)
| Measure | Pirate | Norton | Gap |
|---|---|---|---|
| moving, % of frames | 82.7 | 54.7 | Norton drifts where Pirate flies |
| drift, % | 11.9 | 37.4 | |
| hold, % | 5.5 | 7.9 | |
| speed median | 8.77 | 2.20 | 4x slower |
| speed p90 | 27.7 | 8.3 | 3.3x slower |
| move peak median | 22.7 | 12.4 | moves half as big |
| moves per 10 s | 10.9 | 6.7 | |
| attack / release, frames | 6 / 8 | 5 / 6 | similar |
| quiet zoom that pushes in, % | 77.5 | 26.9 | Pirate pushes in on every quiet hold |
| hand-held residual, px | 0.72 | 0.13 | Pirate's camera breathes |
| hard cuts (scene > 0.2) | 3 (2.2, 18.0, 59.8 s) | about 19 | Pirate flies between pictures instead of cutting |

## Story build (what is on screen, second by second)
- A new picture about every second, and each one is the word being said: "cannonball" = a cannonball flying at the lens, "smash" = the hull bursting, "langrage" = a barrel labelled LANGRAGE, "garbage" = a barrel labelled GARBAGE, "hot shot" = a furnace with its sign, "glowed" = inside the furnace, "soaking" = inside the powder bag, "1000 lbs" = the ball hanging on a tripod scale.
- Objects lead, people react. The thing named fills the frame (barrel, ball, cannon barrel, powder bag with eyes), often 0.3-1 m from the lens; people stand behind it or hold it.
- Impossible views: inside the furnace, inside the powder bag, down the cannon barrel, under the water line.
- Levels structure: name of the level on a label, what it does, a quick demo, the enemy's reaction, next level. A time change (day to sunset) between levels instead of a cut.
- Wides are rare and short (ship on the sea, island) and always carry an action (a shot fired, a fire burning).

## Character motion
- Nobody stands and talks. In every frame someone does a job: shovels, carries tongs, pours tar, ducks, runs, flinches away from splinters.
- Groups of 3-5 react together, each a little different (duck, cover face, run).
- Big faces close to the lens at the punch words (smirk with the carcass ball), body pushed toward the lens.
- Props in the hands always: tongs with a red-hot ball, a pot of tar, a ball held up to the camera.

## What to change for Norton-style films (targets for the camera plan)
1. Camera: speed median 6-10 px/f, p90 20-30, moving share 70-85 %, every quiet hold a push-in, slight hand-held breathing (0.5-0.8 px).
2. Cut only 2-4 times per minute; between pictures the camera flies, wipes past a foreground object or changes the sky.
3. One named thing per second of voice, shown big and close; labels on props that say the word.
4. Every character in frame is doing a job with a prop or reacting; no idle stand facing the lens.

## Look: colour and texture (CB 2026-12-21: "Dari tekstur kayu dan lain lain. Warna color full")
Measured on one frame every 2 s of each film (HSV and colourfulness at 360 px wide).
| Measure | Pirate | Norton |
|---|---|---|
| brightness (V median) | 0.67 | 0.38 |
| saturation median | 0.51 | 0.38 |
| colourfulness (Hasler-Suesstrunk style) | 85 | 50 |
| edge density | 0.10 | 0.14 |

- Pirate's wood is painted, not photographed: a clean warm tan base, a soft light-to-dark gradient across each plank, plank seams and a few knots drawn as thin dark lines, no grain noise, no grime. Barrels: smooth tan staves, dark-blue iron hoops, a gold label plate with the word. Brick: clean orange-red with pale mortar lines.
- Skies are saturated blue with white cartoon clouds; the sea is turquoise; shadows are soft and coloured, never black; no grey haze.
- Norton uses the Material Maker photo materials (grain, dirt, roughness noise), lit darker: the picture reads brown-grey and busy.
- Targets: brightness about 0.65, saturation about 0.5, colourfulness 75+, edge density 0.09-0.12 (cleaner surfaces, detail in shapes and props, not in noise).
