# OWN MATERIAL MAKER GRAPHS (2026-12-17, CB: "graph Material Maker sendiri untuk daftar material lengkapmu"). Writes one .ptex per material of the
# production list into assets/mm_src/ (+ index.json: tile size, description); tools/material_maker.mjs exports them headless into the library.
# Each graph is built from Material Maker's own nodes: a HEIGHT field (the structure: grain, aggregate, cracks, weave...) drives the normal map,
# an AO from its low parts, the albedo through a colour gradient, the roughness through a grey gradient; dirt and wet are masks blended on top.
#   python3 tools/mm_graphs.py
import json, os, sys
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'mm_src')
def col(h): h = h.lstrip('#'); return {'r': int(h[0:2], 16) / 255, 'g': int(h[2:4], 16) / 255, 'b': int(h[4:6], 16) / 255, 'a': 1}
def grad(*stops): return {'interpolation': 1, 'type': 'Gradient', 'points': [{**col(c), 'pos': p} for p, c in stops]}
class G:
    def __init__(s): s.nodes, s.conns, s.n = [], [], 0
    def add(s, t, **p):
        name = f'{t}_{s.n}'; s.n += 1; s.nodes.append({'name': name, 'type': t, 'parameters': p, 'node_position': {'x': 120 * s.n, 'y': 80 * (s.n % 6)}}); return name
    def link(s, a, ap, b, bp): s.conns.append({'from': a, 'from_port': ap, 'to': b, 'to_port': bp})
    def mix(s, a, b, mask, mode=0, amount=1.0, ap=0, bp=0, mp=0):   # Material Maker blend: s1 over s2 through a mask (0 normal, 2 multiply, 4 overlay)
        n = s.add('blend', blend_type=mode, amount=amount)
        if mask: s.link(a, ap, n, 0); s.link(b, bp, n, 1); s.link(mask, mp, n, 2)   # with a mask: a where the mask is white, b elsewhere
        else: s.link(b, bp, n, 0); s.link(a, ap, n, 1)   # without: Material Maker's s2 is the base, so the base a goes there and b is laid over it by amount
        return n
    def colorize(s, src, g, port=0): n = s.add('colorize', gradient=g); s.link(src, port, n, 0); return n
    def finish(s, height, albedo, rough, metal, hp=0, normal=.5):
        mat = 'Material'; s.nodes.append({'name': mat, 'type': 'material', 'node_position': {'x': 1400, 'y': 200}, 'parameters': {'albedo_color': {**col('#ffffff'), 'type': 'Color'}, 'ao_light_affect': 1,
            'depth_scale': 1, 'emission_energy': 1, 'metallic': 1, 'normal_scale': 1, 'resolution': 1, 'roughness': 1, 'size': 11, 'subsurf_scatter_strength': 0}})
        nm = s.add('normal_map', amount=normal, param0=11, param1=.99, param2=0, param3=0, param4=1, size=2); s.link(height, hp, nm, 0)
        ao = s.colorize(height, grad((0, '#7a7a7a'), (.45, '#ffffff'), (1, '#ffffff')), hp)
        for src, port in ((albedo, 0), (metal, 1), (rough, 2), (nm, 4), (ao, 5)): s.link(src, 0, mat, port)
        s.link(height, hp, mat, 6)
        return {'name': 'Material', 'label': 'Graph', 'type': 'graph', 'parameters': {}, 'node_position': {'x': 0, 'y': 0}, 'nodes': s.nodes, 'connections': s.conns}
FLAT = lambda g, v: g.colorize(g.add('perlin', scale_x=1, scale_y=1, iterations=1, persistence=.5), grad((0, v), (1, v)))   # a constant grey (metallic, roughness)

