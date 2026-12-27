#!/bin/bash
# fila contínua: renderiza na ordem os slugs listados em fila.txt (um por linha); marca feitos em feitos.txt
cd "$(dirname "$0")"; touch fila.txt feitos.txt; LOG=/tmp/claude-0/s/844450792815/scratchpad/fila2.log
while true; do
  S=$(grep -vxFf feitos.txt fila.txt | head -1)
  if [ -z "$S" ]; then sleep 30; continue; fi
  echo "== $S $(date +%H:%M)" >> $LOG
  ./fazer.sh $S >> $LOG 2>&1 && echo "OK $S $(date +%H:%M)" >> $LOG || echo "ERRO $S" >> $LOG
  echo $S >> feitos.txt
done
