# Duduk dan berdiri

Status: **lulus sebagian**. Duduk ke berdiri terlacak dan tokoh Rigby2D ikut berdiri dengan kaki kiri tetap menapak (geser p95 1,7 mm). Gerakan berdiri ke duduk tidak ada di klip.

## Video
- Berkas: 6195571-uhd_2160_4096_25fps.mp4 (isinya 1440x2732) (674x1280 setelah diperkecil, 25.0 fps, 483 bingkai)
- Sumber: diunggah Risma; nama mirip unduhan Pexels (dugaan)
- Lisensi: belum dipastikan
- Isi: orang berdiri dari kursi roda, badan utuh

## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)
- Deteksi berhasil: 100.0 % bingkai
- Titik teramati per bagian: kepala 100.0 %, lengan 87.4 %, badan 100.0 %, kaki 83.1 %
- Tidak teramati (dibiarkan kosong, tidak dikarang): {'head': 0.0, 'arms': 12.6, 'torso': 0.0, 'legs': 16.1}
- Visibilitas rata-rata: {'head': 1.0, 'arms': 0.844, 'torso': 1.0, 'legs': 0.767}
- Getar titik tubuh: mentah 0.131 % tinggi badan -> halus 0.015 %
- Gerak cepat yang tersisa setelah dihaluskan: 65.8 %
- Getar sudut sendi (derajat RMS): {'knee_l': 0.76, 'knee_r': 1.53, 'hip_l': 1.19, 'hip_r': 1.53, 'elbow_l': 0.51, 'elbow_r': 1.86, 'shoulder_l': 0.47, 'shoulder_r': 1.09, 'spine_tilt': 0.04, 'shoulder_yaw': 0.48, 'hip_yaw': 0.21}
- Kecepatan CPU: pose 14.7 fps (68.2 ms per bingkai), tangan 26.5 ms, total 10.2 fps
- Timestamp: {'first_ms': 0, 'last_ms': 19280, 'dt_mean_ms': 40.0, 'dt_min_ms': 40, 'dt_max_ms': 40, 'non_increasing': 0, 'dt_off_by_more_than_2ms': 0}
- Tukar kiri-kanan diperbaiki: {'legs': 2, 'arms': 0}
- Tangan terdeteksi: {'frames_with_0': 0, 'frames_with_1': 102, 'frames_with_2': 381}

## Ukuran khusus gerakan
```json
{
 "method": "sitting = mean knee angle < 135 deg",
 "hip_height_leg_lengths": [
  0.7,
  1.1
 ],
 "sitting_pct": 33.3,
 "transitions": [
  {
   "stand_up_starts_s": 5.32
  },
  {
   "stand_up_starts_s": 7.88
  },
  {
   "sit_down_ends_s": 6.84
  }
 ],
 "knee_range_deg": [
  [
   108.2,
   166.6
  ],
  [
   109.2,
   167.3
  ]
 ],
 "com_estimate": "mean of hip and shoulder midpoints (rough, no body-segment masses)",
 "com_shift_body_heights": [
  0.212,
  0.17
 ],
 "stand_up_duration_s": 3.4
}
```

## Rentang sudut sendi (p2-p98, derajat)
```json
{"knee_l": [108.2, 166.6], "knee_r": [109.2, 167.3], "hip_l": [109.7, 157.2], "hip_r": [117.0, 170.5], "elbow_l": [80.0, 159.1], "elbow_r": [113.5, 157.7], "shoulder_l": [27.6, 75.2], "shoulder_r": [4.5, 29.4], "spine_tilt": [0.9, 26.4], "shoulder_yaw": [113.2, 145.8], "hip_yaw": [117.7, 142.7]}
```

## Retarget ke Rigby2D
- Bagian tidak digerakkan karena kebanyakan tidak teramati: ['leg_r', 'arm_r']
- Tampak: side, sisi dekat kamera: l, skala rig: 0.2231
- Diputar runtime Rigby2D: 483 bingkai, NaN 0, panjang tulang berubah 0 %
- Kaki menapak bergeser: kiri {'planted_frames': 332, 'mean_mm': 0.39, 'p95_mm': 1.7, 'worst_mm': 6.9}, kanan n/a: leg not driven (mostly unobserved)
- Percepatan sendi rig (px/bingkai²): {'p50': 0.04, 'p99': 1.32, 'max': 20.61}, sentakan > 6: 6
- Sinkron waktu: selisih terbesar 0 ms

## Catatan
Kaki dan lengan kanan kurang teramati (tertutup kursi roda) sehingga tidak digerakkan. Kursi tidak ada di Rigby2D, jadi tokoh tampak jongkok saat duduk.

Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.
