// The government office in Perth, 1969: the official's desk with a huge rubber stamp (anchor "stamp"), towers of forms,
// filing cabinets, the new quota rule pinned to a board (anchor "rule"), a ceiling fan, a portrait, a flag on a stand.
import { makeRoom } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['carpet', '#6a5a4a'], wall: ['paint', '#c8d0c0'], trim: '#4a3a2a', outside: '#cfe0ea', shade: '#3a4a3a', windowX: -2.8, w: 9 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx);
  const wood = ctx.relief('wood', '#6a4226', { seed: 51 });
  // the desk, the official's chair behind it, the stamp, the in-tray towers, a typewriter, a phone, a nameplate
  box('desk_top', 'wood', 1.8, .9, .06, [.6, 1.3, .74], wood); box('desk_side', 'wood', .5, .85, .74, [-.05, 1.3, 0], wood); box('desk_side', 'wood', .5, .85, .74, [1.25, 1.3, 0], wood);
  D.prop('chair', [.6, 1.95, 0], { rot: Math.PI, seed: 52 });
  box('stamp_handle', 'wood', .07, .07, .16, [.2, 1.1, .8], '#5a3a24'); cyl('stamp_knob', 'wood', .05, .05, .05, [.2, 1.1, .96], '#5a3a24'); box('stamp_base', 'rubber', .16, .12, .05, [.2, 1.1, .8], '#c0392b');
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6 + i; k++) box('form_pile', 'cloth', .24, .32, .012, [.9 + i * .26, 1.45, .8 + k * .014], k % 2 ? '#fbf6e8' : '#f0e8d4');
  box('typewriter', 'metal', .4, .3, .14, [1.2, 1.15, .8], '#3a3d44'); box('desk_phone', 'stone', .2, .16, .08, [-.2, 1.5, .8], '#1a1a1e');
  K.sign('nameplate', [.6, .9, .8], .5, .12, [['DEPARTEMEN PERTANIAN', '#2a1a1f', 30]], { post: false });
  // the rule on the board behind the desk
  K.sign('rule_board', [.6, Bk - .08, 1.35], 1.4, .9, [['ATURAN BARU', '#c0392b', 70], ['KUOTA GANDUM', '#2a1a1f', 44], ['JUAL MAKS. 10 %', '#2a1a1f', 44]], { post: false, bg: '#fbf6e8' });
  // filing cabinets, a portrait, a flag on a stand, a ceiling fan, a clock
  for (let i = 0; i < 3; i++) { box('cabinet', 'metal', .5, .6, 1.4, [2.4 + i * .55, Bk - .35, 0], ctx.relief('metalsheet', '#8a948a', { seed: 53 + i })); for (let k = 0; k < 3; k++) box('cabinet_handle', 'metal', .12, .02, .03, [2.4 + i * .55, Bk - .66, .35 + k * .42], '#c8ccd0'); }
  cyl('flag_pole_stand', 'metal', .02, .02, 2.0, [-1.4, Bk - .4, 0], '#c8b26a'); box('flag_cloth', 'cloth', .7, .02, .45, [-1.05, Bk - .4, 1.45], '#1f3f80');
  cyl('fan_rod', 'metal', .015, .015, .4, [.6, 1.3, 2.9], '#3a3d44'); for (let i = 0; i < 3; i++) box('fan_blade', 'wood', .7, .12, .02, [.6, 1.3, 2.88], '#6a4226', i * Math.PI / 1.5);
  D.wall({ from: [-3.8, Bk - .05], to: [-1.9, Bk - .05], z: 1.8, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 54 });
  // the rotting wheat Leonard hauled in to show them (anchor "rot"): split sacks, grain spilling, grey mould
  for (let i = 0; i < 7; i++) D.prop('sack', [-2.8 + (i % 4) * .4, .8 + Math.floor(i / 4) * .35, Math.floor(i / 4) * .3], { seed: 330 + i, rot: (i % 3) * .5 });
  for (let i = 0; i < 6; i++) cyl('rot_mould', 'cloth', .1, .14, .05, [-2.8 + (i % 3) * .4, .7 + (i % 2) * .3, .45], '#6a6a52', 8);
  box('rot_grain', 'cloth', .9, .5, .04, [-2.3, .45, 0], ctx.relief('mud', '#8a7a4a', { seed: 58 }));
  const keep = [[0, .4, 1.4], [.6, 1.3, 1.1], [0, -2.5, 2.2], [-2.4, .9, .9]];
  D.scatter({ area: [-4.2, -.6, -1.6, 3.2], n: 9, kinds: ['plant', 'shelf', 'boxes', 'bin', 'chair', 'stool', 'books', 'lantern', 'basket'], seed: 55, avoid: keep, gap: .6 });
  D.scatter({ area: [1.8, -1.4, 4.2, 2.6], n: 8, kinds: ['plant', 'boxes', 'bin', 'chair', 'books', 'stool', 'shelf', 'basket'], seed: 56, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 10, kinds: ['chair', 'table', 'plant', 'boxes', 'bin', 'shelf', 'books', 'rug', 'lantern', 'stool'], seed: 57, gap: 1.0 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'kantor'));
  const blades = scene.children.filter(m => /^fan_blade/.test(m.name));
  return { anchors: { rot: [-2.4, 1.0, .4], stamp: [.2, 1.1, .9], rule: [.6, Bk - .1, 1.8], desk: [.6, 1.3, .8] }, update(f, t) { blades.forEach((b, i) => (b.rotation.y = i * Math.PI / 1.5 + t * 4)); fly.update(f); } };
}
