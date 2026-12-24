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
# legendas queimadas (só quando a ficha pede "legendas": true)
if python3 -c "import json,sys;sys.exit(0 if json.load(open('$D/ficha.json')).get('legendas') else 1)"; then
  python3 legenda.py $D && ffmpeg -y -v error -i $D/out/$S.mp4 -vf "ass=$D/work/legendas.ass" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart $D/out/$S-leg.mp4 && mv $D/out/$S-leg.mp4 $D/out/$S.mp4 && echo "legendas ok"
fi
