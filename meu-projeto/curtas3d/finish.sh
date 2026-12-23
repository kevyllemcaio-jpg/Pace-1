#!/bin/bash
# usage: finish.sh <projeto> <slug> <quadro capa> "<linha1>" "<linha2>"   -> out/<slug>.mp4 + out/capa-<slug>.jpg (sem legenda)
set -e
cd "$(dirname "$0")/$1"; SLUG=$2; CF=$(printf %04d $3); L1=$4; L2=$5
# kit de poderes: refaz som/mix se faltar
if [ ! -f work/mix.wav ] && [ -f ../../audio.py ]; then (cd ../.. && python3 audio.py videos/$SLUG && python3 mix.py videos/$SLUG/voz.mp3 videos/$SLUG/music.wav videos/$SLUG/sfx.wav); fi
L=$(ffmpeg -i work/mix.wav -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}')
G=$(python3 -c "print(-14-($L))")
mkdir -p out
ffmpeg -y -v error -framerate 30 -i frames/f%04d.jpg -i work/mix.wav -filter:a "volume=${G}dB,alimiter=limit=0.89:level=false" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 44100 -ac 2 -shortest -movflags +faststart out/$SLUG.mp4
python3 - "$CF" "$L1" "$L2" "out/capa-$SLUG.jpg" <<'PY'
import sys
from PIL import Image, ImageDraw, ImageFont
cf, l1, l2, out = sys.argv[1:5]
fp = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
im = Image.open(f'frames/f{cf}.jpg').convert('RGB'); W, H = im.size; d = ImageDraw.Draw(im)
def big(txt, y, fill, rot=-4):
    size = 230
    while True:
        f = ImageFont.truetype(fp, size); bb = d.textbbox((0, 0), txt, font=f)
        if bb[2] - bb[0] < W - 120 or size < 80: break
        size -= 10
    w, h = bb[2]-bb[0], bb[3]-bb[1]
    L = Image.new('RGBA', (w + 80, h + 80), (0,0,0,0)); g = ImageDraw.Draw(L)
    g.text((52 - bb[0], 54 - bb[1]), txt, font=f, fill=(20,10,30,210), stroke_width=18, stroke_fill=(20,10,30,210))
    g.text((40 - bb[0], 40 - bb[1]), txt, font=f, fill=fill, stroke_width=18, stroke_fill=(20,10,30))
    L = L.rotate(rot, expand=True, resample=Image.BICUBIC); im.paste(L, ((W - L.width)//2, y), L)
    return L.height
h = big(l1, 1250, (255, 210, 31))
if l2: big(l2, 1250 + h - 40, (46, 134, 240))
im.save(out, quality=93)
PY
echo "loudness: $(ffmpeg -i out/$SLUG.mp4 -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1)"
echo "qa: $(ffmpeg -i out/$SLUG.mp4 -vf 'freezedetect=n=0.001:d=0.4,blackdetect=d=0.1' -map 0:v -f null - 2>&1 | grep -cE 'freeze_start|black_start') problemas"
echo "duração: $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$SLUG.mp4)"
# kit de poderes: capa dividida (quem manda x herói)
if [ -f ../../capa.py ]; then (cd ../.. && python3 capa.py videos/$SLUG) || true; fi
