import numpy as np, wave, subprocess
SR = 44100
dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','voz.mp3']))
N = int(dur*SR); rng = np.random.default_rng(71)
exec(open('synth.py').read())
import json,re
MAPA = json.loads(re.search(r'MAPA = (\[.*?\]);', open('web/tempo.js').read()).group(1))
def F(f):
    for i in range(1, len(MAPA)):
        (a, x), (b, y) = MAPA[i-1], MAPA[i]
        if f <= y: return (a + (b - a) * (f - x) / (y - x)) / 30
    return MAPA[-1][0] / 30
mus = np.zeros(N); sfx = np.zeros(N)
def pad(t0, t1, root, g=0.13):
    d = t1 - t0; tt = t_(d); x = sum(np.sin(2*np.pi*midi(m)*tt + 0.3*np.sin(2*np.pi*0.3*tt)) for m in [root, root+7, root+12]) / 3
    put(mus, x * np.minimum(1, tt/0.5) * np.minimum(1, (d-tt)/0.6), t0, g)
def beat():  # heartbeat "tum-tum"
    tt = t_(0.42); a = np.sin(2*np.pi*55*tt) * env(len(tt), 0.003, 0.09)
    b = np.zeros_like(tt); s = int(0.2*SR); b[s:] = np.sin(2*np.pi*50*tt[:len(tt)-s]) * env(len(tt)-s, 0.003, 0.08) * 0.7
    return a + b
def crash(d=0.9): return noise_band(d, 300, 6000) * env(int(d*SR), 0.002, d*0.35)
# music: hero march until the twist, then a low drone
march(mus, 0, F(462), 124, False)
march(mus, F(463), F(729), 132, True)
pad(F(729), dur, 45, 0.16)
fade = np.ones(N); k = int(0.8*SR); fade[-k:] = np.linspace(1, 0, k); mus *= fade
# heartbeats
for t in np.arange(0, F(136), 1/1.4): put(sfx, beat(), t, 0.7)
for t in np.arange(F(502), F(560), 1/2.4): put(sfx, beat(), t, 0.7)
for t in np.arange(F(729), F(779), 1/1.6): put(sfx, beat(), t, 0.5)
# events
put(sfx, lowhit()*0.5, F(96), 0.5); put(sfx, lowhit()*0.5, F(114), 0.5)
for k2 in range(12): put(sfx, click(), F(165)+k2*0.18*(1-k2/16), 0.35)
put(sfx, crash(1.0), F(231), 0.8); put(sfx, lowhit(), F(231), 0.8)
put(sfx, whoosh(0.4), F(282), 0.45); put(sfx, lowhit()*0.6, F(300), 0.6); put(sfx, boing()*0.5, F(316), 0.4)
put(sfx, ting(1976), F(394), 0.4); put(sfx, whoosh(0.8), F(420), 0.6); put(sfx, scrape(0.2)*0.4, F(426), 0.3)
put(sfx, whoosh(0.5), F(460), 0.5); put(sfx, pop(), F(486), 0.45); put(sfx, ting(2637), F(488), 0.4)
for f in [574, 590, 612]: put(sfx, whoosh(0.35), F(f)-0.05, 0.55)
put(sfx, whoosh(0.6), F(642), 0.5); put(sfx, cheer(2.2), F(648), 0.6); put(sfx, whoosh(0.6), F(690), 0.45)
put(sfx, lowhit(), F(729), 0.7)
put(sfx, whoosh(0.5), F(777), 0.6); put(sfx, pop(), F(779), 0.4)
for f in [139, 249, 358, 647]: put(sfx, ting(1760), F(f), 0.35)
wr('music.wav', mus); wr('sfx.wav', sfx); print('ok', dur)
