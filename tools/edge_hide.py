# EDGE HIDE (CB 2026-12-20, Norton: "ada karakter yang terpotong. Mulai sekarang perketat QC.")
# After `film_plan.py check` has baked out/plan/, find every figure that the frame edge cuts (part in, part out) during a take.
# A figure that is NOT the take's subject is hidden for that whole take (visible False on its first frame, back on the next cut),
# so it changes only on a cut (no pop-in). A cut SUBJECT is listed and the script exits 1: that needs new staging, not hiding.
#   python tools/edge_hide.py <film.json> [--dry]      then run film_plan.py check again (rebuild does both)
import json, math, os, sys
FILM = os.path.abspath(sys.argv[1]); EP = os.path.dirname(FILM); DRY = '--dry' in sys.argv
F = json.load(open(FILM)); P = json.load(open(os.path.join(EP, 'out/plan/performance_baked.json')))
C = json.load(open(os.path.join(EP, 'out/plan/camera_baked.json')))['frames']
W, H = F.get('size', [1080, 1920]) if isinstance(F.get('size'), list) else (1080, 1920)
KEEP = set(F.get('edge_keep', []))   # film.json "edge_keep": the leads, never hidden; a cut lead is restaged
X = {w for g in F.get('passersby', []) for w in g.get('who', [])}   # passers-by walk through the edges on purpose
sub = lambda a, b: [a[i] - b[i] for i in range(3)]; dot = lambda a, b: sum(a[i] * b[i] for i in range(3))
cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def nrm(a): l = math.sqrt(dot(a, a)) or 1; return [v / l for v in a]
def state(w, f):
    for r in P[w]:
        if r['f0'] <= f <= r['f1']: return r['state']
def angles(c, p):   # horizontal angles of the figure's card corners from the lens axis, and the half field of view
    fw = nrm(sub(c['aim'], c['pos'])); r = nrm(cross(fw, [0, 0, 1])); out = []
    for dx in (-.28, .28):
        for z in (.9, 1.75):
            d = sub([p[0] + r[0] * dx, p[1] + r[1] * dx, p[2] + z], c['pos']); out.append(math.atan2(dot(d, r), dot(d, fw)))
    return out, math.atan(math.tan(math.radians(c['fov_v']) / 2) * W / H)
def inside(c, p):   # share of the figure's width inside the frame (card half width .28 m, hip to hat top), None if behind the lens
    fw = nrm(sub(c['aim'], c['pos'])); r = nrm(cross(fw, [0, 0, 1])); tv = math.tan(math.radians(c['fov_v']) / 2); th = tv * W / H; xs = []
    for dx in (-.28, .28):
        for z in (.9, 1.75):
            d = sub([p[0] + r[0] * dx, p[1] + r[1] * dx, p[2] + z], c['pos']); zz = dot(d, fw)
            if zz <= .05: return None
            xs.append(dot(d, r) / (zz * th))
    lo, hi = min(xs), max(xs); return max(0, min(hi, 1) - max(lo, -1)) / ((hi - lo) or 1), hi > 1
takes, cut = {}, {}
for c in C: takes.setdefault(c['take'], []).append(c)
for t, cs in takes.items():
    for w in P:
        if w in X: continue
        for c in cs:
            s = state(w, c['f'])
            if not s or not s.get('visible', True) or s.get('place') not in (None, c['place']): continue
            q = inside(c, s.get('pos') or [0, 0, 0])
            if q and .02 < q[0] < .98: cut.setdefault((t, w), []).append((c['f'], c['subject'] == w, 'right' if q[1] else 'left'))
hid, bad, panned = [], [], []
for (t, w), rows in cut.items():
    f0, f1 = takes[t][0]['f'], takes[t][-1]['f']
    if len(rows) < 4: continue   # frame_checks needs 4 bad frames: a figure walking out of shot grazes the edge for a moment
    if any(r[1] for r in rows) or w in KEEP:   # a lead: pan the live station just enough to bring the whole figure in (not a follow station)
        T = next(x for x in F['takes'] if x['id'] == t); done = set()
        for f, _, _ in rows:
            c = C[f]; S = T['stations'][c['station']]; s = state(w, f)
            if c['station'] in done or S.get('follow'): continue
            ang, hf = angles(c, s['pos']); lim = hf * .9
            if max(ang) - min(ang) > 2 * lim: continue
            d = -(max(ang) - lim) if max(ang) > lim else (-lim - min(ang)) if min(ang) < -lim else 0
            if not d: continue
            worst = max((x for x in rows if C[x[0]]['station'] == c['station']), key=lambda x: max(abs(v) for v in angles(C[x[0]], state(w, x[0])['pos'])[0]))
            ang, hf = angles(C[worst[0]], state(w, worst[0])['pos']); d = -(max(ang) - lim) if max(ang) > lim else (-lim - min(ang)) if min(ang) < -lim else 0
            if abs(d) > math.radians(15): continue   # a bigger pan loses the shot: restage by hand
            vx, vy = S['aim'][0] - S['pos'][0], S['aim'][1] - S['pos'][1]; cs, sn = math.cos(d), math.sin(d)
            aim2 = [S['pos'][0] + vx * cs - vy * sn, S['pos'][1] + vx * sn + vy * cs, S['aim'][2]]; cw = C[worst[0]]
            sj = cw['subject'] if cw['subject'] in P and cw['subject'] != w else None; sjs = sj and state(sj, worst[0])
            if sjs and sjs.get('visible', True):   # the shot's own subject stays whole in the frame
                q = inside({**cw, 'aim': [cw['pos'][0] + (aim2[0] - S['pos'][0]), cw['pos'][1] + (aim2[1] - S['pos'][1]), cw['aim'][2]]}, sjs['pos'])
                if not q or q[0] < .98: continue
            S['aim'] = aim2; done.add(c['station']); panned.append(f"{t} station {c['station']} panned {math.degrees(d):+.1f} deg for {w}")
        if done: continue
        bad.append(f"{t} {w} (subject) cut by the {rows[0][2]} edge f{rows[0][0]}-{rows[-1][0]}"); continue
    hid.append(f"{t} {w} hidden f{f0}-{f1} (cut by the {rows[0][2]} edge f{rows[0][0]}-{rows[-1][0]})")
    F['acts'].append({'who': w, 'at': f0, 'visible': False, 'edge_hide': True})
    s1 = state(w, f1 + 1) if f1 + 1 < len(C) else None
    if s1 and s1.get('visible', True): F['acts'].append({'who': w, 'at': f1 + 1, 'visible': True, 'edge_hide': True})
print('\n'.join(hid + panned) or 'edge_hide: no figure cut by the edge'); print('\n'.join('SUBJECT CUT: ' + b for b in bad))
if not DRY and (hid or panned): json.dump(F, open(FILM, 'w'), indent=1, ensure_ascii=False)
sys.exit(2 if panned else 1 if bad else 0)   # 2: panned, run the plan check and this again
