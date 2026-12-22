# python3 editor.py <pasta>  — monta um Short no estilo "ilustrado frenético" do canal:
#   <pasta>/ficha.json  (linhas: texto, img, fx, sfx, foco), <pasta>/img/NN.png, voz.mp3, alinhamento.json
#   -> <pasta>/out/<nome>.mp4 (1080x1920, 30 fps, −14 LUFS) com cortes a cada ~0,8 s no início real das palavras,
#      push-in/punch-in/tremida, flash, explosão de quadrinho, linhas de velocidade, anel de choque, faíscas,
#      vinheta, saturação reforçada e legenda de 1 palavra (palavra-chave maior e colorida).
import sys, os, json, math, subprocess, unicodedata, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
D = sys.argv[1].rstrip('/'); NOME = os.path.basename(D); W, H, FPS = 1080, 1920, 30
ficha = json.load(open(f'{D}/ficha.json', encoding='utf-8'))
norm = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
CORES = {'vermelho': (255, 59, 59), 'amarelo': (255, 214, 31), 'verde': (70, 230, 120), 'azul': (60, 170, 255), 'rosa': (255, 95, 190), 'laranja': (255, 150, 40)}
chave = {norm(k): CORES[v] for k, v in ficha.get('chave', {}).items()}

# ---------- palavras com tempo real (alinhamento da voz) ----------
al = json.load(open(f'{D}/alinhamento.json'))
pal, cur = [], None
for c, a, b in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
    if c.isalnum() or c in "-'":
        if cur is None: cur = {'t': '', 'a': a, 'b': b}
        cur['t'] += c; cur['b'] = b
    elif cur: pal.append(cur); cur = None
if cur: pal.append(cur)
TOTAL = al['character_end_times_seconds'][-1] + 0.7
# distribui as palavras pelas linhas (mesma contagem de tokens)
import re
tok = lambda s: re.findall(r"[\w'-]+", s)
i = 0
for L in ficha['linhas']:
    n = len(tok(L['texto'])); L['pal'] = pal[i:i + n]; i += n
for k, L in enumerate(ficha['linhas']):
    L['a'] = 0 if k == 0 else L['pal'][0]['a'] - 0.04
for k, L in enumerate(ficha['linhas']):
    L['b'] = ficha['linhas'][k + 1]['a'] if k + 1 < len(ficha['linhas']) else TOTAL

# ---------- cortes: cada linha vira 1–4 enquadramentos da mesma imagem ----------
PLANOS = ['aberto', 'medio', 'rosto', 'detalhe']
cortes = []
for k, L in enumerate(ficha['linhas']):
    marcas = [L['a']]
    for w in L['pal'][1:]:
        if w['a'] - marcas[-1] >= 0.48 and L['b'] - w['a'] >= 0.4: marcas.append(w['a'] - 0.03)
    seq = L.get('planos') or (['aberto', 'rosto', 'medio', 'detalhe'] if k % 2 == 0 else ['medio', 'detalhe', 'rosto', 'aberto'])
    for j, a in enumerate(marcas):
        b = marcas[j + 1] if j + 1 < len(marcas) else L['b']
        cortes.append({'a': a, 'b': b, 'linha': k, 'plano': seq[j % len(seq)], 'j': j})
fontes = {}
def img(n):
    if n not in fontes:
        im = Image.open(f'{D}/img/{n:02d}.png').convert('RGB')
        im = ImageEnhance.Color(im).enhance(1.18); im = ImageEnhance.Contrast(im).enhance(1.06)
        fontes[n] = im.resize((1620, 2880), Image.LANCZOS)
    return fontes[n]
def enquadra(plano, foco):
    fx, fy = foco
    return {'aberto': (1.0, 0.5, 0.5), 'medio': (1.3, fx, fy + 0.08), 'rosto': (1.75, fx, fy), 'detalhe': (1.5, 1 - fx * 0.6, 0.66)}[plano]

# ---------- eventos por palavra-chave ----------
def tempo(L, palavra, padrao):
    for w in L['pal']:
        if norm(w['t']).startswith(norm(palavra)): return w['a']
    return padrao
eventos = []  # (t, tipo, linha)
for k, L in enumerate(ficha['linhas']):
    for e in L.get('fx', []):
        if isinstance(e, str): eventos.append((L['a'] + 0.02, e, k))
        else: eventos.append((tempo(L, e[0], L['a']), e[1], k))
    for w in L['pal']:
        if norm(w['t']) in chave: eventos.append((w['a'], 'punch', k))

# ---------- desenho de efeitos ----------
ee = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
FONT = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
fonte_cache = {}
def F(sz):
    if sz not in fonte_cache: fonte_cache[sz] = ImageFont.truetype(FONT, sz)
    return fonte_cache[sz]
vinheta = Image.new('L', (W, H), 0); dv = ImageDraw.Draw(vinheta)
for r in range(40):
    a = int(150 * (r / 40) ** 2.2); dv.ellipse([-260 + r * 9, -300 + r * 14, W + 260 - r * 9, H + 300 - r * 14], outline=None, fill=None)
