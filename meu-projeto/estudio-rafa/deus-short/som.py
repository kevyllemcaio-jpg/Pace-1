import json, re, subprocess, numpy as np, wave

SR = 44100
T = json.load(open('work/tempo.json'))
SEG, WORDS, TOT = T['segs'], T['words'], T['total']
N = int((TOT + 0.3) * SR)
rng = np.random.default_rng(3)

def seg_dur_(i): return (SEG[i + 1]['a'] if i + 1 < len(SEG) else TOT) - SEG[i]['a']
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
    if s >= N or s < 0: return
    e = min(N, s + len(x)); sfx[s:e] += x[:e - s] * g
def riser(d=1.0):
    t = tt(d); f = 200 + 900 * (t / d) ** 2
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) * 0.3 + hp(noise(d), 0.4) * (t / d) * 0.2
for i in range(1, len(SEG)):
    if SEG[i]['c'] != SEG[i - 1]['c']: add(SEG[i]['a'] - 0.12, whoosh(0.3), 0.4)
add(0.0, boom(1.2), 0.9); add(0.0, sparkle(0.8), 0.6)
add(at(1, 'apanhando') + 0.1, thud(), 1.0)
for k in range(3): add(SEG[1]['a'] + 0.3 + k * 0.6, popf(), 0.4)
add(SEG[2]['a'] + 1.3, sting(1.2), 0.4); add(at(2, 'racha'), thud(), 0.9); add(at(2, 'racha'), rustle(0.4), 0.8)
add(at(2, 'irmão'), boom(1.4), 0.8); add(at(2, 'vazio'), sting(1.2), 0.6)
add(at(3, 'fraco'), ding(0.4, 1500), 0.4)
add(SEG[4]['a'] + 0.1, riser(1.0), 0.6); add(at(4, 'zero'), thud(), 0.9); add(at(4, 'zero') + 0.2, womp()[:int(0.8 * SR)], 0.4)
add(at(5, 'último'), sting(0.8), 0.5); add(at(5, 'atacado'), steps(0.6, 4), 0.8)
add(SEG[6]['a'] + 0.02, whoosh(0.3), 0.6); add(SEG[6]['a'] + 0.3, rustle(0.5), 0.9)
add(at(6, 'gelo') + 0.25, thud(0.2), 0.8); add(at(6, 'gelo') + 0.25, sparkle(0.5), 0.6)
add(at(6, 'fingia'), thud(), 0.7); add(SEG[6]['a'] + 4.5, ding(0.3, 1800), 0.4)
add(at(7, 'tico'), whoosh(0.3), 0.6)
for k in range(3): add(at(7, 'tico') + 0.3 + k * 0.4, thud(0.15), 0.5)
add(at(7, 'lia'), ding(0.5, 990), 0.5)
add(at(8, 'roubou'), sting(1.0), 0.6); add(at(8, 'roubou'), sparkle(0.6), 0.5)
add(at(9, 'escolhido'), boom(1.0), 0.6); add(at(9, 'purificar'), sting(1.2), 0.7)
add(SEG[10]['a'], rustle(1.5), 0.3); add(at(10, 'irmão'), boom(1.2), 0.5)
add(SEG[11]['a'], riser(1.4), 0.8); add(at(11, 'soltei'), boom(1.6), 1.0); add(at(11, 'soltei'), thud(), 1.0); add(at(11, 'soltei'), sparkle(1.0), 0.8)
add(at(12, 'gotinha'), ding(0.25, 2400), 0.5); add(at(12, 'sol'), boom(1.2), 0.9); add(at(12, 'sol'), sparkle(0.8), 0.6)
crk = np.zeros(int(1.0 * SR))
for k in range(4):
    s0 = int(k * 0.22 * SR); b = ding(0.06, 4200) * 0.5; crk[s0:s0 + len(b)] += b
add(SEG[13]['a'] + 0.5, crk, 0.6)
add(at(14, 'rachou'), thud(), 1.0); add(at(14, 'rachou'), boom(1.4), 0.8); add(at(14, 'fechei') + 0.3, boom(1.6), 0.9)
add(at(14, 'caí'), whoosh(1.2), 0.6)
for k in range(12): add(at(15, 'doze') + k * 0.12 + 1.1, thud(0.2), 0.35)
add(at(15, 'deuses'), sting(1.4), 0.7); add(at(15, 'fracos'), boom(1.4), 0.9)

bpm = 90; beat = 60 / bpm
mus = np.zeros(N)
prog = [(110.0, [220.0, 261.63, 329.63]), (87.31, [174.61, 220.0, 261.63]), (130.81, [261.63, 329.63, 392.0]), (98.0, [196.0, 246.94, 293.66])]
def pad(freqs, d, g=0.12):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for f in freqs)
    return x * np.minimum(1, np.minimum(t / 0.6, (d - t) / 0.6)) * g
def pl(f, d=0.4, g=0.25):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * env(d, 0.003, 7) * g
bar = 4 * beat; b = 0; t0 = 0.0
while t0 < TOT:
    root, ch = prog[b % 4]; s = int(t0 * SR)
    p = pad(ch, bar + 0.3); e = min(N, s + len(p)); mus[s:e] += p[:e - s]
    bs = pl(root, bar * 0.9, 0.35); e = min(N, s + len(bs)); mus[s:e] += bs[:e - s]
    for k in range(8):
        n = pl(ch[k % 3] * 2, 0.35, 0.12); ss = s + int(k * beat / 2 * SR); e = min(N, ss + len(n))
        if ss < N: mus[ss:e] += n[:e - ss]
    b += 1; t0 += bar
for i in (11, 12, 14):
    a = int(SEG[i]['a'] * SR); e2 = int((SEG[i]['a'] + seg_dur_(i)) * SR); mus[a:e2] *= 1.6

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
