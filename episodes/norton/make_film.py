# Generates film.json for "Norton" (Joshua Norton, San Francisco 1850s-1880: the bankrupt who declared himself Emperor, and the city played along).
# Pattern: episodes/dexter/make_film.py. Edit here, then: bash rebuild.sh (or python make_film.py && python ../../tools/film_plan.py check film.json)
import json
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def WI(i, d=0):   # word index -> ["word", n(, d)]: the n-th time that word is said (lower case), so a repeated word is never ambiguous
    k = KEYS[i]; n = KEYS[:i + 1].count(k); return [k, n, d] if d else [k, n]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
A = lambda i, d=0: frame_of(WI(i, d))
def cam(at, pos, aim, framing, subject, word=True, hold=0.4, lead=4, shows=None, travel=None, whip=False, follow=None):
    if isinstance(at, int) and at > 300000: at = at   # (int frames pass through)
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    d = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5
    k = (0.28 if framing == "C" else 0.46) * min(d, 4) * (0.45 if d < 3 else 1) * (0.4 if d > 10 else 1) * (1 if len(str(at)) % 2 else -1); nx, ny = (-(aim[1] - pos[1]) / (d or 1), (aim[0] - pos[0]) / (d or 1))
    s["drift"] = [0, 0, 0] if framing == "C" else [round(nx * k, 4), round(ny * k, 4), 0]   # a close shot only pushes in: a sideways drift 1 m from a card turns it and slides its feet (frame_checks)
    if at != 0 and lead: s.setdefault("travel", 0.55)
    if at != 0: s["lead"] = lead
    if word and isinstance(at, list): s["word"] = at[0]
    if shows: s["shows"] = shows
    if follow: s["follow"] = follow
    if travel: s["travel"] = travel
    if whip: s["whip"] = True; s.pop("travel", None); s["hold"] = min(hold, 0.3)
    if whip and isinstance(at, list): s["at"] = frame_of([at[0], at[1], (at[2] if len(at) > 2 else 0) - 12]); s.pop("word", None); s["lead"] = 0   # the whip lands 12 f before its word (kripik pattern)
    return s
wide = lambda x, y=0.4, back=3.2, z=1.35: ([x, y - min(back, 2.7), max(z, 1.3)], [x, y, 1.0])   # aim low: faces sit above the caption band
FACE = lambda x, y, hz=1.5, side=0.0: ([x + side * .7, y - 1.35, hz], [x, y, hz - .05])   # close enough that a neighbour 1 m away is fully out of frame
LOW = lambda x, y, hz=1.5: ([x + .25, y - 1.6, .75], [x, y, hz - .1])   # the hero angle: a little below the chin, looking up
# FILM STAGING (CB 2026-12-20: "Buat videonya seperti film bukan hanya karakter yang berdiri menghadap kamera. Buat adegan adegan sesuai VO").
# Every sentence is an action with its steps; the camera uses side, tracking (follow), over-the-shoulder, POV, inserts, 3/4 closes and high or low angles.
# Characters look at each other or at things, never at the lens, except the last punchline.
def unit(dx, dy): d = (dx * dx + dy * dy) ** .5 or 1; return dx / d, dy / d
def C3(p, hz=1.5, side=1, d=1.25):   # a 3/4 close: the lens off to one side, the face turned to whoever it looks at
    return [p[0] + side * d * .62, p[1] - d * .78, hz], [p[0], p[1], hz - .05]
def SIDE(p, side=1, d=2.0, hz=1.35, ay=0):   # a side shot: the figure in profile, its whole body and what it walks to
    return [p[0] + side * d, p[1] + ay - .35, hz], [p[0], p[1] + ay, 1.0]
def OTS(a, b, side=1, hz=1.62):   # from a's shoulder onto b: the lens beside a, a itself just out of frame (a shoulder cut by the edge FAILs frame_checks, CB: no cut figures)
    ux, uy = unit(b[0] - a[0], b[1] - a[1]); px, py = -uy * side, ux * side
    return [a[0] - ux * .3 + px * .75, a[1] - uy * .3 + py * .75, hz], [b[0], b[1], 1.3]
def POV(a, t, hz=1.6):   # through a's eyes onto t
    ux, uy = unit(t[0] - a[0], t[1] - a[1]); return [a[0] + ux * .15, a[1] + uy * .15, hz], list(t)
def HIGH(p, d=1.7, hz=3.3):   # from above: the situation, a figure small and beaten
    return [p[0] + .5, p[1] - d, hz], [p[0], p[1], .35]
def LOWA(p, side=1, hz=.72):   # from below: the hero
    return [p[0] + side * .55, p[1] - 1.5, hz], [p[0], p[1], 1.45]
