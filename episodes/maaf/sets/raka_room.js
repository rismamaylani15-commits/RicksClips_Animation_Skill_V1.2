// Raka's room: a small rented room, blue-grey paint, old floorboards; his work desk by the window with a laptop, a lamp,
// piles of work papers and THE JAR (anchor "jar"), which fills with paper slips over the years (film.jar: [[frame, count]]).
import { makeRoom } from './_room.js';
import { makeJar, schedule } from './_jar.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['wood', '#8a6446'], wall: ['paint', '#8fa3b0'], trim: '#3f3a36', outside: '#bcd8ea', shade: '#2e3a46', windowX: 2.6, w: 9 }), D = ctx.dress, { box, cyl, Bk, W } = R;
  const wood = ctx.relief('wood', '#6a4a32', { seed: 21 });
  // the desk (right of the actors' marks): top, legs, drawers, laptop, desk lamp, work papers, a mug, a pen pot
  box('desk_top', 'wood', 1.6, .75, .05, [1.3, 1.25, .74], wood); for (const x of [.56, 2.04]) for (const y of [.94, 1.56]) box('desk_leg', 'wood', .06, .06, .74, [x, y, 0], wood);
  box('desk_drawers', 'wood', .45, .66, .5, [1.85, 1.25, .2], wood);
  box('laptop_base', 'metal', .36, .25, .02, [1.05, 1.2, .79], '#3a3d44'); const lid = box('laptop_screen', 'metal', .36, .02, .24, [1.05, 1.33, .8], '#2a2d33'); lid.rotation.x = -.25;
  box('laptop_glow', 'glass', .32, .021, .19, [1.05, 1.325, .82], '#9fc6e8');
  cyl('lamp_base', 'metal', .07, .08, .03, [1.85, 1.45, .79], '#2a2d33'); cyl('lamp_arm', 'metal', .01, .01, .38, [1.85, 1.45, .82], '#2a2d33'); cyl('lamp_head', 'metal', .03, .08, .1, [1.78, 1.4, 1.18], '#c9a23a');
  for (let i = 0; i < 6; i++) box('work_paper', 'cloth', .21, .29, .006, [.62 + (i % 3) * .06, 1.05 + (i % 2) * .05, .79 + i * .007], '#f4f0e6');
  cyl('desk_mug', 'stone', .04, .035, .09, [1.6, 1.05, .79], '#c0392b'); cyl('pen_pot', 'stone', .035, .035, .1, [1.98, 1.12, .79], '#3e6fa8');
  D.prop('chair', [1.1, .6, 0], { seed: 4 });
  // THE JAR on the desk, filling over the years
  const jar = makeJar(THREE, ctx, [1.5, 1.32, .79], { scale: 1.4, slips: schedule(film.jar && film.jar.raka_room), drops: (film.jar && film.jar.drops) || [], spill: film.jar && film.jar.spill }); jar.group.traverse(m => (m.castShadow = m.isMesh)); scene.add(jar.group);
  // a pad of slips and a pen beside the jar
  box('slip_pad', 'cloth', .1, .07, .02, [1.68, 1.18, .79], '#f3e3b8'); box('pen', 'metal', .13, .012, .012, [1.68, 1.08, .8], '#1d1a20');
  // the bed corner, a wardrobe, shelves, a calendar, posters, plants, laundry, shoes
  box('bed_frame', 'wood', 1.0, 2.0, .42, [-3.4, -1.6, 0], wood); box('bed_blanket', 'cloth', 1.02, 1.5, .1, [-3.4, -1.4, .42], '#4a5a7a'); box('bed_pillow', 'cloth', .7, .3, .12, [-3.4, -2.4, .46], '#f4f0e6');
  box('wardrobe', 'wood', 1.1, .55, 2.0, [-3.6, 2.9, 0], wood);
  D.wall({ from: [-1.5, Bk - .05], to: [1.4, Bk - .05], z: 1.75, n: 3, kinds: ['poster', 'poster', 'frame'], face: -1, seed: 31 });
  D.scatter({ area: [-4.1, 1.6, -0.8, 3.3], n: 7, kinds: ['shelf', 'plant', 'books', 'boxes', 'bin', 'sack', 'basket'], seed: 32, gap: .6 });
  D.scatter({ area: [2.4, -1.2, 4.2, 3.2], n: 8, kinds: ['shelf', 'plant', 'books', 'boxes', 'bin', 'flowerpot', 'crate', 'stool'], seed: 33, gap: .6 });
  D.scatter({ area: [-3.2, -6, 3.2, -4.4], n: 9, kinds: ['chair', 'table', 'plant', 'boxes', 'basket', 'basket', 'rug', 'bin', 'lantern'], seed: 34, gap: 1.0 });
  D.scatter({ area: [-4.1, -4, -2.6, -2.8], n: 3, kinds: ['bin', 'plant', 'basket'], seed: 35, gap: .6 });
  return { anchors: { jar: [1.5, 1.32, 1.0], desk: [1.3, 1.25, .8], laptop: [1.05, 1.3, .9] }, update: f => jar.update(f) };
}
