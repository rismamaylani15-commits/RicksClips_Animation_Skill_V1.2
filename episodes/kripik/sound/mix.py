# Mix "Kripik Kentang": voice + music_kripik.wav (music.py) + kitchen and dining-room SFX on every action -> mix.wav (-16 LUFS).
import subprocess, json
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1, d=0.0): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"] + d
F = json.load(open("../film.json"))
def at_s(a): return a / 30 if isinstance(a, int) else t(a[0], a[1] if len(a) > 1 else 1, (a[2] if len(a) > 2 else 0) / 30)
whips = sorted({round(at_s(s["at"]) - .3, 2) for tk in F["takes"] for s in tk["stations"] if s.get("whip")})
cuts = [round(at_s(tk["stations"][0]["at"]) - .25, 2) for tk in F["takes"][1:]]
lens = [b for b in F.get("fly", []) if b["kind"] == "lens"][0]["at"] / 30
cues = [  # (file, seconds, gain dB)
  ("slam_title.wav", .05, -7), ("salt.wav", .1, -10), ("pot_clang.wav", .2, -11), ("crunch.wav", .35, -8), ("crunch.wav", .6, -9), ("gasp_breath.wav", .3, -12),
  ("pot_clang.wav", t("kesal"), -10), ("whoosh_plank.wav", t("Saratoga"), -12), ("glass_cheers.wav", t("mewah"), -16), ("knife_slice.wav", t("koki", 2), -11), ("fry.wav", t("sibuk"), -14),
  ("step_tile.wav", t("Lalu"), -12), ("step_tile.wav", t("Lalu", 1, .45), -12), ("plate_ceramic.wav", t("dikembalikan"), -9), ("knock_table.wav", t("mengeluh"), -9), ("hit_drop.wav", t("tebal"), -11),
  ("knife_slice.wav", t("mengiris"), -10), ("knife_slice.wav", t("mengiris", 1, .35), -10), ("knife_slice.wav", t("tipis"), -10), ("plate_ceramic.wav", t("dikembalikan", 2), -9), ("knock_table.wav", t("masih"), -9),
  ("bass_drum_orchestral.wav", t("kesabaran"), -7), ("pot_clang.wav", t("kesabaran", 1, .1), -9), ("gasp_breath.wav", t("habis"), -13),
  ("knife_slice.wav", t("mengiris", 2), -9), ("knife_slice.wav", t("mengiris", 2, .2), -9), ("knife_slice.wav", t("kentang", 2), -9), ("knife_slice.wav", t("setipis"), -9), ("sparkle_burst.wav", t("kertas"), -14),
  ("fry.wav", t("menggorengnya"), -10), ("water_sizzle.wav", t("keras"), -12), ("salt.wav", t("garam"), -8), ("salt.wav", t("banyak"), -10), ("knock_table.wav", t("garpu"), -10), ("plate_ceramic.wav", t("menusuknya"), -12), ("knife_slice.wav", t("sedang"), -11), ("knife_slice.wav", t("sedang", 1, .3), -11), ("step_tile.wav", t("sepiring"), -13), ("sparkle_burst.wav", t("menu"), -14), ("crowd_cheer.wav", t("restoran", 1, -.1), -22), ("laugh_person.wav", t("pikirnya"), -14),
  ("step_tile.wav", t("dikirim"), -12), ("step_tile.wav", t("dikirim", 1, .45), -12), ("rise_tension.wav", t("kosong") - 3.0, -14), ("plate_ceramic.wav", t("kosong"), -7), ("gasp_breath.wav", t("kosong", 1, .1), -8),
  ("crunch.wav", t("tambah"), -8), ("crunch.wav", t("tambah", 1, .25), -9), ("crowd_cheer.wav", t("Hidangan"), -18), ("crunch.wav", t("chips"), -8), ("sparkle_burst.wav", t("chips"), -14), ("crunch.wav", t("keripik"), -8),
  ("hit_drop.wav", t("masalah"), -8), ("whoosh_airy.wav", t("puluhan"), -12), ("book_open.wav", t("buku"), -11), ("quill_write.wav", t("menulis"), -12), ("page_turn.wav", t("resep"), -10), ("fry.wav", t("digoreng"), -16),
  ("hit_drop.wav", t("menemukan"), -11), ("rise_tension.wav", t("terkenal") - 4.0, -12), ("bass_drum_orchestral.wav", t("terkenal"), -6), ("braam_brass.wav", t("terkenal"), -10), ("crowd_cheer.wav", t("terkenal", 1, .2), -16),
  ("whoosh_plank.wav", lens - .05, -9), ("slam_title.wav", lens + .7, -6), ("hit_drop.wav", lens + .72, -8)] + [("woosh_whip.wav", s - .1, -19) for s in sorted(set(whips) - set(cuts))] + [("woosh_scene.wav", s - .3, -14) for s in cuts]   # scene changes: the wind woosh peaking on the cut (CB 2026-12-18)
# sounds that follow the hands (CB 2026-12-18): a knife tap on every chop stroke, a crunch on every bite
for k in F.get("held3d", []):
    if k["obj"] == "knife":
        for w in k["tip_at"][::2]: cues.append(("knock_table.wav", w["f0"] / 30 + .05, -17))
for f0, f1 in [(t("minta"), t("Sekarang") - .3), (t("Sekarang") - .27, t("Tapi", 2) - .1)]:
    x = f0 + .72
    while x < f1: cues.append(("crunch.wav", x, -11)); x += 1.6
END = at_s(F["end"])
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-i", "music_kripik.wav"] + sum([["-i", f] for f, _, _ in cues], [])
pad = END - W[-1]["e"] + .2
fl = [f"[0:a]aformat=sample_rates=44100:channel_layouts=mono,apad=pad_dur={pad:.2f}[v]", "[1:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-14dB[m]"]
for i, (f, s0, g) in enumerate(cues): fl.append(f"[{i + 2}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(max(0, s0) * 1000)}[c{i}]")
fl.append("[v][m]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 2}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav", len(cues), "cues, end", round(END, 2))
