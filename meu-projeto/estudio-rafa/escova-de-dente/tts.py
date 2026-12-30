import asyncio, json, ssl, subprocess, edge_tts, edge_tts.communicate as _c
_ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt"); _c.SSL_CTX = _ctx
import edge_tts.network as _n; _n.SSL_CTX = _ctx
V = {'N': ('pt-BR-AntonioNeural', '+22%', 1.08), 'NINA': ('pt-BR-FranciscaNeural', '+15%', 1.2), 'PAI': ('pt-BR-AntonioNeural', '+5%', 0.88), 'LEO': ('pt-BR-AntonioNeural', '+12%', 1.03)}
SEG = json.load(open('fala.json'))
async def one(i, s):
    v, r, p = V[s['v']]; c = edge_tts.Communicate(s['t'], v, rate=r, boundary='WordBoundary'); W = []
    with open(f'work/s{i}.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': W.append({'texto': ch['text'], 'inicio': ch['offset'] / 1e7, 'fim': (ch['offset'] + ch['duration']) / 1e7})
    return W
async def main():
    words, t, files = [], 0.0, []
    for i, s in enumerate(SEG):
        W = await one(i, s); a0 = max(0, W[0]['inicio'] - 0.02); a1 = W[-1]['fim'] + 0.08
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'work/s{i}.mp3', '-af', f'atrim={a0}:{a1},asetpts=PTS-STARTPTS,aresample=44100,asetrate={int(44100*V[s[chr(118)]][2])},aresample=44100,atempo={1/V[s[chr(118)]][2]:.4f}', '-ar', '44100', '-ac', '1', f'work/s{i}.wav'], check=True)
        d = a1 - a0; gap = 0.06
        for w in W: words.append({'texto': w['texto'], 'inicio': w['inicio'] - a0 + t, 'fim': w['fim'] - a0 + t, 'seg': i, 'v': s['v']})
        files.append((f'work/s{i}.wav', gap)); t += d + gap
    parts = []
    for p, g in files: parts += ['-i', p]
    flt = ''.join(f'[{k}:a]aresample=44100,apad=pad_dur={files[k][1]}[a{k}];' for k in range(len(files))) + ''.join(f'[a{k}]' for k in range(len(files))) + f'concat=n={len(files)}:v=0:a=1[o]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error'] + parts + ['-filter_complex', flt, '-map', '[o]', '-ac', '1', 'voz.wav'], check=True)
    json.dump(words, open('work/words.json', 'w'), ensure_ascii=False); print('total', round(t, 2))
asyncio.run(main())
