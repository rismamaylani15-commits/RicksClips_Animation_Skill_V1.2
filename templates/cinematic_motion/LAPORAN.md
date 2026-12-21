# Laporan prototipe: gerak tokoh 2D sinematik

**Hasil:** `out/final/prototype.mp4` (contoh siap lihat: folder `cartoon-3d-short-gerak-contoh/`) (720x1280, 30 fps, 31 detik, dengan suara), dirender di CPU dalam 68 detik.
Satu bajak laut berjalan masuk, mengangkat bola meriam, mengangkutnya, memasukkannya ke meriam, berbalik, mengambil penumbuk, menumbuk dua kali, melempar penumbuk, membungkuk penasaran, kaget saat meriam meletus (melompat, mendarat, menoleh ke kamera, menelan ludah), berlari, melompat duduk di tong, lalu mengelap dahi.

## Yang diminta dan statusnya

| Permintaan | Cara | Bukti uji |
|---|---|---|
| Video ke gerak | `tools/video2motion.py` (MediaPipe, CPU) lalu `tools/mocap_to_rig.mjs` (mocap Rigby2D) | Jalan ujung ke ujung: 16 bagian tubuh otomatis terpetakan ke rig bajak laut, 478 kunci. **Tapi** di video kartun MediaPipe salah tangkap (misalnya "tubuh" di awan asap 62,6 s, lihat `compare/mediapipe_di_kartun.png`). Pakai video orang sungguhan, misalnya kamu memperagakan gerakannya |
| Penghalusan + kunci kaki | Kaki yang menapak dikunci di koordinat dek; panggul yang turun, kaki tidak pernah ditarik. Mocap memakai filter One Euro tanpa jeda dari Rigby2D | Kaki meluncur **0 mm** di 1.125 bingkai kaki menapak |
| IK seluruh tubuh + tangan | IK kaki Rigby2D; IK lengan 3D dengan arah siku yang tidak berbalik; kalau tangan tidak sampai, punggung membungkuk lalu lutut menekuk | Meleset maks 0,6 mm (kaki), 0,7 mm (tangan). Panjang lengan tetap 100%, kaki maks +0,7% |
| Jalan, lari, lompat, berbalik, membungkuk, duduk | Kata kerja `walk/run/carry/shuffle/turn` + adegan | Ada semua di video |
| Ekspresi + arah mata | Wajah ditempel di bola kepala (ikut menoleh), kepala mendahului badan, mata melirik cepat, kedip, 8 saluran ekspresi | Lihat 23,9 s (kaget), 29,4 s (lega) |
| Gerak sekunder | Fisika Rigby2D di ekor ikat kepala dan jambul rambut; pegas di condong badan, kepala, tangan, kaki yang berayun saat duduk | Ekor ikat kepala terlambat ±16° saat badan bergerak (uji rig) |
| Antisipasi, follow-through, overlap | Kurva antic/back/elastic + pegas | Mengangkat bola, mendorong, menumbuk, berhenti berjalan |
| Campuran gerak + transisi | Tiap kata kerja mulai dari pose terakhir; bobot tangan dicampur; tidak ada loncatan | Kaki masuk menapak maks 19 mm per bingkai (kecepatan mendarat, bukan teleport) |
| Tangan dengan benda | Bola dan penumbuk mengikuti genggaman; jarak dijaga | Tangan tidak menembus bola (jarak min +1,7 mm); genggaman tepat di batang penumbuk (0 mm) |
| Pose multi-sudut | Badan diputar di 3D (samping, 3/4, depan), lalu digambar datar | Berbalik dengan langkah putar, menghadap kamera |
| Kejadian + suara | 49 langkah + 11 suara kejadian disintesis tepat di bingkai kejadian | Meleset maks **1,4 ms** |

Kualitas lain yang diperiksa tiap bingkai (`out/final/qc.json`): tidak ada titik di bawah dek, squash badan 0,91-1,13 dengan isi tetap, luas kepala tetap.

## Perbandingan dengan video referensi

`compare/perbandingan_pose.png` (6 pasang pose) dan `compare/bingkai_demi_bingkai.png` (8 bingkai berturut-turut, jalan dan kaget).

- **Lebih baik dari referensi:** kaki tidak pernah meluncur, tangan benar-benar memegang benda 3D, gerak tiap bingkai halus tanpa lompatan, suara pas ke bingkai.
- **Masih kalah:** referensi memakai kamera yang lebih berani (sudut rendah, dekat, crane), set lebih kaya, banyak tokoh, ekspresi lebih beragam (mata ">_<", sinis). Kamera prototipe hampir selalu dari depan, dan tokoh datar akan kelihatan datar kalau kamera memutar lebih dari ±30°.

## Masalah yang masih ada

- Pemeriksa sentakan menandai 441 momen; yang terbesar 35 px di siku kanan saat selesai mengelap dahi (30,2 s) dan saat lompat ke tong (27,9 s). Kebanyakan kecil.
- Ujung kemeja belum punya simulasi kain sendiri (hanya ikut lengkung badan).
- Tangan belum dicek terhadap badan sendiri dan meriam, hanya terhadap bola dan penumbuk.
- Belum dicoba di PC kamu. Di sini headless-gl hanya WebGL 1, jadi three.js dikunci ke 0.162.

## Menjalankan

Lihat `README.md`.
