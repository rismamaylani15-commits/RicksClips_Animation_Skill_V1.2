"""PBR texture sets for the Sculta library, synthesised offline (no download needed): every set is seamless (built from
periodic FFT noise and patterns whose periods divide the tile) and has three maps:
  albedo.jpg  sRGB base colour (mean is divided out in the shader, so the Sculta colour of the part is kept)
  normal.jpg  OpenGL tangent normal (+Y up), from the height field
  orm.jpg     R = ambient occlusion, G = roughness, B = metalness (glTF ORM layout)
Each set lists the world size of one tile (metres) in textures/sets.json; the shader maps them triplanar in world space.
  python3 assets/make_textures.py [size] [set ...]
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'textures')
N = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 1024
ONLY = [a for a in sys.argv[1:] if not a.isdigit()]
rng = np.random.default_rng(7)

def fbm(beta=2.0, lo=1, hi=None, seed=0, aniso=(1.0, 1.0)):
    """seamless 1/f^beta noise in [0,1]; aniso stretches the spectrum (grain)"""
    r = np.random.default_rng(seed); w = r.standard_normal((N, N)) + 1j * r.standard_normal((N, N))
    fy = np.fft.fftfreq(N)[:, None] * N * aniso[1]; fx = np.fft.fftfreq(N)[None, :] * N * aniso[0]
    f = np.sqrt(fx ** 2 + fy ** 2); f[0, 0] = 1
    amp = f ** (-beta / 2); amp[f < lo] = 0
    if hi: amp[f > hi] = 0
    n = np.real(np.fft.ifft2(w * amp)); n -= n.min(); return n / n.max()

def blur(a, s): return gaussian_filter(a, s, mode='wrap')
def norm(a): a = a - a.min(); return a / (a.max() + 1e-9)
yy, xx = np.mgrid[0:N, 0:N] / N   # 0..1 across the tile

def save(name, albedo, height, rough, metal=None, ao_amt=1.0, nstr=1.0, size_m=2.0, desc=''):
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    gx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * N / size_m; gy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * N / size_m
    nx, ny = -gx * nstr, gy * nstr; nz = np.ones_like(nx); l = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
    nrm = np.stack([nx / l, ny / l, nz / l], -1) * 0.5 + 0.5
    # cavity AO from the smoothed height only: fine grain must not speckle the indirect light
    hs = blur(height, 3); cav = np.clip((blur(height, N / 64) - hs) * 6 * ao_amt, 0, 1); ao = np.clip(1 - cav, 0.35, 1)
    ao = ao * np.clip(0.75 + 0.25 * norm(blur(height, N / 200)) + 0.25, 0, 1)
    metal = np.zeros_like(height) if metal is None else metal; rough = np.broadcast_to(rough, height.shape)
    orm = np.stack([ao, np.clip(rough, 0.02, 1), np.clip(metal, 0, 1)], -1)
    alb = np.clip(albedo, 0, 1)
    Image.fromarray((alb ** (1 / 2.2) * 255).astype(np.uint8)).save(os.path.join(d, 'albedo.jpg'), quality=90)   # linear -> sRGB
    Image.fromarray((nrm * 255).astype(np.uint8)).save(os.path.join(d, 'normal.jpg'), quality=92)
    Image.fromarray((orm * 255).astype(np.uint8)).save(os.path.join(d, 'orm.jpg'), quality=92)
    mean = [float(x) for x in (alb ** (1 / 2.2)).reshape(-1, 3).mean(0) ** 2.2]   # linear mean of the stored sRGB
    return name, {'size': size_m, 'mean': mean, 'roughMean': float(np.clip(rough, .02, 1).mean()), 'desc': desc}

def tint(gray, rgb): return gray[..., None] * np.array(rgb)[None, None, :]
S = {}

def brick():   # running bond 0.215 x 0.065 m + 10 mm mortar; tile 1.8 m: 8 bricks across, 24 courses
    cols, rows = 8, 24; u = xx * cols; v = yy * rows; u = u + 0.5 * (np.floor(v) % 2); fu, fv = u % 1, v % 1
    mort = ((fu < 0.045) | (fv < 0.13)).astype(float); mort = blur(mort, 1.2)
    bid = (np.floor(u) % cols) * 97 + np.floor(v); tone = (np.sin(bid * 12.9898) * 43758.5453) % 1
    chip = fbm(2.4, 8, seed=3); spall = (fbm(2.0, 4, seed=4) > 0.72) * fbm(2.2, 30, seed=5)
    h = (1 - mort) * (0.6 + 0.25 * fbm(2.0, 16, seed=2) - 0.3 * spall) + mort * 0.15 * chip
    base = 0.55 + 0.35 * tone + 0.15 * (fbm(2.2, 20, seed=6) - 0.5); g = base * (1 - mort) + mort * 1.25
    soot = 1 - 0.25 * norm(blur(fbm(1.6, 1, seed=8), 4)) * (1 - yy)   # darker streaks low on the wall
    alb = tint(g * soot, (0.62, 0.36, 0.27)) * (1 - mort[..., None]) + tint(g, (0.72, 0.70, 0.66)) * mort[..., None]
    return save('brick', alb * 0.9, h, 0.78 + 0.15 * mort + 0.08 * chip, nstr=0.035, size_m=1.8, desc='aged brick, recessed mortar, chips')

def plaster():   # painted plaster: trowel waves, hairline cracks, damp stains
    h = 0.6 * fbm(2.6, 2, seed=11) + 0.4 * fbm(1.8, 40, seed=12)
    crack = np.exp(-((fbm(1.4, 2, seed=13) - 0.5) * 220) ** 2) * (fbm(2, 3, seed=14) > 0.82); h = h - 0.25 * crack   # a few hairline cracks
    stain = norm(blur(fbm(1.5, 1, seed=15), 6)); g = 0.92 - 0.12 * stain ** 3 - 0.15 * crack + 0.02 * (fbm(2, 60, seed=16) - 0.5)
    return save('plaster', tint(g + 0.05 * (blur(fbm(1.8, 6, seed=17), 3) - 0.5), (0.86, 0.84, 0.80)), h, 0.82 + 0.1 * stain, nstr=0.014, size_m=2.5, desc='painted plaster, trowel, cracks, stains')

def concrete():
    h = 0.5 * fbm(2.2, 3, seed=21) + 0.5 * fbm(1.5, 80, seed=22); pits = (fbm(1.2, 120, seed=23) > 0.8) * 0.5; h = h - pits
    st = norm(blur(fbm(1.6, 1, seed=24), 5)); g = 0.75 + 0.18 * (fbm(2, 30, seed=25) - 0.5) - 0.18 * st - 0.2 * pits
    return save('concrete', tint(g, (0.62, 0.61, 0.58)), h, 0.86 + 0.08 * st, nstr=0.035, size_m=3.0, desc='cast concrete, pits, stains')

def asphalt():   # aggregate, cracks, oil stains; wet puddle shader uses the low areas
    agg = fbm(0.8, 200, seed=31); h = 0.55 * agg + 0.45 * fbm(2.4, 2, seed=32)
    crack = np.exp(-((fbm(1.3, 2, seed=33) - 0.5) * 120) ** 2) * (fbm(2, 3, seed=34) > 0.6); h -= 0.5 * crack
    oil = norm(blur(fbm(1.4, 1, seed=35), 8)) ** 4; g = 0.55 + 0.35 * (agg - 0.5) - 0.35 * oil - 0.3 * crack
    return save('asphalt', tint(np.clip(g, 0.05, 1), (0.36, 0.36, 0.37)), h, 0.9 - 0.25 * oil + 0.05 * agg, nstr=0.06, size_m=4.0, desc='asphalt aggregate, cracks, oil')

def wood(name='wood', planks=0, size=1.2, col=(0.55, 0.36, 0.21), seed=41):
    # grain lines run along X: about 30 growth lines per tile, bent by a slow warp, plus fine pore streaks
    warp = norm(blur(fbm(2.6, 1, seed=seed), N / 24)); fine = norm(blur(fbm(1.0, 40, seed=seed + 1), (0.5, 24)))
    ywarp = norm(blur(fbm(2.0, 1, seed=seed + 3), (N / 60, N / 2)))   # uneven line spacing (varies across the grain only)
    rings = (0.5 + 0.5 * np.sin((yy * 20 + warp * 0.7 + ywarp * 3.0) * np.pi * 2)) ** 2.2; h = 0.45 * rings + 0.55 * fine
    g = 0.62 + 0.28 * rings + 0.3 * (fine - 0.5)
    if planks:   # planks across X: grooves every 1/planks, staggered butt joints
        pv = yy * planks; joint = (pv % 1 < 0.025).astype(float); pid = np.floor(pv); butt = (((xx + (pid * 0.37) % 1) % 1) < 0.006).astype(float)
        gap = np.clip(blur(np.maximum(joint, butt), 1.0) * 1.5, 0, 1); g = g * (0.85 + 0.3 * ((np.sin(pid * 7.13) * 99) % 1)) * (1 - 0.7 * gap); h = h * (1 - gap) - 0.3 * gap
    wear = norm(blur(fbm(1.5, 1, seed=seed + 2), 4)); g *= 0.92 + 0.1 * wear
    return save(name, tint(g, col), h, 0.55 + 0.2 * (1 - rings) + 0.15 * wear, nstr=0.012, size_m=size, desc='wood grain' + (', planks' if planks else ''))

def metal_painted():   # paint with scratches and edge chips exposing metal; rust spots
    chips = (fbm(1.6, 6, seed=51) > 0.78).astype(float); scr = np.exp(-((fbm(1.2, 3, seed=52, aniso=(1, 0.05)) - 0.5) * 300) ** 2) * (fbm(2, 4, seed=53) > 0.6)
    bare = np.clip(blur(chips, 1) + scr, 0, 1); rust = (fbm(1.8, 4, seed=54) > 0.8) * norm(fbm(2, 30, seed=55))
    h = 0.3 * fbm(2, 40, seed=56) - 0.3 * bare; g = np.ones((N, N)) * (1 - 0.15 * bare) - 0.4 * rust
    alb = tint(g, (0.9, 0.9, 0.9)) * (1 - rust[..., None]) + tint(np.ones((N, N)), (0.35, 0.18, 0.08)) * rust[..., None]
    return save('metal_painted', alb, h, 0.45 + 0.35 * rust - 0.15 * bare + 0.08 * fbm(2, 20, seed=57), metal=bare * (1 - rust), nstr=0.002, size_m=1.0, desc='painted metal, chips, scratches, rust')

def metal_brushed():
    b = fbm(1.0, 4, seed=61, aniso=(0.01, 1)); smud = norm(blur(fbm(1.5, 1, seed=62), 8))
    return save('metal_brushed', tint(0.85 + 0.12 * (b - 0.5) - 0.08 * smud, (0.92, 0.92, 0.92)), 0.2 * b, 0.28 + 0.2 * b + 0.15 * smud, metal=np.ones((N, N)), nstr=0.001, size_m=0.6, desc='brushed metal, fingerprints')

def fabric():   # plain weave + pilling + soft stains
    t = 140; wx = np.sin(xx * t * np.pi * 2); wy = np.sin(yy * t * np.pi * 2); weave = 0.5 + 0.25 * (wx * (wy > 0) - wy * (wx > 0))
    pill = fbm(1.0, 200, seed=71); h = 0.6 * weave + 0.2 * pill; g = 0.85 + 0.1 * (weave - 0.5) - 0.12 * norm(blur(fbm(1.5, 1, seed=72), 6))
    return save('fabric', tint(g, (0.9, 0.9, 0.9)), h, 0.92 + 0.05 * pill, nstr=0.0008, size_m=0.5, ao_amt=0.6, desc='woven fabric')

def ceramic():   # glazed ceramic: subtle waviness, crazing, a little grime in low spots
    h = 0.5 * fbm(2.6, 2, seed=81) + 0.1 * fbm(1, 100, seed=82); craz = np.exp(-((fbm(1.2, 4, seed=83) - 0.5) * 200) ** 2) * 0.5
    g = 0.95 - 0.05 * craz - 0.06 * norm(blur(fbm(1.4, 1, seed=84), 5)) ** 2
    return save('ceramic', tint(g, (0.95, 0.94, 0.92)), h, 0.12 + 0.2 * norm(blur(fbm(1.4, 1, seed=85), 4)) + 0.2 * craz, nstr=0.001, size_m=1.0, desc='glazed ceramic, crazing')

def marble():
    vein = np.exp(-((fbm(1.5, 1, seed=91) - 0.5) * 30) ** 2); g = 0.92 - 0.35 * vein + 0.05 * (fbm(2, 20, seed=92) - 0.5)
    return save('marble', tint(g, (0.93, 0.92, 0.9)), 0.1 * fbm(2, 10, seed=93), 0.18 + 0.1 * vein, nstr=0.0005, size_m=1.5, desc='polished marble with veins')

def roof_tile():   # clay roof tiles: rows of rounded tiles, moss and dirt
    cols, rows = 10, 14; u = xx * cols + 0.5 * (np.floor(yy * rows) % 2); v = yy * rows; fu, fv = u % 1, v % 1
    h = np.sin(fu * np.pi) * (0.4 + 0.6 * fv); edge = (fv > 0.92).astype(float); h = h * (1 - edge * 0.6)
    moss = (blur(fbm(1.6, 2, seed=101), 2) > 0.6) * norm(fbm(2, 40, seed=102)); g = 0.7 + 0.25 * ((np.floor(u) * 13.7 + np.floor(v) * 7.3) % 1) - 0.25 * edge
    alb = tint(g, (0.6, 0.27, 0.18)) * (1 - moss[..., None] * 0.7) + tint(np.ones((N, N)) * 0.5, (0.3, 0.38, 0.16)) * (moss[..., None] * 0.7)
    return save('roof_tile', alb, h, 0.75 + 0.15 * moss, nstr=0.03, size_m=2.0, desc='clay roof tiles, moss')

def grass():
    blades = fbm(0.6, 150, seed=111); clump = norm(blur(fbm(1.8, 2, seed=112), 3)); dirt = (clump < 0.2) * 1.0
    g = 0.5 + 0.5 * blades * (0.6 + 0.4 * clump)
    alb = tint(g, (0.32, 0.48, 0.18)) * (1 - dirt[..., None]) + tint(0.5 + 0.3 * blades, (0.42, 0.33, 0.22)) * dirt[..., None]
    return save('grass', alb, 0.7 * blades + 0.3 * clump, 0.9 + 0.08 * blades, nstr=0.004, size_m=3.0, desc='grass with dirt patches')

def bark():
    ridges = fbm(2.0, 3, seed=121, aniso=(0.12, 1.0)); h = norm(ridges) ** 0.7 + 0.2 * fbm(1.5, 50, seed=122)   # ridges run up the trunk
    lich = (fbm(1.8, 6, seed=123) > 0.75) * 1.0; g = 0.5 + 0.5 * h
    alb = tint(g, (0.38, 0.27, 0.18)) * (1 - 0.6 * lich[..., None]) + tint(np.ones((N, N)) * 0.6, (0.55, 0.6, 0.45)) * 0.6 * lich[..., None]
    return save('bark', alb, h, 0.92, nstr=0.03, size_m=1.0, desc='tree bark, lichen')

def plastic():
    h = 0.2 * fbm(1, 300, seed=131); sm = norm(blur(fbm(1.4, 1, seed=132), 6))
    return save('plastic', tint(np.ones((N, N)) * 0.9 - 0.05 * sm, (0.9, 0.9, 0.9)), h, 0.35 + 0.25 * sm + 0.1 * h, nstr=0.0006, size_m=0.4, desc='fine textured plastic, scuffs')

def dirt():   # packed dirt road: pebbles, hoof prints, wheel ruts along X, dry cracks
    peb = (fbm(0.8, 150, seed=151) > 0.78) * fbm(1.0, 200, seed=152); ruts = np.exp(-((((yy * 4) % 1) - 0.5) * 6) ** 2) * norm(blur(fbm(1.6, 2, seed=153), 6))
    h = 0.5 * fbm(2.2, 3, seed=154) + 0.4 * peb - 0.35 * ruts; g = 0.78 + 0.18 * (fbm(1.8, 20, seed=155) - 0.5) + 0.2 * peb - 0.15 * ruts
    return save('dirt', tint(g, (0.66, 0.42, 0.26)), h, 0.92 - 0.1 * peb, nstr=0.04, size_m=3.0, desc='packed dirt road, pebbles, ruts')

def rubber():
    h = 0.5 * fbm(1.2, 120, seed=141); return save('rubber', tint(0.9 - 0.1 * h, (0.9, 0.9, 0.9)), h, 0.88, nstr=0.002, size_m=0.5, desc='rubber')

# how strongly each set shows over the Sculta colour (albedo variation) and how strong its relief reads (normal)
STRENGTH = dict(wood=(0.4, 0.5), wood_floor=(0.6, 0.8), plaster=(0.6, 0.35), concrete=(0.8, 0.7), asphalt=(0.9, 0.8), brick=(1.0, 1.0),
                fabric=(0.6, 0.7), marble=(0.9, 0.5), ceramic=(0.6, 0.5), metal_painted=(0.8, 0.6), metal_brushed=(0.7, 0.6),
                roof_tile=(1.0, 1.0), grass=(1.0, 0.8), bark=(1.0, 1.0), plastic=(0.5, 0.5), rubber=(0.6, 0.6), dirt=(1.0, 0.9))
GEN = dict(brick=brick, plaster=plaster, concrete=concrete, asphalt=asphalt, wood=lambda: wood('wood', 0, 0.6, (0.55, 0.36, 0.21), 41),
           wood_floor=lambda: wood('wood_floor', 10, 2.0, (0.58, 0.39, 0.23), 44), metal_painted=metal_painted, metal_brushed=metal_brushed,
           fabric=fabric, ceramic=ceramic, marble=marble, roof_tile=roof_tile, grass=grass, bark=bark, plastic=plastic, rubber=rubber, dirt=dirt)
os.makedirs(OUT, exist_ok=True); idx = os.path.join(OUT, 'sets.json')
sets = json.load(open(idx)) if os.path.exists(idx) else {}
for k, fn in GEN.items():
    if ONLY and k not in ONLY: continue
    name, info = fn(); a_, n_ = STRENGTH.get(name, (1, 1)); sets[name] = {**info, 'res': N, 'albedoStrength': a_, 'normalStrength': n_}; print(f'{name:14s} {N}px  tile {info["size"]} m  {info["desc"]}')
json.dump(sets, open(idx, 'w'), indent=1)
