// ATMOS: time of day, weather and the realistic sky (CB 2026-12-16: "cuaca dan waktu", "buat latar realistis").
// One module, used by film.js for every place:
//   resolve(film, pl, name, text) -> { time, weather, indoor, real, why }   pagi | siang | senja | malam  x  cerah | mendung | hujan | salju | kabut
//   light(LIGHTS, pl, sky)        -> the place's light L (sun, sky colours, fog, exposure) for that time and weather
//   skyDome(THREE, scene, L)      -> the realistic sky (sun or moon disc, scattering glow, a slow cloud deck painted per pixel); replaces the old gradient
//   wrapSky(kitSky, L)            -> ctx.sky for the sets: the kit's generic 'clear-day' puffs give way to the realistic sky; storm kinds pass through
//   dress(THREE, scene, L)        -> before the bounce light: lamps lit at dusk and night (glowing lenses, real point lights, lit windows), wet or snow-covered surfaces
//   precip(THREE, scene, L)       -> after the bounce light: rain streaks + ground splashes, or falling snow; returns update(f, t)
// Picking: film.json places.<name>.time / .weather win, then film.json "sky": { time, weather }, then places.<name>.light (the old preset names
// give the time), then the words of the script (auto). "sky": false switches all of this off (the old light presets, nothing added).
// No flicker: every drop and flake is a pure function of the film time and its own seed, positions are wrapped in WORLD space (they never swim with
// the camera), and each streak or flake is kept at least ~1.5 px wide (thinner ones fade instead), so nothing sparkles from frame to frame.
// No floating dust: rain falls at 9 m/s as long streaks with splashes on the ground, snow falls steadily (1 m/s, a small sway) as big flakes and
// whitens the ground; neither ever hangs in the air. Indoor places (light "interior" or "indoor": true) get no rain or snow.
//   node templates/threejs_film/atmos.mjs pick "<text>"         what the auto picker reads in a sentence
//   node templates/threejs_film/atmos.mjs plan <film.json>      per place: time, weather and why -> out/plan/sky.json (start_cues.py reads it for the ambience beds)

export const TIMES = ['pagi', 'siang', 'senja', 'malam'], WEATHERS = ['cerah', 'mendung', 'hujan', 'salju', 'kabut'];
const ALIAS = { morning: 'pagi', dawn: 'pagi', subuh: 'pagi', day: 'siang', noon: 'siang', midday: 'siang', dusk: 'senja', sunset: 'senja', golden: 'senja', sore: 'senja', evening: 'senja', night: 'malam',
  clear: 'cerah', sunny: 'cerah', overcast: 'mendung', cloudy: 'mendung', rain: 'hujan', storm: 'hujan', snow: 'salju', fog: 'kabut', mist: 'kabut' };
const norm = (v, list) => { if (!v) return null; v = String(v).toLowerCase(); v = ALIAS[v] || v; return list.includes(v) ? v : null; };
const FROM_LIGHT = { morning: 'pagi', day: 'siang', golden: 'senja', night: 'malam' };

// ---- the auto picker: Indonesian and English words, a "tidak / tanpa / bukan / no / not" just before a word cancels it ----
const WORDS = {
  weather: {
    salju: ['salju', 'bersalju', 'badai salju', 'musim dingin', 'snow', 'snowy', 'snowing', 'blizzard', 'winter'],
    hujan: ['hujan', 'gerimis', 'hujan deras', 'kehujanan', 'badai', 'petir', 'guntur', 'basah kuyup', 'rain', 'raining', 'rainy', 'drizzle', 'storm', 'stormy', 'thunder', 'thunderstorm', 'monsoon'],
    kabut: ['kabut', 'berkabut', 'halimun', 'fog', 'foggy', 'mist', 'misty', 'haze', 'hazy'],
    mendung: ['mendung', 'berawan', 'awan gelap', 'langit kelabu', 'kelabu', 'overcast', 'cloudy', 'grey sky', 'gray sky', 'gloomy'],
    cerah: ['cerah', 'terik', 'langit biru', 'sunny', 'clear sky', 'blue sky', 'sunshine'] },
  time: {
    malam: ['malam', 'tengah malam', 'larut malam', 'malam hari', 'bulan purnama', 'cahaya bulan', 'bintang-bintang', 'night', 'midnight', 'moonlight', 'tonight', 'nighttime'],
    senja: ['senja', 'sore', 'petang', 'matahari terbenam', 'magrib', 'maghrib', 'sunset', 'dusk', 'evening', 'twilight'],
    pagi: ['pagi', 'subuh', 'fajar', 'matahari terbit', 'pagi hari', 'sunrise', 'dawn', 'morning'],
    siang: ['siang', 'tengah hari', 'siang hari', 'noon', 'midday', 'afternoon', 'daytime'] } };
