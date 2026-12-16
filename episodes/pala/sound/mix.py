# Mix "Pala": voice + a playful pizzicato bed (until "Tapi") + sea waves on Run + the city at the end + tension (drum roll, riser,
# cymbal swell) into the hit on "New York", the playful bed back for the card on the lens, SFX on every action and every whip -> mix.wav (-16 LUFS).
import subprocess, json
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1, d=0.0): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"] + d
F = json.load(open("../film.json")); lens = [b for b in F["fly"] if b["kind"] == "lens"][0]["at"] / 30
def at_s(a): return a / 30 if isinstance(a, int) else t(a[0], a[1] if len(a) > 1 else 1, (a[2] if len(a) > 2 else 0) / 30)
whips = sorted({round(at_s(s["at"]) - .3, 2) for tk in F["takes"] for s in tk["stations"] if s.get("travel") == 0.5 or s.get("whip")})
cues = [  # (file, seconds, gain dB)
  ("slam_title.wav", 0.05, -5), ("hit_drop.wav", 0.1, -6), ("coins_floor.wav", 0.2, -8), ("hit_wood.wav", 0.15, -8), ("tick_metal.wav", 0.6, -12), ("whoosh_airy.wav", 0.05, -10),
  ("sparkle_burst.wav", t("untung"), -12), ("coins_floor.wav", t("emas"), -8), ("tick_metal.wav", t("emas", 1, .3), -12),
  ("timpani_hit.wav", t("Banda"), -10), ("ship_creak.wav", t("Kepulauan"), -12),
  ("cannon_shot.wav", t("mengepung", 1, .1), -6), ("boom_heavy.wav", t("mengepung", 1, .15), -10), ("cannon_shot.wav", t("bertahun-tahun"), -8), ("explosion_near.wav", t("bertahun-tahun", 1, .1), -12),
  ("hit_wood.wav", t("mati-matian"), -8), ("bass_drum_orchestral.wav", t("tewas"), -8), ("gong_hit.wav", t("tewas", 1, .1), -16),
  ("step_pebbles.wav", t("dunia", 2), -13), ("step_pebbles.wav", t("dunia", 2, 1.1), -13), ("step_pebbles.wav", t("Namanya"), -13),
  ("slam_title.wav", t("merebutnya"), -5), ("cloth_flag.wav", t("merebutnya", 1, .1), -10), ("paper_rip.wav", t("merebutnya", 1, .15), -11), ("page_turn.wav", t("merebutnya", 1, .5), -11),
  ("quill_write.wav", t("membuat"), -10), ("page_turn.wav", t("kesepakatan"), -10), ("page_turn.wav", t("kesepakatan", 1, .5), -12), ("hit_wood.wav", t("Run", 3), -9), ("hit_wood.wav", t("Manhattan", 2), -9),
  ("crowd_cheer.wav", t("menang"), -18), ("coins_floor.wav", t("menang"), -8), ("sparkle_burst.wav", t("menang", 1, .1), -11),
  ("hit_drop.wav", t("jatuh"), -6), ("coins_floor.wav", t("jatuh", 1, .1), -9), ("whoosh_airy.wav", t("ditanam"), -12),
  ("gong_hit.wav", t("Hari"), -18),
  ("bass_drum_orchestral.wav", t("New", 2), -5), ("timpani_hit.wav", t("New", 2, .05), -8), ("swell_cymbal.wav", t("York", 2) - .3, -14),
  # the surprise: the card flies at the lens and slaps on it
  ("whoosh_stick.wav", lens - .05, -8), ("slam_title.wav", lens + .5, -4), ("hit_drop.wav", lens + .52, -6),
  # tension toward the end
  ("roll_drum.wav", t("Hari") - .2, -13), ("riser_shepard.wav", t("New", 2) - 3.7, -11), ("riser_air.wav", lens - 2.0, -12)] + [("whoosh_airy.wav", s, -16) for s in whips]
bed_end = t("Tapi") + .4; bed2 = t("York", 2) + .6; END = F["end"] if isinstance(F["end"], int) else at_s(F["end"])
sea = [(0, t("Sementara") - .2), (t("Tapi") - .2, t("Dan", 4) - .2)]; city0 = t("Dan", 4) - .2
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-stream_loop", "-1", "-i", "bed_playful.wav", "-stream_loop", "-1", "-i", "bed_playful.wav",
        "-stream_loop", "-1", "-i", "sea_waves.wav", "-stream_loop", "-1", "-i", "sea_waves.wav", "-stream_loop", "-1", "-i", "city_evening.wav"] + sum([["-i", f] for f, _, _ in cues], [])
pad = END - W[-1]["e"] + .2
fl = [f"[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur={pad:.2f}[v]",
      f"[1:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{bed_end:.2f},volume=-17dB,afade=t=in:d=0.4,afade=t=out:st={bed_end - 1.0:.2f}:d=1.0[m]",
      f"[2:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{END - bed2:.2f},volume=-15dB,afade=t=in:d=0.4,afade=t=out:st={END - bed2 - 1.0:.2f}:d=1.0,adelay={int(bed2 * 1000)}[m2]"]
for i, (a, b) in enumerate(sea):
    fl.append(f"[{3 + i}:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{b - a:.2f},volume=-20dB,afade=t=in:d=0.6,afade=t=out:st={b - a - .8:.2f}:d=0.8,adelay={int(a * 1000)}[s{i}]")
fl.append(f"[5:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{END - city0:.2f},volume=-19dB,afade=t=in:d=0.5,adelay={int(city0 * 1000)}[cty]")
for i, (f, s, g) in enumerate(cues):
    fl.append(f"[{i + 6}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(max(0, s) * 1000)}[c{i}]")
fl.append("[v][m][m2][s0][s1][cty]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 6}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues,", len(whips), "whips, end", round(END, 2))