vg = np.zeros((H, W), np.float32); yy, xx = np.mgrid[0:H, 0:W]; vg = np.clip(((xx - W / 2) / (W * 0.72)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2, 0, 1) ** 1.6
VIN = (1 - 0.42 * vg)[..., None].astype(np.float32)

def explosao(dr, t, cor, rng):
    cx, cy = W / 2, H * 0.45; n = 18; pts = []
    for i in range(n * 2):
        ang = i * math.pi / n + t * 0.4; r = (1300 if i % 2 == 0 else 760) * (0.9 + 0.1 * math.sin(i * 3.1))
        pts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r * 1.2))
    dr.polygon(pts, fill=cor + (200,)); pts2 = [(cx + (x - cx) * 0.8, cy + (y - cy) * 0.8) for x, y in pts]
    dr.polygon(pts2, fill=(255, 235, 80, 0))
def velocidade(dr, rng, alpha=150):
    cx, cy = W / 2, H * 0.45
    for _ in range(46):
        ang = rng.uniform(0, 2 * math.pi); r0 = rng.uniform(420, 620); r1 = 1500; w = rng.uniform(0.006, 0.02)
        dr.polygon([(cx + math.cos(ang) * r0, cy + math.sin(ang) * r0 * 1.3), (cx + math.cos(ang - w) * r1, cy + math.sin(ang - w) * r1 * 1.3), (cx + math.cos(ang + w) * r1, cy + math.sin(ang + w) * r1 * 1.3)], fill=(255, 255, 255, alpha))
def anel(dr, k, cor):
    r = 120 + 1100 * ee(k); a = int(230 * (1 - k)); cx, cy = W / 2, H * 0.45
    for dw, c in ((26, cor), (10, (255, 255, 255))):
        dr.ellipse([cx - r, cy - r * 1.15, cx + r, cy + r * 1.15], outline=c + (a,), width=dw)
def faiscas(dr, t0, t, cor, rng):
    k = (t - t0) / 0.6
    for i in range(26):
        ang = i * 2.4 + t0; sp = 300 + (i * 97) % 500; r = sp * k * 1.6; x = W / 2 + math.cos(ang) * r; y = H * 0.45 + math.sin(ang) * r * 1.2; s = 10 * (1 - k)
        if s > 1: dr.ellipse([x - s, y - s, x + s, y + s], fill=cor + (int(255 * (1 - k)),))

def legenda(canvas, t):
    w = next((w for w in pal if w['a'] <= t < max(w['b'] + 0.25, w['a'] + 0.2) and not any(o['a'] <= t and o['a'] > w['a'] for o in pal)), None)
    if not w: return
    txt = w['t'].upper(); cor = chave.get(norm(w['t'])); base = 150 if cor else 112
    k = (t - w['a']) / 0.16; s = 0.7 + 0.42 * ee(k) - 0.12 * ee((t - w['a'] - 0.16) / 0.1) if k < 2 else 1.0
    sz = max(20, int(base * s)); f = F(sz); d0 = ImageDraw.Draw(canvas)
    bb = d0.textbbox((0, 0), txt, font=f, stroke_width=int(sz * 0.11)); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    if tw > W - 80:
        sz = int(sz * (W - 80) / tw); f = F(sz); bb = d0.textbbox((0, 0), txt, font=f, stroke_width=int(sz * 0.11)); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x, y = (W - tw) / 2 - bb[0], H * 0.70 - th / 2 - bb[1]
    d0.text((x + 7, y + 9), txt, font=f, fill=(0, 0, 0), stroke_width=int(sz * 0.11), stroke_fill=(0, 0, 0))
    d0.text((x, y), txt, font=f, fill=cor or (255, 255, 255), stroke_width=int(sz * 0.11), stroke_fill=(12, 8, 20))

