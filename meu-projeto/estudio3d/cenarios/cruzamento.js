// Cruzamento gigante de cidade grande (dia claro): asfalto, faixas de pedestre (inclusive em X),
// calçadas, prédios de vidro azul, prédios coloridos com painéis, árvores, postes e carros.
// Centro do cruzamento em (0,0,0). Ruas: ao longo de x (|z| < 12) e ao longo de z (|x| < 12).
// TORRE de vidro principal no canto (-x,-z): fachadas em x = -18 (leste) e z = -18 (sul).
import * as THREE from 'three';

let semente = 7;
const rnd = () => ((semente = (semente * 1664525 + 1013904223) >>> 0) / 4294967296);
const cacheM = new Map();
const MS = (cor, o = {}) => { const k = cor + JSON.stringify(o); if (!cacheM.has(k)) cacheM.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9, ...o })); return cacheM.get(k); };
function tex(w, h, f, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
function caixa(w, h, d, mat, pos, sombra = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...pos); m.castShadow = sombra; m.receiveShadow = true; return m;
}

// ---------- texturas ----------
function texAsfalto() {
  return tex(512, 512, (g, w, h) => {
    g.fillStyle = '#4C4F57'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const v = 60 + rnd() * 50; g.fillStyle = `rgba(${v},${v},${v + 6},${0.25 + rnd() * 0.3})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(30,30,36,${0.08 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 60, 10 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  }, [40, 40]);
}
function texCalcada() {
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = '#B9B6B0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 175 + rnd() * 25; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); }
  }, [60, 60]);
}
/** Vidro azul espelhado: painéis com reflexo do céu (claro em cima) e caixilhos. */
export function texVidro(colunas = 10, andares = 30, tom = 0) {
  return tex(512, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w * 0.4, h);
    gr.addColorStop(0, `hsl(${205 + tom},70%,78%)`); gr.addColorStop(0.35, `hsl(${208 + tom},68%,55%)`); gr.addColorStop(0.7, `hsl(${212 + tom},70%,38%)`); gr.addColorStop(1, `hsl(${214 + tom},65%,30%)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // reflexos de nuvens/prédios
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h * 0.6, 40 + rnd() * 90, 14 + rnd() * 30, 0, 0, 7); g.fill(); }
    const cw = w / colunas, ch = h / andares;
    for (let i = 0; i < colunas; i++) for (let j = 0; j < andares; j++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '10,30,70'},${rnd() * 0.12})`; g.fillRect(i * cw, j * ch, cw, ch); }
    g.fillStyle = 'rgba(25,45,80,.75)';
    for (let i = 0; i <= colunas; i++) g.fillRect(i * cw - 2, 0, 4, h);
    for (let j = 0; j <= andares; j++) g.fillRect(0, j * ch - 1.5, w, 3);
  });
}
function texFachada(cor, colunas, andares) {
  return tex(256, 512, (g, w, h) => {
    g.fillStyle = cor; g.fillRect(0, 0, w, h);
    const cw = w / colunas, ch = h / andares;
    for (let i = 0; i < colunas; i++) for (let j = 0; j < andares; j++) {
      const v = rnd(); g.fillStyle = v < 0.2 ? '#FFF2C8' : v < 0.6 ? '#3D5470' : '#5E7FA4';
      g.fillRect(i * cw + cw * 0.18, j * ch + ch * 0.2, cw * 0.64, ch * 0.55);
    }
  });
}
const PALAVRAS = ['MEGA', 'PROMO', 'CAIOTYK', 'SUPER', 'LOJA', 'RAMEN', 'GAMES', 'MODA', 'SHOW', 'PACE'];
function texPainel(i) {
  const cores = [['#FF3B6B', '#FFE14D'], ['#2E7BFF', '#FFFFFF'], ['#FFD400', '#E0202E'], ['#8B3BFF', '#5CFFE0'], ['#FF7A00', '#FFFFFF'], ['#11C26D', '#FFFFFF'], ['#FFFFFF', '#E0202E']];
  const [fundo, letra] = cores[i % cores.length];
  return tex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, fundo); gr.addColorStop(1, new THREE.Color(fundo).offsetHSL(0.04, 0, -0.08).getStyle());
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(w * 0.82, h * 0.3, 90, 0, 7); g.fill();
    g.fillStyle = letra; g.font = '900 110px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(PALAVRAS[i % PALAVRAS.length], w / 2, h * 0.52, w * 0.9);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
  });
}
function texListras(dash = false) {
  return tex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(245,245,245,.95)'; if (dash) g.fillRect(0, 0, w, h * 0.55); else g.fillRect(0, 0, w, h); });
}

// ---------- peças ----------
function arvore(grupo, x, z, s = 1) {
  grupo.add(caixa(0.35 * s, 3 * s, 0.35 * s, MS('#6B4A2E'), [x, 1.5 * s + 0.15, z]));
  const verde = [MS('#3E9A3A'), MS('#4FB047'), MS('#357F33')];
  [[0, 3.6, 0, 1.6], [0.8, 3.2, 0.3, 1.2], [-0.7, 3.3, -0.4, 1.25], [0.2, 4.3, -0.3, 1.1]].forEach(([dx, dy, dz, r], i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), verde[i % 3]); m.position.set(x + dx * s, dy * s + 0.15, z + dz * s); m.castShadow = true; m.receiveShadow = true; grupo.add(m);
  });
}
export function criarCarro(cor = '#D8DCE2') {
  const g = new THREE.Group();
  const pint = MS(cor, { roughness: 0.35, metalness: 0.3 });
  const corpo = new THREE.Group(); g.add(corpo);
  corpo.add(caixa(1.9, 0.6, 4.3, pint, [0, 0.62, 0]));
  corpo.add(caixa(1.7, 0.55, 2.3, pint, [0, 1.18, -0.2]));
  corpo.add(caixa(1.72, 0.45, 2.1, MS('#1E2A38', { roughness: 0.15, metalness: 0.5 }), [0, 1.18, -0.2], false));
  corpo.add(caixa(1.6, 0.12, 0.05, MS('#F4F0D8'), [0, 0.72, 2.16], false));
  corpo.add(caixa(1.6, 0.12, 0.05, MS('#C0202A'), [0, 0.72, -2.16], false));
  [[-0.9, 1.35], [0.9, 1.35], [-0.9, -1.35], [0.9, -1.35]].forEach(([x, z]) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16), MS('#151515')); r.rotation.z = Math.PI / 2; r.position.set(x, 0.36, z); r.castShadow = true; g.add(r);
  });
  g.corpo = corpo;
  return g;
}
function poste(grupo, x, z, lado = 1) {
  const m = MS('#3A3F47', { metalness: 0.4, roughness: 0.5 });
  grupo.add(caixa(0.18, 7, 0.18, m, [x, 3.5, z]));
  grupo.add(caixa(2.2, 0.14, 0.14, m, [x + lado * 1.1, 7, z]));
  grupo.add(caixa(0.7, 0.18, 0.35, MS('#EDEDED'), [x + lado * 2.1, 6.9, z]));
}
function semaforo(grupo, x, z, rotY) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; grupo.add(g);
  const m = MS('#2C3036', { metalness: 0.3, roughness: 0.5 });
  g.add(caixa(0.16, 4.8, 0.16, m, [0, 2.4, 0]));
  g.add(caixa(0.5, 1.3, 0.4, m, [0, 4.6, 0.25]));
  ['#FF3B30', '#FFB000', '#39D96B'].forEach((c, i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), new THREE.MeshBasicMaterial({ color: i === 2 ? c : '#333' })); l.position.set(0, 5.0 - i * 0.38, 0.46); g.add(l); });
}

export function criarCruzamento(ctx) {
  const { cena, hemi, sol } = ctx;
  semente = 7;
  const G = new THREE.Group(); cena.add(G);
  // céu em degradê
  const ceuTex = tex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F7DE1'); gr.addColorStop(0.45, '#6FB3F2'); gr.addColorStop(0.62, '#CFE8FF'); gr.addColorStop(1, '#E8F3FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: ceuTex, side: THREE.BackSide, fog: false })); cena.add(ceu);
  cena.background = new THREE.Color('#8CC6F5');
  cena.fog = new THREE.Fog('#C9E3FA', 140, 620);
  // nuvens
  const nuvemTex = tex(256, 128, (g, w, h) => { for (let i = 0; i < 18; i++) { const x = 40 + rnd() * 176, y = 50 + rnd() * 40, r = 18 + rnd() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nuvemTex, transparent: true, opacity: 0.85, fog: false, depthWrite: false })); const a = rnd() * Math.PI * 2; s.position.set(Math.cos(a) * 520, 170 + rnd() * 120, Math.sin(a) * 520); s.scale.set(260 + rnd() * 160, 110, 1); cena.add(s); }
  hemi.color.set('#FFFFFF'); hemi.groundColor.set('#7A8494'); hemi.intensity = 1.55;
  sol.color.set('#FFF4E2'); sol.intensity = 2.6; sol.position.set(60, 120, 70);
  Object.assign(sol.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 400 }); sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.normalBias = 0.03;

  // chão: asfalto
  const asf = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: texAsfalto(), roughness: 0.95 }));
  asf.rotation.x = -Math.PI / 2; asf.receiveShadow = true; G.add(asf);
  // calçadas (quarteirões)
  const calc = new THREE.MeshStandardMaterial({ map: texCalcada(), roughness: 0.95 });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(600, 0.18, 600), calc); m.position.set(sx * (12 + 300), 0.09, sz * (12 + 300)); m.receiveShadow = true; G.add(m);
    const meio = new THREE.Mesh(new THREE.BoxGeometry(600, 0.2, 0.3), MS('#9A9792')); meio.position.set(sx * 312, 0.1, sz * 12); G.add(meio);
    const meio2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 600), MS('#9A9792')); meio2.position.set(sx * 12, 0.1, sz * 312); G.add(meio2);
  });
  // faixas de pedestre (zebra) e em X
  const zebraTex = tex(512, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(246,246,246,.96)'; for (let i = 0; i < 16; i++) g.fillRect(i * 32 + 4, 0, 18, h); });
  const zebra = (x, z, comp, rotY) => { const t = zebraTex.clone(); t.needsUpdate = true; t.repeat.set(comp / 12, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(comp, 4), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1 })); m.rotation.set(-Math.PI / 2, 0, rotY); m.position.set(x, 0.02, z); m.receiveShadow = true; G.add(m); };
  zebra(0, 14.5, 24, 0); zebra(0, -14.5, 24, 0); zebra(14.5, 0, 24, Math.PI / 2); zebra(-14.5, 0, 24, Math.PI / 2);
  zebra(0, 0, 30, Math.PI / 4); zebra(0, 0, 30, -Math.PI / 4);
  // linhas das pistas
  const tracejada = texListras(true);
  const linha = (x, z, comp, rotY, cor = '#F2F2F2', larg = 0.18, dash = true) => { const t = tracejada.clone(); t.needsUpdate = true; t.repeat.set(1, comp / 6); const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, comp), dash ? new THREE.MeshBasicMaterial({ map: t, transparent: true, color: cor, polygonOffset: true, polygonOffsetFactor: -1 }) : new THREE.MeshBasicMaterial({ color: cor })); m.rotation.set(-Math.PI / 2, 0, rotY); m.position.set(x, 0.021, z); G.add(m); };
  [-1, 1].forEach((s) => {
    [-6, 6].forEach((o) => { linha(o, s * 160, 290, 0); linha(s * 160, o, 290, Math.PI / 2); });
    linha(-0.2, s * 160, 290, 0, '#F2C230', 0.16, false); linha(0.2, s * 160, 290, 0, '#F2C230', 0.16, false);
    linha(s * 160, -0.2, 290, Math.PI / 2, '#F2C230', 0.16, false); linha(s * 160, 0.2, 290, Math.PI / 2, '#F2C230', 0.16, false);
    linha(s * 16.8, 0, 0.5, Math.PI / 2, '#F2F2F2', 24, false); linha(0, s * 16.8, 0.5, 0, '#F2F2F2', 24, false);
  });

  // ---------- prédios ----------
  const predios = [];
  const predio = (x0, x1, z0, z1, h, mat) => { const m = caixa(x1 - x0, h, z1 - z0, mat, [(x0 + x1) / 2, h / 2 + 0.18, (z0 + z1) / 2]); G.add(m); predios.push(m); return m; };
  const vidroMat = (col, and, tom, rx, ry) => { const t = texVidro(col, and, tom); t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.35, emissive: '#1C3A66', emissiveIntensity: 0.25 }); };
  const fachMat = (cor, rx, ry) => { const t = texFachada(cor, 6, 12); t.repeat.set(rx, ry); return MS('#FFFFFF', { map: t }); };
  // TORRE principal (canto -x,-z)
  const torre = predio(-56, -18, -56, -18, 112, vidroMat(10, 28, 0, 3, 3));
  G.add(caixa(39, 3, 39, MS('#2B3A52', { metalness: 0.4, roughness: 0.4 }), [-37, 113.5, -37]));
  // térreo da torre (lojas)
  G.add(caixa(38.4, 5, 38.4, MS('#2A2E36'), [-37, 2.7, -37]));
  // outros prédios de vidro / coloridos
  predio(-110, -60, -60, -18, 84, vidroMat(8, 24, 14, 3, 2));
  predio(-60, -18, -110, -60, 96, vidroMat(8, 26, -8, 3, 3));
  // canto (+x,-z): prédios coloridos com painéis
  const c1 = predio(18, 40, -44, -18, 46, fachMat('#E8E2D6', 2, 2));
  const c2 = predio(40, 70, -40, -18, 62, fachMat('#C9CED8', 2, 3));
  predio(18, 50, -90, -44, 120, vidroMat(9, 30, 6, 3, 4));
  // canto (+x,+z)
  predio(18, 46, 18, 50, 38, fachMat('#E4D2C0', 2, 2));
  predio(46, 90, 18, 44, 70, vidroMat(10, 22, -4, 3, 3));
  predio(18, 60, 50, 90, 90, vidroMat(8, 24, 10, 3, 3));
  // canto (-x,+z)
  predio(-46, -18, 18, 46, 52, fachMat('#D8D0E4', 2, 2));
  predio(-90, -46, 18, 50, 80, vidroMat(10, 26, 2, 3, 3));
  predio(-60, -18, 46, 100, 104, vidroMat(8, 30, -10, 3, 4));
  // fileiras ao longe (horizonte cheio de prédios)
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2, d = 160 + rnd() * 120;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x) < 16 || Math.abs(z) < 16) continue;
    const w = 20 + rnd() * 25, h = 50 + rnd() * 120;
    predio(x - w / 2, x + w / 2, z - w / 2, z + w / 2, h, rnd() < 0.6 ? vidroMat(8, 24, rnd() * 20 - 10, 2, 3) : fachMat(['#DCD6CC', '#C8CED8', '#E6DCCB'][i % 3], 2, 3));
  }
  // painéis (outdoors) nas fachadas que dão para o cruzamento
  const painel = (i, pos, rotY, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texPainel(i) })); m.position.set(...pos); m.rotation.y = rotY; G.add(m); return m; };
  painel(0, [29, 30, -17.9], 0, 18, 10); painel(1, [29, 16, -17.9], 0, 16, 6);
  painel(2, [17.9, 26, -31], Math.PI / 2, 20, 12); painel(3, [55, 44, -17.9], 0, 20, 9);
  painel(4, [32, 28, 17.9], Math.PI, 18, 9); painel(5, [-17.9, 34, 32], -Math.PI / 2, 18, 12);
  painel(6, [-32, 40, 17.9], Math.PI, 16, 8); painel(2, [17.9, 20, 34], Math.PI / 2, 18, 8);
  painel(1, [-37, 8.5, -17.8], 0, 24, 3); painel(4, [-17.8, 8.5, -37], Math.PI / 2, 24, 3);

  // árvores, postes, semáforos
  [[-14.5, -24], [-14.5, -40], [14.5, -24], [14.5, -40], [-14.5, 24], [-14.5, 40], [14.5, 24], [14.5, 40], [24, -14.5], [40, -14.5], [-24, -14.5], [-40, -14.5], [24, 14.5], [40, 14.5], [-24, 14.5], [-40, 14.5]].forEach(([x, z]) => arvore(G, x, z, 0.95));
  [[-13.2, -20, 1], [13.2, 20, -1], [20, -13.2, 1], [-20, 13.2, -1]].forEach(([x, z, l]) => poste(G, x, z, l));
  semaforo(G, 13, 13, Math.PI * 0.75); semaforo(G, -13, -13, -Math.PI * 0.25); semaforo(G, 13, -13, Math.PI * 0.25); semaforo(G, -13, 13, -Math.PI * 0.75);

  // carros parados
  const carros = [];
  const cores = ['#D8DCE2', '#1E1F24', '#C8202C', '#F2F2F2', '#2A5DB0', '#9AA0A8', '#E8C341'];
  [[-8.5, 30, 0], [-3, 44, 0], [3, -34, Math.PI], [8.5, -52, Math.PI], [30, 3, -Math.PI / 2], [52, 8.5, -Math.PI / 2], [-34, -3, Math.PI / 2], [-60, -8.5, Math.PI / 2], [3, 70, Math.PI], [-8.5, -80, 0], [70, -3, Math.PI / 2], [-28, 8.5, -Math.PI / 2]].forEach(([x, z, r], i) => {
    const c = criarCarro(cores[i % cores.length]); c.position.set(x, 0, z); c.rotation.y = r; G.add(c); carros.push(c);
  });

  return { grupo: G, torre, predios, carros, c1, c2 };
}
