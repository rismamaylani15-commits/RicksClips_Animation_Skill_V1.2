// interact.mjs: the character-prop interaction system (2026-12-19). Pure: no THREE, no page. film.js compiles film.json "interact" with it
// into the generic held3d machinery that is already there (grip kinds, tip_at, the arm solved to the hand target through the Rigby2D ik_hand
// bone, the 3D ink fist), plus four held3d keys film.js reads: rest (the prop lies on a surface), reach (the hand goes to it and back),
// tip_keys (a tool path with anticipation, strike, contact, recoil) and open (a hinge). Every contact is an event with its frame, for the
// sound and for tools/interact_check.
//
//   "interact": [{ who, obj, preset: "hammer", module: "sets/tools.js", builder: "buildHammer", opts: {}, hand: "R",
//                  at: [x, y, z],              where it lies at the start (plan metres; z = the surface it lies on)
//                  from, until: frames it is in the film at all (put them on camera cuts: nothing pops in mid-shot)
//                  steps: [ { do: "grab", f: 30 }, { do: "strike", f: 60, on: [x, y, z], n: 3 }, { do: "put", f: 140, to: [x, y, z] } ] }]
// Steps (f = frame or a film word ref ["word", n, offset]; every length in frames):
//   grab    { f, n: reach frames (12), lift: frames back to the carry pose (10) }      the hand reaches, closes ON the frame f, lifts
//   put     { f, to, n, lift, yaw }                                                    the hand brings it down, lets go on f, goes back
//   strike  { f: first hit, on, n: hits, every }   hammer, mallet, axe: wind up (eased out), hit (eased in), hold 2 f in contact, recoil
//   cut     { f, on, along: [dx, dy, dz] m, n: strokes, every }                         saw / knife strokes along a line, the edge kept ON it
//   drop    { f, vel: [x, y, z] plan m/s added to the hand's own speed, spin, bounce, friction }   let go: Rapier physics (physics.mjs) drops it; impacts become events
//   write   { f, on: line start, along: line vector m, n: letters, every: f per letter, h: letter height m, words: [letters per word] }   pen: cursive, lifted between words
//   chop    { f: first chop, on, along: [dx, dy, dz] m (slice to slice), n, every, h }  knife: up, a fast drop onto the next slice line; "cut" events carry i (slice number)
//   inspect { f, n: frames, turns }                                                    brought up in front of the face and turned round
//   open    { f, n, deg }  / close { f, n }   a hinge the builder returns as "hinge" (lid, cover, door); at rest the hand rides its "handle_obj" (an Object3D in the lid)
//   push    { f, f1, to }  (pull is the same with the path the other way)              the thing stays on the floor, both hands on it
// Presets give the grip kind (film.js H3_KIND), the fist style, the mass (kg) for inertia and set-down loudness, the real size range (m)
// the scale check uses, and how it lies at rest. Any key of the entry overrides the preset.
export const STYLES = ['power', 'cyl', 'sphere', 'pinch', 'flat', 'hook'];   // the 3D ink fist: closed round a handle, round a bottle, cupped round a ball, finger and thumb, palm flat on a face, fingers hooked
export const PRESETS = {
  hammer: { grip: 'pole', style: 'power', mass: .6, size: [.22, .5], lay: 'side', angle: -60, aim: false, wind_h: .34 },   // aim false: the head's face (anchors tip / tip2) lands, not the end of the handle
  mallet: { grip: 'pole', style: 'power', mass: 1.2, size: [.3, .6], lay: 'side', angle: -60, aim: false },
  axe: { grip: 'pole', style: 'power', mass: 1.6, size: [.4, .9], lay: 'side', angle: -60, aim: false },
  knife: { grip: 'point', style: 'power', mass: .15, size: [.18, .45], lay: 'side', aim: false, angle: -168 },   // aim false: the blade stays level (angle keys), its tip / edge anchor lands on the board
  saw: { grip: 'point', style: 'power', mass: .7, size: [.4, .7], lay: 'side' },
  screwdriver: { grip: 'point', style: 'cyl', mass: .1, size: [.15, .3], lay: 'side' },
  cup: { grip: 'handle', style: 'cyl', mass: .3, size: [.07, .14], lay: 'up' },
  bottle: { grip: 'pole', style: 'cyl', mass: .7, size: [.2, .35], lay: 'up', angle: -88 },
  ball: { grip: 'raise', style: 'sphere', mass: .25, size: [.06, .25], lay: 'up', angle: -90 },
  apple: { grip: 'raise', style: 'sphere', mass: .2, size: [.06, .11], lay: 'up', angle: -90 },
  pen: { grip: 'point', style: 'pinch', mass: .02, size: [.1, .19], lay: 'side' },
  coin: { grip: 'raise', style: 'pinch', mass: .01, size: [.015, .045], lay: 'up', angle: -90 },
  box: { grip: 'box', style: 'flat', mass: 3, size: [.2, .6], lay: 'up', lift_m: .35 },
  crate: { grip: 'box', style: 'flat', mass: 12, size: [.35, .9], lay: 'up', lift_m: .35 },
  book: { grip: 'box', style: 'flat', mass: .8, size: [.14, .35], lay: 'up', lift_m: .35 },
  bag: { grip: 'hang', style: 'hook', mass: 2, size: [.2, .55], lay: 'up' },
  bucket: { grip: 'hang', style: 'hook', mass: 6, size: [.25, .45], lay: 'up' },
  cart: { grip: 'push', style: 'power', mass: 25, size: [.6, 1.8], lay: 'up' },
  toy_cart: { grip: 'push', style: 'flat', mass: 1.5, size: [.2, .5], lay: 'up' },
  drawer: { grip: 'push', style: 'hook', mass: 3, size: [.3, .7], lay: 'up' },
};
const TWO = { box: 1, carry: 1, push: 1 };
// a frame or a word ref plus k frames
export const add = (t, k) => typeof t === 'number' ? t + k : Array.isArray(t) ? [t[0], t[1] ?? 1, (t[2] ?? 0) + k] : { s: t.s + k / 30 };
const up = (p, h) => [p[0], p[1], p[2] + h], mix = (a, b, u) => a.map((v, i) => +(v + (b[i] - v) * u).toFixed(4));

