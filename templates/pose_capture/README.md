# pose-manusia

Uji MediaPipe Pose (CPU) pada video manusia asli, lalu retarget ke Rigby2D. Bukan pipeline produksi.

```
pip install -r requirements.txt     # Linux tanpa layar juga butuh: apt-get install libegl1 libgles2
npm install
sh tools/get_models.sh
sh uji_gerakan.sh klip.mp4 running          # suite 8 gerakan
sh jalankan.sh videomu.mp4 out/nama --treadmill on   # uji jalan di treadmill
```

| Berkas | Isi |
|---|---|
| `tools/track.py` | Video -> 33 titik per bingkai (model heavy), perbaikan tukar kiri-kanan, penghalus adaptif, kontak kaki, tangan (opsional), video kerangka, JSON, CSV, laporan |
| `tools/retarget.mjs` | Titik -> animasi Rigby2D (`mocap.js`), diputar runtime Rigby2D, QC, video pratinjau berdampingan |
| `tools/metrics.py` | Sudut sendi (joint-angles.csv) dan ukuran khusus tiap gerakan, koreksi gerak kamera untuk lompat |
| `tools/suite_report.py` | REPORT.md per gerakan dan RINGKASAN.md |
| `uji_gerakan.sh` | Satu klip -> folder gerakan di human-motion-tests (lacak, ukur, Rigby2D, laporan) |
| `tools/play_check.mjs` | Membaca ulang rig + animasi tersimpan dan memutarnya |
| `tools/patch_rigby2d_mocap.py` | Dua perbaikan untuk `core/mocap.js` Rigby2D (sudah dipasang di `vendor/`) |
| `src/rig.mjs` | Rig bajak laut, disalin dari gerak-sinematik |
| `human-motion-tests/` | Laporan saja (REPORT.md, tracking-report.json, rigby2d-qc.json, RINGKASAN.md); video dan data lengkap di folder proyek `pose-manusia/` |
| `LAPORAN_JALAN.md` | Laporan uji jalan (gait_video4) |

Sumber video uji: gait_video4.mp4 dari github.com/nihalanas/gait-analysis (MIT, (c) 2024 Nihal Anas).
