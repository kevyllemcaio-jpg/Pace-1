import asyncio, json, ssl, subprocess, edge_tts, edge_tts.communicate as _c
_ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt"); _c.SSL_CTX = _ctx
import edge_tts.network as _n; _n.SSL_CTX = _ctx
V = {'NARR': ('pt-BR-AntonioNeural', '-4%', 0.84), 'RAFA': ('pt-BR-AntonioNeural', '+16%', 1.09), 'LEO': ('pt-BR-AntonioNeural', '+8%', 0.96)}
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
        d = a1 - a0; gap = {2: 0.3, 3: 0.35, 4: 0.35, 5: 0.3, 6: 0.25, 9: 0.3, 11: 0.2, 12: 0.4}.get(i, 0.1 if s['v'] == SEG[min(i + 1, len(SEG) - 1)]['v'] else 0.16)
        for w in W: words.append({'texto': w['texto'], 'inicio': w['inicio'] - a0 + t, 'fim': w['fim'] - a0 + t, 'seg': i, 'v': s['v']})
        files.append((f'work/s{i}.wav', gap)); t += d + gap
    parts = []
    for p, g in files: parts += ['-i', p]
    flt = ''.join(f'[{k}:a]aresample=44100,apad=pad_dur={files[k][1]}[a{k}];' for k in range(len(files))) + ''.join(f'[a{k}]' for k in range(len(files))) + f'concat=n={len(files)}:v=0:a=1[o]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error'] + parts + ['-filter_complex', flt, '-map', '[o]', '-ac', '1', 'voz.wav'], check=True)
    json.dump(words, open('work/words.json', 'w'), ensure_ascii=False); print('total', round(t, 2))
asyncio.run(main())
