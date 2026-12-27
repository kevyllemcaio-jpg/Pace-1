# Capa no estilo "canal grande": fundo escuro com chamas, faixa vermelha pincelada,
# palavra-chave gigante brilhando, seta vermelha, interrogações, personagem recortado (fundo verde) e sombra dele ao fundo.
# uso: python3 capa_estilo.py render_verde.jpg saida.jpg "E SE VOCÊ" "FOSSE O" "GOJO?" [cor_chave r,g,b] [cor_aura r,g,b]
import sys, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import numpy as np

src, out, l1, l2, chave = sys.argv[1:6]
CK = tuple(int(v) for v in (sys.argv[6] if len(sys.argv) > 6 else "90,190,255").split(","))
AU = tuple(int(v) for v in (sys.argv[7] if len(sys.argv) > 7 else "150,80,255").split(","))
W, H = 1080, 1920
random.seed(7)
FB = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
FI = '/usr/share/fonts/opentype/inter/InterDisplay-BlackItalic.otf'

# ---------- recorte do personagem (chroma key) ----------
a = np.asarray(Image.open(src).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
verde = (g - np.maximum(r, b))
alpha = np.clip(255 - (verde - 40) * 4, 0, 255).astype(np.uint8)
a2 = a.copy(); sp = verde > 20; a2[..., 1] = np.where(sp, np.maximum(r, b), g)  # tira o verde da borda
pers = Image.fromarray(a2.astype(np.uint8)).convert('RGBA'); pers.putalpha(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8)))

# ---------- fundo ----------
bg = Image.new('RGB', (W, H)); d = ImageDraw.Draw(bg)
for y in range(H):
    t = y / H; d.line([(0, y), (W, y)], fill=(int(12 + 30 * t), int(10 + 8 * t), int(34 + 60 * t)))
fl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fd = ImageDraw.Draw(fl)
for i in range(90):  # chamas roxas subindo do chão
    x = random.uniform(-80, W + 80); h = random.uniform(250, 750); w = random.uniform(60, 160); y0 = H - random.uniform(0, 200)
    c = random.choice([AU, (90, 60, 230), (200, 120, 255)])
    fd.polygon([(x - w / 2, y0), (x + random.uniform(-60, 60), y0 - h), (x + w / 2, y0)], fill=c + (random.randint(40, 110),))
fl = fl.filter(ImageFilter.GaussianBlur(22)); bg.paste(fl, (0, 0), fl)
rk = ImageDraw.Draw(bg)
for i in range(9):  # pedras escuras
    x = random.uniform(0, W); y = H - random.uniform(0, 380); s = random.uniform(60, 170)
    rk.polygon([(x - s, y + s * 0.6), (x - s * 0.6, y - s * 0.5), (x + s * 0.2, y - s * 0.8), (x + s, y - s * 0.1), (x + s * 0.8, y + s * 0.7)], fill=(16, 12, 26))
sp_ = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sp_)
for i in range(70):
    x, y = random.uniform(0, W), random.uniform(0, H); rr = random.uniform(1.5, 4)
    sd.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(200, 170, 255, random.randint(120, 255)))
bg.paste(sp_, (0, 0), sp_); bg = bg.convert('RGBA')

def colar(img, im, x, y): img.alpha_composite(im, (int(x), int(y)))
def brilho(mask, cor, raio, forca=1.0):
    gl = Image.new('RGBA', mask.size, cor + (0,)); m = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(raio))
    gl.putalpha(m.point(lambda v: min(255, int(v * forca)))); return gl

# ---------- sombra do personagem ao fundo ----------
bb = pers.getbbox(); pc = pers.crop(bb)
fant = pc.resize((int(pc.width * 0.85), int(pc.height * 0.85)))
fa = fant.split()[3].point(lambda v: v * 0.28)
fant = Image.merge('RGBA', [Image.new('L', fant.size, 70), Image.new('L', fant.size, 60), Image.new('L', fant.size, 110), fa]).filter(ImageFilter.GaussianBlur(3))
colar(bg, fant, W - fant.width * 0.55, 700)

# ---------- interrogações ----------
qf = ImageFont.truetype(FB, 190)
for (x, y, s) in [(860, 1010, 0.75), (820, 1240, 1.0)]:
    f = ImageFont.truetype(FB, int(190 * s)); L = Image.new('RGBA', (int(260 * s), int(300 * s)), (0, 0, 0, 0)); q = ImageDraw.Draw(L)
    q.text((20, 0), "?", font=f, fill=(185, 150, 255, 255)); gl = brilho(L.split()[3], AU, 18, 1.4)
    colar(bg, gl, x, y); colar(bg, L, x, y)