MARCA = ficha.get('marca', '')
def quadro(fi):
    t = fi / FPS; c = next((c for c in cortes if c['a'] <= t < c['b']), cortes[-1]); L = ficha['linhas'][c['linha']]
    src = img(L['img']); z, cx, cy = enquadra(c['plano'], L.get('foco', (0.5, 0.36)))
    k = (t - c['a']) / max(0.1, c['b'] - c['a'])
    z *= 1 + 0.08 * k; cx += (0.025 if c['j'] % 2 else -0.025) * (k - 0.5)
    for (te, tipo, ln) in eventos:
        if tipo == 'punch' and c['a'] <= te <= t: z *= 1 + 0.16 * ee((t - te) / 0.13)
    sx, sy = 0, 0
    for (te, tipo, ln) in eventos:
        if tipo in ('shake', 'burst') and 0 <= t - te < 0.3: a = 26 * (1 - (t - te) / 0.3); sx += a * math.sin(fi * 2.3); sy += a * math.cos(fi * 3.1)
    SW, SH = src.size; cw, ch = SW / z, SH / z
    x0 = min(max(cx * SW - cw / 2, 0), SW - cw) + sx * SW / W / z; y0 = min(max(cy * SH - ch / 2, 0), SH - ch) + sy * SH / H / z
    cw, ch = min(cw, SW), min(ch, SH); x0 = min(max(x0, 0), SW - cw); y0 = min(max(y0, 0), SH - ch)
    fr = src.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(lay); rng = np.random.default_rng(fi)
    cor = CORES.get(L.get('cor', 'amarelo'), CORES['amarelo'])
    flash = 0
    for (te, tipo, ln) in eventos:
        dt = t - te
        if tipo == 'burst' and 0 <= dt < 0.45: explosao(dr, dt, cor, rng)
        if tipo == 'speed' and ln == c['linha'] and dt >= 0: velocidade(dr, rng)
        if tipo == 'ring' and 0 <= dt < 0.4: anel(dr, dt / 0.4, cor)
        if tipo == 'sparks' and 0 <= dt < 0.6: faiscas(dr, te, t, cor, rng)
        if tipo in ('flash', 'burst') and 0 <= dt < 0.1: flash = max(flash, (0.7 if tipo == 'flash' else 0.4) * (1 - dt / 0.1))
    if any(tp == 'burst' and 0 <= t - te < 0.45 for te, tp, _ in eventos):
        # explosão fica ATRÁS do personagem: só aparece fora de uma elipse central suave
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse([W * 0.02, H * 0.06, W * 0.98, H * 0.94], fill=255); m = m.filter(ImageFilter.GaussianBlur(90))
        a = np.array(lay); a[..., 3] = (a[..., 3] * (1 - np.array(m) / 255)).astype(np.uint8); lay = Image.fromarray(a)
    fr = Image.alpha_composite(fr.convert('RGBA'), lay).convert('RGB')
    arr = np.asarray(fr).astype(np.float32) * VIN
    if flash: arr = arr * (1 - flash) + 255 * flash
    fr = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    legenda(fr, t)
    if MARCA: ImageDraw.Draw(fr).text((34, 30), MARCA, font=F(30), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    return fr

if __name__ == '__main__':
    os.makedirs(f'{D}/out', exist_ok=True); os.makedirs(f'{D}/work', exist_ok=True)
    if len(sys.argv) > 2:  # quadros de teste: python3 editor.py pasta 1.2,5.0,...
        for s in sys.argv[2].split(','): quadro(int(float(s) * FPS)).save(f'{D}/work/t{s}.jpg', quality=90)
        print('teste ok'); sys.exit()
    # ---------- som: whoosh em cada corte, efeitos por palavra, trilha leve ----------
    SR = 44100; rng = np.random.default_rng(71); N = int((TOTAL + 0.5) * SR)
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'synth.py')).read())
    mus = np.zeros(N); sfx = np.zeros(N)
    SONS = {'pop': pop, 'ting': lambda: ting(1760), 'tingalto': lambda: ting(2637), 'whoosh': lambda: whoosh(0.35), 'thud': thud, 'lowhit': lowhit, 'boing': boing, 'risada': lambda: cheer(1.6), 'cheer': lambda: cheer(1.4), 'dingdong': dingdong}
    for c in cortes: put(sfx, whoosh(0.3), max(0, c['a'] - 0.06), 0.22)
    for L in ficha['linhas']:
        for w, som, g in L.get('sfx', []): put(sfx, SONS[som](), tempo(L, w, L['a']), g)
    for te, tipo, ln in eventos:
        if tipo == 'burst': put(sfx, lowhit(), te, 0.55)
        if tipo == 'ring': put(sfx, whoosh(0.5), te, 0.35)
    march(mus, 0, TOTAL, 128, True)
    def wr(p, x):
        x = x / max(1e-9, np.abs(x).max()) * 0.8
        with wave.open(p, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
    wr(f'{D}/work/music.wav', mus); wr(f'{D}/work/sfx.wav', sfx)
    MIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mix.py')
    subprocess.run(['python3', MIX, f'{D}/voz.mp3', f'{D}/work/music.wav', f'{D}/work/sfx.wav'], check=True)
    out = f'{D}/out/{NOME}.mp4'; nf = int(TOTAL * FPS)
    L_ = subprocess.run(['ffmpeg', '-i', f'{D}/work/mix.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True).stderr.decode()
    lu = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', L_)[-1]); gain = -14 - lu
    ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'warning', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f'{D}/work/mix.wav',
                           '-filter:a', f'volume={gain}dB,alimiter=limit=0.89:level=false,apad', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1', '-crf', '16', '-maxrate', '8M', '-bufsize', '16M', '-preset', 'slow', '-tune', 'animation', '-g', '60', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-ac', '2', '-t', f'{nf / FPS:.3f}', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for fi in range(nf):
        ff.stdin.write(quadro(fi).tobytes())
        if fi % 150 == 0: print('quadro', fi, '/', nf, flush=True)
    ff.stdin.close(); ff.wait(); print('pronto', out, f'{TOTAL:.1f}s', f'{len(cortes)} cortes')
