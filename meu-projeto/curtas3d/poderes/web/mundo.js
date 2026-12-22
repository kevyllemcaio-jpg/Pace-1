// Mundo do kit de poderes: a cidade do Short 1 + casa da família com quintal (75,0,32), sala de aula (250,0,200),
// campo aberto (40,0,80) com montanha que cresce. Interiores herdados: hospital z=300, quarto 200, cozinha 215, banheiro 230.
import * as THREE from "three";
import { lam } from "../../kit/motor.js";
import { facadeHD, roofHD, planksHD, ctex } from "../../kit/paint.js";
import { construir as cidade } from "../../coracao/web/world.js";
const box = (w, h, d, m, x, y, z, ry = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z); g.rotation.y = ry; g.castShadow = g.receiveShadow = true; return g; };
const cor = (c) => lam("c" + c, () => ({ color: c }));
export const CASA = [75, 0, 32], PORTA = [75, 0, 36.9], QUINTAL = [75, 0, 40], ESCOLA = [250, 0, 200], CAMPO = [40, 0, 80], AUDITORIO = [300, 0, 200], SHOPPING = [360, 0, 200], LAB = [440, 0, 200], PARQUE = [-60, 0, 60], QUADRA = [820, 0, 200], FERRO = [620, 0, 200], MIRANTE = [720, 0, 200], CORREDOR = [720, 0, 320];
/** pontos de ancoragem das cenas declarativas (y = altura do chão do lugar) */
export const LUGAR = { quintal: [75, 0, 40], porta: [75, 0, 37.2], rua: [0, 0, 2], praca: [40, 0, 22], campo: [40, 0, 84], escola: [250, 0, 202.4], palco: [300, 0.7, 197.6], plateia: [300, 0, 203], shopping: [360, 0, 199], quarto: [200, 0, 201], cozinha: [215, 0, 201], banheiro: [230, 0, 200], hospital: [0, 0, 300], ceu: [75, 16, 42], telhado: [75, 9.6, 34] };
export const MUNDO_ALVO = { v: null };
export function construir(M) {
  const W = cidade(M), R = M.root;
  // casa da família (frente para +z)
  const mf = lam("facCasa", () => ({ map: facadeHD("casaF", 10, 6, { wall: "#ffe0a3", shutter: "#2E86F0", door: true }) }));
  const ms = lam("facCasaS", () => ({ map: facadeHD("casaS", 9, 6, { wall: "#ffe0a3", shutter: "#2E86F0" }) }));
  const top = cor("#8d8a96"), casa = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 9), [ms, ms, top, top, mf, mf]);
  casa.position.set(75, 3, 32); casa.castShadow = casa.receiveShadow = true; R.add(casa);
  const tel = new THREE.Mesh(new THREE.ConeGeometry(7.4, 3.4, 4, 1), lam("roofCasa", () => ({ map: roofHD("#c0533a") }))); tel.rotation.y = Math.PI / 4; tel.scale.set(1.0, 1, 0.9); tel.position.set(75, 7.7, 32); tel.castShadow = true; R.add(tel);
  R.add(box(1.5, 2.4, 0.12, cor("#7a4a2a"), 75, 0, 36.5)); // porta
  R.add(box(2.6, 0.18, 1.6, cor("#c9c3b5"), 75, 0, 37.3)); // degrau
  for (let x = 66; x <= 84; x += 1.2) R.add(box(0.12, 1.0, 0.12, cor("#ffffff"), x, 0, 45)); R.add(box(18.2, 0.12, 0.1, cor("#ffffff"), 75, 0.8, 45));
  // sala de aula
  const [ex, , ez] = ESCOLA, piso = lam("pisoEsc", () => ({ map: planksHD() }));
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), piso); ch.rotation.x = -Math.PI / 2; ch.position.set(ex, 0.03, ez); ch.receiveShadow = true; R.add(ch);
  R.add(box(10, 3.4, 0.2, cor("#fff1c9"), ex, 0, ez - 4)); R.add(box(0.2, 3.4, 8, cor("#fff1c9"), ex - 5, 0, ez)); R.add(box(0.2, 3.4, 8, cor("#fff1c9"), ex + 5, 0, ez));
  const lousa = ctex("lousa", 1024, 400, (g) => { g.fillStyle = "#2f5d50"; g.fillRect(0, 0, 1024, 400); g.strokeStyle = "#8a5a3c"; g.lineWidth = 30; g.strokeRect(0, 0, 1024, 400); g.fillStyle = "rgba(255,255,255,.85)"; g.font = "64px Comic Sans MS, Arial"; g.fillText("2 + 2 = 4", 90, 150); g.fillText("Aula de Ciências", 90, 260); });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.95), new THREE.MeshLambertMaterial({ map: lousa })); lm.position.set(ex, 1.9, ez - 3.88); R.add(lm);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = ex - 2.8 + c * 2.8, z = ez - 0.8 + r * 2.2; R.add(box(1.2, 0.08, 0.7, cor("#d9a066"), x, 0.72, z)); for (const [dx, dz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) R.add(box(0.06, 0.72, 0.06, cor("#5c677d"), x + dx, 0, z + dz)); }
  // montanha que cresce no campo
  const montanha = new THREE.Group(); montanha.position.set(CAMPO[0] + 6, 0, CAMPO[2] - 14); R.add(montanha);
  const mm = new THREE.Mesh(new THREE.ConeGeometry(9, 14, 7), cor("#8aa57e")); mm.position.y = 7; mm.castShadow = mm.receiveShadow = true; montanha.add(mm);
  const nv = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.4, 7), cor("#f4f6fb")); nv.position.y = 12.1; montanha.add(nv);
  montanha.scale.set(1, 0.001, 1); montanha.visible = false;
  // auditório da escola: palco, cortinas e fileiras de cadeiras
  { const [ax, , az] = AUDITORIO;
    const ch2 = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), lam("pisoAud", () => ({ color: "#7a4a3a" }))); ch2.rotation.x = -Math.PI / 2; ch2.position.set(ax, 0.03, az + 2); ch2.receiveShadow = true; R.add(ch2);
    R.add(box(9, 0.7, 4, cor("#a8724a"), ax, 0, az - 2.4)); R.add(box(14, 6, 0.3, cor("#3d2b4f"), ax, 0, az - 4.6));
    for (const s of [-1, 1]) { R.add(box(2.2, 5.6, 0.4, cor("#c1121f"), ax + s * 3.6, 0.7, az - 3.9)); R.add(box(0.3, 6, 14, cor("#e9dcc9"), ax + s * 7, 0, az + 2)); }
    R.add(box(9.4, 0.9, 0.4, cor("#c1121f"), ax, 5.4, az - 3.9));
    const faixa = ctex("faixaAud", 1024, 160, (g) => { g.fillStyle = "#FFD21F"; g.fillRect(0, 0, 1024, 160); g.fillStyle = "#241726"; g.font = "900 92px Arial Black, Arial"; g.textAlign = "center"; g.fillText("FEIRA DE CIÊNCIAS", 512, 115); });
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.8), new THREE.MeshLambertMaterial({ map: faixa })); fm.position.set(ax, 4.4, az - 4.42); R.add(fm);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const x = ax - 4.5 + c * 1.5, z = az + 2.4 + r * 1.4; R.add(box(1.0, 0.45, 0.8, cor("#2E86F0"), x, 0, z)); R.add(box(1.0, 0.8, 0.15, cor("#2E86F0"), x, 0.45, z + 0.35)); } }
  // shopping: piso claro, três vitrines com letreiro e uma fonte no meio
  { const [sx, , sz] = SHOPPING;
    const ch3 = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), lam("pisoShop", () => ({ color: "#efe9df" }))); ch3.rotation.x = -Math.PI / 2; ch3.position.set(sx, 0.03, sz); ch3.receiveShadow = true; R.add(ch3);
    R.add(box(24, 7, 0.3, cor("#f4f1ea"), sx, 0, sz - 8));
    [["SORVETES", "#ff5fa2"], ["GAMES", "#2E86F0"], ["BRINQUEDOS", "#52b788"]].forEach(([nome, c], i) => {
      const x = sx - 7 + i * 7; R.add(box(6, 3.6, 0.2, cor("#bfe6ff"), x, 0, sz - 7.75)); R.add(box(6.2, 0.2, 0.4, cor(c), x, 3.6, sz - 7.7));
      const placa = ctex("placa" + nome, 768, 192, (g) => { g.fillStyle = c; g.fillRect(0, 0, 768, 192); g.fillStyle = "#fff"; g.font = "900 110px Arial Black, Arial"; g.textAlign = "center"; g.fillText(nome, 384, 140); });
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshLambertMaterial({ map: placa })); pm.position.set(x, 4.6, sz - 7.82); R.add(pm); });
    const fonte = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.6, 24), cor("#c9d7f2")); fonte.position.set(sx, 0.3, sz + 1); fonte.castShadow = fonte.receiveShadow = true; R.add(fonte);
    const ag = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.1, 24), cor("#7cc4ff")); ag.position.set(sx, 0.58, sz + 1); R.add(ag);
    for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.4), cor("#52b788")); v.position.set(sx + s * 9, 0.4, sz + 3); R.add(v); } }
  // laboratório secreto do vilão (escuro, telas azuis, mapa da cidade com alvo)
  { const [lx, , lz] = LAB;
    const ch4 = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), lam("pisoLab", () => ({ color: "#2b2d42" }))); ch4.rotation.x = -Math.PI / 2; ch4.position.set(lx, 0.03, lz); ch4.receiveShadow = true; R.add(ch4);
    R.add(box(12, 4, 0.3, cor("#3a3f5c"), lx, 0, lz - 4));
    const teto = new THREE.Mesh(new THREE.PlaneGeometry(12, 14), cor("#23263a")); teto.rotation.x = Math.PI / 2; teto.position.set(lx, 4, lz + 2); R.add(teto); for (const s2 of [-1, 1]) R.add(box(0.3, 4, 10, cor("#3a3f5c"), lx + s2 * 6, 0, lz));
    const mapa = ctex("mapaLab", 1024, 512, (g) => { g.fillStyle = "#0b1d3a"; g.fillRect(0, 0, 1024, 512); g.strokeStyle = "#3ad6ff"; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 40 + i * 55); g.lineTo(1024, 60 + i * 50); g.stroke(); g.beginPath(); g.moveTo(60 + i * 115, 0); g.lineTo(40 + i * 120, 512); g.stroke(); } g.strokeStyle = "#ff3b5c"; g.lineWidth = 14; g.beginPath(); g.arc(620, 250, 70, 0, 7); g.stroke(); g.beginPath(); g.moveTo(530, 250); g.lineTo(710, 250); g.moveTo(620, 160); g.lineTo(620, 340); g.stroke(); g.fillStyle = "#3ad6ff"; g.font = "900 60px Arial Black, Arial"; g.fillText("PLANO: CANCELAR AS FÉRIAS", 60, 490); });
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ map: mapa })); mp.position.set(lx, 2.2, lz - 3.82); R.add(mp);
    for (const s2 of [-1, 1]) { const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshBasicMaterial({ color: "#3ad6ff" })); tv.position.set(lx + s2 * 4.3, 2.4, lz - 3.82); R.add(tv); }
    R.add(box(3.4, 0.9, 1.2, cor("#5c677d"), lx, 0, lz - 2.4)); for (let i = 0; i < 6; i++) R.add(box(0.25, 0.08, 0.25, cor(["#ff3b5c", "#52b788", "#FFD21F"][i % 3]), lx - 1.2 + i * 0.48, 0.9, lz - 2.2)); }
  // parque infantil: gramado, escorregador, balanço e caixa de areia
  { const [px, , pz] = PARQUE;
    const ar = new THREE.Mesh(new THREE.CircleGeometry(4, 32), cor("#f2d49b")); ar.rotation.x = -Math.PI / 2; ar.position.set(px + 4, 0.05, pz - 2); R.add(ar);
    R.add(box(0.2, 2.6, 0.2, cor("#e63946"), px - 4, 0, pz - 3)); R.add(box(0.2, 2.6, 0.2, cor("#e63946"), px - 1, 0, pz - 3)); R.add(box(3.2, 0.2, 0.2, cor("#e63946"), px - 2.5, 2.6, pz - 3));
    for (const x of [px - 3.3, px - 1.7]) { R.add(box(0.03, 1.9, 0.03, cor("#5c677d"), x - 0.3, 0.7, pz - 3)); R.add(box(0.03, 1.9, 0.03, cor("#5c677d"), x + 0.3, 0.7, pz - 3)); R.add(box(0.7, 0.08, 0.3, cor("#FFD21F"), x, 0.62, pz - 3)); }
    R.add(box(1.2, 2.2, 1.2, cor("#2E86F0"), px + 1.5, 0, pz - 5)); const esc = box(0.9, 0.12, 3.6, cor("#FFD21F"), px + 1.5, 0, pz - 3); esc.rotation.x = -0.6; esc.position.y = 1.1; R.add(esc);
    for (let i = 0; i < 8; i++) { const a = i * 0.8; const tr = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), cor(i % 2 ? "#52b788" : "#40916c")); tr.position.set(px + Math.cos(a) * 11, 2.6, pz - 9 + Math.sin(a) * 3); tr.castShadow = true; R.add(tr); R.add(box(0.3, 1.6, 0.3, cor("#7a4a2a"), tr.position.x, 0, tr.position.z)); } }
  // bairro de prédios atrás da praça (para o gigante)
  { const pal = [["#f2c38b", "#6a8fb8"], ["#e8a598", "#3f6fb5"], ["#bfe3d0", "#c25a3a"], ["#c9d7f2", "#8c3b4a"], ["#f7e0a3", "#5d7a3a"]];
    [[16, 66, 12], [24, 86, 11], [62, 64, 13], [58, 88, 10], [8, 78, 14], [72, 78, 12], [34, 98, 13], [50, 100, 11]].forEach(([x, z, h], i) => {
      const [w, c] = pal[i % 5], m = lam("facBairro" + i, () => ({ map: facadeHD("bairro" + i, 9, h, { wall: w, shutter: c }) })), tp = cor("#8d8a96");
      const b = new THREE.Mesh(new THREE.BoxGeometry(9, h, 9), [m, m, tp, tp, m, m]); b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; R.add(b); }); }
  // QUADRA poliesportiva da escola: piso verde com linhas, gols, grade, arquibancada e muro grafitado
  { const [qx, , qz] = QUADRA;
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), cor("#9aa3ad")); chao.rotation.x = -Math.PI / 2; chao.position.set(qx, 0.01, qz); chao.receiveShadow = true; R.add(chao);
    const piso = ctex("pisoQuadra", 640, 1024, (g) => { g.fillStyle = "#3f8f5a"; g.fillRect(0, 0, 640, 1024); g.fillStyle = "#c8553d"; g.fillRect(40, 40, 560, 944); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(40, 40, 560, 944); g.beginPath(); g.moveTo(40, 512); g.lineTo(600, 512); g.stroke(); g.beginPath(); g.arc(320, 512, 90, 0, 7); g.stroke(); g.beginPath(); g.arc(320, 40, 160, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(320, 984, 160, Math.PI, 2 * Math.PI); g.stroke(); });
    const pq = new THREE.Mesh(new THREE.PlaneGeometry(15, 24), new THREE.MeshLambertMaterial({ map: piso })); pq.rotation.x = -Math.PI / 2; pq.position.set(qx, 0.03, qz); pq.receiveShadow = true; R.add(pq);
    // gols nas pontas (eixo z)
    for (const s of [-1, 1]) { const gz = qz + s * 11.6; R.add(box(0.15, 2, 0.15, cor("#ffffff"), qx - 1.5, 0, gz)); R.add(box(0.15, 2, 0.15, cor("#ffffff"), qx + 1.5, 0, gz)); R.add(box(3.15, 0.15, 0.15, cor("#ffffff"), qx, 2, gz));
      const rede = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 })); rede.position.set(qx, 1, gz + s * 0.8); R.add(rede); }
    // grade alta nas laterais e no fundo
    for (let z = qz - 13; z <= qz + 13; z += 2.6) for (const s of [-1, 1]) R.add(box(0.12, 4, 0.12, cor("#4a5568"), qx + s * 9, 0, z));
    for (const s of [-1, 1]) { const gr = new THREE.Mesh(new THREE.PlaneGeometry(26, 4), new THREE.MeshLambertMaterial({ color: "#6b7a8f", transparent: true, opacity: 0.25, side: THREE.DoubleSide })); gr.rotation.y = Math.PI / 2; gr.position.set(qx + s * 9, 2, qz); R.add(gr); }
    // muro grafitado no fundo (-z)
    const graf = ctex("grafite", 1536, 384, (g) => { g.fillStyle = "#e9e3d5"; g.fillRect(0, 0, 1536, 384); const cs = ["#ff5fa2", "#2E86F0", "#FFD21F", "#52b788", "#9b5de5", "#ff8c3a"]; for (let i = 0; i < 26; i++) { g.fillStyle = cs[i % 6]; g.beginPath(); g.ellipse((i * 211) % 1536, 120 + (i * 97) % 220, 60 + (i % 4) * 30, 40 + (i % 3) * 20, i, 0, 7); g.fill(); } g.font = "900 150px Arial Black, Arial"; g.textAlign = "center"; g.lineWidth = 16; g.strokeStyle = "#241726"; g.strokeText("RECREIO", 768, 250); g.fillStyle = "#ffffff"; g.fillText("RECREIO", 768, 250); });
    const muro = new THREE.Mesh(new THREE.BoxGeometry(30, 4, 0.5), [cor("#d8d0bf"), cor("#d8d0bf"), cor("#bdb5a5"), cor("#bdb5a5"), new THREE.MeshLambertMaterial({ map: graf }), cor("#d8d0bf")]); muro.position.set(qx, 2, qz - 14); muro.receiveShadow = true; R.add(muro);
    // arquibancada lateral (degraus)
    for (let k = 0; k < 4; k++) R.add(box(1.0, 0.45 * (k + 1), 18, cor(["#2E86F0", "#FFD21F", "#2E86F0", "#FFD21F"][k]), qx - 10.2 - k, 0, qz));
    // árvores e prédio da escola atrás do muro
    const esc = lam("facEscolaQ", () => ({ map: facadeHD("escolaQ", 30, 10, { wall: "#f2c38b", shutter: "#2E86F0" }) })); const eb = new THREE.Mesh(new THREE.BoxGeometry(30, 10, 8), [esc, esc, cor("#8d8a96"), cor("#8d8a96"), esc, esc]); eb.position.set(qx + 4, 5, qz - 24); R.add(eb);
    for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(2, 10, 8), cor(i % 2 ? "#52b788" : "#40916c")); t.position.set(qx - 14 + i * 6, 4.4, qz - 17); t.castShadow = true; R.add(t); R.add(box(0.35, 2.8, 0.35, cor("#7a4a2a"), t.position.x, 0, t.position.z)); } }
  // FERRO-VELHO: chão de terra, pilhas de sucata, carros velhos, guindaste e cerca de zinco
  { const [fx2, , fz] = FERRO;
    const terra = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), cor("#a9865b")); terra.rotation.x = -Math.PI / 2; terra.position.set(fx2, 0.02, fz); terra.receiveShadow = true; R.add(terra);
    const sucata = ["#8d949c", "#b5651d", "#5c677d", "#c1121f", "#2E86F0", "#6b705c", "#a8a29e", "#d4a017"];
    const pilha = (cx, cz, n, h) => { for (let i = 0; i < n; i++) { const w = 0.6 + ((i * 37) % 10) / 8, b = box(w, 0.4 + ((i * 53) % 7) / 10, w * 0.8, cor(sucata[i % 8]), cx + Math.sin(i * 2.3) * (h - i * h / n) * 0.7, (i / n) * h, cz + Math.cos(i * 1.7) * (h - i * h / n) * 0.5); b.rotation.set(i * 0.4, i * 0.9, i * 0.3); b.castShadow = true; R.add(b); } };
    pilha(fx2 - 7, fz - 7, 40, 4.5); pilha(fx2 + 7, fz - 8, 36, 4); pilha(fx2 - 12, fz + 1, 22, 2.5); pilha(fx2 + 12, fz - 1, 26, 3);
    // carros velhos empilhados
    [["#2a9d8f", -3, -10, 0], ["#e76f51", -3, -10, 1.2], ["#e9c46a", 3.5, -11, 0], ["#8d949c", 12, -5, 0]].forEach(([c2, dx, dz, y], i) => { const car = box(3.4, 1.1, 1.7, cor(c2), fx2 + dx, y, fz + dz); car.rotation.y = 0.2 * (i - 1.5); car.castShadow = true; R.add(car); const cab = box(1.8, 0.7, 1.5, cor(c2), fx2 + dx - 0.2, y + 1.1, fz + dz); cab.rotation.y = car.rotation.y; R.add(cab); });
    // guindaste
    R.add(box(0.6, 12, 0.6, cor("#FFD21F"), fx2 + 9, 0, fz - 14)); const braco = box(12, 0.5, 0.5, cor("#FFD21F"), fx2 + 4, 12, fz - 14); R.add(braco); R.add(box(0.05, 5, 0.05, cor("#241726"), fx2, 7, fz - 14)); R.add(box(2, 0.2, 2, cor("#5c677d"), fx2, 6.8, fz - 14));
    // cerca de zinco no fundo e nas laterais
    for (let i = -10; i <= 10; i++) { const p = box(2.1, 3.2, 0.12, cor(i % 2 ? "#9aa5b1" : "#7d8794"), fx2 + i * 2, 0, fz - 18); R.add(p); }
    for (const s of [-1, 1]) for (let i = -6; i <= 6; i++) R.add(box(0.12, 3.2, 2.1, cor(i % 2 ? "#9aa5b1" : "#7d8794"), fx2 + s * 20, 0, fz - 6 + i * 2));
    const placaF = ctex("placaFerro", 1024, 256, (g) => { g.fillStyle = "#c1121f"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#fff"; g.font = "900 120px Arial Black, Arial"; g.textAlign = "center"; g.fillText("FERRO-VELHO", 512, 170); });
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshLambertMaterial({ map: placaF })); pf.position.set(fx2 - 2, 4.2, fz - 17.9); R.add(pf); R.add(box(0.2, 4.2, 0.2, cor("#5c677d"), fx2 - 4.8, 0, fz - 17.8)); R.add(box(0.2, 4.2, 0.2, cor("#5c677d"), fx2 + 0.8, 0, fz - 17.8)); }
  // MIRANTE no alto do morro: gramado, cerca de madeira, banco, árvore e serra de montanhas ao fundo
  { const [mx, , mz] = MIRANTE;
    const gr = new THREE.Mesh(new THREE.CircleGeometry(30, 40), cor("#6fae4b")); gr.rotation.x = -Math.PI / 2; gr.position.set(mx, 0.02, mz); gr.receiveShadow = true; R.add(gr);
    for (let x = -9; x <= 9; x += 1.5) R.add(box(0.18, 1.1, 0.18, cor("#8a5a3c"), mx + x, 0, mz - 3)); for (const y of [0.5, 0.95]) R.add(box(18.2, 0.12, 0.1, cor("#a0693f"), mx, y, mz - 3));
    R.add(box(2.2, 0.12, 0.6, cor("#a0693f"), mx + 4, 0.48, mz + 1)); for (const d of [-0.9, 0.9]) R.add(box(0.12, 0.48, 0.5, cor("#5c3a24"), mx + 4 + d, 0, mz + 1));
    const copa = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), cor("#40916c")); copa.position.set(mx - 6, 4.3, mz - 1); copa.castShadow = true; R.add(copa); R.add(box(0.45, 3.2, 0.45, cor("#7a4a2a"), mx - 6, 0, mz - 1));
    // vale lá embaixo e cidadezinha
    const vale = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), cor("#8fbf6a")); vale.rotation.x = -Math.PI / 2; vale.position.set(mx, -14, mz - 110); R.add(vale);
    for (let i = 0; i < 30; i++) R.add(box(2 + (i % 3), 2 + (i * 7) % 5, 2, cor(["#f2c38b", "#e8a598", "#c9d7f2", "#f7e0a3"][i % 4]), mx - 40 + (i * 37) % 80, -14, mz - 40 - (i * 23) % 30));
    // serra (cones) ao fundo
    // montanha-alvo: inteira (pico) e cortada (sem o topo)
    const alvo = { pico: new THREE.Mesh(new THREE.ConeGeometry(22, 40, 9), cor("#6c5b7b")), cortado: new THREE.Group() };
    alvo.pico.position.set(mx + 2, -14 + 20, mz - 60); alvo.pico.castShadow = true; R.add(alvo.pico);
    const nvA = new THREE.Mesh(new THREE.ConeGeometry(6.6, 12, 9), cor("#f4f6fb")); nvA.position.set(0, 14, 0); alvo.pico.add(nvA);
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 22, 22.7, 9), cor("#6c5b7b")); tronco.position.y = -14 + 11.35; alvo.cortado.add(tronco);
    const borda = new THREE.Mesh(new THREE.TorusGeometry(9.3, 0.9, 8, 24), new THREE.MeshBasicMaterial({ color: "#c77dff" })); borda.rotation.x = Math.PI / 2; borda.position.y = -14 + 22.7; alvo.cortado.add(borda);
    alvo.cortado.position.set(mx + 2, 0, mz - 60); alvo.cortado.visible = false; R.add(alvo.cortado); MUNDO_ALVO.v = alvo;
    [[-60, 38, 24], [-25, 30, 20], [35, 34, 22], [70, 42, 26], [-95, 30, 20], [100, 28, 18]].forEach(([dx, h, r], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), cor(["#7d6b91", "#6c5b7b", "#85739a"][i % 3])); m.position.set(mx + dx, -14 + h / 2, mz - 120 - (i % 2) * 15); R.add(m); const nv2 = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, h * 0.3, 8), cor("#f4f6fb")); nv2.position.set(m.position.x, -14 + h * 0.85, m.position.z); R.add(nv2); }); }
  // CORREDOR da escola: piso quadriculado, armários coloridos dos dois lados, portas, mural, luzes no teto e janela no fundo
  { const [cx, , cz] = CORREDOR;
    const xadrez = ctex("pisoCorr", 256, 1024, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? "#e9e4d8" : "#c9d3de"; g.fillRect(i * 64, j * 64, 64, 64); } });
    const ch5 = new THREE.Mesh(new THREE.PlaneGeometry(5, 26), new THREE.MeshLambertMaterial({ map: xadrez })); ch5.rotation.x = -Math.PI / 2; ch5.position.set(cx, 0.03, cz - 8); ch5.receiveShadow = true; R.add(ch5);
    for (const s2 of [-1, 1]) { R.add(box(0.2, 4, 26, cor("#f3e6c4"), cx + s2 * 2.6, 0, cz - 8)); R.add(box(0.05, 0.25, 26, cor("#2E86F0"), cx + s2 * 2.48, 2.3, cz - 8)); }
    const teto = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 26), cor("#f4f1ea")); teto.rotation.x = Math.PI / 2; teto.position.set(cx, 4, cz - 8); R.add(teto);
    for (let k = 0; k < 6; k++) { const lz = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); lz.rotation.x = Math.PI / 2; lz.position.set(cx, 3.98, cz + 2 - k * 4); R.add(lz); }
    // armários (fileira de portinhas com respiro e cadeado)
    const arm = ctex("armario", 128, 384, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 384); g.fillStyle = "rgba(0,0,0,.25)"; for (let k = 0; k < 4; k++) g.fillRect(30, 30 + k * 14, 68, 6); g.fillStyle = "#c0c7d1"; g.fillRect(96, 180, 14, 30); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 6; g.strokeRect(3, 3, 122, 378); });
    const cores = ["#e63946", "#2E86F0", "#FFD21F", "#52b788", "#9b5de5"];
    for (const s2 of [-1, 1]) for (let k = 0; k < 26; k++) { const z2 = cz + 3 - k * 0.62; if (k % 9 === 4) continue; const m = new THREE.MeshLambertMaterial({ map: arm, color: cores[(k + (s2 > 0 ? 2 : 0)) % 5] }); const a = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.9, 0.6), [m, m, cor("#5c677d"), cor("#5c677d"), m, m]); a.position.set(cx + s2 * 2.27, 0.95, z2); a.castShadow = a.receiveShadow = true; R.add(a); }
    // portas das salas nos vãos
    for (const s2 of [-1, 1]) for (const k of [4, 13, 22]) { const z2 = cz + 3 - k * 0.62; R.add(box(0.12, 2.3, 1.1, cor("#8a5a3c"), cx + s2 * 2.48, 0, z2)); const pl = ctex("salaN" + k + s2, 128, 64, (g) => { g.fillStyle = "#2E86F0"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#fff"; g.font = "900 40px Arial"; g.textAlign = "center"; g.fillText("SALA " + (k / 3 + (s2 > 0 ? 1 : 2) | 0), 64, 46); }); const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshLambertMaterial({ map: pl })); pm.position.set(cx + s2 * 2.42, 2.55, z2); pm.rotation.y = -s2 * Math.PI / 2; R.add(pm); }
    // mural com cartazes
    const mural = ctex("mural", 512, 256, (g) => { g.fillStyle = "#b5835a"; g.fillRect(0, 0, 512, 256); const cs = ["#fff3b0", "#ffd6e0", "#cdeac0", "#bde0fe", "#ffffff"]; for (let k = 0; k < 7; k++) { g.save(); g.translate(40 + k * 68, 60 + (k % 2) * 80); g.rotate((k % 3 - 1) * 0.12); g.fillStyle = cs[k % 5]; g.fillRect(0, 0, 60, 80); g.fillStyle = "#e63946"; g.beginPath(); g.arc(30, 6, 5, 0, 7); g.fill(); g.restore(); } });
    const mu = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshLambertMaterial({ map: mural })); mu.position.set(cx - 2.48, 2.7, cz - 5.5); mu.rotation.y = Math.PI / 2; R.add(mu);
    // fundo: parede com janelão claro
    R.add(box(5.4, 4, 0.2, cor("#f3e6c4"), cx, 0, cz - 21)); const jan = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), new THREE.MeshBasicMaterial({ color: "#cfe9ff" })); jan.position.set(cx, 2, cz - 20.88); R.add(jan);
    R.add(box(5.4, 4, 0.2, cor("#f3e6c4"), cx, 0, cz + 5.2)); }
  return { ...W, montanha };
}
