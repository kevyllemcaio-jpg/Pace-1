import { Motor, W, H } from '../../kit/motor.js';
import { construir } from './world.js';
import { estado } from './story.js';
import { MAPA, TOTAL_VOZ } from './tempo.js';
const TOTAL = TOTAL_VOZ;
// quadro do vídeo (voz original) -> quadro da linha do tempo da animação
const warp = (F) => { for (let i = 1; i < MAPA.length; i++) if (F <= MAPA[i][0]) { const [a, x] = MAPA[i - 1], [b, y] = MAPA[i]; return x + (y - x) * (F - a) / (b - a); } return MAPA[MAPA.length - 1][1]; };
const tela = document.getElementById('tela');
const M = new Motor(tela);
const mundo = construir(M);
const saida = document.createElement('canvas'); saida.width = W; saida.height = H; const g = saida.getContext('2d');
window.TOTAL = TOTAL;
window.renderFrame = (f) => {
  const fa = warp(f);
  const S = estado(fa, mundo);
  M.render(S, fa);
  g.drawImage(tela, 0, 0);
  if (S.flash) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
  if (S.over) S.over(g, f);
  return saida.toDataURL('image/jpeg', 0.93);
};
window.pronto = true;