// film.json -> { held3d: [entries for film.js], events: [{ type, f, who, obj, at, mass }] } (f may still be a word ref: film.js resolves it)
export function compileInteract(list) {
  const held3d = [], events = [];
  for (const it of list || []) {
    const P = { ...(PRESETS[it.preset] || {}), ...it }, two = !!TWO[P.grip], hands = two ? ['R', 'L'] : [P.hand || 'R'], m = P.mass ?? .5;
    const H = { who: it.who, obj: it.obj, module: it.module, builder: it.builder, opts: it.opts, grip: P.grip === 'push' ? 'box' : P.grip, hand: two ? undefined : hands[0], style: P.style || 'power', mass: m, size: P.size,
      lay: P.lay || 'up', angle: P.angle, scale: P.scale, fist: P.fist, when: 'always', holds: [], rest: [], reach: [], tip_keys: [], from_interact: true, preset: it.preset || null };
    for (const k of ['aim', 'lift_m', 'fwd', 'yaw', 'pitch', 'ray_fwd', 'toward', 'far', 'tilt', 'anchors', 'anchor', 'tip']) if (P[k] != null) H[k] = P[k];   // preset or entry
    const ev = (type, f, at, extra = {}) => events.push({ type, f, who: it.who, obj: it.obj, at: at || null, mass: m, ...extra });
    let busy = -1e9, carry = null; const lastKey = () => { const k = H.tip_keys[H.tip_keys.length - 1]; if (k && typeof k[0] === 'number') busy = Math.max(busy, k[0]); };   // the tool's path must end before the hand goes to put it down
    let here = it.at || null, rest0 = it.from ?? 0, hold0 = null, open = 0, yaw0 = it.rest_yaw ?? 0;
    const restUntil = (f1, extra = {}) => { if (here) H.rest.push({ f0: rest0, f1, at: here, yaw: extra.yaw ?? yaw0, ...extra }); };
    for (const s of it.steps || []) {
      const f = s.f, n = s.n;
      if (s.do === 'grab') { if (hold0 !== null) throw new Error(`interact ${it.obj}: grab at ${JSON.stringify(f)} while already held`); if (!here) throw new Error(`interact ${it.obj}: grab with no "at" (where it lies)`);
        restUntil(f); H.reach.push({ f, in: n ?? 12, out: s.lift ?? 10, hands }); hold0 = add(f, 1); ev('grab', f, here);
        if (!two) H.reach.push(carry = { f: add(f, s.lift ?? 10), f1: it.until ?? 1e9, in: s.lift ?? 10, out: 12, hands, at: 'carry' }); }   // held between actions at chest height, above the work surface
      else if (s.do === 'put') { if (hold0 === null) throw new Error(`interact ${it.obj}: put at ${JSON.stringify(f)} while not held`);
        if (typeof f === 'number' && f - (n ?? 12) < busy) throw new Error(`interact ${it.obj}: put at ${f} starts its reach at ${f - (n ?? 12)}, but the tool works until ${busy}: put it later or shorten the strokes`);
        H.holds.push([hold0, add(f, -1)]); hold0 = null; if (carry) { carry.f1 = add(f, -(n ?? 12)); carry.out = n ?? 12; carry = null; } here = s.to; rest0 = f; H.reach.push({ f, in: n ?? 12, out: s.lift ?? 10, hands }); if (s.yaw != null) yaw0 = s.yaw; ev('set_down', f, s.to); ev('release', f, s.to); }
      else if (s.do === 'strike') { const N = n ?? 1, ev0 = s.every ?? Math.round(14 + 6 * Math.min(2, m)), h = s.h ?? P.wind_h ?? Math.min(.38, .16 + .12 * m), rb = +(Math.max(.025, .06 - .015 * m)).toFixed(3);
        H.tip_keys.push([add(f, -12), null]); if (P.aim === false) (H.angle_keys ||= []).push([add(f, -12), P.angle ?? -60]);
        for (let i = 0; i < N; i++) { const t = add(f, i * ev0), wind = Math.max(5, Math.round(ev0 * .45));
          H.tip_keys.push([add(t, -wind), up(s.on, h), 'out'], [add(t, -3), up(s.on, h * 1.08), 0], [t, s.on, 'in', 1], [add(t, 2), s.on, 0, 1], [add(t, 5), up(s.on, rb), 'out']);   // anticipation (slows into the top, hangs there), a 3-frame strike (speeds into the hit), contact, recoil
          if (P.aim === false) (H.angle_keys ||= []).push([add(t, -wind), P.wind_angle ?? -105, 'out'], [add(t, -3), (P.wind_angle ?? -105) + 8], [t, P.hit_angle ?? -172, 'in'], [add(t, 2), P.hit_angle ?? -172], [add(t, 5), (P.hit_angle ?? -172) + 14, 'out']);   // the tool turns with the swing: cocked up and back on the hand's own side, then over to flat with the head toward the body's middle, so the fist stays on its side (no crossed arms)
          ev('impact', t, s.on, { strength: +(Math.min(1, .4 + .3 * m)).toFixed(2) }); }
        const tl = add(f, (N - 1) * ev0); H.tip_keys.push([add(tl, 11), up(s.on, h * 1.1), 'out'], [add(tl, 18), null]); lastKey(); if (P.aim === false) H.angle_keys.push([add(tl, 11), P.wind_angle ?? -105, 'out'], [add(tl, 18), P.angle ?? -60]); }   // lifted upright off the work before it turns back to the hold: the handle never sweeps through the table
      else if (s.do === 'cut') { const N = n ?? 4, e = s.every ?? 10, al = s.along || [.12, 0, 0], a = s.on.map((v, i) => v - al[i] / 2), b = s.on.map((v, i) => v + al[i] / 2);
        H.tip_keys.push([add(f, -10), null], [f, up(a, .04), 'out'], [add(f, 3), a, 0, 1]);
        for (let i = 0; i < N; i++) { const t = add(f, 3 + i * e); H.tip_keys.push([add(t, e), i % 2 ? a : b, 0, 1]); ev('cut', add(t, e >> 1), s.on, { strength: .35 }); }
        H.tip_keys.push([add(f, 3 + N * e + 4), up(i2(N, a, b), .05), 'out'], [add(f, 3 + N * e + 12), null]); lastKey(); }
      else if (s.do === 'drop') { if (hold0 === null) throw new Error(`interact ${it.obj}: drop at ${JSON.stringify(f)} while not held`);   // let go: it falls, bounces and settles under Rapier (physics.mjs, baked by film.js), the hand eases back
        H.holds.push([hold0, add(f, -1)]); hold0 = null; if (carry) { carry.f1 = add(f, -1); carry.out = 8; carry = null; } here = null; H.drop = { f, vel: s.vel, spin: s.spin, bounce: s.bounce, friction: s.friction }; ev('release', f, null); }
      else if (s.do === 'chop') { const N = n ?? 5, e = s.every ?? 9, al = s.along || [-.06, 0, 0], h = s.h ?? .1, dn = Math.min(4, e >> 1);   // knife on a board: straight up, a fast drop onto the next slice line, 2 f on the board; the angle keys hold the blade level (aim false)
        H.tip_keys.push([add(f, -10), null]); if (P.aim === false) (H.angle_keys ||= []).push([add(f, -10), P.angle ?? -168]);
        for (let i = 0; i < N; i++) { const t = add(f, i * e), p = mix(s.on, s.on.map((v, k) => v + al[k]), N > 1 ? i / (N - 1) : 0);
          H.tip_keys.push([add(t, -dn), up(p, h), 'out'], [t, p, 'in', 1], [add(t, 2), p, 0, 1]);
          if (P.aim === false) H.angle_keys.push([add(t, -dn), P.chop_up ?? -176, 'out'], [t, P.chop_hit ?? -164, 'in'], [add(t, 2), P.chop_hit ?? -164]);   // blade toward the body's middle, the fist outside it
          ev('cut', t, p, { strength: .5, i }); }
        H.tip_keys.push([add(f, (N - 1) * e + 8), up(mix(s.on, s.on.map((v, k) => v + al[k]), 1), h), 'out'], [add(f, (N - 1) * e + 16), null]); lastKey(); if (P.aim === false) H.angle_keys.push([add(f, (N - 1) * e + 16), P.angle ?? -168]); }
      else if (s.do === 'write') { const N = n ?? 9, e = s.every ?? 5, al = s.along || [.12, 0, 0], h = s.h ?? .014, W = s.words || [N], hv = s.up || [0, h, 0], pt = (x, y) => s.on.map((v, k) => +(v + al[k] * x + hv[k] * y).toFixed(4));   // pen on paper: cursive letters along a line, the nib ON the paper; lifted between words; "cut" events (write: 1) per letter
        H.tip_keys.push([add(f, -10), null], [add(f, -3), up(pt(0, 0), .03), 'out']); let t = f, i = 0, wi = 0, inW = 0;
        for (; i < N; i++) { const x0 = (i + wi * .6) / (N + (W.length - 1) * .6), dx = 1 / (N + (W.length - 1) * .6);
          if (inW === 0 && i) { H.tip_keys.push([add(t, 2), up(pt(x0, .3), .012), 'out']); t = add(t, 3); }   // pen up, over to the next word
          H.tip_keys.push([t, pt(x0, 0), 0, 1], [add(t, e * .3), pt(x0 + dx * .3, 1 - .3 * (i % 3 === 1)), 0, 1], [add(t, e * .6), pt(x0 + dx * .55, .05), 0, 1], [add(t, e), pt(x0 + dx * .95, .45), 0, 1]);
          ev('cut', add(t, e >> 1), pt(x0 + dx * .5, .3), { strength: .25, write: 1, i }); t = add(t, e); if (++inW >= W[wi]) { inW = 0; wi = Math.min(W.length - 1, wi + 1); } }
        H.tip_keys.push([add(t, 5), up(pt(1, .4), .03), 'out'], [add(t, 13), null]); lastKey(); }
      else if (s.do === 'inspect') { const N = n ?? 45; H.reach.push({ f: add(f, 10), f1: add(f, N - 10), in: 10, out: 10, hands, at: 'face' });
        (H.yaw = H.yaw && Array.isArray(H.yaw) ? H.yaw : []).push([f, 0], [add(f, N), 360 * (s.turns ?? 1)]); H.angle_keys = [...(H.angle_keys || []), [add(f, 6), P.angle ?? -80], [add(f, 16), s.tilt ?? -35], [add(f, N - 12), s.tilt ?? -35], [add(f, N), P.angle ?? -80]]; }
      else if (s.do === 'open' || s.do === 'close') { const N = n ?? 12, to = s.do === 'open' ? (s.deg ?? 110) : 0; (H.open ||= []).push([f, open], [add(f, N), to]); open = to; if (hold0 === null) H.reach.push({ f, f1: add(f, N), in: s.reach ?? 10, out: 8, hands: [P.hand || 'R'], at: 'handle' }); /* the hand takes the lid's handle (builder handle_obj) and moves with it */ ev(s.do, f, here); if (s.do === 'close') ev('impact', add(f, N), here, { strength: .3 }); }
      else if (s.do === 'push' || s.do === 'pull') { if (!here) throw new Error(`interact ${it.obj}: ${s.do} with no "at"`); restUntil(f); const f1 = s.f1 ?? add(f, 60);
        H.rest.push({ f0: add(f, 1), f1, path: [[f, here], [f1, s.to]], yaw: yaw0 }); H.reach.push({ f, f1, in: n ?? 12, out: s.lift ?? 10, hands, at: 'rest' }); here = s.to; rest0 = add(f1, 1); ev('scrape_start', f, here, { strength: .4 }); ev('scrape_stop', f1, s.to, { strength: .4 }); }
      else throw new Error(`interact ${it.obj}: unknown step "${s.do}" (grab put drop strike cut chop write inspect open close push pull)`);
    }
    if (hold0 !== null) H.holds.push([hold0, it.until ?? null]); else restUntil(it.until ?? null);   // from / until: the frames it is in the film at all (cut in and out on camera cuts)
    if (H.angle_keys) { H.angle = H.angle_keys; delete H.angle_keys; }
    if (P.grip === 'push') H.holds = [];   // never lifted: rest + reach only
    held3d.push(H);
  }
  return { held3d, events };
}
const i2 = (N, a, b) => N % 2 ? b : a;   // where the edge ends after N strokes

