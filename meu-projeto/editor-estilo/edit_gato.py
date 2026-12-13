"""Edição profissional do clipe "gato que arranca o creeper" (Minecraft, vertical).

Estrutura (retenção): teaser do monstro (0,5 s) -> gancho falado -> parte colorida e acelerada ->
câmera lenta + zoom + flash vermelho quando o gato arranca o creeper -> arremesso -> "gatinho fofo"
-> virada de terror (música corta, batimento, imagem escura com aberração cromática, tremor) ->
morte -> final com "?/10 de MEDO" e caveira braba.
Música e efeitos são ORIGINAIS (sintetizados), sem direitos autorais de terceiros.

Uso: python3 editor-estilo/edit_gato.py ENTRADA.mp4 SAIDA.mp4
"""
import json, os, subprocess, sys, tempfile

ENT, SAI = sys.argv[1], sys.argv[2]
RAIZ = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(RAIZ)
TMP = tempfile.mkdtemp(prefix='gato-')
W, H, BY, BH, FPS = 1080, 1920, 234, 1452, 30
BAND = '720:968:0:156'  # faixa útil do vídeo original

BRILHO = 'eq=saturation=1.6:contrast=1.08:brightness=0.02,vibrance=intensity=0.3,unsharp=5:5:0.8'
TERROR = ('eq=saturation=0.7:contrast=1.32:brightness=-0.07,colorbalance=rs=0.12:gs=-0.04:bs=-0.06:rm=0.06,'
          'vignette=PI/3.2,noise=alls=10:allf=t,rgbashift=rh=6:bh=-6,unsharp=5:5:0.6')
MORTE = ('eq=saturation=1.1:contrast=1.4:brightness=-0.05,colorbalance=rs=0.25:gs=-0.1:bs=-0.1,'
         'vignette=PI/3,noise=alls=16:allf=t,rgbashift=rh=10:bh=-10')

# (início, fim no original, velocidade, cor, zoom_final, foco_x, foco_y, tremor)
SEG = [
    (15.0, 15.5, 1.0, TERROR, 1.15, 0.5, 0.45, 1.2),   # 0 teaser do monstro
    (0.3, 1.5, 1.5, BRILHO, 1.0, 0.5, 0.5, 0),          # 1 intro
    (2.0, 5.2, 1.6, BRILHO, 1.08, 0.55, 0.3, 0),        # 2 gato pega o creeper
    (5.2, 6.3, 0.55, BRILHO, 1.3, 0.6, 0.3, 0.8),       # 3 ARRANCA (câmera lenta)
    (6.3, 9.8, 1.6, BRILHO, 1.05, 0.5, 0.4, 0),         # 4 segunda cena
    (9.8, 11.6, 0.8, BRILHO, 1.18, 0.55, 0.35, 0.3),    # 5 arremesso
    (12.2, 14.4, 1.4, BRILHO, 1.05, 0.5, 0.55, 0),      # 6 gatinho fofo
    (14.4, 15.7, 0.5, TERROR, 1.35, 0.5, 0.45, 0.6),    # 7 transformação
    (15.7, 18.8, 1.9, MORTE, 1.1, 0.5, 0.5, 1.0),       # 8 morte
    (18.8, 21.5, 1.0, TERROR, 1.0, 0.5, 0.5, 0),        # 9 MORREU (final)
]


def sh(*a): subprocess.run(a, check=True)


# 1) cada trecho com velocidade, cor, zoom contínuo e tremor; som do jogo junto (baixo)
ini = []; t = 0.0
for i, (a, b, v, cor, z, fx, fy, tr) in enumerate(SEG):
    d = (b - a) / v; ini.append(t); t += d
    Wc, Hc = W, BH
    Z = f'(1+({z}-1)*min(1,t/{d:.3f}))'
    shake = f'+{tr}*14*sin(t*97)' if tr else ''
    shakey = f'+{tr}*10*cos(t*83)' if tr else ''
    vf = (f'crop={BAND},setpts=(PTS-STARTPTS)/{v},fps={FPS},scale={Wc}:{Hc},'
          f"scale=w='trunc({Wc}*{Z}/2)*2':h='trunc({Hc}*{Z}/2)*2':eval=frame,"
          f"crop={W}:{BH}:x='clip(iw*(0.5+({fx}-0.5)*min(1,t/{d:.3f}))-ow/2{shake},0,iw-ow)':y='clip(ih*(0.5+({fy}-0.5)*min(1,t/{d:.3f}))-oh/2{shakey},0,ih-oh)',"
          f'{cor},pad={W}:{H}:0:{BY}:black,format=yuv420p')
    tempo = f'atempo={v}' if 0.5 <= v <= 2 else f'atempo={max(0.5, min(2, v))}'
    sh('ffmpeg', '-y', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', ENT, '-vf', vf,
       '-af', f'{tempo},volume=0.45', '-ar', '48000', '-ac', '2', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast',
       '-c:a', 'pcm_s16le', f'{TMP}/s{i}.mov')
