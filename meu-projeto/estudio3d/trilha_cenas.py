"""Trilha ORIGINAL por cena para vídeos longos (sintetizada por código, sem direitos autorais).

Cada trecho do vídeo ganha um clima: divertido (pop do musica.py), magico, misterio, tenso,
emocional, epico. Trechos seguidos com o mesmo clima viram uma música só; entre climas há
uma ponte de 1,2 s. Um trecho marcado com '!' entra em CORTE SECO depois de um respiro em
silêncio (para viradas). A música abaixa sozinha quando a narração fala.

Uso: python3 estudio3d/trilha_cenas.py VIDEO.mp4 SAIDA.mp4 TEMPOS.json "0:misterio,6:magico,118:!epico,..."
  (número = índice do bloco onde o trecho começa; TEMPOS.json vem do render3d --so-tempos)
"""
import json, os, subprocess, sys, tempfile, wave

import numpy as np
from scipy.signal import butter, lfilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import musica  # noqa: E402

SR = 44100
VID, OUT, TEMPOS, MAPA = sys.argv[1:5]
TMP = tempfile.mkdtemp(prefix='trilha-')


def pb(x, f, o=2):
    b, a = butter(o, f / (SR / 2), 'low'); return lfilter(b, a, x)


def pa(x, f, o=2):
    b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)


hz = lambda n: 440.0 * 2 ** ((n - 69) / 12)


def tom(f, dur, harm=((1, 1),), ataque=0.01, tau=None, vib=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    fase = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5 * t) if vib else 0)
    x = sum(a * np.sin(h * fase) for h, a in harm)
    env = np.minimum(1, t / ataque)
    if tau: env *= np.exp(-t / tau)
    else: env *= np.minimum(1, (dur - t) / 0.4).clip(0)
    return x * env


def pad(notas, dur):
    x = 0
    for n in notas:
        f = hz(n)
        for d in (-0.12, 0.12):
            x = x + tom(f * 2 ** (d / 12), dur, ((1, 1), (2, 0.35), (3, 0.18), (4, 0.08)), ataque=0.9)
    return pb(x / len(notas), 1800)


def sino(n, dur=2.5):
    f = hz(n); return tom(f, dur, ((1, 1), (2.76, 0.35), (5.4, 0.12)), ataque=0.003, tau=0.8)


def piano(n, dur=2.2):
    f = hz(n); return tom(f, dur, ((1, 1), (2, 0.45), (3, 0.2), (4, 0.1)), ataque=0.004, tau=0.7)


def boom(dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (48 + 60 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.35) * 1.4


def poe(pista, som, t):
    i = int(t * SR); j = min(len(pista), i + len(som))
    if 0 <= i < len(pista): pista[i:j] += som[: j - i]


MENOR = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
TENSO = [[45, 48, 52], [46, 50, 53], [45, 48, 52], [44, 48, 51]]  # Am Bb Am G#aug
EPICO = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]  # Dm Bb C A
MAGICO = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]  # Cmaj7 Am7 Fmaj7 G7


