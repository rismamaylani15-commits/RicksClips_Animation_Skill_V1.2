// NODE TEST RENDER (CB 2026-12-18 "Render di sini"): a short 9:16 test film made with no browser, on software WebGL (headless-gl, three r162 = the last
// WebGL1 release). It is NOT film.js: film.js needs a browser and three r165 (WebGL2). It uses the same skill code for what is being tested:
// puppets.mjs svgFor (cards, ride moves), horse_draw / sheets/horses.mjs (gait from path), keepout.mjs (push out of solids, ground ray, QC lines),
// sets/props.js (street set + Sculta hand tools). Three shots: race with jockeys, people using 3D tools, keep-out walk through obstacles.
//   npm i --prefix <dir> gl@8.1.6 three@0.162.0     then     THREE_DIR=<dir>/node_modules xvfb-run -a node tools/node_render/test_film.mjs <outDir> [W H]
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync, execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = path.resolve(HERE, '../../templates'), ND = process.env.THREE_DIR || 'node_modules';
const THREE = await import(pathToFileURL(path.join(ND, 'three/build/three.module.js')).href), createGL = (await import(pathToFileURL(path.join(ND, 'gl/index.js')).href)).default;
const { solidsOf, keepOut, groundAt, qcLine, qcText } = await import(pathToFileURL(path.join(KIT, 'threejs_film/keepout.mjs')).href);
const { initCards, svgFor, metrics, moveHands, CARD } = await import(pathToFileURL(path.join(HERE, 'cards.mjs')).href);
const OUT = path.resolve(process.argv[2] || 'out/node_test'), W = +(process.argv[3] || 1080), H = +(process.argv[4] || 1920), FPS = 30, TMP = path.join(OUT, 'tmp'), RS = .6;
fs.mkdirSync(TMP, { recursive: true });
// props.js builds its canvas textures through document; headless-gl cannot upload a fake canvas, so those maps are dropped after the build (colours stay)
const ctx2d = new Proxy({}, { get: (t, k) => /^create(Linear|Radial)Gradient$|^createPattern$/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 0 }) : () => {} });
globalThis.document = { createElement: () => ({ width: 256, height: 256, getContext: () => ctx2d, style: {} }) }; globalThis.location = { origin: 'http://localhost' };
const PROPS = await import(pathToFileURL(path.join(KIT, 'threejs_film/sets/props.js')).href);
const stripMaps = scene => scene.traverse(o => { if (!o.isMesh && !o.isInstancedMesh) return; for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'aoMap', 'emissiveMap', 'alphaMap', 'metalnessMap', 'gradientMap']) if (m && m[k] && !(m[k].isDataTexture)) m[k] = null; });

// ---------- renderer (headless-gl) ----------
const gl = createGL(W, H, { preserveDrawingBuffer: true, antialias: true });
if (!gl) throw new Error('no WebGL context: run under xvfb-run -a');
const renderer = new THREE.WebGLRenderer({ canvas: { width: W, height: H, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl }, context: gl, antialias: true });
renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
const camera = new THREE.PerspectiveCamera(45, W / H, .05, 1500);
const light = (scene, sun = [-6, 12, -8]) => { scene.add(new THREE.HemisphereLight('#cfe2ff', '#6b5a3e', 1.6)); const d = new THREE.DirectionalLight('#fff4e0', 2.4); d.position.set(...sun); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: .5, far: 80 }); d.shadow.bias = -.0006; scene.add(d, d.target); return d; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o });

