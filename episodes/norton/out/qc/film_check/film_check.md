# Film check: norton_final.mp4

19 gates: 12 pass, 2 warn, 5 fail. 75.0 s.

| | Gate | Value | Target | Fix |
|-|-|-|-|-|
| PASS | camera: camera at rest (< 2 px/f), % of frames | 48.13 | >= 30 (Rick median 32) [Rick 5.65-58.02] |  |
| WARN | camera: rests per 10 s | 4.0 | 2.2-3.8, aim 3 (Rick median 3.1; Railroads 2.5, Roller Coasters 2.7) [Rick 0.87-4.74] | too few: break long travels with a resting station; too many: station hopping, merge stations and let one move flow through them |
| PASS | camera: rest length median, s | 0.83 | >= 0.6 (Rick 0.62) [Rick 0.37-1.28] |  |
| PASS | camera: travel length p90, s | 2.19 | 2.1-6.3 (Rick median 3.0; Railroads and Roller Coasters 4.7). CB 2026-11-10: the scene decides, but some moves must flow [Rick 1.73-9.52] |  |
| PASS | camera: speed median, px/f | 2.07 | about 4 (Rick 4.1) [Rick 1.55-14.11] |  |
| PASS | camera: speed p90, px/f | 7.91 | <= 25 (Rick 23) [Rick 9.80-33.84] |  |
| FAIL | camera: cuts per 10 s | 3.87 | <= 0.9, aim 0.4 [Rick 0.00-2.50] | merge takes; cut only on place or time jumps |
| PASS | camera: roll rate p99, deg/f | 0.91 | <= 1.1 (Rick 1.08) [Rick 0.26-3.02] |  |
| PASS | camera: whips per minute | 0.0 | <= 10 (Rick 5.8) [Rick 0.00-11.77] |  |
| PASS | camera: camera at rest on long words, % | 46.46 | >= 30 (Rick 33; CB: nouns land at rest) [Rick 2.38-52.87] |  |
| FAIL | camera: voice pace, words per second | 1.97 | 3.5-4.5 (Rick 3.7) [Rick 3.36-4.06] | voice too slow or too fast: regenerate at the right pace, never time-stretch |
| PASS | camera: camera dead still (< 0.3 px/f), % of frames | 8.69 | <= 21, aim 9 (Rick 9.3) [Rick 1.16-28.76] |  |
| PASS | scan: frozen spans (camera and picture still 12+ f) | 0 | 0: every long hold has a creep or something moving |  |
| PASS | scan: travels longer than 7 s | 0 | 0 (a flowing move of 3-7 s is wanted since 2026-11-10; Rick's long travels reach 4.8-9.5 s) |  |
| PASS | scan: one-frame flashes or A-B-A flickers | 0 | 0 unplanned (planned flashes and washes are fine: confirm each) |  |
| FAIL | scan: picture jumps the plan does not explain (not a planned cut, mood change, effect or kick) | 3 | 0 | at s: 62.27, 62.30, 62.33 |
| FAIL | plan: rest share: plan 76 % vs picture 48 % | 27.6 | within 12 points | the render does not follow the bake: re-bake, or the set has parallax the plan cannot see (check foreground props) |
| FAIL | plan: plan gates failing (tools/film_plan.py check) | 5 | 0 | speed median px/f; speed p90 px/f; cuts per 10 s; whole-body rests: feet height (0 = top), median; camera goes around a figure but its view never changes |
| WARN | faces: visibility.json | missing | render with the three.js kit: node render.mjs film.json --visibility | face and caption gates were skipped |

Manual, every draft: sound-off test (does each face tell the story muted?); three-point shot check (face changes on its word, key event and its sound land on their word, nothing blocks the face); judge agent score 8.5+ per storyboard panel.
