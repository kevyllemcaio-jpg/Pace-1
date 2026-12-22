# python3 capa.py videos/<slug>  -> out/capa-<slug>.jpg : quem manda (esq.) x herói assustado (dir.) + texto da ficha
import sys, json
from PIL import Image, ImageDraw, ImageFont
from linhas import linhas
d = sys.argv[1].rstrip('/'); slug = d.split('/')[-1]
ficha, L, T = linhas(d); cp = ficha['capa']
def q(par): l = L[par[0]]; return l['a'] + int((l['b'] - l['a']) * par[1])
if 'esq' in cp: fa, fb = q(cp['esq']), q(cp['dir'])
else:
    l = [x for x in L if x.get('tpl') == 'mae'][0]; fa = l['a'] + int((l['b'] - l['a']) * 0.42); fb = l['a'] + int((l['b'] - l['a']) * 0.85)
A = Image.open(f'{d}/frames/f{fa:04d}.jpg').convert('RGB'); B = Image.open(f'{d}/frames/f{fb:04d}.jpg').convert('RGB')
W, H = A.size; im = Image.new('RGB', (W, H))
ox = cp.get('offs', [-380, -270]); im.paste(A.crop((W // 2 + ox[0], 0, W // 2 + ox[0] + 540, H)), (0, 0)); im.paste(B.crop((W // 2 + ox[1], 0, W // 2 + ox[1] + 540, H)), (540, 0))
g = ImageDraw.Draw(im); g.line([(540, 0), (540, H)], fill=(255, 210, 31), width=14); g.line([(540, 0), (540, H)], fill=(36, 23, 38), width=4)
fp = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
def big(txt, y, fill, rot=-4):
    size = 190
    while True:
        f = ImageFont.truetype(fp, size); bb = g.textbbox((0, 0), txt, font=f)
        if bb[2] - bb[0] < W - 120 or size < 80: break
        size -= 10
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    Ly = Image.new('RGBA', (w + 80, h + 80), (0, 0, 0, 0)); q = ImageDraw.Draw(Ly)
    q.text((52 - bb[0], 54 - bb[1]), txt, font=f, fill=(20, 10, 30, 210), stroke_width=18, stroke_fill=(20, 10, 30, 210))
    q.text((40 - bb[0], 40 - bb[1]), txt, font=f, fill=fill, stroke_width=18, stroke_fill=(20, 10, 30))
    Ly = Ly.rotate(rot, expand=True, resample=Image.BICUBIC); im.paste(Ly, ((W - Ly.width) // 2, y), Ly); return Ly.height
c = ficha["capa"]; h = big(c["l1"], 50, (255, 210, 31))
if c.get("l2"): big(c["l2"], 50 + h - 50, (46, 134, 240))
im.save(f'{d}/out/capa-{slug}.jpg', quality=93); print('capa ok', fa, fb)
