# mesmas contas do main.js: quadro de início/fim de cada frase e das palavras-gatilho
import json, unicodedata
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
def linhas(d):
    ficha = json.load(open(f'{d}/ficha.json', encoding='utf-8')); al = json.load(open(f'{d}/alinhamento.json'))
    st = al['character_start_times_seconds']; texto = ''.join(al['characters']); tn = norm(texto)
    pos = 0; L = []
    for l in ficha['linhas']:
        i = tn.find(norm(l['texto'])[:12], pos); o = pos if i < 0 else i; pos = o + 1; L.append({**l, 'o': o})
    total = round(al['character_end_times_seconds'][-1] * 30) + 24
    for i, l in enumerate(L):
        l['fim'] = L[i + 1]['o'] if i + 1 < len(L) else len(texto)
        l['a'] = 0 if i == 0 else round(st[l['o']] * 30) - 3
    for i, l in enumerate(L):
        l['b'] = L[i + 1]['a'] if i + 1 < len(L) else total
        seg = norm(texto[l['o']:l['fim']])
        def pal(w, l=l, seg=seg):
            j = seg.find(norm(w)); return None if j < 0 else round(st[l['o'] + j] * 30)
        l['pal'] = pal
    return ficha, L, total