def wood(old):
    g = G(); grain = g.add('noise_anisotropic', scale_x=3, scale_y=160, smoothness=1, interpolation=1); wob = g.add('perlin', scale_x=2, scale_y=6, iterations=4, persistence=.55)
    w = g.add('warp', mode=0, amount=.18, eps=.05); g.link(grain, 0, w, 0); g.link(wob, 0, w, 1)
    rings = g.add('noise_anisotropic', scale_x=8, scale_y=40, smoothness=1, interpolation=1); h = g.mix(w, rings, None, 4, .45)
    if old: cr = g.add('fbm2', noise=3, scale_x=6, scale_y=24, folds=0, iterations=3, persistence=.5, offset=0); h = g.mix(h, cr, None, 2, .3)
    al = g.colorize(h, grad((0, '#3e2a1a'), (.5, '#7a5432'), (1, '#b08458')) if not old else grad((0, '#3a2c20'), (.45, '#6e5a44'), (1, '#9a8468')))
    if old: dirt = g.add('fbm2', noise=2, scale_x=3, scale_y=3, folds=0, iterations=5, persistence=.6, offset=0); al = g.mix(al, g.colorize(dirt, grad((0, '#8a8a80'), (1, '#ffffff'))), None, 2, .3)
    return g.finish(h, al, g.colorize(h, grad((0, '#b0b0b0'), (1, '#8a8a8a')) if not old else grad((0, '#e6e6e6'), (1, '#c8c8c8'))), FLAT(g, '#000000'), normal=.6 if old else .4)