TOTAL = t
with open(f'{TMP}/lista.txt', 'w') as f:
    for i in range(len(SEG)): f.write(f"file '{TMP}/s{i}.mov'\n")
sh('ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/lista.txt', '-c', 'copy', f'{TMP}/base.mov')

# 2) falas (narrador brasileiro, voz mais grave e baixa) e momentos-chave
RIP = ini[3] + (5.67 - 5.2) / 0.55     # o creeper é arrancado
VIRA = ini[7]                           # começa a transformação
MORRE = ini[8]
FALAS = [
    (0.15, 'Nunca spawne esse gato no Minecraft.', 'pt-BR-AntonioNeural', '+4%', '-6Hz'),
    (ini[2] + 0.2, 'Olha o que ele fez com o creeper...', 'pt-BR-AntonioNeural', '+6%', '-6Hz'),
    (ini[6] + 0.05, 'Aí eu spawnei um gatinho...', 'pt-BR-AntonioNeural', '+6%', '-2Hz'),
    (VIRA + 0.9, 'Só que ele não era um gatinho.', 'pt-BR-AntonioNeural', '-6%', '-16Hz'),
]
VOZ = os.path.join(PROJ, 'estudio', 'voz.py')
for k, (_, txt, voz, vel, tom) in enumerate(FALAS):
    sh('python3', VOZ, txt, f'{TMP}/f{k}.mp3', voz, vel, f'{TMP}/f{k}.json', tom)

# 3) textos na tela (no topo da imagem), renderizados com as fontes do editor
TEXTOS = [  # (início, fim, html, tamanho)
    (0.0, ini[2] + 0.1, 'NUNCA spawne esse <r>GATO</r>...', 64),
    (ini[2] + 0.15, RIP - 0.05, 'olha o que ele fez<br>com o <g>CREEPER</g>...', 58),
    (RIP, ini[4] + 0.8, 'ele <r>ARRANCOU</r> ele<br>no <r>MEIO</r>!', 66),
    (ini[5] + 0.1, ini[6], 'e jogou <r>LONGE</r>...', 60),
    (ini[6] + 0.05, VIRA, 'aí eu spawnei um<br><p>gatinho fofo</p> :)', 58),
    (VIRA + 0.9, MORRE + 0.15, '!...ele <r>NÃO</r> era<br>um gatinho', 92),
]
JS = os.path.join(TMP, 'textos.js')
open(JS, 'w').write(r'''
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const REC = process.argv[2], OUT = process.argv[3], itens = JSON.parse(process.argv[4]);
const f = (n) => 'data:font/ttf;base64,' + fs.readFileSync(path.join(REC, n)).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < itens.length; i++) {
    let [html, tam] = itens[i]; const terror = html.startsWith('!'); if (terror) html = html.slice(1);
    await p.setContent(`<style>@font-face{font-family:T;src:url(${f('OpenSans.ttf')});font-weight:300 800}@font-face{font-family:C;src:url(${f('Creepster.ttf')})}
    body{margin:0;width:1080px;height:1920px;background:transparent}
    .t{position:absolute;left:40px;right:40px;top:300px;text-align:center;font-family:T;font-weight:800;font-size:${tam}px;line-height:1.12;color:#fff;
      -webkit-text-stroke:11px #0B0B0B;paint-order:stroke fill;filter:drop-shadow(0 4px 4px rgba(0,0,0,.6))}
    r{color:#F2140E} g{color:#3BE36A} p{color:#FF9CCB}</style><div class="t" style="${terror ? 'font-family:C;font-weight:400;letter-spacing:2px;-webkit-text-stroke:12px #000' : ''}">${html}</div>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, `t${i}.png`), omitBackground: true });
  }
  await b.close();
})();
''')
sh('node', JS, os.path.join(RAIZ, 'recursos'), TMP, json.dumps([[h, s] for _, _, h, s in TEXTOS]))

