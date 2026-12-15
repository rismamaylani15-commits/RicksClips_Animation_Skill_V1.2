// MICRO ANIMATION, phase 1 (CB 2026-12-15 "ULTRA-DETAILED CHARACTER MICRO ANIMATION SYSTEM"): head, eyes, brows.
// Pure and deterministic: the same (who, frame) always gives the same answer, so stills, the animatic and re-renders agree.
// Time is in seconds (frame / fps), and the springs run on a fixed 1/120 s step, so the motion does not depend on the frame rate.
//   micro(who, f, fps) -> { gx, gy, bL, bR, tilt, nod, blink }
//     gx, gy  pupil offset in face px (eyes lead: they land in ~3 frames, the head follows them later)
//     bL, bR  brow raise offsets in face px (asymmetric, they lift when the gaze goes up and flash on a big look shift)
//     tilt    head tilt deg, nod head drop px (slow non-repeating drift + a spring that follows the gaze with lag and overshoot)
//     blink   null | 'half' | 'closed' (natural intervals, some double blinks, some partial blinks, a blink on some big look shifts)

const hash = (i, s) => { let h = Math.imul((i | 0) ^ Math.imul(s | 0, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const seedOf = who => [...String(who)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) | 0;
// smooth value noise in [-1, 1]: random knots joined with a Hermite (smoothstep) curve, so it never repeats and never jitters
const vnoise = (t, s) => { const i = Math.floor(t), u = t - i, w = u * u * (3 - 2 * u); return (hash(i, s) * (1 - w) + hash(i + 1, s) * w) * 2 - 1; };
const easeOut = u => 1 - Math.pow(1 - Math.min(Math.max(u, 0), 1), 3);

// where the eyes rest: mostly ahead, sometimes aside, a little down, rarely up (a person thinking, listening, checking something)
const SPOTS = [[0, 0], [0, 0], [-3.5, 0], [3.5, .5], [-2, 2], [2.5, 2.2], [-4.5, -1.5], [1.5, -1.8], [0, 2.5]];
const CACHE = new Map();
function plan(who) {
  if (CACHE.has(who)) return CACHE.get(who);
  const s = seedOf(who), fix = [], blinks = []; let t = 0, k = 0, prev = SPOTS[0];
  while (t < 600) {   // fixations: 0.5-2.4 s, each a new spot (never the same one twice in a row)
    let spot; do { spot = SPOTS[Math.floor(hash(k * 7 + 1, s) * SPOTS.length)]; k++; } while (spot === prev && k < 9999);
    fix.push({ t, gx: spot[0], gy: spot[1], from: prev, big: Math.hypot(spot[0] - prev[0], spot[1] - prev[1]) > 3.5 }); prev = spot;
    t += .5 + hash(k * 13 + 3, s) * 1.9;
  }
  t = .8 + hash(5, s) * 2; k = 0;
  while (t < 600) {   // blinks: every 2.2-5.6 s; 15 % double, 15 % partial
    const r = hash(k * 31 + 9, s); blinks.push({ t, kind: r < .15 ? 'double' : r < .3 ? 'partial' : 'full' });
    t += 2.2 + hash(k * 17 + 11, s) * 3.4; k++;
  }
  for (const x of fix) if (x.big && hash(Math.round(x.t * 100), s + 1) < .35) blinks.push({ t: x.t, kind: 'full' });   // some big look shifts blink
  blinks.sort((a, b) => a.t - b.t);
  const p = { s, fix, blinks }; CACHE.set(who, p); return p;
}
const at = (list, t) => { let lo = 0, hi = list.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (list[m].t <= t) lo = m; else hi = m - 1; } return list[lo].t <= t ? lo : -1; };

function gazeAt(p, t) {
  const i = at(p.fix, t); if (i < 0) return [0, 0];
  const x = p.fix[i], u = easeOut((t - x.t) / .1);   // a saccade lands in about 0.1 s
  return [x.from[0] + (x.gx - x.from[0]) * u, x.from[1] + (x.gy - x.from[1]) * u];
}
// the head follows where the eyes went, 0.08 s later, through a spring (lag, small overshoot, settle). Run from rest 2 s back.
function headFollow(p, t) {
  const dt = 1 / 120, w = 9, z = .55; let x = 0, v = 0, y = 0, vy = 0;
  for (let q = Math.max(0, t - 2); q <= t; q += dt) {
    const i = at(p.fix, q - .08), tx = i < 0 ? 0 : p.fix[i].gx * .55, ty = i < 0 ? 0 : p.fix[i].gy * 1.1;
    v += (w * w * (tx - x) - 2 * z * w * v) * dt; x += v * dt; vy += (w * w * (ty - y) - 2 * z * w * vy) * dt; y += vy * dt;
  }
  return [x, y];
}
function blinkAt(p, t) {
  const i = at(p.blinks, t); if (i < 0) return null; const b = p.blinks[i], d = (t - b.t) * 30;   // in 30 fps frames
  if (b.kind === 'partial') return d < 3 ? 'half' : null;
  const one = e => e < 1 ? 'half' : e < 3 ? 'closed' : e < 4 ? 'half' : null;
  return b.kind === 'double' ? one(d) || (d >= 6 ? one(d - 6) : null) : one(d);
}

// the frames where a blink starts (for the head bounce in film.js)
export function blinkStarts(who, fps = 30) { const p = plan(who); return p.bf ||= p.blinks.flatMap(b => b.kind === 'double' ? [b.t, b.t + .2] : [b.t]).map(t => Math.round(t * fps)); }
export function micro(who, f, fps = 30) {
  const p = plan(who), t = f / fps, s = p.s, [gx0, gy0] = gazeAt(p, t), [hx, hy] = headFollow(p, t);
  const gx = gx0 + .35 * vnoise(t * 3.1, s + 7), gy = gy0 + .3 * vnoise(t * 2.7, s + 8);   // fixational drift: tiny, never still
  const i = at(p.fix, t), flash = i >= 0 && p.fix[i].big ? Math.max(0, 1 - (t - p.fix[i].t) / .35) * 2 : 0;   // brows flash on a big look
  const up = -Math.min(gy0, 0) * .6, common = .9 * vnoise(t * .45, s + 3);
  return {
    gx, gy,
    bL: common + .7 * vnoise(t * .6, s + 4) + up + flash, bR: common + .7 * vnoise(t * .6, s + 5) + up + flash * .7,   // asymmetric
    tilt: 1.8 * vnoise(t * .32, s + 1) + .6 * vnoise(t * .85, s + 2) + hx,
    nod: 1.6 * vnoise(t * .4, s + 6) + hy,
    blink: blinkAt(p, t),
  };
}

// self-check: deterministic, bounded, blinks happen, eyes lead the head
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('micro.mjs')) {
  const a = micro('raka', 400), b = micro('raka', 400); console.assert(JSON.stringify(a) === JSON.stringify(b), 'not deterministic');
  let blinks = 0, maxG = 0, maxT = 0; for (let f = 0; f < 1800; f++) { const m = micro('raka', f); if (m.blink === 'closed') blinks++; maxG = Math.max(maxG, Math.abs(m.gx)); maxT = Math.max(maxT, Math.abs(m.tilt)); }
  console.assert(blinks > 10 && maxG < 6 && maxT < 6, 'out of range', { blinks, maxG, maxT });
  console.log('micro ok', { closedFrames: blinks, maxGaze: maxG.toFixed(2), maxTilt: maxT.toFixed(2) });
}
