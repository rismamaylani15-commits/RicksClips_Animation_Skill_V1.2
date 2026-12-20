# Mix "Norton": voice + music_norton.wav (music.py) + SFX on every action + keyword pops + ambience -> mix.wav (-16 LUFS). Pattern: episodes/dexter/sound/mix.py.
import subprocess, json
W = json.load(open("../voice/words.json"))
def t(i, d=0.0): return W[i]["s"] + d          # word index (voice/words.json order) -> seconds
F = json.load(open("../film.json"))
fr = lambda a: a / 30 if isinstance(a, int) else None
cuts = [tk["stations"][0]["at"] / 30 for tk in F["takes"][1:]]
lens = [b["at"] / 30 for b in F["fly"] if b["kind"] == "lens"]
cues = [  # (file, seconds, gain dB)
  # the hook: the sword up, the town plays along
  ("impact_suck", .0, -10), ("sword_draw", .0, -10), ("crowd_cheer", .25, -16), ("whoosh_cloth", .1, -16), ("hit_drop", t(2), -10), ("sword_swing", t(6, -.2), -9),
  ("laugh_crowd", t(7), -14), ("laugh_person", t(10), -14),
  # the wharf
  ("ship_horn_blast", t(12, -.2), -20), ("cloth_flag", t(13), -16), ("hit_drop", t(14), -12), ("coin_cup", t(15), -11), ("cash_register_open", t(18), -11),
  ("whoosh_cloth", t(21, .05), -14), ("coins_floor", t(21, .15), -12), ("ship_horn_blast", t(25, -.1), -14), ("ship_horn_blast", t(29), -19),
  ("hit_drop", t(31), -8), ("crowd_boo", t(31, .2), -16), ("gasp_breath", t(33), -12), ("punch_body", t(34, .3), -14),
  # the paper
  ("clock_ticktock", t(35), -16), ("page_turn", t(38), -12), ("hit_wood", t(44, .3), -18), ("page_turn", t(44, .35), -14), ("impact_suck", t(45, -.6), -14),
  ("gasp_breath", t(51, .2), -12), ("press_thunk", t(54), -10), ("laugh_person", t(56), -14),
  # the street: laughter, the serious Emperor, the sword, the decrees pinned
  ("laugh_crowd", t(57), -11), ("laugh_person", t(58), -13), ("hit_drop", t(59), -12), ("cloth_flag", t(65), -18), ("sword_draw", t(70, -.3), -10), ("sword_swing", t(70, .6), -12),
  ("paper_rip", t(72), -14), ("gasp_breath", t(76, .2), -14), ("hit_drop", t(75), -10), ("whoosh_plank", t(84, -.8), -14), ("sword_swing", t(84), -11),
  # the money
  ("whoosh_cloth", t(91), -14), ("bell_shop", t(92, -.2), -12), ("page_turn", t(95), -16), ("cash_register_open", t(96), -10), ("coin_cup", t(96, .4), -12),
  # the arrest, the anger, the release, the salute
  ("whistle_referee", t(97), -14), ("punch_body", t(101), -12), ("chain_rattle", t(101, .2), -14), ("hit_drop", t(104), -9), ("crowd_boo", t(105), -10),
  ("lock_latch", t(109), -12), ("crowd_cheer", t(110), -14), ("hit_wood", t(113, .1), -15), ("hit_wood", t(113, .55), -15), ("success_triad", t(115), -14),
  # the fall, the funeral
  ("clock_ticktock", t(119), -14), ("punch_body", t(122), -8), ("hit_drop", t(122, .1), -10), ("heart_beat", t(125), -12), ("bell_toll", t(126, .5), -10),
  ("bell_toll", t(127), -9), ("horse_trot", t(127, .3), -16), ("bell_toll", t(132), -11),
  # the bridge: the twist
  ("rise_tension", t(137, -1.0), -12), ("impact_suck", t(141, -.9), -10), ("sting_reveal", t(142), -8), ("ship_horn_blast", t(142, .6), -18),
] + [("woosh_scene", c - .42, -14) for c in cuts]   # a wind woosh peaking on every cut
for L in lens: cues += [("impact_suck", L - .9, -9), ("sting_reveal", L, -9)]
cues += [("laugh_crowd", lens[-1] + 1.0, -12), ("applause_audience", lens[-1] + .4, -15)]   # the last line lands as a joke
for b in F["fly"]:   # every dust puff and paper flurry gets its own sound
    if b["kind"] == "dust": cues.append(("slide_sweep", b["at"] / 30, -14))
    if b["kind"] in ("paper", "bill") and b["at"] > 0: cues.append(("page_turn", b["at"] / 30, -17))
for a, v in F["orders"][1:]: cues.append(("hammer_nail", a / 30 - .25, -12))   # each decree nailed to the board
for a, n in F["rice"][1:]: cues.append(("hit_wood", a / 30, -15))             # each crate of rice set down
for h in F["held3d"]:
    if h["obj"] == "knob":   # the press lever: a thunk on every pull
        for k in h["tip_at"][::2]: cues.append(("press_thunk", k["f0"] / 30 + .08, -13))
def walk(s0, dur, sound, step=.5, g=-15):
    x = s0
    while x < s0 + dur: cues.append((sound, x, g)); x += step
for a in F["acts"]:   # footsteps for every walk, as long as the walk lasts at the cast's speed
    if a.get("walk"):
        prev = [b for b in F["acts"] if b["who"] == a["who"] and "pos" in b and b["at"] < a["at"]][-1]["pos"]
        d = ((a["pos"][0] - prev[0]) ** 2 + (a["pos"][1] - prev[1]) ** 2) ** .5; v = F["cast"][a["who"]].get("walk_speed", .9)
        walk(fr(a["at"]), d / v, "step_concrete" if a["who"] != "norton" or a["at"] < 1800 else "step_gravel", .55 if "sad" in a.get("walk_pose", "") else .5)
END = F["end"] / 30
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-i", "music_norton.wav", "-i", "keyword_pops.wav", "-i", "ambience.wav"] + sum([["-i", f"kit/{f}.wav"] for f, _, _ in cues], [])
pad = END - W[-1]["e"] + .2
fl = [f"[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur={pad:.2f}[v]", "[1:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-13dB[m]",
      "[2:a]aformat=sample_rates=44100:channel_layouts=mono[p]", "[3:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-12dB[a]"]
for i, (f, s0, g) in enumerate(cues): fl.append(f"[{i + 4}:a]aformat=sample_rates=44100:channel_layouts=mono,afade=t=in:d=0.004,volume={g}dB,adelay={int(max(0, s0) * 1000)}[c{i}]")
fl.append("[v][m][p][a]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 4}:normalize=0:duration=first,highshelf=f=5500:g=-4,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.012,afade=t=out:st={END - .6:.2f}:d=0.6[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "-t", f"{END:.3f}", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues, end", round(END, 2))
