# Membungkuk

Status: **lulus sebagian**. Pelacakan dan retarget berjalan, tokoh ikut membungkuk. Klip tidak memperlihatkan gerakan turun dan kembali tegak, jadi transisi belum teruji.

## Video
- Berkas: 6525483-hd_1920_1080_25fps.mp4 (1280x720 setelah diperkecil, 25.0 fps, 66 bingkai)
- Sumber: diunggah Risma; nama mirip unduhan Pexels (dugaan)
- Lisensi: belum dipastikan
- Isi: perempuan membungkuk ke depan (forward fold) dan menahan posisi 2,6 detik, badan utuh

## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)
- Deteksi berhasil: 100.0 % bingkai
- Titik teramati per bagian: kepala 100.0 %, lengan 100.0 %, badan 100.0 %, kaki 90.2 %
- Tidak teramati (dibiarkan kosong, tidak dikarang): {'head': 0.0, 'arms': 0.0, 'torso': 0.0, 'legs': 9.8}
- Visibilitas rata-rata: {'head': 1.0, 'arms': 0.908, 'torso': 1.0, 'legs': 0.84}
- Getar titik tubuh: mentah 0.379 % tinggi badan -> halus 0.106 %
- Gerak cepat yang tersisa setelah dihaluskan: 67.8 %
- Getar sudut sendi (derajat RMS): {'knee_l': None, 'knee_r': 0.55, 'hip_l': None, 'hip_r': 0.27, 'elbow_l': 0.6, 'elbow_r': 0.77, 'shoulder_l': 0.53, 'shoulder_r': 0.65, 'spine_tilt': 0.11, 'shoulder_yaw': 1.08, 'hip_yaw': 0.13}
- Kecepatan CPU: pose 12.3 fps (81.5 ms per bingkai), tangan 34.1 ms, total 8.2 fps
- Timestamp: {'first_ms': 0, 'last_ms': 2600, 'dt_mean_ms': 40.0, 'dt_min_ms': 40, 'dt_max_ms': 40, 'non_increasing': 0, 'dt_off_by_more_than_2ms': 0}
- Tukar kiri-kanan diperbaiki: {'legs': 0, 'arms': 0}
- Tangan terdeteksi: {'frames_with_0': 1, 'frames_with_1': 50, 'frames_with_2': 15}

## Ukuran khusus gerakan
```json
{
 "spine_tilt_max_deg": 125.1,
 "at_s": 1.36,
 "knee_at_max_deg": [
  null,
  160.5
 ],
 "bent_over_45deg_pct": 100.0,
 "bend_events": [
  {
   "start_s": 0.0,
   "end_s": 2.6
  }
 ],
 "returned_upright": false,
 "head_below_hips_pct": 100.0
}
```

## Rentang sudut sendi (p2-p98, derajat)
```json
{"knee_l": [160.1, 160.1], "knee_r": [153.4, 164.9], "hip_l": [80.9, 80.9], "hip_r": [50.4, 78.7], "elbow_l": [157.2, 174.1], "elbow_r": [133.5, 146.8], "shoulder_l": [108.9, 123.9], "shoulder_r": [99.2, 126.4], "spine_tilt": [102.3, 124.9], "shoulder_yaw": [-130.6, -99.4], "hip_yaw": [-118.5, -108.0]}
```

## Retarget ke Rigby2D
- Bagian tidak digerakkan karena kebanyakan tidak teramati: ['leg_l']
- Tampak: front, sisi dekat kamera: r, skala rig: 0.1898
- Diputar runtime Rigby2D: 66 bingkai, NaN 0, panjang tulang berubah 0 %
- Kaki menapak bergeser: kiri n/a: leg not driven (mostly unobserved), kanan {'planted_frames': 53, 'mean_mm': 0.75, 'p95_mm': 0.88, 'worst_mm': 0.88}
- Percepatan sendi rig (px/bingkai²): {'p50': 0.15, 'p99': 9.43, 'max': 23.79}, sentakan > 6: 20
- Sinkron waktu: selisih terbesar 0 ms

## Catatan
Kaki kiri (jauh dari kamera) kurang teramati sehingga tidak digerakkan di Rigby2D.

Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.
