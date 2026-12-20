// LUTA: Téo vs Kael no cruzamento (refaz, corte a corte, o vídeo de referência de 41 s que o usuário mandou).
// Téo: camiseta preta, calça branca larga, "bicho" roxo e lâmina escura (mantém a coroa).
// Kael: sem camisa com listras azuis, colete rosa, cabelo rosa, calça branca e faixa verde-água.
// Sem narração e sem legenda; o áudio final é o do vídeo de referência (efeitos), colocado depois.
//   node estudio3d/render3d.js luta-teo-kael --previa --sem-voz --horizontal
//   node estudio3d/render3d.js luta-teo-kael --sem-voz --horizontal
import * as THREE from 'three';
import { criarStick } from '../personagem-stick.js';
import { ELENCO } from '../personagens-stick.js';
import { vestirPreto, vestirRosa } from '../fantasias-luta.js';
import { criarCruzamento, criarCarro } from '../cenarios/cruzamento.js';
import { criarEfeitos, overlay } from '../efeitos-luta.js';

export const config = { semLegenda: true, musica: false, sonsAuto: false, semFlash: true };

const lim = (x) => Math.min(1, Math.max(0, x));
const EASE = { lin: (k) => k, suave: (k) => k * k * (3 - 2 * k), sai: (k) => 1 - Math.pow(1 - k, 3), entra: (k) => k * k * k, passo: (k) => (k < 1 ? 0 : 1) };
const ESC = 1.7; // escala dos lutadores (~2,4 m)

// ---------- poses (braços/pernas: [rotX (negativo = para frente), abertura]) ----------
const N = { bd: [0, 0.12], be: [0, 0.12], pd: [0, 0.03], pe: [0, 0.03], lean: 0, tw: 0, roll: 0, cab: [0, 0], lam: 0 };
const PO = {
  neutro: {},
  guarda: { bd: [-1.05, 0.3], be: [-1.35, -0.35], pd: [0.4, 0.22], pe: [-0.4, 0.22], lean: 0.12, tw: -0.25 },
  guardaK: { bd: [-1.5, 0.15], be: [-0.95, 0.55], pd: [0.5, 0.3], pe: [-0.45, 0.28], lean: 0.18, tw: 0.2 },
  estocada: { bd: [-1.62, 0.02], be: [0.7, 0.6], pd: [0.8, 0.12], pe: [-0.85, 0.1], lean: 0.38, tw: -0.2 },
  ergue: { bd: [-2.95, 0.1], be: [-2.7, 0.15], pd: [0.35, 0.25], pe: [-0.45, 0.25], lean: -0.15 },
  corte: { bd: [-0.45, 0.12], be: [-0.55, 0.2], pd: [0.7, 0.3], pe: [-0.75, 0.3], lean: 0.5 },
  ladoIni: { bd: [-1.3, 1.5], be: [-1.0, 0.5], pd: [0.45, 0.28], pe: [-0.5, 0.28], lean: 0.15, tw: -0.7 },
  ladoFim: { bd: [-1.45, -0.7], be: [-0.6, 0.6], pd: [0.55, 0.3], pe: [-0.6, 0.3], lean: 0.28, tw: 0.7 },
  socoE: { bd: [-1.0, 0.35], be: [-1.62, -0.05], pd: [0.55, 0.2], pe: [-0.5, 0.2], lean: 0.28, tw: 0.4 },
  socoD: { bd: [-1.62, 0.05], be: [-1.0, 0.25], pd: [0.55, 0.2], pe: [-0.5, 0.2], lean: 0.28, tw: -0.4 },
  armaD: { bd: [0.7, 0.45], be: [-1.4, -0.2], pd: [0.55, 0.25], pe: [-0.55, 0.25], lean: 0.05, tw: 0.55 },
  chute: { bd: [-0.4, 1.2], be: [-0.4, 1.2], pd: [-1.55, 0.35], pe: [0.1, 0.12], lean: -0.35 },
  chuteGiro: { bd: [-0.2, 1.3], be: [-0.2, 1.3], pd: [-0.3, 1.45], pe: [0.05, 0.1], lean: -0.15, roll: 0.25 },
  esquiva: { bd: [-0.9, 0.8], be: [-0.9, 0.8], pd: [-0.35, 0.25], pe: [0.45, 0.2], lean: -0.5 },
  abaixa: { bd: [-1.0, 0.35], be: [-1.2, 0.3], pd: [-0.7, 0.55], pe: [0.8, 0.55], lean: 0.75 },
  bloqueio: { bd: [-1.95, -0.45], be: [-1.75, -0.25], pd: [0.45, 0.25], pe: [-0.4, 0.25], lean: 0.08 },
  bloqueioK: { bd: [-1.7, -0.6], be: [-1.5, -0.5], pd: [0.45, 0.25], pe: [-0.4, 0.25], lean: 0.05 },
  voa: { bd: [-2.6, 0.95], be: [-2.3, 1.15], pd: [0.55, 0.45], pe: [-0.45, 0.5], lean: 0 },
  estrela: { bd: [-0.2, 1.6], be: [-0.2, 1.6], pd: [0, 0.6], pe: [0, 0.6] },
  pulo: { bd: [-2.4, 0.7], be: [0.6, 0.5], pd: [-1.0, 0.3], pe: [0.45, 0.2], lean: 0.2 },
  mergulho: { bd: [-2.9, 0.05], be: [-2.7, 0.1], pd: [0.2, 0.15], pe: [0.3, 0.15], lean: 0 },
  agachado: { bd: [-0.9, 0.7], be: [-0.75, 0.25], pd: [-1.25, 0.5], pe: [0.95, 0.6], lean: 0.62 },
  pronto: { bd: [-2.45, 0.6], be: [-1.25, -0.2], pd: [0.45, 0.3], pe: [-0.45, 0.3], lean: 0.15 },
  aterrissa: { bd: [-0.6, 1.0], be: [-0.5, 0.9], pd: [-0.9, 0.6], pe: [0.9, 0.6], lean: 0.55 },
  abre: { bd: [-0.3, 0.7], be: [-0.3, 0.7], pd: [0.2, 0.2], pe: [-0.2, 0.2], lean: -0.05 },
};
const corre = (k = 1, fase = 0) => (lt) => { const s = Math.sin(lt * 15 + fase); return { bd: [0.95, 0.25], be: [0.95, 0.25], pd: [-1.05 * s * k, 0.1], pe: [1.05 * s * k, 0.1], lean: 0.6 }; };
const correT = (k = 1) => (lt) => { const s = Math.sin(lt * 15); return { bd: [0.6, 0.35], be: [0.9, 0.25], pd: [-1.05 * s * k, 0.1], pe: [1.05 * s * k, 0.1], lean: 0.6 }; };
const resolve = (p, lt) => ({ ...N, ...(typeof p === 'function' ? p(lt) : typeof p === 'string' ? PO[p] : p) });
function misturaPose(a, b, k) {
  const r = {};
  for (const c of Object.keys(N)) { const x = a[c], y = b[c]; r[c] = Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * k) : x + (y - x) * k; }
  return r;
}
/** Trilha de keyframes: [[lt, { pos, ry, pose, expr, rot, chao, e }], ...] -> estado no instante lt. */
function trilha(keys) {
  const ks = []; let ant = { pos: [0, 0, 0], ry: 0, pose: 'neutro', expr: 'bravo', rot: [0, 0, 0], chao: true };
  for (const [t, k] of keys) { ant = { ...ant, e: 'suave', ...k, t }; ks.push(ant); }
  return (lt) => {
    let i = ks.length - 1; while (i > 0 && ks[i].t > lt) i--;
    const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
    const k = b === a ? 0 : EASE[b.e](lim((lt - a.t) / (b.t - a.t)));
    const mx = (u, v) => u.map((x, j) => x + (v[j] - x) * k);
    return {
      pos: mx(a.pos, b.pos), ry: a.ry + (b.ry - a.ry) * k, rot: mx(a.rot, b.rot),
      pose: misturaPose(resolve(a.pose, lt), resolve(b.pose, lt), k),
      expr: k < 0.5 ? a.expr : b.expr, chao: k < 0.5 ? a.chao : b.chao, olhar: a.olhar,
    };
  };
}

