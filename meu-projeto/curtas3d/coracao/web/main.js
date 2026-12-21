import { Motor, W, H } from '../../kit/motor.js';
import { construir } from './world.js';
import { estado, TOTAL } from './story.js';
const tela = document.getElementById('tela');
const M = new Motor(tela);
const mundo = construir(M);
const saida = document.createElement('canvas'); saida.width = W; saida.height = H; const g = saida.getContext('2d');
window.TOTAL = TOTAL;
window.renderFrame = (f) => {
  const S = estado(f, mundo);
  M.render(S, f);
  g.drawImage(tela, 0, 0);
  if (S.flash) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
  if (S.over) S.over(g, f);
  return saida.toDataURL('image/jpeg', 0.93);
};
window.pronto = true;
