// Stickman "bolinha" 3D fofo: cabeça redonda grande, corpo e membros brancos lisos com contorno preto,
// rosto desenhado (olhos de bolinha, boca de linha — SEMPRE FECHADA), expressões exageradas.
// Acessórios só para diferenciar: coroa dourada (Téo), laço rosa, boné verde, uniforme azul-marinho
// com gravata, bigode, faixa de monitor, anel.
//
//   const p = criarStick({ coroa, laco, bone, uniforme, gravata, bigode, faixa, anel, oculos })
//   p.estado = { bracos, expr, andar, voa, sentado, olharLado, inclina, suor, pulo }
//   p.animar(t)  // olha para +z; pés em y = 0; altura ~1,42 m
//   p.orbe(tamanho, cor) // esfera de poder na mão direita (0 = some)
import * as THREE from 'three';
import { M, contornar } from './personagem-flat.js';

const B = (cor) => new THREE.MeshBasicMaterial({ color: cor });
function malha(geo, mat, pos = [0, 0, 0], esc = [1, 1, 1], rot = [0, 0, 0], contorno = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...esc); m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true; return contorno ? contornar(m, 0.02) : m;
}
const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 16);
const esf = (r) => new THREE.SphereGeometry(r, 32, 22);

// textura de brilho (para orbes e luzes)
let _brilho = null;
export function texBrilho() {
  if (_brilho) return _brilho;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _brilho = new THREE.CanvasTexture(c); return _brilho;
}
/** Esfera de poder brilhante (núcleo + halo aditivo). */
export function criarOrbe(cor = '#FFD23F') {
  const g = new THREE.Group();
  const nucleo = new THREE.Mesh(esf(0.5), new THREE.MeshBasicMaterial({ color: '#FFF6C8' })); g.add(nucleo);
  const casca = new THREE.Mesh(esf(0.62), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.55, depthWrite: false })); g.add(casca);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho(), color: cor, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(3.2); g.add(halo);
  g.cor = (c) => { casca.material.color.set(c); halo.material.color.set(c); };
  g.pulsar = (t) => { const k = 1 + Math.sin(t * 7) * 0.05; casca.scale.setScalar(k); halo.scale.setScalar(3.2 * (1 + Math.sin(t * 5) * 0.08)); };
  return g;
}

