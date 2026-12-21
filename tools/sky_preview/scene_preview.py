"""SCENE PREVIEW without a browser (CB 2026-12-16): draws a REAL example place built by props.js (scene_dump.mjs) under the REAL sky, rain and snow
shaders of atmos.mjs (dump.mjs), on the CPU through Mesa (moderngl). Sun shadow map, sky fill, haze, wet ground, puddles that mirror the sky, lit lamps (point lights, no lamp shadows).
It is a rough check, NOT the film render: no relief or pattern textures (a world-space noise stands in), no bounce light, no bloom, no Rigby2D cards.
    node tools/sky_preview/dump.mjs out/sky_siang_hujan.json siang+hujan
    node tools/sky_preview/scene_dump.mjs street siang hujan out/scene_street_siang_hujan
    xvfb-run -a python3 tools/sky_preview/scene_preview.py out/sky_siang_hujan.json out/scene_street_siang_hujan out/street_siang_hujan.png [--cam x,y,z,ax,ay,az]
(camera in plan metres, Z up: eye then aim; default a street-level view from the front of the set)"""
import sys, json, math, re
import numpy as np, moderngl
from PIL import Image, ImageDraw

W, H = 1080, 1920
args = [a for a in sys.argv[1:] if not a.startswith('--')]
sky_json, scene_base, out_png = args[:3]
cam = [-6.0, 1.7, 1.25, 6.0, 6.8, 0.5]
for a in sys.argv:
    if a.startswith('--cam'): cam = [float(v) for v in sys.argv[sys.argv.index(a) + 1].split(',')]
lk = json.load(open(sky_json))[0]
S = json.load(open(scene_base + '.json')); B = open(scene_base + '.bin', 'rb').read()
ctx = moderngl.create_standalone_context()
P2T = lambda p: np.array([p[0], p[2], -p[1]], float)
eye, aim, fov = P2T(cam[:3]), P2T(cam[3:]), 62.0

def look_at(e, a):
    f = a - e; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    M = np.identity(4); M[0, :3] = r; M[1, :3] = u; M[2, :3] = -f; M[:3, 3] = -M[:3, :3] @ e; return M
def persp(fy, asp, n=.05, f=1500.):
    t = 1 / math.tan(math.radians(fy) / 2); M = np.zeros((4, 4)); M[0, 0] = t / asp; M[1, 1] = t; M[2, 2] = (f + n) / (n - f); M[2, 3] = 2 * f * n / (n - f); M[3, 2] = -1; return M
def ortho(h, n, f):
    M = np.identity(4); M[0, 0] = M[1, 1] = 1 / h; M[2, 2] = -2 / (f - n); M[2, 3] = -(f + n) / (f - n); return M
mat = lambda M: tuple(np.asarray(M, 'f4').T.flatten())
V, P = look_at(eye, aim), persp(fov, W / H); VP = P @ V
L = lk['L']; sd = np.array(lk['sky']['u']['sunD'], float); sd /= np.linalg.norm(sd)
centre = eye + (aim - eye) / np.linalg.norm(aim - eye) * 16; LV = look_at(centre + sd * 80, centre); LP = ortho(34, 1, 200); LVP = LP @ LV

# ---- geometry
plain = np.frombuffer(B, 'f4', S['plain'] * 11).reshape(-1, 11)
plain_buf = ctx.buffer(plain.tobytes())
blocks = []
for b in S['blocks']:
    geo = np.frombuffer(B, 'f4', b['verts'] * 6, b['geo_off']); inst = np.frombuffer(B, 'f4', b['n'] * 19, b['inst_off'])
    blocks.append((b, ctx.buffer(geo.tobytes()), ctx.buffer(inst.tobytes())))

