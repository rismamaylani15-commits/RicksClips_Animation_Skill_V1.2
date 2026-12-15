"""Writes the frontier-town Sculta sources (stores, boardwalk, poles, wires, bunting, props): python3 assets/gen/frontier.py"""
import math, os, random
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
L = lambda pts: "[" + ", ".join(f"({x:.3f}, {y:.3f}, {z:.3f})" for x, y, z in pts) + "]"
A = {}
def store(sign, paint, trim, awn):
    W = 7.0; D = 8.0; up = [(-2.1, -4.0, 4.1), (0.0, -4.0, 4.1), (2.1, -4.0, 4.1)]
    return f"""# Frontier main-street store 7 x 8 m, two storeys (6.2 m) with a false front to 8 m: big lettered sign "{sign}", painted clapboard, shop windows, door, porch roof on posts over the boardwalk, upper windows with trim
body = box({W}, {D}, 6.2, z0=0) | cut(box(1.0, 0.3, 1.5, z0=0, at={L(up)})) | cut(box(2.2, 0.3, 2.2, z0=0.6, at=[(-2.2, -4.0, 0), (2.2, -4.0, 0)])) | cut(box(1.2, 0.3, 2.5, z0=0, at=(0, -4.0, 0))) | mat("siding_paint", color={paint}, roughness=0.75)
siding = box({W+0.04}, 0.04, 0.03, at={L([(0,-4.0,0.35+i*0.32) for i in range(19) if not (0.5 < 0.35+i*0.32 < 3.0)])}) | mat("siding_paint", color={paint}, roughness=0.75)
false_front = box({W+0.3}, 0.25, 2.0, z0=6.2, at=(0, -3.9, 0)) | add(box({W+0.6}, 0.4, 0.22, z0=8.15, at=(0, -3.9, 0))) | add(box(0.3, 0.4, 0.8, z0=7.55, at=[(-{W/2+0.05}, -3.9, 0), ({W/2+0.05}, -3.9, 0)])) | mat("trim_paint", color={trim}, roughness=0.6)
signboard = box({W-1.0}, 0.08, 1.15, z0=6.6, at=(0, -4.06, 0)) | mat("sign_paint", color=(0.94, 0.90, 0.78), roughness=0.7)
lettering = text3d("{sign}", height=0.6, depth=0.05) | rot(90, 0, 0) | align(x, center, 0) | align(z, center, 7.17) | align(y, max, -4.1) | mat("letter_paint", color={trim}, roughness=0.5)
frames = box(1.12, 0.08, 1.62, z0=0, at={L([(x,-3.9,z-0.06) for x,_,z in up])}) | cut(box(0.96, 0.3, 1.46, z0=0, at={L([(x,-3.9,z+0.02) for x,_,z in up])})) | add(box(2.4, 0.1, 2.4, z0=0.5, at=[(-2.2, -3.92, 0), (2.2, -3.92, 0)]) | cut(box(2.2, 0.3, 2.2, z0=0.6, at=[(-2.2, -3.92, 0), (2.2, -3.92, 0)]))) | add(box(1.4, 0.1, 2.6, z0=0, at=(0, -3.92, 0)) | cut(box(1.2, 0.3, 2.5, z0=0, at=(0, -3.92, 0)))) | mat("trim_paint", color={trim}, roughness=0.6)
glass = box(0.96, 0.01, 1.46, z0=0, at={L([(x,-3.88,z+0.02) for x,_,z in up])}) | mat("glass_dark", color=(0.18, 0.24, 0.30), metallic=0.3, roughness=0.08)
shopglass = box(2.2, 0.012, 2.2, z0=0.6, at=[(-2.2, -3.88, 0), (2.2, -3.88, 0)]) | mat("glass", color=(0.72, 0.82, 0.86, 0.25), roughness=0.05, alpha=0.25)
goods = box(1.9, 0.5, 0.8, z0=0.6, at=[(-2.2, -3.4, 0), (2.2, -3.4, 0)]) | add(box(0.3, 0.3, 0.4, z0=1.4, at=[(-2.8, -3.5, 0), (-1.9, -3.5, 0), (1.7, -3.5, 0), (2.6, -3.5, 0)])) | mat("shop_goods", color=(0.70, 0.52, 0.30), roughness=0.8, emissive=(0.12, 0.08, 0.04))
door = box(1.2, 0.06, 2.5, z0=0, at=(0, -3.86, 0)) | cut(box(0.8, 0.1, 1.0, z0=1.3, at=(0, -3.86, 0))) | mat("door_wood", color=(0.36, 0.20, 0.12), roughness=0.55)
porch = box({W+0.2}, 2.6, 0.1, z0=3.05, rot=(-8, 0, 0), at=(0, -5.25, 0)) | mat("awning", color={awn}, roughness=0.8)
posts = box(0.14, 0.14, 3.05, z0=0, at=[(-{W/2-0.1}, -6.4, 0), (0, -6.4, 0), ({W/2-0.1}, -6.4, 0)]) | add(box({W}, 0.12, 0.18, z0=2.85, at=(0, -6.4, 0))) | mat("trim_paint", color={trim}, roughness=0.6)
roof = box({W}, {D}, 0.15, z0=6.2) | mat("roof_tar", color=(0.25, 0.22, 0.20), roughness=0.9)"""
A['store_general'] = store('GENERAL STORE', '(0.80, 0.30, 0.22)', '(0.20, 0.32, 0.22)', '(0.20, 0.45, 0.30)')
A['store_barber'] = store('BARBER', '(0.42, 0.62, 0.78)', '(0.85, 0.82, 0.70)', '(0.75, 0.20, 0.18)')
A['store_hotel'] = store('HOTEL', '(0.88, 0.80, 0.55)', '(0.45, 0.22, 0.14)', '(0.30, 0.42, 0.62)')
A['store_feed'] = store('FEED AND SEED', '(0.55, 0.65, 0.40)', '(0.88, 0.85, 0.75)', '(0.82, 0.55, 0.20)')
A['store_post'] = store('POST OFFICE', '(0.72, 0.70, 0.66)', '(0.18, 0.22, 0.38)', '(0.62, 0.15, 0.15)')
A['boardwalk'] = """# Raised wooden boardwalk 4 m long, 2.6 m deep, 0.3 m high, planks across, a kick board at the street edge (-Y)
planks = box(0.18, 2.6, 0.05, z0=0.25, at=[(-1.9 + i*0.2, 0, 0) for i in range(20)]) | mat("plank", color=(0.55, 0.40, 0.26), roughness=0.8)
joists = box(4.0, 0.12, 0.25, z0=0, at=[(0, -1.2, 0), (0, 0, 0), (0, 1.2, 0)]) | add(box(4.0, 0.05, 0.25, z0=0.0, at=(0, -1.3, 0))) | mat("plank_dark", color=(0.38, 0.27, 0.17), roughness=0.85)"""
A['dirt_road'] = """# Dirt street segment 10 m wide, 4 m long, top at z = 0 (the dirt texture adds pebbles and ruts)
road = box(10, 4, 0.1, z0=-0.1) | mat("dirt", color=(0.66, 0.44, 0.28), roughness=0.95)"""
A['utility_pole'] = """# Wooden utility pole 8 m with crossarm, braces and glass insulators (wires run along X at z = 7.45)
pole = cone(0.14, 0.1, 8.0, segs=14, z0=0) | mat("bark_pole", color=(0.40, 0.30, 0.22), roughness=0.9)
arm = box(0.12, 2.0, 0.12, z0=7.3) | add(box(0.05, 0.7, 0.05, rot=(40, 0, 0), at=(0, -0.3, 7.05))) | add(box(0.05, 0.7, 0.05, rot=(-40, 0, 0), at=(0, 0.3, 7.05))) | mat("plank_dark", color=(0.38, 0.27, 0.17), roughness=0.85)
insulators = cyl(0.035, 0.12, segs=12, z0=7.42, at=[(0, -0.85, 0), (0, -0.3, 0), (0, 0.3, 0), (0, 0.85, 0)]) | mat("glass_green", color=(0.35, 0.65, 0.55), roughness=0.15)"""
sag = [(x, 0, 7.5 - 0.45 * (1 - (x / 5) ** 2)) for x in [-5, -3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75, 5]]
A['wire_span'] = "# Wires between two utility poles 10 m apart (place at the midpoint, along X): four sagging lines\nwires = " + " | add(".join(f"tube({L([(x, y, z) for x, _, z in sag])}, r=0.012)" for y in (-0.85, -0.3, 0.3, 0.85)) + ")" * 3 + ' | mat("wire", color=(0.08, 0.08, 0.08), roughness=0.6)'
fl = [(-4.6 + i * 0.55, 0, 0) for i in range(17)]
def flags(pts, drop): return " | add(".join([f"extrude2d([({x-0.18:.2f}, {-drop-0.02:.2f}), ({x+0.18:.2f}, {-drop-0.02:.2f}), ({x:.2f}, {-drop-0.42:.2f})], -0.01, 0.01)" for x, _, _ in pts]) + ")" * (len(pts) - 1)
sagy = lambda x: 0.48 * (1 - (x / 5) ** 2)
def colour(pts, name, rgb): return f'{name} = ' + " | add(".join([f"extrude2d([({x-0.18:.2f}, {-sagy(x)-0.02:.2f}), ({x+0.18:.2f}, {-sagy(x)-0.02:.2f}), ({x:.2f}, {-sagy(x)-0.42:.2f})], -0.01, 0.01)" for x, _, _ in pts]) + ")" * (len(pts) - 1) + f' | rot(90, 0, 0) | mat("flag_{name}", color={rgb}, roughness=0.8, double_sided=true)'
A['bunting'] = "\n".join(["# String of pennant flags 10 m (place at the height wanted, along X; flags hang below the sagging line)",
  'line = tube([(-5, 0, 0), (-2.5, 0, -0.36), (0, 0, -0.48), (2.5, 0, -0.36), (5, 0, 0)], r=0.008) | mat("wire", color=(0.15, 0.12, 0.10), roughness=0.6)',
  colour(fl[0::4], 'red', '(0.85, 0.15, 0.15)'), colour(fl[1::4], 'blue', '(0.15, 0.35, 0.80)'), colour(fl[2::4], 'yellow', '(0.95, 0.78, 0.15)'), colour(fl[3::4], 'white', '(0.95, 0.94, 0.90)')])
