// Kit de poderes: index.html?v=<slug> lê videos/<slug>/ficha.json + alinhamento.json e monta as cenas pelas frases da narração
import { Motor, W, H } from '../../kit/motor.js';
import { construir } from './mundo.js';
import { T } from './cenas.js';
import { ELENCO, TYK, KAIRO } from './elenco.js';
const slug = new URLSearchParams(location.search).get('v');
const base = `../videos/${slug}/`;
const ficha = await (await fetch(base + 'ficha.json')).json();
const proprio = ficha.proprio ? await import(base + 'cenas.js?' + Date.now()) : null;
const al = await (await fetch(base + 'alinhamento.json')).json();
const st = al.character_start_times_seconds, chars = al.characters, texto = chars.join('');
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const tn = norm(texto);
// início de cada frase (no texto enviado à voz, as frases vão separadas por quebra de linha)
let pos = 0; const linhas = ficha.linhas.map((l) => { const i = tn.indexOf(norm(l.texto).slice(0, 12), pos); const o = i < 0 ? pos : i; pos = o + 1; return { ...l, o }; });
linhas.forEach((l, i) => { l.fim = i + 1 < linhas.length ? linhas[i + 1].o : texto.length; l.a = i === 0 ? 0 : Math.round(st[l.o] * 30) - 3; });
const TOTAL = Math.round(al.character_end_times_seconds.at(-1) * 30) + 24;
linhas.forEach((l, i) => (l.b = i + 1 < linhas.length ? linhas[i + 1].a : TOTAL));
const H0 = ELENCO[ficha.protagonista || 'tyk'] || TYK, K0 = ELENCO[ficha.parceiro || 'kairo'] || KAIRO;
const tela = document.getElementById('tela'); const M = new Motor(tela); const mundo = construir(M);
const saida = document.createElement('canvas'); saida.width = W; saida.height = H; const g = saida.getContext('2d');
window.TOTAL = TOTAL; window.LINHAS = linhas.map(({ tpl, cena, a, b }) => ({ tpl: tpl || cena, a, b }));
window.renderFrame = (f) => {
  const l = linhas.find((x) => f >= x.a && f < x.b) || linhas.at(-1);
  const seg = norm(texto.slice(l.o, l.fim));
  const pal = (w) => { const i = seg.indexOf(norm(w)); return i < 0 ? null : Math.round(st[l.o + i] * 30); };
  mundo.camaBase(); mundo.montanha.visible = false;
  const fn = proprio && l.cena ? proprio[l.cena] : T[l.tpl];
  const S = fn({ f, a: l.a, b: l.b, t: Math.max(0, Math.min(1, (f - l.a) / (l.b - l.a))), p: l, W: mundo, pal, H: l.heroi ? ELENCO[l.heroi] : H0, K: K0, em: (w, d) => (w ? pal(w) : null) ?? d ?? l.a + 12 });
  if (!S.sun && S.interior) S.sun = { az: 160, el: 55 };
  M.render(S, f);
  g.drawImage(tela, 0, 0);
  if (S.flash) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
  if (S.over) S.over(g, f);
  return saida.toDataURL('image/jpeg', 0.93);
};
window.pronto = true;
