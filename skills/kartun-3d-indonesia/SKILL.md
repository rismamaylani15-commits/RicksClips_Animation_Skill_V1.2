---
name: kartun-3d-indonesia
description: Membuat video Shorts/Reels/TikTok cerita kartun berbahasa INDONESIA bergaya Ricks Clips, sampai MP4 jadi. Tokoh kartun stikman kepala bulat bertinta (150 tokoh siap pakai) berakting di dunia 3D three.js yang padat detail, kamera mengalir, narasi suara Indonesia, subtitle per kata, musik dan efek suara, 9:16, 55-70 detik. Kisah nyata yang terdengar mustahil ("dia menggali terowongan... ke brankas bank"), diceritakan seperti ke teman, dengan pengungkapan "Soalnya..." di akhir. Gunakan setiap kali user ingin video kartun cerita/sejarah/fakta unik dalam Bahasa Indonesia, "video seperti Ricks Clips tapi bahasa Indonesia", "kartun 3D cerita", "kisah unik animasi", narasi Indonesia untuk animasi kartun, atau melampirkan video contoh bergaya ini dan minta versi Indonesia, meskipun nama skill ini tidak disebut.
---

# Kartun 3D cerita, Bahasa Indonesia (jalur ringkas)

Hasil: satu MP4 9:16 (1080x1920, 30 fps, H.264 + AAC) berdurasi 55-70 detik. Isinya tokoh kartun 2D bertinta dari kit, berdiri di set 3D, dengan kamera yang bergerak dari kata ke kata. Narasi, subtitle, musik dan efek suara semuanya berbahasa/berasa Indonesia.

Bicara ke user dalam Bahasa Indonesia, kalimat pendek. Jangan bertanya kalau jawabannya bisa ditebak dengan wajar. Kerjakan sampai MP4 jadi, lalu laporkan.

## Hubungan dengan kit
Skill ini memakai ulang kit RicksClips (`KIT` = folder yang berisi `templates/threejs_film/`; biasanya dua tingkat di atas folder skill ini, atau env `RICKS_KIT`). Pembuat gambar, pengecek rencana dan tokoh semuanya milik kit. Skill ini hanya menambah tiga hal:
1. Naskah Indonesia (`references/pola_naskah.md`).
2. Suara Indonesia dan waktu kata (`scripts/suara_id.py`).
3. Musik tema + efek suara dan latar dari **earshot** (`scripts/musik_sfx.py`; github.com/Leonxlnx/earshot).

Tokoh digerakkan **Rigby2D** (inti runtime-nya ada di `templates/rigby2d_core`; editornya github.com/jaisurya-dev-art/rigby2d): setiap pose, wajah, kedip dan bentuk mulut adalah animasi di rig `.rigby` tokoh itu.

Pakai skill `cartoon-3d-short` (pipeline penuh dengan gerbang persetujuan, kru agen, Blender) hanya kalau user memintanya. Skill ini satu sesi, tanpa gerbang.

## Langkah 0: siapkan (sekali per mesin)
```bash
KIT=/path/ke/RicksClips_Animation_Skill_V1.2
pip install -q piper-tts faster-whisper scipy        # suara offline + waktu kata + musik
pip install -q "earshot @ git+https://github.com/Leonxlnx/earshot"   # efek suara dari kode, CPU, tanpa model (nama earshot di PyPI milik proyek lain)
export NODE_PATH=$(npm root -g)                      # playwright global (sudah ada di sesi cloud)
EP=$KIT/episodes/<slug-cerita>; mkdir -p $EP/voice $EP/sets
```
Model suara Piper Indonesia (`id_ID-news_tts-medium`, ±60 MB, dari huggingface) diunduh otomatis saat pertama dipakai.

## Langkah 1: naskah
Baca `references/pola_naskah.md` dan ikuti kerangka 6 bagiannya. Kalau user sudah memberi naskah, pakai apa adanya; perbaiki hanya angka yang ditulis digit. Kalau user hanya memberi topik, tulis naskahnya sendiri dan langsung lanjut.

Simpan ke `$EP/naskah.txt`, satu kalimat per baris. Tag suasana boleh di `[kurung siku]`. Target 150-175 kata.

## Langkah 2: suara + waktu kata
```bash
python $KIT/skills/kartun-3d-indonesia/scripts/suara_id.py $EP/naskah.txt $EP/voice            # Piper offline
python $KIT/skills/kartun-3d-indonesia/scripts/suara_id.py $EP/naskah.txt $EP/voice --audio vo.mp3   # VO dari user
```
Hasilnya `voice.wav`, `words.json` dan `voice_stats.json`.
- `words.json` memakai ejaan naskah, sehingga subtitle selalu sama dengan naskah.
- Kalau `kata_cocok_whisper` < 0.7, VO tidak sama dengan naskah. Samakan dulu naskahnya.
- Kalau durasi > 72 s, pendekkan naskah. Jangan mempercepat suara di atas `--speed 0.85`.

