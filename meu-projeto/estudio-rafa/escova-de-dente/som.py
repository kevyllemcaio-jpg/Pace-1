import numpy as np, wave, json, soundfile as sf
SR = 44100; rng = np.random.default_rng(7)
W = json.load(open('/root/escova/work/words.json'))
ST = {}
for w in W: ST.setdefault(w['seg'], w['inicio'])
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W[-1]['fim'] + 1.6]; TOT = B[-1]; N = int(TOT * SR) + SR
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def put(b, x, s, g=1):
    i = int(s * SR); j = min(len(b), i + len(x))
    if 0 <= i < len(b): b[i:j] += x[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def nota(f, d, kind='piano'):
    t = t_(d)
    if kind == 'piano': return (np.sin(2*np.pi*f*t) + 0.4*np.sin(4*np.pi*f*t) + 0.15*np.sin(6*np.pi*f*t)) * env(len(t), 0.005, 0.5)
    if kind == 'pluck': return (np.sin(2*np.pi*f*t) + 0.15*np.sign(np.sin(2*np.pi*f*t))) * env(len(t), 0.002, 0.12)
    if kind == 'bass': return (np.sin(2*np.pi*f*t) + 0.3*np.sin(4*np.pi*f*t)) * env(len(t), 0.004, 0.18)
def kick(): t = t_(0.3); f = 120*np.exp(-t*20)+45; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.001, 0.14)
def snap(): n = int(0.08*SR); return np.diff(rng.normal(size=n), prepend=0) * env(n, 0.0005, 0.012)
def hat(): n = int(0.05*SR); x = np.diff(rng.normal(size=n), prepend=0); return x * env(n, 0.0005, 0.015)
def whoosh(d=0.35): x = rng.normal(size=int(d*SR)); return lp(x, 22) * np.sin(np.pi*t_(d)/d) * 1.5
def plim(): return nota(2093, 0.35, 'pluck') + nota(3136, 0.35, 'pluck')*0.6
def poof(): n = int(0.6*SR); return lp(rng.normal(size=n), 60) * env(n, 0.01, 0.18) * 3
def scratch():
    d = 0.5; t = t_(d); f = 900 * (1 - t/d)**2 + 120; x = np.sin(2*np.pi*np.cumsum(f)/SR) * 0.5 + rng.normal(size=len(t)) * 0.3
    return lp(x, 4) * env(len(t), 0.002, 0.3)
def dun(f): return (nota(f, 0.9, 'piano') + nota(f/2, 0.9, 'bass')*0.8)
def pop(): t = t_(0.12); f = 400 + 1400*t/0.12; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.001, 0.05)
M = np.zeros(N); X = np.zeros(N)
# trilha de detetive: baixo pizzicato andando + estalos
bpm = 104; b = 60/bpm; linha = [110, 0, 130.8, 0, 146.8, 138.6, 130.8, 0, 110, 0, 98, 0, 103.8, 0, 110, 0]
t = 0.0; k = 0
while t < TOT - 0.5:
    sec = B.index(max(x for x in B if x <= t)) if t < TOT else 0
    calmo = 16 <= sec <= 18
    f = linha[k % 16]
    if f and not calmo: put(M, nota(f, 0.3, 'bass'), t, 0.8)
    if k % 4 == 2: put(M, snap(), t, 0.5)
    if k % 2 == 1 and not calmo: put(M, hat(), t, 0.18)
    if k % 8 == 0 and not calmo: put(M, nota(f*4 if f else 440, 0.25, 'pluck'), t + b/2, 0.12)
    t += b/2; k += 1
# cortes: whoosh em todos
for s in B[1:-1]: put(X, whoosh(), s - 0.17, 0.55)
put(X, kick(), 0.02, 0.6)
# pistas
for sg in (4, 7, 9): put(X, plim(), ST[sg] + 0.05, 0.7); put(X, pop(), ST[sg] + 0.02, 0.5)
put(X, poof(), ST[3] + 0.6, 0.9)
put(X, pop(), ST[2] + 0.3, 0.4)
for sg in (13, 14, 15): put(X, kick(), ST[sg], 0.5)
put(X, scratch(), ST[16] - 0.1, 0.9)
put(X, dun(196), ST[17] + 1.6, 0.6); put(X, dun(185), ST[17] + 2.1, 0.6)
put(X, scratch(), ST[18] + 0.9, 0.6)
put(X, dun(146.8), ST[20] + 1.0, 0.5)
for k in range(3): put(X, pop(), ST[22] + k*0.12, 0.5)
put(X, plim(), ST[22] + 0.4, 0.5)
v, vsr = sf.read('/root/escova/voz.wav')
if v.ndim > 1: v = v.mean(1)
assert vsr == SR, vsr
V = np.zeros(N); V[:min(N, len(v))] = v[:N]
# ducking
e = lp(np.abs(V), 4000); duck = 1 - 0.55 * np.clip(e / (e.max() * 0.25), 0, 1)
mix = V / np.abs(V).max() * 0.95 + M / np.abs(M).max() * 0.22 * duck + X / np.abs(X).max() * 0.55
mix = mix[:int(TOT * SR)]
sf.write('/root/escova/out/mix_raw.wav', mix / np.abs(mix).max() * 0.9, SR)
print('ok', TOT)
