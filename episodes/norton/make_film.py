# Generates film.json for "Norton" (Joshua Norton, San Francisco 1850s-1880: the bankrupt who declared himself Emperor, and the city played along).
# Pattern: episodes/dexter/make_film.py. Edit here, then: bash rebuild.sh (or python make_film.py && python ../../tools/film_plan.py check film.json)
import json
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def WI(i, d=0):   # word index -> ["word", n(, d)]: the n-th time that word is said (lower case), so a repeated word is never ambiguous
    k = KEYS[i]; n = KEYS[:i + 1].count(k); return [k, n, d] if d else [k, n]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
A = lambda i, d=0: frame_of(WI(i, d))
def cam(at, pos, aim, framing, subject, word=True, hold=0.4, lead=4, shows=None, travel=None, whip=False):
    if isinstance(at, int) and at > 300000: at = at   # (int frames pass through)
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    d = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5
    k = (0.28 if framing == "C" else 0.46) * min(d, 4) * (0.4 if d > 10 else 1) * (1 if len(str(at)) % 2 else -1); nx, ny = (-(aim[1] - pos[1]) / (d or 1), (aim[0] - pos[0]) / (d or 1))
    s["drift"] = [round(nx * k, 4), round(ny * k, 4), 0]
    if at != 0 and lead: s.setdefault("travel", 0.55)
    if at != 0: s["lead"] = lead
    if word and isinstance(at, list): s["word"] = at[0]
    if shows: s["shows"] = shows
    if travel: s["travel"] = travel
    if whip: s["travel"] = travel or 0.5; s["hold"] = min(hold, 0.3)
    if whip and isinstance(at, list): s["at"] = frame_of([at[0], at[1], (at[2] if len(at) > 2 else 0) - 12]); s.pop("word", None); s["lead"] = 0   # the whip lands 12 f before its word (kripik pattern)
    return s
