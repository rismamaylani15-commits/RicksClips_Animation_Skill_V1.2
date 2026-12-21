// HORSE (CB 2026-12-18 "tambah kuda berlari"): one drawer for every horse in the kit, in the same flat ink style as the puppets.
// Used by act_ride.mjs (a rider and his horse on ONE card: horseSide, horseFront, race) and by sheets/horses.mjs (a horse alone, or pulling a cart, as its own card).
// The horse is built in METRES (x forward, y up, ground 0, body centre x 0), then mapped to pixels: X = x0 + dir * s * x, Y = gy - s * y.
// Gaits: stand, walk (4 beats), trot (diagonal pairs), canter (3 beats), gallop (transverse, one moment with all four hooves off the ground).
// Each hoof follows a path (flat on the ground in stance, an arc in swing) and the leg is a two-bone IK: front knees fold back, hind hocks fold forward.
// gaitTrack(positions, fps) turns a path into per-frame gait + phase, so the hooves never slide: the phase advances by distance / stride length.
const PI = Math.PI, sin = Math.sin, cos = Math.cos, TAU = 2 * PI, INK = '#2a1a1f';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), fr = v => v - Math.floor(v), f1 = v => (+v).toFixed(1);
const sm = u => u * u * (3 - 2 * u);
let CLIPN = 0;
const INKRE = /<path[^>]*fill="#2a1a1f"[^>]*\/>/g;   // the ink outline layer of an inked() shape

// gait table: hz = strides per second at its natural speed, stride = metres per stride (= reach / duty, so a planted hoof moves back exactly as fast as the body goes forward: NO foot slide), duty = share of the stride a hoof is down,
// off = phase of each hoof (LF left front, RF, LH left hind, RH), reach = hoof travel under the body (m), lift = hoof lift (m),
// bob = body up-down (m), pitch = body rock (deg), neck = head nod (deg), head = neck angle (deg up from level)
export const GAITS = {
  stand:  { hz: 0, stride: 1, duty: 1, off: { LF: 0, RF: 0, LH: 0, RH: 0 }, reach: 0, lift: 0, bob: 0, pitch: 0, neck: 0, head: 58 },
  walk:   { hz: .95, stride: .95, duty: .63, off: { LH: 0, LF: .25, RH: .5, RF: .75 }, reach: .6, lift: .12, bob: .02, pitch: 1, neck: 4, head: 50 },
  trot:   { hz: 1.45, stride: 1.8, duty: .42, off: { LF: 0, RH: 0, RF: .5, LH: .5 }, reach: .756, lift: .2, bob: .05, pitch: 1.5, neck: 2, head: 52 },
  canter: { hz: 1.7, stride: 2.4, duty: .38, off: { RH: 0, LH: .27, RF: .27, LF: .54 }, reach: .912, lift: .26, bob: .08, pitch: 5, neck: 7, head: 44 },
  gallop: { hz: 2.25, stride: 3.7, duty: .3, off: { RH: 0, LH: .1, RF: .38, LF: .48 }, reach: 1.11, lift: .3, bob: .1, pitch: 7, neck: 9, head: 34 },
};
export const gaitSpeed = g => GAITS[g].hz * GAITS[g].stride;   // natural ground speed m/s: walk .9, trot 2.6, canter 4.1, gallop 8.3 (cartoon legs are short; faster paths just turn the legs faster)
// the gait a horse uses at a ground speed (m/s); ups and downs use different edges so it does not flick between two gaits
export function gaitFor(v, prev = 'stand') {
  const up = [['walk', .2], ['trot', 1.7], ['canter', 3.4], ['gallop', 5.8]], down = { walk: .1, trot: 1.4, canter: 3.0, gallop: 5.2 };
  let g = 'stand'; for (const [n, e] of up) if (v >= (n === prev || order(n) < order(prev) ? down[n] : e)) g = n;
  return g;
}
const order = n => ['stand', 'walk', 'trot', 'canter', 'gallop'].indexOf(n);
// per-frame gait and phase from a path of plan positions [x, y, z] (one per frame). The phase moves by distance / stride, so feet stay planted
// whatever the speed; a gait change keeps the phase where it is. A stop finishes in the stand pose.
export function gaitTrack(pos, fps = 30) {
  const n = pos.length, v = new Array(n).fill(0), out = []; if (!n) return out;
  for (let i = 0; i < n; i++) { const a = pos[Math.max(0, i - 2)], b = pos[Math.min(n - 1, i + 2)], dt = (Math.min(n - 1, i + 2) - Math.max(0, i - 2)) / fps; v[i] = dt > 0 ? Math.hypot(b[0] - a[0], b[1] - a[1]) / dt : 0; }
  let g = 'stand', ph = 0, dist = 0;
  for (let i = 0; i < n; i++) { const ds = i ? Math.hypot(pos[i][0] - pos[i - 1][0], pos[i][1] - pos[i - 1][1]) : 0; dist += ds; g = gaitFor(v[i], g);
    if (g !== 'stand') ph = fr(ph + ds / GAITS[g].stride); out.push({ gait: g, ph: +ph.toFixed(4), speed: +v[i].toFixed(3), dist: +dist.toFixed(3) }); }
  return out;
}

