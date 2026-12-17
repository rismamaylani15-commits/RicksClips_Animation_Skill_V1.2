# Generates film.json for "Kripik Kentang" (George Crum, Saratoga Springs, 1853). Edit here, then: python make_film.py && python ../../tools/film_plan.py check film.json
import json, os
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def W(word, n=1, d=0): word = word.strip('!,.?":'); return [word, n, d] if d else [word, n]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
F = lambda w, n=1, d=0: frame_of(W(w, n, d))
def cam(at, pos, aim, framing, subject, word=None, hold=0.4, lead=4, shows=None, travel=None, whip=False, cut=False):
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    d = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5
    k = (0.28 if framing == "C" else 0.46) * min(d, 4) * (0.4 if d > 10 else 1) * (1 if len(str(at)) % 2 else -1); nx, ny = (-(aim[1] - pos[1]) / (d or 1), (aim[0] - pos[0]) / (d or 1))
    s["drift"] = [round(nx * k, 4), round(ny * k, 4), 0] if framing != "END" else [0, 0, 0]
    if at != 0 and lead: s.setdefault("travel", 0.55)
    if at != 0: s["lead"] = lead
    if word: s["word"] = word
    if shows: s["shows"] = shows
    if travel: s["travel"] = travel
    if whip: s["travel"] = 0.5; s["hold"] = min(hold, 0.3)
    if cut: s["whip"] = True   # a real whip pan (capped 9 frames): the far ships swing the view too fast for a travel
    return s
