# python3 audio.py videos/<slug>  -> music.wav + sfx.wav com deixas tiradas das cenas da ficha
import numpy as np, sys, subprocess, os, wave
from linhas import linhas
d = sys.argv[1]; SR = 44100
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{d}/voz.mp3']))
ficha, L, total = linhas(d)
N = int((total / 30 + 0.5) * SR); rng = np.random.default_rng(71)
exec(open(os.path.join(os.path.dirname(__file__), 'synth.py')).read())
mus = np.zeros(N); sfx = np.zeros(N); F = lambda f: max(0, f) / 30
def crash(d=0.9): return noise_band(d, 300, 6000) * env(int(d * SR), 0.002, d * 0.35)
def trovao(d=1.4): return noise_band(d, 40, 900) * env(int(d * SR), 0.01, d * 0.5)
def pad(t0, t1, root, g=0.13):
    dd = t1 - t0; tt = t_(dd); x = sum(np.sin(2 * np.pi * midi(m) * tt + 0.3 * np.sin(2 * np.pi * 0.3 * tt)) for m in [root, root + 7, root + 12]) / 3
    put(mus, x * np.minimum(1, tt / 0.5) * np.minimum(1, (dd - tt) / 0.6), t0, g)
TENSO = {'invasao', 'batalha', 'mae'}
blocos = []
for l in L:
    tp = l.get('tpl', '')
    k = l.get('musica') or ('tenso' if tp in TENSO else ('fim' if tp == 'fim' else 'leve'))
    if blocos and blocos[-1][0] == k: blocos[-1][2] = l['b']
    else: blocos.append([k, l['a'], l['b']])
for k, a, b in blocos:
    if k == 'leve': march(mus, F(a), F(b), 124, True)
    elif k == 'tenso': march(mus, F(a), F(b), 138, False); pad(F(a), F(b), 38, 0.12)
    elif k == 'suave': pad(F(a), F(b), 45, 0.13)
    elif k == 'nada': pass
    else: pad(F(a), F(b), 48, 0.15)
fade = np.ones(N); k2 = int(0.8 * SR); fade[-k2:] = np.linspace(1, 0, k2); mus *= fade
SONS = {'pop': lambda: pop(), 'ting': lambda: ting(1760), 'tingalto': lambda: ting(2637), 'whoosh': lambda: whoosh(0.6), 'thud': lambda: thud(), 'lowhit': lambda: lowhit(),
        'boing': lambda: boing(), 'cheer': lambda: cheer(1.4), 'dingdong': lambda: dingdong(), 'crash': lambda: crash(0.7), 'trovao': lambda: trovao(1.4), 'risada': lambda: cheer(1.8)}
def _sweep(d, f0, f1, g=0.6):
    t = t_(d); f = np.geomspace(f0, f1, len(t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return g * (np.sin(ph) + 0.35 * np.sin(2 * ph)) * env(len(t), 0.01, d * 0.6)
def taco(): x = click(); y = thud() * 0.5; n = max(len(x), len(y)); o = np.zeros(n); o[:len(x)] += x; o[:len(y)] += y; return o
def pausa(): return _sweep(0.7, 1400, 90) + noise_band(0.7, 200, 3000) * env(int(0.7 * SR), 0.005, 0.25) * 0.25
def despausa(): return _sweep(0.45, 120, 1600, 0.5)
def scratch():
    d = 0.55; t = t_(d); lfo = np.sin(2 * np.pi * 7 * t); f = 600 + 900 * lfo; ph = 2 * np.pi * np.cumsum(np.abs(f)) / SR
    return (0.5 * np.sign(np.sin(ph)) * 0.4 + noise_band(d, 800, 5000) * 0.6) * env(len(t), 0.005, 0.2)
def rangido():
    d = 1.3; t = t_(d); f = 180 + 90 * np.sin(2 * np.pi * 1.3 * t) + 40 * np.sin(2 * np.pi * 9 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sign(np.sin(ph)) * 0.25 + np.sin(ph * 3) * 0.2) * env(len(t), 0.05, 0.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t) ** 2)
SONS.update({'taco': taco, 'pausa': pausa, 'despausa': despausa, 'scratch': scratch, 'rangido': rangido})
for l in L:
    for g in l.get('sfx', []):
        w, som, ganho = (g + [0.45])[:3]
        q = l['pal'](w) if isinstance(w, str) else l['a'] + w
        if q is not None: put(sfx, SONS[som](), F(q), ganho)
for l in L:
    a, b, t, p = l['a'], l['b'], l.get('tpl', ''), l['pal']
    em = (p(l['em']) if l.get('em') else None) or a + 12
    if l.get('etiqueta'): put(sfx, ting(1760), F(a + 2), 0.35)
    if t == 'abre': put(sfx, whoosh(0.8), F(a), 0.4); put(sfx, ting(2637), F(a + 60), 0.35)
    if t == 'nasce': put(sfx, ting(2093), F(a + 4), 0.4); dm = (p(l['desmaio']) if l.get('desmaio') else None) or a + 30; put(sfx, thud(), F(dm + 10), 0.6)
    if t == 'sala': put(sfx, pop(), F(em), 0.5); put(sfx, cheer(1.4), F(em + 8), 0.45)
    if t == 'castigo': put(sfx, lowhit() * 0.5, F(a + 2), 0.4)
    if t == 'poder':
        put(sfx, lowhit(), F(em), 0.7)
        if l.get('poder') == 'montanha': put(sfx, trovao(1.6), F(em), 0.6)
        else: put(sfx, whoosh(0.6), F(em), 0.5)
        if l.get('acha') and p(l['acha']): put(sfx, boing(), F(p(l['acha'])), 0.45)
    if t == 'invasao':
        put(sfx, lowhit(), F(a), 0.7)
        for f in range(a + 10, b, 23): put(sfx, trovao(), F(f), 0.5)
    if t == 'batalha':
        for f in range(a, b, 12): put(sfx, crash(0.5), F(f + 6), 0.35); put(sfx, whoosh(0.25), F(f), 0.25)
    if t == 'mae': put(sfx, dingdong(), F(a + 2), 0.4); put(sfx, boing(), F(em), 0.4)
    if t == 'fim': put(sfx, ting(2637), F(b - 30), 0.35); put(sfx, ting(3136), F(b - 24), 0.3)
wr(f'{d}/music.wav', mus); wr(f'{d}/sfx.wav', sfx); print('áudio ok', dur)
