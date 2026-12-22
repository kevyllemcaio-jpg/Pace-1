// Mundo aberto do Short 1 "coração de herói": uma cidade só (hospital, avenida, prédios, outdoor, praça com árvore,
// casa do herói, montanhas) + os interiores em corte (quarto do hospital, quarto, cozinha e banheiro da casa).
import * as THREE from "three";
import { lam, V, NOINK } from "../../kit/motor.js";
import { grassHD, cobbleHD, facadeHD, roofHD, planksHD, stoneHD, ctex } from "../../kit/paint.js";
import { Pen, bodyFront } from "../../kit/toon.js";
import { HEROI } from "./elenco.js";

const box = (w, h, d, m, x, y, z, ry = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z); g.rotation.y = ry; g.castShadow = g.receiveShadow = true; return g; };
const cyl = (r1, r2, h, m, x, y, z, n = 12) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); g.position.set(x, y + h / 2, z); g.castShadow = g.receiveShadow = true; return g; };
const cor = (c) => lam("c" + c, () => ({ color: c }));
const tex = (key, t, rx, ry) => lam(key, () => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; return { map: tt }; });

/** prédio com fachada pintada nas 4 faces e telhado plano (ou de duas águas) */
function predio(R, x, z, w, d, h, wall, shutter, ry = 0, roof = null) {
  const mf = lam(`fac_${wall}_${w}_${h}`, () => ({ map: facadeHD(`${wall}_${w}_${h}`, w, h, { wall, shutter, door: true }) }));
  const ms = lam(`fac_${wall}_${d}_${h}`, () => ({ map: facadeHD(`${wall}_${d}_${h}`, d, h, { wall, shutter }) }));
  const top = cor("#8d8a96");
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [ms, ms, top, top, mf, mf]);
  g.position.set(x, h / 2, z); g.rotation.y = ry; g.castShadow = g.receiveShadow = true; R.add(g);
  R.add(box(w + 0.3, 0.4, d + 0.3, cor("#efe7d8"), x, h, z, ry));
  if (roof) {
    const r = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 3, 4, 1), lam("roof" + roof, () => ({ map: roofHD(roof) })));
    r.rotation.y = Math.PI / 4 + ry; r.scale.set(w / Math.hypot(w, d) * 1.41, 1, d / Math.hypot(w, d) * 1.41); r.position.set(x, h + 1.9, z); r.castShadow = true; R.add(r);
  }
}

function arvore(R, x, z, s = 1, cores = ["#5fae4a", "#4f9d44", "#72b853"]) {
  R.add(cyl(0.28 * s, 0.42 * s, 4.2 * s, cor("#8a5a3c"), x, 0, z, 8));
  const blobs = [[0, 5.2, 0, 2.3], [-1.5, 4.6, 0.4, 1.6], [1.6, 4.7, -0.2, 1.7], [0.3, 6.4, -0.3, 1.6], [0.2, 4.6, 1.4, 1.5]];
  blobs.forEach(([dx, dy, dz, r], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), cor(cores[i % 3])); m.position.set(x + dx * s, dy * s, z + dz * s); m.castShadow = m.receiveShadow = true; R.add(m); });
}

/** textura do outdoor: herói fazendo pose + letreiro */
function texOutdoor() {
  const c = document.createElement("canvas"); c.width = 1200; c.height = 700; const g = c.getContext("2d");
  const gr = g.createRadialGradient(600, 380, 40, 600, 380, 700); gr.addColorStop(0, "#5aa8ff"); gr.addColorStop(1, "#1A4FB8"); g.fillStyle = gr; g.fillRect(0, 0, 1200, 700);
  g.save(); g.globalAlpha = 0.18; g.fillStyle = "#FFD21F"; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(600, 380); const a = i / 16 * Math.PI * 2; g.lineTo(600 + Math.cos(a) * 900, 380 + Math.sin(a) * 900); g.lineTo(600 + Math.cos(a + 0.12) * 900, 380 + Math.sin(a + 0.12) * 900); g.fill(); } g.restore();
  g.save(); g.translate(330, 30); g.scale(0.66, 0.66); bodyFront(new Pen(g), HEROI.capa, { mode: "stand", pose: "up", expr: "grin", seed: 3, capeFly: 1 }); g.restore();
  g.font = "900 110px Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round";
  g.lineWidth = 22; g.strokeStyle = "#241726"; g.strokeText("HERÓI DA CIDADE", 600, 655); g.fillStyle = "#FFD21F"; g.fillText("HERÓI DA CIDADE", 600, 655);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** tela do monitor cardíaco (atualizada a cada quadro) */
