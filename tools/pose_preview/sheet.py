# sheet.py <outdir>: turns bounce_sheet.mjs frames into one labelled sheet (rows per action) plus a head squash curve. Needs librsvg + cairo (svg2png.py), PIL.
# Rough motion check on flat cards, NOT a film render.
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from svg2png import render
d = sys.argv[1]; S = .28; W, H = int(1200 * S), int(1500 * S)
ROWS = [('ganti ekspresi: senang (kepala memanjang, gepeng, memantul)', [28, 31, 34, 37, 41, 46, 52]), ('terkejut + kedip', [74, 77, 80, 84]),
        ('jalan: kepala gepeng tiap langkah mendarat', [104, 108, 112, 116, 120, 124]), ('duduk: badan turun lewat kursi, memantul, kepala ikut', [188, 191, 194, 197, 200, 204, 210]),
        ('berdiri lagi: menekan dulu, naik, kepala memanjang', [248, 251, 254, 257, 262]), ('jongkok', [288, 291, 294, 297, 301, 306]), ('berdiri dari jongkok', [343, 346, 350, 356])]
rows = json.load(open(d + '/bounce.json'))
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
except Exception: font = small = ImageFont.load_default()
cw, ch = int(W * .62), int(H * .78); ncol = max(len(r[1]) for r in ROWS); sheet = Image.new('RGB', (ncol * cw + 20, len(ROWS) * (ch + 40) + 330), 'white'); dr = ImageDraw.Draw(sheet)
for ri, (label, fs) in enumerate(ROWS):
    y0 = ri * (ch + 40) + 60; dr.text((10, y0 - 30), label, fill='black', font=font)
    for ci, f in enumerate(fs):
        p = f'{d}/f{f:03d}.png'; render(f'{d}/f{f:03d}.svg', p, 1200, 1500, S); im = Image.open(p).convert('RGBA')
        bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); im = bg.convert('RGB').crop(((W - cw) // 2, H - ch - 8, (W + cw) // 2, H - 8))
        sheet.paste(im, (10 + ci * cw, y0)); r = rows[f]; dr.text((14 + ci * cw, y0 + 2), f'f{f}  kepala {r["sy"]:.2f}', fill='#c03030', font=small)
dr.text((10, 8), 'pratinjau kasar gerak tokoh (kartu datar, tanpa latar), bukan render film', fill='#a05000', font=font)
# head squash curve over the whole test line
y0 = len(ROWS) * (ch + 40) + 70; x0, x1 = 60, sheet.width - 20; n = len(rows); gy = lambda v: y0 + 110 - (v - 1) * 900
dr.text((10, y0 - 40), 'tinggi kepala per frame (1 = normal, >1 memanjang, <1 gepeng)', fill='black', font=font); dr.line([(x0, gy(1)), (x1, gy(1))], fill='#bbbbbb')
dr.line([(x0 + (x1 - x0) * i / (n - 1), gy(r['sy'])) for i, r in enumerate(rows)], fill='#d03030', width=3)
for f, t in [(30, 'senang'), (75, 'terkejut'), (100, 'jalan'), (160, 'berhenti'), (190, 'duduk'), (250, 'berdiri'), (290, 'jongkok'), (345, 'berdiri')]:
    x = x0 + (x1 - x0) * f / (n - 1); dr.line([(x, y0), (x, y0 + 220)], fill='#8888ff'); dr.text((x + 3, y0 + 200), t, fill='#3030a0', font=small)
sheet.save(d + '/lembar_gerak.png'); print(d + '/lembar_gerak.png', sheet.size)