def concrete(dirty=False, wet=False):
    g = G(); base = g.add('fbm2', noise=2, scale_x=8, scale_y=8, folds=0, iterations=6, persistence=.55, offset=0); pits = g.add('voronoi', scale_x=48, scale_y=48, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    h = g.mix(base, pits, None, 2, .35); al = g.colorize(h, grad((0, '#6e6c68'), (.5, '#9a9792'), (1, '#b4b1aa')))
    if dirty: d = g.add('fbm2', noise=2, scale_x=2, scale_y=2, folds=0, iterations=5, persistence=.65, offset=0); al = g.mix(al, g.colorize(d, grad((0, '#4a4236'), (.55, '#ffffff'), (1, '#ffffff'))), None, 2, .8)
    if wet: al = g.mix(al, FLAT(g, '#5a5a5a'), None, 2, .7)
    return g.finish(h, al, g.colorize(h, grad((0, '#f0f0f0'), (1, '#d0d0d0')) if not wet else grad((0, '#3a3a3a'), (1, '#6a6a6a'))), FLAT(g, '#000000'), normal=.55)
def asphalt(wet=False):
    g = G(); agg = g.add('voronoi', scale_x=96, scale_y=96, stretch_x=1, stretch_y=1, intensity=1, randomness=1); fine = g.add('fbm2', noise=0, scale_x=128, scale_y=128, folds=0, iterations=2, persistence=.5, offset=0)
    patch = g.add('fbm2', noise=2, scale_x=3, scale_y=3, folds=0, iterations=4, persistence=.6, offset=0); h = g.mix(agg, fine, None, 4, .5)
    al = g.mix(g.colorize(h, grad((0, '#1e1e20'), (.6, '#38383a'), (1, '#6a6a66'))), g.colorize(patch, grad((0, '#8a8a8a'), (1, '#ffffff'))), None, 2, .5)
    if wet: al = g.mix(al, FLAT(g, '#606060'), None, 2, .8)
    return g.finish(h, al, g.colorize(h, grad((0, '#f4f4f4'), (1, '#dcdcdc')) if not wet else grad((0, '#202020'), (1, '#505050'))), FLAT(g, '#000000'), normal=.7)
def stone(wet=False):
    g = G(); v = g.add('voronoi', scale_x=5, scale_y=5, stretch_x=1, stretch_y=1, intensity=.9, randomness=1); p = g.add('perlin', scale_x=6, scale_y=6, iterations=6, persistence=.8)
    h = g.add('warp', mode=0, amount=.25, eps=.04); g.link(v, 1, h, 0); g.link(p, 0, h, 1); h = g.mix(h, p, None, 4, .5)
    al = g.colorize(h, grad((0, '#4a4640'), (.4, '#7a746a'), (.7, '#9a9286'), (1, '#b6ad9e')))
    if wet: al = g.mix(al, FLAT(g, '#5c5c5c'), None, 2, .75)
    return g.finish(h, al, g.colorize(h, grad((0, '#e0e0e0'), (1, '#b0b0b0')) if not wet else grad((0, '#404040'), (1, '#707070'))), FLAT(g, '#000000'), normal=.8)
def steel(rust=0.0, dirty=False):
    g = G(); br = g.add('noise_anisotropic', scale_x=512, scale_y=2, smoothness=1, interpolation=1); sp = g.add('fbm2', noise=2, scale_x=16, scale_y=16, folds=0, iterations=4, persistence=.5, offset=0)
    h = g.mix(br, sp, None, 4, .25); al = g.colorize(h, grad((0, '#8a8e94'), (1, '#c4c8cc'))); ro = g.colorize(h, grad((0, '#5a5a5a'), (1, '#7a7a7a'))); me = FLAT(g, '#ffffff')
    if rust:
        m = g.add('fbm2', noise=2, scale_x=4, scale_y=4, folds=0, iterations=6, persistence=.65, offset=0); mask = g.colorize(m, grad((0, '#000000'), (1 - rust, '#000000'), (min(1, 1.15 - rust), '#ffffff'), (1, '#ffffff')))
        ru = g.colorize(g.add('fbm2', noise=3, scale_x=24, scale_y=24, folds=0, iterations=3, persistence=.5, offset=0), grad((0, '#4a1e0c'), (.5, '#8a3c16'), (1, '#b8642a')))
        al = g.mix(ru, al, mask); ro = g.mix(FLAT(g, '#f0f0f0'), ro, mask); me = g.mix(FLAT(g, '#000000'), me, mask); h = g.mix(m, h, None, 4, .5)
    if dirty: d = g.add('fbm2', noise=2, scale_x=2, scale_y=2, folds=0, iterations=5, persistence=.65, offset=0); al = g.mix(al, g.colorize(d, grad((0, '#3a342c'), (.5, '#ffffff'), (1, '#ffffff'))), None, 2, .8)
    return g.finish(h, al, ro, me, normal=.35 if not rust else .7)
def glass():
    g = G(); sm = g.add('fbm2', noise=2, scale_x=6, scale_y=6, folds=0, iterations=5, persistence=.6, offset=0)
    return g.finish(FLAT(g, '#808080'), g.colorize(sm, grad((0, '#dfe8ec'), (1, '#f2f8fa'))), g.colorize(sm, grad((0, '#060606'), (.7, '#101010'), (1, '#303030'))), FLAT(g, '#000000'), normal=.05)
def earth(wet=False):
    g = G(); b = g.add('fbm2', noise=2, scale_x=6, scale_y=6, folds=0, iterations=7, persistence=.6, offset=0); peb = g.add('voronoi', scale_x=36, scale_y=36, stretch_x=1, stretch_y=1, intensity=1, randomness=1)
    h = g.mix(b, peb, None, 4, .4); al = g.colorize(h, grad((0, '#3a2a1c'), (.5, '#6a4e34'), (.8, '#8a6c4c'), (1, '#a48a6a')))
    if wet: al = g.mix(al, FLAT(g, '#585858'), None, 2, .7)
    return g.finish(h, al, g.colorize(h, grad((0, '#f8f8f8'), (1, '#e6e6e6')) if not wet else grad((0, '#505050'), (1, '#7a7a7a'))), FLAT(g, '#000000'), normal=.7)
def grass():
    g = G(); bl = g.add('noise_anisotropic', scale_x=96, scale_y=6, smoothness=1, interpolation=1); cl = g.add('fbm2', noise=2, scale_x=5, scale_y=5, folds=0, iterations=5, persistence=.6, offset=0)
    h = g.mix(bl, cl, None, 4, .45); al = g.mix(g.colorize(h, grad((0, '#1a3010'), (.5, '#36601e'), (1, '#5e8a34'))), g.colorize(cl, grad((0, '#b8a060'), (.35, '#ffffff'), (1, '#ffffff'))), None, 2, .5)
    return g.finish(h, al, g.colorize(h, grad((0, '#f0f0f0'), (1, '#c8c8c8'))), FLAT(g, '#000000'), normal=.6)
def fabric():
    g = G(); a = g.add('noise_anisotropic', scale_x=128, scale_y=2, smoothness=1, interpolation=1); b = g.add('noise_anisotropic', scale_x=2, scale_y=128, smoothness=1, interpolation=1)
    h = g.mix(a, b, None, 2, 1.0); fz = g.add('fbm2', noise=2, scale_x=24, scale_y=24, folds=0, iterations=3, persistence=.5, offset=0); h = g.mix(h, fz, None, 4, .3)
    return g.finish(h, g.colorize(h, grad((0, '#3a4a6a'), (1, '#6a7ea6'))), g.colorize(h, grad((0, '#ffffff'), (1, '#e8e8e8'))), FLAT(g, '#000000'), normal=.5)
def wall(kind):
    g = G()
    if kind == 'brick':
        br = g.add('bricks', pattern=0, repeat=1, rows=8, columns=4, row_offset=.5, mortar=.06, bevel=.12, round=0, corner=.1); v = g.add('perlin', scale_x=16, scale_y=16, iterations=4, persistence=.6)
        h = g.mix(br, v, None, 4, .25); al = g.mix(g.colorize(br, grad((0, '#b8b0a2'), (.15, '#8a4a34'), (1, '#9e5a40')), 0), g.colorize(v, grad((0, '#7a7a7a'), (1, '#ffffff'))), None, 2, .5)
        return g.finish(h, al, g.colorize(h, grad((0, '#f0f0f0'), (1, '#d8d8d8'))), FLAT(g, '#000000'), normal=.8)
    p = g.add('fbm2', noise=2, scale_x=12, scale_y=12, folds=0, iterations=6, persistence=.5, offset=0); st = g.add('noise_anisotropic', scale_x=96, scale_y=3, smoothness=1, interpolation=1)
    h = p; al = g.mix(g.colorize(p, grad((0, '#cfc8ba'), (1, '#ece6da'))), g.colorize(st, grad((0, '#a49c8e'), (.3, '#ffffff'), (1, '#ffffff'))), None, 2, .45)   # plaster with water streaks running down
    return g.finish(h, al, g.colorize(h, grad((0, '#f0f0f0'), (1, '#e0e0e0'))), FLAT(g, '#000000'), normal=.3)
def pattern(kind):   # 2026-12-18: tiles, paving and boards (the patterned relief kinds) as Material Maker bricks graphs
    g = G()
    if kind == 'tiles':
        br = g.add('bricks', pattern=0, repeat=1, rows=4, columns=4, row_offset=0, mortar=.035, bevel=.08, round=.02, corner=.05); v = g.add('perlin', scale_x=24, scale_y=24, iterations=3, persistence=.5)
        h = g.mix(br, v, None, 4, .08); al = g.mix(g.colorize(br, grad((0, '#8a8478'), (.2, '#e4ded2'), (1, '#f2ede4')), 0), g.colorize(v, grad((0, '#c8c4bc'), (1, '#ffffff'))), None, 2, .35)
        return g.finish(h, al, g.colorize(br, grad((0, '#e8e8e8'), (.2, '#5a5a5a'), (1, '#4a4a4a'))), FLAT(g, '#000000'), normal=.6)
    if kind == 'paving':
        br = g.add('bricks', pattern=2, repeat=1, rows=8, columns=4, row_offset=.5, mortar=.05, bevel=.15, round=.05, corner=.1); v = g.add('fbm2', noise=2, scale_x=10, scale_y=10, folds=0, iterations=5, persistence=.55, offset=0)
        h = g.mix(br, v, None, 4, .3); al = g.mix(g.colorize(br, grad((0, '#5a564e'), (.2, '#9a948a'), (1, '#b2aca0')), 0), g.colorize(v, grad((0, '#7a766e'), (1, '#ffffff'))), None, 2, .5)
        return g.finish(h, al, g.colorize(h, grad((0, '#f4f4f4'), (1, '#d0d0d0'))), FLAT(g, '#000000'), normal=.9)
    br = g.add('bricks', pattern=0, repeat=1, rows=6, columns=1, row_offset=.5, mortar=.012, bevel=.03, round=0, corner=0)   # boards: long planks with thin gaps
    grain = g.add('noise_anisotropic', scale_x=3, scale_y=160, smoothness=1, interpolation=1); wob = g.add('perlin', scale_x=2, scale_y=6, iterations=4, persistence=.55)
    w = g.add('warp', mode=0, amount=.12, eps=.05); g.link(grain, 0, w, 0); g.link(wob, 0, w, 1)
    h = g.mix(br, w, None, 2, .35); al = g.mix(g.colorize(br, grad((0, '#2a1e14'), (.1, '#8a6440'), (1, '#9a7450')), 0), g.colorize(w, grad((0, '#6a5a4a'), (1, '#ffffff'))), None, 2, .55)
    return g.finish(h, al, g.colorize(h, grad((0, '#d8d8d8'), (1, '#a8a8a8'))), FLAT(g, '#000000'), normal=.7)
LIST = {   # set: (graph, metres per tile, description)
  'mm_wood_new': (lambda: wood(False), 1.2, 'new planed wood'), 'mm_wood_old': (lambda: wood(True), 1.2, 'old weathered wood, cracks and grime'),
  'mm_concrete': (lambda: concrete(), 3.0, 'concrete, pits'), 'mm_concrete_dirty': (lambda: concrete(dirty=True), 3.0, 'dirty concrete'), 'mm_concrete_wet': (lambda: concrete(wet=True), 3.0, 'wet concrete'),
  'mm_asphalt': (lambda: asphalt(), 3.5, 'asphalt, aggregate, patches'), 'mm_asphalt_wet': (lambda: asphalt(True), 3.5, 'wet asphalt'),
  'mm_stone_natural': (lambda: stone(), 2.0, 'natural stone'), 'mm_stone_wet': (lambda: stone(True), 2.0, 'wet natural stone'),
  'mm_steel': (lambda: steel(), 1.0, 'brushed steel'), 'mm_steel_dirty': (lambda: steel(dirty=True), 1.0, 'dirty steel'), 'mm_rust': (lambda: steel(rust=.55), 1.2, 'rusted steel'),
  'mm_glass': (glass, 1.5, 'glass with faint smudges'), 'mm_earth': (lambda: earth(), 3.0, 'earth with pebbles'), 'mm_earth_wet': (lambda: earth(True), 3.0, 'wet earth, mud'),
  'mm_grass_plain': (grass, 2.0, 'grass'), 'mm_fabric': (fabric, .4, 'woven cloth'), 'mm_wall_plaster': (lambda: wall('plaster'), 2.5, 'plastered wall with streaks'), 'mm_wall_brick': (lambda: wall('brick'), 1.8, 'brick wall'),
  'mm_tiles_floor': (lambda: pattern('tiles'), 1.2, 'square floor tiles with grout'), 'mm_paving': (lambda: pattern('paving'), 1.6, 'herringbone paving stones'), 'mm_planks': (lambda: pattern('planks'), 1.2, 'wooden boards with gaps'),
}
os.makedirs(OUT, exist_ok=True); idx = {}
for name, (fn, size, desc) in LIST.items():
    if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
    json.dump(fn(), open(os.path.join(OUT, name + '.ptex'), 'w'), indent=1); idx[name] = {'size': size, 'desc': desc + ' (own Material Maker graph)'}
old = json.load(open(os.path.join(OUT, 'index.json'))) if os.path.exists(os.path.join(OUT, 'index.json')) else {}
json.dump({**old, **idx}, open(os.path.join(OUT, 'index.json'), 'w'), indent=1); print(len(idx), 'graphs in assets/mm_src')