wide = lambda x, y=0.4, back=3.2, z=1.35: ([x, y - min(back, 2.7), max(z, 1.3)], [x, y, 1.0])   # aim low: faces sit above the caption band
FACE = lambda x, y, hz=1.5, side=0.0: ([x + side, y - 1.9, hz], [x, y, hz - .05])
LOW = lambda x, y, hz=1.0: ([x + .3, y - 1.6, .55], [x, y, hz])
# marks (plan metres; the camera looks along +Y). Kitchen: work table x -.35..1.35 y 1.25, range x -1.6 y 3.0, pass shelf x 2.7 y 3.3.
# Dining room: the diner's table x .4 y 1.1 (plate at y .85), menu easel x -1.4 y 2.2. Outside: the house front at y 6, the town sign x -2.6 y 1.2.
CRUM, CRUM_K, TAMU, PEL, PEEK, KIT = [0.5, 1.98, 0], [-0.7, 2.9, 0], [0.4, 1.5, 0], [1.35, 0.8, 0], [-1.7, 1.7, 0], [0.3, 1.95, 0]
PEL_IN, PEL_PASS, ANAK = [3.3, 1.7, 0], [2.4, 2.6, 0], [0.0, 1.7, 0]
PLATE_LOW = ([0.75, 0.25, 1.05], [0.4, 0.85, 0.8])   # a low close look at the plate, the diner out of frame above
takes = [
  {"id": "t0_hook", "place": "dapur", "stations": [   # the climax first: Crum furious, salt and paper-thin chips flying off his board
    cam(0, [1.3, -0.5, 1.5], [0.5, 1.9, 1.3], "M", "crum", shows=["board"]), cam(W("kesal"), *FACE(0.5, 1.95, 1.5, 0.15), "C", "crum", "kesal", whip=True)]},
  {"id": "t1_out", "place": "luar", "stations": [   # Saratoga Springs, America, 1853: a luxury restaurant by the lake
    cam(frame_of(W("Saratoga", 1, -8)), [-1.4, -1.6, 1.5], [-2.6, 1.2, 1.2], "W", "sign", None, lead=0, shows=["sign"]),
    cam(W("1853"), [0.0, -4.5, 2.2], [0.0, 6.0, 3.0], "W", "house", "1853", shows=["house"], whip=True),
    cam(W("restoran"), [0.8, 0.4, 1.9], [0.0, 6.0, 2.9], "W", "house", "restoran", shows=["house"], travel=1.2)]},
  {"id": "t2_kitchen", "place": "dapur", "stations": [   # chef George Crum busy: chopping, frying; a plate of fries comes back through the pass
    cam(frame_of(W("koki", 2, -8)), *wide(0.5, 1.9, 2.6, 1.45), "M", "crum", None, lead=0, shows=["board"]),
    cam(frame_of(W("sibuk", 1, -12)), [-0.6, -0.9, 1.6], [-0.9, 2.6, 1.15], "W", "crum", None, shows=["kettle"], whip=True, lead=0),
    cam(frame_of(W("sepiring", 1, -10)), [1.6, -0.8, 1.6], [2.4, 2.6, 1.2], "W", "pelayan", None, shows=["pass"], whip=True, lead=0)]},
  {"id": "t3_complain", "place": "ruang_makan", "stations": [   # the diner complains: too thick
    cam(frame_of(W("Pelanggan", 1, -8)), *wide(0.4, 1.5, 2.4, 1.45), "M", "tamu", None, lead=0, shows=["plate"])]},
  {"id": "t4_thinner", "place": "dapur", "stations": [
    cam(frame_of(W("Crum", 2, -8)), *wide(0.6, 1.9, 2.4, 1.45), "M", "crum", None, lead=0, shows=["board"]), cam(W("tipis"), [0.7, 0.1, 1.45], [0.5, 1.76, 0.8], "O", "board", "tipis", whip=True)]},
  {"id": "t5_back2", "place": "ruang_makan", "stations": [
    cam(frame_of(W("Dikembalikan", 2, -8)), *wide(0.6, 1.3, 2.8, 1.4), "M", "tamu", None, lead=0, shows=["plate"])]},
  {"id": "t6_revenge", "place": "dapur", "stations": [   # Crum loses his patience: paper-thin, fried hard, salted, fork-proof; the plate goes out
    cam(frame_of(W("Crum", 3, -8)), *FACE(0.5, 1.95, 1.5, -0.2), "C", "crum", None, lead=0),
    cam(frame_of(W("setipis", 1, -12)), [0.7, 0.2, 1.4], [0.5, 1.76, 0.8], "O", "board", None, whip=True, lead=0),
    cam(W("menggorengnya"), [-0.9, 0.9, 1.7], [-1.3, 2.9, 1.1], "M", "kettle", "menggorengnya", shows=["kettle"], whip=True),
    cam(W("garam"), *wide(0.6, 1.9, 2.6, 1.45), "M", "crum", "garam", shows=["salt"], whip=True),
    cam(frame_of(W("menusuknya", 1, -14)), [0.75, 0.35, 1.35], [0.5, 1.76, 0.8], "M", "board", None, shows=["board", "crum"], whip=True, lead=0),
    cam(frame_of(W("Piring", 1, -10)), [1.6, -0.8, 1.6], [2.4, 2.6, 1.2], "W", "pelayan", None, shows=["pass"], whip=True, lead=0)]},
  {"id": "t7_hall", "place": "ruang_makan", "stations": [   # Crum peeks; the plate comes back empty; more please; the menu; everyone eats
    cam(frame_of(W("Crum", 4, -8)), *wide(-1.7, 1.7, 2.4, 1.45), "M", "crum", None, lead=0),
    cam(frame_of(W("kosong", 1, -14)), *PLATE_LOW, "O", "plate", None, whip=True, lead=0),
    cam(W("tambah"), *wide(0.5, 1.5, 2.6, 1.45), "W", "tamu", "tambah", shows=["plate"], whip=True),
    cam(frame_of(W("menu", 1, -10)), [-0.9, 0.2, 1.5], [-1.4, 2.15, 1.5], "O", "menu", None, shows=["menu"], whip=True, lead=0),
    cam(W("Orang"), *wide(0.6, 1.4, 2.8, 1.45), "W", "tamu", "Orang", shows=["plate"], whip=True)]},
  {"id": "t8_today", "place": "modern", "stations": [   # today we call them potato chips; then: but there is one problem
    cam(frame_of(W("Sekarang", 1, -8)), [0.2, -1.4, 1.2], [0.0, 1.4, 0.9], "M", "anak", None, lead=0, shows=["bag"]),
    cam(frame_of(W("keripik", 1, -12)), [0.3, -0.4, 1.0], [0.0, 1.2, 0.75], "M", "bag", None, shows=["anak"], whip=True, lead=0),
    cam(frame_of(W("Tapi", 2, -6)), *FACE(0.0, 1.7, 1.15, 0.1), "C", "anak", None, whip=True, lead=0)]},
  {"id": "t9_england", "place": "inggris", "stations": [   # England, decades earlier: the cookbook already has the recipe
    cam(frame_of(W("Puluhan", 1, -8)), *wide(0.3, 1.9, 3.0, 1.45), "W", "kitchiner", None, lead=0, shows=["book"]),
    cam(W("resep"), [0.3, 0.3, 1.45], [0.3, 1.2, 0.8], "O", "book", "resep", whip=True),
    cam(W("digoreng"), *wide(0.3, 1.9, 2.4, 1.45), "M", "kitchiner", "digoreng", shows=["book"], whip=True)]},
  {"id": "t10_end", "place": "dapur", "stations": [
    cam(frame_of(W("Jadi", 2, -8)), *wide(0.5, 1.9, 2.8, 1.45), "M", "crum", None, lead=0, shows=["board"]),
    cam(W("terkenal"), *FACE(0.5, 1.95, 1.5, 0.0), "C", "crum", "terkenal", whip=True)]},
]
TK = {t["id"]: i for i, t in enumerate(takes)}
END = frame_of(W("terkenal")) + 75
starts = [frame_of(t["stations"][0]["at"]) for t in takes] + [END]
for ti, t in enumerate(takes):   # long rests keep moving: a new angle every 2.5 s (sideways and closer), the word stays at rest
    S, out = t["stations"], []
    for i, st in enumerate(S):
        out.append(st); a0 = frame_of(st["at"]); a1 = frame_of(S[i + 1]["at"]) if i + 1 < len(S) else starts[ti + 1]
        if a1 - a0 < 62 or (ti == len(takes) - 1 and i == len(S) - 1) or ((st["aim"][0] - st["pos"][0]) ** 2 + (st["aim"][1] - st["pos"][1]) ** 2) ** .5 > 15: continue   # no side angles on far aims (the fleet, the towers): they swing round the figures   # the last framing holds still for the card on the lens
        p, q = st["pos"], st["aim"]; dx, dy = q[0] - p[0], q[1] - p[1]; D_ = (dx * dx + dy * dy) ** .5 or 1; nx, ny = -dy / D_, dx / D_
        for j, fa in enumerate(range(a0 + 30, a1 - 50, 45)):   # the inserted angle settles before the next word station
            side = (0.8 if (i + j) % 2 == 0 else -0.8) * (0.7 if D_ > 3.5 else 1); k = (-0.25 if j % 2 == 0 else 0.15) if D_ < 15 else 0.0
            if st["framing"] == "C": k = -0.9
            if st["framing"] == "O": side, k = side * .15, (.18 if j % 2 == 0 else -.1)   # an insert pushes in and out instead of circling the person beside the object
            out.append({"at": fa, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": "M" if st["framing"] in ("C", "O") else ("W" if j % 2 == 0 else "M"),
                        "hold": 0.2, "travel": 1.0, "drift": [round(nx * (0.3 if (i + j) % 2 else -0.3) * D_, 3), round(ny * (0.3 if (i + j) % 2 else -0.3) * D_, 3), 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out
    out[-1]["creep"] = 0.0006
takes[-1]["stations"][-1]["drift"] = [0, 0, 0]; takes[-1]["stations"][-1].pop("creep", None)   # the closing close-up holds still for the card on the lens

POS = {}
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
T = lambda i: starts[i]
acts = [
  act("tamu", 0, visible=False), act("pelayan", 0, visible=False), act("kitchiner", 0, visible=False), act("anak", 0, visible=False),
  act("crum", 0, place="dapur", pos=CRUM, look="cam", pose="m:react/stomp", face="k:furious"), act("crum", W("kesal"), look="cam", face="k:furious"),
  act("crum", T(TK["t1_out"]), visible=False),
  # the kitchen: chopping, frying, the plate comes back through the pass
  act("crum", T(TK["t2_kitchen"]), visible=True, pos=CRUM, look=[0.5, 1.76, 0.8], pose="stand", face="k:concentrate"),
  act("crum", W("sibuk"), pos=CRUM_K, walk=True, walk_pose="m:walk/D", look=[-1.3, 2.95, 1.1], pose="stand", face="k:happy"),
  act("pelayan", T(TK["t2_kitchen"]), place="dapur", visible=True, pos=PEL_IN, look=[2.6, 3.3, 1.2], pose="m:idle/A", face="k:nervous"),
  act("pelayan", W("sepiring"), pos=PEL_PASS, walk=True, walk_pose="m:serve/A+props", look=[2.6, 3.3, 1.2]), act("crum", W("dikembalikan"), look="pelayan", face="k:skeptical"),
  # the diner complains
  act("crum", T(TK["t3_complain"]), visible=False), act("pelayan", T(TK["t3_complain"]), place="ruang_makan", pos=PEL, look="tamu", face="k:worried"),
  act("tamu", T(TK["t3_complain"]), place="ruang_makan", visible=True, pos=TAMU, look="pelayan", pose="point_out", face="k:annoyed"), act("tamu", W("tebal"), look="cam"),
  # Crum cuts thinner
  act("tamu", T(TK["t4_thinner"]), visible=False), act("pelayan", T(TK["t4_thinner"]), visible=False), act("crum", T(TK["t4_thinner"]), visible=True, pos=CRUM, look=[0.5, 1.76, 0.8], pose="stand", face="k:annoyed"),
  # back again: still too thick, says the diner
  act("crum", T(TK["t5_back2"]), visible=False), act("tamu", T(TK["t5_back2"]), visible=True, pos=TAMU, look="pelayan", pose="m:idle/B", face="k:skeptical"), act("pelayan", T(TK["t5_back2"]), visible=True, pos=PEL, look="tamu", pose="m:idle/A", face="k:nervous"),
  act("tamu", W("Masih"), look="cam", pose="point_out", face="k:smug", say=[KEYS.index("masih"), KEYS.index("tebal", KEYS.index("masih"))]),
  # the revenge, the fork test, the plate goes out
  act("tamu", T(TK["t6_revenge"]), visible=False), act("pelayan", T(TK["t6_revenge"]), place="dapur", visible=True, pos=PEL_PASS, look=[2.6, 3.3, 1.2], pose="m:idle/A", face="k:nervous"), act("pelayan", W("Piring", 1, -12), pose="m:serve/B+props"), act("crum", T(TK["t6_revenge"]), visible=True, pos=CRUM, look="cam", pose="m:react/stomp", face="k:furious"),
  act("crum", W("mengiris", 2, -6), look=[0.5, 1.76, 0.8], pose="stand", face="k:concentrate"),
  act("crum", W("menggorengnya"), pos=CRUM_K, walk=True, walk_pose="m:walk/D", look=[-1.3, 2.95, 1.1], pose="stand", face="k:evil"),
  act("crum", W("garam"), pos=CRUM, walk=True, walk_pose="m:walk/D", look=[0.6, 1.8, 1.0], pose="stand", face="k:evil"),
  act("crum", W("menusuknya", 1, -14), look=[0.5, 1.76, 0.8], pose="stand", face="k:smirk"), act("crum", W("bisa"), look=[-1.3, 2.95, 1.1]), act("pelayan", W("garpu"), look="crum"), act("crum", W("garpu"), look=[2.6, 3.3, 1.2]), act("pelayan", W("dikirim"), look=[4.4, 1.0, 1.2]), act("pelayan", W("Piring"), look="crum", face="k:worried"), act("crum", W("pikirnya"), look="cam", face="k:slyWink"),
    act("pelayan", W("keluar", 1, -6), pos=PEL_IN, walk=True, walk_pose="m:serve/B+props", look=[4.4, 1.0, 1.2]), act("crum", W("dikirim"), look="pelayan", face="k:smirk"),
  # the hall: Crum peeks, the plate comes back empty, more please, the menu, everyone eats
  act("crum", T(TK["t7_hall"]), place="ruang_makan", pos=PEEK, look="tamu", pose="m:idle/A", face="k:smirk"), act("crum", W("marah"), look="cam", face="k:evil"),
  act("tamu", T(TK["t7_hall"]), visible=True, pos=TAMU, look=[0.4, 0.85, 0.8], pose="m:idle/B", face="k:skeptical"), act("pelayan", T(TK["t7_hall"]), place="ruang_makan", visible=True, pos=PEL, look="tamu", pose="m:idle/A", face="k:nervous"),
  act("tamu", W("kembali"), look="pelayan", face="k:happy"), act("crum", W("kosong"), look="tamu", pose="m:react/backaway", face="k:shocked"),
  act("tamu", W("minta"), look="cam", pose="m:eat_chip/A+props", face="k:happy"), act("pelayan", W("tambah"), face="k:surprised"),
  act("crum", W("menu"), look=[-1.4, 2.15, 1.5], face="k:proud"), act("tamu", W("Orang"), look="cam", pose="m:eat_chip/A+props", face="k:happy"), act("pelayan", W("Orang"), look="tamu", face="k:happy"), act("crum", W("Orang"), look="cam", face="k:happy"),
  # today: a kid with a bag of chips; then the problem
  act("crum", T(TK["t8_today"]), visible=False), act("tamu", T(TK["t8_today"]), visible=False), act("pelayan", T(TK["t8_today"]), visible=False),
  act("anak", T(TK["t8_today"]), place="modern", visible=True, pos=ANAK, look="cam", pose="m:eat_chip/B+props", face="k:happy"),
  act("anak", W("Tapi", 2), look="cam", pose="m:idle/A", face="k:worried"),
  # England, 1817: the cookbook
  act("anak", T(TK["t9_england"]), visible=False), act("kitchiner", T(TK["t9_england"]), place="inggris", visible=True, pos=KIT, look=[0.3, 1.2, 0.82], pose="m:write/A+props", face="k:concentrate"),
  act("kitchiner", W("digoreng", 1, -12), look="cam", pose="point_out", face="k:smug"),
  # the end: not the inventor, but famous
  act("kitchiner", T(TK["t10_end"]), visible=False), act("crum", T(TK["t10_end"]), place="dapur", visible=True, pos=CRUM, look=[2.6, 2.9, 1.2], pose="m:shrug/B", face="k:nervousSmile"),
  act("crum", W("terkenal", 1, -6), look=[0.5, -2.0, 1.5], pose="point_out", face="k:slyWink"),
]
def live_subject(f):   # what the camera is on when a sentence starts: every sentence is planned with its own picture
    live = [(frame_of(st["at"]), st["subject"]) for t in takes for st in t["stations"] if frame_of(st["at"]) <= f]
    return max(live)[1] if live else takes[0]["stations"][0]["subject"]
SUBJ = {"dapur": "crum", "ruang_makan": "tamu", "inggris": "kitchiner", "luar": "house", "modern": "anak"}
def place_at(i):
    f = int(WORDS[i]["s"] * 30); p = takes[0]["place"]
    for t, s in zip(takes, starts): p = t["place"] if f >= s else p
    return p
sents, a = [], 0
for i, w in enumerate(WORDS):
    if w["w"][-1] in ".?" or i == len(WORDS) - 1: sents.append((" ".join(x["w"] for x in WORDS[a:i + 1]), a, i)); a = i + 1
fly = [
  dict(at=4, place="dapur", kind="salt", from_=[1.2, 1.1, 1.2], n=60, up=2.4, spread=1.4, dur=70), dict(at=8, place="dapur", kind="chip", from_=[0.6, 1.76, 1.0], n=26, up=2.6, spread=1.6, dur=80),
  dict(at=F("kesabaran"), place="dapur", kind="chip", from_=[0.6, 1.76, 1.0], n=14, up=2.0, spread=1.2, dur=60),
  dict(at=F("garam"), place="dapur", kind="salt", from_=[1.2, 1.1, 1.25], n=70, up=2.2, spread=1.2, dur=70),
  dict(at=F("tambah"), place="ruang_makan", kind="chip", from_=[0.4, 0.85, 1.0], n=18, up=2.2, spread=1.3, dur=70),
  dict(at=F("garpu", 1, -4), place="dapur", kind="salt", from_=[0.5, 1.76, 0.98], n=24, up=1.2, spread=.5, dur=40),
  dict(at=F("Orang"), place="ruang_makan", kind="chip", from_=[0.4, 0.85, 1.1], n=30, up=2.6, spread=1.6, dur=80),
  dict(at=F("keripik", 1, 6), place="modern", kind="chip", from_=[0.0, 1.0, 0.8], n=24, up=2.0, spread=1.2, dur=70),
  dict(at=F("terkenal"), place="dapur", kind="chip", from_=[0.5, 1.4, 1.6], n=36, up=2.6, spread=1.8, dur=80),
  dict(at=F("terkenal", 1, 20), place="dapur", kind="lens", from_=[0.5, 1.6, 1.5], to=[0.5, 0.64, 1.49], dur=24, lines=[["PENEMU?", "#2a1a1f", 96], ["BUKAN.", "#c8302e", 110], ["TERKENAL?", "#2a1a1f", 80], ["YA!", "#2a9a3a", 130]]),
]
for b in fly: b["from"] = b.pop("from_")
# HANDS ON TOOLS (CB 2026-12-18: "gerakan karakter saat makan minum atau menggunakan alat ... harus realistis"): the tool is in the fist and its working end lands on
# what it works on (held3d + tip_at), the arm solved to it; chopping = the knife edge down on the board and up again every 6 frames
BOARD_DOWN, BOARD_UP = [0.5, 1.8, 0.81], [0.5, 1.8, 0.95]
def strokes(f0, f1, down, up, step=6):
    return [{"f0": f, "f1": f + step // 2 - 1, "at": down if (f - f0) // step % 2 == 0 else up, "ramp": [2, 2]} for f in range(f0, f1, step // 2)]
CHOP = [[T(TK["t2_kitchen"]), F("sibuk") - 4], [F("mengiris") - 4, F("tipis") + 10], [F("mengiris", 2) - 4, F("kertas") + 6]]
held3d = [dict(who="crum", obj="knife", module="sets/tools.js", builder="buildKnife", grip="point", hand="R", when="always", f0=a - 4, f1=b + 4, tip_at=strokes(a, b, BOARD_DOWN, BOARD_UP)) for a, b in CHOP]
KETTLE_IN, KETTLE_UP = [-1.25, 2.95, 1.15], [-1.25, 2.95, 1.3]
SALT_HI, SALT_LO = [0.6, 1.8, 1.15], [0.6, 1.8, 1.03]
CHIP_HIT, CHIP_UP = [0.45, 1.8, 0.815], [0.45, 1.8, 0.95]
fry_on = [[F("sibuk") + 30, T(TK["t3_complain"]) - 2], [F("menggorengnya") + 30, F("lalu", 2) - 2]]
held3d += [dict(who="crum", obj="skimmer", module="sets/tools.js", builder="buildSkimmer", grip="point", hand="R", when="always", f0=a - 4, f1=b + 4, tip_at=strokes(a, b, KETTLE_IN, KETTLE_UP, 16)) for a, b in fry_on]
held3d += [dict(who="crum", obj="shaker", module="sets/tools.js", builder="buildShaker", grip="raise", hand="R", when="always", f0=F("garam") + 24, f1=F("sekali") + 20, tip_at=strokes(F("garam") + 28, F("sekali") + 16, SALT_LO, SALT_HI, 8))]
held3d += [dict(who="crum", obj="fork", module="sets/tools.js", builder="buildFork", grip="point", hand="R", when="always", f0=F("menusuknya", 1, -12), f1=F("garpu", 1, 14), tip_at=strokes(F("menusuknya", 1, -8), F("garpu", 1, 10), CHIP_HIT, CHIP_UP, 10))]
film = {
  "title": "Kripik Kentang", "end": W("terkenal", 1, 75), "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "Ping-pong of plates", "why": "Every return of the plate is a cut between the hall and the kitchen; the thinner the slice, the closer the lens.", "signature": "The empty plate, then the diner asking for more."},
  "cast": {"anak": {"puppet": "cast:anak", "height": 1.25}, "crum": {"puppet": "cast:crum", "height": 1.78, "walk_speed": 0.9}, "tamu": {"puppet": "cast:tamu", "height": 1.72}, "pelayan": {"puppet": "cast:pelayan", "height": 1.74}, "kitchiner": {"puppet": "cast:kitchiner", "height": 1.7}},
  "places": {"luar": {"set": "luar", "light": "day", "time": "siang", "weather": "cerah", "far": ["forest", "hills"], "backdrop": 12}, "modern": {"set": "modern", "light": "interior", "backdrop": 5.5}, "dapur": {"set": "dapur", "light": "interior", "backdrop": 5.5}, "ruang_makan": {"set": "ruang_makan", "light": "interior", "backdrop": 5.5}, "inggris": {"set": "inggris", "light": "interior", "backdrop": 5.5}},
  "props": {"sign": {"pos": [-2.6, 1.2, 1.2]}, "house": {"pos": [0, 8, 3]}, "pass": {"pos": [2.6, 3.3, 1.2]}, "fork": {"pos": [0.6, 0.82, 0.8]}, "menu": {"pos": [-1.4, 2.15, 1.5]}, "bag": {"pos": [0, 0.95, 0.7]}, "board": {"pos": [0.5, 1.76, 0.8]}, "kettle": {"pos": [-1.3, 2.95, 1.15]}, "salt": {"pos": [1.25, 1.3, 1.0]}, "plate": {"pos": [0.4, 0.85, 0.82]}, "book": {"pos": [0.3, 1.2, 0.82]}},
  "slices": [[0, 2], [T(TK["t2_kitchen"]), 0], [F("tipis"), 1], [F("setipis"), 2]],
  "chop": [[T(TK["t2_kitchen"]), F("sibuk")], [F("mengiris") - 4, F("tipis") + 10], [F("mengiris", 2) - 4, F("kertas") + 6]], "frying": [[F("sibuk"), T(TK["t3_complain"])], [F("menggorengnya"), F("lalu", 2)]],
  "pass": [[0, "none"], [F("dikembalikan") - 6, "fries"], [T(TK["t3_complain"]), "none"], [F("Piring", 1, -12), "chips"], [F("keluar", 1, 10), "none"]],
  "fork_stab": F("menusuknya", 1, -8), "menu_at": F("menu", 1, -4),
  "plate": [[0, "fries"], [F("Dikembalikan", 2, -10), "thin"], [T(TK["t7_hall"]), "chips"], [F("kosong", 1, -12), "empty"]],
  "caption_keys": {"amerika": "#5aa0ff", "restoran": "#ffd23f", "mewah": "#ffd23f", "dapur": "#ff8a3a", "dikembalikan": "#ff5a4f", "menggorengnya": "#ff8a3a", "menu": "#ffd23f", "sekarang": "#5aa0ff", "buku": "#c58bff", "kesal": "#ff5a4f", "koki": "#ffd23f", "crum": "#ffd23f", "george": "#ffd23f", "saratoga": "#5aa0ff", "1853": "#5aa0ff", "kentang": "#e9b24a", "goreng": "#e9b24a", "tebal": "#ff8a3a",
                   "tipis": "#6ee07a", "setipis": "#6ee07a", "kertas": "#ffffff", "kesabaran": "#ff5a4f", "garam": "#ffffff", "garpu": "#aaaaaa", "marah": "#ff5a4f", "kosong": "#6ee07a", "tambah": "#6ee07a",
                   "chips": "#e9b24a", "keripik": "#e9b24a", "masalah": "#ff5a4f", "inggris": "#c58bff", "resep": "#c58bff", "menemukan": "#ff8a3a", "terkenal": "#ffd23f"},
  "takes": takes, "acts": acts, "fly": fly, "held3d": held3d,
  "sentences": [{"text": t, "words": [a, b], "subject": live_subject(int(WORDS[a]["s"] * 30) + 6)} for t, a, b in sents],
  "fx": [{"at": W(w, n), "kind": k, "on": o} for w, n, k, o in [("kesal", 1, "stamp_stop", "crum"), ("kesabaran", 1, "stamp_stop", "crum"), ("kosong", 1, "glow", "crum"), ("Chips", 1, "glow", "crum"), ("masalah", 1, "stamp_stop", "crum"), ("terkenal", 1, "glow", "crum")]],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("Bayangkan", 1, "warm"), ("Saratoga", 1, "gold"), ("koki", 2, "warm"), ("kesabaran", 1, "dark"), ("Tapi", 1, "gold"), ("Puluhan", 1, "cold"), ("Jadi", 2, "warm")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("kesal", 1, 1.3), ("kesabaran", 1, 1.4), ("kosong", 1, 1.3), ("masalah", 1, 1.2), ("terkenal", 1, 1.3)]] + [{"at": 0, "amp": 1.4}],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts,", len(sents), "sentences, end", END)
