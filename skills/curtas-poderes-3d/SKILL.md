---
name: curtas-poderes-3d
description: Cria Shorts verticais 3D "E se...?" do canal Caiotyk (Tyk, Kairo e elenco) com o motor three.js do repositório Pace-1 — cada vídeo com história, cenas e cenário próprios (ficha.json + cenas.js), voz ElevenLabs do canal, música e efeitos mixados, capa dividida e títulos chamativos em inglês. Use sempre que pedirem "faz um short", "e se...", "vídeo de poder", lotes de vídeos por dia ou ajustes nesses vídeos.
---

# Shorts 3D "E se...?" — canal Caiotyk

Tudo vive em `meu-projeto/curtas3d/poderes/` no repositório **Pace-1** (branch de trabalho indicada na sessão).
Responder sempre em **português**.

## Regras do canal (pedidos do dono — não quebrar)
1. **Cada vídeo é único**: história, cenas, estrutura e cenário próprios. NUNCA reaproveitar o mesmo roteiro/cenas trocando só o tema (o dono ficou bravo com 6 vídeos iguais).
2. **Cenário combinando com a história (regra fixa do dono)**: cada cena acontece num lugar que combina com o que está sendo contado (chuva → quadra aberta, sucata → ferro-velho, montanha → mirante, chegada na escola → corredor). Nunca repetir um cenário já usado em outro vídeo só por conveniência (a sala de aula já foi usada em 2 vídeos). Se não existir um lugar que combine, construa. **Varie o cenário**: não deixar tudo na praça/rua. Se a história pede, **construa um cenário novo** em `web/mundo.js` (já existem: quadra, ferro-velho, mirante, shopping, auditório, laboratório, sala de aula, quarto, cozinha, parque, bairro).
3. **Não copiar personagens existentes** (anime, jogos etc.). Pode usar a mecânica/genre de poderes ("poderes do Gojo" = barreira, azul puxa, vermelho empurra, roxo apaga, espaço infinito), mas com **personagem original** (ex.: Ravi) e visual próprio.
4. **Tyk**: sem boné/chapéu, cabelo castanho curto, pele amarela, moletom azul. **Kairo**: cabelo espetado ciano, faixa vermelha, roupa roxa.
5. Personagens novos podem ter "pele normal, braços e pernas normais": usar `limbs: "normal"` e `skin` real.
6a. **Cenas de luta (pedido do dono)**: todo vídeo de poderes precisa de pelo menos 1–2 cenas de luta de verdade para não ficar entediante — o personagem enfrenta um inimigo (vilão, monstro ou rival original), com troca de golpes, esquivas, impacto com `kick`/`shake`/flash, SFX de pancada (thud, lowhit, crash) e câmera acompanhando. Não basta só soltar o poder num alvo parado.
6b. **Personagens sempre originais**: quando pedirem um personagem famoso (anime, desenho, jogo), criar um personagem ORIGINAL do canal com o mesmo tipo de poder, mas nome, cores, roupa, marcas e símbolos próprios (ex.: "Rei Carmesim" no lugar de um rei das maldições de anime). Avisar o dono logo no começo. Nada de nomes, símbolos, técnicas ou visual copiados.
6. Sem legendas nos Shorts (a menos que peçam). Etiquetas/plaquinhas no cenário ok. Nada de "bolinha" e nada de "Rafa".
7. Desenhos/criaturas devem ter **forma de verdade e caprichada** (ex.: dragão preto e vermelho, olhos vermelhos, chifres, bocão feio — nada "mixuruca").
8. Voz: **não tratar/"melhorar"** a voz. Mix: música −12 LU e efeitos −9 LU abaixo da voz; final −14 LUFS.
9. Segurança: chaves de API **só** pelo formulário seguro (request_credential, host `api.elevenlabs.io`, header `xi-api-key`). Nunca pedir/colar chave no chat.

## Voz do canal
ElevenLabs, voz `5OO9Z7kXa1vft0o6J8Cf`, `eleven_multilingual_v2`, seed 7, speed 0.95, stability 0.5, similarity 0.8, style 0.15. (`voz.py` já faz; a chave é injetada pelo proxy com `xi-api-key: proxy-injected`.)

## Fluxo (um vídeo)
1. **Ideia + roteiro** (8–10 falas, 28–36 s). Gancho na 1ª fala ("E se você..."), escalada, virada, final engraçado. Uma cena por fala, cada uma num plano/cenário diferente.
2. Criar `videos/<slug>/ficha.json`:
```json
{ "titulo": "E se ...?", "proprio": true, "protagonista": "tyk", "parceiro": "kairo",
  "capa": { "quadro": 0, "esq": [2, 0.75], "dir": [8, 0.8], "offs": [-270, -270], "l1": "TEXTO AMARELO", "l2": "TEXTO AZUL" },
  "linhas": [ { "texto": "fala narrada", "cena": "abre", "musica": "tenso", "sfx": [["palavra", "lowhit", 0.6], [0, "whoosh", 0.4]] } ] }
```
   - `musica`: leve | tenso | suave | fim | nada. `sfx`: [palavra-da-fala ou offset em quadros, som, ganho]. Sons: pop, ting, tingalto, whoosh, thud, lowhit, boing, cheer, dingdong, crash, trovao, risada.
   - `capa.esq/dir` = [índice da fala, fração dentro dela] para as duas metades; `offs` = deslocamento horizontal do recorte (px) de cada metade.