const NEG = /(?:^|\s)(tidak|tak|tanpa|bukan|belum|no|not|without|never)\s+(?:\S+\s+)?$/;
export function pick(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[^a-z0-9À-ɏ\s-]+/g, ' ').replace(/\s+/g, ' ') + ' ', out = {}, why = {};
  for (const [key, groups] of Object.entries(WORDS)) { let best = null, bestN = 0;
    for (const [val, list] of Object.entries(groups)) { let n = 0; const hits = [];
      for (const w of list) { let i = -1; while ((i = t.indexOf(' ' + w + ' ', i + 1)) >= 0) { if (NEG.test(t.slice(Math.max(0, i - 40), i + 1))) continue; n += w.includes(' ') ? 1.5 : 1; hits.push(w); } }
      if (n > bestN) { bestN = n; best = val; why[key] = hits; } }
    out[key] = best; }
  return { time: out.time, weather: out.weather, why };
}

export function resolve(film, pl, name, text) {
  const S = film && film.sky; if (S === false || (pl && pl.sky === false)) return null;
  const s = typeof S === 'object' ? S : {}, indoor = !!(pl.indoor ?? (pl.light === 'interior')), auto = s.auto !== false && pl.auto_sky !== false;
  const a = auto ? pick([name, pl.set, pl.demo, pl.note].filter(Boolean).join(' ') + ' ' + (text || '')) : { why: {} };
  const time = norm(pl.time, TIMES) || norm(s.time, TIMES) || (!pl.time && FROM_LIGHT[pl.light]) || a.time || 'siang';
  const weather = indoor ? 'cerah' : norm(pl.weather, WEATHERS) || norm(s.weather, WEATHERS) || (pl.demo === 'snow' ? 'salju' : null) || a.weather || 'cerah';
  const src = k => pl[k] ? 'place' : s[k] ? 'film' : k === 'time' && FROM_LIGHT[pl.light] ? 'light' : a[k] ? 'auto: ' + a.why[k].join(', ') : 'default';
  const amount = +(pl.weather_amount ?? s.amount ?? 1), wind = +(pl.wind ?? s.wind ?? (weather === 'hujan' ? .25 : weather === 'salju' ? .15 : 0));
  return { time, weather, indoor, amount, wind, real: !(film.look === 'semi' || film.look === 'toon'), why: { time: src('time'), weather: indoor ? 'indoor' : src('weather') } };
}

// ---- light per time (real look) and per weather. Keys as film.js LIGHTS (top, hor, sun, si, amb, ai, dir, tint) + el/az (sun degrees), exposure, fog ----
const TIME_L = {
  pagi:  { top: '#4f86d4', hor: '#f2d6b2', sun: '#ffdcae', si: 2.5, amb: '#a8bde0', ai: 1.0, el: 17, az: -128, tint: '#fff2e2', exposure: 1.0, moon: 0 },
  siang: { top: '#2a68cc', hor: '#c6dcf3', sun: '#fff8ee', si: 3.1, amb: '#b2c5e3', ai: 1.1, el: 58, az: -145, tint: '#ffffff', exposure: 1.0, moon: 0 },
  senja: { top: '#2e3673', hor: '#ff9450', sun: '#ff8238', si: 2.3, amb: '#8a7cb0', ai: .8, el: 5, az: -100, tint: '#ffd6b0', exposure: 1.05, moon: 0, lamps: .55 },
  malam: { top: '#03081a', hor: '#18233f', sun: '#9cb2ff', si: .6, amb: '#27355e', ai: .6, el: 38, az: -60, tint: '#c3cfff', exposure: 1.1, moon: 1, lamps: 1 } };