export function criar(ctx) {
  const { cena, camera } = ctx;
  const C = criarCruzamento(ctx);
  const E = criarEfeitos(ctx);
  const teo = vestirPreto(criarStick(ELENCO.TEO));
  const kael = vestirRosa(criarStick({}));
  [teo, kael].forEach((p) => { p.scale.setScalar(ESC); p.traverse((m) => { if (m.isMesh) m.receiveShadow = false; }); cena.add(p); });
  const carroAlvo = criarCarro('#C8202C'); carroAlvo.position.set(10, 0, 8.5); carroAlvo.rotation.y = Math.PI / 2; cena.add(carroAlvo);

  // ---------- aplica um estado no personagem ----------
  const pe = new THREE.Vector3(), tmp = new THREE.Vector3();
  function por(p, st, t) {
    p.estado = { bracos: 'normal', expr: st.expr, andar: 0, olharCima: st.pose.cab[0], olharLado: st.pose.cab[1] };
    p.animar(t);
    const q = st.pose;
    p.bracos[0].rotation.set(q.bd[0], 0, -q.bd[1]); p.bracos[1].rotation.set(q.be[0], 0, q.be[1]);
    p.pernas[0].rotation.set(q.pd[0], 0, -q.pd[1]); p.pernas[1].rotation.set(q.pe[0], 0, q.pe[1]);
    p.corpo.rotation.set(q.lean, q.tw, q.roll); p.corpo.position.y = 0;
    p.position.set(...st.pos); p.rotation.set(st.rot[0], st.ry + st.rot[1], st.rot[2], 'YXZ');
    if (st.chao) {
      // pés no chão: acha o pé mais baixo e levanta o corpo
      p.updateMatrixWorld(true);
      let min = Infinity;
      p.pernas.forEach((g) => { pe.set(0, -0.42, 0.035); g.localToWorld(pe); p.worldToLocal(pe); min = Math.min(min, pe.y); });
      p.corpo.position.y = -min;
    }
    p.updateMatrixWorld(true);
  }
  const cabeca = (p) => p.cabeca.getWorldPosition(new THREE.Vector3());
  const peito = (p) => p.tronco.localToWorld(new THREE.Vector3(0, 0.3, 0));
  const punho = (p, i) => p.bracos[i].localToWorld(new THREE.Vector3(0, -0.38, 0));

  // ---------- CORTES (tempos do vídeo de referência) ----------
  const TR = trilha;
  const ry = { L: Math.PI / 2 - 0.45, O: -Math.PI / 2 + 0.45, N: Math.PI, S: 0, L0: Math.PI / 2, O0: -Math.PI / 2 }; // virado para +x (leste), -x, -z, +z
  const segue = (p, off, alvoOff = [0, 1.5, 0]) => () => { const c = p.position; return { pos: [c.x + off[0], c.y + off[1], c.z + off[2]], alvo: [c.x + alvoOff[0], c.y + alvoOff[1], c.z + alvoOff[2]] }; };
  const fixo = (pos, alvo) => () => ({ pos, alvo });
  const desliza = (p0, a0, p1, a1, ease = 'suave') => (lt, d) => { const k = EASE[ease](lim(lt / d)); return { pos: p0.map((v, i) => v + (p1[i] - v) * k), alvo: a0.map((v, i) => v + (a1[i] - v) * k) }; };

  const S = [
    // 1  0.00 estocada do Téo, Kael esquiva para trás
    { d: 1.08, fov: 46,
      T: TR([[0, { pos: [-3.4, 0, 0], ry: ry.L, pose: 'guarda' }], [0.18, { pos: [-2.6, 0, 0], pose: 'guarda' }], [0.32, { pos: [-1.2, 0, 0], pose: 'estocada', e: 'sai' }], [1.08, { pos: [-1.0, 0, 0], pose: 'estocada' }]]),
      K: TR([[0, { pos: [1.5, 0, 0], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [0.25, { pose: 'guardaK' }], [0.4, { pos: [2.3, 0, 0.3], pose: 'esquiva', e: 'sai' }], [1.08, { pos: [2.6, 0, 0.3], pose: 'esquiva' }]]),
      cam: desliza([-0.6, 0.55, 6.6], [0.5, 1.7, 0], [0.0, 0.6, 6.0], [0.8, 1.8, 0]),
      fx: (t) => { E.cratera(t + 0.3, [-0.2, 0, 0.2], { raio: 1.6, placas: 6 }); E.poeira(t + 0.3, [-0.6, 0, 0.2], { n: 10, raio: 4, tam: 1.6, vida: 1.3, opac: 0.6 }); E.detritos(t + 0.3, [-0.4, 0.2, 0.2], { n: 30, vel: 7, cima: 7, tam: 0.25 }); E.tremor(t + 0.3, 0.12, 0.4); },
      over: (lt) => overlay.riscos(lt, lt < 0.4 ? 0.7 : 0, -6) },
    // 2  1.08 golpe de cima para baixo, Kael pula para trás (aura dourada)
    { d: 0.72, fov: 50,
      T: TR([[0, { pos: [-1.0, 0, 0], ry: ry.L, pose: 'ergue' }], [0.25, { pose: 'ergue' }], [0.38, { pos: [-0.6, 0, 0], pose: 'corte', e: 'sai' }], [0.72, { pose: 'corte' }]]),
      K: TR([[0, { pos: [2.4, 0, 0.3], ry: ry.O, pose: 'esquiva', expr: 'deboche' }], [0.2, { pos: [3.2, 1.2, 0.3], pose: 'pulo', chao: false }], [0.45, { pos: [4.4, 1.8, 0.4], pose: 'pulo', chao: false }], [0.72, { pos: [5.0, 0.0, 0.4], pose: 'aterrissa', chao: true }]]),
      cam: desliza([-5.5, 1.1, 6.8], [0.8, 1.6, 0], [-5.0, 1.0, 6.4], [1.2, 1.7, 0]),
      fx: (t) => { E.aura(t, t + 0.72, () => peito(kael), { tam: 2.2 }); E.cratera(t + 0.38, [0.9, 0, 0], { raio: 2.6, placas: 8 }); E.detritos(t + 0.38, [0.9, 0.3, 0], { n: 50, vel: 9, cima: 11, tam: 0.35 }); E.poeira(t + 0.38, [0.9, 0, 0], { n: 10, raio: 6, tam: 2.0, vida: 1.3, opac: 0.6 }); E.faiscas(t + 0.38, [0.9, 0.3, 0], { n: 30 }); E.tremor(t + 0.38, 0.22, 0.45); E.choque(t + 0.38, [0.9, 0.15, 0], { raio: 7, vida: 0.45, fumaca: true }); } },
    // 3  1.80 troca rápida: Kael soca, Téo bloqueia com a lâmina
    { d: 1.24, fov: 44,
      T: TR([[0, { pos: [-1.1, 0, 0], ry: ry.L, pose: 'bloqueio' }], [0.2, { pose: 'guarda' }], [0.32, { pose: 'bloqueio' }], [0.55, { pose: 'ladoIni' }], [0.7, { pose: 'ladoFim', e: 'sai' }], [0.9, { pose: 'bloqueio' }], [1.24, { pos: [-1.3, 0, 0], pose: 'bloqueio' }]]),
      K: TR([[0, { pos: [1.15, 0, 0], ry: ry.O, pose: 'socoD', expr: 'deboche' }], [0.12, { pose: 'socoE' }], [0.24, { pose: 'socoD' }], [0.36, { pose: 'socoE' }], [0.55, { pose: 'guardaK' }], [0.68, { pos: [1.4, 0, 0], pose: 'esquiva', e: 'sai' }], [0.9, { pos: [1.15, 0, 0], pose: 'socoD' }], [1.02, { pose: 'socoE' }], [1.24, { pose: 'socoD' }]]),
      cam: desliza([0.3, 1.7, 5.0], [0, 1.65, 0], [-0.2, 1.8, 4.5], [0, 1.7, 0]),
      fx: (t) => { [0.05, 0.17, 0.29, 0.41, 0.92, 1.05, 1.17].forEach((d, i) => { E.clarao(t + d, [0.05, 1.75 + (i % 2) * 0.15, 0.25], { tam: 3.2, vida: 0.14 }); E.faiscas(t + d, [0.05, 1.8, 0.2], { n: 10, vel: 8 }); E.tremor(t + d, 0.06, 0.15); }); E.poeira(t, [0, 0, 0], { n: 8, raio: 4, tam: 1.6, vida: 1.2, opac: 0.5 }); },
      over: (lt) => overlay.linhas(lt, 0.35) },
    // 4  3.04 chute giratório do Kael, Téo se abaixa
    { d: 1.0, fov: 48,
      T: TR([[0, { pos: [-1.2, 0, 0], ry: ry.L, pose: 'guarda' }], [0.22, { pose: 'abaixa', e: 'sai' }], [0.6, { pose: 'abaixa' }], [1.0, { pos: [-1.6, 0, 0], pose: 'guarda' }]]),
      K: TR([[0, { pos: [1.3, 0, 0], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [0.15, { ry: ry.O - 1.6, pose: 'chuteGiro', e: 'entra' }], [0.55, { ry: ry.O - 2 * Math.PI, pose: 'chuteGiro', e: 'lin' }], [0.8, { ry: ry.O - 2 * Math.PI, pose: 'guardaK' }], [1.0, { pose: 'guardaK' }]]),
      cam: desliza([0.2, 0.7, 6.2], [0, 1.3, 0], [0.4, 0.8, 5.6], [0, 1.4, 0]),
      fx: (t) => { E.choque(t + 0.3, [1.3, 0.12, 0], { raio: 5, vida: 0.5, fumaca: true }); E.poeira(t + 0.3, [1.3, 0, 0], { n: 10, raio: 5, tam: 1.6, vida: 1.2, opac: 0.7 }); },
      over: (lt) => overlay.riscos(lt, lt > 0.15 && lt < 0.6 ? 0.8 : 0, 10) },
    // 5  4.04 Téo acerta um soco, Kael solta a aura e revida
    { d: 1.44, fov: 46,
      T: TR([[0, { pos: [-1.4, 0, 0], ry: ry.L, pose: 'guarda' }], [0.2, { pos: [-0.9, 0, 0], pose: 'guarda' }], [0.32, { pos: [-0.6, 0, 0], pose: 'socoE', e: 'sai' }], [0.6, { pose: 'socoE' }], [0.85, { pose: 'bloqueio' }], [1.44, { pos: [-0.9, 0, 0], pose: 'bloqueio' }]]),
      K: TR([[0, { pos: [1.1, 0, 0], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [0.32, { pose: 'guardaK' }], [0.42, { pos: [1.5, 0, 0], pose: 'esquiva', e: 'sai', expr: 'bravo' }], [0.75, { pos: [1.4, 0, 0], pose: 'armaD' }], [0.92, { pos: [0.9, 0, 0], pose: 'socoD', e: 'sai' }], [1.44, { pose: 'socoD', expr: 'deboche' }]]),
      cam: desliza([-0.4, 2.1, 5.4], [0.3, 1.75, 0], [-0.2, 2.1, 5.0], [0.35, 1.8, 0]),
      fx: (t) => { E.clarao(t + 0.33, () => cabeca(kael), { tam: 3.5, vida: 0.2 }); E.faiscas(t + 0.33, [0.7, 1.95, 0], { n: 18 }); E.tremor(t + 0.33, 0.15, 0.3); E.aura(t + 0.55, t + 1.44, () => peito(kael), { tam: 2.6 }); E.clarao(t + 0.93, [0, 1.8, 0.1], { tam: 4, vida: 0.2 }); E.tremor(t + 0.93, 0.15, 0.3); E.poeira(t + 0.93, [0, 0, 0], { n: 10, raio: 5, tam: 1.8, vida: 1.2, opac: 0.7 }); },
      over: (lt) => (lt > 0.33 && lt < 0.38 ? overlay.negativo() : '') },
    // 6  5.48 punhos se chocam no meio: explosão
    { d: 0.56, fov: 56,
      T: TR([[0, { pos: [-1.0, 0, 0], ry: ry.L, pose: 'guarda' }], [0.1, { pose: 'socoE', e: 'sai' }], [0.56, { pos: [-1.1, 0, 0], pose: 'socoE' }]]),
      K: TR([[0, { pos: [1.0, 0, 0], ry: ry.O, pose: 'armaD', expr: 'bravo' }], [0.1, { pose: 'socoD', e: 'sai' }], [0.56, { pos: [1.1, 0, 0], pose: 'socoD' }]]),
      cam: desliza([0.2, 1.8, 3.8], [0, 1.75, 0], [0.1, 1.85, 3.4], [0, 1.78, 0]),
      fx: (t) => { E.clarao(t + 0.11, [0, 1.8, 0.1], { tam: 9, vida: 0.4 }); E.choque(t + 0.11, [0, 1.8, 0.1], { raio: 6, vida: 0.4, normal: 'camera' }); E.choque(t + 0.16, [0, 1.8, 0.1], { raio: 9, vida: 0.4, normal: 'camera' }); E.faiscas(t + 0.11, [0, 1.8, 0.1], { n: 40, vel: 16 }); E.poeira(t + 0.11, [0, 0, 0], { n: 14, raio: 8, tam: 1.6, vida: 1.4, opac: 0.7, sobe: 0.3 }); E.tremor(t + 0.11, 0.35, 0.5); },
      over: (lt) => (lt > 0.11 && lt < 0.18 ? overlay.negativo() : '') + overlay.flash(lt > 0.11 ? 0.7 * (1 - (lt - 0.11) / 0.2) : 0) + overlay.linhas(lt, lt > 0.11 ? 0.8 : 0) },
    // 7  6.04 Kael chuta o Téo, que sai voando
    { d: 0.76, fov: 52,
      T: TR([[0, { pos: [-0.9, 0, 0], ry: ry.L, pose: 'socoE' }], [0.1, { pos: [-1.2, 0.4, 0], pose: 'voa', chao: false, rot: [0, 0, 0] }], [0.76, { pos: [-8, 5.5, -11], pose: 'voa', chao: false, rot: [-1.2, 0, 0.8], e: 'lin' }]]),
      K: TR([[0, { pos: [0.9, 0, 0], ry: ry.O, pose: 'guardaK', expr: 'bravo' }], [0.1, { pose: 'chute', e: 'sai' }], [0.5, { pose: 'chute' }], [0.76, { pose: 'guardaK', expr: 'deboche' }]]),
      cam: fixo([4.2, 1.3, 3.6], [-4, 2.8, -7]),
      fx: (t) => { E.clarao(t + 0.1, [-0.6, 1.6, 0], { tam: 5, vida: 0.25 }); E.tremor(t + 0.1, 0.25, 0.4); E.choque(t + 0.1, [-0.6, 1.6, 0], { raio: 4, vida: 0.35, normal: [1, 0, 0] }); for (let k = 0; k < 6; k++) E.poeira(t + 0.15 + k * 0.1, [-1.5 - k * 1.2, 0.8 + k * 0.8, -k * 1.7], { n: 6, raio: 1.5, tam: 1.6, vida: 1.0, chao: false, opac: 0.6 }); },
      over: (lt) => overlay.linhas(lt, lt > 0.1 ? 0.6 : 0) },
    // 8  6.80 plano geral: o Téo bate na torre de vidro, a fachada se desmancha
    { d: 2.6, fov: 48,
      T: TR([[0, { pos: [-8, 5.5, -11], ry: ry.L, pose: 'voa', chao: false, rot: [-1.2, 0, 0.8] }], [0.5, { pos: [-17.6, 12, -30], pose: 'voa', chao: false, rot: [-1.6, 0, 1.6], e: 'lin' }], [2.6, { pos: [-17.8, 12, -30], pose: 'estrela', chao: false, rot: [-1.6, 0, 1.6] }]]),
      K: TR([[0, { pos: [2.6, 0, 1.2], ry: -2.55, pose: 'guardaK', expr: 'deboche' }], [2.6, { pose: 'abre' }]]),
      cam: desliza([5.0, 1.6, 13.5], [-14, 11, -26], [4.4, 1.7, 12.8], [-14, 12, -26]),
      fx: (t) => {
        const ti = t + 0.5, P0 = [-18, 12, -30];
        E.clarao(ti, P0, { tam: 22, vida: 0.5 }); E.tremor(ti, 0.3, 0.8);
        E.buraco(ti, P0, [1, 0, 0], { raio: 6 });
        E.vidro(ti, [-17.8, 12, -30], { n: 220, normal: [1, 0.1, 0], vel: 12, tam: 0.9, vida: 4 });
        E.poeira(ti, [-16, 12, -30], { n: 40, raio: 12, tam: 6, vida: 3.5, dir: [1, 0.1, 0], chao: false, sobe: 1, opac: 0.85 });
        E.detritos(ti, [-17.5, 12, -30], { n: 80, vel: 14, cima: 4, tam: 0.8, dir: [1, 0.2, 0.2], cor: '#7A818C' });
        [[0.25, [-18, 22, -24], 7], [0.45, [-18, 5, -38], 8], [0.6, [-18, 28, -36], 9], [0.8, [-18, 14, -22], 7], [1.0, [-18, 36, -28], 8], [1.15, [-18, 6, -24], 7]].forEach(([dd, p, r]) => {
          E.buraco(ti + dd, p, [1, 0, 0], { raio: r }); E.vidro(ti + dd, [p[0] + 0.2, p[1], p[2]], { n: 70, normal: [1, 0, 0], vel: 8, tam: 0.8, vida: 4 }); E.poeira(ti + dd, [p[0] + 2, p[1], p[2]], { n: 18, raio: 9, tam: 7, vida: 3.5, dir: [1, -0.1, 0], chao: false, sobe: 0.5 });
        });
        E.poeira(ti + 0.9, [-15, 0, -30], { n: 40, raio: 24, tam: 7, vida: 3, dir: [1, 0, 0.5], sobe: 1.2, opac: 0.85 });
        E.choque(ti + 0.9, [-15, 0.3, -30], { raio: 22, vida: 1.1, fumaca: true });
        E.detritos(ti + 1.0, [-15, 2, -28], { n: 90, vel: 22, cima: 6, tam: 0.6, dir: [1, 0.1, 0.8], espalha: 1.4 });
      },
      over: () => '' },
    // 9  9.40 o Téo volta pulando da poeira e cai em pé na frente
    { d: 1.64, fov: 48,
      T: TR([[0, { pos: [-11, 7, -14], ry: ry.L - 0.5, pose: 'pulo', chao: false, rot: [0.3, 0, 0], expr: 'bravo' }], [0.45, { pos: [-2.6, 0, 3.4], pose: 'aterrissa', chao: true, rot: [0, 0, 0], e: 'entra' }], [0.9, { pose: 'aterrissa' }], [1.3, { ry: ry.L - 0.3, pose: 'guarda' }], [1.64, { pose: 'guarda' }]]),
      K: TR([[0, { pos: [3.2, 0, -1.2], ry: -1.9, pose: 'guardaK', expr: 'deboche' }], [1.64, { pose: 'guardaK' }]]),
      cam: desliza([1.0, 1.0, 9.6], [-1.5, 2.6, -8], [0.6, 1.0, 9.0], [-1.2, 2.4, -8]),
      fx: (t) => { E.cratera(t + 0.45, [-2.6, 0, 3.4], { raio: 3.2, placas: 8 }); E.poeira(t + 0.45, [-2.6, 0, 3.4], { n: 18, raio: 7, tam: 2.4, vida: 1.8, opac: 0.75 }); E.detritos(t + 0.45, [-2.6, 0.3, 3.4], { n: 40, vel: 8, cima: 8, tam: 0.35 }); E.tremor(t + 0.45, 0.3, 0.5); E.choque(t + 0.45, [-2.6, 0.15, 3.4], { raio: 8, vida: 0.5, fumaca: true }); } },
    // 10  11.04 investida com corte lateral, Kael bloqueia com o braço
    { d: 0.76, fov: 46,
      T: TR([[0, { pos: [-2.6, 0, 1.0], ry: ry.L, pose: correT() }], [0.24, { pos: [-0.4, 0, 0.3], pose: 'ladoIni' }], [0.38, { pose: 'ladoFim', e: 'sai' }], [0.76, { pos: [-0.2, 0, 0.3], pose: 'ladoFim' }]]),
      K: TR([[0, { pos: [1.4, 0, 0.3], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [0.3, { pose: 'bloqueioK' }], [0.45, { pos: [1.8, 0, 0.3], pose: 'bloqueioK', e: 'sai' }], [0.76, { pose: 'bloqueioK' }]]),
      cam: desliza([-1.2, 1.5, 7.0], [0, 1.6, 0], [-0.6, 1.5, 6.4], [0.5, 1.6, 0]),
      fx: (t) => { E.clarao(t + 0.36, [0.8, 1.7, 0.4], { tam: 5, vida: 0.25 }); E.faiscas(t + 0.36, [0.8, 1.7, 0.4], { n: 30, vel: 14 }); E.tremor(t + 0.36, 0.2, 0.35); E.choque(t + 0.36, [0.8, 1.7, 0.4], { raio: 3.5, vida: 0.3, normal: 'camera' }); E.poeira(t + 0.1, [-1.5, 0, 0.6], { n: 8, raio: 4, tam: 1.4, vida: 1.0, opac: 0.6 }); },
      over: (lt) => overlay.riscos(lt, lt < 0.3 ? 0.7 : 0, 0) },
    // 11  11.80 close do Téo, de baixo, pronto para o próximo golpe
    { d: 0.28, fov: 50,
      T: TR([[0, { pos: [-0.2, 0, 0.3], ry: ry.L, pose: { ...PO.pronto, cab: [-0.25, 0] }, expr: 'bravo' }], [0.28, { pose: { ...PO.pronto, cab: [-0.3, 0] } }]]),
      K: null,
      cam: () => { const h = cabeca(teo); return { pos: [h.x + 1.9, h.y - 1.5, h.z + 1.4], alvo: [h.x, h.y - 0.2, h.z] }; } },
    // 12  12.08 debaixo da torre: o Téo olha para cima, Kael lá no alto
    { d: 0.92, fov: 55,
      T: TR([[0, { pos: [-8, 0, -8], ry: -2.4, pose: { ...PO.pronto, cab: [-0.7, 0] }, expr: 'bravo' }], [0.92, { pose: { ...PO.pronto, cab: [-0.75, 0] } }]]),
      K: TR([[0, { pos: [-9, 22, -11], ry: 0.5, pose: 'pulo', chao: false, expr: 'deboche' }], [0.92, { pos: [-9.5, 30, -12], pose: 'mergulho', chao: false, rot: [Math.PI, 0, 0] }]]),
      cam: desliza([-4.6, 0.5, -3.4], [-10.5, 24, -14], [-4.4, 0.6, -3.6], [-10.2, 25, -14]) },
    // 13  13.00 Kael mergulha, anel de choque no ar, o Téo rebate com a lâmina
    { d: 1.0, fov: 58,
      T: TR([[0, { pos: [-8, 0, -8], ry: -2.4, pose: 'pronto', expr: 'bravo' }], [0.1, { pose: 'ergue' }], [0.18, { pose: { ...PO.ergue, bd: [-3.1, 0.3] } }], [0.5, { pose: 'pronto' }], [0.62, { pose: 'ladoFim', e: 'sai' }], [1.0, { pose: 'ladoFim' }]]),
      K: TR([[0, { pos: [-9, 16, -11], ry: 0.5, pose: 'mergulho', chao: false, rot: [Math.PI, 0, 0], expr: 'bravo' }], [0.14, { pos: [-8.1, 4.4, -8.2], e: 'entra' }], [0.4, { pos: [-8.3, 7.5, -8.6], pose: 'voa', rot: [Math.PI * 1.6, 0, 0.4], e: 'sai' }], [0.6, { pos: [-8.2, 5.2, -8.4], pose: 'voa', rot: [Math.PI * 2, 0, 0.2] }], [1.0, { pos: [-14, 13, -12.5], rot: [Math.PI * 2.6, 0, 1.4], e: 'lin', expr: 'choque' }]]),
      cam: desliza([-4.4, 0.7, -3.3], [-8.4, 4.6, -8.8], [-4.0, 0.8, -3.0], [-9, 6.2, -9.2]),
      fx: (t) => { E.choque(t + 0.15, [-8.1, 4.2, -8.2], { raio: 9, vida: 0.55 }); E.choque(t + 0.2, [-8.1, 4.0, -8.2], { raio: 13, vida: 0.6 }); E.clarao(t + 0.15, [-8.1, 4.2, -8.2], { tam: 8, vida: 0.3 }); E.tremor(t + 0.15, 0.3, 0.45); E.poeira(t + 0.15, [-8, 0, -8], { n: 14, raio: 9, tam: 2.4, vida: 1.6, opac: 0.7 }); E.clarao(t + 0.63, [-8.2, 5.0, -8.4], { tam: 6, vida: 0.25 }); E.faiscas(t + 0.63, [-8.2, 5.0, -8.4], { n: 24 }); E.tremor(t + 0.63, 0.25, 0.4); },
      over: (lt) => (lt > 0.15 && lt < 0.21 ? overlay.negativo() : '') + overlay.linhas(lt, lt > 0.62 ? 0.5 : 0) },
    // 14  14.00 da rua: Kael voa e afunda na fachada sul da torre
    { d: 1.04, fov: 44,
      T: null,
      K: TR([[0, { pos: [-14, 13, -12.5], ry: 0.5, pose: 'voa', chao: false, rot: [Math.PI * 2.6, 0, 1.4] }], [0.45, { pos: [-30, 25, -17.4], rot: [Math.PI * 3.1, 0, 1.9], e: 'lin' }], [1.04, { pos: [-30, 25, -17.6], ry: 0, pose: 'estrela', rot: [-0.25, 0, 0] }]]),
      cam: desliza([-31, 1.6, 27], [-29, 20, -18], [-31, 1.7, 26], [-29.5, 22, -18]),
      fx: (t) => { const ti = t + 0.45; E.clarao(ti, [-30, 25, -17.6], { tam: 14, vida: 0.4 }); E.buraco(ti, [-30, 25, -18], [0, 0, 1], { raio: 5 }); E.vidro(ti, [-30, 25, -17.7], { n: 200, normal: [0, 0.15, 1], vel: 10, tam: 0.8, vida: 6 }); E.poeira(ti, [-30, 25, -16], { n: 40, raio: 9, tam: 5, vida: 3.5, dir: [0, 0, 1], chao: false, sobe: 0.6 }); E.tremor(ti, 0.18, 0.5); } },
    // 15  15.04 close da cratera de vidro: Kael afundado, cacos caindo
    { d: 1.76, fov: 50,
      T: null,
      K: TR([[0, { pos: [-30, 24.4, -17.55], ry: 0, pose: 'estrela', chao: false, rot: [-0.25, 0, 0], expr: 'fechados' }], [1.2, { expr: 'fechados' }], [1.3, { expr: 'deboche', pose: { ...PO.estrela, cab: [0.1, 0] } }], [1.76, { pose: { ...PO.estrela, cab: [0.1, 0] } }]]),
      cam: desliza([-26.5, 23.2, -7.5], [-30, 25.6, -18], [-27.2, 23.6, -9.0], [-30, 25.8, -18]),
      fx: (t) => { E.vidro(t, [-30, 27, -17.5], { n: 60, normal: [0, -0.2, 1], vel: 2.5, tam: 0.55, vida: 4, espalha: 1.5 }); E.poeira(t + 0.05, [-30, 25, -16.5], { n: 8, raio: 5, tam: 2.4, vida: 2.0, dir: [0, -0.4, 1], chao: false, sobe: -0.8, opac: 0.45 }); E.detritos(t, [-30, 26.5, -17.3], { n: 24, vel: 2, cima: 1, tam: 0.3, dir: [0, 0, 1], cor: '#8A95A4' }); } },
    // 16  16.80 o Téo atravessa a chuva de destroços e salta na direção do Kael
    { d: 2.24, fov: 52,
      T: TR([[0, { pos: [-9, 0, -5], ry: 0.9, pose: correT(), expr: 'bravo' }], [0.75, { pos: [-4.5, 0, -1.8], pose: correT() }], [1.1, { pos: [-2, 3.2, 0], pose: 'pulo', chao: false }], [1.5, { pos: [0.5, 0, 1.8], pose: 'aterrissa', chao: true, e: 'entra' }], [1.7, { pose: correT() }], [2.24, { pos: [4.2, 0, 2.6], ry: ry.L, pose: 'pronto' }]]),
      K: TR([[0, { pos: [12, 0, 3.4], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [2.24, { pos: [8.4, 0, 2.6], pose: 'guardaK' }]]),
      cam: (lt) => { const c = teo.position; return { pos: [c.x - 2.6, 1.7 + c.y * 0.4, c.z + 3.6], alvo: [c.x + 2, 1.7 + c.y * 0.7, c.z - 0.5] }; },
      fx: (t) => { E.detritos(t - 0.6, [-5, 16, -3], { n: 40, vel: 3, cima: 0, tam: 1.4, cor: '#6E727A', vida: 5 }); E.detritos(t + 0.3, [-1, 18, 0], { n: 30, vel: 3, cima: 0, tam: 1.1, cor: '#7A7D84', vida: 5 }); E.poeira(t + 0.4, [-5, 0, -3], { n: 10, raio: 8, tam: 3, vida: 2.2, opac: 0.6 }); E.cratera(t + 1.5, [0.5, 0, 1.8], { raio: 2.4, placas: 6 }); E.poeira(t + 1.5, [0.5, 0, 1.8], { n: 12, raio: 6, tam: 2, vida: 1.5, opac: 0.7 }); E.tremor(t + 1.5, 0.2, 0.35); E.aura(t, t + 2.24, () => peito(kael), { tam: 2.2 }); },
      over: (lt) => overlay.riscos(lt, lt > 1.6 ? 0.6 : 0, 0) },
    // 17  19.04 choque: lâmina contra braço, Kael acerta o rosto do Téo
    { d: 0.96, fov: 48,
      T: TR([[0, { pos: [4.6, 0, 2.6], ry: ry.L, pose: 'pronto', expr: 'bravo' }], [0.12, { pose: 'corte', e: 'sai' }], [0.42, { pose: 'corte' }], [0.52, { pos: [4.2, 0, 2.6], pose: { ...PO.esquiva, cab: [0, 0.3] }, e: 'sai', expr: 'choque' }], [0.96, { pose: 'guarda', expr: 'bravo' }]]),
      K: TR([[0, { pos: [7.0, 0, 2.6], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [0.1, { pose: 'bloqueioK' }], [0.32, { pose: 'armaD' }], [0.48, { pos: [6.3, 0, 2.6], pose: 'socoD', e: 'sai' }], [0.96, { pose: 'socoD' }]]),
      cam: desliza([5.7, 1.9, 6.7], [5.8, 1.7, 2.6], [5.6, 1.85, 6.2], [5.6, 1.75, 2.6]),
      fx: (t) => { E.clarao(t + 0.13, [5.85, 2.0, 2.7], { tam: 5, vida: 0.22 }); E.faiscas(t + 0.13, [5.85, 2.0, 2.7], { n: 30 }); E.tremor(t + 0.13, 0.2, 0.3); E.clarao(t + 0.5, () => cabeca(teo), { tam: 4, vida: 0.22, cor: '#FFE7B0' }); E.tremor(t + 0.5, 0.3, 0.35); E.poeira(t + 0.5, [5, 0, 2.6], { n: 8, raio: 5, tam: 1.6, vida: 1.2, opac: 0.6 }); },
      over: (lt) => (lt > 0.5 && lt < 0.56 ? overlay.negativo() : '') + overlay.linhas(lt, lt > 0.48 ? 0.5 : 0) },
    // 18  20.00 Kael de frente, sorriso debochado, poeira no ar
    { d: 1.08, fov: 40,
      T: null,
      K: TR([[0, { pos: [7.0, 0, 2.6], ry: ry.O + 0.35, pose: { ...PO.abre, cab: [0.05, 0] }, expr: 'deboche' }], [1.08, { pose: { ...PO.abre, bd: [-0.4, 0.85], be: [-0.4, 0.85], cab: [0.1, -0.1] } }]]),
      cam: (lt) => { const h = cabeca(kael); const k = lt / 1.08; const d = 3.0 - k * 0.5; return { pos: [h.x - d * 0.94, h.y - 0.25, h.z + d * 0.34], alvo: [h.x, h.y - 0.45, h.z] }; },
      fx: (t) => { E.detritos(t - 0.15, [6.5, 0.5, 2.6], { n: 24, vel: 3, cima: 7, tam: 0.12, cor: '#8A8C92' }); E.poeira(t, [7, 0, 2.6], { n: 14, raio: 6, tam: 3, vida: 2.5, opac: 0.5 }); } },
    // 19  21.08 close extremo do Kael com a aura dourada pulsando
    { d: 0.64, fov: 42,
      T: null,
      K: TR([[0, { pos: [7.0, 0, 2.6], ry: ry.O + 0.35, pose: { ...PO.guardaK, cab: [0.1, 0] }, expr: 'deboche' }], [0.64, { pose: { ...PO.guardaK, cab: [0.12, 0] } }]]),
      cam: () => { const h = cabeca(kael); return { pos: [h.x - 1.15 * 0.94, h.y - 0.05, h.z + 1.15 * 0.34], alvo: [h.x, h.y - 0.05, h.z] }; },
      fx: (t) => { E.aura(t, t + 0.64, () => cabeca(kael), { tam: 1.7, ritmo: 0.16 }); E.tremor(t, 0.05, 0.64); },
      over: (lt) => overlay.linhas(lt, 0.45, 50, 50, '255,210,90') },
    // 20  21.72 visto de cima: Kael salta alto e despenca com o punho
    { d: 0.96, fov: 40,
      T: TR([[0, { pos: [-4, 0, 3], ry: 2.2, pose: 'guarda' }], [0.96, { pose: 'guarda' }]]),
      K: TR([[0, { pos: [6, 0, -2], ry: -1.0, pose: 'guardaK', expr: 'bravo' }], [0.15, { pos: [5, 0, -1.6], pose: 'aterrissa' }], [0.5, { pos: [2.5, 9, -0.8], pose: 'pulo', chao: false }], [0.96, { pos: [0, 0.6, 0], pose: 'mergulho', chao: false, rot: [Math.PI * 0.9, 0, 0], e: 'entra' }]]),
      cam: desliza([0, 62, 22], [0, 0, 0], [0, 58, 20], [0, 0, 0]) },
    // 21  22.68 cratera gigante no meio do cruzamento
    { d: 1.36, fov: 42,
      T: TR([[0, { pos: [-4, 0, 3], ry: 2.2, pose: 'guarda' }], [0.15, { pos: [-9, 2, 6], pose: 'voa', chao: false, rot: [-0.8, 0, 0.5], e: 'sai' }], [0.6, { pos: [-14, 0.3, 9], pose: 'voa', chao: false, rot: [-1.5, 0, 1], e: 'lin' }], [1.36, { pos: [-14.5, 0.3, 9.3], pose: 'estrela', chao: false, rot: [-1.55, 0, 0] }]]),
      K: TR([[0, { pos: [0, 0, 0], ry: -1, pose: 'aterrissa', expr: 'bravo' }], [1.36, { pose: 'aterrissa' }]]),
      cam: desliza([0, 54, 19], [0, 0, 0], [0, 50, 18], [0, 0, 0]),
      fx: (t) => { E.cratera(t, [0, 0, 0], { raio: 12, placas: 18 }); E.clarao(t, [0, 1, 0], { tam: 30, vida: 0.4 }); E.poeira(t, [0, 0, 0], { n: 100, raio: 28, tam: 6, vida: 2.0, sobe: 1.5 }); E.detritos(t, [0, 0.5, 0], { n: 160, vel: 26, cima: 14, tam: 0.6 }); E.choque(t, [0, 0.4, 0], { raio: 34, vida: 0.9, fumaca: true }); E.choque(t + 0.05, [0, 0.6, 0], { raio: 22, vida: 0.5 }); E.tremor(t, 0.6, 1.1); },
      over: (lt) => overlay.flash(lt < 0.15 ? 0.6 * (1 - lt / 0.15) : 0) },
    // 22  24.04 visto do alto: o Téo dispara pela avenida
    { d: 0.96, fov: 46,
      T: TR([[0, { pos: [-22, 0, 6], ry: ry.L0, pose: correT(1.2), expr: 'bravo' }], [0.96, { pos: [-6, 0, 6], pose: correT(1.2), e: 'lin' }]]),
      K: TR([[0, { pos: [14, 0, 5.4], ry: ry.O0, pose: corre(1.2) , expr: 'deboche' }], [0.96, { pos: [7, 0, 5.6], pose: corre(1.2), e: 'lin' }]]),
      cam: (lt) => { const c = teo.position; return { pos: [c.x - 7, 13, c.z + 13], alvo: [c.x + 5, 0.5, c.z - 1] }; },
      fx: (t) => { for (let k = 0; k < 8; k++) E.poeira(t + k * 0.12, [-22 + k * 2, 0, 6], { n: 4, raio: 2, tam: 1.6, vida: 1.0, opac: 0.6 }); },
      over: (lt) => overlay.riscos(lt, 0.55, -20) },
    // 23  25.00 choque na avenida: Kael é arremessado contra o carro
    { d: 1.04, fov: 44,
      T: TR([[0, { pos: [-6, 0, 6], ry: ry.L0, pose: correT(1.2), expr: 'bravo' }], [0.15, { pos: [2.2, 0, 6], pose: 'ladoIni', e: 'lin' }], [0.25, { pos: [2.8, 0, 6], pose: 'ladoFim', e: 'sai' }], [1.04, { pos: [3.2, 0, 6], pose: 'ladoFim' }]]),
      K: TR([[0, { pos: [7, 0, 5.6], ry: ry.O0, pose: corre(1.2), expr: 'deboche' }], [0.15, { pos: [4.6, 0, 6], pose: 'guardaK' }], [0.25, { pos: [5.0, 0.6, 6.3], pose: 'voa', chao: false, expr: 'choque' }], [0.42, { pos: [9.6, 1.4, 8.3], pose: 'voa', chao: false, rot: [-1.2, 0, 0.6], e: 'lin' }], [1.04, { pos: [10, 1.25, 8.5], ry: 0, pose: 'estrela', chao: false, rot: [-1.45, 0, 0] }]]),
      cam: desliza([-1, 4, 22], [4, 1.4, 6.5], [0, 3.6, 21], [5.5, 1.4, 7]),
      fx: (t) => { E.clarao(t + 0.25, [3.9, 1.7, 6], { tam: 6, vida: 0.25 }); E.faiscas(t + 0.25, [3.9, 1.7, 6], { n: 24 }); E.tremor(t + 0.25, 0.25, 0.3); const ti = t + 0.42; E.clarao(ti, [10, 1.2, 8.5], { tam: 12, vida: 0.45, cor: '#FFD9A0' }); E.faiscas(ti, [10, 1.0, 8.5], { n: 60, vel: 16, cor: '#FFB347', vida: 0.9 }); E.detritos(ti, [10, 1, 8.5], { n: 60, vel: 14, cima: 10, tam: 0.45, cor: '#4A4D55' }); E.vidro(ti, [10, 1.4, 8.5], { n: 40, normal: [0, 1, 0], vel: 7, tam: 0.35 }); E.poeira(ti, [10, 0.5, 8.5], { n: 26, raio: 9, tam: 3.2, vida: 2.2, opac: 0.8 }); E.tremor(ti, 0.35, 0.5); },
      over: (lt) => (lt > 0.42 && lt < 0.48 ? overlay.negativo() : '') },
    // 24  26.04 o carro amassado; Kael se levanta em cima dele
    { d: 0.68, fov: 46,
      T: null,
      K: TR([[0, { pos: [10, 1.25, 8.5], ry: 0, pose: 'estrela', chao: false, rot: [-1.45, 0, 0], expr: 'fechados' }], [0.3, { pos: [10, 1.0, 8.5], ry: -0.6, pose: 'agachado', chao: false, rot: [0, 0, 0], expr: 'deboche' }], [0.68, { pos: [10, 1.05, 8.5], pose: 'guardaK', chao: false }]]),
      cam: desliza([13.8, 0.9, 13.2], [10, 1.4, 8.5], [13.4, 1.0, 12.6], [10, 1.6, 8.5]) },
    // 25  26.72 troca de golpes muito rápida
    { d: 1.32, fov: 46,
      T: TR([[0, { pos: [5.6, 0, 12], ry: ry.L, pose: 'guarda' }], [0.1, { pose: 'ladoIni' }], [0.2, { pose: 'ladoFim', e: 'sai' }], [0.35, { pose: 'bloqueio' }], [0.5, { pose: 'socoE' }], [0.62, { pose: 'guarda' }], [0.75, { pose: 'ergue' }], [0.88, { pose: 'corte', e: 'sai' }], [1.05, { pose: 'bloqueio' }], [1.32, { pose: 'guarda' }]]),
      K: TR([[0, { pos: [7.9, 0, 12], ry: ry.O, pose: 'guardaK', expr: 'bravo' }], [0.12, { pose: 'bloqueioK' }], [0.3, { pose: 'socoD', e: 'sai' }], [0.42, { pose: 'socoE' }], [0.52, { pose: 'esquiva' }], [0.68, { pose: 'socoD' }], [0.9, { pos: [8.3, 0, 12], pose: 'esquiva', e: 'sai' }], [1.05, { pos: [7.9, 0, 12], pose: 'socoE' }], [1.32, { pose: 'socoD', expr: 'deboche' }]]),
      cam: desliza([6.8, 1.9, 16.2], [6.75, 1.7, 12], [6.6, 1.85, 15.6], [6.75, 1.75, 12]),
      fx: (t) => { [0.2, 0.33, 0.45, 0.68, 0.88, 1.06].forEach((d, i) => { E.clarao(t + d, [6.75 + (i % 2 ? 0.2 : -0.2), 1.8 + (i % 3) * 0.1, 12.2], { tam: 3.6, vida: 0.15, cor: i === 4 ? '#FFD36B' : '#FFFFFF' }); E.faiscas(t + d, [6.75, 1.8, 12.2], { n: 10 }); E.tremor(t + d, 0.1, 0.18); }); E.poeira(t, [6.75, 0, 12], { n: 8, raio: 5, tam: 1.6, vida: 1.2, opac: 0.5 }); },
      over: (lt) => overlay.linhas(lt, 0.4) + overlay.dourados(lt, 0.86) },
    // 26  28.04 o Téo corre e salta por cima das placas de asfalto levantadas
    { d: 1.0, fov: 50,
      T: TR([[0, { pos: [-13, 0, 6], ry: ry.L0 - 0.35, pose: correT(1.2), expr: 'bravo' }], [0.3, { pos: [-8, 0, 4], pose: correT(1.2), e: 'lin' }], [0.62, { pos: [-1.5, 4.6, 1.2], pose: 'pulo', chao: false, e: 'lin' }], [1.0, { pos: [5, 2.0, -1.4], pose: 'pronto', chao: false, e: 'lin' }]]),
      K: null,
      cam: (lt) => { const c = teo.position; return { pos: [c.x - 1.5, 1.0, c.z + 7.5], alvo: [c.x + 1, 1.8 + c.y * 0.7, c.z] }; },
      over: (lt) => overlay.riscos(lt, 0.5, -8) },
    // 27  29.04 corte com rastro dourado; Kael agarra o Téo e o joga no chão
    { d: 1.0, fov: 46,
      T: TR([[0, { pos: [6.5, 1.6, -1.4], ry: ry.L, pose: 'pronto', chao: false }], [0.2, { pos: [8.0, 0, -1.6], pose: 'corte', chao: true, e: 'sai' }], [0.5, { pose: 'corte' }], [0.62, { pos: [9.2, 2.5, -1.8], pose: 'voa', chao: false, rot: [0, 0, 0], expr: 'choque' }], [1.0, { pos: [9.6, 0.4, -2], pose: 'voa', chao: false, rot: [-1.5, 0, 0], e: 'entra' }]]),
      K: TR([[0, { pos: [10.2, 0, -2], ry: ry.O, pose: 'guardaK', expr: 'bravo' }], [0.2, { pos: [10.8, 0, -2.2], pose: 'esquiva', e: 'sai' }], [0.5, { pos: [10.2, 0, -2], pose: 'bloqueioK' }], [0.62, { pose: 'ergue' }], [1.0, { pos: [10.4, 0, -2], pose: 'corte', e: 'entra', expr: 'deboche' }]]),
      cam: desliza([9.2, 1.7, 4.6], [9, 1.6, -1.8], [9.0, 1.6, 4.1], [9.2, 1.4, -1.8]),
      fx: (t) => { E.clarao(t + 0.2, [9, 1.4, -1.6], { tam: 4, vida: 0.2, cor: '#FFD36B' }); E.poeira(t + 0.2, [9, 0, -1.6], { n: 8, raio: 4, tam: 1.6, vida: 1.1, opac: 0.6 }); },
      over: (lt) => overlay.dourados(lt, 0.12, 9) + overlay.riscos(lt, lt > 0.62 ? 0.6 : 0, 70) },
    // 28  30.04 visto de cima: o Téo é cravado no chão, rachadura em teia
    { d: 1.6, fov: 44,
      T: TR([[0, { pos: [9.6, 0.35, -2], ry: ry.L, pose: 'estrela', chao: false, rot: [-1.5, 0, 0], expr: 'choque' }], [1.6, { pose: 'estrela' }]]),
      K: TR([[0, { pos: [11.6, 0, -2.4], ry: -1.9, pose: 'corte', expr: 'deboche' }], [1.6, { pose: 'guardaK' }]]),
      cam: desliza([9.6, 40, 6], [9.6, 0, -2], [9.6, 36, 5.5], [9.6, 0, -2]),
      fx: (t) => { E.cratera(t + 0.06, [9.6, 0, -2], { raio: 9, placas: 9 }); E.poeira(t + 0.06, [9.6, 0, -2], { n: 50, raio: 15, tam: 4.5, vida: 2.4 }); E.choque(t + 0.06, [9.6, 0.3, -2], { raio: 20, vida: 0.8, fumaca: true }); E.detritos(t + 0.06, [9.6, 0.4, -2], { n: 80, vel: 14, cima: 10, tam: 0.45 }); E.tremor(t + 0.06, 0.4, 0.7); E.clarao(t + 0.06, [9.6, 0.6, -2], { tam: 14, vida: 0.3 }); } },
    // 29  31.64 o Téo agachado na cratera, levanta a lâmina
    { d: 1.04, fov: 48,
      T: TR([[0, { pos: [9.6, 0, -2], ry: ry.L, pose: 'agachado', expr: 'bravo' }], [0.5, { pose: 'agachado' }], [1.04, { pose: { ...PO.agachado, bd: [-2.6, 0.8] } }]]),
      K: null,
      cam: desliza([12.3, 0.9, -0.9], [9.6, 1.2, -2], [12.0, 1.0, -1.1], [9.6, 1.3, -2]),
      fx: (t) => { E.poeira(t, [9.6, 0, -2], { n: 10, raio: 8, tam: 2.6, vida: 2.0, opac: 0.45 }); E.detritos(t - 0.1, [9.6, 0.3, -2], { n: 20, vel: 4, cima: 6, tam: 0.18 }); } },
    // 30  32.68 close do rosto do Téo, com raiva
    { d: 0.36, fov: 40,
      T: TR([[0, { pos: [9.6, 0, -2], ry: ry.L, pose: { ...PO.agachado, bd: [-2.6, 0.8], cab: [-0.2, 0] }, expr: 'bravo' }], [0.36, { pose: { ...PO.agachado, bd: [-2.6, 0.8], cab: [-0.25, 0] } }]]),
      K: null,
      cam: () => { const h = cabeca(teo); return { pos: [h.x + 1.6, h.y + 0.02, h.z + 0.75], alvo: [h.x, h.y - 0.1, h.z] }; },
      fx: (t) => E.tremor(t, 0.04, 0.36) },
    // 31  33.04 o Téo avança; Kael carrega a aura dourada
    { d: 1.0, fov: 50,
      T: TR([[0, { pos: [6.4, 0, -2], ry: ry.L, pose: correT(1.2), expr: 'bravo' }], [0.7, { pos: [8.6, 0, -2], pose: 'pronto', e: 'lin' }], [1.0, { pos: [9.1, 0, -2], pose: 'pronto' }]]),
      K: TR([[0, { pos: [11.2, 0, -2], ry: ry.O, pose: 'armaD', expr: 'deboche' }], [1.0, { pose: 'armaD' }]]),
      cam: desliza([6.6, 1.3, 5.6], [8.6, 1.7, -2], [7.1, 1.4, 4.9], [9.2, 1.7, -2]),
      fx: (t) => E.aura(t, t + 1.0, () => peito(kael), { tam: 3.2, ritmo: 0.18 }),
      over: (lt) => overlay.riscos(lt, lt < 0.7 ? 0.6 : 0, 0) },
    // 32  34.04 o choque final: clarão e onda de poeira
    { d: 1.0, fov: 54,
      T: TR([[0, { pos: [9.1, 0, -2], ry: ry.L, pose: 'pronto', expr: 'bravo' }], [0.08, { pose: 'ladoFim', e: 'sai' }], [1.0, { pos: [8.6, 0, -2], pose: 'ladoFim' }]]),
      K: TR([[0, { pos: [11.0, 0, -2], ry: ry.O, pose: 'armaD', expr: 'bravo' }], [0.08, { pose: 'socoD', e: 'sai' }], [1.0, { pos: [11.4, 0, -2], pose: 'socoD' }]]),
      cam: desliza([10.1, 1.8, 2.4], [10.1, 1.8, -2], [10.1, 1.9, 3.3], [10.1, 1.9, -2]),
      fx: (t) => { const ti = t + 0.08, P0 = [10.1, 1.8, -2]; E.clarao(ti, P0, { tam: 26, vida: 0.7 }); E.choque(ti, P0, { raio: 10, vida: 0.4, normal: 'camera' }); E.choque(ti + 0.06, P0, { raio: 16, vida: 0.5, normal: 'camera', cor: '#FFE08A' }); E.faiscas(ti, P0, { n: 60, vel: 20 }); E.poeira(ti, [10.1, 0.2, -2], { n: 220, raio: 62, tam: 13, vida: 5.5, sobe: 2.2, atraso: 3, opac: 0.8 }); E.choque(ti, [10.1, 0.4, -2], { raio: 60, vida: 2.2, fumaca: true }); E.detritos(ti, [10.1, 0.5, -2], { n: 160, vel: 30, cima: 12, tam: 0.7 }); E.tremor(ti, 0.7, 1.4); },
      over: (lt) => (lt > 0.08 && lt < 0.15 ? overlay.negativo() : '') + overlay.flash(lt > 0.08 ? 0.95 * Math.max(0, 1 - (lt - 0.08) / 0.5) : 0) + overlay.linhas(lt, lt > 0.08 ? 0.7 : 0) },
    // 33  35.04 plano bem aberto: a onda de poeira engole o cruzamento e estoura os vidros
    { d: 2.0, fov: 42,
      T: TR([[0, { pos: [8.6, 0, -2], ry: ry.L, pose: 'ladoFim' }]]),
      K: TR([[0, { pos: [11.4, 0, -2], ry: ry.O, pose: 'socoD' }]]),
      cam: desliza([118, 16, 2], [10, 14, -4], [114, 16.5, 2], [10, 15, -4]),
      fx: (t) => {
        [[0.1, [18, 20, -18], [0, 0, 1]], [0.25, [-18, 18, 20], [1, 0, 0]], [0.35, [18, 30, 18], [0, 0, -1]], [0.5, [-18, 30, -24], [1, 0, 0]], [0.6, [30, 24, -18], [0, 0, 1]], [0.75, [-30, 14, -18], [0, 0, 1]], [0.9, [18, 14, 30], [-1, 0, 0]]].forEach(([dd, p, nrm]) => {
          E.vidro(t + dd, p, { n: 60, normal: nrm, vel: 12, tam: 0.9, vida: 4 });
          E.buraco(t + dd, p, nrm, { raio: 5 });
          E.poeira(t + dd, p, { n: 10, raio: 8, tam: 7, vida: 3, dir: nrm, chao: false });
        });
        E.detritos(t, [10, 2, -2], { n: 80, vel: 34, cima: 8, tam: 0.9, dir: [1, 0.1, 1], espalha: 1.2 });
        E.tremor(t, 0.12, 2.0);
      } },
    // 34  37.04 dentro da poeira: soco do Téo no rosto do Kael
    { d: 0.56, fov: 46,
      T: TR([[0, { pos: [9.0, 0, -2], ry: ry.L, pose: 'armaD', expr: 'bravo' }], [0.1, { pos: [9.4, 0, -2], pose: { ...PO.socoD, bd: [-1.62, 0.05] }, e: 'sai' }], [0.56, { pose: 'socoD' }]]),
      K: TR([[0, { pos: [11.2, 0, -2], ry: ry.O, pose: 'guardaK', expr: 'deboche' }], [0.1, { pose: { ...PO.esquiva, cab: [0, -0.4] }, e: 'sai', expr: 'choque' }], [0.56, { pos: [11.8, 0.3, -2], pose: 'voa', chao: false, rot: [0, 0, -0.4] }]]),
      cam: desliza([10.3, 1.95, 1.3], [10.4, 1.95, -2], [10.4, 2.0, 1.0], [10.6, 1.95, -2]),
      fx: (t) => { E.clarao(t + 0.11, () => cabeca(kael), { tam: 7, vida: 0.35, cor: '#FFB547' }); E.faiscas(t + 0.11, [10.7, 2.0, -2], { n: 50, vel: 16, cor: '#FFC24A' }); E.tremor(t + 0.11, 0.4, 0.45); E.poeira(t - 0.3, [10.2, 0, -2], { n: 30, raio: 7, tam: 5, vida: 3, opac: 0.8 }); },
      over: (lt) => (lt > 0.11 && lt < 0.17 ? overlay.negativo() : '') + overlay.linhas(lt, lt > 0.11 ? 0.8 : 0, 55, 50) },
    // 35  37.60 Kael voa para trás atravessando a poeira, que engole a câmera
    { d: 1.48, fov: 50,
      T: null,
      K: TR([[0, { pos: [11.8, 0.6, -2], ry: ry.O, pose: 'voa', chao: false, rot: [0, 0, -0.4], expr: 'choque' }], [1.0, { pos: [17.2, 2.3, 1.0], pose: 'voa', chao: false, rot: [-0.9, 0, -1.6], e: 'lin' }], [1.48, { pos: [20.5, 2.6, 4.5], rot: [-1.2, 0, -2.2], e: 'lin' }]]),
      cam: desliza([18, 2.4, 3.2], [12, 2.0, -2.0], [18.4, 2.5, 3.6], [15, 2.2, 0.5]),
      fx: (t) => { E.poeira(t + 1.05, [18.6, 2.3, 3.4], { n: 40, raio: 6, tam: 6, vida: 2.5, chao: false, opac: 0.95, sobe: 0.2 }); E.poeira(t, [14, 0.5, 0], { n: 30, raio: 9, tam: 6, vida: 3, opac: 0.8 }); },
      over: (lt) => overlay.flash(lt > 1.15 ? Math.min(0.8, (lt - 1.15) * 2.4) : 0, '#DCD8D0') },
    // 36  39.08 visto do alto: o cruzamento destruído
    { d: 1.64, fov: 44,
      T: TR([[0, { pos: [8.6, 0, -2], ry: 2.5, pose: 'guarda' }]]),
      K: TR([[0, { pos: [24, 0, 6], ry: -2.0, pose: 'guardaK' }]]),
      cam: desliza([6, 94, 74], [4, 0, -2], [6, 84, 62], [4, 0, -2], 'lin'),
      fx: (t) => { [[0, 0, 0], [9.6, 0, -2], [10.1, 0, -2], [-18, 12, -30], [-2.6, 0, 3.4], [10, 0, 8.5]].forEach((p, i) => E.poeira(t - 1.5 + i * 0.1, p, { n: 16, raio: 5, tam: 8, vida: 5, sobe: 6, opac: 0.7, cor: '#CFCBC3' })); } },
    // 37  40.72 olhos do Kael, bem de perto
    { d: 0.41, fov: 26,
      T: null,
      K: TR([[0, { pos: [24, 0, 6], ry: -2.0, pose: { ...PO.guardaK, cab: [0.05, 0] }, expr: 'serio' }], [0.41, { pose: { ...PO.guardaK, cab: [0.05, 0] } }]]),
      cam: (lt) => { const h = cabeca(kael); const a = kael.rotation.y; const d = 1.35 - lt * 0.25; return { pos: [h.x + Math.sin(a) * d, h.y + 0.05, h.z + Math.cos(a) * d], alvo: [h.x, h.y + 0.04, h.z] }; },
      fx: (t) => E.aura(t, t + 0.41, () => cabeca(kael), { tam: 1.6, ritmo: 0.2 }) },
  ];

  // tempos absolutos e efeitos
  let acc = 0;
  S.forEach((s) => { s.t0 = acc; acc += s.d; if (s.fx) s.fx(s.t0); });

  let poseCam = { pos: [0, 2, 8], alvo: [0, 1, 0] };
  const blocos = S.map((s, i) => ({
    dur: s.d, corteSeco: i > 0, semFlash: true,
    camera: () => poseCam,
    camada: (lt) => (s.over ? s.over(lt) : '') + overlay.vinheta(0.38),
  }));

  return {
    blocos,
    inicial() {},
    sempre(t) {
      let i = S.length - 1; while (i > 0 && S[i].t0 > t) i--;
      const s = S[i], lt = t - s.t0;
      // carro: amassa quando o Kael cai em cima (t = 25.42)
      const tc = S[22].t0 + 0.42;
      const amassa = t >= tc ? Math.min(1, (t - tc) / 0.08) : 0;
      carroAlvo.corpo.scale.set(1 + 0.08 * amassa, 1 - 0.45 * amassa, 1 - 0.1 * amassa); carroAlvo.rotation.set(0, Math.PI / 2, 0.08 * amassa);
      for (const [p, tr] of [[teo, s.T], [kael, s.K]]) {
        p.visible = !!tr;
        if (tr) por(p, tr(lt), t);
      }
      camera.fov = s.fov || 50; camera.updateProjectionMatrix();
      const c = s.cam(lt, s.d);
      const sh = E.tremida(t);
      poseCam = { pos: [c.pos[0] + sh[0], c.pos[1] + sh[1], c.pos[2] + sh[2]], alvo: [c.alvo[0] + sh[0] * 0.6, c.alvo[1] + sh[1] * 0.6, c.alvo[2]] };
      camera.position.set(...poseCam.pos); camera.lookAt(...poseCam.alvo); camera.updateMatrixWorld(true);
      E.atualizar(t, camera);
    },
  };
}
