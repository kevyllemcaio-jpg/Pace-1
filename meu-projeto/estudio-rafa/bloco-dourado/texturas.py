from PIL import Image
import random
def tex(name, fn, seed):
    random.seed(seed); im = Image.new('RGB', (16, 16))
    for y in range(16):
        for x in range(16): im.putpixel((x, y), fn(x, y))
    im.save(f'/root/blocos/tx/{name}.png')
def var(c, a=18):
    k = random.randint(-a, a); return tuple(max(0, min(255, v + k)) for v in c)
G = (96, 176, 64); D = (134, 94, 62); S = (128, 130, 134)
tex('grama_topo', lambda x, y: var(G, 22), 1)
tex('grama_lado', lambda x, y: var(G, 20) if y < 3 or (y == 3 and random.random() < 0.5) else var(D, 16), 2)
tex('terra', lambda x, y: var(D, 18), 3)
tex('pedra', lambda x, y: var(S, 20) if random.random() > 0.12 else var((100, 102, 106), 8), 4)
tex('tronco_lado', lambda x, y: var((110, 78, 46) if x % 4 else (84, 58, 34), 10), 5)
tex('tronco_topo', lambda x, y: var((176, 136, 86) if ((x - 7.5) ** 2 + (y - 7.5) ** 2) ** .5 % 3 > 1 else (150, 112, 68), 8), 6)
tex('folhas', lambda x, y: var((58, 140, 52), 30) if random.random() > 0.15 else (36, 92, 34), 7)
def ouro(x, y):
    if x in (0, 15) or y in (0, 15): return (214, 150, 20)
    if x in (1, 14) or y in (1, 14): return (255, 236, 110)
    return var((252, 204, 46), 14) if random.random() > 0.1 else (255, 246, 160)
tex('ouro', ouro, 8)
im = Image.open('/root/blocos/tx/ouro.png')
for st, pts in ((1, [(3, 4), (4, 5), (5, 5), (6, 6), (6, 7), (7, 8)]), (2, [(3, 4), (4, 5), (5, 5), (6, 6), (6, 7), (7, 8), (8, 8), (9, 9), (10, 9), (11, 10), (7, 9), (6, 10), (6, 11), (5, 12), (9, 4), (9, 5), (8, 6), (8, 7), (10, 3)])):
    c = im.copy()
    for p in pts: c.putpixel(p, (60, 40, 10))
    c.save(f'/root/blocos/tx/ouro_r{st}.png')
print('ok')
