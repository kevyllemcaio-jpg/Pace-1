import json, subprocess, re, math, sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
FPS = 24; Wd, Hd = 1080, 1920
W = json.load(open('/root/flutua/work/words.json'))
FALA = json.load(open('/root/flutua/fala.json'))
for sg, f in enumerate(FALA):
    toks = [x for x in f['t'].replace('…', '… ').split() if re.sub(r'[^\wÀ-ú]', '', x)]
    ws = [w for w in W if w['seg'] == sg]
    if len(toks) == len(ws):
        for w, tk in zip(ws, toks): w['texto'] = tk
ST = {}
for w in W: ST.setdefault(w['seg'], w['inicio'])
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W[-1]['fim'] + 1.6]; TOT = B[-1]; NF = int(TOT * FPS)
FB = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
f_cap = ImageFont.truetype(FB, 84); f_tag = ImageFont.truetype(FB, 54); f_big = ImageFont.truetype(FB, 118); f_mid = ImageFont.truetype(FB, 80)
CHAVE = {'mentira', 'flutuando', 'nunca', 'bolo', 'sumiu', 'leo', 'chocolate', 'batom', 'pombo', 'prédios', 'verdade', 'eu', 'lixo', 'merece', 'chão', 'mente'}
def limpa(s): return re.sub(r'[^\wÀ-ú]', '', s.lower())
G = []
for sg in range(NS):
    ws = [w for w in W if w['seg'] == sg]; cur = []
    for w in ws:
        txt = ' '.join(x['texto'] for x in cur + [w])
        if cur and (len(cur) >= 3 or len(txt) > 20 or cur[-1]['texto'][-1] in ',.!?…'):
            G.append(cur); cur = []
        cur.append(w)
    if cur: G.append(cur)
GT = []
for i, g in enumerate(G):
    a = g[0]['inicio']; b = G[i + 1][0]['inicio'] if i + 1 < len(G) and G[i + 1][0]['seg'] == g[0]['seg'] else g[-1]['fim'] + 0.3
    nx = [w['inicio'] for w in W if w['seg'] > g[0]['seg']]
    if nx: b = min(b, nx[0] - 0.05)
    GT.append((a, b, g))
def legenda(im, t, y0=1130):
    for a, b, g in GT:
        if a <= t < b:
            d = ImageDraw.Draw(im); k = min(1, (t - a) / 0.08); f = ImageFont.truetype(FB, int(84 * (0.8 + 0.2 * k)))
            words = [(w['texto'].upper(), '#ffe14a' if limpa(w['texto']) in CHAVE else 'white') for w in g]
            linhas = [words]
            if len(' '.join(x for x, _ in words)) > 12 and len(words) > 1:
                best = min(range(1, len(words)), key=lambda c: abs(len(' '.join(x for x, _ in words[:c])) - len(' '.join(x for x, _ in words[c:]))))
                linhas = [words[:best], words[best:]]
            lh = 96; y = y0 - (len(linhas) - 1) * lh / 2
            for ln in linhas:
                tot = sum(d.textlength(p + ' ', font=f) for p, _ in ln) - d.textlength(' ', font=f); x = Wd / 2 - tot / 2
                for p, c in ln:
                    d.text((x, y), p, font=f, fill=c, stroke_width=10, stroke_fill='black', anchor='lm'); x += d.textlength(p + ' ', font=f)
                y += lh
            return
def frame(fi):
    t = fi / FPS; sg = max(k for k in range(NS) if B[k] <= t) if t < TOT else NS - 1; tl = t - B[sg]
    im = Image.open(f'/root/flutua/fr/f_{min(fi, NF - 1):04d}.png').convert('RGB').resize((Wd, Hd), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.18); im = ImageEnhance.Contrast(im).enhance(1.05); im = ImageEnhance.Sharpness(im).enhance(1.3)
    forte = sg in (0, 5, 8, 11, 14, 15)
    z = 1 + (0.12 if forte else 0.05) * math.exp(-tl / 0.12)
    if z > 1.002:
        w2, h2 = int(Wd / z), int(Hd / z); im = im.crop(((Wd - w2) // 2, (Hd - h2) // 2, (Wd + w2) // 2, (Hd + h2) // 2)).resize((Wd, Hd), Image.BILINEAR)
    if tl < 0.05 and sg > 0: im = Image.blend(im, Image.new('RGB', im.size, 'white'), 0.3)
    d = ImageDraw.Draw(im)
    v = next((w['v'] for w in W if w['seg'] == sg), 'N')
    TAG = {'LEO': ('LEO', '#2f9e44'), 'RAFA': ('RAFA', '#2a5bff'), 'NARR': ('NARRADOR', '#333a48')}
    if v in TAG and not (sg == NS - 1 and tl > 1.0):
        nm, cor = TAG[v]; tw = d.textlength(nm, font=f_tag); d.rounded_rectangle((60, 1500, 60 + tw + 60, 1600), 26, fill=cor, outline='black', width=6)
        d.text((90, 1550), nm, font=f_tag, fill='white', anchor='lm', stroke_width=3, stroke_fill='black')
    if sg == NS - 1 and tl > 1.0:
        k = min(1, (tl - 1.0) / 0.2)
        ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov); od.rectangle((0, 1240, Wd, 1840), fill=(0, 0, 0, int(140 * k)))
        im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(im)
        d.rounded_rectangle((90, 1290, 990, 1450), 40, fill='#2f9e44', outline='white', width=8); d.text((540, 1370), 'MERECE', font=f_big, fill='white', anchor='mm', stroke_width=8, stroke_fill='black')
        d.text((540, 1520), 'OU', font=f_mid, fill='#ffe14a', anchor='mm', stroke_width=8, stroke_fill='black')
        d.rounded_rectangle((90, 1590, 990, 1750), 40, fill='#e8323c', outline='white', width=8); d.text((540, 1670), 'NÃO MERECE', font=f_big if False else ImageFont.truetype(FB, 100), fill='white', anchor='mm', stroke_width=8, stroke_fill='black')
        d.text((540, 1000), 'COMENTA!', font=f_cap, fill='white', anchor='mm', stroke_width=10, stroke_fill='black')
    else: legenda(im, t)
    return im
if __name__ == '__main__':
    if len(sys.argv) > 1:
        for s in sys.argv[1:]: frame(int(float(s) * FPS)).save(f'/root/flutua/out/prev_{s}.jpg', quality=88)
        sys.exit()
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{Wd}x{Hd}', '-r', str(FPS), '-i', '-', '-i', '/root/flutua/out/mix.wav',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', '/root/flutua/out/flutua.mp4'], stdin=subprocess.PIPE)
    for fi in range(NF): p.stdin.write(frame(fi).tobytes())
    p.stdin.close(); p.wait(); print('ok', NF)