wide = lambda x, y=0.4, back=3.2, z=1.35: ([x, y - min(back, 2.7), max(z, 1.3)], [x, y, 1.0])   # aim low: faces sit above the caption band
FACE = lambda x, y, hz=1.5, side=0.0: ([x + side * .7, y - 1.35, hz], [x, y, hz - .05])   # close enough that a neighbour 1 m away is fully out of frame
LOW = lambda x, y, hz=1.5: ([x + .25, y - 1.6, .75], [x, y, hz - .1])   # the hero angle: a little below the chin, looking up
# marks (plan metres; the camera looks along +Y)
NOR, WAR, WAR2, BOARD = [0.3, 2.4, 0], [-1.25, 3.0, 0], [1.55, 3.1, 0], [-1.9, 3.05]     # the street: Norton, the two townspeople, the notice board
POL, KEP = [1.15, 2.45, 0], [2.4, 3.2, 0]                                                  # the policeman, the police chief
DAG = [-0.4, 2.2, 0]                                                                       # the wharf: Norton the rice merchant
NOR_K, EDI = [0.45, 1.75, 0], [-1.05, 2.05, 0]                                             # the paper: Norton by the desk, the editor behind it
NOR_P = [-0.15, 1.85, 0]                                                                   # Norton at the press lever
NOR_T, PEM = [-0.25, 1.6, 0], [0.75, 2.95, 0]                                              # the shop: Norton at the counter, the shopkeeper behind it
NOR_J = [0.55, 2.0, 0]                                                                     # the bay today
takes = [
  {"id": "t0_hook", "place": "jalan", "stations": [   # the climax first: the self-made Emperor raising his sword in close-up, the street bowing behind him
    cam(0, *FACE(0.3, 2.4, 1.5, 0.12), "C", "norton"),
    cam(WI(2), *LOW(0.3, 2.4, 1.55), "M", "norton", whip=True),
    cam(WI(4), *wide(0.3, 2.4, 2.2, 1.45), "M", "norton", whip=True),
    cam(WI(6), *FACE(0.3, 2.4, 1.5, -0.1), "C", "norton", whip=True),
    cam(WI(7), *wide(0.1, 2.9, 2.9, 1.5), "W", "warga", whip=True, travel=0.9),
    cam(WI(10), *FACE(1.55, 3.1, 1.48, -0.1), "C", "warga2", whip=True)]},
  {"id": "t1_wharf", "place": "pelabuhan", "stations": [   # San Francisco, 1850s; Norton the rich merchant bets everything on rice; the other ships; the price crashes
    cam(A(12, -6), [-1.2, -1.8, 1.7], [-2.4, 1.0, 1.2], "W", "sign", None, lead=0, shows=["sign"], travel=1.0),
    cam(WI(15), *wide(-0.4, 2.2, 2.4, 1.45), "M", "norton_dagang", whip=True, travel=0.9),
    cam(WI(19), *FACE(-0.4, 2.2, 1.5, 0.12), "C", "norton_dagang", whip=True),
    cam(WI(23), [0.0, 1.3, 1.5], [1.0, 3.7, .7], "O", "rice", shows=["rice"], whip=True),
    cam(WI(25), [0.5, -1.2, 2.0], [5.0, 15.0, 2.6], "W", "ships", shows=["ships"], whip=True, travel=1.3),
    cam(WI(30), [2.3, 1.0, 1.55], [2.9, 2.2, 1.5], "O", "price", shows=["price"], whip=True),
    cam(WI(32), *FACE(-0.4, 2.2, 1.45, -0.12), "C", "norton_dagang", whip=True)]},
  {"id": "t2_paper", "place": "koran", "stations": [   # years later, September 1859: the letter to the paper, the proclamation, the paper prints it
    cam(A(35, -6), [-1.2, 1.4, 1.95], [-1.5, 3.4, 1.9], "O", "calendar", None, lead=0, shows=["calendar"]),
    cam(WI(40), *wide(-0.3, 1.9, 2.4, 1.45), "M", "norton", shows=["desk"], whip=True, travel=0.9),
    cam(WI(45), *FACE(0.45, 1.75, 1.5, 0.12), "C", "norton", whip=True),
    cam(WI(49), *LOW(0.45, 1.75, 1.55), "M", "norton", whip=True),
    cam(WI(51), *FACE(-1.05, 2.05, 1.5, -0.1), "C", "editor", whip=True, travel=0.9),
    cam(WI(54), [-0.7, 0.85, 1.35], [-0.85, 1.38, .8], "O", "desk", shows=["desk"], whip=True)]},
  {"id": "t3_street", "place": "jalan", "stations": [   # the city laughs; but Norton is serious: uniform, sword, decrees pinned one over another
    cam(A(57, -6), *wide(0.1, 2.9, 2.9, 1.5), "W", "warga", None, lead=0),
    cam(WI(59), *FACE(-1.0, 5.0, 1.5, 0.1), "C", "norton", whip=True),
    cam(WI(62), [0.2, -1.2, 1.5], [-0.9, 4.5, 1.1], "W", "norton", whip=True, travel=0.8),
    cam(WI(68), *LOW(-1.0, 2.75, 1.55), "M", "norton", whip=True, travel=0.9),
    cam(WI(71), *wide(-1.4, 2.85, 2.4, 1.45), "M", "norton", shows=["board"], whip=True),
    cam(WI(74), [-1.55, 1.8, 1.75], [-1.9, 3.05, 1.75], "O", "board", shows=["board"], whip=True),
    cam(WI(76), *FACE(0.5, 3.2, 1.48, 0.1), "C", "warga", whip=True),
    cam(WI(81), [-1.55, 1.8, 1.75], [-1.9, 3.05, 1.75], "O", "board", shows=["board"], whip=True),
    cam(WI(84), [0.6, -0.6, 1.9], [0.0, 30.0, 2.6], "W", "bay", shows=["bay"], lead=4, travel=1.6)]},
  {"id": "t4_press", "place": "koran", "stations": [   # he even prints his own money
    cam(A(87, -6), *wide(0.9, 1.85, 2.7, 1.45), "M", "norton", None, lead=0, shows=["press", "notes"])]},
  {"id": "t5_shop", "place": "toko", "stations": [   # and some shops take it
    cam(A(92, -6), *wide(0.1, 2.2, 2.7, 1.45), "M", "pemilik", None, lead=0, shows=["counter"]),
    cam(WI(96), *FACE(0.75, 2.95, 1.5, -0.1), "C", "pemilik", lead=4, travel=0.5)]},
  {"id": "t6_arrest", "place": "jalan", "stations": [   # the arrest, the angry town, the chief frees him, and the police salute from then on
    cam(A(97, -6), *wide(0.7, 2.45, 2.3, 1.45), "M", "polisi", None, lead=0),
    cam(WI(102), *FACE(1.15, 2.45, 1.5, 0.1), "C", "polisi", whip=True),
    cam(WI(105), *wide(0.1, 2.9, 2.9, 1.5), "W", "warga", whip=True),
    cam(WI(107), *wide(1.5, 2.8, 2.5, 1.45), "M", "kepala", whip=True),
    cam(WI(110), [2.6, 0.2, 1.5], [0.6, 3.0, 1.2], "M", "polisi", whip=True, travel=0.8),
    cam(WI(116), *FACE(0.3, 2.4, 1.5, -0.12), "C", "norton", whip=True, travel=1.0)]},
  {"id": "t7_fall", "place": "senja", "stations": [   # 1880, dusk: he falls in the street and dies
    cam(A(119, -6), [0.8, -2.0, 1.8], [0.2, 4.0, 1.2], "W", "norton", None, lead=0),
    cam(WI(122), *wide(0.3, 2.4, 2.2, 1.2), "M", "norton", whip=True),
    cam(WI(126), [0.3, 1.2, 2.3], [0.3, 2.45, 0.1], "C", "norton", whip=True, travel=0.8)]},
  {"id": "t8_funeral", "place": "pemakaman", "stations": [   # tens of thousands come to his funeral
    cam(A(127, -6), [0.0, -3.0, 5.5], [0.0, 9.0, 1.0], "W", "hearse", None, lead=0, shows=["hearse"], travel=1.4),
    cam(WI(132), *FACE(1.55, 3.1, 1.48, -0.1), "C", "warga2", whip=True, travel=1.0)]},
  {"id": "t9_bridge", "place": "jembatan", "stations": [   # the twist: the bridge he ordered, and the Emperor by its plaque
    cam(A(133, -6), [-1.45, 1.45, 1.35], [-1.9, 2.33, 1.25], "O", "plaque", None, lead=0, shows=["plaque"]),
    cam(WI(138), [0.6, -0.8, 1.6], [0.0, 160.0, 60.0], "W", "bridge", shows=["bridge"], whip=True, travel=1.6),
    cam(WI(142), *FACE(0.55, 2.0, 1.5, 0.1), "C", "norton", whip=True)]},
]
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
            side = (0.45 if (i + j) % 2 == 0 else -0.45) * (0.7 if D_ > 3.5 else 1); k = (-0.25 if j % 2 == 0 else 0.15) if D_ < 15 else 0.0
            if st["framing"] == "C": side, k = side * .2, -0.6   # a close-up only pushes in: no swing round the face
            if st["framing"] == "O": side, k = side * .15, (.18 if j % 2 == 0 else -.1)
            out.append({"at": fa, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": "M" if st["framing"] in ("C", "O") else ("W" if j % 2 == 0 else "M"),
                        "hold": 0.2, "travel": 1.0, "drift": [round(nx * (0.3 if (i + j) % 2 else -0.3) * D_, 3), round(ny * (0.3 if (i + j) % 2 else -0.3) * D_, 3), 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out
    out[-1]["creep"] = 0.0006
takes[-1]["stations"][-1]["drift"] = [0, 0, 0]; takes[-1]["stations"][-1].pop("creep", None)   # the closing close-up holds still for the card on the lens

POS = {}
def place_at(f): return [t["place"] for t, s0 in zip(takes, starts) if s0 <= f][-1]
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]; k.setdefault("place", place_at(frame_of(at)))   # the place rides with the mark (a place without a pos reset him to 0, 0 and he glided in)
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("look") == "lens": k["look"] = "cam"
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
T = lambda tid: starts[TK[tid]]
ALL = ["norton", "norton_dagang", "editor", "warga", "warga2", "polisi", "kepala", "pemilik"]
def only(tid, *who):   # on this take's cut: the others leave, the named ones are (back) in view, in this take's place
    pl = takes[TK[tid]]["place"]
    return [act(w, T(tid), visible=False) for w in ALL if w not in who] + [act(w, T(tid), visible=True) for w in who]
HEAD = lambda p, dz=0: [p[0], p[1], 1.5 + dz]
acts = [
  # HOOK: the Emperor in close-up, sword up; the town plays along
  *only("t0_hook", "norton", "warga", "warga2"),
  act("norton", 0, pos=NOR, look="cam", pose="m:sword/A+props", face="k:proud"),
  act("warga", 0, pos=WAR, look="norton", pose="m:laugh/A", face="k:laugh"), act("warga2", 0, pos=WAR2, look="norton", pose="m:laugh/B", face="k:smug"),
  act("norton", A(2), look="cam", pose="m:shrug/A", face="k:nervousSmile"),
  act("norton", A(4), look="cam", pose="point_up", face="k:excited"),
  act("norton", A(6), look="lens", pose="m:sword/A+props", face="k:proud"),
  act("warga", A(7), look="norton", pose="m:cheer/B", face="k:slyWink"), act("warga2", A(7), look="norton", pose="m:cheer/A", face="k:smirk"),
  act("warga2", A(10), look="lens", pose="m:whisper/A", face="k:slyWink"),
  # THE WHARF: San Francisco, the rich merchant, the rice, the ships, the crash
  *only("t1_wharf", "norton_dagang"),
  act("norton_dagang", T("t1_wharf"), pos=DAG, look=[-2.4, 1.0, 1.2], pose="m:idle/A", face="k:smug"),
  act("norton_dagang", A(15), look="cam", pose="m:thumbs/A", face="k:smug"),
  act("norton_dagang", A(19), look="lens", pose="m:whisper/B", face="k:slyWink"),
  act("norton_dagang", A(23), look=[1.0, 3.7, .7], pose="point_out", face="k:excited"),
  act("norton_dagang", A(25), look=[6.0, 15.0, 2.0], pose="m:idle/B", face="k:surprised"),
  act("norton_dagang", A(30), look=[2.9, 2.2, 1.5], pose="m:react/backaway", face="k:shocked"),
  act("norton_dagang", A(32), look="lens", pose="m:facepalm/A", face="k:scared"),
  act("norton_dagang", A(34), look="cam", pose="m:react/knees", face="k:crying"),
  # THE PAPER: the letter, the proclamation, the editor's face, the front page
  *only("t2_paper", "norton", "editor"),
  act("editor", T("t2_paper"), pos=EDI, look=[-.85, 1.38, .8], pose="m:write/A+props", face="k:concentrate"),
  act("norton", T("t2_paper"), pos=NOR_K, look="editor", pose="stand", face="k:proud"),
  act("editor", A(41), look="norton", pose="m:idle/A", face="k:skeptical"),
  act("norton", A(45), look="lens", pose="point_up", face="k:proud", say=[45, 53]),
  act("editor", A(49), look="norton", pose="m:inspect/A", face="k:confused"),
  act("editor", A(51), look="lens", pose="m:react/backaway", face="k:shocked"),
  act("editor", A(54), look=[-.85, 1.38, .8], pose="m:laugh/C", face="k:laugh"), act("norton", A(54), look=[-.85, 1.38, .8], pose="hands_hips", face="k:proud"),
  # THE STREET: laughter, the serious Emperor, his walk in uniform, the sword, the decrees
  *only("t3_street", "norton", "warga", "warga2"),
  act("warga", T("t3_street"), pos=[0.5, 3.2, 0], look="norton", pose="m:laugh/A", face="k:laugh"), act("warga2", T("t3_street"), pos=[1.6, 3.3, 0], look="norton", pose="m:laugh/C", face="k:laugh"),
  act("norton", T("t3_street"), pos=[-1.0, 5.0, 0], look="warga", pose="m:idle/A", face="k:standard"),
  act("norton", A(59), look="lens", pose="m:idle/B", face="k:concentrate"),
  act("norton", A(62, 4), pos=[-1.0, 2.75, 0], walk=True, walk_pose="m:walk/D", look="cam", pose="m:idle/A", face="k:proud"),
  act("warga", A(62), look="norton", pose="m:idle/B", face="k:smug"), act("warga2", A(62), look="norton", pose="m:idle/A", face="k:smirk"),
  act("norton", A(68), look="lens", pose="m:sword/A+props", face="k:proud"),
  act("norton", A(71), look=[-1.9, 3.05, 1.75], pose="stand", face="k:concentrate"), act("warga", A(71), look="norton", pose="m:idle/A", face="k:skeptical"),
  act("warga", A(76), look="norton", pose="m:react/backaway", face="k:shocked"), act("norton", A(78), look="warga", pose="point_out", face="k:angry"),
  act("norton", A(82), look=[0.0, 40.0, 2.0], pose="m:sword/A+props", face="k:proud"),
  # THE PRESS: Norton pulls the lever, notes pile up
  *only("t4_press", "norton"),
  act("norton", T("t4_press"), pos=NOR_P, look=[0.5, 1.85, 1.2], pose="stand", face="k:excited"),
  act("norton", A(91), look="lens", face="k:smirk"),
  # THE SHOP: the note across the counter, the shopkeeper takes it
  *only("t5_shop", "norton", "pemilik"),
  act("pemilik", T("t5_shop"), pos=PEM, look="norton", pose="m:idle/A", face="k:skeptical"),
  act("norton", T("t5_shop"), pos=NOR_T, look="pemilik", pose="stand", face="k:proud"),
  act("pemilik", A(95), look=[.55, 2.1, 1.06], pose="stand", face="k:think"),
  act("pemilik", A(96), look="lens", pose="stand", face="k:happy"),
  # THE ARREST
  *only("t6_arrest", "norton", "polisi", "warga", "warga2", "kepala"),
  act("norton", T("t6_arrest"), pos=NOR, look="cam", pose="m:idle/A", face="k:proud"), act("polisi", T("t6_arrest"), pos=POL, look="norton", pose="stand", face="k:evil"),
  act("warga", T("t6_arrest"), pos=WAR, look="norton", pose="m:idle/A", face="k:worried"), act("warga2", T("t6_arrest"), pos=WAR2, look="norton", pose="m:idle/B", face="k:worried"),
  act("kepala", T("t6_arrest"), pos=[3.6, 4.5, 0], look="polisi", pose="m:idle/A", face="k:annoyed"),
  act("norton", A(101), look="polisi", pose="m:react/backaway", face="k:shocked"),
  act("polisi", A(102), look="lens", face="k:smug"),
  act("warga", A(105), look="polisi", pose="m:react/stomp", face="k:angry"), act("warga2", A(105), look="polisi", pose="m:react/fury", face="k:angry"),
  act("kepala", A(107, -10), pos=[1.95, 2.9, 0], walk=True, walk_pose="m:walk/D", look="polisi", pose="point_out", face="k:annoyed"),
  act("polisi", A(109), look="kepala", pose="stand", face="k:nervous"), act("norton", A(109), look="kepala", pose="m:idle/B", face="k:proud"),
  act("warga", A(109), look="kepala", pose="m:cheer/A", face="k:happy"), act("warga2", A(109), look="kepala", pose="m:cheer/C", face="k:happy"),
  act("norton", A(111), pos=[-0.6, 2.6, 0], walk=True, walk_pose="m:walk/D", look="cam", pose="m:idle/A", face="k:smirk"),
  act("polisi", A(113), look="norton", pose="stand", face="k:proud"), act("kepala", A(113), look="norton", pose="stand", face="k:proud"),
  act("norton", A(116), look="lens", pose="m:idle/B", face="k:smirk"),
  # THE FALL, dusk 1880
  *only("t7_fall", "norton"),
  act("norton", T("t7_fall"), pos=[0.2, 5.0, 0], look="cam", pose="m:idle/A", face="k:sad"),
  act("norton", T("t7_fall") + 2, pos=[0.3, 2.4, 0], walk=True, walk_pose="m:walk/sad", look="cam", pose="m:idle/A", face="k:sad"),
  act("norton", A(122), look="cam", pose="m:fall/A", face="k:shocked"),
  act("norton", A(126, -4), look="cam", pose="lie_back", face="k:sleepy"),
  # THE FUNERAL
  *only("t8_funeral", "editor", "warga", "warga2", "pemilik", "polisi", "kepala"),
  act("editor", T("t8_funeral"), pos=[-1.6, 3.4, 0], look=[0, 7.5, 1.2], pose="m:idle/A", face="k:sad"), act("warga", T("t8_funeral"), pos=[-1.0, 2.4, 0], look=[0, 7.5, 1.2], pose="m:idle/B", face="k:teary"),
  act("warga2", T("t8_funeral"), pos=WAR2, look=[0, 7.5, 1.2], pose="m:react/sob", face="k:crying"), act("pemilik", T("t8_funeral"), pos=[2.1, 4.2, 0], look=[0, 7.5, 1.2], pose="m:idle/A", face="k:sad"),
  act("polisi", T("t8_funeral"), pos=[-2.1, 4.6, 0], look=[0, 7.5, 1.2], pose="stand", face="k:sad"), act("kepala", T("t8_funeral"), pos=[2.5, 5.6, 0], look=[0, 7.5, 1.2], pose="stand", face="k:teary"),
  act("warga2", A(132), look="lens", face="k:crying"),
  # THE BRIDGE: the twist
  *only("t9_bridge", "norton"),
  act("norton", T("t9_bridge"), pos=NOR_J, look=[0.0, 160.0, 60.0], pose="m:idle/A", face="k:proud"),
  act("norton", A(141), look="lens", pose="m:thumbs/A", face="k:smirk"),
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
  dict(at=A(21, 2), place="pelabuhan", kind="bill", from_=[-0.2, 2.4, 1.4], n=14, dur=60, spread=1.0, up=1.6),
  dict(at=A(31, 2), place="pelabuhan", kind="dust", from_=[2.9, 2.0, 1.5], n=6, dur=40, col="#f2efe6"),
  dict(at=A(44, -2), place="koran", kind="paper", from_=[-.85, 1.4, .95], n=4, dur=30, spread=.4, up=.8),
  dict(at=A(55, 2), place="koran", kind="lens", from_=[-.85, 1.38, .9], to=[-0.8, 1.3, 1.0], dur=22, lines=[["DAILY BULLETIN", "#2a1a1f", 50], ["NORTON I", "#1f3a7a", 110], ["KAISAR", "#b8202e", 96], ["AMERIKA SERIKAT", "#b8202e", 52]]),
  dict(at=A(73, 2), place="jalan", kind="paper", from_=[-1.9, 2.95, 1.8], n=5, dur=40, spread=.6, up=.6),
  dict(at=A(75, 0), place="jalan", kind="dust", from_=[-1.9, 2.95, 1.8], n=5, dur=30, col="#efe0b8"),
  dict(at=A(91, 0), place="koran", kind="bill", from_=[2.0, 1.35, 1.0], n=10, dur=50, spread=.7, up=1.4),
  dict(at=A(122, 6), place="senja", kind="dust", from_=[0.3, 2.4, .1], n=8, dur=50, col="#9a8468"),
  dict(at=A(132, 0), place="pemakaman", kind="paper", from_=[0.0, 7.5, 3.0], n=12, dur=80, spread=2.0, up=.8),
  dict(at=A(142, 16), place="jembatan", kind="lens", from_=[0.55, 2.6, 1.6], to=[0.55, 1.35, 1.47], dur=22, lines=[["SUDAH", "#1f3a7a", 120], ["KUBILANG!", "#b8202e", 90], ["- Norton I", "#2a1a1f", 56]]),
]
for b in fly: b["from"] = b.pop("from_")
def strokes(f0, f1, down, up, step=24):
    return [{"f0": f, "f1": f + step // 2 - 1, "at": down if (f - f0) // (step // 2) % 2 == 0 else up, "ramp": [2, 2]} for f in range(f0, f1, step // 2)]
KNOB_UP, KNOB_DN = [0.2, 1.85, 1.25], [0.484, 1.85, 0.663]   # the lever knob (sets/koran.js)
P_F0, P_F1 = T("t4_press") + 8, T("t5_shop") - 8
held3d = [
  dict(who="norton", obj="letter", module="sets/tools.js", builder="buildLetter", grip="raise", hand="R", when="always", f0=T("t2_paper"), f1=A(44, 10),
       tip_at=[{"f0": T("t2_paper"), "f1": A(42), "at": [0.05, 1.75, 1.45], "ramp": [2, 8]}, {"f0": A(43), "f1": A(44, 10), "at": [-0.45, 1.5, .98], "ramp": [10, 4]}]),
  dict(who="norton", obj="scroll", module="sets/tools.js", builder="buildScroll", grip="raise", hand="R", when="always", f0=A(71), f1=A(82, -2),
       tip_at=[{"f0": A(71), "f1": A(73, -6), "at": [-1.3, 2.8, 1.65], "ramp": [6, 6]}, {"f0": A(73), "f1": A(82, -4), "at": [-1.6, 2.92, 1.95], "ramp": [8, 4]}]),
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
  "cast": {"norton": {"puppet": "cast:norton", "height": 1.76, "walk_speed": 0.8}, "norton_dagang": {"puppet": "cast:norton_dagang", "height": 1.76}, "editor": {"puppet": "cast:editor", "height": 1.74},
           "warga": {"puppet": "cast:warga", "height": 1.74}, "warga2": {"puppet": "cast:warga2", "height": 1.66}, "polisi": {"puppet": "cast:polisi", "height": 1.78},
           "kepala": {"puppet": "cast:kepala", "height": 1.76, "walk_speed": 0.8}, "pemilik": {"puppet": "cast:pemilik", "height": 1.74}},
  "places": {"jalan": place(name="jalan", set="jalan", light="day", time="siang", weather="cerah", far=["town", "sea"]),
             "pelabuhan": place(name="pelabuhan", set="pelabuhan", light="day", time="pagi", weather="cerah", far=["sea", "hills"]),
             "koran": {"name": "koran", "set": "koran", "light": "interior", "backdrop": 5.5},
             "toko": {"name": "toko", "set": "toko", "light": "interior", "backdrop": 5.5},
             "senja": place(name="senja", set="jalan", light="golden", time="senja", weather="mendung", far=["town", "sea"]),
             "pemakaman": place(name="pemakaman", set="jalan", funeral=True, light="day", time="siang", weather="mendung", far=["town", "sea"]),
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
