# Generates film.json for "Negara" (Hutt River Province). Edit here, then: python make_film.py && python ../../tools/film_plan.py check film.json
import json
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def W(word, n=1, d=0): word = word.strip('!,.?":'); return [word, n, d] if d else [word, n]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
F = lambda w, n=1, d=0: frame_of(W(w, n, d))
def cam(at, pos, aim, framing, subject, word=None, hold=0.4, lead=4, shows=None, travel=None, whip=False):
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    d = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5
    # rest drift: a slow sideways truck sized to about 1.8 px/f on screen (1.3 on a close-up), under the 2 px/f "at rest" line
    k = (0.075 if framing == "C" else 0.105) * d * (1 if len(str(at)) % 2 else -1); nx, ny = (-(aim[1] - pos[1]) / (d or 1), (aim[0] - pos[0]) / (d or 1))
    s["drift"] = [round(nx * k, 4), round(ny * k, 4), 0] if framing != "END" else [0, 0, 0]
    if at != 0 and lead: s.setdefault("travel", 0.55)
    if at != 0: s["lead"] = lead
    if word: s["word"] = word
    if shows: s["shows"] = shows
    if travel: s["travel"] = travel
    if whip: s["travel"] = 0.5; s["hold"] = min(hold, 0.3)   # a quick smooth move, not a whip: more of the film is in motion (Rick rests ~32 %)
    return s
