import json, subprocess, re, math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
FPS = 24; Wd, Hd = 1080, 1920
W = json.load(open('/root/escova/work/words.json'))
ST = {}
for w in W: ST.setdefault(w['seg'], w['inicio'])
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W[-1]['fim'] + 1.6]; TOT = B[-1]
NF = int(TOT * FPS)
FB = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
f_cap = ImageFont.truetype(FB, 96); f_big = ImageFont.truetype(FB, 150); f_tag = ImageFont.truetype(FB, 54); f_num = ImageFont.truetype(FB, 120); f_mid = ImageFont.truetype(FB, 84)
CHAVE = {'escova', 'escovas', 'armadilha', 'farinha', 'pista', 'unicórnio', 'café', 'gel', 'minha', 'azul', 'verde', 'nova', 'três', 'suspeitos', 'inocente', 'branco', 'ninguém', 'molhada', 'boneca', 'leo', 'meses', 'própria', 'criança', 'água', 'reputação', 'sobrancelha'}
def limpa(s): return re.sub(r'[^\wÀ-ú]', '', s.lower())
# agrupa palavras: ate 2 palavras / 13 letras, dentro do mesmo segmento
G = []
for sg in range(NS):
    ws = [w for w in W if w['seg'] == sg]; cur = []
    for w in ws:
        txt = ' '.join(x['texto'] for x in cur + [w])
        if cur and (len(cur) >= 2 or len(txt) > 13 or cur[-1]['texto'][-1] in ',.:!?…' or (len(cur) >= 1 and limpa(cur[-1]['texto']) in ('um', 'dois', 'três') and any(limpa(x['texto']) == 'número' for x in cur))):
            G.append(cur); cur = []
        cur.append(w)
    if cur: G.append(cur)
GT = []
for i, g in enumerate(G):
    a = g[0]['inicio']; b = G[i + 1][0]['inicio'] if i + 1 < len(G) and G[i + 1][0]['seg'] == g[0]['seg'] else g[-1]['fim'] + 0.25
    GT.append((a, b, g))
TAG = {'NINA': ('NINA', '#ff5fb8'), 'PAI': ('PAI', '#e8323c'), 'LEO': ('LEO', '#2f9e44')}
PISTA = {4: 1, 7: 2, 9: 3}
def texto_borda(d, xy, s, f, fill, sw=10, anchor='mm'):
    d.text(xy, s, font=f, fill=fill, stroke_width=sw, stroke_fill='black', anchor=anchor)
def legenda(im, t):
    for a, b, g in GT:
        if a <= t < b:
            d = ImageDraw.Draw(im); words = [w['texto'].upper().strip(',.:') for w in g]
            k = min(1, (t - a) / 0.09); sc = 0.75 + 0.25 * k
            f = ImageFont.truetype(FB, int(96 * sc)) if sc < 1 else f_cap
            parts = [(x, '#ffe14a' if limpa(w['texto']) in CHAVE else 'white') for x, w in zip(words, g)]
            tot = sum(d.textlength(p + ' ', font=f) for p, _ in parts) - d.textlength(' ', font=f)
            x = Wd / 2 - tot / 2; y = 430
            for p, c in parts:
                d.text((x, y), p, font=f, fill=c, stroke_width=11, stroke_fill='black', anchor='lm'); x += d.textlength(p + ' ', font=f)
            return
