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
# marks (plan metres; the camera looks along +Y). Kitchen: work table x -.35..1.35 y 1.25, range x -1.6 y 3.0, pass shelf x 2.7.
# Dining room: the diner's table x .4 y 1.1 (plate at y .85), chandelier above it. Study: desk x .3 y 1.3.
CRUM, CRUM_K, TAMU, PEL, PEEK, KIT = [0.5, 1.95, 0], [-0.6, 2.05, 0], [0.4, 1.5, 0], [1.35, 0.8, 0], [-1.7, 1.7, 0], [0.3, 1.95, 0]
takes = [
  {"id": "t0_hook", "place": "dapur", "stations": [   # the climax first: Crum furious, salt and paper-thin chips flying off his board
    cam(0, [1.3, -0.5, 1.5], [0.5, 1.9, 1.3], "M", "crum", shows=["board"]), cam(W("kesal"), *FACE(0.5, 1.95, 1.5, 0.15), "C", "crum", "kesal", whip=True)]},
  {"id": "t1_hall", "place": "ruang_makan", "stations": [   # Saratoga Springs 1853: the luxury hall, the fussy diner at his table
    cam(frame_of(W("Saratoga", 1, -8)), [0.4, -2.6, 1.9], [0.4, 1.6, 1.4], "W", "tamu", None, lead=0, shows=["plate"]),
    cam(W("restoran"), *wide(0.4, 1.4, 2.6, 1.45), "M", "tamu", "restoran", shows=["plate"], whip=True)]},
  {"id": "t2_kitchen", "place": "dapur", "stations": [
    cam(frame_of(W("koki", 2, -8)), *wide(0.5, 1.9, 3.0, 1.45), "M", "crum", None, lead=0, shows=["board"]),
    cam(frame_of(W("sibuk", 1, -12)), [-0.6, -0.9, 1.6], [-0.9, 2.6, 1.15], "W", "crum", None, shows=["kettle"], whip=True, lead=0)]},
  {"id": "t3_back1", "place": "ruang_makan", "stations": [   # the first plate comes back: too thick
    cam(frame_of(W("Lalu", 1, -8)), *wide(0.9, 1.2, 2.8, 1.4), "M", "pelayan", None, lead=0, shows=["plate"]),
    cam(W("mengeluh"), *wide(0.4, 1.5, 2.4, 1.45), "M", "tamu", "mengeluh", whip=True, lead=10), cam(W("tebal"), [0.45, -0.7, 1.4], [0.4, 1.1, 1.05], "M", "plate", "tebal", whip=True, lead=14)]},
  {"id": "t4_thinner", "place": "dapur", "stations": [
    cam(frame_of(W("mengiris", 1, -8)), [0.7, 0.1, 1.45], [0.5, 1.2, 0.95], "O", "board", None, lead=0), cam(W("tipis"), *wide(0.5, 1.9, 2.6, 1.45), "M", "crum", "tipis", shows=["board"], whip=True)]},
  {"id": "t5_back2", "place": "ruang_makan", "stations": [
    cam(frame_of(W("Dikembalikan", 2, -8)), *wide(0.6, 1.3, 2.8, 1.4), "M", "tamu", None, lead=0, shows=["plate"]),
    cam(W("Masih"), *FACE(0.4, 1.55, 1.45, 0.2), "C", "tamu", "Masih", whip=True, lead=10)]},
  {"id": "t6_revenge", "place": "dapur", "stations": [   # Crum loses his patience: paper-thin, fried hard, salted to the sky
    cam(frame_of(W("Crum", 3, -8)), *FACE(0.5, 1.95, 1.5, -0.2), "C", "crum", None, lead=0),
    cam(frame_of(W("setipis", 1, -12)), [0.7, 0.2, 1.4], [0.5, 1.2, 0.95], "O", "board", None, whip=True, lead=0),
    cam(W("menggorengnya"), *wide(-0.4, 2.0, 2.8, 1.45), "M", "crum", "menggorengnya", shows=["kettle"], whip=True),
    cam(W("garam"), *wide(0.6, 1.9, 2.6, 1.45), "M", "crum", "garam", shows=["salt"], whip=True),
    cam(W("pikirnya"), *FACE(0.5, 1.95, 1.5, 0.2), "C", "crum", "pikirnya", whip=True)]},
  {"id": "t7_empty", "place": "ruang_makan", "stations": [   # the plate goes out; Crum peeks from the door, waiting for the explosion
    cam(frame_of(W("Piring", 1, -8)), *wide(0.4, 1.3, 3.0, 1.45), "W", "tamu", None, lead=0, shows=["plate"]),
    cam(W("menunggu"), *wide(-1.7, 1.7, 2.4, 1.45), "M", "crum", "menunggu", whip=True),
    cam(frame_of(W("kosong", 1, -14)), [0.45, -0.7, 1.4], [0.4, 1.1, 1.05], "M", "plate", None, whip=True, lead=0),
    cam(W("tambah"), *wide(0.5, 1.5, 2.6, 1.45), "W", "tamu", "tambah", shows=["plate"], whip=True)]},
  {"id": "t8_famous", "place": "dapur", "stations": [
    cam(frame_of(W("Hidangan", 1, -8)), *wide(0.5, 1.9, 3.0, 1.45), "M", "crum", None, lead=0, shows=["board"]),
    cam(W("Saratoga", 2), *wide(0.8, 1.9, 2.4, 1.45), "W", "crum", "Saratoga", whip=True, lead=10),
    cam(frame_of(W("keripik", 1, -12)), [0.7, 0.2, 1.4], [0.5, 1.2, 0.95], "O", "board", None, whip=True, lead=0),
    cam(W("masalah"), *FACE(0.5, 1.95, 1.5, -0.15), "C", "crum", "masalah", whip=True, lead=10)]},
  {"id": "t9_england", "place": "inggris", "stations": [   # England, decades earlier: the cookbook already has the recipe
    cam(frame_of(W("Puluhan", 1, -8)), *wide(0.3, 1.9, 3.0, 1.45), "W", "kitchiner", None, lead=0, shows=["book"]),
    cam(W("resep"), [0.3, 0.3, 1.45], [0.3, 1.2, 0.8], "O", "book", "resep", whip=True),
    cam(W("digoreng"), *wide(0.3, 1.9, 2.4, 1.45), "M", "kitchiner", "digoreng", shows=["book"], whip=True)]},
  {"id": "t10_end", "place": "dapur", "stations": [
    cam(frame_of(W("Jadi", 2, -8)), *wide(0.5, 1.9, 2.8, 1.45), "M", "crum", None, lead=0, shows=["board"]),
    cam(W("terkenal"), *FACE(0.5, 1.95, 1.5, 0.0), "C", "crum", "terkenal", whip=True)]},
]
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
  act("tamu", 0, visible=False), act("pelayan", 0, visible=False), act("kitchiner", 0, visible=False),
  # t0 the hook: Crum furious, salt flying
  act("crum", 0, place="dapur", pos=CRUM, look="cam", pose="m:react/stomp", face="k:furious"), act("crum", W("kesal"), look="cam", face="k:furious"),
  # t1 the hall: the fussy diner
  act("crum", T(1), visible=False), act("tamu", T(1), place="ruang_makan", visible=True, pos=TAMU, look="cam", pose="m:idle/B", face="k:smug"),
  act("tamu", W("mewah"), look=[0.4, 0.85, 0.8], face="k:skeptical"),
  # t2 the kitchen: Crum busy
  act("tamu", T(2), visible=False), act("crum", T(2), place="dapur", visible=True, pos=CRUM, look=[0.5, 1.15, 0.95], pose="m:idle/A", face="k:concentrate"),
  act("crum", W("sibuk"), pos=CRUM_K, walk=True, walk_pose="m:walk/D", look=[-1.3, 2.9, 1.1]),
  # t3 the first plate back: too thick
  act("crum", T(3), visible=False), act("tamu", T(3), place="ruang_makan", visible=True, pos=TAMU, look="pelayan", pose="m:idle/B", face="k:annoyed"),
  act("pelayan", T(3), place="ruang_makan", visible=True, pos=PEL, look="tamu", pose="m:idle/A", face="k:nervous"),
  act("tamu", W("mengeluh"), look="pelayan", pose="point_out", face="k:annoyed"), act("pelayan", W("tebal"), face="k:worried"),
  # t4 Crum cuts thinner
  act("tamu", T(4), visible=False), act("pelayan", T(4), visible=False), act("crum", T(4), visible=True, pos=CRUM, look=[0.5, 1.15, 0.95], pose="m:idle/A", face="k:annoyed"),
  act("crum", W("tipis"), look="cam", face="k:skeptical"),
  # t5 back again: still too thick, says the diner
  act("crum", T(5), visible=False), act("tamu", T(5), visible=True, pos=TAMU, look="pelayan", pose="m:idle/B", face="k:skeptical"), act("pelayan", T(5), visible=True, pos=PEL, look="tamu", pose="m:idle/A", face="k:nervous"),
  act("tamu", W("Masih"), look="cam", pose="point_out", face="k:smug", say=[KEYS.index("masih"), KEYS.index("tebal", KEYS.index("masih"))]),
  # t6 the revenge: furious, paper-thin, fried hard, salted, a sly plan
  act("tamu", T(6), visible=False), act("pelayan", T(6), visible=False), act("crum", T(6), visible=True, pos=CRUM, look="cam", pose="m:react/stomp", face="k:furious"),
  act("crum", W("setipis"), look=[0.5, 1.15, 0.95], pose="m:idle/A", face="k:concentrate"),
  act("crum", W("menggorengnya"), pos=CRUM_K, walk=True, walk_pose="m:walk/D", look=[-1.3, 2.9, 1.1], face="k:evil"),
  act("crum", W("garam"), pos=CRUM, walk=True, walk_pose="m:walk/D", look=[1.25, 1.05, 1.0], face="k:evil"),
  act("crum", W("pikirnya", 1, -20), look="cam", pose="m:idle/B", face="k:slyWink"),
  # t7 the plate goes out and comes back empty
  act("crum", T(7), place="ruang_makan", pos=PEEK, look="tamu", pose="m:idle/A", face="k:smirk"),
  act("tamu", T(7), visible=True, pos=TAMU, look=[0.4, 0.85, 0.8], pose="m:idle/B", face="k:skeptical"), act("pelayan", T(7), visible=True, pos=PEL, look="tamu", pose="m:idle/A", face="k:nervous"),
  act("tamu", W("kembali"), look="pelayan", face="k:happy"), act("crum", W("marah"), look="cam", face="k:evil"), act("crum", W("kosong"), look="tamu", pose="m:react/backaway", face="k:shocked"),
  act("tamu", W("tambah"), look="cam", pose="m:shrug/A", face="k:excited"), act("pelayan", W("tambah"), face="k:surprised"),
  # t8 famous: Saratoga Chips; then the problem
  act("tamu", T(8), visible=False), act("pelayan", T(8), visible=False), act("crum", T(8), place="dapur", pos=CRUM, look="cam", pose="m:idle/B", face="k:proud"),
  act("crum", W("Saratoga", 2), look=[-1.3, 2.9, 1.1], pose="point_out", face="k:happy"), act("crum", W("Sekarang"), look="cam", face="k:proud"), act("crum", W("masalah"), look=[2.6, 2.9, 1.2], pose="m:idle/A", face="k:nervous"),
  # t9 England, 1817: the cookbook
  act("crum", T(9), visible=False), act("kitchiner", T(9), place="inggris", visible=True, pos=KIT, look=[0.3, 1.2, 0.82], pose="m:idle/A", face="k:concentrate"),
  act("kitchiner", W("digoreng", 1, -12), look="cam", pose="point_out", face="k:smug"),
  # t10 the end: not the inventor, but famous
  act("kitchiner", T(10), visible=False), act("crum", T(10), visible=True, pos=CRUM, look=[2.6, 2.9, 1.2], pose="m:shrug/B", face="k:nervousSmile"),
  act("crum", W("terkenal", 1, -6), look=[0.5, -2.0, 1.5], pose="point_out", face="k:slyWink"),
]
SUBJ = {"dapur": "crum", "ruang_makan": "tamu", "inggris": "kitchiner"}
def place_at(i):
    f = int(WORDS[i]["s"] * 30); p = takes[0]["place"]
    for t, s in zip(takes, starts): p = t["place"] if f >= s else p
    return p
