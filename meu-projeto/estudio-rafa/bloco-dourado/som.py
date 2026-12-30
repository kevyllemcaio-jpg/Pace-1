import numpy as np, wave, json, soundfile as sf
SR = 44100; rng = np.random.default_rng(7)
W = json.load(open('/root/blocos/work/words.json'))
ST = {}; EN = {}
for w in W: ST.setdefault(w['seg'], w['inicio']); EN[w['seg']] = w['fim']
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
def apito(d=0.6, f0=1400, f1=300): t = t_(d); f = f0 + (f1 - f0) * t / d; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.01, d * 0.8)
def thud(): t = t_(0.4); f = 90*np.exp(-t*8)+40; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.001, 0.12) + lp(rng.normal(size=len(t)), 30) * env(len(t), 0.001, 0.05)
def grilo(d=1.2):
    t = t_(d); car = np.sin(2*np.pi*4300*t); am = (np.sin(2*np.pi*14*t) > 0.3) * (np.sin(2*np.pi*1.6*t) > -0.2); return car * am * 0.5
def rumble(d): x = lp(rng.normal(size=int(d*SR)), 400) * 8; return x * np.minimum(1, t_(d) / 0.2)
def badumts(): x = np.zeros(int(1.4*SR)); x[:len(snap())] += snap(); k = kick(); x[int(0.18*SR):int(0.18*SR)+len(k)] += k; c = rng.normal(size=int(0.9*SR)) * env(int(0.9*SR), 0.001, 0.25) * 0.6; x[int(0.36*SR):int(0.36*SR)+len(c)] += np.diff(c, prepend=0); return x
def pedra(d=1.0): x = lp(rng.normal(size=int(d*SR)), 6) * (np.abs(np.sin(2*np.pi*9*t_(d))) > 0.4); return x * env(int(d*SR), 0.05, d)
def pruu(): t = t_(0.5); f = 520 + 80 * np.sin(2*np.pi*6*t); return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.05, 0.25) * (0.6 + 0.4*np.sin(2*np.pi*12*t))
M = np.zeros(N); X = np.zeros(N)
bpm = 112; b = 60/bpm; linha = [146.8, 0, 174.6, 0, 196, 0, 174.6, 146.8, 130.8, 0, 146.8, 0, 110, 0, 130.8, 0]
t = 0.0; k = 0
while t < TOT - 0.5:
    sec = max(i for i in range(len(B) - 1) if B[i] <= t)
    calmo = sec in (7,)
    f = linha[k % 16]
    if f and not calmo: put(M, nota(f, 0.3, 'bass'), t, 0.8)
    if k % 4 == 2 and not calmo: put(M, snap(), t, 0.5)
    if k % 2 == 1 and not calmo: put(M, hat(), t, 0.15)
    if k % 8 == 4 and not calmo: put(M, nota(f*4 if f else 587, 0.25, 'pluck'), t, 0.12)
    t += b/2; k += 1
def tink():
    t = t_(0.5); x = sum(np.sin(2*np.pi*f*t) * g for f, g in ((1320, 1), (2650, 0.5), (3900, 0.3))); return x * env(len(t), 0.001, 0.12) + snap() .__array__().copy().resize(len(t)) if False else x * env(len(t), 0.001, 0.12)
def crack(): n = int(0.25*SR); x = rng.normal(size=n) * (rng.random(n) > 0.85); return lp(x, 2) * env(n, 0.001, 0.08) * 2
def cluck(f0=700):
    out = np.zeros(int(0.6*SR))
    for k, (dt, ff) in enumerate(((0, f0), (0.16, f0*1.1), (0.3, f0*1.5))):
        t = t_(0.12); f = ff * (1 + 0.3*np.sin(2*np.pi*30*t)); x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.4 + np.sin(2*np.pi*np.cumsum(f)/SR)
        x = lp(x, 3) * env(len(t), 0.005, 0.05); i = int(dt*SR); out[i:i+len(x)] += x
    return out
for s in B[1:-1]: put(X, whoosh(), s - 0.17, 0.5)
put(X, kick(), 0.02, 0.7); put(X, dun(98), 0.05, 0.5)
put(X, plim(), B[2] + 0.1, 0.6)
for sg in (3, 4, 5): put(X, tink(), B[sg] + 0.47, 0.7); put(X, crack(), B[sg] + 0.48, 0.6)
put(X, poof(), B[5] + 0.48, 0.9); put(X, thud(), B[5] + 0.48, 0.6)
put(X, rumble(B[8] - B[6]), B[6], 0.6); put(X, rumble(1.6), B[8], 0.5)
put(X, cluck(600), B[8] + 1.3, 0.8)
put(X, cluck(750), B[9] + 0.9, 0.3)
put(X, pop(), B[10] + 0.95, 0.6); put(X, thud(), B[10] + 1.1, 0.4)
put(X, crack(), B[11] + 1.0, 0.8); put(X, cluck(900), B[11] + 1.3, 0.7)
put(X, apito(0.6, 900, 1900), B[12] + 0.1, 0.4)
for kk in range(8): put(X, cluck(550 + kk * 60), B[13] + 0.3 + kk * 0.6, 0.35)
for kk in range(3): put(X, pop(), ST[14] + kk*0.12, 0.4)
v, vsr = sf.read('/root/blocos/voz.wav')
if v.ndim > 1: v = v.mean(1)
assert vsr == SR, vsr
V = np.zeros(N); V[:min(N, len(v))] = v[:N]
# ducking
e = lp(np.abs(V), 4000); duck = 1 - 0.55 * np.clip(e / (e.max() * 0.25), 0, 1)
mix = V / np.abs(V).max() * 0.95 + M / np.abs(M).max() * 0.22 * duck + X / np.abs(X).max() * 0.55
mix = mix[:int(TOT * SR)]
sf.write('/root/blocos/out/mix_raw.wav', mix / np.abs(mix).max() * 0.9, SR)
print('ok', TOT)
