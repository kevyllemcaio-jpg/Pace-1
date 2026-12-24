// "NOTA ZERO" — Nessa escola é proibido tirar nota baixa… porque quem tira zero ganha um poder.
// Animação 3D estilo bloco (Rafa, Leo, Nina, Pai). Narração do Rafa em 1ª pessoa; todos de BOCA
// FECHADA (só reagem). Legenda de 2 palavras no centro, caixa alta, palavra-chave em amarelo.
// Roteiro: publicacao/ESCOLA-NOTA-ZERO-roteiro.md
import * as THREE from 'three';
import { suave, lim, mistura, salto, saida } from '../motor.js';
import { criarAvatarBloco } from '../personagem-bloco.js';
import { RAFA, LEO, NINA, PAI, PROFESSORA } from '../personagens-bloco.js';

const TOM = '+14Hz'; // voz do Rafa (menino)
export const config = {
  voz: 'pt-BR-AntonioNeural',
  velocidade: '+0%',
  ritmo: 'corrido',
  pausa: 0.3,
  legendaTopo: 700,
  sonsAuto: false,
  semFlash: true,
  musica: false, // trilha mixada depois (some na virada)
};

const CSS = `<style>
.legenda{text-transform:uppercase;font-family:Inter,'Arial Black',sans-serif;font-weight:900;font-size:60px;letter-spacing:1px;-webkit-text-stroke:13px #000}
.cinza{position:absolute;inset:0;pointer-events:none}
</style>`;

