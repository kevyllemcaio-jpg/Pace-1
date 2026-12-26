// "E se eu acordasse com os poderes do Sukuna?" — 1ª pessoa, cidade japonesa (cruzamento de Tóquio) e domínio próprio
import { ator, pis, desliza, quadro as quadro0, sm, pr, eo, ei, lerp, kick, shake, explosao, fumaca, POVO, TOQUIO } from "../../web/livre.js";
// Rei Carmesim: personagem original do canal (cabelo vermelho-escuro, quimono roxo com dourado, olhos âmbar, marcas douradas)
const SUKU = { jacket: "#2a1640", pants: "#1e1030", boots: "#120a18", skin: "#e8b48e", hat: "messy", hair: "#8e1424", limbs: "normal", sash: "#d4a017", kimono: { red: "#d4a017", gola: "#1a0d28" }, marcas: "#e0a92a", iris: "#ffb020", irisGlow: 0.8 };
const SS = 0.97;
const suku = (x, z, opts = {}, ex = {}) => ator(SUKU, x, z, { expr: "smirk", blink: 0, ...opts }, { scale: SS, seed: 31, ...ex });
const [CX, , CZ] = TOQUIO, X = CX, Z = CZ + 2, EY = 1.41 * SS, HX = X + 0.36, HY = EY - 0.1; // ele no meio do cruzamento; olhos; mão erguida
const glow = (rgb, a = 1) => (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 124); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.25, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const tela = (fn) => (g) => fn(g);
const preto = (a) => (g) => { if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, 1080, 1920); } };
const tinta = (rgba) => (g) => { g.fillStyle = rgba; g.fillRect(0, 0, 1080, 1920); };
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const R = (i, k = 1) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;

