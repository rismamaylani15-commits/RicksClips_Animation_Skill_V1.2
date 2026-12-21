# Memutar badan

Status: **gagal sebagian**. Arah bahu dan pinggul terukur dan membelakangi kamera terdeteksi sekejap. Rig Rigby2D yang dipakai adalah tokoh tampak samping tanpa rotasi badan, jadi putaran tidak bisa ditampilkan.

## Video
- Berkas: 4725507-hd_1080_1920_25fps.mp4 (720x1280 setelah diperkecil, 25.0 fps, 143 bingkai)
- Sumber: diunggah Risma; nama mirip unduhan Pexels (dugaan)
- Lisensi: belum dipastikan
- Isi: perempuan memutar badan dan mengibaskan rambut, hanya badan atas (kaki di luar bingkai)

## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)
- Deteksi berhasil: 99.3 % bingkai
- Titik teramati per bagian: kepala 99.3 %, lengan 67.7 %, badan 99.3 %, kaki 19.9 %
- Tidak teramati (dibiarkan kosong, tidak dikarang): {'head': 0.0, 'arms': 25.3, 'torso': 0.0, 'legs': 80.0}
- Visibilitas rata-rata: {'head': 0.995, 'arms': 0.656, 'torso': 0.989, 'legs': 0.231}
- Getar titik tubuh: mentah 0.278 % tinggi badan -> halus 0.144 %
- Gerak cepat yang tersisa setelah dihaluskan: 103.5 %
- Getar sudut sendi (derajat RMS): {'knee_l': None, 'knee_r': None, 'hip_l': None, 'hip_r': None, 'elbow_l': 10.15, 'elbow_r': 4.26, 'shoulder_l': 3.66, 'shoulder_r': 1.98, 'spine_tilt': 0.25, 'shoulder_yaw': 21.18, 'hip_yaw': 29.98}
- Kecepatan CPU: pose 13.8 fps (72.7 ms per bingkai), tangan 26.5 ms, total 9.6 fps
- Timestamp: {'first_ms': 0, 'last_ms': 5680, 'dt_mean_ms': 40.0, 'dt_min_ms': 40, 'dt_max_ms': 40, 'non_increasing': 0, 'dt_off_by_more_than_2ms': 0}
- Tukar kiri-kanan diperbaiki: {'legs': 0, 'arms': 1}
- Tangan terdeteksi: {'frames_with_0': 18, 'frames_with_1': 56, 'frames_with_2': 69}

## Ukuran khusus gerakan
```json
{
 "shoulder_yaw_every_0_5s_deg": [
  -174,
  -162,
  -127,
  -114,
  -91,
  -64,
  -121,
  121,
  -45,
  164,
  136,
  164
 ],
 "hip_yaw_every_0_5s_deg": [
  -152,
  -146,
  -123,
  -112,
  -93,
  -78,
  -116,
  136,
  -65,
  -164,
  158,
  -170
 ],
 "side_on_pct": 34.3,
 "shoulder_vs_hip_twist_deg_p95": 30.2,
 "face_points_observed_pct_over_time": [
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  100,
  0,
  100,
  100,
  100,
  100,
  100
 ],
 "back_to_camera_pct": 0.7,
 "back_to_camera_events": [
  {
   "start_s": 4.2,
   "end_s": 4.24
  }
 ],
 "note": "MediaPipe still outputs points it cannot see; points below visibility 0.5 are counted as not observed, and gaps over 0.5 s are left empty"
}
```

## Rentang sudut sendi (p2-p98, derajat)
```json
{"knee_l": null, "knee_r": null, "hip_l": null, "hip_r": null, "elbow_l": [74.4, 170.4], "elbow_r": [28.2, 115.6], "shoulder_l": [9.4, 36.4], "shoulder_r": [4.0, 40.6], "spine_tilt": [0.4, 8.5], "shoulder_yaw": [-175.0, 164.5], "hip_yaw": [-175.4, 174.7]}
```

## Retarget ke Rigby2D
- Bagian tidak digerakkan karena kebanyakan tidak teramati: ['leg_l', 'arm_l', 'leg_r']
- Tampak: front, sisi dekat kamera: r, skala rig: 1
- Diputar runtime Rigby2D: 143 bingkai, NaN 0, panjang tulang berubah 0 %
- Kaki menapak bergeser: kiri n/a: leg not driven (mostly unobserved), kanan n/a: leg not driven (mostly unobserved)
- Percepatan sendi rig (px/bingkai²): {'p50': 0.01, 'p99': 6.25, 'max': 26.6}, sentakan > 6: 24
- Sinkron waktu: selisih terbesar 0 ms

## Catatan
Kaki tidak terlihat (tidak dikarang, tidak digerakkan). Untuk tokoh yang bisa berputar perlu rig dengan beberapa sudut pandang (depan, samping, belakang).

Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.