// ---------- places ----------
function trackSet() {   // a racecourse: grass, a dirt track, white rails both sides, hedges and trees far off
  const s = new THREE.Scene(); s.background = new THREE.Color('#9cc8ee'); s.fog = new THREE.Fog('#bcd8ee', 40, 160);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 200), std('#5f9a3c')); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; g.name = 'ground'; s.add(g);
  const t = new THREE.Mesh(new THREE.PlaneGeometry(600, 9), std('#a9784c')); t.rotation.x = -Math.PI / 2; t.position.set(0, .005, .3); t.receiveShadow = true; t.name = 'track_ground'; s.add(t);
  const white = std('#f4f4f0'), green = std('#2f6b2a'), trunk = std('#6b4a2e');
  for (const z of [-3.9]) {   // far rail only: a near rail would cross the horses
   const rail = new THREE.Mesh(new THREE.BoxGeometry(600, .08, .08), white); rail.position.set(0, 1.05, z); rail.castShadow = true; rail.name = 'rail'; s.add(rail);
    for (let x = -300; x <= 300; x += 2.5) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.05, .08), white); p.position.set(x, .52, z); p.castShadow = true; p.name = 'rail_post'; s.add(p); } }
  for (let x = -300; x <= 300; x += 3.4) { const h = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3 + .4 * Math.sin(x), 1.2), green); h.position.set(x, .7, 14 + 1.5 * Math.sin(x * .7)); h.name = 'hedge'; s.add(h); }
  for (let x = -300; x <= 300; x += 9) { const z = 24 + 6 * Math.sin(x * 1.3), tr = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 3, 8), trunk), cr = new THREE.Mesh(new THREE.SphereGeometry(2.2 + Math.sin(x) * .5, 12, 10), green);
    tr.position.set(x, 1.5, z); cr.position.set(x, 4.2, z); tr.name = cr.name = 'tree_far'; s.add(tr, cr); }
  return { scene: s, sun: light(s, [-8, 14, 10]) };
}
function streetSet() {   // the kit's own street demo (sets/props.js build), as film.js would build places.<name> = { set: "props", demo: "street" }
  const s = new THREE.Scene(), film = { sky: { time: 'siang', weather: 'cerah', auto: false } }, pl = { demo: 'street', set: 'props' }, B2T = p => new THREE.Vector3(p[0], p[2], -p[1]);
  const L = { top: '#5d9be0', hor: '#cfe6f7', sun: '#fff6e0', si: 2.6, amb: '#c7d8ee', ai: 1.0, dir: [-3, 10, 4] }, log = console.log; console.log = () => {};
  PROPS.build(THREE, s, film, { THREE, B2T, film, place: pl, light: L, toon: (c, o = {}) => { const { gradientMap, ...r } = o; return std(c, r); }, pbr: null, relief: Object.assign((k, base) => std(base), { on: true }), sky: null, trees: null });
  console.log = log; stripMaps(s); s.background = new THREE.Color('#a9cdf0'); s.fog = new THREE.Fog('#c6dcf0', 30, 120);
  s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { scene: s, sun: light(s, [-6, 12, -10]) };
}

// ---------- cards ----------
const softDot = (() => { const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2), a = r >= 1 ? 0 : r < .35 ? .85 - .3 * r / .35 : .55 * (1 - (r - .35) / .65); d.set([255, 255, 255, Math.round(a * 255)], (y * n + x) * 4); }
  const t = new THREE.DataTexture(d, n, n); t.needsUpdate = true; return t; })();
const CW = Math.round(CARD.W * RS), CH = Math.round(CARD.H * RS);
function makeCard(scene, who, entry) {
  const m = metrics(entry), k = (entry.height || 1.7) / m.px, geo = new THREE.PlaneGeometry(CARD.W * k, CARD.H * k); geo.translate(0, CARD.H * k / 2 - (CARD.H - CARD.GY) * k, 0);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));   // raw rows are top first
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .04, side: THREE.DoubleSide, depthWrite: true })); mesh.name = 'card_' + who; mesh.renderOrder = 2;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#1a1028', map: softDot, transparent: true, opacity: .55, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.name = 'shadow_' + who; mesh.userData.noExport = blob.userData.noExport = true;
  const bw = entry.blob || [m.headPx * k * .55, m.headPx * k * .22]; blob.scale.set(bw[0], bw[1], 1); scene.add(mesh, blob); return { who, entry, mesh, blob, k, m };
}
const toWorld = (c, pos, px, py, face) => new THREE.Vector3((px - CARD.CX) * c.k, (CARD.GY - py) * c.k, .03).applyAxisAngle(new THREE.Vector3(0, 1, 0), face).add(pos);