def frame(fi):
    t = fi / FPS; sg = max(k for k in range(NS) if B[k] <= t) if t < TOT else NS - 1; tl = t - B[sg]
    src = f'/root/escova/fr/f_{min(fi, NF - 1):04d}.png'
    im = Image.open(src).convert('RGB').resize((Wd, Hd), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.35); im = ImageEnhance.Contrast(im).enhance(1.08)
    # zoom-punch no corte (mais forte em reacoes)
    forte = sg in (4, 13, 14, 15, 16, 17, 19, 21)
    z = 1 + (0.14 if forte else 0.06) * math.exp(-tl / 0.12)
    if z > 1.002:
        w2, h2 = int(Wd / z), int(Hd / z); im = im.crop(((Wd - w2) // 2, (Hd - h2) // 2, (Wd + w2) // 2, (Hd + h2) // 2)).resize((Wd, Hd), Image.BILINEAR)
    if tl < 0.05 and sg > 0:  # flash branco curto no corte
        im = Image.blend(im, Image.new('RGB', im.size, 'white'), 0.35)
    d = ImageDraw.Draw(im)
    v = next((w['v'] for w in W if w['seg'] == sg), 'N')
    if v in TAG:
        nm, c = TAG[v]; tw = d.textlength(nm, font=f_tag)
        d.rounded_rectangle((60, 1480, 60 + tw + 60, 1580), 26, fill=c, outline='black', width=6)
        d.text((90, 1530), nm, font=f_tag, fill='white', anchor='lm', stroke_width=3, stroke_fill='black')
    if sg in PISTA:
        n = PISTA[sg]; k = min(1, tl / 0.15); r = int(95 * (0.5 + 0.5 * k)); cx, cy = 910, 175
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill='#e8323c', outline='white', width=10)
        d.text((cx, cy + 4), str(n), font=f_num, fill='white', anchor='mm', stroke_width=4, stroke_fill='black')
        texto_borda(d, (cx - 150, cy), 'PISTA', f_tag, 'white', 7)
    if sg == 11 or sg == 12:
        y0 = 1640
        for i, (nm, c) in enumerate([('NINA', '#ff5fb8'), ('PAI', '#e8323c'), ('LEO', '#2f9e44')]):
            if tl > 0.25 * i:
                x0 = 120 + i * 300; d.rounded_rectangle((x0, y0, x0 + 240, y0 + 90), 22, fill=c, outline='black', width=6)
                d.text((x0 + 120, y0 + 45), nm, font=f_tag, fill='white', anchor='mm', stroke_width=3, stroke_fill='black')
                d.text((x0 + 120, y0 - 50), '?', font=f_mid, fill='#ffe14a', anchor='mm', stroke_width=8, stroke_fill='black')
    if sg == 22:
        k = min(1, tl / 0.2)
        ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        od.rectangle((0, 1250, Wd, 1820), fill=(0, 0, 0, int(140 * k))); im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(im)
        if tl > 0.15:
            d.rounded_rectangle((70, 1300, 1010, 1470), 40, fill='#2f9e44', outline='white', width=8); d.text((540, 1385), 'TROCA 🪥'.replace('🪥', ''), font=f_big, fill='white', anchor='mm', stroke_width=8, stroke_fill='black')
            texto_borda(d, (540, 1530), 'OU', f_mid, '#ffe14a', 8)
            d.rounded_rectangle((70, 1600, 1010, 1770), 40, fill='#e8323c', outline='white', width=8); d.text((540, 1685), 'JOGA FORA', font=f_big, fill='white', anchor='mm', stroke_width=8, stroke_fill='black')
    if sg != 22: legenda(im, t)
    else:
        if tl < 1.3: legenda(im, t)
        else: texto_borda(d, (540, 430), 'COMENTA 👇'.replace(' 👇', '!'), f_cap, 'white', 11)
    return im
if __name__ == '__main__':
    if len(sys.argv) > 1:
        for s in sys.argv[1:]: frame(int(float(s) * FPS)).save(f'/root/escova/out/prev_{s}.jpg', quality=88)
        sys.exit()
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{Wd}x{Hd}', '-r', str(FPS), '-i', '-', '-i', '/root/escova/out/mix.wav',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', '/root/escova/out/escova.mp4'], stdin=subprocess.PIPE)
    for fi in range(NF): p.stdin.write(frame(fi).tobytes())
    p.stdin.close(); p.wait(); print('ok', NF)