# 4) final: "?/10 de MEDO" + caveira braba (mesmo estilo do editor), quica na batida
FIM = ini[9]
# (o final é desenhado aqui mesmo para não reprocessar a imagem)
open(os.path.join(TMP, 'fim.js'), 'w').write(r'''
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const REC = process.argv[2], OUT = process.argv[3], N = +process.argv[4];
const f = (n) => 'data:font/ttf;base64,' + fs.readFileSync(path.join(REC, n)).toString('base64');
const cav = 'data:image/png;base64,' + fs.readFileSync(path.join(REC, 'cranio_realista.png')).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.mkdirSync(path.join(OUT, 'fim'), { recursive: true });
  for (let i = 0; i < N; i++) {
    const k = i / 30, pulo = k < 0.12 ? 1.7 - (k / 0.12) * 0.7 : 1 + Math.max(0, Math.sin((k - 0.12) * 12)) * 0.08 * Math.exp(-(k - 0.12) * 3);
    const s = 560 * pulo, op = k < 0.12 ? 0.5 + k * 4 : 1, eco = k > 0.2 && k < 0.5;
    await p.setContent(`<style>@font-face{font-family:L;src:url(${f('LilitaOne.ttf')})}@font-face{font-family:C;src:url(${f('Creepster.ttf')})}
      body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
      .f{position:absolute;left:0;right:0;text-align:center;font-family:L;color:#F2100E;-webkit-text-stroke:20px #0A0A0A;paint-order:stroke fill;filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))}</style>
      <div style="position:absolute;left:0;right:0;top:234px;height:1452px;background:radial-gradient(ellipse at 50% 55%,rgba(40,0,0,.55),rgba(0,0,0,.88));opacity:${Math.min(1, k * 6)}"></div>
      <div class="f" style="top:330px;font-size:170px;transform:scale(${k < 0.1 ? 1.4 - k * 4 : 1})">?/10</div>
      <div class="f" style="top:520px;font-size:96px;font-family:C;color:#E8100C;-webkit-text-stroke:12px #000;letter-spacing:3px;opacity:${Math.min(1, k * 4)}">DE MEDO</div>
      ${eco ? `<img src="${cav}" style="position:absolute;left:${540 - 560 * 1.8 / 2}px;top:${1250 - 560 * 1.8 * 0.78 - 40}px;width:${560 * 1.8}px;opacity:${0.45 * (1 - (k - 0.2) / 0.3)}">` : ''}
      <img src="${cav}" style="position:absolute;left:${540 - s / 2}px;top:${1250 - s * 0.78}px;width:${s}px;opacity:${op};filter:drop-shadow(0 0 40px rgba(255,20,0,.55))">`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, 'fim', String(i).padStart(3, '0') + '.png'), omitBackground: true });
  }
  // susto: crânio gigante por um instante na hora da morte
  await p.setContent(`<body style="margin:0;width:1080px;height:1920px;background:transparent"><img src="${cav}" style="position:absolute;left:${540 - 520}px;top:${960 - 820}px;width:1040px;filter:drop-shadow(0 0 60px rgba(255,0,0,.8)) contrast(1.2)"></body>`);
  await p.screenshot({ path: path.join(OUT, 'susto.png'), omitBackground: true });
  await b.close();
})();
''')

CARD = FIM + 0.9; NCARD = int(round((TOTAL - CARD) * FPS))
sh('node', os.path.join(TMP, 'fim.js'), os.path.join(RAIZ, 'recursos'), TMP, str(NCARD))

# 5) efeitos sonoros (sintetizados, de sons.js) e música original
SFX = [('impacto', 0.0), ('glitch', 0.05), ('whoosh', ini[1]), ('whoosh', ini[2]), ('tensao', ini[3]),
       ('quebra', RIP), ('impacto', RIP), ('baque', RIP + 0.08), ('whoosh', ini[4]), ('whoosh', ini[5] + 0.4),
       ('baque', ini[5] + 1.5), ('plim', ini[6] + 0.1), ('pop', ini[6] + 0.9), ('coracao', VIRA + 0.1),
       ('sussurro', VIRA + 0.3), ('tensao', VIRA + 0.6), ('coracao', VIRA + 1.4), ('glitch', MORRE), ('impacto', MORRE), ('impacto', MORRE + 0.2), ('glitch', MORRE + 0.22),
       ('quebra', MORRE + 0.05), ('baque', FIM), ('impacto', CARD), ('sino', CARD + 0.05)]
arq = subprocess.run(['node', '-e', f"const s=require('{PROJ}/estudio3d/sons.js');const out={{}};for(const t of {json.dumps(sorted(set(n for n, _ in SFX)))})out[t]=s.arquivoSom(t,'{TMP}');console.log(JSON.stringify(out))"],
                     capture_output=True, text=True, check=True).stdout