// luz volumétrica: feixes de sol entre os prédios (cartões aditivos suaves que oscilam devagar)
function quadro(o) { if (!o.semRaios) { const fx = (o.fx = o.fx || []), t = (o.cam?.pos?.[0] || 0) * 0.01;
    for (let i = 0; i < 5; i++) fx.push({ key: "raio" + i, kind: "glow", cw: 128, ch: 512, x: X - 7 + i * 3.4, y: 9, z: Z - 9 - (i % 2) * 3, w: 1.6 + (i % 3) * 0.6, h: 22, rot: 0.42, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(255,236,190,.0)"); gr.addColorStop(0.25, "rgba(255,236,190,.16)"); gr.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 512); const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = h; g.fillRect(0, 0, 128, 512); } }); }
  return quadro0(o); }
// multidão andando pela faixa (ou fugindo)
function multidao(f, n = 14, foge = 0, perto = 0) {
  return Array.from({ length: n }, (_, i) => { const dir = i % 2 ? 1 : -1, zz = Z - 3 + (i % 7) * 1.1 - perto, v = foge ? 0.09 : 0.03, x0 = X - 9 + R(i) * 18;
    let x = ((x0 - X + dir * f * v + 9 + 1800) % 18) + X - 9; if (Math.abs(x - X) < 0.9 && Math.abs(zz - Z) < 0.8) x += 1.6;
    return ator(POVO(i * 5 + 1), foge ? x : x, foge ? zz + f * 0.06 % 6 : zz, { mode: "stroll", phase: f * (foge ? 0.5 : 0.22) + i, expr: foge ? "shock" : "neutral", blink: pis(f, i), look: dir, pose: foge && i % 3 === 0 ? "cheeks" : undefined }, { scale: 0.82, seed: 50 + i, mirror: dir < 0 }); });
}
// partículas escuras flutuando em volta dele
function particulas(fx, f, x, z, n = 26, k = 1, cor = "30,10,30") {
  for (let i = 0; i < n; i++) { const a = R(i) * 6.28 + f * 0.02 * (0.5 + R(i, 2)), r = 0.4 + R(i, 3) * 1.2, y = ((R(i, 4) * 2.4 + f * 0.012 * (0.5 + R(i, 5))) % 2.6);
    fx.push({ key: "part" + (i % 3) + cor, kind: "soft", cw: 64, ch: 64, x: x + Math.cos(a) * r, y: 0.1 + y, z: z + Math.sin(a) * r * 0.6, w: 0.07 * k * (0.6 + R(i, 6)), h: 0.07 * k * (0.6 + R(i, 6)), draw: (p) => { const g = p.g, gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, `rgba(${cor},1)`); gr.addColorStop(0.6, `rgba(${cor},.75)`); gr.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } }); }
}
// risco de corte (linha branca brilhante)
const corteRisco = (fx, x, y, z, w, rot, t, nome = "c") => t > 0 && t < 1 && fx.push({ key: "corte" + nome + Math.round(t * 6), kind: "glow", cw: 512, ch: 64, x, y, z, w: w * (0.4 + t * 0.8), h: w * 0.07, rot, draw: (p) => { const g = p.g, a = 1 - t; const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,240,245,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 26, 512, 12); g.fillStyle = `rgba(255,80,110,${a * 0.5})`; g.fillRect(0, 20, 512, 24); } });
// pedra (inteira ou em pedaços)
const PEDRA = [[20, 40], [60, 12], [104, 22], [120, 70], [96, 112], [40, 116], [10, 80]];
const pedra = (fx, x, y, z, w, rot, nome, clip) => fx.push({ key: "pedra" + nome, cw: 128, ch: 128, x, y, z, w, h: w, rot, draw: (p) => { const g = p.g; g.save(); if (clip) { g.beginPath(); clip.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.clip(); } g.beginPath(); PEDRA.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, "#9a9a9e"); gr.addColorStop(1, "#4b4a52"); g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = "#1a1620"; g.stroke(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.ellipse(50, 40, 18, 9, -0.5, 0, 7); g.fill(); g.restore(); } });
const PEDACOS = [[[0, 0], [70, 0], [50, 64], [0, 64]], [[70, 0], [128, 0], [128, 58], [50, 64]], [[0, 64], [50, 64], [44, 128], [0, 128]], [[50, 64], [128, 58], [128, 128], [44, 128]]];
// maldição gigante (monstro)
const MONSTRO = (p, t) => { const g = p.g, W = 768, H = 768; g.save();
  g.fillStyle = "#2a1838"; g.strokeStyle = "#0d0812"; g.lineWidth = 14;
  g.beginPath(); g.moveTo(140, 760); g.bezierCurveTo(60, 420, 170, 120, 384, 110); g.bezierCurveTo(600, 120, 720, 420, 630, 760); g.closePath(); g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(384 + s * 200, 420); g.quadraticCurveTo(384 + s * 380, 380 + Math.sin(t) * 30, 384 + s * 340, 650); g.lineWidth = 60; g.strokeStyle = "#0d0812"; g.stroke(); g.lineWidth = 40; g.strokeStyle = "#2a1838"; g.stroke(); }
  const olho = (x, y, r) => { g.fillStyle = "#f4f1d0"; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = "#0d0812"; g.stroke(); g.fillStyle = "#c1121f"; g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.fill(); };
  olho(300, 260, 46); olho(470, 250, 52); olho(385, 190, 30); olho(230, 360, 24); olho(545, 350, 28); olho(390, 330, 20);
  g.fillStyle = "#120a16"; g.beginPath(); g.ellipse(384, 520, 170, 95 + Math.sin(t * 2) * 15, 0, 0, 7); g.fill();
  g.fillStyle = "#f4f1d0"; for (let i = 0; i < 9; i++) { const x = 240 + i * 36; g.beginPath(); g.moveTo(x, 440); g.lineTo(x + 18, 495); g.lineTo(x + 36, 440); g.fill(); g.beginPath(); g.moveTo(x, 600); g.lineTo(x + 18, 548); g.lineTo(x + 36, 600); g.fill(); }
  g.restore(); };
