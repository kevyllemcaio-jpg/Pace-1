# Monta os trechos dos jogos (vídeo horizontal 1920x1080) a partir das gravações + narração com tempos por palavra.
# uso: python3 montar.py  -> publicacao/rafa/jogos-offline-<nome>.mp4
import json, os, subprocess, sys, unicodedata, numpy as np, wave
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.dirname(os.path.abspath(__file__)); NAR = f'{R}/../publicacao/narracoes/jogos-offline'
UP = '/root/.claude/uploads/d6f704b6-44d8-5fa3-9392-fcd8bdbee954'
W, H, FPS, SR = 1920, 1080, 30, 44100
TMP = '/tmp/claude-0/s/956590678397/scratchpad/jo'; os.makedirs(TMP, exist_ok=True)
FB = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
FK = [f for f in ['/usr/share/fonts/opentype/inter/Inter-Black.otf', FB] if os.path.exists(f)][0]
norm = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()

SEG = [
 dict(n=7, nome='SHADOW FIGHT 2', tag='LUTA', voz='04-n7-shadowfight2', src=f'{UP}/54dd5511-596763.mp4', crop='980:552:149:4',
      tiros=[('começando', 49.3), ('aquelas', 13.2), ('arma', 24.0), ('armadura', 33.2), ('chefão', 18.7), ('história', 0.6),
             ('você', 23.2), ('internet', 28.6), ('jogo', 36.5), ('viciou', 46.7)],
      pops=[('sombras', 'SÓ SOMBRA?'), ('internet', '✈ 100% OFFLINE'), ('viciou', 'VICIOU MEIO BRASIL')]),
 dict(n=6, nome='INTO THE DEAD 2', tag='TERROR', voz='05-n6-intothedead2', src=f'{UP}/f84cada5-596782.mp4', crop='980:552:149:4',
      tiros=[('no', 21.3), ('dead', 12.4, (1.4, .62, .38)), ('isso', 24.5), ('terror', 13.6, (1.4, .62, .38)), ('corre', 22.1), ('atira', 31.0), ('desvia', 37.5),
             ('tensão', 29.2), ('offline', 16.25, (1.4, .62, .38)), ('graça', 33.3, (1.4, .62, .38))],
      pops=[('terror', 'CARA DE FILME'), ('offline', '✈ 100% OFFLINE'), ('graça', 'COMEÇA DE GRAÇA')]),
]
SEG += [
 dict(n=5, nome='GRIMVALOR', tag='AÇÃO', voz='06-n5-grimvalor', src=f'{UP}/751fca5f-596816.mp4', crop='980:552:149:4',
      tiros=[('grimvalor', 24.4), ('esse', 0.4), ('parece', 13.4), ('steam', 6.4), ('celular', 22.4), ('combate', 19.4),
             ('preciso', 20.4), ('mundo', 1.4), ('chefe', 23.3), ('primeiros', 11.4)],
      pops=[('steam', 'CARA DE JOGO DE PC'), ('celular', '✈ 100% OFFLINE'), ('primeiros', 'COMEÇA GRÁTIS')]),
 dict(n=4, nome='DEAD CELLS', tag='ROGUELIKE', voz='07-n4-deadcells', src=f'{UP}/4b9c8049-596817.mp4', crop='980:552:148:4',
      tiros=[('dead', 49.4), ('esse', 12.4), ('console', 17.4), ('mesmo', 18.2), ('prêmio', 26.4), ('pc', 28.4),
             ('portado', 34.4), ('celular', 42.4), ('liso', 44.2), ('offline', 24.4)],
      pops=[('prêmio', 'PREMIADO NO PC E PS4'), ('offline', '✈ 100% OFFLINE')]),
 dict(n=3, nome='OCEANHORN 2', tag='AVENTURA', voz='09-n3-oceanhorn2', src=f'{UP}/24d3a05e-596818.mp4', crop='980:552:149:4',
      tiros=[('no', 12.4), ('olha', 2.4), ('switch', 14.4), ('você', 4.4), ('mundo', 26.4), ('aventura', 20.4),
             ('dublado', 8.4), ('bolso', 5.4), ('internet', 28.4)],
      pops=[('switch', 'PARECE SWITCH'), ('internet', '✈ 100% OFFLINE')]),
 dict(n=2, nome='DANDARA', tag='METROIDVANIA', voz='10-n2-dandara', src=f'{UP}/89fad1bd-596819.mp4', crop='924:520:174:2',
      tiros=[('agora', 26.4), ('orgulho', 22.4), ('dandara', 27.4), ('feito', 34.4), ('jeito', 50.4), ('você', 51.4),
             ('nunca', 53.4), ('arte', 16.4), ('trilha', 58.4), ('show', 60.4), ('metroidvania', 33.4), ('offline', 55.4)],
      pops=[('orgulho', 'FEITO NO BRASIL'), ('offline', '✈ 100% OFFLINE')]),
 dict(n=1, nome='GRID AUTOSPORT', tag='CORRIDA', voz='11-n1-grid', src=f'{UP}/4a567e10-596822.mp4', crop='1080:606:0:1',
      tiros=[('e', 2.4), ('pausa', 8.4), ('isso', 0.4), ('mesmo', 5.4), ('inteirinho', 9.4), ('gráfico', 14.2), ('física', 15.0, (1.35, .5, .45)),
             ('campeonato', 12.4), ('tudo', 3.4, (1.35, .5, .45)), ('quando', 17.4), ('acreditei', 19.6), ('pago', 6.4, (1.35, .5, .45)), ('mais', 10.4),
             ('existe', 13.4, (1.35, .5, .45))],
      pops=[('celular', 'ISSO É CELULAR?!'), ('offline', '✈ 100% OFFLINE'), ('pago', 'É PAGO')]),
]
SEG += [
 dict(n='abre', card=False, voz=['00-gancho', '01-promessa', '02-regra', '03-antecipa'],
      tiros=[('esse', ('gr', 14.2)), ('celular', ('gr', 9.4)), ('modo', ('gr', 2.4)), ('internet', ('gr', 17.4)), ('print', ('gr', 15.0, ), (1.35, .5, .45)),
             ('eu', ('sf', 24.0)), ('monte', ('itd', 24.2), (1.3, .6, .4)), ('achar', ('gv', 20.4)), ('parecem', ('dc', 17.4)), ('console', ('oh', 2.4)),
             ('número', ('dd', 51.4)), ('graça', ('gr', 19.6)), ('cola', ('gr', 9.4), (1.35, .5, .45)),
             ('regra', ('oh', 12.4)), ('offline', ('dd', 55.4)), ('ônibus', ('gv', 13.4)), ('avião', ('dc', 26.4)), ('banheiro', ('itd', 31.0)),
             ('internet', ('sf', 28.6)), ('vou', ('sf', 49.3)), ('até', ('gr', 14.2), (1.3, .5, .45)),
             ('número', ('dd', 16.4)), ('parece', ('gr', 3.4)), ('antes', ('sf', 36.5)), ('fala', ('itd', 37.5)), ('qual', ('dc', 42.4)), ('bora', ('sf', 46.7))],
      pops=[('celular', 'ISSO É CELULAR'), ('avião', '✈ MODO AVIÃO'), ('print', 'NÃO É PS5'), ('7', '7 JOGOS OFFLINE'), ('console', 'CARA DE CONSOLE'),
            ('offline', '✈ 100% OFFLINE'), ('ônibus', 'ÔNIBUS • AVIÃO • BANHEIRO'), ('vou', 'DO #7 AO #1'), ('brasileiro', '#2 É BRASILEIRO'),
            ('ps', '#1 = PS4 NO BOLSO'), ('comentários', 'QUAL VOCÊ JÁ JOGOU?')]),
 dict(n='like', card=False, voz='08-like',
      tiros=[('se', ('oh', 26.4)), ('like', ('dc', 12.4)), ('3', ('dd', 58.4)), ('nível', ('gr', 12.4)), ('número', ('gr', 19.6), (1.35, .5, .45))],
      pops=[('like', 'DEIXA O LIKE'), ('3', 'TOP 3 É OUTRO NÍVEL')]),
 dict(n='fim', card=False, voz=['12-encerramento-a', '13-encerramento-b'], fim=11.0,
      tiros=[('esses', ('sf', 49.3)), ('baixou', ('gv', 24.4)), ('vídeo', ('dc', 49.4)), ('agora', ('oh', 14.4)), ('inscreve', ('dd', 27.4)),
             ('semana', ('gr', 2.4)), ('perder', ('gv', 19.4)), ('mais', ('gv', 22.4)), ('online', ('dc', 12.4)), ('clica', ('oh', 5.4)),
             ('valeu', ('gr', 9.4))],
      pops=[('7', 'ESSES SÃO OS 7'), ('inscreve', 'INSCREVA-SE'), ('semana', 'JOGO NOVO TODA SEMANA'), ('clica', 'ASSISTA ESSE AQUI')]),
]
CARD = 1.0

