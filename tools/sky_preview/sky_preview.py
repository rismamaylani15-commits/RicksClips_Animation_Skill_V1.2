"""SKY PREVIEW without a browser (CB 2026-12-16): compiles the REAL sky, rain and snow shaders of templates/threejs_film/atmos.mjs on the CPU
(Mesa llvmpipe through moderngl) and draws test stills of a plain street (ground, simple building blocks, lit windows at dusk and night) under each
time and weather. It checks that the shaders compile and shows the sky, light, haze, rain and snow. It is NOT the film render: no set kit, no props,
no characters, no bounce light; for that run render.mjs on the PC.
    pip install moderngl numpy pillow            (Linux cloud: run under  xvfb-run -a  )
    node tools/sky_preview/dump.mjs out/sky.json [siang+hujan ...]
    xvfb-run -a python3 tools/sky_preview/sky_preview.py out/sky.json out/sky_preview      -> one PNG per look + sheet.png
"""
import sys, os, json, re, math
import numpy as np, moderngl
from PIL import Image, ImageDraw

W, H = 540, 960
src, outd = sys.argv[1], sys.argv[2]
os.makedirs(outd, exist_ok=True)
looks = json.load(open(src))
ctx = moderngl.create_standalone_context()

PRE_V = """#version 330
#define attribute in
#define varying out
uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix, viewMatrix; uniform vec3 cameraPosition;
in vec3 position; in vec2 uv;
"""
PRE_F = """#version 330
#define varying in
#define texture2D texture
out vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
"""

# camera: eye height 1.6 m, looking down a street, 73 degrees tall (the kit's 24 mm on 36 mm)
eye = np.array([0.6, 1.6, 7.0]); aim = np.array([0.0, 2.2, -10.0]); fov = 73.0
def look_at(e, a):
    f = a - e; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    M = np.identity(4); M[0, :3] = r; M[1, :3] = u; M[2, :3] = -f; M[:3, 3] = -M[:3, :3] @ e; return M
def persp(fy, asp, n=.05, f=600.):
    t = 1 / math.tan(math.radians(fy) / 2); M = np.zeros((4, 4)); M[0, 0] = t / asp; M[1, 1] = t; M[2, 2] = (f + n) / (n - f); M[2, 3] = 2 * f * n / (n - f); M[3, 2] = -1; return M
V, P = look_at(eye, aim), persp(fov, W / H)
mat = lambda M: tuple(M.T.flatten().astype('f4'))

def sky_fn(fs):   # the dome's fragment shader as a function skyCol(dir)
    fs = fs.replace('varying vec3 vP;', '')
    fs = re.sub(r'void main\(\)\{', 'vec3 skyCol(vec3 vP){', fs, count=1)
    return fs.replace('gl_FragColor = vec4(c, 1.); }', 'return c; }')

