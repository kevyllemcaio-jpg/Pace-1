import json, re, subprocess, numpy as np, wave

SR = 44100
T = json.load(open('work/tempo.json'))
SEG, WORDS, TOT = T['segs'], T['words'], T['total']
N = int((TOT + 0.3) * SR)
rng = np.random.default_rng(3)

def norm(w): return re.sub(r"[^\wáéíóúâêôãõçà']", '', w.lower())
def at(i, word=None):
    if word is None: return SEG[i]['a']
    for w in WORDS:
        if w['seg'] == i and word in norm(w['w']): return w['a']
    return SEG[i]['a']

def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, k=8.0):
    t = tt(d); e = np.exp(-t * k); n = int(a * SR)
    if n: e[:n] *= np.linspace(0, 1, n)
    return e
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def lp(x, k=0.1):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y
def hp(x, k=0.1): return x - lp(x, k)

def whoosh(d=0.3):
    t = tt(d); x = lp(noise(d), 0.25) * np.sin(np.pi * t / d) ** 2
    return x / (np.abs(x).max() + 1e-9) * 0.5
def thud(d=0.35):
    t = tt(d); f = 90 * np.exp(-t * 6) + 45
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, 10) + lp(noise(d), 0.3) * env(d, 0.001, 40) * 0.6
    return x * 0.9
def boom(d=1.0):
    t = tt(d); f = 70 * np.exp(-t * 3) + 35
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.003, 3.5) + lp(noise(d), 0.08) * env(d, 0.002, 5) * 0.8
    return x
def ding(d=0.7, f0=1320):
    t = tt(d); return (np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 1.5 * t)) * env(d, 0.002, 6) * 0.4
def sparkle(d=0.6):
    out = np.zeros(int(d * SR))
    for k in range(6):
        s = int(k * d / 6 * SR); b = ding(0.2, 1800 + 300 * k) * 0.5; e = min(len(out), s + len(b)); out[s:e] += b[:e - s]
    return out
def scribble(d=1.0):
    t = tt(d); x = hp(noise(d), 0.5) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * 0.25
    return x * np.minimum(1, np.minimum(t / 0.05, (d - t) / 0.05))
def popf(d=0.1):
    t = tt(d); f = 900 * np.exp(-t * 30) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.001, 30) * 0.6
def sting(d=0.9):
    t = tt(d)
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (196, 207.65)) * 0.12
    return lp(x, 0.15) * np.minimum(1, t / 0.03) * np.exp(-t * 2.5) * 2
def womp(d=1.45):
    out = np.zeros(int(d * SR))
    for k, (f, s, l) in enumerate([(233, 0.0, 0.35), (220, 0.38, 0.35), (207, 0.76, 0.6)]):
        t = tt(l); vib = 1 + 0.01 * np.sin(2 * np.pi * 6 * t)
        ph = np.cumsum(f * vib) / SR; x = 2 * (ph % 1) - 1
        x = lp(x, 0.12) * np.minimum(1, t / 0.02) * np.minimum(1, (l - t) / 0.08) * 0.5
        a = int(s * SR); out[a:a + len(x)] += x
    return out
def rustle(d=0.5):
    t = tt(d); return hp(noise(d), 0.3) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t))) * env(d, 0.01, 3) * 0.3
def steps(d=0.5, n=3):
    out = np.zeros(int(d * SR))
    for k in range(n):
        s = int(k * d / n * SR); b = thud(0.12) * 0.35; out[s:s + len(b)] += b[:len(out) - s]
    return out

sfx = np.zeros(N)
def add(t, x, g=1.0):
    s = int(t * SR)
    if s >= N: return
    e = min(N, s + len(x)); sfx[s:e] += x[:e - s] * g

# cortes entre cenas
for i in range(1, len(SEG)):
    if SEG[i]['c'] != SEG[i - 1]['c']: add(SEG[i]['a'] - 0.12, whoosh(0.3), 0.35)
