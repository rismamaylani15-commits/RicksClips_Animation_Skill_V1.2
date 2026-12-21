// NODE TEST RENDER, PIRATE SEA (CB 2026-12-21 "Buat skill seperti ini", Levels of Pirate Cannonballs): a short 9:16 test made with no browser,
// on software WebGL (headless-gl, three r162). It is NOT film.js. It builds the REAL set module sets/pirate.js (sea, islands, ships, fort, crane,
// furnace, labels, flags and the shot effects) and the REAL cast cards (sheets/pirates.mjs through puppets.mjs svgFor), one place per shot,
// so the set, the effects and the cast can be checked by eye. Light and sky here are a simple stand-in for film.js's own (atmos.mjs).
//   npm i --prefix <dir> gl@8.1.6 three@0.162.0     then     THREE_DIR=<dir>/node_modules xvfb-run -a node tools/node_render/test_meriam.mjs <outDir> [W H] [shotNames,...]
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync, spawn } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = path.resolve(HERE, '../../templates'), ND = process.env.THREE_DIR || 'node_modules';
const THREE = await import(pathToFileURL(path.join(ND, 'three/build/three.module.js')).href), createGL = (await import(pathToFileURL(path.join(ND, 'gl/index.js')).href)).default;
const { initCards, svgFor, metrics, CARD } = await import(pathToFileURL(path.join(HERE, 'cards.mjs')).href);
const PIRATE = await import(pathToFileURL(path.join(KIT, 'threejs_film/sets/pirate.js')).href);
const OUT = path.resolve(process.argv[2] || 'out/meriam_test'), W = +(process.argv[3] || 720), H = +(process.argv[4] || 1280), ONLY = process.argv[5] ? process.argv[5].split(',') : null, FPS = 30, TMP = path.join(OUT, 'tmp'), RS = .5;
fs.mkdirSync(TMP, { recursive: true });
const gl = createGL(W, H, { preserveDrawingBuffer: true, antialias: true }); if (!gl) throw new Error('no WebGL context: run under xvfb-run -a');
const renderer = new THREE.WebGLRenderer({ canvas: { width: W, height: H, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl }, context: gl, antialias: true });
renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const camera = new THREE.PerspectiveCamera(50, W / H, .1, 3000), V = (x, y, z) => new THREE.Vector3(x, z, -y);
const SKY = { siang: { top: '#3f8fe0', hor: '#cfeaf8', sun: '#fff3dc', si: 2.6, amb: ['#d6e8ff', '#6a5a40'], ai: 1.7, dir: [-30, -40, 60] },
              senja: { top: '#4a3a8a', hor: '#ffb27a', sun: '#ffb070', si: 2.2, amb: ['#a88ad0', '#5a3a40'], ai: 1.1, dir: [60, 120, 14] } };