const WX = {   // sky grey (0-1), clouds (deck cover), sun and fill gains, fog (exp2 density), shadow softness
  cerah:   { grey: 0, cover: .22, si: 1, ai: 1, fog: .0032, soft: 0 },
  mendung: { grey: .72, cover: .9, si: .32, ai: 1.25, fog: .008, soft: 6 },
  hujan:   { grey: .82, cover: 1, si: .16, ai: 1.1, fog: .017, soft: 8, dark: .62, wet: 1 },
  salju:   { grey: .7, cover: .95, si: .3, ai: 1.35, fog: .021, soft: 7, light: .2, snow: 1 },
  kabut:   { grey: .8, cover: .6, si: .35, ai: 1.2, fog: .055, soft: 8, light: .1 } };
const hex2 = h => { const c = parseInt(String(h).replace('#', ''), 16); return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]; };
const rgb2 = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const greyed = (h, k, lift = 0, dark = 1) => { const c = hex2(h), l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], g = l + (1 - l) * lift; return rgb2(c.map(v => (v + (g - v) * k) * dark)); };
const dirOf = (el, az) => { const e = el * Math.PI / 180, a = az * Math.PI / 180; return [Math.cos(e) * Math.sin(a) * 10, Math.sin(e) * 10, Math.cos(e) * Math.cos(a) * 10]; };

export function light(LIGHTS, pl, sky) {
  if (!sky) return { ...(LIGHTS[pl.light] || LIGHTS.day) };
  const W = WX[sky.weather] || WX.cerah;
  if (sky.indoor) { const L = { ...(LIGHTS[pl.light] || LIGHTS.interior), sky, cover: 0, grey: 0 }; const T = TIME_L[sky.time]; if (T && T.lamps) L.lamps = 1; L.fogD = sky.real ? .004 : 0; L.fogCol = L.hor; L.el = 40; L.az = -140; L.exposure = 1; return L; }
  const T = sky.real ? TIME_L[sky.time] : { ...TIME_L[sky.time], ...(LIGHTS[{ pagi: 'morning', siang: 'day', senja: 'golden', malam: 'night' }[sky.time]] || {}) };
  const k = W.grey * (sky.time === 'malam' ? .6 : 1), dark = W.dark ? (sky.time === 'malam' ? .85 : W.dark) : 1;
  const L = { ...T, sky, top: greyed(T.top, k, W.light || 0, dark), hor: greyed(T.hor, k * .9, W.light || 0, dark), sun: greyed(T.sun, k * .5), si: T.si * W.si,
    amb: greyed(T.amb, k * .6, W.light || 0), ai: T.ai * W.ai, cover: W.cover, grey: k, fogD: W.fog, dir: dirOf(T.el, T.az), lamps: T.lamps || (sky.weather === 'hujan' || sky.weather === 'kabut' ? .35 : 0) };
  if (W.soft) L.shadow_radius = W.soft;                                     // overcast light: soft shadows; clear sun keeps the hard Rick shadow
  L.fogCol = L.hor; if (sky.weather === 'kabut') L.fogCol = greyed(T.hor, .85, .35, sky.time === 'malam' ? .5 : 1);
  if (sky.weather === 'salju') L.tint = greyed(T.tint, .4, .2);
  return L;
}

