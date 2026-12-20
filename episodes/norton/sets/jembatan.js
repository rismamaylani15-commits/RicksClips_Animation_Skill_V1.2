// The bay today: the waterfront promenade (paving, a steel railing, benches, lamps) and across the water the great silver suspension bridge
// Norton ordered (anchor "bridge"): two tall towers, main cables hung between them, suspenders, the deck with its lights at dusk.
// A bronze plaque on a stone plinth by the railing (anchor "plaque"). film keys: fly.
import { kit, makeFly } from './_kit.js';
import { outKit } from './_out.js';
export function build(THREE, scene, film, ctx) {
  const { B2T, relief } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), O = outKit(THREE, scene, ctx), { box, cyl } = K, pl = ctx.place || {};
  box('promenade', 'ground', 40, 12, .1, [0, -2.5, -.1], relief('paving', '#9a9488', { seed: 161 }));
  box('quay_edge', 'stone', 40, .5, .5, [0, 3.6, -.45], relief('concrete', '#8a8680', { seed: 162 }));
  O.sea('bay', 3.8, '#2a6a9a');
  const steel = new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: .75, roughness: .35 });
  for (let x = -18; x <= 18; x += 1.5) cyl('rail_post', 'metal', .03, .03, 1.05, [x, 3.3, 0], steel);
  for (const z of [.5, 1.02]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 36, 8), steel); r.rotation.z = Math.PI / 2; r.position.copy(B2T([0, 3.3, z])); r.name = 'rail_bar'; r.userData.role = 'metal'; r.castShadow = true; scene.add(r); }
  // the bridge, far across the water (plan y 160): towers, deck, cables, suspenders
  const BY = 160, DZ = 58, TX = [-95, 95], TH = 150, grey = new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: .6, roughness: .4 });
  for (const tx of TX) { for (const dy of [-6, 6]) box('tower_leg', 'metal', 5, 4, TH, [tx, BY + dy, 0], grey); for (const z of [DZ + 12, 95, 125, TH - 4]) box('tower_beam', 'metal', 4, 16, 4, [tx, BY, z], grey); }
  box('deck', 'metal', 700, 18, 5, [0, BY, DZ], grey); box('deck_truss', 'metal', 700, 18, 2, [0, BY, DZ - 4], new THREE.MeshStandardMaterial({ color: '#8a8e96', metalness: .6, roughness: .5 }));
  for (let x = -330; x <= 330; x += 110) if (Math.abs(x) > 20) box('pier', 'stone', 8, 14, DZ - 4, [x, BY, -2], relief('concrete', '#9a968e', { seed: 163 }));
  const cableZ = x => { const a = Math.abs(x); if (a <= TX[1]) return DZ + 8 + (TH - 6 - DZ - 8) * (a / TX[1]) ** 2; return Math.max(DZ + 6, TH - 6 - (TH - DZ) * (a - TX[1]) / 160); };
  for (const dy of [-6, 6]) { const pts = []; for (let x = -280; x <= 280; x += 4) pts.push(B2T([x, BY + dy, cableZ(x)])); const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 280, .9, 8), grey); tube.name = 'main_cable'; tube.userData.role = 'metal'; scene.add(tube); }
  const susG = new THREE.CylinderGeometry(.18, .18, 1, 4), xs = []; for (let x = -270; x <= 270; x += 8) if (cableZ(x) - DZ > 3) xs.push(x);
  const sus = new THREE.InstancedMesh(susG, grey, xs.length * 2), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  xs.forEach((x, i) => { for (const [k, dy] of [[0, -6], [1, 6]]) { const h = cableZ(x) - DZ; m4.compose(B2T([x, BY + dy, DZ + h / 2]), q, sc.set(1, h, 1)); sus.setMatrixAt(i * 2 + k, m4); } }); sus.name = 'suspenders'; scene.add(sus);
  const lightM = new THREE.MeshBasicMaterial({ color: '#ffe2a0' }), lights = new THREE.InstancedMesh(new THREE.SphereGeometry(.8, 8, 6), lightM, 90);
  for (let i = 0; i < 90; i++) { m4.compose(B2T([-330 + i * 7.4, BY - 9.2, DZ + 3.2]), q, sc.set(1, 1, 1)); lights.setMatrixAt(i, m4); } lights.name = 'deck_lights'; scene.add(lights);
  for (const tx of TX) { const tl = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3a2a' })); tl.position.copy(B2T([tx, BY, TH + 2])); tl.name = 'tower_beacon'; scene.add(tl); }
  // the far shore: low hills behind the bridge
  for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: '#4a5a48', roughness: 1 })); h.scale.set(120 + (i % 3) * 40, 40 + (i % 4) * 14, 60); h.position.copy(B2T([-500 + i * 125, 420, -10])); h.name = 'far_hill'; scene.add(h); }
  // the plaque
  box('plinth', 'stone', .8, .5, 1.0, [-1.9, 2.6, 0], relief('stone', '#7a7470', { seed: 164 }));
  K.sign('plaque', [-1.9, 2.33, 1.0], .78, .56, [['NORTON I', '#2a1a10', 64], ['KAISAR AMERIKA SERIKAT', '#2a1a10', 26], ['memerintahkan jembatan ini', '#2a1a10', 26], ['1872', '#2a1a10', 40]], { post: false, bg: '#b8904a', edge: '#5a3a1a', rot: .25 });
  for (const x of [-6, 6]) D.prop('lamp_post', [x, 2.8, 0], { seed: 165 + x });
  for (const x of [-4, 3.5]) D.prop('bench', [x, 2.4, 0], { seed: 166 + x, rot: Math.PI });
  D.scatter({ area: [-14, -6, -3.2, 2.2], n: 16, kinds: ['bin', 'bench', 'plant', 'cone', 'umbrella', 'flowerpot', 'bucket', 'pot', 'hydrant', 'crate', 'bottles'], seed: 167, avoid: [[0, 1.5, 2.4], [0, -2.5, 2.2], [-1.9, 2.6, .9]], gap: 1.1 });
  D.scatter({ area: [3.2, -6, 14, 2.2], n: 16, kinds: ['bin', 'bench', 'plant', 'cone', 'umbrella', 'flowerpot', 'bucket', 'pot', 'hydrant', 'crate', 'bottles'], seed: 168, avoid: [[0, 1.5, 2.4], [0, -2.5, 2.2]], gap: 1.1 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === pl.name));
  return { anchors: { bridge: [0, BY, DZ + 20], tower: [TX[1], BY, 100], plaque: [-1.9, 2.33, 1.3] }, update(f) { fly.update(f); } };
}