// templo do domínio: céu vermelho, santuário antigo escuro, ossos e chamas
const DOMINIO = (p, f) => { const g = p.g, W = 1024, H = 1024; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#4a0609"); gr.addColorStop(0.45, "#e0201f"); gr.addColorStop(0.72, "#7a0c10"); gr.addColorStop(1, "#200306"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,60,40,.35)"; g.beginPath(); g.arc(512, 330, 150, 0, 7); g.fill(); g.fillStyle = "#ffcf9a"; g.beginPath(); g.arc(512, 330, 70, 0, 7); g.fill();
  g.fillStyle = "#140306"; g.strokeStyle = "rgba(255,150,80,.9)"; g.lineWidth = 7; // santuário com telhados curvos
  const tel = (y, w, h) => { g.beginPath(); g.moveTo(512 - w, y + h); g.quadraticCurveTo(512 - w * 0.6, y + h * 0.4, 512, y); g.quadraticCurveTo(512 + w * 0.6, y + h * 0.4, 512 + w, y + h); g.lineTo(512 + w * 0.85, y + h + 18); g.lineTo(512 - w * 0.85, y + h + 18); g.closePath(); g.fill(); g.stroke(); };
  tel(440, 330, 90); g.fillRect(512 - 240, 545, 480, 150); g.strokeRect(512 - 240, 545, 480, 150); tel(380, 230, 70); tel(330, 140, 55);
  for (let k = -3; k <= 3; k++) g.fillRect(512 + k * 75 - 9, 545, 18, 210);
  g.fillStyle = "rgba(255,70,50,.8)"; g.beginPath(); g.moveTo(452, 700); g.quadraticCurveTo(512, 610, 572, 700); g.fill(); // boca do santuário
  g.clearRect(0, 0, W, 0); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fillRect(0, 0, W, 300); g.fillRect(0, 0, 150, H); g.fillRect(874, 0, 150, H); g.globalCompositeOperation = "source-over";
  for (let i = 0; i < 26; i++) { const x = R(i, 7) * W, h = 60 + R(i, 8) * 120, y = 1024; g.fillStyle = `rgba(255,${60 + R(i, 9) * 80},30,.55)`; g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x + Math.sin(f * 0.3 + i) * 15, y - h, x + 20, y); g.fill(); } };
// círculo no chão com símbolos
const CIRCULO = (p, a) => { const g = p.g; g.translate(512, 512); g.strokeStyle = `rgba(255,40,50,${a})`; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 480, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 400, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 240, 0, 7); g.stroke();
  g.lineWidth = 7; for (let i = 0; i < 18; i++) { g.save(); g.rotate(i * 0.349); g.translate(0, -440); const k = i % 4; g.beginPath(); if (k === 0) { g.moveTo(-18, 18); g.lineTo(0, -22); g.lineTo(18, 18); g.moveTo(-10, 4); g.lineTo(10, 4); } else if (k === 1) { g.arc(0, 0, 16, 0, 7); g.moveTo(0, -24); g.lineTo(0, 24); } else if (k === 2) { g.moveTo(-18, -16); g.lineTo(18, -16); g.lineTo(-18, 18); g.lineTo(18, 18); } else { g.moveTo(-16, -18); g.lineTo(16, 18); g.moveTo(16, -18); g.lineTo(-16, 18); g.moveTo(0, -24); g.lineTo(0, 24); } g.stroke(); g.restore(); } // runas inventadas
  for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.047); g.beginPath(); g.moveTo(0, -400); g.lineTo(0, -240); g.stroke(); g.restore(); } };
const anelEnergia = (fx, x, y, z, t, cor = "255,40,60", w = 6) => t > 0 && t < 1 && fx.push({ key: "anelE" + cor + Math.round(t * 10), kind: "glow", cw: 256, ch: 256, x, y, z, w: w * t, h: w * t * 0.35, flat: false, draw: (p) => { const g = p.g; g.strokeStyle = `rgba(${cor},${1 - t})`; g.lineWidth = 10; g.beginPath(); g.ellipse(128, 128, 120, 120, 0, 0, 7); g.stroke(); } });

