// "E se ter PODER DEMAIS fosse proibido na escola de magia?" — vídeo longo 16:9, stickman bolinha.
// Narrador: Téo (1ª pessoa). Todos de BOCA FECHADA. Legenda 2 palavras, caixa alta, palavra-chave amarela.
// Roteiro: publicacao/ACADEMIA-PODER-DEMAIS-roteiro.md · Cenário: cenarios/academia.js
// Partes (render em paralelo): academia-1/2/3.js usam criarAcademia(ctx, de, ate).
import * as THREE from 'three';
import { suave, lim, mistura, salto, saida } from '../motor.js';
import { criarStick, criarOrbe, texBrilho } from '../personagem-stick.js';
import { ELENCO } from '../personagens-stick.js';
import { montarAcademia, L } from '../cenarios/academia.js';

const TOM = '+10Hz';
export const config = {
  voz: 'pt-BR-AntonioNeural',
  velocidade: '-4%',
  ritmo: 'corrido',
  pausa: 0.32,
  legendaTopo: 572,
  sonsAuto: false,
  semFlash: true,
  musica: false,
};

const CSS = `<style>
.legenda{text-transform:uppercase;font-family:Inter,'Arial Black',sans-serif;font-weight:900;font-size:54px;letter-spacing:1px;-webkit-text-stroke:11px #000}
.fx{position:absolute;inset:0;pointer-events:none}
.bolha{position:absolute;right:120px;top:70px;width:300px;height:210px;border-radius:50%;background:#fff;border:6px solid #111;display:flex;align-items:center;justify-content:center;font-size:96px;box-shadow:0 8px 0 rgba(0,0,0,.25)}
.bolinha{position:absolute;border-radius:50%;background:#fff;border:5px solid #111}
</style>`;
const vinheta = (a = 0.55) => `<div class="fx" style="background:radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${a}) 100%)"></div>`;
const memoria = (a = 1) => `<div class="fx" style="backdrop-filter:sepia(${0.85 * a}) saturate(${1 - 0.4 * a}) contrast(1.05);box-shadow:inset 0 0 180px rgba(40,20,0,${0.8 * a})"></div>`;
const reacao = (lt) => `<div class="fx" style="backdrop-filter:saturate(${0.55 + 0.45 * lim((lt - 0.9) / 0.5)}) contrast(1.12)"></div>` + vinheta(0.7 * (1 - lim((lt - 0.9) / 0.5)) + 0.3);
const flashOuro = (k) => (k > 0.01 ? `<div class="fx" style="background:radial-gradient(circle at 50% 50%, rgba(255,236,150,${k}) 0%, rgba(255,200,60,${k * 0.7}) 45%, rgba(255,170,0,${k * 0.25}) 100%)"></div>` : '');
const preto = (k) => `<div class="fx" style="background:#000;opacity:${k}"></div>`;