function telaMonitor() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 384; const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const desenhar = (f, rate, quebrado) => {
    g.fillStyle = quebrado ? "#16161a" : "#0b1d16"; g.fillRect(0, 0, 512, 384);
    if (quebrado) { g.strokeStyle = "#9aa0a6"; g.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(256, 190); g.lineTo(256 + Math.cos(a) * 320, 190 + Math.sin(a) * 260); g.stroke(); } t.needsUpdate = true; return; }
    g.strokeStyle = "#3cff8f"; g.lineWidth = 8; g.beginPath();
    const amp = Math.min(150, 50 + rate * 12);
    for (let x = 0; x <= 512; x += 4) { const ph = ((x / 512) * 2 + (f / 30) * rate) % 1; const y = ph > 0.42 && ph < 0.5 ? 220 - amp * Math.sin(((ph - 0.42) / 0.08) * Math.PI) : ph > 0.5 && ph < 0.55 ? 220 + amp * 0.4 * Math.sin(((ph - 0.5) / 0.05) * Math.PI) : 220; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.fillStyle = rate > 5 ? "#ff4d4d" : "#3cff8f"; g.font = "900 80px Arial Black, Arial"; g.textAlign = "right"; g.fillText(String(Math.round(60 * rate)), 490, 90);
    t.needsUpdate = true;
  };
  return { t, desenhar };
}

