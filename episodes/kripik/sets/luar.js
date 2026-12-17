// Saratoga Springs, 1853, outside Moon's Lake House: a white two-storey clapboard restaurant with a porch on columns, its sign, a gravel path to
// the door between lawns, lamp posts, trees, a fence, a carriage wheel and barrels, the lake beside it. Anchors: house, sign, door.
import { kit } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const { B2T, relief, toon } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), n = {};
  const add = (m, name, role, cast = true) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const box = (name, role, w, d, h, at, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? toon(mat) : mat); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(m, name, role); };
  const cyl = (name, role, r, h, at, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), typeof mat === 'string' ? toon(mat) : mat); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(m, name, role); };
  box('ground', 'ground', 60, 60, .1, [0, 10, -.1], relief('grass', '#6e9a4e', { seed: 91 }));
  box('path', 'ground', 2.2, 7, .02, [0, 2.5, 0], relief('mud', '#b8a888', { seed: 92 }));
  const boards = relief('wood', '#ece6d6', { seed: 93 }), trim = relief('wood', '#3a5a3a', { seed: 94 }), roofM = relief('stone', '#5a4a44', { seed: 95 });
  // the house: two storeys of white clapboard, green trim, a hipped roof, a porch on columns
  box('house_wall', 'wood', 12, 6, 6.4, [0, 9, 0], boards);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.4, 4), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .55); roof.position.copy(B2T([0, 9, 7.6])); add(roof, 'house_roof', 'stone');
  box('porch_floor', 'wood', 12, 2.2, .3, [0, 5.0, 0], relief('wood', '#8a6a4a', { seed: 96 })); box('porch_roof', 'wood', 12.4, 2.4, .15, [0, 5.0, 3.0], trim);
  for (let i = 0; i < 7; i++) cyl('porch_column', 'wood', .1, 2.7, [-5.6 + i * 1.866, 4.1, .3], '#f2eee4');
  box('porch_rail', 'wood', 12, .06, .08, [0, 4.0, 1.1], '#f2eee4');
  box('door', 'wood', 1.2, .08, 2.3, [0, 5.96, .3], relief('wood', '#5a3a24', { seed: 97 }));
  for (const fl of [0, 1]) for (let i = 0; i < 6; i++) { const x = -5 + i * 2 + (i >= 3 ? .4 : -.4); if (fl === 0 && Math.abs(x) < 1) continue;
    box('window_frame', 'wood', 1.0, .06, 1.5, [x, 5.96, .9 + fl * 3.1], trim); box('window_glass', 'glass', .82, .07, 1.32, [x, 5.95, .99 + fl * 3.1], new THREE.MeshStandardMaterial({ color: '#8ab0c8', metalness: .2, roughness: .08 })); }
  K.sign('sign_house', [0, 3.86, 3.45], 4.2, .6, [["MOON'S LAKE HOUSE", '#2a3a2a', 64]], { post: false, bg: '#f2e6c8' });
  K.sign('sign_town', [-2.6, 1.2, 0], 1.6, .55, [['SARATOGA SPRINGS', '#2a1a1f', 40], ['1853', '#8a2a1a', 56]], {});
  // the lake on the right, beyond the lawn
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(26, 30), new THREE.MeshStandardMaterial({ color: '#4a7a9a', roughness: .08, metalness: .1 })); lake.rotation.x = -Math.PI / 2; lake.position.copy(B2T([20, 12, .02])); add(lake, 'lake', 'water', false);
  // garden: trees, bushes, a fence, lamp posts, barrels, a carriage wheel, benches, flowers
  for (const [x, y] of [[-6.5, 2.5], [6.5, 3.2], [-8.5, 6], [8.8, 7], [-4.5, -1.5]]) D.prop('tree', [x, y, 0], { seed: x * 7 });
  for (const [x, y] of [[-1.8, 4.2], [1.8, 4.2], [-3.4, 4.4], [3.4, 4.4], [-5.2, 3.8], [5.2, 3.9]]) D.prop('bush', [x, y, 0], { seed: x * 3 + y });
  for (const s of [-1, 1]) D.prop('lamp_post', [s * 1.5, 1.2, 0], { seed: s + 5 });
  D.prop('fence', [-4.2, 0, 0], { seed: 1 }); D.prop('fence', [4.2, 0, 0], { seed: 2 }); D.prop('bench', [3.2, 1.8, 0], { rot: Math.PI, seed: 3 });
  D.scatter({ area: [-9, -3, -2.2, 4], n: 9, kinds: ['barrel', 'crate', 'flowerpot', 'wheel', 'logs', 'haybale', 'bucket', 'basket', 'rock'], seed: 98, avoid: [[0, 0, 1.6], [-2.6, 1.2, .8], [0, -3, 2.2]], gap: .9 });
  D.scatter({ area: [2.2, -3, 9, 4], n: 9, kinds: ['barrel', 'crate', 'flowerpot', 'bench', 'rock', 'bucket', 'basket', 'flowerpot', 'plant'], seed: 99, avoid: [[0, 0, 1.6], [3.2, 1.8, .8], [0, -3, 2.2]], gap: .9 });
  return { anchors: { house: [0, 8, 3], sign: [0, 3.86, 3.45], door: [0, 5.9, 1.2] }, update() {} };
}