// the tool path on frame f: { at, w } or null (w = 1 on the path, 0 = the natural hand). keys: [[f, point | null, ease], ...] with f already in frames
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), EASE = { in: x => x * x * x, out: x => 1 - (1 - x) ** 3 };
export function tipAt(keys, f) {
  if (!keys || !keys.length || f < keys[0][0] || f > keys[keys.length - 1][0]) return null;
  for (let i = 0; i < keys.length - 1; i++) { const [f0, a] = keys[i], [f1, b, e] = keys[i + 1]; if (f < f0 || f > f1) continue;
    const u = f1 > f0 ? (EASE[e] || sm)((f - f0) / (f1 - f0)) : 1;
    const hit = !!((keys[i][3] && keys[i + 1][3]) || (u >= 1 && keys[i + 1][3]) || (u <= 0 && keys[i][3]));   // on a planned contact (the strike, the stroke)
    if (a && b) return { at: mix(a, b, u), w: 1, hit }; if (b) return { at: b, w: u, hit: hit && u >= 1 }; if (a) return { at: a, w: 1 - u, hit: hit && u <= 0 }; return null; }
  return null;
}
// a weight that is 1 on [f, f1] and eases in over "in" frames before and out over "out" frames after
export const reachW = (r, f) => { const f0 = r.f, f1 = r.f1 ?? r.f; return f < f0 ? (r.in ? sm(1 - (f0 - f) / r.in) : 0) : f > f1 ? (r.out ? sm(1 - (f - f1) / r.out) : 0) : 1; };
// inertia: how far (deg) a held thing trails the hand, from the hand's sideways acceleration over the last frames (m per frame^2, newest first)
export function trail(acc, mass, hang = false) {
  const T = 6 + 5 * Math.sqrt(mass), tau = T * .9, K = (hang ? 2600 : 900) * Math.min(1.6, .5 + Math.sqrt(mass) * .6); let s = 0;
  for (let k = 1; k <= acc.length; k++) s += acc[k - 1] * Math.exp(-k / tau) * Math.sin(Math.PI * k / T);
  return Math.max(-14, Math.min(14, -K * s));
}