// coats: body, dark (shade, far legs), mane, muzzle, hoof, socks (white lower legs), dapple (grey spots)
export const COATS = {
  bay:      { body: '#9a5630', dark: '#6e3a1f', mane: '#2b2124', muzzle: '#3a2a26', legs: '#2b2124', hoof: '#3b3134' },
  chestnut: { body: '#b8662f', dark: '#8a4620', mane: '#8f461e', muzzle: '#c98a5c', hoof: '#4a3a32' },
  grey:     { body: '#e3e0da', dark: '#b4b0a8', mane: '#8f8b86', muzzle: '#7f7a78', hoof: '#4a4447', dapple: '#c9c5bd' },
  black:    { body: '#3a3337', dark: '#262124', mane: '#1d191b', muzzle: '#4a4044', hoof: '#2a2426' },
  white:    { body: '#f4f1ea', dark: '#d1ccc1', mane: '#dcd5c6', muzzle: '#c9b8ad', hoof: '#6a6062' },
  palomino: { body: '#dcae55', dark: '#b88a39', mane: '#f3ead2', muzzle: '#a87a5a', hoof: '#5a4a3c' },
  pinto:    { body: '#f2eee6', dark: '#cfc9bd', mane: '#3b3034', muzzle: '#7a6a66', hoof: '#4a4044', patch: '#7a4426' },
};
const coatOf = c => typeof c === 'object' ? { ...COATS.bay, ...c } : COATS[c] || COATS.bay;
const mix = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * u).toString(16).padStart(2, '0')).join(''); };

