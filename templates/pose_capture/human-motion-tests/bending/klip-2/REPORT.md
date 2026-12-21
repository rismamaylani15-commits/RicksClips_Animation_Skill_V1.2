# Membungkuk (klip 2)

Status: **gagal sebagian**. MediaPipe sering salah menaruh bahu dan pinggul pada tubuh yang membungkuk dalam dengan kerudung. Kemiringan punggung terukur 65 derajat, sedangkan di gambar sekitar 80-90 derajat.

## Video
- Berkas: 10041403-hd_1080_1920_24fps.mp4 (720x1280 setelah diperkecil, 23.976 fps, 442 bingkai)
- Sumber: diunggah Risma; nama mirip unduhan Pexels (dugaan)
- Lisensi: belum dipastikan
- Isi: petani membungkuk menanam benih di ladang, berkerudung, kepala terpotong di atas

## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)
- Deteksi berhasil: 100.0 % bingkai
- Titik teramati per bagian: kepala 99.9 %, lengan 88.3 %, badan 72.9 %, kaki 50.5 %
- Tidak teramati (dibiarkan kosong, tidak dikarang): {'head': 0.0, 'arms': 11.0, 'torso': 25.2, 'legs': 48.4}
- Visibilitas rata-rata: {'head': 0.997, 'arms': 0.755, 'torso': 0.994, 'legs': 0.693}
- Getar titik tubuh: mentah 0.707 % tinggi badan -> halus 0.15 %
- Gerak cepat yang tersisa setelah dihaluskan: 69.0 %
- Getar sudut sendi (derajat RMS): {'knee_l': 1.2, 'knee_r': None, 'hip_l': 0.88, 'hip_r': None, 'elbow_l': 2.01, 'elbow_r': 2.33, 'shoulder_l': 1.13, 'shoulder_r': 1.16, 'spine_tilt': 0.14, 'shoulder_yaw': 17.58, 'hip_yaw': 0.4}
- Kecepatan CPU: pose 14.6 fps (68.3 ms per bingkai), tangan 19.2 ms, total 10.9 fps
- Timestamp: {'first_ms': 0, 'last_ms': 18393, 'dt_mean_ms': 41.707, 'dt_min_ms': 41, 'dt_max_ms': 42, 'non_increasing': 0, 'dt_off_by_more_than_2ms': 0}
- Tukar kiri-kanan diperbaiki: {'legs': 0, 'arms': 0}
- Tangan terdeteksi: {'frames_with_0': 260, 'frames_with_1': 142, 'frames_with_2': 40}

## Ukuran khusus gerakan
```json
{
 "spine_tilt_max_deg": 65.4,
 "at_s": 6.59,
 "knee_at_max_deg": [
  150.7,
  null
 ],
 "bent_over_45deg_pct": 10.2,
 "bend_events": [
  {
   "start_s": 6.59,
   "end_s": 8.47
  }
 ],
 "returned_upright": false,
 "head_below_hips_pct": 0.0
}
```

## Rentang sudut sendi (p2-p98, derajat)
```json
{"knee_l": [141.6, 162.8], "knee_r": null, "hip_l": [94.2, 117.1], "hip_r": null, "elbow_l": [94.9, 121.5], "elbow_r": [128.5, 156.6], "shoulder_l": [32.6, 60.1], "shoulder_r": [67.5, 86.1], "spine_tilt": [45.7, 64.7], "shoulder_yaw": [110.4, 145.5], "hip_yaw": [122.9, 144.3]}
```

## Retarget ke Rigby2D
- Bagian tidak digerakkan karena kebanyakan tidak teramati: ['leg_l', 'leg_r', 'arm_r']
- Tampak: front, sisi dekat kamera: l, skala rig: 1
- Diputar runtime Rigby2D: 442 bingkai, NaN 0, panjang tulang berubah 0 %
- Kaki menapak bergeser: kiri n/a: leg not driven (mostly unobserved), kanan n/a: leg not driven (mostly unobserved)
- Percepatan sendi rig (px/bingkai²): {'p50': 0.01, 'p99': 2.16, 'max': 8.22}, sentakan > 6: 9
- Sinkron waktu: selisih terbesar 0.5 ms

## Catatan
Contoh kasus sulit: tampak samping, badan menunduk dalam, kepala terpotong. Kedua kaki dan lengan kanan tidak digerakkan di Rigby2D.

Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.
