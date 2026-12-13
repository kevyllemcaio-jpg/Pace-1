"""Edit do clipe "gato que arranca o creeper" (Minecraft, vertical) — cortado NA MÚSICA.

Técnicas de edit:
- o vídeo é re-cronometrado para a música: o 1º drop cai no creeper arrancado, a pausa da música
  no "gatinho fofo" e o 2º drop na transformação;
- velocity: acelera (com motion blur) antes do impacto e entra em câmera lenta no impacto;
- zoom "punch" em cada batida da música (detectadas automaticamente) e tremor forte nos drops;
- flash + aberração cromática só nos drops; cor viva no começo, fria/escura no terror;
- só 3 textos curtos, sem narração.

Uso: python3 editor-estilo/edit_gato.py ENTRADA.mp4 SAIDA.mp4 MUSICA(mp4/mp3/m4a) [DROP1 DROP2]
"""
import json, os, subprocess, sys, tempfile, wave

import numpy as np
from scipy.signal import find_peaks

ENT, SAI, MUSICA = sys.argv[1], sys.argv[2], sys.argv[3]
D1 = float(sys.argv[4]) if len(sys.argv) > 4 else 1.75   # 1º drop da música (s)
D2 = float(sys.argv[5]) if len(sys.argv) > 5 else 8.46   # 2º drop da música (s)
RAIZ = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(RAIZ)
TMP = tempfile.mkdtemp(prefix='gato-')
W, H, BY, BH, FPS = 1080, 1920, 234, 1452, 30
BAND = '720:968:0:156'  # faixa útil do vídeo original

VIVO = 'eq=saturation=1.4:contrast=1.08:brightness=0.01,vibrance=intensity=0.2,unsharp=5:5:0.7'
TERROR = 'eq=saturation=0.55:contrast=1.22:brightness=-0.06,colorbalance=bs=0.06:rs=-0.02,vignette=PI/4.5,unsharp=5:5:0.6'
MORTE = 'eq=saturation=0.8:contrast=1.25:brightness=-0.05,colorbalance=rs=0.14:gs=-0.04:bs=-0.04,vignette=PI/4.5'


def sh(*a): subprocess.run(a, check=True)


# duração da música e batidas
sh('ffmpeg', '-y', '-v', 'error', '-i', MUSICA, '-vn', '-ac', '1', '-ar', '22050', f'{TMP}/m.wav')
w = wave.open(f'{TMP}/m.wav'); SRm = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
TOTAL = len(x) / SRm
n, hop = 1024, 256
fr = np.array([np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) for i in range(0, len(x) - n, hop)])
fl = np.maximum(0, np.diff(np.log1p(fr * 10), axis=0)).sum(1); fl = (fl - fl.mean()) / fl.std()
pk, _ = find_peaks(fl, height=2.0, distance=int(0.2 * SRm / hop))
BATIDAS = [round((p + 1) * hop / SRm, 3) for p in pk if (p + 1) * hop / SRm > D1 + 0.15 and abs((p + 1) * hop / SRm - D2) > 0.15]

# trechos: (início, fim no original, cor, zoom, foco_x, foco_y, motion_blur). A velocidade é
# calculada para cada bloco terminar exatamente no momento da música.
BLOCOS = [
    (0.0, D1, [(2.0, 4.8, 2.4), (4.8, 5.67, 1.5)]),                       # acelera até o drop
    (D1, D2, [(5.67, 6.3, 0.5), (6.3, 9.8, 1.75), (9.8, 11.6, 1.0), (12.2, 14.4, 1.3)]),
    (D2, TOTAL, [(14.4, 15.7, 0.6), (15.7, 18.8, 1.0), (18.8, 21.5, 0.83)]),
]
LOOK = [  # cor, zoom_final, foco_x, foco_y, blur
    (VIVO, 1.06, 0.55, 0.3, True), (VIVO, 1.12, 0.6, 0.3, False),
    (VIVO, 1.25, 0.6, 0.3, False), (VIVO, 1.0, 0.5, 0.4, True), (VIVO, 1.1, 0.55, 0.35, False), (VIVO, 1.0, 0.5, 0.55, False),
    (TERROR, 1.2, 0.5, 0.45, False), (MORTE, 1.08, 0.5, 0.5, False), (TERROR, 1.08, 0.5, 0.5, False),
]
SEG = []
for t0, t1, partes in BLOCOS:
    nominal = sum((b - a) / v for a, b, v in partes); k = nominal / (t1 - t0)
    SEG += [(a, b, v * k) for a, b, v in partes]


def atempo(v):
    f = []
    while v > 2: f.append('atempo=2'); v /= 2
    while v < 0.5: f.append('atempo=0.5'); v /= 0.5
    return ','.join(f + [f'atempo={v:.4f}'])


ini = []; t = 0.0
for i, ((a, b, v), (cor, z, fx, fy, blur)) in enumerate(zip(SEG, LOOK)):
    d = (b - a) / v; ini.append(t); t += d
    Z = f'(1+({z}-1)*min(1,t/{d:.3f}))'
    vf = (f'crop={BAND},setpts=(PTS-STARTPTS)/{v:.4f},fps={FPS},' + ('tmix=frames=3,' if blur else '') +
          f"scale={W}:{BH},scale=w='trunc({W}*{Z}/2)*2':h='trunc({BH}*{Z}/2)*2':eval=frame,"
          f"crop={W}:{BH}:x='clip(iw*(0.5+({fx}-0.5)*min(1,t/{d:.3f}))-ow/2,0,iw-ow)':y='clip(ih*(0.5+({fy}-0.5)*min(1,t/{d:.3f}))-oh/2,0,ih-oh)',"
          f'{cor},format=yuv420p')
    sh('ffmpeg', '-y', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', ENT, '-vf', vf, '-t', f'{d:.3f}',
       '-af', atempo(v), '-ar', '48000', '-ac', '2', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast',
       '-c:a', 'pcm_s16le', f'{TMP}/s{i}.mov')
