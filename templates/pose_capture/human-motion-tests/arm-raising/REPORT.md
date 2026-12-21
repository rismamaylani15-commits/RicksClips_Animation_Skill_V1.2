# Mengangkat tangan

Status: **lulus sebagian**. Kedua lengan terlacak dan lengan tokoh Rigby2D mengikuti naik dan turun. Angkat satu tangan bergantian tidak ada di klip.

## Video
- Berkas: 6952686-uhd_2160_3840_30fps.mp4 (720x1280 setelah diperkecil, 30.0 fps, 233 bingkai)
- Sumber: diunggah Risma; nama mirip unduhan Pexels (dugaan)
- Lisensi: belum dipastikan
- Isi: anak mengangkat kedua tangan lalu menurunkannya ke samping, hanya badan atas

## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)
- Deteksi berhasil: 100.0 % bingkai
- Titik teramati per bagian: kepala 100.0 %, lengan 88.9 %, badan 95.1 %, kaki 18.0 %
- Tidak teramati (dibiarkan kosong, tidak dikarang): {'head': 0.0, 'arms': 11.1, 'torso': 0.0, 'legs': 80.0}
- Visibilitas rata-rata: {'head': 0.939, 'arms': 0.843, 'torso': 0.955, 'legs': 0.203}
- Getar titik tubuh: mentah 0.074 % tinggi badan -> halus 0.035 %
- Gerak cepat yang tersisa setelah dihaluskan: 96.0 %
- Getar sudut sendi (derajat RMS): {'knee_l': None, 'knee_r': None, 'hip_l': None, 'hip_r': None, 'elbow_l': 0.8, 'elbow_r': 1.1, 'shoulder_l': 0.92, 'shoulder_r': 1.44, 'spine_tilt': 0.01, 'shoulder_yaw': 0.88, 'hip_yaw': 0.46}
- Kecepatan CPU: pose 15.8 fps (63.3 ms per bingkai), tangan 20.8 ms, total 11.3 fps
- Timestamp: {'first_ms': 0, 'last_ms': 7733, 'dt_mean_ms': 33.332, 'dt_min_ms': 33, 'dt_max_ms': 34, 'non_increasing': 0, 'dt_off_by_more_than_2ms': 0}
- Tukar kiri-kanan diperbaiki: {'legs': 0, 'arms': 0}
- Tangan terdeteksi: {'frames_with_0': 36, 'frames_with_1': 4, 'frames_with_2': 193}

## Ukuran khusus gerakan
```json
{
 "arm_elevation_range_deg": {
  "l": [
   87.6,
   179.9
  ],
  "r": [
   87.0,
   180.0
  ]
 },
 "wrist_above_head_pct": {
  "l": 84.1,
  "r": 83.7
 },
 "raise_events": {
  "l": [
   {
    "start_s": 0.07,
    "end_s": 6.9
   }
  ],
  "r": [
   {
    "start_s": 0.0,
    "end_s": 6.73
   }
  ]
 },
 "both_up_pct": 85.8,
 "one_arm_only_pct": 3.0,
 "method": "elevation = picture angle hip-shoulder-elbow; raised when > 120 deg"
}
```

## Rentang sudut sendi (p2-p98, derajat)
```json
{"knee_l": null, "knee_r": null, "hip_l": null, "hip_r": null, "elbow_l": [163.5, 174.2], "elbow_r": [154.6, 168.6], "shoulder_l": [98.8, 176.3], "shoulder_r": [71.2, 152.0], "spine_tilt": [1.2, 5.6], "shoulder_yaw": [157.7, 173.0], "hip_yaw": [-171.3, -159.4]}
```

## Retarget ke Rigby2D
- Bagian tidak digerakkan karena kebanyakan tidak teramati: ['leg_l', 'leg_r']
- Tampak: front, sisi dekat kamera: r, skala rig: 1
- Diputar runtime Rigby2D: 233 bingkai, NaN 0, panjang tulang berubah 0 %
- Kaki menapak bergeser: kiri n/a: leg not driven (mostly unobserved), kanan n/a: leg not driven (mostly unobserved)
- Percepatan sendi rig (px/bingkai²): {'p50': 0, 'p99': 3.66, 'max': 92.98}, sentakan > 6: 28
- Sinkron waktu: selisih terbesar 0.33 ms

## Catatan
Kaki di luar bingkai, tidak digerakkan.

Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.
