# python3 voz.py videos/<slug>  -> voz.mp3 + alinhamento.json (voz 5OO9Z7kXa1vft0o6J8Cf, velocidade 0.95, sem tratamento)
import json, sys, base64, urllib.request, os
d = sys.argv[1]
if os.path.exists(f'{d}/voz.mp3') and '--refazer' not in sys.argv: print('voz já existe'); sys.exit(0)
ficha = json.load(open(f'{d}/ficha.json', encoding='utf-8'))
texto = '\n'.join(l['texto'] for l in ficha['linhas'])
corpo = {"text": texto, "model_id": "eleven_multilingual_v2", "seed": 7,
         "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True, "speed": 0.95}}
req = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/5OO9Z7kXa1vft0o6J8Cf/with-timestamps?output_format=mp3_44100_128",
    data=json.dumps(corpo).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
r = json.load(urllib.request.urlopen(req, timeout=180))
open(f'{d}/voz.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
json.dump(r['alignment'], open(f'{d}/alinhamento.json', 'w'), ensure_ascii=False)
print(d, 'voz ok', r['alignment']['character_end_times_seconds'][-1])
