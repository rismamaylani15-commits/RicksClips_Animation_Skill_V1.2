# Generates film.json for "Satu Orang, Dua Medali" (Garbo). Edit here, then: python make_film.py && python ../../tools/film_plan.py check film.json
import json
L, R = [-0.6, 0.4, 0], [0.6, 0.4, 0]          # the two actors' marks in every interior
def W(word, n=1, d=0): word = word.strip('!,.?'); return [word, n, d] if d else [word, n]
def cam(at, pos, aim, framing, subject, word=None, hold=0.4, lead=4, shows=None, travel=None, whip=False):
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    far = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5 > 15
    s["creep"] = 0.00005 if far else 0.0032; s["drift"] = [0, 0, 0]
    if at != 0 and lead: s.setdefault("travel", 0.55)      # a slow push on every rest, under the 2 px/f rest line (the default truck read 2.1 here)
    if at != 0: s["lead"] = lead
    if word: s["word"] = word
    if shows: s["shows"] = shows
    if travel: s["travel"] = travel
    if whip: s["whip"] = True; s["travel"] = 0.3
    return s
wide = lambda x, y=0.4: ([x, -2.55, 1.25], [x, y, 1.3]); med = lambda x, y=0.4: ([x * .4, -2.0, 1.35], [x * .3, y, 1.3]); close = lambda x, y=0.4: ([x, -1.6, 1.5], [x, y, 1.5])
takes = [
  {"id": "t1_berlin_medal", "place": "berlin", "stations": [cam(0, *wide(0), "W", "hitler", shows=["garbo"]), cam(W("medali!"), *med(-0.8), "M", "garbo", "medali", hold=0.6, shows=["hitler"])]},
  {"id": "t2_london_no", "place": "london", "stations": [cam(W("Spanyol"), *wide(0), "W", "garbo", "Spanyol", lead=0, shows=["brit"]), cam(W("benci"), *med(-0.8), "M", "garbo", "benci", shows=["brit"], whip=True),
                                                         cam(W("menolaknya,"), *med(0.8), "M", "brit", "menolaknya", shows=["garbo"], whip=True)]},
  {"id": "t3_lisbon", "place": "lisbon", "stations": [cam(W("maka"), *med(-0.8), "M", "garbo", "maka", lead=0), cam(W("Lisabon"), [0.2, -3.0, 1.5], [0.6, 1.0, 0.9], "W", "garbo", "Lisabon", shows=["desk"], whip=True),
                                                      cam(W("sadar,"), *wide(0), "W", "brit", "sadar", shows=["garbo"], whip=True),
                                                      cam(W("mengarang"), [-1.0, -2.2, 1.5], [-4.5, -0.1, 1.5], "W", "agents", "mengarang", shows=["garbo"], whip=True),
                                                      cam(W("membayar"), *med(-0.8), "M", "garbo", "membayar", hold=0.5)]},
  {"id": "t4_coast_fleet", "place": "coast", "stations": [cam(W("Juni"), [0, -1.5, 2.2], [0, 60, -2.0], "W", "fleet", "Juni", lead=0, shows=["soldier1"]), cam(W("Normandia"), [0, 1.0, 1.9], [0, 90, -4.0], "W", "fleet", "Normandia", hold=0.4, whip=True)]},
  {"id": "t5_berlin_map", "place": "berlin", "stations": [cam(W("Garbo", 2), [-1.7, -2.0, 1.7], [0.1, 1.5, 1.0], "W", "map", "Garbo", lead=0, shows=["hitler"]), cam(W("pancingan"), [-0.9, -2.6, 1.35], [0.5, 0.9, 1.2], "W", "hitler", "pancingan", shows=["map"], whip=True),
                                                          cam(W("percaya,"), *med(0.75, 0.9), "M", "hitler", "percaya", hold=0.5, whip=True)]},
  {"id": "t6_coast_wait", "place": "coast", "stations": [cam(W("pasukannya"), *wide(0, 0.5), "W", "soldier1", "pasukannya", lead=0, shows=["soldier2"])]},
  {"id": "t7_berlin_cross", "place": "berlin", "stations": [cam(W("Jerman", 5), *wide(0), "W", "hitler", "Jerman", lead=0, shows=["garbo"])]},
  {"id": "t8_london_medal", "place": "london", "stations": [cam(W("Inggris", 4), *wide(0), "W", "brit", "Inggris", lead=0, shows=["garbo"])]},
  {"id": "t9_two_medals", "place": "lisbon", "stations": [cam(W("Satu"), [0, -3.8, 1.3], [0, 0.4, 1.2], "W", "garbo2", "Satu", lead=0, shows=["hitler", "brit"]),
                                                           cam(W("berperang"), [0, -2.9, 1.4], [0, 0.45, 1.3], "M", "garbo2", "berperang", hold=0.6, shows=["hitler", "brit"])]},
]
# between two word stations far apart, the camera keeps moving: a numeric station 20 frames after the landing, slid sideways and closer
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def frame_of(at): return 0 if at == 0 else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30))
END = int(round(WORDS[-1]["e"] * 30)) + 18
starts = [frame_of(t["stations"][0]["at"]) for t in takes] + [END]
for ti, t in enumerate(takes):
    S, out = t["stations"], []
    for i, st in enumerate(S):
        out.append(st); a0 = frame_of(st["at"]); a1 = frame_of(S[i + 1]["at"]) if i + 1 < len(S) else starts[ti + 1]
        if a1 - a0 < 75: continue
        p, q = st["pos"], st["aim"]; side = 0.45 if i % 2 == 0 else -0.45
        dx, dy = q[0] - p[0], q[1] - p[1]; D_ = (dx * dx + dy * dy) ** .5 or 1; nx, ny = -dy / D_, dx / D_; k = (-0.75 if i % 2 == 0 else 0.12) if D_ < 15 else 0.0
        out.append({"at": a0 + 20, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": st["framing"],
                    "hold": 0.3, "travel": round(min(0.45, (a1 - a0 - 30) / 30), 2), "creep": st["creep"], "drift": [0, 0, 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out

POS = {}
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]      # toward the lens side, a world point: the view turns as the camera goes round
    if k.get("visible") is False: k["look"] = [0, 50, 1]                                # hidden: look at a far fixed point (no false "camera goes round him" from an unseen card)
    if "look" in k: k["look_full"] = True        # the view follows the true angle to the lens as the camera moves
    return {"who": who, "at": at, **k}
acts = [
  # everyone starts hidden; each one appears with his first act in a place
  act("garbo2", 0, visible=False),
  act("brit", 0, visible=False),
  act("soldier1", 0, visible=False),
  act("soldier2", 0, visible=False),
  # t1 Berlin: the dictator pins the cross on the smiling spy
  act("hitler", 0, place="berlin", pos=R, look="garbo", pose="hold_out", prop="iron_cross", hand="R", face="k:proud"),
  act("garbo", 0, place="berlin", pos=L, look="hitler", pose="stand", face="k:smug"),
  act("garbo", W("Hitler", 2), face="k:slyWink"), act("hitler", W("medali!"), face="k:happy"), act("garbo", W("medali!"), look="cam", pose="m:thumbs/A", face="k:wink"),
  # t2 London: he offers himself, the British say no
  act("garbo", W("Spanyol"), place="london", pos=L, look="brit", pose="m:idle/B", face="k:standard"), act("brit", W("Spanyol"), place="london", visible=True, pos=R, look="garbo", pose="m:wait/C", face="k:skeptical"),
  act("garbo", W("benci"), pose="m:react/stomp", face="k:furious"), act("garbo", W("menawarkan"), pose="hold_out", prop="letter", hand="R", face="k:happy"),
  act("brit", W("menolaknya,"), pose="point_out", face="k:annoyed"), act("garbo", W("menolaknya,"), pose="m:react/sob", face="k:sad"),
  # t3 Lisbon: the crazy idea, the fake reports, the British come, the 27 agents, the German pay
  act("garbo", W("maka"), place="lisbon", pos=L, look="cam", pose="m:react/idea", face="k:excited"),
  act("garbo", W("melamar"), pos=[0.55, 0.55, 0], look=[1.2, 1.2, 0.9], pose="m:write/A", face="k:concentrate"),
  act("garbo", W("diterima,"), pos=L, look="cam", pose="m:cheer/A", face="k:cheer"),
  act("garbo", W("Padahal"), pos=[0.55, 0.55, 0], look=[1.2, 1.2, 0.9], pose="m:write/B", face="k:smug"),
  act("brit", W("sadar,"), place="lisbon", visible=True, pos=R, look="garbo", pose="m:wave/A", face="k:surprised"), act("garbo", W("sadar,"), pos=L, look="brit", pose="m:react/confused", face="k:shocked"),
  act("brit", W("merekrutnya"), pose="m:handshake/A", face="k:happy"), act("garbo", W("merekrutnya"), pose="m:handshake/A", face="k:happy"),
  act("garbo", W("Garbo"), look="cam", pose="m:thumbs/B", face="k:proud"), act("brit", W("mengarang"), visible=False),
  act("garbo", W("mengarang"), pos=[-2.6, -0.4, 0], look=[-4.5, -0.1, 1.4], pose="point_out", face="k:excited"),
  act("garbo", W("membayar"), pos=L, look="cam", pose="hold_up", prop="coin", hand="R", face="k:laugh"),
  # t4 / t6 the coast: two soldiers watch the sea, then wait and wait
  act("soldier1", W("Juni"), place="coast", visible=True, pos=[-0.8, 0.5, 0], look=[0, 40, 0], pose="m:wait/A", face="k:worried"), act("soldier2", W("Juni"), place="coast", visible=True, pos=[0.8, 0.5, 0], look=[0, 40, 0], pose="m:wait/C", face="k:worried"),
  act("soldier1", W("pasukannya"), visible=True, look="cam", pose="m:wait/C", face="k:tired"), act("soldier2", W("pasukannya"), visible=True, look="soldier1", pose="m:sit/A", face="k:annoyed"),
  act("soldier1", W("Berminggu-minggu"), pose="m:sleep/A", face="k:sleepy"), act("soldier1", W("Jerman", 5), visible=False), act("soldier2", W("Jerman", 5), visible=False), act("soldier2", W("Berminggu-minggu"), pose="m:sleep/B", face="k:sleepy"),
  # t5 Berlin map: he reads Garbo's report and believes it
  act("soldier1", W("Garbo", 2), visible=False), act("soldier2", W("Garbo", 2), visible=False),
  act("hitler", W("Garbo", 2), place="berlin", pos=[0.75, 0.9, 0], look=[-0.2, 1.7, 0.9], pose="hold_up", prop="letter", hand="R", face="k:skeptical"),
  act("garbo", W("Garbo", 2), visible=False),
  act("hitler", W("pancingan"), look="cam", pose="m:react/idea", face="k:think"), act("hitler", W("percaya,"), pose="m:thumbs/A", face="k:happy"),
  # t7 Berlin: the Iron Cross; t8 London: the British medal
  act("hitler", W("Jerman", 5), pos=R, look="garbo", pose="hold_out", prop="iron_cross", hand="R", face="k:proud"),
  act("garbo", W("Jerman", 5), place="berlin", visible=True, pos=L, look="hitler", pose="stand", face="k:nervousSmile"), act("garbo", W("Salib"), look="cam", face="k:slyWink"),
  act("brit", W("Inggris", 4), place="london", visible=True, pos=R, look="garbo", pose="hold_out", prop="medal", hand="R", face="k:proud"),
  act("garbo", W("Inggris", 4), place="london", pos=L, look="brit", pose="stand", face="k:happy"), act("garbo", W("medali", 3), look="cam", pose="m:thumbs/A", face="k:wink"),
  # t9 the last picture: one man, two medals, the two enemies glaring at each other across him
  act("garbo2", W("Satu"), place="lisbon", visible=True, pos=[0, 0.4, 0], look="cam", pose="hands_hips", face="k:proud"),
  act("hitler", W("Satu"), place="lisbon", pos=[-1.0, 0.6, 0], look="brit", pose="m:react/huff", face="k:furious"),
  act("brit", W("Satu"), place="lisbon", visible=True, pos=[1.0, 0.6, 0], look="hitler", pose="m:react/stomp", face="k:angry"),
  act("garbo2", W("dua", 1), pose="m:cheer/B", face="k:laugh"), act("garbo2", W("berperang"), pose="m:thumbs/A", face="k:wink"),
]
sents = [("Bayangkan, kamu menipu Hitler! Lalu Hitler malah memberimu medali!", 0, 8, "garbo"), ("Spanyol, awal Perang Dunia Kedua. Juan Pujol García benci Nazi.", 9, 18, "garbo"),
  ("Dia datang ke Inggris dan menawarkan diri jadi mata-mata. Inggris menolaknya.", 19, 29, "brit"), ("Maka dia punya ide nekat. Dia melamar jadi mata-mata Jerman, dan diterima.", 30, 41, "garbo"),
  ("Jerman mengira dia bekerja di London. Padahal dia duduk di Lisabon, menulis laporan palsu dari buku panduan wisata dan peta.", 42, 61, "garbo"),
  ("Lama-lama Inggris sadar, lalu merekrutnya. Nama sandinya: Garbo.", 62, 69, "garbo"), ("Dia mengarang 27 agen palsu, lengkap dengan nama, sifat dan gaji. Jerman membayar gaji mereka semua.", 70, 85, "garbo"),
  ("Juni 1944, Sekutu mendarat di Normandia.", 86, 91, "soldier1"), ("Garbo meyakinkan Jerman bahwa itu hanya pancingan, dan serangan utama akan datang di tempat lain.", 92, 106, "hitler"),
  ("Hitler percaya. Pasukannya tetap menunggu, berminggu-minggu.", 107, 112, "soldier1"), ("Jerman memberinya medali Salib Besi. Inggris juga memberinya medali.", 113, 121, "garbo"),
  ("Satu orang, dua medali, dari dua pihak yang saling berperang.", 122, 131, "garbo2")]
film = {
  "title": "Satu Orang, Dua Medali (Juan Pujol García, Garbo)", "fps": 30, "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "Two desks, one liar", "why": "Every place is a desk where someone believes him: the camera always ends on Garbo's face as the one who knows; the last frame puts both enemies in one shot with him in the middle.", "signature": "The two-medal push-in: from the three of them wide to Garbo's wink between two glaring enemies."},
  "cast": {"garbo": {"puppet": "cast:garbo", "height": 1.75}, "garbo2": {"puppet": "cast:garbo_medals", "height": 1.75}, "hitler": {"puppet": "cast:hitler", "height": 1.72},
           "brit": {"puppet": "cast:brit", "height": 1.8}, "soldier1": {"puppet": "cast:soldier", "height": 1.78}, "soldier2": {"puppet": "cast:soldier", "height": 1.74}},
  "places": {"berlin": {"set": "berlin_office", "light": "interior", "backdrop": 5.5}, "london": {"set": "london_office", "light": "interior", "backdrop": 5.5},
             "lisbon": {"set": "lisbon_room", "light": "golden", "backdrop": 5.5}, "coast": {"set": "coast", "light": "morning", "backdrop": 12}},
  "props": {"iron_cross": {"held_by": "hitler"}, "medal": {"held_by": "brit"}, "letter": {"held_by": "garbo"}, "coin": {"held_by": "garbo"},
            "desk": {"pos": [1.35, 1.2, 0.8]}, "wallmap": {"pos": [-0.6, 3.6, 1.25]}, "agents": {"pos": [-4.5, -0.12, 1.55]}, "map": {"pos": [-0.2, 1.7, 0.95]}, "fleet": {"pos": [0, 90, -5]}},
  "takes": takes, "acts": acts,
  "sentences": [{"text": t, "words": [a, b], "subject": s} for t, a, b, s in sents],
  "fx": [{"at": W("medali!"), "kind": "glow", "on": "garbo"}, {"at": W("benci"), "kind": "stamp_stop", "on": "garbo"}, {"at": W("diterima,"), "kind": "glow", "on": "garbo"},
         {"at": W("percaya,"), "kind": "glow", "on": "hitler"}, {"at": W("Salib"), "kind": "glow", "on": "garbo"}, {"at": W("berperang"), "kind": "glow", "on": "garbo2"}],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("menipu", 1, "dark"), ("medali", 1, "gold"), ("Spanyol", 1, "cold"), ("benci", 1, "red"), ("menolaknya", 1, "red"), ("nekat", 1, "warm"),
             ("diterima", 1, "gold"), ("palsu", 1, "warm"), ("Garbo", 1, "spot_hero"), ("27", 1, "gold"), ("membayar", 1, "gold"), ("Normandia", 1, "cold"), ("pancingan", 1, "dark"),
             ("percaya", 1, "red"), ("Berminggu-minggu", 1, "blue"), ("Salib", 1, "gold"), ("medali", 3, "gold"), ("berperang", 1, "warm")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("menipu", 1, 1.2), ("medali", 1, 1.4), ("benci", 1, 1.5), ("menolaknya", 1, 1.3), ("nekat", 1, 1.2), ("diterima", 1, 1.4), ("27", 1, 1.3), ("Normandia", 1, 1.5), ("percaya", 1, 1.4), ("Salib", 1, 1.3), ("medali", 3, 1.3), ("berperang", 1, 1.5)]],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts")
