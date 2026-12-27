// Academia de magia "Aurora": azul-escuro, arcos góticos altos, janelas azuis brilhantes, luzes quentes.
// Ambientes lado a lado no eixo x (cada um com origem própria; a câmera olha de +z para -z):
//   salao 0 · biblioteca 40 · sala 80 · corredor 120 · jardim 160 · dormitorio 200 · porao 240 · escada 280 · telhado 320
import * as THREE from 'three';
import { M, contornar } from '../personagem-flat.js';
import { texBrilho } from '../personagem-stick.js';

export const L = { salao: 0, biblioteca: 40, sala: 80, corredor: 120, jardim: 160, dormitorio: 200, porao: 240, escada: 280, telhado: 320 };

export function montarAcademia(ctx) {
  const { cena } = ctx;
  const P = {}; // objetos animáveis
  const T = (cor, r = 0.9) => new THREE.MeshStandardMaterial({ color: cor, roughness: r });
  const box = (w, h, d, mat, x, y, z, pai = cena) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? T(mat) : mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; pai.add(m); return m; };
  const cil = (r1, r2, h, mat, x, y, z, seg = 16, pai = cena) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), typeof mat === 'string' ? T(mat) : mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; pai.add(m); return m; };
  const glow = (cor, esc, x, y, z, pai = cena, op = 0.9) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho(), color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(esc); s.position.set(x, y, z); pai.add(s); return s; };

  // ---------- texturas ----------
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const pisoTex = tex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#2A3566' : '#334080'; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = '#1C244A'; g.lineWidth = 3; g.strokeRect(i * 64, j * 64, 64, 64); } }, [6, 6]);
  const pedraTex = tex(256, 256, (g) => { g.fillStyle = '#26305E'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1B2348'; g.lineWidth = 4; for (let y = 0; y < 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 42) % 2 ? 0 : 40; x < 256; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke(); } } }, [5, 3]);
  const vitralTex = tex(128, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#BFEFFF'); gr.addColorStop(1, '#3FA2FF'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = '#1A2A5A'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 256); for (let y = 60; y < 256; y += 60) { g.moveTo(0, y); g.lineTo(128, y); } g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(64, 40, 18, 0, 7); g.fill();
  });
  const livrosTex = tex(256, 256, (g) => { g.fillStyle = '#3A2414'; g.fillRect(0, 0, 256, 256); const cs = ['#B83B3B', '#3B6FB8', '#E0A21F', '#3F9E5A', '#7A45B8', '#D9662B']; for (let r = 0; r < 4; r++) { let x = 4; while (x < 250) { const w = 10 + Math.random() * 12; g.fillStyle = cs[Math.floor(Math.random() * cs.length)]; const h = 44 + Math.random() * 14; g.fillRect(x, r * 64 + 62 - h, w, h); x += w + 2; } g.fillStyle = '#24160C'; g.fillRect(0, r * 64 + 60, 256, 4); } });
  const matPiso = T('#ffffff', 0.7); matPiso.map = pisoTex;
  const matParede = T('#ffffff', 0.95); matParede.map = pedraTex;
  const matVitral = new THREE.MeshBasicMaterial({ map: vitralTex });

  // janela gótica (arco ogival) brilhante com moldura
  const formaOgiva = (w, h) => { const s = new THREE.Shape(); const r = w; s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w * 0.86); s.absarc(w / 2, h - w * 0.86, r, Math.PI, Math.PI - Math.PI / 3, true); s.absarc(-w / 2, h - w * 0.86, r, Math.PI / 3, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; };
  function janela(x, y, z, w, h, ry = 0, pai = cena) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; pai.add(g);
    const mold = new THREE.Mesh(new THREE.ShapeGeometry(formaOgiva(w + 0.3, h + 0.25)), T('#141B3A')); mold.position.set(0, -0.12, 0.01); g.add(mold);
    const geo = new THREE.ShapeGeometry(formaOgiva(w, h)); geo.computeBoundingBox(); const bb = geo.boundingBox; const uv = geo.attributes.uv; const pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    const v = new THREE.Mesh(geo, matVitral); v.position.z = 0.02; g.add(v);
    glow('#58B4FF', w * 2.6, 0, h * 0.55, 0.3, g, 0.35);
    return g;
  }
  function coluna(x, z, h, pai = cena) { cil(0.32, 0.36, h, '#1E2752', x, h / 2, z, 12, pai); cil(0.45, 0.45, 0.3, '#18204A', x, 0.15, z, 12, pai); cil(0.42, 0.34, 0.3, '#18204A', x, h - 0.1, z, 12, pai); }
  function lanterna(x, y, z, pai = cena) { const l = cil(0.1, 0.13, 0.26, new THREE.MeshBasicMaterial({ color: '#FFC46B' }), x, y, z, 8, pai); glow('#FFB347', 1.6, x, y, z + 0.05, pai, 0.8); return l; }
  function bokeh(x0, n, larg, zmin, zmax, ymin, ymax) { for (let i = 0; i < n; i++) glow(i % 3 ? '#FFB45A' : '#FFD9A0', 0.5 + Math.random() * 1.4, x0 + (Math.random() - 0.5) * larg, ymin + Math.random() * (ymax - ymin), zmin + Math.random() * (zmax - zmin), cena, 0.35 + Math.random() * 0.35); }

  /** Salão gótico genérico (piso, parede do fundo com janelas, paredes laterais, colunas, lanternas). */
  function salaoGotico(X, { larg = 18, prof = 14, alt = 7, janelas = 5, lateral = true } = {}) {
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(larg, prof + 6), matPiso); chao.rotation.x = -Math.PI / 2; chao.position.set(X, 0, 0); chao.receiveShadow = true; cena.add(chao);
    box(larg, alt, 0.4, matParede, X, alt / 2, -prof / 2);
    const passo = larg / janelas;
    for (let i = 0; i < janelas; i++) { const x = X - larg / 2 + passo * (i + 0.5); janela(x, 0.9, -prof / 2 + 0.22, passo * 0.42, alt * 0.62); if (i > 0) coluna(X - larg / 2 + passo * i, -prof / 2 + 0.6, alt); lanterna(X - larg / 2 + passo * i, alt * 0.55, -prof / 2 + 1.0); }
    if (lateral) [-1, 1].forEach((s) => { box(0.4, alt, prof + 6, matParede, X + s * larg / 2, alt / 2, 0); for (let k = 0; k < 3; k++) janela(X + s * (larg / 2 - 0.22), 0.9, -prof / 2 + 2.5 + k * 3.4, 1.3, alt * 0.55, -s * Math.PI / 2); });
    box(larg, 0.4, prof + 6, T('#131A38'), X, alt, 0); // teto
    bokeh(X, 18, larg * 0.9, -prof / 2 + 1, -prof / 2 + 3, 2, alt - 1);
  }

  // ===== SALÃO PRINCIPAL (0): porta da regra, Medidor, Pedra do Silêncio, palco =====
  salaoGotico(L.salao, { larg: 20, prof: 14, alt: 8, janelas: 5 });
  // porta dourada no centro do fundo (substitui a janela do meio)
  P.porta = new THREE.Group(); P.porta.position.set(0, 0, -6.75); cena.add(P.porta);
  const portaMat = new THREE.MeshToonMaterial({ color: '#E8B33A', emissive: '#5A3A00' });
  const pf = new THREE.Mesh(new THREE.ShapeGeometry(formaOgiva(2.6, 4.6)), portaMat); pf.position.z = 0.08; P.porta.add(pf);
  const pm = new THREE.Mesh(new THREE.ShapeGeometry(formaOgiva(3.1, 5.0)), T('#3A2A10')); pm.position.set(0, -0.1, 0.04); P.porta.add(pm);
  const placaTex = (linhas) => tex(512, 200, (g, w, h) => { g.fillStyle = '#FFE08A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8A5A00'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#6B4000'; g.textAlign = 'center'; g.font = '900 31px Georgia, serif'; linhas.forEach((l, i) => g.fillText(l, w / 2, 86 + i * 50)); });
  P.placaVelha = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.86), new THREE.MeshBasicMaterial({ map: placaTex(['NENHUM ALUNO PODE SER', 'MAIS FORTE QUE O DIRETOR']) })); P.placaVelha.position.set(0, 2.6, 0.12); P.porta.add(P.placaVelha);
  P.placaNova = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.86), new THREE.MeshBasicMaterial({ map: placaTex(['AQUI NINGUÉM PRECISA', 'SER MENOR PRA CABER']) })); P.placaNova.position.set(0, 2.6, 0.12); P.porta.add(P.placaNova); P.placaNova.visible = false;
  P.cacosPlaca = new THREE.Group(); P.porta.add(P.cacosPlaca);
  for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.4 + Math.random() * 0.3, 0.25 + Math.random() * 0.2), new THREE.MeshBasicMaterial({ color: '#FFE08A', side: THREE.DoubleSide })); c.userData = { x: (Math.random() - 0.5) * 2, y: 2.6 + (Math.random() - 0.5) * 0.6, vx: (Math.random() - 0.5) * 1.5, r: Math.random() * 6 }; P.cacosPlaca.add(c); }
  P.cacosPlaca.visible = false;
  glow('#FFD27A', 5, 0, 2.5, -6.4, cena, 0.35);
  // Medidor: cristal alto azul-claro
  P.medidor = new THREE.Group(); P.medidor.position.set(0, 0, -2.6); cena.add(P.medidor);
  cil(0.55, 0.7, 0.6, '#1A2350', 0, 0.3, 0, 8, P.medidor);
  P.cristal = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), new THREE.MeshToonMaterial({ color: '#8FE8FF', emissive: '#1F6A8F', transparent: true, opacity: 0.92 })); P.cristal.scale.set(0.8, 2.0, 0.8); P.cristal.position.y = 1.85; contornar(P.cristal, 0.02); P.medidor.add(P.cristal);
  P.brilhoMedidor = glow('#7FE0FF', 2.5, 0, 1.85, 0.2, P.medidor, 0.5);
  // Pedra do Silêncio: cristal escuro roxo num pedestal
  P.pedra = new THREE.Group(); P.pedra.position.set(0, 0, -2.6); cena.add(P.pedra);
  cil(0.5, 0.65, 0.9, '#141A3A', 0, 0.45, 0, 8, P.pedra);
  P.pedraCristal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), new THREE.MeshToonMaterial({ color: '#3A1F5C', emissive: '#12062A' })); P.pedraCristal.position.y = 1.25; contornar(P.pedraCristal, 0.02); P.pedra.add(P.pedraCristal);
  P.brilhoPedra = glow('#8A4DFF', 1.6, 0, 1.25, 0.1, P.pedra, 0.35);
  // palco + púlpito
  P.palco = new THREE.Group(); cena.add(P.palco);
  box(9, 0.6, 3.2, T('#4A2E1A'), 0, 0.3, -4.9, P.palco); box(9.2, 0.08, 3.3, T('#6B4425'), 0, 0.62, -4.9, P.palco);
  box(1.0, 1.1, 0.6, T('#6B4425'), 0, 1.15, -4.3, P.palco); box(1.1, 0.08, 0.7, T('#8A5A30'), 0, 1.72, -4.25, P.palco);
  [-3.5, 3.5].forEach((x) => { box(1.4, 3.8, 0.1, T('#7A1F2E'), x, 2.5, -6.2, P.palco); }); // estandartes
  // purpurina (explosão do Medidor / chão dourado)
  P.purpurina = new THREE.Group(); cena.add(P.purpurina);
  for (let i = 0; i < 160; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshBasicMaterial({ color: i % 3 ? '#FFD23F' : '#FFF2A8', side: THREE.DoubleSide })); c.userData = { a: Math.random() * 6.28, v: 2 + Math.random() * 5, u: 2 + Math.random() * 4, r: Math.random() * 6 }; P.purpurina.add(c); }
  P.purpurina.visible = false;
  // bolo levitando e livros para o "mundo" (cena 2)
  P.bolo = new THREE.Group(); cena.add(P.bolo); cil(0.28, 0.28, 0.25, M('#FF9EC4'), 0, 0, 0, 20, P.bolo); cil(0.29, 0.29, 0.06, M('#FFFFFF'), 0, 0.13, 0, 20, P.bolo); const cer = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), M('#E3233A')); cer.position.y = 0.2; P.bolo.add(cer); P.bolo.traverse((m) => m.isMesh && contornar(m, 0.01));

  // ===== BIBLIOTECA (40) =====
  salaoGotico(L.biblioteca, { larg: 16, prof: 12, alt: 7, janelas: 4 });
  const matLivros = T('#ffffff', 0.9); matLivros.map = livrosTex;
  P.estantes = [];
  const estante = (x, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; cena.add(g); box(2.4, 3.2, 0.6, T('#4A2E1A'), 0, 1.6, 0, g); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), matLivros); f.position.set(0, 1.6, 0.31); g.add(f); const f2 = f.clone(); f2.rotation.y = Math.PI; f2.position.z = -0.31; g.add(f2); P.estantes.push(g); return g; };
  [-5, -2.5, 2.5, 5].forEach((x) => estante(L.biblioteca + x, -4.6));
  [-1.6, 1.6].forEach((x) => estante(L.biblioteca + x * 3, -1.2, Math.PI / 2));
  P.estanteBia = estante(L.biblioteca - 2.2, -2.2, 0); // Bia espiando por trás
  box(2.2, 0.1, 1.0, T('#6B4425'), L.biblioteca + 0.4, 0.8, 0.2); [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([a, b]) => box(0.08, 0.8, 0.08, T('#4A2E1A'), L.biblioteca + 0.4 + a, 0.4, 0.2 + b));
  P.livros = new THREE.Group(); P.livros.position.set(L.biblioteca, 0, 0); cena.add(P.livros);
  const cs = ['#B83B3B', '#3B6FB8', '#E0A21F', '#3F9E5A', '#7A45B8'];
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.2), M(cs[i % 5])); contornar(b, 0.01); b.userData = { x: (Math.random() - 0.5) * 7, z: -3 + Math.random() * 4, y0: 0.86 + (i % 4) * 0.06, h: 1.2 + Math.random() * 2.5, r: Math.random() * 6 }; P.livros.add(b); }

  // ===== SALA DE AULA (80) =====
  salaoGotico(L.sala, { larg: 14, prof: 12, alt: 6.5, janelas: 3 });
  box(5, 2.0, 0.12, T('#1D4A35'), L.sala, 2.3, -5.6); box(5.3, 2.3, 0.08, T('#6B4425'), L.sala, 2.3, -5.68);
  P.carteiras = [];
  const carteira = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); cena.add(g); box(1.0, 0.07, 0.6, T('#8A5A30'), 0, 0.62, 0.25, g); [[-0.45, 0], [0.45, 0], [-0.45, 0.5], [0.45, 0.5]].forEach(([a, b]) => box(0.05, 0.62, 0.05, T('#4A2E1A'), a, 0.31, b, g)); box(0.5, 0.05, 0.45, T('#6B4425'), 0, 0.38, -0.25, g); P.carteiras.push(g); return g; };
  [[-2.2, -2.6], [0, -2.6], [2.2, -2.6], [-2.2, -0.6], [0, -0.6], [2.2, -0.6]].forEach(([x, z]) => carteira(L.sala + x, z));
  P.mesaTeo = P.carteiras[4];
  P.pena = new THREE.Group(); cena.add(P.pena);
  const pena = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), M('#FFFFFF')); pena.scale.set(0.35, 0.08, 1.6); P.pena.add(pena); contornar(pena, 0.008);
  box(1.6, 0.9, 0.8, T('#6B4425'), L.sala - 4.0, 0.45, -4.2); // mesa do professor

  // ===== CORREDOR (120) =====
  salaoGotico(L.corredor, { larg: 22, prof: 8, alt: 6.5, janelas: 6, lateral: false });
  for (let i = 0; i < 6; i++) coluna(L.corredor - 9 + i * 3.6, 2.2, 6.5);
  P.gargula = new THREE.Group(); P.gargula.position.set(L.corredor + 5.5, 0, -2.6); cena.add(P.gargula);
  box(0.9, 0.7, 0.9, T('#4A5170'), 0, 0.35, 0, P.gargula);
  const gb = new THREE.Group(); gb.position.y = 0.7; P.gargula.add(gb); P.gargulaCorpo = gb;
  box(0.6, 0.7, 0.6, M('#7A8098'), 0, 0.35, 0, gb); const gc = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), M('#7A8098')); gc.position.set(0, 0.85, 0.1); gb.add(gc); contornar(gc);
  [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 4), M('#5E6480')); a.position.set(s * 0.45, 0.6, -0.1); a.rotation.z = s * -1.1; gb.add(a); contornar(a); const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), M('#5E6480')); c.position.set(s * 0.15, 1.15, 0.1); gb.add(c); });
  [[0.1, 0.92, 0.38], [-0.1, 0.92, 0.38]].forEach((p) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#FF4A3A' })); o.position.set(...p); gb.add(o); });
  // cartazes de "proibido" (ícones)
  const cartaz = (emoji) => tex(256, 320, (g, w, h) => { g.fillStyle = '#F4E3C1'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8A5A00'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.font = '150px serif'; g.textAlign = 'center'; g.fillText(emoji, w / 2, 210); g.strokeStyle = '#D62E3A'; g.lineWidth = 18; g.beginPath(); g.arc(w / 2, 160, 105, 0, 7); g.moveTo(w / 2 - 74, 86); g.lineTo(w / 2 + 74, 234); g.stroke(); });
  P.cartazes = ['🏃', '😂', '✨'].map((e, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12), new THREE.MeshBasicMaterial({ map: cartaz(e) })); m.position.set(L.corredor - 4.2 + i * 1.3, 2.3, -3.75); cena.add(m); return m; });

  // ===== JARDIM (160) =====
  salaoGotico(L.jardim, { larg: 16, prof: 12, alt: 7, janelas: 4 });
  const grama = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), T('#2F7A4A')); grama.rotation.x = -Math.PI / 2; grama.position.set(L.jardim, 0.01, -1); cena.add(grama);
  cil(1.0, 1.1, 0.5, '#5A6488', L.jardim, 0.25, -2.6, 20); cil(0.85, 0.85, 0.05, new THREE.MeshBasicMaterial({ color: '#6FD0FF' }), L.jardim, 0.5, -2.6, 20); cil(0.12, 0.16, 1.2, '#5A6488', L.jardim, 0.9, -2.6, 10);
  [[-3, -3], [3, -3], [-3.6, 0.5], [3.6, 0.5], [-1.8, -4], [1.8, -4]].forEach(([x, z]) => { const a = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), M('#3FA35E')); a.position.set(L.jardim + x, 0.5, z); a.castShadow = true; cena.add(a); contornar(a); });
  [[-2.4, -1.5], [2.4, -1.5]].forEach(([x, z]) => { cil(0.04, 0.04, 2.2, '#222', L.jardim + x, 1.1, z, 8); lanterna(L.jardim + x, 2.25, z); });

  // ===== DORMITÓRIO (200), noite =====
  { const X = L.dormitorio; const ch = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), T('#5A3A28')); ch.rotation.x = -Math.PI / 2; ch.position.x = X; ch.receiveShadow = true; cena.add(ch);
    box(10, 5, 0.3, matParede, X, 2.5, -3.5); box(0.3, 5, 8, matParede, X - 5, 2.5, 0); box(0.3, 5, 8, matParede, X + 5, 2.5, 0);
    janela(X + 1.8, 1.2, -3.3, 1.3, 2.6); P.luaDorm = glow('#BFD8FF', 3, X + 1.8, 2.6, -3.2, cena, 0.5);
    [[-2.6, -1.8], [0, -1.8]].forEach(([x, z]) => { box(1.0, 0.4, 2.0, T('#6B4425'), X + x, 0.2, z); box(0.95, 0.15, 1.9, T('#3B5BA8'), X + x, 0.47, z); box(0.8, 0.12, 0.4, T('#FFFFFF'), X + x, 0.6, z - 0.7); });
    const tap = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), T('#8A2E3A')); tap.rotation.x = -Math.PI / 2; tap.position.set(X - 0.5, 0.012, 0.3); cena.add(tap); lanterna(X - 3.8, 2.0, -3.2); }

  // ===== PORÃO (240), noite =====
  { const X = L.porao; const ch = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), matPiso); ch.rotation.x = -Math.PI / 2; ch.position.x = X; cena.add(ch);
    box(10, 4, 0.3, matParede, X, 2, -3.2); box(0.3, 4, 8, matParede, X - 4, 2, 0); box(0.3, 4, 8, matParede, X + 4, 2, 0); box(10, 0.3, 8, T('#141A36'), X, 4, 0);
    for (let i = 0; i < 6; i++) { const v = new THREE.Group(); v.position.set(X - 3.4 + i * 0.28, 0, -2.9); v.rotation.z = 0.15 + (i % 2) * 0.1; cena.add(v); cil(0.025, 0.025, 1.4, '#8A5A30', 0, 0.85, 0, 6, v); cil(0.03, 0.14, 0.45, '#D9B45A', 0, 0.2, 0, 8, v); }
    cil(0.35, 0.35, 0.8, '#6B4425', X + 3.0, 0.4, -2.6, 12); cil(0.35, 0.35, 0.8, '#6B4425', X + 3.3, 0.4, -1.8, 12);
    box(1.2, 0.08, 0.8, T('#6B4425'), X, 0.7, -0.6); [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].forEach(([a, b]) => box(0.06, 0.7, 0.06, T('#4A2E1A'), X + a, 0.35, -0.6 + b));
    cil(0.05, 0.05, 0.18, M('#FFF6E0'), X, 0.83, -0.6, 10);
    P.chama = glow('#FFB347', 0.3, X, 0.98, -0.6, cena, 1); P.chamaNucleo = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFF3B0' })); P.chamaNucleo.position.set(X, 0.97, -0.6); cena.add(P.chamaNucleo);
    P.incendio = glow('#FF9A2E', 8, X, 1.5, -0.6, cena, 0.9); P.incendio.visible = false;
    // risquinhos na parede (contagem das noites)
    P.risquinhosTex = []; for (let n = 0; n <= 10; n++) P.risquinhosTex.push(tex(256, 128, (g) => { g.strokeStyle = '#F2F2F2'; g.lineWidth = 7; g.lineCap = 'round'; for (let k = 0; k < n; k++) { const grupo = Math.floor(k / 5), i = k % 5; g.beginPath(); if (i < 4) { const x = 20 + grupo * 110 + i * 18; g.moveTo(x, 20); g.lineTo(x, 100); } else { const x0 = 12 + grupo * 110; g.moveTo(x0, 90); g.lineTo(x0 + 80, 30); } g.stroke(); } }));
    P.risquinhos = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: P.risquinhosTex[0], transparent: true })); P.risquinhos.position.set(X - 1.6, 1.9, -3.04); cena.add(P.risquinhos);
    lanterna(X + 1.8, 2.6, -3.0); }

  // ===== ESCADA DA TORRE (280), noite =====
  { const X = L.escada; const ch = new THREE.Mesh(new THREE.PlaneGeometry(12, 14), matPiso); ch.rotation.x = -Math.PI / 2; ch.position.x = X; cena.add(ch);
    box(12, 9, 0.3, matParede, X, 4.5, -6); box(0.3, 9, 12, matParede, X - 3, 4.5, 0);
    P.degraus = []; for (let i = 0; i < 12; i++) P.degraus.push(box(2.4, 0.24, 0.5, T('#3A4372'), X - 1.6, 0.12 + i * 0.24, 2.5 - i * 0.5));
    box(4.6, 2.88, 2.6, T('#2E3762'), X, 1.44, -4.6); // patamar (y = 2,88)
    P.portaDiretor = new THREE.Group(); P.portaDiretor.position.set(X + 0.8, 2.88, -5.84); cena.add(P.portaDiretor);
    const pd = new THREE.Mesh(new THREE.ShapeGeometry(formaOgiva(1.3, 2.4)), T('#5A3418')); P.portaDiretor.add(pd); P.portaFolha = pd;
    const pdm = new THREE.Mesh(new THREE.ShapeGeometry(formaOgiva(1.6, 2.6)), T('#2A1A0C')); pdm.position.set(0, -0.05, -0.02); P.portaDiretor.add(pdm);
    P.luzPorta = glow('#FFC46B', 3, 0, 1.2, -0.05, P.portaDiretor, 0);
    [[-2.5, 1.5, 1.0], [-2.5, 3.5, -2.5]].forEach(([x, y, z]) => { cil(0.05, 0.05, 0.5, '#222', X + x, y, z, 6); glow('#6FB8FF', 1.8, X + x, y + 0.35, z, cena, 0.9); }); // tochas azuis
  }

  // ===== TELHADO (320), noite =====
  { const X = L.telhado; const ch = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), T('#3A4060')); ch.rotation.x = -Math.PI / 2; ch.position.set(X, 0, -1); ch.receiveShadow = true; cena.add(ch);
    for (let i = 0; i < 9; i++) box(0.7, 0.6, 0.5, T('#4A5172'), X - 7 + i * 1.75, 0.3, 3.2); // ameias
    P.gargulasTelhado = [-4.5, 4.5].map((x, i) => { const g = P.gargula.clone(true); g.position.set(X + x, 0, -2.5); g.rotation.y = i ? -0.4 : 0.4; cena.add(g); return g; });
    P.gargulaTorta = P.gargulasTelhado[1];
    // torres
    const torre = (x, z, h, r, cor = '#2A3366') => { const g = new THREE.Group(); g.position.set(x, 0, z); cena.add(g); cil(r, r * 1.05, h, cor, 0, h / 2, 0, 16, g); const tel = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, r * 2.2, 16), T('#1A2050')); tel.position.y = h + r * 1.1; g.add(tel); for (let k = 0; k < 3; k++) { const j = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.35, r * 0.6), new THREE.MeshBasicMaterial({ color: '#FFC46B' })); j.position.set(0, h * (0.4 + k * 0.18), r + 0.02); g.add(j); } return g; };
    P.torre = torre(X - 3, -12, 14, 1.6);
    torre(X + 9, -22, 18, 2.0); torre(X - 12, -26, 12, 1.4);
    P.torreProibida = torre(X + 14, -46, 22, 2.2, '#161A33');
    P.luzPrata = glow('#E8F0FF', 10, X + 14, 25.5, -45, cena, 0); P.luzPrata.visible = true;
    P.estrelas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 600 }, (_, i) => (i % 3 === 0 ? X + (Math.random() - 0.5) * 160 : i % 3 === 1 ? 10 + Math.random() * 60 : -70 - Math.random() * 20)), 3)), new THREE.PointsMaterial({ color: '#FFFFFF', size: 0.35 })); cena.add(P.estrelas);
    P.lua = glow('#F6F2D8', 14, X - 10, 26, -68, cena, 0.95); const luaD = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: '#FFF8E0' })); luaD.position.set(X - 10, 26, -69); cena.add(luaD);
    P.dourado = glow('#FFD23F', 7, X - 3, 14, -10.5, cena, 0); // luz dourada no céu
    P.raio = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 30, 6), new THREE.MeshBasicMaterial({ color: '#CFE8FF' })); P.raio.position.set(X - 3, 31, -12); P.raio.visible = false; cena.add(P.raio);
    P.telha = box(0.6, 0.08, 0.4, T('#8A3A2A'), X + 1.2, 0.04, -0.8);
  }

  // ---------- luz por ambiente ----------
  const { hemi, sol } = ctx;
  const solAlvo = new THREE.Object3D(); cena.add(solAlvo); sol.target = solAlvo;
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.normalBias = 0.035; sol.shadow.bias = -0.0002;
  P.luzQuente = new THREE.PointLight('#FFB45A', 0, 14, 1.4); cena.add(P.luzQuente);
  P.luzPoder = new THREE.PointLight('#FFD23F', 0, 10, 1.3); cena.add(P.luzPoder);
  const NOITE = new Set(['dormitorio', 'porao', 'escada', 'telhado']);
  P.luz = (local) => {
    const X = L[local], noite = NOITE.has(local);
    cena.background = new THREE.Color(local === 'telhado' ? '#0B1233' : noite ? '#0A0F26' : '#141C44');
    const teto = local === 'telhado';
    hemi.color.set(teto ? '#D2DAF5' : noite ? '#B4C0EE' : '#C4D2FF'); hemi.groundColor.set(noite ? '#2A2C48' : '#2E3258'); hemi.intensity = teto ? 1.5 : noite ? 1.3 : 1.6;
    sol.color.set(noite ? '#D6E0FF' : '#E2ECFF'); sol.intensity = teto ? 1.2 : noite ? 0.8 : 1.15; sol.position.set(X + 5, 12, 9); solAlvo.position.set(X, 0, -1);
    P.luzQuente.position.set(X + (local === 'porao' ? 0 : -2), local === 'porao' ? 2.2 : 3.2, local === 'escada' ? -3 : 1.5); P.luzQuente.intensity = local === 'telhado' ? 0 : local === 'porao' ? 3 : noite ? 4 : 4;
  };
  return P;
}
