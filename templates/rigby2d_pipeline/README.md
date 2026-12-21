# Pipeline karakter Rigby2D + three.js (tanpa Blender)

Karakter 2D skeletal dari **Rigby2D** (runtime JS asli, tidak diubah) berjalan di dunia **three.js** 3D, dirender ke **MP4 1080x1920 (9:16), 30 FPS** lewat **FFmpeg**, dengan suara langkah kaki dari event kontak kaki.

## Menjalankan

```
npm install
npm test              # tahap 1-10 berurutan, berhenti di tahap pertama yang gagal
npm run render -- shots/mammoth_test.json out/final/video.mp4
```

- **Linux tanpa layar:** awali dengan `xvfb-run -a` (contoh: `xvfb-run -a npm test`).
- **Windows/macOS:** jalan langsung; paket `gl` (headless-gl) memakai ANGLE di kartu grafis. Butuh Node 18+ dan `ffmpeg`/`ffprobe` di PATH.
- `three` dikunci ke **0.162.0**: versi terakhir yang masih jalan di WebGL1 (yang disediakan headless-gl). Jangan dinaikkan.
- Ulang satu tahap saja: `node tests/run.mjs 7 7` (tahap terakhir, tahap pertama).

## Isi

| Berkas | Tugas (spesifikasi) |
|---|---|
| `vendor/rigby2d-core/` | Runtime Rigby2D asli (commit di `SOURCE.txt`, lisensi MIT/Apache) |
| `src/adapter.mjs` | 1. Adapter Rigby2D: baca JSON/SKEL + atlas, waktu frame deterministik, IK target kaki |
| `src/charmesh.mjs` | 2. Mesh karakter per bagian di dunia 3D, alpha, urutan gambar, grade warna |
| `src/camera.mjs` | 3-4. CharacterBoundsController + CameraFramingController (statis, tracking, sinematik) |
| `src/occlusion.mjs` | 5. DepthOcclusionController (depth buffer + urutan objek transparan) |
| `src/foot.mjs`, `src/shot.mjs` | 6. FootContactController, kaki di medan tidak rata lewat IK Rigby2D |
| `src/shadow.mjs`, `src/color.mjs` | 7. CharacterShadowController (decal) + ColorMatchController (HDRI) |
| `src/world.mjs` | 8. Medan FastNoiseLite, material Material Maker, objek GLB lewat gltfpack (meshoptimizer), cache |
| `src/qc.mjs` | 9. QC otomatis 10 pemeriksaan per frame, laporan, perbaikan, daftar render ulang |
| `src/render.mjs`, `src/audio.mjs`, `src/cli.mjs` | Render ke FFmpeg (H.264 + AAC), langkah kaki |
| `shots/*.json` | Satu berkas per shot: karakter, kamera, dunia, objek tetap (id + koordinat) |
| `tests/phase1..10.mjs` | Uji tiap tahap |

## Aset kamu sendiri

- **Karakter:** mammoth di `assets/rigby/mammoth/` adalah konten demo Rigby2D, **hanya untuk uji**, tidak boleh dipakai di video yang diunggah (lihat `DEMO-LICENSE.md`). Buat karakter sendiri di editor Rigby2D, ekspor JSON + atlas, lalu isi `character` di berkas shot: `slot` kaki, `ik` (nama bone target IK kaki, kalau rig punya), `keyParts`, `heightM`.
- **Material tanah (Material Maker):** ekspor `albedo.png`, `normal.png`, `roughness.png` ke `assets/materials/ground/`. Kalau kosong, dipakai tekstur prosedural FastNoiseLite.
- **HDRI:** ganti `world.hdri` dengan HDRI asli (.hdr, equirectangular). Yang ada sekarang buatan prosedural (siang/senja/mendung), karena Poly Haven tidak bisa diunduh dari tempat uji.
- **Objek 3D:** pohon, batu, gubuk, gerobak dibuat di kode lalu diekspor GLB dan dikompres gltfpack; hasilnya disimpan di `cache/props/` (hapus folder itu untuk membangun ulang).

## Batasan yang jujur

- **Bayangan adalah decal**, bukan bayangan volumetrik: siluet karakter diproyeksikan ke tanah searah matahari + bayangan kontak lembut di bawah kaki. Bentuknya mengikuti siluet, tapi tidak punya volume.
- Karakter adalah kartu 2D yang menghadap kamera (yaw-only). Kamera yang mengitari terlalu jauh (>~30°) akan memperlihatkan bahwa ia datar.
- Diuji di Linux dengan GL perangkat lunak. Di PC dengan kartu grafis mestinya lebih cepat, tapi belum dicoba di sana.
- QC memperbaiki sendiri: kamera terlalu dekat (karakter terpotong), kaki melayang/menembus tanah. Jenis lain (oklusi salah, halo, flicker) dilaporkan tapi tidak diperbaiki otomatis.
