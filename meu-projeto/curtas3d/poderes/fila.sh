#!/bin/bash
# ./fila.sh slug1 slug2 ...  -> renderiza em sequência (espera o render atual terminar)
cd "$(dirname "$0")"
while pgrep -f "render.mjs poderes" >/dev/null; do sleep 20; done
for s in "$@"; do echo "== $s $(date +%H:%M)"; ./fazer.sh $s 2>&1 | tail -4; done
echo "FILA PRONTA $(date +%H:%M)"
