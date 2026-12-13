"""Edição do clipe "gato que arranca o creeper" (Minecraft, vertical) — versão LIMPA.

Estrutura: parte colorida e acelerada -> câmera lenta + impacto quando o gato arranca o creeper ->
gatinho fofo -> virada de terror (imagem escura, batimento) -> morte -> "MORREU!" do jogo.
Pouco texto, poucos efeitos, nada de imagem por cima: o vídeo do jogo é o protagonista.

Uso: python3 editor-estilo/edit_gato.py ENTRADA.mp4 SAIDA.mp4 [MUSICA.mp3 [SEGUNDO_INICIAL]]
Sem narração. Sem música, sai pronto para colocar a música no próprio Instagram/CapCut.
"""
import json, os, subprocess, sys, tempfile

ENT, SAI = sys.argv[1], sys.argv[2]
MUSICA = sys.argv[3] if len(sys.argv) > 3 else None       # música escolhida (mp3/wav), opcional
MUSICA_INI = float(sys.argv[4]) if len(sys.argv) > 4 else 0  # >0: pula esse trecho da música; <0: música entra atrasada
RAIZ = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(RAIZ)
TMP = tempfile.mkdtemp(prefix='gato-')
W, H, BY, BH, FPS = 1080, 1920, 234, 1452, 30
BAND = '720:968:0:156'  # faixa útil do vídeo original

# cor: viva mas natural no começo; fria e escura no terror (sem granulado nem distorção)
VIVO = 'eq=saturation=1.38:contrast=1.06:brightness=0.01,vibrance=intensity=0.2,unsharp=5:5:0.6'
TERROR = 'eq=saturation=0.6:contrast=1.18:brightness=-0.06,colorbalance=bs=0.05:rs=-0.02,vignette=PI/4.5,unsharp=5:5:0.5'
MORTE = 'eq=saturation=0.85:contrast=1.2:brightness=-0.05,colorbalance=rs=0.12:gs=-0.04:bs=-0.04,vignette=PI/4.5'

# (início, fim no original, velocidade, cor, zoom_final, foco_x, foco_y, tremor)
SEG = [
    (0.3, 1.5, 1.4, VIVO, 1.0, 0.5, 0.5, 0),          # 0 intro
    (2.0, 5.2, 1.6, VIVO, 1.06, 0.55, 0.3, 0),        # 1 gato pega o creeper
    (5.2, 6.3, 0.6, VIVO, 1.22, 0.6, 0.3, 0.4),       # 2 ARRANCA (câmera lenta)
    (6.3, 9.8, 1.6, VIVO, 1.0, 0.5, 0.4, 0),          # 3 segunda cena
    (9.8, 11.6, 0.9, VIVO, 1.1, 0.55, 0.35, 0),       # 4 arremesso
    (12.2, 14.4, 1.4, VIVO, 1.0, 0.5, 0.55, 0),       # 5 gatinho fofo
    (14.4, 15.7, 0.6, TERROR, 1.2, 0.5, 0.45, 0),     # 6 transformação
    (15.7, 18.8, 1.7, MORTE, 1.08, 0.5, 0.5, 0.35),   # 7 morte
    (18.8, 21.5, 1.0, TERROR, 1.06, 0.5, 0.5, 0),     # 8 MORREU (final)
]


def sh(*a): subprocess.run(a, check=True)


# 1) cada trecho com velocidade, cor, zoom suave; som do jogo junto
ini = []; t = 0.0
for i, (a, b, v, cor, z, fx, fy, tr) in enumerate(SEG):
    d = (b - a) / v; ini.append(t); t += d
    Z = f'(1+({z}-1)*min(1,t/{d:.3f}))'
    shx = f'+{tr}*12*sin(t*90)' if tr else ''
    shy = f'+{tr}*9*cos(t*77)' if tr else ''
    vf = (f'crop={BAND},setpts=(PTS-STARTPTS)/{v},fps={FPS},scale={W}:{BH},'
          f"scale=w='trunc({W}*{Z}/2)*2':h='trunc({BH}*{Z}/2)*2':eval=frame,"
          f"crop={W}:{BH}:x='clip(iw*(0.5+({fx}-0.5)*min(1,t/{d:.3f}))-ow/2{shx},0,iw-ow)':y='clip(ih*(0.5+({fy}-0.5)*min(1,t/{d:.3f}))-oh/2{shy},0,ih-oh)',"
          f'{cor},pad={W}:{H}:0:{BY}:black,format=yuv420p')
    sh('ffmpeg', '-y', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', ENT, '-vf', vf,
       '-af', f'atempo={max(0.5, min(2, v))}', '-ar', '48000', '-ac', '2', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast',
       '-c:a', 'pcm_s16le', f'{TMP}/s{i}.mov')
