import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
W, H, FPS = 1080, 1920, 24; IN = '/root/escola/fr'; OUT = '/root/escola/cf'; os.makedirs(OUT, exist_ok=True)
F = lambda s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf', s)
SEG = [(0.0, 4.5, '2000', (255, 196, 90)), (4.5, 9.0, '2026', (90, 220, 255)), (9.0, 13.5, '2050', (255, 80, 240))]
def back(t): t = max(0, min(1, t)); c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
cache = {}
def ano(txt, glow):
    if txt in cache: return cache[txt]
    f = F(330); im = Image.new('RGBA', (1000, 460), (0, 0, 0, 0)); d = ImageDraw.Draw(im); bb = d.textbbox((0, 0), txt, font=f); x = (1000 - bb[2]) // 2 - bb[0]; y = (460 - bb[3]) // 2 - bb[1]
    g = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(g).text((x, y), txt, font=f, fill=glow + (255,), stroke_width=40, stroke_fill=glow + (255,)); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(30)))
    d.text((x + 10, y + 14), txt, font=f, fill=(20, 10, 30, 200), stroke_width=22, stroke_fill=(20, 10, 30, 200)); d.text((x, y), txt, font=f, fill=(255, 255, 255, 255), stroke_width=22, stroke_fill=(20, 10, 30, 255))
    cache[txt] = im; return im
N = int(13.5 * FPS)
for fi in range(N):
    t = fi / FPS; s = [x for x in SEG if x[0] <= t < x[1]][0]; lt = t - s[0]
    fr = Image.open(f'{IN}/f_{fi:04d}.png').convert('RGB')
    z = 1.0 + 0.08 * max(0, 1 - lt / 0.2)  # zoom-punch no corte
    w, h = fr.size; cw, ch = w / z, h / z; fr = fr.crop(((w - cw) / 2, (h - ch) / 2, (w + cw) / 2, (h + ch) / 2)).resize((W, H), Image.LANCZOS)
    fr = ImageEnhance.Contrast(ImageEnhance.Color(fr).enhance(1.35)).enhance(1.08).convert('RGBA')
    k = back(lt / 0.25); a = ano(s[2], s[3])
    if k > 0.02: A = a.resize((max(1, int(a.width * k)), max(1, int(a.height * k))), Image.LANCZOS); fr.alpha_composite(A, ((W - A.width) // 2, 230 - A.height // 2 + 60))
    fr.convert('RGB').save(f'{OUT}/c_{fi:04d}.jpg', quality=92)
print('ok')