// ---- the realistic sky: one shader on the 400 m dome (same dome the kit's clouds() looks for) ----
export function skyDome(THREE, scene, L) {
  const sd = new THREE.Vector3(...(L.dir || [-3, 10, 4])).normalize(), night = L.moon ? 1 : 0;
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Color(L.top) }, hor: { value: new THREE.Color(L.hor) }, sunC: { value: new THREE.Color(L.sun) }, sunD: { value: sd }, cover: { value: L.cover ?? .2 }, grey: { value: L.grey ?? 0 },
      night: { value: night }, sunI: { value: night ? 1.2 : 5.0 * Math.min(1, (L.si || 1) / 2.5) + 1 }, t: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top, hor, sunC, sunD; uniform float cover, grey, night, sunI, t; varying vec3 vP;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + vec2(17.3, 9.1); a *= .5; } return s; }
      void main(){
        vec3 d = normalize(vP); float y = d.y, mu = max(dot(d, sunD), 0.);
        // scattering: zenith to horizon (thicker air near the horizon), a broad Mie glow around the sun, a darker ground below the horizon
        float hz = pow(1. - max(y, 0.), 4.5);
        vec3 c = mix(top, hor, hz);
        float sunUp = clamp(sunD.y * 6. + .3, 0., 1.);
        c += sunC * (pow(mu, 6.) * .45 + pow(mu, 64.) * .9) * (1. - grey * .7) * (1. - night * .8) * sunUp;
        c = mix(c, hor * .45, smoothstep(0., -.08, y));
        // cloud deck: fbm on a plane above the ground, faded out toward the horizon (no aliasing there), lit on the sun side
        if (y > 0.) {
          vec2 uv = d.xz / (y + .12) * 1.6 + vec2(t * .004, t * .0015);
          float n = fbm(uv), m = smoothstep(1. - cover - .08, 1. - cover + .32, n) * smoothstep(.015, .22, y);
          float lit = clamp(.55 + .45 * dot(normalize(vec3(d.x, .35, d.z)), sunD), 0., 1.), body = fbm(uv * 2.1 + 5.);
          vec3 cl = mix(hor * .55 + top * .15, mix(vec3(1.), sunC, .45 + .35 * (1. - sunD.y)), lit * (1. - grey * .65)) * (.82 + .3 * body);
          cl = mix(cl, vec3(dot(cl, vec3(.3333))), grey * .8) * (night > .5 ? .35 : 1.);
          c = mix(c, cl, m * (.55 + .45 * cover)); }
        // the disc: sun by day, moon by night, hidden behind thick cloud
        float disc = smoothstep(.99965 - night * .00008, .99985, mu) * (1. - grey) * sunUp;
        c += sunC * disc * sunI * (night > .5 ? .6 : 1.);
        gl_FragColor = vec4(c, 1.); }` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 64, 32), mat); dome.userData.noExport = true; dome.frustumCulled = false; dome.renderOrder = -30; dome.name = 'sky_real'; scene.add(dome);
  return dome;
}
export const tickSky = (scene, t) => { const d = scene.getObjectByName('sky_real'); if (d && d.material.uniforms) d.material.uniforms.t.value = t; };

// ctx.sky for the sets: the kit's generic 'clear-day' puffs would cover the realistic sky with a flat gradient, so they give way to it; storm kinds stay
export function wrapSky(THREE, kitSky, L) {
  if (!kitSky || !L.sky || !L.sky.real) return kitSky;
  const WARM = { senja: { lit: '#ffc49a', shade: '#6a5a80', rim: '#ffd8b0', hor: L.hor }, pagi: { lit: '#fff0dc', shade: '#9aa8c8', rim: '#fff4e4', hor: L.hor } };
  return Object.assign({}, kitSky, { clouds: o => { const k = (o && o.kind) || 'dusk-storm';
    if (k !== 'clear-day') return kitSky.clouds(o);
    if (L.sky.weather !== 'cerah' || L.sky.time === 'malam') { const g = new THREE.Group(); g.name = 'kit_clouds'; g.userData.noExport = true; return g; }   // the realistic sky draws its own deck
    return kitSky.clouds({ ...(o || {}), dome: false, colors: { ...(WARM[L.sky.time] || {}), ...((o && o.colors) || {}) } }); } });   // puffs in front of the realistic sky, lit for the hour
}

// ---- before the bounce light: lamps, windows, wet and snowy surfaces ----
const GROUNDISH = /asphalt|paving|concrete|cobble|stone|mud|sand|grass|tile|plaster/;
export function dress(THREE, scene, L) {
  const sky = L.sky; if (!sky) return { lamps: 0 };
  const lampK = L.lamps || 0, clones = new Map(), own = m => { if (!clones.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; clones.set(m, c); } return clones.get(m); };   // a clone loses the macro shader hook: carry it over
  const meshes = []; scene.traverse(o => { if (o.isMesh && o.material && !o.userData.noExport) meshes.push(o); });
  // lamps: brighter lenses (HDR, so they bloom), and real point lights on the strongest few
  let lit = 0;
  if (lampK > 0) { const lamps = meshes.filter(o => o.userData.role === 'lamp');
    const cam0 = new THREE.Vector3(0, 1.5, 0), wp = new THREE.Vector3();
    lamps.sort((a, b) => a.getWorldPosition(wp).distanceTo(cam0) - b.getWorldPosition(new THREE.Vector3()).distanceTo(cam0));
    for (const o of lamps) { const m = own(o.material); if (m.color) m.color.multiplyScalar(1 + 2.2 * lampK); if (m.emissive && m.emissiveIntensity) m.emissiveIntensity *= 1 + 2.2 * lampK; o.material = m; }   // code lamps (basic colour) and Sculta lamp glass (emissive)
    for (const o of lamps.slice(0, 14)) { const p = o.getWorldPosition(new THREE.Vector3()), col = o.material.color ? o.material.color.clone() : new THREE.Color('#ffd9a0'); col.multiplyScalar(1 / Math.max(col.r, col.g, col.b, 1e-3));
      const pt = new THREE.PointLight(col, (sky.indoor ? 3 : 9) * lampK, sky.indoor ? 7 : 12, 2); pt.position.copy(p).add(new THREE.Vector3(0, -.15, 0)); pt.userData.noExport = true; scene.add(pt); lit++; }
    // windows: about two in three glow warm (picked by a fixed hash of the name and position, so the same windows every frame and every render)
    let i = 0; for (const o of meshes) { if (o.userData.role !== 'glass' || !o.material.emissive) continue; const p = o.getWorldPosition(new THREE.Vector3()), h = Math.abs(Math.sin(p.x * 12.9898 + p.z * 78.233 + (i++) * 3.1)) % 1;
      if (h < .66) { const m = own(o.material); m.emissive = new THREE.Color(h < .2 ? '#ffe2b0' : '#ffc977'); m.emissiveIntensity = 1.4 * lampK; o.material = m; } } }
  // wet (rain): darker, glossy ground and walls, so the sky and the lamps reflect in them
  if (L.sky.weather === 'hujan' || L.sky.weather === 'salju') for (const o of meshes) {
    const role = o.userData.role, m0 = o.material; if (Array.isArray(m0) || !m0.isMeshStandardMaterial || role === 'lamp' || role === 'glass' || role === 'water') continue;
    const kind = m0.userData.k3kind || '', ground = role === 'ground' || role === 'roof' || GROUNDISH.test(kind), m = own(m0);
    if (L.sky.weather === 'hujan') { if (role === 'foliage') { m.roughness = Math.max(.25, m.roughness * .6); } else { m.color.multiplyScalar(ground ? .66 : .8); m.roughness = Math.max(.06, m.roughness * (ground ? .32 : .6)); m.envMapIntensity = (m.envMapIntensity ?? 1) * 1.6; } }
    else { const up = ground ? .86 : role === 'foliage' ? .45 : .18; m.color.lerp(new THREE.Color('#f3f6fa'), up); m.roughness = Math.min(1, Math.max(m.roughness, .85)); if (m.normalScale && ground) m.normalScale.multiplyScalar(.4); }
    o.material = m; }
  if (L.sky.weather === 'salju') scene.traverse(o => { if (o.isInstancedMesh && o.instanceColor && o.userData.role === 'foliage') { const c = new THREE.Color(), w = new THREE.Color('#f1f5f9'); for (let i = 0; i < o.count; i++) { o.getColorAt(i, c); o.setColorAt(i, c.lerp(w, .7)); } o.instanceColor.needsUpdate = true; } });
  return { lamps: lit };
}

// ---- after the bounce light: rain or snow. One instanced quad per drop; position = f(film time, seed), wrapped in world space around the lens ----
export function precip(THREE, scene, L) {
  const sky = L.sky; if (!sky || sky.indoor || !(sky.weather === 'hujan' || sky.weather === 'salju') || !(sky.amount > 0)) return null;
  const rain = sky.weather === 'hujan', N = Math.round((rain ? 14000 : 9000) * Math.min(2, sky.amount)), BOX = rain ? 26 : 22, HGT = rain ? 16 : 13;
  const geo = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1); geo.index = pl.index; geo.setAttribute('position', pl.attributes.position); geo.setAttribute('uv', pl.attributes.uv);
  const S = new Float32Array(N * 4); let a = 1234567; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  for (let i = 0; i < N; i++) S.set([r(), r(), r(), r()], i * 4);
  geo.setAttribute('seed', new THREE.InstancedBufferAttribute(S, 4)); geo.instanceCount = N;
  const night = sky.time === 'malam', base = new THREE.Color(L.amb).lerp(new THREE.Color('#ffffff'), rain ? .45 : .8).multiplyScalar(night ? (rain ? .55 : .7) : 1);
  const U = { t: { value: 0 }, cam: { value: new THREE.Vector3() }, box: { value: BOX }, hgt: { value: HGT }, speed: { value: rain ? 9.0 : 1.05 }, wind: { value: new THREE.Vector2(sky.wind * (rain ? 6 : 1.2), sky.wind * (rain ? 2 : .5)) },
    len: { value: rain ? .55 : 0 }, size: { value: rain ? .011 : .034 }, col: { value: base }, alpha: { value: rain ? .42 : .92 }, snow: { value: rain ? 0 : 1 }, pxA: { value: .002 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: true, fog: false, toneMapped: false, side: THREE.DoubleSide,
    vertexShader: `uniform float t, box, hgt, speed, len, size, snow, pxA; uniform vec3 cam; uniform vec2 wind; attribute vec4 seed; varying vec2 vUv; varying float vA;
      void main(){
        vec3 c0 = cam - vec3(box * .5, hgt * .35, box * .5);
        float sway = snow * (sin(t * (.9 + seed.w) + seed.z * 31.) * .18);
        vec3 w = vec3(seed.x * box + wind.x * t + sway, seed.y * hgt - speed * t, seed.z * box + wind.y * t);
        vec3 p = c0 + mod(w - c0, vec3(box, hgt, box));                     // wrapped in WORLD space: a drop never moves with the camera
        vec3 vel = normalize(vec3(wind.x, -speed, wind.y));
        vec3 toCam = cam - p; float dist = length(toCam);
        float wpx = dist * pxA * 1.5, wd = max(size, wpx), thin = size / wd;          // never thinner than ~1.5 px: thinner fades instead of sparkling
        float L2 = snow > .5 ? wd : max(len * (.75 + .5 * seed.w), wpx * 3.);
        vUv = uv;
        vA = thin * smoothstep(.5, 1.4, dist) * (1. - smoothstep(box * .42, box * .5, dist)) * step(0., p.y + (snow > .5 ? 0. : position.y * L2));   // not too close to the lens, fades at the far edge, never under the ground
        if (snow > .5) { vec4 mv = viewMatrix * vec4(p, 1.); mv.xy += position.xy * wd; gl_Position = projectionMatrix * mv; return; }   // a flake faces the lens
        vec3 sd = cross(vel, normalize(toCam)); sd = length(sd) < 1e-3 ? vec3(1., 0., 0.) : normalize(sd);   // a streak lies along its fall and turns its face to the lens
        vec3 pos = p + sd * position.x * wd + vel * position.y * L2;
        gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.); }`,
    fragmentShader: `uniform vec3 col; uniform float alpha, snow; varying vec2 vUv; varying float vA;
      void main(){ vec2 q = vUv - .5; float a;
        if (snow > .5) a = 1. - smoothstep(.32, .5, length(q));                  // a round flake with a crisp edge
        else a = (1. - smoothstep(.25, .5, abs(q.x))) * smoothstep(.5, .1, abs(q.y)) ;   // a streak, thinner at both ends
        a *= alpha * vA; if (a < .004) discard; gl_FragColor = vec4(col, a); }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.userData.noExport = true; mesh.name = rain ? 'rain' : 'snow';
  mesh.onBeforeRender = (rd, sc, cam) => { U.cam.value.copy(cam.position); U.pxA.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (rd.getRenderTarget() ? rd.getRenderTarget().height : rd.domElement.height); };
  scene.add(mesh);
  let splash = null;
  if (rain) {   // splashes: small rings that open and fade on the ground around the lens, each on its own fixed clock
    const M = Math.round(900 * Math.min(2, sky.amount)), sg = new THREE.InstancedBufferGeometry(), sp = new THREE.PlaneGeometry(1, 1); sg.index = sp.index; sg.setAttribute('position', sp.attributes.position); sg.setAttribute('uv', sp.attributes.uv);
    const SS = new Float32Array(M * 4); for (let i = 0; i < M; i++) SS.set([r(), r(), r(), .6 + r() * .8], i * 4); sg.setAttribute('seed', new THREE.InstancedBufferAttribute(SS, 4)); sg.instanceCount = M;
    const U2 = { t: U.t, cam: U.cam, col: { value: base.clone().multiplyScalar(1.1) } };
    const sm = new THREE.ShaderMaterial({ uniforms: U2, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
      vertexShader: `uniform float t; uniform vec3 cam; attribute vec4 seed; varying vec2 vUv; varying float vK;
        void main(){ float B = 14.; float cyc = t * seed.w + seed.z * 7.; float k = fract(cyc); float n = floor(cyc);
          vec2 j = fract(vec2(sin(n * 12.9 + seed.x * 78.2), sin(n * 39.3 + seed.y * 11.7)) * 437.58) * .6;
          vec2 c0 = cam.xz - B * .5; vec2 w = (seed.xy + j / B) * B; vec2 p = c0 + mod(w - c0, vec2(B));
          float rad = .015 + .05 * k; vUv = uv; vK = k;
          gl_Position = projectionMatrix * viewMatrix * vec4(p.x + position.x * rad * 2., .012, p.y - position.y * rad * 2., 1.); }`,
      fragmentShader: `uniform vec3 col; varying vec2 vUv; varying float vK;
        void main(){ float d = length(vUv - .5) * 2.; float ring = smoothstep(.62, .8, d) * (1. - smoothstep(.85, 1., d)); float a = ring * (1. - vK) * (1. - vK) * .4; if (a < .01) discard; gl_FragColor = vec4(col, a); }` });
    splash = new THREE.Mesh(sg, sm); splash.frustumCulled = false; splash.userData.noExport = true; splash.name = 'rain_splash'; scene.add(splash); }
  return (f, t) => { U.t.value = t; };
}

