import sys; sys.path.insert(0, '/root/cidade')
import rostos
from PIL import Image, ImageDraw
def suja(im):
    d = ImageDraw.Draw(im); c = '#5b2e14'
    for x, y, r in ((420, 800, 46), (470, 830, 34), (600, 790, 40), (640, 830, 28), (380, 760, 26), (560, 850, 30)):
        d.ellipse((x - r, y - r * 0.8, x + r, y + r * 0.8), fill=c)
    return im
iris, cs = rostos.CHARS['leo']
for ex in ('malicia', 'feliz', 'chocado', 'tenso', 'serio', 'segura'):
    for suf, kw in (('', {}), ('_p', {'pisca': True}), ('_f', {'fala': True}), ('_fp', {'fala': True, 'pisca': True})):
        im = rostos.rosto('leo', iris, cs, ex, **kw)
        # sujeira por baixo da boca: redesenha boca por cima
        base = suja(Image.new('RGBA', im.size, (0, 0, 0, 0)))
        base.alpha_composite(im); suja_top = base
        suja_top.save(f'/root/cidade/faces/leo_S{ex}{suf}.png')
print('ok')
