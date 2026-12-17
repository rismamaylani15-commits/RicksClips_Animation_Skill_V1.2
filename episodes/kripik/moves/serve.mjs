// SERVE (Kripik Kentang): a waiter walks with a plate held level on the flat of his near hand at chest height, the other arm steady at his
// side; the plate is drawn AT the hand so it never floats. A: a plate of thick fries, B: a plate of chips, C: an empty plate.
import { cycle, reachDrop } from '../rig.mjs';
const sin = Math.sin, PI = Math.PI, INK = '#2a1a1f';
const plate = food => (x, y) => `<g transform="translate(${x + 30},${y - 14})"><ellipse rx="78" ry="16" fill="#ffffff" stroke="${INK}" stroke-width="9"/><ellipse rx="60" ry="10" fill="none" stroke="#3a5aa0" stroke-width="5"/>` +
  (food === 'fries' ? [-30, -12, 6, 24].map((d, i) => `<rect x="${d - 6}" y="${-34 + (i % 2) * 6}" width="14" height="34" rx="4" transform="rotate(${-20 + i * 12} ${d} -16)" fill="#e8b45a" stroke="${INK}" stroke-width="5"/>`).join('') : '') +
  (food === 'chips' ? [-34, -14, 6, 26, -4].map((d, i) => `<ellipse cx="${d}" cy="${-14 - (i === 4 ? 10 : 0)}" rx="16" ry="9" fill="#efc25e" stroke="${INK}" stroke-width="5"/>`).join('') : '') + '</g>';
const walk = food => (t, ch) => { const c = cycle(t, { T: .5, S: 110, duty: .6, swing: u => ({ lift: 55 * sin(PI * u), toe: 20 }) });
  const P = { view: 'side', dir: 1, x: c.bx, rot: -2, feet: c.feet, hands: [{ f: .82, d: .42, bow: .9, over: true }, { f: .3, d: .9, bow: .3 }], held: [{ hand: 0, svg: plate(food) }], head: -2 + 2 * sin(2 * PI * c.p), face: 'k:standard' };
  P.y = Math.max(reachDrop(ch, P), 40 - 35 * sin(PI * c.p) ** 2); return { ...P, cam: c.bx + 80 }; };
const stand = food => (t, ch) => { const P = { view: 'front', dir: 1, x: 0, rot: 0, feet: [{ x: -40 }, { x: 38 }], hands: [{ lx: -70, ly: 560, bow: .4 }, { lx: 90, ly: 430, bow: .9 }], held: [{ hand: 1, svg: plate(food) }], head: 1.5 * sin(t * 2), face: 'k:standard' };
  P.y = reachDrop(ch, P); return { ...P, cam: 0 }; };
export default { title: 'SERVE  ·  plate on the hand', dur: 4, styles: [
  { key: 'A', name: 'Fries', blurb: 'walks with a plate of thick fries', pose: walk('fries') },
  { key: 'B', name: 'Chips', blurb: 'walks with a plate of chips', pose: walk('chips') },
  { key: 'C', name: 'Empty', blurb: 'walks with an empty plate', pose: walk('none') },
] };
export const front = { title: 'SERVE  ·  front', dur: 4, styles: [
  { key: 'A', name: 'Fries', blurb: 'holds a plate of fries', pose: stand('fries') }, { key: 'B', name: 'Chips', blurb: 'holds a plate of chips', pose: stand('chips') }, { key: 'C', name: 'Empty', blurb: 'holds an empty plate', pose: stand('none') },
] };
