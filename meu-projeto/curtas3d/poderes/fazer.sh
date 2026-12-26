#!/bin/bash
# ./fazer.sh <slug> [previa]   ficha.json -> voz -> som -> quadros -> MP4 + capa (videos/<slug>/out)
#   previa: renderiza só 1 quadro por cena (folha de contato em videos/<slug>/previa.jpg)
set -e; cd "$(dirname "$0")"; S=$1; D=videos/$S; export NODE_PATH=/opt/node22/lib/node_modules
python3 voz.py $D
INFO=$(python3 -c "
from linhas import linhas; import json
f,L,T=linhas('$D'); c=f.get('capa',{}); q=c.get('quadro','auto:'+str(L[-2].get('tpl')))
if str(q).startswith('auto:'):
    l=([x for x in L if x.get('tpl')==q[5:]] or [L[-2]])[0]; q=l['a']+int((l['b']-l['a'])*0.4)
prev=','.join(str(int(x['a']+(x['b']-x['a'])*float(__import__('os').environ.get('PREVK','0.55')))) for x in L)
print(T, q, prev)")
read TOTAL CAPA PREV <<< "$INFO"
if [ "$2" = "previa" ]; then
  rm -rf $D/previa && node ../render.mjs "poderes?v=$S" $D/previa "$PREV" 2>&1 | grep -E "pgerr|pronto" ; python3 /home/user/Pace-1/skills/cartoon-audio-short/kit/sheet.py $D/previa $D/previa.jpg; exit 0
fi
python3 audio.py $D && python3 mix.py $D/voz.mp3 $D/music.wav $D/sfx.wav
WORKERS=${WORKERS:-3} RESUME=1 node ../render.mjs "poderes?v=$S" $D/frames "0-$((TOTAL-1))" 2>&1 | grep -E "pgerr|pronto|quadros [0-9]+00/"
L1=$(python3 -c "import json;print(json.load(open('$D/ficha.json'))['capa']['l1'])"); L2=$(python3 -c "import json;print(json.load(open('$D/ficha.json'))['capa'].get('l2',''))")
../finish.sh poderes/videos/$S $S $CAPA "$L1" "$L2"
# pós-processamento (ficha "pos": true): bloom emissivo + color grading (sombras frias, luzes quentes) + vinheta
if python3 -c "import json,sys;sys.exit(0 if json.load(open('$D/ficha.json')).get('pos') else 1)"; then
  ffmpeg -y -v error -i $D/out/$S.mp4 -filter_complex "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.72/0 1/1',gblur=sigma=26[g];[a][g]blend=all_mode=screen:all_opacity=0.5,eq=contrast=1.06:saturation=1.12,colorbalance=rs=-0.03:bs=0.05:rh=0.04:bh=-0.03,vignette=PI/5,format=yuv420p[v]" -map "[v]" -map 0:a -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart $D/out/$S-pos.mp4 && mv $D/out/$S-pos.mp4 $D/out/$S.mp4 && echo "pos ok"
fi
# legendas queimadas (só quando a ficha pede "legendas": true)
if python3 -c "import json,sys;sys.exit(0 if json.load(open('$D/ficha.json')).get('legendas') else 1)"; then
  python3 legenda.py $D && ffmpeg -y -v error -i $D/out/$S.mp4 -vf "ass=$D/work/legendas.ass" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart $D/out/$S-leg.mp4 && mv $D/out/$S-leg.mp4 $D/out/$S.mp4 && echo "legendas ok"
fi
