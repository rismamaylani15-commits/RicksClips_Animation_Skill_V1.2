# Mix "Maaf": voice + warm piano bed (until the morning call) + string pad (the last room) + SFX on their words -> mix.wav (-16 LUFS).
import subprocess, json
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1, d=0.0): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"] + d
cues = [  # (file, seconds, gain dB)
  ("pencil_write.wav", t("menulis"), -10), ("paper_rip.wav", t("toples"), -12), ("tick_glass.wav", t("toples", 1, .25), -8),
  ("whoosh_stick.wav", t("Waktu") - .3, -14), ("impact_slam.wav", t("membentak"), -6),
  ("paper_rip.wav", t("satu"), -12), ("tick_glass.wav", t("satu", 1, .25), -8),
  ("paper_rip.wav", t("satu", 2), -12), ("tick_glass.wav", t("satu", 2, .25), -8),
  ("phone_ring.wav", t("menelepon") - .2, -10), ("phone_ring.wav", t("menelepon") + 1.4, -12),
  ("paper_rip.wav", t("satu", 3), -12), ("tick_glass.wav", t("satu", 3, .25), -8)]
cues += [("clock_mechanical.wav", t("Tahun", 2) + i * .5, -16) for i in range(10)]   # the years tick by
cues += [("tick_glass.wav", t(w, n), -12) for w, n in [("makin", 1), ("penuh", 1), ("menumpuk", 1), ("tutupnya", 1)]]
cues += [("phone_ring.wav", t("telepon") - .1, -6), ("phone_ring.wav", t("telepon") + 1.5, -8),
         ("door_opening.wav", t("pulang") - .3, -8), ("step_floorboard.wav", t("membawa"), -12), ("step_floorboard.wav", t("membawa", 1, .5), -12),
         ("tick_metal.wav", t("membuka"), -6), ("paper_rip.wav", t("tutupnya", 2), -14)]
# from film.json: whip moves (a whoosh each), slips dropping into the jar (a glass tick as each lands), the jar bursting open
F = json.load(open("../film.json")); fr = lambda st: st if isinstance(st, (int, float)) else int(round(t(st[0], st[1] if len(st) > 1 else 1) * 30)) + (st[2] if len(st) > 2 else 0)
cues += [("whoosh_stick.wav", fr(st["at"]) / 30 - .32, -15) for tk in F["takes"] for st in tk["stations"] if st.get("whip")]
cues += [("tick_glass.wav", (d + 12) / 30, -14) for d in F["jar"]["drops"]]
cues += [("slam_title.wav", 0.02, -6), ("page_turn.wav", 0.3, -12), ("page_turn.wav", 1.2, -13), ("paper_ball.wav", 2.2, -14)]          # the hook: the jar overflows
cues += [("paper_ball.wav", (F["jar_open"] + 12) / 30, -9), ("page_turn.wav", (F["jar_open"] + 20) / 30, -11), ("page_turn.wav", (F["jar_open"] + 40) / 30, -12)]   # slips fly out
# rising tension toward the end: a riser into "Bukan", a cymbal swell and a riser into the last word, a hit on the surprise
cues += [("riser_tone.wav", t("Bukan") - 3.5, -10), ("slam_title.wav", t("Bukan"), -7), ("swell_cymbal.wav", t("Ucapkan", 2) - 5.9, -9),
         ("riser_tone.wav", t("Ucapkan", 2) - 3.5, -9), ("slam_title.wav", t("Ucapkan", 2) + 1.33, -5)]
music_end = t("Lalu", 2) + 1.2; pad_in = t("Dia", 7); END = W[-1]["e"] + 2.4
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-stream_loop", "-1", "-i", "bed_warm.wav", "-stream_loop", "-1", "-i", "pad_strings.wav"] + sum([["-i", f] for f, _, _ in cues], [])
fl = ["[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur=2.4[v]",
      f"[1:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{music_end:.2f},volume=-17dB,afade=t=in:d=1.5,afade=t=out:st={music_end - 1.6:.2f}:d=1.6[m]",
      f"[2:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{END - pad_in:.2f},volume='pow(10,(-22+10*t/{END - pad_in:.2f})/20)':eval=frame,afade=t=in:d=2.5,afade=t=out:st={END - pad_in - 1.2:.2f}:d=1.2,adelay={int(pad_in * 1000)}[p]"]
for i, (f, s, g) in enumerate(cues):
    fl.append(f"[{i + 3}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(s * 1000)}[c{i}]")
fl.append("[v][m][p]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 3}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues")
