# TÉO vs KAEL — a luta no cruzamento

Vídeo de luta de 41 s em 16:9 (1920x1080, 30 fps). Refaz, corte a corte e com o mesmo tempo, o vídeo de referência que você mandou, com os nossos stickmen.
Não tem narração nem legenda. O áudio é o do vídeo de referência, sincronizado com os cortes.

- **Código:** `estudio3d/videos/luta-teo-kael.js`
- **Render:** `node estudio3d/render3d.js luta-teo-kael --sem-voz --horizontal`
- **Saída:** `saida/luta-teo-kael-final.mp4`

---

## Personagens e roupas

| Personagem | Visual |
|---|---|
| **TÉO** | Stickman branco com contorno preto e olhos de bolinha. Mantém a **coroa dourada**. Usa camiseta preta justa, calça branca larga com faixa preta e o **"bicho" roxo** enrolado no pescoço e nos ombros. Segura uma **lâmina escura serrilhada** na mão direita. |
| **KAEL** | Stickman branco sem camisa, com **listras azuis** no peito, nos braços e no rosto. Tem **cabelo rosa espetado**, **colete rosa aberto**, calça branca larga, **faixa verde-água** e pulseiras de contas. Quando carrega o poder, solta uma **aura dourada** em anéis. |

As bocas ficam sempre fechadas. Para mostrar expressão, uso olhos e sobrancelhas: bravo, deboche, choque e sério.

Os arquivos das roupas e da ficha são:
- `estudio3d/fantasias-luta.js`
- `estudio3d/videos/ficha-luta.js`

## Cenário

Um cruzamento gigante de cidade grande, em dia claro. Tem:
- faixa de pedestre em X e asfalto com as pistas pintadas;
- prédios de vidro azul e prédios coloridos com painéis (MEGA, PROMO, LOJA, CAIOTYK…);
- árvores, postes, semáforos e carros.

A torre de vidro principal fica no canto noroeste.

O arquivo do cenário é `estudio3d/cenarios/cruzamento.js`.

## Efeitos

Tudo fica em `estudio3d/efeitos-luta.js`:
- poeira e fumaça em nuvens fofas;
- destroços de asfalto e cacos de vidro voando com gravidade;
- faíscas e clarão de impacto;
- onda de choque em anel, no ar ou de poeira rente ao chão;
- cratera com rachadura em teia e placas de asfalto levantadas;
- buraco estilhaçado na fachada de vidro;
- aura dourada.

Por cima da imagem também entram:
- quadro de impacto em negativo;
- flash branco;
- linhas de velocidade;
- rastros dourados;
- tremida de câmera;
- vinheta.

---

## Decupagem (37 cortes)

| # | Tempo | O que acontece |
|---|---|---|
| 1 | 0:00.00 | Câmera baixa. O Téo avança com uma estocada da lâmina e o Kael esquiva para trás. O chão racha. |
| 2 | 0:01.08 | O Téo desce a lâmina de cima para baixo e abre uma cratera. O Kael pula para trás com a aura dourada. |
| 3 | 0:01.80 | Troca rápida: o Kael dá vários socos e o Téo bloqueia com a lâmina. Saem faíscas a cada golpe. |
| 4 | 0:03.04 | Chute giratório do Kael. O Téo se abaixa e a poeira sobe em anel. |
| 5 | 0:04.04 | O Téo acerta um soco no rosto do Kael (quadro em negativo). O Kael solta a aura e revida. |
| 6 | 0:05.48 | Os punhos se chocam no meio: clarão, onda de choque, faíscas e tremida forte. |
| 7 | 0:06.04 | O Kael chuta o Téo, que sai voando girando em direção à torre. |
| 8 | 0:06.80 | Plano geral: o Téo bate na torre de vidro e a fachada se desmancha em sequência, com buracos, cacos e poeira. Uma onda de poeira corre pelo chão. |
| 9 | 0:09.40 | O Téo volta pulando de dentro da poeira e cai em pé na frente, abrindo uma cratera. |
| 10 | 0:11.04 | Investida com corte lateral. O Kael bloqueia com o braço. |
| 11 | 0:11.80 | Close de baixo do Téo, com a lâmina erguida. |
| 12 | 0:12.08 | Debaixo da torre: o Téo olha para cima e o Kael está lá no alto do céu. |
| 13 | 0:13.00 | O Kael mergulha e o Téo rebate com a lâmina. Anel de choque no ar. O Kael é arremessado. |
| 14 | 0:14.00 | Vista da rua: o Kael voa e afunda na fachada sul da torre, que estilhaça. |
| 15 | 0:15.04 | Close da cratera de vidro: o Kael está afundado na fachada, com cacos caindo, e abre um sorriso debochado. |
| 16 | 0:16.80 | O Téo atravessa uma chuva de destroços, salta e cai correndo na direção do Kael. |
| 17 | 0:19.04 | Choque: lâmina contra braço, e o Kael acerta o rosto do Téo. |
| 18 | 0:20.00 | O Kael de frente, com sorriso debochado e poeira no ar. |
| 19 | 0:21.08 | Close extremo do Kael, com a aura dourada pulsando. |
| 20 | 0:21.72 | Visto de cima: o Kael salta alto e despenca com o punho. |
| 21 | 0:22.68 | Cratera gigante no meio do cruzamento, com onda de poeira em anel. O Téo é jogado longe. |
| 22 | 0:24.04 | Visto do alto: o Téo dispara pela avenida e o Kael vem correndo. |
| 23 | 0:25.00 | O Téo acerta o Kael, que é arremessado contra um carro. O carro amassa, com faíscas e cacos. |
| 24 | 0:26.04 | O Kael se levanta em cima do carro amassado. |
| 25 | 0:26.72 | Troca de golpes muito rápida, com rastro dourado. |
| 26 | 0:28.04 | O Téo corre e salta por cima das placas de asfalto levantadas. |
| 27 | 0:29.04 | Corte com rastro dourado. O Kael desvia, agarra o Téo e o joga no chão. |
| 28 | 0:30.04 | Visto de cima: o Téo é cravado no chão e abre uma rachadura em teia. |
| 29 | 0:31.64 | O Téo, agachado na cratera, levanta a lâmina. |
| 30 | 0:32.68 | Close do rosto do Téo, com raiva. |
| 31 | 0:33.04 | O Téo avança e o Kael carrega a aura dourada. |
| 32 | 0:34.04 | O choque final: clarão branco gigante e explosão de poeira e destroços. |
| 33 | 0:35.04 | Plano bem aberto: a onda de poeira engole o cruzamento e estoura os vidros dos prédios. |
| 34 | 0:37.04 | Dentro da poeira: o Téo acerta um soco no rosto do Kael. |
| 35 | 0:37.60 | O Kael voa para trás atravessando a poeira, que engole a câmera. |
| 36 | 0:39.08 | Visto do alto: o cruzamento destruído, com crateras e fumaça. |
| 37 | 0:40.72 | Os olhos do Kael, bem de perto. Fim. |

---

## Postagem

**Título:** TÉO vs KAEL 🔥 a luta que destruiu a cidade

**Descrição:**
O Téo e o Kael finalmente se enfrentaram, e o cruzamento não sobreviveu. 💥
Lâmina contra punho, prédio de vidro estilhaçado, carro amassado e uma cratera no meio da cidade.
Quem ganha essa: o Téo 👑 ou o Kael 🌸?

**Hashtags:** #animação #luta #stickman #animacao3d #fight #anime #edit #caiotyk #shorts #batalha

**Comentário fixado:** Time TÉO 👑 ou time KAEL 🌸? Comenta aí quem ganha a revanche 👀
