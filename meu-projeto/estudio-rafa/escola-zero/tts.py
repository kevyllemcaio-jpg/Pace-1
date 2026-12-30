import asyncio, json, ssl, subprocess, edge_tts
import edge_tts.communicate as C, edge_tts.network as N
ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt"); C.SSL_CTX = ctx; N.SSL_CTX = ctx
VOZ, RATE, PITCH = 'pt-BR-AntonioNeural', '+20%', 1.12
SEG = json.load(open('fala.json'))
async def gera(i, s):
    c = edge_tts.Communicate(s['t'], VOZ, rate=RATE, boundary='WordBoundary'); W = []
    with open(f'work/s{i}.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': W.append((ch['text'], ch['offset']/1e7, (ch['offset']+ch['duration'])/1e7))
    return W
async def main():
    words, segs, t, ins, pads = [], [], 0.0, [], []
    for i, s in enumerate(SEG):
        W = await gera(i, s); a0 = max(0, W[0][1]-0.02); a1 = W[-1][2]+0.08
        subprocess.run(['ffmpeg','-y','-v','error','-i',f'work/s{i}.mp3','-af',f'atrim={a0}:{a1},asetpts=PTS-STARTPTS,aresample=44100,asetrate={int(44100*PITCH)},aresample=44100,atempo={1/PITCH:.4f}','-ac','1',f'work/s{i}.wav'],check=True)
        d = a1-a0
        if i == len(SEG)-1: gap = 0.45
        else: gap = 0.10 if SEG[i+1]['c'] == s['c'] else 0.18
        for w, b, e in W: words.append({'w': w, 'a': b-a0+t, 'b': e-a0+t, 'seg': i})
        segs.append({'c': s['c'], 'a': t, 'b': t+d, 'k': s['k']})
        ins += ['-i', f'work/s{i}.wav']; pads.append(gap); t += d+gap
    n = len(pads)
    flt = ''.join(f'[{k}:a]apad=pad_dur={pads[k]}[a{k}];' for k in range(n)) + ''.join(f'[a{k}]' for k in range(n)) + f'concat=n={n}:v=0:a=1[o]'
    subprocess.run(['ffmpeg','-y','-v','error']+ins+['-filter_complex',flt,'-map','[o]','-ac','1','-ar','44100','work/voz.wav'],check=True)
    json.dump({'words': words, 'segs': segs, 'total': t}, open('work/tempo.json','w'), ensure_ascii=False)
    print('total', round(t,2))
    for i, s in enumerate(segs): print(i, s['c'], round(s['a'],2), round(s['b'],2))
asyncio.run(main())
