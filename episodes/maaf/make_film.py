# Generates film.json for "Maaf". Edit here, then: python make_film.py && python ../../tools/film_plan.py check film.json
import json
L, R = [-0.6, 0.4, 0], [0.6, 0.4, 0]          # the two actors' marks in every interior
DESK = [0.55, 0.45, 0]                         # Raka's place in front of his desk (raka_room): the desk and the jar behind his right shoulder, his face to the lens
def W(word, n=1, d=0): word = word.strip('!,.?"'); return [word, n, d] if d else [word, n]
def cam(at, pos, aim, framing, subject, word=None, hold=0.4, lead=4, shows=None, travel=None, whip=False):
    s = {"at": at, "pos": pos, "aim": aim, "lens": 24, "subject": subject, "framing": framing, "hold": hold}
    far = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5 > 15
    near = ((aim[0] - pos[0]) ** 2 + (aim[1] - pos[1]) ** 2) ** .5 < 2.6      # close to the subject: the same creep reads as motion on screen
    s["creep"] = 0.00005 if far else 0.0018 if near else 0.0032; s["drift"] = [0, 0, 0]
    if at != 0 and lead: s.setdefault("travel", 0.55)
    if at != 0: s["lead"] = lead
    if word: s["word"] = word
    if shows: s["shows"] = shows
    if travel: s["travel"] = travel
    if whip: s["whip"] = True; s["travel"] = 0.3
    return s