COMMON = """
uniform mat4 VP, LVP; uniform vec3 eye; uniform float gFar;
out vec3 vW; out vec3 vN; out vec3 vC; out float vR; out float vE;
"""
VS_PLAIN = "#version 330\n" + COMMON + """
in vec3 p; in vec3 n; in vec3 c; in float r; in float e;
void main(){ vW = p; vN = n; vC = c; vR = r; vE = e; gl_Position = VP * vec4(p, 1.); }"""
VS_INST = "#version 330\n" + COMMON + """
in vec3 p; in vec3 n; in mat4 im; in vec3 ic; uniform float rough, emis;
void main(){ vec3 io = (im * vec4(0, 0, 0, 1)).xyz; float k = gFar > 0. ? smoothstep(gFar, gFar * .55, distance(io, eye)) : 1.;
  vec4 w = im * vec4(p * k, 1.); vW = w.xyz; vN = normalize(mat3(im) * n); vC = ic; vR = rough; vE = emis; gl_Position = VP * w; }"""
FS_DEPTH = "#version 330\nin vec3 vW; in vec3 vN; in vec3 vC; in float vR; in float vE; out vec4 o; void main(){ o = vec4(1); }"

def sky_fn(fs):
    fs = fs.replace('varying vec3 vP;', '')
    fs = re.sub(r'void main\(\)\{', 'vec3 skyCol(vec3 vP){', fs, count=1)
    return fs.replace('gl_FragColor = vec4(c, 1.); }', 'return c; }')
SKYF = sky_fn(lk['sky']['fs'])
FS_MAIN = "#version 330\n" + SKYF + """
in vec3 vW; in vec3 vN; in vec3 vC; in float vR; in float vE; out vec4 o;
uniform sampler2DShadow shadowMap; uniform mat4 LVP; uniform vec3 eye, sunDir, sunCol, ambCol, fogCol; uniform float si, ai, fogD, wet, lamps; uniform int nPt; uniform vec3 ptP[16], ptC[16]; uniform float ptD[16];
float hh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 Vd = normalize(eye - vW);
  if (vE > .5) { vec3 c = vC; float d = length(vW - eye); o = vec4(mix(fogCol, c, exp(-pow(d * fogD, 2.))), 1.); return; }
  float macro = n3(vW * .35) * .6 + n3(vW * 1.7) * .3 + n3(vW * 9.) * .1;            // stands in for the kit's relief textures and macro variation
  vec3 alb = vC * mix(.8, 1.15, macro);
  vec4 ls = LVP * vec4(vW + N * .03, 1.); vec3 sc = ls.xyz / ls.w * .5 + .5; float sh = 0.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) sh += texture(shadowMap, vec3(sc.xy + vec2(x, y) / 4096., sc.z - .0015));
  sh /= 9.; if (any(lessThan(sc.xy, vec2(0))) || any(greaterThan(sc.xy, vec2(1)))) sh = 1.;
  float ndl = max(dot(N, sunDir), 0.), up = N.y * .5 + .5;
  vec3 lit = sunCol * si * ndl * sh * .55 + ambCol * ai * (.35 + .45 * up);
  for (int i = 0; i < nPt; i++) { vec3 dl = ptP[i] - vW; float d = length(dl), w = clamp(1. - pow(d / ptD[i], 4.), 0., 1.); lit += ptC[i] * max(dot(N, dl / d), 0.) * w * w / max(d * d, .04) * .55; }   // street lamps, no shadow
  vec3 col = alb * lit;
  float flat_ = smoothstep(.8, .95, N.y), gloss = clamp(1. - vR + wet * flat_ * .55, 0., 1.);
  float fres = .04 + .96 * pow(1. - max(dot(Vd, N), 0.), 5.);
  col = mix(col, skyCol(reflect(-Vd, N)) * (.35 + .65 * sh), clamp(gloss * gloss * fres * 1.2, 0., .9));
  float d = length(vW - eye); col = mix(fogCol, col, exp(-pow(d * fogD, 2.)));
  o = vec4(col, 1.); }"""