ARQ = json.loads(arq.strip().splitlines()[-1])
sh('python3', os.path.join(PROJ, 'estudio3d', 'musica.py'), f'{TMP}/feliz.wav', f'{VIRA:.2f}', '777')
# trilha de terror: drone grave dissonante que sobe + ruído escuro
dterr = TOTAL - VIRA + 0.2
sh('ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i',
   f"aevalsrc='0.35*sin(2*PI*(46+6*t/{dterr:.2f})*t)+0.25*sin(2*PI*(48.9+8*t/{dterr:.2f})*t)+0.12*sin(2*PI*(92+30*t/{dterr:.2f})*t)*sin(2*PI*3*t)':s=48000:d={dterr:.2f}",
   '-f', 'lavfi', '-i', f'anoisesrc=d={dterr:.2f}:c=brown:a=0.25', '-filter_complex',
   '[1]lowpass=f=300[n];[0][n]amix=inputs=2:normalize=0,afade=t=in:d=0.3,aecho=0.8:0.6:120:0.3,volume=1.6[o]', '-map', '[o]', '-ac', '2', f'{TMP}/terror.wav')

# 6) montagem final
ins = ['-i', f'{TMP}/base.mov']
for k in range(len(TEXTOS)): ins += ['-loop', '1', '-t', f'{TOTAL:.2f}', '-i', f'{TMP}/t{k}.png']
iC = len(TEXTOS) + 1
ins += ['-itsoffset', f'{CARD:.3f}', '-framerate', str(FPS), '-i', f'{TMP}/fim/%03d.png']
ins += ['-loop', '1', '-t', f'{TOTAL:.2f}', '-i', f'{TMP}/susto.png']
iSU = iC + 1
iF0 = iC + 2
for k, (t0, *_r) in enumerate(FALAS): ins += ['-itsoffset', f'{t0:.3f}', '-i', f'{TMP}/f{k}.mp3']
iS0 = iF0 + len(FALAS)
for n, t0 in SFX: ins += ['-itsoffset', f'{max(0, t0):.3f}', '-i', ARQ[n]]
iM = iS0 + len(SFX)
ins += ['-i', f'{TMP}/feliz.wav', '-itsoffset', f'{VIRA:.3f}', '-i', f'{TMP}/terror.wav']

v = '[0:v]'
fc = []
cur = '[0:v]'
for k, (a, b, *_r) in enumerate(TEXTOS):
    fc.append(f"{cur}[{k + 1}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})'[v{k}]"); cur = f'[v{k}]'
# flashes: branco no teaser->intro, vermelho no creeper e na morte, preto no corte da virada
fl = (f"drawbox=x=0:y=0:w={W}:h={H}:color=white@0.7:t=fill:enable='between(t,{ini[1]:.3f},{ini[1] + 0.07:.3f})',"
      f"drawbox=x=0:y={BY}:w={W}:h={BH}:color=red@0.55:t=fill:enable='between(t,{RIP:.3f},{RIP + 0.12:.3f})',"
      f"drawbox=x=0:y={BY}:w={W}:h={BH}:color=red@0.5:t=fill:enable='between(t,{MORRE:.3f},{MORRE + 0.1:.3f})',"
      f"drawbox=x=0:y={BY}:w={W}:h={BH}:color=black@0.85:t=fill:enable='between(t,{VIRA:.3f},{VIRA + 0.08:.3f})'")
fc.append(f'{cur}{fl}[vf]')
SU = MORRE + 0.2
fc.append(f"[vf][{iSU}:v]overlay=x='12*sin(t*90)':y='10*cos(t*77)':enable='between(t,{SU:.3f},{SU + 0.38:.3f})'[vs]")
fc.append(f'[vs][{iC}:v]overlay=0:0:eof_action=pass[v]')
# áudio
falas = ''.join(f'[{iF0 + k}:a]' for k in range(len(FALAS)))
fc.append(f'{falas}amix=inputs={len(FALAS)}:normalize=0,volume=1.5,asplit=2[voz][chave]')
sfx = ''.join(f'[{iS0 + k}:a]' for k in range(len(SFX)))
fc.append(f'{sfx}amix=inputs={len(SFX)}:normalize=0,volume=0.8[sfx]')
fc.append(f'[{iM}:a]volume=0.32,afade=t=out:st={VIRA - 0.15:.2f}:d=0.15[mf]')
fc.append(f'[{iM + 1}:a]volume=0.55[mt]')
fc.append('[mf][mt]amix=inputs=2:normalize=0:duration=longest[mus]')
fc.append('[mus][chave]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[musd]')
fc.append('[0:a]volume=0.6[jogo]')
fc.append(f'[voz][musd][sfx][jogo]amix=inputs=4:normalize=0:duration=first,acompressor=threshold=-16dB:ratio=3,loudnorm=I=-14:TP=-1.2:LRA=8,atrim=0:{TOTAL:.3f}[a]')
sh('ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-t', f'{TOTAL:.3f}',
   '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', SAI)
print(f'Pronto: {SAI} ({TOTAL:.1f} s) | creeper arrancado em {RIP:.2f}s, virada em {VIRA:.2f}s, final em {CARD:.2f}s')