export function criarAcademia(ctx, de = 0, ate = Infinity) {
  const { cena, camera } = ctx;
  camera.fov = 34; camera.near = 0.05; camera.far = 400; camera.updateProjectionMatrix();
  cena.fog = null;
  const P = montarAcademia(ctx);

  // ---------- elenco ----------
  const teo = criarStick(ELENCO.TEO), bia = criarStick(ELENCO.BIA), duda = criarStick(ELENCO.DUDA);
  const kael = criarStick({ ...ELENCO.KAEL, anel: true, faixa: true });
  const diretor = criarStick(ELENCO.DIRETOR);
  const dirPij = criarStick({ bigode: true, papelote: true, pijama: '#2B3A8C' });
  const prof = criarStick(ELENCO.PROFESSOR);
  const mon = [criarStick(ELENCO.MONITOR), criarStick(ELENCO.MONITOR)];
  const alunos = Array.from({ length: 8 }, () => criarStick(ELENCO.ALUNO));
  const prata = criarStick({ coroa: true, coroaCor: '#DCE6F2' });
  const TODOS = [teo, bia, duda, kael, diretor, dirPij, prof, ...mon, ...alunos, prata];
  TODOS.forEach((p) => { cena.add(p); p.traverse((m) => { if (m.isMesh) m.receiveShadow = false; }); });
  // brilho dourado que fica no laço da Bia
  const brilhoLaco = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho(), color: '#FFD23F', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  brilhoLaco.scale.setScalar(0.45); bia.laco.add(brilhoLaco);
  const corLaco = bia.laco.children.find((m) => m.isMesh).material;
  // sacada da torre proibida (onde aparece a coroa prateada)
  const XT = L.telhado + 14;
  const sacada = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 1.4), new THREE.MeshStandardMaterial({ color: '#161A33' })); sacada.position.set(XT, 18.85, -43.2); cena.add(sacada);
  const portaTorre = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), new THREE.MeshBasicMaterial({ color: '#0A0C18' })); portaTorre.position.set(XT, 19.8, -43.79); cena.add(portaTorre);
  P.luzPrata.position.set(XT, 19.6, -43.0); P.luzPrata.scale.setScalar(4);
  // assento no telhado
  const assento = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.4, 0.6), new THREE.MeshStandardMaterial({ color: '#4A5172' })); assento.position.set(L.telhado + 0.6, 0.2, 0.6); assento.castShadow = assento.receiveShadow = true; cena.add(assento);

  // orbe gigante (salão), copo d'água, vassoura, prancheta, cartaz do Dourado
  const orboG = criarOrbe('#FFD23F'); orboG.visible = false; cena.add(orboG);
  const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.12, 16), new THREE.MeshStandardMaterial({ color: '#BFE6FF', transparent: true, opacity: 0.7 })); copo.visible = false; cena.add(copo);
  const vassoura = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.1, 8), new THREE.MeshStandardMaterial({ color: '#8A5A30' })); c.position.y = 0.55; vassoura.add(c); const p = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 10), new THREE.MeshStandardMaterial({ color: '#D9B45A' })); p.position.y = 0.05; vassoura.add(p); } vassoura.visible = false; cena.add(vassoura);
  const prancheta = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.02), new THREE.MeshStandardMaterial({ color: '#8A5A30' })); prancheta.visible = false; cena.add(prancheta);
  const esponja = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.08), new THREE.MeshStandardMaterial({ color: '#FFD23F' })); esponja.visible = false; cena.add(esponja);
  const cartazDourado = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
    g.fillStyle = '#F4E3C1'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#8A5A00'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 310);
    const gr = g.createRadialGradient(128, 140, 5, 128, 140, 100); gr.addColorStop(0, '#FFF6C0'); gr.addColorStop(0.4, '#FFC83D'); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 300);
    g.fillStyle = '#6B4000'; g.font = '900 110px Georgia'; g.textAlign = 'center'; g.fillText('?', 128, 290);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: t })); m.position.set(L.corredor + 1.4, 2.1, -3.75); cena.add(m); return m;
  })();
  // faíscas (fios de magia roubada / devolvida)
  const faiscas = Array.from({ length: 60 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho(), color: '#5CFF7A', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.12); s.visible = false; cena.add(s); return s; });
  /** Fios de faíscas de cada ponto `de` até `para` (k = fase; volta = sentido inverso). */
  function fios(des, para, t, cor = '#5CFF7A', volta = false) {
    let n = 0;
    des.forEach((d) => { for (let i = 0; i < 10 && n < faiscas.length; i++, n++) { const s = faiscas[n]; let f = (t * 0.6 + i / 10) % 1; if (volta) f = 1 - f; s.position.set(mistura(d[0], para[0], f), mistura(d[1], para[1], f) + Math.sin(f * Math.PI) * 0.25, mistura(d[2], para[2], f)); s.material.color.set(cor); s.visible = true; } });
  }
  // livros da biblioteca: sobre a mesa
  P.livros.children.forEach((b, i) => Object.assign(b.userData, { x: -0.5 + (i % 7) * 0.3, z: -0.1 + Math.floor(i / 7) * 0.2, y0: 0.88 + (i % 3) * 0.05 }));

  // ---------- utilidades ----------
  const T = (p, k) => p; // marcador
  function por(p, loc, x, z, ry = 0, e = {}, y = 0) {
    p.visible = true; p.position.set(L[loc] + x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(1);
    p.estado = { bracos: 'normal', expr: 'neutro', ...e }; return p;
  }
  const W = (loc, a) => [L[loc] + a[0], a[1], a[2]];
  /** Câmera parada com um leve avanço (push-in) ou deslizando de A para B. */
  function cam(loc, pos, alvo, pos2, alvo2) {
    const A = W(loc, pos), At = W(loc, alvo);
    const B = pos2 ? W(loc, pos2) : A.map((v, i) => mistura(v, At[i], 0.07));
    const Bt = alvo2 ? W(loc, alvo2) : At;
    return (lt, b) => { const k = suave(lt / b.dur); const r = { pos: A.map((v, i) => mistura(v, B[i], k)), alvo: At.map((v, i) => mistura(v, Bt[i], k)) }; desocluir(r.pos, r.alvo, null); return r; };
  }
  /** Esconde (só neste quadro) quem estiver entre a câmera e o alvo. */
  function desocluir(pos, alvo, alvoP) {
    const A = new THREE.Vector3(...pos), Bv = new THREE.Vector3(...alvo); const dir = Bv.clone().sub(A); const dist = dir.length(); if (dist > 6) return; dir.normalize();
    TODOS.forEach((p) => {
      if (!p.visible || p === alvoP) return;
      for (const y of [0.45, 1.15]) {
        const v = new THREE.Vector3(p.position.x, p.position.y + y * p.scale.y, p.position.z).sub(A); const ao = v.dot(dir);
        if (ao < 0.05 || ao > dist * 0.8) continue;
        const perp = v.clone().addScaledVector(dir, -ao).length();
        if ((perp - (y > 1 ? 0.3 : 0.2)) / ao < 0.62) { p.visible = false; break; }
      }
    });
  }
  const cabecaDe = (p) => new THREE.Vector3(p.position.x, p.position.y + 1.15 * p.scale.y, p.position.z);
  /** Câmera na frente do rosto de `p` (calculada na hora, segue a posição/rotação real). lado = giro (rad) em volta do personagem. */
  function frente(p, dist = 1.6, lado = 0, dy = 0.05, alvoDy = -0.05, zoom = false, t0 = 0) {
    return (lt) => {
      const h = cabecaDe(p); const a = p.rotation.y + lado;
      const k = zoom ? saida((lt - t0) / 0.25) : 1; const d = zoom ? mistura(dist * 2.4, dist, k) : dist;
      const tr = zoom && lt > t0 && lt - t0 < 0.5 ? Math.sin(lt * 70) * 0.012 * (1 - (lt - t0) / 0.5) : 0;
      const r = { pos: [h.x + Math.sin(a) * d + tr, h.y + dy, h.z + Math.cos(a) * d], alvo: [h.x + tr, h.y + alvoDy, h.z] }; desocluir(r.pos, r.alvo, p); return r;
    };
  }
  /** Zoom de reação no personagem mais perto do ponto `rosto` (chega rápido, com tremidinha). */
  function zoomRosto(loc, rosto, dir = [0, 0, 1], dist = 0.85, t0 = 0) {
    const R = new THREE.Vector3(...W(loc, rosto)); const lado = Math.max(-0.5, Math.min(0.5, dir[0] * 0.5));
    return (lt, b) => {
      let melhor = null, md = 1e9; TODOS.forEach((p) => { if (!p.visible) return; const d = cabecaDe(p).distanceTo(R); if (d < md) { md = d; melhor = p; } });
      return frente(melhor || teo, Math.max(1.25, dist * 1.55), lado, 0.04, -0.03, true, t0)(lt, b);
    };
  }
  /** Troca de plano dentro do mesmo bloco: lista [[instante, fnCamera], ...] */
  function planos(lista) { return (lt, b) => { let f = lista[0][1]; for (const [t0, fn] of lista) if (lt >= (typeof t0 === 'function' ? t0(b) : t0)) f = fn; return f(lt, b); }; }
  const em = (palavra, extra = 0, n = 0) => (b) => b.palavra(palavra, n) + extra;
  const quando = (b, palavra, n = 0) => b.palavra(palavra, n);

  function limpa() {
    TODOS.forEach((p) => { p.visible = false; p.orbe(0); p.tingir('#FFFFFF', 0); p.scale.setScalar(1); });
    kael.anel.visible = kael.gema.visible = false; kael.faixa.visible = kael.medalha.visible = false; kael.gema.material.color.set('#39FF6A');
    diretor.bigode.position.set(0, -0.06, 0.288); diretor.bigode.rotation.set(0, 0, 0);
    brilhoLaco.material.opacity = 0; corLaco.color.set('#FF5FA8');
    ['medidor', 'pedra', 'palco', 'purpurina', 'bolo', 'cacosPlaca', 'placaNova', 'incendio', 'raio'].forEach((k) => (P[k].visible = false));
    P.placaVelha.visible = true; P.cristal.scale.set(0.8, 2.0, 0.8); P.brilhoMedidor.material.opacity = 0.5; P.brilhoMedidor.scale.setScalar(2.5);
    P.pedra.position.set(3.5, 0, -2.6); P.pedra.scale.set(1, 1, 1); P.brilhoPedra.material.opacity = 0.35;
    P.livros.children.forEach((b) => { const u = b.userData; b.position.set(u.x, u.y0, u.z); b.rotation.set(0, u.r, 0); });
    P.pena.position.set(L.sala, 0.68, -0.4); P.pena.rotation.set(0, 0.4, 0);
    P.mesaTeo.position.set(L.sala, 0, -0.6); P.mesaTeo.rotation.set(0, 0, 0);
    P.estantes.forEach((e) => { e.position.y = 0; e.rotation.z = 0; });
    P.chama.scale.setScalar(0.3); P.chama.visible = true; P.chamaNucleo.visible = true; P.risquinhos.material.map = P.risquinhosTex[0];
    P.luzPorta.material.opacity = 0; P.portaFolha.position.x = 0;
    P.dourado.material.opacity = 0; P.luzPrata.material.opacity = 0;
    P.gargulaTorta.rotation.set(0, -0.4, 0.38); P.gargulaCorpo.rotation.set(0, 0, 0); P.telha.position.set(L.telhado + 1.2, 0.04, -0.8); P.telha.rotation.set(0, 0.5, 0);
    P.torre.rotation.set(0, 0, 0); P.torre.position.set(L.telhado - 3, 0, -12);
    P.cartazes.forEach((c) => (c.visible = false)); cartazDourado.visible = false;
    orboG.visible = false; copo.visible = false; vassoura.visible = false; prancheta.visible = false; esponja.visible = false;
    faiscas.forEach((s) => (s.visible = false));
    P.luzPoder.intensity = 0; cena.fog = null;
  }
  /** Luz do poder no orbe de alguém. */
  function luzOrbe(p, forca = 6) { const w = new THREE.Vector3(); p.orbeObj.getWorldPosition(w); P.luzPoder.position.copy(w); P.luzPoder.intensity = forca; }
  function naMao(obj, p, dy = 0, dz = 0.05) { const m = new THREE.Vector3(0, -0.4 + dy, dz); p.updateMatrixWorld(true); p.bracos[0].localToWorld(m); obj.position.copy(m); obj.visible = true; }

  // ---------- montagens reutilizáveis ----------
  const S = {};
  S.biblio = (e = {}) => { P.luz('biblioteca'); por(teo, 'biblioteca', 0.4, -0.7, 0, { expr: 'neutro', ...e }); };
  S.medicao = () => { P.luz('salao'); P.medidor.visible = true; [[2.0, -1.4], [2.8, -0.9], [3.6, -0.5], [-2.0, -1.4], [-2.8, -0.9]].forEach(([x, z], i) => por(alunos[i], 'salao', x, z, x > 0 ? -0.7 : 0.7)); };
  S.salaPena = () => { P.luz('sala'); por(teo, 'sala', 0, -1.05, 0, { expr: 'concentrado' }); por(prof, 'sala', -2.4, -1.4, 0.9); [[-2.2, -2.6], [2.2, -2.6], [-2.2, -0.6], [2.2, -0.6]].forEach(([x, z], i) => por(alunos[i], 'sala', x, z - 0.25, 0, { sentado: true }, 0)); };
  S.assembleia = () => {
    P.luz('salao'); P.palco.visible = true; por(diretor, 'salao', 0, -4.85, 0, { expr: 'serio' }, 0.62);
    [[-3, 0.2], [-1.8, 0.6], [1.2, 0.5], [2.4, 0.1], [3.4, 0.7], [-3.6, 1.3], [0.2, 1.5], [2.6, 1.6]].forEach(([x, z], i) => por(alunos[i], 'salao', x, z, Math.PI));
    por(teo, 'salao', -0.7, 0.9, Math.PI); por(bia, 'salao', -1.5, 1.6, Math.PI); por(duda, 'salao', 0.5, 1.3, Math.PI); por(kael, 'salao', 1.7, -1.4, Math.PI);
  };
  S.telhadoNoite = () => { P.luz('telhado'); cena.fog = new THREE.Fog('#0B1233', 40, 140); };

  // ---------- blocos ----------
  const blocos = [];
  /** Novo bloco. o: { d: destaque, cam, ap(lt,b), fx(lt,b) html, sons, suave } */
  function B(fala, o = {}) {
    const ap = o.ap || (() => {});
    blocos.push({
      fala, tom: TOM, destaque: o.d || [], camera: o.cam, corteSeco: !o.suave, transicao: o.transicao, pausaDepois: o.pausa || 0, sons: o.sons || [],
      aplicar(lt, b) { pend = [ap, lt, b]; },
      camada: (lt, b) => CSS + (o.fx ? o.fx(lt, b) : ''),
    });
  }
  let pend = null;

  // ===================== CENA 1 — Gancho =====================
  B('Nessa escola de magia, ter poder demais é proibido.', {
    d: ['demais', 'proibido'], cam: cam('biblioteca', [0.4, 1.3, 3.6], [0.4, 1.05, -1.5], [0.4, 1.2, 2.4], [0.4, 1.1, -1.5]), suave: true,
    ap: (lt) => { S.biblio({ expr: 'neutro', olharLado: Math.sin(lt * 1.2) * 0.3 }); por(alunos[0], 'biblioteca', -3.6, -2.4, 0.6, { andar: 1 }); alunos[0].position.x = L.biblioteca - 3.6 + lt * 0.3; },
  });
  B('Quem passa do limite… é apagado. Perde a magia pra sempre.', {
    d: ['apagado'], cam: cam('salao', [3.2, 1.5, 1.4], [3.5, 1.1, -2.6]), sons: [{ em: 'apagado', tipo: 'tum' }],
    ap: (lt, b) => { P.luz('salao'); P.pedra.visible = true; const k = lim((lt - quando(b, 'apagado')) / 1.2); por(alunos[0], 'salao', 3.15, -2.0, 0.4, { bracos: 'segura1', expr: k > 0.3 ? 'triste' : 'medo' }); alunos[0].tingir('#8A8A8A', k * 0.85); P.brilhoPedra.material.opacity = 0.35 + k * 0.4; },
    fx: () => vinheta(0.6),
  });
  B('E eu? Eu passo do limite espirrando. Literalmente.', {
    d: ['espirrando'], cam: (lt, b) => (lt < quando(b, 'espirrando') ? cam('biblioteca', [0.4, 1.25, 1.6], [0.4, 1.2, -0.7])(lt, b) : cam('biblioteca', [0.4, 1.7, 7.5], [0.4, 1.6, -2])(lt, b)),
    sons: [{ em: 'espirrando', tipo: 'espirro' }, { em: 'espirrando', tipo: 'impacto', depois: 0.32 }],
    ap: (lt, b) => {
      const t0 = quando(b, 'espirrando') + 0.32; const k = lim((lt - t0) / 0.35);
      S.biblio({ bracos: lt < t0 ? 'boca' : 'cima', expr: lt < t0 - 0.35 ? 'concentrado' : lt < t0 ? 'fechados' : 'choque', inclina: lt < t0 ? -0.1 : 0.1, olharCima: lt < t0 ? -0.15 - 0.1 * lim((lt - t0 + 0.4) / 0.3) : 0.1, coroaBrilho: k });
      if (lt >= t0) { teo.orbe(mistura(0.2, 2.6, saida(k))); luzOrbe(teo, 30 * (0.4 + k)); P.livros.children.forEach((l) => { const u = l.userData; const f = saida(lim((lt - t0) / 1.2)); l.position.set(u.x * (1 + f * 2), u.y0 + u.h * f, u.z + f * 0.6); l.rotation.set(f * u.r, u.r + f * 3, f); }); }
    },
    fx: (lt, b) => flashOuro(0.75 * lim(1 - Math.abs(lt - quando(b, 'espirrando') - 0.45) / 0.4)),
  });
  B('Meu nome é Téo. Eu sou o mago mais forte dessa academia.', {
    d: ['Téo', 'forte'], cam: cam('biblioteca', [0.9, 1.3, 2.6], [0.4, 1.15, -0.7]),
    sons: [{ em: 'Meu', tipo: 'whoosh' }],
    ap: (lt) => { S.biblio({ bracos: 'cobre', expr: 'medo', olharLado: Math.sin(lt * 3) * 0.55, suor: true, coroaBrilho: 0.4 }); const k = lim(lt / 0.6); teo.orbe(mistura(1.2, 0, saida(k))); if (k < 1) luzOrbe(teo, 18 * (1 - k)); P.livros.children.forEach((l) => { const u = l.userData; const f = 1 - saida(lim(lt / 0.8)); l.position.set(u.x * (1 + f * 2), u.y0 + u.h * f, u.z + f * 0.6); l.rotation.set(f * u.r, u.r + f * 3, f); }); },
  });
  B('E ninguém… ninguém pode saber disso. Porque se descobrirem, eu perco tudo.', {
    d: ['ninguém', 'tudo'], cam: cam('biblioteca', [-0.2, 1.25, 2.0], [0.4, 1.15, -0.7], [0.1, 1.22, 1.5]),
    ap: (lt) => S.biblio({ bracos: 'cabeca', expr: 'vergonha', olharLado: 0.25 * Math.sin(lt * 1.5), suor: true }),
  });
  B('E hoje… alguém descobriu.', {
    d: ['descobriu'], pausa: 0.5, sons: [{ em: 'alguém', tipo: 'tensao' }, { em: 'descobriu', tipo: 'tum' }],
    cam: planos([[0, cam('biblioteca', [-3.0, 1.26, -1.35], [-3.42, 1.2, -2.7], [-3.1, 1.25, -1.6])], [em('descobriu', 0.1), zoomRosto('biblioteca', [0.4, 1.18, -0.7], [0.15, 0.05, 1], 0.75)]]),
    ap: (lt, b) => { S.biblio({ expr: lt > quando(b, 'descobriu') ? 'choque' : 'medo', suor: true, olharLado: 0.4 }); por(bia, 'biblioteca', -3.45, -2.75, 0.5, { expr: 'surpreso' }); },
    fx: (lt, b) => (lt > quando(b, 'descobriu') + 0.1 ? reacao(lt - quando(b, 'descobriu') - 0.1) : vinheta(0.75)),
  });

  // ===================== CENA 2 — O mundo e a regra =====================
  B('Essa é a Academia Aurora. Aqui todo mundo aprende magia.', {
    d: ['Aurora'], cam: cam('salao', [0, 3.6, 10.5], [0, 2.6, -6], [0, 2.4, 8], [0, 2.2, -6]), sons: [{ em: 'Essa', tipo: 'sino' }],
    ap: (lt) => { P.luz('salao'); [[-4, -2], [-2.5, -0.5], [2.6, -1.2], [4.2, 0.2], [-0.8, 1.2], [1.5, 2]].forEach(([x, z], i) => por(alunos[i], 'salao', x, z, Math.sin(i) * 0.8, { bracos: i % 2 ? 'frente' : 'normal', andar: i === 1 || i === 4 ? 1 : 0 })); alunos[1].position.x += lt * 0.35; alunos[4].position.x -= lt * 0.3; alunos[1].rotation.y = 1.57; alunos[4].rotation.y = -1.57; alunos[0].orbe(0.12, '#7FE0FF'); alunos[2].orbe(0.12, '#FF9EC4'); },
  });
  B('Feitiço de luz, de voo, de fazer bolo levitar.', {
    d: ['bolo'], cam: planos([[0, cam('salao', [-2.6, 1.5, 2.4], [-3.6, 1.0, -1.2])], [em('voo'), cam('salao', [1.2, 1.6, 3.6], [2.4, 1.4, 0])], [em('bolo'), cam('salao', [-0.2, 1.4, 2.8], [0.6, 1.3, 0.4])]]),
    sons: [{ em: 'luz', tipo: 'plim' }, { em: 'voo', tipo: 'asas' }, { em: 'bolo', tipo: 'pop' }],
    ap: (lt, b) => {
      P.luz('salao'); por(alunos[0], 'salao', -3.6, -1.2, 0.3, { bracos: 'frente', expr: 'feliz' }); alunos[0].orbe(0.18, '#7FE0FF');
      por(alunos[1], 'salao', 2.4, 0, -0.3, { voa: true, expr: 'alegria', bracos: 'abre' }, 0.4 + Math.sin(lt * 2) * 0.1);
      por(alunos[2], 'salao', 1.1, 0.4, -0.5, { bracos: 'aponta', expr: 'concentrado' }); P.bolo.visible = true; P.bolo.position.set(L.salao + 0.45, 1.25 + Math.sin(lt * 3) * 0.06 + lim((lt - quando(b, 'bolo')) / 0.6) * 0.15, 0.55); P.bolo.rotation.y = lt;
    },
  });
  B('Mas tem uma regra, gravada em ouro na porta principal:', {
    d: ['regra', 'ouro'], cam: cam('salao', [0, 2.4, 2.5], [0, 2.6, -6.7], [0, 2.6, -2.5]), sons: [{ em: 'ouro', tipo: 'brilho' }],
    ap: () => { P.luz('salao'); },
  });
  B('“Nenhum aluno pode ser mais forte que o Diretor”.', {
    d: ['Nenhum', 'aluno', 'Diretor'], cam: cam('salao', [0, 2.62, -4.2], [0, 2.6, -6.7], [0, 2.62, -4.7]), sons: [{ em: 'Diretor', tipo: 'tum' }],
    ap: () => { P.luz('salao'); }, fx: () => vinheta(0.5),
  });
  B('Parece exagero, né? Não é.', {
    d: ['Não'], cam: cam('salao', [-1.0, 1.3, 2.6], [-0.9, 1.15, 0]),
    ap: (lt) => { P.luz('salao'); por(teo, 'salao', -0.9, 0, 0, { expr: lt < 1.0 ? 'deboche' : 'serio', bracos: lt < 1.0 ? 'abre' : 'normal' }); },
  });
  B('Dizem que, anos atrás, um aluno ficou forte demais e quase derrubou a torre inteira.', {
    d: ['torre'], cam: cam('telhado', [1.6, 2.8, 4.4], [-1.6, 3.6, -9], [1.2, 3.0, 3.2]), sons: [{ em: 'derrubou', tipo: 'rachando' }, { em: 'torre', tipo: 'impacto' }],
    ap: (lt, b) => { S.telhadoNoite(); const k = lim((lt - quando(b, 'derrubou')) / 1.2); por(alunos[7], 'telhado', -1.4, -5, 0.4, { bracos: 'cima', expr: 'choque', treme: true, voa: true }, 2.2); alunos[7].orbe(0.5 + k * 0.5); luzOrbe(alunos[7], 20); P.torre.rotation.z = Math.sin(lt * 30) * 0.01 * k + k * 0.05; },
    fx: () => memoria(),
  });
  B('Desde então, quem passa do limite vai pra Pedra do Silêncio.', {
    d: ['Pedra', 'Silêncio'], cam: cam('salao', [3.5, 1.6, 1.0], [3.5, 1.1, -2.6], [3.5, 1.35, -0.6]), sons: [{ em: 'Pedra', tipo: 'tum' }],
    ap: () => { P.luz('salao'); P.pedra.visible = true; }, fx: () => vinheta(0.65),
  });
  B('Você encosta a mão… e a sua magia some. Pra sempre.', {
    d: ['some', 'sempre'], cam: cam('salao', [2.4, 1.35, 0.2], [3.4, 1.1, -2.4]), sons: [{ em: 'some', tipo: 'descarga' }],
    ap: (lt, b) => { P.luz('salao'); P.pedra.visible = true; const k = lim((lt - quando(b, 'some')) / 1.4); por(alunos[3], 'salao', 3.2, -1.95, 0.35, { bracos: 'segura1', expr: k > 0.4 ? 'triste' : 'surpreso' }); alunos[3].orbe(0.14 * (1 - k), '#7FE0FF'); alunos[3].tingir('#7E7E7E', k * 0.9); P.brilhoPedra.material.opacity = 0.35 + 0.5 * k; },
    fx: () => vinheta(0.6),
  });

  // ===================== CENA 3 — O dia da medição =====================
  B('No primeiro dia, todo aluno passa pelo Medidor. Você solta seu poder, e ele mostra o tamanho.', {
    d: ['Medidor', 'tamanho'], cam: cam('salao', [0.3, 1.9, 4.6], [0, 1.6, -2.6], [0.2, 1.7, 3.4]), suave: false, sons: [{ em: 'Medidor', tipo: 'brilho' }],
    ap: (lt) => { S.medicao(); por(bia, 'salao', 1.3, -0.2, -0.5); por(duda, 'salao', 1.9, 0.3, -0.5); por(teo, 'salao', 2.6, 0.7, -0.5, { olharLado: 0.2 }); por(kael, 'salao', -1.6, -0.2, 0.5, { bracos: 'cruzados', expr: 'deboche' }); P.brilhoMedidor.material.opacity = 0.5 + Math.sin(lt * 3) * 0.1; },
  });
  const medir = (quem, tam, cor, palavra, plateia) => (lt, b) => {
    S.medicao(); const k = lim((lt - quando(b, palavra) + 0.6) / 0.8);
    por(quem, 'salao', 0.85, -2.0, -1.0, { bracos: 'frente', expr: 'concentrado' }); quem.orbe(tam * saida(k), cor); luzOrbe(quem, 4 + tam * 10);
    P.brilhoMedidor.scale.setScalar(2.5 + tam * 4 * k); P.cristal.scale.y = 2.0 + tam * 0.6 * k;
    (plateia || []).forEach(([p, x, z, ex]) => por(p, 'salao', x, z, -0.9, { expr: ex || 'feliz', bracos: lt > quando(b, palavra) + 0.4 ? 'aplaude' : 'normal' }));
  };
  B('A Bia fez uma esfera do tamanho de uma laranja.', {
    d: ['Bia', 'laranja'], cam: cam('salao', [1.5, 1.4, 0.4], [0.5, 1.1, -2.2]), sons: [{ em: 'laranja', tipo: 'plim' }],
    ap: medir(bia, 0.2, '#FF9A2E', 'laranja', []),
  });
  B('O Duda, do tamanho de uma melancia. A sala aplaudiu.', {
    d: ['Duda', 'melancia'], cam: planos([[0, cam('salao', [1.8, 1.5, 0.9], [0.5, 1.15, -2.2])], [em('sala'), cam('salao', [0.5, 1.7, 3.9], [1.6, 1.1, -1.0])]]), sons: [{ em: 'melancia', tipo: 'plim' }, { em: 'melancia', tipo: 'brilho', depois: 0.1 }],
    ap: medir(duda, 0.5, '#5BE07A', 'melancia', [[bia, 1.5, -0.6, 'alegria'], [teo, 2.4, 0.2, 'feliz']]),
  });
  B('Aí chegou minha vez. Eu respirei fundo… e segurei.', {
    d: ['segurei'], cam: cam('salao', [1.3, 1.3, 0.2], [0.85, 1.15, -2.0], [1.1, 1.25, -0.5]), sons: [{ em: 'segurei', tipo: 'tensao' }],
    ap: (lt, b) => { S.medicao(); const s = lt > quando(b, 'segurei'); por(teo, 'salao', 0.85, -2.0, -0.6, { bracos: s ? 'segura' : 'normal', expr: s ? 'concentrado' : 'neutro', treme: s, olharCima: lt > 1.6 && !s ? -0.15 : 0 }); },
  });
  B('Segurei tanto que fiquei vermelho por dentro.', {
    d: ['vermelho'], cam: zoomRosto('salao', [0.85, 1.25, -2.0], [0.55, 0.05, 1], 0.9),
    ap: (lt) => { S.medicao(); por(teo, 'salao', 0.85, -2.0, -0.6, { bracos: 'segura', expr: 'concentrado', treme: true, suor: true, coroaBrilho: 0.3 + Math.sin(lt * 9) * 0.2 }); teo.tingir('#FF8A8A', 0.25 + Math.sin(lt * 6) * 0.05); },
  });
  B('Saiu uma bolinha. Do tamanho de uma ervilha.', {
    d: ['ervilha'], cam: planos([[0, cam('salao', [1.05, 1.0, -1.25], [0.7, 0.9, -1.75])], [em('Do'), cam('salao', [1.4, 1.35, 0.4], [0.7, 1.1, -2.0])]]), sons: [{ em: 'bolinha', tipo: 'tique' }, { em: 'ervilha', tipo: 'pop' }],
    ap: (lt, b) => { S.medicao(); por(teo, 'salao', 0.85, -2.0, -0.6, { bracos: 'frente', expr: 'vergonha' }); teo.orbe(0.05 * saida(lim((lt - 0.2) / 0.3))); P.brilhoMedidor.scale.setScalar(2.3); },
  });
  B('A sala inteira riu.', {
    d: ['riu'], cam: cam('salao', [-0.5, 1.7, 4.6], [1.6, 1.1, -1.0]),
    ap: (lt) => { S.medicao(); por(teo, 'salao', 0.85, -2.0, -0.6, { bracos: 'cabeca', expr: 'vergonha', suor: true }); [[bia, 1.5, -0.6], [duda, 2.2, -0.1]].forEach(([p, x, z]) => por(p, 'salao', x, z, -0.9, { expr: 'surpreso' })); alunos.slice(0, 5).forEach((a) => { a.estado = { expr: 'alegria', pulo: true, inclina: Math.sin(lt * 9) * 0.15 }; }); },
  });
  B('O Kael riu mais alto que todo mundo, e a esfera dele nem era grande, era do tamanho de um limão.', {
    d: ['Kael', 'limão'], cam: planos([[0, frente(kael, 2.0, 0.2, 0.05, -0.2)], [em('esfera'), frente(kael, 1.6, -0.3, -0.1, -0.35)]]),
    ap: (lt, b) => { S.medicao(); const e = lt > quando(b, 'esfera'); por(kael, 'salao', -1.6, -0.4, 0.6, { expr: e ? 'deboche' : 'alegria', bracos: e ? 'frente' : 'aponta', pulo: !e, inclina: e ? 0 : Math.sin(lt * 9) * 0.2 }); if (e) kael.orbe(0.12, '#E8E25A'); },
  });
  B('E eu sorri. Porque ervilha é seguro. Ninguém manda uma ervilha pra Pedra do Silêncio.', {
    d: ['seguro', 'Pedra'], cam: cam('salao', [1.5, 1.32, -0.6], [0.85, 1.2, -2.0], [1.35, 1.28, -0.95]), sons: [{ em: 'seguro', tipo: 'ok' }],
    ap: () => { S.medicao(); por(teo, 'salao', 0.85, -2.0, -0.4, { bracos: 'joinha', expr: 'feliz', suor: true }); },
  });

  // ===================== CENA 4 — A coroa "de plástico" =====================
  B('Ah, e a coroa? Todo mundo pergunta.', {
    d: ['coroa'], cam: cam('corredor', [0.2, 1.4, 3.2], [0, 1.15, -1]), sons: [{ em: 'coroa', tipo: 'brilho' }],
    ap: () => { P.luz('corredor'); por(teo, 'corredor', 0.5, -1, -0.4); por(kael, 'corredor', -0.6, -0.8, 0.6, { bracos: 'aponta', expr: 'deboche' }); },
  });
  B('Eu digo que é de plástico. Que ganhei numa festa de aniversário.', {
    d: ['plástico'], cam: cam('corredor', [0.9, 1.4, 1.3], [0.5, 1.4, -1]), sons: [{ em: 'plástico', tipo: 'tique' }, { em: 'plástico', tipo: 'tique', depois: 0.18 }],
    ap: (lt, b) => { P.luz('corredor'); const tq = lt > quando(b, 'plástico') && lt < quando(b, 'plástico') + 0.5; por(teo, 'corredor', 0.5, -1, -0.4, { bracos: tq ? 'cabeca' : 'abre', expr: 'feliz', inclina: tq ? Math.sin(lt * 40) * 0.05 : 0 }); por(kael, 'corredor', -0.6, -0.8, 0.6, { bracos: 'cruzados', expr: 'deboche' }); },
  });
  B('Na verdade… ela apareceu na minha cabeça no dia em que eu nasci. E nunca mais saiu.', {
    d: ['nasci'], cam: cam('corredor', [0.55, 1.95, 0.9], [0.5, 1.45, -1.0], [0.55, 1.85, 0.4]), sons: [{ em: 'nasci', tipo: 'plim' }],
    ap: (lt) => { P.luz('corredor'); por(teo, 'corredor', 0.5, -1, 0, { expr: 'neutro', olharCima: -0.15, coroaBrilho: 0.25 + 0.15 * Math.sin(lt * 2) }); }, fx: () => vinheta(0.5),
  });
  B('Ela brilha quando eu fico nervoso. Então eu aprendi a nunca ficar nervoso.', {
    d: ['brilha', 'nervoso'], cam: cam('corredor', [0.9, 1.4, 1.2], [0.5, 1.35, -1]), sons: [{ em: 'brilha', tipo: 'brilho' }],
    ap: (lt, b) => { P.luz('corredor'); const k = lim((lt - quando(b, 'brilha')) / 0.3); const tampa = lt > quando(b, 'Então'); por(teo, 'corredor', 0.5, -1, -0.4, { bracos: tampa ? 'cabeca' : 'normal', expr: tampa ? 'vergonha' : 'surpreso', suor: tampa, coroaBrilho: tampa ? 0.15 : 0.9 * k }); por(kael, 'corredor', -0.6, -0.8, 0.6, { expr: 'surpreso' }); },
  });
  B('Spoiler: eu fico nervoso o tempo todo.', {
    d: ['Spoiler', 'todo'], cam: zoomRosto('corredor', [0.5, 1.25, -1], [-0.2, 0.05, 1], 0.8),
    ap: (lt) => { P.luz('corredor'); por(teo, 'corredor', 0.5, -1, 0, { bracos: 'cabeca', expr: 'vergonha', suor: true, coroaBrilho: 0.5 + 0.4 * Math.sin(lt * 12) }); },
  });

  // ===================== CENA 5 — Aula de levitação =====================
  B('Esconder poder é mais difícil do que parece. Aula de levitação:', {
    d: ['difícil', 'levitação'], cam: cam('sala', [0, 2.2, 4.6], [0, 1.0, -1.6], [0, 1.9, 3.6]),
    ap: () => { S.salaPena(); prof.estado.bracos = 'aponta'; },
  });
  B('“Téo, levanta essa pena.” Uma pena.', {
    d: ['pena'], cam: planos([[0, cam('sala', [-1.6, 1.3, 0.6], [-2.4, 1.2, -1.4])], [em('Uma'), cam('sala', [0.15, 0.95, 0.35], [0, 0.68, -0.4])]]),
    ap: () => { S.salaPena(); prof.estado = { bracos: 'aponta', expr: 'serio' }; },
  });
  const voar = (lt, b, k) => {
    S.salaPena(); teo.estado = { bracos: 'segura', expr: k > 0.5 ? 'choque' : 'concentrado', treme: true, coroaBrilho: 0.5 * k };
    teo.orbe(0.08 + k * 0.1);
    P.pena.position.y = 0.68 + 0.6 * saida(lim(lt / 1)); P.pena.rotation.z = Math.sin(lt * 3) * 0.4;
    const kM = lim((lt - quando(b, 'mesa')) / 0.8); P.mesaTeo.position.y = 1.2 * saida(kM); P.mesaTeo.rotation.z = Math.sin(lt * 2) * 0.08 * kM;
    const kP = lim((lt - quando(b, 'professor')) / 0.8); prof.position.y = 0.9 * saida(kP); prof.estado = { expr: kP > 0 ? 'choque' : 'neutro', voa: kP > 0, bracos: kP > 0 ? 'abre' : 'normal' };
    P.pena.position.y += P.mesaTeo.position.y;
  };
  B('Eu pensei bem pequeno… bem leve… e levantei a pena.', {
    d: ['pequeno', 'leve'], cam: cam('sala', [0.6, 1.15, 0.9], [0, 0.9, -0.6]), sons: [{ em: 'levantei', tipo: 'subida' }],
    ap: (lt, b) => { S.salaPena(); teo.estado = { bracos: 'segura', expr: 'concentrado' }; P.pena.position.y = 0.68 + 0.4 * saida(lim((lt - quando(b, 'levantei')) / 0.8)); teo.orbe(0.05); },
  });
  B('E a mesa. E o professor. E a biblioteca do andar de baixo.', {
    d: ['mesa', 'professor', 'biblioteca'], sons: [{ em: 'mesa', tipo: 'subida' }, { em: 'professor', tipo: 'pop' }, { em: 'biblioteca', tipo: 'impacto' }],
    cam: planos([[0, cam('sala', [0.4, 1.8, 4.4], [-0.6, 1.4, -1.2])], [em('biblioteca'), cam('biblioteca', [0, 2.6, 8.5], [0, 2.8, -4])]]),
    ap: (lt, b) => {
      if (lt < quando(b, 'biblioteca')) return voar(lt, b, lim(lt / 3));
      P.luz('biblioteca'); const k = saida(lim((lt - quando(b, 'biblioteca')) / 0.9)); P.estantes.forEach((e, i) => { e.position.y = k * (2.2 + (i % 3) * 0.5); e.rotation.z = Math.sin(lt * 2 + i) * 0.05 * k; });
      P.livros.children.forEach((l) => { const u = l.userData; l.position.set(u.x * 2.4, u.y0 + u.h * k, u.z - 1); l.rotation.set(k * u.r + lt, u.r, k); });
    },
  });
  B('Eu coloquei tudo de volta tão rápido que ninguém entendeu nada.', {
    d: ['rápido'], cam: cam('sala', [0.5, 1.7, 4.0], [-0.6, 1.1, -1.2]), sons: [{ em: 'coloquei', tipo: 'whoosh' }, { em: 'rápido', tipo: 'baque' }],
    ap: (lt, b) => { const k = 1 - saida(lim((lt - 0.2) / 0.6)); voar(10, b, 1); P.mesaTeo.position.y = 1.2 * k; prof.position.y = 0.9 * k; P.pena.position.y = 0.68 + 1.8 * k; teo.estado = { bracos: 'empurra', expr: k > 0.01 ? 'concentrado' : 'vergonha', suor: k < 0.01 }; teo.orbe(0); prof.estado = { expr: k > 0.01 ? 'choque' : 'surpreso', bracos: 'normal' }; },
  });
  B('O professor só falou: “Acho que eu tô cansado”.', {
    d: ['cansado'], cam: frente(prof, 1.7, -0.35), sons: [{ em: 'cansado', tipo: 'tique' }],
    ap: () => { S.salaPena(); teo.estado = { expr: 'vergonha' }; prof.estado = { bracos: 'cabeca', expr: 'fechados', inclina: 0.15 }; },
  });
  B('Eu também, professor. Eu também.', {
    d: ['também'], cam: zoomRosto('sala', [0, 1.25, -1.05], [0, 0.04, 1], 0.85),
    ap: () => { S.salaPena(); teo.estado = { expr: 'triste', bracos: 'normal', suor: true }; },
  });

  // ===================== CENA 6 — O protetor secreto =====================
  B('Mas tinha uma hora que eu podia ser eu mesmo. De noite.', {
    d: ['noite'], cam: cam('telhado', [0.5, 2.2, 8], [-1, 2.6, -12], [0.3, 1.8, 6]), sons: [{ em: 'noite', tipo: 'vento' }],
    ap: (lt) => { S.telhadoNoite(); por(teo, 'telhado', -1.5, 1.6, Math.PI * 0.8, { andar: 1 }); teo.position.x += lt * 0.4; },
  });
  B('Quando todo mundo dormia, eu subia no telhado e consertava o que quebrava.', {
    d: ['telhado'], cam: cam('telhado', [2.4, 1.6, 2.6], [1.2, 0.6, -0.8]), sons: [{ em: 'consertava', tipo: 'brilho' }],
    ap: (lt, b) => { S.telhadoNoite(); por(teo, 'telhado', 0.4, -0.3, 0.9, { bracos: 'frente', expr: 'feliz', coroaBrilho: 0.4 }); teo.orbe(0.15); luzOrbe(teo, 7); const k = saida(lim((lt - quando(b, 'consertava')) / 1)); P.telha.position.set(L.telhado + 1.2, 0.04 + k * 0.3, -0.8); P.telha.rotation.set(0, 0.5 + k * 6, 0); },
  });
  B('Telha solta, vitral rachado, gárgula meio torta.', {
    d: ['gárgula'], cam: planos([[0, cam('telhado', [2.4, 1.0, 1.0], [1.2, 0.3, -0.8])], [em('gárgula'), cam('telhado', [3.2, 1.7, 0.8], [4.5, 1.1, -2.5])]]), sons: [{ em: 'Telha', tipo: 'tique' }, { em: 'vitral', tipo: 'vidro' }, { em: 'gárgula', tipo: 'baque' }],
    ap: (lt, b) => { S.telhadoNoite(); const g = lt > quando(b, 'gárgula'); por(teo, 'telhado', g ? 3.6 : 0.4, g ? -1.3 : -0.3, g ? 0.9 : 0.9, { bracos: 'frente', expr: 'concentrado' }); teo.orbe(0.15); luzOrbe(teo, 7); const k = saida(lim((lt - quando(b, 'gárgula') - 0.3) / 0.6)); P.gargulaTorta.rotation.z = 0.38 * (1 - k); },
  });
  B('Um dia uma tempestade de raios atingiu a torre, e eu segurei tudo sozinho.', {
    d: ['raios', 'sozinho'], sons: [{ em: 'raios', tipo: 'zap' }, { em: 'torre', tipo: 'impacto' }, { em: 'segurei', tipo: 'subida' }],
    cam: cam('telhado', [1.5, 6.5, 2], [-3, 8.5, -12], [0.5, 7.5, -2]),
    ap: (lt, b) => { S.telhadoNoite(); cena.background = new THREE.Color(Math.sin(lt * 13) > 0.85 ? '#3A4A8A' : '#090E28'); P.raio.visible = Math.sin(lt * 13) > 0.6; const s = lt > quando(b, 'segurei'); P.torre.rotation.z = s ? 0.02 * Math.sin(lt * 20) * (1 - lim((lt - quando(b, 'segurei')) / 1.5)) : 0.05 * Math.sin(lt * 25); por(teo, 'telhado', -1.4, -9.6, 0.4, { voa: true, bracos: 'empurra', expr: 'concentrado', coroaBrilho: 1 }, 7.5); teo.orbe(0.5); luzOrbe(teo, 40); P.dourado.material.opacity = s ? 0.9 : 0.4; },
  });
  B('Ninguém viu meu rosto. Só uma luz dourada no céu.', {
    d: ['dourada'], cam: cam('telhado', [0, 0.6, 3.5], [-3, 9, -12], [0, 0.6, 2.8]), sons: [{ em: 'dourada', tipo: 'brilho' }],
    ap: (lt) => { S.telhadoNoite(); P.dourado.material.opacity = 0.85 + Math.sin(lt * 4) * 0.1; P.dourado.scale.setScalar(7); },
  });
  B('No dia seguinte, a academia inteira só falava disso: “Quem é o Dourado?”', {
    d: ['Dourado'], cam: cam('corredor', [1.0, 1.6, 4.4], [1.0, 1.4, -2], [1.1, 1.75, 3.2]), sons: [{ em: 'seguinte', tipo: 'sussurro' }, { em: 'Dourado', tipo: 'plim' }],
    ap: (lt) => { P.luz('corredor'); cartazDourado.visible = true; [[0, -2.4], [0.8, -2.0], [1.9, -2.2], [2.6, -1.6], [-0.4, -1.4]].forEach(([x, z], i) => por(alunos[i], 'corredor', x, z, Math.PI + 0.3 * Math.sin(i), { bracos: i === 1 ? 'aponta' : 'normal', expr: 'surpreso', olharLado: Math.sin(lt * 2 + i) * 0.3 })); por(teo, 'corredor', -0.8, 0.6, -0.2, { expr: 'deboche', bracos: 'cruzados' }); },
  });

  // ===================== CENA 7 — A Bia descobre =====================
  B('Lembra dos olhos na estante? Era a Bia.', {
    d: ['Bia'], cam: planos([[0, cam('biblioteca', [-3.0, 1.26, -1.35], [-3.42, 1.2, -2.7], [-3.1, 1.25, -1.6])], [em('Era'), cam('jardim', [-0.7, 1.35, 1.6], [-0.7, 1.15, -0.3])]]), sons: [{ em: 'Bia', tipo: 'plim' }],
    ap: (lt, b) => { if (lt < quando(b, 'Era')) { S.biblio({}); por(bia, 'biblioteca', -3.45, -2.75, 0.5, { expr: 'surpreso' }); } else { P.luz('jardim'); por(bia, 'jardim', -0.7, -0.3, 0.3, { expr: 'serio', bracos: 'cruzados' }); } }, fx: (lt, b) => (lt < quando(b, 'Era') ? memoria(0.8) : ''),
  });
  B('Ela me puxou pro canto do jardim e só me olhou. Aquele olhar de “eu sei”.', {
    d: ['jardim', 'sei'], cam: cam('jardim', [0, 1.6, 4.8], [0, 1.0, -0.6], [0, 1.4, 3.6]), sons: [{ em: 'puxou', tipo: 'whoosh' }],
    ap: (lt, b) => { P.luz('jardim'); const k = saida(lim(lt / 1.6)); por(bia, 'jardim', mistura(-2.2, -0.7, k), -0.3, mistura(1.57, 0.9, k), { andar: k < 1 ? 1 : 0, bracos: k < 1 ? 'aponta' : 'cruzados', expr: 'serio' }); por(teo, 'jardim', mistura(-1.6, 0.7, k), -0.3, mistura(1.57, -0.9, k), { andar: k < 1 ? 1 : 0, expr: 'medo', suor: true }); },
  });
  B('Eu tentei disfarçar. Falei do tempo. Falei de bolo. Ela cruzou os braços.', {
    d: ['disfarçar', 'bolo'], cam: planos([[0, cam('jardim', [1.0, 1.3, 1.6], [0.6, 1.15, -0.4])], [em('Ela'), cam('jardim', [-0.9, 1.3, 1.4], [-0.6, 1.15, -0.4])]]),
    ap: (lt) => { P.luz('jardim'); por(bia, 'jardim', -0.7, -0.3, 0.9, { bracos: 'cruzados', expr: 'serio' }); por(teo, 'jardim', 0.7, -0.3, -0.9, { bracos: ['abre', 'aponta', 'cabeca'][Math.floor(lt / 1.3) % 3], expr: 'feliz', suor: true, olharCima: -0.1 }); },
  });
  B('Aí eu fiz a coisa mais idiota possível: espirrei de novo.', {
    d: ['idiota', 'espirrei'], cam: cam('jardim', [0, 1.4, 3.2], [0, 1.1, -0.3]), sons: [{ em: 'espirrei', tipo: 'espirro' }, { em: 'espirrei', tipo: 'impacto', depois: 0.35 }],
    ap: (lt, b) => { P.luz('jardim'); const t0 = quando(b, 'espirrei') + 0.32; const k = lim((lt - t0) / 0.5); por(bia, 'jardim', -0.7, -0.3, 0.9, { bracos: k > 0 ? 'cabeca2' : 'cruzados', expr: k > 0 ? 'choque' : 'serio' }); bia.tingir('#FFD23F', 0.85 * k); por(teo, 'jardim', 0.7, -0.3, -0.9, { bracos: lt < t0 ? 'boca' : 'frente', expr: lt < t0 ? 'fechados' : 'choque', inclina: lt < t0 ? -0.1 : 0 }); if (lt > t0) { teo.orbe(0.6 * (1 - lim((lt - t0 - 0.3) / 0.5))); luzOrbe(teo, 25 * (1 - k * 0.6)); } },
    fx: (lt, b) => flashOuro(0.7 * lim(1 - Math.abs(lt - quando(b, 'espirrei') - 0.45) / 0.35)),
  });
  B('A Bia ficou dourada da cabeça aos pés.', {
    d: ['dourada'], cam: cam('jardim', [-0.7, 1.0, 2.6], [-0.7, 0.75, -0.3], [-0.7, 1.15, 1.6], [-0.7, 1.1, -0.3]), sons: [{ em: 'dourada', tipo: 'brilho' }],
    ap: () => { P.luz('jardim'); por(bia, 'jardim', -0.7, -0.3, 0.3, { bracos: 'abre', expr: 'surpreso' }); bia.tingir('#FFD23F', 0.85); brilhoLaco.material.opacity = 0.6; },
  });
  B('E falou, sem precisar de palavra nenhuma: “É você”.', {
    d: ['você'], pausa: 0.3, cam: zoomRosto('jardim', [-0.7, 1.22, -0.3], [0.25, 0.03, 1], 0.78, 0.3), sons: [{ em: 'você', tipo: 'plim' }],
    ap: (lt, b) => { P.luz('jardim'); por(bia, 'jardim', -0.7, -0.3, 0.3, { expr: lt > quando(b, 'você') ? 'deboche' : 'surpreso' }); bia.tingir('#FFD23F', 0.6); brilhoLaco.material.opacity = 0.6; },
    fx: (lt) => (lt > 0.3 ? reacao(lt - 0.3) : ''),
  });

  // ===================== CENA 8 — Os amigos falam a verdade =====================
  const dorm = (e = {}) => { P.luz('dormitorio'); por(teo, 'dormitorio', 0.7, -0.5, -0.9, { sentado: true, expr: 'neutro', ...e.teo }, 0); por(bia, 'dormitorio', -1.0, -0.9, 1.0, { sentado: true, ...e.bia }); por(duda, 'dormitorio', -1.2, 0.5, 1.6, { sentado: true, ...e.duda }); };
  B('No mesmo dia, o Duda também descobriu. Porque a Bia contou. Óbvio.', {
    d: ['Duda', 'Óbvio'], cam: cam('dormitorio', [0, 1.6, 4.2], [-0.2, 0.7, -0.4], [0, 1.4, 3.4]),
    ap: (lt, b) => dorm({ duda: { expr: 'choque', bracos: 'cabeca2' }, bia: { expr: lt > quando(b, 'contou') ? 'vergonha' : 'feliz', bracos: lt > quando(b, 'contou') ? 'cabeca' : 'normal' }, teo: { expr: lt > quando(b, 'Óbvio') ? 'deboche' : 'neutro' } }),
  });
  B('Eu achei que eles iam me entregar. Mas eles fizeram pior: falaram a verdade.', {
    d: ['pior', 'verdade'], cam: cam('dormitorio', [0.3, 1.3, 2.8], [-0.2, 0.8, -0.3]),
    ap: () => dorm({ teo: { expr: 'medo' }, bia: { expr: 'serio' }, duda: { expr: 'serio' } }),
  });
  B('O Duda disse que eu vivia pela metade. Que eu ria baixo, andava baixo, existia baixo.', {
    d: ['metade', 'baixo'], cam: cam('dormitorio', [-0.2, 1.3, 3.0], [-0.6, 0.9, 0]), sons: [{ em: 'metade', tipo: 'tum' }],
    ap: (lt, b) => { dorm({ teo: { expr: 'triste' }, bia: { expr: 'serio' } }); if (lt > quando(b, 'ria')) { por(duda, 'dormitorio', mistura(-2.2, -0.4, (lt * 0.25) % 1), 1.0, 1.57, { andar: 0.6, expr: 'vergonha', bracos: 'cobre', inclina: 0.1 }); duda.scale.set(1, 0.86, 1); } else por(duda, 'dormitorio', -1.2, 0.5, 1.6, { bracos: 'aponta', expr: 'serio' }); },
  });
  B('A Bia disse que esconder quem eu sou não protegia ninguém. Só me deixava sozinho.', {
    d: ['sozinho'], cam: cam('dormitorio', [0.4, 1.25, 2.0], [0.2, 0.95, -0.6], [0.35, 1.2, 1.6]),
    ap: () => { P.luz('dormitorio'); por(teo, 'dormitorio', 0.7, -0.5, -0.9, { expr: 'triste' }); por(bia, 'dormitorio', 0.05, -0.5, 1.4, { bracos: 'ombro', expr: 'triste' }); por(duda, 'dormitorio', -1.2, 0.5, 1.2, { sentado: true, expr: 'triste' }); },
  });
  B('Eu fiquei quieto. Porque doeu. E doeu porque era verdade.', {
    d: ['doeu', 'verdade'], pausa: 0.4, cam: zoomRosto('dormitorio', [0.7, 1.15, -0.5], [-0.6, -0.05, 1], 0.9), sons: [{ em: 'doeu', tipo: 'tum' }],
    ap: (lt) => { P.luz('dormitorio'); por(teo, 'dormitorio', 0.7, -0.5, -0.6, { expr: 'triste', olharCima: 0.3, coroaBrilho: 0 }); por(bia, 'dormitorio', 0.05, -0.5, 1.4, { bracos: 'ombro', expr: 'triste' }); }, fx: () => vinheta(0.6),
  });

  // ===================== CENA 9 — O treino secreto =====================
  const porao = (e = {}) => { P.luz('porao'); por(teo, 'porao', 0, -1.35, 0, { bracos: 'frente', expr: 'concentrado', ...e.teo }); por(bia, 'porao', -1.1, -0.5, 0.8, { expr: 'feliz', ...e.bia }); por(duda, 'porao', 1.1, -0.5, -0.8, { expr: 'feliz', ...e.duda }); };
  B('Naquela mesma semana, o Duda inventou um plano. Treino secreto.', {
    d: ['plano', 'secreto'], cam: cam('porao', [0, 1.5, 3.4], [0, 0.95, -1.0], [0, 1.35, 2.6]), sons: [{ em: 'plano', tipo: 'plim' }],
    ap: () => porao({ teo: { bracos: 'normal', expr: 'surpreso' }, duda: { bracos: 'aponta', expr: 'alegria' } }),
  });
  B('Toda madrugada, no porão das vassouras velhas.', {
    d: ['porão'], cam: cam('porao', [-1.8, 1.4, 2.0], [-3.0, 0.8, -2.9]),
    ap: () => porao({ teo: { bracos: 'normal', expr: 'neutro' } }),
  });
  B('A ideia era simples: eu não precisava esconder meu poder. Eu precisava controlar.', {
    d: ['esconder', 'controlar'], cam: cam('porao', [1.6, 1.3, 1.4], [1.1, 1.1, -0.5]),
    ap: (lt, b) => porao({ teo: { bracos: 'normal', expr: lt > quando(b, 'controlar') ? 'surpreso' : 'neutro' }, duda: { bracos: lt > quando(b, 'controlar') ? 'punho' : 'aponta', expr: 'serio' } }),
  });
  B('Primeiro treino: acender uma vela. Eu acendi a vela… e o porão.', {
    d: ['vela', 'porão'], cam: cam('porao', [0, 1.4, 3.0], [0, 0.95, -0.8]), sons: [{ em: 'porão', tipo: 'fogo' }, { em: 'porão', tipo: 'impacto' }],
    ap: (lt, b) => { const t0 = quando(b, 'porão'); const f = lt > t0; porao({ teo: { expr: f ? 'choque' : 'concentrado' }, bia: { expr: f ? 'choque' : 'feliz', bracos: f ? 'cabeca2' : 'normal' }, duda: { expr: f ? 'choque' : 'feliz', bracos: f ? 'cabeca2' : 'normal' } }); P.incendio.visible = f; if (f) { P.incendio.scale.setScalar(8 + Math.sin(lt * 20) * 0.8); P.luzQuente.intensity = 30; P.luzQuente.color.set('#FF9A2E'); } [teo, bia, duda].forEach((p) => p.tingir('#3A3A3A', f ? 0.45 * lim((lt - t0 - 0.4) / 0.3) : 0)); },
    fx: (lt, b) => flashOuro(0.6 * lim(1 - Math.abs(lt - quando(b, 'porão') - 0.2) / 0.4)),
  });
  B('Segundo treino: acender uma vela sem acender o porão.', {
    d: ['sem'], cam: cam('porao', [0.1, 1.2, 1.6], [0, 1.0, -0.8]),
    ap: () => { P.luzQuente.color.set('#FFD3A0'); porao({ teo: { expr: 'vergonha', suor: true } }); [teo, bia, duda].forEach((p) => p.tingir('#3A3A3A', 0.35)); },
  });
  B('Demorou nove noites.', {
    d: ['nove'], cam: cam('porao', [-1.6, 1.85, -0.6], [-1.6, 1.85, -3.0], [-1.6, 1.85, -1.2]), sons: [{ em: 'Demorou', tipo: 'contador' }],
    ap: (lt, b) => { porao(); P.risquinhos.material.map = P.risquinhosTex[Math.min(9, Math.floor(lt / (b.dur * 0.85) * 9) + 1)]; },
  });
  B('Na décima, a chama ficou pequenininha, perfeita, dançando.', {
    d: ['pequenininha', 'perfeita'], cam: cam('porao', [0, 1.0, 0.25], [0, 0.95, -0.6], [0, 0.98, -0.05]), sons: [{ em: 'perfeita', tipo: 'plim' }],
    ap: (lt) => { porao({ teo: { expr: 'concentrado' } }); P.risquinhos.material.map = P.risquinhosTex[10]; P.chama.scale.set(0.22 + Math.sin(lt * 9) * 0.02, 0.32 + Math.sin(lt * 7) * 0.04, 1); },
  });
  B('A Bia bateu palma sem fazer barulho. O Duda chorou um pouquinho e disse que era alergia.', {
    d: ['palma', 'alergia'], cam: planos([[0, cam('porao', [-0.6, 1.3, 1.0], [-1.1, 1.1, -0.5])], [em('Duda'), cam('porao', [0.6, 1.3, 1.0], [1.1, 1.1, -0.5])]]), sons: [{ em: 'chorou', tipo: 'choro' }],
    ap: () => porao({ bia: { bracos: 'aplaude', expr: 'alegria' }, duda: { bracos: 'cabeca', expr: 'triste', inclina: 0.15 }, teo: { expr: 'feliz' } }),
  });
  B('E eu… eu senti uma coisa que nunca tinha sentido.', {
    d: ['nunca'], cam: cam('porao', [0, 1.25, 0.6], [0, 1.2, -1.35], [0, 1.22, 0.1]),
    ap: () => porao({ teo: { expr: 'surpreso', bracos: 'frente', coroaBrilho: 0.3 } }), fx: () => vinheta(0.45),
  });
  B('Eu senti orgulho do meu poder. Não medo. Orgulho.', {
    d: ['orgulho', 'Orgulho'], cam: cam('porao', [0, 1.2, 2.4], [0, 1.1, -1.35], [0, 1.2, 1.6]), sons: [{ em: 'Orgulho', tipo: 'brilho' }],
    ap: (lt, b) => { porao({ teo: { expr: lt > quando(b, 'Orgulho') ? 'alegria' : 'feliz', bracos: lt > quando(b, 'Orgulho') ? 'cima' : 'frente', coroaBrilho: 0.6 } }); if (lt > quando(b, 'Orgulho')) { teo.orbe(0.25); luzOrbe(teo, 10); } },
  });

  // ===================== CENA 10 — O vilão toma o lugar =====================
  B('Aí veio a assembleia. O Diretor Braga subiu no palco e perguntou: “Quem salvou a torre?”.', {
    d: ['Braga', 'torre'], cam: planos([[0, cam('salao', [0, 2.6, 8.5], [0, 1.6, -4.5], [0, 2.3, 6.5])], [em('Quem'), cam('salao', [0, 1.9, -2.2], [0, 1.75, -4.85])]]), sons: [{ em: 'assembleia', tipo: 'sussurro' }, { em: 'Quem', tipo: 'tum' }],
    ap: (lt, b) => { S.assembleia(); diretor.estado = { bracos: lt > quando(b, 'Quem') ? 'abre' : 'normal', expr: 'serio' }; },
  });
  B('O salão ficou em silêncio. Eu congelei.', {
    d: ['silêncio', 'congelei'], cam: planos([[0, cam('salao', [-3.5, 1.6, 4.0], [0, 1.2, 0])], [em('Eu'), zoomRosto('salao', [-0.7, 1.22, 0.9], [0, 0.05, -1], 0.85)]]), sons: [{ em: 'congelei', tipo: 'tum' }],
    ap: () => { S.assembleia(); teo.estado = { expr: 'medo', suor: true }; }, fx: () => vinheta(0.6),
  });
  B('E aí… o Kael levantou a mão. O Kael. Que não consegue nem acender vela.', {
    d: ['Kael', 'vela'], cam: frente(kael, 2.0, 0.75, 0.1, -0.25), sons: [{ em: 'levantou', tipo: 'whoosh' }],
    ap: (lt, b) => { S.assembleia(); kael.rotation.y = 0; kael.anel.visible = kael.gema.visible = true; kael.estado = { bracos: lt > quando(b, 'levantou') ? 'aceno' : 'normal', expr: 'deboche' }; },
  });
  B('Ele estalou os dedos, e uma luz dourada apareceu.', {
    d: ['dourada'], cam: frente(kael, 1.7, -0.35, 0.0, -0.3), sons: [{ em: 'estalou', tipo: 'tique' }, { em: 'dourada', tipo: 'brilho' }],
    ap: (lt, b) => { S.assembleia(); kael.rotation.y = 0.3; kael.anel.visible = kael.gema.visible = true; kael.estado = { bracos: 'frente', expr: 'deboche' }; const k = lim((lt - quando(b, 'estalou')) / 0.6); kael.orbe(0.35 * saida(k), '#D7F24A'); luzOrbe(kael, 12 * k); },
  });
  B('Todo mundo aplaudiu. Ganhou medalha. Ganhou faixa de Monitor-Chefe.', {
    d: ['aplaudiu', 'Monitor-Chefe'], cam: planos([[0, cam('salao', [0, 2.2, 6], [0, 1.2, -2])], [em('Ganhou'), cam('salao', [1.0, 1.6, -2.4], [0.9, 1.5, -4.6])]]), sons: [{ em: 'aplaudiu', tipo: 'chuvinha' }, { em: 'medalha', tipo: 'moeda' }],
    ap: (lt, b) => { S.assembleia(); alunos.forEach((a) => (a.estado = { bracos: 'aplaude', expr: 'alegria', pulo: true })); if (lt > quando(b, 'Ganhou')) { por(kael, 'salao', 0.9, -4.6, 0, { expr: 'alegria', bracos: 'joinha' }, 0.62); kael.faixa.visible = kael.medalha.visible = lt > quando(b, 'medalha'); kael.medalha.visible = true; diretor.position.x = L.salao - 0.3; diretor.estado = { bracos: 'ombro', expr: 'feliz' }; diretor.rotation.y = 0.8; } },
  });
  B('E ganhou o meu lugar.', {
    d: ['lugar'], pausa: 0.4, cam: zoomRosto('salao', [-0.7, 1.22, 0.9], [0.1, 0.05, -1], 0.8), sons: [{ em: 'lugar', tipo: 'tum' }],
    ap: () => { S.assembleia(); teo.estado = { expr: 'choque' }; alunos.forEach((a) => (a.estado = { bracos: 'aplaude', expr: 'alegria' })); }, fx: (lt) => reacao(lt),
  });

  // ===================== CENA 11 — O Monitor-Chefe =====================
  const kaelChefe = (p, loc, x, z, ry, e) => { por(p, loc, x, z, ry, e); kael.anel.visible = kael.gema.visible = kael.faixa.visible = kael.medalha.visible = true; };
  B('Com a faixa no peito, o Kael virou outra pessoa. Ou melhor: virou mais ele mesmo.', {
    d: ['outra'], cam: cam('corredor', [0, 1.4, 5.5], [-1, 1.1, -1], [-1, 1.35, 4.2]),
    ap: (lt) => { P.luz('corredor'); kaelChefe(kael, 'corredor', -4 + lt * 0.7, -0.6, 1.57, { andar: 1, expr: 'deboche' }); kael.position.x = L.corredor - 4 + lt * 0.7; [[-1.5, -2.2], [0.2, 0.4], [1.2, -2.0], [2.4, 0.2]].forEach(([x, z], i) => { const af = lim((kael.position.x - L.corredor - x + 1.6) / 1); por(alunos[i], 'corredor', x, z + (z < -1 ? -af * 0.5 : af * 0.5), -1.57, { expr: 'medo' }); }); },
  });
  B('Criou regra pra tudo. Proibido correr no corredor. Proibido rir alto no refeitório.', {
    d: ['regra', 'Proibido'], cam: cam('corredor', [-2.9, 2.2, 0.6], [-2.9, 2.2, -3.75], [-2.9, 2.2, -0.4]),
    sons: [{ em: 'correr', tipo: 'baque' }, { em: 'rir', tipo: 'baque' }],
    ap: (lt, b) => { P.luz('corredor'); P.cartazes[0].visible = lt > quando(b, 'correr') - 0.1; P.cartazes[1].visible = lt > quando(b, 'rir') - 0.1; kaelChefe(kael, 'corredor', -1.0, -2.4, 0, {}); },
  });
  B('Proibido ter poder maior que o dele, que agora era muito, graças ao anel.', {
    d: ['maior', 'anel'], cam: planos([[0, cam('corredor', [-2.9, 2.2, 0.0], [-2.9, 2.2, -3.75])], [em('graças'), frente(kael, 1.7, 0.3, -0.2, -0.4)]]), sons: [{ em: 'maior', tipo: 'baque' }, { em: 'anel', tipo: 'zap' }],
    ap: (lt, b) => { P.luz('corredor'); P.cartazes.forEach((c) => (c.visible = true)); kaelChefe(kael, 'corredor', -0.6, -1.0, 0.3, { bracos: 'frente', expr: 'deboche' }); },
  });
  B('O Duda tropeçou na frente dele e ganhou uma semana limpando gárgula.', {
    d: ['gárgula'], cam: planos([[0, cam('corredor', [3.0, 1.4, 2.6], [3.5, 0.8, -1])], [em('ganhou'), cam('corredor', [3.4, 1.5, 1.4], [5.2, 1.0, -2.2])]]), sons: [{ em: 'tropeçou', tipo: 'baque' }, { em: 'limpando', tipo: 'sussurro' }],
    ap: (lt, b) => { P.luz('corredor'); if (lt < quando(b, 'ganhou')) { const c = lim((lt - quando(b, 'tropeçou')) / 0.3); por(duda, 'corredor', 3.4, -0.6, 0, { expr: c > 0 ? 'choque' : 'neutro', bracos: c > 0 ? 'abre' : 'normal' }); duda.rotation.x = c * 1.2; duda.position.y = -c * 0.05; kaelChefe(kael, 'corredor', 4.2, -1.2, -0.6, { expr: 'deboche', bracos: 'aponta' }); } else { duda.rotation.x = 0; por(duda, 'corredor', 4.9, -1.6, 0.6, { expr: 'bravo', bracos: 'varre' }); naMao(esponja, duda); } },
  });
  B('E eu? Eu fiquei olhando. Calado. Do jeito que eu sempre fiquei.', {
    d: ['Calado'], cam: frente(teo, 2.0, 0.35, 0.05, -0.15),
    ap: (lt) => { duda.rotation.x = 0; P.luz('corredor'); por(teo, 'corredor', -1.6, 2.6, -0.5, { bracos: 'normal', expr: 'bravo', coroaBrilho: Math.max(0, Math.sin(lt * 7)) * 0.35 }); },
  });
  B('Porque se eu abrisse a boca, eu teria que explicar como eu sabia que ele era uma farsa.', {
    d: ['como', 'farsa'], cam: cam('corredor', [-0.8, 1.3, 4.2], [-1.6, 1.15, 2.5]),
    ap: () => { P.luz('corredor'); por(teo, 'corredor', -1.6, 2.6, -0.5, { expr: 'triste' }); kaelChefe(kael, 'corredor', 1.6, -0.6, -1.0, { expr: 'deboche' }); },
  });
  B('E a resposta era: porque o Dourado sou eu.', {
    d: ['Dourado', 'eu'], cam: zoomRosto('corredor', [-1.6, 1.24, 2.6], [0.45, 0.05, 1], 0.8), sons: [{ em: 'Dourado', tipo: 'brilho' }],
    ap: (lt, b) => { P.luz('corredor'); por(teo, 'corredor', -1.6, 2.6, 0, { expr: 'serio', coroaBrilho: lim((lt - quando(b, 'Dourado')) / 0.4) * 0.8 }); }, fx: () => vinheta(0.5),
  });

  // ===================== CENA 12 — Eu tento contar =====================
  const subir = (k) => { const i = Math.min(11, k * 12); const y = 0.24 * Math.min(12, Math.floor(i) + 1); return [-1.6, y, 2.5 - i * 0.5]; };
  B('Uma noite, eu tomei coragem. Fui até a sala do Diretor.', {
    d: ['coragem', 'Diretor'], cam: cam('escada', [3.2, 1.6, 5.0], [-1, 2.2, -2], [2.6, 2.2, 3.6]),
    ap: (lt, b) => { P.luz('escada'); const [x, y, z] = subir(lt / b.dur * 0.45); por(teo, 'escada', x, z, Math.PI, { andar: 1, expr: 'serio' }, y); },
  });
  B('Subi os cento e doze degraus da torre ensaiando a frase: “Diretor, fui eu.” Três palavras.', {
    d: ['frase', 'eu'], cam: (lt, b) => { const [x, y, z] = subir(0.45 + 0.55 * lt / b.dur); return { pos: [L.escada + x + 1.6, y + 1.4, z + 2.2], alvo: [L.escada + x, y + 1.0, z] }; },
    ap: (lt, b) => { P.luz('escada'); const [x, y, z] = subir(0.45 + 0.55 * lt / b.dur); por(teo, 'escada', x, z, Math.PI * 0.95, { andar: 1, expr: lt > quando(b, 'Diretor') ? 'concentrado' : 'serio', bracos: lt > quando(b, 'Diretor') ? 'abre' : 'normal' }, y); teo.rotation.y = lt > quando(b, 'Diretor') ? Math.PI * 0.6 : Math.PI; },
  });
  const patamar = (e = {}) => { P.luz('escada'); por(teo, 'escada', 0.8, -4.5, Math.PI, e, 2.88); };
  B('Bati na porta. Ele abriu, de pijama de estrelinha e com o bigode enrolado num papelote.', {
    d: ['pijama', 'papelote'], sons: [{ em: 'Bati', tipo: 'tique' }, { em: 'Bati', tipo: 'tique', depois: 0.2 }, { em: 'Bati', tipo: 'tique', depois: 0.4 }, { em: 'abriu', tipo: 'porta' }],
    cam: planos([[0, cam('escada', [2.4, 4.3, -2.6], [0.8, 3.9, -5.4])], [em('pijama'), cam('escada', [0.6, 4.1, -3.7], [0.8, 4.0, -5.4], [0.65, 4.05, -4.1])]]),
    ap: (lt, b) => { patamar({ bracos: lt < quando(b, 'abriu') ? 'aponta' : 'normal', expr: 'medo' }); const k = lim((lt - quando(b, 'abriu')) / 0.6); P.portaFolha.position.x = -1.3 * k; P.luzPorta.material.opacity = k * 0.8; if (k > 0) { por(dirPij, 'escada', 0.8, -5.45, 0, { expr: 'fechados', bracos: 'cabeca' }, 2.88); } if (lt > quando(b, 'pijama')) teo.visible = false; },
  });
  B('Eu abri a boca… e o Kael apareceu atrás de mim.', {
    d: ['Kael'], sons: [{ em: 'Kael', tipo: 'tensao' }, { em: 'apareceu', tipo: 'tum' }],
    cam: cam('escada', [3.0, 4.15, -4.9], [1.2, 3.95, -4.05]),
    ap: (lt, b) => { P.portaFolha.position.x = -1.3; P.luzPorta.material.opacity = 0.8; patamar({ expr: lt > quando(b, 'apareceu') ? 'choque' : 'concentrado', bracos: 'abre' }); por(dirPij, 'escada', 0.8, -5.45, 0, { expr: 'neutro' }, 2.88); const k = lim((lt - quando(b, 'Kael')) / 0.7); por(kael, 'escada', 1.9, mistura(-2.6, -3.7, k), Math.PI * 0.85, { expr: 'deboche', bracos: 'cruzados' }, 2.88); kael.faixa.visible = kael.medalha.visible = kael.anel.visible = kael.gema.visible = true; },
    fx: () => vinheta(0.65),
  });
  B('“Algum problema, Téo?”', {
    d: ['problema'], cam: frente(kael, 1.4, 0.1, 0.05, -0.05, true),
    ap: () => { P.portaFolha.position.x = -1.3; patamar({ expr: 'medo' }); por(kael, 'escada', 1.9, -3.7, -0.8, { expr: 'deboche', bracos: 'cruzados' }, 2.88); kael.faixa.visible = kael.medalha.visible = true; }, fx: () => vinheta(0.6),
  });
  B('E eu falei: “Vim… pedir um copo d’água.”', {
    d: ['copo'], cam: cam('escada', [0.05, 4.05, -5.3], [1.0, 3.95, -4.2]), sons: [{ em: 'copo', tipo: 'tique' }],
    ap: () => { P.portaFolha.position.x = -1.3; P.luzPorta.material.opacity = 0.8; patamar({ expr: 'vergonha', bracos: 'cabeca', suor: true }); teo.rotation.y = Math.PI * 0.85; por(kael, 'escada', 1.9, -3.7, -0.8, { expr: 'deboche' }, 2.88); kael.faixa.visible = kael.medalha.visible = true; },
  });
  B('O Diretor me deu o copo. O Kael sorriu.', {
    d: ['copo', 'sorriu'], cam: planos([[0, cam('escada', [2.2, 4.2, -3.4], [0.8, 3.9, -5.0])], [em('Kael'), frente(kael, 1.6, 0.2)]]), sons: [{ em: 'copo', tipo: 'pop' }],
    ap: () => { P.portaFolha.position.x = -1.3; P.luzPorta.material.opacity = 0.8; patamar({ expr: 'vergonha', bracos: 'segura1' }); por(dirPij, 'escada', 0.8, -5.3, 0, { expr: 'feliz', bracos: 'segura1' }, 2.88); naMao(copo, teo, 0.02, 0.06); por(kael, 'escada', 1.9, -3.7, -0.8, { expr: 'deboche', bracos: 'cruzados' }, 2.88); kael.faixa.visible = kael.medalha.visible = true; },
  });
  B('E eu desci os cento e doze degraus me sentindo do tamanho de uma ervilha.', {
    d: ['ervilha'], pausa: 0.3, cam: cam('escada', [2.6, 4.5, 4.5], [-1.2, 1.8, 0], [2.0, 3.4, 5.6]), sons: [{ em: 'ervilha', tipo: 'pop' }],
    ap: (lt, b) => { P.luz('escada'); const [x, y, z] = subir(1 - lt / b.dur * 0.75); por(teo, 'escada', x, z, 0, { andar: 0.6, expr: 'triste', bracos: 'segura1' }, y); naMao(copo, teo, 0.02, 0.06); const k = lim((lt - quando(b, 'ervilha')) / 0.5); teo.scale.setScalar(1 - 0.35 * saida(k)); },
    fx: () => vinheta(0.55),
  });

  // ===================== CENA 13 — O anel =====================
  B('A luz do Kael era estranha. Meio verde na ponta.', {
    d: ['estranha', 'verde'], cam: frente(kael, 1.5, 0.35, -0.15, -0.35), sons: [{ em: 'verde', tipo: 'zap' }],
    ap: (lt) => { P.luz('corredor'); kaelChefe(kael, 'corredor', 0, -1, 0.3, { bracos: 'frente', expr: 'deboche' }); kael.orbe(0.28, lt > 1.2 ? '#9BF25A' : '#D7F24A'); luzOrbe(kael, 8); },
  });
  B('A Bia percebeu primeiro: era um anel. Um amplificador. Coisa proibida.', {
    d: ['anel', 'proibida'], cam: planos([[0, cam('corredor', [-3.1, 1.3, -0.9], [-3.5, 1.2, -2.4])], [em('anel'), frente(kael, 1.5, -0.4, -0.25, -0.45)]]), sons: [{ em: 'anel', tipo: 'plim' }],
    ap: () => { P.luz('corredor'); kaelChefe(kael, 'corredor', 0, -1, 0.3, { bracos: 'segura1', expr: 'deboche' }); por(bia, 'corredor', -3.5, -2.6, 0.8, { expr: 'surpreso', bracos: 'aponta' }); por(duda, 'corredor', -4.0, -2.0, 0.8, { expr: 'surpreso' }); },
  });
  const ladrao = (lt, k = 1) => { P.luz('corredor'); kaelChefe(kael, 'corredor', 0, -1, 0, { bracos: 'frente', expr: 'deboche' }); kael.orbe(0.3, '#B5F24A'); luzOrbe(kael, 8); const ps = [[-1.6, -0.4], [1.6, -0.2], [-1.0, 0.9], [1.2, 1.0]]; ps.forEach(([x, z], i) => { por(alunos[i], 'corredor', x, z, x < 0 ? 1.2 : -1.2, { expr: 'fechados', inclina: 0.2 * k * Math.sin(i + lt), olharCima: 0.3 * k }); alunos[i].scale.set(1, 1 - 0.1 * k, 1); }); const m = new THREE.Vector3(); kael.orbeObj.getWorldPosition(m); fios(ps.map(([x, z]) => [L.corredor + x, 1.0, z]), [m.x, m.y, m.z], lt); };
  B('Ele pegava a magia dos outros e fazia parecer dele.', {
    d: ['dele'], cam: cam('corredor', [0, 2.2, 4.8], [0, 0.9, -0.2], [0, 2.0, 4.0]), sons: [{ em: 'pegava', tipo: 'gargalo' }], ap: (lt) => ladrao(lt, 0.4),
  });
  B('E toda vez que ele brilhava, alguém ali perto ficava cansado. Sem força. Igual uma pilha descarregando.', {
    d: ['cansado', 'descarregando'], cam: cam('corredor', [-1.2, 2.5, 3.4], [-0.3, 0.9, -0.4], [-1.0, 2.3, 2.9]), sons: [{ em: 'descarregando', tipo: 'descarga' }], ap: (lt) => ladrao(lt, 1),
  });
  B('O Duda contou: na semana do aplauso, três alunos desmaiaram na aula de voo.', {
    d: ['três', 'desmaiaram'], cam: cam('salao', [2.4, 1.0, 3.0], [2.4, 0.4, 0], [2.4, 1.6, 4.0]), sons: [{ em: 'desmaiaram', tipo: 'baque' }],
    ap: (lt, b) => { P.luz('salao'); [[1.4, 0], [2.4, -0.4], [3.4, 0.2]].forEach(([x, z], i) => { const k = lim((lt - quando(b, 'desmaiaram') - i * 0.2) / 0.3); por(alunos[i], 'salao', x, z, 0, { voa: k === 0, expr: k > 0 ? 'fechados' : 'feliz', bracos: k > 0 ? 'abre' : 'abre' }, mistura(0.8, 0, k)); alunos[i].rotation.x = -k * 1.45; alunos[i].position.y = mistura(0.8, 0.12, k); }); },
    fx: () => memoria(0.7),
  });
  B('Ninguém ligou uma coisa na outra. Ninguém… menos a gente.', {
    d: ['menos', 'gente'], cam: cam('corredor', [-2.8, 1.3, 0.6], [-3.6, 1.15, -2.3]),
    ap: () => { alunos.forEach((a) => (a.rotation.x = 0)); P.luz('corredor'); por(bia, 'corredor', -3.4, -2.6, 0.4, { expr: 'serio' }); por(duda, 'corredor', -4.1, -2.4, 0.8, { expr: 'serio' }); por(teo, 'corredor', -2.9, -2.9, 0.1, { expr: 'serio' }); }, fx: () => vinheta(0.5),
  });

  // ===================== CENA 14 — O plano dos três =====================
  const tres = (e = {}) => { S.telhadoNoite(); por(teo, 'telhado', 0.6, 0.6, 0, { sentado: true, ...e.teo }); por(duda, 'telhado', -0.6, 0.6, 0, { sentado: true, ...e.duda }); por(bia, 'telhado', 1.8, 0.6, 0, { sentado: true, ...e.bia }); [teo, duda, bia].forEach((p) => (p.position.y = 0.02)); };
  B('Naquela noite, nós três subimos no telhado. O lugar onde o Dourado nasceu.', {
    d: ['telhado', 'Dourado'], cam: cam('telhado', [0.6, 1.4, 5.2], [0.6, 1.4, -6], [0.6, 1.2, 4.2]), sons: [{ em: 'noite', tipo: 'vento' }],
    ap: () => tres({ teo: { expr: 'neutro' }, duda: { expr: 'feliz' }, bia: { expr: 'neutro' } }),
  });
  B('O Duda queria desmascarar o Kael na frente de todo mundo.', {
    d: ['desmascarar'], cam: cam('telhado', [-0.6, 1.2, 2.4], [-0.6, 1.0, 0.6]), sons: [{ em: 'desmascarar', tipo: 'whoosh' }],
    ap: (lt) => { tres({ teo: { expr: 'neutro' } }); por(duda, 'telhado', -0.6, 0.9, 0, { bracos: 'punho', expr: 'bravo', pulo: true }); },
  });
  B('A Bia queria juntar provas.', {
    d: ['provas'], cam: cam('telhado', [1.8, 1.15, 2.4], [1.8, 1.05, 0.6]), sons: [{ em: 'provas', tipo: 'plim' }],
    ap: () => { tres({ bia: { bracos: 'frente', expr: 'concentrado' } }); bia.orbe(0.12, '#FF6FB5'); luzOrbe(bia, 4); P.luzPoder.color.set('#FF6FB5'); },
  });
  B('E eu queria sumir. Fugir da academia, mudar de nome, virar padeiro numa vila bem longe.', {
    d: ['sumir', 'padeiro'], cam: cam('telhado', [0.2, 1.15, 2.2], [0.6, 1.1, 0.6], [0.3, 1.12, 1.9]), sons: [{ em: 'padeiro', tipo: 'pop' }],
    ap: () => { P.luzPoder.color.set('#FFD23F'); tres({ teo: { expr: 'fechados', olharCima: -0.2 } }); },
    fx: (lt, b) => { const k = salto(lim((lt - quando(b, 'padeiro') + 0.3) / 0.35)); return k > 0 ? `<div class="bolinha" style="right:470px;top:300px;width:26px;height:26px"></div><div class="bolinha" style="right:430px;top:255px;width:40px;height:40px"></div><div class="bolha" style="transform:scale(${k})">🍞🥖</div>` : ''; },
  });
  B('O Duda riu. A Bia não.', {
    d: ['riu', 'não'], cam: planos([[0, cam('telhado', [-0.6, 1.2, 2.2], [-0.6, 1.05, 0.6])], [em('Bia'), cam('telhado', [1.8, 1.2, 2.2], [1.8, 1.05, 0.6])]]),
    ap: (lt) => tres({ duda: { expr: 'alegria', inclina: Math.sin(lt * 10) * 0.15 }, bia: { expr: 'serio' } }),
  });
  B('Ela disse que, se eu fugisse, o Kael ia continuar roubando magia de gente que nem sabia.', {
    d: ['roubando'], cam: cam('telhado', [2.6, 1.25, 2.2], [1.2, 1.05, 0.6]),
    ap: () => tres({ bia: { expr: 'serio', olharLado: -0.5 }, teo: { expr: 'triste' } }),
  });
  B('Que eu não era responsável pela regra. Mas era responsável pelo que eu fazia com o que eu sei.', {
    d: ['regra', 'sei'], cam: cam('telhado', [1.65, 1.2, 1.6], [1.8, 1.12, 0.6], [1.7, 1.18, 1.35]),
    ap: () => tres({ bia: { expr: 'serio', olharLado: -0.6, bracos: 'aponta' } }),
  });
  B('Eu não respondi. Só fiquei olhando a torre.', {
    d: ['torre'], cam: cam('telhado', [0.9, 1.4, 3.0], [-3, 7, -12], [0.8, 1.3, 2.4]),
    ap: () => tres({ teo: { expr: 'triste', olharLado: 0.4, olharCima: -0.3 }, bia: { olharLado: -0.6, expr: 'triste' } }),
  });
  B('Porque eu sabia que ela tinha razão. E eu odiava quando ela tinha razão.', {
    d: ['razão'], cam: zoomRosto('telhado', [0.6, 1.17, 0.6], [0.2, 0.05, 1], 0.85), sons: [{ em: 'odiava', tipo: 'tum' }],
    ap: (lt, b) => tres({ teo: { expr: lt > quando(b, 'odiava') ? 'bravo' : 'triste', olharLado: 0.2 } }),
  });

  // ===================== CENA 15 — A caça ao Dourado =====================
  B('O Kael não queria só a fama. Ele queria ser Diretor.', {
    d: ['Diretor'], cam: frente(kael, 1.8, 0, 0.05, -0.05, false), sons: [{ em: 'Diretor', tipo: 'tum' }],
    ap: () => { P.luz('salao'); kaelChefe(kael, 'salao', 0.3, -0.8, 0, { expr: 'deboche', bracos: 'cruzados' }); }, fx: () => vinheta(0.55),
  });
  B('E pra isso, ele precisava achar o verdadeiro Dourado antes que alguém descobrisse a farsa.', {
    d: ['verdadeiro', 'farsa'], cam: cam('salao', [-1.4, 1.5, 2.4], [0.3, 1.15, -0.8]),
    ap: (lt) => { P.luz('salao'); kaelChefe(kael, 'salao', 0.3, -0.8, Math.sin(lt * 0.8) * 0.8, { expr: 'serio', bracos: 'normal', andar: 0 }); },
  });
  const fila = (lt) => { S.medicao(); P.brilhoMedidor.material.opacity = 0.8; P.brilhoMedidor.scale.setScalar(3.5 + Math.sin(lt * 5) * 0.4); kaelChefe(kael, 'salao', -1.2, -1.8, 0.6, { bracos: 'aponta', expr: 'deboche' }); [[0.4, -1.3], [1.45, -1.25], [2.5, -0.95], [3.6, -1.15]].forEach(([x, z], i) => por(i === 2 ? bia : alunos[5 + (i % 3)], 'salao', x, z, -Math.PI / 2 + (i === 2 ? 0.5 : 0), { expr: 'medo' })); };
  B('Então ele começou a caça. Quem tivesse poder suspeito… ia pro Medidor de novo.', {
    d: ['caça', 'Medidor'], cam: cam('salao', [0.5, 2.0, 5.0], [0.5, 1.2, -1.6], [0.5, 1.8, 4.0]), sons: [{ em: 'caça', tipo: 'tum' }, { em: 'Medidor', tipo: 'brilho' }], ap: fila,
  });
  B('E quem passasse do limite… ia pra Pedra.', {
    d: ['Pedra'], cam: cam('salao', [5.6, 1.6, 0.9], [4.3, 1.0, -2.8]), sons: [{ em: 'Pedra', tipo: 'tum' }],
    ap: (lt) => { fila(lt); P.pedra.visible = true; P.pedra.position.set(4.4, 0, -2.8); P.brilhoPedra.material.opacity = 0.6; }, fx: () => vinheta(0.6),
  });
  B('E sabe quem ainda tinha um pouquinho de brilho dourado no cabelo, desde o meu espirro?', {
    d: ['dourado', 'espirro'], cam: frente(bia, 2.0, 0.9, 0.05, -0.15),
    ap: (lt) => { fila(lt); brilhoLaco.material.opacity = 0.35 + 0.25 * Math.sin(lt * 5); },
  });
  B('A Bia.', {
    d: ['Bia'], pausa: 0.4, cam: frente(bia, 1.5, 0.8, 0.15, 0.12, true), sons: [{ em: 'Bia', tipo: 'brilho' }, { em: 'Bia', tipo: 'tum', depois: 0.3 }],
    ap: (lt) => { fila(lt); brilhoLaco.material.opacity = 0.8; }, fx: (lt) => reacao(lt),
  });

  // ===================== CENA 16 — A Bia levada à Pedra =====================
  const julgamento = () => { P.luz('salao'); P.pedra.visible = true; P.pedra.position.set(3.5, 0, -2.6); P.brilhoPedra.material.opacity = 0.6; P.medidor.visible = true; [[-3.4, 0.4], [-2.6, 1.0], [-1.6, 1.4], [0.8, 1.5], [1.8, 1.2]].forEach(([x, z], i) => por(alunos[i], 'salao', x, z, Math.PI * 0.85, { expr: 'medo' })); por(teo, 'salao', -0.5, 1.6, Math.PI * 0.9, { expr: 'medo' }); };
  B('O Medidor nem precisou mostrar nada. O Kael decidiu.', {
    d: ['decidiu'], cam: cam('salao', [-0.8, 1.35, -0.3], [-0.9, 1.2, -1.8]), sons: [{ em: 'decidiu', tipo: 'tum' }],
    ap: () => { julgamento(); kaelChefe(kael, 'salao', -0.9, -1.8, 0.2, { bracos: 'aponta', expr: 'bravo' }); por(bia, 'salao', 0.9, -1.6, -0.6, { expr: 'medo' }); },
  });
  B('“Ela é a Dourada falsa. Ela mentiu pra academia.”', {
    d: ['falsa', 'mentiu'], cam: frente(bia, 1.7, 0.35),
    ap: () => { julgamento(); kaelChefe(kael, 'salao', -0.9, -1.8, 0.8, { bracos: 'aponta', expr: 'bravo' }); por(bia, 'salao', 0.9, -1.6, -0.6, { expr: 'choque' }); },
  });
  B('Dois monitores seguraram a Bia pelos braços.', {
    d: ['monitores'], cam: cam('salao', [1.0, 1.5, 1.8], [1.0, 1.0, -1.6]), sons: [{ em: 'seguraram', tipo: 'baque' }],
    ap: () => { julgamento(); por(bia, 'salao', 1.0, -1.6, 0, { expr: 'medo', bracos: 'abre' }); por(mon[0], 'salao', 0.55, -1.7, 0.3, { bracos: 'ombro', expr: 'serio' }); por(mon[1], 'salao', 1.45, -1.7, -0.3, { bracos: 'ombro', expr: 'serio' }); mon[1].scale.x = -1; },
  });
  B('O Duda tentou entrar na frente e foi empurrado.', {
    d: ['empurrado'], cam: cam('salao', [2.6, 1.5, 0.9], [0.3, 0.9, -1.0]), sons: [{ em: 'empurrado', tipo: 'baque' }],
    ap: (lt, b) => { julgamento(); const k = lim((lt - quando(b, 'empurrado')) / 0.3); por(bia, 'salao', 1.0, -1.6, 0, { expr: 'medo' }); por(mon[0], 'salao', 0.55, -1.7, 0.3, { bracos: k > 0 ? 'empurra' : 'ombro', expr: 'bravo' }); por(duda, 'salao', mistura(0.3, -0.1, k), mistura(-0.9, -0.3, k), -2.6, { expr: k > 0 ? 'choque' : 'bravo', bracos: k > 0 ? 'abre' : 'empurra', sentado: k > 0.8 }, -k * 0.25); },
  });
  B('E levaram ela… pra Pedra do Silêncio.', {
    d: ['Pedra', 'Silêncio'], cam: cam('salao', [0.6, 3.5, 4.8], [2.6, 0.8, -2.2], [1.0, 3.2, 4.0]), sons: [{ em: 'levaram', tipo: 'coracao' }, { em: 'Pedra', tipo: 'coracao' }],
    ap: (lt, b) => { julgamento(); const k = suave(lt / b.dur); por(bia, 'salao', mistura(1.0, 2.8, k), mistura(-1.6, -2.0, k), -1.2, { andar: 0.8, expr: 'triste' }); por(mon[0], 'salao', mistura(0.55, 2.35, k), mistura(-1.6, -1.9, k) + 0.2, -1.2, { andar: 0.8, bracos: 'ombro', expr: 'serio' }); por(mon[1], 'salao', mistura(1.45, 3.25, k), mistura(-1.7, -2.1, k) - 0.2, -1.2, { andar: 0.8, expr: 'serio' }); },
    fx: () => vinheta(0.6),
  });
  B('A Bia olhou pra mim. E balançou a cabeça. “Não”, ela dizia. “Não se entrega”.', {
    d: ['Não', 'entrega'], cam: planos([[0, cam('salao', [2.3, 1.3, -0.8], [2.8, 1.2, -2.0])], [em('balançou'), zoomRosto('salao', [2.8, 1.22, -2.0], [-0.4, 0.04, 1], 0.8)], [em('Não', 0, 0), frente(teo, 1.6, 0.25)]]),
    sons: [{ em: 'balançou', tipo: 'tum' }],
    ap: (lt, b) => { julgamento(); por(bia, 'salao', 2.8, -2.0, -0.6, { expr: 'triste', olharLado: lt > quando(b, 'balançou') ? Math.sin(lt * 5) * 0.35 : 0 }); por(mon[0], 'salao', 2.35, -1.7, -0.6, { bracos: 'ombro', expr: 'serio' }); por(mon[1], 'salao', 3.25, -2.3, -0.6, { expr: 'serio' }); teo.rotation.y = Math.PI * 1.15; teo.estado = { expr: 'triste', treme: true }; },
  });

  // ===================== CENA 17 — A escolha =====================
  const escolha = (brilho = 0) => { julgamento(); por(bia, 'salao', 3.35, -2.05, -0.2, { expr: 'triste', bracos: 'segura1' }); por(mon[0], 'salao', 2.8, -1.7, -0.4, { bracos: 'ombro', expr: 'serio' }); por(teo, 'salao', -0.5, 1.6, Math.PI * 1.15, { expr: 'serio', coroaBrilho: brilho }); };
  B('E ali eu tive que escolher.', {
    d: ['escolher'], cam: frente(teo, 1.9, 0.2), sons: [{ em: 'escolher', tipo: 'tique' }], ap: () => escolha(0.1), fx: () => vinheta(0.55),
  });
  B('Se eu ficasse quieto, a Bia perdia a magia dela. Pra sempre.', {
    d: ['sempre'], cam: cam('salao', [4.7, 1.15, -1.0], [3.35, 0.95, -2.4], [4.5, 1.1, -1.2]), sons: [{ em: 'Bia', tipo: 'tique' }, { em: 'magia', tipo: 'tique' }, { em: 'sempre', tipo: 'tique' }],
    ap: (lt, b) => { escolha(0.15); bia.position.z = -2.05 - 0.18 * suave(lt / b.dur); }, fx: () => vinheta(0.55),
  });
  B('Se eu me revelasse… quem perdia era eu. Tudo que eu escondi a vida inteira.', {
    d: ['eu', 'inteira'], cam: frente(teo, 1.6, -0.25), sons: [{ em: 'revelasse', tipo: 'tique' }, { em: 'Tudo', tipo: 'tique' }], ap: () => escolha(0.25), fx: () => vinheta(0.55),
  });
  // filme na cabeça: cortes rápidos de lembranças
  B('Passou um filme na minha cabeça. A ervilha no Medidor. A coroa de plástico. A pena, a mesa, o professor. O copo d’água.', {
    d: ['filme', 'ervilha', 'plástico', 'pena', 'copo'], sons: [{ em: 'ervilha', tipo: 'replay' }],
    cam: planos([
      [0, zoomRosto('salao', [-0.5, 1.22, 1.6], [0.2, 0.04, -1], 0.9)],
      [em('ervilha'), cam('salao', [1.05, 1.0, -1.25], [0.7, 0.9, -1.75])],
      [em('coroa'), cam('corredor', [0.9, 1.4, 1.3], [0.5, 1.4, -1])],
      [em('pena'), cam('sala', [0.5, 1.7, 4.0], [-0.6, 1.4, -1.2])],
      [em('copo'), cam('escada', [0.05, 4.05, -5.3], [1.0, 3.95, -4.2])],
    ]),
    ap: (lt, b) => {
      if (lt < quando(b, 'ervilha')) return escolha(0.35);
      if (lt < quando(b, 'coroa')) { S.medicao(); por(teo, 'salao', 0.85, -2.0, -0.6, { bracos: 'frente', expr: 'vergonha' }); teo.orbe(0.05); return; }
      if (lt < quando(b, 'pena')) { P.luz('corredor'); por(teo, 'corredor', 0.5, -1, -0.4, { bracos: 'cabeca', expr: 'feliz' }); por(kael, 'corredor', -0.6, -0.8, 0.6, { bracos: 'aponta', expr: 'deboche' }); return; }
      if (lt < quando(b, 'copo')) return voar(6, b, 1);
      P.portaFolha.position.x = -1.3; P.luzPorta.material.opacity = 0.8; patamar({ expr: 'vergonha', bracos: 'segura1' }); naMao(copo, teo, 0.02, 0.06);
    },
    fx: (lt, b) => (lt > quando(b, 'ervilha') ? memoria() : vinheta(0.5)),
  });
  B('Uma vida inteira sendo menos pra ninguém me notar.', {
    d: ['menos'], cam: (lt, b) => { const h = cabecaDe(teo); const a = teo.rotation.y; const d = mistura(2.2, 4.5, suave(lt / b.dur)); return { pos: [h.x + Math.sin(a) * d, h.y + 0.4 + d * 0.3, h.z + Math.cos(a) * d], alvo: [h.x, h.y - 0.3, h.z] }; }, ap: () => { escolha(0.35); teo.scale.setScalar(0.9); }, fx: () => vinheta(0.6),
  });
  B('E agora a única pessoa que me notou de verdade ia pagar por isso.', {
    d: ['verdade', 'pagar'], cam: frente(bia, 1.6, 0.35), sons: [{ em: 'pagar', tipo: 'coracao' }],
    ap: (lt) => { escolha(0.4); bia.position.z = -2.23; bia.estado = { expr: 'triste', bracos: 'segura1', olharLado: -0.3 }; }, fx: () => vinheta(0.6),
  });
  B('A minha coroa começou a brilhar. Eu tava nervoso.', {
    d: ['brilhar', 'nervoso'], cam: frente(teo, 1.5, 0, 0.35, 0.25), sons: [{ em: 'brilhar', tipo: 'subida' }],
    ap: (lt, b) => escolha(0.4 + 0.6 * lim(lt / b.dur)),
  });
  B('E pela primeira vez… eu deixei.', {
    d: ['deixei'], pausa: 0.6, cam: planos([[0, frente(teo, 1.2, 0.35, -0.4, -0.5)], [em('deixei'), zoomRosto('salao', [-0.5, 1.22, 1.6], [0.1, 0.04, -1], 0.8)]]), sons: [{ em: 'deixei', tipo: 'brilho' }],
    ap: (lt, b) => { escolha(1); teo.estado.bracos = 'segura'; teo.estado.treme = true; const k = lim((lt - quando(b, 'deixei')) / 0.6); teo.estado.expr = k > 0 ? 'serio' : 'fechados'; teo.orbe(0.08 + 0.12 * k); luzOrbe(teo, 6 + 12 * k); },
    fx: (lt, b) => flashOuro(0.3 * lim((lt - quando(b, 'deixei')) / 1)),
  });

  // ===================== CENA 18 — A revelação =====================
  const revel = (k) => { julgamento(); P.medidor.visible = true; por(bia, 'salao', 3.0, -1.9, 0.4, { expr: 'choque' }); kaelChefe(kael, 'salao', -1.6, -1.6, 0.6, { expr: 'choque', bracos: 'frente' }); por(diretor, 'salao', -2.8, -2.6, 0.7, { expr: 'choque' }); por(teo, 'salao', -0.3, 1.0, Math.PI * 1.05, { bracos: 'cima', expr: 'serio', coroaBrilho: 1 }); por(duda, 'salao', 0.8, 1.8, Math.PI, { expr: 'choque' }); orboG.visible = k > 0; orboG.position.set(L.salao - 0.3, 2.0 + 3.6 * k, 1.0 - 2.0 * k); orboG.scale.setScalar(0.3 + 4.2 * k); P.luzPoder.position.copy(orboG.position); P.luzPoder.intensity = 30 + 120 * k; P.luzPoder.distance = 40; };
  B('Eu soltei tudo. Sem segurar. Sem ervilha.', {
    d: ['tudo'], sons: [{ em: 'tudo', tipo: 'impacto' }, { em: 'tudo', tipo: 'subida' }],
    cam: (lt, b) => { const h = cabecaDe(teo); const a = teo.rotation.y; const d = mistura(2.4, 3.6, suave(lt / b.dur)); return { pos: [h.x + Math.sin(a) * d, h.y - 0.3, h.z + Math.cos(a) * d], alvo: [h.x, h.y + 0.9, h.z] }; },
    ap: (lt, b) => { const k = saida(lim((lt - quando(b, 'tudo')) / 2.5)); revel(k * 0.45); }, fx: (lt, b) => flashOuro(0.5 * lim(1 - Math.abs(lt - quando(b, 'tudo') - 0.2) / 0.5)),
  });
  B('Uma esfera do tamanho do salão.', {
    d: ['salão'], cam: cam('salao', [0, 2.2, 11], [0, 3.6, -4], [0, 2.4, 12.5]), sons: [{ em: 'esfera', tipo: 'impacto' }, { em: 'salão', tipo: 'ofuscar' }],
    ap: (lt, b) => revel(0.45 + 0.55 * saida(lim(lt / b.dur))), fx: (lt, b) => flashOuro(0.15 + 0.2 * lim(lt / b.dur)),
  });
  B('O anel do Kael rachou no mesmo segundo, e toda a magia que ele tinha roubado voltou pra quem era dono.', {
    d: ['rachou', 'dono'], sons: [{ em: 'rachou', tipo: 'vidro' }, { em: 'voltou', tipo: 'brilho' }],
    cam: planos([[0, cam('salao', [-1.62, 0.95, -1.05], [-1.62, 0.85, -1.5])], [em('toda'), cam('salao', [1.2, 1.7, 5.5], [-1, 1.0, -0.6])]]),
    ap: (lt, b) => { revel(1); const r = lt > quando(b, 'rachou'); kael.gema.material.color.set(r ? '#333333' : '#39FF6A'); kael.anel.rotation.z = r ? 0.4 : 0; if (lt > quando(b, 'toda')) { kael.anel.visible = kael.gema.visible = false; kael.orbe(0); [[-3.4, 0.4], [-2.6, 1.0], [-1.6, 1.4], [0.8, 1.5], [1.8, 1.2]].forEach((c, i) => alunos[i].estado = { expr: 'surpreso' }); fios([[-3.4, 1.0, 0.4], [-2.6, 1.0, 1.0], [-1.6, 1.0, 1.4], [0.8, 1.0, 1.5], [1.8, 1.0, 1.2]].map((v) => [L.salao + v[0], v[1], v[2]]), [L.salao - 1.6, 1.0, -1.6], lt, '#FFE27A', true); } else kael.orbe(0.3, '#B5F24A'); },
  });
  B('O Medidor tentou medir… e explodiu em purpurina.', {
    d: ['explodiu', 'purpurina'], sons: [{ em: 'explodiu', tipo: 'quebra' }, { em: 'purpurina', tipo: 'caixa' }],
    cam: cam('salao', [1.6, 1.6, 1.6], [0, 1.7, -2.6]),
    ap: (lt, b) => { revel(1); const t0 = quando(b, 'explodiu'); P.cristal.scale.set(0.8, 2.0, 0.8).multiplyScalar(lt < t0 ? 1 + Math.sin(lt * 40) * 0.05 * lim(lt / t0) : 0); P.brilhoMedidor.scale.setScalar(lt < t0 ? 2.5 + 4 * lim(lt / t0) : 0); P.purpurina.visible = lt > t0; const f = lt - t0; P.purpurina.children.forEach((c) => { const u = c.userData; c.position.set(L.salao + Math.cos(u.a) * u.v * f * 0.6, 1.9 + u.u * f - 2.2 * f * f, -2.6 + Math.sin(u.a) * u.v * f * 0.6); c.position.y = Math.max(0.03, c.position.y); c.rotation.set(u.r + f * 5, f * 3, 0); }); },
  });
  B('O salão inteiro ficou dourado. E todo mundo finalmente viu quem era o Dourado.', {
    d: ['dourado', 'Dourado'], sons: [{ em: 'viu', tipo: 'sino' }],
    cam: planos([[0, cam('salao', [0, 3, 9], [0, 1.6, -2])], [em('viu'), zoomRosto('salao', [-1.6, 1.22, -1.6], [0.5, 0.05, 1], 0.8)], [em('Dourado', 0, 1), zoomRosto('salao', [-2.8, 1.22, -2.6], [0.6, 0.05, 1], 0.8)]]),
    ap: (lt, b) => { revel(1); P.cristal.scale.setScalar(0); P.brilhoMedidor.scale.setScalar(0); P.purpurina.visible = true; P.purpurina.children.forEach((c) => { const u = c.userData; c.position.set(L.salao + Math.cos(u.a) * u.v * 1.2, 0.03 + (u.u % 1) * 0.02 + (lt < 3 ? Math.max(0, 2.6 - lt) * (u.r / 6) : 0), -2.6 + Math.sin(u.a) * u.v * 1.2); }); alunos.slice(0, 5).forEach((a) => (a.estado = { expr: 'choque' })); diretor.bigode.position.y = -0.06 + Math.sin(lt * 50) * 0.008; },
    fx: (lt, b) => (lt > quando(b, 'viu') ? reacao(lt - quando(b, 'Dourado', 1) > 0 ? lt - quando(b, 'Dourado', 1) : lt - quando(b, 'viu')) : flashOuro(0.2)),
  });

  // ===================== CENA 19 — A Pedra =====================
  const salaoDourado = () => { julgamento(); P.pedra.scale.set(1, 0.82, 1); P.medidor.visible = false; P.purpurina.visible = true; P.purpurina.children.forEach((c) => { const u = c.userData; c.position.set(L.salao + Math.cos(u.a) * u.v * 1.2, 0.03, -2.6 + Math.sin(u.a) * u.v * 1.2); }); kaelChefe(kael, 'salao', -1.6, -1.6, 0.6, { expr: 'choque' }); kael.anel.visible = kael.gema.visible = false; por(diretor, 'salao', -2.8, -2.6, 0.7, { expr: 'serio' }); };
  B('Aí o salão ficou em silêncio de novo. Regra é regra.', {
    d: ['silêncio', 'regra'], cam: cam('salao', [0, 2.4, 7], [0, 1.2, -2], [0, 2.1, 5.8]), sons: [{ em: 'Regra', tipo: 'tum' }],
    ap: () => { salaoDourado(); por(teo, 'salao', -0.3, 1.0, Math.PI, { expr: 'serio' }); por(bia, 'salao', 3.0, -1.9, 0.4, { expr: 'medo' }); },
  });
  B('Eu andei até a Pedra. Sozinho. Coloquei a Bia pra trás.', {
    d: ['Pedra', 'Sozinho'], cam: cam('salao', [0.2, 2.6, 5.4], [2.0, 0.9, -1.2], [0.6, 2.3, 4.4]), sons: [{ em: 'andei', tipo: 'coracao' }],
    ap: (lt, b) => { salaoDourado(); const k = suave(lim(lt / (quando(b, 'Coloquei') || 2))); por(teo, 'salao', mistura(-0.3, 2.85, k), mistura(1.0, -2.55, k), Math.PI * 0.85, { andar: k < 1 ? 1 : 0, expr: 'serio', bracos: lt > quando(b, 'Coloquei') ? 'ombro' : 'normal' }); por(bia, 'salao', lt > quando(b, 'Coloquei') ? 2.6 : 3.0, lt > quando(b, 'Coloquei') ? -1.2 : -1.9, 0.4, { expr: 'medo' }); },
  });
  B('Olhei pro Diretor. Ele olhou pra mim.', {
    d: ['Diretor', 'mim'], cam: planos([[0, frente(teo, 1.6, 0.2)], [em('Ele'), frente(diretor, 1.7, -0.2)]]),
    ap: () => { salaoDourado(); por(teo, 'salao', 3.4, -1.75, -1.4, { expr: 'serio' }); por(bia, 'salao', 2.6, -1.2, 0.4, { expr: 'medo' }); diretor.rotation.y = 1.4; },
  });
  B('E eu coloquei a mão na pedra. Ela começou a puxar minha luz.', {
    d: ['pedra', 'luz'], cam: cam('salao', [3.15, 1.15, 0.7], [3.15, 1.0, -2.55], [3.15, 1.12, 0.2]), sons: [{ em: 'pedra', tipo: 'gargalo' }],
    ap: (lt, b) => { salaoDourado(); por(teo, 'salao', 2.85, -2.55, Math.PI / 2, { bracos: 'segura1', expr: 'fechados', coroaBrilho: 0.6 }); const k = lim((lt - quando(b, 'puxar')) / 1.5); P.brilhoPedra.material.opacity = 0.6 + 0.3 * k; teo.orbe(0.12 * (1 - k)); const m = new THREE.Vector3(); teo.orbeObj.getWorldPosition(m); if (k > 0) fios([[m.x, m.y + 0.1, m.z]], [L.salao + 3.5, 1.05, -2.6], lt, '#FFD23F'); },
  });
  B('Meus dedos ficaram cinza.', {
    d: ['cinza'], cam: cam('salao', [3.15, 0.98, -1.05], [3.15, 0.85, -2.55], [3.15, 0.95, -1.3]), sons: [{ em: 'cinza', tipo: 'descarga' }],
    ap: (lt, b) => { salaoDourado(); por(teo, 'salao', 2.85, -2.55, Math.PI / 2, { bracos: 'segura1', expr: 'triste', coroaBrilho: 0.2 }); teo.tingir('#7E7E7E', 0.75 * lim(lt / b.dur)); },
    fx: () => vinheta(0.65),
  });
  B('E aí… o Diretor segurou meu pulso.', {
    d: ['pulso'], pausa: 0.4, cam: planos([[0, cam('salao', [4.9, 1.4, -0.3], [3.0, 1.0, -2.2])], [em('pulso'), frente(teo, 1.4, -0.9, 0.04, -0.03, true)]]), sons: [{ em: 'pulso', tipo: 'tum' }],
    ap: (lt, b) => { salaoDourado(); por(teo, 'salao', 2.85, -2.55, Math.PI / 2, { bracos: 'segura1', expr: lt > quando(b, 'pulso') ? 'surpreso' : 'triste' }); teo.tingir('#7E7E7E', 0.75); const k = lim((lt - quando(b, 'Diretor')) / 0.7); por(diretor, 'salao', mistura(0.8, 2.95, k), mistura(0.2, -1.78, k), mistura(1.2, Math.PI, k), { andar: k < 1 ? 1 : 0, bracos: 'aponta', expr: 'serio' }); },
    fx: (lt, b) => (lt > quando(b, 'pulso') ? reacao(lt - quando(b, 'pulso')) : vinheta(0.6)),
  });

  // ===================== CENA 20 — A virada =====================
  B('O Diretor tirou minha mão da pedra. E tirou o bigode do lugar, de tão nervoso.', {
    d: ['bigode'], cam: cam('salao', [3.8, 1.4, 0.6], [3.85, 1.15, -1.8]), sons: [{ em: 'tirou', tipo: 'coracao' }, { em: 'bigode', tipo: 'pop' }],
    ap: (lt, b) => { salaoDourado(); const k = lim((lt - quando(b, 'tirou')) / 0.5); por(teo, 'salao', 3.5, -1.7, 0.2, { bracos: k > 0 ? 'normal' : 'segura1', expr: 'surpreso' }); teo.tingir('#7E7E7E', 0.75 * (1 - lim((lt - quando(b, 'tirou')) / 1.5))); por(diretor, 'salao', 4.2, -1.7, -1.2, { bracos: k > 0.9 ? 'cabeca' : 'aponta', expr: 'medo', suor: true }); const kb = saida(lim((lt - quando(b, 'bigode')) / 0.4)); diretor.bigode.position.y = -0.06 - 0.09 * kb; diretor.bigode.rotation.z = 0.35 * kb; },
  });
  B('Aí ele contou. Que o aluno que quase derrubou a torre, anos atrás… era ele.', {
    d: ['torre', 'ele'], sons: [{ em: 'torre', tipo: 'rachando' }, { em: 'ele', tipo: 'impacto' }],
    cam: planos([[0, frente(diretor, 1.7, 0.2)], [em('torre'), cam('telhado', [1.6, 2.8, 4.4], [-1.6, 3.6, -9], [1.2, 3.0, 3.2])]]),
    ap: (lt, b) => { if (lt < quando(b, 'torre')) { salaoDourado(); por(diretor, 'salao', 4.2, -1.7, -0.4, { expr: 'triste' }); diretor.bigode.position.y = -0.15; diretor.bigode.rotation.z = 0.35; por(teo, 'salao', 3.5, -1.7, 0.6, { expr: 'surpreso' }); return; } S.telhadoNoite(); const k = lim((lt - quando(b, 'torre')) / 1); por(diretor, 'telhado', -1.4, -5, 0.4, { bracos: 'cima', expr: 'choque', treme: true, voa: true }, 2.2); diretor.scale.setScalar(0.85); diretor.orbe(0.5 + 0.5 * k); luzOrbe(diretor, 20); P.torre.rotation.z = Math.sin(lt * 30) * 0.01 + k * 0.05; },
    fx: (lt, b) => (lt > quando(b, 'torre') ? memoria() : ''),
  });
  B('Que ele criou a regra por medo de si mesmo.', {
    d: ['medo'], cam: zoomRosto('salao', [4.2, 1.22, -1.7], [-0.6, 0.04, 1], 0.85),
    ap: () => { salaoDourado(); por(diretor, 'salao', 4.2, -1.7, -0.4, { expr: 'triste' }); diretor.bigode.position.y = -0.15; diretor.bigode.rotation.z = 0.35; }, fx: () => vinheta(0.5),
  });
  B('E que eu tinha acabado de provar uma coisa que ele nunca conseguiu: que poder grande não é perigoso.', {
    d: ['grande', 'perigoso'], cam: cam('salao', [3.8, 1.4, 1.2], [3.85, 1.15, -1.7], [3.8, 1.35, 0.6]),
    ap: () => { salaoDourado(); por(diretor, 'salao', 4.2, -1.7, -0.9, { bracos: 'ombro', expr: 'feliz' }); diretor.bigode.position.y = -0.15; diretor.bigode.rotation.z = 0.35; por(teo, 'salao', 3.5, -1.7, 0.6, { expr: 'surpreso', coroaBrilho: 0.4 }); },
  });
  B('Perigoso é poder escondido, ou poder roubado.', {
    d: ['escondido', 'roubado'], cam: planos([[0, frente(teo, 1.7, 0.2)], [em('roubado'), frente(kael, 1.9, 0.2)]]), sons: [{ em: 'roubado', tipo: 'tum' }],
    ap: () => { salaoDourado(); por(teo, 'salao', 3.5, -1.7, 0.3, { expr: 'serio' }); kael.estado = { expr: 'vergonha', bracos: 'cobre' }; },
  });
  B('Ele quebrou a placa da regra ali mesmo.', {
    d: ['quebrou', 'placa'], cam: cam('salao', [2.6, 1.7, 0.9], [0.4, 1.7, -6.0]), sons: [{ em: 'quebrou', tipo: 'vidro' }, { em: 'placa', tipo: 'quebra' }],
    ap: (lt, b) => { salaoDourado(); por(diretor, 'salao', 0.9, -5.6, -0.3, { bracos: lt > quando(b, 'quebrou') ? 'empurra' : 'aponta', expr: 'bravo' }); diretor.bigode.position.y = -0.15; diretor.bigode.rotation.z = 0.35; const t0 = quando(b, 'quebrou') + 0.15; const f = Math.max(0, lt - t0); P.placaVelha.visible = f === 0; P.cacosPlaca.visible = f > 0; P.cacosPlaca.children.forEach((c) => { const u = c.userData; c.position.set(u.x * 0.6 + u.vx * f, u.y - 2.5 * f * f, 0.15 + f * 0.5); c.rotation.set(u.r * f, u.r + f * 4, f * 2); c.material.color.set(f > 0.6 ? '#FFF2A8' : '#FFE08A'); }); },
    fx: (lt, b) => flashOuro(0.35 * lim(1 - Math.abs(lt - quando(b, 'quebrou') - 0.2) / 0.3)),
  });

  // ===================== CENA 21 — A lição =====================
  B('O Kael ficou sem anel, sem faixa e com uma vassoura na mão, limpando purpurina por um mês.', {
    d: ['vassoura', 'mês'], cam: cam('salao', [-0.6, 1.4, 2.4], [-1.2, 0.8, 0], [-0.7, 1.3, 1.8]), sons: [{ em: 'vassoura', tipo: 'passagem' }, { em: 'mês', tipo: 'passagem' }],
    ap: (lt) => { P.luz('salao'); P.purpurina.visible = true; P.purpurina.children.forEach((c) => { const u = c.userData; c.position.set(L.salao - 1.2 + Math.cos(u.a) * u.v * 0.4, 0.03, Math.sin(u.a) * u.v * 0.3); }); por(kael, 'salao', -1.2, -0.2, 0.5, { bracos: 'varre', expr: 'bravo' }); naMao(vassoura, kael, 0, 0.06); vassoura.position.y -= 0.5; vassoura.rotation.set(0.3, 0, Math.sin(lt * 6) * 0.35); },
  });
  B('A Bia ganhou a magia de volta, com um laço dourado de lembrança.', {
    d: ['magia', 'dourado'], cam: planos([[0, cam('jardim', [-0.7, 1.4, 2.4], [-0.7, 1.15, -0.3])], [em('laço'), frente(bia, 1.45, -0.6, 0.15, 0.1)]]), sons: [{ em: 'laço', tipo: 'brilho' }],
    ap: (lt) => { P.luz('jardim'); por(bia, 'jardim', -0.7, -0.3, 0.2, { expr: 'alegria', bracos: 'frente' }); bia.orbe(0.14, '#FF6FB5'); corLaco.color.set('#FF7FC0'); brilhoLaco.material.opacity = 0.7 + Math.sin(lt * 4) * 0.15; },
  });
  B('O Duda virou meu treinador oficial de “ficar nervoso sem explodir nada”.', {
    d: ['treinador', 'explodir'], cam: cam('porao', [0, 1.5, 3.2], [0, 1.0, -0.8], [0, 1.35, 2.5]), sons: [{ em: 'treinador', tipo: 'plim' }],
    ap: (lt) => { P.luz('porao'); por(teo, 'porao', 0.5, -1.0, -0.3, { bracos: 'frente', expr: 'concentrado', coroaBrilho: 0.3 }); teo.orbe(0.18); luzOrbe(teo, 6); por(duda, 'porao', -0.7, -0.6, 0.6, { bracos: 'segura1', expr: 'serio' }); naMao(prancheta, duda, 0.05, 0.08); prancheta.rotation.set(-0.6, 0.5, 0); P.risquinhos.material.map = P.risquinhosTex[10]; },
  });
  B('E a regra nova, escrita na porta no lugar da antiga, ficou assim:', {
    d: ['nova'], cam: cam('salao', [0, 2.4, 2.5], [0, 2.6, -6.7], [0, 2.6, -2.5]), sons: [{ em: 'nova', tipo: 'brilho' }],
    ap: () => { P.luz('salao'); P.placaVelha.visible = false; P.placaNova.visible = true; },
  });
  B('“Aqui ninguém precisa ser menor pra caber.”', {
    d: ['menor', 'caber'], cam: cam('salao', [0, 2.62, -4.2], [0, 2.6, -6.7], [0, 2.62, -4.7]), sons: [{ em: 'caber', tipo: 'sino' }],
    ap: () => { P.luz('salao'); P.placaVelha.visible = false; P.placaNova.visible = true; },
  });
  B('Eu aprendi que esconder quem você é não te protege. Não protege ninguém.', {
    d: ['esconder', 'ninguém'], cam: cam('jardim', [0, 1.5, 4.4], [0, 1.0, -0.6], [0, 1.35, 3.4]),
    ap: (lt) => { P.luz('jardim'); por(teo, 'jardim', 0, -0.4, 0, { expr: 'feliz', coroaBrilho: 0.3 }); por(bia, 'jardim', -1.0, -0.2, 0.4, { expr: 'feliz' }); corLaco.color.set('#FF7FC0'); brilhoLaco.material.opacity = 0.6; por(duda, 'jardim', 1.0, -0.2, -0.4, { expr: 'feliz' }); },
  });
  B('Só faz o mundo te conhecer pela metade. E eu cansei de ser metade.', {
    d: ['metade'], cam: cam('jardim', [0, 1.4, 3.0], [0, 1.1, -0.4], [0, 1.25, 2.2]), sons: [{ em: 'cansei', tipo: 'brilho' }],
    ap: (lt, b) => { P.luz('jardim'); const r = lt > quando(b, 'cansei'); por(teo, 'jardim', 0, -0.4, 0, { expr: r ? 'alegria' : 'feliz', bracos: r ? 'cima' : 'normal', coroaBrilho: 0.6, pulo: r }); if (r) { teo.orbe(0.3); luzOrbe(teo, 12); } por(bia, 'jardim', -1.0, -0.2, 0.4, { expr: 'alegria', pulo: r, bracos: r ? 'aplaude' : 'normal' }); brilhoLaco.material.opacity = 0.6; por(duda, 'jardim', 1.0, -0.2, -0.4, { expr: 'alegria', pulo: r, bracos: r ? 'cima' : 'normal' }); },
  });

  // ===================== CENA 22 — Gancho pro próximo =====================
  const noite = (e = {}) => { S.telhadoNoite(); por(teo, 'telhado', 0.6, 0.6, Math.PI, { sentado: true, ...e }); teo.position.y = 0.02; };
  B('Mas naquela noite, do telhado, eu vi uma coisa.', {
    d: ['coisa'], cam: cam('telhado', [2.2, 1.6, 4.0], [-1, 3, -20], [1.8, 1.4, 3.2]), sons: [{ em: 'noite', tipo: 'vento' }],
    ap: (lt) => noite({ olharLado: Math.sin(lt * 0.8) * 0.2 }),
  });
  B('Lá longe, na torre proibida da academia… acendeu uma luz.', {
    d: ['proibida', 'luz'], cam: cam('telhado', [1.6, 1.5, 3.4], [14, 17, -46], [1.2, 1.5, 1.8]), sons: [{ em: 'acendeu', tipo: 'plim' }],
    ap: (lt, b) => { noite({ olharCima: -0.2, olharLado: -0.2 }); P.luzPrata.material.opacity = 0.9 * lim((lt - quando(b, 'acendeu')) / 0.5); },
  });
  B('Não era dourada. Era prateada.', {
    d: ['prateada'], cam: cam('telhado', [14, 20.2, -36], [14, 19.8, -43.5], [14, 20.0, -38]), sons: [{ em: 'prateada', tipo: 'brilho' }],
    ap: () => { noite(); P.luzPrata.material.opacity = 0.9; },
  });
  B('E em cima dela… tinha uma segunda coroa.', {
    d: ['coroa'], pausa: 0.3, cam: cam('telhado', [14, 20.4, -40.6], [14, 20.1, -42.9], [14, 20.3, -41.3]), sons: [{ em: 'coroa', tipo: 'tum' }],
    ap: () => { noite(); P.luzPrata.material.opacity = 0.5; por(prata, 'telhado', 14, -42.9, 0, { expr: 'serio' }, 19.0); prata.tingir('#3A4466', 0.55); },
    fx: () => vinheta(0.6),
  });
  B('Eu não era o único.', {
    d: ['único'], cam: zoomRosto('telhado', [0.6, 1.17, 0.6], [0, 0.04, -1], 0.85), sons: [{ em: 'único', tipo: 'tum' }],
    ap: () => noite({ expr: 'choque' }), fx: (lt) => reacao(lt),
  });
  B('Eu pisquei. Ela piscou.', {
    d: ['pisquei', 'piscou'], cam: planos([[0, frente(teo, 1.5, -0.15)], [em('Ela'), cam('telhado', [14, 20.35, -40.9], [14, 20.1, -42.9])]]), sons: [{ em: 'pisquei', tipo: 'tique' }, { em: 'piscou', tipo: 'tique' }],
    ap: (lt, b) => { noite({ expr: Math.abs(lt - quando(b, 'pisquei') - 0.15) < 0.12 ? 'fechados' : 'surpreso' }); P.luzPrata.material.opacity = 0.5; por(prata, 'telhado', 14, -42.9, 0, { expr: Math.abs(lt - quando(b, 'piscou') - 0.15) < 0.12 ? 'fechados' : 'serio' }, 19.0); prata.tingir('#3A4466', 0.55); },
  });
  B('Eu acenei, meio sem jeito. E a luz prateada… acenou de volta.', {
    d: ['acenei', 'volta'], cam: planos([[0, frente(teo, 1.9, 0.3, 0.1, -0.2)], [em('luz'), cam('telhado', [14, 20.3, -40.2], [14, 19.95, -42.9])]]), sons: [{ em: 'volta', tipo: 'plim' }],
    ap: (lt, b) => { noite({ expr: 'vergonha', bracos: 'aceno' }); P.luzPrata.material.opacity = 0.5; por(prata, 'telhado', 14, -42.9, 0, { expr: 'feliz', bracos: lt > quando(b, 'acenou') ? 'aceno' : 'normal' }, 19.0); prata.tingir('#3A4466', 0.55); },
  });
  B('Aí ela apagou. A torre ficou escura de novo.', {
    d: ['apagou', 'escura'], cam: cam('telhado', [1.6, 1.5, 3.4], [14, 17, -46], [1.4, 1.5, 2.6]), sons: [{ em: 'apagou', tipo: 'tum' }],
    ap: (lt, b) => { noite({ olharCima: -0.2, olharLado: -0.2, expr: 'surpreso' }); P.luzPrata.material.opacity = 0.9 * (1 - lim((lt - quando(b, 'apagou')) / 0.2)); },
  });
  B('E eu entendi que a minha história com a coroa tava só começando.', {
    d: ['coroa', 'começando'], cam: frente(teo, 1.7, 0.2),
    ap: (lt) => noite({ expr: 'serio', coroaBrilho: 0.3 + 0.2 * Math.sin(lt * 3) }),
  });
  B('E ela tava olhando pra mim.', {
    d: ['mim'], pausa: 0.8, cam: zoomRosto('telhado', [0.6, 1.17, 0.6], [0, 0.04, -1], 0.62), sons: [{ em: 'olhando', tipo: 'brilho' }, { em: 'mim', tipo: 'tum', depois: 0.4 }],
    ap: () => noite({ expr: 'choque', suor: true, coroaBrilho: 0.8 }),
    fx: (lt, b) => reacao(lt) + (lt > quando(b, 'mim') + 0.4 ? preto(1) : ''),
  });

  const parte = blocos.slice(de, ate);
  return {
    blocos: parte,
    inicial() { pend = null; },
    sempre(t) {
      limpa(); P.luzPoder.color.set('#FFD23F'); P.luzPoder.distance = 10; P.luzQuente.color.set('#FFD3A0');
      if (pend) pend[0](pend[1], pend[2]);
      TODOS.forEach((p) => p.visible && p.animar(t));
      if (orboG.visible) orboG.pulsar(t);
      P.chamaNucleo.visible = P.chama.visible;
    },
  };
}

export function criar(ctx) { return criarAcademia(ctx); }