# marks (plan metres; the camera looks along +Y)
NOR, WAR, WAR2, BOARD = [0.3, 2.4, 0], [-1.6, 4.3, 0], [1.9, 4.4, 0], [-1.9, 3.05]
POL, KEP = [1.15, 2.45, 0], [2.4, 3.2, 0]
DAG0, DAG = [-2.3, 3.4, 0], [-0.2, 2.5, 0]
NOR_K, EDI, NOR_K0 = [0.45, 1.75, 0], [-1.05, 2.05, 0], [0.9, 3.0, 0]
NOR_P = [0.15, 1.25, 0]   # at the press lever, clear of the desk pedestal (x -0.43..-0.07)
NOR_T, PEM = [-0.25, 1.35, 0], [0.75, 2.8, 0]
NOR_J = [0.55, 2.0, 0]
NOR3a, NOR3 = [-1.0, 6.2, 0], [-1.0, 2.75, 0]
ARR0, POL0, NOR_A = [-0.3, 3.4, 0], [1.15, 4.6, 0], [0.5, 2.3, 0]   # the policeman comes down the street, across the side camera
takes = [
  {"id": "t0_hook", "place": "jalan", "stations": [   # mid-action: the self-made Emperor raises his sword at the crowd; he struts; the town bows
    cam(0, *LOWA(NOR, 1), "M", "norton"),
    cam(WI(2), *SIDE(NOR, -1, 2.2), "M", "norton", whip=True),
    cam(WI(4), *SIDE([-0.6, 2.6, 0], 1, 2.4), "M", "norton", whip=True, follow="norton"),
    cam(WI(7), *OTS([-0.6, 2.6, 0], [0.15, 4.35, 0], 1), "M", "warga", whip=True),
    cam(WI(10), *C3(WAR2, 1.48, 1), "C", "warga2", whip=True)]},
  {"id": "t1_wharf", "place": "pelabuhan", "stations": [   # San Francisco 1850s; the merchant walks his wharf, buys up the rice; the other ships; the crash
    cam(A(12, -6), [-0.6, -2.6, 3.4], [-2.4, 1.0, 1.0], "W", "sign", None, lead=0, shows=["sign"], travel=1.0),
    cam(WI(15), *SIDE([-1.2, 3.0, 0], 1, 2.0), "M", "norton_dagang", whip=True, follow="norton_dagang"),
    cam(WI(19), *OTS(DAG, [1.0, 3.7, 0], -1), "M", "rice", shows=["rice"], whip=True),
    cam(WI(23), [1.6, 1.9, 1.5], [1.0, 3.7, .7], "O", "rice", shows=["rice"], whip=True),
    cam(WI(25), *POV(DAG, [5.0, 15.0, 2.6]), "W", "ships", shows=["ships"], whip=True, travel=1.0),
    cam(WI(28), *C3(DAG, 1.5, -1), "C", "norton_dagang", whip=True),
    cam(WI(30), [2.3, 1.0, 1.55], [2.9, 2.2, 1.5], "O", "price", shows=["price"], whip=True),
    cam(WI(31, 3), *SIDE(DAG, -1, 2.3), "M", "norton_dagang", whip=True),
    cam(WI(33), *HIGH(DAG, 2.8, 2.2), "M", "norton_dagang", whip=True)]},
  {"id": "t2_paper", "place": "koran", "stations": [   # years later: in through the office, the letter slapped on the desk, the proclamation, the editor prints it
    cam(A(35, -6), [-1.2, 1.4, 1.95], [-1.5, 3.4, 1.9], "O", "calendar", None, lead=0, shows=["calendar"]),
    cam(WI(40), [0.2, 0.3, 1.45], [0.7, 2.4, 1.1], "M", "norton", whip=True, follow="norton"),
    cam(WI(42), *OTS(EDI, NOR_K, -1), "M", "norton", shows=["desk"], whip=True),
    cam(WI(45), *LOWA(NOR_K, 1), "M", "norton", whip=True),
    cam(WI(49), [-0.2, 0.6, 1.6], [-1.05, 2.05, 1.3], "M", "editor", whip=True),
    cam(WI(51), *C3(EDI, 1.5, -1), "C", "editor", whip=True),
    cam(WI(54), [-0.7, 0.85, 1.35], [-0.85, 1.38, .8], "O", "desk", shows=["desk"], whip=True)]},
  {"id": "t3_street", "place": "jalan", "stations": [   # the town laughs over the paper; he marches past them, serious; the decrees go up on the board
    cam(A(57, -6), *C3([0.2, 3.5, 0], 1.45, 1, 2.3), "M", "warga", None, lead=0),
    cam(WI(59), *SIDE([-1.0, 4.6, 0], 1, 2.6), "M", "norton", whip=True, follow="norton"),
    cam(WI(64), *SIDE([-1.0, 5.2, 0], 1, 2.6), "M", "norton", whip=True, follow="norton"),   # the march from the side: a walk toward the lens slides its feet
    cam(WI(68), *SIDE(NOR3, -1, 1.9, 1.1), "M", "norton", whip=True),
    cam(WI(71), *C3(NOR3, 1.45, 1, 2.4), "M", "board", shows=["board"], whip=True),
    cam(WI(74), [-1.55, 1.8, 1.75], [-1.9, 3.05, 1.75], "O", "board", shows=["board"], whip=True),
    cam(WI(76), *C3([-0.35, 3.5, 0], 1.45, 1, 1.6), "M", "warga", whip=True),
    cam(WI(81), [-1.55, 1.8, 1.75], [-1.9, 3.05, 1.75], "O", "board", shows=["board"], whip=True),
    cam(WI(82), [-1.25, 0.6, 1.7], [-1.0, 30.0, 1.3], "W", "bay", shows=["bay"], whip=True),
    cam(WI(84), [0.6, -0.6, 1.9], [0.0, 30.0, 2.6], "W", "bay", shows=["bay"], lead=4, travel=1.6)]},
  {"id": "t4_press", "place": "koran", "stations": [   # he even prints his own money: the lever pulled, the notes come off the press
    cam(A(87, -6), [0.95, -0.35, 1.45], [0.45, 1.85, 1.1], "M", "norton", None, lead=0, shows=["press"]),
    cam(WI(90), [1.55, 0.75, 1.3], [2.0, 1.35, .85], "O", "notes", shows=["notes"], whip=True)]},
  {"id": "t5_shop", "place": "toko", "stations": [   # and some shops take it: the note slid over the counter, the shopkeeper looks, smiles, takes it
    cam(A(92, -6), *C3(NOR_T, 1.5, -1, 1.4), "M", "pemilik", None, lead=0, shows=["counter"]),
    cam(WI(96), *C3(PEM, 1.5, -1), "C", "pemilik", whip=True)]},
  {"id": "t6_arrest", "place": "jalan", "stations": [   # a policeman catches up with him and grabs his arm; the town is furious; the chief frees him; from then on, the salute
    cam(A(97, -6), *SIDE([-0.3, 3.4, 0], 1, 2.8), "M", "norton", None, lead=0, follow="norton"),
    cam(WI(101), *SIDE([0.7, 2.45, 0], -1, 2.4), "M", "polisi", whip=True),
    cam(WI(103), [1.32, -0.08, 1.5], [0.72, 2.42, 1.3], "M", "polisi", whip=True),
    cam(WI(105), *OTS(POL, [0.15, 3.5, 0], 1), "W", "warga", whip=True),
    cam(WI(107), [1.35, -0.25, 1.45], [0.95, 2.75, 1.15], "M", "kepala", whip=True),
    cam(WI(111), *SIDE([-0.4, 2.0, 0], -1, 2.6), "M", "norton", whip=True, follow="norton")]},
  {"id": "t7_fall", "place": "senja", "stations": [   # 1880, dusk: he walks slowly, stumbles, falls and lies still
    cam(A(119, -6), [0.8, -2.0, 1.8], [0.2, 4.0, 1.2], "W", "norton", None, lead=0),
    cam(WI(121), *SIDE([0.3, 2.6, 0], 1, 2.3, 1.0), "M", "norton", whip=True),
    cam(WI(126), [0.3, 1.2, 2.3], [0.3, 2.45, 0.1], "C", "norton", whip=True, travel=0.8)]},
  {"id": "t8_funeral", "place": "pemakaman", "stations": [   # tens of thousands at his funeral, from above; a mourner's face
    cam(A(127, -6), [0.0, -3.0, 5.5], [0.0, 9.0, 1.0], "W", "hearse", None, lead=0, shows=["hearse"], travel=1.4),
    cam(WI(132), *C3([1.6, 4.6, 0], 1.48, -1), "C", "warga2", whip=True, travel=1.0)]},
  {"id": "t9_bridge", "place": "jembatan", "stations": [   # the twist: the plaque, the Emperor seen from behind looking at his bridge, then the punchline to the lens
    cam(A(133, -6), [-1.45, 1.45, 1.35], [-1.9, 2.33, 1.25], "O", "plaque", None, lead=0, shows=["plaque"]),
    cam(WI(135), [NOR_J[0] + .35, NOR_J[1] - 1.1, 1.6], [0.0, 160.0, 60.0], "W", "bridge", shows=["bridge"], whip=True, travel=1.2),
    cam(WI(138), [0.9, -1.6, 1.6], [0.0, 160.0, 25.0], "W", "bridge", shows=["bridge"], whip=True, travel=1.6),
    cam(WI(142), *FACE(0.55, 2.0, 1.5, 0.1), "C", "norton", whip=True)]},
]
# every whip station is a real CUT (a new take in the same place): film editing, an angle change every 2-4 s (CB 2026-12-20)
_split = []
for t in takes:
    cur = {"id": t["id"], "place": t["place"], "stations": []}
    for st in t["stations"]:
        if st.pop("whip", False) and cur["stations"]:
            if frame_of(st["at"]) + 12 - st.get("lead", 0) - frame_of(cur["stations"][0]["at"]) < 60: continue   # under 2 s since the last cut: skip this angle
            _split.append(cur); cur = {"id": "%s_%d" % (t["id"], len(_split)), "place": t["place"], "stations": []}
            st["at"] = frame_of(st["at"]) + 12 - st.get("lead", 0); st.pop("travel", None); st["lead"] = 0; st.pop("hold", None)   # the cut lands on the word
        cur["stations"].append(st)
    _split.append(cur)
