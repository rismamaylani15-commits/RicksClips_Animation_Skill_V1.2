"""Side-by-side and frame-by-frame comparison of the prototype with the reference video.
python3 -I tools/compare.py REF.mp4 RENDER_DIR OUT_DIR"""
import subprocess, sys, glob, os
from PIL import Image, ImageDraw, ImageFont
REF, RD, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
stills = {float(os.path.basename(f)[6:-4]): f for f in glob.glob(f'{RD}/still_*.png')}
def ref(t):
    out = f'{OUT}/ref_{t:.2f}.png'
    if not os.path.exists(out): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t:.3f}', '-i', REF, '-frames:v', '1', out])
    return Image.open(out).convert('RGB')
def ours(t): return Image.open(stills[min(stills, key=lambda k: abs(k - t))]).convert('RGB')
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception: font = ImageFont.load_default()
pairs = [('Jalan', 9.2, 1.2), ('Memegang benda', 39.0, 6.2), ('Pakai alat', 25.3, 18.0), ('Kaget', 10.9, 22.57), ('Hadap kamera', 13.0, 23.9), ('Duduk', 62.5, 28.6)]
ps = []
for name, tr, to in pairs:
    a = ref(tr).resize((360, 640)); b = ours(to).resize((360, 640))
    W = Image.new('RGB', (730, 690), 'white'); W.paste(a, (0, 50)); W.paste(b, (370, 50))
    d = ImageDraw.Draw(W); d.text((8, 12), f'{name}: referensi {tr:.1f} s', fill='black', font=font); d.text((378, 12), f'prototipe {to:.2f} s', fill='black', font=font)
    ps.append(W)
S = Image.new('RGB', (730 * 3, 690 * 2), 'white')
for i, p in enumerate(ps): S.paste(p, ((i % 3) * 730, (i // 3) * 690))
S.save(f'{OUT}/perbandingan_pose.png')
def strip(frames, label):
    W = Image.new('RGB', (180 * 8, 320 + 36), 'white'); d = ImageDraw.Draw(W); d.text((6, 6), label, fill='black', font=font)
    for i, im in enumerate(frames): W.paste(im.resize((180, 320)), (i * 180, 36))
    return W
rows = [strip([ref(9.0 + i / 30) for i in range(8)], 'Referensi 9.00-9.23 s, tiap bingkai'),
        strip([ours(1.1 + i / 30) for i in range(8)], 'Prototipe jalan 1.10-1.33 s, tiap bingkai'),
        strip([ref(10.5 + i / 30) for i in range(8)], 'Referensi reaksi 10.50-10.73 s, tiap bingkai'),
        strip([ours(t) for t in [22.4, 22.47, 22.5, 22.57, 22.6, 22.67, 22.7, 22.77]], 'Prototipe kaget 22.40-22.77 s, selang 1-2 bingkai')]
S = Image.new('RGB', (180 * 8, sum(r.height for r in rows)), 'white'); y = 0
for r in rows: S.paste(r, (0, y)); y += r.height
S.save(f'{OUT}/bingkai_demi_bingkai.png')
print('ok')
