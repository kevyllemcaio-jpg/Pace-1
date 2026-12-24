// Roupas de luta para o stickman bolinha (personagem-stick.js), usadas no vídeo "luta-teo-kael".
//   vestirPreto(p)  -> Téo: camiseta preta justa, calça branca larga, faixa preta, "bicho" roxo enrolado nos ombros e lâmina escura
//   vestirRosa(p)   -> Kael: sem camisa com listras azuis, colete rosa aberto, cabelo rosa espetado, calça branca larga e faixa verde-água
// Mantém a coroa do Téo (marca do personagem).
import * as THREE from 'three';
import { M, contornar } from './personagem-flat.js';

const GRAD = () => M('#FFFFFF').gradientMap;
function malha(geo, mat, pos = [0, 0, 0], esc = [1, 1, 1], rot = [0, 0, 0], esp = 0.018) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...esc); m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = false; return contornar(m, esp);
}
function texCanvas(w, h, f) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// calça larga em duas partes (coxa + canela), com joelho articulado
const V2 = (a) => a.map(([r, y]) => new THREE.Vector2(r, y));
const GEO_COXA = new THREE.LatheGeometry(V2([[0.001, -0.215], [0.08, -0.21], [0.09, -0.12], [0.082, -0.05], [0.072, 0.02], [0.001, 0.03]]), 20);
const GEO_CANELA = new THREE.LatheGeometry(V2([[0.001, -0.18], [0.05, -0.185], [0.062, -0.15], [0.086, -0.09], [0.088, -0.02], [0.082, 0.01], [0.001, 0.02]]), 20);
const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 14);
const esf = (r) => new THREE.SphereGeometry(r, 18, 12);
/** Cotovelos: troca o braço inteiriço por braço + antebraço (p.antebracos[i], rotation.x negativo = dobra). */
function articularBracos(p) {
  p.antebracos = p.bracos.map((b) => {
    const mat = b.children[0].material, maoMat = b.children[1].material;
    b.children[0].visible = false; b.children[1].visible = false;
    if (p.anel) p.anel.visible = p.gema.visible = false;
    b.add(malha(cap(0.041, 0.11), mat, [0, -0.09, 0]));
    const a = new THREE.Group(); a.position.y = -0.185; b.add(a);
    a.add(malha(esf(0.04), mat));
    a.add(malha(cap(0.038, 0.11), mat, [0, -0.085, 0]));
    a.add(malha(esf(0.056), maoMat, [0, -0.19, 0]));
    return a;
  });
}
function calcaLarga(p, cor, corTornozelo) {
  const mat = new THREE.MeshToonMaterial({ color: cor, gradientMap: GRAD() });
  p.canelas = []; p.pes = [];
  p.pernas.forEach((g) => {
    const peMat = g.children[1].material;
    g.children[0].visible = false; g.children[1].visible = false; // perna fina e pé originais
    g.add(malha(GEO_COXA, mat, [0, 0, 0], [1, 1, 1.05]));
    const c = new THREE.Group(); c.position.y = -0.2; g.add(c);
    c.add(malha(esf(0.086), mat, [0, 0, 0], [1, 0.8, 1.05], [0, 0, 0], 0.01));
    c.add(malha(GEO_CANELA, mat, [0, 0, 0], [1, 1, 1.05]));
    c.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), M(corTornozelo), [0, -0.16, 0], [1, 1, 1], [0, 0, 0], 0.008));
    const pe = malha(new THREE.SphereGeometry(0.07, 20, 14), peMat, [0, -0.195, 0.035], [0.95, 0.55, 1.35]); c.add(pe);
    p.canelas.push(c); p.pes.push(pe);
  });
  // quadril (cós da calça)
  p.tronco.add(malha(new THREE.CylinderGeometry(0.128, 0.14, 0.12, 22), mat, [0, -0.01, 0], [1, 1, 0.86]));
}
function mangas(p, cor, comp = 0.13, raio = 0.056) {
  p.bracos.forEach((b) => b.add(malha(new THREE.CylinderGeometry(raio, raio * 1.06, comp, 14), M(cor), [0, -0.02 - comp / 2, 0])));
}

