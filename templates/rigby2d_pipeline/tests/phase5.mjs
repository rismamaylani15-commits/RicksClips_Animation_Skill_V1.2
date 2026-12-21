// Phase 5: foot contact on uneven terrain (FastNoiseLite) and the character's shadow.
// The shadow is a decal (projected silhouette + soft contact spots), not a volumetric shadow; the checks test that it
// points away from the sun, lies on the ground, follows the feet, and is a soft darkening rather than a black disc.
import * as THREE from 'three';
import { Shot } from '../src/shot.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, savePNG, check } from './common.mjs';

export default async function phase5(out) {
  const R = []; const cfg = loadShot(); cfg.camera.mode = 'tracking';
  const shot = await Shot.create(cfg, { stage: 'full', props: false });
  const frames = shot.simulate();
  const ch = shot.character, T = shot.terrain, near = cfg.character.feet.map((f, i) => (f.far ? -1 : i)).filter((i) => i >= 0);
  let worstGap = 0, worstPen = 0, slip = 0, prev = {}, onsets = 0, events = [], dirErr = 0, onGround = 0, spotOn = 1, spotOff = 0, relief = [Infinity, -Infinity];
    for (const f of frames) {
    shot.pose(f.n);
    relief[0] = Math.min(relief[0], f.root.y); relief[1] = Math.max(relief[1], f.root.y);
    const w = near.map((i) => ch.toWorld(f.soles[i].x, f.soles[i].y));
    const gap = near.map((i, k) => w[k].y - T.raycast(w[k].x, w[k].z));
    worstPen = Math.max(worstPen, -Math.min(...gap));
    const pl = near.map((i, k) => (f.planted.includes(i) ? k : -1)).filter((k) => k >= 0);
    if (pl.length) worstGap = Math.max(worstGap, Math.min(...pl.map((k) => gap[k])));
    for (const k of pl) {
      const i = near[k];
      // firm feet only (sole within a third of the contact band), as in phase 3: a heel peeling off is the animation
      const firm = (f.soles[i].y - shot.foot.groundPx) <= shot.foot.epsPx / 3;
      if (firm && prev[i] && frames[f.n - 1]?.planted.includes(i)) slip = Math.max(slip, w[k].distanceTo(prev[i]));
      if (f.n > 0 && !frames[f.n - 1].contact[i] && f.contact[i]) onsets++;
    }
    near.forEach((i, k) => { prev[i] = w[k]; });
    events.push(...f.events.filter((e) => !e.far));
    // shadow direction and placement
    // every silhouette point lands on the ground along the sun ray through it
    const L = shot.sunDir.clone().normalize();
    shot.shadow.meshes.forEach((m, pi) => {
      if (!m.visible) return; const a = m.geometry.attributes.position, P = f.parts[pi].positions;
      for (let j = 0; j < a.count; j += 9) {
        const src = ch.toWorld(P[2 * j], P[2 * j + 1]), dst = new THREE.Vector3(a.getX(j), a.getY(j), a.getZ(j));
        const v = src.clone().sub(dst); if (v.length() < 0.05) continue;
        dirErr = Math.max(dirErr, THREE.MathUtils.radToDeg(v.normalize().angleTo(L)));
      }
    });
    for (const m of shot.shadow.meshes) if (m.visible) { const a = m.geometry.attributes.position; for (let j = 0; j < a.count; j += 5) onGround = Math.max(onGround, Math.abs(a.getY(j) - T.raycast(a.getX(j), a.getZ(j)))); }
    near.forEach((i, k) => {
      const o = shot.shadow.spots[i].material.opacity;
      if (f.planted.includes(i)) spotOn = Math.min(spotOn, o);
      if (gap[k] > 0.35) spotOff = Math.max(spotOff, o);
    });
  }
  check(R, 'planted feet sit on the terrain (not floating)', worstGap < 0.002, `worst gap of the lowest planted sole ${(worstGap * 1000).toFixed(2)} mm; ground height along the walk varies ${((relief[1] - relief[0]) * 100).toFixed(0)} cm`);
  check(R, 'feet never go into the terrain', worstPen < 0.002, `deepest sole below the surface ${(worstPen * 1000).toFixed(2)} mm (near-side feet, every frame)`);
  check(R, 'planted feet stay put on uneven ground', slip < 0.003, `max drift of a planted foot ${(slip * 1000).toFixed(2)} mm per frame`);
  check(R, 'contact events match touchdowns', events.length === onsets && events.length >= 4, `${events.length} contact events, ${onsets} touchdowns (near feet) in ${cfg.seconds} s`);
  check(R, 'shadow falls away from the sun', dirErr < 2, `each silhouette point lands on the ground along the sun ray: worst angle ${dirErr.toFixed(2)} deg (sun ${(Math.asin(shot.sunDir.y) * 180 / Math.PI).toFixed(0)} deg up)`);
  check(R, 'shadow lies on the terrain', onGround < 0.02, `shadow vertices at most ${(onGround * 1000).toFixed(1)} mm from the surface (1 cm lift against z-fighting)`);
  check(R, 'contact shadow follows the feet', spotOn > 0.3 && spotOff < 0.15, `contact spot opacity: planted ≥ ${spotOn.toFixed(2)}, foot lifted >35 cm ≤ ${spotOff.toFixed(2)}`);
  // image: shadow is a soft darkening shaped like the silhouette, not a black disc
  const W = 540, H = 960, r = makeRenderer(W, H);
  const n = 120;
  shot.render(r, n); const withS = r.readFrame();
  shot.shadow.group.visible = false; shot.render(r, n); const noS = r.readFrame(); shot.shadow.group.visible = true;
  let px = 0, minRatio = 1, x0 = W, x1 = 0;
  for (let i = 0; i < W * H * 4; i += 4) {
    const a = withS[i] + withS[i + 1] + withS[i + 2], b = noS[i] + noS[i + 1] + noS[i + 2];
    if (b - a > 6) { px++; minRatio = Math.min(minRatio, a / Math.max(1, b)); const x = (i / 4) % W; x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  }
  const box = frames[n].box.all, charW = (box.x1 - box.x0) * shot.s;
  const camD = frames[n].dist, pxPerM = H / (2 * camD * Math.tan(THREE.MathUtils.degToRad(cfg.camera.fovDeg / 2)));
  check(R, 'shadow is soft, not a black blob', minRatio > 0.35 && px > 0, `darkest shadow pixel keeps ${(minRatio * 100).toFixed(0)}% of the ground's brightness; ${px} pixels darkened`);
  check(R, 'shadow has the silhouette size, not a small disc', (x1 - x0) > 0.6 * charW * pxPerM, `shadow ${x1 - x0} px wide, character about ${(charW * pxPerM).toFixed(0)} px wide`);
  savePNG(`${out}/frame${n}_shadow.png`, W, H, withS); savePNG(`${out}/frame${n}_no_shadow.png`, W, H, noS);
  return R;
}