// body layout (metres)
const SH = [.52, 1.0], HP = [-.56, 1.06], UF = .5, LF = .47, UH = .52, LH = .47, HOOF = .075;
function ik(r, t, a, b, bend) {   // two bones from r toward t (lengths a, b); bend +1 = the joint sticks out forward (+x), -1 backward
  let dx = t[0] - r[0], dy = t[1] - r[1], d = Math.hypot(dx, dy); const dm = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, d));
  if (d < 1e-6) { dx = 0; dy = -1; d = 1; } const ux = dx / d, uy = dy / d, ex = [r[0] + ux * dm, r[1] + uy * dm];
  const ca = cl((a * a + dm * dm - b * b) / (2 * a * dm), -1, 1), sa = Math.sqrt(1 - ca * ca), nx = -uy, ny = ux, sg = nx * bend >= 0 ? 1 : -1;   // the normal that points the bend way
  return [[r[0] + a * (ux * ca + sg * nx * sa), r[1] + a * (uy * ca + sg * ny * sa)], ex];
}
// the state of the horse at a phase: hooves, body bob and pitch, neck angle
function pose(gait, ph, t, opt) {
  const G = GAITS[gait] || GAITS.stand, mov = gait !== 'stand';
  const bob = mov ? G.bob * (gait === 'gallop' ? sin(TAU * (ph - .62)) : gait === 'walk' ? cos(2 * TAU * ph) : cos(2 * TAU * ph)) : .006 * sin(t * 1.7);
  const pitch = mov ? G.pitch * sin(TAU * (ph - .1)) : 0, neck = (G.head + (opt.headUp || 0)) + (mov ? G.neck * sin(TAU * (ph + .15)) : 3 * sin(t * .6) + (opt.graze ? -70 : 0));
  const hooves = {};
  for (const k of ['LF', 'RF', 'LH', 'RH']) {
    const front = k[1] === 'F', root = front ? SH : HP; let x = root[0], y = 0;
    if (mov) { const p = fr(ph + G.off[k]); const R = G.reach, L = G.lift * (front ? 1 : .8);
      if (p < G.duty) { x += R / 2 - R * (p / G.duty); }
      else { const u = (p - G.duty) / (1 - G.duty); x += -R / 2 + R * sm(u) + (gait === 'gallop' ? (front ? .18 : -.12) * sin(PI * u) : 0); y = L * Math.pow(sin(PI * u), .8); } }
    else if (k === 'RH' && !opt.graze) { x += .06; y = .03 + .02 * sin(t * .4); }   // resting a hind hoof (weight on three legs)
    hooves[k] = [x, y];
  }
  return { bob, pitch, neck, hooves, G };
}
export const _pose = pose;   // for tests (foot-slide check)
// ---------- drawing ----------
// o = { x0, gy, s (px per m), dir (1 right, -1 left), gait, ph (0..1), t (s, idle and tail life), coat, view ('side' | 'front' | 'back'),
//       saddle (true | { cloth, number }), bridle (true), reins ([X, Y] px: the rider's hands), cart ({ col, wheel, dist }), graze, ink }
// returns { svg, far, body, near, saddle: [X, Y] px (seat point), bit: [X, Y] px (the mouth), withers: [X, Y] }
export function drawHorse(o) {
  if (o.view === 'front' || o.view === 'back') return drawHorseFB(o);
  const s = o.s || 300, dir = o.dir || 1, gy = o.gy, x0 = o.x0 || 0, C = coatOf(o.coat || 'bay'), t = o.t || 0, gait = GAITS[o.gait] ? o.gait : 'stand';
  const P = pose(gait, o.ph || 0, t, o), w = (o.ink || .034) * s, cy = 1.1, ca = cos(P.pitch * PI / 180), sa = sin(P.pitch * PI / 180);
  const B = q => { const dx = q[0], dy = q[1] - cy; return [dx * ca - dy * sa, cy + P.bob + dx * sa + dy * ca]; };   // body frame -> horse metres (pitch about the barrel centre, nose up = +)
  const X = q => x0 + dir * s * q[0], Y = q => gy - s * q[1], pt = q => `${f1(X(q))},${f1(Y(q))}`;
  const poly = (Q, close = true) => 'M' + Q.map(pt).join(' L') + (close ? ' Z' : '');
  const curve = Q => { let d = 'M' + pt(Q[0]); for (let i = 1; i < Q.length - 1; i++) { const m = [(Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2]; d += ` Q${pt(Q[i])} ${i === Q.length - 2 ? pt(Q[i + 1]) : pt(m)}`; } return d; };
  const ell = (c, rx, ry, rot = 0) => { const Q = []; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, u = [rx * cos(a), ry * sin(a)], r = rot * PI / 180; Q.push(B([c[0] + u[0] * cos(r) - u[1] * sin(r), c[1] + u[0] * sin(r) + u[1] * cos(r)])); } return poly(Q); };
  const inked = (d, fill, extra = '') => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(2 * w)}" stroke-linejoin="round" ${extra}/>` + `<path d="${d}" fill="${fill}" ${extra}/>`;
  // legs: upper (thick, tapering), lower (thin cannon), fetlock knob, hoof
  const leg = (k, col) => {
    const front = k[1] === 'F', root = B(front ? SH : HP), hv = P.hooves[k], ank = [hv[0], hv[1] + HOOF], [kn, an] = ik(root, ank, front ? UF : UH, front ? LF : LH, front ? 1 : -1);
    const tw = (a, b, r0, r1) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; return poly([[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]]); };
    const dx = an[0] - kn[0], dy = an[1] - kn[1], d = Math.hypot(dx, dy) || 1, vx = dx / d, vy = dy / d, sx = vy > -.2 ? 1 : 1, fx = -vy, fy = vx;   // fx,fy: across the cannon, toward the front
    const hf = [[an[0] - fx * .045 * sx, an[1] - fy * .045], [an[0] + vx * HOOF + fx * -.05, an[1] + vy * HOOF - fy * .05 + 0], [an[0] + vx * HOOF + fx * .075, an[1] + vy * HOOF + fy * .075], [an[0] + fx * .05, an[1] + fy * .05]];
    const upR = front ? [.15, .07] : [.19, .075], low = o.socks && o.socks.includes(k) ? '#f4f1ea' : (C.legs && gait !== 'x' ? C.legs : col);
    return inked(tw(root, kn, upR[0], upR[1]), col) + inked(tw(kn, an, .065, .048), front || !C.legs ? low : low) + inked(ell([0, 0], 0, 0), col).slice(0, 0) +
      `<circle cx="${f1(X(an))}" cy="${f1(Y(an))}" r="${f1(.062 * s)}" fill="${low}" stroke="${INK}" stroke-width="${f1(w)}"/>` + inked(poly(hf), C.hoof) +
      `<circle cx="${f1(X(kn))}" cy="${f1(Y(kn))}" r="${f1(.07 * s)}" fill="${col}"/>`;
  };
  // neck and head (head in its own frame: u along the face from poll to muzzle, v toward the throat side)
  const nr = B([.62, 1.3]), na = (P.neck + P.pitch) * PI / 180, NL = .62, poll = [nr[0] + NL * cos(na), nr[1] + NL * sin(na)];
  const hd = (o.graze ? -100 : -50 - (P.neck - 50) * .3 + P.pitch) * PI / 180, hu = [cos(hd), sin(hd)], hv = [-hu[1], hu[0]];   // hv points to the face's FRONT/top side? (rotated +90 from u)
  const H = (u, v) => [poll[0] + hu[0] * u - hv[0] * v, poll[1] + hu[1] * u - hv[1] * v];   // v > 0 = throat / jaw side
  const head = [H(-.05, -.06), H(.12, -.1), H(.42, -.085), H(.55, -.06), H(.6, .0), H(.58, .06), H(.5, .1), H(.38, .11), H(.22, .2), H(.05, .2), H(-.04, .12)];
  const neckP = [B([.3, 1.42]), [nr[0] + .25 * cos(na) - .02, nr[1] + .25 * sin(na) + .07], H(-.06, -.05), H(.05, .2), [nr[0] + .42 * cos(na) + .12, nr[1] + .42 * sin(na) - .12], B([.78, 1.0]), B([.55, .9]), B([.2, 1.2])];
  const ear = (dv, col) => poly([H(-.02 + dv, -.07), H(-.16 + dv, -.14), H(-.02 + dv, -.02)]);
  // mane along the neck top, swept back by the speed
  const sweep = gait === 'gallop' ? .16 : gait === 'canter' ? .11 : gait === 'trot' ? .07 : .03, mane = [];
  for (let k = 0; k <= 7; k++) { const u = k / 7, a = [poll[0] + (B([.3, 1.42])[0] - poll[0]) * u, poll[1] + (B([.3, 1.42])[1] - poll[1]) * u], fl = sweep * (1 + .4 * sin(t * 9 + k * 1.7));
    mane.push([a[0] - .02 - fl * .9, a[1] + .07 - fl * .25 + (k % 2 ? .05 : 0)]); }
  const maneP = [H(-.03, -.08), ...mane, B([.24, 1.4]), B([.34, 1.36]), [nr[0] + .2 * cos(na), nr[1] + .2 * sin(na)], H(.02, -.02)];
  // tail: root at the rump, swings with the walk, streams in the gallop
  const tr = B([-.86, 1.3]), tsp = gait === 'gallop' ? 1 : gait === 'canter' ? .7 : gait === 'trot' ? .45 : gait === 'walk' ? .15 : 0, tsw = (1 - tsp) * .09 * sin(t * (gait === 'stand' ? 1.1 : 2.2)) + .05 * tsp * sin(t * 11);
  const tailEnd = [tr[0] - .3 - .55 * tsp, tr[1] - .85 + .62 * tsp + tsw * 2], tailMid = [tr[0] - .2 - .25 * tsp + tsw, tr[1] - .35 + .3 * tsp];
  const tailP = [tr, [tr[0] - .05, tr[1] + .06], [tailMid[0] - .06, tailMid[1] + .05], [tailEnd[0] - .05, tailEnd[1] + .04], [tailEnd[0] + .02, tailEnd[1] - .06], [tailEnd[0] + .12, tailEnd[1] + .02], [tailMid[0] + .1, tailMid[1] - .02], [tr[0] + .05, tr[1] - .08]];
  const tail = inked(curve([...tailP, tailP[0]]) + ' Z', C.mane);
  // body: rump, barrel, chest, withers as one inked silhouette
  const bodyD = [ell([-.52, 1.15], .37, .33), ell([-.02, 1.1], .66, .3), ell([.5, 1.1], .3, .3, -10), ell([.28, 1.3], .26, .13, -8)];
  const bodyInk = bodyD.map(d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(2 * w)}" stroke-linejoin="round"/>`).join(''), bodyFill = bodyD.map(d => `<path d="${d}" fill="${C.body}"/>`).join('');
  const shadeD = `<path d="${ell([-.05, .93], .6, .12)}" fill="${C.dark}" opacity=".55"/>`;
  let spots = ''; if (C.dapple) for (let k = 0; k < 26; k++) { const a = fr(Math.sin(k * 12.9898) * 43758.5), b = fr(Math.sin(k * 78.233) * 12543.1), q = B([-.8 + 1.5 * a, .95 + .42 * b]); spots += `<circle cx="${f1(X(q))}" cy="${f1(Y(q))}" r="${f1((.035 + .03 * fr(a * 7)) * s)}" fill="${C.dapple}"/>`; }
  if (C.patch) spots += `<path d="${ell([-.3, 1.15], .28, .2, 20)}" fill="${C.patch}"/><path d="${ell([.25, 1.05], .18, .14, -30)}" fill="${C.patch}"/>`;
  const clipId = 'hb' + (++CLIPN); const clip = spots ? `<clipPath id="${clipId}">${bodyD.map(d => `<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${clipId})">${spots}</g>` : '';
  const neckInk = inked(poly(neckP), C.body), headInk = inked(curve([...head, head[0]]) + ' Z', C.body), earInk = inked(ear(.03), C.body);
  const faceD = `<path d="${curve([H(.38, -.08), H(.55, -.055), H(.59, .01), H(.55, .07), H(.42, .1)])}" fill="${C.muzzle}" opacity=".9"/>` +
    `<circle cx="${f1(X(H(.15, -.03)))}" cy="${f1(Y(H(.15, -.03)))}" r="${f1(.032 * s)}" fill="${INK}"/><circle cx="${f1(X(H(.14, -.045)))}" cy="${f1(Y(H(.14, -.045)))}" r="${f1(.011 * s)}" fill="#fff"/>` +
    `<ellipse cx="${f1(X(H(.53, .0)))}" cy="${f1(Y(H(.53, .0)))}" rx="${f1(.018 * s)}" ry="${f1(.026 * s)}" fill="${INK}"/>` + `<path d="M${pt(H(.5, .07))} Q${pt(H(.45, .1))} ${pt(H(.4, .09))}" fill="none" stroke="${INK}" stroke-width="${f1(w * .6)}" stroke-linecap="round"/>`;
  const maneInk = inked(curve([...maneP, maneP[0]]) + ' Z', C.mane), forelock = inked(poly([H(-.04, -.08), H(.1, -.16), H(.12, -.06)]), C.mane);
  // tack
  let tack = '', seat = B([.12, 1.48]);
  if (o.saddle) { const sd = typeof o.saddle === 'object' ? o.saddle : {}; const cloth = sd.cloth || '#2f6fd1', cl0 = [B([-.15, 1.43]), B([.33, 1.44]), B([.36, 1.12]), B([-.12, 1.1])];
    tack += inked(poly(cl0), cloth) + inked(poly([B([-.08, 1.47]), B([.05, 1.5]), B([.3, 1.49]), B([.33, 1.43]), B([-.1, 1.42])]), '#5a3a22') + `<path d="M${pt(B([.2, 1.42]))} L${pt(B([.18, .86]))}" stroke="${INK}" stroke-width="${f1(w * .9)}"/>`;
    if (sd.number != null) { const c = B([.11, 1.25]); tack += `<text x="${f1(X(c))}" y="${f1(Y(c) + .055 * s)}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${f1(.17 * s)}" fill="#fff" stroke="${INK}" stroke-width="${f1(w * .35)}">${sd.number}</text>`; }
    seat = B([.1, 1.52]); }
  const bit = H(.48, .07);
  if (o.bridle !== false && (o.saddle || o.bridle || o.reins || o.cart)) { tack += `<path d="M${pt(H(-.01, -.07))} L${pt(H(.05, .19))} M${pt(H(.36, -.09))} L${pt(H(.4, .1))} L${pt(bit)}" fill="none" stroke="#3a2a22" stroke-width="${f1(w * .9)}" stroke-linecap="round"/>`; }
  let reins = ''; if (o.reins) { const R = o.reins, mid = [(X(bit) + R[0]) / 2, Math.max(Y(bit), R[1]) + .06 * s]; reins = `<path d="M${f1(X(bit))},${f1(Y(bit))} Q${f1(mid[0])},${f1(mid[1])} ${f1(R[0])},${f1(R[1])}" fill="none" stroke="#3a2a22" stroke-width="${f1(w * .8)}" stroke-linecap="round"/>`; }
  // cart (behind the horse): shafts to the shoulder, box, two wheels turning with the distance
  let cartB = '', cartF = ''; if (o.cart) { const ct = typeof o.cart === 'object' ? o.cart : {}, cx = -2.35, R = .5, ang = -(ct.dist || 0) / R + 0, col = ct.col || '#2f5fae', trim = ct.trim || '#f3efe4', whl = ct.wheel || '#c8352b';
    const wheel = (c, far) => { let sp = ''; for (let k = 0; k < 6; k++) { const a = ang + k * PI / 6 * 2; sp += `M${pt([c[0] + R * .9 * cos(a), c[1] + R * .9 * sin(a)])} L${pt([c[0] - R * .9 * cos(a), c[1] - R * .9 * sin(a)])} `; }
      return `<circle cx="${f1(X(c))}" cy="${f1(Y(c))}" r="${f1(R * s)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 3)}"/><circle cx="${f1(X(c))}" cy="${f1(Y(c))}" r="${f1(R * s)}" fill="none" stroke="${far ? mix(whl, INK, .35) : whl}" stroke-width="${f1(w * 1.4)}"/><path d="${sp}" stroke="${INK}" stroke-width="${f1(w * 1.3)}"/><path d="${sp}" stroke="${far ? mix(whl, INK, .35) : whl}" stroke-width="${f1(w * .5)}"/><circle cx="${f1(X(c))}" cy="${f1(Y(c))}" r="${f1(.08 * s)}" fill="${trim}" stroke="${INK}" stroke-width="${f1(w)}"/>`; };
    const cy0 = .55 + .015 * sin(TAU * (o.ph || 0) * 2), shaft = (dy, col2) => `<path d="M${pt([cx + .7, .95 + dy + cy0 - .55])} L${pt(B([.45, 1.02 + dy]))}" stroke="${INK}" stroke-width="${f1(w * 2.6)}" stroke-linecap="round"/><path d="M${pt([cx + .7, .95 + dy + cy0 - .55])} L${pt(B([.45, 1.02 + dy]))}" stroke="${col2}" stroke-width="${f1(w * 1.1)}" stroke-linecap="round"/>`;
    cartB = wheel([cx + .25, R], 1) + shaft(.03, '#7a4a2a');
    cartF = inked(poly([[cx - .95, cy0 + .05], [cx + .75, cy0 + .05], [cx + .8, cy0 + 1.05], [cx - 1.0, cy0 + 1.05]]), col) + inked(poly([[cx - .98, cy0 + 1.0], [cx + .8, cy0 + 1.0], [cx + .8, cy0 + 1.12], [cx - .98, cy0 + 1.12]]), trim) +
      `<path d="${poly([[cx - .8, cy0 + .22], [cx + .6, cy0 + .22], [cx + .6, cy0 + .82], [cx - .8, cy0 + .82]])}" fill="${trim}" stroke="${INK}" stroke-width="${f1(w * .7)}"/>` +
      (ct.label ? `<text x="${f1(X([cx - .1, 0]))}" y="${f1(Y([0, cy0 + .44]))}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${f1(.26 * s)}" fill="${col}">${ct.label}</text>` : '') +
      inked(poly([[cx + .35, cy0 + 1.12], [cx + .78, cy0 + 1.12], [cx + .78, cy0 + 1.5], [cx + .7, cy0 + 1.5], [cx + .7, cy0 + 1.2], [cx + .35, cy0 + 1.2]]), '#7a4a2a') + wheel([cx - .35, R], 0) + shaft(-.02, '#9a6238'); }
  const farCol = mix(C.body, INK, .28), farLegsCol = C.legs ? mix(C.legs, INK, .2) : farCol;
  const far = cartB + inked(ear(-.05), mix(C.body, INK, .25)) + leg('LH', farCol).replaceAll(C.legs || '#zzzzzz', farLegsCol) + leg('LF', farCol).replaceAll(C.legs || '#zzzzzz', farLegsCol) + tail;
  const nearL = leg('RH', C.body) + leg('RF', C.body), nearInk = (nearL.match(INKRE) || []).join('');
  const body = maneInk + bodyInk + nearInk + neckInk + headInk + earInk + bodyFill + `<path d="${poly(neckP)}" fill="${C.body}"/>` + clip + `<path d="${curve([...head, head[0]])} Z" fill="${C.body}"/>` + faceD + forelock + tack;
  const near = nearL.replace(INKRE, '') + cartF + reins;
  const toPx = q => [+f1(X(q)), +f1(Y(q))];
  return { svg: far + body + near, far, body, near, saddle: toPx(seat), bit: toPx(bit), withers: toPx(B([.3, 1.45])), neck: toPx([nr[0] + .25 * cos(na), nr[1] + .25 * sin(na) + .05]), P };
}
// FRONT and BACK views: the head and chest face the lens (front) or the rump and tail (back); legs lift in their gait order
function drawHorseFB(o) {
  const s = o.s || 300, gy = o.gy, x0 = o.x0 || 0, C = coatOf(o.coat || 'bay'), t = o.t || 0, gait = GAITS[o.gait] ? o.gait : 'stand', back = o.view === 'back';
  const P = pose(gait, o.ph || 0, t, o), w = (o.ink || .034) * s, X = x => x0 + s * 1.5 * x, Y = y => gy - s * (y + P.bob), pt = (x, y) => `${f1(X(x))},${f1(Y(y))}`;
  const inked = (d, fill) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(2 * w)}" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/>`;
  const el = (cx, cy, rx, ry) => `M${pt(cx - rx, cy)} A${f1(rx * s * 1.5)},${f1(ry * s)} 0 1,0 ${pt(cx + rx, cy)} A${f1(rx * s * 1.5)},${f1(ry * s)} 0 1,0 ${pt(cx - rx, cy)} Z`;
  const legFB = (x, k, col, far) => { const lift = P.hooves[k][1], top = 1.0, foot = lift + HOOF, low = o.socks && o.socks.includes(k) ? '#f4f1ea' : C.legs || col;
    const kneeY = .5 + lift * .6, d1 = `M${pt(x - .075, top)} L${pt(x + .075, top)} L${pt(x + .05, kneeY)} L${pt(x - .05, kneeY)} Z`, d2 = `M${pt(x - .045, kneeY)} L${pt(x + .045, kneeY)} L${pt(x + .04, foot)} L${pt(x - .04, foot)} Z`;
    return inked(d1, col) + inked(d2, far ? mix(low, INK, .2) : low) + inked(`M${pt(x - .065, foot)} L${pt(x + .065, foot)} L${pt(x + .07, foot - HOOF)} L${pt(x - .07, foot - HOOF)} Z`, C.hoof).replace(/Y/, ''); };
  const fy = y => y - P.bob;   // legs are drawn in ground space (no bob at the hoof)
  const Yg = y => gy - s * y, ptg = (x, y) => `${f1(X(x))},${f1(Yg(y))}`;
  const legG = (x, k, col, far) => { const lift = P.hooves[k][1], top = 1.0 + P.bob, foot = lift + HOOF, low = o.socks && o.socks.includes(k) ? '#f4f1ea' : C.legs || col, kneeY = .5 + lift * .6;
    const q = (a, b, c, d) => `M${ptg(...a)} L${ptg(...b)} L${ptg(...c)} L${ptg(...d)} Z`;
    return inked(q([x - .075, top], [x + .075, top], [x + .05, kneeY], [x - .05, kneeY]), col) + inked(q([x - .045, kneeY], [x + .045, kneeY], [x + .04, foot], [x - .04, foot]), far ? mix(low, INK, .2) : low) + inked(q([x - .065, foot], [x + .065, foot], [x + .07, foot - HOOF], [x - .07, foot - HOOF]), C.hoof); };
  const farCol = mix(C.body, INK, .28); let svg = '';
  if (!back) {
    svg += legG(-.13, 'LH', farCol, 1) + legG(.13, 'RH', farCol, 1) + inked(el(0, 1.12, .3, .32), C.body) + legG(-.17, 'LF', C.body) + legG(.17, 'RF', C.body);
    if (o.saddle) svg += inked(`M${pt(-.34, 1.42)} L${pt(.34, 1.42)} L${pt(.3, 1.3)} L${pt(-.3, 1.3)} Z`, (o.saddle.cloth || '#2f6fd1'));
    const hy = 1.62 + .05 * sin(P.neck * PI / 180) + (o.graze ? -.6 : 0), nod = P.neck - (GAITS[gait] || GAITS.stand).head;
    const headY = hy + nod * .004;
    svg += inked(`M${pt(-.12, 1.3)} L${pt(.12, 1.3)} L${pt(.1, headY)} L${pt(-.1, headY)} Z`, C.body) + inked(`M${pt(-.17, headY + .08)} L${pt(-.24, headY + .26)} L${pt(-.1, headY + .12)} Z`, C.body) + inked(`M${pt(.17, headY + .08)} L${pt(.24, headY + .26)} L${pt(.1, headY + .12)} Z`, C.body) +
      inked(`M${pt(-.15, headY + .1)} L${pt(.15, headY + .1)} L${pt(.1, headY - .42)} Q${pt(0, headY - .5)} ${pt(-.1, headY - .42)} Z`, C.body) + `<path d="M${pt(-.1, headY - .3)} L${pt(.1, headY - .3)} L${pt(.09, headY - .42)} Q${pt(0, headY - .49)} ${pt(-.09, headY - .42)} Z" fill="${C.muzzle}"/>` +
      `<circle cx="${f1(X(-.13))}" cy="${f1(Y(headY - .02))}" r="${f1(.03 * s)}" fill="${INK}"/><circle cx="${f1(X(.13))}" cy="${f1(Y(headY - .02))}" r="${f1(.03 * s)}" fill="${INK}"/>` +
      `<ellipse cx="${f1(X(-.045))}" cy="${f1(Y(headY - .42))}" rx="${f1(.018 * s)}" ry="${f1(.024 * s)}" fill="${INK}"/><ellipse cx="${f1(X(.045))}" cy="${f1(Y(headY - .42))}" rx="${f1(.018 * s)}" ry="${f1(.024 * s)}" fill="${INK}"/>` +
      inked(`M${pt(-.08, headY + .12)} L${pt(0, headY - .05)} L${pt(.08, headY + .12)} Z`, C.mane);
  } else {
    svg += legG(-.17, 'LF', farCol, 1) + legG(.17, 'RF', farCol, 1) + inked(el(0, 1.32, .14, .1), farCol) + inked(el(-.15, 1.15, .2, .3), C.body) + inked(el(.15, 1.15, .2, .3), C.body) + legG(-.15, 'LH', C.body) + legG(.15, 'RH', C.body);
    const sw = .06 * sin(t * (gait === 'stand' ? 1.1 : 2.4)); svg += inked(`M${pt(-.05, 1.36)} Q${pt(-.08 + sw, 1.0)} ${pt(-.06 + sw * 2, .55)} L${pt(.06 + sw * 2, .55)} Q${pt(.08 + sw, 1.0)} ${pt(.05, 1.36)} Z`, C.mane);
    if (o.saddle) svg += inked(`M${pt(-.3, 1.46)} L${pt(.3, 1.46)} L${pt(.28, 1.36)} L${pt(-.28, 1.36)} Z`, (o.saddle.cloth || '#2f6fd1'));
  }
  return { svg, far: '', body: svg, near: '', saddle: [+f1(X(0)), +f1(Y(1.48))], bit: [+f1(X(0)), +f1(Y(1.2))], withers: [+f1(X(0)), +f1(Y(1.45))], neck: [+f1(X(0)), +f1(Y(1.3))], P };
}
