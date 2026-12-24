// Mundo do kit de poderes: a cidade do Short 1 + casa da família com quintal (75,0,32), sala de aula (250,0,200),
// campo aberto (40,0,80) com montanha que cresce. Interiores herdados: hospital z=300, quarto 200, cozinha 215, banheiro 230.
import * as THREE from "three";
import { lam } from "../../kit/motor.js";
import { facadeHD, roofHD, planksHD, ctex } from "../../kit/paint.js";
import { construir as cidade } from "../../coracao/web/world.js";
const box = (w, h, d, m, x, y, z, ry = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z); g.rotation.y = ry; g.castShadow = g.receiveShadow = true; return g; };
const cor = (c) => lam("c" + c, () => ({ color: c }));
export const CASA = [75, 0, 32], PORTA = [75, 0, 36.9], QUINTAL = [75, 0, 40], ESCOLA = [250, 0, 200], CAMPO = [40, 0, 80], AUDITORIO = [300, 0, 200], SHOPPING = [360, 0, 200], LAB = [440, 0, 200], PARQUE = [-60, 0, 60], QUADRA = [820, 0, 200], FERRO = [620, 0, 200], MIRANTE = [720, 0, 200], BAR = [920, 0, 200], COZ = [1020, 0, 200], SALA = [1120, 0, 200], RUA2 = [1240, 0, 200], BAN = [1340, 0, 200], PAT = [1460, 0, 200], GEL = [1580, 0, 200], MQ = [1700, 0, 200], MR = [1780, 0, 200], MZ = [1880, 0, 200], RP = [1980, 0, 200], RF = [2080, 0, 200], RA = [2180, 0, 200], RQ = [2280, 0, 200], XR = [2380, 0, 200], XF = [2480, 0, 200], XA = [2580, 0, 200], XD = [2680, 0, 200], XT = [2780, 0, 200];
export const EXP = { portaE: null, portaD: null };
/** portas do banheiro (a real e a do lado espelhado): as cenas giram .rotation.y */
export const BAN_PORTA = { v: [] };
export const GEL_LUZ = { v: [] };
export const MUT = { onibus: null };
/** pontos de ancoragem das cenas declarativas (y = altura do chão do lugar) */
export const LUGAR = { quintal: [75, 0, 40], porta: [75, 0, 37.2], rua: [0, 0, 2], praca: [40, 0, 22], campo: [40, 0, 84], escola: [250, 0, 202.4], palco: [300, 0.7, 197.6], plateia: [300, 0, 203], shopping: [360, 0, 199], quarto: [200, 0, 201], cozinha: [215, 0, 201], banheiro: [230, 0, 200], hospital: [0, 0, 300], ceu: [75, 16, 42], telhado: [75, 9.6, 34] };
export const MUNDO_ALVO = { v: null };
/** bolas de sinuca 3D do BAR: [branca, 1..8]; as cenas posicionam a cada quadro */
export const BAR_BOLAS = { v: [], y: 0 };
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
  // BARZINHO com mesa de sinuca: piso de taco, parede quente, balcão com garrafas, luminária sobre a mesa, bolas 3D móveis
  { const [bx, , bz] = BAR;
    const pisoB = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), lam("pisoBar", () => ({ map: planksHD() }))); pisoB.rotation.x = -Math.PI / 2; pisoB.position.set(bx, 0.03, bz); pisoB.receiveShadow = true; R.add(pisoB);
    R.add(box(14, 1.3, 0.3, cor("#3e1d12"), bx, 0, bz - 4.5)); R.add(box(14, 3.2, 0.3, cor("#7a3522"), bx, 1.3, bz - 4.5));
    for (const s2 of [-1, 1]) { R.add(box(0.3, 1.3, 12, cor("#3e1d12"), bx + s2 * 7, 0, bz)); R.add(box(0.3, 3.2, 12, cor("#7a3522"), bx + s2 * 7, 1.3, bz)); }
    const tetoB = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), cor("#3a1d14")); tetoB.rotation.x = Math.PI / 2; tetoB.position.set(bx, 4.5, bz); R.add(tetoB);
    // balcão e prateleira de garrafas (sem texto)
    R.add(box(3.6, 1.1, 0.8, cor("#7a4a2a"), bx - 4.6, 0, bz - 3.6)); R.add(box(3.8, 0.1, 0.95, cor("#a0693f"), bx - 4.6, 1.1, bz - 3.6));
    R.add(box(3.6, 0.08, 0.3, cor("#7a4a2a"), bx - 4.6, 2.0, bz - 4.2)); R.add(box(3.6, 0.08, 0.3, cor("#7a4a2a"), bx - 4.6, 2.6, bz - 4.2));
    for (let i = 0; i < 12; i++) { const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), cor(["#2a9d8f", "#e9c46a", "#c1121f", "#52b788", "#8d5524", "#f4a261"][i % 6])); g2.position.set(bx - 6.1 + (i % 6) * 0.6, 2.29 + Math.floor(i / 6) * 0.6, bz - 4.2); R.add(g2); }
    for (let i = 0; i < 3; i++) { const bq = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.7, 12), cor("#c1121f")); bq.position.set(bx - 5.6 + i * 1.0, 0.35, bz - 2.7); R.add(bq); const as = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14), cor("#e63946")); as.position.set(bq.position.x, 0.74, bq.position.z); R.add(as); }
    // mesa de sinuca (comprida em x), tampo a 0.86
    const mx2 = bx + 0.5, mz2 = bz - 0.6, TOP = 0.86; BAR_BOLAS.y = TOP; BAR_BOLAS.mesa = [mx2, mz2];
    R.add(box(2.9, 0.62, 1.6, cor("#5a3018"), mx2, 0.12, mz2)); for (const [dx, dz] of [[-1.25, -0.6], [1.25, -0.6], [-1.25, 0.6], [1.25, 0.6]]) R.add(box(0.2, 0.2, 0.2, cor("#3a1d0e"), mx2 + dx, 0, mz2 + dz));
    R.add(box(2.6, 0.06, 1.3, cor("#1f8a4c"), mx2, TOP - 0.06, mz2));
    for (const s2 of [-1, 1]) { R.add(box(2.9, 0.12, 0.15, cor("#7a4a2a"), mx2, TOP - 0.06, mz2 + s2 * 0.72)); R.add(box(0.15, 0.12, 1.6, cor("#7a4a2a"), mx2 + s2 * 1.37, TOP - 0.06, mz2)); }
    for (const [dx, dz] of [[-1.28, -0.63], [0, -0.66], [1.28, -0.63], [-1.28, 0.63], [0, 0.66], [1.28, 0.63]]) { const cc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 14), cor("#0d0d0d")); cc.position.set(mx2 + dx, TOP + 0.005, mz2 + dz); R.add(cc); }
    // luminária
    R.add(box(0.04, 1.3, 0.04, cor("#241726"), mx2, 3.2, mz2)); const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.7, 0.35, 16, 1, true), cor("#2a9d8f")); lp.position.set(mx2, 3.05, mz2); R.add(lp);
    const lb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff3b0" })); lb.position.set(mx2, 2.9, mz2); R.add(lb);
    const cores = ["#ffffff", "#FFD21F", "#2E86F0", "#e63946", "#7b2cbf", "#ff8c3a", "#2a9d8f", "#8c1c13", "#111111"];
    cores.forEach((c2) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), cor(c2)); b.castShadow = true; b.position.set(mx2, TOP + 0.065, mz2); R.add(b); BAR_BOLAS.v.push(b); }); }

  // ===== cenários do vídeo "voltar no tempo" (próprios): cozinha colorida, sala de aula clara, rua de bairro com golzinhos =====
  const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
  { const [cx, , cz] = COZ;
    const ladr = ctex("ladrCoz", 512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#fff6e6" : "#e8604c"; g.fillRect(i * 64, j * 64, 64, 64); } });
    const pisoC = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshLambertMaterial({ map: ladr })); ladr.repeat.set(3, 2.5); pisoC.rotation.x = -Math.PI / 2; pisoC.position.set(cx, 0.03, cz); pisoC.receiveShadow = true; R.add(pisoC);
    const paredeA = cor("#ffd166"), azulej = ctex("azulejoCoz", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#9ad7e6"; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } g.fillStyle = "#4cc9f0"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 9, 0, 7); g.fill(); } });
    azulej.repeat.set(8, 1);
    R.add(box(12, 4, 0.3, paredeA, cx, 0, cz - 4.5)); for (const s2 of [-1, 1]) R.add(box(0.3, 4, 10, paredeA, cx + s2 * 6, 0, cz));
    const faixa = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.75), new THREE.MeshLambertMaterial({ map: azulej })); faixa.position.set(cx, 1.3, cz - 4.33); R.add(faixa);
    const tetoC = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), cor("#fff8ec")); tetoC.rotation.x = Math.PI / 2; tetoC.position.set(cx, 4, cz); R.add(tetoC);
    R.add(box(12, 0.12, 0.34, cor("#ffffff"), cx, 0, cz - 4.3));
    // bancada: armários de baixo laranja, tampo branco, armários de cima turquesa
    for (let i = 0; i < 6; i++) { const x = cx - 5.2 + i * 0.85; R.add(box(0.82, 0.86, 0.62, cor("#f4845f"), x, 0.04, cz - 3.95)); R.add(box(0.05, 0.22, 0.04, cor("#3a2a20"), x + 0.25, 0.55, cz - 3.62)); }
    R.add(box(5.2, 0.08, 0.72, cor("#f7f7f2"), cx - 3.07, 0.9, cz - 3.95));
    for (let i = 0; i < 4; i++) R.add(box(0.82, 0.7, 0.38, cor("#2ec4b6"), cx - 5.2 + i * 0.85, 1.85, cz - 4.15));
    // fogão com 4 bocas e forno
    R.add(box(0.9, 0.9, 0.66, cor("#e9ecef"), cx - 1.35, 0.02, cz - 3.95)); R.add(box(0.9, 0.04, 0.66, cor("#212529"), cx - 1.35, 0.92, cz - 3.95));
    R.add(box(0.7, 0.45, 0.02, cor("#343a40"), cx - 1.35, 0.25, cz - 3.61));
    for (const [dx, dz] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), cor("#6c757d")); q.position.set(cx - 1.35 + dx, 0.97, cz - 3.95 + dz); R.add(q); }
    // geladeira azul clara
    R.add(box(0.95, 2.05, 0.75, cor("#8ecae6"), cx + 0.1, 0, cz - 3.85)); R.add(box(0.95, 0.02, 0.02, cor("#5a8fa8"), cx + 0.1, 1.35, cz - 3.47)); R.add(box(0.05, 0.45, 0.05, cor("#e9ecef"), cx - 0.27, 1.45, cz - 3.45)); R.add(box(0.05, 0.6, 0.05, cor("#e9ecef"), cx - 0.27, 0.6, cz - 3.45));
    for (const [dx, dy, c2] of [[0.25, 1.7, "#e63946"], [0.05, 1.55, "#FFD21F"], [0.3, 1.0, "#52b788"]]) R.add(box(0.12, 0.12, 0.02, cor(c2), cx + dx, dy, cz - 3.46));
    // janela com céu e cortinas
    R.add(box(2.2, 1.5, 0.08, cor("#ffffff"), cx + 2.9, 1.2, cz - 4.32)); const ceu = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.25), basic("#8fd3ff")); ceu.position.set(cx + 2.9, 1.95, cz - 4.26); R.add(ceu);
    R.add(box(0.06, 1.25, 0.05, cor("#ffffff"), cx + 2.9, 1.32, cz - 4.24)); R.add(box(1.95, 0.06, 0.05, cor("#ffffff"), cx + 2.9, 1.92, cz - 4.24));
    for (const s2 of [-1, 1]) R.add(box(0.45, 1.75, 0.06, cor("#e63946"), cx + 2.9 + s2 * 1.25, 1.05, cz - 4.2));
    // vasinhos e pote de temperos na bancada
    for (let i = 0; i < 3; i++) { R.add(box(0.18, 0.18, 0.18, cor("#bc6c25"), cx - 4.9 + i * 0.35, 0.94, cz - 4.05)); const fo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), cor("#52b788")); fo.position.set(cx - 4.9 + i * 0.35, 1.25, cz - 4.05); R.add(fo); }
    // mesa com toalha xadrez e cadeiras
    const xadrez = ctex("xadrezCoz", 256, 256, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(230,57,70,.85)"; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); } });
    const tampo = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 1.1), new THREE.MeshLambertMaterial({ map: xadrez })); tampo.position.set(cx + 3.2, 0.78, cz - 1.2); tampo.castShadow = true; R.add(tampo);
    for (const [dx, dz] of [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]]) R.add(box(0.06, 0.75, 0.06, cor("#7a4a2a"), cx + 3.2 + dx, 0, cz - 1.2 + dz));
    for (const dx of [-0.5, 0.5]) { R.add(box(0.45, 0.06, 0.45, cor("#2ec4b6"), cx + 3.2 + dx, 0.45, cz - 2.0)); R.add(box(0.45, 0.55, 0.05, cor("#2ec4b6"), cx + 3.2 + dx, 0.48, cz - 2.22)); }
    // luminária pendente
    R.add(box(0.03, 0.9, 0.03, cor("#241726"), cx + 3.2, 3.1, cz - 1.2)); const cup = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.3, 16, 1, true), cor("#FFD21F")); cup.position.set(cx + 3.2, 3.0, cz - 1.2); R.add(cup);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), basic("#fff3b0")); lamp.position.set(cx + 3.2, 2.88, cz - 1.2); R.add(lamp);
    // porta da cozinha (onde a mãe aparece) na parede direita
    R.add(box(0.1, 2.3, 1.1, cor("#ffffff"), cx + 5.85, 0, cz + 1.8)); R.add(box(0.06, 2.15, 0.95, cor("#a0522d"), cx + 5.8, 0, cz + 1.8)); }
  { const [sx, , sz] = SALA;
    const pisoS = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), lam("pisoSala2", () => ({ map: planksHD() }))); pisoS.rotation.x = -Math.PI / 2; pisoS.position.set(sx, 0.03, sz); pisoS.receiveShadow = true; R.add(pisoS);
    R.add(box(12, 1.1, 0.3, cor("#3a86ff"), sx, 0, sz - 4.5)); R.add(box(12, 2.9, 0.3, cor("#fff3d6"), sx, 1.1, sz - 4.5));
    for (const s2 of [-1, 1]) { R.add(box(0.3, 1.1, 10, cor("#3a86ff"), sx + s2 * 6, 0, sz)); R.add(box(0.3, 2.9, 10, cor("#fff3d6"), sx + s2 * 6, 1.1, sz)); }
    const tetoS = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), cor("#ffffff")); tetoS.rotation.x = Math.PI / 2; tetoS.position.set(sx, 4, sz); R.add(tetoS);
    for (const dx of [-2.5, 2.5]) for (const dz of [-2, 1.5]) { const lm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.3), basic("#fffbe6")); lm.position.set(sx + dx, 3.96, sz + dz); R.add(lm); }
    const quadroN = ctex("lousaSala2", 1024, 400, (g) => { g.fillStyle = "#2d6a4f"; g.fillRect(0, 0, 1024, 400); g.strokeStyle = "#bc6c25"; g.lineWidth = 34; g.strokeRect(0, 0, 1024, 400); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 7; g.beginPath(); g.arc(230, 190, 90, 0, 7); g.moveTo(140, 190); g.lineTo(320, 190); g.moveTo(230, 100); g.lineTo(230, 280); g.stroke(); g.beginPath(); g.moveTo(480, 280); g.lineTo(600, 110); g.lineTo(720, 280); g.closePath(); g.stroke(); g.beginPath(); for (let x = 760; x < 960; x += 4) g.lineTo(x, 190 + Math.sin(x / 18) * 50); g.stroke(); });
    const lousa2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.0), new THREE.MeshLambertMaterial({ map: quadroN })); lousa2.position.set(sx, 2.0, sz - 4.33); R.add(lousa2);
    // janelas com céu na parede esquerda
    for (const dz of [-2.2, 0.8]) { R.add(box(0.08, 1.6, 1.9, cor("#ffffff"), sx - 5.83, 1.3, sz + dz)); const c3 = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.4), basic("#9bdcff")); c3.rotation.y = Math.PI / 2; c3.position.set(sx - 5.78, 2.1, sz + dz); R.add(c3); }
    // cartazes coloridos
    [["#ff006e", -3.9, 2.4], ["#ffbe0b", 3.9, 2.4], ["#8338ec", 4.9, 1.6]].forEach(([c2, dx, y]) => R.add(box(0.9, 0.7, 0.03, cor(c2), sx + dx, y, sz - 4.32)));
    // mesa do professor e carteiras
    R.add(box(1.8, 0.78, 0.8, cor("#8d5524"), sx + 2.4, 0, sz - 2.9)); R.add(box(1.9, 0.06, 0.9, cor("#b07040"), sx + 2.4, 0.78, sz - 2.9));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = sx - 2.6 + c * 2.4, z = sz - 1.3 + r * 1.7; R.add(box(1.1, 0.06, 0.62, cor("#ff9f1c"), x, 0.72, z)); for (const [dx, dz] of [[-0.48, -0.25], [0.48, -0.25], [-0.48, 0.25], [0.48, 0.25]]) R.add(box(0.05, 0.72, 0.05, cor("#3a86ff"), x + dx, 0, z + dz)); R.add(box(0.42, 0.05, 0.42, cor("#3a86ff"), x, 0.44, z + 0.55)); }
    // porta (corredor) à direita
    R.add(box(0.1, 2.3, 1.1, cor("#ffffff"), sx + 5.85, 0, sz + 2.6)); R.add(box(0.06, 2.15, 0.95, cor("#ff6b35"), sx + 5.8, 0, sz + 2.6)); }
  { const [rx, , rz] = RUA2;
    const asf = ctex("asfRua2", 512, 512, (g, r) => { g.fillStyle = "#5c5f66"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; g.fillRect(r() * 512, r() * 512, 3, 3); } });
    asf.repeat.set(6, 3); const ch2 = new THREE.Mesh(new THREE.PlaneGeometry(36, 12), new THREE.MeshLambertMaterial({ map: asf })); ch2.rotation.x = -Math.PI / 2; ch2.position.set(rx, 0.02, rz); ch2.receiveShadow = true; R.add(ch2);
    for (let x = -16; x < 16; x += 2.4) R.add(box(1.2, 0.01, 0.14, cor("#ffffff"), rx + x, 0.02, rz + 0.6));
    R.add(box(36, 0.18, 2.4, cor("#d9d4c7"), rx, 0, rz - 5.2)); R.add(box(36, 0.18, 2.4, cor("#d9d4c7"), rx, 0, rz + 7.2));
    const casas = ["#ff8fab", "#ffd166", "#90e0ef", "#95d5b2", "#f4a261", "#cdb4db", "#ffadad", "#a0c4ff"];
    casas.forEach((c2, i) => { const w = 4.4, x = rx - 15.4 + i * w, h = 3.6 + (i % 3) * 0.9; const fm = lam("facRua2" + i, () => ({ map: facadeHD("rua2_" + i, w, h, { wall: c2, shutter: ["#2E86F0", "#e63946", "#2a9d8f"][i % 3], door: i % 2 === 0 }) })); const sm2 = cor(c2);
      const b = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, h, 4), [sm2, sm2, cor("#8d8a96"), cor("#8d8a96"), fm, fm]); b.position.set(x, h / 2, rz - 8.4); b.castShadow = b.receiveShadow = true; R.add(b);
      R.add(box(w - 0.1, 0.25, 4.3, cor("#c0533a"), x, h, rz - 8.4)); });
    // árvores e postes com fios
    for (const dx of [-12, -3, 7, 14]) { R.add(box(0.25, 1.8, 0.25, cor("#7a4a2a"), rx + dx, 0, rz - 4.6)); const cp = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 10), cor("#52b788")); cp.position.set(rx + dx, 2.4, rz - 4.6); cp.castShadow = true; R.add(cp); }
    for (const dx of [-8, 3, 12]) R.add(box(0.16, 5.2, 0.16, cor("#8d8a96"), rx + dx, 0, rz - 4.2));
    // golzinhos de cano branco
    for (const s2 of [-1, 1]) { const gx = rx + s2 * 5; for (const dz of [-0.8, 0.8]) R.add(box(0.08, 1.0, 0.08, cor("#ffffff"), gx, 0, rz + 1.6 + dz)); R.add(box(0.08, 0.08, 1.68, cor("#ffffff"), gx, 1.0, rz + 1.6)); }
  }

  // ===== vídeo "reflexo": BANHEIRO com espelho de verdade (um cômodo espelhado atrás do vidro) e PÁTIO da escola com janelas =====
  { const [bx, , bz] = BAN, basic2 = (c, o) => new THREE.MeshBasicMaterial({ color: c, ...(o || {}) });
    const piso = ctex("pisoBan", 256, 256, (g) => { g.fillStyle = "#e9f1f7"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#b8c7d6"; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }); piso.repeat.set(4, 3);
    const azu = ctex("azuBan", 256, 256, (g) => { g.fillStyle = "#48cae4"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#e0fbfc"; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } }); azu.repeat.set(5, 1.2);
    const mAz = new THREE.MeshLambertMaterial({ map: azu }), mSup = cor("#fdf0d5");
    // as duas metades: s=+1 banheiro real (z > bz), s=-1 o do espelho (z < bz)
    for (const s2 of [1, -1]) { const Z = (dz) => bz + s2 * dz;
      const pi = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.6), new THREE.MeshLambertMaterial({ map: piso })); pi.rotation.x = -Math.PI / 2; pi.position.set(bx, 0.02, Z(2.3)); pi.receiveShadow = true; R.add(pi);
      const te = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.6), cor("#ffffff")); te.rotation.x = Math.PI / 2; te.position.set(bx, 3.2, Z(2.3)); R.add(te);
      R.add(box(5, 1.25, 0.12, mAz, bx, 0, Z(4.6))); R.add(box(5, 1.95, 0.12, mSup, bx, 1.25, Z(4.6)));
      for (const sx of [-1, 1]) { R.add(box(0.12, 1.25, 4.6, mAz, bx + sx * 2.5, 0, Z(2.3))); R.add(box(0.12, 1.95, 4.6, mSup, bx + sx * 2.5, 1.25, Z(2.3))); }
      // pia com gabinete, cuba e torneira
      R.add(box(1.7, 0.82, 0.55, cor("#7f5539"), bx, 0, Z(0.3))); R.add(box(1.8, 0.07, 0.62, cor("#f8f9fa"), bx, 0.82, Z(0.31)));
      const cuba = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.08, 20), cor("#dee2e6")); cuba.position.set(bx, 0.9, Z(0.32)); R.add(cuba);
      R.add(box(0.05, 0.22, 0.05, cor("#adb5bd"), bx, 0.89, Z(0.1))); R.add(box(0.05, 0.05, 0.16, cor("#adb5bd"), bx, 1.08, Z(0.17)));
      R.add(box(0.07, 0.18, 0.07, cor("#ff6b6b"), bx + 0.55, 0.89, Z(0.12))); R.add(box(0.06, 0.12, 0.06, cor("#4cc9f0"), bx + 0.68, 0.89, Z(0.12)));
      const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.13, 12), cor("#ffd166")); copo.position.set(bx - 0.6, 0.955, Z(0.14)); R.add(copo);
      // toalha, prateleira, planta, cortina do box
      R.add(box(0.06, 0.05, 0.6, cor("#adb5bd"), bx + 2.42, 1.55, Z(1.6))); R.add(box(0.05, 0.75, 0.55, cor("#ff8fab"), bx + 2.4, 0.82, Z(1.6)));
      R.add(box(0.25, 0.04, 0.9, cor("#ffffff"), bx - 2.36, 1.6, Z(1.4))); for (let i = 0; i < 3; i++) R.add(box(0.1, 0.2, 0.1, cor(["#06d6a0", "#ef476f", "#ffd166"][i]), bx - 2.36, 1.64, Z(1.1 + i * 0.3)));
      R.add(box(0.05, 1.9, 1.6, cor("#ffd166"), bx - 1.4, 0.15, Z(3.6))); R.add(box(1.0, 0.04, 0.04, cor("#adb5bd"), bx - 1.9, 2.1, Z(2.8)));
      const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.25, 12), cor("#bc6c25")); vaso.position.set(bx + 2.1, 0.125, Z(3.9)); R.add(vaso); const fo = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), cor("#52b788")); fo.position.set(bx + 2.1, 0.5, Z(3.9)); R.add(fo);
      // luminária sobre o espelho
      const lu = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.1), basic2("#fff8e1")); lu.position.set(bx, 2.48, Z(0.08)); R.add(lu);
      // porta (parede do fundo) com dobradiça
      R.add(box(1.0, 2.15, 0.06, cor("#3d2c1e"), bx + 1.3, 0, Z(4.53)));
      const piv = new THREE.Group(); piv.position.set(bx + 0.82, 0, Z(4.5)); R.add(piv); const folha = box(0.95, 2.1, 0.05, cor("#9c6644"), 0.475, 0, 0); piv.add(folha); const mac = box(0.06, 0.06, 0.08, cor("#adb5bd"), 0.85, 1.0, -s2 * 0.05); piv.add(mac); piv.userData.s = s2; BAN_PORTA.v.push(piv);
      R.add(box(1.4, 2.6, 0.1, cor("#0d0b18"), bx + 1.3, 0, Z(5.6))); for (const sx of [-0.65, 0.65]) R.add(box(0.06, 2.6, 1.1, cor("#0d0b18"), bx + 1.3 + sx, 0, Z(5.05))); R.add(box(1.4, 0.06, 1.1, cor("#0d0b18"), bx + 1.3, 2.4, Z(5.05)));
    }
    // parede do espelho com abertura (x ±0.85, y 1.0–2.35) e moldura
    const mP = cor("#fdf0d5"); R.add(box(5, 1.0, 0.04, mAz, bx, 0, bz)); R.add(box(5, 0.85, 0.04, mP, bx, 2.35, bz));
    R.add(box(1.65, 1.35, 0.04, mP, bx - 1.675, 1.0, bz)); R.add(box(1.65, 1.35, 0.04, mP, bx + 1.675, 1.0, bz));
    for (const s2 of [1, -1]) { R.add(box(1.8, 0.07, 0.03, cor("#c9ada7"), bx, 0.97, bz + s2 * 0.03)); R.add(box(1.8, 0.07, 0.03, cor("#c9ada7"), bx, 2.33, bz + s2 * 0.03)); for (const sx of [-1, 1]) R.add(box(0.07, 1.43, 0.03, cor("#c9ada7"), bx + sx * 0.885, 0.97, bz + s2 * 0.03)); }
    const vid = ctex("vidroBan", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 16; g.beginPath(); g.moveTo(30, 200); g.lineTo(110, 60); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(70, 230); g.lineTo(150, 90); g.stroke(); });
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.35), new THREE.MeshBasicMaterial({ map: vid, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); vidro.position.set(bx, 1.675, bz + 0.005); R.add(vidro);
    const tint = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.35), new THREE.MeshBasicMaterial({ color: "#cfefff", transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false })); tint.position.set(bx, 1.675, bz); R.add(tint); }
  { const [px, , pz] = PAT;
    const cim = ctex("cimPat", 512, 512, (g, r) => { g.fillStyle = "#c9c5ba"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 800; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.06)"; g.fillRect(r() * 512, r() * 512, 3, 3); } }); cim.repeat.set(5, 4);
    const ch3 = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshLambertMaterial({ map: cim })); ch3.rotation.x = -Math.PI / 2; ch3.position.set(px, 0.02, pz + 6); ch3.receiveShadow = true; R.add(ch3);
    // linhas de quadra pintadas
    for (const [w, d, x, z] of [[16, 0.08, 0, 3], [16, 0.08, 0, 13], [0.08, 10, -8, 8], [0.08, 10, 8, 8], [0.08, 10, 0, 8]]) R.add(box(w, 0.005, d, cor("#ffffff"), px + x, 0.02, pz + z));
    const ci = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.6, 40), cor("#ffffff")); ci.rotation.x = -Math.PI / 2; ci.position.set(px, 0.03, pz + 8); R.add(ci);
    // prédio da escola com janelas grandes (vidro reflexivo sobre sala escura)
    R.add(box(30, 1.0, 0.3, cor("#e76f51"), px, 0, pz - 0.15)); R.add(box(30, 0.5, 0.3, cor("#f6bd60"), px, 2.6, pz - 0.15)); R.add(box(30, 2.2, 0.3, cor("#f6bd60"), px, 3.1, pz - 0.15));
    R.add(box(30, 0.3, 1.2, cor("#9a8c98"), px, 5.3, pz - 0.6));
    for (let i = -6; i <= 6; i++) { const x = px + i * 2.2; R.add(box(0.5, 1.6, 0.3, cor("#f6bd60"), x - 1.1, 1.0, pz - 0.15)); }
    R.add(box(30, 4.5, 0.2, cor("#22223b"), px, 0, pz - 4.4)); R.add(box(30, 0.05, 4.2, cor("#2b2d42"), px, 0, pz - 2.3)); R.add(box(30, 0.1, 4.2, cor("#1d1d2c"), px, 3.0, pz - 2.3)); // sala escura atrás do vidro
    const ref = new THREE.Mesh(new THREE.PlaneGeometry(30, 1.6), new THREE.MeshBasicMaterial({ color: "#a8dadc", transparent: true, opacity: 0.32, depthWrite: false })); ref.position.set(px, 1.8, pz + 0.02); R.add(ref);
    for (let i = -6; i <= 6; i++) { const x = px + i * 2.2; R.add(box(1.7, 0.06, 0.06, cor("#264653"), x, 1.0, pz + 0.03)); R.add(box(1.7, 0.06, 0.06, cor("#264653"), x, 2.55, pz + 0.03)); R.add(box(0.05, 1.6, 0.05, cor("#264653"), x, 1.0, pz + 0.03)); }
    // traves, bancos, árvores, bebedouro
    for (const s2 of [-1, 1]) { const gx = px + s2 * 7.6; for (const dz of [-1, 1]) R.add(box(0.1, 1.5, 0.1, cor("#ffffff"), gx, 0, pz + 8 + dz)); R.add(box(0.1, 0.1, 2.1, cor("#ffffff"), gx, 1.5, pz + 8)); }
    for (const dx of [-11, -4.5, 4.5, 11]) { R.add(box(1.8, 0.45, 0.5, cor("#3a86ff"), px + dx, 0, pz + 1.4)); }
    for (const dx of [-13, 13]) { R.add(box(0.35, 2.2, 0.35, cor("#7a4a2a"), px + dx, 0, pz + 3)); const cp = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 10), cor("#40916c")); cp.position.set(px + dx, 3.2, pz + 3); cp.castShadow = true; R.add(cp); }
    // muro do fundo (atrás da câmera) com grafite colorido
    R.add(box(30, 2.4, 0.3, cor("#ffafcc"), px, 0, pz + 17)); }

  { const [gx, , gz] = GEL; // interior de uma geladeira gigante (frutas = 1,35 m)
    const plast = ctex("gelPlast", 256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#f7fbff"); gr.addColorStop(1, "#dde7f2"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = "rgba(120,150,190,.12)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 6, 512); });
    const mP = new THREE.MeshLambertMaterial({ map: plast });
    R.add(box(14, 0.2, 7, cor("#e9f1fa"), gx, -0.2, gz)); // chão
    R.add(box(14, 9, 0.2, mP, gx, 0, gz - 3.5)); // fundo
    for (const sx of [-7, 7]) R.add(box(0.2, 9, 7, mP, gx + sx, 0, gz));
    R.add(box(14, 0.2, 7, cor("#f1f6fb"), gx, 8.4, gz));
    // trilhos laterais das prateleiras
    for (const sx of [-6.85, 6.85]) for (const y of [1.6, 3.3, 5.2]) R.add(box(0.12, 0.12, 6, cor("#c3d3e6"), gx + sx, y, gz - 0.4));
    // prateleira de vidro no alto, com borda cromada
    const vid = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.08, 6), new THREE.MeshLambertMaterial({ color: "#cfefff", transparent: true, opacity: 0.35 })); vid.position.set(gx, 3.4, gz - 0.4); R.add(vid);
    R.add(box(13.6, 0.16, 0.12, cor("#adb5bd"), gx, 3.32, gz + 2.6));
    // comidas na prateleira de cima: caixa de leite, potes, ketchup, ovos
    R.add(box(1.4, 2.6, 1.4, cor("#ffffff"), gx - 4.6, 3.45, gz - 2.2)); R.add(box(1.42, 0.7, 1.42, cor("#4895ef"), gx - 4.6, 4.5, gz - 2.2));
    for (const [dx, c] of [[-1.8, "#e63946"], [0.2, "#ffb703"], [2.4, "#2a9d8f"]]) { const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.5, 24), new THREE.MeshLambertMaterial({ color: "#f8f9fa", transparent: true, opacity: 0.8 })); pt.position.set(gx + dx, 4.2, gz - 2.3); R.add(pt); const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.3, 24), cor(c)); tp.position.set(gx + dx, 5.05, gz - 2.3); R.add(tp); const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.1, 20), cor(c)); ct.position.set(gx + dx, 4.05, gz - 2.3); R.add(ct); }
    { const kc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.4, 20), cor("#d00000")); kc.position.set(gx + 4.6, 4.65, gz - 2.2); R.add(kc); const kt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.4, 16), cor("#ffffff")); kt.position.set(gx + 4.6, 6.05, gz - 2.2); R.add(kt); }
    for (let i = 0; i < 6; i++) { const ov = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), cor("#fff1e0")); ov.scale.y = 1.25; ov.position.set(gx - 1.2 + i * 0.7, 3.85, gz + 0.6); R.add(ov); }
    // lâmpada da geladeira (brilho) no alto do fundo
    const lp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.3), new THREE.MeshBasicMaterial({ color: "#fffbe6" })); lp.position.set(gx, 7.6, gz - 3.3); R.add(lp); GEL_LUZ.v.push(lp);
    // GAVETA de legumes (direita), translúcida verde, com alface e cenoura dentro
    const gav = new THREE.MeshLambertMaterial({ color: "#b7e4c7", transparent: true, opacity: 0.45, depthWrite: false });
    R.add(box(4.6, 1.5, 0.08, gav, gx + 4.4, 0, gz + 1.6)); R.add(box(4.6, 0.08, 4.6, gav, gx + 4.4, 1.5, gz - 0.7)); R.add(box(0.08, 1.5, 4.6, gav, gx + 2.1, 0, gz - 0.7));
    R.add(box(1.6, 0.18, 0.2, cor("#95d5b2"), gx + 4.4, 1.15, gz + 1.68));
    for (const [dx, dz] of [[3.4, -1.8], [5.2, -1.6], [4.4, -0.4], [5.8, 0.4]]) { const al = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), cor("#74c69d")); al.position.set(gx + dx, 0.55, gz + dz); R.add(al); }
    // LIQUIDIFICADOR da eliminação (esquerda)
    { const lx = gx - 4.7, lz = gz - 1.0; R.add(box(1.9, 0.9, 1.9, cor("#d62828"), lx, 0, lz)); R.add(box(1.92, 0.12, 1.92, cor("#adb5bd"), lx, 0.9, lz));
      const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16), cor("#ffd60a")); bt.rotation.x = Math.PI / 2; bt.position.set(lx, 0.45, lz + 0.97); R.add(bt);
      const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 2.6, 28, 1, true), new THREE.MeshLambertMaterial({ color: "#dff6ff", transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })); copo.position.set(lx, 2.32, lz); R.add(copo);
      const tampa = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.22, 28), cor("#212529")); tampa.position.set(lx, 3.7, lz); R.add(tampa);
      for (const r of [0, Math.PI / 2]) R.add(box(1.0, 0.04, 0.12, cor("#ced4da"), lx, 1.15, lz, r)); }
    // PALCO do reality: prato redondo rosa com coração e holofote
    const palco = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.2, 40), cor("#ff8fab")); palco.position.set(gx, 0.1, gz + 0.6); palco.receiveShadow = true; R.add(palco);
    const borda = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.06, 8, 40), cor("#ffffff")); borda.rotation.x = Math.PI / 2; borda.position.set(gx, 0.2, gz + 0.6); R.add(borda);
    // letreiro no fundo: "GELADEIRA DO AMOR"
    const let_ = ctex("gelLetreiro", 1024, 256, (g) => { g.fillStyle = "#ff4d6d"; g.beginPath(); g.roundRect(8, 8, 1008, 240, 60); g.fill(); g.lineWidth = 14; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.font = "900 104px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GELADEIRA DO AMOR", 512, 120); g.font = "100px sans-serif"; });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: let_, transparent: true })); pl.position.set(gx, 2.0, gz - 3.35); R.add(pl);
    for (const sx of [-1, 1]) { const co = ctex("gelCor", 256, 256, (g) => { g.fillStyle = "#ff4d6d"; g.beginPath(); g.moveTo(128, 220); g.bezierCurveTo(-40, 110, 40, -20, 128, 70); g.bezierCurveTo(216, -20, 296, 110, 128, 220); g.fill(); }); const h = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: co, transparent: true })); h.position.set(gx + sx * 3.7, 2.1, gz - 3.34); R.add(h); }
  }

  // ===== Mutatrix: QUINTAL (MQ), AVENIDA DA ESCOLA (MR) e ZONA ZERO (MZ) — cenários só deste vídeo =====
  { const [qx, , qz] = MQ;
    const grama = ctex("mqGrama", 512, 512, (g, r) => { g.fillStyle = "#3a8f4f"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < 0.5 ? "#4fb067" : "#2d6a3f"; g.lineWidth = 2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 8 - r() * 8); g.stroke(); } });
    grama.wrapS = grama.wrapT = THREE.RepeatWrapping; grama.repeat.set(6, 6);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ map: grama })); ch.rotation.x = -Math.PI / 2; ch.position.set(qx, 0.01, qz); ch.receiveShadow = true; R.add(ch);
    // fundo da casa: parede de tijolo, janela acesa, porta da cozinha
    const tij = ctex("mqTijolo", 512, 512, (g) => { g.fillStyle = "#b5523b"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#7a3324"; g.lineWidth = 4; for (let y = 0; y < 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < 512; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } });
    tij.wrapS = tij.wrapT = THREE.RepeatWrapping; tij.repeat.set(4, 2);
    R.add(box(16, 5, 0.4, new THREE.MeshLambertMaterial({ map: tij }), qx - 1, 0, qz - 6));
    R.add(box(2.2, 1.6, 0.1, new THREE.MeshBasicMaterial({ color: "#ffd77a" }), qx - 4, 1.6, qz - 5.78)); R.add(box(2.4, 0.12, 0.2, cor("#f1faee"), qx - 4, 1.5, qz - 5.72)); R.add(box(0.1, 1.6, 0.12, cor("#f1faee"), qx - 4, 1.6, qz - 5.7));
    R.add(box(1.2, 2.3, 0.1, cor("#6b3e26"), qx + 2.5, 0, qz - 5.78)); R.add(box(1.6, 0.15, 1.0, cor("#9a8c98"), qx + 2.5, 0, qz - 5.3));
    R.add(box(17, 0.3, 1.2, cor("#5e2a1f"), qx - 1, 5, qz - 6.2));
    // cerca de madeira nos lados
    for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const sx = k ? 1 : -1; R.add(box(0.1, 1.6, 0.5, cor(i % 2 ? "#b5651d" : "#a0522d"), qx + sx * 9, 0, qz - 5.8 + i * 0.55)); }
    for (const sx of [-1, 1]) for (const y of [0.4, 1.2]) R.add(box(0.06, 0.12, 14.5, cor("#7f4320"), qx + sx * 8.92, y, qz + 1.4));
    // árvore, varal, bola e mangueira
    R.add(box(0.5, 3.4, 0.5, cor("#6b4226"), qx + 5.5, 0, qz - 3)); for (const [dx, dy, dz, r] of [[0, 4.2, 0, 1.9], [-1.2, 3.6, 0.4, 1.3], [1.1, 3.7, -0.3, 1.3]]) { const cp = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), new THREE.MeshToonMaterial ? new THREE.MeshLambertMaterial({ color: "#2f7d32", emissive: "#14401a" }) : cor("#2f7d32")); cp.position.set(qx + 5.5 + dx, dy, qz - 3 + dz); cp.castShadow = true; R.add(cp); }
    for (const dx of [-6.5, -1.5]) R.add(box(0.1, 2.2, 0.1, cor("#adb5bd"), qx + dx, 0, qz - 2.5)); R.add(box(5, 0.03, 0.03, cor("#e9ecef"), qx - 4, 2.1, qz - 2.5));
    for (const [dx, c] of [[-5.6, "#ef476f"], [-4.3, "#118ab2"], [-3, "#ffd166"]]) R.add(box(0.8, 0.9, 0.03, cor(c), qx + dx, 1.2, qz - 2.5));
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), cor("#f8f9fa")); bola.position.set(qx - 2.6, 0.22, qz + 1.8); bola.castShadow = true; R.add(bola);
    for (const [dx, dz, r] of [[-7, 3, 0.5], [6.8, 4.2, 0.7], [-7.5, -1, 0.6]]) { const ar = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cor("#40916c")); ar.position.set(qx + dx, r * 0.6, qz + dz); ar.scale.y = 0.75; R.add(ar); }
  }
  { const [rx, , rz] = MR; // avenida reta ao longo de z, prédios dos dois lados, escola amarela no alto da ladeira
    const asf = ctex("mrAsf", 512, 512, (g, r) => { g.fillStyle = "#3d4148"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; g.fillRect(r() * 512, r() * 512, 3, 3); } });
    asf.wrapS = asf.wrapT = THREE.RepeatWrapping; asf.repeat.set(2, 16);
    const rua = new THREE.Mesh(new THREE.PlaneGeometry(14, 140), new THREE.MeshLambertMaterial({ map: asf })); rua.rotation.x = -Math.PI / 2; rua.position.set(rx, 0.01, rz); rua.receiveShadow = true; R.add(rua);
    for (let z = -68; z < 70; z += 5) R.add(box(0.25, 0.01, 2.6, cor("#ffd60a"), rx, 0.015, rz + z));
    for (const sx of [-1, 1]) { R.add(box(4, 0.2, 140, cor("#adb5bd"), rx + sx * 9, 0, rz)); R.add(box(0.3, 0.25, 140, cor("#6c757d"), rx + sx * 7.1, 0, rz)); }
    const pal = [["#5a189a", "#ffd166"], ["#3c096c", "#ffb703"], ["#240046", "#ffd166"], ["#7b2cbf", "#fca311"], ["#10002b", "#ffe8a3"]];
    for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) { const h = 9 + ((i * 7 + (sx > 0 ? 3 : 0)) % 5) * 5, z = rz - 60 + i * 10.5, [w, c] = pal[(i + (sx > 0 ? 2 : 0)) % 5];
      const m = lam("mrPred" + sx + i, () => ({ map: facadeHD("mrPred" + sx + i, 10, h, { wall: w, shutter: c }) })), tp = cor("#2b2d42");
      const pr2 = new THREE.Mesh(new THREE.BoxGeometry(9, h, 10), [m, m, tp, tp, m, m]); pr2.position.set(rx + sx * 15.5, h / 2, z); pr2.castShadow = pr2.receiveShadow = true; R.add(pr2); }
    // postes com luz
    for (let z = -60; z <= 60; z += 15) for (const sx of [-1, 1]) { R.add(box(0.18, 5.5, 0.18, cor("#495057"), rx + sx * 7.6, 0, rz + z)); R.add(box(1.4, 0.14, 0.18, cor("#495057"), rx + sx * 7.0, 5.4, rz + z)); R.add(box(0.5, 0.18, 0.4, new THREE.MeshBasicMaterial({ color: "#ffe8a3" }), rx + sx * 6.4, 5.3, rz + z)); }
    // escola no fim da avenida (z negativo)
    const esc = lam("mrEscola", () => ({ map: facadeHD("mrEscola", 24, 10, { wall: "#ffb703", shutter: "#219ebc", door: true }) }));
    const e = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 8), [cor("#fb8500"), cor("#fb8500"), cor("#8d8a96"), cor("#8d8a96"), esc, esc]); e.position.set(rx, 5, rz - 74); R.add(e);
    const pl = ctex("mrPlaca", 1024, 256, (g) => { g.fillStyle = "#fb8500"; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#fff"; g.font = "900 150px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ESCOLA", 512, 135); });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), new THREE.MeshBasicMaterial({ map: pl })); pm.position.set(rx, 11.3, rz - 69.9); R.add(pm);
    // carros estacionados
    for (const [z, c] of [[-30, "#e63946"], [-8, "#4361ee"], [14, "#2a9d8f"], [38, "#f4a261"]]) { R.add(box(1.9, 0.9, 4.2, cor(c), rx - 5.6, 0.25, rz + z)); R.add(box(1.7, 0.7, 2.2, cor("#a8dadc"), rx - 5.6, 1.15, rz + z - 0.2)); for (const dz of [-1.4, 1.4]) for (const dx of [-0.95, 0.95]) { const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 16), cor("#111")); rd.rotation.z = Math.PI / 2; rd.position.set(rx - 5.6 + dx, 0.38, rz + z + dz); R.add(rd); } }
    // ônibus escolar (move na cena)
    const bus = new THREE.Group(); const am = cor("#ffc300");
    bus.add(box(2.6, 2.6, 9, am, 0, 0.45, 0)); bus.add(box(2.62, 0.25, 9.02, cor("#111"), 0, 1.3, 0));
    bus.add(box(2.3, 0.9, 0.06, cor("#bde0fe"), 0, 1.75, 4.52)); for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) bus.add(box(0.06, 0.8, 1.0, cor("#bde0fe"), sx * 1.31, 1.8, -3.6 + i * 1.35));
    for (const dx of [-0.95, 0.95]) bus.add(box(0.4, 0.3, 0.06, new THREE.MeshBasicMaterial({ color: "#fff3b0" }), dx, 1.0, 4.53));
    const bp = ctex("mrBusTxt", 512, 128, (g) => { g.fillStyle = "#ffc300"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#111"; g.font = "900 84px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ESCOLAR", 256, 68); });
    for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: bp })); t.position.set(sx * 1.32, 1.05, 0); t.rotation.y = sx * Math.PI / 2; bus.add(t); }
    for (const dz of [-3, 3]) for (const dx of [-1.25, 1.25]) { const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 18), cor("#111")); rd.rotation.z = Math.PI / 2; rd.position.set(dx, 0.55, dz); bus.add(rd); }
    bus.traverse((o) => { if (o.isMesh) o.castShadow = true; }); bus.position.set(rx + 2.5, 0, rz - 30); R.add(bus); MUT.onibus = bus;
  }
  { const [zx, , zz] = MZ; // Zona Zero: chão preto com grade verde, cúpula de linhas verdes
    const gr = ctex("mzGrade", 512, 512, (g) => { g.fillStyle = "#04060a"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#39ff6a"; g.lineWidth = 6; g.strokeRect(0, 0, 512, 512); g.globalAlpha = 0.35; g.lineWidth = 2; g.strokeRect(128, 128, 256, 256); });
    gr.wrapS = gr.wrapT = THREE.RepeatWrapping; gr.repeat.set(30, 30);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: gr })); ch.rotation.x = -Math.PI / 2; ch.position.set(zx, 0.01, zz); R.add(ch);
    const dom = new THREE.Mesh(new THREE.SphereGeometry(55, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#39ff6a", wireframe: true, transparent: true, opacity: 0.35 })); dom.position.set(zx, 0, zz); R.add(dom);
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(58, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#020308", side: THREE.BackSide })); ceu.position.set(zx, 0, zz); R.add(ceu);
    for (let i = 0; i < 70; i++) { const a = i * 2.39, rr = 8 + (i * 37 % 40), cb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: i % 3 ? "#39ff6a" : "#b9fbc0" })); cb.position.set(zx + Math.cos(a) * rr, 3 + (i * 13 % 25), zz + Math.sin(a) * rr); cb.rotation.set(i, i * 2, 0); R.add(cb); }
  }

  // ===== Respawn: PRAÇA DA FONTE (RP), FLORESTA (RF), ARENA (RA), QUARTO DA POUSADA (RQ) — cenários só deste vídeo =====
  { const [px, , pz] = RP;
    const ped = ctex("rpPedra", 512, 512, (g, r) => { g.fillStyle = "#b8a98f"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 512; x += 64) { g.fillStyle = `rgb(${170 + r() * 40 | 0},${155 + r() * 35 | 0},${130 + r() * 30 | 0})`; g.beginPath(); g.roundRect(x + 3, y + 3, 58, 58, 12); g.fill(); g.strokeStyle = "#7d6f5a"; g.lineWidth = 3; g.stroke(); } });
    ped.wrapS = ped.wrapT = THREE.RepeatWrapping; ped.repeat.set(10, 10);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ map: ped })); ch.rotation.x = -Math.PI / 2; ch.position.set(px, 0.01, pz); ch.receiveShadow = true; R.add(ch);
    // fonte de pedra: bacia, coluna, bacia de cima, água
    const pd = cor("#9c8f7a"), ag = new THREE.MeshLambertMaterial({ color: "#5ec8f2", emissive: "#1d6f99" });
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.8, 32), pd); b1.position.set(px, 0.4, pz); b1.castShadow = b1.receiveShadow = true; R.add(b1);
    const a1 = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.1, 32), ag); a1.position.set(px, 0.78, pz); R.add(a1);
    const co = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.2, 16), pd); co.position.set(px, 1.6, pz); co.castShadow = true; R.add(co);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.7, 0.4, 24), pd); b2.position.set(px, 2.8, pz); R.add(b2);
    const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 24), ag); a2.position.set(px, 2.99, pz); R.add(a2);
    const jt = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.9, 12), new THREE.MeshBasicMaterial({ color: "#bdeeff", transparent: true, opacity: 0.8 })); jt.position.set(px, 3.4, pz); R.add(jt);
    // casas medievais em volta (enxaimel)
    const cores = ["#f2e8cf", "#e9d8a6", "#f6bd60", "#fefae0", "#ede0d4"];
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, rr = 17, x = px + Math.cos(a) * rr * 1.2, z = pz + Math.sin(a) * rr, h = 6 + (i % 3) * 1.5;
      const fac = ctex("rpCasa" + i, 256, 256, (g) => { g.fillStyle = cores[i % 5]; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#5c3d2e"; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.moveTo(0, 0); g.lineTo(128, 128); g.moveTo(256, 0); g.lineTo(128, 128); g.stroke(); g.fillStyle = "#ffd77a"; g.fillRect(40, 150, 50, 60); g.fillRect(166, 150, 50, 60); g.strokeStyle = "#5c3d2e"; g.lineWidth = 6; g.strokeRect(40, 150, 50, 60); g.strokeRect(166, 150, 50, 60); });
      const m = new THREE.MeshLambertMaterial({ map: fac }), casa = new THREE.Mesh(new THREE.BoxGeometry(6, h, 6), m); casa.position.set(x, h / 2, z); casa.lookAt(px, h / 2, pz); casa.castShadow = casa.receiveShadow = true; R.add(casa);
      const tel = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3, 4), cor(i % 2 ? "#b23a48" : "#6d597a")); tel.position.set(x, h + 1.5, z); tel.rotation.y = Math.PI / 4 + Math.atan2(px - x, pz - z); tel.castShadow = true; R.add(tel); }
    // castelo ao fundo
    R.add(box(14, 16, 6, cor("#adb5bd"), px, 0, pz - 40)); for (const dx of [-8, 8]) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 24, 16), cor("#ced4da")); tr.position.set(px + dx, 12, pz - 40); R.add(tr); const tp = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 16), cor("#3a0ca3")); tp.position.set(px + dx, 27, pz - 40); R.add(tp); }
    // dois sóis (discos que brilham) no céu
    for (const [dx, dy, r, c] of [[-26, 34, 3.2, "#fff3b0"], [12, 44, 2.0, "#ffb3c6"]]) { const sol = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: c, fog: false })); sol.position.set(px + dx, dy, pz - 70); R.add(sol); const halo = new THREE.Mesh(new THREE.CircleGeometry(r * 2.2, 32), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.25, fog: false })); halo.position.set(px + dx, dy, pz - 70.1); R.add(halo); }
    // bancos, lampiões, barraca de frutas
    for (const a of [0.4, 2.7]) R.add(box(2.4, 0.5, 0.6, cor("#7f5539"), px + Math.cos(a) * 6, 0, pz + Math.sin(a) * 6, a));
    for (const [dx, dz] of [[-7, 4], [7, 4], [-7, -5], [7, -5]]) { R.add(box(0.2, 3.2, 0.2, cor("#343a40"), px + dx, 0, pz + dz)); R.add(box(0.5, 0.6, 0.5, new THREE.MeshBasicMaterial({ color: "#ffd77a" }), px + dx, 3.2, pz + dz)); }
    R.add(box(3, 1, 1.4, cor("#a0522d"), px + 9, 0, pz + 1)); R.add(box(3.2, 0.1, 1.8, cor("#e63946"), px + 9, 2.4, pz + 1)); for (const dx of [-1.2, 1.2]) R.add(box(0.1, 2.4, 0.1, cor("#5c3d2e"), px + 9 + dx, 0, pz + 1.6));
    for (let i = 0; i < 7; i++) { const fr2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), cor(["#e63946", "#ffb703", "#80b918"][i % 3])); fr2.position.set(px + 8 + i * 0.32, 1.15, pz + 1); R.add(fr2); }
  }
  { const [fx2, , fz] = RF; // floresta escura
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), cor("#1b3a2a")); ch.rotation.x = -Math.PI / 2; ch.position.set(fx2, 0.01, fz); ch.receiveShadow = true; R.add(ch);
    for (let i = 0; i < 70; i++) { const a = i * 2.399, rr = 4 + (i * 13 % 30), x = fx2 + Math.cos(a) * rr, z = fz + Math.sin(a) * rr; if (Math.abs(x - fx2) < 2.2 && z > fz - 30) continue;
      const h = 6 + (i % 5) * 1.6; R.add(box(0.5, h * 0.5, 0.5, cor("#3d2b1f"), x, 0, z)); for (let k = 0; k < 3; k++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(2.2 - k * 0.5, 2.6, 10), cor(k % 2 ? "#1f4d36" : "#2d6a4f")); cn.position.set(x, h * 0.45 + k * 1.5, z); cn.castShadow = true; R.add(cn); } }
    for (let i = 0; i < 30; i++) { const cg = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: "#d8f3dc" })); cg.position.set(fx2 - 6 + (i * 7.3) % 12, 0.6 + (i * 3.1) % 3, fz - (i * 5.7) % 24); R.add(cg); }
  }
  { const [ax, , az] = RA; // arena de pedra com tochas
    const ar = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.04, 48), cor("#8d7b68")); ar.position.set(ax, 0.0, az); ar.receiveShadow = true; R.add(ar);
    const anel = new THREE.Mesh(new THREE.RingGeometry(5.8, 6.2, 48), cor("#c9184a")); anel.rotation.x = -Math.PI / 2; anel.position.set(ax, 0.03, az); R.add(anel);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, x = ax + Math.cos(a) * 15, z = az + Math.sin(a) * 15; const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 7, 12), cor("#a89f91")); col.position.set(x, 3.5, z); col.castShadow = true; R.add(col);
      if (i % 2 === 0) { R.add(box(0.3, 0.8, 0.3, cor("#5c3d2e"), x - Math.cos(a) * 0.8, 3, z - Math.sin(a) * 0.8)); const fg = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), new THREE.MeshBasicMaterial({ color: "#ff9e00" })); fg.position.set(x - Math.cos(a) * 0.8, 4.2, z - Math.sin(a) * 0.8); R.add(fg); } }
    const lua = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: "#ff4d6d", fog: false })); lua.position.set(ax + 10, 30, az - 60); R.add(lua);
  }
  { const [qx2, , qz2] = RQ; // quarto da pousada (noite)
    R.add(box(8, 0.1, 8, cor("#7f5539"), qx2, 0, qz2)); R.add(box(8, 4, 0.2, cor("#d4a373"), qx2, 0, qz2 - 4)); for (const sx of [-4, 4]) R.add(box(0.2, 4, 8, cor("#ccd5ae"), qx2 + sx, 0, qz2)); R.add(box(8, 0.2, 8, cor("#5c3d2e"), qx2, 4, qz2));
    R.add(box(2.2, 0.5, 3.2, cor("#6f4518"), qx2 - 2, 0, qz2 - 1.8)); R.add(box(2, 0.25, 3, cor("#f1faee"), qx2 - 2, 0.5, qz2 - 1.8)); R.add(box(1.9, 0.2, 1.8, cor("#4361ee"), qx2 - 2, 0.75, qz2 - 1.2)); R.add(box(1.2, 0.25, 0.6, cor("#fff"), qx2 - 2, 0.75, qz2 - 3));
    R.add(box(1.6, 1.8, 0.1, new THREE.MeshBasicMaterial({ color: "#1b263b" }), qx2 + 1.5, 1.2, qz2 - 3.88)); R.add(box(1.8, 0.12, 0.2, cor("#5c3d2e"), qx2 + 1.5, 1.15, qz2 - 3.82)); R.add(box(0.12, 1.8, 0.2, cor("#5c3d2e"), qx2 + 1.5, 1.2, qz2 - 3.82));
    const lua2 = new THREE.Mesh(new THREE.CircleGeometry(0.25, 20), new THREE.MeshBasicMaterial({ color: "#f8f9fa" })); lua2.position.set(qx2 + 1.9, 2.5, qz2 - 3.82); R.add(lua2);
    R.add(box(0.8, 0.8, 0.6, cor("#6f4518"), qx2 - 0.4, 0, qz2 - 3.4)); R.add(box(0.15, 0.3, 0.15, new THREE.MeshBasicMaterial({ color: "#ffd77a" }), qx2 - 0.4, 0.8, qz2 - 3.4));
  }

  // ===== Série "Explorador": RUA À NOITE (XR), FLORESTA GIGANTE (XF), PRAÇA DA ASSOCIAÇÃO (XA), DUNGEON (XD), SALA DO TRONO (XT) =====
  const emi = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e });
  { const [x0, , z0] = XR; // rua movimentada à noite, ao longo de z
    const asf = new THREE.Mesh(new THREE.PlaneGeometry(12, 120), cor("#2b2d33")); asf.rotation.x = -Math.PI / 2; asf.position.set(x0, 0.01, z0 - 40); asf.receiveShadow = true; R.add(asf);
    for (let i = 0; i < 24; i++) R.add(box(0.25, 0.02, 2, new THREE.MeshBasicMaterial({ color: "#f1f3f5" }), x0, 0, z0 + 15 - i * 5));
    for (const sx of [-1, 1]) { R.add(box(4, 0.18, 120, cor("#6c757d"), x0 + sx * 8, 0, z0 - 40));
      for (let i = 0; i < 12; i++) { const h = 10 + ((i * 7) % 5) * 4, zz = z0 + 12 - i * 10;
        const fac = ctex("xrFac" + sx + i, 256, 512, (g, r) => { g.fillStyle = ["#22223b", "#2b2d42", "#1d3557", "#3d405b"][i % 4]; g.fillRect(0, 0, 256, 512); for (let y = 20; y < 500; y += 46) for (let x = 16; x < 240; x += 56) { g.fillStyle = r() < 0.55 ? ["#ffd166", "#ffe8a3", "#a2d2ff"][(x + y) % 3] : "#111827"; g.fillRect(x, y, 36, 28); } });
        const m = new THREE.MeshLambertMaterial({ map: fac, emissive: "#ffffff", emissiveMap: fac, emissiveIntensity: 0.55 }); R.add(box(9, h, 9, m, x0 + sx * 15, 0, zz));
        if (i % 2 === 0) { const neon = ctex("xrNeon" + sx + i, 256, 96, (g) => { g.fillStyle = "#0b0b12"; g.fillRect(0, 0, 256, 96); g.font = "900 54px Arial"; g.textAlign = "center"; g.fillStyle = ["#ff4d8d", "#4dd2ff", "#b6ff4d"][i % 3]; g.shadowColor = g.fillStyle; g.shadowBlur = 18; g.fillText(["LOJA", "BAR", "24H", "CAFÉ", "HOTEL", "PIZZA"][i % 6], 128, 66); });
          const pn = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({ map: neon })); pn.position.set(x0 + sx * 10.45, 4, zz); pn.rotation.y = -sx * Math.PI / 2; R.add(pn); } }
      for (let i = 0; i < 8; i++) { const zz = z0 + 10 - i * 14; R.add(box(0.18, 5, 0.18, cor("#343a40"), x0 + sx * 6.4, 0, zz)); R.add(box(0.7, 0.3, 0.5, new THREE.MeshBasicMaterial({ color: "#fff3bf" }), x0 + sx * 6.0, 5, zz)); } }
    for (let i = 0; i < 5; i++) { const c = ["#e63946", "#457b9d", "#f1faee", "#ffb703", "#2a9d8f"][i]; const car = new THREE.Group(); car.add(box(1.9, 0.8, 4.2, cor(c), 0, 0.3, 0)); car.add(box(1.7, 0.6, 2.2, cor("#1b263b"), 0, 1.1, -0.2)); for (const [dx, dz] of [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), cor("#111")); w.rotation.z = Math.PI / 2; w.position.set(dx, 0.38, dz); car.add(w); } car.add(box(1.6, 0.2, 0.1, new THREE.MeshBasicMaterial({ color: "#fff8d6" }), 0, 0.6, 2.12)); car.position.set(x0 + (i % 2 ? 3 : -3), 0, z0 - 8 - i * 13); R.add(car); }
  }
  { const [x0, , z0] = XF; // floresta de árvores gigantes, céu vermelho, castelo ao longe
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), cor("#2d3a1f")); ch.rotation.x = -Math.PI / 2; ch.position.set(x0, 0.01, z0); ch.receiveShadow = true; R.add(ch);
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(44, 32, 16), new THREE.MeshBasicMaterial({ color: "#8f1d21", side: THREE.BackSide, fog: false })); ceu.position.set(x0, 0, z0); R.add(ceu);
    for (let i = 0; i < 40; i++) { const a = i * 2.399, rr = 8 + (i * 17 % 30), x = x0 + Math.cos(a) * rr, z = z0 + Math.sin(a) * rr; if (Math.abs(x - x0) < 5 && z < z0 + 2 && z > z0 - 70) continue;
      const r0 = 1.2 + (i % 3) * 0.5, h = 26 + (i % 4) * 6; const tr = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.7, r0 * 1.3, h, 12), cor("#4a3426")); tr.position.set(x, h / 2, z); tr.castShadow = true; R.add(tr);
      for (let k = 0; k < 3; k++) { const cp = new THREE.Mesh(new THREE.SphereGeometry(4.5 + k, 14, 10), emi(k % 2 ? "#1f4d2b" : "#2f6b35", "#0f2614")); cp.position.set(x + (k - 1) * 2.5, h - 2 + k * 2, z + (k % 2) * 2); R.add(cp); }
      for (const s2 of [-1, 1]) { const rz2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.6, 3, 6), cor("#4a3426")); rz2.position.set(x + s2 * r0 * 1.3, 0.6, z); rz2.rotation.z = s2 * 1.1; R.add(rz2); } }
    for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6 + (i % 3) * 0.3, 8, 6), cor("#3a5a2a")); m.position.set(x0 - 6 + (i * 4.3) % 12, 0.2, z0 + 4 - (i * 3.7) % 30); R.add(m); }
    // castelo enorme no horizonte
    const pc = cor("#3b2f3f"); R.add(box(15, 14, 4, pc, x0, 0, z0 - 39)); for (const dx of [-9, -4, 4, 9]) { const hh = 20 + Math.abs(dx); const t = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, hh, 12), pc); t.position.set(x0 + dx, hh / 2, z0 - 39); R.add(t); const tp = new THREE.Mesh(new THREE.ConeGeometry(1.9, 5, 12), cor("#1b1420")); tp.position.set(x0 + dx, hh + 2.5, z0 - 39); R.add(tp); }
    const lua = new THREE.Mesh(new THREE.CircleGeometry(3.5, 32), new THREE.MeshBasicMaterial({ color: "#ffb4a2", fog: false })); lua.position.set(x0 + 14, 30, z0 - 40); R.add(lua);
  }
  { const [x0, , z0] = XA; // praça da Associação dos Exploradores + portal azul gigante
    const ped = ctex("xaPedra", 512, 512, (g, r) => { g.fillStyle = "#6b6358"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 512; x += 64) { g.fillStyle = `rgb(${95 + r() * 30 | 0},${88 + r() * 25 | 0},${78 + r() * 20 | 0})`; g.fillRect(x + 3, y + 3, 58, 58); } }); ped.wrapS = ped.wrapT = THREE.RepeatWrapping; ped.repeat.set(12, 12);
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ map: ped })); ch.rotation.x = -Math.PI / 2; ch.position.set(x0, 0.01, z0); ch.receiveShadow = true; R.add(ch);
    // prédio da Associação (fundo) com placa
    R.add(box(22, 14, 8, cor("#4a4e69"), x0, 0, z0 - 20)); const tel = new THREE.Mesh(new THREE.ConeGeometry(16, 7, 4), cor("#22223b")); tel.position.set(x0, 17.5, z0 - 20); tel.rotation.y = Math.PI / 4; tel.scale.z = 0.4; R.add(tel);
    R.add(box(4, 6, 0.3, cor("#2b1d14"), x0, 0, z0 - 15.9));
    for (const dx of [-8, 8]) { R.add(box(2.2, 3, 0.2, new THREE.MeshBasicMaterial({ color: "#ffd166" }), x0 + dx, 4, z0 - 15.95)); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 14, 12), cor("#9a8c98")); col.position.set(x0 + dx * 1.3, 7, z0 - 15.5); R.add(col); }
    const placa = ctex("xaPlaca", 1024, 384, (g) => { g.fillStyle = "#3d2b1f"; g.fillRect(0, 0, 1024, 384); g.strokeStyle = "#e9c46a"; g.lineWidth = 16; g.strokeRect(14, 14, 996, 356); g.textAlign = "center"; g.fillStyle = "#ffe8a3"; g.font = "900 78px Georgia, serif"; g.fillText("ASSOCIAÇÃO DOS", 512, 130); g.fillText("EXPLORADORES", 512, 220); g.font = "700 40px Georgia, serif"; g.fillStyle = "#e9c46a"; g.fillText("REGISTRE-SE E ENTRE NAS DUNGEONS", 512, 310); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.5), new THREE.MeshBasicMaterial({ map: placa })); pl.position.set(x0, 10, z0 - 15.8); R.add(pl);
    // portal azul gigante à direita
    const anel = new THREE.Mesh(new THREE.TorusGeometry(5, 0.6, 16, 48), emi("#4cc9f0", "#1b6fa8")); anel.position.set(x0 + 11, 5.6, z0 - 6); anel.rotation.y = -0.5; R.add(anel);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: "#7ae0ff", transparent: true, opacity: 0.75 })); disco.position.copy(anel.position); disco.rotation.y = -0.5; R.add(disco);
    for (const dx of [-5.2, 5.2]) { const b = box(1.4, 1.2, 1.4, cor("#5c5470"), 0, 0, 0); b.position.set(x0 + 11 + Math.cos(0.5) * dx, 0.6, z0 - 6 + Math.sin(0.5) * dx); R.add(b); }
    // casas e bancas laterais
    for (const [dx, dz, c] of [[-16, -4, "#9c6644"], [-16, 6, "#7f5539"], [18, 8, "#6d597a"]]) { R.add(box(7, 8, 7, cor(c), x0 + dx, 0, z0 + dz)); const tp = new THREE.Mesh(new THREE.ConeGeometry(5.5, 4, 4), cor("#3a0ca3")); tp.position.set(x0 + dx, 10, z0 + dz); tp.rotation.y = Math.PI / 4; R.add(tp); }
    for (const [dx, dz] of [[-6, 2], [6, 6]]) { R.add(box(2.6, 1, 1.2, cor("#7f5539"), x0 + dx, 0, z0 + dz)); R.add(box(3, 0.1, 1.6, cor("#bc4749"), x0 + dx, 2.3, z0 + dz)); }
    for (const [dx, dz] of [[-9, -10], [9, 12], [-9, 12], [4, -12]]) { R.add(box(0.2, 3.4, 0.2, cor("#212529"), x0 + dx, 0, z0 + dz)); R.add(box(0.5, 0.6, 0.5, new THREE.MeshBasicMaterial({ color: "#ffbe76" }), x0 + dx, 3.4, z0 + dz)); }
  }
  { const [x0, , z0] = XD; // dungeon: corredor de pedra com cristais azuis e porta preta no fundo
    const pd = ctex("xdPedra", 512, 512, (g, r) => { g.fillStyle = "#2b2a33"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 48) for (let x = (y / 48) % 2 ? 40 : 0; x < 512; x += 80) { g.fillStyle = `rgb(${45 + r() * 25 | 0},${44 + r() * 22 | 0},${55 + r() * 25 | 0})`; g.fillRect(x + 3, y + 3, 74, 42); } }); pd.wrapS = pd.wrapT = THREE.RepeatWrapping; pd.repeat.set(4, 12);
    const mp = new THREE.MeshLambertMaterial({ map: pd });
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(14, 60), mp); ch.rotation.x = -Math.PI / 2; ch.position.set(x0, 0.01, z0 - 20); ch.receiveShadow = true; R.add(ch);
    for (const sx of [-1, 1]) R.add(box(0.6, 9, 60, mp, x0 + sx * 7, 0, z0 - 20)); R.add(box(14, 0.6, 60, cor("#1a1920"), x0, 9, z0 - 20)); R.add(box(14, 9, 0.6, mp, x0, 0, z0 + 10));
    for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1, zz = z0 + 6 - i * 2.1, h = 0.8 + (i * 7 % 5) * 0.35; const cr = new THREE.Mesh(new THREE.ConeGeometry(0.28 + (i % 3) * 0.1, h, 6), emi("#4cc9f0", "#2a9fd6")); cr.position.set(x0 + sx * (6.3 - (i % 3) * 0.3), h / 2, zz); cr.rotation.z = sx * 0.25; R.add(cr); if (i % 3 === 0) { const c2 = cr.clone(); c2.position.set(x0 + sx * 6.5, 9 - h / 2, zz - 1); c2.rotation.z = Math.PI - sx * 0.2; R.add(c2); } }
    for (let i = 0; i < 12; i++) R.add(box(0.8 + (i % 3) * 0.4, 0.5, 0.8, cor("#3d3b46"), x0 - 5 + (i * 3.3) % 10, 0, z0 + 4 - i * 4));
    // porta preta gigante no fundo (folhas animáveis)
    R.add(box(9, 8.4, 1, cor("#141217"), x0, 0, z0 - 46.6)); const ar = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.4, 8, 24, Math.PI), cor("#3a3346")); ar.position.set(x0, 7, z0 - 46); R.add(ar);
    const luzV = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 8), new THREE.MeshBasicMaterial({ color: "#ff2a2a" })); luzV.position.set(x0, 4, z0 - 46.05); R.add(luzV);
    for (const s2 of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(x0 + s2 * 3.3, 0, z0 - 45.9); const fl = box(3.3, 8, 0.4, emi("#0b0a0e", "#000"), -s2 * 1.65, 0, 0); piv.add(fl); const rn = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 6, 20), emi("#5a1a1a", "#3a0000")); rn.position.set(-s2 * 1.65, 4.6, 0.25); piv.add(rn); R.add(piv); if (s2 < 0) EXP.portaE = piv; else EXP.portaD = piv; }
  }
  { const [x0, , z0] = XT; // sala do trono: chão escuro, pilares, trono de pedra
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(40, 50), cor("#1b1a1f")); ch.rotation.x = -Math.PI / 2; ch.position.set(x0, 0.01, z0); R.add(ch);
    R.add(box(40, 20, 1, cor("#141216"), x0, 0, z0 - 16)); for (const sx of [-1, 1]) R.add(box(1, 20, 50, cor("#141216"), x0 + sx * 18, 0, z0));
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 16, 12), cor("#2e2a33")); p.position.set(x0 + sx * 9, 8, z0 + 8 - i * 6); R.add(p); const fg = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 8), new THREE.MeshBasicMaterial({ color: "#ff3b1f" })); fg.position.set(x0 + sx * 8, 3.6, z0 + 8 - i * 6); R.add(fg); }
    for (let i = 0; i < 4; i++) R.add(box(10 - i * 1.5, 0.5, 2, cor("#3a3540"), x0, i * 0.5, z0 - 6 - i * 1.2));
    R.add(box(7, 2, 4, cor("#4a4452"), x0, 2, z0 - 12)); R.add(box(7, 11, 1.4, cor("#3f3946"), x0, 2, z0 - 13.6)); for (const sx of [-1, 1]) R.add(box(1.2, 3.4, 4, cor("#4a4452"), x0 + sx * 3.4, 2, z0 - 12));
    const tap = new THREE.Mesh(new THREE.PlaneGeometry(3, 24), new THREE.MeshLambertMaterial({ color: "#5c0f14" })); tap.rotation.x = -Math.PI / 2; tap.position.set(x0, 0.02, z0 + 4); R.add(tap);
  }
  return { ...W, montanha };
}
