// Phase 6: colour matching + HDRI lighting. Three procedural HDRIs (noon, sunset, overcast) light the same shot.
//  a) the sun found in the HDRI is where the HDRI has it; b) the sky dome shows the sun in that same direction;
//  c) sky light comes from above; d) the character's grade follows the world: the warmer / brighter the lit ground,
//  the warmer / brighter the character; e) the grade doesn't clip the character's colours.
import fs from 'node:fs';
import * as THREE from 'three';
import { Shot } from '../src/shot.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { HDR_PRESETS, makeProceduralHDR } from '../src/color.mjs';
import { loadShot, savePNG, check, rel } from './common.mjs';

const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

export default async function phase6(out) {
  const R = []; const W = 540, H = 960, r = makeRenderer(W, H), rs = makeRenderer(270, 480, { antialias: false });
  const res = {}, imgs = [];
  for (const name of Object.keys(HDR_PRESETS)) {
    const file = rel(`assets/hdri/procedural_${name}.hdr`);
    const p = { sunAzDeg: 135, sunElDeg: 35, ...HDR_PRESETS[name] };
    const sunTrue = makeProceduralHDR(file, p);
    const cfg = loadShot(); cfg.camera.mode = 'tracking'; cfg.seconds = 2; cfg.world.hdri = `assets/hdri/procedural_${name}.hdr`;
    const shot = await Shot.create(cfg, { stage: 'full', props: false });
    shot.simulate();
    const C = shot.colorCtl, n = 30;
    // a) sun direction
    const sunErr = THREE.MathUtils.radToDeg(C.sunDir.angleTo(sunTrue));
    // b) sky dome: look straight at the sun, brightest pixel should be in the middle
    const cam = new THREE.PerspectiveCamera(30, 270 / 480, 0.1, 1000); cam.position.set(0, 0, 0); cam.lookAt(C.sunDir);
    const keep = []; shot.scene.children.forEach((o) => { keep.push([o, o.visible]); o.visible = o.userData.sky === true; });
    const fog = shot.scene.fog; shot.scene.fog = null;
    rs.render(shot.scene, cam); const sky = rs.readFrame();
    keep.forEach(([o, v]) => { o.visible = v; }); shot.scene.fog = fog;
    let top = 0; for (let i = 0; i < sky.length; i += 4) top = Math.max(top, lum([sky[i], sky[i + 1], sky[i + 2]]));
    let bx = 0, by = 0, bn = 0;
    for (let i = 0; i < sky.length; i += 4) if (lum([sky[i], sky[i + 1], sky[i + 2]]) >= top - 0.5) { bx += (i / 4) % 270; by += Math.floor(i / 4 / 270); bn++; }
    bx /= bn; by /= bn; // centre of the brightest (sun) pixels
    const domeErr = Math.hypot(bx - 135, by - 240) / 480 * 30; // degrees (vertical fov 30 over 480 px)
    // c) sky light from above
    const up = C.sh.getIrradianceAt(new THREE.Vector3(0, 1, 0), new THREE.Vector3()), down = C.sh.getIrradianceAt(new THREE.Vector3(0, -1, 0), new THREE.Vector3());
    // d/e) character vs ground colour, graded and ungraded
    shot.render(r, n); const img = r.readFrame(); imgs.push(img);
    const U = shot.character.grade;
    const saved = { t: U.uTint.value.clone(), b: U.uBrightness.value, c: U.uContrast.value, s: U.uSaturation.value, k: U.uTemperature.value };
    shot.useColor = false; U.uTint.value.set(1, 1, 1); U.uBrightness.value = 0; U.uContrast.value = 1; U.uSaturation.value = 1; U.uTemperature.value = 0;
    shot.render(r, n); const raw = r.readFrame(); shot.useColor = true;
    Object.assign(U, {}); U.uTint.value.copy(saved.t); U.uBrightness.value = saved.b; U.uContrast.value = saved.c; U.uSaturation.value = saved.s; U.uTemperature.value = saved.k;
    // grey-ball reference (as on a film set): a matte grey sphere above the character, lit by the same three.js lights.
    // The light it shows (lit / its own colour) is what the character should take.
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.8, 64, 32), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 1, metalness: 0 }));
    ball.position.copy(shot.frames[n].center).add(new THREE.Vector3(0, 3.4, 0)); shot.scene.add(ball);
    shot.render(r, n); const litBall = r.readFrame();
    const scam = shot.camCtl.camera, pc = ball.position.clone().project(scam);
    const btop = ball.position.clone().add(scam.up.clone().multiplyScalar(0.8)).project(scam);
    const bcx = (pc.x * 0.5 + 0.5) * W, bcy = (0.5 - pc.y * 0.5) * H, brad = Math.abs(btop.y - pc.y) * 0.5 * H * 0.8;
    const albS = [0xbb, 0xbb, 0xbb];
    const bl = [0, 0, 0]; let nb = 0;
    for (let y = Math.floor(bcy - brad); y <= bcy + brad; y++) for (let x = Math.floor(bcx - brad); x <= bcx + brad; x++) {
      if (Math.hypot(x - bcx, y - bcy) > brad || x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = (y * W + x) * 4; for (let k = 0; k < 3; k++) bl[k] += litBall[i + k] / albS[k]; nb++;
    }
    shot.scene.remove(ball);
    U.uFlat.value = 1; for (const m of shot.character.materials.values()) { m.userData.blending ??= m.blending; m.blending = THREE.NoBlending; }
    const bg = shot.scene.background; shot.scene.background = new THREE.Color(0);
    const vis = []; shot.scene.children.forEach((o) => { vis.push([o, o.visible]); if (o !== shot.character.root) o.visible = false; });
    shot.render(r, n); const mask = r.readFrame();
    vis.forEach(([o, v]) => { o.visible = v; }); shot.scene.background = bg; U.uFlat.value = 0;
    for (const m of shot.character.materials.values()) m.blending = m.userData.blending;
    const ch = [0, 0, 0], gr = [0, 0, 0], lc = [0, 0, 0], lr = [0, 0, 0]; let nc = 0, ng = 0, clipG = 0, clipR = 0;
    let ymax = 0; for (let i = 0; i < mask.length; i += 4) if (mask[i] > 128) ymax = Math.max(ymax, Math.floor(i / 4 / W));
    for (let i = 0; i < mask.length; i += 4) {
      const y = Math.floor(i / 4 / W);
      if (mask[i] > 128) {
        nc++; for (let k = 0; k < 3; k++) ch[k] += img[i + k] / 255;
        // clipped = blown highlight or crushed shadow (all channels at the end of the range)
        if ([0, 1, 2].every((k) => img[i + k] >= 254) || [0, 1, 2].every((k) => img[i + k] <= 1)) clipG++;
        if ([0, 1, 2].every((k) => raw[i + k] >= 254) || [0, 1, 2].every((k) => raw[i + k] <= 1)) clipR++;
        if (Math.min(raw[i], raw[i + 1], raw[i + 2]) > 110 && Math.max(raw[i], raw[i + 1], raw[i + 2]) - Math.min(raw[i], raw[i + 1], raw[i + 2]) < 70) for (let k = 0; k < 3; k++) { lc[k] += img[i + k]; lr[k] += raw[i + k]; }
      } else if (y > ymax + 60) { ng++; for (let k = 0; k < 3; k++) gr[k] += img[i + k] / 255; }
    }
    ch.forEach((_, k) => { ch[k] /= nc; gr[k] /= ng; });
    const norm = (v) => { const m = Math.max(...v); return v.map((x) => x / m); };
    const lightC = norm(lc.map((x, k) => x / lr[k])), lightG = norm(bl.map((x) => x / nb));
    res[name] = { lightC, lightG, lumC: lum(lc.map((x, k) => x / lr[k])), lumG: lum(bl.map((x) => x / nb)), sunErr, domeErr, up: lum([up.x, up.y, up.z]), down: lum([down.x, down.y, down.z]), ch, gr, clip: (clipG - clipR) / nc, grade: shot.grade };
  }
  const names = Object.keys(res);
  const fmt = (v) => v.map((x) => x.toFixed(2)).join('/');
  check(R, 'sun found where the HDRI has it', names.every((k) => res[k].sunErr < 1.5), names.map((k) => `${k} ${res[k].sunErr.toFixed(2)} deg`).join(', '));
  // (2 deg: the sun disk is 1.8 deg across; at sunset the half below the horizon shows haze, which pulls the centre up)
  check(R, 'sky dome shows the sun in the light direction', names.every((k) => res[k].domeErr < 2), names.map((k) => `${k} ${res[k].domeErr.toFixed(2)} deg`).join(', '));
  check(R, 'sky light comes from above', names.every((k) => res[k].up > res[k].down), names.map((k) => `${k} up ${res[k].up.toFixed(2)} vs down ${res[k].down.toFixed(2)}`).join(', '));
  // light colour: the character's shift (graded / ungraded) points the same way as the light on the grey ball
  const cast = names.map((k) => {
    const a = res[k].lightC.map((x) => x - 1), b = res[k].lightG.map((x) => x - 1);
    const la = Math.hypot(...a), lb = Math.hypot(...b), cos = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.max(1e-9, la * lb);
    return { k, ok: lb < 0.05 ? la < 0.08 : cos > 0.9 && la / lb > 0.2 && la / lb < 1.5, cos, ratio: la / Math.max(1e-9, lb), c: res[k].lightC, g: res[k].lightG };
  });
  check(R, 'character takes the colour of the world light', cast.every((x) => x.ok), cast.map((x) => `${x.k}: grey ball ${fmt(x.g)}, character ${fmt(x.c)} (same direction ${x.cos.toFixed(2)}, ${(x.ratio * 100).toFixed(0)}% strength)`).join('; '));
  // brightness: where the light on the ball differs by >20%, the character is brighter/darker the same way; else within 15%
  const pairs = []; for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) pairs.push([names[a], names[b]]);
  const brOk = pairs.every(([a, b]) => { const g = res[a].lumG / res[b].lumG, c = res[a].lumC / res[b].lumC; return Math.abs(Math.log(g)) > Math.log(1.2) ? Math.sign(Math.log(g)) === Math.sign(Math.log(c)) : Math.abs(Math.log(c)) < Math.log(1.15); });
  check(R, 'character brightness follows the world light', brOk, names.map((k) => `${k} grey ball ${res[k].lumG.toFixed(2)}, character ${res[k].lumC.toFixed(2)}`).join('; '));
  check(R, 'grade does not clip the character', names.every((k) => res[k].clip < 0.01), names.map((k) => `${k} +${(res[k].clip * 100).toFixed(2)}% clipped pixels`).join(', '));
  fs.writeFileSync(`${out}/grades.json`, JSON.stringify(Object.fromEntries(names.map((k) => [k, { ...res[k].grade, tint: res[k].grade.tint.toArray(), character_rgb: fmt(res[k].ch), ground_rgb: fmt(res[k].gr) }])), null, 2));
  // evidence: the three lights side by side
  const strip = new Uint8Array(W * 3 * H * 4);
  imgs.forEach((im, j) => { for (let y = 0; y < H; y++) strip.set(im.subarray(y * W * 4, (y + 1) * W * 4), (y * W * 3 + j * W) * 4); });
  savePNG(`${out}/noon_sunset_overcast.png`, W * 3, H, strip);
  return R;
}
