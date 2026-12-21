// Shared room for the three interiors: a textured floor, back and side walls, skirting, a window with a view, a ceiling lamp.
// Plan coordinates: metres, Z up, Y away from the camera. The actors stand near y 0 .. 1; the camera stays at y < -1.5.
export function makeRoom(THREE, scene, ctx, o) {
  const { B2T, relief, toon } = ctx, n = {}, W = o.w ?? 10, Bk = o.back ?? 3.6, H = o.h ?? 3.3, F = -(o.front ?? 7);
  const add = (m, name, role, cast = true) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const box = (name, role, w, d, h, at, mat, rot = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? toon(mat) : mat); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); m.rotation.y = rot; return add(m, name, role); };
  const cyl = (name, role, r1, r2, h, at, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 20), typeof mat === 'string' ? toon(mat) : mat); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(m, name, role); };
  const floorM = relief(o.floor[0], o.floor[1], { seed: 3 }), wallM = relief(o.wall[0], o.wall[1], { seed: 5 }), trim = relief('wood', o.trim || '#4a3020', { seed: 7 });
  box('floor', 'ground', W + 2, Bk - F + 2, .1, [0, (Bk + F) / 2, -.1], floorM);
  box('wall_back', 'plaster', W + 2, .2, H, [0, Bk + .1, 0], wallM);
  for (const s of [-1, 1]) box('wall_side', 'plaster', .2, Bk - F + 2, H, [s * (W / 2 + .1), (Bk + F) / 2, 0], wallM);
  box('wall_skirting', 'wood', W, .04, .16, [0, Bk - .02, 0], trim); for (const s of [-1, 1]) box('wall_skirting', 'wood', .04, Bk - F, .16, [s * (W / 2 - .02), (Bk + F) / 2, 0], trim);
  box('wall_cornice', 'wood', W, .08, .12, [0, Bk - .04, H - .12], trim);
  // ceiling: painted boards with a cornice line on the side walls; it casts no shadow so the room light stays as it was
  const ceil = box('ceiling', 'plaster', W + 2, Bk - F + 2, .1, [0, (Bk + F) / 2, H], relief('paint', o.ceiling || '#f3eee6', { seed: 9 })); ceil.castShadow = false;
  for (const s of [-1, 1]) box('wall_cornice', 'wood', .08, Bk - F, .12, [s * (W / 2 - .04), (Bk + F) / 2, H - .12], trim);
  cyl('lamp_rose', 'metal', .06, .06, .03, [0, 1.8, H - .03], '#f4f0e6');
  // window in the back wall: frame, glass with the outside colour, mullions, sill, curtains
  const wx = o.windowX ?? -2.8;
  if (o.window !== false) { box('window_frame', 'wood', 1.5, .08, 1.7, [wx, Bk - .04, 1.0], trim); box('window_glass', 'glass', 1.32, .09, 1.52, [wx, Bk - .05, 1.09], toon(o.outside || '#9cc4e4'));
    box('window_mullion', 'wood', .05, .1, 1.52, [wx, Bk - .06, 1.09], trim); box('window_mullion', 'wood', 1.32, .1, .05, [wx, Bk - .06, 1.8], trim); box('window_sill', 'wood', 1.7, .2, .06, [wx, Bk - .12, .96], trim);
    for (const s of [-1, 1]) ctx.dress.prop('curtain', [wx + s * .95, Bk - .14, 1.0], { seed: s + 2 }); }
  // ceiling lamp hanging into the shot
  cyl('lamp_cord', 'metal', .01, .01, .35, [0, 1.8, H - .35], '#1d1a20'); cyl('lamp_shade', 'metal', .08, .32, .22, [0, 1.8, H - .55], o.shade || '#2f4f3f');
  const g = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff1c2' })); g.position.copy(B2T([0, 1.8, H - .57])); add(g, 'lamp_globe', 'lantern', false);
  return { box, cyl, add, W, Bk, H, F, trim };
}
// keep-out circles for dressing: the actors' marks and the camera corridor
export const KEEP = [[0, .4, 2.3], [-1.3, .4, 1.2], [1.3, .4, 1.2], [0, -2.5, 2.2]];