sents, a = [], 0
for i, w in enumerate(WORDS):
    if w["w"][-1] in ".?" or i == len(WORDS) - 1: sents.append((" ".join(x["w"] for x in WORDS[a:i + 1]), a, i)); a = i + 1
fly = [
  dict(at=4, place="dapur", kind="salt", from_=[1.2, 1.1, 1.2], n=60, up=2.4, spread=1.4, dur=70), dict(at=8, place="dapur", kind="chip", from_=[0.6, 1.15, 1.0], n=26, up=2.6, spread=1.6, dur=80),
  dict(at=F("kesabaran"), place="dapur", kind="chip", from_=[0.6, 1.15, 1.0], n=14, up=2.0, spread=1.2, dur=60),
  dict(at=F("garam"), place="dapur", kind="salt", from_=[1.2, 1.1, 1.25], n=70, up=2.2, spread=1.2, dur=70),
  dict(at=F("tambah"), place="ruang_makan", kind="chip", from_=[0.4, 0.85, 1.0], n=18, up=2.2, spread=1.3, dur=70),
  dict(at=F("Saratoga", 2), place="dapur", kind="chip", from_=[0.5, 1.4, 1.6], n=40, up=2.8, spread=2.0, dur=90),
  dict(at=F("resep"), place="inggris", kind="paper", from_=[0.3, 1.2, 1.0], n=10, up=1.8, spread=1.0, dur=70),
  dict(at=F("terkenal"), place="dapur", kind="chip", from_=[0.5, 1.4, 1.6], n=36, up=2.6, spread=1.8, dur=80),
  dict(at=F("terkenal", 1, 20), place="dapur", kind="lens", from_=[0.5, 1.6, 1.5], to=[0.5, 0.64, 1.49], dur=24, lines=[["PENEMU?", "#2a1a1f", 96], ["BUKAN.", "#c8302e", 110], ["TERKENAL?", "#2a1a1f", 80], ["YA!", "#2a9a3a", 130]]),
]
for b in fly: b["from"] = b.pop("from_")
film = {
  "title": "Kripik Kentang", "end": W("terkenal", 1, 75), "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "Ping-pong of plates", "why": "Every return of the plate is a cut between the hall and the kitchen; the thinner the slice, the closer the lens.", "signature": "The empty plate, then the diner asking for more."},
  "cast": {"crum": {"puppet": "cast:crum", "height": 1.78, "walk_speed": 0.9}, "tamu": {"puppet": "cast:tamu", "height": 1.72}, "pelayan": {"puppet": "cast:pelayan", "height": 1.74}, "kitchiner": {"puppet": "cast:kitchiner", "height": 1.7}},
  "places": {"dapur": {"set": "dapur", "light": "interior", "backdrop": 5.5}, "ruang_makan": {"set": "ruang_makan", "light": "interior", "backdrop": 5.5}, "inggris": {"set": "inggris", "light": "interior", "backdrop": 5.5}},
  "props": {"board": {"pos": [0.5, 1.15, 0.95]}, "kettle": {"pos": [-1.3, 2.95, 1.15]}, "salt": {"pos": [1.25, 1.05, 1.0]}, "plate": {"pos": [0.4, 0.85, 0.82]}, "book": {"pos": [0.3, 1.2, 0.82]}},
  "slices": [[0, 2], [T(2), 0], [F("tipis"), 1], [F("setipis"), 2]],
  "plate": [[0, "fries"], [F("Dikembalikan", 2, -10), "thin"], [F("Piring", 1, -10), "chips"], [F("kosong", 1, -12), "empty"]],
  "caption_keys": {"kesal": "#ff5a4f", "koki": "#ffd23f", "crum": "#ffd23f", "george": "#ffd23f", "saratoga": "#5aa0ff", "1853": "#5aa0ff", "kentang": "#e9b24a", "goreng": "#e9b24a", "tebal": "#ff8a3a",
                   "tipis": "#6ee07a", "setipis": "#6ee07a", "kertas": "#ffffff", "kesabaran": "#ff5a4f", "garam": "#ffffff", "garpu": "#aaaaaa", "marah": "#ff5a4f", "kosong": "#6ee07a", "tambah": "#6ee07a",
                   "chips": "#e9b24a", "keripik": "#e9b24a", "masalah": "#ff5a4f", "inggris": "#c58bff", "resep": "#c58bff", "menemukan": "#ff8a3a", "terkenal": "#ffd23f"},
  "takes": takes, "acts": acts, "fly": fly,
  "sentences": [{"text": t, "words": [a, b], "subject": {"Tapi piringnya": "plate"}.get(" ".join(t.split()[:2]), SUBJ[place_at(a)])} for t, a, b in sents],
  "fx": [{"at": W(w, n), "kind": k, "on": o} for w, n, k, o in [("kesal", 1, "stamp_stop", "crum"), ("kesabaran", 1, "stamp_stop", "crum"), ("kosong", 1, "glow", "crum"), ("Chips", 1, "glow", "crum"), ("masalah", 1, "stamp_stop", "crum"), ("terkenal", 1, "glow", "crum")]],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("Bayangkan", 1, "warm"), ("Saratoga", 1, "gold"), ("koki", 2, "warm"), ("kesabaran", 1, "dark"), ("Tapi", 1, "gold"), ("Puluhan", 1, "cold"), ("Jadi", 2, "warm")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("kesal", 1, 1.3), ("kesabaran", 1, 1.4), ("kosong", 1, 1.3), ("masalah", 1, 1.2), ("terkenal", 1, 1.3)]] + [{"at": 0, "amp": 1.4}],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts,", len(sents), "sentences, end", END)