TOTAL = t
with open(f'{TMP}/lista.txt', 'w') as f:
    for i in range(len(SEG)): f.write(f"file '{TMP}/s{i}.mov'\n")
sh('ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/lista.txt', '-c', 'copy', f'{TMP}/base.mov')

# momentos-chave
PEGA = ini[1] + 1.2                       # gato agarra o creeper
RIP = ini[2] + (5.67 - 5.2) / 0.6         # o creeper é arrancado
FOFO = ini[5]
VIRA = ini[6]
MORRE = ini[7]

# 3) só 3 textos curtos, no topo, discretos
TEXTOS = [  # (início, fim, html)
    (0.0, ini[1], 'NUNCA spawne esse <r>GATO</r>'),
    (RIP, RIP + 1.6, 'ele <r>ARRANCOU</r> o creeper'),
    (VIRA + 0.8, MORRE, 'ele <r>NÃO</r> era um gatinho...'),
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

# 4) poucos efeitos sonoros, só nos momentos que importam
SFX = [('tensao', PEGA), ('impacto', RIP), ('quebra', RIP + 0.02), ('baque', ini[4] + 1.3),
       ('coracao', VIRA + 0.1), ('coracao', VIRA + 1.0), ('impacto', MORRE)]
arq = subprocess.run(['node', '-e', f"const s=require('{PROJ}/estudio3d/sons.js');const out={{}};for(const t of {json.dumps(sorted(set(n for n, _ in SFX)))})out[t]=s.arquivoSom(t,'{TMP}');console.log(JSON.stringify(out))"],
                     capture_output=True, text=True, check=True).stdout
ARQ = json.loads(arq.strip().splitlines()[-1])

# 5) montagem final
ins = ['-i', f'{TMP}/base.mov']
for k in range(len(TEXTOS)): ins += ['-loop', '1', '-t', f'{TOTAL:.2f}', '-i', f'{TMP}/t{k}.png']
iS0 = len(TEXTOS) + 1
for nm, t0 in SFX: ins += ['-itsoffset', f'{max(0, t0):.3f}', '-i', ARQ[nm]]
if MUSICA: ins += (['-ss', str(MUSICA_INI)] if MUSICA_INI > 0 else []) + ['-i', MUSICA]

fc = []; cur = '[0:v]'
for k, (a, b, _h) in enumerate(TEXTOS):
    fc.append(f"{cur}[{k + 1}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})'[v{k}]"); cur = f'[v{k}]'
fc.append(f"{cur}drawbox=x=0:y={BY}:w={W}:h={BH}:color=white@0.35:t=fill:enable='between(t,{RIP:.3f},{RIP + 0.06:.3f})'[v]")
sfx = ''.join(f'[{iS0 + k}:a]' for k in range(len(SFX)))
fc.append(f'{sfx}amix=inputs={len(SFX)}:normalize=0,volume=0.6[sfx]')
fc.append(f"[0:a]volume={0.55 if MUSICA else 1.3}[jogo]")
mix = '[jogo][sfx]'
if MUSICA:
    fc.append(f'[{iS0 + len(SFX)}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0'+(f',adelay={int(-MUSICA_INI*1000)}:all=1' if MUSICA_INI < 0 else '')+f',afade=t=out:st={TOTAL - 0.6:.2f}:d=0.6[mus]')
    mix += '[mus]'
fc.append(f'{mix}amix=inputs={mix.count("[")}:normalize=0:duration=first,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.2:LRA=11,atrim=0:{TOTAL:.3f}[a]')
sh('ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-t', f'{TOTAL:.3f}',
   '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', SAI)
print(f'Pronto: {SAI} ({TOTAL:.1f} s) | pega {PEGA:.2f}s, arranca {RIP:.2f}s, virada {VIRA:.2f}s, morte {MORRE:.2f}s')
