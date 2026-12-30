# Rostos estilo cartoon (olhos grandes com iris, sobrancelhas grossas, bocas expressivas)
from PIL import Image, ImageDraw
import math
S = 1024
def olho(d, cx, cy, w, h, iris, fech=0.0, olhar=(0, 0), palp=0.0):
    if fech >= 0.9:
        d.arc((cx - w, cy - h * 0.4, cx + w, cy + h * 0.5), 200, 340, fill='black', width=18); return
    box = (cx - w, cy - h, cx + w, cy + h)
    d.ellipse(box, fill='white', outline='black', width=16)
    ix, iy = cx + olhar[0] * w * 0.35, cy + olhar[1] * h * 0.3; r = min(w, h) * 0.62
    d.ellipse((ix - r, iy - r, ix + r, iy + r), fill=iris[0], outline=iris[1], width=8)
    rp = r * 0.45; d.ellipse((ix - rp, iy - rp, ix + rp, iy + rp), fill='#111')
    rh = r * 0.22; d.ellipse((ix - r * 0.5 - rh, iy - r * 0.5 - rh, ix - r * 0.5 + rh, iy - r * 0.5 + rh), fill='white')
    if palp > 0:  # palpebra caida (desconfiado/tedio)
        d.rectangle((cx - w - 10, cy - h - 10, cx + w + 10, cy - h + 2 * h * palp), fill=PELE)
        d.line((cx - w + 6, cy - h + 2 * h * palp, cx + w - 6, cy - h + 2 * h * palp), fill='black', width=16)
    d.ellipse(box, outline='black', width=16)
def sobr(d, cx, cy, ang, cor, lado, larg=150):
    a = math.radians(ang * lado); dx, dy = math.cos(a) * larg / 2, math.sin(a) * larg / 2
    d.line((cx - dx, cy - dy, cx + dx, cy + dy), fill=cor, width=50); 
    for x, y in ((cx - dx, cy - dy), (cx + dx, cy + dy)): d.ellipse((x - 25, y - 25, x + 25, y + 25), fill=cor)
def boca(d, tipo, cx=512, cy=760):
    if tipo == 'dentesA':
        d.rounded_rectangle((cx - 115, cy - 55, cx + 115, cy + 55), 40, fill='#5a1020', outline='black', width=14)
        d.rounded_rectangle((cx - 100, cy - 45, cx + 100, cy - 12), 14, fill='white'); d.rounded_rectangle((cx - 90, cy + 14, cx + 90, cy + 44), 14, fill='white')
        for k in range(-2, 3): d.line((cx + k * 40, cy - 45, cx + k * 40, cy - 14), fill='#777', width=4)
    elif tipo == 'dentes':
        d.rounded_rectangle((cx - 120, cy - 38, cx + 120, cy + 38), 34, fill='white', outline='black', width=14)
        d.line((cx - 110, cy, cx + 110, cy), fill='black', width=6)
        for k in range(-2, 3): d.line((cx + k * 45, cy - 30, cx + k * 45, cy + 30), fill='#555', width=4)
    elif tipo == 'serio': d.arc((cx - 80, cy - 10, cx + 80, cy + 70), 205, 335, fill='black', width=16)
    elif tipo == 'reto': d.line((cx - 70, cy, cx + 70, cy), fill='black', width=16)
    elif tipo == 'sorriso': d.arc((cx - 100, cy - 90, cx + 100, cy + 40), 20, 160, fill='black', width=16)
    elif tipo == 'malicia':
        d.arc((cx - 70, cy - 70, cx + 130, cy + 30), 10, 150, fill='black', width=16)
    elif tipo in ('aberta', 'fala'):
        h = 70 if tipo == 'aberta' else 45
        d.ellipse((cx - 60, cy - h, cx + 60, cy + h), fill='#5a1020', outline='black', width=14)
        d.chord((cx - 40, cy + h * 0.1, cx + 40, cy + h * 0.95), 0, 180, fill='#ff7a8a')
    elif tipo == 'risada':
        d.chord((cx - 140, cy - 80, cx + 140, cy + 120), 0, 180, fill='#5a1020', outline='black', width=14)
        d.rectangle((cx - 118, cy - 22, cx + 118, cy + 8), fill='white')
        d.chord((cx - 70, cy + 40, cx + 70, cy + 115), 180, 360, fill='#ff7a8a')
        d.line((cx - 140, cy + 20, cx + 140, cy + 20), fill='black', width=14)
    elif tipo == 'bochecha':  # segurando o riso: labios apertados
        d.ellipse((cx - 50, cy - 22, cx + 50, cy + 22), fill='#c0505a', outline='black', width=12)
    elif tipo == 'lingua':
        d.arc((cx - 90, cy - 60, cx + 90, cy + 30), 20, 160, fill='black', width=16)
        d.rounded_rectangle((cx + 5, cy + 15, cx + 75, cy + 110), 30, fill='#ff6f86', outline='black', width=10)
