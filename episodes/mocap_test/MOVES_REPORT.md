# Mocap moves from real-person video (Pexels uploads), 2026-12-21

Pipeline: track_pose.py -> retarget.mjs (mocap_patched.mjs) -> preview.py -> to_move.mjs --once -> film (episodes/mocap_demo/film_moves.json).
Videos are not committed; only these numbers, rig animations and moves.

| Move | Clip | Tracking | Retarget | In the film | Verdict |
|---|---|---|---|---|---|
| bend (forward fold) | 66 f, 25 fps, side | pose 100 %, far knee/heel hidden | head stays on the body after PATCH 6; foot slide median/p95 l 0.5/6.8, r 0.2/2.9 rig units | m:mocap-bend/A, lean capped at 95 deg | PASS with limits |
| jump (box jump) | 2.2-6.0 s, side, two people | tracks the woman | preview lines up (skeleton cut to the same 2.2-6.0 s); r foot never planted, l p95 36 (airborne frames) | m:mocap-jump/A | PASS with limits |
| pickup | 0-6 s | head under a hood, hips cut by the frame edge | view forced side (`--view side`); arms and head wrong | not used | FAIL (footage) |
| sit-stand | 3/4 view | right side hidden 50-77 % | not tried | not used | needs a side-view clip |
| run | front view, 59 f | ok | exporter is side-only | not used | needs a side-view clip |
| turn | legs out of frame / under a dress | ankles 100 % missing | not tried | not used | FAIL (footage) |

Fixes made for this:
- PATCH 6 (mocap_patched.mjs): a clip with no upright frame has a bent rest frame. Neck, head and feet now turn from their parent part (torso, neck, shin) when the rest torso is over 30 deg from vertical. Before, the head held its standing angle and came off the bent torso. Walk clips (upright rest) are unchanged.
- retarget.mjs `--view side|front` passes the view to the solver.
- to_move.mjs --once: lean is absolute (the bend clip starts bent); the drawing is about the hip with no travel (the 800 px card cannot hold the jump's forward travel); a bent body is slid back by 1.4 x leg x sin(lean) so the head and hat stay on the card; lean capped at 95 deg because the cartoon's big head on short legs reaches the floor sooner than a person's.

Limits:
- The jump lands on a box that is not in the set: the puppet ends in the air. Put a box (or raise the act) at the landing.
- The jump's forward travel is dropped; move the act pos for it.
- Film checks (episodes/mocap_demo, film_moves.json): frame checks 0 FAIL; plan check has 5 FAIL that are film-style gates (camera pace, effects, moods) on a still test camera.
- Missing movements: raising hands and using a tool were not in the uploads. Record them with tools/mocap/RECORDING.md (side view, still camera, whole body in frame).
