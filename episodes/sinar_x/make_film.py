# Generates film.json for "Sinar X" (Röntgen, 1895). Edit here, then: python make_film.py && python ../../tools/film_plan.py check film.json
import json, os
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def W(word, n=1, d=0): word = word.strip('!,.?":'); return [word, n, d] if d else [word, n]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
F = lambda w, n=1, d=0: frame_of(W(w, n, d))
def cam(at, pos, aim, framing, subject, word=None, hold=0.4, lead=4, shows=None, travel=None, whip=False, cut=False):
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    d = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5
    k = (0.22 if framing == "C" else 0.36) * min(d, 4) * (0.4 if d > 10 else 1) * (1 if len(str(at)) % 2 else -1); nx, ny = (-(aim[1] - pos[1]) / (d or 1), (aim[0] - pos[0]) / (d or 1))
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
# marks (plan metres; the camera looks along +Y). Lab: bench x -2.8..-.4 y 1.4, plate table x .6, screen x 2.2 y 1.6, light box x 3.2 y 3.4
RON_BENCH, RON_MID, RON_PLATE, BER_X, BER_PLATE = [-1.4, 0.55, 0], [-0.2, 0.45, 0], [-0.2, 0.9, 0], [3.0, 2.3, 0], [0.75, 1.95, 0]
DOK, RON_STAGE = [-0.7, 2.6, 0], [0.9, 1.5, 0.4]
takes = [
  {"id": "t0_hook", "place": "lab", "stations": [   # the most exciting moment first: the X-ray of her own hand glows, Bertha recoils
    cam(0, [3.6, 0.4, 1.55], [3.1, 2.9, 1.45], "M", "bertha", shows=["xray"]), cam(W("tulangmu"), *FACE(3.0, 2.3, 1.5, 0.2), "C", "bertha", "tulangmu", whip=True),
    cam(W("hidup"), [3.7, 0.3, 1.5], [3.1, 3.0, 1.5], "M", "bertha", "hidup", shows=["xray"], whip=True)]},
  {"id": "t1_dark", "place": "lab", "stations": [   # 1895, the dark room: the tube in black paper, then the screen across the room lights up
    cam(W("Jerman", 1, -6), *wide(-1.0, 0.6, 3.4, 1.5), "W", "rontgen", "Jerman", lead=0, shows=["tube"]),
    cam(W("Röntgen"), *wide(-1.4, 0.55, 2.0, 1.45), "M", "rontgen", "Röntgen", shows=["tube"], whip=True),
    cam(W("tabung"), [-0.9, -0.6, 1.45], [-1.5, 1.2, 1.2], "M", "rontgen", "tabung", shows=["tube"], whip=True, lead=8),
    cam(W("Tapi"), *wide(-1.2, 0.55, 2.2, 1.45), "M", "rontgen", "Tapi", shows=["screen"], whip=True),
    cam(W("menyala"), *FACE(-1.4, 0.55, 1.55, -0.25), "C", "rontgen", "menyala", travel=1.0, hold=0.5),
    cam(W("keluar"), [0.2, -1.6, 1.4], [-0.3, 1.3, 1.1], "W", "rontgen", "keluar", shows=["tube", "screen"], travel=1.0),
    cam(W("tahu"), *wide(-0.2, 0.45, 2.0, 1.45), "M", "rontgen", "tahu", whip=True, hold=0.5),
    cam(W("sinar"), *wide(-0.2, 0.45, 2.4, 1.45), "M", "rontgen", "sinar", shows=["screen"], whip=True),
    cam(W("diketahui"), *wide(-0.6, 0.5, 3.0, 1.5), "W", "rontgen", "diketahui", shows=["tube"], whip=True)]},
  {"id": "t2_weeks", "place": "lab", "stations": [   # weeks shut in the lab: eating and sleeping there
    cam(W("Berminggu-minggu", 1, -6), [-2.6, -2.6, 1.5], [-3.4, 0.4, 0.8], "W", "rontgen", "Berminggu-minggu", lead=0, shows=["cot"]),
    cam(W("Makan"), *wide(-0.2, 0.45, 2.2, 1.45), "M", "rontgen", "Makan", whip=True)]},
  {"id": "t3_hand", "place": "lab", "stations": [   # Bertha, her hand before the rays, the first X-ray, her words
    cam(frame_of(W("Lalu", 1, -12)), *wide(0.3, 0.7, 3.4, 1.5), "W", "rontgen", None, lead=0, shows=["bertha"]),
    cam(W("Bertha"), *wide(0.75, 0.8, 2.0, 1.45), "M", "bertha", "Bertha", whip=True),
    cam(W("tangannya"), [0.5, 0.2, 1.45], [0.6, 1.35, 0.9], "O", "plate", "tangannya", whip=True),
    cam(W("Hasilnya"), [3.0, 1.7, 1.6], [3.2, 3.3, 1.55], "O", "xray", "Hasilnya", whip=True, hold=0.5),
    cam(W("Bertha", 3), *wide(1.5, 1.6, 2.4, 1.45), "M", "bertha", "Bertha", shows=["xray"], travel=1.0),
    cam(W("kematianku"), *FACE(1.6, 1.8, 1.5, -0.2), "C", "bertha", "kematianku", whip=True, hold=0.5)]},
  {"id": "t4_world", "place": "rumah_sakit", "stations": [   # the world goes wild: doctors see inside the body without cutting
    cam(W("Dunia", 1, -6), *wide(0, 0.6, 3.4, 1.5), "W", "dokter", "Dunia", lead=0, shows=["news"]),
    cam(W("heboh"), *wide(-0.4, 2.4, 2.2, 1.45), "M", "dokter", "heboh", shows=["news"], whip=True),
    cam(W("Dokter"), [0.4, 0.9, 1.6], [0, 3.4, 1.6], "M", "dokter", "Dokter", shows=["lightbox"], whip=True, hold=0.6),
    cam(W("membedah"), *wide(-0.7, 2.6, 2.4, 1.45), "W", "dokter", "membedah", shows=["lightbox"], whip=True)]},
  {"id": "t5_nobel", "place": "nobel", "stations": [   # the first Nobel in physics, the patent he refuses, the line
    cam(W("Röntgen", 2, -6), [0, -4.6, 2.0], [0.4, 2.0, 1.9], "W", "rontgen", "Röntgen", lead=0, shows=["medal"]),
    cam(W("Nobel"), *wide(0.2, 1.5, 2.6, 1.9), "M", "rontgen", "Nobel", shows=["medal"], whip=True),
    cam(W("Tapi", 2), *wide(0.9, 1.5, 2.4, 1.9), "M", "rontgen", "Tapi", whip=True),
    cam(W("Katanya"), *wide(0.9, 1.5, 2.6, 1.85), "M", "rontgen", "Katanya", travel=1.0),
    cam(W("semua"), *FACE(0.9, 1.5, 1.95, -0.2), "C", "rontgen", "semua", whip=True, hold=0.5)]},
]
END = frame_of(W("orang")) + 75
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

