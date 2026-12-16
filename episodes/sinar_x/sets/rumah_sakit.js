// A hospital ward of 1896: iron beds with white sheets, a patient, the doctor at a window light box holding up an X-ray plate (anchor "lightbox"),
// a newspaper stand shouting the news (anchor "news"), cabinets, bottles, a screen. film keys: fly.
import { makeRoom } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['tile', '#d8d4c8'], wall: ['paint', '#dfe6de'], trim: '#6a7a6a', outside: '#cfe0f0', shade: '#e8e8e0', windowX: -2.6, w: 10 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, toon, relief } = ctx;
  const iron = new THREE.MeshStandardMaterial({ color: '#e8e8e4', metalness: .4, roughness: .5 }), sheet = relief('carpet', '#f4f2ec', { seed: 31 });
  for (const [x, y] of [[-3.2, 1.6], [-3.2, -.6], [3.4, 1.6], [3.4, -.6]]) { for (const s of [-1, 1]) for (const e of [-1, 1]) cyl('bed_post', 'metal', .025, .025, .8, [x + s * .45, y + e * .95, 0], iron);
    box('bed_mattress', 'cloth', .95, 2.0, .18, [x, y, .45], sheet); box('bed_pillow', 'cloth', .6, .3, .1, [x, y + .8, .63], '#ffffff'); box('bed_head', 'metal', .95, .04, .5, [x, y + 1.0, .45], iron); }
  // the window light box with the X-ray plate (anchor "lightbox"): a bright panel with a ribcage and a hand on it
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#10181c'; x.fillRect(0, 0, 256, 320); x.strokeStyle = '#e8eef0'; x.lineCap = 'round';
  x.lineWidth = 8; x.beginPath(); x.moveTo(128, 30); x.lineTo(128, 300); x.stroke(); for (let i = 0; i < 9; i++) { x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 50, 70 + i * 24, 52, 14, s * .25, s > 0 ? Math.PI * .9 : -Math.PI * .1, s > 0 ? Math.PI * 2.1 : Math.PI * 1.1); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  box('lightbox_frame', 'wood', 1.0, .12, 1.2, [0, Bk - .2, 1.0], relief('wood', '#6a4a2a', { seed: 32 })); const lb = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.0), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); lb.position.copy(B2T([0, Bk - .27, 1.6])); lb.name = 'xray_chest'; scene.add(lb);
  const lg = new THREE.PointLight('#dfeeff', 2, 4, 1.6); lg.position.copy(B2T([0, Bk - 1.1, 1.6])); scene.add(lg);
  // the news: a stand of papers with the headline (anchor "news")
  box('news_stand', 'wood', .8, .5, .9, [1.6, 2.4, 0], relief('wood', '#7a5a3a', { seed: 33 })); K.sign('sign_news', [1.6, 2.1, 1.25], 1.1, .55, [['SINAR X!', '#c0392b', 90], ['DOKTER MELIHAT TULANG', '#2a1a1f', 30]], { post: false, bg: '#f4ead2' });
  box('screen_folding', 'cloth', 1.4, .05, 1.6, [-2.8, 3.0, 0], '#e8e0cc'); box('cabinet', 'wood', .9, .45, 1.8, [4.2, 3.0, 0], relief('wood', '#d8d0c0', { seed: 34 }));
  const keep = [[0, .4, 1.6], [0, Bk - .5, 1.0], [1.6, 2.4, .7], [0, -2.5, 2.2], [-3.2, .5, 1.4], [3.4, .5, 1.4]];
  D.scatter({ area: [-4.4, -1.4, -2.2, 3.2], n: 9, kinds: ['stool', 'bottles', 'jar', 'bucket', 'basket', 'shelf', 'books', 'boxes', 'chair'], seed: 41, avoid: keep, gap: .6 });
  D.scatter({ area: [2.2, -1.4, 4.4, 2.6], n: 9, kinds: ['stool', 'bottles', 'jar', 'bucket', 'chair', 'shelf', 'boxes', 'books', 'plant'], seed: 42, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 10, kinds: ['chair', 'table', 'plant', 'boxes', 'shelf', 'books', 'rug', 'bucket', 'stool', 'basket'], seed: 43, gap: 1.0 });
  D.wall({ from: [-4.6, Bk - .05], to: [-1.2, Bk - .05], z: 1.7, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 44 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'rumah_sakit'));
  return { anchors: { lightbox: [0, Bk - .3, 1.6], news: [1.6, 2.1, 1.25] }, update(f) { fly.update(f); } };
}