takes = _split
TK = {t["id"]: i for i, t in enumerate(takes)}
END = A(142) + 90
starts = [frame_of(t["stations"][0]["at"]) for t in takes] + [END]
for ti, t in enumerate(takes):   # long rests keep moving: a new angle every 1.5 s (sideways and closer), the word stays at rest
    S, out = t["stations"], []
    for i, st in enumerate(S):
        out.append(st); a0 = frame_of(st["at"]); a1 = frame_of(S[i + 1]["at"]) if i + 1 < len(S) else starts[ti + 1]
        if a1 - a0 < 62 or (ti == len(takes) - 1 and i == len(S) - 1) or ((st["aim"][0] - st["pos"][0]) ** 2 + (st["aim"][1] - st["pos"][1]) ** 2) ** .5 > 15: continue
        p, q = st["pos"], st["aim"]; dx, dy = q[0] - p[0], q[1] - p[1]; D_ = (dx * dx + dy * dy) ** .5 or 1; nx, ny = -dy / D_, dx / D_
        for j, fa in enumerate(range(a0 + 30, a1 - 50, 45)):
            side = (0.45 if (i + j) % 2 == 0 else -0.45) * (0.7 if D_ > 3.5 else 0.4); k = (-0.25 if j % 2 == 0 else 0.15) if D_ < 15 else 0.0
            if st["framing"] == "C": side, k = side * .2, -0.6   # a close-up only pushes in: no swing round the face
            if st["framing"] == "O": side, k = side * .15, (.18 if j % 2 == 0 else -.1)
            out.append({"at": fa, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": "M" if st["framing"] in ("C", "O") else ("W" if j % 2 == 0 else "M"),
                        "hold": 0.2, "travel": 1.0, "drift": [0, 0, 0] if st["framing"] == "C" else [round(nx * (0.3 if (i + j) % 2 else -0.3) * D_, 3), round(ny * (0.3 if (i + j) % 2 else -0.3) * D_, 3), 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out
    o = out[-1]; o["creep"] = round(min(0.0006, 0.004 / max(1, sum((o["aim"][i] - o["pos"][i]) ** 2 for i in range(3)) ** .5)), 6)   # creep is a share of the aim distance: a far aim (a bridge 160 m off) flew the lens 6 m past Norton
takes[-1]["stations"][-1]["drift"] = [0, 0, 0]; takes[-1]["stations"][-1].pop("creep", None)   # the closing close-up holds still for the card on the lens

POS = {}
def place_at(f): return [t["place"] for t, s0 in zip(takes, starts) if s0 <= f][-1]
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]; k.get("walk") or k.setdefault("place", place_at(frame_of(at)))   # a walk keeps its place (place + pos = a jump on the next cut)   # the place rides with the mark (a place without a pos reset him to 0, 0 and he glided in)
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("look") == "lens": k["look"] = "cam"
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
T = lambda tid: starts[TK[tid]]
ALL = ["norton", "norton_dagang", "editor", "warga", "warga2", "polisi", "kepala", "pemilik"]   # passers-by are shown and hidden by film_plan.py (film.json passersby)
def only(tid, *who):   # on this take's cut: the others leave, the named ones are (back) in view, in this take's place
    pl = takes[TK[tid]]["place"]
    return [act(w, T(tid), visible=False) for w in ALL if w not in who] + [act(w, T(tid), visible=True) for w in who]
HEAD = lambda p, dz=0: [p[0], p[1], 1.5 + dz]
W_ = "m:walk/D"
acts = [
  # HOOK: mid-action. Sword already rising at the crowd; "bangkrut": he turns his empty pockets out; "mengumumkan": he struts down the street
  # and points to the sky; "kaisar": the sword up again from below; "satu kota ikut bermain": over his shoulder the two townspeople bow and cheer.
  *only("t0_hook", "norton", "warga", "warga2"),
  act("norton", 0, pos=NOR, look=[-2.6, 1.2, 1.7], pose="m:sword/A+props", face="k:proud"),
  act("warga", 0, pos=WAR, look="norton", pose="m:laugh/A", face="k:laugh"), act("warga2", 0, pos=WAR2, look="norton", pose="m:laugh/B", face="k:smug"),
  act("norton", A(2, -4), look=[-2.6, 1.0, 1.5], pose="m:shrug/B", face="k:nervousSmile"),
  act("norton", A(3, 2), pos=[-0.6, 2.6, 0], walk=True, walk_pose=W_, look="warga", pose="point_up", face="k:excited"),
  act("norton", A(6, -3), look=[-2.6, 1.6, 1.7], pose="m:sword/B+props", face="k:proud"),
  act("warga", A(7), look="norton", pose="m:cheer/B", face="k:slyWink"), act("warga2", A(7), look="norton", pose="m:cheer/A", face="k:smirk"),
  act("warga2", A(10), look="warga", pose="m:whisper/A", face="k:slyWink"), act("warga", A(10), look="warga2", pose="m:laugh/C", face="k:laugh"),
  # THE WHARF: he walks his wharf to the rice, inspects the crates being stacked, sees the ships come in, the price board drops, he backs away, sinks to his knees
  *only("t1_wharf", "norton_dagang"),
  act("norton_dagang", T("t1_wharf"), pos=DAG0, look=[-2.4, 1.0, 1.2], pose="m:idle/A", face="k:smug"),
  act("norton_dagang", A(14, 4), pos=DAG, walk=True, walk_pose=W_, look=[1.0, 3.7, .7], pose="m:inspect/A", face="k:smug"),
  act("norton_dagang", A(21), look=[1.0, 3.7, .7], pose="m:thumbs/A", face="k:excited"),
  act("norton_dagang", A(25, 6), look=[6.0, 15.0, 2.0], pose="m:peek/A", face="k:surprised"),
  act("norton_dagang", A(28), look=[6.0, 15.0, 2.0], pose="m:idle/B", face="k:worried"),
  act("norton_dagang", A(30), look=[2.9, 2.2, 1.5], pose="m:idle/C", face="k:nervous"),
  act("norton_dagang", A(31, 3), look=[2.9, 2.2, 1.5], pose="m:react/backaway", face="k:shocked"),
  act("norton_dagang", A(33), look=[0.4, 2.2, 0], pose="m:react/knees", face="k:crying"),
  # THE PAPER: years later he walks into the office, slaps his letter on the editor's desk, proclaims himself Emperor; the editor recoils, then writes it up
  *only("t2_paper", "norton", "editor"),
  act("editor", T("t2_paper"), pos=EDI, look=[-.85, 1.38, .8], pose="m:write/A+props", face="k:concentrate"),
  act("norton", T("t2_paper"), pos=NOR_K0, look="editor", pose="m:idle/A", face="k:proud"),
  act("norton", A(39, 8), pos=NOR_K, walk=True, walk_pose=W_, look="editor", pose="stand", face="k:proud"),
  act("editor", A(42), look="norton", pose="m:idle/A", face="k:skeptical"),
  act("norton", A(45), look=[-1.0, 0.9, 1.6], pose="point_up", face="k:proud", say=[45, 53]),
  act("editor", A(49), look="norton", pose="m:inspect/A", face="k:confused"),
  act("editor", A(51), look="norton", pose="m:react/confused", face="k:shocked"),
  act("editor", A(54), look=[-.85, 1.38, .8], pose="m:write/B+props", face="k:laugh"), act("norton", A(54), look=[-.85, 1.38, .8], pose="hands_hips", face="k:proud"),
  # THE STREET: the two laugh at the paper; he marches through between them, serious, uniform and sword; he pins his decrees; they read them, shocked; he points at the bay
  *only("t3_street", "norton", "warga", "warga2"),
  act("warga", T("t3_street"), pos=[-0.35, 3.5, 0], look="warga2", pose="m:laugh/A", face="k:laugh"), act("warga2", T("t3_street"), pos=[0.75, 3.55, 0], look="warga", pose="m:laugh/C", face="k:laugh"),
  act("norton", T("t3_street"), pos=NOR3a, look=[-1.0, 0, 1.5], pose="m:idle/A", face="k:concentrate"),
  act("norton", A(64, -12), pos=NOR3, walk=True, walk_pose=W_, look="warga", pose="m:sword/C+props", face="k:concentrate"),
  act("warga", A(61), look="norton", pose="m:idle/B", face="k:skeptical"), act("warga2", A(61), look="norton", pose="m:idle/A", face="k:surprised"),
  act("norton", A(70, 8), pos=[-1.35, 2.6, 0], walk=True, walk_pose=W_, look=[-1.9, 3.05, 1.75], pose="stand", face="k:concentrate"),
  act("warga", A(74), look=[-1.9, 3.05, 1.75], pose="m:inspect/B", face="k:confused"), act("warga2", A(74), look=[-1.9, 3.05, 1.75], pose="m:facepalm/A", face="k:annoyed"),
  act("warga", A(76), look="norton", pose="m:react/backaway", face="k:shocked"),
  act("norton", A(78), look="warga", pose="point_out", face="k:angry"),
  act("norton", A(82, -12), pos=[-0.95, 2.35, 0], look=[0.0, 40.0, 2.0], pose="point_out", face="k:proud"),   # on the cut to the bay shot: a step off the board (the card stood inside its panel from behind)
  # THE PRESS: he pulls the lever again and again, the notes come off
  *only("t4_press", "norton"),
  act("norton", T("t4_press"), pos=NOR_P, look=[1.45, 1.9, 1.2], pose="stand", face="k:concentrate"),
  act("norton", A(90), look=[2.0, 1.35, .85], face="k:smirk"),
  # THE SHOP: the note slid across the counter, the shopkeeper studies it, smiles and takes it
  *only("t5_shop", "norton", "pemilik"),
  act("pemilik", T("t5_shop"), pos=PEM, look="norton", pose="m:idle/A", face="k:skeptical"),
  act("norton", T("t5_shop"), pos=NOR_T, look="pemilik", pose="stand", face="k:proud"),
  act("pemilik", A(95), look=[.55, 2.1, 1.06], pose="stand", face="k:think"),
  act("pemilik", A(96), look="norton", pose="stand", face="k:happy"),
  # THE ARREST: he strolls, the policeman catches up and grabs his arm; the townspeople storm up angry; the chief walks in and frees him;
  # Norton walks on past the two of them and they salute
  *only("t6_arrest", "norton", "polisi", "warga", "warga2", "kepala"),
  act("norton", T("t6_arrest"), pos=ARR0, look=[0.3, 0, 1.5], pose="m:idle/A", face="k:proud"),
  act("norton", T("t6_arrest") + 4, pos=NOR_A, walk=True, walk_pose=W_, look="polisi", pose="m:idle/B", face="k:proud"),
  act("polisi", T("t6_arrest"), pos=POL0, look="norton", pose="m:idle/A", face="k:evil"),
  act("polisi", T("t6_arrest") + 10, pos=POL, walk=True, walk_pose=W_, look="norton", pose="stand", face="k:evil"),
  act("warga", T("t6_arrest"), pos=[-0.5, 3.6, 0], look="norton", pose="m:idle/A", face="k:worried"), act("warga2", T("t6_arrest"), pos=[0.55, 3.9, 0], look="norton", pose="m:idle/B", face="k:worried"),
  act("kepala", T("t6_arrest"), pos=[2.6, 4.4, 0], look="polisi", pose="m:idle/A", face="k:annoyed"),
  act("norton", A(101), look="polisi", pose="m:react/huff", face="k:shocked"),
  act("polisi", A(103), look="norton", face="k:smug"),
  act("warga", A(104), look="polisi", pose="m:react/stomp", face="k:angry"),
  act("warga2", A(104), look="polisi", pose="m:react/fury", face="k:furious"),
  act("kepala", A(101), pos=[1.6, 3.05, 0], walk=True, walk_pose=W_, look="polisi", pose="point_out", face="k:annoyed"),
  act("polisi", A(109), look="kepala", pose="stand", face="k:nervous"), act("norton", A(109), look="kepala", pose="m:phew/A", face="k:proud"),
  act("warga", A(109), look="kepala", pose="m:cheer/A", face="k:happy"), act("warga2", A(109), look="kepala", pose="m:cheer/C", face="k:happy"),
  act("norton", A(111), look="polisi", pose="m:idle/A", face="k:smirk"),
  act("polisi", A(113), look="norton", pose="stand", face="k:proud"), act("kepala", A(113), look="norton", pose="stand", face="k:proud"),
  # THE FALL, dusk 1880: a slow walk, he stumbles and falls, lies still
  *only("t7_fall", "norton"),
  act("norton", T("t7_fall"), pos=[-1.2, 2.8, 0], look=[0.3, 2.6, 1.5], pose="m:idle/A", face="k:sad"),
  act("norton", T("t7_fall") + 2, pos=[0.3, 2.6, 0], walk=True, walk_pose="m:walk/sad", look=[0.3, 0, 1.5], pose="m:idle/A", face="k:sad"),
  act("norton", A(122), look=[0.3, 0, 1.0], pose="m:fall/C", face="k:shocked"),
  act("norton", A(126, -4), pos=[0.3, 2.6, 0.03], look="cam", pose="lie_back", face="k:sleepy"),
  # THE FUNERAL
  *only("t8_funeral", "editor", "warga", "warga2", "pemilik", "polisi", "kepala"),
  act("editor", T("t8_funeral"), pos=[-0.9, 4.1, 0], look=[0, 7.5, 1.2], pose="m:idle/B", face="k:sad"), act("warga", T("t8_funeral"), pos=[-0.6, 2.6, 0], look=[0, 7.5, 1.2], pose="m:idle/B", face="k:teary"),
  act("warga2", T("t8_funeral"), pos=[1.6, 4.6, 0], look=[0, 7.5, 1.2], pose="m:idle/C", face="k:crying"), act("pemilik", T("t8_funeral"), pos=[2.5, 3.9, 0], look=[0, 7.5, 1.2], pose="m:idle/A", face="k:sad"),
  act("polisi", T("t8_funeral"), pos=[-1.3, 5.3, 0], look=[0, 7.5, 1.2], pose="stand", face="k:sad"), act("kepala", T("t8_funeral"), pos=[2.5, 5.6, 0], look=[0, 7.5, 1.2], pose="stand", face="k:teary"),
  # THE BRIDGE: he stands at the railing, back to us, looking at the bridge; at the last word he turns to the lens: told you so
  *only("t9_bridge", "norton"),
  act("norton", T("t9_bridge"), pos=NOR_J, look=[0.0, 160.0, 60.0], pose="m:sunset/A", face="k:proud"),
  act("norton", A(141), look=[0.0, 160.0, 60.0], pose="m:thumbs/A", face="k:smirk"),
  act("norton", A(142, 14), look="lens", pose="stand", face="k:slyWink"),
]
def live_subject(f):
    live = [(frame_of(st["at"]), st["subject"]) for t in takes for st in t["stations"] if frame_of(st["at"]) <= f]
    return max(live)[1] if live else takes[0]["stations"][0]["subject"]
sents, a = [], 0
for i, w in enumerate(WORDS):
    if w["w"].rstrip('"')[-1] in ".?:" or i == len(WORDS) - 1: sents.append((" ".join(x["w"] for x in WORDS[a:i + 1]), a, i)); a = i + 1
fly = [
  dict(at=-14, place="jalan", kind="paper", from_=[0.3, 3.6, 2.6], n=14, dur=80, spread=1.8, up=1.0),
  dict(at=A(6, 2), place="jalan", kind="coin", from_=[0.3, 3.2, 2.2], n=14, dur=40, spread=1.2, up=2.0),
  dict(at=A(44, -2), place="koran", kind="paper", from_=[-.85, 1.4, .95], n=4, dur=30, spread=.4, up=.8),
  dict(at=A(55, 2), place="koran", kind="lens", from_=[-.85, 1.38, .9], to=[-0.8, 1.3, 1.0], dur=22, lines=[["DAILY BULLETIN", "#2a1a1f", 50], ["NORTON I", "#1f3a7a", 110], ["KAISAR", "#b8202e", 96], ["AMERIKA SERIKAT", "#b8202e", 52]]),
  dict(at=A(73, 2), place="jalan", kind="paper", from_=[-1.9, 2.95, 1.8], n=5, dur=40, spread=.6, up=.6),
  dict(at=A(142, 16), place="jembatan", kind="lens", from_=[0.55, 2.4, 0.5], to=[0.55, 1.6, 1.08], dur=22, lines=[["SUDAH", "#1f3a7a", 120], ["KUBILANG!", "#b8202e", 90], ["- Norton I", "#2a1a1f", 56]]),
]
for b in fly: b["from"] = b.pop("from_")
def strokes(f0, f1, down, up, step=24):
    return [{"f0": f, "f1": f + step // 2 - 1, "at": down if (f - f0) // (step // 2) % 2 == 0 else up, "ramp": [2, 2]} for f in range(f0, f1, step // 2)]
KNOB_UP, KNOB_DN = [0.2, 1.85, 1.25], [0.484, 1.85, 0.663]   # the lever knob (sets/koran.js)
P_F0, P_F1 = T("t4_press") + 8, T("t5_shop") - 8
held3d = [
  dict(who="norton", obj="letter", module="sets/tools.js", builder="buildLetter", grip="raise", hand="R", when="always", f0=A(40), f1=A(44, 10),
       tip_at=[{"f0": A(40), "f1": A(42), "at": [0.05, 1.75, 1.45], "ramp": [2, 8]}, {"f0": A(43), "f1": A(44, 10), "at": [-0.45, 1.5, .98], "ramp": [10, 4]}]),
  dict(who="norton", obj="scroll", module="sets/tools.js", builder="buildScroll", grip="raise", hand="R", when="always", f0=A(71, 8), f1=A(82, -2),
       tip_at=[{"f0": A(71, 8), "f1": A(73, -6), "at": [-1.3, 2.8, 1.65], "ramp": [6, 6]}, {"f0": A(73), "f1": A(82, -4), "at": [-1.6, 2.92, 1.95], "ramp": [8, 4]}]),
  dict(who="norton", obj="knob", module="sets/tools.js", builder="buildGrip", grip="raise", hand="L", when="always", f0=P_F0 - 6, f1=P_F1 + 4, tip_at=strokes(P_F0, P_F1, KNOB_DN, KNOB_UP)),
  dict(who="norton", obj="note", module="sets/tools.js", builder="buildNote", grip="raise", hand="L", when="always", f0=T("t5_shop"), f1=A(95, -2),
       tip_at=[{"f0": T("t5_shop"), "f1": A(93), "at": [0.0, 1.75, 1.3], "ramp": [2, 8]}, {"f0": A(94), "f1": A(95, -2), "at": [0.5, 2.1, 1.07], "ramp": [8, 2]}]),
  dict(who="pemilik", obj="note2", module="sets/tools.js", builder="buildNote", grip="raise", hand="R", when="always", f0=A(95), f1=T("t6_arrest") - 1,
       tip_at=[{"f0": A(95), "f1": A(95, 6), "at": [0.5, 2.15, 1.07], "ramp": [6, 2]}, {"f0": A(95, 7), "f1": T("t6_arrest") - 1, "at": [0.6, 2.85, 1.5], "ramp": [10, 2]}]),
]
hand_at = [
  dict(who="polisi", hand="R", f0=A(101), f1=A(109, 4), **{"in": 6, "out": 8}, at=[0.55, 2.42, 1.32], fist="power"),
  dict(who="polisi", hand="R", f0=A(113), f1=T("t7_fall") - 1, **{"in": 8, "out": 4}, at=[1.03, 2.38, 1.62], fist="flat"),
  dict(who="kepala", hand="R", f0=A(113, 3), f1=T("t7_fall") - 1, **{"in": 8, "out": 4}, at=[1.83, 2.83, 1.62], fist="flat"),
]
place = lambda **k: {"backdrop": 12, **k}
film = {
  "title": "Norton", "end": END, "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "The street is his stage", "why": "Every decree, the laughter, the arrest and the salute play on one San Francisco street, seen from new angles each time; the wharf, the paper and the shop are short cuts away; the last cut leaves the street for the bridge that was really built.",
                  "signature": "A low hero angle on Norton raising his sword while the townspeople, half laughing, play along behind him."},
  "cast": {"norton": {"puppet": "cast:norton", "height": 1.76, "walk_speed": 0.8}, "norton_dagang": {"puppet": "cast:norton_dagang", "height": 1.76, "walk_speed": 0.8}, "editor": {"puppet": "cast:editor", "height": 1.74},
           "warga": {"puppet": "cast:warga", "height": 1.74, "walk_speed": 0.9}, "warga2": {"puppet": "cast:warga2", "height": 1.66, "walk_speed": 0.9}, "polisi": {"puppet": "cast:polisi", "height": 1.78, "walk_speed": 0.9},
           "kepala": {"puppet": "cast:kepala", "height": 1.76, "walk_speed": 0.8}, "pemilik": {"puppet": "cast:pemilik", "height": 1.74},
           **{"px%d" % i: {"puppet": "cast:px%d" % i, "height": 1.62 + (i % 4) * .05} for i in range(1, 13)}, **{"mx%d" % i: {"puppet": "cast:mx%d" % i, "height": 1.6 + (i % 4) * .05} for i in range(1, 11)}},
  "places": {"jalan": place(name="jalan", set="jalan", light="day", time="siang", weather="cerah", far=["hills"]),
             "pelabuhan": place(name="pelabuhan", set="pelabuhan", light="day", time="pagi", weather="cerah", far=["sea", "hills"]),
             "koran": {"name": "koran", "set": "koran", "light": "interior", "backdrop": 5.5},
             "toko": {"name": "toko", "set": "toko", "light": "interior", "backdrop": 5.5},
             "senja": place(name="senja", set="jalan", light="golden", time="senja", weather="mendung", far=["hills"]),
             "pemakaman": place(name="pemakaman", set="jalan", funeral=True, crowd=680, light="day", time="siang", weather="mendung", far=["hills"]),
             "jembatan": place(name="jembatan", set="jembatan", light="golden", time="senja", weather="cerah", far=["sea"])},
  "props": {"sign": {"pos": [-2.4, 1.0, 1.0]}, "rice": {"pos": [1.0, 3.7, .7]}, "ships": {"pos": [7, 16, 2.5]}, "price": {"pos": [2.9, 2.2, 1.55]}, "calendar": {"pos": [-1.5, 3.5, 1.9]},
            "desk": {"pos": [-.85, 1.38, .82]}, "board": {"pos": [-1.9, 3.05, 1.75]}, "bay": {"pos": [0, 40, 2]}, "press": {"pos": [1.45, 1.9, 1.3]}, "notes": {"pos": [2.0, 1.35, .85]},
            "counter": {"pos": [.4, 2.3, 1.05]}, "hearse": {"pos": [0, 7.5, 1.4]}, "plaque": {"pos": [-1.9, 2.33, 1.3]}, "bridge": {"pos": [0, 160, 78]}},
  "rice": [[0, 0], *[[A(20) + i * 6, i + 1] for i in range(12)]],
  "price": [[0, "high"], [A(31, 2), "low"]], "ships_in": [A(26, -8), A(29, 6)], "headline": [[0, "old"], [A(55), "norton"]],
  "orders": [[0, "none"], [A(72, 6), "kaisar"], [A(75, -2), "kongres"], [A(81, -2), "frisco"], [A(83, 4), "jembatan"]],
  "press": [[P_F0, P_F1]], "note_on": 10 ** 9,
  "caption_keys": {"bangkrut": "#ff5a4f", "kaisar": "#ffd23f", "kota": "#5aa0ff", "bermain": "#6ee07a", "san": "#5aa0ff", "francisco": "#5aa0ff", "1850-an": "#5aa0ff", "joshua": "#ffd23f", "norton": "#ffd23f",
                   "kaya": "#ffd23f", "seluruh": "#ff8a3a", "hartanya": "#ff8a3a", "beras": "#e9e0b0", "kapal-kapal": "#5aa0ff", "anjlok": "#ff5a4f", "kehilangan": "#ff5a4f", "segalanya": "#ff5a4f",
                   "september": "#5aa0ff", "1859": "#5aa0ff", "koran": "#c58bff", "pertama": "#ffd23f", "amerika": "#5aa0ff", "serikat": "#5aa0ff", "tertawa": "#6ee07a", "serius": "#ff5a4f",
                   "seragam": "#5aa0ff", "militer": "#5aa0ff", "biru": "#5aa0ff", "pedang": "#dddddd", "perintah": "#ffd23f", "kongres": "#ff5a4f", "frisco": "#ff5a4f", "jembatan": "#6ee07a", "teluk": "#5aa0ff",
                   "uangnya": "#6ee07a", "menerimanya": "#6ee07a", "polisi": "#5aa0ff", "menangkapnya": "#ff5a4f", "gila": "#ff5a4f", "marah": "#ff5a4f", "membebaskannya": "#6ee07a", "hormat": "#ffd23f",
                   "1880": "#5aa0ff", "jatuh": "#ff5a4f", "meninggal": "#aaaaaa", "puluhan": "#ffd23f", "ribu": "#ffd23f", "pemakamannya": "#aaaaaa", "benar-benar": "#ffd23f", "dibangun": "#6ee07a"},
  "qc_waive": [{"gate": "speed median|speed p90|cuts per 10 s", "why": "CB brief for Norton: a cut or angle change every 2-4 s, so short still takes, not one slow travelling camera"}],
  "camsafe_waive": [{"flag": "VIEW_MISMATCH", "why": "the motion library draws walk/D, idle/A, react and sunset from one or two sides only; the asked back or front view needs new drawings (MASTER_COMMAND_AUDIT gap). FACE_BEHIND stays a FAIL"}],
  "edge_keep": ["norton", "norton_dagang"],   # tools/edge_hide.py hides other figures the frame edge cuts; these are restaged instead
  "passersby": [
    {"places": ["jalan", "senja"], "who": ["px%d" % i for i in range(1, 13)], "speed": 0.85,
     "lanes": [[[-3.95, 4.5, .16], [-3.95, 34, .16]], [[3.95, 34, .16], [3.95, 4.5, .16]], [[-1.7, 7.5, 0], [-1.7, 30, 0]], [[1.9, 30, 0], [1.9, 7.5, 0]],
               [[-3.2, 10.5, 0], [3.2, 10.5, 0]], [[3.2, 17, 0], [-3.2, 17, 0]]]},
    {"places": ["pelabuhan"], "who": ["px%d" % i for i in range(1, 13)], "speed": 0.85,
     "lanes": [[[-4.5, 5.4, 0], [4.6, 5.4, 0]], [[4.6, 6.4, 0], [-4.5, 6.4, 0]], [[-11, 8.3, .3], [11, 8.3, .3]], [[11, 9.2, .3], [-11, 9.2, .3]]]},
    {"places": ["jembatan"], "who": ["mx%d" % i for i in range(1, 11)], "speed": 0.9,
     "lanes": [[[-7, 2.8, 0], [7, 2.8, 0]], [[7, 3.05, 0], [-7, 3.05, 0]]]}],
  "takes": takes, "acts": acts, "fly": fly, "held3d": held3d, "hand_at": hand_at,
  "sentences": [{"text": t, "words": [a, b], "subject": live_subject(int(WORDS[a]["s"] * 30) + 6)} for t, a, b in sents],
  "fx": [{"at": WI(i), "kind": k, "on": o} for i, k, o in [(2, "stamp_stop", "norton"), (6, "glow", "norton"), (18, "glow", "norton_dagang"), (31, "stamp_stop", "price"), (34, "stamp_stop", "norton_dagang"),
                                                         (53, "glow", "norton"), (58, "glow", "warga"), (75, "stamp_stop", "board"), (81, "stamp_stop", "board"), (96, "glow", "pemilik"), (104, "stamp_stop", "polisi"), (115, "glow", "norton"), (142, "glow", "bridge")]],
  "moods": [{"at": WI(i), "look": l} for i, l in [(0, "gold"), (12, "warm"), (30, "dark"), (35, "warm"), (57, "gold"), (97, "dark"), (107, "gold"), (119, "cold"), (133, "gold")]],
  "kicks": [{"at": WI(i), "amp": a} for i, a in [(2, 1.3), (6, 1.4), (31, 1.4), (34, 1.2), (53, 1.3), (61, 1.2), (75, 1.3), (101, 1.4), (104, 1.3), (106, 1.2), (122, 1.4), (142, 1.4)]] + [{"at": 0, "amp": 1.4}],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts,", len(sents), "sentences, end", END)