// ---- CLI ----
const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === 'file://' + process.argv[1];
if (isMain) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'pick') console.log(JSON.stringify(pick(process.argv.slice(3).join(' ')), null, 1));
  else if (cmd === 'plan' && arg) {
    const fs = await import('fs'), path = await import('path'), film = JSON.parse(fs.readFileSync(arg, 'utf8')), ep = path.dirname(path.resolve(arg));
    const rd = p => { try { return JSON.parse(fs.readFileSync(path.join(ep, p), 'utf8')); } catch { return null; } };
    const words = rd(film.words || 'voice/words.json') || [], cam = rd('out/plan/camera_baked.json'), fps = film.fps || (cam && cam.fps) || 30, frames = cam ? cam.frames : [];
    const out = { places: {}, segments: [] }; let prev = null;
    frames.forEach((c, f) => { if (c.place !== prev) { out.segments.push({ frame: f, place: c.place }); prev = c.place; } });
    if (!out.segments.length && Object.keys(film.places || {}).length) out.segments.push({ frame: 0, place: Object.keys(film.places)[0] });   // no baked camera yet
    for (const [name, pl] of Object.entries(film.places || {})) {
      const text = words.filter(w => { const c = frames[Math.round(w.s * fps)]; return !frames.length || (c && c.place === name); }).map(w => w.w).join(' ');
      const s = resolve(film, pl, name, text); out.places[name] = s ? { time: s.time, weather: s.weather, indoor: s.indoor, why: s.why } : null; }
    fs.mkdirSync(path.join(ep, 'out', 'plan'), { recursive: true }); fs.writeFileSync(path.join(ep, 'out', 'plan', 'sky.json'), JSON.stringify(out, null, 1));
    for (const [k, v] of Object.entries(out.places)) console.log(k.padEnd(18), v ? `${v.time} + ${v.weather}   (time: ${v.why.time}; weather: ${v.why.weather})` : 'sky off');
  } else console.log('usage: node atmos.mjs pick "<text>" | plan <film.json>');
}
