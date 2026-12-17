# Mix "Pala": voice + the island music made by music.py (groove, tension into "New York", the sting) + waves on Run + the city at the end,
# SFX on every action (ship horns, cannons, gasps on the shocks, coins, flags) and a whoosh only on cuts and whip pans -> mix.wav (-16 LUFS).
import subprocess, json
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1, d=0.0): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"] + d
F = json.load(open("../film.json")); lens = [b for b in F["fly"] if b["kind"] == "lens"][0]["at"] / 30
def at_s(a): return a / 30 if isinstance(a, int) else t(a[0], a[1] if len(a) > 1 else 1, (a[2] if len(a) > 2 else 0) / 30)
whips = sorted({round(at_s(s["at"]) - .3, 2) for tk in F["takes"] for s in tk["stations"] if s.get("whip")})   # only the real whip pans and the cuts get a whoosh
cuts = [round(at_s(tk["stations"][0]["at"]) - .25, 2) for tk in F["takes"][1:]]
cues = [  # (file, seconds, gain dB)  2026-12-17: fewer whooshes, real waves, ship horns, gasps on the shocks, the city at the end
  ("slam_title.wav", 0.05, -6), ("hit_wood.wav", 0.1, -7), ("coins_floor.wav", 0.2, -8), ("tick_metal.wav", 0.6, -12), ("gasp_breath.wav", 0.15, -10),
  ("coin_bright.wav", t("untung"), -12), ("coins_floor.wav", t("emas"), -9), ("gasp_breath.wav", t("mahal"), -10),
  ("ship_horn_blast.wav", t("Kepulauan"), -16), ("timpani_hit.wav", t("Banda"), -12), ("ship_creak.wav", t("Belanda"), -14),
  ("whoosh_cloth.wav", t("Run"), -12), ("cannon_shot.wav", t("mengepung", 1, .1), -7), ("boom_heavy.wav", t("mengepung", 1, .15), -12), ("cannon_shot.wav", t("bertahun-tahun"), -9),
  ("ship_horn_blast.wav", t("bertahun-tahun", 1, .6), -18), ("hit_wood.wav", t("mati-matian"), -9), ("swell_gong.wav", t("tewas") - .6, -14), ("bass_drum_orchestral.wav", t("tewas"), -10),
  ("step_pebbles.wav", t("dunia", 2), -14), ("step_pebbles.wav", t("dunia", 2, 1.1), -14), ("step_pebbles.wav", t("Namanya"), -14),
  ("slam_title.wav", t("merebutnya"), -6), ("whoosh_cloth.wav", t("merebutnya", 1, .05), -9), ("gasp_breath.wav", t("merebutnya", 1, .1), -9), ("page_turn.wav", t("merebutnya", 1, .5), -12),
  ("quill_write.wav", t("membuat"), -11), ("page_turn.wav", t("kesepakatan"), -11), ("hit_wood.wav", t("Run", 3), -10), ("hit_wood.wav", t("Manhattan", 2), -10),
  ("crowd_cheer.wav", t("menang"), -19), ("coin_bright.wav", t("menang"), -10), ("coins_floor.wav", t("menang", 1, .1), -9),
  ("whoosh_cloth.wav", t("Tapi"), -12), ("whoosh_airy.wav", t("ditanam"), -14), ("hit_drop.wav", t("jatuh"), -7), ("coins_floor.wav", t("jatuh", 1, .1), -10), ("gasp_breath.wav", t("jatuh", 1, .05), -9),
  ("rise_tension.wav", t("New", 2) - 4.3, -13), ("car_horn_honk.wav", t("Sekarang", 1, .2), -16),
  ("bass_drum_orchestral.wav", t("New", 2), -5), ("braam_brass.wav", t("New", 2), -9), ("gasp_breath.wav", t("New", 2, .1), -8),
  # the surprise: the card flies at the lens and slaps on it
  ("whoosh_stick.wav", lens - .05, -9), ("slam_title.wav", lens + .5, -5), ("hit_drop.wav", lens + .52, -7)] + [("whoosh_airy.wav", s, -18) for s in sorted(set(whips) - set(cuts))]   # scene changes are silent (CB 2026-12-18)
END = F["end"] if isinstance(F["end"], int) else at_s(F["end"])
sea = [(0, t("Sementara") - .2), (t("Tapi") - .2, t("Dan", 4) - .2)]; city0 = t("Dan", 4) - .2
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-i", "music_pala.wav",
        "-stream_loop", "-1", "-i", "waves_sand.wav", "-stream_loop", "-1", "-i", "waves_sand.wav", "-stream_loop", "-1", "-i", "city_street.wav"] + sum([["-i", f] for f, _, _ in cues], [])
pad = END - W[-1]["e"] + .2
fl = [f"[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur={pad:.2f}[v]",
      "[1:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-15dB[m]"]
for i, (a, b) in enumerate(sea):
    fl.append(f"[{2 + i}:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{b - a:.2f},volume=-17dB,afade=t=in:d=0.6,afade=t=out:st={b - a - .8:.2f}:d=0.8,adelay={int(a * 1000)}[s{i}]")
fl.append(f"[4:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{END - city0:.2f},volume=-18dB,afade=t=in:d=0.5,adelay={int(city0 * 1000)}[cty]")
for i, (f, s0, g) in enumerate(cues):
    fl.append(f"[{i + 5}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(max(0, s0) * 1000)}[c{i}]")
fl.append("[v][m][s0][s1][cty]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 5}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues,", len(whips), "whips, end", round(END, 2))
