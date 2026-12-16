// Röntgen's laboratory in Würzburg, November 1895, a dark room: a workbench with the Crookes tube wrapped in black paper (anchor "tube"), the
// induction coil and battery jars, a small fluorescent screen across the room that glows green (anchor "screen"), the photographic plate where
// Bertha lays her hand (anchor "plate"), a light box with the X-ray of her hand and the ring (anchor "xray"), the cot and the food of the weeks he
// lived here. film keys: tube_on [[frame, 0|1]], xray [[frame, 0|1]] (the X-ray on the light box), fly.
import { makeRoom } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#4a3424'], wall: ['wood', '#4a3a2c'], trim: '#2a1c12', outside: '#1a2030', shade: '#2a2a20', windowX: -3.2, w: 10 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, toon, relief } = ctx;
  const wood = relief('wood', '#5a3a22', { seed: 11 }), brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .85, roughness: .35 });
  // the workbench with the tube wrapped in black paper, the coil and the battery jars
  box('bench_top', 'wood', 2.6, .9, .08, [-1.6, 1.4, .86], wood); for (const x of [-2.8, -.4]) for (const y of [1.0, 1.8]) box('bench_leg', 'wood', .08, .08, .86, [x, y, 0], wood);
  const tube = new THREE.Group(); tube.position.copy(B2T([-1.6, 1.35, 1.12])); tube.name = 'crookes_tube'; scene.add(tube);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe8d8', transmission: .7, roughness: .08, transparent: true, opacity: .55, emissive: '#000000' });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), glass); bulb.scale.set(1.7, 1, 1); tube.add(bulb);
  for (const s of [-1, 1]) { const neck = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .2, 12), glass); neck.rotation.z = Math.PI / 2; neck.position.x = s * .3; tube.add(neck); const el = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), brass); el.position.x = s * .4; tube.add(el); }
  const paper = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .62, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#141414', roughness: .95, side: THREE.DoubleSide })); paper.rotation.z = Math.PI / 2; paper.name = 'black_paper'; tube.add(paper);
  cyl('coil_body', 'wood', .12, .12, .5, [-2.5, 1.5, .94], wood).rotation.z = Math.PI / 2; for (let i = 0; i < 10; i++) cyl('coil_wire', 'metal', .13, .13, .02, [-2.72 + i * .05, 1.5, 1.0], '#8a4a2a').rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) cyl('battery_jar', 'glass', .07, .07, .22, [-.9 + i * .18, 1.6, .94], new THREE.MeshPhysicalMaterial({ color: '#a8c8b0', transmission: .5, roughness: .1, transparent: true, opacity: .6 }));
  for (const [a, b] of [[[-2.5, 1.5, 1.0], [-1.95, 1.35, 1.12]], [[-.9, 1.6, 1.1], [-1.25, 1.35, 1.12]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), w = cyl('wire', 'metal', .008, .008, L, a, '#2a1a12'); w.position.copy(B2T(a.map((v, k) => (v + b[k]) / 2))); w.lookAt(B2T(b)); w.rotateX(Math.PI / 2); }
  // the fluorescent screen across the room (anchor "screen"): a card on a stand that glows green when the tube is on
  const scrM = new THREE.MeshStandardMaterial({ color: '#d8e0b8', roughness: .7, emissive: '#3aff6a', emissiveIntensity: 0 });
  box('screen_stand', 'wood', .06, .06, 1.0, [2.2, 1.6, 0], wood); const scr = box('screen_card', 'glass', .5, .04, .4, [2.2, 1.6, 1.0], scrM); box('screen_frame', 'wood', .56, .05, .46, [2.2, 1.63, .97], wood);
  const glow = new THREE.PointLight('#5aff7a', 0, 5, 1.6); glow.position.copy(B2T([2.2, 1.4, 1.2])); scene.add(glow); const tglow = new THREE.PointLight('#8affb0', 0, 3, 1.6); tglow.position.copy(B2T([-1.6, 1.2, 1.2])); scene.add(tglow);
  // the plate table where Bertha lays her hand (anchor "plate") and the light box with the X-ray (anchor "xray")
  box('plate_table', 'wood', 1.0, .7, .82, [.6, 1.4, 0], wood); box('photo_plate', 'glass', .36, .28, .02, [.6, 1.35, .82], '#1a1a20');
  const xc = document.createElement('canvas'); xc.width = 384; xc.height = 512; const x = xc.getContext('2d'); x.fillStyle = '#0c1418'; x.fillRect(0, 0, 384, 512);
  x.fillStyle = 'rgba(120,150,160,.22)'; x.beginPath(); x.ellipse(192, 360, 110, 130, 0, 0, 7); x.fill();   // the soft flesh
  const bone = (x0, y0, x1, y1, w) => { x.strokeStyle = '#e8eef0'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(x1, y1, w * .55, 0, 7); x.fill(); };
  const fingers = [[110, 300, -.55, 3, 60], [150, 250, -.18, 3, 72], [192, 240, 0, 3, 80], [234, 250, .16, 3, 72], [270, 290, .45, 2, 58]];   // thumb and four fingers: metacarpal + phalanges
  for (const [fx, fy, a, n, L] of fingers) { const bx = 192 + (fx - 192) * .5, by = 430; bone(bx, by, fx, fy, 15); let px = fx, py = fy; for (let k = 0; k < n; k++) { const l = L * (1 - k * .22), nx = px + Math.sin(a) * l, ny = py - Math.cos(a) * l; bone(px, py, nx, ny, 12 - k * 2); px = nx; py = ny; } }
  for (let i = 0; i < 8; i++) { x.fillStyle = '#d8e0e4'; x.beginPath(); x.arc(150 + (i % 4) * 28, 445 + Math.floor(i / 4) * 22, 11, 0, 7); x.fill(); }   // wrist bones
  x.strokeStyle = '#ffffff'; x.lineWidth = 11; x.beginPath(); x.ellipse(234, 200, 19, 8, .16, 0, 7); x.stroke();   // THE RING on her ring finger: solid metal, bright
  const xt = new THREE.CanvasTexture(xc); xt.colorSpace = THREE.SRGBColorSpace;
  box('lightbox', 'wood', .9, .12, 1.1, [3.2, Bk - .2, 1.0], wood); const xr = new THREE.Mesh(new THREE.PlaneGeometry(.72, .96), new THREE.MeshBasicMaterial({ map: xt, toneMapped: false })); xr.position.copy(B2T([3.2, Bk - .27, 1.55])); xr.name = 'xray_hand'; scene.add(xr); xr.visible = false;
  const xg = new THREE.PointLight('#cfe8ff', 0, 4, 1.6); xg.position.copy(B2T([3.2, Bk - 1, 1.6])); scene.add(xg);
  // the weeks in the lab: a cot, a tray of bread and a cup, books, bottles, candles, a coat on a hook, papers
  box('cot_frame', 'wood', 1.9, .8, .4, [-3.6, -.6, 0], wood); box('cot_blanket', 'cloth', 1.8, .75, .12, [-3.6, -.6, .4], relief('carpet', '#5a4a3a', { seed: 12 }));
  box('tray', 'wood', .4, .3, .03, [-.2, 1.3, .94], '#6a4a2a'); cyl('cup', 'cloth', .04, .04, .09, [-.12, 1.25, .97], '#e8e2d6'); box('bread', 'cloth', .16, .09, .07, [-.28, 1.32, .97], '#c8964a');
  for (const xx of [-.6, 1.0]) { cyl('candle_stand', 'metal', .04, .06, .2, [xx, 1.6, .94], brass); cyl('candle', 'cloth', .02, .02, .12, [xx, 1.6, 1.14], '#f6efe0'); }
  K.sign('sign_lab', [-2.0, Bk - .08, 2.3], 1.6, .4, [['PHYSIKALISCHES INSTITUT', '#e0c070', 40]], { post: false, bg: '#2a1c12' });
  const keep = [[0, .4, 1.6], [-1.6, 1.4, 1.0], [2.2, 1.6, .6], [.6, 1.4, .7], [0, -2.5, 2.2], [3.2, 3.0, .8], [1.6, 1.8, .8], [2.0, .3, .9], [2.1, -1.1, .8], [3.0, 2.3, .8], [3.5, 1.3, 1.0]];   /* Bertha's mark and the camera lane to it */
  D.scatter({ area: [-4.4, -1.4, -2.4, 3.2], n: 9, kinds: ['shelf', 'books', 'boxes', 'jar', 'bottles', 'stool', 'crate', 'lantern', 'basket'], seed: 21, avoid: keep, gap: .6 });
  D.scatter({ area: [1.4, -1.4, 4.4, 2.6], n: 9, kinds: ['shelf', 'books', 'jar', 'bottles', 'stool', 'boxes', 'chair', 'crate', 'lantern'], seed: 22, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 10, kinds: ['chair', 'table', 'books', 'boxes', 'shelf', 'jar', 'rug', 'lantern', 'stool', 'crate'], seed: 23, gap: 1.0 });
  D.wall({ from: [-4.6, Bk - .05], to: [-2.6, Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 24 });
  D.scatter({ area: [-2.8, 1.1, -.4, 1.8], n: 5, z: .94, kinds: ['books', 'jar', 'bottles', 'books', 'jar'], seed: 25, avoid: [[-1.6, 1.35, .5], [-2.5, 1.5, .35], [-.9, 1.6, .4], [-.2, 1.3, .25]], gap: .25 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'lab'));
  const on = f => { let v = 0; for (const [a, s] of film.tube_on || []) if (f >= a) v = s; return v; };
  return { anchors: { tube: [-1.6, 1.35, 1.12], screen: [2.2, 1.6, 1.2], plate: [.6, 1.35, .9], xray: [3.2, Bk - .3, 1.55], cot: [-3.6, -.6, .5] },
    update(f, t) { const o = on(f), fl = o ? .8 + .2 * Math.sin(t * 37) * Math.sin(t * 13) : 0;   // the discharge flickers
      scrM.emissiveIntensity = 2.2 * fl; glow.intensity = 3 * fl; tglow.intensity = 1.2 * fl; glass.emissive.set(o ? '#3a8a5a' : '#000000');
      let xs = 0; for (const [a, v] of film.xray || []) if (f >= a) xs = v; xr.visible = xs; xg.intensity = xs ? 2 : 0; fly.update(f); } };
}