wide = lambda x, y=0.4: ([x, -2.55, 1.25], [x, y, 1.3]); med = lambda x, y=0.4: ([x * .4, -2.0, 1.35], [x * .3, y, 1.3])
JAR_CLOSE = ([1.25, 0.3, 1.12], [1.5, 1.32, 0.98])            # the jar on Raka's desk, close and a little from above
DESK_MED = ([0.2, -1.4, 1.4], [1.1, 0.9, 1.1])                 # Raka at his desk, the jar beside him
JAR_O = ([0.9, 0.1, 1.25], [1.45, 1.3, 0.98])                  # the jar with Raka's hand beside it (object framing)
FACE = lambda x, y, hz=1.5, side=0.0: ([x + side, y - 1.15, hz], [x, y, hz])   # a face close-up on the key line
REVEAL = int(round([w for w in json.load(open("voice/words.json")) if w["w"].startswith("Ucapkan")][-1]["s"] * 30)) + 40   # a frame, not a word: the camera moves on after the last word
takes = [   # one take per place visit: the camera travels between framings inside a take and cuts only on a place jump
  {"id": "t1_room", "place": "raka_room", "stations": [
    cam(0, [0.7, -0.6, 1.45], [1.05, 0.9, 1.2], "M", "raka", shows=["jar_room"]), cam(W("Raka"), *wide(0.6), "W", "raka", "Raka", shows=["jar_room"], whip=True),
    cam(W("salah"), *med(1.0, 0.75), "M", "raka", "salah"), cam(W("minta"), *FACE(0.55, 0.45, 1.5, 0.25), "C", "raka", "minta", whip=True), cam(W("menulis", 1), [0.6, -0.6, 1.45], [1.3, 1.2, 0.9], "M", "raka", "menulis", shows=["jar_room"], whip=True, lead=10),
    cam(W("toples"), *JAR_O, "O", "jar_room", "toples", hold=0.5, shows=["raka"], whip=True)]},
  {"id": "t2_home", "place": "ibu_home", "stations": [
    cam(W("Waktu"), *wide(0), "W", "raka", "Waktu", lead=0, shows=["ibu"]), cam(W("ibunya"), *FACE(-0.6, 0.4, 1.5, 0.3), "C", "raka", "ibunya", whip=True),
    cam(W("satu"), *wide(0.6), "W", "ibu", "satu", whip=True), cam(W("Waktu", 2), [1.2, -1.4, 1.2], [1.2, 1.15, 0.95], "M", "ibu", "Waktu", shows=["cake"], whip=True, lead=10),
    cam(W("satu", 2), [0.6, -0.8, 1.1], [1.2, 1.15, 0.95], "O", "cake", "satu", shows=["ibu"]), cam(W("Waktu", 3), [-1.0, -0.6, 1.4], [-1.5, 2.6, 1.1], "M", "ibu", "Waktu", shows=["phone"], whip=True)]},
  {"id": "t3_room", "place": "raka_room", "stations": [
    cam(W("dan"), *DESK_MED, "M", "raka", "dan", lead=0, shows=["jar_room"]), cam(W("Nanti"), *wide(1.0), "W", "raka", "Nanti", whip=True), cam(W("sibuk"), *FACE(0.55, 0.45, 1.5, -0.25), "C", "raka", "sibuk", whip=True),
    cam(W("satu", 3), *JAR_O, "O", "jar_room", "satu", shows=["raka"], whip=True), cam(W("Raka", 2), *wide(0.4), "W", "raka", "Raka", whip=True),
    cam(W("semua", 1), *DESK_MED, "M", "raka", "semua", shows=["jar_room"], lead=10), cam(W("Tahun", 2), [-0.6, -2.8, 1.6], [1.0, 1.0, 1.0], "W", "raka", "Tahun", shows=["jar_room"], whip=True, lead=10),
    cam(W("penuh"), *JAR_O, "O", "jar_room", "penuh", shows=["raka"], whip=True), cam(W("Lalu", 2), *wide(0.6), "W", "raka", "Lalu", whip=True),
    cam(W("Bukan"), *FACE(0.55, 0.45, 1.5, 0.2), "C", "raka", "Bukan", hold=0.6, whip=True)]},
  {"id": "t4_home", "place": "ibu_home", "stations": [cam(W("Raka", 3), *wide(-0.4), "W", "raka", "Raka", lead=0), cam(W("Penuh", 2), *med(-0.6, 0.2), "M", "raka", "Penuh", hold=0.6, whip=True)]},
  {"id": "t5_bed", "place": "ibu_bedroom", "stations": [
    cam(W("Dia", 7), [0.3, -2.4, 1.5], [0.0, 1.2, 0.8], "W", "raka", "Dia", lead=0, shows=["ibu", "jar_bed"]),
    cam(W("membuka", 1), [1.05, -0.7, 1.35], [0.9, 1.5, 0.85], "O", "jar_bed", "membuka", hold=0.5, shows=["raka"], whip=True, lead=10),
    cam(W("sadar"), *FACE(0.45, 0.6, 1.0, -0.2), "C", "raka", "sadar", whip=True),
    cam(W("berarti"), [-1.2, -2.0, 1.5], [0.0, 1.0, 0.8], "W", "ibu", "berarti", shows=["raka", "jar_bed"], whip=True),
    cam(W("Jadi", 2), [0.4, -2.2, 1.4], [0.6, 0.55, 1.1], "M", "raka", "Jadi", shows=["ibu"], whip=True),
    cam(W("Ucapkan", 2), *FACE(0.45, 0.6, 1.0, 0.15), "C", "raka", "Ucapkan", hold=0.5, whip=True),
    cam(REVEAL, [0.3, -3.35, 1.1], [0.3, 0.4, 0.75], "W", "jar_you", lead=0, shows=["raka", "ibu"], travel=1.3)]},   # THE SURPRISE: pull back, the viewer's own jar in the foreground
]
WORDS = json.load(open("voice/words.json")); KEYS = [w["w"].strip(' .,?!"\';:-').lower() for w in WORDS]
def frame_of(at): return at if isinstance(at, int) else int(round(WORDS[[i for i, k in enumerate(KEYS) if k == at[0].lower()][at[1] - 1]]["s"] * 30)) + (at[2] if len(at) > 2 else 0)
END = int(round(WORDS[-1]["e"] * 30)) + 70   # 2 s after the last word for the surprise
starts = [frame_of(t["stations"][0]["at"]) for t in takes] + [END]
for ti, t in enumerate(takes):   # long rests keep moving: a numeric station 30 frames after the landing (the word stays at rest), slid sideways and closer
    S, out = t["stations"], []
    for i, st in enumerate(S):
        out.append(st); a0 = frame_of(st["at"]); a1 = frame_of(S[i + 1]["at"]) if i + 1 < len(S) else starts[ti + 1]
        if a1 - a0 < 85: continue
        fills = list(range(a0 + 30, a1 - 75, 75))   # a new angle every 2.5 s
        p, q = st["pos"], st["aim"]; side = 0.3 if i % 2 == 0 else -0.3
        dx, dy = q[0] - p[0], q[1] - p[1]; D_ = (dx * dx + dy * dy) ** .5 or 1; nx, ny = -dy / D_, dx / D_; k = -0.12 if D_ < 15 else 0.0
        for j, fa in enumerate(fills):
          side = 0.35 if (i + j) % 2 == 0 else -0.35; k = (-0.18 if j % 2 == 0 else 0.1) if D_ < 15 else 0.0
          out.append({"at": fa, "pos": [round(p[0] + nx * side + dx * k, 3), round(p[1] + ny * side + dy * k, 3), p[2]], "aim": q, "lens": 24, "subject": st["subject"], "framing": st["framing"],
                    "hold": 0.3, "travel": 0.8, "creep": st["creep"], "drift": [0, 0, 0], **({"shows": st["shows"]} if "shows" in st else {})})
    t["stations"] = out