POS = {}
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
T = lambda i: starts[i]
acts = [
  act("dokter", 0, visible=False),
  # t0 the hook: Bertha before her own bones
  act("bertha", 0, place="lab", pos=BER_X, look="cam", pose="m:react/backaway", face="k:shocked"), act("rontgen", 0, place="lab", pos=[1.3, 2.7, 0], look="bertha", pose="m:idle/A", face="k:smirk"),
  act("bertha", W("tulangmu"), look="cam", face="k:scared"), act("bertha", W("hidup"), look=[3.2, 3.4, 1.55], pose="m:shrug/A", face="k:worried"),
  # t1 1895 in the dark: the tube, the screen, the unknown ray
  act("bertha", T(1), visible=False), act("rontgen", T(1), pos=RON_BENCH, look=[-1.6, 1.35, 1.1], pose="m:idle/B", face="k:concentrate"),
  act("rontgen", W("Röntgen", 1, -14), look="cam", face="k:slyWink"), act("rontgen", W("tabung"), look="cam", pose="point_out"), act("rontgen", W("hitam"), look="cam", pose="m:react/idea", face="k:smug"),
  act("rontgen", W("Tapi"), look="cam", face="k:shocked"), act("rontgen", W("menyala"), look="cam", pose="m:react/backaway", face="k:shocked"),
  act("rontgen", W("keluar"), pos=RON_MID, walk=True, walk_pose="m:walk/D", look=[2.2, 1.6, 1.1]), act("rontgen", W("tahu"), look="cam", pose="m:shrug/B", face="k:nervous"),
  act("rontgen", W("Jadi"), look=[2.2, 1.6, 1.1]), act("rontgen", W("sinar"), look="cam", pose="point_out", face="k:smirk"), act("rontgen", W("diketahui"), face="k:slyWink"),
  # t2 the weeks in the lab
  act("rontgen", T(2), pos=[-2.7, 0.0, 0], look=[-3.6, -0.6, .4], pose="m:idle/A", face="k:tired"), act("rontgen", W("Makan"), pos=RON_MID, look="cam", pose="m:shrug/A", face="k:happy"),
  # t3 Bertha's hand
  act("rontgen", T(3), pos=RON_MID, look="cam", pose="m:idle/B", face="k:smug"), act("bertha", T(3), place="lab", visible=True, pos=BER_PLATE, look="rontgen", pose="m:idle/A", face="k:worried"),
  act("rontgen", W("meminta"), look="bertha", pose="point_out", face="k:slyWink"), act("bertha", W("tangannya"), look=[0.6, 1.35, .9], face="k:nervous"),
  act("rontgen", W("Hasilnya"), look=[3.2, 3.4, 1.55], pose="m:react/idea", face="k:excited"), act("bertha", W("Hasilnya"), pos=[1.6, 1.8, 0], walk=True, walk_pose="m:walk/D", look=[3.2, 3.4, 1.55]),
  act("bertha", W("cincin"), face="k:shocked"), act("bertha", W("kematianku", 1, -20), say=[109, 112], look="cam", pose="m:react/backaway", face="k:scared"), act("rontgen", W("kematianku"), face="k:worried"),
  # t4 the world goes wild
  act("rontgen", T(4), visible=False), act("bertha", T(4), visible=False),
  act("dokter", T(4), place="rumah_sakit", visible=True, pos=DOK, look=[0, 3.4, 1.6], pose="m:idle/A", face="k:excited"),
  act("dokter", W("heboh"), look="cam", pose="m:react/stomp", face="k:shocked"), act("dokter", W("Dokter"), look=[0, 3.4, 1.6], pose="point_out", face="k:happy"),
  act("dokter", W("membedah"), look="cam", pose="m:shrug/B", face="k:slyWink"),
  # t5 Stockholm
  act("dokter", T(5), visible=False), act("rontgen", T(5), place="nobel", visible=True, pos=RON_STAGE, look="cam", pose="m:idle/A", face="k:proud"),
  act("rontgen", W("Nobel"), look=[-1.0, 1.4, 1.55], face="k:happy"), act("rontgen", W("Tapi", 2), look="cam", pose="m:idle/B", face="k:smirk"),
  act("rontgen", W("menolak"), look=[1.4, 1.38, 1.9], look_full=True, pose="m:react/stomp", face="k:annoyed"), act("rontgen", W("Katanya"), say=[136, 140], look="cam", pose="m:shrug/A", face="k:smug"),
  act("rontgen", W("semua"), pose="point_out", face="k:happy"),
]
subj = ["bertha", "rontgen", "tube", "screen", "rontgen", "rontgen", "rontgen", "rontgen", "rontgen", "rontgen", "rontgen", "bertha", "plate", "xray", "xray", "bertha", "dokter", "dokter", "medal", "patent", "rontgen"]
sents, a = [], 0
for i, w in enumerate(WORDS):
    if w["w"][-1] in ".?" or i == len(WORDS) - 1: sents.append((" ".join(x["w"] for x in WORDS[a:i + 1]), a, i)); a = i + 1
