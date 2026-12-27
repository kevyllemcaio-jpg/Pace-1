# python3 legenda.py videos/<slug>  -> work/legendas.ass (2 palavras por vez, MAIÚSCULAS, branco com contorno preto, palavras de destaque em amarelo)
import json, sys, unicodedata, re
d = sys.argv[1]
f = json.load(open(f'{d}/ficha.json', encoding='utf-8')); al = json.load(open(f'{d}/alinhamento.json'))
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
dest = {norm(w) for w in f.get('destaque', [])}
ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
pal, cur = [], None
for i, c in enumerate(ch):
    if c.isspace():
        if cur: pal.append(cur); cur = None
        continue
    if cur is None: cur = {'t': '', 'a': st[i], 'b': en[i]}
    cur['t'] += c; cur['b'] = en[i]
if cur: pal.append(cur)
blocos, b = [], []
for p in pal:
    b.append(p)
    if len(b) == 2 or re.search(r'[.,?!…]$', p['t']): blocos.append(b); b = []
if b: blocos.append(b)
ts = lambda s: f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
out = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "",
       "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: L,Inter Black,104,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,1,0,0,0,100,100,0,0,1,9,4,2,60,60,470,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for i, b in enumerate(blocos):
    a = b[0]['a']; fim = blocos[i + 1][0]['a'] if i + 1 < len(blocos) and blocos[i + 1][0]['a'] - b[-1]['b'] < 0.6 else b[-1]['b'] + 0.25
    txt = ' '.join(('{\\c&H00D2FF&}' + w.upper() + '{\\c&HFFFFFF&}') if norm(re.sub(r'[^\w]', '', w)) in dest else w.upper() for w in (re.sub(r'[.,…]+$', '', p['t']) for p in b))
    out.append(f"Dialogue: 0,{ts(a)},{ts(fim)},L,,0,0,0,,{{\\fad(40,0)\\t(0,80,\\fscx112\\fscy112)\\t(80,160,\\fscx100\\fscy100)}}{txt}")
open(f'{d}/work/legendas.ass', 'w', encoding='utf-8').write('\n'.join(out) + '\n'); print('legendas', len(blocos))