# ---------- personagem grande + aura ----------
esc = W * 0.86 / pc.width; pg = pc.resize((int(pc.width * esc), int(pc.height * esc)), Image.LANCZOS)
px, py = (W - pg.width) // 2 - 40, 820
colar(bg, brilho(pg.split()[3], AU, 26, 2.2), px, py)
colar(bg, pg, px, py)
# poder roxo saindo da mão (ponto mais à direita do personagem)
mk = np.asarray(pg.split()[3]); ys, xs = np.nonzero(mk > 128); i = xs.argmax(); hx, hy = px + xs[i] - 40, py + ys[i]
orb = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(orb)
for rr, al in [(190, 50), (130, 90), (85, 160)]: od.ellipse([hx - rr, hy - rr, hx + rr, hy + rr], fill=AU + (al,))
orb = orb.filter(ImageFilter.GaussianBlur(30)); bg.alpha_composite(orb)
o2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(o2); od.ellipse([hx - 70, hy - 70, hx + 70, hy + 70], fill=(205, 150, 255, 255)); od.ellipse([hx - 38, hy - 38, hx + 38, hy + 38], fill=(255, 245, 255, 255))
bg.alpha_composite(o2.filter(ImageFilter.GaussianBlur(6)))

SETA = [(60, 860), (40, 1060), (150, 1150)]
# ---------- texto ----------
def texto(txt, font, y, fill, stroke=(16, 10, 30), sw=16, rot=-3, grad=None, glow=None, maxw=W - 90):
    f = font; tmp = ImageDraw.Draw(Image.new('L', (1, 1)))
    while True:
        bx = tmp.textbbox((0, 0), txt, font=f, stroke_width=sw)
        if bx[2] - bx[0] <= maxw or f.size < 60: break
        f = ImageFont.truetype(f.path, f.size - 8)
    w, h = bx[2] - bx[0] + 60, bx[3] - bx[1] + 60
    L = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = ImageDraw.Draw(L)
    q.text((30 - bx[0] + 8, 30 - bx[1] + 12), txt, font=f, fill=(0, 0, 0, 170), stroke_width=sw, stroke_fill=(0, 0, 0, 170))
    q.text((30 - bx[0], 30 - bx[1]), txt, font=f, fill=stroke, stroke_width=sw, stroke_fill=stroke)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).text((30 - bx[0], 30 - bx[1]), txt, font=f, fill=255)
    if grad:
        G = Image.new('RGBA', (w, h)); gd = ImageDraw.Draw(G)
        for yy in range(h): t = yy / h; gd.line([(0, yy), (w, yy)], fill=tuple(int(grad[0][k] * (1 - t) + grad[1][k] * t) for k in range(3)) + (255,))
        L.paste(G, (0, 0), m)
    else: L.paste(Image.new('RGBA', (w, h), fill + (255,)), (0, 0), m)
    L = L.rotate(rot, expand=True, resample=Image.BICUBIC); x0 = (W - L.width) // 2
    if glow:
        m2 = L.split()[3].point(lambda v: 255 if v > 200 else 0); pad = Image.new('L', (W, H), 0); pad.paste(m2, (x0, y))
        gl = Image.new('RGBA', (W, H), glow + (0,)); gl.putalpha(pad.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(26)).point(lambda v: min(255, int(v * 1.5)))); bg.alpha_composite(gl)
    colar(bg, L, x0, y); return L.height

# faixa vermelha pincelada atrás da 1ª linha
fx = Image.new('RGBA', (W, 260), (0, 0, 0, 0)); fd = ImageDraw.Draw(fx)
pts = [(30, 70)] + [(x, 40 + random.uniform(-25, 15)) for x in range(80, 1060, 60)] + [(1060, 120)] + [(x, 200 + random.uniform(-15, 30)) for x in range(1020, 40, -60)]
fd.polygon(pts, fill=(225, 20, 28, 255))
for i in range(14): y = random.uniform(50, 210); fd.line([(random.uniform(0, 200), y), (random.uniform(850, 1080), y + random.uniform(-10, 10))], fill=(255, 40, 40, 130), width=random.randint(3, 9))
fx = fx.rotate(-3, expand=False, resample=Image.BICUBIC); colar(bg, fx, 0, 40)
h1 = texto(l1, ImageFont.truetype(FB, 150), 50, (255, 255, 255), grad=((255, 255, 255), (205, 205, 215)))
h2 = texto(l2, ImageFont.truetype(FB, 150), 50 + h1 - 55, (255, 255, 255), grad=((255, 255, 255), (205, 205, 215)))
texto(chave, ImageFont.truetype(FI, 300), 50 + h1 + h2 - 110, CK, stroke=(10, 30, 90), sw=18, rot=-4, grad=((235, 250, 255), CK), glow=(40, 120, 255))

# seta vermelha curva: sai do canto esquerdo e aponta pro rosto
def seta(p0, p1, p2):
    pts = [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [k / 40 for k in range(41)]]
    tx, ty = p2[0] - p1[0], p2[1] - p1[1]; n = math.hypot(tx, ty); tx, ty = tx / n, ty / n; nx, ny = -ty, tx
    sd = ImageDraw.Draw(bg)
    for wdt, col, k in [(44, (20, 8, 20), 1.3), (28, (235, 25, 30), 1.0)]:
        sd.line(pts[:-4], fill=col, width=wdt, joint="curve")
        L, Wd = 75 * k, 52 * k; e = (p2[0] + tx * 10 * (k - 1), p2[1] + ty * 10 * (k - 1)); bse = (e[0] - tx * L, e[1] - ty * L)
        sd.polygon([e, (bse[0] + nx * Wd, bse[1] + ny * Wd), (bse[0] - nx * Wd, bse[1] - ny * Wd)], fill=col)
seta(SETA[0], SETA[1], SETA[2])
bg.convert('RGB').save(out, quality=93); print('ok', out)
