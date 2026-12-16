// Test street: asphalt, a pavement, three street lamps, a few props. Lit or not by the place light; puddles by the place weather.
export function build(THREE, scene, film, ctx) {
  const { relief, B2T, toon } = ctx, D = ctx.dress, add = (m, name, role) => { m.name = name; m.userData.role = role; m.receiveShadow = true; m.castShadow = true; scene.add(m); return m; };
  const box = (name, role, w, d, h, at, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(m, name, role); };
  box('ground_road', 'ground', 60, 40, .2, [0, 10, -.2], relief('concrete', '#4a4c52', { seed: 2 }));
  box('ground_pavement', 'ground', 60, 2.4, .12, [0, 2.6, 0], relief('cobble', '#8a8478', { seed: 3 }));
  box('wall', 'plaster', 60, .3, 4, [0, 4.2, 0], relief('brick', '#9a5a44', { seed: 4 }));
  for (const x of [-3.5, 0.5, 4.5]) D.prop('lamp_post', [x, 2.2, .12], { seed: 10 + x });
  D.scatter({ area: [-8, 1.6, 8, 3.6], n: 14, kinds: ['bench', 'bin', 'mailbox', 'hydrant', 'plant', 'crate', 'barrel', 'sign', 'cone', 'bucket', 'boxes', 'flowerpot', 'umbrella', 'bush'], seed: 7, gap: .9 });
  D.scatter({ area: [-8, -6, 8, -3], n: 10, kinds: ['cone', 'tire', 'crate', 'barrel', 'rock', 'bush', 'bin', 'planks', 'bucket', 'sign'], seed: 8, gap: 1.2 });
  if (ctx.sky && ctx.sky.on && !scene.userData.night) ctx.sky.clouds({ kind: 'clear-day' });
  return { anchors: {} };
}