SCENE_FS = """
uniform mat4 invVP, VP; uniform vec3 eye, sunDir, sunCol, ambCol, fogCol; uniform float si, ai, fogD, wet, snow, lamps, expo;
in vec2 sUv;
float hh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
vec2 boxHit(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax){ vec3 t0 = (bmin - ro) / rd, t1 = (bmax - ro) / rd; vec3 a = min(t0, t1), b = max(t0, t1); return vec2(max(max(a.x, a.y), a.z), min(min(b.x, b.y), b.z)); }
vec3 neutral(vec3 c){ float s = .76, x = min(c.r, min(c.g, c.b)), off = x < .08 ? x - 6.25 * x * x : .04; c -= off; float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float d = 1. - s, np = 1. - d * d / (p + d - s); c *= np / p; float g = 1. - 1. / (.15 * (p - np) + 1.); return mix(c, vec3(np), g); }
void main(){
  vec4 q = invVP * vec4(sUv * 2. - 1., 1., 1.); vec3 rd = normalize(q.xyz / q.w - eye);
  float tBest = 1e9; vec3 nrm = vec3(0, 1, 0), alb = vec3(0); float rough = .9, win = 0.;
  if (rd.y < 0.) { float t = -eye.y / rd.y; if (t < 500.) { tBest = t; vec3 p = eye + rd * t; float road = step(abs(p.x), 3.2);
      float n = nn(p.xz * 3.) * .5 + nn(p.xz * 11.) * .3 + nn(p.xz * .4) * .2;
      alb = mix(vec3(.30, .30, .29), vec3(.19, .19, .2), road) * (.8 + .4 * n); alb = mix(alb, vec3(.85), road * step(abs(p.x), .06) * step(fract(p.z * .25), .5));   // pavement, asphalt, a centre line
      alb = mix(alb, vec3(.92, .94, .97), snow * (.85 + .15 * n)); } }
  for (int i = 0; i < 10; i++) { float side = i < 5 ? -1. : 1., k = float(i % 5); vec3 c = vec3(side * (6.5 + hh(vec2(k, side)) * 1.5), 0., 2. - k * 9.); vec3 hs = vec3(2.4, 4. + hh(vec2(side, k)) * 7., 4.);
    vec2 h = boxHit(eye, rd, c - vec3(hs.x, 0., hs.z), c + hs); if (h.x > 0. && h.x < h.y && h.x < tBest) { tBest = h.x; vec3 p = eye + rd * h.x, l = (p - c) / hs; vec3 a = abs(l);
      nrm = a.x > a.y && a.x > a.z ? vec3(sign(l.x), 0, 0) : a.y > a.z ? vec3(0, sign(l.y), 0) : vec3(0, 0, sign(l.z));
      vec3 tint = mix(vec3(.62, .55, .48), vec3(.55, .58, .62), hh(vec2(k * 3., side)));
      vec2 f = (abs(nrm.x) > .5 ? p.zy : p.xy) * vec2(.8, .55); vec2 g = fract(f); float isWin = step(.25, g.x) * step(g.x, .75) * step(.3, g.y) * step(g.y, .8) * step(1.2, p.y) * (1. - step(.5, nrm.y));
      alb = mix(tint * (.85 + .3 * nn(p.xy * 2. + p.zy)), vec3(.08, .1, .12), isWin); rough = mix(.85, .1, isWin);
      win = isWin * step(hh(floor(f) + side * 7.), .66); if (nrm.y > .5) alb = mix(alb, vec3(.93, .95, .98), snow); } }
  vec3 col; float depth = 1.;
  if (tBest > 1e8) col = skyCol(rd);
  else { vec3 p = eye + rd * tBest; float ndl = max(dot(nrm, sunDir), 0.); float shadow = 1.;
    col = alb * (sunCol * si * ndl * shadow + ambCol * ai * (.45 + .25 * nrm.y)) ;
    float fres = pow(1. - max(dot(-rd, nrm), 0.), 5.); float spec = wet * (nrm.y > .5 ? 1. : .3);
    col = mix(col, skyCol(reflect(rd, nrm)) * .9, clamp(spec * (.06 + .7 * fres), 0., 1.));            // wet ground mirrors the sky
    col += win * lamps * vec3(1., .78, .45) * 2.2;                                                         // lit windows at dusk and night
    col = mix(fogCol, col, exp(-pow(tBest * fogD, 2.)));                                                    // exponential haze (three.js FogExp2)
    vec4 c4 = VP * vec4(p, 1.); depth = c4.z / c4.w * .5 + .5; }
  gl_FragDepth = depth; pc_fragColor = vec4(col, 1.); }
"""
QUAD_VS = "#version 330\nin vec2 p; out vec2 sUv; void main(){ sUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }"
TONE_FS = """#version 330
uniform sampler2D tC; uniform float expo; in vec2 sUv; out vec4 o;
vec3 neutral(vec3 c){ float s = .76, x = min(c.r, min(c.g, c.b)), off = x < .08 ? x - 6.25 * x * x : .04; c -= off; float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float d = 1. - s, np = 1. - d * d / (p + d - s); c *= np / p; float g = 1. - 1. / (.15 * (p - np) + 1.); return mix(c, vec3(np), g); }
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main(){ vec3 c = texture(tC, sUv).rgb; vec2 q = (sUv - .5) * vec2(.5625, 1.) * 1.55; c = neutral(c * expo) * (1. - .3 * smoothstep(.35, 1.05, length(q))); o = vec4(srgb(c), 1.); }"""

quad = ctx.buffer(np.array([-1, -1, 1, -1, -1, 1, 1, 1], 'f4'))
qverts = ctx.buffer(np.array([[-.5, -.5, 0, 0, 0], [.5, -.5, 0, 1, 0], [-.5, .5, 0, 0, 1], [.5, .5, 0, 1, 1]], 'f4'))
qidx = ctx.buffer(np.array([0, 1, 2, 2, 1, 3], 'i4'))
fbo = ctx.framebuffer(ctx.texture((W, H), 4, dtype='f2'), ctx.depth_texture((W, H)))
out_fbo = ctx.simple_framebuffer((W, H))