3. Criar `videos/<slug>/cenas.js` — uma função exportada por `cena`:
```js
import { ator, pis, desliza, quadro, camadas, sm, pr, eo, ei, lerp, kick, shake, aura, balao, explosao, fumaca, estrelas, raio, chuva, chamas, placa, rabisco, POVO, ESCOLA, QUADRA, FERRO, MIRANTE } from "../../web/livre.js";
export function abre(c) {          // c = { f, a, b, t, em(palavra, padrão), H: protagonista, K: parceiro, W: mundo }
  const { f } = c, bum = c.em("explodiu", c.a + 20), fx = [], pts = [];
  const gente = [ator(c.H, x, z, { expr: f >= bum ? "shock" : "smile", pose: "point", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [x, 1.6, z + 5], look: [x, 1.3, z], fov: 48 }, { pos: [x, 1.5, z + 4], look: [x, 1.3, z], fov: 46 });
  return quadro({ cam: kick(cam, f, bum, 1), foco: [x, 1.3, z], gente, fx, pts, flash: 0, dim: 0, over: null });
}
```
   - `c.em("palavra")` = quadro em que a palavra é dita → sincronize reações 0–3 quadros antes.
   - expr: neutral, stern, grin, laugh, nervous, shock, relief, dazed, pained, smile, smile_closed. pose: up, fly, lift, cheeks, carry, point, fork. mode: stand, sit, fall, stroll. Personagem: `{ jacket, pants, boots, skin, hat: "hair"|"spiky", hair, cape, build: "stout"|"kid", limbs: "normal" }`.
   - Cartões fx: `fx.push({ key, cw, ch, x, y, z, w, h, kind: "hard"|"soft"|"glow", rot, draw: (p) => { const g = p.g; ... } })` — sempre de frente pra câmera, `y` = centro. Desenhe com `p.g` (canvas 2D cru) em cartões grandes; `p.poly/p.ell` usam outra escala.
   - Elementos 3D grandes (montanha, prédio) vão em `web/mundo.js` e são ligados/desligados pela cena (ex.: `MUNDO_ALVO`).
   - Luz: `luz: "day"` (padrão) ou `"golden"` + `sun: { az, el }`; `dim` escurece; `over: (g) => ...` desenha por cima da tela (1080×1920).
4. Checar sintaxe como módulo: `cp cenas.js /tmp/x.mjs && node --check /tmp/x.mjs`.
5. **Prévia**: `cd meu-projeto/curtas3d/poderes && PREVK=0.7 ./fazer.sh <slug> previa` → `videos/<slug>/previa.jpg` (1 quadro por cena; gera a voz na 1ª vez). Olhar a folha e corrigir enquadramento antes do render.
   - Quadros soltos: `NODE_PATH=/opt/node22/lib/node_modules WORKERS=1 node ../render.mjs "poderes?v=<slug>" /tmp/vt "560,600,640"`.
6. **Render final** (~50–55 min por Short): adicionar o slug em `fila.txt` (a fila `fila2.sh` roda em segundo plano) ou `./fazer.sh <slug>`. Saída: `videos/<slug>/out/<slug>.mp4` + `capa-<slug>.jpg`; o log mostra LUFS, "qa: 0 problemas" e duração.
7. **Capa**: abrir a imagem; se o texto tapar rosto ou aparecer lixo (cronômetro, corte ruim), ajustar `capa.esq/dir/offs` e rodar `python3 capa.py videos/<slug>`.
8. Entregar MP4 + capa, depois `git add/commit/push` na branch da sessão.

## Antes de renderizar
Mostre ao dono quadros parados das cenas novas/alteradas e só renderize depois. O render leva ~45–55 min (sem GPU, ~3 s por quadro); refazer porque o cenário não combinava desperdiça esse tempo.

## Armadilhas já vistas
- Nome de cena igual a helper/import (`bola`, `montanha`, `maquina`) quebra a página ("cannot write empty image"). Use nomes diferentes.
- Ao mover cenas para outro cenário com substituição automática, constantes globais (ex.: `MT`) podem cair no cenário errado — conferir.
- Cenário novo longe da cidade: evitar o anel de montanhas (raio 380–500 em volta da origem). Posições livres usadas: x = 620, 720, 820 (z = 200).
- Plano grande deitado: `rotation.x = -π/2` só; não combine rotation.z.
- Em 9:16 a meia-largura visível ≈ dist·tan(fov/2)·9/16 — personagens a mais de ~1,2 m do centro somem em closes.
- Árvore grande e canteiros da praça tapam a câmera; prefira cenários novos.
- Renders de prévia deixam o render da fila mais lento.

## Títulos (YouTube, em inglês e chamativos)
Primeira pessoa + palavra em MAIÚSCULA + mistério + 1 emoji no fim. Ex.: "My Superpower Only Works When I'm EMBARRASSED 😳", "I Drew a Dragon… And It CAME TO LIFE 🐉", "My Teacher Is SECRETLY a Supervillain 🦹". #shorts vai na descrição.

## Meta do canal
6 vídeos/dia, ideias variadas (os dois heróis recebendo/descobrindo poderes). Para lotes: escreva todas as fichas primeiro (ideias realmente diferentes, cenários diferentes), faça as prévias, depois enfileire todos em `fila.txt`.

## Padrão de capa (referência do dono — obrigatório)
Use `poderes/capa_estilo.py`: renderize o personagem sozinho na frente de um cartão verde (#00ff00, kind hard, `dof: { cInf: 0 }`), câmera bem perto e de baixo, e rode
`python3 capa_estilo.py render_verde.jpg out/capa.jpg "LINHA 1" "LINHA 2" "PALAVRA-CHAVE"`.
O visual: fundo escuro roxo/azul com chamas e pedras; faixa vermelha pincelada atrás da 1ª linha; texto branco grosso com contorno escuro; palavra-chave GIGANTE em itálico azul brilhante; seta vermelha curva apontando pro rosto; interrogações roxas brilhando; personagem grande em primeiro plano com aura roxa; sombra apagada do personagem ao fundo; poder brilhando na mão.
