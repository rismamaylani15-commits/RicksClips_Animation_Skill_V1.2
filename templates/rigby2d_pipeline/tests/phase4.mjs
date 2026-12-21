// Phase 4: depth occlusion. The character walks behind a tree and a cart (in front of the path) and in front of a rock
// and a hut (behind it), past two glass panes (one nearer than the character, one farther).
//  a) per pixel, the character is visible exactly where its depth is nearer than the world's (ID render vs depth renders);
//  b) partial cuts happen (part of the body hidden, the rest drawn);
//  c) transparent objects sort correctly around the character's soft edges (composite vs reference, per pixel);
//  d) alpha edges have no light halo.
import * as THREE from 'three';
import { Shot } from '../src/shot.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, savePNG, check, sheet } from './common.mjs';

const OCCLUDERS = [
  { id: 'tree-front', kind: 'tree', x: -4.5, z: 2.2 },
  { id: 'cart-front', kind: 'cart', x: -1.2, z: 1.8 },
  { id: 'rock-behind', kind: 'rock', x: -6, z: -3 },
  { id: 'hut-behind', kind: 'hut', x: 1.5, z: -7 },
];

function glass(name, x, z) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
  m.name = name; m.position.set(x, 2, z); return m;
}

export default async function phase4(out) {
  const R = []; const cfg = loadShot(); cfg.camera.mode = 'tracking';
  const shot = await Shot.create(cfg, { stage: 'ground', shadows: false, occluders: OCCLUDERS });
  const gFront = glass('glass-front', -8.3, 1.0), gBack = glass('glass-behind', -0.8, -1.2);
  shot.scene.add(gFront, gBack);
  const frames = shot.simulate();
  const W = 270, H = 480, r = makeRenderer(W, H, { antialias: false });
  const sc = shot.scene, ch = shot.character, U = ch.grade.uFlat;
  const world = [], grid = [];
  sc.traverse((o) => { if (o.isMesh && !o.userData.characterPart && o !== gFront && o !== gBack) world.push(o); if (o.isLineSegments) grid.push(o); });
  const orig = new Map(world.map((m) => [m, m.material]));
  const black = new THREE.MeshBasicMaterial({ color: 0 }), depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  const bg0 = sc.background;
  const pass = ({ worldMat = null, worldOn = true, charOn = true, flat = 0, front = true, back = true, bg = 0x000000 }) => {
    world.forEach((m) => { m.visible = worldOn; m.material = worldMat ?? orig.get(m); });
    grid.forEach((g) => { g.visible = false; });
    ch.root.visible = charOn; U.value = flat;
    for (const m of ch.materials.values()) { m.userData.blending ??= m.blending; m.blending = flat ? THREE.NoBlending : m.userData.blending; } gFront.visible = front; gBack.visible = back;
    sc.background = new THREE.Color(bg);
    r.render(sc, shot.camCtl.camera);
    const px = r.readFrame();
    world.forEach((m) => { m.visible = true; m.material = orig.get(m); }); grid.forEach((g) => { g.visible = true; });
    ch.root.visible = true; U.value = 0; gFront.visible = gBack.visible = true; sc.background = bg0;
    return px;
  };
  // three.js unpackRGBAToDepth
  const unpack = (p, i) => (255 / 256) * (p[i] / 255 / 16777216 + p[i + 1] / 255 / 65536 + p[i + 2] / 255 / 256 + p[i + 3] / 255);

  let worstMis = 0, partial = 0, hiddenMax = 0, hiddenMin = 1, worstComp = 0, compMean = 0, nComp = 0, haloPx = 0, edgePx = 0, worstFrame = 0;
  const idSheet = [], orders = new Map();
  for (let n = 0; n < frames.length; n += 10) {
    shot.pose(n);
    for (const o of shot.order) orders.set(o.name, o);
    // a) per-pixel occlusion against opaque world
    const id = pass({ worldMat: black, flat: 1, front: false, back: false });
    const wd = pass({ worldMat: depthMat, charOn: false, front: false, back: false, bg: 0xffffff });
    const cd = pass({ worldOn: false, flat: 2, front: false, back: false, bg: 0xffffff });
    const cov = pass({ worldOn: false, flat: 1, front: false, back: false });
    let c = 0, vis = 0, mis = 0;
    for (let i = 0; i < W * H * 4; i += 4) {
      if (cov[i] < 128) continue;
      c++;
      const exp = unpack(cd, i) < unpack(wd, i);
      const act = id[i] > 128;
      if (exp) vis++; if (exp !== act) mis++;
    }
    const hid = 1 - vis / c;
    hiddenMax = Math.max(hiddenMax, hid); hiddenMin = Math.min(hiddenMin, hid); if (hid > 0.03 && hid < 0.97) partial++;
    if (mis / c > worstMis) { worstMis = mis / c; worstFrame = n; }
    idSheet.push(id);
    // c) transparent sorting at soft edges: actual vs reference composite (world hidden, black background)
    const kb = pass({ worldOn: false, front: false, back: false });
    const kw = pass({ worldOn: false, front: false, back: false, bg: 0xffffff });
    const b0 = pass({ worldOn: false, charOn: false, front: false });
    const gf = pass({ worldOn: false, charOn: false, back: false, flat: 0 });
    const act = pass({ worldOn: false });
    for (let i = 0; i < W * H * 4; i += 4) {
      const a = 1 - ((kw[i] - kb[i]) + (kw[i + 1] - kb[i + 1]) + (kw[i + 2] - kb[i + 2])) / (3 * 255);
      const inFront = gf[i] > 64;
      for (let k = 0; k < 3; k++) {
        let ref = kb[i + k] + (1 - a) * b0[i + k];
        if (inFront) ref = 0.5 * 255 + 0.5 * ref;
        const d = Math.abs(act[i + k] - ref); worstComp = Math.max(worstComp, d); compMean += d; nComp++;
      }
      // d) halo: soft edge pixel whose own colour is brighter than every solid pixel near it
      if (a > 0.1 && a < 0.9) {
        edgePx++;
        const x = (i / 4) % W, y = Math.floor(i / 4 / W);
        const lum = (kb[i] * 0.2126 + kb[i + 1] * 0.7152 + kb[i + 2] * 0.0722) / a / 255;
        let mx = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = (yy * W + xx) * 4; const aj = 1 - ((kw[j] - kb[j]) + (kw[j + 1] - kb[j + 1]) + (kw[j + 2] - kb[j + 2])) / (3 * 255);
          if (aj > 0.95) mx = Math.max(mx, (kb[j] * 0.2126 + kb[j + 1] * 0.7152 + kb[j + 2] * 0.0722) / 255);
        }
        if (mx > 0 && lum > mx + 0.12) haloPx++;
      }
    }
  }
  const samples = idSheet.length;
  check(R, 'character hidden exactly where the world is nearer (per pixel)', worstMis < 0.01, `worst frame ${worstFrame}: ${(worstMis * 100).toFixed(2)}% of character pixels differ from the depth comparison (limit 1%), ${samples} frames checked`);
  check(R, 'partial cuts: tree/cart hide part of the body, the rest is drawn', partial >= 3 && hiddenMax < 0.97, `${partial} of ${samples} frames partly hidden; hidden share from ${(hiddenMin * 100).toFixed(0)}% to ${(hiddenMax * 100).toFixed(0)}%`);
  const fo = orders.get('glass-front'), bo = orders.get('glass-behind');
  check(R, 'transparent objects ordered around the character', fo && bo && !fo.behind && bo.behind, `glass in front drawn after the character (order ${fo?.renderOrder}), glass behind drawn before it (order ${bo?.renderOrder})`);
  check(R, 'soft character edges over glass match the reference composite', worstComp <= 4, `max difference ${worstComp.toFixed(1)}/255, mean ${(compMean / nComp).toFixed(3)}/255`);
  check(R, 'no light halo on alpha edges', haloPx / Math.max(1, edgePx) < 0.005, `${haloPx} of ${edgePx} soft edge pixels brighter than the solid colour next to them`);
  // evidence: id sheet + full-res frames in normal colour
  sheet(`${out}/occlusion_id_sheet.png`, idSheet.slice(0, 16), W, H, 1, 8);
  const big = makeRenderer(cfg.width, cfg.height);
  for (const n of [0, 120, 230]) { shot.render(big, n); savePNG(`${out}/frame${n}.png`, cfg.width, cfg.height, big.readFrame()); }
  return R;
}