def setu(prog, name, v):
    if name not in prog: return
    u = prog[name]
    if isinstance(v, (list, tuple)): u.value = tuple(v) if len(v) > 1 else v[0]
    elif isinstance(v, dict): u.value = tuple(v.values())
    else: u.value = v

shots = []
for lk in looks:
    L, sky = lk['L'], lk['sky']
    prog = ctx.program(vertex_shader=QUAD_VS, fragment_shader=PRE_F.replace('#define varying in\n', '') + sky_fn(sky['fs']).replace('precision', '//') + SCENE_FS)
    for k, v in sky['u'].items(): setu(prog, k, v)
    sd = np.array(sky['u']['sunD']); VPm = P @ V
    vals = dict(invVP=mat(np.linalg.inv(VPm)), VP=mat(VPm), eye=tuple(eye), sunDir=tuple(sd), sunCol=tuple(lk['sun']), ambCol=tuple(lk['amb']), fogCol=tuple(lk['fogCol']),
                si=L['si'] * (1 if sd[1] > 0 else 0) * .55, ai=L['ai'] * .9, fogD=L.get('fogD', .0035), wet=1.0 if lk['weather'] == 'hujan' else 0.0, snow=1.0 if lk['weather'] == 'salju' else 0.0, lamps=L.get('lamps', 0) or 0.0)
    for k, v in vals.items(): setu(prog, k, v)
    fbo.use(); ctx.clear(0, 0, 0, 1, depth=1.0); ctx.enable(moderngl.DEPTH_TEST); ctx.depth_func = '<='
    ctx.vertex_array(prog, [(quad, '2f', 'p')]).render(moderngl.TRIANGLE_STRIP)
    for key, n in (('fall', lk['n']), ('splash', 900 if lk['weather'] == 'hujan' else 0)):
        sh = lk.get(key)
        if not sh or not n: continue
        vs = PRE_V + sh['vs']; fs = PRE_F + sh['fs']
        p2 = ctx.program(vertex_shader=vs, fragment_shader=fs)
        for k, v in sh['u'].items(): setu(p2, k, v)
        setu(p2, 'cam', tuple(eye)); setu(p2, 't', 3.2); setu(p2, 'pxA', 2 * math.tan(math.radians(fov / 2)) / H)
        setu(p2, 'viewMatrix', mat(V)); setu(p2, 'projectionMatrix', mat(P))
        rng = np.random.default_rng(7); seeds = ctx.buffer(rng.random((n, 4)).astype('f4'))
        va = ctx.vertex_array(p2, [(qverts, '3f 2f', 'position', 'uv'), (seeds, '4f/i', 'seed')], index_buffer=qidx)
        ctx.enable(moderngl.BLEND); ctx.blend_func = moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA; ctx.depth_mask = False
        va.render(moderngl.TRIANGLES, instances=n); ctx.depth_mask = True; ctx.disable(moderngl.BLEND)
    tone = ctx.program(vertex_shader=QUAD_VS, fragment_shader=TONE_FS); fbo.color_attachments[0].use(0); tone['tC'] = 0; tone['expo'] = L.get('exposure', 1.0)
    out_fbo.use(); ctx.disable(moderngl.DEPTH_TEST); ctx.vertex_array(tone, [(quad, '2f', 'p')]).render(moderngl.TRIANGLE_STRIP)
    img = Image.frombytes('RGB', (W, H), out_fbo.read(components=3)).transpose(Image.FLIP_TOP_BOTTOM)
    d = ImageDraw.Draw(img); d.rectangle([0, 0, W, 34], fill=(0, 0, 0)); d.text((10, 10), lk['look'].replace('+', ' + ') + '   (uji shader langit & cuaca, bukan render film)', fill=(255, 255, 255))
    fn = os.path.join(outd, lk['look'].replace('+', '_') + '.png'); img.save(fn); shots.append(img); print('wrote', fn)
cols = min(3, len(shots)); rows = (len(shots) + cols - 1) // cols; s = .5
sheet = Image.new('RGB', (int(W * s) * cols, int(H * s) * rows))
for i, im in enumerate(shots): sheet.paste(im.resize((int(W * s), int(H * s))), ((i % cols) * int(W * s), (i // cols) * int(H * s)))
sheet.save(os.path.join(outd, 'sheet.png')); print('wrote', os.path.join(outd, 'sheet.png'))