with open(f'{TMP}/lista.txt', 'w') as f:
    for i in range(len(SEG)): f.write(f"file '{TMP}/s{i}.mov'\n")
sh('ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/lista.txt', '-c', 'copy', f'{TMP}/base.mov')
MORRE = ini[7]

# zoom punch nas batidas + tremor forte nos drops (aplicado sobre a imagem já montada)
punch = '+'.join([f'0.16*gte(t,{d})*exp(-(t-{d})*7)' for d in (D1, D2)] +
                 [f'0.06*gte(t,{b})*exp(-(t-{b})*14)' for b in BATIDAS])
treme = '+'.join(f'gte(t,{d})*exp(-(t-{d})*6)' for d in (D1, D2, MORRE))
ZP = f'(1+{punch})'
fx = (f"scale=w='trunc({W}*{ZP}/2)*2':h='trunc({BH}*{ZP}/2)*2':eval=frame,"
      f"crop={W}:{BH}:x='clip((iw-ow)/2+28*({treme})*sin(t*95),0,iw-ow)':y='clip((ih-oh)/2+20*({treme})*cos(t*81),0,ih-oh)',"
      + ','.join(f"rgbashift=rh=14:bh=-14:enable='between(t,{d},{d + 0.18})'" for d in (D1, D2)) +
      f',pad={W}:{H}:0:{BY}:black')

# textos curtos
TEXTOS = [
    (0.0, D1, 'NUNCA spawne esse <r>GATO</r>'),
    (D1 + 0.05, ini[3], 'ele <r>ARRANCOU</r> o creeper'),
    (D2 + 0.05, MORRE, 'ele <r>NÃO</r> era um gatinho...'),
]
JS = os.path.join(TMP, 'textos.js')
open(JS, 'w').write(r'''
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const REC = process.argv[2], OUT = process.argv[3], itens = JSON.parse(process.argv[4]);
const f = (n) => 'data:font/ttf;base64,' + fs.readFileSync(path.join(REC, n)).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < itens.length; i++) {
    await p.setContent(`<style>@font-face{font-family:T;src:url(${f('OpenSans.ttf')});font-weight:300 800}
    body{margin:0;width:1080px;height:1920px;background:transparent}
    .t{position:absolute;left:60px;right:60px;top:330px;text-align:center;font-family:T;font-weight:800;font-size:58px;line-height:1.15;color:#fff;
      -webkit-text-stroke:10px #0B0B0B;paint-order:stroke fill}
    r{color:#F2140E}</style><div class="t">${itens[i]}</div>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `t${i}.png`), omitBackground: true });
  }
  await b.close();
})();
''')
sh('node', JS, os.path.join(RAIZ, 'recursos'), TMP, json.dumps([h for _, _, h in TEXTOS]))

# poucos efeitos: a música faz o trabalho
SFX = [('quebra', D1 + 0.03), ('baque', ini[4] + 1.3 * (ini[5] - ini[4]) / 1.8), ('impacto', MORRE)]
arq = subprocess.run(['node', '-e', f"const s=require('{PROJ}/estudio3d/sons.js');const out={{}};for(const t of {json.dumps(sorted(set(n for n, _ in SFX)))})out[t]=s.arquivoSom(t,'{TMP}');console.log(JSON.stringify(out))"],
                     capture_output=True, text=True, check=True).stdout
ARQ = json.loads(arq.strip().splitlines()[-1])

ins = ['-i', f'{TMP}/base.mov']
for k in range(len(TEXTOS)): ins += ['-loop', '1', '-t', f'{TOTAL:.2f}', '-i', f'{TMP}/t{k}.png']
iS0 = len(TEXTOS) + 1
for nm, t0 in SFX: ins += ['-itsoffset', f'{t0:.3f}', '-i', ARQ[nm]]
ins += ['-i', MUSICA]; iM = iS0 + len(SFX)

fc = [f'[0:v]{fx}[b]']; cur = '[b]'
for k, (a, b, _h) in enumerate(TEXTOS):
    fc.append(f"{cur}[{k + 1}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})'[v{k}]"); cur = f'[v{k}]'
fc.append(f"{cur}" + ','.join(f"drawbox=x=0:y={BY}:w={W}:h={BH}:color=white@0.5:t=fill:enable='between(t,{d},{d + 0.06})'" for d in (D1, D2)) + '[v]')
sfx = ''.join(f'[{iS0 + k}:a]' for k in range(len(SFX)))
fc.append(f'{sfx}amix=inputs={len(SFX)}:normalize=0,volume=0.45[sfx]')
fc.append('[0:a]volume=0.4[jogo]')
fc.append(f'[{iM}:a]aformat=sample_rates=48000:channel_layouts=stereo,afade=t=out:st={TOTAL - 0.4:.2f}:d=0.4[mus]')
fc.append(f'[mus][jogo][sfx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.2:LRA=11[a]')
sh('ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-t', f'{TOTAL:.3f}',
   '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', SAI)
print(f'Pronto: {SAI} ({TOTAL:.1f} s) | drop1 {D1}s, drop2 {D2}s, {len(BATIDAS)} batidas | blocos {[round(v, 2) for v in ini]}')