// ---------- the film: per shot, who is where on each frame ----------
await initCards({ moves: ['race/A', 'race/B', 'hammer/A', 'sweep/A', 'walk/A'], sheets: ['horses.mjs'] });
const GAL = 2.25 * 3.7 * 310;   // the ride move's gallop, rig px per second (act_ride HS = 310 px/m)
const SHOTS = [
  { name: 'pacuan', f0: 0, f1: 120, set: trackSet, cam: (f, A) => { const x = A.j1.pos.x; return { pos: [x + 1.0, 3.0, 9.6], at: [x + .5, .8, 0], fov: 50 }; },   // ahead and above the field: the lanes stack up the tall 9:16 frame
    cast: {
      j1: { entry: { puppet: 'form:standard', height: 2.4 }, pose: 'm:race/A', face: 'k:angry', z: .4, x0: 0, speed: e => GAL / (metrics(e).px / e.height) },
      j2: { entry: { puppet: 'form:standard', height: 2.4 }, pose: 'm:race/B', face: 'k:angry', z: -2.3, x0: -1.9, speed: e => GAL / (metrics(e).px / e.height) * .985 },
      h3: { entry: { puppet: 'cast:racehorse_yellow', height: 1.3, blob: [1.3, .38] }, pose: 'auto', travel: true, z: 2.6, x0: 2.2, speed: (e, t) => Math.min(6.9, 2.2 + 2.6 * t) } } },   // no rider: trot -> canter -> gallop from its own speed
  { name: 'alat', f0: 120, f1: 240, set: streetSet, cam: () => ({ pos: [.3, 1.15, -7.9], at: [.3, .95, -2.3], fov: 44 }),
    cast: {
      tukang: { entry: { puppet: 'form:standard', height: 1.7 }, pose: 'm:hammer/A', z: -2.1, x0: .25, speed: () => 0, tool: { kind: 'hammer', up: true } },
      penyapu: { entry: { puppet: 'form:standard', height: 1.7 }, pose: 'm:sweep/A', z: -2.9, x0: 1.15, speed: () => 0, tool: { kind: 'broom', up: false, scale: .7, shift: .2 } } },
    extra: s => { const c = PROPS.buildSculta(THREE, { kind: 'crate' }).group, b = new THREE.Box3().setFromObject(c); c.position.set(-.55, -b.min.y, -2.1); c.name = 'crate_hit'; c.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); s.add(c); } },
  { name: 'tembus', f0: 240, f1: 360, set: streetSet, cam: (f, A) => ({ pos: [A.jalan.pos.x - .3, 1.15, -5.6], at: [A.jalan.pos.x - .3, .9, -1], fov: 50 }),
    cast: {
      jalan: { entry: { puppet: 'form:standard', height: 1.7 }, pose: 'm:walk/A', z: -1.05, x0: -2.4, dir: -1, look: 1, speed: () => 1.3 } } },
];
const END = SHOTS.at(-1).f1, qc = [], frames = [];
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16) + s.length; };
const svgJobs = new Map();
for (const S of SHOTS) {
  const P = S.set(); S.P = P; if (S.extra) S.extra(P.scene); P.solids = solidsOf(THREE, P.scene); S.cards = {};
  for (const [who, c] of Object.entries(S.cast)) { S.cards[who] = makeCard(P.scene, who, c.entry); c.dir ??= 1;
    if (c.tool) { const g = PROPS.buildSculta(THREE, { kind: c.tool.kind }).group; if (c.tool.scale) g.scale.setScalar(c.tool.scale); const piv = new THREE.Group(); piv.add(g); g.position.y = -(c.tool.shift || 0); piv.name = 'held_' + c.tool.kind; piv.userData.noExport = true;
      g.traverse(o => { if (o.isMesh) o.castShadow = true; }); P.scene.add(piv); S.cards[who].tool = piv; } }
  // positions over the shot (path first, then keep-out like film.js keepSt), then the travel gait from the pushed path like film.js travelSt
  const pos = {}; for (const [who, c] of Object.entries(S.cast)) { let x = c.x0; pos[who] = [];
    for (let f = S.f0; f < S.f1; f++) { const t = (f - S.f0) / FPS; if (f > S.f0) x += c.dir * c.speed(c.entry, t) / FPS; let p = [x, 0, c.z];
      const o = keepOut(p, c.travel ? .5 : .2, c.entry.height, P.solids); if (o.moved > .01 || o.stuck) qc.push(qcLine(f, FPS, who, o.stuck ? 'STUCK' : 'PUSHED', { by: +o.moved.toFixed(2), what: o.hit })); p = o.p;
      const g = groundAt(THREE, P.scene, p, null); if (g != null && Math.abs(g - p[1]) < .6) p = [p[0], g, p[2]]; pos[who].push(p); } }
  for (const [who, c] of Object.entries(S.cast)) { if (!c.travel) continue; const tr = S.cards[who].travel = (await import(pathToFileURL(path.join(KIT, 'vector2d_characters/code/sheets/horses.mjs')).href)).CAST.find(x => x.name === c.entry.puppet.slice(5)).card.travel;
    c.track = tr.track(pos[who].map(p => [p[0], -p[2], p[1]]), FPS); }
  for (let f = S.f0; f < S.f1; f++) { const i = f - S.f0, t = i / FPS, row = { f, S, st: {} };
    for (const [who, c] of Object.entries(S.cast)) { const g = c.track && c.track[i], st = { pose: c.pose, mt: t, view: 'side', dir: c.dir, face: c.face, gk: g ? [g.gait, g.ph.toFixed(3), '', Math.round(t * 8), g.dist.toFixed(2)].join('|') : undefined };
      st.dir = c.look ?? c.dir; const svg = svgFor(c.entry, st), h = hashStr(svg), file = path.join(TMP, h + '.rgba'); if (!svgJobs.has(h)) { const sp = path.join(TMP, h + '.svg'); fs.writeFileSync(sp, svg); svgJobs.set(h, [sp, file]); }
      row.st[who] = { pos: pos[who][i], tex: file, hands: c.tool ? moveHands(c.entry, st) : null, gait: g && g.gait }; }
    frames.push(row); }
}
console.log(`${frames.length} frames, ${svgJobs.size} distinct card drawings; rasterising`);
{ const r = spawnSync('python3', [path.join(HERE, 'svg2rgba.py')], { input: [...svgJobs.values()].map(([s, o]) => `${s} ${o} ${CARD.W} ${CARD.H} ${RS}`).join('\n'), maxBuffer: 1 << 28, encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); }

// ---------- render ----------
const FR = path.join(OUT, 'frames'); fs.mkdirSync(FR, { recursive: true }); const px = new Uint8Array(W * H * 4), row = W * 4, flip = Buffer.alloc(W * H * 4), texCache = new Map(), t0 = Date.now();
const texOf = file => { let t = texCache.get(file); if (!t) { t = new THREE.DataTexture(new Uint8Array(fs.readFileSync(file)), CW, CH); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; texCache.set(file, t); if (texCache.size > 400) { const [k, v] = texCache.entries().next().value; v.dispose(); texCache.delete(k); } } return t; };
const ff = spawnSync('which', ['ffmpeg']).status === 0; const enc = ff ? (await import('node:child_process')).spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', path.join(OUT, 'test_kuda_9x16.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }) : null;
for (const fr of frames) { const S = fr.S, sc = S.P.scene, A = {}; for (const [w, s] of Object.entries(fr.st)) A[w] = { pos: new THREE.Vector3(...s.pos) };
  const cm = S.cam(fr.f, A); camera.fov = cm.fov; camera.updateProjectionMatrix(); camera.position.set(...cm.pos); camera.lookAt(...cm.at); camera.updateMatrixWorld();
  S.P.sun.target.position.set(cm.at[0], 0, cm.at[2]); S.P.sun.position.set(cm.at[0] - 6, 12, cm.at[2] + (S.name === 'pacuan' ? 10 : -10));
  for (const [who, s] of Object.entries(fr.st)) { const c = S.cards[who], p = A[who].pos, face = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);   // yaw-only, faces the camera like film.js cards
    c.mesh.position.copy(p); c.mesh.rotation.set(0, face, 0); c.mesh.material.map = texOf(s.tex); c.mesh.material.needsUpdate = true; c.blob.position.set(p.x, p.y + .012, p.z);
    if (c.tool && s.hands) { const h = s.hands, hp = h.hands[h.held_hand] || h.hands[1], wp = toWorld(c, p, hp[0], hp[1], face); c.tool.position.copy(wp).add(new THREE.Vector3(0, 0, .02).applyAxisAngle(new THREE.Vector3(0, 1, 0), face));
      const a = -h.ang * Math.PI / 180 + (S.cast[who].tool.up ? 0 : Math.PI); c.tool.rotation.set(0, face, 0); c.tool.rotateZ(h.mirror ? -a : a); }
    // QC like film.js qcFrame: head cut in the frame, card edge inside a solid, feet off the ground
    const top = p.clone().setY(p.y + c.entry.height * (c.entry.puppet.startsWith('cast:') ? 1.15 : .97)).project(camera); if (top.y > 1 && Math.abs(top.x) < 1) qc.push(qcLine(fr.f, FPS, who, 'HEAD_CUT', { by: +(top.y - 1).toFixed(3) }));
    const half = S.cast[who].travel ? 1.1 : .28, rt = new THREE.Vector3(Math.cos(face), 0, -Math.sin(face));
    for (const sgn of [-1, 1]) { const q = p.clone().addScaledVector(rt, sgn * half), y0 = q.y + .35; const hit = S.P.solids.find(b => q.x > b.min[0] && q.x < b.max[0] && q.z > b.min[2] && q.z < b.max[2] && b.max[1] > y0 && b.min[1] < q.y + c.entry.height);
      if (hit) qc.push(qcLine(fr.f, FPS, who, 'EDGE_CLIP', { what: hit.name, side: sgn < 0 ? 'left' : 'right' })); }
    const g = groundAt(THREE, sc, [p.x, p.y, p.z], null); if (g != null && Math.abs(g - p.y) > .03) qc.push(qcLine(fr.f, FPS, who, g < p.y ? 'FLOAT' : 'SINK', { by: +Math.abs(g - p.y).toFixed(3) })); }
  for (const s2 of SHOTS) for (const c of Object.values(s2.cards)) c.mesh.visible = s2 === S;
  renderer.render(sc, camera); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let y = 0; y < H; y++) flip.set(px.subarray((H - 1 - y) * row, (H - y) * row), y * row);
  if (enc) await new Promise(r => enc.stdin.write(flip, r)); if (fr.f % 30 === 0 || fr.f === END - 1) { fs.writeFileSync(path.join(FR, `f${String(fr.f).padStart(4, '0')}.rgba`), flip); process.stdout.write(`f${fr.f} `); } }
if (enc) { enc.stdin.end(); await new Promise(r => enc.on('close', r)); }
console.log(`\nrendered ${frames.length} frames ${W}x${H} in ${((Date.now() - t0) / 1000).toFixed(1)} s (${gl.getParameter(gl.RENDERER)})`);
qc.sort((a, b) => a.f - b.f); fs.writeFileSync(path.join(OUT, 'qc_report.json'), JSON.stringify(qc, null, 1)); fs.writeFileSync(path.join(OUT, 'qc_report.txt'), qcText(qc, FPS, 'FRAME QC  node test film (pacuan 0-4 s, alat 4-8 s, tembus 8-12 s)'));
console.log(fs.readFileSync(path.join(OUT, 'qc_report.txt'), 'utf8').split('\n').slice(0, 30).join('\n'));
