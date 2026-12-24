# python3 legenda.py videos/<slug> [palavras,chave,...]
#   -> out/<slug>-legenda.mp4 : legenda 1–2 palavras por vez, grande no centro, branca com contorno preto,
#      palavra-chave em amarelo, pop de escala a cada troca — tempos tirados do alinhamento da voz (nunca chutados).
import json, sys, os, re, subprocess, unicodedata
d = sys.argv[1].rstrip('/'); slug = os.path.basename(d)
ficha = json.load(open(f'{d}/ficha.json', encoding='utf-8'))
chave = set((ficha.get('legenda_chave') or []) + (sys.argv[2].split(',') if len(sys.argv) > 2 else []))
norm = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
chave = {norm(k) for k in chave}
al = json.load(open(f'{d}/alinhamento.json'))
ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
# palavras com início/fim reais
pal, cur = [], None
for c, a, b in zip(ch, st, en):
    if c.isalnum() or c in "-'":
        if cur is None: cur = {'t': '', 'a': a, 'b': b}
        cur['t'] += c; cur['b'] = b
    else:
        if cur: cur['fimfrase'] = c in '.!?\n'; pal.append(cur); cur = None
        if c in '.!?,:\n' and pal: pal[-1]['pausa'] = True
if cur: pal.append(cur)
# grupos de até 2 palavras (palavra-chave e fim de frase fecham o grupo)
grupos, g = [], []
for w in pal:
    if g and len(g[0]['t']) + 1 + len(w['t']) > 13: grupos.append(g); g = []  # não deixa o grupo passar da largura da tela
    g.append(w)
    if len(g) == 2 or w.get('pausa') or norm(w['t']) in chave or len(w['t']) > 7: grupos.append(g); g = []
if g: grupos.append(g)
def t(s): s = max(0, s); return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
       "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Inter Black,128,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,1,0,0,0,100,100,0,0,1,11,5,5,40,40,0,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for i, g in enumerate(grupos):
    a = g[0]['a']; b = grupos[i + 1][0]['a'] if i + 1 < len(grupos) else g[-1]['b'] + 0.5
    b = min(b, g[-1]['b'] + 0.45)  # some na pausa, sem ficar parado
    txt = ' '.join(('{\\c&H00D2FF&}' + w['t'].upper() + '{\\c&HFFFFFF&}') if norm(w['t']) in chave else w['t'].upper() for w in g)
    n = len(' '.join(w['t'] for w in g)); k = min(1.0, 13 / max(1, n))  # palavra longa sozinha encolhe pra caber
    pop = '{\\an5\\pos(540,1330)\\fscx%d\\fscy%d\\t(0,90,\\fscx%d\\fscy%d)\\t(90,170,\\fscx%d\\fscy%d)}' % (72*k, 72*k, 112*k, 112*k, 100*k, 100*k)
    ass.append(f"Dialogue: 0,{t(a)},{t(b)},Cap,,0,0,0,,{pop}{txt}")
open(f'{d}/work/legenda.ass', 'w', encoding='utf-8').write('\n'.join(ass) + '\n')
src, out = f'{d}/out/{slug}.mp4', f'{d}/out/{slug}-legenda.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-vf', f"ass={d}/work/legenda.ass", '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', out], check=True)
print('legenda ok', len(grupos), 'grupos ->', out)