/** Lâmina escura serrilhada presa na mão direita (aponta para frente quando o braço está abaixado). */
function lamina() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.03); s.lineTo(0.72, -0.05); s.lineTo(0.78, -0.02); s.lineTo(0.95, 0.06);
  s.lineTo(0.82, 0.07); s.lineTo(0.74, 0.12); s.lineTo(0.62, 0.1); s.lineTo(0.5, 0.15); s.lineTo(0.38, 0.11); s.lineTo(0.24, 0.13); s.lineTo(0.1, 0.07); s.lineTo(0, 0.04);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
  geo.translate(0.12, 0, -0.009);
  const g = new THREE.Group();
  const lam = malha(geo, new THREE.MeshToonMaterial({ color: '#34343F', gradientMap: GRAD() }), [0, 0, 0], [1, 1, 1], [0, 0, 0], 0.012);
  g.add(lam);
  // fio claro
  const fio = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.012, 0.03), new THREE.MeshBasicMaterial({ color: '#B9BCD0' }));
  fio.position.set(0.52, -0.04, 0); fio.rotation.z = -0.02; g.add(fio);
  // cabo + guarda
  g.add(malha(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), M('#1A1A1A'), [0.02, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2], 0.006));
  g.add(malha(new THREE.BoxGeometry(0.03, 0.14, 0.05), M('#5A5A66'), [0.12, 0.02, 0], [1, 1, 1], [0, 0, 0], 0.006));
  return g;
}

/** "Bicho" roxo gordo enrolado no pescoço/ombros, com a cauda descendo pelas costas. */
function bichoRoxo() {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * Math.PI * 2.15 - 0.4;
    const r = 0.2 + 0.015 * Math.sin(i);
    pts.push(new THREE.Vector3(Math.sin(a) * r, 0.84 + Math.sin(a * 1.0 + 0.6) * 0.05 - i * 0.002, Math.cos(a) * r * 0.9));
  }
  // cauda pelas costas
  pts.push(new THREE.Vector3(-0.12, 0.7, -0.2), new THREE.Vector3(-0.05, 0.55, -0.2), new THREE.Vector3(0.08, 0.45, -0.17));
  const curva = new THREE.CatmullRomCurve3(pts);
  const roxo = new THREE.MeshToonMaterial({ color: '#7B3E8E', gradientMap: GRAD() });
  const roxoE = new THREE.MeshToonMaterial({ color: '#5E2B70', gradientMap: GRAD() });
  const N = 34;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), pp = curva.getPointAt(u);
    const r = 0.085 * (u < 0.85 ? 1 : 1 - (u - 0.85) * 4.5) * (0.92 + 0.12 * Math.sin(i * 1.7));
    g.add(malha(new THREE.SphereGeometry(Math.max(0.02, r), 14, 10), i % 3 === 0 ? roxoE : roxo, [pp.x, pp.y, pp.z], [1, 1, 1], [0, 0, 0], 0.01));
  }
  // cabeça do bicho (no ombro direito)
  const cab = curva.getPointAt(0);
  g.add(malha(new THREE.SphereGeometry(0.075, 14, 10), roxoE, [cab.x, cab.y + 0.02, cab.z + 0.03], [1.2, 0.9, 1.1]));
  return g;
}

export function vestirPreto(p) {
  p.tronco.children[0].material = M('#1E1F26');          // camiseta preta justa
  articularBracos(p);
  mangas(p, '#1E1F26', 0.12);
  calcaLarga(p, '#ECECF2', '#1B1B22');
  p.tronco.add(malha(new THREE.CylinderGeometry(0.134, 0.134, 0.045, 22), M('#16161C'), [0, 0.035, 0], [1, 1, 0.87], [0, 0, 0], 0.008)); // faixa preta
  p.tronco.add(malha(new THREE.BoxGeometry(0.05, 0.1, 0.03), M('#16161C'), [0.06, -0.02, 0.11], [1, 1, 1], [0, 0, 0.3], 0.006)); // ponta do nó
  const bicho = bichoRoxo(); p.corpo.add(bicho); p.bicho = bicho;
  const lam = lamina();
  // na mão direita (bracos[0]); aponta para frente/baixo com o braço solto
  lam.position.set(0, -0.19, 0.02); lam.rotation.set(0, -Math.PI / 2, -1.25);
  p.antebracos[0].add(lam); p.lamina = lam;
  return p;
}

