// Per-frame solver: turns a Script into frames of 3D joint positions, face values, object states
// and events. Order each frame: body (pelvis, yaw) -> objects -> feet (locked while planted, reach
// limited by lowering the pelvis, never by stretching the leg) -> torso with overlap springs ->
// hand targets (action/locomotion blend, drag springs, exact when gripping) -> Rigby2D solve
// (IK + physics) -> 3D reconstruction -> face (look-at, saccades, blinks).
import { Rig, DIM, LEG, ARM } from '../rig.mjs';
import { Spring, clamp, lerp, smooth, frame, hash, v3, add3, sub3, len3, lerp3, dot3, EASE } from './core.mjs';
import { STAND } from './script.mjs';

const SHOULDER_LAT = 22, HIP_LAT = 7;
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const softmin = (a, b, k = 3) => (a < b - 4 * k ? a : b < a - 4 * k ? b : -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k)));

/** Two-bone IK in 3D (arms): exact wrist when in reach, elbow in the plane of the pole vector. */
export function twoBone3(S, T, a, b, pole) {
  const d0 = sub3(T, S), dRaw = len3(d0) || 1e-6;
  const d = clamp(dRaw, Math.abs(a - b) + 1e-3, (a + b) * 0.9995);
  const dir = { x: d0.x / dRaw, y: d0.y / dRaw, z: d0.z / dRaw };
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  let p = sub3(pole, { x: dir.x * dot3(pole, dir), y: dir.y * dot3(pole, dir), z: dir.z * dot3(pole, dir) });
  const pl = len3(p);
  p = pl > 1e-6 ? { x: p.x / pl, y: p.y / pl, z: p.z / pl } : { x: 0, y: -1, z: 0 };
  const elbow = add3(add3(S, dir, a * cosA), p, a * sinA);
  const wrist = add3(S, dir, d);
  return { elbow, wrist, short: Math.max(0, dRaw - d) };
}

function active(list, t) {
  let seg = null;
  for (const s of list) if (s.t0 <= t && (s.t1 === undefined || t <= s.t1)) seg = s;
  return seg;
}

/** Ankle position and foot pitch on a swing from `m.from` to `m.to` (heel-toe roll, lift arc). */
function swing(m, t, F) {
  const u = clamp((t - m.t0) / (m.t1 - m.t0));
  const h = smooth(clamp((u - 0.08) / 0.84));
  const p = lerp3(m.from, m.to, h);
  const arc = Math.sin(Math.PI * clamp((u - 0.04) / 0.92)) ** 0.85;
  // toe-off: the heel rises first (foot rolls over the toe), heel strike: toes up just before landing
  const pitch = m.pivot ? (u < 0.3 ? -38 * EASE.sin(u / 0.3) : u < 0.8 ? lerp(-38, 14, smooth((u - 0.3) / 0.5)) : lerp(14, 6, (u - 0.8) / 0.2)) : 0;
  const roll = u < 0.3 ? DIM.foot * Math.sin((-pitch * Math.PI) / 180) * 0.8 : 0;
  p.y += Math.max(arc * m.lift, roll);
  return { p, pitch };
}

