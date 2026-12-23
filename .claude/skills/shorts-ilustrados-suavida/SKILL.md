---
name: shorts-ilustrados-suavida
description: Shorts verticais no estilo do canal do usuário (ilustração chibi-anime 3D, cortes a cada ~0,8 s, zoom/push-in constante, impactos de quadrinho, legenda de 1 palavra colorida, narração em 2ª pessoa muito rápida, final em loop com a mãe). Use quando pedirem "vídeo no estilo do meu", "igual ao meu vídeo", "e se você tivesse...", ou um Short com ilustrações geradas e edição frenética. Gera as imagens (Higgsfield, só com aprovação e orçamento), a voz (ElevenLabs) e edita tudo localmente com editor.py.
---

## Regras fixas do usuário (obrigatórias)
- **CENÁRIOS PRÓPRIOS:** todo vídeo ganha cenários novos, construídos só para ele (no motor 3D: um bloco novo em `web/mundo.js` com coordenada própria, como COZ/SALA/RUA2). Nunca reaproveitar cenário, visual ou imagens de outro vídeo.
- **Duração:** todo vídeo precisa ter **mais de 1 minuto** (65–80 s) para o programa de recompensas do TikTok.
- **Sem marca d'água**, a menos que o usuário passe o @.

# Shorts ilustrados — estilo do canal do usuário
Responder sempre em português. Referência analisada: Short de 41 s, 720×1280 a 60 fps, −14 LUFS.

## Duração obrigatória
Todo vídeo precisa ter **mais de 1 minuto** (65–80 s) para entrar no programa de recompensas do TikTok: roteiro de ~260 palavras em 12 falas.

## 1. O que define o estilo (medido no vídeo de referência)
- **Imagem:** ilustração chibi-anime "3D" — cabeça grande, olhos enormes e brilhantes, cabelo espetado com mechas, contorno escuro grosso, cel shading com brilho, cores MUITO saturadas (roxo/azul de fundo, amarelo/vermelho/verde nos personagens e efeitos). Pele lisa, bochechas rosadas.
- **Expressões exageradas:** boca escancarada, dentes cerrados, olhos arregalados ou em espiral, gotas de suor voando, veia de raiva (✚ vermelho), rosto vermelho de dor.
- **Corpo:** proporção chibi (cabeça ≈ 1/3 do corpo), pés e mãos grandes; movimento sutil (respiração, piscada, boca mexendo) — a imagem quase parada, a CÂMERA é que mexe.
- **Ritmo:** ~70 cortes em 41 s → uma imagem nova a cada **0,5–1,0 s**. A mesma ilustração volta com outro enquadramento (close no rosto, plano aberto, detalhe da mão/pé).
- **Câmera:** push-in contínuo (zoom lento de 100→110%), punch-in rápido (100→125% em 4 quadros) nas palavras fortes, tremida curta no impacto, pequenos pans laterais.
- **Efeitos:** explosão estilo quadrinho (estrela amarela/vermelha atrás do personagem), linhas de velocidade radiais brancas, anéis de choque (shockwave), flash branco de 2–3 quadros, partículas/faíscas, brilho (glow) colorido do poder, nuvenzinhas de poeira, vinheta.
- **Mudança de cenário:** a cada frase; cenários cheios de detalhe (quarto de criança à noite com planetas, campo de batalha, fundo abstrato de energia vermelha/azul), sempre com profundidade e luz forte.
- **Legenda:** 1 palavra por vez, centralizada a ~70% da altura, Inter/Montserrat Black, branca com contorno preto grosso e sombra; palavra-chave MAIOR e colorida com a cor do momento (vermelho no perigo/dor, amarelo nos termos, verde no poder/alívio), pop de escala a cada troca.
- **Áudio:** narração masculina jovem, rápida (≈3,8 palavras/s), animada, sem pausas mortas; trilha leve com ducking; whoosh em todo corte, impacto grave nas explosões, "ding" nas revelações, efeitos cômicos. Volume final −14 LUFS.
- **Marca d'água** discreta no canto superior esquerdo (@ do canal).

## 2. Roteiro (35–45 s, 130–160 palavras, 2ª pessoa)
1. Gancho: perrengue do dia a dia em 1 frase ("Você acordou atrasado...").
2. O poder/objeto aparece ("Mas no seu pulso tem...").
3. 3 usos em escalada, cada um resolve e cria um problema pior (regra de 3).
4. Virada: algo dá errado de verdade (bateria, limite, efeito colateral).
5. Entra a mãe (ou quem manda) e pergunta o que aconteceu.
6. Final em loop / resposta curta e engraçada ("Não aconteceu nada.").
Sempre personagens e poderes ORIGINAIS: pode usar a ideia de um desenho famoso, nunca desenhar o personagem/objeto dele.

## 3. Imagens (Higgsfield — custa créditos: pedir aprovação com orçamento antes)
- 10–14 ilustrações 9:16; cada uma vira 2–4 cortes no editor.
- Referência: um quadro do protagonista do canal (menino de cabelo castanho espetado e pijama amarelo) em `medias` com role `image_references` para manter o rosto/roupa e o traço.
- Prompt base: "Same boy and same art style as the reference image: chibi 3D-anime illustration, thick dark outlines, cel shading, glossy very saturated colors … Vertical 9:16, no text, no watermark."
- Conta grátis: 1 geração por vez — enfileirar.

## 4. Montagem (editor.py)
`python3 editor.py <pasta>` lê `ficha.json` (lista de cortes: imagem, início/fim em segundos, enquadramento inicial/final, efeitos) + `voz.mp3` + `alinhamento.json` e gera o MP4 1080×1920 a 30 fps com: Ken Burns/punch-in, shake, flash, explosão de quadrinho, linhas de velocidade, anéis de choque, faíscas, vinheta, saturação reforçada, legenda de 1 palavra (cores por palavra-chave) e mix com trilha/efeitos a −14 LUFS.
Cortes sempre no início real das palavras (alinhamento da ElevenLabs), nunca no chute.

## 5. Capa
Quadro mais forte (close de choque + efeito brilhando), saturação +30%, no máximo 2–3 palavras gigantes.
