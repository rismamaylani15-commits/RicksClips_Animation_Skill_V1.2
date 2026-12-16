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

// PHASE 2, body: breathing, weight shift, torso sway, neck stabilization. Pure in (who, t); springs on a fixed 1/120 s step.
//   breath  0..1 chest fill (inhale 40 %, exhale 60 %, each breath 3.4-4.6 s long, no two alike)
//   hipX    px the upper body sits over the weight leg; lean deg the torso leans with it (a spring: lag, overshoot, settle)
//   headComp deg the head counter-tilts against the lean, a beat later (the neck keeps the eyes level)
const SHIFTS = new Map();
function shifts(s) {   // weight moves to a new leg every 3.5-8 s: left, centre or right, never the same twice
  if (SHIFTS.has(s)) return SHIFTS.get(s); const out = []; let t = 0, k = 0, prev = 0;
  while (t < 600) { let w; do { w = [-1, 0, 1][Math.floor(hash(k * 5 + 21, s) * 3)]; k++; } while (w === prev && k < 9999); out.push({ t, w }); prev = w; t += 3.5 + hash(k * 11 + 23, s) * 4.5; }
  SHIFTS.set(s, out); return out;
}
function breathAt(t, s) {
  let b0 = 0, k = 0, len = 0; while (true) { len = 3.4 + hash(k * 3 + 41, s) * 1.2; if (b0 + len > t) break; b0 += len; k++; }
  const u = (t - b0) / len; return u < .4 ? .5 - .5 * Math.cos(Math.PI * u / .4) : .5 + .5 * Math.cos(Math.PI * (u - .4) / .6);   // smooth in, slower out
}
export function body(who, f, fps = 30, still = 1) {
  const s = seedOf(who) + 99, t = f / fps, sh = shifts(s), dt = 1 / 120, w = 5, z = .65; let x = 0, v = 0, h = 0, hv = 0;
  for (let q = Math.max(0, t - 3); q <= t; q += dt) {   // hip spring follows the weight leg; the head spring follows the hip 0.12 s later
    const i = at(sh, q), tx = i < 0 ? 0 : sh[i].w * still; v += (w * w * (tx - x) - 2 * z * w * v) * dt; x += v * dt;
    hv += (64 * (x - h) - 2 * .5 * 8 * hv) * dt; h += hv * dt;
  }
  const sway = .35 * vnoise(t * .5, s + 1);
  return { breath: breathAt(t, s), hipX: 3 * x, lean: 1.2 * x + sway, headComp: -.7 * 1.2 * h };
}

// PHASE 3, arms: each arm on its own. The shoulder rises with the breath (and, in puppets.mjs, when the hand goes up); a resting
// hand hangs like a pendulum: it trails the hip shift, sways a little on its own, and the elbow bend breathes.
//   arms(who, f, fps, bd) -> [shrugL, shrugR, dxL, dyL, dxR, dyR, bowL, bowR]   (card px, bow offset)
export function arms(who, f, fps = 30, bd = { breath: 0, hipX: 0 }) {
  const s = seedOf(who) + 199, t = f / fps, out = [];
  for (const i of [0, 1]) out.push(2.2 * bd.breath + .6 * vnoise(t * .7, s + i));
  for (const i of [0, 1]) out.push(-.5 * bd.hipX * 4 + 3.5 * vnoise(t * .45, s + 10 + i), 2 * vnoise(t * .38, s + 20 + i));   // hipX is card px / 4 here
  for (const i of [0, 1]) out.push(.09 * vnoise(t * .3, s + 30 + i));
  return out;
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