export function perform(S, { fps = 30, duration }) {
  const rig = new Rig();
  const ch = (n, t) => S.ch[n].at(t);
  const dt = 1 / fps;
  const N = Math.round(duration * fps);
  const sp = {
    lean: new Spring(0, 1.9, 0.42), chest: new Spring(0, 2.4, 0.45), head: new Spring(0, 2.6, 0.5), sq: new Spring(1, 3.2, 0.3),
    hyaw: new Spring(0, 2.2, 0.75), hpitch: new Spring(0, 2.2, 0.75), lk: [new Spring(0, 7, 0.9), new Spring(0, 7, 0.9), new Spring(1, 7, 0.9)],
    hand: { l: [new Spring(0, 4.2, 0.55), new Spring(0, 4.2, 0.55), new Spring(0, 4.2, 0.55)], r: [new Spring(0, 4.2, 0.55), new Spring(0, 4.2, 0.55), new Spring(0, 4.2, 0.55)] },
  };
  // blinks: natural rhythm plus one at the start of each turn
  const blinks = [];
  for (let t = 1.1, i = 0; t < duration; i++) { blinks.push(t); t += 2.1 + 2.2 * hash(i, 3); }
  for (let i = 1; i < S.ch.th.k.length; i++) if (Math.abs(S.ch.th.k[i].v - S.ch.th.k[i - 1].v) > 30) blinks.push(S.ch.th.k[i - 1].t + 0.02);
  blinks.sort((a, b) => a - b);

  let prevPel = null, prevVel = v3(), s = 0, prevTh = ch('th', 0);
  const frames = [];
  const handPrev = { l: null, r: null }, prevElbow = { l: null, r: null };
  for (let i = 0; i <= N; i++) {
    const t = i / fps;
    const th = ch('th', t);
    const { F, L } = frame(th);
    const pel = v3(ch('px', t), ch('py', t) + ch('bob', t), ch('pz', t));
    const vel = prevPel ? { x: (pel.x - prevPel.x) / dt, y: (pel.y - prevPel.y) / dt, z: (pel.z - prevPel.z) / dt } : v3();
    const acc = prevPel ? { x: (vel.x - prevVel.x) / dt, y: (vel.y - prevVel.y) / dt, z: (vel.z - prevVel.z) / dt } : v3();
    if (prevPel) s += dot3(sub3(pel, prevPel), F) + (wrap(th - prevTh) * Math.PI / 180) * 0; // forward distance travelled
    const body = { t, pel, th, F, L, s };

    // ---- objects (held ones are placed relative to the body)
    const objs = {};
    for (const [name, segs] of Object.entries(S.objects)) { const seg = active(segs, t); if (seg) objs[name] = seg.fn(t, body); }
    body.objs = objs;

    // ---- feet
    const feet = {};
    for (const side of ['l', 'r']) {
      const fd = S.feet[side];
      const mv = fd.moves.find((m) => m.t0 <= t && t <= m.t1);
      const fr = active(S.free[side], t);
      let p, pitch = 0, contact = false;
      if (fr) { const r = fr.fn(t, body); p = r.p ?? r; pitch = r.pitch ?? 0; }
      else if (mv) ({ p, pitch } = swing(mv, t, F));
      else {
        // planted where the latest move or landing put it
        let last = [...fd.moves].reverse().find((m) => m.t1 < t);
        const landed = [...S.free[side]].reverse().find((w) => w.land && w.t1 < t);
        if (landed && (!last || landed.t1 > last.t1)) last = { t1: landed.t1, to: landed.land };
        p = last ? { ...last.to } : { ...(fd.start ??= { ...(fd.moves[0]?.from ?? fd.plant) }) };
        contact = true;
        if (last && t - last.t1 < 0.09) pitch = 6 * (1 - (t - last.t1) / 0.09); // foot slap after heel strike
      }
      feet[side] = { p, pitch, contact };
    }
    // pelvis never higher than the planted legs can reach (lower it, don't stretch the leg)
    let yMax = Infinity;
    for (const side of ['l', 'r']) {
      const f = feet[side];
      const hip = add3(pel, L, side === 'l' ? HIP_LAT : -HIP_LAT);
      const dxz = Math.hypot(f.p.x - hip.x, f.p.z - hip.z);
      const reach = LEG * 0.975;
      if (f.contact) yMax = Math.min(yMax, f.p.y + Math.sqrt(Math.max(0, reach * reach - dxz * dxz)));
    }
    if (yMax < Infinity) pel.y = softmin(pel.y, yMax, 2.5);
    for (const side of ['l', 'r']) {
      const f = feet[side];
      if (f.contact) continue;
      const hip = add3(pel, L, side === 'l' ? HIP_LAT : -HIP_LAT);
      const d = sub3(f.p, hip), l = len3(d), max = LEG * 0.985;
      if (l > max) f.p = add3(hip, d, max / l); // a swinging foot is pulled in, never the leg stretched
    }

    // ---- torso with overlap: lean lags behind speed changes and overshoots on stops
    const accF = dot3(acc, F);
    const lean = sp.lean.step(ch('lean', t) + clamp(-accF * 0.01, -10, 10), dt);
    const chestLean = ch('chest', t) + sp.chest.step((lean - ch('lean', t)) * 0.7, dt);
    const headPitch = sp.head.step(ch('head', t) + clamp(-acc.y * 0.006, -12, 12) - (lean - ch('lean', t)) * 0.5, dt);
    const sq = clamp(sp.sq.step(ch('sq', t) + clamp(-acc.y * 0.00005, -0.03, 0.03), dt), 0.87, 1.13);

    rig.reset();
    rig.bone('root').x = s;
    rig.bone('hips').y = pel.y;
    rig.bone('spine').rotation = 90 - lean;
    rig.bone('spine').scale_x = sq;
    rig.bone('chest').rotation = -chestLean;
    rig.bone('chest').scale_x = sq;
    rig.bone('head').rotation = lean + chestLean - headPitch;
    for (const side of ['l', 'r']) {
      const f = feet[side];
      const ik = rig.bone(`legik_${side}`);
      ik.x = s + dot3(sub3(f.p, pel), F);
      ik.y = f.p.y;
      rig.bone(`foot_${side}`).rotation = f.pitch; // world pitch (foot bone ignores parent rotation)
    }
    rig.solve(0); // place the torso to find the shoulders
    const toW = (p, lat) => ({ x: pel.x + F.x * (p.x - s) + L.x * lat, y: p.y, z: pel.z + F.z * (p.x - s) + L.z * lat });

    // ---- hands
    const hands = {};
    for (const side of ['l', 'r']) {
      const sgn = side === 'l' ? 1 : -1;
      const sh = toW(rig.at(`upperarm_${side}`), sgn * SHOULDER_LAT);
      const a = ((ch(side === 'l' ? 'swingL' : 'swingR', t) + 5 * ch('armIdle', t) + Math.sin(t * 2.1 + sgn) * 1.5) * Math.PI) / 180;
      const r = ch('reach', t) * ARM;
      const loco = add3(add3(add3(sh, F, Math.sin(a) * r), v3(0, 1, 0), -Math.cos(a) * r), L, sgn * 6);
      const seg = active(S.hand[side], t);
      const w = ch(side === 'l' ? 'wL' : 'wR', t);
      const act = seg ? seg.fn(t, body) : loco;
      const target = w > 0 ? lerp3(loco, act, w) : loco;
      const grip = !!seg?.grip && w > 0.98;
      const hs = sp.hand[side];
      if (grip || !handPrev[side]) { hs[0].v = target.x; hs[1].v = target.y; hs[2].v = target.z; hs[0].vel = hs[1].vel = hs[2].vel = 0; }
      else { hs[0].step(target.x, dt); hs[1].step(target.y, dt); hs[2].step(target.z, dt); }
      // exact when gripping or pressing on something; follow-through drag otherwise
      let p = grip ? target : v3(hs[0].v, hs[1].v, hs[2].v);
      if (!grip) { const d = sub3(p, sh), l = len3(d); if (l > ARM * 0.985) p = add3(sh, d, (ARM * 0.985) / l); }
      handPrev[side] = p;
      hands[side] = { p, sh, grip, obj: grip ? seg.obj : null };
      const ik = rig.bone(`armik_${side}`);
      ik.x = s + dot3(sub3(p, pel), F);
      ik.y = p.y;
    }
    // full-body reach: when a hand that holds or touches something is out of reach, the spine bends
    // (searching the lean that brings the shoulders closest) and then the knees bend
    const pose = (e, drop) => {
      rig.bone('hips').y = pel.y - drop;
      rig.bone('spine').rotation = 90 - lean - e * 0.6;
      rig.bone('chest').rotation = -chestLean - e * 0.4;
      rig.bone('head').rotation = lean + chestLean + e - headPitch;
      rig.solve(0);
      let over = 0;
      for (const side of ['l', 'r']) {
        const w = ch(side === 'l' ? 'wL' : 'wR', t);
        if (w < 0.5) continue;
        const sh = toW(rig.at(`upperarm_${side}`), (side === 'l' ? 1 : -1) * SHOULDER_LAT);
        over = Math.max(over, (len3(sub3(hands[side].p, sh)) - ARM * 0.97) * w);
      }
      return over;
    };
    let extraLean = 0, drop = 0, over = pose(0, 0);
    for (let it = 0; it < 12 && over > 0.2; it++) {
      const a = pose(extraLean + 3, drop), b = pose(extraLean - 3, drop);
      if (Math.min(a, b) >= over) break;
      if (a < b) { extraLean += 3; over = a; } else { extraLean -= 3; over = b; }
      if (Math.abs(extraLean) > 33) break;
    }
    if (over > 0.2) { drop = Math.min(over * 1.2, 22); over = pose(extraLean, drop); }
    pose(extraLean, drop);
    pel.y -= drop;
    rig.solve(dt); // leg IK + physics (bandana tails, hair tuft)

    // ---- 3D joints
    const J = {};
    J.pelvis = pel;
    J.spineMid = toW(rig.tip('spine'), 0);
    J.chestTop = toW(rig.tip('chest'), 0);
    J.neckTop = toW(rig.tip('neck'), 0);
    J.head = toW(rig.at('head', 28, 0), 0);
    J.headUp = toW(rig.at('head', 40, 0), 0);
    for (const n of ['tail1', 'tail2', 'tuft1', 'tuft2']) { J[n] = toW(rig.at(n), 0); J[n + 'T'] = toW(rig.tip(n), 0); }
    const ikErr = {};
    for (const side of ['l', 'r']) {
      const sgn = side === 'l' ? 1 : -1;
      const fl = dot3(sub3(feet[side].p, pel), L), hl = dot3(sub3(hands[side].p, pel), L);
      J['hip_' + side] = toW(rig.at(`thigh_${side}`), sgn * HIP_LAT);
      J['knee_' + side] = toW(rig.tip(`thigh_${side}`), lerp(sgn * HIP_LAT, fl, 0.5));
      J['ankle_' + side] = toW(rig.tip(`shin_${side}`), fl);
      J['toe_' + side] = toW(rig.tip(`foot_${side}`), fl);
      J['shoulder_' + side] = toW(rig.at(`upperarm_${side}`), sgn * SHOULDER_LAT);
      // elbows point back, down and a little out: pole vector in the body frame
      // keep the elbow on the side it was last frame (no flipping when the hand passes the shoulder)
      let pole = add3(add3(v3(0, -0.7, 0), F, -0.75), L, sgn * 0.45);
      const prevE = prevElbow[side];
      if (prevE) { const d = sub3(prevE, J['shoulder_' + side]); const l = len3(d) || 1; pole = add3(pole, d, 1.6 / l); }
      const arm = twoBone3(J['shoulder_' + side], hands[side].p, DIM.upper, DIM.fore, pole);
      J['elbow_' + side] = arm.elbow;
      prevElbow[side] = { ...arm.elbow };
      J['wrist_' + side] = arm.wrist;
      ikErr['leg_' + side] = len3(sub3(J['ankle_' + side], feet[side].p));
      ikErr['arm_' + side] = len3(sub3(J['wrist_' + side], hands[side].p));
      void hl;
    }

    // ---- face: look-at with head lag, quick eye saccades, blinks
    const lk = active(S.look, t);
    let headYaw = ch('headYaw', t), lookPitch = 0, eyeYaw = 0, eyePitch = 0;
    if (lk) {
      const d = sub3(lk.fn(t, body), J.head);
      const rel = wrap((Math.atan2(d.z, d.x) * 180) / Math.PI - th);
      const pit = (Math.atan2(-d.y, Math.hypot(d.x, d.z)) * 180) / Math.PI;
      const relC = clamp(Math.abs(rel) > 120 ? 0 : rel, -90, 90);
      headYaw += clamp(relC * 0.55, -55, 55);
      lookPitch = clamp(pit * 0.45, -20, 25);
      eyeYaw = relC; eyePitch = pit;
    }
    const hy = sp.hyaw.step(headYaw, dt), hp = sp.hpitch.step(lookPitch, dt);
    // eyes: a unit vector toward the target (straight at the camera, +z, when nothing is looked at)
    const ld = lk ? sub3(lk.fn(t, body), J.head) : v3(0, 0, 1);
    const ll = len3(ld) || 1;
    const look = v3(sp.lk[0].step(ld.x / ll, dt), sp.lk[1].step(ld.y / ll, dt), sp.lk[2].step(ld.z / ll, dt));
    let blink = 0;
    for (const b of blinks) { const u = (t - b) / 0.14; if (u >= 0 && u <= 1) blink = Math.max(blink, Math.sin(Math.PI * u)); }
    blink *= 1 - ch('blinkLock', t);

    frames.push({
      i, t, th, F, L, pel, s, J, ikErr,
      feet: { l: { ...feet.l }, r: { ...feet.r } },
      hands: { l: { p: hands.l.p, grip: hands.l.grip, obj: hands.l.obj }, r: { p: hands.r.p, grip: hands.r.grip, obj: hands.r.obj } },
      torso: { lean: lean + extraLean, chestLean, sq, extraLean, headPitch: headPitch + hp, hsq: ch('hsq', t) },
      face: { yaw: th + hy, pitch: headPitch + hp, eye: ch('eye', t) * (1 - blink), pup: ch('pup', t), look,
        browY: ch('browY', t), browA: ch('browA', t), mOpen: ch('mOpen', t), mSmile: ch('mSmile', t), mWide: ch('mWide', t), teeth: ch('teeth', t), sweat: ch('sweat', t) },
      objs,
      events: S.events.filter((e) => e.t > t - dt + 1e-9 && e.t <= t + 1e-9),
    });
    prevVel = vel; prevPel = { ...pel }; prevTh = th;
  }
  return frames;
}