export function vestirRosa(p) {
  // pele com listras azuis (tronco e braços)
  const listras = texCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2B3FA6';
    for (let k = 0; k < 7; k++) {
      const y = 28 + k * 32;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 40 + k) * 4);
      for (let x = w; x >= 0; x -= 8) g.lineTo(x, y + 11 + Math.sin(x / 40 + k) * 4); g.closePath(); g.fill();
    }
  });
  const pele = new THREE.MeshToonMaterial({ map: listras, gradientMap: GRAD() });
  p.tronco.children[0].material = pele;
  p.bracos.forEach((b) => (b.children[0].material = pele));
  articularBracos(p);
  // rosto: linhas azuis verticais (do topo da testa até o queixo), atrás dos olhos
  const cabTex = texCanvas(512, 256, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2B3FA6';
    const cx = w * 0.25; // frente da esfera (+z) fica em u = 0.25
    [-0.11, 0, 0.11].forEach((du) => { const x = cx + du * w; g.fillRect(x - 6, h * 0.05, 12, h * 0.36); });
    [-0.16, -0.075, 0.075, 0.16].forEach((du) => { const x = cx + du * w; g.fillRect(x - 5, h * 0.57, 10, h * 0.16); });
    [-0.3, 0.3].forEach((du) => { const x = cx + du * w; g.fillRect(x - 6, h * 0.2, 12, h * 0.45); });
  });
  p.cabeca.children[0].material = new THREE.MeshToonMaterial({ map: cabTex, gradientMap: GRAD() });
  // colete rosa aberto na frente + mangas curtas
  const rosa = new THREE.MeshToonMaterial({ color: '#D93A7E', gradientMap: GRAD(), side: THREE.DoubleSide });
  p.tronco.add(malha(new THREE.CylinderGeometry(0.135, 0.128, 0.3, 24, 1, true, 0.75, Math.PI * 2 - 1.5), rosa, [0, 0.27, 0], [1, 1, 0.9]));
  p.tronco.add(malha(new THREE.TorusGeometry(0.11, 0.022, 8, 22, Math.PI * 1.35), rosa, [0, 0.42, -0.01], [1, 1, 1], [Math.PI / 2, 0, Math.PI * 0.82], 0.006)); // gola
  mangas(p, '#D93A7E', 0.14, 0.06);
  calcaLarga(p, '#F2F2F6', '#F2F2F6');
  // faixa verde-água com ponta solta
  const verde = M('#3CC3A8');
  p.tronco.add(malha(new THREE.CylinderGeometry(0.136, 0.136, 0.05, 22), verde, [0, 0.03, 0], [1, 1, 0.87], [0, 0, 0], 0.008));
  p.tronco.add(malha(new THREE.BoxGeometry(0.045, 0.16, 0.02), verde, [-0.07, -0.05, 0.11], [1, 1, 1], [0.1, 0, -0.25], 0.006));
  // pulseiras de contas (azul-escuro)
  p.antebracos.forEach((b) => b.add(malha(new THREE.TorusGeometry(0.05, 0.014, 6, 16), M('#22306E'), [0, -0.13, 0], [1, 1, 1], [Math.PI / 2, 0, 0], 0.004)));
  // cabelo rosa espetado
  const cab = new THREE.Group(); p.cabeca.add(cab);
  const corCab = new THREE.MeshToonMaterial({ color: '#FF4F93', gradientMap: GRAD() });
  const R = 0.3;
  // touca de cabelo (topo e nuca) + mechas grossas penteadas para trás
  cab.add(malha(new THREE.SphereGeometry(R * 1.05, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), corCab, [0, 0.01, -0.02], [1, 1, 1], [-0.55, 0, 0], 0.012));
  const espinhos = [];
  for (let i = 0; i < 16; i++) {
    const az = Math.PI + ((i % 8) - 3.5) * 0.36, el = i < 8 ? 0.55 : 1.05; // atrás e no topo
    espinhos.push([az, el]);
  }
  [[0.6, 0.35], [-0.6, 0.35], [1.3, 0.75], [-1.3, 0.75], [0, 0.25], [1.9, 1.0], [-1.9, 1.0]].forEach((e) => espinhos.push(e));
  espinhos.forEach(([az, el], i) => {
    const dir = new THREE.Vector3(Math.sin(el) * Math.sin(az), Math.cos(el), Math.sin(el) * Math.cos(az));
    const L = 0.2 + (i % 3) * 0.05;
    const m = malha(new THREE.ConeGeometry(0.085, L, 8), corCab, [0, 0, 0], [1, 1, 0.7], [0, 0, 0], 0.01);
    m.position.copy(dir.clone().multiplyScalar(R * 0.9 + L * 0.3));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().add(new THREE.Vector3(0, 0.35, -0.55)).normalize());
    cab.add(m);
  });
  // franja: algumas mechas caindo na testa
  [-0.12, 0, 0.12].forEach((x, i) => cab.add(malha(new THREE.ConeGeometry(0.05, 0.14, 8), corCab, [x, R * 0.78, R * 0.5], [1, 1, 1], [2.3 + i * 0.1, 0, x * 2], 0.008)));
  p.cabelo = cab;
  return p;
}