def rosto(nome, iris, cor_sob, expr, fala=False, pisca=False):
    global PELE
    PELE = (0, 0, 0, 0)
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    E = {  # (sobr ang, olho h, palp, boca, olhar, vesgo)
        'bravo': (-22, 105, 0.0, 'dentes', (0, 0)), 'serio': (-12, 100, 0.12, 'serio', (0, 0)), 'tenso': (-25, 110, 0.0, 'dentes', (0, 0)),
        'malicia': (-10, 95, 0.25, 'malicia', (0.4, 0)), 'chocado': (18, 125, 0.0, 'aberta', (0, 0)), 'segura': (-28, 95, 0.0, 'bochecha', (0, 0)),
        'risada': (15, 0, 0.0, 'risada', (0, 0)), 'feliz': (8, 105, 0.0, 'sorriso', (0, 0)), 'careta': (20, 110, 0.0, 'lingua', (0, 0)),
        'tedio': (0, 100, 0.45, 'reto', (0, 0)),
    }
    ang, h, palp, bc, ol = E[expr]
    fech = 1.0 if (pisca or expr == 'risada') else 0.0
    vesgo = expr == 'careta'
    for lado, cx in ((-1, 368), (1, 656)):
        o = ((0.6 if lado < 0 else -0.6), 0) if vesgo else ol
        olho(d, cx, 450, 128, (h or 100) * 1.15, iris, fech, o, palp)
        sobr(d, cx + lado * 4, 450 - (h or 100) * 1.15 - 14 + (abs(ang) * 0.9 if ang < 0 else -ang * 0.8), ang, cor_sob, lado, 190)
    if fala and bc not in ('risada',): bc = 'dentesA' if bc == 'dentes' else 'fala'
    boca(d, bc)
    return im
CHARS = {'rafa': (('#9fd0ff', '#3b6fb0'), '#1d47c9'), 'leo': (('#a7e07a', '#4a7a2a'), '#5a341a')}
if __name__ == '__main__':
    import os
    for nm, (iris, cs) in CHARS.items():
        for ex in ('bravo', 'serio', 'tenso', 'malicia', 'chocado', 'segura', 'risada', 'feliz', 'careta', 'tedio'):
            rosto(nm, iris, cs, ex).save(f'/root/cidade/faces/{nm}_{ex}.png')
            rosto(nm, iris, cs, ex, pisca=True).save(f'/root/cidade/faces/{nm}_{ex}_p.png')
            rosto(nm, iris, cs, ex, fala=True).save(f'/root/cidade/faces/{nm}_{ex}_f.png')
            rosto(nm, iris, cs, ex, fala=True, pisca=True).save(f'/root/cidade/faces/{nm}_{ex}_fp.png')
    g = rosto('leo', ('#bbbbbb', '#777777'), '#6d6d6d', 'risada').convert('LA').convert('RGBA'); g.save('/root/cidade/faces/estatua_risada.png')
    print('ok')
