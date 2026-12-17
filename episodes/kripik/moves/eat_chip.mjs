// EAT CHIPS (Kripik Kentang, CB 2026-12-18: "gerakan karakter saat makan ... harus realistis"): the hand takes one chip, brings it to the mouth,
// the mouth opens just before it arrives, the chip is gone, the jaw chews and the hand goes back for the next. Every chip is drawn AT the fist.
//   A  from a plate on the table (the other hand rests by the plate)        B  from a bag held at the belly (the kid today)
import { track, reachDrop } from '../rig.mjs';
const sin = Math.sin, INK = '#2a1a1f';
const chip = (x, y) => `<g transform="translate(${x},${y - 22}) rotate(-20)"><ellipse rx="24" ry="15" fill="#efc25e" stroke="${INK}" stroke-width="7"/><path d="M-12,-2 q12,8 24,0" stroke="#c8962e" stroke-width="4" fill="none"/></g>`;
const bag = (x, y) => `<g transform="translate(${x - 10},${y - 70})"><path d="M-62,0 L62,0 L56,150 L-56,150 Z" fill="#d8302e" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><ellipse cx="0" cy="88" rx="38" ry="28" fill="#ffd23f"/><path d="M-40,32 h80" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/></g>`;
const F = v => v === 'front';
const dish = (x, y) => `<g transform="translate(${x + 40},${y - 10})"><ellipse rx="74" ry="15" fill="#ffffff" stroke="${INK}" stroke-width="9"/>${[-30, -10, 10, 30].map((d, i) => `<ellipse cx="${d}" cy="${-12 - (i % 2) * 6}" rx="15" ry="8" fill="#efc25e" stroke="${INK}" stroke-width="5"/>`).join('')}</g>`;   // the plate held up at the chest
// u: 0 = hand at the food, 1 = at the mouth; the chip shows from the pick-up until it reaches the mouth
const cycleU = t0 => { const t = t0 % 1.6; return { u: track([[0, 0], [.25, 0], [.7, 1, 'io'], [.85, 1], [1.25, 0, 'io'], [1.6, 0]], t), t }; };
const munch = (v, src) => (t0, ch) => { const { u, t } = cycleU(t0), f = F(v), hasChip = t > .2 && t < .76, chew = t > .8 && t < 1.5;
  // both sources are held up at the chest, above any table in front of the body: the hand goes food -> mouth -> food in plain view
  const mouth = ch && ch.hy != null ? ch.hy + 100 * (ch.K || 1.5) * .55 : 335, chest = mouth + 115;   // from this body's own head: a kid's hands stay at a kid's chest and mouth
  const rest = f ? { lx: -55, ly: chest, bow: .8, over: true } : { f: .62, d: .3, bow: .7, over: true };
  const take = f ? { lx: 5 + 45 * u, ly: chest - 5 - (chest - 5 - mouth) * u, bow: .9, over: true } : { f: .7 - .08 * u, d: .3 - .55 * u, bow: .8, over: true };
  const held = [{ hand: 0, svg: src === 'bag' ? bag : dish }, ...(hasChip ? [{ hand: 1, svg: chip }] : [])];
  const P = { view: v, dir: 1, x: 0, rot: 0, feet: f ? [{ x: -40 }, { x: 38 }] : [{ x: -22 }, { x: 22 }], hands: [rest, take], held,
    head: (f ? 3 : -4) * u + (chew ? 1.5 * sin(t * 30) : 0), face: t > .6 && t < .8 ? 'k:open' : chew ? 'k:happy' : 'k:standard' };
  P.y = reachDrop(ch, P); return { ...P, cam: 0 }; };
const mk = (v, label) => ({ title: `EAT CHIPS  ·  ${label}`, dur: 6, styles: [
  { key: 'A', name: 'From the plate', blurb: 'one chip at a time from the plate, mouth opens, chews', pose: munch(v, 'plate') },
  { key: 'B', name: 'From the bag', blurb: 'bag at the belly, chip to the mouth, chews', pose: munch(v, 'bag') },
] });
export default mk('side', 'side view');
export const front = mk('front', 'front view');
