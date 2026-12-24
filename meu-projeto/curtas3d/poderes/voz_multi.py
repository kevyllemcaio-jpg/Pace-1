# python3 voz_multi.py videos/<slug>  -> voz.mp3 + alinhamento.json juntando uma voz por linha (campo "voz" da ficha)
import json, sys, base64, urllib.request, os, subprocess
VOZES = {"narr": "5OO9Z7kXa1vft0o6J8Cf", "pote": "EXAVITQu4vr4xnSDxMaL", "morangela": "XB0fDUnXU5powFXDhCwa", "bananildo": "TX3LPaxmHKxFdv7VOQHJ",
         "uvanessa": "FGY2WhTYpPnrIDTdsKH5", "limonel": "pNInz6obpgDQGcFmaJgB", "pitaia": "cgSgspJ2msm6clMCkdW9", "misterio": "pNInz6obpgDQGcFmaJgB"}
d = sys.argv[1]; w = f'{d}/work_voz'; os.makedirs(w, exist_ok=True)
ficha = json.load(open(f'{d}/ficha.json', encoding='utf-8'))
GAP = 0.28; chars, st, en, t0, wavs = [], [], [], 0.0, []
for i, l in enumerate(ficha['linhas']):
    mp = f'{w}/{i:02d}.mp3'; aj = f'{w}/{i:02d}.json'
    if not os.path.exists(aj) or '--refazer' in sys.argv:
        corpo = {"text": l['texto'], "model_id": "eleven_multilingual_v2", "seed": 11 + i, "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.05}}
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOZES[l['voz']]}/with-timestamps?output_format=mp3_44100_128", data=json.dumps(corpo).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
        r = json.load(urllib.request.urlopen(req, timeout=180)); open(mp, 'wb').write(base64.b64decode(r['audio_base64'])); json.dump(r['alignment'], open(aj, 'w'))
    al = json.load(open(aj)); wv = f'{w}/{i:02d}.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp, '-ar', '44100', '-ac', '1', wv], check=True)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wv]))
    if i: chars.append('\n'); st.append(t0 - GAP / 2); en.append(t0)
    chars += al['characters']; st += [t0 + x for x in al['character_start_times_seconds']]; en += [t0 + x for x in al['character_end_times_seconds']]
    wavs.append((wv, dur)); t0 += dur + GAP
lst = f'{w}/lista.txt'; sil = f'{w}/sil.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(GAP), sil], check=True)
open(lst, 'w').write(''.join(f"file '{os.path.abspath(a)}'\nfile '{os.path.abspath(sil)}'\n" for a, _ in wavs))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c:a', 'libmp3lame', '-b:a', '160k', f'{d}/voz.mp3'], check=True)
json.dump({"characters": chars, "character_start_times_seconds": st, "character_end_times_seconds": en}, open(f'{d}/alinhamento.json', 'w'), ensure_ascii=False)
print('voz ok', round(en[-1], 2))
