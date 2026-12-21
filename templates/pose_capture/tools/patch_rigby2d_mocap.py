"""Applies the two pose-manusia fixes to Rigby2D's core/mocap.js (MIT OR Apache-2.0):
1. pelvis drop comes back up at most `dropRise` leg lengths per second (no hip pop at toe-off);
2. a planted foot's pin fades in and out over `pinRamp` seconds (no knee snap at each step).
python3 -I tools/patch_rigby2d_mocap.py vendor/rigby2d-core/mocap.js"""
import sys
p = sys.argv[1]; s = open(p).read()
if 'pose-manusia patch' in s: sys.exit('already patched')
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
rep("""  const bends = { l: 0, r: 0 };
  const pose = new Pose(target);""", """  const bends = { l: 0, r: 0 };
  // pose-manusia patch: the pelvis drop may grow at once but comes back up at most `dropRise` leg
  // lengths per second, so the hips don't pop up when a stretched back foot lets go of the ground.
  const dropRise = options.dropRise ?? 1;
  let lastDrop = 0;
  const pinW = { l: 0, r: 0 };
  const pose = new Pose(target);""")
rep("""          want[1] -= drop;""", """          drop = Math.max(drop, lastDrop - (dropRise * rigLeg) / fps);
          lastDrop = drop;
          want[1] -= drop;""")
rep("""          const shin = parts[`shin_${side}`];
          if (contacts[side][f]) {""", """          const shin = parts[`shin_${side}`];
          // pose-manusia patch: the pin fades in and out over `pinRamp` seconds instead of
          // switching on and off in one frame (that snapped the knee at every step).
          const ramp = Math.max(1, Math.round((options.pinRamp ?? 0.2) * fps));
          pinW[side] = contacts[side][f] ? Math.min(1, pinW[side] + 1 / ramp) : Math.max(0, pinW[side] - 1 / ramp);
          if (pinW[side] > 0) {""")
rep("""            if (solved) {
              world = solved[0];
              wantDir.set(shin, solved[1]);
            }""", """            if (solved) {
              const w = pinW[side] * pinW[side] * (3 - 2 * pinW[side]);
              const mix = (from, to) => from + w * wrap(to - from);
              world = mix(world, solved[0]);
              wantDir.set(shin, mix(wantDir.get(shin), solved[1]));
            }""")
open(p, 'w').write(s); print('patched', p)
