// New York today, at dusk: an avenue of tall towers with lit windows, a sidewalk with street lamps (lit by the dusk light),
// a yellow taxi, a hot dog cart, a "NEW YORK" street sign (anchor "sign"), a corner newsstand. film keys: fly.
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const { relief, B2T, toon } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), { box, cyl, sign } = K;
  box('ground_road', 'ground', 120, 60, .2, [0, 10, -.2], relief('concrete', '#4a4c52', { seed: 2 }));
  box('ground_pavement', 'ground', 60, 3.2, .14, [0, 2.4, 0], relief('concrete', '#8a8680', { seed: 3 }));
  for (let i = 0; i < 12; i++) box('road_line', 'ground', 1.2, .12, .01, [-14 + i * 2.6, -1.2, 0], '#e8d84a');
  // the towers: glass and stone, a grid of windows (about two in three lit)
  const win = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#2a2e38'; x.fillRect(0, 0, 256, 512);
    for (let r = 0; r < 24; r++) for (let k = 0; k < 8; k++) { const on = Math.sin(r * 12.9 + k * 78.2) * 4375 % 1; x.fillStyle = Math.abs(on) < .66 ? '#ffd88a' : '#3a4250'; x.fillRect(6 + k * 31, 6 + r * 21, 22, 14); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const tower = (x, y, w, h, col, i) => { box('tower', 'plaster', w, 4, h, [x, y, 0], relief('concrete', col, { seed: 30 + i }));
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w * .86, h * .9), new THREE.MeshStandardMaterial({ map: win, emissive: '#ffffff', emissiveMap: win, emissiveIntensity: .7, roughness: .3 }));
    front.material.map.wrapS = front.material.map.wrapT = THREE.RepeatWrapping; front.position.copy(B2T([x, y - 2.02, h * .5])); front.name = 'tower_windows'; scene.add(front); };
  [[-11, 7, 5, 26, '#6a6a72'], [-5.5, 7.5, 4.5, 38, '#8a7a68'], [0, 8.5, 5, 30, '#5a6270'], [5.6, 7.2, 4.6, 44, '#7a7268'], [11, 7, 5, 24, '#6a6e7a'], [-2.6, 16, 6, 60, '#4a5260'], [7, 17, 6, 52, '#5a5a62']].forEach((v, i) => tower(...v, i));
  // street life: lamps, a taxi, a hot dog cart, a newsstand, the street sign (anchor "sign")
  for (const x of [-6, -1.5, 3, 7.5]) D.prop('lamp_post', [x, 1.4, .14], { seed: 10 + x });
  const taxi = new THREE.Group(); taxi.position.copy(B2T([4.2, -.8, 0])); taxi.name = 'taxi'; scene.add(taxi);
  const yel = new THREE.MeshStandardMaterial({ color: '#f2c230', roughness: .35, metalness: .2 }), dark = toon('#1d1a20');
  const tb = new THREE.Mesh(new THREE.BoxGeometry(3.4, .7, 1.6), yel); tb.position.y = .55; tb.castShadow = true; taxi.add(tb); const tt = new THREE.Mesh(new THREE.BoxGeometry(1.8, .55, 1.5), yel); tt.position.set(-.1, 1.15, 0); taxi.add(tt);
  const tg = new THREE.Mesh(new THREE.BoxGeometry(1.84, .4, 1.52), new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: .1, metalness: .5 })); tg.position.set(-.1, 1.18, 0); taxi.add(tg);
  for (const [dx, dz] of [[-1.1, .8], [1.1, .8], [-1.1, -.8], [1.1, -.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .25, 14), dark); w.rotation.x = Math.PI / 2; w.position.set(dx, .32, dz); taxi.add(w); }
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(.5, .16, .2), toon('#fff6d2')); lamp.position.set(-.1, 1.5, 0); taxi.add(lamp);
  box('cart_body', 'metal', 1.4, .7, .9, [-3.4, 2.0, .14], new THREE.MeshStandardMaterial({ color: '#c8ccd0', metalness: .8, roughness: .3 })); box('cart_umbrella', 'cloth', 1.6, 1.0, .06, [-3.4, 2.0, 2.2], '#c8302a'); cyl('cart_pole', 'metal', .03, .03, 1.2, [-3.4, 2.0, 1.04], '#8a8a8a');
  sign('sign_hotdog', [-3.4, 1.62, 1.3], .9, .3, [['HOT DOG $5', '#c8302a', 70]], { post: false });
  box('newsstand', 'metal', 1.6, 1.0, 2.0, [8.5, 2.6, .14], '#2f5a3a'); sign('sign_news', [8.5, 2.08, 1.7], 1.4, .3, [['NEWS', '#f2ead6', 80]], { post: false, bg: '#2f5a3a' });
  sign('sign_ny', [-1.0, 2.0, 2.4], 1.8, .45, [['NEW YORK', '#ffffff', 100]], { bg: '#1f6a3a' });
  const keep = [[0, .4, 1.8], [0, -2.6, 2.4], [4.2, -.8, 2.0], [-3.4, 2.0, 1.0]];
  D.scatter({ area: [-10, 1.2, -4.6, 3.8], n: 12, kinds: ['bench', 'bin', 'mailbox', 'hydrant', 'plant', 'cone', 'sign', 'flowerpot', 'bucket', 'boxes', 'umbrella', 'crate'], seed: 41, z: .14, avoid: keep, gap: .8 });
  D.scatter({ area: [1.0, 1.2, 10, 3.8], n: 10, kinds: ['bench', 'bin', 'hydrant', 'plant', 'cone', 'mailbox', 'flowerpot', 'boxes', 'bin', 'crate'], seed: 42, z: .14, avoid: keep, gap: .8 });
  D.scatter({ area: [-14, -8, 14, -4], n: 12, kinds: ['cone', 'tire', 'bin', 'hydrant', 'cone', 'boxes', 'crate', 'barrel', 'sign', 'cone', 'bin', 'planks'], seed: 43, gap: 1.4 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'newyork'));
  return { anchors: { sign: [-1.0, 2.0, 2.6], taxi: [4.2, -.8, 1.0], towers: [0, 8.5, 12] }, update(f) { fly.update(f); } };
}