function stage(place, time) {   // a place = the real set module + a stand-in light and sky dome
  const s = new THREE.Scene(), L = SKY[time], log = console.log; console.log = () => {};
  const built = PIRATE.build(THREE, s, { fps: FPS }, { THREE, B2T: p => V(...p), place, fr: t => typeof t === 'number' ? t : Math.round(t.s * FPS) }); console.log = log;
  const sg = new THREE.SphereGeometry(2500, 32, 16), pp = sg.attributes.position, c = new Float32Array(pp.count * 3), t0 = new THREE.Color(L.top), h0 = new THREE.Color(L.hor);
  for (let i = 0; i < pp.count; i++) { const k = Math.pow(Math.max(0, pp.getY(i) / 2500), .55), cc = h0.clone().lerp(t0, k); c.set([cc.r, cc.g, cc.b], i * 3); } sg.setAttribute('color', new THREE.BufferAttribute(c, 3));
  s.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
  s.fog = new THREE.Fog(L.hor, 260, 1700); s.add(new THREE.HemisphereLight(L.amb[0], L.amb[1], L.ai));
  const d = new THREE.DirectionalLight(L.sun, L.si); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 400 }); d.shadow.bias = -.0005; s.add(d, d.target);
  return { scene: s, built, sun: d, L };
}
// ---------- cards (as test_film.mjs) ----------
await initCards({ moves: [], sheets: ['pirates.mjs'] });
const CW = Math.round(CARD.W * RS), CH = Math.round(CARD.H * RS);
const softDot = (() => { const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2), a = r >= 1 ? 0 : (1 - r) * .8; d.set([26, 16, 40, Math.round(a * 255)], (y * n + x) * 4); } const t = new THREE.DataTexture(d, n, n); t.needsUpdate = true; return t; })();
function makeCard(scene, entry) { const m = metrics(entry), k = (entry.height || 1.7) / m.px, geo = new THREE.PlaneGeometry(CARD.W * k, CARD.H * k); geo.translate(0, CARD.H * k / 2 - (CARD.H - CARD.GY) * k, 0);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .04, side: THREE.DoubleSide })); mesh.renderOrder = 2; mesh.castShadow = true;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: softDot, transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.scale.set(m.headPx * k * .5, m.headPx * k * .22, 1); scene.add(mesh, blob); return { mesh, blob, entry }; }
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16) + s.length; };
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
// ---------- shots (plan metres; navy deck z 2.6, pirate ship at [4, 62] facing the other way, fort at [-95, 18]) ----------
const day = 'siang', dusk = 'senja', P = (x, y, z) => [x, y, z];
// ONE TAKE (CB 2026-12-21 "Pergerakan kamera di buat seperti ini"): one camera, no cut, in Rick's pirate grammar (references/camera_moves/RICK_CAMERA_PIRATE.md):
// low orbit round a deck gun -> it fires and the camera RIDES the ball to the pirate deck -> pull back on the splinters -> whip tilt up the sails -> down to a wide
// -> the navy fires a hot shot, the camera WATCHES it in -> slow creep while the hull glows -> whip pan to the fort -> push into the furnace mouth -> out past the
// Rodman gun, which fires and the camera RIDES the 1000 lb ball to the blast -> hold. keys: t, pos, aim, fov, roll, ease (false = flow through).
const smooth5 = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * k * (k * (k * 6 - 15) + 10), cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
function camPath(K) { return k => { const t = k * K.at(-1).t; let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], r = (t - a.t) / Math.max(1e-6, b.t - a.t), u = (a.ease === false || b.flow) ? r : smooth5(r);
  const g = j => K[Math.max(0, Math.min(K.length - 1, j))], lerp = (x, y) => x + (y - x) * u;
  const C = (k2) => (a.flow || b.flow) ? cr(g(i - 1)[k2], a[k2], b[k2], g(i + 2)[k2], u) : a[k2].map((v, j) => v + (b[k2][j] - v) * u);   // curve only through flow keys: a far next station must not bend this move
  return { pos: C('pos'), at: C('aim'), fov: lerp(a.fov ?? 55, b.fov ?? 55), roll: lerp(a.roll ?? 0, b.roll ?? 0) }; }; }
