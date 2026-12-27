"""Phonk ORIGINAL (drift phonk: cowbell, 808 distorcido, kick, clap, hi-hat) sincronizado com o vídeo.

Estrutura: intro abafada + subida -> DROP em `drop1` -> pausa abafada em `calmo` -> subida ->
DROP 2 mais pesado em `drop2` até o fim.

Uso: python3 editor-estilo/phonk.py saida.wav TOTAL DROP1 CALMO DROP2 [BPM]
"""
import sys, wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
OUT, TOTAL, D1, CALMO, D2 = sys.argv[1], *map(float, sys.argv[2:6])
BPM = float(sys.argv[6]) if len(sys.argv) > 6 else 130
PASSO = 60 / BPM / 4
rng = np.random.default_rng(13)


def filtro(x, tipo, f):
    return sosfilt(butter(2, f, tipo, fs=SR, output='sos'), x)


def hz(n): return 440.0 * 2 ** ((n - 69) / 12)


def tt(d): return np.arange(int(d * SR)) / SR


def cowbell(f):
    t = tt(0.32)
    x = 0.6 * np.sign(np.sin(2 * np.pi * f * t)) + 0.4 * np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    x = filtro(x, 'bandpass', [f * 0.9, min(f * 5, 15000)])
    return x * (0.55 * np.exp(-t * 45) + 0.45 * np.exp(-t * 8))


def b808(f, d, dist):
    t = tt(d)
    fi = f * (1 + 0.9 * np.exp(-t * 28))
    x = np.sin(2 * np.pi * np.cumsum(fi) / SR) * np.exp(-t * 1.6)
    return np.tanh(x * dist) / np.tanh(dist)


def kick():
    t = tt(0.35)
    f = 45 + 140 * np.exp(-t * 32)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
    return np.tanh(x * 2.5)


def clap():
    t = tt(0.3)
    r = filtro(rng.standard_normal(len(t)), 'bandpass', [900, 7000])
    env = np.exp(-t * 16) * (1 + 0.8 * (np.sin(2 * np.pi * 90 * t) > 0) * (t < 0.03))
    return 0.9 * r * env + 0.5 * np.sin(2 * np.pi * 200 * t) * np.exp(-t * 30)


def hat(d=0.06):
    t = tt(d)
    return filtro(rng.standard_normal(len(t)), 'highpass', 7500) * np.exp(-t * 70)


def crash():
    t = tt(2.0)
    return filtro(rng.standard_normal(len(t)), 'highpass', 4000) * np.exp(-t * 2.2)


def riser(d):
    t = tt(d)
    r = filtro(rng.standard_normal(len(t)), 'bandpass', [600, 9000]) * (t / d) ** 2
    s = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2
    return 0.5 * r + 0.25 * s


def pos(buf, s, x, g=1.0):
    i = int(s * SR)
    if i >= len(buf) or i < 0: return
    L = min(len(x), len(buf) - i); buf[i:i + L] += g * x[:L]


N = int((TOTAL + 0.2) * SR)
cow, bat, bai = np.zeros(N), np.zeros(N), np.zeros(N)

# melodia de cowbell (fá# frígio), 2 compassos de 16 passos
MEL = [78, None, 78, 78, None, 81, None, 78, None, 79, None, 78, 76, None, 73, None,
       78, None, 78, 78, None, 81, None, 83, None, 81, None, 79, 78, None, 76, None]
RAIZ = [42, 42, 38, 40]  # baixo 808 por compasso
K, CLAP = (0, 6, 10), (4, 12)


def tocar(t0, t1, cheio, dist=3.0):
    passo = 0
    while t0 + passo * PASSO < t1:
        t = t0 + passo * PASSO; p = passo % 16; c = passo // 16
        n = MEL[passo % 32]
        if n: pos(cow, t, cowbell(hz(n)), 0.5)
        if cheio:
            if p in K:
                pos(bat, t, kick(), 0.9)
                pos(bai, t, b808(hz(RAIZ[c % 4]), min(0.9, t1 - t), dist), 0.75)
            if p in CLAP: pos(bat, t, clap(), 0.5)
            if p % 2 == 0: pos(bat, t, hat(), 0.18)
            if c % 2 == 1 and p >= 14: pos(bat, t + PASSO / 2, hat(), 0.14)
        passo += 1


# intro abafada, só cowbell; subida até o drop
tocar(0, D1, False)
pos(bat, D1 - 1.3, riser(1.3), 0.5)
# drop 1
tocar(D1, CALMO, True)
pos(bat, D1, crash(), 0.35)
# pausa (gatinho fofo): só cowbell abafado; subida e silêncio curto antes do drop 2
tocar(CALMO, D2 - 0.12, False)
pos(bat, D2 - 1.0, riser(0.88), 0.55)
# drop 2 mais pesado
tocar(D2, TOTAL + 0.2, True, dist=5.0)
pos(bat, D2, crash(), 0.4)

# cowbell abafado fora dos drops
abaf = filtro(cow, 'lowpass', 1100) * 0.8
m = np.zeros(N); t = np.arange(N) / SR
m[(t >= D1) & (t < CALMO)] = 1; m[t >= D2] = 1
m = np.convolve(m, np.ones(400) / 400, 'same')
cowf = cow * m + abaf * (1 - m)
# eco curto no cowbell
eco = np.zeros_like(cowf); d = int(PASSO * 3 * SR); eco[d:] = cowf[:-d] * 0.3
mix = 0.9 * (cowf + eco) + bat + 1.1 * bai
mix = np.tanh(mix * 1.2)
fade = np.ones(N); nf = int(0.6 * SR); fade[-nf:] = np.linspace(1, 0, nf)
mix = mix * fade / np.max(np.abs(mix)) * 0.95
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(OUT)
