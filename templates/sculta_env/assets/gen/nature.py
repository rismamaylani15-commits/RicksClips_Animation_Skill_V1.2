"""Writes the nature Sculta sources (grass tufts, flower clumps, round cartoon tree, poplar): python3 assets/gen/nature.py"""
import math, os, random
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
A = {}
def blades(n, rad, hmin, hmax, wid, seed):
    """n thin tapered blades in a clump: each an extruded leaf profile, stood up, turned and leaned outward"""
    r = random.Random(seed); out = []
    for i in range(n):
        a = r.uniform(0, 360); d = r.uniform(0, rad); h = r.uniform(hmin, hmax); w = wid * r.uniform(0.8, 1.2); lean = r.uniform(8, 28)
        x, y = d * math.cos(math.radians(a)), d * math.sin(math.radians(a))
        prof = f"[({-w:.3f}, 0), ({w:.3f}, 0), ({w*0.45:.3f}, {h*0.6:.3f}), ({w*0.1:.3f}, {h:.3f}), ({-w*0.3:.3f}, {h*0.55:.3f})]"
        out.append(f"extrude2d({prof}, -0.002, 0.002) | rot(90, 0, 0) | rot({lean:.1f}, 0, 0) | rot(0, 0, {a:.1f}) | move({x:.3f}, {y:.3f}, 0)")
    return " | add(".join(out) + ")" * (n - 1)
A['grass_tuft'] = f"""# Grass tuft 0.5 m wide, blades 0.25-0.5 m, bright meadow green (material 'grass_blade' sways in the wind)
blades = {blades(14, 0.18, 0.25, 0.5, 0.018, 1)} | mat("grass_blade", color=(0.36, 0.66, 0.16), roughness=0.7, double_sided=true)
dark = {blades(8, 0.12, 0.18, 0.35, 0.016, 2)} | mat("grass_blade_dark", color=(0.22, 0.48, 0.12), roughness=0.75, double_sided=true)"""
def flowers(pts, col, petal, seed):
    r = random.Random(seed); stems = []; heads = []; hearts = []
    for (x, y) in pts:
        h = r.uniform(0.22, 0.4)
        stems.append(f"cyl(0.004, {h:.3f}, segs=6, z0=0, at=({x:.3f}, {y:.3f}, 0))")
        heads.append(f"sphere({petal:.3f}, segs=10, rings=4, at=({x:.3f}, {y:.3f}, {h:.3f})) | scale(1, 1, 0.25)")
        hearts.append(f"sphere({petal*0.35:.3f}, segs=8, rings=4, at=({x:.3f}, {y:.3f}, {h+0.004:.3f}))")
    j = lambda xs: " | add(".join(xs) + ")" * (len(xs) - 1)
    return j(stems), j(heads), j(hearts)
s1, h1, c1 = flowers([(0.05, 0.02), (-0.08, 0.06), (0.1, -0.09)], None, 0.035, 3)
s2, h2, c2 = flowers([(-0.12, -0.1), (0.15, 0.1)], None, 0.028, 4)
s3, h3, c3 = flowers([(0.0, -0.15), (-0.15, 0.12)], None, 0.025, 5)
A['flowers'] = f"""# Meadow flower clump 0.4 m: white daisies, yellow buttercups, blue cornflowers on thin stems
stems = {s1} | add({s2}) | add({s3}) | mat("grass_blade", color=(0.30, 0.58, 0.16), roughness=0.7)
daisies = {h1} | mat("petal_white", color=(0.97, 0.96, 0.92), roughness=0.6)
hearts = {c1} | add({h2}) | mat("petal_yellow", color=(0.98, 0.80, 0.15), roughness=0.6)
blue = {h3} | mat("petal_blue", color=(0.35, 0.50, 0.95), roughness=0.6)"""
r = random.Random(11); cl = []
for i in range(46):
    a = i * 2.39996; f = math.sqrt((i + 0.5) / 46); z = 3.3 + 1.3 * (r.random() - 0.4) * (1 - f * 0.6)
    cl.append((1.75 * f * math.cos(a), 1.75 * f * math.sin(a), z + 0.4 * (1 - f)))
P = lambda pts: "[" + ", ".join(f"({x:.3f}, {y:.3f}, {z:.3f})" for x, y, z in pts) + "]"
A['tree_round'] = f"""# Cartoon broadleaf tree 5.4 m: short trunk with three limbs, a dense round crown of 46 leaf clumps (bright, two greens)
trunk = cone(0.22, 0.14, 2.6, segs=16, z0=0) | add(cyl(0.08, 1.3, segs=10, rot=(0, 35, 0), at=(0.35, 0, 2.5))) | add(cyl(0.07, 1.2, segs=10, rot=(0, -38, 20), at=(-0.32, 0.1, 2.55))) | add(cyl(0.06, 1.1, segs=10, rot=(30, 0, 0), at=(0, -0.3, 2.6))) | mat("bark", color=(0.42, 0.28, 0.17), roughness=0.95)
leaves = sphere(0.62, segs=14, rings=9, at={P(cl[0::2])}) | mat("leaf", color=(0.30, 0.60, 0.16), roughness=0.8)
leaves_dark = sphere(0.55, segs=14, rings=9, at={P(cl[1::2])}) | mat("leaf_dark", color=(0.20, 0.45, 0.12), roughness=0.8)"""
pc = [(0.12 * math.cos(i * 2.1), 0.12 * math.sin(i * 2.1), 1.4 + i * 0.55) for i in range(10)]
A['poplar'] = f"""# Lombardy poplar 7.5 m: slim trunk and a tall narrow crown of stacked leaf clumps (columnar silhouette)
trunk = cone(0.16, 0.08, 3.0, segs=12, z0=0) | mat("bark", color=(0.42, 0.30, 0.20), roughness=0.95)
leaves = """ + " | add(".join([f"sphere({0.62 - 0.035 * abs(i - 4):.3f}, segs=12, rings=10, at=({x:.3f}, {y:.3f}, {z:.3f})) | scale(1, 1, 1.6)" for i, (x, y, z) in enumerate(pc)]) + ")" * (len(pc) - 1) + """ | mat("leaf", color=(0.24, 0.52, 0.16), roughness=0.8)"""
for k, v in A.items(): open(os.path.join(OUT, k + '.sculta'), 'w').write(v.strip() + '\n')
print(len(A), 'sources written')