A['barrel'] = """# Wooden barrel 0.9 m with iron hoops
body = revolve([(0, 0), (0.25, 0), (0.3, 0.2), (0.32, 0.45), (0.3, 0.7), (0.25, 0.9), (0, 0.9)], segs=28) | mat("oak", color=(0.55, 0.36, 0.20), roughness=0.7)
hoops = torus(0.282, 0.012, at=(0, 0, 0.12)) | add(torus(0.318, 0.012, at=(0, 0, 0.35))) | add(torus(0.318, 0.012, at=(0, 0, 0.55))) | add(torus(0.282, 0.012, at=(0, 0, 0.78))) | mat("iron", color=(0.18, 0.18, 0.18), metallic=0.8, roughness=0.5)"""
wh = [(wx, wy, 0.52) for wx in (-0.8, 0.85) for wy in (-0.72, 0.72)]
A['wagon'] = f"""# Delivery wagon 3.2 m: bed with sides, light trim, spoked wheels, shafts (front at +X)
bed = box(2.4, 1.3, 0.12, z0=0.8) | add(box(2.4, 0.06, 0.45, z0=0.92, at=[(0, -0.62, 0), (0, 0.62, 0)])) | add(box(0.06, 1.3, 0.45, z0=0.92, at=[(-1.17, 0, 0), (1.17, 0, 0)])) | mat("wagon_paint", color=(0.20, 0.40, 0.72), roughness=0.6)
trim = box(2.44, 0.07, 0.08, z0=1.35, at=[(0, -0.63, 0), (0, 0.63, 0)]) | mat("trim_paint", color=(0.95, 0.90, 0.75), roughness=0.6)
wheels = torus(0.5, 0.04, rot=(90, 0, 0), at={L(wh)}) | add(cyl(0.08, 0.18, segs=16, axis=y, at={L(wh)})) | mat("wheel_red", color=(0.78, 0.14, 0.12), roughness=0.6)
spokes = box(0.03, 0.03, 0.9, rot=(0, 0, 0), at={L(wh)}) | add(box(0.03, 0.03, 0.9, rot=(0, 60, 0), at={L(wh)})) | add(box(0.03, 0.03, 0.9, rot=(0, 120, 0), at={L(wh)})) | mat("wheel_red", color=(0.78, 0.14, 0.12), roughness=0.6)
axle = cyl(0.04, 1.5, segs=10, axis=y, at=[(-0.8, 0, 0.52), (0.85, 0, 0.52)]) | add(box(1.8, 0.07, 0.07, z0=0.68, at=[(2.0, -0.4, 0), (2.0, 0.4, 0)])) | mat("plank_dark", color=(0.38, 0.27, 0.17), roughness=0.85)"""
A['hitching_post'] = """# Hitching rail 2.4 m
rail = box(2.4, 0.1, 0.1, z0=0.95) | add(box(0.12, 0.12, 1.0, z0=0, at=[(-1.1, 0, 0), (1.1, 0, 0)])) | mat("plank_dark", color=(0.38, 0.27, 0.17), roughness=0.85)"""
random.seed(5); pp = [(random.uniform(-1.4, 1.4), random.uniform(-1.4, 1.4), 0.003 + 0.002 * i) for i in range(24)]
A['paper_litter'] = f"""# Scattered paper slips over 3 x 3 m (tickets, flyers): flat sheets lying on the floor
paper = box(0.15, 0.1, 0.003, at={L(pp[0::2])}) | mat("paper", color=(0.94, 0.91, 0.82), roughness=0.9)
slips = box(0.12, 0.07, 0.003, rot=(0, 0, 35), at={L(pp[1::2])}) | mat("paper_pink", color=(0.92, 0.78, 0.72), roughness=0.9)"""
for k, v in A.items(): open(os.path.join(OUT, k + '.sculta'), 'w').write(v.strip() + '\n')
print(len(A), 'sources written')
