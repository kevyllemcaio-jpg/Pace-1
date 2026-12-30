---
name: shorts-chibi-3d
description: Shorts animados 3D chibi no padrão "e se você...?" — poder original + situação comum do Brasil + você como protagonista. Roteiro de 6 cenas (40–60 s) em segunda pessoa, narração rápida, cortes secos, legenda palavra a palavra, efeitos curtos, capa de choque e pacote de postagem. Use quando pedirem short "e se você...", história de poder no cotidiano brasileiro (sinuca com o tio, fliperama, escola, fila do banco, churrasco...) ou o padrão de canal de histórias. Renderiza com o motor three.js de meu-projeto/curtas3d/poderes (ver skill curtas-poderes-3d para o fluxo técnico).
---

## Regras fixas do usuário (obrigatórias)
- **CENÁRIOS PRÓPRIOS:** todo vídeo ganha cenários novos, construídos só para ele (no motor 3D: um bloco novo em `web/mundo.js` com coordenada própria, como COZ/SALA/RUA2). Nunca reaproveitar cenário, visual ou imagens de outro vídeo.
- **Duração:** todo vídeo precisa ter **mais de 1 minuto** (65–80 s) para o programa de recompensas do TikTok.
- **Sem marca d'água**, a menos que o usuário passe o @.

# SKILL — SHORTS ANIMADOS 3D CHIBI (padrão canal de histórias "e se você...?")
Responder sempre em português.

## 1. IDEIA
- Fórmula: poder original + situação comum do Brasil + você como protagonista.
- Situações que funcionam: sinuca com o tio, fliperama, escola, fila do banco, futebol na rua, churrasco de família, ônibus lotado, prova surpresa.
- Poder com regra simples e limite claro: pausar o mundo por 10s, voltar 1 minuto no tempo, ler pensamento de uma pessoa só, força que só funciona com fome.
- Curiosidade no título: minúsculas + emoji. Padrões: "e se você...!?", "como acertar...!", "seu tio conhece...!", "você é o próximo...!"

## 2. ESTRUTURA DO ROTEIRO (40–60 s, 6 cenas)
1. Gancho cotidiano (0–3 s): situação comum + aposta/desafio/problema.
2. Poder aparece na situação comum.
3. Regra do poder em uma frase: como funciona + limite.
4. Escalada: cada uso aumenta força, risco ou bagunça.
5. Clímax cômico: o poder resolve ou bagunça tudo; entra quem não é afetado (mãe, tio, professor).
6. Final em loop: última frase liga com o gancho.

## 3. PERSONAGENS E IMAGENS
- Estilo: animação 3D fofa chibi, cabeças grandes, olhos expressivos, pele lisa, cores saturadas.
- Protagonista fixo: mesmo cabelo, mesma roupa, mesma cor em todas as cenas (no motor: Tyk — cabelo castanho curto, pele amarela, moletom azul).
- Família recorrente diferenciada só pela roupa: mãe de avental/chinelo, tio de camisa aberta, irmã de laço.
- Cenários brasileiros reconhecíveis: barzinho com sinuca, sala de aula, rua com pipa, quintal com churrasqueira. Se não existir, construir em `web/mundo.js`.
- Um personagem principal por cena; fundo simples, sem multidão, sem espelho, **sem texto no cenário** (nada de plaquinha/balão).
- Expressões exageradas: olho arregalado, boca aberta, suor voando, veia na testa.

## 4. CORES E LUZ
- Saturação alta, contraste forte, luz chapada e quente.
- Fundo levemente mais escuro que o personagem pra ele saltar na tela.
- Poder com cor própria brilhante (dourado, azul elétrico, roxo) e glow ao redor.
- Master vertical 1080×1920.

## 5. NARRAÇÃO
- Segunda pessoa: "você" é o protagonista.
- Frases curtas, português informal, gíria leve, ritmo acelerado, sem pausa morta.
- Uma frase = uma cena. Total de 110 a 140 palavras pra 50 segundos.
- Voz do canal (ElevenLabs via `voz.py`, chave só pelo formulário seguro, nunca no chat).

## 6. EDIÇÃO E CORTES
- Corte quase seco no fim real de cada frase: entra direto na próxima cena já acontecendo.
- Sem espaço de espera antes da fala, sem cortar fala no meio, sem legenda adiantada.
- Transcrever a narração palavra a palavra antes de cortar (alinhamento da ElevenLabs); nunca chutar tempo.
- Zoom de reação (punch-in, `kick`) no clímax e nas viradas, sem alongar a cena.
- Efeitos sonoros curtos: whoosh no corte, pop na legenda, impacto no clímax, disco arranhando (`scratch`) na virada cômica.
- Trilha leve de fundo com ducking: abaixa quando a narração fala.

## 7. LEGENDA
- Palavra a palavra ou 2 palavras por vez, grande, no centro.
- Branca com contorno preto grosso; palavra-chave em amarelo.
- Pop de escala a cada troca, sincronizada pela transcrição (`legenda.py` gera ASS do alinhamento e queima com ffmpeg).

## 8. CAPA DO SHORT
- Melhor quadro real do vídeo: close do personagem com expressão de choque + poder brilhando.
- Pouco ou nenhum texto; se tiver, 2–3 palavras gigantes.
- Saturação reforçada.

## 9. PACOTE DE POSTAGEM
Título (minúsculas + emoji), descrição com pergunta, hashtags (#shorts #animacao #historia #comedia #poder), comentário fixado com pergunta curta.

## REGRAS
- Mesmo personagem do começo ao fim, sem movimento bugado.
- Corte quase seco entre cenas, sem espaço de espera, sem cortar fala no meio.
- Poder e personagens originais, nada de anime ou filme famoso.

## Fluxo técnico (motor do Pace-1)
1. `videos/<slug>/ficha.json` (6 linhas = 6 cenas, `sfx` por palavra) + `cenas.js`.
2. `PREVK=0.7 ./fazer.sh <slug> previa` → conferir `previa.jpg`.
3. Render rápido: 4 processos `render.mjs` em paralelo (um por núcleo, `WORKERS=1 RESUME=1`, faixas de quadros diferentes) — 3× mais rápido que um só navegador.
4. `../finish.sh` → MP4 (−14 LUFS), depois `python3 legenda.py videos/<slug>` queima a legenda.
5. Capa: close de choque + glow do poder, 2–3 palavras.
