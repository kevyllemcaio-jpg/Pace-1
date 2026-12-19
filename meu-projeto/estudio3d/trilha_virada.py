"""Trilha com VIRADA para vídeos de história (ex.: nota-zero).

Música original (musica.py) até o momento da virada -> silêncio seco -> drone grave de suspense
(audível em celular) -> a música volta do começo no último bloco, para o vídeo emendar em loop.
A música abaixa sozinha quando a narração fala.

Uso: python3 estudio3d/trilha_virada.py VIDEO.mp4 SAIDA.mp4 VIRADA_s VOLTA_s [ABAIXA_s] [semente]
  ABAIXA_s: a partir daqui a música fica mais baixa (pista/tensão) até a virada.
"""
import os, subprocess, sys, tempfile, wave

import numpy as np

VID, OUT, VIRA, VOLTA = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
ABAIXA = float(sys.argv[5]) if len(sys.argv) > 5 else VIRA
SEM = sys.argv[6] if len(sys.argv) > 6 else '4242'
TMP = tempfile.mkdtemp(prefix='trilha-')
AQUI = os.path.dirname(os.path.abspath(__file__))
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VID]))

subprocess.run(['python3', os.path.join(AQUI, 'musica.py'), f'{TMP}/m.wav', f'{max(VIRA, dur - VOLTA) + 1:.2f}', SEM], check=True, capture_output=True)

SR = 44100
n = int((dur - VIRA) * SR); t = np.arange(n) / SR
dr = np.zeros(n)
for f, a in [(110, 0.2), (116.54, 0.16), (164.81, 0.1), (55, 0.18)]:
    for h in range(1, 6): dr += a / h * np.sin(2 * np.pi * f * h * t + h)
dr *= (0.7 + 0.3 * np.sin(2 * np.pi * 0.5 * t)) * np.minimum(1, t / 1.2)
dr = dr / np.max(np.abs(dr)) * 0.8
with wave.open(f'{TMP}/drone.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((dr * 32767).astype(np.int16).tobytes())

# música 1: 0 -> VIRA (corte seco), mais baixa de ABAIXA em diante; música 2: do começo, a partir de VOLTA
vol1 = f"volume='if(lt(t,{ABAIXA:.2f}),1,0.45)':eval=frame"
fc = (f'[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{VIRA:.3f},{vol1},afade=t=out:st={VIRA - 0.06:.3f}:d=0.06[m1];'
      f'[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{dur - VOLTA:.3f},afade=t=in:d=0.15,adelay={int(VOLTA * 1000)}:all=1[m2];'
      f'[2:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay={int(VIRA * 1000)}:all=1,atrim=0:{VOLTA:.3f},afade=t=out:st={VOLTA - 0.3:.3f}:d=0.3[dr];'
      '[m1][m2][dr]amix=inputs=3:normalize=0:duration=longest,volume=0.22[mus];'
      '[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[voz][chave];'
      '[mus][chave]sidechaincompress=threshold=0.02:ratio=5:attack=25:release=350[musd];'
      f'[voz][musd]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.2:LRA=9[a]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', VID, '-i', f'{TMP}/m.wav', '-i', f'{TMP}/drone.wav', '-filter_complex', fc,
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], check=True)
print(OUT)