QUAD_VS = "#version 330\nin vec2 q; out vec2 sUv; void main(){ sUv = q * .5 + .5; gl_Position = vec4(q, 1., 1.); }"
FS_SKY = "#version 330\n" + SKYF + "\nuniform mat4 invVP; uniform vec3 eye; in vec2 sUv; out vec4 o;\nvoid main(){ vec4 w = invVP * vec4(sUv * 2. - 1., 1., 1.); o = vec4(skyCol(normalize(w.xyz / w.w - eye)), 1.); }"
TONE_FS = """#version 330
uniform sampler2D tC; uniform float expo; in vec2 sUv; out vec4 o;
vec3 neutral(vec3 c){ float s = .76, x = min(c.r, min(c.g, c.b)), off = x < .08 ? x - 6.25 * x * x : .04; c -= off; float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float d = 1. - s, np = 1. - d * d / (p + d - s); c *= np / p; float g = 1. - 1. / (.15 * (p - np) + 1.); return mix(c, vec3(np), g); }
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main(){ o = vec4(srgb(neutral(texture(tC, sUv).rgb * expo)), 1.); }"""
PRE_V = "#version 330\n#define attribute in\n#define varying out\nuniform mat4 modelMatrix, modelViewMatrix, projectionMatrix, viewMatrix; uniform vec3 cameraPosition;\nin vec3 position; in vec2 uv;\n"
PRE_F = "#version 330\n#define varying in\n#define texture2D texture\nout vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n"

def setu(prog, name, v):
    if name not in prog: return
    prog[name].value = tuple(v) if isinstance(v, (list, tuple)) and len(v) > 1 else (v[0] if isinstance(v, (list, tuple)) else v)

p_plain, p_inst = ctx.program(vertex_shader=VS_PLAIN, fragment_shader=FS_MAIN), ctx.program(vertex_shader=VS_INST, fragment_shader=FS_MAIN)
d_plain, d_inst = ctx.program(vertex_shader=VS_PLAIN, fragment_shader=FS_DEPTH), ctx.program(vertex_shader=VS_INST, fragment_shader=FS_DEPTH)
def vaos(pp, pi):
    out = [ctx.vertex_array(pp, [(plain_buf, '3f 3f 3f 1f 1f', 'p', 'n', 'c', 'r', 'e')])]
    for b, g, i in blocks: out.append((b, ctx.vertex_array(pi, [(g, '3f 3f', 'p', 'n'), (i, '16f 3f/i', 'im', 'ic')])))
    return out
def draw(pp, pi, VPm, vs):
    for prog in (pp, pi):
        setu(prog, 'VP', mat(VPm)); setu(prog, 'eye', tuple(eye))
    setu(pp, 'gFar', 0.); vs[0].render(moderngl.TRIANGLES)
    for b, va in vs[1:]:
        setu(pi, 'gFar', float(b['far'])); setu(pi, 'rough', float(b['rough'])); setu(pi, 'emis', float(b['emis'])); va.render(moderngl.TRIANGLES, instances=b['n'])

# ---- 1. sun shadow map
smap = ctx.depth_texture((4096, 4096)); smap.compare_func = '<='; smap.filter = (moderngl.LINEAR, moderngl.LINEAR)
sfbo = ctx.framebuffer(depth_attachment=smap); sfbo.use(); ctx.clear(depth=1.0); ctx.enable(moderngl.DEPTH_TEST)
draw(d_plain, d_inst, LVP, vaos(d_plain, d_inst))
# ---- 2. sky, then the scene
cfbo = ctx.framebuffer(ctx.texture((W, H), 4, dtype='f2'), ctx.depth_texture((W, H))); cfbo.use(); ctx.clear(0, 0, 0, 1, depth=1.0)
quad = ctx.buffer(np.array([-1, -1, 1, -1, -1, 1, 1, 1], 'f4'))
psky = ctx.program(vertex_shader=QUAD_VS, fragment_shader=FS_SKY)
for k, v in lk['sky']['u'].items(): setu(psky, k, v)
setu(psky, 'invVP', mat(np.linalg.inv(VP))); setu(psky, 'eye', tuple(eye))
ctx.depth_func = '<='; ctx.vertex_array(psky, [(quad, '2f', 'q')]).render(moderngl.TRIANGLE_STRIP)
ctx.depth_func = '<'
sunI = L['si'] * (1 if sd[1] > 0 else 0)
U = dict(LVP=mat(LVP), sunDir=tuple(sd), sunCol=tuple(lk['sun']), ambCol=tuple(lk['amb']), fogCol=tuple(lk['fogCol']), si=float(sunI), ai=float(L['ai']), fogD=float(L.get('fogD', .0035)),
         wet=1.0 if lk['weather'] == 'hujan' else 0.0, lamps=float(L.get('lamps') or 0))