// ---------- texturas ----------
function canvasTex(w, h, desenhar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); desenhar(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const FONTE = '"Arial Black", Inter, sans-serif';
function papel(g, w, h, nome = 'RAFA') {
  g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#B9D3F0'; g.lineWidth = 3; for (let y = 130; y < h - 20; y += 34) { g.beginPath(); g.moveTo(24, y); g.lineTo(w - 24, y); g.stroke(); }
  g.strokeStyle = '#F2A0A0'; g.beginPath(); g.moveTo(56, 0); g.lineTo(56, h); g.stroke();
  g.fillStyle = '#222'; g.font = `bold 34px ${FONTE}`; g.fillText('PROVA', 70, 52);
  g.font = 'italic 30px Georgia, serif'; g.fillStyle = '#2B3A8C'; g.fillText(`Nome: ${nome}`, 70, 100);
}
function folha(tipo) {
  return canvasTex(360, 500, (g, w, h) => {
    papel(g, w, h, tipo === 'zeroLeo' ? 'LEO' : 'RAFA');
    const rabiscos = (cor = '#2B3A8C', n = 8) => { g.strokeStyle = cor; g.lineWidth = 4; for (let i = 0; i < n; i++) { const y = 150 + i * 34; g.beginPath(); g.moveTo(74, y); for (let x = 74; x < 300; x += 12) g.lineTo(x, y - 8 + Math.sin(x * 0.3 + i) * 7); g.stroke(); } };
    const nota = (txt, cor, tam = 230, y = 330) => { g.save(); g.font = `900 ${tam}px ${FONTE}`; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#fff'; g.strokeText(txt, w / 2 + 10, y); g.fillStyle = cor; g.fillText(txt, w / 2 + 10, y); g.restore(); };
    const circulo = (cor) => { g.strokeStyle = cor; g.lineWidth = 12; g.beginPath(); g.ellipse(w / 2 + 10, 255, 140, 150, -0.1, 0, 7); g.stroke(); };
    if (tipo === 'zero' || tipo === 'zeroLeo') { rabiscos('#9AA6C8', 8); nota('0', '#E3231C', 280, 350); circulo('#E3231C'); }
    if (tipo === 'dez') { rabiscos('#2B3A8C', 8); g.save(); g.shadowColor = '#FFB400'; g.shadowBlur = 30; nota('10', '#F2B400', 200, 330); g.restore(); circulo('#F2B400'); }
    if (tipo === 'branco') { /* só o nome */ }
    if (tipo === 'carimbo') {
      g.save(); g.translate(w / 2 + 10, 280); g.rotate(-0.22);
      g.strokeStyle = '#1E9E4A'; g.lineWidth = 10; g.strokeRect(-140, -105, 280, 210);
      g.fillStyle = '#1E9E4A'; g.textAlign = 'center'; g.font = `900 120px ${FONTE}`; g.fillText('10', 0, 20); g.font = `900 30px ${FONTE}`; g.fillText('LETRA LINDA', 0, 78);
      g.restore();
    }
    if (tipo === 'besteira' || tipo === 'um') {
      // gato e pizza desenhados no lugar das respostas
      g.strokeStyle = '#2B3A8C'; g.lineWidth = 5; g.fillStyle = 'rgba(0,0,0,0)';
      g.beginPath(); g.arc(130, 220, 42, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(96, 196); g.lineTo(100, 150); g.lineTo(122, 180); g.moveTo(164, 196); g.lineTo(160, 150); g.lineTo(138, 180); g.stroke();
      g.beginPath(); g.arc(116, 214, 5, 0, 7); g.arc(144, 214, 5, 0, 7); g.fill();
      g.beginPath(); g.moveTo(100, 236); g.lineTo(70, 230); g.moveTo(160, 236); g.lineTo(190, 230); g.stroke();
      g.beginPath(); g.moveTo(230, 330); g.lineTo(320, 300); g.lineTo(300, 400); g.closePath(); g.stroke();
      [[280, 330], [292, 362], [262, 345]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 8, 0, 7); g.stroke(); });
      if (tipo === 'um') { nota('1', '#E3231C', 230, 420); }
    }
  });
}
const caderno = () => canvasTex(420, 300, (g, w, h) => {
  g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B9D3F0'; g.lineWidth = 3; for (let y = 50; y < h; y += 40) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); }
  g.fillStyle = '#C21E1E'; g.font = `900 52px ${FONTE}`; g.fillText('PLANO:', 30, 110); g.fillText('TIRAR ZERO', 30, 190);
  g.strokeStyle = '#C21E1E'; g.lineWidth = 7; g.beginPath(); g.moveTo(30, 210); g.lineTo(390, 214); g.stroke();
  g.strokeRect(30, 232, 34, 34); g.font = `900 30px ${FONTE}`; g.fillText('ganhar poder', 80, 262);
});
// foto da família: figuras em bloco desenhadas; `fadeLeo`, `fadeRafa` = opacidade de cada um
function foto(fadeLeo, fadeRafa) {
  return canvasTex(400, 300, (g, w, h) => {
    g.fillStyle = '#8B5A2B'; g.fillRect(0, 0, w, h); g.fillStyle = '#BFE6FF'; g.fillRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#8ED07A'; g.fillRect(16, 210, w - 32, h - 226);
    const fig = (x, alt, pele, cabelo, roupa, a, vestido) => {
      g.globalAlpha = a; const y0 = 240; const s = alt;
      g.fillStyle = roupa; if (vestido) { g.beginPath(); g.moveTo(x - 24 * s, y0 - 50 * s); g.lineTo(x + 24 * s, y0 - 50 * s); g.lineTo(x + 32 * s, y0); g.lineTo(x - 32 * s, y0); g.fill(); g.fillRect(x - 22 * s, y0 - 95 * s, 44 * s, 50 * s); } else g.fillRect(x - 24 * s, y0 - 95 * s, 48 * s, 95 * s);
      g.fillStyle = pele; g.fillRect(x - 18 * s, y0 - 140 * s, 36 * s, 42 * s);
      g.fillStyle = cabelo; g.fillRect(x - 20 * s, y0 - 150 * s, 40 * s, 14 * s);
      g.fillStyle = '#16100C'; g.fillRect(x - 9 * s, y0 - 124 * s, 5 * s, 7 * s); g.fillRect(x + 4 * s, y0 - 124 * s, 5 * s, 7 * s);
      g.globalAlpha = 1;
    };
    fig(85, 1.0, PAI.pele, PAI.cabelo, PAI.camisa, 1);
    fig(170, 0.8, RAFA.pele, RAFA.cabelo, RAFA.camisa, fadeRafa);
    fig(245, 0.8, LEO.pele, LEO.cabelo, LEO.camisa, fadeLeo);
    fig(320, 0.78, NINA.pele, NINA.cabelo, NINA.camisa, 1, true);
  });
}

export function criar(ctx) {
  const { cena, camera, hemi, sol } = ctx;
  camera.fov = 40; camera.near = 0.05; camera.far = 300; camera.updateProjectionMatrix();
  ctx.renderer.toneMapping = THREE.NoToneMapping;
  cena.fog = null;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); sol.shadow.camera.updateProjectionMatrix();
  const solAlvo = new THREE.Object3D(); cena.add(solAlvo); sol.target = solAlvo;
  const ponto = new THREE.PointLight('#FFC870', 0, 8, 1.5); cena.add(ponto); // luminária da cozinha
  const brilhoPoder = new THREE.PointLight('#FFE14A', 0, 4, 1.5); cena.add(brilhoPoder);

  const M = (cor, r = 0.85) => new THREE.MeshStandardMaterial({ color: cor, roughness: r });
  const caixa = (w, h, d, cor, x, y, z, pai = cena) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof cor === 'string' ? M(cor) : cor); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; pai.add(m); return m; };
  const plano = (w, h, tex, x, y, z, ry = 0, pai = cena) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; pai.add(m); return m; };

  // ---------- SALA DE AULA (x = 0) ----------
  caixa(16, 0.2, 14, '#D9B07A', 0, -0.1, 0);
  for (let i = -7; i <= 7; i++) caixa(0.03, 0.005, 14, '#C49A64', i, 0.002, 0); // tábuas
  caixa(16, 5, 0.3, '#8FD6C4', 0, 2.5, -5);
  caixa(0.3, 5, 10, '#7FCAB7', -6, 2.5, 0);
  caixa(16, 0.5, 0.32, '#6FB8A6', 0, 0.25, -4.98); // rodapé
  caixa(5, 1.7, 0.1, '#1F5A3E', 0.6, 2.0, -4.8); caixa(5.2, 1.9, 0.08, '#8B5A2B', 0.6, 2.0, -4.84);
  const placa = plano(3.4, 0.95, canvasTex(680, 190, (g, w, h) => {
    g.fillStyle = '#E3231C'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `900 62px ${FONTE}`; g.fillText('PROIBIDO', w / 2 + 50, 84); g.fillText('TIRAR ZERO', w / 2 + 50, 154);
    g.lineWidth = 12; g.beginPath(); g.arc(90, h / 2, 56, 0, 7); g.stroke(); g.font = `900 70px ${FONTE}`; g.fillText('0', 90, h / 2 + 25); g.beginPath(); g.moveTo(50, h / 2 + 40); g.lineTo(130, h / 2 - 40); g.stroke();
  }), 0.6, 3.6, -4.82);
  placa.material.emissive = new THREE.Color('#330000');
  [[-2.8, -4.7, '#FFD21F'], [3.8, -4.7, '#FF7A59']].forEach(([x, z, c]) => caixa(0.9, 0.7, 0.05, c, x, 2.4, z)); // cartazes
  // janelas na parede da esquerda
  [-2, 1.5].forEach((z) => { caixa(0.08, 1.4, 1.6, '#BFE9FF', -5.83, 2.4, z); caixa(0.1, 1.55, 0.08, '#fff', -5.82, 2.4, z); });
  // carteiras: [x, z]
  function carteira(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); cena.add(g);
    caixa(1.1, 0.06, 0.7, '#F2C27A', 0, 0.72, 0.38, g);
    [[-0.5, 0.08], [0.5, 0.08], [-0.5, 0.68], [0.5, 0.68]].forEach(([a, b]) => caixa(0.05, 0.72, 0.05, '#555B66', a, 0.36, b, g));
    caixa(0.55, 0.06, 0.5, '#E05A47', 0, 0.42, -0.18, g); caixa(0.55, 0.6, 0.06, '#E05A47', 0, 0.75, -0.44, g);
    [[-0.24, -0.4], [0.24, -0.4], [-0.24, 0.04], [0.24, 0.04]].forEach(([a, b]) => caixa(0.04, 0.42, 0.04, '#555B66', a, 0.21, b, g));
    return g;
  }
  const MESA = { leo: [-1.0, -0.6], rafa: [1.2, -2.4] };
  [[-1.0, -0.6], [1.2, -0.6], [-1.0, -2.4], [1.2, -2.4], [3.2, -0.6], [3.2, -2.4], [-3.0, -2.4]].forEach(([x, z]) => carteira(x, z));

  // ---------- CORREDOR (x = 40) ----------
  caixa(12, 0.2, 8, '#C9D3DE', 40, -0.1, 0);
  caixa(12, 4.5, 0.3, '#F3E7C8', 40, 2.25, -2.2);
  for (let i = 0; i < 8; i++) { const x = 35.2 + i * 1.0; caixa(0.92, 2.1, 0.5, i % 2 ? '#3D7BD9' : '#2F6BC4', x, 1.05, -1.9); for (let k = 0; k < 3; k++) caixa(0.5, 0.04, 0.02, '#1D4E94', x, 1.75 + k * 0.08, -1.64); }

  // ---------- COZINHA À NOITE (x = 80) ----------
  caixa(12, 0.2, 10, '#8A7C6A', 80, -0.1, 0);
  for (let i = -5; i <= 5; i++) caixa(0.02, 0.004, 10, '#6E6252', 80 + i, 0.002, 0);
  caixa(12, 4.5, 0.3, '#5E6E8A', 80, 2.25, -3);
  caixa(1.8, 1.3, 0.06, '#101B3C', 78.0, 2.3, -2.84); caixa(1.95, 1.45, 0.04, '#D9D9D9', 78.0, 2.3, -2.87);
  const lua = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24), new THREE.MeshBasicMaterial({ color: '#FFF4C2' })); lua.position.set(78.4, 2.6, -2.8); cena.add(lua);
  caixa(2.6, 0.9, 0.6, '#C9CED6', 82.6, 0.45, -2.6); caixa(2.6, 0.06, 0.64, '#7B8794', 82.6, 0.93, -2.6); // balcão
  caixa(1.9, 0.07, 1.0, '#A0673A', 80, 0.76, 0); [[-0.85, -0.42], [0.85, -0.42], [-0.85, 0.42], [0.85, 0.42]].forEach(([a, b]) => caixa(0.07, 0.76, 0.07, '#6B4423', 80 + a, 0.38, b));
  // cadeira da Nina (atrás da mesa, de frente para a câmera)
  caixa(0.5, 0.06, 0.5, '#6B4423', 80.45, 0.45, -0.78); caixa(0.5, 0.65, 0.06, '#6B4423', 80.45, 0.8, -1.03);
  const pratos = [];
  const prato = (x, z) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.03, 24), M('#FFFFFF', 0.4)); p.position.set(x, 0.81, z); p.castShadow = true; cena.add(p); pratos.push(p); return p; };
  prato(79.4, 0.1); prato(80.45, -0.25);
  const lampada = caixa(0.4, 0.18, 0.4, '#FFE7A8', 80, 2.6, 0); lampada.material.emissive = new THREE.Color('#FFD27A'); caixa(0.02, 1.2, 0.02, '#333', 80, 3.3, 0);

  // ---------- ESCADA À NOITE (x = 120) ----------
  caixa(10, 0.2, 10, '#7A6A5A', 120, -0.1, 0);
  caixa(10, 5, 0.3, '#56627E', 120, 2.5, -4);
  for (let i = 0; i < 7; i++) caixa(2.0, 0.22 * (i + 1), 0.42, '#9A7552', 120.6, 0.11 * (i + 1), -0.4 - i * 0.42);
  caixa(0.08, 0.9, 3.2, '#5A3E26', 119.55, 1.2, -1.6);

  // ---------- personagens ----------
  const K = 0.8; // escala das crianças
  const fazer = (ficha, esc) => { const a = criarAvatarBloco(ficha); a.scale.setScalar(esc); cena.add(a); return a; };
  const rafa = fazer(RAFA, K), leo = fazer(LEO, K), nina = fazer(NINA, K * 0.96), pai = fazer(PAI, 1.0), prof = fazer(PROFESSORA, 1.0);
  const todos = [rafa, leo, nina, pai, prof];

  // objetos de mão
  const papelGeo = new THREE.PlaneGeometry(0.3, 0.42);
  const TEX = Object.fromEntries(['zero', 'zeroLeo', 'dez', 'branco', 'carimbo', 'besteira', 'um'].map((k) => [k, folha(k)]));
  const prova = new THREE.Mesh(papelGeo, new THREE.MeshStandardMaterial({ map: TEX.zeroLeo, roughness: 0.8, side: THREE.DoubleSide })); cena.add(prova);
  const prova2 = new THREE.Mesh(papelGeo, new THREE.MeshStandardMaterial({ map: TEX.dez, roughness: 0.8, side: THREE.DoubleSide })); cena.add(prova2);
  const lapis = caixa(0.02, 0.02, 0.18, '#FFC21F', 0, 0, 0);
  const cad = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ map: caderno(), roughness: 0.8, side: THREE.DoubleSide })); cena.add(cad);
  const FOTOS = { cheia: foto(1, 1), leo: foto(0.25, 1), meio: foto(0.6, 1), ambos: foto(0.15, 0.2) };
  const quadro = new THREE.Group(); cena.add(quadro);
  const fotoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({ map: FOTOS.cheia, roughness: 0.6 })); quadro.add(fotoMesh);
  const moldura = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.02), M('#5A3A1E')); moldura.position.z = -0.012; quadro.add(moldura);
  // confete
  const confete = new THREE.Group(); cena.add(confete);
  const cores = ['#FF4D4D', '#FFD21F', '#3DDC84', '#4DA3FF', '#FF6FB5'];
  for (let i = 0; i < 90; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.005), new THREE.MeshBasicMaterial({ color: cores[i % 5], side: THREE.DoubleSide })); c.userData = { x: (Math.random() - 0.5) * 2.2, z: (Math.random() - 0.5) * 1.2, v: 0.6 + Math.random() * 0.6, r: Math.random() * 6, o: Math.random() }; confete.add(c); }
  // aura do poder (anel + partículas)
  const aura = new THREE.Group(); cena.add(aura);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 40), new THREE.MeshBasicMaterial({ color: '#FFE14A', transparent: true, opacity: 0.8 })); anel.rotation.x = Math.PI / 2; aura.add(anel);
  for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshBasicMaterial({ color: '#FFF3A0' })); p.userData = { a: (i / 16) * 6.28, r: 0.45 + (i % 3) * 0.12 }; aura.add(p); }

  // ---------- utilidades ----------
  let poses = new Map();
  function colocar(a, x, z, ry = 0, y = 0) { a.visible = true; a.position.set(x, y, z); a.rotation.set(0, ry, 0); }
  function sentar(a, mesa) { colocar(a, mesa[0], mesa[1] - 0.18, 0, 0.42 - 2 * 0.34 * K); poses.set(a, { ...(poses.get(a) || {}), sentado: true }); }
  function pose(a, p) { poses.set(a, { ...(poses.get(a) || {}), ...p }); }
  // posição das mãos (para segurar coisas): à frente do peito
  function naMao(obj, a, frente = 0.42, alt = 1.0, lado = 0) {
    const s = a.scale.x, v = new THREE.Vector3(lado * s, alt * s, frente * s).applyEuler(a.rotation).add(a.position);
    obj.visible = true; obj.position.copy(v); obj.rotation.set(0, a.rotation.y, 0);
  }
  function dia() { cena.background = new THREE.Color('#BFE6FF'); hemi.intensity = 2.3; hemi.color.set('#ffffff'); hemi.groundColor.set('#9C8F7A'); sol.intensity = 1.3; sol.color.set('#FFF6E6'); ponto.intensity = 0; }
  function noite() { cena.background = new THREE.Color('#0D1630'); hemi.intensity = 1.45; hemi.color.set('#AFC0EE'); hemi.groundColor.set('#3A3A4A'); sol.intensity = 0.5; sol.color.set('#9FB4FF'); ponto.intensity = 9; }
  function solEm(x) { sol.position.set(x + 4, 9, 7); solAlvo.position.set(x, 0, 0); }

  const cam = (p, a) => ({ pos: p, alvo: a });
  const mov = (p0, a0, p1, a1, e = suave) => (lt, b) => { const k = e(lt / b.dur); return { pos: p0.map((v, i) => mistura(v, p1[i], k)), alvo: a0.map((v, i) => mistura(v, a1[i], k)) }; };
  const F = (fala, extra) => ({ fala, tom: TOM, camada: () => CSS, ...extra });

  const blocos = [
    // ===== CENA 1 — GANCHO =====
    F('Na minha escola é proibido tirar nota baixa…', {
      destaque: ['proibido', 'baixa'],
      camera: (lt, b) => { const k = suave((lt - 0.4) / (b.dur - 0.4)); return { pos: [mistura(-0.45, 0.0, k), mistura(1.05, 1.6, k), mistura(1.62, 4.6, k)], alvo: [mistura(-0.45, 0.05, k), mistura(1.05, 1.35, k), mistura(0.7, -3, k)] }; },
      aplicar(lt) {
        colocar(leo, -0.45, MESA.leo[1] + 1.0, 0, 0.25 + Math.sin(lt * 2.2) * 0.04); pose(leo, { segura: true }); leo.estado.expr = 'poder';
        naMao(prova, leo); prova.material.map = TEX.zeroLeo; aura.visible = true; aura.position.set(leo.position.x, leo.position.y + 0.1, leo.position.z);
        sentar(rafa, MESA.rafa); rafa.estado.expr = 'surpreso';
      },
    }),
    F('porque quem tira zero ganha um poder.', {
      destaque: ['zero', 'poder'],
      sons: [{ em: 'poder', tipo: 'brilho' }, { em: 'zero', tipo: 'subida' }],
      camera: mov([0.0, 1.6, 4.6], [0.05, 1.35, -3], [-0.1, 1.8, 3.8], [0.0, 1.6, -3]),
      aplicar(lt, b) {
        const k = suave(lt / b.dur);
        leo.position.y = mistura(0.25, 0.85, k) + Math.sin(lt * 2.2) * 0.04; naMao(prova, leo);
        aura.position.set(leo.position.x, leo.position.y + 0.1, leo.position.z); brilhoPoder.intensity = 2 + k * 3;
        rafa.estado.olharLado = -0.35;
      },
    }),
    // ===== CENA 2 — CONTEXTO =====
    F('Eu sempre tiro dez.', {
      corteSeco: true, destaque: ['dez'], sons: [{ em: 'dez', tipo: 'plim' }],
      camera: mov([1.4, 1.5, 0.9], [1.55, 1.0, -2.3], [1.4, 1.45, 0.5], [1.55, 1.0, -2.3]),
      aplicar(lt) {
        leo.visible = false; aura.visible = false; brilhoPoder.intensity = 0; prova.visible = false;
        rafa.estado.olharLado = 0; rafa.estado.expr = 'tedio'; pose(rafa, { segura: true });
        naMao(prova2, rafa, 0.5, 1.0); prova2.material.map = TEX.dez;
        colocar(prof, 2.15, -2.45, -1.3); pose(prof, { aponta: lt < 0.7 });
      },
    }),
    F('E eu odeio isso.', {
      destaque: ['odeio'],
      camera: mov([1.8, 1.25, -0.9], [1.2, 1.15, -2.2], [1.55, 1.2, -1.25], [1.2, 1.15, -2.2]),
      aplicar() { rafa.estado.expr = 'tedio'; rafa.estado.inclina = 0.12; prof.visible = false; },
    }),
    F('Meu irmão tirou zero e agora atravessa parede.', {
      corteSeco: true, destaque: ['zero', 'parede'], sons: [{ em: 'atravessa', tipo: 'passagem' }],
      camera: mov([-1.3, 1.32, 3.7], [-5.0, 1.0, 0.3], [-1.4, 1.3, 3.6], [-5.0, 1.0, 0.3]),
      aplicar(lt, b) {
        rafa.estado.inclina = 0; prova2.visible = false; pose(rafa, { segura: false });
        const k = lim((lt - 0.3) / (b.dur - 0.5));
        colocar(leo, mistura(-3.6, -6.1, k), 0.2, -Math.PI / 2); leo.estado.andar = 1; leo.estado.expr = 'feliz'; pose(leo, { segura: false, sentado: false });
        leo.opacidade(0.55);
        colocar(rafa, -3.08, 1.57, -2.09); poses.set(rafa, {}); rafa.estado.expr = 'bravo'; rafa.estado.olharLado = -0.3;
      },
    }),
    F('Então eu decidi: vou errar tudo.', {
      destaque: ['errar', 'tudo'], sons: [{ em: 'decidi', tipo: 'tum' }],
      camera: mov([-3.08, 1.2, 3.2], [-3.08, 1.1, 1.57], [-3.08, 1.17, 2.7], [-3.08, 1.1, 1.57]),
      aplicar() { leo.visible = false; leo.estado.andar = 0; rafa.rotation.y = 0; rafa.position.z = 1.57; rafa.estado.olharLado = 0; rafa.estado.expr = 'serio'; pose(rafa, { punho: true }); },
    }),
    F('Eu chutei todas…', {
      corteSeco: true, destaque: ['chutei'], sons: [{ em: 'chutei', tipo: 'tique' }, { em: 'todas', tipo: 'tique' }],
      camera: mov([1.9, 1.6, -0.6], [1.2, 0.75, -1.9], [1.7, 1.45, -0.9], [1.2, 0.8, -1.95]),
      aplicar(lt) {
        sentar(rafa, MESA.rafa); pose(rafa, { punho: false, escreve: true }); rafa.estado.expr = 'fechados';
        prova2.visible = true; prova2.material.map = TEX.besteira; prova2.position.set(MESA.rafa[0], 0.755, MESA.rafa[1] + 0.32); prova2.rotation.set(-Math.PI / 2, 0, 0);
        lapis.visible = true; lapis.position.set(MESA.rafa[0] + 0.12 + Math.sin(lt * 22) * 0.06, 0.8, MESA.rafa[1] + 0.3 + Math.cos(lt * 17) * 0.04); lapis.rotation.set(0.6, 0, 0);
        prova2.material.map = TEX.branco;
      },
    }),
    F('e acertei todas.', {
      corteSeco: true, destaque: ['acertei'], sons: [{ em: 'acertei', tipo: 'sino' }],
      camera: mov([1.2, 1.35, 0.8], [1.2, 1.0, -2.2], [1.2, 1.3, 0.2], [1.2, 1.0, -2.2]),
      aplicar(lt) {
        lapis.visible = false; pose(rafa, { escreve: false, facepalm: lt > 0.35 }); rafa.estado.expr = 'triste';
        prova2.rotation.set(0, 0, 0); naMao(prova2, rafa, 0.62, 1.05, 0.35); prova2.material.map = TEX.dez;
        confete.visible = true; confete.position.set(MESA.rafa[0], 0, MESA.rafa[1]); confete.userData.t = lt;
      },
    }),
    // ===== CENA 3 — ESCALADA =====
    F('Na segunda prova, deixei em branco.', {
      corteSeco: true, destaque: ['branco'],
      camera: mov([1.2, 1.25, -1.2], [1.2, 0.76, -1.95], [1.2, 1.15, -1.4], [1.2, 0.76, -1.95]),
      aplicar() { confete.visible = false; pose(rafa, { facepalm: false }); prova2.visible = true; prova2.material.map = TEX.branco; prova2.position.set(MESA.rafa[0], 0.755, MESA.rafa[1] + 0.32); prova2.rotation.set(-Math.PI / 2, 0, 0); },
    }),
    F('Ganhei dez pela letra bonita.', {
      destaque: ['dez', 'bonita'], sons: [{ em: 'dez', tipo: 'tum' }],
      camera: (lt, b) => lt < b.palavra('letra') ? cam([1.2, 1.15, -1.4], [1.2, 0.76, -1.95]) : cam([1.45, 1.22, -0.55], [1.2, 1.1, -2.2]),
      aplicar(lt, b) {
        const t0 = b.palavra('dez'); prova2.material.map = lt >= t0 ? TEX.carimbo : TEX.branco;
        rafa.estado.expr = lt >= b.palavra('letra') ? 'surpreso' : 'neutro'; pose(rafa, { escreve: false });
      },
    }),
    F('Na terceira, escrevi só besteira.', {
      corteSeco: true, destaque: ['besteira'], sons: [{ em: 'besteira', tipo: 'pop' }],
      camera: mov([1.95, 1.45, -0.7], [1.2, 0.85, -2.0], [1.75, 1.35, -0.95], [1.2, 0.85, -2.0]),
      aplicar(lt) {
        rafa.estado.expr = 'feliz'; pose(rafa, { escreve: true }); prova2.material.map = TEX.besteira;
        lapis.visible = true; lapis.position.set(MESA.rafa[0] - 0.05 + Math.sin(lt * 9) * 0.07, 0.8, MESA.rafa[1] + 0.3 + Math.cos(lt * 7) * 0.05); lapis.rotation.set(0.6, 0, 0);
      },
    }),
    F('Nota um.', {
      corteSeco: true, destaque: ['um'], sons: [{ em: 'um', tipo: 'impacto' }],
      camera: mov([1.2, 1.3, -1.3], [1.2, 0.76, -1.95], [1.2, 1.18, -1.45], [1.2, 0.76, -1.95]),
      aplicar() { lapis.visible = false; pose(rafa, { escreve: false }); prova2.material.map = TEX.um; },
    }),
    F('Eu tava quase lá.', {
      destaque: ['quase'], sons: [{ em: 'quase', tipo: 'tum' }],
      camera: mov([1.95, 1.3, -0.4], [1.2, 1.05, -2.2], [1.6, 1.22, -0.9], [1.2, 1.05, -2.2]),
      aplicar(lt) { rafa.estado.expr = 'feliz'; pose(rafa, { punho: true }); },
    }),
    // ===== CENA 4 — PISTA =====
    F('Aí a Nina viu meu plano.', {
      corteSeco: true, destaque: ['nina', 'plano'], sons: [{ em: 'plano', tipo: 'plim' }],
      camera: mov([40.0, 1.3, 3.9], [40.0, 0.95, 0], [40.0, 1.28, 3.4], [40.0, 0.95, 0]),
      aplicar() {
        prova2.visible = false; poses.clear(); dia(); solEm(40);
        colocar(rafa, 40.55, 0.1, -0.5); rafa.estado.expr = 'feliz'; pose(rafa, { segura: true });
        naMao(cad, rafa, 0.5, 1.0); cad.rotation.y = -0.5 + Math.PI * 0; cad.rotation.x = -0.3;
        colocar(nina, 39.45, 0.1, 0.6); nina.estado.expr = 'serio'; nina.estado.olharLado = 0.2;
      },
    }),
    F('Ela não disse nada.', {
      destaque: ['nada'],
      camera: mov([39.0, 1.25, 1.7], [39.45, 1.15, 0.1], [39.15, 1.22, 1.3], [39.45, 1.15, 0.1]),
      aplicar() { nina.estado.expr = 'serio'; },
    }),
    F('Só me mostrou a foto da família…', {
      destaque: ['foto'], sons: [{ em: 'foto', tipo: 'pop' }],
      camera: mov([40.0, 1.3, 2.4], [39.6, 0.95, 0], [39.75, 1.1, 1.2], [39.55, 0.92, 0.3]),
      aplicar() { cad.visible = false; pose(rafa, { segura: false }); rafa.estado.expr = 'neutro'; pose(nina, { segura: true }); naMao(quadro, nina, 0.5, 1.0); quadro.visible = true; fotoMesh.material.map = FOTOS.cheia; },
    }),
    F('e o Leo tava sumindo dela.', {
      destaque: ['leo', 'sumindo'], sons: [{ em: 'sumindo', tipo: 'glitch' }],
      camera: mov([39.62, 0.92, 1.05], [39.62, 0.88, 0.4], [39.64, 0.9, 0.82], [39.64, 0.88, 0.4]),
      aplicar(lt, b) {
        naMao(quadro, nina, 0.5, 1.0); const t0 = b.palavra('sumindo');
        const pisca = lt > t0 && Math.floor(lt * 9) % 2 === 0;
        fotoMesh.material.map = lt < t0 ? FOTOS.cheia : pisca ? FOTOS.leo : FOTOS.meio;
      },
    }),
    // ===== CENA 5 — VIRADA =====
    F('Eu não liguei.', {
      destaque: ['liguei'],
      camera: mov([40.0, 1.3, 4.4], [40.0, 0.95, 0], [40.0, 1.28, 4.1], [40.0, 0.95, 0]),
      aplicar() { pose(nina, { segura: true }); nina.estado.expr = 'triste'; rafa.estado.expr = 'tedio'; rafa.estado.bracos = 'abre'; pose(rafa, { ombros: true }); },
    }),
    F('Tirei zero.', {
      corteSeco: true, destaque: ['zero'], sons: [{ em: 'zero', tipo: 'impacto' }],
      camera: mov([2.2, 0.86, 1.78], [2.2, 0.82, 0.9], [2.2, 0.84, 1.64], [2.2, 0.82, 0.9]),
      aplicar() {
        quadro.visible = false; nina.visible = false; poses.clear();
        colocar(rafa, 2.2, 0.8, 0); rafa.estado.bracos = 'normal'; rafa.estado.expr = 'surpreso'; pose(rafa, { segura: true });
        naMao(prova2, rafa); prova2.visible = true; prova2.material.map = TEX.zero;
      },
    }),
    F('E o poder veio na hora.', {
      destaque: ['poder'], sons: [{ em: 'poder', tipo: 'subida' }, { em: 'poder', tipo: 'brilho' }],
      camera: mov([2.2, 1.3, 4.0], [2.2, 1.2, 0], [2.2, 1.7, 5.0], [2.2, 1.55, 0]),
      aplicar(lt, b) {
        const k = suave(lt / b.dur); rafa.position.y = k * 0.75 + Math.sin(lt * 2.4) * 0.04; rafa.estado.expr = 'poder';
        pose(rafa, { segura: false, flutua: true }); rafa.estado.bracos = 'cima';
        prova2.visible = false;
        aura.visible = true; aura.position.set(rafa.position.x, rafa.position.y + 0.1, rafa.position.z); brilhoPoder.position.set(rafa.position.x, rafa.position.y + 1, rafa.position.z + 0.5); brilhoPoder.intensity = 4 * k;
      },
    }),
    F('Até meu pai colocar a mesa…', {
      corteSeco: true, destaque: ['pai', 'mesa'], sons: [{ em: (b) => 0, tipo: 'porta' }],
      camera: mov([79.85, 1.55, 4.3], [79.85, 1.0, -0.4], [79.85, 1.5, 3.8], [79.85, 1.0, -0.4]),
      aplicar(lt, b) {
        aura.visible = false; brilhoPoder.intensity = 0; poses.clear(); rafa.estado.bracos = 'normal';
        noite(); solEm(80); ponto.position.set(80, 2.4, 0.3);
        const k = lim(lt / b.dur);
        colocar(pai, mistura(78.9, 79.5, k), -0.75, 0.25); pai.estado.expr = 'neutro'; pai.estado.andar = k < 0.95 ? 1 : 0;
        pratos.forEach((p, i) => { p.visible = i === 0 ? true : lt > b.dur * 0.6; });
        colocar(nina, 80.45, -0.78, 0, 0.45 - 2 * 0.34 * K * 0.96); pose(nina, { sentado: true }); nina.estado.expr = 'neutro'; nina.visible = true;
        leo.visible = false; rafa.visible = false;
      },
    }),
    F('com dois pratos.', {
      destaque: ['dois', 'pratos'], sons: [{ em: 'dois', tipo: 'tum' }],
      camera: mov([80.0, 2.7, 1.3], [79.95, 0.78, -0.1], [80.0, 2.55, 1.1], [79.95, 0.78, -0.1]),
      aplicar() { pai.estado.andar = 0; pai.visible = false; pratos.forEach((p) => (p.visible = true)); },
    }),
    F('Um pra ele.', {
      corteSeco: true, destaque: ['ele'], sons: [{ em: 'ele', tipo: 'passagem' }],
      camera: mov([80.6, 1.45, 4.0], [80.6, 1.0, 0.6], [80.6, 1.45, 3.6], [80.6, 1.0, 0.6]),
      aplicar(lt, b) {
        colocar(rafa, 80.2, 1.05, 0); colocar(leo, 81.0, 1.05, 0); rafa.opacidade(0.62); leo.opacidade(0.62);
        rafa.estado.expr = 'surpreso'; leo.estado.expr = 'medo'; leo.estado.andar = 0; leo.estado.olharLado = 0; rafa.estado.olharLado = 0;
        const k = lim(lt / b.dur);
        colocar(pai, mistura(78.6, 82.2, k), 1.05, Math.PI / 2); pai.estado.andar = 1;
      },
    }),
    F('Um pra Nina.', {
      destaque: ['nina'], sons: [{ em: 'nina', tipo: 'impacto' }, { em: 'nina', tipo: 'coracao', depois: 0.3 }, { em: 'nina', tipo: 'coracao', depois: 1.0 }],
      pausaDepois: 0.6,
      camera: (lt, b) => {
        const t0 = b.palavra('nina');
        if (lt < t0) return cam([80.45, 1.2, 1.4], [80.45, 0.95, -0.8]);
        const k = saida((lt - t0) / 0.35);
        return { pos: [80.2, 1.3, mistura(3.0, 1.95, k)], alvo: [80.2, 1.28, 1.05] };
      },
      aplicar(lt, b) {
        pai.visible = false; nina.estado.expr = 'medo'; nina.estado.olharLado = -0.15;
        rafa.estado.expr = lt > b.palavra('nina') ? 'medo' : 'surpreso';
      },
      camada(lt, b) { const k = lim((lt - b.palavra('nina')) / 0.5); return CSS + (k > 0 ? `<div class="cinza" style="backdrop-filter:grayscale(${(k * 0.85).toFixed(2)}) brightness(${(1 - k * 0.15).toFixed(2)})"></div>` : ''); },
    }),
    // ===== CENA 6 — LOOP =====
    F('Ninguém lembra de mim.', {
      corteSeco: true, destaque: ['ninguem', 'lembra'],
      camera: mov([120.6, 1.6, 3.6], [120.6, 1.0, -0.8], [120.6, 1.5, 3.1], [120.6, 1.0, -0.8]),
      aplicar() {
        solEm(120); ponto.position.set(120.6, 2.6, 1.2);
        nina.visible = false; pose(nina, { sentado: false });
        colocar(rafa, 120.25, -0.62, 0, 0.44 + 0.22 - 2 * 0.34 * K); colocar(leo, 120.95, -0.62, 0, 0.44 + 0.22 - 2 * 0.34 * K);
        pose(rafa, { sentado: true }); pose(leo, { sentado: true }); rafa.opacidade(0.45); leo.opacidade(0.45);
        rafa.estado.expr = 'triste'; leo.estado.expr = 'triste'; rafa.estado.inclina = 0.15; leo.estado.inclina = -0.15;
      },
    }),
    F('Só a Nina.', {
      corteSeco: true, destaque: ['nina'],
      camera: mov([119.75, 1.2, 3.6], [119.75, 0.95, 0.4], [119.75, 1.18, 3.2], [119.75, 0.95, 0.4]),
      aplicar(lt) {
        colocar(nina, 119.7, 1.0, 0.25); nina.estado.expr = 'triste'; nina.estado.olharLado = 0; pose(nina, { segura: true });
        naMao(quadro, nina, 0.5, 1.0); quadro.visible = true; fotoMesh.material.map = Math.floor(lt * 7) % 3 ? FOTOS.ambos : FOTOS.meio;
      },
    }),
    F('E é por isso que, na minha escola, é proibido tirar nota baixa…', {
      corteSeco: true, destaque: ['proibido', 'baixa'], sons: [{ em: (b) => b.dur - 0.35, tipo: 'plim' }],
      camera: (lt, b) => { const k = suave(lt / b.dur); return { pos: [mistura(0.6, -0.45, k), mistura(2.3, 1.05, k), mistura(5.0, 1.62, k)], alvo: [mistura(0.6, -0.45, k), mistura(3.0, 1.05, k), mistura(-4, 0.7, k)] }; },
      aplicar(lt) {
        quadro.visible = false; nina.visible = false; poses.clear(); dia(); solEm(0);
        rafa.opacidade(1); rafa.estado.inclina = 0; leo.estado.inclina = 0; leo.opacidade(1);
        // mesmo quadro do começo: Leo flutuando com o zero
        colocar(leo, -0.45, MESA.leo[1] + 1.0, 0, 0.25 + Math.sin(lt * 2.2) * 0.04); pose(leo, { segura: true }); leo.estado.expr = 'poder';
        naMao(prova, leo); prova.visible = true; prova.material.map = TEX.zeroLeo; aura.visible = true; aura.position.set(leo.position.x, leo.position.y + 0.1, leo.position.z);
        sentar(rafa, MESA.rafa); rafa.estado.expr = 'surpreso';
      },
    }),
  ];

  return {
    blocos,
    inicial() {
      dia(); solEm(0); poses = new Map();
      todos.forEach((a) => { a.visible = false; a.rotation.set(0, 0, 0); a.position.set(0, -50, 0); Object.assign(a.estado, { bracos: 'normal', expr: 'neutro', andar: 0, olharLado: 0, inclina: 0 }); });
      [prova, prova2, lapis, cad, quadro, confete, aura].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); });
      brilhoPoder.intensity = 0;
    },
    sempre(t) {
      for (const a of todos) {
        if (!a.visible) continue;
        a.animar(t);
        const p = poses.get(a) || {};
        const [d, e] = a.bracos;
        if (p.sentado) { a.pernas[0].rotation.x = -1.5; a.pernas[1].rotation.x = -1.5; }
        if (p.segura) { d.rotation.set(-1.15, 0, 0.32); e.rotation.set(-1.15, 0, -0.32); }
        if (p.escreve) { d.rotation.set(-0.95 + Math.sin(t * 20) * 0.08, 0, 0.15 + Math.cos(t * 17) * 0.06); e.rotation.set(-0.7, 0, -0.2); }
        if (p.facepalm) { d.rotation.set(-2.55, 0, 0.55); a.cabeca.rotation.x = 0.25; } else a.cabeca.rotation.x = 0;
        if (p.punho) { d.rotation.set(-2.2 + Math.abs(Math.sin(t * 6)) * 0.25, 0, 0.1); }
        if (p.ombros) { d.rotation.set(-0.3, 0, 0.6); e.rotation.set(-0.3, 0, -0.6); a.cabeca.rotation.z = Math.sin(t * 3) * 0.08 + 0.12; }
        if (p.aponta) d.rotation.set(-1.4, 0, 0);
        if (p.flutua) { a.pernas[0].rotation.x = 0.15; a.pernas[1].rotation.x = -0.1; }
      }
      if (confete.visible) {
        const lt = confete.userData.t || 0;
        confete.children.forEach((c) => { const u = c.userData; const y = 2.6 - ((lt * u.v + u.o * 2.4) % 2.4); c.position.set(u.x + Math.sin(lt * 3 + u.r) * 0.1, y, u.z); c.rotation.set(lt * 5 + u.r, lt * 3, u.r); });
      }
      if (aura.visible) { anel.rotation.z = t * 2; anel.scale.setScalar(1 + Math.sin(t * 6) * 0.08); aura.children.forEach((p, i) => { if (i === 0) return; const u = p.userData; p.position.set(Math.cos(u.a + t * 2) * u.r, 0.2 + ((t * 0.6 + i * 0.13) % 1.4), Math.sin(u.a + t * 2) * u.r); }); }
    },
  };
}
