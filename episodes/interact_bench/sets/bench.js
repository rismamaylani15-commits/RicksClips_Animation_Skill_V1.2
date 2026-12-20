// Interaction bench: a workshop with one low work table. The actor stands behind it at y 1.98; things lie on its back edge (y 1.78, top z .77),
// one plane with the actor so his flat card's fists reach them. A nail block (anchor "nail"), a sheet of paper (anchor "paper"), a cutting board
// with a carrot (anchor "board").
import { makeRoom } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#8a6a48'], wall: ['plaster', '#c9b89a'], trim: '#4a3020', w: 9, windowX: -3.4 }), D = ctx.dress, { box, cyl } = R, { relief } = ctx;
  const wood = relief('wood', '#7a5434', { seed: 61 }), TZ = .9;   // a workbench top at 90 cm: the fists stay above its edge
  box('table_top', 'wood', 5.0, .78, .07, [.83, 1.45, TZ - .07], wood); for (const x of [-1.6, .83, 3.26]) for (const y of [1.1, 1.8]) box('table_leg', 'wood', .07, .07, TZ - .07, [x, y, 0], wood);
  box('nail_block', 'wood', .1, .1, .06, [-1.08, 1.78, TZ], relief('wood', '#c8a070', { seed: 62 })); const nail = [cyl('nail', 'metal', .006, .006, .02, [-1.08, 1.78, TZ + .06], '#9aa0a8'), cyl('nail_head', 'metal', .013, .013, .005, [-1.08, 1.78, TZ + .08], '#b0b6be')], nail0 = nail.map(m => m.position.y);
  box('paper', 'paper', .21, .15, .003, [.82, 1.76, TZ], '#f4f0e4');
  box('board', 'wood', .38, .2, .03, [1.38, 1.76, TZ], relief('wood', '#d8b080', { seed: 63 })); 
  // the carrot lies ON the board (thick end +x, the holding hand on the actor's left; thin end -x, the knife hand on his right); each knife "cut" event cuts a slice off the thin end (film._iev, interact.mjs chop)
  const CX0 = 1.32, CX1 = 1.48, CZ = TZ + .03 + .015, cmat = new THREE.MeshStandardMaterial({ color: '#e07a2a', roughness: .55 }), cut = new THREE.MeshStandardMaterial({ color: '#f6a050', roughness: .4 });
  const carrot = new THREE.Mesh(new THREE.CylinderGeometry(.015, .009, 1, 18), cmat); carrot.rotation.z = -Math.PI / 2; carrot.castShadow = carrot.receiveShadow = true; scene.add(carrot);
  const leaf = new THREE.Mesh(new THREE.ConeGeometry(.012, .05, 8), new THREE.MeshStandardMaterial({ color: '#3f8a34', roughness: .7 })); leaf.rotation.z = -Math.PI / 2; leaf.position.copy(ctx.B2T([CX1 + .024, 1.81, CZ])); scene.add(leaf);
  const cuts = (film._iev || []).filter(e => e.type === 'cut' && e.obj === 'knife' && typeof e.f === 'number').sort((a, b) => a.f - b.f), hits = (film._iev || []).filter(e => e.type === 'impact' && e.obj === 'hammer' && typeof e.f === 'number');
  const slices = cuts.map((e, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .008, 16), [cmat, cut, cut]); m.name = `slice_${i}`; m.rotation.z = Math.PI / 2; m.castShadow = true; scene.add(m); return m; });
  const update = f => { let n = 0; for (const e of cuts) if (f >= e.f) n++; const x0 = n ? cuts[n - 1].at[0] : CX0;
    carrot.scale.y = CX1 - x0; carrot.position.copy(ctx.B2T([(x0 + CX1) / 2, 1.81, CZ]));
    slices.forEach((m, i) => { m.visible = i < n; const xa = i ? cuts[i - 1].at[0] : CX0, xb = cuts[i].at[0]; m.scale.set(1, Math.max(.6, (xb - xa) / .008), 1); m.position.copy(ctx.B2T([(xa + xb) / 2 - .012 - .006 * (n - 1 - i), 1.81 - .004 * (i % 2), TZ + .03 + .012])); m.rotation.y = .25 * ((i % 3) - 1); });
    let k = 0; for (const e of hits) if (f >= e.f) k++; nail.forEach((m, i) => { m.position.y = nail0[i] - .0065 * Math.min(3, k); }); };   // each hammer blow drives the nail 6.5 mm (three blows: head flush)
  // ink: the pen's planned strokes on the paper (keys with the contact flag at both ends, interact.mjs write), drawn as far as the nib has got on this frame
  const pen = (film.held3d || []).find(h => h.obj === 'pen'), inkM = new THREE.MeshBasicMaterial({ color: '#1a2a5a' }), ink = [];
  if (pen) { const K = pen.tip_keys.filter(k => typeof k[0] === 'number'); for (let i = 0; i < K.length - 1; i++) if (K[i][3] && K[i + 1][3] && K[i][1] && K[i + 1][1]) { const a = K[i][1], b = K[i + 1][1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, .0005, .0024), inkM); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); scene.add(m); ink.push({ m, a, b, len, f0: K[i][0], f1: K[i + 1][0] }); } }
  const update0 = update, update2 = f => { update0(f); for (const s of ink) { const u = Math.max(0, Math.min(1, (f - s.f0) / Math.max(1e-3, s.f1 - s.f0))); s.m.visible = u > 0; if (!u) continue;
    s.m.scale.x = s.len * u + .0024; s.m.position.copy(ctx.B2T([s.a[0] + (s.b[0] - s.a[0]) * u / 2, s.a[1] + (s.b[1] - s.a[1]) * u / 2, TZ + .0035])); } };
  update2(0);
  D.scatter({ area: [-4.2, -1, -2.6, 1.0], n: 8, kinds: ['crate', 'barrel', 'shelf', 'bucket', 'broom', 'stool', 'jar', 'basket'], seed: 64, gap: .6 });
  D.scatter({ area: [3.7, -1, 4.3, 3.2], n: 8, kinds: ['crate', 'barrel', 'bottles', 'stool', 'shelf', 'bucket', 'sack', 'pot'], seed: 65, gap: .6 });
  D.scatter({ area: [-3.4, -6, 3.4, -4.2], n: 8, kinds: ['table', 'chair', 'crate', 'barrel', 'sack', 'basket', 'jar', 'stool'], seed: 66, gap: 1 });
  D.wall({ from: [-4.4, R.Bk - .05], to: [-1.4, R.Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 67 });
  D.wall({ from: [1.4, R.Bk - .05], to: [4.4, R.Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'poster', 'frame'], face: -1, seed: 68 });
  return { anchors: { nail: [-1.08, 1.78, TZ + .085], paper: [.82, 1.76, TZ + .003], board: [1.4, 1.81, TZ + .046] }, update: update2,
    physics: cuts.map((e, i) => ({ mesh: `slice_${i}`, f0: e.f + 1, vel: [-.25, 0, .08], spin: [0, -9, 0], sound: 'slice', near: .6, frames: 60 })) };   // each slice falls over off the blade (Rapier, physics.mjs)
}