for prog in (p_plain, p_inst):
    for k, v in lk['sky']['u'].items(): setu(prog, k, v)
    for k, v in U.items(): setu(prog, k, v)
    if 'shadowMap' in prog: prog['shadowMap'] = 0
pts = sorted(S.get('lights', []), key=lambda l: np.linalg.norm(np.array(l['p']) - eye))[:16]
for prog in (p_plain, p_inst):
    setu(prog, 'nPt', len(pts))
    if pts and 'ptP' in prog:
        pad = pts + [pts[0]] * (16 - len(pts))
        prog['ptP'].value = [tuple(l['p']) for l in pad]; prog['ptC'].value = [tuple(c * l['i'] for c in l['col']) for l in pad]; prog['ptD'].value = [float(l['d'] or 50) for l in pad]
smap.use(0); ctx.enable(moderngl.CULL_FACE); ctx.disable(moderngl.CULL_FACE)
draw(p_plain, p_inst, VP, vaos(p_plain, p_inst))
# ---- 3. rain or snow (the real shaders)
qverts = ctx.buffer(np.array([[-.5, -.5, 0, 0, 0], [.5, -.5, 0, 1, 0], [-.5, .5, 0, 0, 1], [.5, .5, 0, 1, 1]], 'f4')); qidx = ctx.buffer(np.array([0, 1, 2, 2, 1, 3], 'i4'))
for key, n in (('fall', lk['n']), ('splash', 900 if lk['weather'] == 'hujan' else 0)):
    sh = lk.get(key)
    if not sh or not n: continue
    p2 = ctx.program(vertex_shader=PRE_V + sh['vs'], fragment_shader=PRE_F + sh['fs'])
    for k, v in sh['u'].items(): setu(p2, k, v)
    setu(p2, 'cam', tuple(eye)); setu(p2, 't', 3.2); setu(p2, 'pxA', 2 * math.tan(math.radians(fov / 2)) / H); setu(p2, 'viewMatrix', mat(V)); setu(p2, 'projectionMatrix', mat(P))
    seeds = ctx.buffer(np.random.default_rng(7).random((n, 4)).astype('f4'))
    va = ctx.vertex_array(p2, [(qverts, '3f 2f', 'position', 'uv'), (seeds, '4f/i', 'seed')], index_buffer=qidx)
    ctx.enable(moderngl.BLEND); ctx.blend_func = moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA; ctx.depth_mask = False
    va.render(moderngl.TRIANGLES, instances=n); ctx.depth_mask = True; ctx.disable(moderngl.BLEND)
# ---- 4. tone map (no vignette, no blur: CB rules)
ofbo = ctx.simple_framebuffer((W, H)); ofbo.use(); ctx.disable(moderngl.DEPTH_TEST)
tone = ctx.program(vertex_shader=QUAD_VS, fragment_shader=TONE_FS); cfbo.color_attachments[0].use(0); tone['tC'] = 0; tone['expo'] = float(L.get('exposure', 1.0))
ctx.vertex_array(tone, [(quad, '2f', 'q')]).render(moderngl.TRIANGLE_STRIP)
img = Image.frombytes('RGB', (W, H), ofbo.read(components=3)).transpose(Image.FLIP_TOP_BOTTOM)
rep = re.search(r'"objects":(\d+)', S['report']); det = re.search(r'"detail":(\d+)', S['report'])
d = ImageDraw.Draw(img); d.rectangle([0, 0, W, 58], fill=(0, 0, 0))
d.text((16, 10), '%s  %s + %s   benda: %s, detail tanah: %s' % (S['demo'], lk['time'], lk['weather'], rep.group(1) if rep else '?', det.group(1) if det else '?'), fill=(255, 255, 255))
d.text((16, 32), 'pratinjau kasar tanpa tekstur dan tanpa tokoh, bukan render film', fill=(255, 220, 140))
img.save(out_png); print('wrote', out_png)
