# Mix "Sinar X": voice + music_sinar.wav (music.py) + the tube hum while the tube is on + SFX on every action -> mix.wav (-16 LUFS).
import subprocess, json
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1, d=0.0): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"] + d
F = json.load(open("../film.json"))
def at_s(a): return a / 30 if isinstance(a, int) else t(a[0], a[1] if len(a) > 1 else 1, (a[2] if len(a) > 2 else 0) / 30)
whips = sorted({round(at_s(s["at"]) - .3, 2) for tk in F["takes"] for s in tk["stations"] if s.get("whip")})
cuts = [round(at_s(tk["stations"][0]["at"]) - .25, 2) for tk in F["takes"][1:]]
on = [k for k in F["tube_on"]]; hums = [(a / 30, b / 30) for (a, x), (b, _) in zip(on, on[1:]) if x]
cues = [  # (file, seconds, gain dB)
  ("slam_title.wav", 0.05, -7), ("camera_shutter.wav", 0.08, -8), ("gasp_breath.wav", 0.15, -9), ("gem_sparkle.wav", 0.3, -14),
  ("gasp_breath.wav", t("tulangmu"), -10), ("hit_wood.wav", t("Jerman"), -12), ("clock_mechanical.wav", t("1895"), -12),
  ("switch_industrial.wav", t("tabung") - .2, -14), ("paper_ball.wav", t("kertas"), -12),
  ("switch_electronic.wav", t("menyala") - .1, -9), ("sparkle_burst.wav", t("menyala"), -12), ("gasp_breath.wav", t("menyala", 1, .1), -9),
  ("whoosh_airy.wav", t("menembus"), -12), ("page_turn.wav", t("kertas", 2), -12), ("hit_drop.wav", t("X"), -10), ("gem_sparkle.wav", t("diketahui"), -14),
  ("clock_mechanical.wav", t("Berminggu-minggu"), -11), ("clock_mechanical.wav", t("Berminggu-minggu", 1, .5), -11), ("clock_mechanical.wav", t("Berminggu-minggu", 1, 1.0), -11),
  ("hit_wood.wav", t("Bertha"), -12), ("switch_industrial.wav", t("tangannya") + .2, -14), ("clock_mechanical.wav", t("menit"), -12),
  ("camera_shutter.wav", t("Hasilnya") - .1, -7), ("sparkle_burst.wav", t("Hasilnya"), -11), ("gem_sparkle.wav", t("cincin"), -10),
  ("rise_tension.wav", t("kematianku") - 4.3, -13), ("bass_drum_orchestral.wav", t("kematianku"), -6), ("swell_gong.wav", t("kematianku", 1, .1), -12), ("gasp_breath.wav", t("kematianku", 1, .05), -8),
  ("crowd_cheer.wav", t("heboh"), -16), ("page_turn.wav", t("heboh", 1, .1), -10), ("paper_rip.wav", t("Dokter"), -14), ("camera_shutter.wav", t("tubuh"), -10),
  ("applause_audience.wav", t("Nobel"), -12), ("braam_brass.wav", t("Nobel") - .05, -14), ("gem_sparkle.wav", t("pertama"), -13),
  ("hit_drop.wav", t("menolak"), -8), ("paper_rip.wav", t("mematenkan"), -8), ("quill_write.wav", t("Katanya"), -14),
  ("applause_audience.wav", t("semua"), -10), ("crowd_cheer.wav", t("orang"), -14), ("slam_title.wav", t("orang", 1, .35), -8)] + [("whoosh_airy.wav", s, -18) for s in sorted(set(whips) - set(cuts))]   # scene changes are silent (CB 2026-12-18)
END = at_s(F["end"])
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-i", "music_sinar.wav"] + sum([["-i", "tube_hum.wav"] for _ in hums], []) + sum([["-i", f] for f, _, _ in cues], [])
pad = END - W[-1]["e"] + .2
fl = [f"[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur={pad:.2f}[v]",
      "[1:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-14dB[m]"]
for i, (a, b) in enumerate(hums):   # the tube hums low and dark while it is on
    fl.append(f"[{2 + i}:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{b - a:.2f},volume=-22dB,afade=t=in:d=0.3,afade=t=out:st={b - a - .4:.2f}:d=0.4,adelay={int(a * 1000)}[h{i}]")
o = 2 + len(hums)
for i, (f, s0, g) in enumerate(cues):
    fl.append(f"[{i + o}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(max(0, s0) * 1000)}[c{i}]")
fl.append("[v][m]" + "".join(f"[h{i}]" for i in range(len(hums))) + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + len(hums) + 2}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues,", len(hums), "hums, end", round(END, 2))