wide = lambda x, y=0.4, back=3.2, z=1.35: ([x, y - min(back, 2.7), max(z, 1.3)], [x, y, 1.2])   # whole body large, feet near the bottom
FACE = lambda x, y, hz=1.5, side=0.0: ([x + side, y - 1.15, hz], [x, y, hz])     # a face close-up on the key line
LOW = lambda x, y, hz=1.0: ([x + .3, y - 1.6, .55], [x, y, hz])                   # a low hero angle
LEO, FLAG, ROT, BOOTH, CANNON, SALE = [0.5, 0.4, 0], [1.4, 1.3, 0], [-1.6, 1.3, 0.5], [4.6, 0.7, 1.0], [2.8, 0.2, 0.5], [-1.6, 0.2, 1.0]
PRINCE_BOOTH, PRINCE_WAR, PAJAK = [3.7, 0.55, 0], [2.3, 0.5, 0], [-0.5, 0.4, 0]
DESK_L, OFFICIAL, THRONE = [-0.6, 0.4, 0], [0.6, 1.8, 0], [0, 1.25, 0]
END_CAM = ([-0.5, -1.7, 1.45], [-0.5, 0.4, 1.35])
takes = [
  {"id": "t1_farm", "place": "ladang", "stations": [   # the most exciting moment first: the flag slams in, dust and coins fly; then the farm in 1969
    cam(0, [0.9, -1.5, 0.65], [0.9, 0.8, 1.45], "M", "leonard", shows=["flag"]), cam(W("kesal"), *FACE(0.5, 0.4, 1.5, 0.25), "C", "leonard", "kesal", whip=True),
    cam(W("negara"), *wide(0.9, 0.6, 3.6, 1.6), "W", "leonard", "negara", shows=["flag"], whip=True),
    cam(W("Australia"), [-1.5, -6.5, 2.8], [-1.5, 5, 1.0], "W", "leonard", "Australia", shows=["house"], travel=0.8, lead=8),
    cam(W("petani"), *wide(0.5, 0.4, 1.9, 1.45), "M", "leonard", "petani", whip=True)]},
  {"id": "t2_office", "place": "kantor", "stations": [   # the rule, the rotting wheat he hauled in, the protest, the refusal, the declaration
    cam(W("Lalu", 2, -6), *wide(0.3, 1.2, 3.4), "W", "pejabat", "Lalu", lead=0, shows=["rule"]), cam(W("aturan"), [0.5, 0.2, 1.6], [0.6, 3.5, 1.65], "O", "rule", "aturan", whip=True, hold=0.5),
    cam(W("cuma"), *FACE(0.6, 1.8, 1.62, 0.25), "C", "pejabat", "cuma", whip=True),
    cam(W("Sisanya"), [-1.4, -1.6, 1.3], [-1.6, 0.8, 0.8], "M", "leonard", "Sisanya", shows=["rot", "pejabat"], whip=True),
    cam(W("Ditolak"), [0.1, -0.7, 1.5], [0.3, 1.6, 1.35], "M", "pejabat", "Ditolak", shows=["leonard"], whip=True, hold=0.5),
    cam(W("keluar"), [-0.2, -0.6, 1.0], [0.3, 1.2, 0.95], "M", "leonard", "keluar", shows=["pejabat"], whip=True)]},
  {"id": "t3_crown", "place": "istana", "stations": [
    cam(W("Provinsi", 1, -6), [-1.2, 0.6, 1.5], [-1.4, 3.5, 1.6], "O", "royal_flag", "Provinsi", lead=0, hold=0.5, shows=["pangeran"]), cam(W("mengangkat"), *wide(0, 1.25, 2.6, 1.4), "W", "pangeran", "mengangkat", shows=["throne"], travel=0.7),
    cam(W("Pangeran"), *FACE(0, 1.25, 1.2, 0.2), "C", "pangeran", "Pangeran", whip=True, hold=0.5)]},
  {"id": "t4_country", "place": "ladang", "stations": [   # his country: flag, stamps, coins, passports, tourists; the war; the years
    cam(W("Dia", 4), [3.0, -1.2, 0.75], [3.7, 0.55, 1.5], "M", "pangeran", "Dia", lead=0, shows=["flag", "booth"]),
    cam(W("paspor"), [4.5, 0.15, 1.15], [4.7, 0.62, 0.9], "O", "booth", "paspor", whip=True),
    cam(W("Turis"), [5.6, -3.0, 1.45], [5.6, 0.2, 1.2], "W", "turis1", "Turis", shows=["pangeran", "turis2"], whip=True), cam(W("dicap"), [4.5, -2.1, 1.4], [4.5, 0.4, 1.15], "M", "pangeran", "dicap", shows=["turis1"], whip=True),
    cam(W("Tahun"), *wide(2.4, 0.5, 3.2), "W", "pangeran", "Tahun", shows=["cannon"], whip=True), cam(W("perang"), *FACE(2.3, 0.5, 1.5, 0.25), "C", "pangeran", "perang", whip=True),
    cam(W("menghentikannya"), *wide(2.3, 0.5, 2.0, 1.45), "M", "pangeran", "menghentikannya", whip=True),
    cam(W("Hampir"), *wide(1.6, 1.0, 3.8, 1.6), "W", "pangeran", "Hampir", shows=["flag"], whip=True)]},
  {"id": "t5_crown", "place": "istana", "stations": [
    cam(W("Sang"), [0.9, -0.5, 1.2], [0.9, 1.2, 0.85], "O", "crown", "Sang", lead=0, shows=["throne"]), cam(W("umur"), *wide(0.3, 1.2, 3.0, 1.3), "W", "throne", "umur", shows=["crown"], whip=True)]},
  {"id": "t6_tax", "place": "ladang", "stations": [
    cam(W("Tapi"), *wide(-0.5, 0.4, 3.4), "W", "pajak", "Tapi", lead=0, shows=["flag"]),
    cam(W("Pajak"), *FACE(-0.5, 0.4, 1.58, -0.15), "C", "pajak", "Pajak", whip=True, hold=0.5), cam(W("bubar"), *LOW(1.2, 1.2, 1.8), "M", "flag", "bubar", shows=["pajak"], whip=True),
    cam(W("dijual"), [-1.3, -0.9, 1.1], [-1.6, 0.2, 0.9], "O", "sale", "dijual", shows=["pajak"], whip=True), cam(W("utang"), *END_CAM, "M", "pajak", "utang", whip=True)]},
]
END = frame_of(W("pajak", 2)) + 90
starts = [frame_of(t["stations"][0]["at"]) for t in takes] + [END]
for ti, t in enumerate(takes):   # long rests keep moving: a new angle every 2.5 s (sideways and closer), the word stays at rest
    S, out = t["stations"], []
    for i, st in enumerate(S):
        out.append(st); a0 = frame_of(st["at"]); a1 = frame_of(S[i + 1]["at"]) if i + 1 < len(S) else starts[ti + 1]
        if a1 - a0 < 62 or (ti == len(takes) - 1 and i == len(S) - 1): continue   # the last framing holds still for the bill on the lens
        p, q = st["pos"], st["aim"]; dx, dy = q[0] - p[0], q[1] - p[1]; D_ = (dx * dx + dy * dy) ** .5 or 1; nx, ny = -dy / D_, dx / D_
        for j, fa in enumerate(range(a0 + 30, a1 - 30, 45)):
            side = (0.8 if (i + j) % 2 == 0 else -0.8) * (0.7 if D_ > 3.5 else 1); k = (-0.25 if j % 2 == 0 else 0.15) if D_ < 15 else 0.0
            if st["framing"] == "C": k = -0.9   # a close-up holds about a second, then the next angle pulls back to a medium
            out.append({"at": fa, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": "M" if st["framing"] in ("C", "O") else ("W" if j % 2 == 0 else "M"),
                        "hold": 0.2, "travel": 1.0, "drift": [round(nx * (0.3 if (i + j) % 2 else -0.3) * D_, 3), round(ny * (0.3 if (i + j) % 2 else -0.3) * D_, 3), 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out
    out[-1]["creep"] = 0.0006   # the last framing before a cut stays still, so the next take lands on a settled frame

POS = {}
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
T = lambda i: starts[i]   # the first frame of take i (a cut)
acts = [
  act("pangeran", 0, visible=False), act("pejabat", 0, visible=False), act("turis1", 0, visible=False), act("turis2", 0, visible=False), act("pajak", 0, visible=False),
  # t1 the farm: the hook, then 1969
  act("leonard", 0, place="ladang", pos=LEO, look="cam", pose="m:react/backaway", face="k:shocked"), act("leonard", 12, face="k:smug", pose="m:idle/A"),
  act("leonard", W("kesal"), face="k:furious", pose="m:react/stomp"), act("leonard", W("negara"), look=[1.4, 1.3, 2.6], pose="point_out", face="k:proud"), act("leonard", W("ladangmu"), look="cam", pose="m:idle/B", face="k:slyWink"),
  act("leonard", W("Australia"), look=[-3, 6, 1], pose="m:idle/A", face="k:standard"), act("leonard", W("Leonard"), look="cam", face="k:smirk"),
  act("leonard", W("petani"), face="k:proud"), act("leonard", W("panen"), look=[-3.4, 3.2, 1], pose="m:react/idea", face="k:happy"),
  # t2 the office: the rule, the rot, the protest, the refusal, the declaration
  act("pejabat", T(1), place="kantor", visible=True, pos=OFFICIAL, look="cam", pose="m:idle/B", face="k:smug"), act("leonard", T(1), place="kantor", pos=DESK_L, look="pejabat", pose="m:idle/A", face="k:worried"),
  act("pejabat", W("aturan"), look=[0.6, 3.5, 1.6], pose="point_out", face="k:smirk"), act("pejabat", W("cuma"), look="cam", pose="m:shrug/A", face="k:slyWink"),
  act("leonard", W("cuma"), face="k:shocked"), act("pejabat", W("kecil"), look=[0.2, 1.1, 0.8], face="k:evil"),
  act("leonard", W("Sisanya"), look=[-2.4, 1.0, 0.4], pose="point_out", face="k:scared"), act("pejabat", W("Sisanya"), look="leonard", face="k:annoyed"),
  act("leonard", W("protes"), look="pejabat", pose="m:react/stomp", face="k:furious"), act("pejabat", W("Ditolak"), look="cam", pose="m:react/stomp", face="k:evil"),
  act("leonard", W("Ditolak"), face="k:shocked", pose="m:react/backaway"), act("leonard", W("Maka"), look="cam", pose="m:react/idea", face="k:slyWink"),
  act("leonard", W("mengumumkan"), pose="point_out", face="k:proud"), act("leonard", W("keluar"), look="pejabat", pose="m:react/stomp", face="k:furious"), act("pejabat", W("keluar"), face="k:shocked", pose="m:react/backaway"),
  # t3 the palace: from here he is Prince Leonard
  act("leonard", T(2), visible=False), act("pejabat", T(2), visible=False), act("pangeran", T(2), place="istana", visible=True, pos=THRONE, look="cam", pose="sit_chair", face="k:smirk"),
  act("pangeran", W("Provinsi"), face="k:proud"), act("pangeran", W("Pangeran"), face="k:smug"),
  # t4 his country: flag, stamps, coins, passports, tourists; the war he stopped himself; the years
  act("pangeran", T(3), place="ladang", pos=PRINCE_BOOTH, look="cam", pose="m:idle/A", face="k:concentrate"), act("pangeran", W("bendera"), look=[1.4, 1.3, 2.6], pose="point_out", face="k:proud"),
  act("pangeran", W("koin"), look="cam", pose="m:shrug/B", face="k:happy"), act("pangeran", W("paspor"), look=[4.7, 0.62, 0.9], face="k:smug"),
  act("turis1", T(3), place="ladang", visible=True, pos=[6.7, 0.3, 0], look=[3.7, 0.55, 1.5], pose="m:idle/A", face="k:excited"),
  act("turis2", T(3), place="ladang", visible=True, pos=[7.3, 0.0, 0], look=[3.7, 0.55, 1.5], pose="m:idle/A", face="k:happy"),
  act("turis1", W("Turis"), pos=[4.8, 0.15, 0], walk=True, walk_pose="m:walk/D", look=[3.7, 0.55, 1.5]), act("turis2", W("Turis"), pos=[5.6, -0.1, 0], walk=True, walk_pose="m:walk/D", look=[3.7, 0.55, 1.5]),
  act("turis1", W("dicap"), pose="m:react/idea", face="k:excited"), act("pangeran", W("dicap"), look=[7.0, -2.5, 1.5], pose="m:react/stomp", face="k:slyWink"),
  act("pangeran", W("Tahun", 1, -16), pos=PRINCE_WAR, walk=True, walk_pose="m:walk/D", look=[-6, -2, 1.2], face="k:angry"), act("pangeran", W("perang"), look="cam", pose="m:react/stomp", face="k:furious"),
  act("pangeran", W("Beberapa"), look=[6.5, -3.0, 1.5], pose="m:shrug/A", face="k:nervous"), act("pangeran", W("menghentikannya"), pose="m:shrug/B", face="k:nervousSmile"),
  act("pangeran", W("Hampir"), look=[1.4, 1.3, 2.6], pose="m:idle/A", face="k:proud"), act("pangeran", W("bertahan"), look="cam", face="k:tired"),
  # t5 the crown alone
  act("pangeran", T(4), visible=False), act("turis1", T(4), visible=False), act("turis2", T(4), visible=False),
  # t6 the one thing he could not escape: tax
  act("pajak", T(5), place="ladang", visible=True, pos=[-1.7, 0.5, 0], look=[0, 0.4, 1.5], pose="m:idle/A", face="k:smirk"),
  act("pajak", W("Tapi"), pos=PAJAK, walk=True, walk_pose="m:walk/D", look=[0, 0.4, 1.5]),
  act("pajak", W("hindari", 1, -8), look="cam", pose="m:idle/B", face="k:slyWink"), act("pajak", W("Pajak"), pose="m:react/stomp", face="k:evil"),
  act("pajak", W("bubar"), look="cam", pose="point_out", face="k:smug"), act("pajak", W("dijual"), look="cam", face="k:happy"),
  act("pajak", W("utang"), look="cam", pose="m:shrug/B", face="k:slyWink"),
]
sents = [("Bayangkan kamu kesal pada pemerintah, lalu kamu bikin negara sendiri.", 0, 9, "leonard"), ("Di ladangmu.", 10, 11, "leonard"),
  ("Australia Barat, 1969.", 12, 14, "leonard"), ("Leonard Casley, petani gandum, siap panen besar.", 15, 21, "leonard"),
  ("Lalu pemerintah membuat aturan baru: dia cuma boleh menjual sebagian kecil gandumnya.", 22, 33, "pejabat"), ("Sisanya busuk.", 34, 35, "rot"),
  ("Dia protes. Ditolak.", 36, 38, "pejabat"), ("Maka April 1970, Leonard mengumumkan ladangnya keluar dari Australia.", 39, 47, "leonard"),
  ("Namanya: Provinsi Hutt River.", 48, 51, "booth"), ("Dan dia mengangkat dirinya sendiri jadi Pangeran Leonard.", 52, 59, "pangeran"),
  ("Dia serius.", 60, 61, "pangeran"), ("Negaranya punya bendera, perangko, uang koin, bahkan paspor sendiri.", 62, 70, "booth"),
  ("Turis datang dari mana-mana untuk dicap paspornya.", 71, 77, "turis1"), ("Tahun 1977, dia menyatakan perang pada Australia.", 78, 84, "pangeran"),
  ("Beberapa hari kemudian, dia menghentikannya sendiri.", 85, 90, "pangeran"), ("Hampir 50 tahun negara kecil itu bertahan.", 91, 97, "pangeran"),
  ("Sang pangeran wafat tahun 2019, umur 93.", 98, 104, "crown"), ("Tapi ada satu hal yang tidak pernah bisa dia hindari dari Australia.", 105, 116, "pajak"),
  ("Pajak.", 117, 117, "pajak"), ("Setahun setelah dia wafat, negaranya bubar, dan ladangnya dijual untuk membayar utang pajak.", 118, 130, "sale")]
fly = [
  dict(at=0, place="ladang", kind="dust", from_=[1.4, 1.3, 0.05], n=10, dur=45), dict(at=0, place="ladang", kind="coin", from_=[1.2, 1.1, 1.0], n=22, up=3.0, spread=1.6, dur=55),
  dict(at=F("busuk"), place="kantor", kind="dust", from_=[-2.4, 1.0, 0.4], n=8, dur=50, col="#7a7a62"),
  dict(at=F("Ditolak") + 2, place="kantor", kind="paper", from_=[0.3, 1.2, 1.0], n=22, up=2.4, spread=1.4, dur=80),
  dict(at=F("keluar"), place="kantor", kind="paper", from_=[0.0, 1.1, 0.9], n=18, up=2.2, spread=1.3, dur=70), dict(at=F("keluar"), place="kantor", kind="wheat", from_=[-0.4, 0.9, 0.9], n=18, up=2.0, dur=50),
  dict(at=F("koin"), place="ladang", kind="coin", from_=[4.7, 0.7, 1.0], n=24, up=2.6, spread=1.2, dur=50),
  dict(at=F("dicap"), place="ladang", kind="paper", from_=[4.4, 0.7, 1.0], n=10, up=1.8, dur=60),
  dict(at=F("perang"), place="ladang", kind="dust", from_=[2.4, 0.0, 0.6], n=12, dur=55, col="#8a8a8a"),
  dict(at=F("Pajak"), place="ladang", kind="bill", from_=[-0.5, 0.3, 1.3], n=28, up=2.6, spread=1.6, dur=90),
  dict(at=F("bubar"), place="ladang", kind="dust", from_=[1.4, 1.3, 0.05], n=8, dur=45),
  dict(at=F("utang"), place="ladang", kind="coin", from_=[-0.3, 0.6, 1.2], n=24, up=2.4, spread=1.5, dur=50),
  dict(at=F("pajak", 2) + 40, place="ladang", kind="lens", from_=[-0.5, 0.35, 1.3], to=[-0.5, -1.2, 1.44], dur=16),   # THE SURPRISE: the tax bill flies onto the lens, made out to YOU
]
for b in fly: b["from"] = b.pop("from_")
import os   # the bill lands 0.55 m in front of the lens where the baked camera really is on that frame (run make_film twice after a camera change)
if os.path.exists("out/plan/camera_baked.json"):
    C = json.load(open("out/plan/camera_baked.json"))["frames"]; lb = [b for b in fly if b["kind"] == "lens"][0]; c = C[min(len(C) - 1, lb["at"] + lb["dur"] + 4)]
    d = [c["aim"][k] - c["pos"][k] for k in range(3)]; n = sum(v * v for v in d) ** .5; lb["to"] = [round(c["pos"][k] + d[k] / n * 0.55, 3) for k in range(3)]
film = {
  "title": "Negara", "end": W("pajak", 2, 90), "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "The flag keeps the score", "why": "The province's flag pole is planted in the first second, stands over every proud moment and is the last thing to fall when the tax man comes.", "signature": "Low hero angle up the flag pole, returned to at the declaration, the flag, and the fall."},
  "cast": {"leonard": {"puppet": "cast:leonard", "height": 1.7}, "pangeran": {"puppet": "cast:pangeran", "height": 1.7}, "pejabat": {"puppet": "cast:pejabat", "height": 1.78},
           "turis1": {"puppet": "cast:turis1", "height": 1.72, "walk_speed": 0.7}, "turis2": {"puppet": "cast:turis2", "height": 1.66, "walk_speed": 0.7}, "pajak": {"puppet": "cast:pajak", "height": 1.8, "walk_speed": 0.7}},
  "places": {"ladang": {"set": "ladang", "light": "day", "backdrop": 30}, "kantor": {"set": "kantor", "light": "interior", "backdrop": 5.5}, "istana": {"set": "istana", "light": "interior", "backdrop": 5.5}},
  "props": {"flag": {"pos": [1.4, 1.3, 2.6]}, "booth": {"pos": [4.6, 0.7, 1.0]}, "rot": {"pos": [-2.4, 1.0, 0.4]}, "royal_flag": {"pos": [-1.4, 3.5, 1.7]}, "cannon": {"pos": [2.8, 0.2, 0.5]}, "sale": {"pos": [-1.6, 0.2, 1.0]},
            "house": {"pos": [-8, 6, 1.5]}, "rule": {"pos": [0.6, 3.5, 1.8]}, "stamp": {"pos": [0.2, 1.1, 0.9]}, "throne": {"pos": [0, 1.3, 1.0]}, "crown": {"pos": [0.9, 1.2, 0.9]}},
  "flag": [[0, "drop"], [6, "up"], [F("Australia") - 2, "hidden"], [T(3), "up"], [F("bubar"), "down"]],
  "sale": F("dijual"), "crown_rest": T(4), "fly": fly,
  "caption_keys": {"pemerintah": "#ff5a4f", "negara": "#ffd23f", "ladangmu": "#e2bd52", "ladangnya": "#e2bd52", "gandum": "#e2bd52", "gandumnya": "#e2bd52", "busuk": "#9a9a6a",
                   "ditolak": "#ff5a4f", "hutt": "#5aa0ff", "river": "#5aa0ff", "pangeran": "#c58bff", "bendera": "#5aa0ff", "koin": "#ffd23f", "paspor": "#5aa0ff", "paspornya": "#5aa0ff",
                   "perang": "#ff5a4f", "wafat": "#ffffff", "pajak": "#6ee07a", "bubar": "#ff5a4f", "dijual": "#ff5a4f", "utang": "#ff5a4f"},
  "takes": takes, "acts": acts,
  "sentences": [{"text": t, "words": [a, b], "subject": s} for t, a, b, s in sents],
  "fx": [{"at": W(w, n), "kind": k, "on": o} for w, n, k, o in [("negara", 1, "glow", "leonard"), ("panen", 1, "glow", "leonard"), ("aturan", 1, "glow", "pejabat"), ("busuk", 1, "glow", "leonard"),
         ("Ditolak", 1, "stamp_stop", "pejabat"), ("keluar", 1, "glow", "leonard"), ("Pangeran", 1, "glow", "pangeran"), ("koin", 1, "glow", "pangeran"), ("paspor", 1, "glow", "pangeran"),
         ("dicap", 1, "stamp_stop", "pangeran"), ("perang", 1, "glow", "pangeran"), ("wafat", 1, "glow", "pangeran"), ("Pajak", 1, "stamp_stop", "pajak"), ("dijual", 1, "glow", "pajak")]],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("Bayangkan", 1, "gold"), ("Australia", 1, "warm"), ("Lalu", 2, "cold"), ("Sisanya", 1, "dark"), ("Ditolak", 1, "red"), ("Maka", 1, "gold"),
             ("Dan", 1, "gold"), ("Dia", 4, "warm"), ("perang", 1, "red"), ("Beberapa", 1, "warm"), ("Hampir", 1, "warm"), ("Sang", 1, "blue"), ("Tapi", 1, "cold"), ("Pajak", 1, "red"), ("Setahun", 1, "dark")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("kesal", 1, 1.2), ("Ditolak", 1, 1.5), ("keluar", 1, 1.4), ("dicap", 1, 1.2), ("perang", 1, 1.5), ("Pajak", 1, 1.5), ("dijual", 1, 1.2)]] + [{"at": 0, "amp": 1.4}],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts, end", END)