// ===================== CENAS =====================
export function desperta(c) {
  const { f } = c, r = f - c.a, fx = [], pts = [];
  const gente = [suku(X, Z, { expr: r < 95 ? "neutral" : "smirk", look: 0 }), ...multidao(f)];
  particulas(fx, f, X, Z + 0.2, 24, 1);
  let cam;
  if (r < 78) { // cortes rápidos na multidão
    const s = Math.floor(r / 26), q = (r % 26) / 26;
    cam = [
      { pos: [X - 5 + q * 1.2, 1.5, Z + 6], look: [X - 2, 1.2, Z - 2], fov: 50 },
      { pos: [X + 6 - q, 2.4, Z + 1], look: [X, 1.0, Z - 3], fov: 46 },
      { pos: [X + 0.6, 0.6, Z + 5 - q], look: [X, 1.5, Z - 4], fov: 54 },
    ][s];
  } else cam = desliza(c, { pos: [X + 0.3, 1.45, Z + 9], look: [X, 1.3, Z], fov: 46 }, { pos: [X + 0.05, EY - 0.05, Z + 1.5], look: [X, EY - 0.1, Z], fov: 36 }, sm(pr(f, c.a + 78, c.b - 6)));
  return quadro({ cam, foco: [X, 1.4, Z], gente, fx, pts, flash: r === 26 || r === 52 || r === 78 ? 0.25 : 0 });
}
export function corte(c) {
  const { f } = c, ct = c.em("cortes", c.a + 40), to = c.em("tocar", ct + 50), fx = [], pts = [], px = HX + 0.12, py = HY + 0.12, pz = Z + 0.3;
  const gente = [suku(X, Z, { pose: f >= c.a + 10 ? "point" : undefined, expr: f >= to ? "evil" : "smirk", look: 1 }), ...multidao(f, 10)];
  if (f < to) pedra(fx, px + 0.1, py + Math.sin(f * 0.15) * 0.03, pz, 0.2, f * 0.02, "inteira");
  else PEDACOS.forEach((cl, i) => { const t = (f - to) / 30, dx = (i % 2 ? 1 : -1) * t * 0.25, dy = -t * t * 1.4 + (i < 2 ? 0.05 : -0.05); pedra(fx, px + 0.1 + dx, Math.max(0.08, py + dy), pz + (i % 2) * 0.02, 0.2, f * 0.02 + t * (i - 1.5) * 2, "p" + i, cl); });
  for (let k = 0; k < 3; k++) corteRisco(fx, px + 0.1, py, pz + 0.05, 0.8, -0.6 + k * 0.6, pr(f, to - 2 + k * 2, to + 8 + k * 2), "p" + k);
  particulas(fx, f, X, Z + 0.2, 16, 0.8);
  const cam = f < to + 4 ? desliza(c, { pos: [X + 0.3, EY - 0.1, Z + 2.4], look: [X + 0.15, EY - 0.15, Z], fov: 42 }, { pos: [X + 0.45, EY - 0.1, Z + 1.9], look: [px - 0.1, py, pz], fov: 40 }, pr(f, c.a, to + 4))
    : desliza(c, { pos: [X + 0.6, EY - 0.15, Z + 2.0], look: [px, py - 0.2, pz], fov: 42 }, { pos: [X + 0.8, 0.7, Z + 1.6], look: [px, 0.2, pz], fov: 44 }, sm(pr(f, to + 4, c.b)));
  return quadro({ cam: kick(cam, f, to, 0.8), foco: [px, py, pz], gente, fx, pts, flash: f >= to && f < to + 3 ? [0.5, 0.25, 0.1][f - to] : 0 });
}
export function corteFala(c) {
  const { f } = c, fx = [], pts = [];
  for (let k = 0; k < 4; k++) corteRisco(fx, X + 0.5 - k * 0.3, 1.0 + k * 0.4, Z - 1.5, 1.4, 0.4 - k * 0.3, ((f - c.a + k * 13) % 26) / 26, "f" + k);
  const gente = [suku(X, Z, { expr: f > c.a + 30 ? "evil" : "smirk", pose: "point", look: 1 })];
  const cam = desliza(c, { pos: [X - 0.35, EY - 0.1, Z + 1.9], look: [X + 0.1, EY - 0.15, Z], fov: 38 }, { pos: [X - 0.2, EY - 0.08, Z + 1.5], look: [X + 0.1, EY - 0.12, Z], fov: 36 });
  return quadro({ cam, foco: [X, EY, Z], gente, fx, pts });
}
export function monstro(c) {
  const { f } = c, co = c.em("começo", c.a + 20), la = c.em("lançar", c.a + 90), gi = c.em("gigantescas", la + 40), fx = [], pts = [];
  const MX = X + 6.5, MZ = Z - 4, vivo = f < gi + 4, k = pr(f, co - 10, co + 20);
  if (vivo) fx.push({ key: "monstro" + Math.floor(f / 3) % 6, cw: 768, ch: 768, x: MX, y: 3.6 * sm(k) + 0.1, z: MZ, w: 7.5, h: 7.5 * sm(k) + 0.01, draw: (p) => MONSTRO(p, Math.floor(f / 3) % 6) });
  for (let k2 = 0; k2 < 6; k2++) { const t = pr(f, la + k2 * 5, la + k2 * 5 + 16); if (t > 0 && t < 1) { const xx = lerp(X + 0.8, MX, t); corteRisco(fx, xx, 1.4 + k2 * 0.25, lerp(Z, MZ, t), 2.4, -0.3 + (k2 % 3) * 0.3, 0.3, "m" + k2); } }
  if (f >= gi) { explosao(fx, MX, 3.6, MZ + 0.5, pr(f, gi, gi + 16), 8, "#e9d5ff"); for (let i = 0; i < 40; i++) { const t = (f - gi) / 40; if (t < 1) fx.push({ key: "faisca" + (i % 2), kind: "glow", cw: 64, ch: 64, x: MX + (R(i) - 0.5) * 7 * (0.3 + t), y: 3.6 + (R(i, 2) - 0.5) * 6 * (0.3 + t) + t * 1.5, z: MZ + 0.6, w: 0.25 * (1 - t), h: 0.25 * (1 - t), draw: glow("220,180,255") }); } }
  const gente = [suku(X, Z, { pose: f >= la ? "point" : undefined, expr: f >= gi ? "evil" : "smirk", look: 1 }), ...multidao(f, 12, f >= co ? 1 : 0, 0)];
  const cam = desliza(c, { pos: [X + 2.6, 2.0, Z + 13], look: [X + 2.9, 2.4, Z - 2], fov: 58 }, { pos: [X + 2.8, 1.7, Z + 11.5], look: [X + 3.1, 2.6, Z - 2], fov: 60 });
  return quadro({ cam: shake(kick(cam, f, gi, 1.2), f, f >= gi && f < gi + 18 ? 1 : f >= co && f < co + 12 ? 0.5 : 0), foco: [X + 4, 2, Z - 1], gente, fx, pts, flash: f >= gi && f < gi + 4 ? [0.6, 0.4, 0.2, 0.1][f - gi] : 0 });
}
const chamaBola = (fx, x, y, z, w, f, nome = "ch") => { fx.push({ key: "chamaG", kind: "glow", cw: 256, ch: 256, x, y, z, w: w * 2.6, h: w * 2.6, draw: glow("255,120,30", 0.8) }); fx.push({ key: "chama" + nome + (f % 4), kind: "glow", cw: 256, ch: 256, x, y, z: z + 0.01, w, h: w * 1.25, draw: (p) => { const g = p.g; for (let i = 0; i < 7; i++) { const a = (f + i * 9) * 0.4; g.fillStyle = ["rgba(255,80,20,.8)", "rgba(255,170,40,.85)", "rgba(255,240,180,.95)"][i % 3]; g.beginPath(); g.moveTo(128 - 70 + i * 6, 220); g.quadraticCurveTo(128 + Math.sin(a) * 50, 20 + i * 12, 128 + 70 - i * 6, 220); g.fill(); } g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(128, 175, 38, 0, 7); g.fill(); } }); };
export function chamaFala(c) {
  const { f } = c, t = pr(f, c.a + 8, c.b), fx = [], pts = [], hx = HX - 0.08, hy = HY - 0.05, w = 0.08 + sm(t) * 0.3;
  chamaBola(fx, hx + 0.08, hy + w * 0.5, Z + 0.25, w, f); pts.push({ pos: [hx, hy + 0.2, Z + 0.6], col: "#ff8a2a", i: 2 + t * 6, d: 5 });
  const gente = [suku(X, Z, { pose: "point", expr: "evil", look: 1 })];
  const ang = lerp(-0.5, 0.5, sm(pr(f, c.a, c.b))), d = 2.0;
  const cam = { pos: [X + Math.sin(ang) * d + 0.15, EY - 0.05, Z + Math.cos(ang) * d], look: [X + 0.15, EY - 0.08, Z], fov: 38 };
  return quadro({ cam, foco: [X, EY, Z], gente, fx, pts });
}
export function chama(c) {
  const { f } = c, ch = c.em("chamas", c.a + 30), ce = c.em("céu", ch + 30), fx = [], pts = [], hx = HX;
  const sobe = pr(f, ch, ce), y = lerp(EY + 0.6, 26, ei(sobe)), voou = f >= ch;
  if (f < ce) { chamaBola(fx, voou ? lerp(hx, X + 1, sobe) : hx, voou ? y : HY + 0.2, Z + 0.25, voou ? 0.38 + sobe * 2 : 0.38, f); pts.push({ pos: [hx, Math.min(y, 6), Z + 0.6], col: "#ff8a2a", i: 7, d: 8 }); }
  if (f >= ce) { explosao(fx, X + 1, 26, Z - 4, pr(f, ce, ce + 24), 40, "#ffb347"); explosao(fx, X - 6, 30, Z - 8, pr(f, ce + 6, ce + 30), 28, "#ff6b3a"); explosao(fx, X + 8, 24, Z - 6, pr(f, ce + 10, ce + 34), 24, "#ffd23f"); }
  const gente = [suku(X, Z, { pose: voou ? "up" : "point", expr: "evil", look: 0 }), ...multidao(f, 10, 0, 0).map((p) => ({ ...p, opts: { ...p.opts, mode: f >= ce ? "stand" : p.opts.mode, expr: f >= ce ? "shock" : "neutral", look: 0 } }))];
  const cam = !voou ? desliza(c, { pos: [X + 0.6, 1.0, Z + 3.2], look: [X + 0.2, 1.5, Z], fov: 46 }, { pos: [X + 0.5, 0.9, Z + 2.8], look: [X + 0.3, 1.8, Z], fov: 46 }, pr(f, c.a, ch))
    : desliza(c, { pos: [X + 0.5, 0.6, Z + 5], look: [X + 0.6, 6, Z - 2], fov: 58 }, { pos: [X + 0.5, 0.5, Z + 7], look: [X + 0.8, 14, Z - 4], fov: 62 }, sm(pr(f, ch, c.b)));
  const k = pr(f, ce, ce + 10) * (1 - pr(f, ce + 50, c.b + 20) * 0.6);
  return quadro({ cam: shake(cam, f, f >= ce && f < ce + 20 ? 1 : 0), foco: [X, 1.4, Z], gente, fx, pts, flash: f >= ce && f < ce + 4 ? [0.7, 0.45, 0.25, 0.1][f - ce] : 0, over: tinta(`rgba(255,150,60,${k * 0.1})`) });
}
export function regen(c) {
  const { f } = c, rg = c.em("regeneração", c.a + 60), fx = [], pts = [], t = pr(f, rg - 10, rg + 40);
  for (let i = 0; i < 14; i++) { const a = i * 0.45 + f * 0.05, k = (1 - t) * (f >= rg - 10 ? 1 : 0.4); if (k > 0.03) fx.push({ key: "sombra" + (i % 3), kind: "soft", cw: 128, ch: 128, x: X + Math.cos(a) * 0.35, y: 0.4 + (i % 7) * 0.22, z: Z + Math.sin(a) * 0.2 + 0.1, w: 0.6 * k + 0.1, h: 0.6 * k + 0.1, draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(40,0,30,.85)"); gr.addColorStop(1, "rgba(40,0,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }); }
  if (f >= rg) for (let i = 0; i < 12; i++) { const tt = ((f - rg) * 0.03 + R(i)) % 1; fx.push({ key: "brilhoR", kind: "glow", cw: 64, ch: 64, x: X + (R(i, 2) - 0.5) * 0.7, y: 0.3 + tt * 1.8, z: Z + 0.25, w: 0.08, h: 0.08, draw: glow("255,90,110") }); }
  const gente = [suku(X, Z, { pose: "hold", expr: f >= rg ? "smirk" : "neutral", look: 0 })];
  const cam = desliza(c, { pos: [X + 0.4, 1.3, Z + 2.6], look: [X, 1.15, Z], fov: 44 }, { pos: [X + 0.2, 1.3, Z + 2.0], look: [X, 1.2, Z], fov: 42 });
  return quadro({ cam, foco: [X, 1.3, Z], gente, fx, pts });
}
export function regenFala(c) {
  const { f } = c, fx = [], pts = [];
  particulas(fx, f, X, Z + 0.3, 14, 0.7, "120,10,30");
  const gente = [suku(X, Z, { expr: "smirk", look: 0 })];
  const cam = desliza(c, { pos: [X, EY - 0.05, Z + 1.8], look: [X, EY - 0.1, Z], fov: 36 }, { pos: [X, EY - 0.05, Z + 1.45], look: [X, EY - 0.08, Z], fov: 34 });
  return quadro({ cam: kick(cam, f, c.em("parar", c.b - 15), 0.6), foco: [X, EY, Z], gente, fx, pts });
}
export function dominio(c) {
  const { f } = c, ex = c.em("expansão", c.a + 40), dm = c.em("domínio", ex + 20), te = c.em("território", dm + 30), fx = [], pts = [];
  const esc = sm(pr(f, ex, dm + 10)), troca = sm(pr(f, dm, dm + 20)), ci = sm(pr(f, ex, dm));
  if (ci > 0) fx.push({ key: "circulo", kind: "glow", cw: 1024, ch: 1024, x: X, y: 0.06, z: Z, w: 9 * ci, h: 9 * ci, flat: true, rot: f * 0.01, draw: (p) => CIRCULO(p, 0.95) });
  if (troca > 0.5) fx.push({ key: "dominio" + (Math.floor(f / 4) % 4), cw: 1024, ch: 1024, x: X, y: 2.9, z: Z - 9, w: 12, h: 12, draw: (p) => DOMINIO(p, Math.floor(f / 4) % 4) }); fx.push({ key: "ceuDom", cw: 64, ch: 256, x: X, y: 12, z: Z - 12, w: 80, h: 40, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2a0306"); gr.addColorStop(0.7, "#b8181a"); gr.addColorStop(1, "#e0201f"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); } }); fx.push({ key: "chaoDom", cw: 64, ch: 64, x: X, y: 0.04, z: Z - 2, w: 60, h: 60, flat: true, draw: (p) => { const g = p.g, gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "#3a0a0e"); gr.addColorStop(1, "#0a0204"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } });
  if (f >= te) for (let k = 0; k < 3; k++) anelEnergia(fx, X, 0.3 + k * 0.6, Z, ((f - te + k * 10) % 30) / 30, "255,40,60", 9);
  particulas(fx, f, X, Z + 0.2, 30, 1.1, "200,20,40");
  const gente = [suku(X, Z, { pose: f >= ex ? "abre" : undefined, expr: "evil", look: 0 })];
  const cam = f < ex ? desliza(c, { pos: [X, EY + 0.01, Z + 1.0], look: [X, EY + 0.01, Z], fov: 30 }, { pos: [X, EY + 0.01, Z + 0.8], look: [X, EY + 0.01, Z], fov: 28 }, pr(f, c.a, ex))
    : desliza(c, { pos: [X, 1.4, Z + 3.4], look: [X, 1.2, Z], fov: 50 }, { pos: [X + 0.3, 4.6, Z + 7], look: [X, 2.5, Z - 6], fov: 58 }, sm(pr(f, ex + 10, c.b)));
  return quadro({ semRaios: troca > 0.5, luz: "golden", dim: lerp(0.8, 0.55, esc), cam: shake(cam, f, f >= dm && f < dm + 16 ? 0.8 : 0), foco: [X, 1.3, Z], gente, fx, pts, flash: f >= dm && f < dm + 3 ? [0.4, 0.25, 0.1][f - dm] : 0, over: junta(tinta(`rgba(120,0,10,${esc * 0.25})`), preto(esc * (1 - troca) * 0.45)) });
}
export function poder(c) {
  const { f } = c, fx = [], pts = [];
  fx.push({ key: "dominio" + (Math.floor(f / 4) % 4), cw: 1024, ch: 1024, x: X, y: 2.9, z: Z - 9, w: 12, h: 12, draw: (p) => DOMINIO(p, Math.floor(f / 4) % 4) }); fx.push({ key: "ceuDom", cw: 64, ch: 256, x: X, y: 12, z: Z - 12, w: 80, h: 40, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2a0306"); gr.addColorStop(0.7, "#b8181a"); gr.addColorStop(1, "#e0201f"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); } }); fx.push({ key: "chaoDom", cw: 64, ch: 64, x: X, y: 0.04, z: Z - 2, w: 60, h: 60, flat: true, draw: (p) => { const g = p.g, gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, "#3a0a0e"); gr.addColorStop(1, "#0a0204"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } });
  fx.push({ key: "circulo", kind: "glow", cw: 1024, ch: 1024, x: X, y: 0.06, z: Z, w: 9, h: 9, flat: true, rot: f * 0.01, draw: (p) => CIRCULO(p, 0.95) });
  for (let i = 0; i < 22; i++) { const a = i * 0.29 + f * 0.08, r = 0.7 + (i % 4) * 0.3; fx.push({ key: "giro" + (i % 2), kind: "glow", cw: 64, ch: 64, x: X + Math.cos(a) * r, y: 0.4 + (i % 6) * 0.3 + Math.sin(a * 2) * 0.1, z: Z + Math.sin(a) * r * 0.5, w: 0.14, h: 0.14, draw: glow(i % 2 ? "255,40,60" : "40,0,10") }); }
  for (let i = 0; i < 48; i++) { const y = 0.1 + ((f - c.a) * 0.01 * (0.6 + R(i)) + R(i, 2) * 0.5) % 3.2, a = R(i, 3) * 6.28, r = 0.9 + R(i, 4) * 4.5; pedra(fx, X + Math.cos(a) * r, y, Z - 0.8 + Math.sin(a) * r * 0.6, 0.1 + R(i, 5) * 0.28, f * 0.03 * (R(i, 6) - 0.5), "fl" + (i % 3)); } // escombros procedurais
  const gente = [suku(X, Z, { pose: "abre", expr: "evil", look: 0 })];
  const cam = desliza(c, { pos: [X + 0.4, 1.3, Z + 3.0], look: [X, 1.25, Z], fov: 48 }, { pos: [X, EY - 0.05, Z + 1.5], look: [X, EY - 0.08, Z], fov: 36 }, sm(pr(f, c.a, c.b)));
  return quadro({ semRaios: true, luz: "golden", dim: 0.55, cam, foco: [X, EY, Z], gente, fx, pts, over: tinta("rgba(120,0,10,.22)") });
}
export function final(c) {
  const { f } = c, de = c.em("derrotar", c.b - 30), fx = [], pts = [];
  const esc = sm(pr(f, c.a + 20, de)), corte = f >= c.b - 10;
  const gente = [suku(X, Z, { expr: "smirk", look: 0 }), ...multidao(f, 8)];
  const cam = desliza(c, { pos: [X, EY, Z + 2.0], look: [X, EY, Z], fov: 36 }, { pos: [X, EY, Z + 1.25], look: [X, EY, Z], fov: 32 }, sm(pr(f, c.a, de)));
  const olhos = (g) => { if (esc <= 0) return; g.fillStyle = `rgba(0,0,0,${corte ? 1 : esc * 0.96})`; g.fillRect(0, 0, 1080, 1920); if (corte) return;
    for (const s of [-1, 1]) { const x = 540 + s * 150, y = 940; const gr = g.createRadialGradient(x, y, 4, x, y, 120); gr.addColorStop(0, `rgba(255,40,60,${esc})`); gr.addColorStop(1, "rgba(255,0,30,0)"); g.fillStyle = gr; g.fillRect(x - 130, y - 130, 260, 260); g.fillStyle = `rgba(255,220,225,${esc})`; g.beginPath(); g.ellipse(x, y, 70, 9, s * -0.12, 0, 7); g.fill(); } };
  return quadro({ cam, foco: [X, EY, Z], gente, fx, pts, over: olhos });
}
export { glow, tinta, preto, junta, R, particulas, corteRisco, pedra, PEDACOS, DOMINIO, CIRCULO, anelEnergia, chamaBola, SUKU };
