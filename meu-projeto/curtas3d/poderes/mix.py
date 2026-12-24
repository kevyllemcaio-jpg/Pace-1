# voz intacta (sem EQ/compressão). trilha e efeitos abrem espaço para ela:
#  - EQ: corta grave embolado e a faixa da fala (200 Hz–3 kHz) na trilha
#  - ducking: trilha desce ~7 dB enquanto a voz fala
#  - níveis medidos em LUFS (como o ouvido escuta): trilha 12 LU e efeitos 9 LU abaixo da voz
import sys, numpy as np, subprocess, wave, re
SR = 44100
def load(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.check_output(cmd), np.float32).astype(np.float64)
def lufs(x):
    raw = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    out = subprocess.run(['ffmpeg', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1])
v = load(sys.argv[1])
m = load(sys.argv[2], 'highpass=f=90,equalizer=f=300:t=q:w=1.2:g=-7,equalizer=f=1200:t=q:w=1.2:g=-6,equalizer=f=2800:t=q:w=1.4:g=-4')
s = load(sys.argv[3], 'highpass=f=70,equalizer=f=1500:t=q:w=1.5:g=-3')
N = len(v); fit = lambda a: np.pad(a, (0, max(0, N - len(a))))[:N]; m, s = fit(m), fit(s)
# envelope da voz (ataque rápido, soltura lenta) -> ducking da trilha
w = int(0.03 * SR); env = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, 'same'))
act = np.clip((20 * np.log10(env + 1e-9) - (20 * np.log10(env.max()) - 38)) / 10, 0, 1)
k = int(0.25 * SR); act = np.maximum.accumulate(act) if False else np.convolve(act, np.ones(k) / k, 'same')
m *= 10 ** (-7 * np.clip(act * 1.5, 0, 1) / 20)
Lv = lufs(v); m *= 10 ** ((Lv - 12 - lufs(m)) / 20); s *= 10 ** ((Lv - 9 - lufs(s)) / 20)
cap = 0.7 * np.abs(v).max()
if np.abs(s).max() > cap: s *= cap / np.abs(s).max()
print(f'voz {Lv:.1f} LUFS  trilha {lufs(m)-Lv:+.1f} LU  efeitos {lufs(s)-Lv:+.1f} LU')
mix = v + m + s
import os; os.makedirs(os.path.join(os.path.dirname(sys.argv[1]) or '.', 'work'), exist_ok=True)
with wave.open(os.path.join(os.path.dirname(sys.argv[1]) or '.', 'work', 'mix.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.clip(mix / max(1, np.abs(mix).max()), -1, 1) * 32767).astype('<i2').tobytes())
print('work/mix.wav')