// self-check: node interact.mjs test
if (typeof process !== 'undefined' && process.argv[1] && process.argv[1].endsWith('interact.mjs') && process.argv[2] === 'test') {
  const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
  const r = compileInteract([{ who: 'a', obj: 'h', preset: 'hammer', builder: 'b', at: [0, 0, .8], steps: [{ do: 'grab', f: 30 }, { do: 'strike', f: 60, on: [.2, 0, .8], n: 2, every: 20 }, { do: 'put', f: 120, to: [.4, 0, .8] }] },
    { who: 'a', obj: 'c', preset: 'cart', builder: 'b', at: [0, 0, 0], steps: [{ do: 'push', f: 10, f1: 70, to: [1, 0, 0] }] }]);
  const h = r.held3d[0];
  assert(h.grip === 'pole' && h.style === 'power' && h.hand === 'R' && h.aim === false, 'preset');
  assert(JSON.stringify(h.holds) === '[[31,119]]', 'holds ' + JSON.stringify(h.holds));
  assert(h.rest.length === 2 && h.rest[0].f1 === 30 && h.rest[1].f0 === 120 && h.rest[1].at[0] === .4, 'rest windows');
  assert(r.events.filter(e => e.type === 'impact').map(e => e.f).join() === '60,80', 'impact frames ' + r.events.map(e => e.type + e.f).join());
  assert(tipAt(h.tip_keys, 60).at[2] === .8 && tipAt(h.tip_keys, 61).hit && tipAt(h.tip_keys, 60).hit && !tipAt(h.tip_keys, 54).hit, 'tip on the target at the hit and in contact');
  assert(tipAt(h.tip_keys, 54).at[2] > .9, 'wound up before the hit');
  assert(tipAt(h.tip_keys, 40) === null || tipAt(h.tip_keys, 40).w < 1, 'natural hand before the strokes');
  assert(reachW(h.reach[0], 30) === 1 && reachW(h.reach[0], 18) === 0 && reachW(h.reach[0], 40) === 0, 'reach weight');
  const cr = h.reach.find(r => r.at === 'carry'); assert(cr && reachW(cr, 90) === 1 && reachW(cr, 120) === 0 && reachW(cr, 30) === 0, 'carry between grab and put');
  const c = r.held3d[1]; assert(c.grip === 'box' && !c.holds.length && c.rest[1].path && c.reach[0].at === 'rest', 'push');
  assert(Math.abs(trail([.01, 0, 0, 0], .6)) > 0 && trail([0, 0], 1) === 0, 'trail');
  let bad = 0; try { compileInteract([{ who: 'a', obj: 'x', preset: 'cup', at: [0, 0, 0], steps: [{ do: 'put', f: 3, to: [0, 0, 0] }] }]); } catch { bad = 1; } assert(bad, 'put before grab throws');
  { const c = compileInteract([{ who: 'a', obj: 'k', preset: 'knife', at: [0, 0, 0], steps: [{ do: 'grab', f: 10 }, { do: 'chop', f: 40, on: [0, 0, 1], along: [-.06, 0, 0], n: 4, every: 9 }, { do: 'put', f: 100, to: [0, 0, 0] }] }]), k = c.held3d[0], cuts = c.events.filter(e => e.type === 'cut');
    assert(cuts.length === 4 && cuts[3].f === 67 && Math.abs(cuts[3].at[0] + .06) < 1e-6, 'chop: one cut per slice, last on the far line'); assert(tipAt(k.tip_keys, 40).hit && !tipAt(k.tip_keys, 46).hit && tipAt(k.tip_keys, 46).at[2] > 1.05, 'chop: on the board at the hit, up between'); assert(Array.isArray(k.angle) && k.aim === false, 'chop: blade level by angle keys'); }
  { const c = compileInteract([{ who: 'a', obj: 'p', preset: 'pen', at: [0, 0, 0], steps: [{ do: 'grab', f: 10 }, { do: 'write', f: 30, on: [0, 0, 1], along: [.1, 0, 0], n: 6, every: 5, words: [3, 3] }, { do: 'put', f: 90, to: [0, 0, 0] }] }]), k = c.held3d[0], w = c.events.filter(e => e.write);
    assert(w.length === 6, 'write: one event per letter'); assert(tipAt(k.tip_keys, 32).hit && tipAt(k.tip_keys, 32).at[2] === 1, 'write: nib on the paper'); assert(!tipAt(k.tip_keys, 47).hit && tipAt(k.tip_keys, 47).at[2] > 1, 'write: lifted between words'); }
  { const c = compileInteract([{ who: 'a', obj: 'b', preset: 'ball', at: [0, 0, 0], steps: [{ do: 'grab', f: 10 }, { do: 'drop', f: 40, vel: [0, -1, 0] }] }]), b = c.held3d[0];
    assert(b.drop && b.drop.f === 40 && b.holds[0][1] === 39 && b.rest.length === 1, 'drop: hold ends the frame before, no rest after (physics owns it)'); let bad = 0; try { compileInteract([{ who: 'a', obj: 'b', preset: 'ball', at: [0, 0, 0], steps: [{ do: 'grab', f: 10 }, { do: 'drop', f: 40 }, { do: 'grab', f: 60 }] }]); } catch { bad = 1; } assert(bad, 'no grab after a drop (it lies where physics put it)'); }
  bad = 0; try { compileInteract([{ who: 'a', obj: 'k', preset: 'knife', at: [0, 0, 0], steps: [{ do: 'grab', f: 10 }, { do: 'cut', f: 30, on: [0, 0, 0], n: 4 }, { do: 'put', f: 70, to: [0, 0, 0] }] }]); } catch { bad = 1; } assert(bad, 'put while still cutting throws');
  console.log('interact.mjs: PASS');
}
