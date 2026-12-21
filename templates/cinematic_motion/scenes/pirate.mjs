// The prototype performance: one pirate walks in, picks up a cannonball, carries and loads it,
// turns, fetches the rammer, rams the charge, is startled when the cannon fires, faces the camera,
// runs off and hops onto a barrel, then wipes his brow. Positions are deck pixels (1 px = PX m),
// x along the deck, z toward the camera.
import { Script, STAND } from '../src/motion/script.mjs';
import { EASE, smooth, clamp, lerp, lerp3, add3, sub3, len3, norm3, v3, frame } from '../src/motion/core.mjs';

export const SET = {
  ballR: 13.5,
  ball0: v3(-282, 13.5, 0),
  pile: [v3(-318, 13.5, -92), v3(-291, 13.5, -94), v3(-305, 36, -93)],
  muzzle: v3(-60, 78, -30), bore: 13, // cannon points to -x, muzzle mouth at x=-60
  rodLen: 205, rodBottom: v3(-440, 2, -14), rodTop: v3(-468, 204, -22),
  post: v3(-480, 0, -30),
  barrel: v3(335, 0, -30), barrelR: 33, barrelH: 92,
  boomAt: null,
};
const up = v3(0, 1, 0);
const rel = (b, u, y, lat = 0) => ({ x: b.pel.x + b.F.x * u + b.L.x * lat, y, z: b.pel.z + b.F.z * u + b.L.z * lat });
const relP = (b, u, dy, lat = 0) => rel(b, u, b.pel.y + dy, lat);
const yawTo = (from, to, near = 0) => { let a = (Math.atan2(to.z - from.z, to.x - from.x) * 180) / Math.PI; while (a - near > 180) a -= 360; while (a - near < -180) a += 360; return a; };
const rodAt = (h) => lerp3(SET.rodBottom, SET.rodTop, h / SET.rodLen);
const u01 = (t, a, b) => clamp((t - a) / (b - a));

