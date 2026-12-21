# gerak-sinematik

Prototipe tokoh 2D bergaya Ricks Clips yang bergerak di dunia 3D, CPU saja, tanpa Blender.
Rantai: **Rigby2D** (kerangka, IK kaki, fisika, mocap) -> gambar tinta 2D 3 lapis (`@napi-rs/canvas`) -> dek **three.js** (headless-gl) dengan properti dari **Sculta** -> **FFmpeg**.

```
npm install
sh tools/build_props.sh                 # properti Sculta -> cache/*.glb (sudah disertakan)
xvfb-run -a npm run render              # Linux tanpa layar; di Windows/macOS tanpa xvfb-run
npm run qc                              # pemeriksaan bingkai demi bingkai -> out/final/qc.json
node tools/preview2d.mjs scenes/pirate.mjs out/cek.png 0 6 3   # cek gerak cepat tanpa 3D
```

Video ke gerak (butuh Python, `pip install mediapipe opencv-python-headless`, dan di Linux `libegl1`):
```
sh tools/get_pose_model.sh
python3 -I tools/video2motion.py videomu.mp4 out/track.json --fps 30
node tools/mocap_to_rig.mjs out/track.json out/mocap.json
```

| Berkas | Isi |
|---|---|
| `src/rig.mjs` | Rig bajak laut sebagai JSON Rigby2D (IK kaki/lengan, fisika ikat kepala + rambut) |
| `src/motion/core.mjs` | Kurva (antisipasi, overshoot, elastis), saluran kunci, pegas |
| `src/motion/script.mjs` | Kata kerja: `walk` (jalan/lari/angkut/geser), `turn` dengan langkah putar, `footMove`, `freeFoot`, tangan, benda, kejadian |
| `src/motion/solve.mjs` | Tiap bingkai: kunci kaki, jangkauan seluruh tubuh, IK, fisika, pegas, wajah |
| `src/draw.mjs` | Gambar tinta 3 lapis (belakang, badan, depan), wajah di bola kepala |
| `src/world3d.mjs`, `src/render.mjs` | Dek, laut, properti Sculta, kartu tokoh, asap, kamera, render ke MP4 |
| `src/audio.mjs` | Suara disintesis dari kejadian gerak |
| `src/qc.mjs` | Pemeriksa otomatis |
| `scenes/pirate.mjs` | Adegan prototipe (31 detik) |
| `props/*.sculta` | Skrip properti Sculta |
| `tools/compare.py` | Perbandingan dengan video referensi |
| `AUDIT.md`, `LAPORAN.md` | Audit repo dan laporan hasil |

Tokoh baru: gambar dan rig di editor Bone 2D, ekspor Spine JSON, Rigby2D yang memutar (sudah diuji dengan rig demo Bone 2D).