add(0.0, thud(), 0.8); add(0.05, sting(), 0.35)
add(SEG[1]['a'], steps(0.45, 3), 0.8)
add(at(1, 'poder'), boom(), 0.9); add(at(1, 'poder'), sparkle(), 0.5)
add(SEG[2]['a'], ding(), 0.8)
add(at(3, 'superforça'), boom(), 0.8); add(at(3, 'superforça'), sparkle(), 0.5)
add(SEG[4]['a'] + 0.15, whoosh(0.5), 0.5); add(SEG[4]['a'] + 0.75, popf(), 0.6)
add(at(4, 'inveja'), sting(0.6), 0.4)
add(SEG[5]['a'], whoosh(0.4), 0.3)
add(SEG[6]['a'], scribble(SEG[7]['a'] - SEG[6]['a'] - 0.2), 1.0)
add(at(7, 'acertei') + 0.1, ding(0.4, 1500), 0.5)
add(at(7, 'dez'), thud(), 1.0)
add(SEG[8]['a'], scribble(SEG[9]['a'] - SEG[8]['a'] - 0.2), 1.0)
add(at(9, 'nove'), thud(), 1.0)
add(at(10, 'mas'), scribble(0.9), 1.0)
add(SEG[11]['a'], thud(), 1.0); add(at(11, 'quase'), womp()[:int(0.75 * SR)], 0.6)
add(SEG[12]['a'], sting(), 0.35)
add(SEG[13]['a'], whoosh(0.6), 0.4)
add(SEG[14]['a'], sting(1.2), 0.5)
add(SEG[15]['a'], scribble(SEG[16]['a'] - SEG[15]['a'] - 0.25), 1.0)
add(SEG[16]['a'], boom(), 1.0); add(SEG[16]['a'], thud(), 1.0)
add(at(17, 'força'), boom(), 0.7); add(at(17, 'força'), sparkle(), 0.5)
for w in ('mesa', 'cadeira', 'professora'): add(at(17, w), thud(), 0.8); add(at(17, w), popf(), 0.4)
add(SEG[18]['a'], steps(0.45, 3), 0.8); add(SEG[18]['a'] + 0.3, rustle(0.6), 1.0)
for w in ('ônibus', 'água', 'escola'): add(at(18, w), popf(), 0.6)
add(at(19, 'passa'), whoosh(0.4), 0.5)
add(at(19, 'próximo'), whoosh(0.3), 0.7); add(at(19, 'próximo'), sting(1.0), 0.6)
add(SEG[20]['a'] + 0.2, womp(), 0.7)
add(SEG[21]['a'], steps(1.5, 6), 0.9)
add(SEG[22]['a'], ding(0.6, 990), 0.4)

# trilha: pizzicato leve em loop
bpm = 116; beat = 60 / bpm
mus = np.zeros(N)
prog = [(261.63, [261.63, 329.63, 392.0, 329.63]), (220.0, [220.0, 261.63, 329.63, 261.63]),
        (174.61, [174.61, 220.0, 261.63, 220.0]), (196.0, [196.0, 246.94, 293.66, 246.94])]
def pluck(f, d=0.25, g=0.3):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(d, 0.003, 14) * g
b = 0; t0 = 0.0
while t0 < TOT:
    root, arp = prog[(b // 8) % 4]
    s = int(t0 * SR)
    note = pluck(arp[b % 4] * 2, 0.3, 0.22)
    if b % 2 == 0: note = note[:]; bass = pluck(root / 2, 0.45, 0.4)
    else: bass = None
    e = min(N, s + len(note)); mus[s:e] += note[:e - s]
    if bass is not None:
        e = min(N, s + len(bass)); mus[s:e] += bass[:e - s]
    if b % 4 == 2:
        h = hp(noise(0.05), 0.6) * env(0.05, 0.001, 60) * 0.12; e = min(N, s + len(h)); mus[s:e] += h[:e - s]
    b += 1; t0 += beat / 2

def readwav(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x
voz = readwav('work/voz.wav'); v = np.zeros(N); v[:min(N, len(voz))] = voz[:N]
# ducking
win = int(0.08 * SR)
envv = np.convolve(np.abs(v), np.ones(win) / win, 'same')
duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.25 + 1e-9), 0, 1)
mix = v * 1.0 + mus * 0.22 * duck + sfx * 0.45
mix = mix / (np.abs(mix).max() + 1e-9) * 0.9
with wave.open('work/mix_raw.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'work/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', 'work/mix.wav'], check=True)
print('ok', round(TOT, 2))