// ---------- rosto (decal) ----------
function texturaRosto(expr) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const P = '#111111'; g.lineCap = 'round'; g.lineJoin = 'round';
  const olho = (x, y, r) => { g.fillStyle = P; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, 7); g.fill(); };
  const linha = (pts, w = 7) => { g.strokeStyle = P; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.stroke(); };
  const curva = (x0, y0, cx, cy, x1, y1, w = 7) => { g.strokeStyle = P; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
  const sob = (ang, dy = 0) => [-1, 1].forEach((s) => { const x = 128 + s * 42, y = 92 + dy; linha([[x - 16, y + s * ang], [x + 16, y - s * ang]], 7); });
  const bochecha = (a = 0.35) => { g.fillStyle = `rgba(255,120,150,${a})`; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(128 + s * 66, 158, 20, 11, 0, 0, 7); g.fill(); }); };
  const L = 128 - 40, R = 128 + 40, Y = 122;
  switch (expr) {
    case 'feliz': olho(L, Y, 13); olho(R, Y, 13); curva(104, 166, 128, 186, 152, 166); bochecha(0.25); break;
    case 'alegria': curva(L - 14, Y + 4, L, Y - 14, L + 14, Y + 4, 8); curva(R - 14, Y + 4, R, Y - 14, R + 14, Y + 4, 8); curva(96, 162, 128, 198, 160, 162, 8); bochecha(0.45); break;
    case 'surpreso': olho(L, Y, 18); olho(R, Y, 18); sob(-4, -10); linha([[118, 176], [138, 176]]); break;
    case 'choque': [L, R].forEach((x) => { g.fillStyle = '#fff'; g.strokeStyle = P; g.lineWidth = 6; g.beginPath(); g.arc(x, Y - 4, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = P; g.beginPath(); g.arc(x, Y - 4, 6, 0, 7); g.fill(); }); sob(-6, -22); linha([[110, 180], [118, 174], [126, 180], [134, 174], [142, 180]], 6); break;
    case 'medo': olho(L, Y, 14); olho(R, Y, 14); sob(-8, -4); linha([[106, 176], [116, 170], [126, 176], [136, 170], [146, 176]], 6); break;
    case 'bravo': olho(L, Y + 4, 13); olho(R, Y + 4, 13); sob(9, 8); curva(108, 178, 128, 166, 148, 178); break;
    case 'triste': olho(L, Y + 4, 12); olho(R, Y + 4, 12); sob(-7, 6); curva(108, 180, 128, 168, 148, 180); break;
    case 'vergonha': olho(L + 8, Y + 4, 12); olho(R + 8, Y + 4, 12); bochecha(0.6); linha([[112, 174], [120, 170], [128, 174], [136, 170], [144, 174]], 6); break;
    case 'serio': olho(L, Y + 2, 12); olho(R, Y + 2, 12); sob(4, 6); linha([[110, 172], [146, 172]]); break;
    case 'fechados': curva(L - 14, Y, L, Y + 10, L + 14, Y, 7); curva(R - 14, Y, R, Y + 10, R + 14, Y, 7); curva(110, 168, 128, 178, 146, 168); break;
    case 'deboche': olho(L, Y + 4, 12); olho(R, Y + 2, 12); linha([[L - 16, 96], [L + 16, 100]]); linha([[R - 16, 92], [R + 16, 86]]); curva(112, 172, 136, 172, 150, 160); break;
    case 'concentrado': olho(L, Y + 4, 11); olho(R, Y + 4, 11); sob(7, 10); linha([[114, 174], [142, 174]], 8); break;
    default: olho(L, Y, 13); olho(R, Y, 13); linha([[112, 172], [144, 172]]);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const cacheRosto = new Map();
const rostoDe = (e) => { if (!cacheRosto.has(e)) cacheRosto.set(e, texturaRosto(e)); return cacheRosto.get(e); };

const OURO = '#FFC83D';
export function criarStick(o = {}) {
  const p = new THREE.Group();
  const corpo = new THREE.Group(); p.add(corpo);
  const BR = M(o.cor || '#FFFFFF');
  let roupa = o.uniforme ? M(o.uniforme) : BR;
  if (o.pijama) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = o.pijama; g.fillRect(0, 0, 128, 128); g.fillStyle = '#FFE066'; g.font = '28px serif';
    [[14, 30], [70, 22], [40, 70], [100, 64], [20, 112], [80, 110]].forEach(([x, y]) => g.fillText('★', x, y));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    roupa = new THREE.MeshToonMaterial({ map: t, gradientMap: BR.gradientMap });
  }

  const pernas = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.07, 0.42, 0); corpo.add(g);
    g.add(malha(cap(0.045, 0.28), o.uniforme ? M('#1B2340') : BR, [0, -0.19, 0]));
    g.add(malha(esf(0.07), BR, [0, -0.39, 0.035], [0.95, 0.55, 1.35]));
    return g;
  });
  const tronco = new THREE.Group(); tronco.position.y = 0.42; corpo.add(tronco);
  tronco.add(malha(cap(0.115, 0.26), roupa, [0, 0.22, 0], [1, 1, 0.85]));
  if (o.gravata) {
    tronco.add(malha(new THREE.BoxGeometry(0.06, 0.03, 0.03), M('#F2F2F2'), [0, 0.44, 0.09]));
    tronco.add(malha(new THREE.ConeGeometry(0.035, 0.2, 4), M(o.gravata), [0, 0.33, 0.1], [1, 1, 0.4], [Math.PI, Math.PI / 4, 0]));
  }
  const faixa = malha(new THREE.BoxGeometry(0.05, 0.42, 0.22), M(OURO), [0, 0.24, 0], [1, 1, 1], [0, 0, 0.75]); faixa.visible = !!o.faixa; tronco.add(faixa);
  const medalha = malha(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 20), M(OURO), [0.04, 0.34, 0.1], [1, 1, 1], [Math.PI / 2, 0, 0]); medalha.visible = !!o.faixa; tronco.add(medalha);

  const bracos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.125, 0.8, 0); corpo.add(g);
    g.add(malha(cap(0.04, 0.27), roupa, [0, -0.17, 0]));
    g.add(malha(esf(0.055), BR, [0, -0.37, 0]));
    return g;
  });
  // anel (verde) na mão direita
  const anel = malha(new THREE.TorusGeometry(0.035, 0.012, 8, 20), M(OURO), [0, -0.37, 0.04], [1, 1, 1], [0, 0, 0], false);
  const gema = new THREE.Mesh(esf(0.022), new THREE.MeshBasicMaterial({ color: '#39FF6A' })); gema.position.set(0, -0.37, 0.085);
  anel.visible = gema.visible = !!o.anel; bracos[0].add(anel, gema);

  // cabeça
  const cabeca = new THREE.Group(); cabeca.position.y = 1.13; corpo.add(cabeca);
  const R = 0.3;
  cabeca.add(malha(esf(R), BR));
  const rostoMat = new THREE.MeshBasicMaterial({ map: rostoDe('neutro'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const rosto = new THREE.Mesh(new THREE.SphereGeometry(R * 1.008, 40, 24, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.85, 1.7), rostoMat); cabeca.add(rosto);
  if (o.coroa) {
    const c = new THREE.Group(); c.position.set(0.03, R * 0.86, 0); c.rotation.z = -0.12; cabeca.add(c);
    const ouro = M(OURO); ouro.emissive = new THREE.Color('#6B4A00');
    const OU = o.coroaCor || OURO; const ouro2 = new THREE.MeshToonMaterial({ color: OU, emissive: o.coroaCor ? '#555' : '#6B4A00' });
    c.add(malha(new THREE.CylinderGeometry(0.13, 0.12, 0.07, 28, 1, true), new THREE.MeshToonMaterial({ color: OU, side: THREE.DoubleSide, emissive: o.coroaCor ? '#444' : '#5A3E00' }), [0, 0.02, 0]));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; c.add(malha(new THREE.ConeGeometry(0.035, 0.1, 4), ouro2, [Math.sin(a) * 0.125, 0.1, Math.cos(a) * 0.125])); c.add(malha(esf(0.018), M('#E8344A'), [Math.sin(a) * 0.13, 0.025, Math.cos(a) * 0.13], [1, 1, 1], [0, 0, 0], false)); }
    p.coroa = c;
    const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho(), color: '#FFD23F', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); brilho.scale.setScalar(0.7); brilho.position.y = 0.06; c.add(brilho); p.brilhoCoroa = brilho;
  }
  if (o.laco) {
    const l = new THREE.Group(); l.position.set(0.17, R * 0.82, 0.04); l.rotation.z = -0.5; cabeca.add(l);
    const m = M(o.laco); [-1, 1].forEach((s) => l.add(malha(new THREE.ConeGeometry(0.07, 0.13, 16), m, [s * 0.07, 0, 0], [1, 1, 0.55], [0, 0, s * Math.PI / 2])));
    l.add(malha(esf(0.035), m)); p.laco = l;
  }
  if (o.bone) {
    const m = M(o.bone);
    cabeca.add(malha(new THREE.SphereGeometry(R * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.3), m, [0, 0.04, 0]));
    cabeca.add(malha(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), m, [0, 0.13, 0.2], [1, 1, 1.1], [0.15, 0, 0]));
  }
  if (o.bigode) {
    const g = new THREE.Group(); g.position.set(0, -0.06, R * 0.96); cabeca.add(g);
    [-1, 1].forEach((s) => g.add(malha(esf(0.06), M('#1A1A1A'), [s * 0.055, 0, 0], [1.3, 0.55, 0.5], [0, 0, s * -0.25])));
    p.bigode = g;
    if (o.papelote) [-1, 1].forEach((s) => g.add(malha(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 12), M('#FFFFFF'), [s * 0.13, 0.0, 0], [1, 1, 1], [0, 0, Math.PI / 2])));
  }
  if (o.oculos) {
    const m = M('#1A1A1A'); [-1, 1].forEach((s) => cabeca.add(malha(new THREE.TorusGeometry(0.05, 0.01, 8, 24), m, [s * 0.095, 0.01, R * 0.93], [1, 1, 1], [0, s * 0.3, 0], false)));
  }
  // gota de suor
  const gota = new THREE.Mesh(esf(0.04), new THREE.MeshToonMaterial({ color: '#8FD3FF' })); gota.scale.set(0.8, 1.2, 0.6); gota.position.set(-0.24, 0.16, 0.18); contornar(gota, 0.008); cabeca.add(gota);
  // orbe de poder na mão direita
  const orbe = criarOrbe(o.corPoder || '#FFD23F'); orbe.visible = false; p.add(orbe);
  let tamOrbe = 0;
  p.orbe = (tam, cor) => { tamOrbe = tam; orbe.visible = tam > 0; if (cor) orbe.cor(cor); };
  p.orbeObj = orbe; p.tamOrbe = () => tamOrbe;

  p.estado = { bracos: 'normal', expr: 'neutro', andar: 0 };
  Object.assign(p, { cabeca, bracos, pernas, tronco, corpo, faixa, medalha, anel, gema, rosto });
  // opacidade própria (some/fica cinza) sem afetar os outros
  let proprios = false;
  p.opacidade = (v) => { if (!proprios) { p.traverse((m) => { if (m.isMesh && m !== rosto) { m.material = m.material.clone(); m.material.transparent = true; } }); proprios = true; } p.traverse((m) => { if (m.isMesh && m !== rosto) { m.material.opacity = v; m.material.depthWrite = v > 0.95; } }); };

  const brancos = []; p.traverse((m) => { if (m.isMesh && m.material === BR) brancos.push(m); });
  let tintMat = null;
  /** Tinge o corpo branco (k 0..1) para uma cor (ex.: cinza da Pedra, dourado do espirro). */
  p.tingir = (cor, k) => {
    if (!tintMat) { tintMat = BR.clone(); brancos.forEach((m) => (m.material = tintMat)); }
    tintMat.color.set('#FFFFFF').lerp(new THREE.Color(cor), k);
  };
  const braco = (b, x, fora, s) => b.rotation.set(x, 0, s * fora);
  p.animar = (t) => {
    const e = p.estado;
    const vel = e.correr ? 14 : 8;
    const passo = Math.sin(t * vel) * (e.correr ? 0.9 : 0.55) * (e.andar || 0);
    pernas[0].rotation.set(passo, 0, 0); pernas[1].rotation.set(-passo, 0, 0);
    corpo.position.y = Math.abs(Math.sin(t * vel)) * 0.035 * (e.andar || 0) + (e.voa ? 0.25 + Math.sin(t * 2.4) * 0.05 : 0) + (e.pulo ? Math.abs(Math.sin(t * 9)) * 0.12 : 0);
    if (e.voa) { pernas[0].rotation.x = 0.25; pernas[1].rotation.x = -0.1; }
    if (e.sentado) { pernas[0].rotation.x = -1.5; pernas[1].rotation.x = -1.5; }
    const [d, es] = bracos; // d = direito (x negativo), es = esquerdo
    braco(d, -passo * 0.8, 0.12, -1); braco(es, passo * 0.8, 0.12, 1);
    const tremor = e.treme ? Math.sin(t * 60) * 0.03 : 0;
    switch (e.bracos) {
      case 'aceno': braco(d, 0, 2.6 + Math.sin(t * 10) * 0.35, -1); break;
      case 'cima': braco(d, 0, 2.75, -1); braco(es, 0, 2.75, 1); break;
      case 'aponta': braco(d, -1.5, 0.1, -1); break;
      case 'cabeca': braco(d, -0.35, 2.55, -1); break; // mão na cabeça (sem graça)
      case 'cabeca2': braco(d, -0.35, 2.55, -1); braco(es, -0.35, 2.55, 1); break;
      case 'frente': braco(d, -1.15, 0.18, -1); break; // segura o orbe
      case 'frenteCabeca': braco(d, -1.15, 0.25, -1); braco(es, -0.35, 2.55, 1); break; // pose da capa
      case 'segura': braco(d, -1.15, 0.3 + tremor, -1); braco(es, -1.15, 0.3 + tremor, 1); break;
      case 'cruzados': braco(d, -1.25, -0.75, -1); braco(es, -1.15, -0.75, 1); break;
      case 'abre': braco(d, -0.2, 0.95, -1); braco(es, -0.2, 0.95, 1); break;
      case 'punho': braco(d, -2.5 + Math.abs(Math.sin(t * 6)) * 0.3, 0.1, -1); break;
      case 'cobre': braco(d, -0.6, 2.5, -1); braco(es, -0.6, 2.5, 1); break;
      case 'empurra': braco(d, -1.55 + tremor, 0.35, -1); braco(es, -1.55 + tremor, 0.35, 1); break;
      case 'ombro': braco(d, -1.0, -0.35, -1); break; // mão no ombro de alguém ao lado
      case 'boca': braco(d, -2.3, -0.45, -1); braco(es, -2.3, -0.45, 1); break; // mãos na frente da boca (segura espirro)
      case 'aplaude': braco(d, -1.2, -0.25 - Math.abs(Math.sin(t * 14)) * 0.35, -1); braco(es, -1.2, -0.25 - Math.abs(Math.sin(t * 14)) * 0.35, 1); break;
      case 'joinha': braco(d, -1.7, 0.15, -1); break;
      case 'segura1': braco(d, -0.9, 0.05, -1); break;
      case 'varre': braco(d, -0.9 + Math.sin(t * 6) * 0.35, -0.3, -1); braco(es, -0.8 + Math.sin(t * 6) * 0.35, -0.3, 1); break;
    }
    rostoMat.map = rostoDe(e.expr || 'neutro');
    cabeca.rotation.set(e.olharCima || 0, e.olharLado || 0, e.inclina || 0);
    gota.visible = !!e.suor; if (e.suor) gota.position.y = 0.16 - ((t * 0.3) % 0.08);
    if (p.brilhoCoroa) p.brilhoCoroa.material.opacity = e.coroaBrilho || 0;
    // orbe na mão direita (ou acima das mãos com 'cima'/'empurra')
    if (orbe.visible) {
      const mao = new THREE.Vector3(0, -0.37, 0); d.updateMatrixWorld(true); corpo.updateMatrixWorld(true);
      const w = d.localToWorld(mao.clone()); p.worldToLocal(w);
      const r = tamOrbe * 0.5;
      if (e.bracos === 'cima') w.set(0, 1.9 + r, 0); else if (e.bracos === 'empurra') w.set(0, 0.85, 0.45 + r); else w.z += r * 0.9, w.y += r * 0.2;
      orbe.position.copy(w); orbe.scale.setScalar(tamOrbe); orbe.pulsar(t);
    }
  };
  p.animar(0);
  return p;
}