export function build() {
  const S = new Script({ x: -560, th: 0 });
  const C = S.ch;
  const ballSide = (b, ball, side, back = 0) => add3(add3(ball, b.L, (side === 'l' ? 1 : -1) * (SET.ballR + 6)), b.F, -back);

  // ---- 1. walk in, looking ahead, then at the ball
  S.lookAt(() => v3(0, 150, 300));
  S.walk(-322, 'walk');
  const tStop = S.t;
  S.lookAt(() => SET.ball0, tStop - 0.5);
  C.head.move(tStop - 0.4, tStop + 0.2, 14);
  S.wait(0.35);

  // ---- 2. pick up the cannonball (anticipation, squat, grip, heavy lift)
  const p0 = S.t, pBend = p0 + 0.25, pGrip = p0 + 0.8, pLift0 = p0 + 1.0, pLift1 = p0 + 1.65;
  C.py.move(p0, pBend, STAND + 2, 'io').to(pGrip - 0.05, 47, 'io').to(pLift0, 45, 'io').to(pLift1, STAND - 5, 'io');
  C.lean.move(p0, pBend, -4, 'io').to(pGrip - 0.05, 46, 'io').hold(pLift0).to(pLift1, -8, 'io');
  C.chest.move(p0, pGrip - 0.05, 8).hold(pLift0).to(pLift1, -2);
  C.head.move(pBend, pGrip, 22).hold(pLift0 + 0.1).to(pLift1, 2);
  C.sq.move(pGrip, pLift0, 0.96).to(pLift1, 1.02, 'io').to(pLift1 + 0.25, 1, 'elastic');
  C.teeth.move(pGrip, pLift0, 1).hold(pLift1).to(pLift1 + 0.3, 0);
  C.browA.move(pGrip, pLift0, -14).hold(pLift1).to(pLift1 + 0.3, 0);
  C.eye.move(pGrip, pLift0, 0.55).hold(pLift1).to(pLift1 + 0.3, 1);
  C.mSmile.move(pGrip, pLift0, -0.5).hold(pLift1).to(pLift1 + 0.3, 0.1);
  C.sweat.move(pLift0, pLift1, 0.8).to(pLift1 + 1.5, 0);
  C.armIdle.move(p0, pBend, 0);
  for (const s of ['l', 'r']) {
    C[s === 'l' ? 'wL' : 'wR'].move(pBend + 0.12, pGrip - 0.04, 1, 'io');
    S.handTo(s, pBend, pGrip, (t, b) => ballSide(b, SET.ball0, s));
  }
  const carryRel = (b) => relP(b, 30, 24, 0);
  S.obj('ball', 0, () => ({ pos: SET.ball0, visible: true }));
  S.obj('ball', pGrip, (t, b) => {
    const u = EASE.io(u01(t, pLift0, pLift1));
    const pos = lerp3(SET.ball0, carryRel(b), u);
    pos.y += Math.sin(Math.PI * u) * 6;
    return { pos, visible: true, held: true };
  });
  for (const s of ['l', 'r']) S.hand[s].push({ t0: pGrip, grip: true, obj: 'ball', fn: (t, b) => ballSide(b, b.objs.ball.pos, s) });
  S.event('grab', pGrip, { what: 'ball' });
  S.lookAt(() => v3(-130, 120, 200), pLift1 - 0.2);
  S.t = pLift1 + 0.1;

  // ---- 3. carry it to the cannon (heavier, slower gait, leaning back)
  S.walk(-112, 'carry');
  S.lookAt(() => SET.muzzle, S.t - 0.6);
  // ---- 4. load: turn toward the muzzle, dip (anticipation), push it in, follow through
  const l0 = S.t, aim = yawTo(v3(-112, 0, 0), SET.muzzle, S.th);
  C.th.move(l0, l0 + 0.3, aim); S.th = aim;
  const lDip = l0 + 0.35, lPush = l0 + 0.75, lIn = l0 + 1.0, lBack = l0 + 1.45;
  C.py.move(l0, lDip, STAND - 12, 'io').to(lPush, STAND - 8, 'io').hold(lIn).to(lBack, STAND, 'io');
  C.lean.move(l0, lDip, -6).to(lPush, 24, 'back').hold(lIn).to(lBack, 0, 'io');
  const mouthOut = add3(SET.muzzle, v3(-1, 0, 0), SET.ballR + 2), mouthIn = add3(SET.muzzle, v3(1, 0, 0), 26);
  S.obj('ball', l0, (t, b) => {
    const d = u01(t, l0, lDip), p = u01(t, lDip, lPush), q = u01(t, lPush, lIn);
    let pos = relP(b, 30, 24 - 8 * EASE.sin(d), 0);
    pos = lerp3(pos, mouthOut, EASE.io(p));
    pos = lerp3(pos, mouthIn, EASE.in(q));
    return { pos, visible: t < lIn + 0.02, held: t < lPush };
  });
  for (const s of ['l', 'r']) {
    S.hand[s].push({ t0: l0, t1: lPush, grip: true, obj: 'ball', fn: (t, b) => ballSide(b, b.objs.ball.pos, s, 4) });
    S.hand[s].push({ t0: lPush + 1e-6, fn: (t, b) => ballSide(b, add3(mouthOut, v3(1, 0, 0), 6), s, 6) });
    C[s === 'l' ? 'wL' : 'wR'].move(lPush, lBack + 0.1, 0, 'io');
  }
  S.event('clunk', lIn - 0.02, { what: 'ball in barrel' });
  C.mSmile.move(lIn, lBack, 0.5); C.armIdle.move(lBack, lBack + 0.3, 1);
  S.t = lBack;

  // ---- 5. turn round, walk to the rammer
  S.lookAt(() => SET.rodTop, S.t - 0.1);
  S.turn(180, 0.75, { lead: 'l' });
  S.walk(-405, 'walk');
  // ---- 6. grab the rammer (reach, two-hand grip) and lift it upright
  const g0 = S.t, aimRod = yawTo(v3(-405, 0, 0), rodAt(100), 180);
  C.th.move(g0, g0 + 0.2, aimRod); S.th = aimRod;
  const gGrip = g0 + 0.45, gUp = g0 + 1.1;
  C.lean.move(g0, gGrip - 0.05, 16).to(gUp, 0);
  C.py.move(g0, gGrip, STAND - 6).to(gUp, STAND, 'io');
  C.armIdle.move(g0, g0 + 0.2, 0);
  const hLow = 92, hHigh = 124;
  S.handTo('r', g0, gGrip, () => rodAt(hLow));
  S.handTo('l', g0, gGrip, () => rodAt(hHigh));
  C.wR.move(g0, gGrip - 0.1, 1); C.wL.move(g0 + 0.05, gGrip - 0.06, 1);
  S.event('grab', gGrip, { what: 'rammer' });
  // rod pose: grip point 'rear' (lower hand), direction; the upper hand slides along the rod
  const restDir = norm3(sub3(SET.rodTop, SET.rodBottom));
  const rod = { rear: null };
  const rearUpright = (b) => relP(b, 26, 10, -4);
  const dirUpright = (b) => norm3(add3(up, b.F, 0.12));
  const rodState = (rear, dir, grip = hLow) => ({ rear, dir, grip, bottom: add3(rear, dir, -grip), tip: add3(rear, dir, SET.rodLen - grip), visible: true });
  S.obj('rod', 0, () => rodState(rodAt(hLow), restDir));
  S.obj('rod', gGrip, (t, b) => {
    const u = EASE.io(u01(t, gGrip, gUp));
    return rodState(lerp3(rodAt(hLow), rearUpright(b), u), norm3(lerp3(restDir, dirUpright(b), u)));
  });
  const gripAlong = (b, d) => add3(b.objs.rod.rear, b.objs.rod.dir, d);
  S.hand.r.push({ t0: gGrip, grip: true, obj: 'rod', fn: (t, b) => gripAlong(b, 0) });
  S.hand.l.push({ t0: gGrip, grip: true, obj: 'rod', fn: (t, b) => gripAlong(b, lerp(hHigh - hLow, 34, smooth(u01(t, gGrip, gUp)))) });
  S.t = gUp;
  // ---- 7. turn back holding it, step in while lowering the tip into the muzzle
  S.lookAt(() => SET.muzzle, S.t);
  S.turn(0, 0.7, { lead: 'r' });
  const ramX = -222;
  S.walk(ramX, 'shuffle');
  const r0 = S.t, aimRam = yawTo(v3(ramX, 0, 0), SET.muzzle, S.th);
  C.th.move(r0 - 0.3, r0, aimRam); S.th = aimRam;
  const rLow = r0 + 0.45;
  // rammer is aimed at the bore; how deep the tip goes follows from where the body puts the hands
  const ramRear = { u: new (C.px.constructor)(14) };
  ramRear.u.move(r0, rLow, 26);
  const pushes = [[rLow + 0.15, rLow + 0.42, rLow + 0.75], [rLow + 0.85, rLow + 1.1, rLow + 1.45]];
  for (const [a, b2, c] of pushes) {
    ramRear.u.move(a, a + 0.12, 18, 'io').to(b2, 34, 'back').to(c, 24, 'io'); // pull back, ram, return
    C.px.move(a, a + 0.12, ramX - 4).to(b2, ramX + 13, 'back').to(c, ramX, 'io');
    C.lean.move(a, a + 0.12, -6).to(b2, 18, 'back').to(c, 4, 'io');
    C.py.move(a, a + 0.12, STAND - 4).to(b2, STAND - 10, 'io').to(c, STAND - 4, 'io');
    S.event('thunk', b2 - 0.05, { what: 'rammer' });
  }
  C.teeth.move(rLow, rLow + 0.2, 1).hold(pushes[1][2]).to(pushes[1][2] + 0.2, 0);
  C.browA.move(rLow, rLow + 0.2, -10).hold(pushes[1][2]).to(pushes[1][2] + 0.2, 0);
  const rEnd = pushes[1][2];
  const rOut = rEnd + 0.35, rToss = rOut + 0.35, rLand = rToss + 0.55;
  const lowered = (b, t) => {
    const rear = relP(b, ramRear.u.at(t), 8, -3);
    return { rear, dir: norm3(sub3(add3(SET.muzzle, v3(1, 0, 0), 40), rear)) };
  };
  S.obj('rod', gUp, (t, b) => {
    const up0 = { rear: rearUpright(b), dir: dirUpright(b) };
    const lw = lowered(b, t);
    const u = EASE.io(u01(t, r0, rLow)), o = EASE.io(u01(t, rEnd, rOut));
    let rear = lerp3(up0.rear, lw.rear, u), dir = norm3(lerp3(up0.dir, lw.dir, u));
    // pull it out and swing it up over the shoulder for the toss
    rear = lerp3(rear, relP(b, 10, 14, -3), o);
    dir = norm3(lerp3(dir, norm3(add3(up, b.F, -0.5)), o));
    // the lower hand slides down the pole as it is lowered (more reach), and back up for the toss
    return rodState(rear, dir, lerp(lerp(hLow, 58, u), hLow, o));
  });
  let release = null;
  S.obj('rod', rToss, (t, b) => {
    release ??= { b: { ...b }, rear: relP(b, 10, 14, -3), dir: norm3(add3(up, b.F, -0.5)) };
    const start = rodState(release.rear, release.dir, hLow);
    const endBottom = v3(-430, 4, 22), endDir = v3(1, 0, 0.05);
    const u = u01(t, rToss, rLand), fall = EASE.in(u);
    const mid0 = add3(start.bottom, start.dir, SET.rodLen / 2), mid1 = add3(endBottom, norm3(endDir), SET.rodLen / 2);
    const mid = lerp3(mid0, mid1, fall); mid.y += Math.sin(Math.PI * u) * 40 + (u >= 1 ? 0 : 0);
    const bounce = t > rLand ? Math.exp(-(t - rLand) * 9) * Math.abs(Math.sin((t - rLand) * 22)) * 7 : 0;
    mid.y += bounce;
    const dir = norm3(lerp3(start.dir, norm3(endDir), fall));
    return { ...rodState(add3(mid, dir, -SET.rodLen / 2 + hLow), dir), held: false };
  });
  S.hand.r.push({ t0: r0, grip: true, obj: 'rod', fn: (t, b) => gripAlong(b, 0) });
  S.hand.l.push({ t0: r0, grip: true, obj: 'rod', fn: (t, b) => gripAlong(b, 34) });
  S.hand.r.push({ t0: rToss, fn: (t, b) => relP(b, -10 - 20 * smooth(u01(t, rToss, rToss + 0.2)), 70) });
  S.hand.l.push({ t0: rToss, fn: (t, b) => relP(b, -4, 60, 8) });
  C.wR.move(rToss + 0.05, rToss + 0.75, 0); C.wL.move(rToss, rToss + 0.65, 0);
  C.lean.move(rEnd, rToss, -12, 'antic').to(rToss + 0.3, 6, 'back').to(rToss + 0.7, 0);
  S.event('whoosh', rToss, { what: 'rammer toss' });
  S.event('clatter', rLand, { what: 'rammer on deck' });
  C.armIdle.move(rToss + 0.3, rToss + 0.6, 1);
  S.t = rToss + 0.1;
  C.th.move(S.t, S.t + 0.25, 0); S.th = 0;
  S.lookAt(() => SET.muzzle, S.t);
  S.wait(0.25);
  // ---- 8. back up a little, then lean in, curious, hands behind the back
  S.walk(-268, 'shuffle');
  const c0 = S.t, cIn = c0 + 0.7;
  C.lean.move(c0, cIn, 15, 'io'); C.chest.move(c0, cIn, 6); C.head.move(c0, cIn, -6);
  C.py.move(c0, cIn, STAND - 3);
  C.armIdle.move(c0, c0 + 0.2, 0);
  for (const s of ['l', 'r']) { S.handTo(s, c0, undefined, (t, b) => relP(b, -22, 16, s === 'l' ? 7 : -7)); C[s === 'l' ? 'wL' : 'wR'].move(c0, cIn, 1); }
  C.browY.move(c0, cIn, 0.6); C.browA.move(c0, cIn, 8); C.mSmile.move(c0, cIn, -0.1); C.mWide.move(c0, cIn, 0.6);

  // ---- 9. BOOM: startle jump (no anticipation: a reflex), land squashed, face the camera
  const tb = cIn + 0.35; SET.boomAt = tb;
  S.event('boom', tb, { what: 'cannon fires' });
  S.obj('ball', tb, (t) => ({ pos: add3(SET.muzzle, v3(-1, 0, 0), (t - tb) * 1600), visible: t < tb + 1.2 }));
  const j0 = tb + 0.05, jTop = tb + 0.32, jLand = tb + 0.62, jSet = tb + 1.05;
  C.py.move(j0, j0 + 0.12, STAND + 34, 'snap').to(jTop, STAND + 52, 'out').to(jLand, STAND - 16, 'in').to(jSet, STAND, 'elastic');
  C.sq.move(j0, j0 + 0.1, 1.1, 'snap').to(jLand - 0.06, 1.04).to(jLand, 0.88, 'in').to(jSet, 1, 'elastic');
  C.hsq.move(j0, j0 + 0.1, 1.06, 'snap').to(jLand, 0.95).to(jSet, 1, 'elastic');
  C.lean.move(j0, j0 + 0.12, -16, 'snap').to(jLand, -4).to(jSet, 0, 'elastic');
  C.head.move(j0, j0 + 0.1, -18, 'snap').to(jSet, 0, 'elastic');
  C.chest.move(j0, j0 + 0.1, -4, 'snap').to(jSet, 0, 'io');
  C.px.move(j0, jLand, -280, 'out');
  C.eye.move(tb, j0, 1.45, 'snap'); C.pup.move(tb, j0, 0.55, 'snap'); C.mOpen.move(tb, j0, 0.95, 'snap'); C.mWide.move(tb, j0, 0.8, 'snap');
  C.browY.move(tb, j0, 1.2, 'snap'); C.browA.move(tb, j0, 14, 'snap'); C.blinkLock.move(tb, j0, 1, 'snap'); C.mSmile.move(tb, j0, -0.3);
  for (const s of ['l', 'r']) {
    const k = s === 'l' ? 1 : -1;
    S.handTo(s, j0, undefined, (t, b) => relP(b, (k > 0 ? -34 : 44) + Math.sin(t * 38 + k) * 3, k > 0 ? 112 : 100, k * 12)); // near hand up and away from the face
  }
  C.wL.hold(j0).to(j0 + 0.08, 1, 'snap').hold(jLand).to(jSet + 0.2, 0, 'io');
  C.wR.hold(j0).to(j0 + 0.1, 1, 'snap').hold(jLand + 0.05).to(jSet + 0.25, 0, 'io');
  C.armIdle.move(jLand, jSet, 1);
  const landSt = S.stance(-280, 0);
  for (const s of ['l', 'r']) {
    const k = s === 'l' ? 1 : -1, from = { ...S.feet[s].plant };
    S.freeFoot(s, j0 + 0.04, jLand, (t, b) => {
      const air = relP(b, 6 - k * 6, -72 + 10 * Math.sin(Math.PI * u01(t, j0, jLand)), k * 9);
      const a = smooth(u01(t, j0 + 0.04, j0 + 0.12)), l = smooth(u01(t, jLand - 0.12, jLand));
      return { p: lerp3(lerp3(from, air, a), landSt[s], l), pitch: -18 * (1 - l) };
    }, landSt[s]);
  }
  S.event('land', jLand);
  S.x = -280; S.t = jSet - 0.2;
  S.lookAt(() => v3(-280, 150, 600), S.t);
  S.turn(90, 0.55, { lead: 'l' });
  C.mOpen.move(S.t, S.t + 0.3, 0.25); C.eye.move(S.t, S.t + 0.4, 1.25); C.pup.move(S.t + 0.3, S.t + 0.6, 0.75);
  C.sweat.move(S.t, S.t + 0.3, 1);
  const gulp = S.t + 0.45;
  C.head.move(gulp, gulp + 0.12, 7).to(gulp + 0.3, 0, 'back'); C.mOpen.move(gulp - 0.05, gulp + 0.05, 0).hold(gulp + 0.3);
  C.py.move(gulp, gulp + 0.12, STAND - 3).to(gulp + 0.3, STAND, 'back');
  S.event('gulp', gulp + 0.08);
  S.t = gulp + 0.55;
  // ---- 10. turn and run (wind-up: crouch and lean back, then dash), hop onto the barrel
  S.lookAt(() => v3(500, 120, 0), S.t);
  S.turn(0, 0.4, { lead: 'r' });
  const w0 = S.t;
  C.py.move(w0, w0 + 0.15, STAND - 10, 'io'); C.lean.move(w0, w0 + 0.15, -12, 'io');
  C.eye.move(w0, w0 + 0.2, 1.1); C.mOpen.move(w0, w0 + 0.1, 0.5); C.pup.move(w0, w0 + 0.2, 0.9); C.blinkLock.move(w0, w0 + 0.3, 0);
  S.t = w0 + 0.12;
  S.walk(286, 'run');
  const hs0 = S.t, hsUp = hs0 + 0.16, hsTop = hs0 + 0.42, hsSit = hs0 + 0.68;
  const seat = v3(SET.barrel.x, SET.barrelH + 6, -12);
  C.py.move(hs0, hsUp, STAND - 14, 'io').to(hsTop, seat.y + 46, 'out').to(hsSit, seat.y, 'in').to(hsSit + 0.35, seat.y, 'elastic');
  C.sq.move(hs0, hsUp, 0.93).to(hsUp + 0.08, 1.08, 'snap').to(hsSit, 0.9, 'in').to(hsSit + 0.45, 1, 'elastic');
  C.px.move(hsUp, hsSit, seat.x, 'io');
  C.pz.move(hsUp, hsSit, seat.z, 'io');
  C.th.move(hsUp + 0.05, hsSit, 90, 'io'); S.th = 90;
  C.lean.move(hs0, hsUp, 12).to(hsTop, -6).to(hsSit, 4, 'in').to(hsSit + 0.5, 0, 'elastic');
  for (const s of ['l', 'r']) {
    const k = s === 'l' ? 1 : -1, from = { ...S.feet[s].plant };
    S.freeFoot(s, hsUp - 0.02, 1e9, (t, b) => {
      const u = smooth(u01(t, hsUp - 0.02, hsUp + 0.12));
      const swing = t > hsSit ? Math.sin((t - hsSit) * 5.2 + k * 1.4) * 9 * Math.min(1, (t - hsSit) / 0.6) : 0;
      const hang = relP(b, 36 + swing, -64 + (t < hsSit ? 12 : 0), k * 10);
      return { p: lerp3(from, hang, u), pitch: -10 };
    });
  }
  S.event('thud', hsSit, { what: 'sits on barrel' });
  S.lookAt(() => v3(SET.barrel.x, 140, 800), hsSit);
  // ---- 11. relief: exhale, wipe the brow, smile at the camera
  const f0 = hsSit + 0.3;
  C.eye.move(f0, f0 + 0.2, 0.08); C.mOpen.move(f0, f0 + 0.2, 0.35); C.mWide.move(f0, f0 + 0.2, 0.7);
  C.chest.move(f0, f0 + 0.25, -4).to(f0 + 0.9, 3, 'io'); C.head.move(f0, f0 + 0.3, -8).to(f0 + 0.9, 6, 'io');
  S.event('phew', f0 + 0.1);
  const wipe0 = f0 + 0.5, wipe1 = f0 + 1.3;
  S.handTo('r', hsSit, undefined, (t, b) => {
    const brow = relP(b, 26, 112, 0);
    const k = u01(t, wipe0, wipe1);
    const across = Math.sin(k * Math.PI * 2) * 18;
    return lerp3(add3(brow, b.L, -10 + across), relP(b, 22, 10, -24), smooth(u01(t, wipe1, wipe1 + 0.45)));
  });
  C.wR.move(wipe0 - 0.5, wipe0, 1).hold(wipe1).to(wipe1 + 0.4, 0.6);
  S.handTo('l', hsSit, undefined, (t, b) => relP(b, 22, 10, 24));
  C.wL.move(hsSit, hsSit + 0.3, 1);
  C.sweat.move(wipe0, wipe1, 0);
  C.eye.move(wipe1, wipe1 + 0.2, 1); C.mOpen.move(wipe1, wipe1 + 0.2, 0); C.mSmile.move(wipe1, wipe1 + 0.3, 0.85); C.mWide.move(wipe1, wipe1 + 0.3, 1.2);
  C.browY.move(f0, f0 + 0.3, 0); C.browA.move(f0, f0 + 0.3, 4);
  C.pup.move(f0, f0 + 0.3, 1);
  S.duration = wipe1 + 1.2;
  S.marks = { tStop, pGrip, lIn, gGrip, r0, tb, jLand, hs0, hsSit, wipe0 };
  return S;
}
