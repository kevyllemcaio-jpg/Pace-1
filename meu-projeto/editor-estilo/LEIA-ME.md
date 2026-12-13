# Editor no estilo "Shorts de gameplay"

Este estilo foi copiado do vídeo de referência enviado em 13/12/2026.

## O que o estilo tem

| Item | Na referência | No editor |
|---|---|---|
| Formato | 9:16 (720x1280), imagem numa faixa central de 720x952 e **faixas pretas** em cima e embaixo | 1080x1920, faixa de 1080x1428 em y=249, recorte do centro do vídeo (zoom de preenchimento) |
| Cor | Bem saturada | `saturation 1.35`, `contrast 1.06`, nitidez (`unsharp`) |
| Ritmo | Cortes rápidos, construção acelerada | `--acelerar` (ex.: 1.5); cortes detectados automaticamente |
| Transição | Linha branca vertical fina piscando nos cortes | Linha branca de 5 px por 2 quadros em cada corte |
| Título | Pequeno, no alto da faixa, branco com contorno preto, 1 palavra em vermelho, emoji embaixo, por ~2,5 s | `--titulo "Canhão de *FOGO*..."` (palavra entre * fica vermelha) e `--emoji caveira\|fogo` |
| Final (~1,8 s) | Vinheta **azul**, "?/10" grande em vermelho com contorno branco e emoji 3D grande que entra quicando | `--final "?/10"` (qualquer texto) |
| Áudio | Só música, sem narração, comprimida, -14 LUFS | `--musica arquivo.mp3`; sem ela, usa o som do vídeo. `--manter-audio` mistura os dois |

## Uso

```bash
node editor-estilo/editar.js MEU_VIDEO.mp4 --titulo "Canhão de *FOGO*..." --emoji caveira --final "?/10" --acelerar 1.5 --musica minha_musica.mp3
```

- O resultado sai como `MEU_VIDEO-editado.mp4`, ou no caminho de `--saida`.
- **Emojis 3D:** são do Microsoft Fluent Emoji, licença MIT, e ficam na pasta `recursos/`.
- **Música:** use só faixas com direito de uso, como a biblioteca de áudio do YouTube ou os sons em alta do próprio app na hora de postar. A música da referência não vai junto.
