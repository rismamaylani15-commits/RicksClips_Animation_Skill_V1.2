// to_move.mjs: turns a retargeted mocap walk (rig/bones.json from retarget.mjs) into a film move module, so a film plays it
// like any library walk: film.json act { "walk": true, "walk_pose": "m:walk-mocap/A" }.
//   node tools/mocap/to_move.mjs <bones.json> <episode>/moves/walk-mocap.mjs [--start f] [--cycles 4] [--near r|l]
// The module name must start with "walk-" (film.js ties the cycle to the distance walked for m:walk*, puppets.mjs centres
// "walk" moves on the body). It takes N whole step cycles from the first near-foot landing after --start, keeps the
// travel, and loops: past the end it starts again one loop-length further on. Legs are drawn from the mocap points
// (hip, knee, ankle, toe); the near hand follows the mocap hand, the far hand the same swing half a cycle later
// (the far arm is hidden behind the body on a side view). Positions scale by ch.legL / the rig's leg.
import fs from 'fs';
const [src, out, ...rest] = process.argv.slice(2);
const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : null; };
if (!src || !out) { console.error('usage: node to_move.mjs <bones.json> <moves/walk-mocap.mjs> [--start f] [--cycles 4] [--near r|l]'); process.exit(1); }
const B = JSON.parse(fs.readFileSync(src, 'utf8')), N = B.bones, F = B.frames, fps = B.fps, near = opt('--near') || 'r', far = near === 'r' ? 'l' : 'r';
const seg = (f, n) => F[f][N.indexOf(n)];             // [x0, y0, x1, y1], rig space (y up)
const c = B.contacts[near], start = +(opt('--start') ?? 100), cycles = +(opt('--cycles') ?? 4);
const lands = []; for (let f = Math.max(1, start); f < c.length; f++) if (c[f] && !c[f - 1]) lands.push(f);
if (lands.length < cycles + 1) throw new Error(`only ${lands.length} landings of the ${near} foot after frame ${start}`);
const f0 = lands[0], f1 = lands[cycles], n = f1 - f0;
const len = (s) => Math.hypot(s[2] - s[0], s[3] - s[1]), LEG = len(seg(f0, 'thigh_' + near)) + len(seg(f0, 'shin_' + near));
const hipOf = f => { const a = seg(f, 'thigh_r'), b = seg(f, 'thigh_l'); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const travel = hipOf(f1)[0] - hipOf(f0)[0], dir = Math.sign(travel) || 1;   // the move is authored facing right: a walk to the left is mirrored
let gy = []; for (let f = f0; f < f1; f++) for (const s of 'rl') if (B.contacts[s][f]) gy.push(seg(f, 'shin_' + s)[3]); gy.sort((a, b) => a - b); gy = gy[gy.length >> 1];
const x0 = hipOf(f0)[0], P = p => [+(dir * (p[0] - x0) / LEG).toFixed(4), +((p[1] - gy) / LEG).toFixed(4)];   // leg units: x forward from the first hip, y up from the ground
const frames = [];
for (let f = f0; f < f1; f++) {
  const leg = s => { const th = seg(f, 'thigh_' + s), sh = seg(f, 'shin_' + s), ft = seg(f, 'foot_' + s), to = seg(f, 'toe_' + s); return [P([th[0], th[1]]), P([sh[0], sh[1]]), P([sh[2], sh[3]]), P([to[2], to[3]])]; };
  const hip = hipOf(f), head = seg(f, 'head'), ua = seg(f, 'upperarm_' + near), hd = seg(f, 'hand_' + near);
  frames.push({ hip: P(hip), lean: +(dir * Math.atan2(head[0] - hip[0], head[1] - hip[1]) * 180 / Math.PI).toFixed(2),
    legs: [leg(near), leg(far)], hand: [+(dir * (hd[0] - ua[0]) / LEG).toFixed(4), +((hd[1] - ua[1]) / LEG).toFixed(4)] });
}
const lean0 = frames.reduce((a, q) => a + q.lean, 0) / n; frames.forEach(q => q.lean = +(q.lean - lean0).toFixed(2));   // the actor's mean lean is posture, the rig keeps its own; only the sway plays
const loop = Math.abs(travel) / LEG, speed = loop / (n / fps);
const data = { fps, n, loop: +loop.toFixed(4), frames };
fs.writeFileSync(out, `// ${out.split('/').pop()}: a mocap walk made by tools/mocap/to_move.mjs from ${src} (frames ${f0}-${f1}, ${cycles} cycles of the ${near} foot).
// Positions in leg lengths (x forward from the first hip, y up from the ground); scaled by ch.legL when drawn.
const D = ${JSON.stringify(data)};
const MG = 1010, G = MG - 7, lerp = (a, b, u) => a + (b - a) * u;
function at(t) { const x = t * D.fps, k = Math.floor(x / D.n), i = Math.floor(x - k * D.n), u = x - k * D.n - i, a = D.frames[i], b = D.frames[(i + 1) % D.n];
  const shift = (i + 1 === D.n ? D.loop : 0), mix = (p, q, s = 0) => [lerp(p[0], q[0] + s, u) + k * D.loop, lerp(p[1], q[1], u)];
  return { hip: mix(a.hip, b.hip, shift), lean: lerp(a.lean, b.lean, u), legs: a.legs.map((l, j) => l.map((p, m) => mix(p, b.legs[j][m], shift))), hand: [lerp(a.hand[0], b.hand[0], u), lerp(a.hand[1], b.hand[1], u)] }; }
const walk = (t, ch) => {
  const L = ch.legL, w = p => [p[0] * L, G - p[1] * L], q = at(t), q2 = at(t + D.n / D.fps / ${cycles * 2}), hip = w(q.hip);
  const sh = [hip[0] + 8, ch.sh[1] + 35 + (hip[1] - ch.hipY)], hand = h => ({ wx: sh[0] + h[0] * L, wy: sh[1] - h[1] * L });
  return { view: 'side', dir: 1, x: hip[0], y: hip[1] - ch.hipY, rot: q.lean, feet: q.legs.map(l => ({ pts: l.map(w) })), hands: [hand(q2.hand), hand(q.hand)], cam: hip[0] + 80 };
};
// speed: card px per second for film.js (distance walked -> cycle time). shortcut: fixed for a leg of ${Math.round(LEG)} card px (the rig it was solved on); another leg length walks a little off its feet, scale per character if that shows.
export default { title: 'WALK  ·  mocap', dur: ${(n / fps).toFixed(2)}, styles: [{ key: 'A', name: 'Mocap', blurb: "a real person's walk (MediaPipe track, Rigby2D retarget)", pose: walk, speed: ${(speed * LEG).toFixed(1)} }] };
`);
console.log(JSON.stringify({ out, frames: [f0, f1], cycles, dir, leg: +LEG.toFixed(1), loop_leg: +loop.toFixed(3), speed_px_s: +(speed * LEG).toFixed(1), lean_mean_deg: +lean0.toFixed(1) }));
