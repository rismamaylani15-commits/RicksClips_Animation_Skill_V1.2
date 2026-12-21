# Laporan uji pelacakan pose dari video manusia asli (2026-12-21)

**Status: belum lulus penuh.** Jalan kaki sudah lulus dari pelacakan sampai diputar di Rigby2D. 8 gerakan lain belum diuji karena belum ada video manusia yang boleh dipakai.

## 1. Audit repo
| Repo | Lisensi | Temuan |
|---|---|---|
| google-ai-edge/mediapipe | Apache-2.0 | Resmi. Dipakai lewat pip `mediapipe` 1.5.0, Tasks API (`PoseLandmarker`, `HandLandmarker`). API lama `mp.solutions` sudah tidak ada di versi ini. |
| google-ai-edge/mediapipe-samples | Apache-2.0 | Resmi. `examples/pose_landmarker/python/pose_landmarker.py` dan `hand_landmarker` jadi acuan pemanggilan. Contohnya memakai model heavy. |
| opencv/opencv | Apache-2.0 | Resmi. Dipakai lewat pip `opencv-python-headless` untuk baca video dan gambar kerangka. |
| nihalanas/gait-analysis | MIT | Bukan resmi MediaPipe. `test_videos`: gait_video4 (treadmill, badan utuh, 640x360, 25 fps, 33 s) **dipakai**. gait_video11-14 kakinya tertutup robot exoskeleton, **tidak dipakai**. |
| anish-xyz/mediapipe-animation | **tidak ada berkas LICENSE** | Bukan resmi. 2 skrip kecil (114 baris) dengan API lama `mp.solutions` yang tidak jalan di mediapipe 1.5. Hanya dibaca sebagai acuan, kodenya tidak disalin. |

Sumber video lain: Wikimedia Commons dan Mixkit diblokir jaringan di sini. Data OpenCap (Stanford, Apache-2.0, ada video jongkok, duduk-berdiri, lompat) besarnya 19 GB dan lewat halaman persetujuan, jadi tidak diambil.

## 2. Hasil pelacakan: jalan (gait_video4), CPU 4 inti, tanpa GPU
| Ukuran | Hasil |
|---|---|
| Bingkai | 836, semuanya ada pose (0 % hilang) |
| Kecepatan CPU, model heavy | 55 ms per bingkai = **18,2 fps**; seluruh proses termasuk tangan 14,7 fps |
| Tangan (Hand Landmarker) | 11,7 ms per bingkai, tapi tangan hanya terdeteksi di 38 dari 836 bingkai (tangan kecil, tampak samping) |
| Timestamp | naik terus, jarak 40 ms; satu bingkai 36 ms (dari wadah video) |
| Titik tubuh tak terlihat | 13 %: lengan kiri tertutup badan (tampak samping) 100 %, lutut kiri 11 %. Posisinya tetap ditaksir MediaPipe |
| Getar (jitter) | mentah 1,26 px (0,44 % tinggi badan) -> setelah penghalus 0,36 px (0,13 %) |
| Tukar kiri-kanan | 3 bingkai kaki tertukar, diperbaiki otomatis |
| Kontak kaki | kiri 62 %, kanan 63 % bingkai menapak (wajar untuk jalan) |

Penghalus: One Euro maju-mundur (adaptif, tanpa jeda), celah sampai 0,5 s diisi.

## 3. Retarget ke Rigby2D (rig bajak laut dari gerak-sinematik)
Rantai: titik -> `cleanTrack` -> `footContacts` -> `solveMotion` (sudut tulang, skala ke proporsi rig 0,648, IK dua tulang untuk kaki menapak, gerak akar) -> pengurangan kunci -> diputar `AnimationState` Rigby2D dengan crossfade 0,4 s dari pose berdiri -> dilangkahkan memakai timestamp video.
Treadmill: kecepatan sabuk (137 px/s) dikurangi, jadi tokoh berjalan maju di tanah.

Dua masalah ditemukan di `core/mocap.js` Rigby2D dan diperbaiki di salinan uji (`tools/patch_rigby2d_mocap.py`, repo Rigby2D tidak diubah):
1. Pinggul melompat naik 14,6 px saat kaki belakang lepas dari tanah -> sekarang naik pelan. Lompatan terbesar jadi 4,4 px.
2. Lutut tersentak setiap langkah karena pin kaki hidup/mati dalam 1 bingkai -> sekarang pin memudar dalam 0,2 s. Percepatan sendi p99 turun dari 18,5 ke 6,6 px/bingkai².

| QC Rigby2D | Hasil |
|---|---|
| Diputar ulang dari JSON tersimpan | 27 tulang, 1002 bingkai, 0 NaN, 0 peringatan |
| Kaki menapak bergeser | rata-rata 1,4-1,7 mm, p95 4-5 mm, terburuk 55 mm (sekali, kaki kiri di detik 1,2) |
| Panjang tulang | 0 % berubah |
| Sinkron waktu | selisih terbesar 4 ms |
| Sentakan | lutut dan jari kaki rig masih sekitar 3x lebih kasar dari video. 237 sentakan di atas ambang (1,7 % sendi-bingkai) |

## 4. QC terhadap syarat
| Syarat | Status |
|---|---|
| Video manusia asli diproses | lulus (jalan saja) |
| Kerangka mengikuti tubuh | lulus untuk jalan (dicek per bingkai di skeleton.mp4) |
| Stabil di gerak lambat dan cepat | **belum**: hanya gerak lambat (jalan) yang diuji |
| Kaki tidak meluncur berlebihan | lulus untuk p95 (≤ 5 mm), satu kejadian 55 mm |
| Timestamp konsisten | lulus |
| Bisa diputar di Rigby2D | lulus |
| 8 gerakan lain | **belum diuji**: tidak ada video |
| Pegang benda dan alat (jari) | **belum diuji**: tangan hanya terlihat di 4,5 % bingkai video jalan |

## 5. Yang dibutuhkan untuk lanjut
Rekaman sendiri, satu klip per gerakan, 5-15 detik, kepala sampai kaki masuk frame, kamera diam di tripod, terang, 1080p: lari, lompat dan mendarat, membungkuk, duduk lalu berdiri, memutar badan, angkat tangan, ambil benda, pakai alat. Untuk tes jari: satu klip tambahan yang lebih dekat ke tangan.
Tiap klip dijalankan dengan `sh jalankan.sh klip.mp4 out/nama`.
