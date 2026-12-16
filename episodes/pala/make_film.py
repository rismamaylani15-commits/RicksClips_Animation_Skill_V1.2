# Generates film.json for "Pala" (Run for Manhattan). Edit here, then: python make_film.py && python ../../tools/film_plan.py check film.json
import json, os
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def W(word, n=1, d=0): word = word.strip('!,.?":'); return [word, n, d] if d else [word, n]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
F = lambda w, n=1, d=0: frame_of(W(w, n, d))
def cam(at, pos, aim, framing, subject, word=None, hold=0.4, lead=4, shows=None, travel=None, whip=False, cut=False):
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    d = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5
    k = (0.12 if framing == "C" else 0.2) * min(d, 4) * (0.4 if d > 10 else 1) * (1 if len(str(at)) % 2 else -1); nx, ny = (-(aim[1] - pos[1]) / (d or 1), (aim[0] - pos[0]) / (d or 1))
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
FACE = lambda x, y, hz=1.5, side=0.0: ([x + side, y - 1.15, hz], [x, y, hz])
LOW = lambda x, y, hz=1.0: ([x + .3, y - 1.6, .55], [x, y, hz])
# marks (plan metres; the camera looks along +Y)
TRADER, CAPT, ISL = [-0.2, 0.4, 0], [0.9, 0.6, 0], [-3.6, 1.0, 0]
AMS_NL, AMS_EN0, AMS_EN = [-0.4, 0.4, 0], [4.2, 0.3, 0], [1.1, 0.6, 0]
DEAL_NL, DEAL_EN = [-0.75, 0.35, 0], [0.75, 0.35, 0]
NY_NL, NY_EN = [-0.2, 0.5, 0], [1.3, 0.8, 0]
END_CAM = ([-0.2, -1.8, 1.45], [-0.2, 0.5, 1.4])
takes = [
  {"id": "t1_run", "place": "run", "stations": [   # the most exciting moment first: the scale slams to the nutmeg side, gold flies
    cam(0, [-0.4, -0.9, 1.75], [-1.3, 0.8, 1.45], "M", "scale", shows=["belanda"]), cam(W("New"), *FACE(-0.2, 0.4, 1.55, 0.25), "C", "belanda", "New", whip=True),
    cam(W("untung"), *wide(-0.4, 0.5, 2.4, 1.45), "M", "belanda", "untung", shows=["scale"], whip=True),
    cam(W("Tahun"), [0, -5.0, 1.6], [0, 6, 1.7], "W", "belanda", "Tahun", shows=["grove"], travel=0.8, lead=8),
    cam(W("tergila-gila"), *wide(-0.3, 0.4, 2.2, 1.45), "M", "belanda", "tergila-gila", shows=["scale"], whip=True),
    cam(W("pala"), [-1.0, -0.3, 1.65], [-1.3, 0.8, 1.6], "O", "scale", "pala", whip=True),
    cam(W("mahal"), *FACE(-0.2, 0.4, 1.55, 0.25), "C", "belanda", "mahal", whip=True),
    cam(W("Kepulauan"), [1.2, -3.6, 1.6], [3, 34, 2.4], "W", "belanda", "Kepulauan", shows=["ships"], travel=0.8, lead=8),
    cam(W("Kecuali"), *wide(1.0, 0.7, 3.0, 1.45), "W", "courthope", "Kecuali", shows=["flag_run"], cut=True),
    cam(W("Run"), *LOW(0.9, 0.6, 1.8), "M", "courthope", "Run", shows=["flag_run"], whip=True),
    cam(W("mengepung"), [-1.0, 0.6, 2.0], [3, 34, 2.2], "O", "ships", "mengepung", cut=True),
    cam(W("Courthope"), *FACE(0.9, 0.6, 1.55, 0.2), "C", "courthope", "Courthope", whip=True, hold=0.5),
    cam(W("mati-matian"), *wide(0.9, 0.6, 2.0, 1.45), "M", "courthope", "mati-matian", whip=True),
    cam(W("tewas"), [2.9, -0.7, 1.25], [3.2, 1.6, 0.6], "O", "grave", "tewas", whip=True, hold=0.5)]},
  {"id": "t2_ams", "place": "amsterdam", "stations": [   # the little Dutch town on Manhattan; the English take it
    cam(W("Sementara", 1, -6), [0, -4.6, 1.6], [0, 8, 2.0], "W", "belanda", "Sementara", lead=0, shows=["mill"]),
    cam(W("Manhattan"), [-0.6, -1.6, 1.6], [-0.2, 2.0, 1.8], "M", "belanda", "Manhattan", shows=["ams_sign"], whip=True),
    cam(W("Nieuw"), *wide(0.4, 0.5, 3.4, 1.5), "W", "belanda", "Nieuw", shows=["inggris", "flag_ams"], whip=True),
    cam(W("merebutnya"), *FACE(-0.4, 0.4, 1.55, 0.25), "C", "belanda", "merebutnya", whip=True, hold=0.5)]},
  {"id": "t3_deal", "place": "perjanjian", "stations": [   # Breda 1667: the swap
    cam(W("Tahun", 2, -6), *wide(0, 0.6, 3.4, 1.5), "W", "belanda", "Tahun", lead=0, shows=["inggris", "map"]),
    cam(W("berdamai"), [0, -1.6, 1.4], [0, 0.8, 1.25], "M", "belanda", "berdamai", shows=["inggris"], whip=True),
    cam(W("kesepakatan"), [0, -0.25, 1.8], [0, 1.0, 0.85], "O", "deeds", "kesepakatan", whip=True),
    cam(W("Run", 3), *wide(-0.75, 0.35, 2.0, 1.45), "M", "belanda", "Run", whip=True),
    cam(W("Manhattan", 2), *wide(0.75, 0.35, 2.0, 1.45), "M", "inggris", "Manhattan", whip=True),
    cam(W("menang"), *FACE(-0.75, 0.35, 1.55, 0.25), "C", "belanda", "menang", whip=True, hold=0.5),
    cam(W("Pala", 3), *wide(-0.4, 0.5, 2.6, 1.45), "M", "belanda", "Pala", shows=["map"], whip=True)]},
  {"id": "t4_run", "place": "run", "stations": [   # nutmeg grows elsewhere, the price falls; Run today
    cam(W("Tapi", 1, -6), *wide(-0.4, 0.5, 3.4, 1.5), "W", "belanda", "Tapi", lead=0, shows=["grove"]),
    cam(W("ditanam"), [-2.4, -2.2, 1.6], [-4.0, 4.0, 1.8], "W", "belanda", "ditanam", shows=["grove", "warga"], whip=True),
    cam(W("jatuh"), *FACE(-0.2, 0.4, 1.55, -0.25), "C", "belanda", "jatuh", whip=True, hold=0.5)]},
  {"id": "t4b_run", "place": "run", "stations": [   # cut: Run today, the ships and the flag gone
    cam(W("Hari", 1, -6), [-2.4, -3.4, 1.5], [-3, 10, 1.7], "W", "warga", "Hari", lead=0),
    cam(W("sunyi"), *wide(-3.6, 1.0, 2.0, 1.45), "M", "warga", "sunyi", whip=True)]},
  {"id": "t5_ny", "place": "newyork", "stations": [   # the reveal: Manhattan is New York
    dict(cam(W("Dan", 4, -6), [0, -4.6, 0.9], [0, 8, 7.5], "W", "towers", "Dan", lead=0, shows=["belanda"]), drift=[0.12, 0, 0]),
    cam(W("Sekarang"), *wide(-0.2, 0.5, 2.4, 1.45), "M", "belanda", "Sekarang", shows=["ny_sign"], whip=True),
    cam(W("New", 2), *FACE(-0.2, 0.5, 1.55, 0.25), "C", "belanda", "New", whip=True, hold=0.5),
    cam(W("York", 2, 24), *END_CAM, "M", "belanda", "York", whip=True)]},
]
END = frame_of(W("York", 2)) + 96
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
            out.append({"at": fa, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": "M" if st["framing"] in ("C", "O") else ("W" if j % 2 == 0 else "M"),
                        "hold": 0.2, "travel": 1.0, "drift": [round(nx * (0.3 if (i + j) % 2 else -0.3) * D_, 3), round(ny * (0.3 if (i + j) % 2 else -0.3) * D_, 3), 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out
    out[-1]["creep"] = 0.0006

POS = {}
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
T = lambda i: starts[i]
acts = [
  act("inggris", 0, visible=False),
  # t1 Run: the scale, the craze, the Banda islands, the siege, Courthope
  act("belanda", 0, place="run", pos=TRADER, look="cam", pose="m:react/backaway", face="k:shocked"), act("belanda", 14, pose="m:idle/A", face="k:slyWink"),
  act("courthope", 0, place="run", pos=CAPT, look="cam", pose="m:idle/B", face="k:concentrate"),
  act("warga", 0, place="run", pos=ISL, look=[-2.8, 2.0, .6], pose="m:idle/A", face="k:standard"), act("warga", W("pala"), look="belanda", face="k:happy"), act("warga", W("Banda"), look=[3, 30, 2], face="k:worried"),
  act("warga", W("mengepung"), face="k:scared"), act("warga", W("tewas"), look=[3.2, 1.6, .6], face="k:sad"),
  act("belanda", W("New"), look="cam", face="k:slyWink"), act("belanda", W("untung"), pose="m:shrug/B", face="k:smug"),
  act("belanda", W("Tahun"), look=[-5.5, 5.5, 2], pose="point_out", face="k:excited"), act("belanda", W("tergila-gila"), look="cam", pose="m:react/idea", face="k:excited"),
  act("belanda", W("pala"), look=[-1.3, 0.8, 1.6], pose="m:idle/B", face="k:happy"), act("belanda", W("mahal"), look="cam", pose="m:react/backaway", face="k:shocked"),
  act("belanda", W("Banda"), look=[3, 30, 2], pose="point_out", face="k:proud"), act("courthope", W("Banda"), look=[3, 30, 2], face="k:worried"),
  act("belanda", W("Belanda"), look="courthope", pose="m:idle/A", face="k:evil"),
  act("courthope", W("Kecuali"), look="cam", pose="point_out", face="k:proud"), act("courthope", W("Run"), look=[-3.0, -2.0, 1.5], face="k:smug"),
  act("courthope", W("mengepung"), look=[3, 30, 2], pose="m:react/backaway", face="k:scared"), act("belanda", W("mengepung"), look="courthope", face="k:smirk"),
  act("courthope", W("Courthope", 1, -14), look="cam", pose="m:idle/B", face="k:angry"), act("courthope", W("mati-matian"), pose="m:react/stomp", face="k:furious"),
  act("courthope", W("tewas"), visible=False),
  # t2 Nieuw Amsterdam: the Dutch town, the English take it
  act("courthope", T(1), visible=False), act("warga", T(1), visible=False),
  act("belanda", T(1), place="amsterdam", pos=[-2.8, 0.2, 0], look=[0, 3.4, 2.4], pose="m:idle/A", face="k:happy"),
  act("belanda", W("dunia", 2), pos=AMS_NL, walk=True, walk_pose="m:walk/D", look="cam"), act("belanda", W("Manhattan"), look="cam", face="k:proud"),
  act("inggris", T(1), place="amsterdam", visible=True, pos=AMS_EN0, look=[0, 3.4, 2.4], pose="m:idle/A", face="k:smirk"),
  act("belanda", W("Nieuw"), look=[0, 3.4, 2.4], pose="point_out", face="k:proud"),
  act("inggris", W("Namanya", 1), pos=AMS_EN, walk=True, walk_pose="m:walk/D", look=[-0.4, 0.4, 1.5]),
  act("inggris", W("merebutnya"), look="belanda", pose="point_out", face="k:evil"), act("belanda", W("merebutnya"), look="inggris", pose="m:react/backaway", face="k:scared"),
  # t3 Breda: the swap
  act("belanda", T(2), place="perjanjian", pos=DEAL_NL, look="inggris", pose="m:idle/B", face="k:concentrate"), act("inggris", T(2), place="perjanjian", pos=DEAL_EN, look="belanda", pose="m:idle/A", face="k:standard"),
  act("belanda", W("berdamai"), face="k:nervousSmile"), act("inggris", W("berdamai"), face="k:happy"),
  act("belanda", W("kesepakatan"), look=[0, 1.05, .85], pose="m:react/idea", face="k:slyWink"), act("inggris", W("kesepakatan"), look=[0, 1.05, .85], pose="m:shrug/A", face="k:smirk"),
  act("belanda", W("Run", 3), look="cam", pose="point_out", face="k:smug"), act("inggris", W("Manhattan", 2), look="cam", pose="m:shrug/B", face="k:smirk"),
  act("belanda", W("menang"), look="cam", pose="m:react/stomp", face="k:happy"), act("inggris", W("menang"), look="belanda", face="k:slyWink"),
  act("belanda", W("Pala", 3), look=[0, 3.5, 1.6], pose="m:idle/B", face="k:proud"),
  # t4 Run again: the trees go elsewhere, the price falls, the quiet island today
  act("inggris", T(3), visible=False), act("belanda", T(3), place="run", pos=TRADER, look="cam", pose="m:idle/A", face="k:smug"),
  act("warga", T(3), place="run", visible=True, pos=ISL, look=[-5.5, 5.5, 2], pose="m:idle/A", face="k:standard"),
  act("belanda", W("ditanam"), look=[-5.5, 5.5, 2], pose="m:react/backaway", face="k:worried"), act("belanda", W("jatuh"), look="cam", pose="m:react/stomp", face="k:scared"),
  act("warga", W("ditanam"), face="k:worried"), act("warga", W("jatuh"), look="belanda", face="k:shocked"),
  act("belanda", T(4), visible=False), act("warga", T(4), look=[0, 30, 2], pose="m:idle/B", face="k:tired"), act("warga", W("sunyi"), look="cam", face="k:sad"), act("warga", W("ribu"), face="k:tired"),
  # t5 New York: the punchline
  act("warga", T(5), visible=False), act("belanda", T(5), place="newyork", visible=True, pos=NY_NL, look=[0, 8.5, 12], pose="m:idle/A", face="k:shocked"),
  act("inggris", T(5), place="newyork", visible=True, pos=NY_EN, look="cam", pose="m:idle/B", face="k:smug"),
  act("belanda", W("Sekarang"), look="cam", pose="m:react/backaway", face="k:nervous"), act("inggris", W("Sekarang"), look="belanda", pose="m:shrug/B", face="k:slyWink"),
  act("belanda", W("New", 2), look="cam", pose="m:react/stomp", face="k:scared"),
  act("belanda", W("York", 2, 30), look="inggris", pose="m:react/idea", face="k:nervousSmile"), act("inggris", W("York", 2, 30), look="belanda", pose="m:react/backaway", face="k:smirk"),
]
# sentences from the script: a new one after every word that ends in . or ?
subj = ["belanda", "belanda", "belanda", "scale", "belanda", "ships", "courthope", "ships", "courthope", "belanda", "ams_sign", "inggris", "belanda", "deeds", "belanda", "inggris",
        "belanda", "belanda", "grove", "belanda", "warga", "belanda", "belanda"]
sents, a = [], 0
for i, w in enumerate(WORDS):
    if w["w"][-1] in ".?" or i == len(WORDS) - 1: sents.append((" ".join(x["w"] for x in WORDS[a:i + 1]), a, i)); a = i + 1
fly = [
  dict(at=2, place="run", kind="coin", from_=[-1.8, 0.8, 1.5], n=24, up=3.0, spread=1.6, dur=55), dict(at=2, place="run", kind="nutmeg", from_=[-0.8, 0.8, 1.5], n=16, up=2.4, spread=1.2, dur=50),
  dict(at=2, place="run", kind="dust", from_=[-1.3, 0.8, 0.8], n=8, dur=45),
  dict(at=F("emas"), place="run", kind="coin", from_=[-1.3, 0.8, 1.6], n=22, up=2.6, spread=1.4, dur=50),
  dict(at=F("mengepung") + 4, place="run", kind="dust", from_=[3.6, 3.4, 1.0], n=12, dur=55, col="#9a9a9a"), dict(at=F("bertahun-tahun"), place="run", kind="dust", from_=[2.6, 3.0, 0.4], n=10, dur=55, col="#9a9a9a"),
  dict(at=F("tewas"), place="run", kind="dust", from_=[3.2, 1.6, 0.2], n=8, dur=50),
  dict(at=F("merebutnya") + 2, place="amsterdam", kind="paper", from_=[-1.6, 1.4, 1.0], n=22, up=2.4, spread=1.4, dur=80), dict(at=F("merebutnya"), place="amsterdam", kind="coin", from_=[-1.6, 1.4, 0.9], n=14, up=2.0, dur=50),
  dict(at=F("kesepakatan"), place="perjanjian", kind="paper", from_=[0, 1.05, 0.9], n=18, up=2.0, spread=1.3, dur=75),
  dict(at=F("menang"), place="perjanjian", kind="coin", from_=[-0.6, 0.9, 1.0], n=24, up=2.6, spread=1.5, dur=55), dict(at=F("menang"), place="perjanjian", kind="nutmeg", from_=[-0.6, 0.9, 1.0], n=14, up=2.2, dur=50),
  dict(at=F("ditanam"), place="run", kind="nutmeg", from_=[-5.5, 5.5, 3.0], n=20, up=0.6, spread=1.4, dur=45),
  dict(at=F("jatuh"), place="run", kind="coin", from_=[-0.2, 0.4, 2.0], n=26, up=0.8, spread=1.3, dur=45), dict(at=F("jatuh"), place="run", kind="dust", from_=[-0.2, 0.4, 0.1], n=8, dur=45),
  dict(at=F("York", 2) + 54, place="newyork", kind="lens", from_=[-0.2, 0.45, 1.3], to=[-0.2, -1.25, 1.44], dur=16,   # THE SURPRISE: a card on the lens
       lines=[["TUKAR BALIK?", "#c0392b", 66], ["1 PALA", "#6a4528", 110], ["=", "#2a1a1f", 90], ["DITOLAK!", "#c0392b", 100]]),
]
for b in fly: b["from"] = b.pop("from_")
if os.path.exists("out/plan/camera_baked.json"):   # the card lands 0.55 m in front of the lens where the baked camera really is
    C = json.load(open("out/plan/camera_baked.json"))["frames"]; lb = [b for b in fly if b["kind"] == "lens"][0]; c = C[min(len(C) - 1, lb["at"] + lb["dur"] + 4)]
    d = [c["aim"][k] - c["pos"][k] for k in range(3)]; n = sum(v * v for v in d) ** .5; lb["to"] = [round(c["pos"][k] + d[k] / n * 0.55, 3) for k in range(3)]
film = {
  "title": "Pala", "end": W("York", 2, 96), "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "The scale keeps the score", "why": "The nutmeg scale tips in the first second; every win and loss after it is a swing of the same balance, until the last one: New York.", "signature": "Low angle up the New York towers after a film of nutmeg trees."},
  "cast": {"belanda": {"puppet": "cast:belanda", "height": 1.72}, "inggris": {"puppet": "cast:inggris", "height": 1.76, "walk_speed": 0.7},
           "courthope": {"puppet": "cast:courthope", "height": 1.78}, "warga": {"puppet": "cast:warga", "height": 1.64}},
  "places": {"run": {"set": "run", "light": "day", "time": "siang", "weather": "cerah", "backdrop": 30, "far": ["sea"]},
             "amsterdam": {"set": "amsterdam", "light": "day", "time": "pagi", "weather": "cerah", "backdrop": 30, "far": ["forest", "hills"]},
             "perjanjian": {"set": "perjanjian", "light": "interior", "backdrop": 5.5},
             "newyork": {"set": "newyork", "light": "golden", "time": "senja", "weather": "cerah", "backdrop": 30, "far": ["city"]}},
  "props": {"scale": {"pos": [-1.3, 0.8, 1.6]}, "flag_run": {"pos": [1.6, 2.2, 2.8]}, "ships": {"pos": [3, 34, 3]}, "grave": {"pos": [3.2, 1.6, 0.6]}, "grove": {"pos": [-5.5, 5.5, 2.2]},
            "ams_sign": {"pos": [0, 3.4, 2.6]}, "flag_ams": {"pos": [1.8, 2.3, 2.9]}, "mill": {"pos": [-4, 16, 5]}, "map": {"pos": [0, 3.5, 2.1]}, "deeds": {"pos": [0, 1.05, 0.85]},
            "ny_sign": {"pos": [-1.0, 2.0, 2.6]}, "towers": {"pos": [0, 8.5, 12]}},
  "run_flag": [[0, "en"], [T(3), "nl"]], "ams_flag": [[0, "nl"], [F("merebutnya"), "en"]], "scale_tip": 2, "grave": F("tewas"), "today": F("Hari"), "fly": fly,
  "caption_keys": {"pala": "#e8a23a", "emas": "#ffd23f", "banda": "#e8a23a", "maluku": "#e8a23a", "belanda": "#ff8a3a", "inggris": "#ff5a4f", "run": "#6ee07a", "manhattan": "#5aa0ff", "new": "#5aa0ff", "york": "#5aa0ff",
                   "untung": "#6ee07a", "courthope": "#ff5a4f", "tewas": "#ffffff", "merebutnya": "#ff5a4f", "menang": "#ffd23f", "jatuh": "#ff5a4f", "sunyi": "#9aa8b8", "mengepung": "#ff5a4f", "nieuw": "#ff8a3a", "amsterdam": "#ff8a3a"},
  "takes": takes, "acts": acts,
  "sentences": [{"text": t, "words": [a, b], "subject": subj[i] if i < len(subj) else "belanda"} for i, (t, a, b) in enumerate(sents)],
  "fx": [{"at": W(w, n), "kind": k, "on": o} for w, n, k, o in [("pala", 1, "glow", "belanda"), ("emas", 1, "glow", "belanda"), ("Banda", 1, "glow", "belanda"), ("Run", 1, "glow", "courthope"),
         ("Courthope", 1, "glow", "courthope"), ("merebutnya", 1, "stamp_stop", "inggris"), ("kesepakatan", 1, "glow", "belanda"), ("menang", 1, "glow", "belanda"), ("jatuh", 1, "stamp_stop", "belanda"), ("York", 2, "glow", "belanda")]],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("Bayangkan", 1, "gold"), ("Tahun", 1, "warm"), ("Belanda", 1, "cold"), ("mengepung", 1, "red"), ("tewas", 1, "dark"), ("Sementara", 1, "warm"),
             ("merebutnya", 1, "red"), ("Tahun", 2, "gold"), ("Tapi", 1, "cold"), ("Hari", 1, "blue"), ("Dan", 4, "gold")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("mahal", 1, 1.2), ("mengepung", 1, 1.5), ("tewas", 1, 1.2), ("merebutnya", 1, 1.5), ("menang", 1, 1.2), ("jatuh", 1, 1.5), ("New", 2, 1.4)]] + [{"at": 0, "amp": 1.4}],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts,", len(sents), "sentences, end", END)
