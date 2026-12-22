// Mundo do kit de poderes: a cidade do Short 1 + casa da família com quintal (75,0,32), sala de aula (250,0,200),
// campo aberto (40,0,80) com montanha que cresce. Interiores herdados: hospital z=300, quarto 200, cozinha 215, banheiro 230.
import * as THREE from "three";
import { lam } from "../../kit/motor.js";
import { facadeHD, roofHD, planksHD, ctex } from "../../kit/paint.js";
import { construir as cidade } from "../../coracao/web/world.js";
const box = (w, h, d, m, x, y, z, ry = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z); g.rotation.y = ry; g.castShadow = g.receiveShadow = true; return g; };
const cor = (c) => lam("c" + c, () => ({ color: c }));
export const CASA = [75, 0, 32], PORTA = [75, 0, 36.9], QUINTAL = [75, 0, 40], ESCOLA = [250, 0, 200], CAMPO = [40, 0, 80], AUDITORIO = [300, 0, 200], SHOPPING = [360, 0, 200], LAB = [440, 0, 200], PARQUE = [-60, 0, 60];
/** pontos de ancoragem das cenas declarativas (y = altura do chão do lugar) */
export const LUGAR = { quintal: [75, 0, 40], porta: [75, 0, 37.2], rua: [0, 0, 2], praca: [40, 0, 22], campo: [40, 0, 84], escola: [250, 0, 202.4], palco: [300, 0.7, 197.6], plateia: [300, 0, 203], shopping: [360, 0, 199], quarto: [200, 0, 201], cozinha: [215, 0, 201], banheiro: [230, 0, 200], hospital: [0, 0, 300], ceu: [75, 16, 42], telhado: [75, 9.6, 34] };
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
  return { ...W, montanha };
}
