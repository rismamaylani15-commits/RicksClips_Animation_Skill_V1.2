import { track, blinkAt, reachDrop } from '../rig.mjs';
const sin = Math.sin, PI = Math.PI, pos = v => Math.max(0, v);
// A ANGRY STAND (CB 2026-12-17: "Perbaiki saat karakter marah, badan bergetar dan kaki di hentakan. Cukup ekspresi marah"): feet planted, no
// stomping, no shaking. Fists down by the sides, a slow lean in toward the target that holds; the face does the work.
function stomp(t, ch) {
  const lean = track([[0, 0], [.5, 1, 'out'], [5, 1]], t);
  const P = { view: 'front', dir: 1, x: 0, rot: 0, feet: [{ x: -36 }, { x: 34 }],
    hands: [{ f: .45, d: .52, bow: .7 }, { f: .45, d: .52, bow: .7 }], head: -4 * lean, face: 'k:furious' };
  P.y = reachDrop(ch, P); return { ...P, cam: 0 };
}
// B HUFF + TURN AWAY: arms crossed, chin up, turns his back with a hmph, glances back
function huff(t0) {
  const t = t0 % 4;
  const view = t < 1.2 ? 'front' : t < 1.35 ? 'side' : t < 2.8 ? 'back' : t < 3.4 ? 'side' : 'back';
  const hop = t > 1.15 && t < 1.4 ? -30 * sin(PI * (t - 1.15) / .25) : 0;
  const crossed = view === 'front' ? [{ lx: 46, ly: 470 }, { lx: -40, ly: 492 }] : [{ f: .2, d: .6 }, { f: .2, d: .6 }];
  return { view, dir: 1, x: 0, y: hop, feet: (view === 'side' ? [-18, 18] : [-36, 34]).map(x => ({ x, lift: -hop })), hands: crossed,
    head: view === 'front' ? -10 : view === 'side' ? -8 : 0, face: view === 'side' ? 'k:skeptical' : 'k:angry', cam: 0 };
}
// C FURY, STILL (2026-12-17): rises up stiff and holds (no tremble), then points and yells
function fury(t0, ch) {
  const t = t0 % 5, build = track([[0, 0], [1.2, 1, 'out']], t);
  const point = track([[0, 0], [2.6, 0], [2.75, 1, 'out'], [4.6, 1], [4.9, 0]], t);
  const P = { view: 'side', dir: 1, x: 0, rot: -3 * build - 6 * point, feet: [{ x: -18 }, { x: 18 }],
    hands: [{ f: .3, d: .5, bow: .7 }, point > .5 ? { f: 1, d: -.15, bow: .1 } : { f: .3, d: .5, bow: .7 }], head: -3 * build - 6 * point, face: 'k:furious' };
  P.y = reachDrop(ch, P); return { ...P, cam: 0 };
}
export default { title: 'ANGRY  ·  pick A, B or C', dur: 5, reps: 1, styles: [
  { key: 'A', name: 'Angry stand', blurb: 'feet planted, fists down, leans in; the face is furious', pose: stomp },
  { key: 'B', name: 'Huff + turn away', blurb: 'arms crossed, hmph, turns his back', pose: huff },
  { key: 'C', name: 'Still fury', blurb: 'rises up stiff and holds, then points and yells', pose: fury },
] };