VO dari user selalu menang atas Piper. Suara ElevenLabs/Fish Audio memakai kredit user, jadi pakai hanya kalau user memintanya; simpan filenya, lalu jalankan baris `--audio`.

## Langkah 3: rencana film (`$EP/film.json`)
Salin struktur dari `$KIT/templates/film_example/film.json`. Contoh itu bisa dijalankan dan lolos semua pengecekan, jadi bacalah dulu. Ubah isinya untuk cerita ini:
- **Kunci wajib**:
  - `"fps": 30`, `"size": [1080, 1920]`, `"kit3d": true`, `"words": "voice/words.json"`.
  - `"camera": {"v2": true}`, `"camsafe": true`, `"tween": {"ones": true, "face_frames": 0}`.
  - `"title"` dan `"camera_idea"` (satu ide kamera untuk seluruh film, dengan `why` dan `signature`).
- **Jangkar kata**: setiap waktu ditulis `["kata", n]`, artinya kemunculan ke-n dari kata itu (huruf kecil, tanpa tanda baca). Contoh: `["cermin", 1]`. Tambahkan angka ketiga untuk geser bingkai: `["cermin", 1, -4]` = 4 frame sebelum kata.
- **`cast`**: 2-4 tokoh dari kit, `"puppet": "cast:<nama>"`, dengan `height` dalam meter.
  - Nama tokoh ada di `templates/vector2d_characters/code/sheets/sheetNN.mjs`, mis. `police`, `burglar`, `cowboy`, `farmer`, `business`, `judge`, `chef`.
  - Bentuk umum juga boleh: `"form:kid"`, `"form:lady"`, `"form:elder"`.
  - Pilih kostum yang langsung menunjukkan peran (penjaga = `police`, tahanan = `burglar`).
- **`places`**: 1-3 tempat. Tiap tempat punya `set` (modul di `$EP/sets/`), `light` (`morning`/`day`/`dusk`/`night`/`interior`) dan `backdrop`.
- **`props`**: benda kunci cerita, dengan `pos` atau `held_by`. Benda yang dipegang tokoh muncul tepat di kata yang menyebutnya.
- **`sentences`**: satu entri per kalimat naskah, berisi `text`, `words: [i0, i1]` (indeks kata di words.json), `subject` dan `nouns` (kata benda → yang ditampilkan).
- **`takes` → `stations`**: rencana kamera.
  - Pasang satu stasiun per 2-4 detik. Stasiun kata kunci diberi `word`, `lead` 3-6 dan `hold` 0.4-0.8, supaya kamera diam tepat di kata itu.
  - `framing`: `W` (seluruh badan, pakai paling sering), `M` (lutut ke atas) atau `C` (dekat; hanya untuk ejekan dan puncak).
  - `lens` 24. Stasiun terakhir boleh `"loop": true`.
  - Pindah tempat = take baru.
- **`acts`**: pose dan wajah berganti setiap 2-3 detik pada tokoh yang tampak.
  - Pose ada di `POSES`, `templates/threejs_film/poses.mjs` (`point_out`, `hands_hips`, `shrug`, `cheer`, `crouch`, `sit_chair`, `hold_out`, `walk0`, ...).
  - Wajah ada di `FACES`, `char2d.mjs` (`smug`, `laugh`, `shocked`, `angry`, `nervousSmile`, `skeptical`, `proud`, ...).
  - Setiap act memberi `look` (nama tokoh, titik dunia, atau `"cam"`).
  - Ejekan = tokoh pengejek menghadap kamera dengan wajah `laugh`/`smug`, pada kata pertama kutipannya.
  - **Mulut bergerak (lip-sync Rigby2D)**: act ejekan diberi `"say": [i0, i1]` (indeks kata pertama dan terakhir kutipan di words.json). Pengecek rencana lalu menulis bentuk mulut per 2 frame dari ejaan kata; ejaan Indonesia yang fonetis cocok dengan aturan huruf ini. Narasi tidak menggerakkan mulut siapa pun: narator tidak tampak, seperti di video contoh.
- **`fx`, `kicks`, `moods`, `sound`**:
  - `fx`: 1-2 per 10 detik, pada kata aksi.
  - `kicks`: guncangan kamera, hanya pada pukulan atau tabrakan.
  - `moods`: perubahan warna pada kata emosi.
  - `sound`: satu event per aksi dan per efek. earshot membuat bunyinya dari `"desc"` (bahasa Inggris, mis. `"desc": "coins pouring onto a table"`) atau dari nama event (`coin_drop` → "coin drop"). Kalau `sound/cues.md` menulis "the pick is a guess", pilih salah satu id yang ditawarkannya dengan `"sound_id": "coin/flip"`, lalu jalankan musik_sfx.py lagi.