export function construir(M) {
  const R = M.root;
  // ---------- chão, ruas ----------
  const grama = tex("grama", grassHD(), 120, 120);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), grama); ch.rotation.x = -Math.PI / 2; ch.receiveShadow = true; R.add(ch);
  const asfalto = cor("#5b5f72"), calcada = tex("calcada", cobbleHD(), 60, 4);
  const rua = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), asfalto); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); m.receiveShadow = true; R.add(m); };
  rua(0, 0, 400, 10); rua(0, 0, 10, 400);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 3), calcada); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.06, s * 6.5); m.receiveShadow = true; R.add(m); }
  for (let x = -195; x < 200; x += 6) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.3), cor("#f4f1ea")); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, 0); R.add(m); }
  // ---------- hospital (norte da avenida) ----------
  predio(R, 0, -22, 26, 14, 15, "#f4f1ea", "#7fb6d9");
  R.add(box(6, 1.2, 0.4, cor("#ffffff"), 0, 15.6, -14.8));
  R.add(box(0.9, 3, 0.3, cor("#e63946"), 0, 15.9, -14.5)); R.add(box(3, 0.9, 0.3, cor("#e63946"), 0, 16.95, -14.5));
  // janela do quarto (2º andar, frente): vão escuro + vidraças que abrem
  R.add(box(2.4, 2.2, 0.1, cor("#26324a"), 6, 5.2, -14.96));
  const vid = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(6 + s * 1.2, 5.2, -14.88); const m = box(1.2, 2.2, 0.06, lam("vidro", () => ({ color: "#bfe6ff" })), -s * 0.6, 0, 0); p.add(m); R.add(p); return p; });
  // ---------- prédios da avenida ----------
  const paleta = [["#f2c38b", "#6a8fb8"], ["#e8a598", "#3f6fb5"], ["#bfe3d0", "#c25a3a"], ["#f7e0a3", "#5d7a3a"], ["#c9d7f2", "#8c3b4a"], ["#f0b37e", "#2f5f6a"]];
  let k = 0;
  for (const s of [-1, 1]) for (let x = -150; x <= 150; x += 15) {
    if (s < 0 && Math.abs(x) < 20) continue; // hospital
    if (s > 0 && x >= 20 && x <= 60) continue; // praça
    const [w, c] = paleta[k++ % 6], h = 8 + ((k * 37) % 13);
    predio(R, x, s * 16, 12, 12, h, w, c, 0, k % 3 === 0 ? "#c0533a" : null);
  }
  // ---------- praça com a árvore do gato ----------
  const praca = new THREE.Mesh(new THREE.CircleGeometry(16, 40), tex("praca", stoneHD("praca"), 6, 6)); praca.rotation.x = -Math.PI / 2; praca.position.set(40, 0.05, 22); praca.receiveShadow = true; R.add(praca);
  arvore(R, 40, 24, 1.3);
  arvore(R, 30, 30, 0.9); arvore(R, 52, 30, 1.0); arvore(R, 26, 17, 0.8);
  for (const [x, z] of [[34, 16], [46, 16]]) { R.add(box(2.4, 0.15, 0.6, cor("#a8724a"), x, 0.5, z)); R.add(box(0.15, 0.5, 0.5, cor("#3d414c"), x - 1, 0, z)); R.add(box(0.15, 0.5, 0.5, cor("#3d414c"), x + 1, 0, z)); }
  // ---------- outdoor ----------
  const out = new THREE.Group(); out.position.set(-34, 0, 9); out.rotation.y = Math.PI; R.add(out);
  for (const s of [-1, 1]) out.add(box(0.5, 9, 0.5, cor("#5c677d"), s * 4, 0, 0));
  out.add(box(13, 7.6, 0.4, cor("#FFD21F"), 0, 8, -0.1));
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), new THREE.MeshBasicMaterial({ map: texOutdoor() })); painel.position.set(0, 11.8, 0.12); out.add(painel);
  // ---------- casa do herói (leste) ----------
  predio(R, 95, -26, 10, 9, 6, "#ffe0a3", "#2E86F0", 0, "#c0533a");
  // ---------- montanhas e árvores ao fundo ----------
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, d = 380 + (i % 3) * 60, h = 70 + ((i * 53) % 90);
    const m = new THREE.Mesh(new THREE.ConeGeometry(h * 1.2, h, 6), cor(i % 2 ? "#7d9a74" : "#8aa57e")); m.position.set(Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d); R.add(m);
    const neve = new THREE.Mesh(new THREE.ConeGeometry(h * 0.36, h * 0.3, 6), cor("#f4f6fb")); neve.position.set(m.position.x, h - 2 - h * 0.15, m.position.z); R.add(neve);
  }
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, d = 190 + (i % 7) * 18; arvore(R, Math.cos(a) * d, Math.sin(a) * d, 1 + (i % 3) * 0.3); }

  // ---------- INTERIORES (sets em corte, longe da cidade) ----------
  const piso = tex("piso", planksHD(), 3, 3);
  const sala = (cx, cz, w, d, h, parede, chao = piso) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), chao); f.rotation.x = -Math.PI / 2; f.position.set(cx, 0.03, cz); f.receiveShadow = true; R.add(f);
    R.add(box(w, h, 0.2, cor(parede), cx, 0, cz - d / 2));
    R.add(box(0.2, h, d, cor(parede), cx - w / 2, 0, cz));
    R.add(box(w + 0.4, 0.3, 0.3, cor("#ffffff"), cx, 0, cz - d / 2 + 0.15));
  };
  // quarto do hospital em (0, 0, 300): parede direita com janela
  const H0 = V(0, 0, 300);
  sala(H0.x, H0.z, 9, 7, 3.4, "#cdebe6", lam("pisoH", () => ({ color: "#e9eef2" })));
  R.add(box(0.2, 3.4, 2.2, cor("#cdebe6"), 4.5, 0, 296.6)); R.add(box(0.2, 3.4, 2.2, cor("#cdebe6"), 4.5, 0, 302.4));
  R.add(box(0.2, 0.9, 2.6, cor("#cdebe6"), 4.5, 0, 299.5)); R.add(box(0.2, 0.6, 2.6, cor("#cdebe6"), 4.5, 2.8, 299.5));
  const janH = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(4.5, 1.85, 299.5 + s * 1.3); const m = box(0.06, 1.9, 1.3, lam("vidro", () => ({ color: "#bfe6ff" })), 0, -0.95, -s * 0.65); p.add(m); R.add(p); return p; });
  // cidade vista pela janela (cartão pintado)
  const vista = ctex("vistaJan", 512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4f8cdb"); gr.addColorStop(1, "#cfe3f2"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { const bh = 150 + ((i * 97) % 200); g.fillStyle = ["#9aa5cf", "#7d8ab8", "#b5c0e0"][i % 3]; g.fillRect(i * 66, 512 - bh, 60, bh); g.fillStyle = "#fff3b0"; for (let k2 = 0; k2 < 6; k2++) g.fillRect(i * 66 + 10 + (k2 % 2) * 24, 512 - bh + 20 + Math.floor(k2 / 2) * 40, 14, 20); } });
  const vm = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ map: vista, fog: false })); vm.position.set(7, 1.8, 299.5); vm.rotation.y = -Math.PI / 2; vm.layers.set(NOINK); R.add(vm);
  // cruz vermelha na parede
  R.add(box(0.5, 1.4, 0.05, cor("#e63946"), -2.5, 1.8, 296.55)); R.add(box(1.4, 0.5, 0.05, cor("#e63946"), -2.5, 2.25, 296.55));
  // cama de hospital (grupo que levanta)
  const cama = new THREE.Group(); R.add(cama);
  const camaBase = () => { cama.position.set(-0.8, 0, 299.8); cama.rotation.set(0, 0, 0); };
  cama.add(box(2.2, 0.12, 1.1, cor("#c9ced6"), 0, 0.55, 0));
  cama.add(box(2.1, 0.22, 1.0, cor("#ffffff"), 0, 0.67, 0));
  cama.add(box(1.3, 0.1, 1.06, cor("#8ecae6"), 0.35, 0.88, 0));
  cama.add(box(0.5, 0.16, 0.8, cor("#fffaf0"), -0.75, 0.88, 0));
  for (const [x, z] of [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]]) cama.add(box(0.06, 0.55, 0.06, cor("#9aa0a6"), x, 0, z));
  cama.add(box(0.08, 1.0, 1.1, cor("#9aa0a6"), -1.1, 0.5, 0)); cama.add(box(0.08, 0.6, 1.1, cor("#9aa0a6"), 1.1, 0.5, 0));
  camaBase();
  // monitor cardíaco
  const mon = telaMonitor();
  const monitor = new THREE.Group(); monitor.position.set(1.0, 0, 298.0); R.add(monitor);
  monitor.add(cyl(0.04, 0.04, 1.5, cor("#9aa0a6"), 0, 0, 0)); monitor.add(cyl(0.3, 0.3, 0.06, cor("#5c677d"), 0, 0, 0));
  monitor.add(box(0.8, 0.62, 0.22, cor("#3d4451"), 0, 1.45, 0));
  const telaM = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.5), new THREE.MeshBasicMaterial({ map: mon.t })); telaM.position.set(0, 1.76, 0.115); monitor.add(telaM);

  // casa: quarto (200,0,200), cozinha (215,0,200), banheiro (230,0,200)
  sala(200, 200, 7, 6, 3, "#ffd6a5");
  R.add(box(0.8, 1.2, 0.05, cor("#bfe6ff"), 200.5, 1.2, 197.08)); // janelinha
  const camaC = new THREE.Group(); camaC.position.set(199, 0, 199.5); R.add(camaC);
  camaC.add(box(2.2, 0.35, 1.4, cor("#9c6644"), 0, 0.15, 0)); camaC.add(box(2.1, 0.2, 1.3, cor("#ffffff"), 0, 0.5, 0));
  camaC.add(box(1.4, 0.14, 1.36, cor("#FFD21F"), 0.35, 0.62, 0)); camaC.add(box(0.5, 0.16, 0.9, cor("#f4f1ea"), -0.75, 0.66, 0));
  camaC.add(box(0.12, 1.1, 1.4, cor("#7a4a2a"), -1.1, 0, 0));
  sala(215, 200, 7, 6, 3, "#c8e6c9");
  R.add(box(2.4, 0.08, 1.2, cor("#d9a066"), 215, 0.75, 199.8)); for (const [x, z] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]]) R.add(box(0.08, 0.75, 0.08, cor("#a8724a"), 215 + x, 0, 199.8 + z));
  const prato = cyl(0.3, 0.22, 0.05, cor("#ffffff"), 215.2, 0.83, 200.1, 20); R.add(prato);
  R.add(cyl(0.12, 0.14, 0.06, cor("#f4a261"), 215.15, 0.86, 200.05, 10)); R.add(cyl(0.1, 0.1, 0.06, cor("#52b788"), 215.33, 0.86, 200.2, 10));
  sala(230, 200, 6, 6, 3, "#bfe6ff", lam("azulejo", () => ({ color: "#e9f6ff" })));
  R.add(cyl(0.04, 0.04, 2.2, cor("#c0c7d1"), 229.4, 0, 197.4)); R.add(cyl(0.22, 0.12, 0.1, cor("#dfe5ec"), 229.4, 2.2, 197.6, 16));
  return { cama, camaBase, vid, janH, mon, monitor, painel };
}