fly = [
  dict(at=F("heboh"), place="rumah_sakit", kind="paper", from_=[1.6, 2.2, 1.4], n=28, up=2.6, spread=1.6, dur=80),
  dict(at=F("Dokter"), place="rumah_sakit", kind="paper", from_=[0.4, 2.0, 1.4], n=14, up=2.0, spread=1.2, dur=70),
  dict(at=F("menolak", 1, 4), place="nobel", kind="paper", from_=[1.4, 1.38, 1.9], n=24, up=2.4, spread=1.4, dur=80),
  dict(at=F("semua"), place="nobel", kind="paper", from_=[0.9, 1.2, 2.2], n=26, up=2.8, spread=1.8, dur=80),
]
for b in fly: b["from"] = b.pop("from_")
film = {
  "title": "Sinar X", "end": W("orang", 1, 75), "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "The glow keeps the secret", "why": "The green glow of the screen and the white X-ray are the only bright things in a dark room; the camera goes to them first, faces second.", "signature": "Over Bertha's shoulder into her own glowing bones."},
  "cast": {"rontgen": {"puppet": "cast:rontgen", "height": 1.76, "walk_speed": 0.6}, "bertha": {"puppet": "cast:bertha", "height": 1.64, "walk_speed": 0.6}, "dokter": {"puppet": "cast:dokter", "height": 1.74}},
  "places": {"lab": {"set": "lab", "light": "interior", "backdrop": 5.5}, "rumah_sakit": {"set": "rumah_sakit", "light": "interior", "backdrop": 5.5}, "nobel": {"set": "nobel", "light": "interior", "backdrop": 5.5}},
  "props": {"tube": {"pos": [-1.6, 1.35, 1.12]}, "screen": {"pos": [2.2, 1.6, 1.2]}, "plate": {"pos": [0.6, 1.35, 0.9]}, "xray": {"pos": [3.2, 3.3, 1.55]}, "cot": {"pos": [-3.6, -0.6, 0.5]},
            "lightbox": {"pos": [0, 3.3, 1.6]}, "news": {"pos": [1.6, 2.1, 1.25]}, "medal": {"pos": [-1.0, 1.4, 1.55]}, "patent": {"pos": [1.4, 1.38, 1.9]}},
  "tube_on": [[0, 0], [F("Tapi") - 6, 1], [T(2), 0], [F("depan") - 4, 1], [F("Hasilnya"), 0]], "xray": [[0, 1], [T(1), 0], [F("Hasilnya"), 1]], "patent_torn": F("menolak", 1, 4),
  "caption_keys": {"tulangmu": "#e8f4ff", "tulang": "#e8f4ff", "hidup": "#6ee07a", "röntgen": "#ffd23f", "tabung": "#7ae0b0", "kertas": "#aaaaaa", "hitam": "#aaaaaa", "layar": "#5aff7a", "menyala": "#5aff7a",
                   "sinar": "#5aff7a", "x": "#5aff7a", "diketahui": "#c58bff", "bertha": "#ff8ab0", "cincin": "#ffd23f", "kematianku": "#ff5a4f", "heboh": "#ff8a3a", "dokter": "#5aa0ff", "membedah": "#ff5a4f",
                   "nobel": "#ffd23f", "menolak": "#ff5a4f", "mematenkan": "#ff5a4f", "semua": "#6ee07a", "orang": "#6ee07a"},
  "takes": takes, "acts": acts, "fly": fly,
  "sentences": [{"text": t, "words": [a, b], "subject": subj[i] if i < len(subj) else "rontgen"} for i, (t, a, b) in enumerate(sents)],
  "fx": [{"at": W(w, n), "kind": k, "on": o} for w, n, k, o in [("menyala", 1, "glow", "rontgen"), ("sinar", 1, "glow", "rontgen"), ("Hasilnya", 1, "glow", "bertha"), ("kematianku", 1, "glow", "bertha"), ("heboh", 1, "stamp_stop", "dokter"), ("Nobel", 1, "glow", "rontgen"), ("menolak", 1, "stamp_stop", "rontgen"), ("semua", 1, "glow", "rontgen")]],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("Bayangkan", 1, "cold"), ("Jerman", 1, "dark"), ("menyala", 1, "cold"), ("Berminggu-minggu", 1, "warm"), ("Lalu", 1, "warm"), ("Hasilnya", 1, "cold"), ("kematianku", 1, "dark"), ("Dunia", 1, "warm"), ("Röntgen", 2, "gold"), ("Katanya", 1, "gold")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("menyala", 1, 1.4), ("Hasilnya", 1, 1.2), ("kematianku", 1, 1.3), ("heboh", 1, 1.4), ("menolak", 1, 1.3)]] + [{"at": 0, "amp": 1.4}],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts,", len(sents), "sentences, end", END)