def palavras(al):
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    out, cur = [], None
    for c, a, b in zip(ch, st, en):
        if c.isalnum() or c in "-'":
            if cur is None: cur = {'t': '', 'a': a, 'b': b}
            cur['t'] += c; cur['b'] = b
        elif cur: out.append(cur); cur = None
    if cur: out.append(cur)
    return out

def acha(pal, w, depois=-1):
    for i, p in enumerate(pal):
        if i > depois and norm(p['t']) == norm(w): return i
    sys.exit(f'palavra não achada: {w}')

def fonte(px, f=FK): return ImageFont.truetype(f, px)

def card_frames(seg, pasta):
    os.makedirs(pasta, exist_ok=True)
    N = int(CARD * FPS)
    for k in range(N):
        t = k / (N - 1)
        im = Image.new('RGB', (W, H), (8, 8, 14)); d = ImageDraw.Draw(im)
        # faixas diagonais
        for i in range(-4, 14):
            x = int(i * 220 + t * 160)
            d.polygon([(x, 0), (x + 90, 0), (x - 400, H), (x - 490, H)], fill=(18, 16, 30))
        e = min(1, t / 0.25); e = 1 - (1 - e) ** 3
        num = f'#{seg["n"]}'; fn = fonte(int(420 * (1.5 - 0.5 * e)))
        bb = d.textbbox((0, 0), num, font=fn); nw, nh = bb[2] - bb[0], bb[3] - bb[1]
        d.text((W // 2 - nw // 2 - bb[0], 330 - nh // 2 - bb[1]), num, font=fn, fill=(255, 210, 0), stroke_width=10, stroke_fill=(0, 0, 0))
        e2 = min(1, max(0, (t - 0.18) / 0.25)); e2 = 1 - (1 - e2) ** 3
        fn2 = fonte(150); bb = d.textbbox((0, 0), seg['nome'], font=fn2); tw = bb[2] - bb[0]
        x = int(W // 2 - tw // 2 + (1 - e2) * 900)
        if e2 > 0: d.text((x - bb[0], 640), seg['nome'], font=fn2, fill=(255, 255, 255), stroke_width=8, stroke_fill=(0, 0, 0))
        e3 = min(1, max(0, (t - 0.35) / 0.2))
        if e3 > 0:
            tg = f'{seg["tag"]}  •  OFFLINE'; fn3 = fonte(58, FB); bb = d.textbbox((0, 0), tg, font=fn3); gw = bb[2] - bb[0]
            bx = W // 2 - gw // 2 - 34; d.rounded_rectangle([bx, 850, bx + gw + 68, 940], 22, fill=(int(229 * e3), int(57 * e3), int(53 * e3)))
            d.text((W // 2 - gw // 2 - bb[0], 895 - (bb[3] + bb[1]) // 2), tg, font=fn3, fill=(255, 255, 255))
        im.save(f'{pasta}/c{k:03d}.png')

def placa(seg, path):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fn = fonte(64); t1 = f'#{seg["n"]}'; t2 = seg['nome']
    b1 = d.textbbox((0, 0), t1, font=fn); b2 = d.textbbox((0, 0), t2, font=fn)
    w1 = b1[2] - b1[0]; w2 = b2[2] - b2[0]; x, y, h = 60, 940, 92
    d.rounded_rectangle([x, y, x + w1 + 48, y + h], 18, fill=(255, 210, 0, 255))
    d.text((x + 24 - b1[0], y + h // 2 - (b1[3] + b1[1]) // 2), t1, font=fn, fill=(0, 0, 0))
    x2 = x + w1 + 60
    d.rounded_rectangle([x2, y, x2 + w2 + 52, y + h], 18, fill=(10, 10, 16, 225))
    d.text((x2 + 26 - b2[0], y + h // 2 - (b2[3] + b2[1]) // 2), t2, font=fn, fill=(255, 255, 255))
    im.save(path)

def pop(txt, path):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fe = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 96) if '✈' in txt else None
    fn = fonte(110)
    pre, txt2 = ('✈ ', txt[2:]) if txt.startswith('✈') else ('', txt)
    bb = d.textbbox((0, 0), txt2, font=fn); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw = (d.textbbox((0, 0), '✈', font=fe)[2] + 30) if pre else 0
    bw = tw + pw + 90; bx = W // 2 - bw // 2; by = 120
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([bx + 10, by + 14, bx + bw + 10, by + th + 94], 28, fill=(0, 0, 0, 150))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(12))); d = ImageDraw.Draw(im)
    d.rounded_rectangle([bx, by, bx + bw, by + th + 80], 28, fill=(229, 57, 53, 255))
    if pre: d.text((bx + 45, by + 40 + th // 2 - 52), '✈', font=fe, fill=(255, 255, 255))
    d.text((bx + 45 + pw - bb[0], by + 40 - bb[1]), txt2, font=fn, fill=(255, 255, 255))
    im.save(path)

_PRETO = {}
def pretos(src):
    if src not in _PRETO:
        r = subprocess.run(['ffmpeg', '-i', src, '-vf', 'blackdetect=d=0.03:pix_th=0.12', '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
        import re
        _PRETO[src] = [(float(x), float(y)) for x, y in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r)]
    return _PRETO[src]

def tiro(src, crop, s, dur, out, k, zf=None):
    for a0, b0 in pretos(src):  # nunca deixa o plano cair num trecho preto do vídeo original
        if a0 < s + dur + 0.1 and b0 > s:
            s = (b0 + 0.05) if (b0 - s) < (s + dur - a0) and b0 > s and a0 <= s else max(0, a0 - dur - 0.15)
    z0, z1 = (1.02, 1.10) if k % 2 == 0 else (1.10, 1.03)
    cx, cy = .5, .5
    if zf: z0, z1, cx, cy = zf[0], zf[0] + 0.06, zf[1], zf[2]
    n = max(2, round(dur * FPS))
    vf = (f"crop={crop},scale=3840:2160:flags=lanczos,"
          f"zoompan=z='{z0}+({z1}-{z0})*on/{n}':x='iw*{cx}-(iw/zoom/2)':y='ih*{cy}-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
          f"eq=saturation=1.28:contrast=1.06,unsharp=5:5:0.7,setsar=1")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{s:.3f}', '-i', src, '-t', f'{dur + 0.2:.3f}', '-vf', vf,
                    '-frames:v', str(n), '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out], check=True)
    return n

def tom(f, d, g=1.0, tipo='sin'):
    t = np.arange(int(d * SR)) / SR
    return g * (np.sin(2 * np.pi * f * t) if tipo == 'sin' else 2 * ((f * t) % 1) - 1)

def musica(dur, bpm=124):
    x = np.zeros(int(dur * SR) + SR); b = 60 / bpm; rng = np.random.default_rng(3)
    bass = [55.0, 55.0, 43.65, 49.0]  # Lá menor - Fá - Sol
    i = 0; t = 0.0
    while t < dur:
        p = int(t * SR); bar = int(t / (4 * b)) % 4
        if i % 2 == 0:  # bumbo
            n = int(0.28 * SR); tt = np.arange(n) / SR
            k = np.sin(2 * np.pi * (48 + 110 * np.exp(-tt * 28)) * tt) * np.exp(-tt * 9); x[p:p + n] += 0.9 * k
        n = int(0.05 * SR); h = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 90); h = np.diff(h, prepend=0)
        x[p + int(b / 4 * SR): p + int(b / 4 * SR) + n] += 0.18 * h  # chimbal no contratempo
        if i % 4 == 2:  # palma
            n = int(0.18 * SR); c = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 22); x[p:p + n] += 0.32 * np.diff(c, prepend=0)
        f = bass[bar]; n = int(b / 2 * SR); s = tom(f, b / 2, 1, 'saw') * np.exp(-np.arange(n) / SR * 5)
        s = np.convolve(s, np.ones(24) / 24, 'same'); x[p:p + n] += 0.35 * s
        x[p + n: p + 2 * n] += 0.25 * np.convolve(tom(f * 2, b / 2, 1, 'saw') * np.exp(-np.arange(n) / SR * 7), np.ones(30) / 30, 'same')
        t += b / 2; i += 1
    return x[:int(dur * SR)]

def whoosh(d=0.45, up=True):
    n = int(d * SR); r = np.random.default_rng(7).standard_normal(n); e = np.sin(np.pi * np.arange(n) / n) ** 2
    k = np.linspace(3, 60, n) if up else np.linspace(60, 3, n); y = np.zeros(n); acc = 0
    for i in range(n): acc += (r[i] - acc) / k[i]; y[i] = acc
    return y * e * 3

def impacto():
    n = int(0.5 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (40 + 90 * np.exp(-t * 20)) * t) * np.exp(-t * 7)

FONTES = {'sf': (f'{UP}/54dd5511-596763.mp4', '980:552:149:4'), 'itd': (f'{UP}/f84cada5-596782.mp4', '980:552:149:4'),
          'gv': (f'{UP}/751fca5f-596816.mp4', '980:552:149:4'), 'dc': (f'{UP}/4b9c8049-596817.mp4', '980:552:148:4'),
          'oh': (f'{UP}/24d3a05e-596818.mp4', '980:552:149:4'), 'dd': (f'{UP}/89fad1bd-596819.mp4', '924:520:174:2'),
          'gr': (f'{UP}/4a567e10-596822.mp4', '1080:606:0:1')}

def voz(seg, pasta):
    vs = seg['voz'] if isinstance(seg['voz'], list) else [seg['voz']]
    if len(vs) == 1: return json.load(open(f'{NAR}/{vs[0]}.json')), f'{NAR}/{vs[0]}.mp3'
    GAP = 0.35; al = {'characters': [], 'character_start_times_seconds': [], 'character_end_times_seconds': []}; off = 0; partes = []
    for v in vs:
        a = json.load(open(f'{NAR}/{v}.json'))
        al['characters'] += a['characters'] + [' ']
        al['character_start_times_seconds'] += [x + off for x in a['character_start_times_seconds']] + [off + a['character_end_times_seconds'][-1]]
        al['character_end_times_seconds'] += [x + off for x in a['character_end_times_seconds']] + [off + a['character_end_times_seconds'][-1]]
        d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{NAR}/{v}.mp3'], capture_output=True, text=True).stdout)
        partes.append((v, off)); off += d + GAP
    fl = ''.join(f'[{i}:a]adelay={int(o * 1000)}:all=1[a{i}];' for i, (v, o) in enumerate(partes)) + ''.join(f'[a{i}]' for i in range(len(partes))) + f'amix=inputs={len(partes)}:normalize=0'
    ins = sum([['-i', f'{NAR}/{v}.mp3'] for v, o in partes], [])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', fl, '-ac', '1', '-ar', str(SR), f'{pasta}/voz.wav'], check=True)
    al['character_end_times_seconds'][-1] = al['character_end_times_seconds'][-2]
    return al, f'{pasta}/voz.wav'

def telafinal(path):
    im = Image.new('RGBA', (W, H), (6, 6, 12, 200)); d = ImageDraw.Draw(im)
    fn = fonte(96); t = 'ASSISTA TAMBÉM'; bb = d.textbbox((0, 0), t, font=fn)
    d.text((W // 2 - (bb[2] - bb[0]) // 2 - bb[0], 110), t, font=fn, fill=(255, 210, 0), stroke_width=6, stroke_fill=(0, 0, 0))
    d.rounded_rectangle([170, 330, 170 + 860, 330 + 484], 26, outline=(255, 255, 255), width=8)
    d.ellipse([1300, 380, 1300 + 380, 380 + 380], outline=(255, 255, 255), width=8)
    fn2 = fonte(64); t2 = 'INSCREVA-SE'; bb = d.textbbox((0, 0), t2, font=fn2); bw = bb[2] - bb[0]
    d.rounded_rectangle([1490 - bw // 2 - 30, 800, 1490 + bw // 2 + 30, 890], 20, fill=(229, 57, 53))
    d.text((1490 - bw // 2 - bb[0], 845 - (bb[3] + bb[1]) // 2), t2, font=fn2, fill=(255, 255, 255))
    im.save(path)

def segmento(seg):
    pasta = f'{TMP}/{seg["n"]}'; os.makedirs(pasta, exist_ok=True)
    temcard = seg.get('card', True); CD = CARD if temcard else 0.0
    al, vozpath = voz(seg, pasta); pal = palavras(al)
    vdur = al['character_end_times_seconds'][-1]; T0 = (CARD - 0.1) if temcard else 0.15; vend = T0 + vdur + 0.6
    tot = vend + seg.get('fim', 0)
    # cortes por palavra
    idx = -1; marcas = []
    for w, s, *zf in seg['tiros']:
        idx = acha(pal, w, idx); marcas.append((T0 + pal[idx]['a'] - 0.04, s, zf[0] if zf else None))
    marcas[0] = (CD,) + marcas[0][1:]
    lista = []
    if temcard:
        card_frames(seg, f'{pasta}/card')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-i', f'{pasta}/card/c%03d.png', '-c:v', 'libx264', '-crf', '12',
                        '-pix_fmt', 'yuv420p', f'{pasta}/t00.mp4'], check=True)
        lista = [f'{pasta}/t00.mp4']
    fr = int(CD * FPS); cortes = []
    for k, (a, s, zf) in enumerate(marcas):
        b = marcas[k + 1][0] if k + 1 < len(marcas) else tot
        n = round(b * FPS) - fr; out = f'{pasta}/t{k + 1:02d}.mp4'
        src, crop = (FONTES[s[0]][0], FONTES[s[0]][1]) if isinstance(s, tuple) else (seg['src'], seg['crop']); s = s[1] if isinstance(s, tuple) else s
        tiro(src, crop, s, n / FPS, out, k, zf); lista.append(out); cortes.append(fr / FPS); fr += n
    open(f'{pasta}/lista.txt', 'w').write(''.join(f"file '{p}'\n" for p in lista))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{pasta}/lista.txt', '-c', 'copy', f'{pasta}/base.mp4'], check=True)
    # sobreposições
    if temcard:
        placa(seg, f'{pasta}/placa.png'); ins = ['-i', f'{pasta}/base.mp4', '-loop', '1', '-i', f'{pasta}/placa.png']
        fc = [f"[1:v]format=rgba,fade=in:st={CARD + 0.1}:d=0.25:alpha=1,trim=duration={tot}[pl]", f"[0:v][pl]overlay=0:0:shortest=1[v0]"]
    else:
        ins = ['-i', f'{pasta}/base.mp4']; fc = ["[0:v]null[v0]"]
    base_in = len(ins) // 2 if not temcard else 2
    last = 'v0'; idx = -1; inis = []; ii = -1
    for w, _ in seg['pops']: ii = acha(pal, w, ii); inis.append(T0 + pal[ii]['a'])
    for j, (w, txt) in enumerate(seg['pops']):
        idx = acha(pal, w, idx); a = T0 + pal[idx]['a']; b = min(a + 1.6, tot - 0.1, (inis[j + 1] - 0.05) if j + 1 < len(inis) else 1e9)
        pop(txt, f'{pasta}/pop{j}.png'); q = len([x for x in ins if x == '-i']); ins += ['-loop', '1', '-i', f'{pasta}/pop{j}.png']
        fc.append(f"[{q}:v]format=rgba,trim=duration={tot},fade=in:st={a}:d=0.12:alpha=1,fade=out:st={b - 0.15}:d=0.15:alpha=1[p{j}]")
        fc.append(f"[{last}][p{j}]overlay=0:0:enable='between(t,{a},{b})'[v{j + 1}]"); last = f'v{j + 1}'
    # flash branco na saída da vinheta
    if seg.get('fim'):
        telafinal(f'{pasta}/fim.png'); q = len([x for x in ins if x == '-i']); ins += ['-loop', '1', '-i', f'{pasta}/fim.png']
        fc.append(f"[{q}:v]format=rgba,trim=duration={tot},fade=in:st={vend - 0.4}:d=0.4:alpha=1[fim]")
        fc.append(f"[{last}][fim]overlay=0:0:enable='gte(t,{vend - 0.4})'[vfim]"); last = 'vfim'
    flash = f"drawbox=c=white@0.85:t=fill:enable='between(t,{CARD},{CARD + 0.07})'," if temcard else ''
    fc.append(f"[{last}]{flash}fade=out:st={tot - 0.3}:d=0.3:color=black[vf]")
    # áudio
    mix = np.zeros(int(tot * SR) + SR)
    m = musica(tot) * 0.16; mix[:len(m)] += m
    vz = subprocess.run(['ffmpeg', '-v', 'error', '-i', vozpath, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    vz = np.frombuffer(vz, np.int16) / 32768; p = int(T0 * SR)
    env = np.ones(len(mix)); env[p:p + len(vz) + SR // 4] = 0.45; env = np.convolve(env, np.ones(4000) / 4000, 'same')
    mix *= env; mix[p:p + len(vz)] += vz * 1.0
    if temcard: wh = whoosh(); q = int((CARD - 0.32) * SR); mix[q:q + len(wh)] += 0.35 * wh
    im = impacto(); q = int(0.02 * SR); mix[q:q + len(im)] += 0.6 * im
    for c in cortes[1:]:
        w2 = whoosh(0.22, False); q = int((c - 0.08) * SR); mix[q:q + len(w2)] += 0.12 * w2
    mix = mix[:int(tot * SR)]; mix *= 0.89 / max(1e-6, np.abs(mix).max())
    with wave.open(f'{pasta}/audio.wav', 'wb') as wv:
        wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mix * 32767).astype(np.int16).tobytes())
    out = f'{pasta}/seg.mp4'
    na = len([x for x in ins if x == '-i'])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-i', f'{pasta}/audio.wav', '-filter_complex', ';'.join(fc), '-map', '[vf]',
                    '-map', f'{na}:a', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac', '-b:a', '256k', '-t', f'{tot:.3f}', out], check=True)
    print('segmento', seg['n'], round(tot, 2), 's')
    return out

if __name__ == '__main__':
    so = [int(a) if a.isdigit() else a for a in sys.argv[1:]] or [s['n'] for s in SEG]
    from concurrent.futures import ProcessPoolExecutor
    ORD = ['abre', 7, 6, 5, 4, 'like', 3, 2, 1, 'fim']
    with ProcessPoolExecutor(2) as ex: outs = list(ex.map(segmento, sorted([s for s in SEG if s['n'] in so], key=lambda s: ORD.index(s['n']))))
    open(f'{TMP}/final.txt', 'w').write(''.join(f"file '{p}'\n" for p in outs))
    dst = f'{R}/../publicacao/rafa/' + ('jogos-offline-completo.mp4' if len(outs) == 10 else 'jogos-offline-parcial.mp4')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/final.txt', '-c:v', 'libx264', '-crf', '14',
                    '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                    '-movflags', '+faststart', dst], check=True)
    print(dst)
