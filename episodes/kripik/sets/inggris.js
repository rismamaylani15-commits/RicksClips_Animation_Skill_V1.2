// England, 1817: William Kitchiner's study. A writing desk with the open cookbook (anchor "book") whose page shows the recipe for potatoes in
// thin slices, fried (the words drawn on the page), a quill and ink, candles, shelves of books, a window on a grey London day.
import { makeRoom, KEEP } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#4a3020'], wall: ['paint', '#5a6a5a'], trim: '#2a1c12', outside: '#b8c0c8', shade: '#3a3a30', windowX: 2.8, w: 10 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, relief } = ctx;
  const wood = relief('wood', '#5a3420', { seed: 71 }), brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .85, roughness: .35 });
  box('desk_top', 'wood', 1.6, .8, .06, [.3, 1.3, .76], wood); for (const x of [-.4, 1.0]) box('desk_pedestal', 'wood', .4, .7, .76, [x, 1.3, 0], wood);
  // the open cookbook with its page drawn: a title, lines of text and the recipe line
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 384; const x = pc.getContext('2d'); x.fillStyle = '#efe4c8'; x.fillRect(0, 0, 512, 384);
  x.strokeStyle = '#7a6a4a'; x.lineWidth = 3; x.beginPath(); x.moveTo(256, 10); x.lineTo(256, 374); x.stroke(); x.fillStyle = '#3a2a1a'; x.textAlign = 'center';
  x.font = 'italic 700 26px Georgia, serif'; x.fillText("The Cook's Oracle", 128, 48); x.font = '700 22px Georgia, serif'; x.fillText('Potatoes fried', 384, 52); x.fillText('in slices', 384, 80);
  x.font = '16px Georgia, serif'; for (let i = 0; i < 9; i++) { x.fillStyle = '#6a5a40'; x.fillRect(30, 90 + i * 26, 196 - (i % 3) * 30, 3); x.fillRect(286, 110 + i * 26, 196 - (i % 4) * 25, 3); }
  x.fillStyle = '#8a2a1a'; x.font = 'italic 18px Georgia, serif'; x.fillText('...cut in shavings, thin,', 384, 350); x.fillText('fry in lard...', 384, 372);
  const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
  const book = new THREE.Mesh(new THREE.BoxGeometry(.56, .02, .42), wood); book.position.copy(B2T([.3, 1.2, .835])); book.name = 'cookbook'; book.castShadow = true; scene.add(book);
  const page = new THREE.Mesh(new THREE.PlaneGeometry(.54, .4), new THREE.MeshStandardMaterial({ map: pt, roughness: .85 })); page.rotation.x = -Math.PI / 2; page.position.copy(B2T([.3, 1.2, .847])); page.name = 'cookbook_page'; scene.add(page);   // its own plane: the wood relief re-maps the UVs of the box
  cyl('ink_pot', 'glass', .04, .04, .06, [.85, 1.45, .79], '#1a1a2a'); const quill = box('quill', 'cloth', .02, .3, .01, [.9, 1.42, .88], '#f4f0e6'); quill.rotation.x = .6;
  for (const xx of [-.3, .95]) { cyl('candle_stand', 'metal', .04, .06, .18, [xx, 1.55, .79], brass); cyl('candle', 'cloth', .02, .02, .14, [xx, 1.55, .97], '#f6efe0'); }
  // shelves of books along the back wall
  for (const x0 of [-3.4, -1.6]) { box('bookcase', 'wood', 1.5, .35, 2.2, [x0, Bk - .2, 0], wood); for (let s = 0; s < 5; s++) for (let b = 0; b < 9; b++) box('book', 'cloth', .12, .22, .3 - (b % 3) * .03, [x0 - .62 + b * .155, Bk - .22, .12 + s * .42], ['#7a2a24', '#2a3a5a', '#3a5a2a', '#6a4a24', '#4a2a4a'][(b + s) % 5]); }
  const keep = [...KEEP, [.3, 1.3, 1.0], [.3, -1.0, 1.2], [.3, -.2, 1.3], [-.6, .7, .9]];   /* the desk, Kitchiner and the camera lane */
  D.scatter({ area: [-4.4, -1.4, -2.2, 2.4], n: 8, kinds: ['chair', 'books', 'plant', 'books', 'lantern', 'stool', 'rug', 'plant'], seed: 81, avoid: keep, gap: .7 });
  D.scatter({ area: [2.0, -1.4, 4.4, 2.8], n: 8, kinds: ['chair', 'books', 'plant', 'lantern', 'stool', 'plant', 'frame', 'basket'], seed: 82, avoid: keep, gap: .7 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 9, kinds: ['table', 'chair', 'books', 'boxes', 'shelf', 'jar', 'rug', 'lantern', 'stool'], seed: 83, gap: 1.0 });
  D.scatter({ area: [-.4, 1.0, 1.0, 1.6], n: 4, z: .79, kinds: ['books', 'jar', 'books', 'jar'], seed: 84, avoid: [[.3, 1.2, .35], [.85, 1.45, .12], [-.3, 1.55, .1], [.95, 1.55, .1]], gap: .2 });
  D.wall({ from: [.6, Bk - .05], to: [2.0, Bk - .05], z: 1.7, n: 2, kinds: ['frame', 'wall_clock'], face: -1, seed: 85 });
  K.sign('sign_year', [-.4, Bk - .08, 2.5], 1.2, .4, [['LONDON 1817', '#e8d8a8', 52]], { post: false, bg: '#2a1c12' });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'inggris'));
  return { anchors: { book: [.3, 1.2, .82], quill: [.9, 1.42, .9] }, update(f) { fly.update(f); } };
}