POS = {}
def act(who, at, **k):
    if "pos" in k: POS[who] = k["pos"]
    if k.get("look") == "cam": k["look"] = [POS.get(who, [0, 0, 0])[0], -6, 1.5]
    if k.get("visible") is False: k["look"] = [0, 50, 1]
    if "look" in k: k["look_full"] = True
    return {"who": who, "at": at, **k}
JAR_R = [1.5, 1.32, 0.95]
acts = [
  act("ibu", 0, visible=False),
  # t1 Raka's room: the jar; his habit; he writes a slip and drops it in
  act("raka", 0, place="raka_room", pos=DESK, look=JAR_R, pose="m:react/backaway", face="k:shocked"),   # the hook: the jar overflows, he backs away from it
  act("raka", W("kamu"), look="cam", face="k:glanceCam"), act("raka", W("benda"), look=JAR_R, face="k:surprised"),
  act("raka", W("Raka"), look="cam", pose="m:idle/B", face="k:smug"), act("raka", W("aneh"), pose="m:shrug/A", face="k:slyWink"),
  act("raka", W("salah"), pose="m:facepalm/A", face="k:nervous"), act("raka", W("minta"), look="cam", pose="m:shrug/B", face="k:smirk"),
  act("raka", W("menulis"), look=JAR_R, pose="m:write/A", face="k:concentrate"), act("raka", W("kertas"), face="k:smirk"),
  act("raka", W("memasukkannya"), look=JAR_R, pose="hold_out", prop="slip", hand="R", face="k:standard"), act("raka", W("toples"), face="k:smug"),
  # t2 Ibu's house: he snaps at her and leaves; her birthday alone with the cake; she phones him
  act("raka", W("Waktu"), place="ibu_home", pos=L, look="ibu", pose="m:idle/A", face="k:annoyed"), act("ibu", W("Waktu"), place="ibu_home", visible=True, pos=R, look="raka", pose="m:idle/A", face="k:happy"),
  act("raka", W("membentak"), pose="m:react/stomp", face="k:furious"), act("ibu", W("membentak"), pose="m:react/sigh", face="k:sad"),
  act("raka", W("satu"), place="raka_room", pos=DESK, look=JAR_R, pose="hold_out", prop="slip", hand="R", face="k:standard"), act("ibu", W("satu"), look="cam", pose="m:wait/C", face="k:teary"),
  act("ibu", W("Waktu", 2), pos=[1.2, 0.6, 0], look=[1.2, 1.15, 0.9], pose="sit_chair", face="k:happy"), act("ibu", W("lupa"), look="cam", face="k:worried"),
  act("ibu", W("ibunya", 2), look=[1.2, 1.15, 0.9], face="k:sad"), act("ibu", W("satu", 2), face="k:teary"), act("raka", W("satu", 2), face="k:standard"),
  act("ibu", W("Waktu", 3), pos=[-1.5, 2.3, 0], look=[-1.6, 2.9, 0.9], pose="m:phone/A", face="k:happy"), act("ibu", W("menelepon"), look="cam", face="k:open"),
  # t3 his room: busy on the call; "later"; the years; the morning call
  act("raka", W("dan"), pos=DESK, look="cam", pose="m:phone/B", face="k:annoyed"), act("raka", W("Nanti"), look="cam", face="k:frustrated"), act("raka", W("sibuk"), face="k:annoyed"),
  act("raka", W("satu", 3), look=JAR_R, pose="hold_out", prop="slip", hand="R", face="k:standard"), act("ibu", W("satu", 3), visible=False),
  act("raka", W("Raka", 2), look="cam", pose="m:react/idea", face="k:think"), act("raka", W("nanti", 2), face="k:smirk"), act("raka", W("hari", 2), look=JAR_R, face="k:happy"),
  act("raka", W("semua"), look=[-0.4, -1.2, 1.3], pose="point_out", face="k:happy"), act("raka", W("sekaligus"), look="cam", face="k:proud"),
  act("raka", W("Tahun", 2), look=[-0.6, -1.4, 1.0], pose="m:desk/A", face="k:tired"), act("raka", W("makin"), face="k:concentrate"), act("raka", W("menumpuk"), face="k:tired"),
  act("raka", W("Lalu", 2), look="cam", pose="m:idle/A", face="k:sleepy"), act("raka", W("telepon"), look="cam", pose="m:phone/A", face="k:standard"),
  act("raka", W("Bukan"), look="cam", pose="m:react/backaway", face="k:shocked"), act("raka", W("ibunya", 4), face="k:scared"), act("raka", W("Raka", 3, -6), face="k:scared"),
  # t4 home with the jar
  act("raka", W("Raka", 3), place="ibu_home", pos=[-0.5, 0.2, 0], look=[1.2, 1.15, 0.9], pose="hold_out", prop="jar", hand="R", face="k:sad"),
  act("raka", W("toples", 3), look="cam", face="k:worried"), act("raka", W("Penuh", 2), face="k:teary"), act("raka", W("tempat"), look=[1.2, 1.15, 0.9], face="k:sad"),
  # t5 Ibu's bedroom: she lies still; he sits beside her, opens the jar, understands
  act("ibu", W("Dia", 7), place="ibu_bedroom", visible=True, pos=[-0.25, 1.35, 0.45], look=[-1.6, 1.35, 0.7], pose="lie_back", lie_yaw=180, face="k:shy"),
  act("raka", W("Dia", 7), place="ibu_bedroom", pos=[0.45, 0.6, 0], look=[-0.4, 0.4, 0.8], pose="kneel", face="k:sad"),
  act("raka", W("membuka"), look=[0.95, 1.62, 0.8], face="k:teary"), act("raka", W("dan", 2, -8), look=[-0.8, -1.2, 1.0], face="k:teary"), act("raka", W("sadar"), look=[-0.8, -1.2, 1.0], pose="m:react/sob", face="k:crying"),
  act("raka", W("hanya"), face="k:crying"), act("raka", W("mendengarnya"), look="cam", pose="kneel", face="k:teary"), act("raka", W("simpan"), face="k:sad"),
  act("raka", W("jangan"), face="k:teary"), act("raka", W("Ucapkan", 2), look="cam", face="k:sad"),
]
sents = [("Bayangkan setiap kata maaf yang tidak pernah kamu ucapkan, berubah jadi benda.", 0, 11, "jar_room"), ("Raka punya kebiasaan aneh.", 12, 15, "raka"),
  ("Setiap kali dia salah, dia tidak minta maaf.", 16, 23, "raka"), ("Dia menulis kata maaf di secarik kertas, lalu memasukkannya ke dalam toples.", 24, 35, "raka"),
  ("Waktu dia membentak ibunya, satu kertas masuk toples.", 36, 43, "ibu"), ("Waktu dia lupa hari ulang tahun ibunya, satu kertas lagi.", 44, 53, "ibu"),
  ("Waktu ibunya menelepon dan dia bilang, \"Nanti saja, Bu, aku sibuk,\" satu kertas lagi.", 54, 67, "raka"), ("Raka selalu berpikir, nanti saja.", 68, 72, "raka"),
  ("Suatu hari, semua kertas itu akan aku berikan sekaligus.", 73, 81, "raka"), ("Tahun demi tahun, toplesnya makin penuh.", 82, 87, "jar_room"),
  ("Kertasnya mulai menumpuk sampai ke tutupnya.", 88, 93, "jar_room"), ("Lalu suatu pagi, telepon berbunyi. Bukan suara ibunya.", 94, 101, "raka"),
  ("Raka pulang membawa toples itu. Penuh.", 102, 107, "raka"), ("Tidak ada lagi tempat untuk satu kertas pun.", 108, 115, "raka"),
  ("Dia duduk di samping ibunya, membuka tutupnya, dan baru sadar.", 116, 125, "raka"), ("Kata maaf hanya berarti kalau masih ada yang bisa mendengarnya.", 126, 135, "raka"),
  ("Jadi kalau hari ini ada maaf yang masih kamu simpan, jangan masukkan ke toples. Ucapkan.", 136, 150, "raka")]
