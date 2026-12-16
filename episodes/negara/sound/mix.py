# Mix "Negara": voice + a playful pizzicato bed (until "Tapi") + wind on the farm + tension (drum roll, riser, cymbal swell) into the
# hit on "Pajak", the playful bed back for the joke ending, SFX on every action -> mix.wav (-16 LUFS).
import subprocess, json
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1, d=0.0): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"] + d
F = json.load(open("../film.json")); lens = [b for b in F["fly"] if b["kind"] == "lens"][0]["at"] / 30
cues = [  # (file, seconds, gain dB)
  ("slam_title.wav", 0.02, -5), ("hit_drop.wav", 0.12, -6), ("whoosh_airy.wav", 0.1, -10), ("coins_floor.wav", 0.5, -9), ("tick_metal.wav", 0.8, -12), ("cloth_flag.wav", 0.4, -12),
  ("whoosh_stick.wav", t("kesal") - .2, -12), ("cloth_flag.wav", t("negara"), -14),
  ("typewriter_key.wav", t("Lalu", 2), -12), ("typewriter_key.wav", t("Lalu", 2, .25), -13), ("typewriter_key.wav", t("Lalu", 2, .5), -12), ("page_turn.wav", t("aturan"), -10),
  ("hit_wood.wav", t("busuk"), -9), ("whoosh_airy.wav", t("busuk"), -14),
  ("hit_wood.wav", t("protes"), -8), ("slam_title.wav", t("Ditolak"), -5), ("hit_wood.wav", t("Ditolak", 1, .05), -6), ("paper_rip.wav", t("Ditolak", 1, .1), -11), ("page_turn.wav", t("Ditolak", 1, .4), -11), ("page_turn.wav", t("Ditolak", 1, .9), -12),
  ("hit_drop.wav", t("keluar"), -6), ("page_turn.wav", t("keluar", 1, .3), -11), ("cloth_flag.wav", t("Provinsi"), -10),
  ("timpani_hit.wav", t("Pangeran"), -9), ("sparkle_burst.wav", t("Pangeran", 1, .1), -10),
  ("cloth_flag.wav", t("bendera"), -12), ("tick_metal.wav", t("perangko"), -12), ("coins_floor.wav", t("koin"), -8), ("tick_metal.wav", t("koin", 1, .4), -12), ("page_turn.wav", t("paspor"), -11),
  ("step_pebbles.wav", t("Turis"), -12), ("crowd_cheer.wav", t("Turis", 1, .3), -20), ("hit_wood.wav", t("dicap"), -6), ("sparkle_burst.wav", t("dicap", 1, .1), -13),
  ("explosion_near.wav", t("perang"), -7), ("boom_heavy.wav", t("perang", 1, .05), -9), ("whoosh_airy.wav", t("menghentikannya"), -12),
  ("gong_hit.wav", t("Sang"), -16),
  ("step_pebbles.wav", t("Tapi"), -13), ("step_pebbles.wav", t("Tapi", 1, 1.2), -13),
  ("bass_drum_orchestral.wav", t("Pajak"), -5), ("cash_register_open.wav", t("Pajak", 1, .15), -10), ("page_turn.wav", t("Pajak", 1, .5), -12), ("page_turn.wav", t("Pajak", 1, 1.1), -13),
  ("hit_drop.wav", t("bubar"), -7), ("cloth_flag.wav", t("bubar", 1, .1), -12), ("hit_wood.wav", t("dijual"), -7), ("coins_floor.wav", t("utang"), -9), ("cash_register_open.wav", t("pajak", 2), -10),
  # the surprise: the bill flies at the lens and slaps on it
  ("whoosh_stick.wav", lens - .05, -8), ("slam_title.wav", lens + .5, -4), ("hit_drop.wav", lens + .52, -6),
  # tension toward the end
  ("roll_drum.wav", t("Pajak") - 6.0, -12), ("riser_shepard.wav", t("Pajak") - 3.7, -11), ("swell_cymbal.wav", t("Setahun") - .5, -18), ("riser_air.wav", lens - 2.4, -12)]
bed_end = t("Tapi") + .4; bed2 = t("utang") - .5; wind0, wind1 = t("Australia") - .5, t("Lalu", 2) - .2; END = F_end = W[-1]["e"] + 3.2
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-stream_loop", "-1", "-i", "bed_playful.wav", "-stream_loop", "-1", "-i", "bed_playful.wav", "-stream_loop", "-1", "-i", "wind_open.wav"] + sum([["-i", f] for f, _, _ in cues], [])
fl = ["[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur=3.2[v]",
      f"[1:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{bed_end:.2f},volume=-17dB,afade=t=in:d=0.4,afade=t=out:st={bed_end - 1.0:.2f}:d=1.0[m]",
      f"[2:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{END - bed2:.2f},volume=-16dB,afade=t=in:d=0.6,afade=t=out:st={END - bed2 - 1.2:.2f}:d=1.2,adelay={int(bed2 * 1000)}[m2]",
      f"[3:a]aformat=sample_rates=44100:channel_layouts=mono,atrim=0:{wind1 - wind0:.2f},volume=-24dB,afade=t=in:d=1,afade=t=out:st={wind1 - wind0 - 1:.2f}:d=1,adelay={int(wind0 * 1000)}[w]"]
for i, (f, s, g) in enumerate(cues):
    fl.append(f"[{i + 4}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(max(0, s) * 1000)}[c{i}]")
fl.append("[v][m][m2][w]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 4}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues")
