// The Daily Evening Bulletin, San Francisco, September 1859: the editor's room. Plank floor, papered walls, the editor's desk with papers and
// Norton's letter (anchor "desk"), a wall calendar SEPTEMBER 1859, newspapers pinned up, and an iron hand press (anchor "press") whose lever
// pulls down on each print (film key "press": [[f0, f1]], one pull every 24 frames, the knob from [0.2, 1.85, 1.25] down to [0.48, 1.85, 0.66]) and whose stack of Norton notes grows (anchor "notes").
// film keys: fly, press, headline [[frame, 'old'|'norton']] (the front page on the desk).
import { makeRoom, KEEP } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#6a4a2a'], wall: ['wallpaper', '#b8a888'], trim: '#4a3020', outside: '#b8d0e0', shade: '#3a3a2a', windowX: 2.9, w: 10 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, relief } = ctx, pl = ctx.place || {};
  const wood = relief('wood', '#5a3420', { seed: 131 }), iron = new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: .7, roughness: .45 }), brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .85, roughness: .35 });
  // the editor's desk, papers, ink, the letter
  box('desk_top', 'wood', 1.6, .8, .06, [-.9, 1.5, .76], wood); for (const x of [-1.55, -.25]) box('desk_pedestal', 'wood', .36, .7, .76, [x, 1.5, 0], wood);
  const paperTex = kind => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#efe6cc'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#1a1410'; x.textAlign = 'center';
    x.font = '900 40px Georgia, serif'; x.fillText('DAILY EVENING BULLETIN', 256, 50); x.fillRect(20, 64, 472, 4);
    if (kind === 'norton') { x.font = '900 46px Georgia, serif'; x.fillText('NORTON I', 256, 128); x.font = '900 30px Georgia, serif'; x.fillText('KAISAR AMERIKA SERIKAT', 256, 170); x.font = '700 18px Georgia, serif'; x.fillText('17 September 1859', 256, 200); }
    else { x.font = '900 34px Georgia, serif'; x.fillText('HARGA BERAS JATUH', 256, 130); }
    x.font = '15px Georgia, serif'; x.textAlign = 'left'; for (let r = 0; r < 7; r++) for (const s of [24, 268]) x.fillText('~~~~ ~~~ ~~~~~ ~~ ~~~~ ~~~ ~~~~', s, 236 + r * 20);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const ptex = { old: paperTex('old'), norton: paperTex('norton') };
  const front = new THREE.Mesh(new THREE.PlaneGeometry(.52, .39), new THREE.MeshStandardMaterial({ map: ptex.old, roughness: .9 })); front.rotation.x = -Math.PI / 2; front.rotation.z = .12; front.position.copy(B2T([-.85, 1.38, .83])); front.name = 'front_page'; scene.add(front);
  for (let i = 0; i < 6; i++) box('paper_stack', 'cloth', .4, .3, .03, [-1.45, 1.6 - (i % 2) * .05, .82 + i * .03], '#efe6cc');
  cyl('ink_pot', 'glass', .04, .04, .06, [-.35, 1.65, .79], '#1a1a2a'); cyl('lamp_base', 'metal', .07, .09, .3, [-1.5, 1.75, .79], brass);
  box('lamp_shade', 'cloth', .2, .2, .16, [-1.5, 1.75, 1.09], '#3a5a3a');   // a shaded desk lamp: no bare bulb that would flare in the editor's close-up
  // the calendar and the pinned papers
  K.sign('sign_calendar', [-1.5, Bk - .08, 1.65], .8, 1.0, [['SEPTEMBER', '#b8202e', 56], ['1859', '#2a1a1f', 120]], { post: false, bg: '#f6efe0' });
  K.sign('sign_office', [0.2, Bk - .08, 2.45], 2.6, .45, [['DAILY EVENING BULLETIN', '#2a1a1f', 40]], { post: false, bg: '#e8d8a8' });
  for (let i = 0; i < 4; i++) K.sign('pinned_paper', [-.3 + i * .55, Bk - .08, 1.55 + (i % 2) * .08], .45, .6, [['BULLETIN', '#2a1a1f', 50], ['~~~~', '#5a5a5a', 60], ['~~~~', '#5a5a5a', 60]], { post: false, bg: '#efe6cc' });
  // the iron hand press: frame, bed, platen, a long lever that pulls down
  const P0 = [1.45, 1.9, 0];
  box('press_base', 'metal', 1.1, .7, .7, P0, iron); box('press_bed', 'metal', 1.0, .62, .06, [P0[0], P0[1], .7], iron);
  for (const s of [-1, 1]) box('press_cheek', 'metal', .1, .3, 1.5, [P0[0] + s * .45, P0[1] + .12, .7], iron);
  box('press_head', 'metal', 1.0, .3, .2, [P0[0], P0[1] + .12, 2.1], iron); box('press_eagle', 'metal', .22, .1, .2, [P0[0], P0[1] + .12, 2.3], brass);
  const platen = box('press_platen', 'metal', .8, .5, .08, [P0[0], P0[1], 1.25], iron);
  const lev = new THREE.Group(); lev.position.copy(B2T([P0[0] - .5, P0[1] - .05, 1.25])); lev.name = 'press_lever'; scene.add(lev);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .75, 10), iron); bar.rotation.z = Math.PI / 2; bar.position.x = -.37; lev.add(bar);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), relief('wood', '#3a2414', { seed: 132 })); knob.position.x = -.75; lev.add(knob);
  const notes = []; const nc = document.createElement('canvas'); nc.width = 256; nc.height = 128; const nx = nc.getContext('2d'); nx.fillStyle = '#e8e0c0'; nx.fillRect(0, 0, 256, 128); nx.strokeStyle = '#3a5a3a'; nx.lineWidth = 8; nx.strokeRect(6, 6, 244, 116);
  nx.fillStyle = '#2a3a2a'; nx.textAlign = 'center'; nx.font = '900 26px Georgia, serif'; nx.fillText('KEKAISARAN', 128, 40); nx.font = '900 40px Georgia, serif'; nx.fillText('50 SEN', 128, 86); nx.font = '700 16px Georgia, serif'; nx.fillText('NORTON I', 128, 112);
  const ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 8; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(.26, .004, .13), [0, 1].map(() => new THREE.MeshStandardMaterial({ color: '#e8e0c0' })).concat([new THREE.MeshStandardMaterial({ map: ntex }), new THREE.MeshStandardMaterial({ color: '#e8e0c0' }), new THREE.MeshStandardMaterial({ color: '#e8e0c0' }), new THREE.MeshStandardMaterial({ color: '#e8e0c0' })]));
    n.position.copy(B2T([P0[0] + .55, P0[1] - .55, .8 + i * .01])); n.rotation.y = i * .2; n.name = 'press_note'; n.castShadow = true; scene.add(n); notes.push(n); }
  box('note_table', 'wood', .6, .5, .78, [P0[0] + .55, P0[1] - .55, 0], wood);
  for (const x0 of [-3.4]) { box('bookcase', 'wood', 1.5, .35, 2.2, [x0, Bk - .2, 0], wood); for (let s = 0; s < 5; s++) for (let b = 0; b < 9; b++) box('book', 'cloth', .12, .22, .3 - (b % 3) * .03, [x0 - .62 + b * .155, Bk - .22, .12 + s * .42], ['#6a2a1a', '#2a3a5a', '#3a5a2a', '#5a4a2a'][(b + s) % 4]); }
  const keep = [...KEEP, [-.9, 1.5, 1.0], [P0[0], P0[1], 1.2], [P0[0] + .55, P0[1] - .55, .5], [.3, -1.0, 1.2], [.2, .9, .9]];
  D.scatter({ area: [-4.4, -1.4, -2.4, 2.6], n: 8, kinds: ['chair', 'books', 'plant', 'boxes', 'lantern', 'stool', 'rug', 'jar'], seed: 133, avoid: keep, gap: .7 });
  D.scatter({ area: [2.6, -1.4, 4.4, 2.8], n: 8, kinds: ['chair', 'books', 'boxes', 'lantern', 'stool', 'bucket', 'frame', 'basket'], seed: 134, avoid: keep, gap: .7 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 9, kinds: ['table', 'chair', 'books', 'boxes', 'shelf', 'jar', 'rug', 'lantern', 'stool'], seed: 135, gap: 1.0 });
  D.wall({ from: [1.0, Bk - .05], to: [2.2, Bk - .05], z: 1.8, n: 2, kinds: ['wall_clock', 'frame'], face: -1, seed: 136 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === pl.name));
  return { anchors: { desk: [-.85, 1.38, .82], press: [P0[0], P0[1], 1.3], notes: [P0[0] + .55, P0[1] - .55, .85], calendar: [-1.5, Bk - .1, 1.9] }, update(f) {
    let k = 'old'; for (const [a, v] of film.headline || []) if (f >= a) k = v; if (front.material.map !== ptex[k]) { front.material.map = ptex[k]; front.material.needsUpdate = true; }
    let pull = 0, done = 0; for (const [f0, f1] of film.press || []) { if (f >= f0 && f <= f1) { const u = (f - f0) % 24; pull = u < 3 ? u / 3 : u < 12 ? 1 : u < 15 ? 1 - (u - 12) / 3 : 0; pull = pull * pull * (3 - 2 * pull); }   /* in step with the hand: strokes() down 12 f, up 12 f, 2 f ramps */ if (f > f0) done += Math.min(Math.floor((Math.min(f, f1) - f0 + 10) / 24), 8); }
    lev.rotation.z = pull * .9; platen.position.copy(B2T([P0[0], P0[1], 1.29 - pull * .45]));
    notes.forEach((n, i) => { n.visible = i < done; }); fly.update(f); } };
}