F = lambda w, n=1: frame_of(W(w, n))
film = {
  "title": "Maaf", "end": W("Ucapkan", 2, 100), "fps": 30,   # 3.3 s after the last word: the pull-back to the viewer's jar
  "size": [1080, 1920], "words": "voice/words.json", "kit3d": True,
  "camera": {"v2": True}, "camsafe": True, "tween": {"ones": True, "face_frames": 0}, "card_shade": {"amount": 0, "rim_amount": 0}, "costume_shade": {"keep_drawn_light": True, "smooth": 40},
  "puppet_pkg": ["../../templates/vector2d_characters/code", "cast"],
  "camera_idea": {"name": "The jar keeps count", "why": "Every sorry he swallows ends in the same close shot of the jar on his desk, one slip landing; the jar is the clock of the film, and the last room is the only place it is opened.", "signature": "The jar close-up, returned to after every unsaid sorry, a little fuller each time."},
  "cast": {"raka": {"puppet": "cast:raka", "height": 1.74}, "ibu": {"puppet": "cast:ibu", "height": 1.55}},
  "places": {"raka_room": {"set": "raka_room", "light": "interior", "backdrop": 5.5}, "ibu_home": {"set": "ibu_home", "light": "golden", "backdrop": 5.5},
             "ibu_bedroom": {"set": "ibu_bedroom", "light": "morning", "backdrop": 5.5}},
  "props": {"slip": {"held_by": "raka"}, "jar": {"held_by": "raka"}, "jar_room": {"pos": [1.5, 1.32, 0.95]}, "jar_bed": {"pos": [0.95, 1.62, 0.8]},
            "cake": {"pos": [1.2, 1.15, 0.95]}, "phone": {"pos": [-1.6, 2.9, 0.8]}},
  # the jar on Raka's desk: full in the opening line (the idea), empty from "Raka", then one slip per swallowed sorry, then the years fill it to the lid
  "jar": {"raka_room": [[0, 60], [F("Raka"), 0], [F("toples"), 1], [F("satu"), 2], [F("satu", 2), 3], [F("satu", 3), 4], [F("semua"), 6],
                        [F("Tahun", 2), 14], [F("Tahun", 3), 24], [F("makin"), 34], [F("penuh"), 44], [F("menumpuk"), 52], [F("tutupnya"), 60]],
          "drops": [F("toples") - 8, F("satu") - 8, F("satu", 2) - 8, F("satu", 3) - 8] + list(range(F("Tahun", 2), F("tutupnya"), 15)), "spill": [0, F("Raka") - 6]},
  "jar_open": F("membuka"),
  # one slip falls into the jar on each swallowed sorry, and every half second through the years (the jar module drops them from above)
  "caption_keys": {"maaf": "#ffd23f", "toples": "#7fd3ff", "toplesnya": "#7fd3ff", "ibunya": "#ff8fb1", "ibu": "#ff8fb1", "bu": "#ff8fb1", "nanti": "#ff5a4f", "sibuk": "#ff5a4f",
                   "penuh": "#ffa23f", "sadar": "#ffffff", "ucapkan": "#6ee07a", "kertas": "#ffd23f", "terlambat": "#ff5a4f"},
  "takes": takes, "acts": acts,
  "sentences": [{"text": t, "words": [a, b], "subject": s} for t, a, b, s in sents],
  "fx": [{"at": W(w, n), "kind": k, "on": o} for w, n, k, o in [("benda", 1, "glow", "raka"), ("toples", 1, "glow", "raka"), ("membentak", 1, "stamp_stop", "raka"), ("satu", 1, "glow", "raka"),
         ("lupa", 1, "glow", "ibu"), ("satu", 2, "glow", "raka"), ("menelepon", 1, "glow", "ibu"), ("satu", 3, "glow", "raka"), ("sekaligus", 1, "glow", "raka"), ("penuh", 1, "glow", "raka"),
         ("berbunyi", 1, "glow", "raka"), ("Penuh", 2, "glow", "raka"), ("membuka", 1, "glow", "raka"), ("sadar", 1, "glow", "raka"), ("Ucapkan", 2, "glow", "raka")]],
  "moods": [{"at": W(w, n), "look": l} for w, n, l in [("Bayangkan", 1, "warm"), ("benda", 1, "gold"), ("Raka", 1, "warm"), ("membentak", 1, "red"), ("lupa", 1, "blue"), ("menelepon", 1, "warm"),
             ("Nanti", 1, "cold"), ("Tahun", 2, "dark"), ("Lalu", 2, "cold"), ("Bukan", 1, "dark"), ("Raka", 3, "blue"), ("Dia", 7, "blue"), ("sadar", 1, "dark"), ("Jadi", 2, "warm")]],
  "kicks": [{"at": W(w, n), "amp": a} for w, n, a in [("benda", 1, 1.1), ("membentak", 1, 1.5), ("satu", 1, 1.1), ("satu", 2, 1.1), ("satu", 3, 1.1), ("berbunyi", 1, 1.3), ("Bukan", 1, 1.4), ("Penuh", 2, 1.2)]],
  "sound": [],
}
json.dump(film, open("film.json", "w"), ensure_ascii=False, indent=1)
print("ok", len(takes), "takes", len(acts), "acts")