def clima(nome, seg, semente):
    rng = np.random.default_rng(semente)
    n = int((seg + 1) * SR); x = np.zeros(n)
    if nome == 'divertido':
        est, *_ = musica.compor(seg + 1, semente); return est[:, 0][:n] * 0.75
    if nome == 'magico':
        c = 60 / 84 * 4
        for k in range(int(seg / c) + 1):
            ac = MAGICO[k % 4]; poe(x, pad(ac, c + 0.6) * 0.5, k * c)
            for s in range(8):
                poe(x, sino(ac[(s * 3 + k) % 4] + 12 + (12 if s % 4 == 3 else 0), 1.6) * 0.22, k * c + s * c / 8)
    elif nome == 'misterio':
        c = 60 / 66 * 4
        for k in range(int(seg / c) + 1):
            ac = [57, 60, 64] if k % 2 == 0 else [56, 60, 63]
            poe(x, pad([a - 12 for a in ac], c + 0.8) * 0.55, k * c)
            for s in rng.choice(8, 3, replace=False):
                poe(x, sino(int(rng.choice([69, 72, 76, 75, 81])), 3) * 0.16, k * c + s * c / 8)
    elif nome == 'tenso':
        c = 60 / 100 * 4; col = c / 8
        for k in range(int(seg / c) + 1):
            ac = TENSO[k % 4]; poe(x, pad(ac, c + 0.4) * 0.35, k * c)
            for s in range(8):
                poe(x, tom(hz(ac[0] - 12), col * 0.9, ((1, 1), (2, 0.5), (3, 0.25)), ataque=0.005, tau=0.12) * 0.55, k * c + s * col)
            poe(x, boom(0.8) * 0.5, k * c)
            for s in range(16):
                ruido = rng.standard_normal(int(0.03 * SR)) * np.exp(-np.arange(int(0.03 * SR)) / (0.008 * SR))
                poe(x, pa(ruido, 6000) * (0.06 if s % 2 else 0.03), k * c + s * col / 2)
    elif nome == 'emocional':
        c = 60 / 72 * 4
        prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
        for k in range(int(seg / c) + 1):
            ac = prog[k % 4]; poe(x, pad(ac, c + 0.6) * 0.35, k * c)
            arp = [ac[0] - 12, ac[1], ac[2], ac[0] + 12, ac[2], ac[1], ac[0] + 12, ac[2]]
            for s, nt in enumerate(arp): poe(x, piano(nt, 2.0) * 0.32, k * c + s * c / 8)
            if k % 2: poe(x, piano(ac[2] + 12, 2.6) * 0.25, k * c + c * 0.5)
    elif nome == 'epico':
        c = 60 / 92 * 4
        for k in range(int(seg / c) + 1):
            ac = EPICO[k % 4]; poe(x, pad(ac + [ac[0] + 12], c + 0.5) * 0.6, k * c)
            for b in (0, 1.5, 2, 3, 3.5): poe(x, boom(0.9) * (0.9 if b in (0, 2) else 0.5), k * c + b * c / 4)
            metal = tom(hz(ac[0] + 12), c, ((1, 1), (2, 0.6), (3, 0.45), (4, 0.3), (5, 0.2)), ataque=0.25, vib=0.6)
            poe(x, pb(metal, 2600) * 0.3, k * c)
    x = x[:n]
    return x / (np.max(np.abs(x)) + 1e-9) * 0.85


tempos = json.load(open(TEMPOS)); ini, dur_total = tempos['inicios'], tempos['duracao']
dur_vid = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VID]))
dur = max(dur_vid, dur_total)
trechos = []
for item in MAPA.split(','):
    i, nome = item.split(':'); corte = nome.startswith('!'); nome = nome.lstrip('!')
    t = ini[int(i)]
    if trechos and trechos[-1][1] == nome and not corte: continue
    trechos.append([t, nome, corte])
mix = np.zeros(int((dur + 2) * SR))
PONTE = 1.2
for k, (t, nome, corte) in enumerate(trechos):
    fim = trechos[k + 1][0] if k + 1 < len(trechos) else dur
    prox_corte = k + 1 < len(trechos) and trechos[k + 1][2]
    t0 = t if (k == 0 or corte) else t - PONTE / 2
    t1 = fim - (1.0 if prox_corte else -PONTE / 2)  # antes de um corte: respiro de 1 s em silêncio
    t1 = min(t1, dur)
    seg = t1 - t0
    som = clima(nome, seg, 700 + k)[: int(seg * SR)]
    fi = int((0.05 if corte else PONTE) * SR) if k else int(0.6 * SR)
    fo = int((0.25 if prox_corte else (2.5 if k + 1 == len(trechos) else PONTE)) * SR)
    som[:fi] *= np.linspace(0, 1, fi); som[-fo:] *= np.linspace(1, 0, fo)
    if corte: som[: int(1.4 * SR)] += boom(1.4)[: len(som[: int(1.4 * SR)])] * 0.9
    poe(mix, som, t0)
    print(f'{t0:7.1f}–{t1:7.1f}s  {nome}{" (corte)" if corte else ""}')
mix = mix[: int(dur * SR)]
mix = np.tanh(mix * 1.1) * 0.9
with wave.open(f'{TMP}/trilha.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
fc = ('[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.2[mus];'
      '[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[voz][chave];'
      '[mus][chave]sidechaincompress=threshold=0.02:ratio=4:attack=30:release=400[musd];'
      '[voz][musd]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.2:LRA=9[a]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VID, '-i', f'{TMP}/trilha.wav', '-filter_complex', fc,
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], check=True)
print(OUT)
