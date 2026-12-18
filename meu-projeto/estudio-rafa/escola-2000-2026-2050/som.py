import numpy as np, wave
SR = 44100; TOT = 13.5; N = int(TOT * SR); rng = np.random.default_rng(4)
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def put(b, x, s, g=1):
    i = int(s * SR); j = min(len(b), i + len(x))
    if 0 <= i < len(b): b[i:j] += x[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def nota(f, d, kind='piano'):
    t = t_(d)
    if kind == 'piano': return (np.sin(2*np.pi*f*t) + 0.4*np.sin(4*np.pi*f*t) + 0.15*np.sin(6*np.pi*f*t)) * env(len(t), 0.005, 0.5)
    if kind == 'pluck': return (np.sin(2*np.pi*f*t) + 0.5*np.sign(np.sin(2*np.pi*f*t)) * 0.3) * env(len(t), 0.002, 0.15)
    if kind == 'saw': x = sum(np.sin(2*np.pi*f*k*t)/k for k in range(1, 9)); return lp(x, 6) * env(len(t), 0.01, 0.25)
def kick(): t = t_(0.3); f = 120*np.exp(-t*20)+45; return np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.001, 0.14)
def snare(): n = int(0.2*SR); return (rng.normal(size=n)*0.6 + np.sin(2*np.pi*190*t_(0.2))*0.4) * env(n, 0.001, 0.07)
def hat(): n = int(0.05*SR); x = np.diff(rng.normal(size=n), prepend=0); return x * env(n, 0.0005, 0.015)
def tick(f=1800): return np.sin(2*np.pi*f*t_(0.04)) * env(int(0.04*SR), 0.0005, 0.01)
def whoosh(d=0.45): x = rng.normal(size=int(d*SR)); return lp(x, 25) * np.sin(np.pi*t_(d)/d) * 1.5
def ding(f=1318): return nota(f, 1.0, 'piano') + nota(f*1.5, 1.0, 'piano')*0.5
def plim(): return nota(2093, 0.3, 'pluck') + nota(3136, 0.3, 'pluck')*0.6
def brilho(): x = np.zeros(int(0.8*SR)); [x.__setitem__(slice(int(k*0.06*SR), int(k*0.06*SR)+int(0.2*SR)), x[int(k*0.06*SR):int(k*0.06*SR)+int(0.2*SR)] + nota(1568*(2**(k/12)), 0.2, 'pluck')) for k in range(8)]; return x
M = np.zeros(N); X = np.zeros(N)
# 2000: piano lento e sonolento + tique-taque
for i, f in enumerate([220, 196, 174.6, 196, 220, 164.8]): put(M, nota(f, 1.5) + nota(f*1.5, 1.5)*0.4, 0.1 + i*0.72, 0.5)
for k in range(5): put(X, tick(1800), 0.3 + k*0.9, 0.7); put(X, tick(1300), 0.75 + k*0.9, 0.6)
# 2026: pop animado
beat = 60/124; t = 4.5; k = 0
prog = [261.6, 329.6, 392.0, 349.2]
while t < 9.0:
    if k % 2 == 0: put(M, kick(), t, 0.8)
    if k % 4 == 2: put(M, snare(), t, 0.5)
    put(M, hat(), t + beat/4, 0.25); put(M, nota(prog[(k//4) % 4]*2, 0.25, 'pluck'), t, 0.35); t += beat/2; k += 1
for s in (5.3, 6.1, 7.0): put(X, plim(), s, 0.5)
# 2050: synthwave com arpejo
t = 9.0; k = 0; arp = [220, 277.2, 329.6, 440, 554.4, 659.3]
while t < TOT:
    put(M, nota(arp[k % 6]*2, 0.2, 'saw'), t, 0.35)
    if k % 4 == 0: put(M, kick(), t, 0.7)
    if k % 8 == 4: put(M, snare(), t, 0.45)
    t += 60/128/2; k += 1
put(X, brilho(), 9.2, 0.6); put(X, brilho(), 10.6, 0.5)
# cortes: whoosh + ding no ano
for s in (4.5, 9.0): put(X, whoosh(), s - 0.25, 1.0); put(X, kick()*1.2, s, 0.7)
for s in (0.05, 4.55, 9.05): put(X, ding(), s, 0.45)
put(X, whoosh(0.4), TOT - 0.4, 0.9)
mix = M/np.abs(M).max()*0.6 + X/np.abs(X).max()*0.75
with wave.open('out/audio.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix/np.abs(mix).max()*0.9, -1, 1)*32767).astype('<i2').tobytes())
print('ok')
