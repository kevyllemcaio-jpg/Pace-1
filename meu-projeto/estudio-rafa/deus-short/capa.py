import sys, math, cairo, io
from PIL import Image, ImageFilter
sys.argv = ['anim.py', 'test']
ns = {}
exec(open('anim.py').read(), ns)
W, H = ns['W'], ns['H']
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); ns['bg'](c, 'hall')
buf = io.BytesIO(); s.write_to_png(buf); buf.seek(0)
im = Image.open(buf).convert('RGB').filter(ImageFilter.GaussianBlur(14))
im.save('out/_bg.png')
s = cairo.ImageSurface.create_from_png('out/_bg.png'); c = cairo.Context(s)
GY = 1500
ns['glow'](c, 560, 900, 1000, ns['GOLD'], 0.45)
o = ns['stick'](c, 220, GY + 80, 1.3, 'dorian', {'e': 'w', 'b': 'up', 'm': 'l', 'look': (1, -1)}, arms=((14, 8), (60, 100)))
ns['glow'](c, o['R'][0] + 10, o['R'][1] - 25, 45, ns['GOLD'], 1); ns['circ'](c, o['R'][0] + 10, o['R'][1] - 25, 10, fill=ns['GOLD2'])
o2 = ns['stick'](c, 830, GY + 80, 1.4, 'kael', {'e': 'n', 'b': 'wor', 'm': 'w', 'sweat': True}, arms=((120, 150), (135, 200)), gl=1.0)
ns['orb'](c, 560, 730, 210, 1.3)
c.save(); c.translate(50, 290); c.rotate(math.radians(-8))
ns['text'](c, 'EXAGEREI?', 0, 0, 165, ns['YEL'], outline=ns['K'], ow=44, anchor='l')
c.restore()
s.write_to_png('out/capa.png')
Image.open('out/capa.png').convert('RGB').save('out/capa.jpg', quality=92)