## Langkah 4: set 3D (`$EP/sets/<tempat>.js`)
Tulis satu modul per tempat dengan pola `$KIT/templates/threejs_film/sets/platform.js`:
- `export function build(THREE, scene, film, ctx)`. Koordinat dalam meter, Z ke atas. Gunakan `ctx.B2T`, `ctx.toon(warna)` dan `ctx.relief(jenis, warna)` untuk lantai, dinding dan atap bertekstur.
- Isi set dengan `ctx.dress.scatter / wall / prop` (38 jenis benda di `dress3d.mjs`). Gerbang dressing butuh ≥ 60 benda dari ≥ 15 jenis per tempat; render gagal kalau kurang.
  Set kosong adalah kesalahan paling umum. Di video contoh, latar selalu penuh: papan tulis, kursi, poster, lampu, kerumunan, bukit.
- Benda pahlawan cerita (cermin, sekop, brankas, papan taruhan) dibuat detail dari beberapa bagian, bukan satu kotak.
- Benda yang ada di naskah diberi `anchors`. `update(f, t)` menggerakkan sesuatu, supaya set tidak pernah beku.
- Jauhkan dressing dari posisi tokoh dan jalur kamera (`avoid`).

## Langkah 5: periksa rencana
```bash
cd $EP && python $KIT/tools/film_plan.py check film.json
```
Ulangi sampai `0 FAIL`. WARN boleh tersisa kalau ada alasannya. Pesan gagal yang umum:
- Kata jangkar tidak ketemu: cek ejaan dan huruf kecil.
- Kamera belum diam di kata: tambah `lead` atau buang satu stasiun.
- Benda tidak tampak di katanya: tambahkan ke `shows` stasiun itu.

## Langkah 6: lihat dulu, baru render penuh
```bash
node $KIT/templates/threejs_film/render.mjs film.json --frames 0,<f_kail>,<f_ejekan>,<f_puncak>,<f_soalnya> --scale 0.5
```
Baca gambar `out/stills/*.png`. Cek hal-hal ini:
- tokoh utuh dan tidak terpotong tepi;
- wajah tidak tertutup subtitle;
- latar penuh;
- benda kunci tampak;
- cahaya sesuai suasana.

Perbaiki dulu sebelum render penuh. Render penuh mahal: ±1 detik per frame, jadi film 60 detik butuh ±30 menit.

## Langkah 7: render + bunyi + gabung
```bash
node $KIT/templates/threejs_film/render.mjs film.json --animatic --scale 1      # out/animatic.mp4 (jalankan di background)
python $KIT/skills/kartun-3d-indonesia/scripts/musik_sfx.py $EP --balik <detik kata "Soalnya"> --ambience "<suasana tempat utama, Inggris>"
ffmpeg -y -i out/animatic.mp4 -i sound/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $EP/<slug>_final.mp4
```
Musik dan SFX bisa dikerjakan selagi render berjalan.

Baca `sound/cues.md`: setiap bunyi tercatat dengan pilihan earshot. Ganti event yang ditandai "guess" atau "not understood" (lihat langkah 3), lalu jalankan lagi; bunyi lama disimpan di `sound/takes/`.

Contoh `--ambience`: "busy cafe", "city street", "crowd murmur", "night crickets", "rain on a roof". Kalau `templates/sound_kit/sound_config.json` menunjuk ke pustaka suara yang ADA di mesin ini, alur pustaka di `SOUND_AND_MUSIC.md` boleh dipakai sebagai gantinya.

## Menyetel tokoh di editor Rigby2D (opsional)
Render menyimpan rig setiap tokoh di `$EP/rigby/<tokoh>.rigby`, berisi animasi `move/...`, `pose/...`, `face/...`, `mouth/<bentuk>` dan `blink/...`.
- Rig itu bisa dibuka di editor Rigby2D (github.com/jaisurya-dev-art/rigby2d, aplikasi desktop atau web) untuk memperhalus pose, wajah atau gerak.
- Animasi yang diubah di editor menang atas bawaan kit. Pasang `"rigby_locked": true` di film.json supaya render ulang tidak menimpanya.
- Jangan ubah paket tokoh `templates/vector2d_characters/`: paket itu terkunci.

## Langkah 8: cek akhir dan laporan
```bash
python $KIT/tools/check_film.py $EP/<slug>_final.mp4 --film film.json
ffmpeg -v error -i $EP/<slug>_final.mp4 -vf "fps=1/5,scale=180:-1,tile=6x2" -frames:v 1 $EP/lembar_kontak.png
```
Lihat lembar kontaknya sendiri. Kalau ada frame kosong, tokoh terpotong atau subtitle salah, perbaiki lalu render ulang bagian itu.

Laporan ke user, singkat, dalam Bahasa Indonesia:
- path MP4 dan durasinya;
- naskah lengkap;
- daftar tokoh dan tempat;
- mana fakta dan mana bumbu cerita;
- sumber suara (Piper offline / VO user) dan sumber bunyi (earshot / pustaka);
- rig Rigby2D tiap tokoh: `$EP/rigby/<tokoh>.rigby`.
- apa yang belum sempurna.