const FX0 = [-95, 18], fw = (() => { const g = new THREE.Group(); g.position.copy(V(FX0[0], FX0[1], 0)); g.rotation.y = 20 * Math.PI / 180; g.updateMatrixWorld(); return (x, y, z) => { const v = g.localToWorld(V(x, y, z)); return [v.x, -v.z, v.y]; }; })();
const GP = fw(2, -4, 2.2), GD = (() => { const d = [4 - GP[0], 60 - GP[1]], n = Math.hypot(...d); return [d[0] / n, d[1] / n]; })();   // the Rodman gun turns to the pirate ship
const GB = (along, side, up) => [GP[0] + GD[0] * along - GD[1] * side, GP[1] + GD[1] * along + GD[0] * side, GP[2] + up];   // a point in the gun's own frame
const ONE = [
  { t: 0, pos: [-2.6, -1.0, 3.3], aim: [-.6, 4.5, 3.4], fov: 60, roll: 0 },               // low behind the deck gun, crew beside it
  { t: 1.9, pos: [-.9, -1.7, 3.2], aim: [-1.3, 5.5, 3.5], fov: 58, roll: 2 },              // slow arc round the gun (the ride takes over at 2.0 s)
  { t: 4.6, pos: [1.2, 55.0, 5.4], aim: [2.6, 62.0, 4.0], fov: 52 },                     // where the ride hands back: on the pirates in the splinters
  { t: 5.9, pos: [1.0, 54.2, 5.2], aim: [2.5, 62.0, 4.4], fov: 52 },                     // short hold
  { t: 6.6, pos: [.2, 52.0, 6.5], aim: [3.0, 61.0, 26.0], fov: 56, ease: false },        // whip tilt up the sails
  { t: 7.4, pos: [-18, 34, 14], aim: [4, 62, 18], fov: 48, flow: true, ease: false },    // through the sky
  { t: 8.6, pos: [-32, 24, 5.5], aim: [3, 61, 7], fov: 42 },                             // down to the wide: both ships, islands behind
  { t: 13.0, pos: [-27, 29, 5.0], aim: [3.5, 61.5, 6.5], fov: 38 },                      // slow creep while the hot shot burns in (a few minutes later)
  { t: 13.5, pos: [-28, 28.5, 5.0], aim: [-20, 30, 6], fov: 40, ease: false },           // whip pan
  { t: 14.0, pos: [-36, 22, 6.0], aim: fw(9, 3.4, 3.3), fov: 44, flow: true },          // ... to the fort
  { t: 15.6, pos: fw(9.2, -2.0, 3.4), aim: fw(9, 3.0, 3.25), fov: 46 },                  // push to the furnace mouth
  { t: 16.3, pos: fw(9.0, 2.9, 3.28), aim: fw(9, 4.5, 3.25), fov: 50 },                  // into the glow (a hole push: the next place opens out of it)
  { t: 17.4, pos: GB(-4.6, 1.0, 1.0), aim: GB(20, 0, 1.2), fov: 58, ease: false },       // pull out low behind the Rodman gun (huge in the foreground)
  { t: 18.3, pos: GB(-3.8, .8, 1.05), aim: GB(24, 0, 1.2), fov: 58 },                    // the ride takes over at 18.4 s
  { t: 23.0, pos: [-34, 20, 8], aim: [4, 60, 12], fov: 40 },                              // hand back: hold wide on the blast
];
const SHOTS = [
  { name: '0_satu_kamera', s: 23, time: day, oneTake: true,
    place: { shots: [{ at: { s: 2.0 }, gun: 'navy_gun_P3', to: P(2.5, 60.5, 4.4), ammo: 'round', hit: 'splinters', flight: 1.6, cam: 'ride' },
                     { at: { s: 9.2 }, gun: 'navy_gun_P2', to: 'pirate_hull', ammo: 'hot', hit: 'lantern', flight: 1.4, cam: 'watch' },
                     { at: { s: 18.4 }, gun: 'fort_gun', to: P(4, 60, 1.6), ammo: 'heavy', hit: 'boom', flight: 1.9, size: 1.3, cam: 'ride' }] },
    cam: camPath(ONE),
    castFn: () => [['navy_sailor', P(-2.0, 1.6, 2.6), 'k:angry'], ['navy_officer', P(-3.6, .2, 2.6), 'k:proud'], ['pirate_red', P(.6, 61.2, 2.6), 'k:scared'], ['pirate_blue', P(3.7, 62.4, 2.6), 'k:scared'],
      ['pirate_purple', P(6.2, 61.6, 2.6), 'k:surprised'], ['fort_gunner', GB(-1.2, -1.6, 0), 'k:browUp']] },
  { name: '1_dek_tembak', s: 3.6, time: day, place: { shots: [{ at: { s: .7 }, gun: 'navy_gun_P3', to: 'pirate_hull', ammo: 'round', hit: 'splinters', flight: 1.6 }] },
    cam: k => ({ pos: lerp3(P(-3.2, -4.8, 4.3), P(-3.0, -3.6, 4.5), ease(k)), at: P(-1, 62, 4.2), fov: 60 }),
    cast: [['navy_officer', P(-3.7, -.4, 2.6), 'k:proud'], ['navy_sailor', P(-2.1, 1.1, 2.6), 'k:angry'], ['navy_sailor', P(-4.6, 2.0, 2.6), 'k:happy']] },
  { name: '2_serpihan', s: 3.2, time: day, place: { shots: [{ at: { s: .3 }, gun: 'navy_gun_P3', to: P(2.5, 60.5, 4.4), ammo: 'round', hit: 'splinters', flight: .9 }] },
    cam: k => ({ pos: lerp3(P(0, 46, 6.5), P(1.6, 48, 5.9), ease(k)), at: P(2, 62, 4), fov: 48 }),
    cast: [['pirate_red', P(.6, 61.2, 2.6), 'k:scared'], ['pirate_blue', P(3.7, 62.4, 2.6), 'k:scared'], ['pirate_purple', P(6.2, 61.6, 2.6), 'k:surprised']] },
  { name: '3_langrage', s: 3.4, time: day, place: { hero_ship: 'pirate', labels: { barrel_a: 'LANGRAGE', barrel_b: 'GARBAGE' }, shots: [{ at: { s: 1.4 }, gun: 'pirate_gun_P2', to: P(-2, 1, 4), ammo: 'langrage', hit: 'none', flight: 1.5 }] },
    cam: k => ({ pos: lerp3(P(.8, 65.2, 4.3), P(1.1, 64.4, 4.0), ease(k)), at: P(2.4, 59.8, 3.3), fov: 58 }),
    cast: [['pirate_captain', P(3.0, 61.4, 2.6), 'k:proud']] },
  { name: '4_tungku_hot_shot', s: 3.0, time: day, place: { world: { fort: [-95, 18, 20] } },
    cam: k => { const f = [-95, 18]; return { pos: lerp3(P(f[0] + 6.2, f[1] - 7.4, 4.0), P(f[0] + 6.8, f[1] - 6.4, 3.8), ease(k)), at: P(f[0] + 6.2, f[1] + 3.5, 3.9), fov: 48 }; },
    castFn: () => { const g = new THREE.Group(); g.position.copy(V(-95, 18, 0)); g.rotation.y = 20 * Math.PI / 180; g.updateMatrixWorld(); const w = (x, y, z) => { const v = g.localToWorld(V(x, y, z)); return [v.x, -v.z, v.y]; };
      return [['fort_gunner', w(7.4, 1.4, 2.2), 'k:browUp'], ['navy_officer', w(11.2, 2.0, 2.2), 'k:proud']]; } },
  { name: '5_lentera', s: 4.0, time: dusk, place: { shots: [{ at: { s: .2 }, gun: 'navy_gun_P2', to: 'pirate_hull', ammo: 'hot', hit: 'lantern', flight: 1.4 }] },
    cam: k => ({ pos: lerp3(P(-34, 20, 9), P(-30, 26, 8), ease(k)), at: P(4, 62, 9), fov: 40 }), cast: [] },
  { name: '6_carcass', s: 4.2, time: dusk, place: { labels: { crate_a: 'CARCASS|KEEP FROM FLAME' }, shots: [{ at: { s: 1.2 }, gun: 'pirate_gun_P3', to: P(-3.0, .8, 2.9), ammo: 'carcass', hit: 'fire', flight: 1.6 }] },
    cam: k => ({ pos: lerp3(P(-4.6, -4.4, 3.5), P(-4.3, -4.2, 3.8), ease(k)), at: P(-3.8, 4, 3.6), fov: 64 }),
    cast: [['navy_sailor', P(-3.3, -1.0, 2.6), 'k:scared']] },
  { name: '7_kapal_besi', s: 3.6, time: day, place: { world: { ironclad: [4, 62, 180], pirate: false }, shots: [{ at: { s: .3 }, gun: 'navy_gun_P3', to: P(4.3, 57.2, 1.5), ammo: 'round', hit: 'bounce', flight: 1.4 }, { at: { s: 1.0 }, gun: 'navy_gun_P4', to: P(10, 57.4, 1.4), ammo: 'round', hit: 'bounce', flight: 1.4 }] },
    cam: k => ({ pos: lerp3(P(-14, 34, 5), P(-10, 38, 4.4), ease(k)), at: P(4, 60, 3), fov: 44 }), cast: [] },
  { name: '8_rodman_derek', s: 3.6, time: day, place: { crane: [[{ s: .2 }, .6], [{ s: 2.6 }, 3.6]] },
    cam: k => { const f = [-95, 18]; return { pos: lerp3(P(f[0] - 9, f[1] - 13, 3.4), P(f[0] - 8, f[1] - 11.5, 4.2), ease(k)), at: P(f[0] - 3.6, f[1] - .2, 5.6), fov: 50 }; },
    castFn: () => { const g = new THREE.Group(); g.position.copy(V(-95, 18, 0)); g.rotation.y = 20 * Math.PI / 180; g.updateMatrixWorld(); const w = (x, y, z) => { const v = g.localToWorld(V(x, y, z)); return [v.x, -v.z, v.y]; };
      return [['fort_gunner', w(-1.0, -.5, 2.2), 'k:surprised']]; } },
  { name: '9_ledakan', s: 4.0, time: day, place: { shots: [{ at: { s: .2 }, gun: 'fort_gun', to: P(4, 60, 1.6), ammo: 'heavy', hit: 'boom', flight: 1.8, size: 1.3 }] },
    cam: k => ({ pos: lerp3(P(-26, 24, 4), P(-24, 27, 6), ease(k)), at: P(4, 60, 8), fov: 46 }), cast: [] },
];
// ---------- render ----------
const ff = spawnSync('which', ['ffmpeg']).status === 0, FR = path.join(OUT, 'stills'); fs.mkdirSync(FR, { recursive: true });
const enc = ff ? spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', path.join(OUT, 'uji_meriam_9x16.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }) : null;
const px = new Uint8Array(W * H * 4), row = W * 4, flip = Buffer.alloc(W * H * 4), texCache = new Map(), t0 = Date.now(); let total = 0, objs = {};
const texOf = file => { let t = texCache.get(file); if (!t) { t = new THREE.DataTexture(new Uint8Array(fs.readFileSync(file)), CW, CH); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; texCache.set(file, t); } return t; };
for (const S of SHOTS) { if (ONLY && !ONLY.some(o => S.name.startsWith(o))) continue;
  const St = stage(S.place, S.time), sc = St.scene; objs[S.name] = St.built.objects;
  const cast = (S.castFn ? S.castFn() : S.cast).map(([pup, pos, face]) => { const entry = { puppet: 'cast:' + pup, height: pup === 'pirate_purple' ? 1.6 : 1.7 }, c = makeCard(sc, entry), st = { pose: 'stand', view: '34', dir: 1, face, mt: 0 };
    const svg = svgFor(entry, st), h = hashStr(svg), sp = path.join(TMP, h + '.svg'), file = path.join(TMP, h + '.rgba'); if (!fs.existsSync(file)) { fs.writeFileSync(sp, svg); const r = spawnSync('python3', [path.join(HERE, 'svg2rgba.py')], { input: `${sp} ${file} ${CARD.W} ${CARD.H} ${RS}\n`, encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); }
    c.mesh.material.map = texOf(file); return { c, pos }; });
  const n = Math.round(S.s * FPS);
  for (let i = 0; i < n; i++) { const t = i / FPS, cm = S.cam(i / (n - 1)); St.built.update(i, t);
    camera.fov = cm.fov; camera.updateProjectionMatrix(); camera.position.copy(V(...cm.pos)); camera.lookAt(V(...cm.at)); camera.updateMatrixWorld();
    const ov = St.built.camOver && St.built.camOver(i, { pos: cm.pos, aim: cm.at, fov_v: cm.fov, roll: cm.roll || 0 });
    if (ov) { camera.position.copy(V(...ov.pos)); camera.lookAt(V(...ov.aim)); cm.at = ov.aim; cm.roll = ov.roll; }
    if (cm.roll) camera.rotateZ(-cm.roll * Math.PI / 180); camera.updateMatrixWorld();
    const tg = V(...cm.at); St.sun.target.position.copy(tg); St.sun.position.copy(tg.clone().add(V(...St.L.dir))); St.sun.shadow.camera.updateProjectionMatrix();
    for (const { c, pos } of cast) { const p = V(...pos); c.mesh.position.copy(p); c.mesh.rotation.set(0, Math.atan2(camera.position.x - p.x, camera.position.z - p.z), 0); c.blob.position.set(p.x, p.y + .015, p.z); }
    renderer.render(sc, camera); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let y = 0; y < H; y++) flip.set(px.subarray((H - 1 - y) * row, (H - y) * row), y * row);
    if (enc) await new Promise(r => enc.stdin.write(flip, r));
    if (S.oneTake ? i % 15 === 0 : [Math.round(n * .15), Math.round(n * .5), Math.round(n * .8)].includes(i)) fs.writeFileSync(path.join(FR, `${S.name}_${String(i).padStart(3, '0')}.rgba`), flip);
    total++; }
  process.stdout.write(`${S.name}: ${n} frames, ${St.built.objects} objects\n`); }
if (enc) { enc.stdin.end(); await new Promise(r => enc.on('close', r)); }
fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify({ W, H, frames: total, objects: objs, renderer: gl.getParameter(gl.RENDERER) }, null, 1));
console.log(`rendered ${total} frames ${W}x${H} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
