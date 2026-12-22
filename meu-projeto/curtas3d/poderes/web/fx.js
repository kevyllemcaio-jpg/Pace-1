// Cartões de efeito do kit de poderes (todos desenhados em canvas, viram billboards no mundo 3D)
import { fxBurst, fxPuff, fxStars } from "../../kit/toon.js";
export const cl = (x) => Math.max(0, Math.min(1, x));
export const sm = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const pr = (f, a, b) => cl((f - a) / (b - a));
export const eo = (x) => 1 - (1 - cl(x)) ** 3, ei = (x) => cl(x) ** 3;
export const lerp = (a, b, t) => a + (b - a) * t;
export const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const blink = (f, seed) => { const per = 70 + (seed * 37) % 50, ph = Math.floor(f + seed * 13) % per; return ph < 4 ? [0.5, 1, 1, 0.5][ph] : 0; };
export const kick = (c, f, at, a = 1) => { if (at == null) return c; const d = Math.floor(f - at); if (d < 0 || d > 7) return c; const s = (d % 2 ? -1 : 1) * a * (1 - d / 8) * 0.06; return { ...c, look: [c.look[0] + s, c.look[1] + s * 0.6, c.look[2]], roll: (c.roll || 0) + s * 0.15 }; };
export const shake = (c, f, a) => a <= 0 ? c : { ...c, look: [c.look[0] + Math.sin(f * 2.1) * 0.05 * a, c.look[1] + Math.cos(f * 2.7) * 0.04 * a, c.look[2]], roll: (c.roll || 0) + Math.sin(f * 1.7) * 0.012 * a };
/** câmera que vai de A para B ao longo do plano com suavização */
export const viagem = (A, B, t) => ({ pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? A.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) });

const COR = { ouro: ["255,214,90", "#FFD21F"], fogo: ["255,120,40", "#ff7b29"], gelo: ["120,210,255", "#8fd8ff"], raio: ["150,190,255", "#bcd4ff"], verde: ["80,230,160", "#52e3a1"], roxo: ["190,120,255", "#b57bff"], agua: ["70,160,255", "#4aa3ff"] };
export const cor = (n) => COR[n] || COR.ouro;

export function aura(fx, pts, x, y, z, f, nome = "ouro", forte = 1, h = 2.3) {
  const [rgb, hex] = cor(nome), pul = 1 + 0.06 * Math.sin(f * 0.3);
  fx.push({ key: "aura" + nome, kind: "glow", cw: 256, ch: 384, x, y: y + h * 0.5, z: z - 0.05, w: 1.7 * forte * pul, h: h * 1.3 * forte * pul, draw: (p) => {
    const g = p.g, gr = g.createRadialGradient(128, 192, 10, 128, 192, 180); gr.addColorStop(0, `rgba(${rgb},.75)`); gr.addColorStop(0.5, `rgba(${rgb},.28)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(128, 192, 128, 192, 0, 0, 7); g.fill(); } });
  pts.push({ pos: [x, y + 1.2, z + 0.6], col: hex, i: 1.2 * forte, d: 5 });
  for (let i = 0; i < 6; i++) { const ph = (f * 0.03 + i / 6) % 1; fx.push({ key: "faisca" + nome, kind: "glow", cw: 64, ch: 64, x: x + Math.sin(i * 2.3 + f * 0.05) * 0.6, y: y + ph * h * 1.1, z: z + 0.1, w: 0.12 * (1 - ph), h: 0.12 * (1 - ph), draw: (p) => { const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, `rgba(${rgb},.8)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } }); }
}
export const coroa = (fx, x, y, z, s = 1) => fx.push({ key: "coroa", cw: 256, ch: 160, x, y, z: z + 0.04, w: 0.6 * s, h: 0.375 * s, draw: (p) => {
  p.poly([[20, 150], [10, 40], [70, 95], [128, 15], [186, 95], [246, 40], [236, 150]], "#FFD21F", 12);
  for (const [cx, c] of [[128, "#e63946"], [64, "#2E86F0"], [192, "#2E86F0"]]) p.ell(cx, 118, 15, 15, c, 6); } });
export const balao = (fx, txt, x, y, z, k, w = 1.8, cor2 = "#e63946") => k > 0.01 && fx.push({ key: "balao" + txt, cw: 768, ch: 320, x, y, z, w: w * k, h: (w * 320 / 768) * k, draw: (p) => {
  const g = p.g; g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 14; g.beginPath(); g.roundRect(20, 20, 728, 210, 60); g.moveTo(300, 228); g.lineTo(250, 305); g.lineTo(380, 228); g.fill(); g.stroke();
  g.fillStyle = cor2; let s = 110; g.font = `900 ${s}px Arial Black, Arial`; while (g.measureText(txt).width > 660 && s > 40) { s -= 6; g.font = `900 ${s}px Arial Black, Arial`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 384, 128); } });
export const explosao = (fx, x, y, z, t, w = 2.4, c = "#ffd23f") => t > 0 && t < 1 && fx.push({ key: "burst" + c + Math.round(t * 30), cw: 512, ch: 512, x, y, z, w, h: w, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxBurst(p, t, c, 12, 40, 280); } });
export const fumaca = (fx, x, y, z, t, w = 1.2) => t > 0 && t < 1 && fx.push({ key: "puff" + Math.round(t * 20), kind: "soft", cw: 256, ch: 256, x, y: y + t * 0.8, z, w: w * (0.6 + t), h: w * (0.6 + t), draw: (p) => { p.g.scale(256 / 600, 256 / 600); fxPuff(p, t); } });
export const estrelas = (fx, x, y, z, w = 1) => fx.push({ key: "estrelas", cw: 512, ch: 512, x, y, z, w, h: w, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxStars(p, 0.5); } });
export const velocidade = (fx, x, y, z, dir = -1) => fx.push({ key: "vel" + dir, kind: "soft", cw: 512, ch: 256, x, y, z, w: 2.2, h: 1.1, draw: (p) => { const g = p.g; g.strokeStyle = "rgba(255,255,255,.85)"; g.lineCap = "round"; g.lineWidth = 14; for (let i = 0; i < 5; i++) { const yy = 40 + i * 44, x0 = dir < 0 ? 40 + (i % 2) * 60 : 300 - (i % 2) * 60; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + 200, yy); g.stroke(); } } });
/** raio zigue-zague de A até B (glow aditivo) */
export function raio(fx, pts, A, B, f, seed = 0, nome = "raio") {
  const [rgb] = cor(nome), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, mz = (A[2] + B[2]) / 2, len = Math.hypot(B[0] - A[0], B[1] - A[1]), ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const k = Math.floor(f / 2) % 4;
  fx.push({ key: "raio" + nome + seed + k, kind: "glow", cw: 512, ch: 128, x: mx, y: my, z: mz + 0.1, w: len, h: len * 0.25, rot: ang, draw: (p) => {
    const g = p.g; let r = (seed * 97 + k * 31) % 1000;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const path = [[8, 64]]; for (let i = 1; i < 9; i++) path.push([8 + i * 62, 64 + (rnd() - 0.5) * 70]); path.push([504, 64]);
    for (const [lw, c] of [[22, `rgba(${rgb},.35)`], [10, `rgba(${rgb},.9)`], [4, "rgba(255,255,255,1)"]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath(); path.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke(); } } });
  pts.push({ pos: [mx, my, mz + 1], col: "#cfe0ff", i: 2.5, d: 12 });
}
/** chuva de itens: tipo = chocolate | doce | neve | gota | folha | moeda */
export function chuva(fx, cx, cy, cz, f, tipo, n = 26, larg = 6, alt = 5, prof = 3) {
  const desenho = {
    chocolate: (p) => { p.poly([[10, 20], [54, 10], [58, 44], [14, 54]], "#6b3e26", 5); p.stroke([[20, 32], [52, 25]], 3); },
    doce: (p) => { p.ell(32, 32, 16, 16, "#ff5fa2", 5); p.poly([[16, 32], [2, 20], [2, 44]], "#ff5fa2", 4); p.poly([[48, 32], [62, 20], [62, 44]], "#ff5fa2", 4); },
    neve: (p) => { p.ell(32, 32, 20, 20, "#ffffff", 4); },
    gota: (p) => p.ell(32, 34, 12, 22, "#7cc4ff", 4),
    folha: (p) => p.ell(32, 32, 24, 12, "#52b788", 4),
    moeda: (p) => { p.ell(32, 32, 22, 22, "#FFD21F", 5); p.ell(32, 32, 10, 10, "#f4b400", 0); },
  }[tipo] || ((p) => p.ell(32, 32, 20, 20, "#fff", 4));
  for (let i = 0; i < n; i++) { const r = (i * 0.618) % 1, sp = 0.35 + (i % 5) * 0.06, y = cy + alt - ((f * sp * 0.08 + r * alt) % alt);
    fx.push({ key: "chuva" + tipo, cw: 64, ch: 64, x: cx + (r - 0.5) * larg + Math.sin(f * 0.05 + i) * 0.1, y, z: cz + ((i * 0.37) % 1 - 0.5) * prof, w: 0.28, h: 0.28, rot: f * 0.08 + i, draw: desenho }); }
}
export function chamas(fx, pts, x, y, z, f, s = 1, nome = "fogo") {
  const [rgb, hex] = cor(nome);
  for (let i = 0; i < 5; i++) { const ph = (f * 0.06 + i / 5) % 1; fx.push({ key: "chama" + nome + (Math.floor(f / 3) % 3), kind: "glow", cw: 128, ch: 192, x: x + Math.sin(i * 1.9) * 0.25 * s, y: y + ph * 0.9 * s, z: z + 0.08, w: 0.45 * s * (1 - ph * 0.6), h: 0.7 * s * (1 - ph * 0.5), draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 130, 4, 64, 120, 90); gr.addColorStop(0, "rgba(255,250,200,1)"); gr.addColorStop(0.35, `rgba(${rgb},.9)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(120, 80, 124, 180, 64, 188); g.bezierCurveTo(4, 180, 8, 80, 64, 4); g.fill(); } }); }
  pts.push({ pos: [x, y + 0.5, z + 0.5], col: hex, i: 1.6 * s, d: 5 });
}
/** bichos (cartões simples): gato, cachorro, passaro, pato */
export const bicho = (fx, tipo, x, y, z, f, s = 0.6, salto = 0) => fx.push({ key: "bicho" + tipo + (Math.floor(f / 4) % 2), cw: 256, ch: 256, x, y: y + s * 0.5 + Math.abs(Math.sin(f * 0.3 + x)) * salto, z, w: s, h: s, draw: (p) => {
  const c = { gato: "#f39c3d", cachorro: "#c68b59", passaro: "#4cc9f0", pato: "#ffd166" }[tipo] || "#aaa";
  if (tipo === "passaro" || tipo === "pato") { p.ell(128, 150, 80, 60, c, 9); p.ell(170, 100, 40, 38, c, 9); p.poly([[205, 100], [245, 112], [205, 122]], "#f4a261", 6); p.ell(178, 92, 7, 9, "#241726", 0); const asa = Math.floor(f / 4) % 2 ? -30 : 10; p.poly([[90, 140], [140, 140 + asa], [60, 110 + asa]], c, 7); return; }
  p.ell(128, 170, 70, 55, c, 9); p.ell(128, 96, 56, 50, c, 9);
  if (tipo === "gato") { p.poly([[82, 75], [92, 30], [118, 62]], c, 8); p.poly([[174, 75], [164, 30], [138, 62]], c, 8); } else { p.ell(78, 100, 18, 36, "#8d5a3a", 7); p.ell(178, 100, 18, 36, "#8d5a3a", 7); }
  p.ell(108, 94, 9, 12, "#241726", 0); p.ell(148, 94, 9, 12, "#241726", 0); p.ell(128, 118, 11, 8, "#241726", 0); } });
export const etiqueta = (txt, f, a, b) => (g) => {
  if (!txt || f < a || f >= b) return; const k = Math.min(eo((f - a) / 8), 1 - pr(f, b - 8, b)); if (k <= 0) return;
  g.save(); g.translate(540, 260); g.scale(k, k); g.rotate(-0.04); let s = 86; g.font = `900 ${s}px Arial Black, Arial`; while (g.measureText(txt).width > 860) { s -= 4; g.font = `900 ${s}px Arial Black, Arial`; }
  g.textAlign = "center"; g.textBaseline = "middle"; const w = g.measureText(txt).width + 90; g.beginPath(); g.roundRect(-w / 2, -72, w, 144, 30); g.fillStyle = "#FFD21F"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.fillStyle = "#241726"; g.fillText(txt, 0, 6); g.restore();
};
// ---------- efeitos do lote 2 ----------
const giz = (g, path, cor, lw = 14) => { g.strokeStyle = cor; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.beginPath(); path.forEach(([x, y], i) => (i ? g.lineTo(x + Math.sin(i * 7.3) * 3, y + Math.cos(i * 5.1) * 3) : g.moveTo(x, y))); g.stroke(); };
// desenhos que viram reais: estilo cartoon com contorno grosso (cores de giz de cera)
const INKC = "#241726";
const pinta = (g, cor, fn, lw = 10) => { g.beginPath(); fn(g); g.fillStyle = cor; g.fill(); g.lineWidth = lw; g.strokeStyle = INKC; g.lineJoin = g.lineCap = "round"; g.stroke(); };
const elip = (x, y, rx, ry, r = 0) => (g) => g.ellipse(x, y, rx, ry, r, 0, Math.PI * 2);
const poli = (pts) => (g) => { pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
// DRAGÃO de verdade (1024x768): vermelho-escuro, asas abertas que batem, boca aberta com fogo, olho de pupila fina
const DRAGAO = (g, bat = 0) => {
  const C = "#1c1a22", E = "#0b0a0e", B = "#7a0f1a", M = "#9e0f1c", up = bat * 60;
  // cauda longa com espinhos e ponta de lança
  const cauda = (q) => { q.moveTo(380, 520); q.bezierCurveTo(250, 640, 140, 560, 60, 690); q.lineTo(40, 660); q.bezierCurveTo(120, 520, 250, 590, 360, 470); q.closePath(); };
  pinta(g, C, cauda, 12);
  for (let k = 0; k < 4; k++) { const x = 300 - k * 70, y = 560 + (k % 2) * 20 - k * 2; pinta(g, "#c1121f", poli([[x, y], [x - 18, y - 42], [x - 34, y + 4]]), 7); }
  pinta(g, "#c1121f", poli([[60, 690], [0, 740], [20, 640], [70, 655]]), 9);
  // asa de trás (esquerda) e asa da frente (direita): ossos + membrana recortada
  const asa = (ox, oy, pts, cor) => { const [p0, p1, p2, p3] = pts; pinta(g, cor, (q) => { q.moveTo(ox, oy); q.lineTo(p0[0], p0[1]); q.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 70, p1[0], p1[1]); q.quadraticCurveTo((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 70, p2[0], p2[1]); q.quadraticCurveTo((p2[0] + p3[0]) / 2, (p2[1] + p3[1]) / 2 + 60, p3[0], p3[1]); q.closePath(); }, 12);
    g.lineWidth = 9; g.strokeStyle = "#c1121f"; for (const p of pts) { g.beginPath(); g.moveTo(ox, oy); g.lineTo(p[0], p[1]); g.stroke(); } pinta(g, "#f4e3c1", poli([[p0[0], p0[1]], [p0[0] - 10, p0[1] - 34], [p0[0] + 14, p0[1] - 6]]), 6); };
  asa(430, 380, [[200, 40 - up], [90, 150 - up * 0.7], [60, 290 - up * 0.4], [200, 400]], E);
  // pernas de trás
  pinta(g, C, (q) => { q.moveTo(380, 520); q.quadraticCurveTo(330, 600, 360, 680); q.lineTo(420, 680); q.quadraticCurveTo(420, 610, 460, 540); q.closePath(); }, 11);
  for (let k = 0; k < 3; k++) pinta(g, "#f4e3c1", poli([[355 + k * 22, 676], [362 + k * 22, 712], [372 + k * 22, 676]]), 6);
  // corpo
  pinta(g, C, (q) => q.ellipse(500, 470, 190, 120, -0.15, 0, Math.PI * 2), 13);
  pinta(g, B, (q) => q.ellipse(530, 520, 140, 58, -0.12, 0, Math.PI * 2), 10);
  g.lineWidth = 6; g.strokeStyle = "#4a0910"; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(420 + k * 40, 480 - k * 4); g.quadraticCurveTo(425 + k * 40, 525, 418 + k * 40, 570 - k * 6); g.stroke(); }
  // espinhos nas costas e no pescoço
  [[330, 385], [380, 360], [430, 345], [480, 340], [530, 340], [585, 330], [630, 300], [665, 262], [692, 228]].forEach(([x, y], k) => pinta(g, "#c1121f", poli([[x - 18, y + 8], [x - 4, y - 46 + (k % 2) * 8], [x + 18, y + 4]]), 6));
  // pescoço
  pinta(g, C, (q) => { q.moveTo(560, 400); q.bezierCurveTo(620, 360, 640, 280, 700, 230); q.lineTo(770, 280); q.bezierCurveTo(720, 330, 700, 420, 650, 470); q.closePath(); }, 12);
  pinta(g, B, (q) => { q.moveTo(650, 455); q.bezierCurveTo(690, 400, 715, 330, 755, 292); q.lineTo(770, 300); q.bezierCurveTo(735, 345, 715, 420, 668, 470); q.closePath(); }, 7);
  // perna da frente com garras
  pinta(g, C, (q) => { q.moveTo(600, 520); q.quadraticCurveTo(640, 600, 610, 680); q.lineTo(670, 680); q.quadraticCurveTo(690, 600, 660, 500); q.closePath(); }, 11);
  for (let k = 0; k < 3; k++) pinta(g, "#f4e3c1", poli([[606 + k * 22, 676], [612 + k * 22, 716], [624 + k * 22, 676]]), 6);
  // asa da frente
  asa(520, 360, [[760, 20 - up], [900, 90 - up * 0.7], [990, 220 - up * 0.4], [880, 360]], M);
  // CABEÇA: mandíbula aberta com fogo dentro
  pinta(g, "#3a0a12", poli([[745, 300], [900, 318], [880, 392], [760, 372]]), 0);
  const gr = g.createRadialGradient(800, 345, 4, 800, 345, 80); gr.addColorStop(0, "rgba(255,240,150,1)"); gr.addColorStop(0.5, "rgba(255,140,30,.9)"); gr.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(810, 345, 70, 30, 0.1, 0, 7); g.fill();
  pinta(g, C, poli([[740, 360], [880, 382], [900, 405], [860, 418], [745, 395]]), 11); // mandíbula de baixo
  for (let k = 0; k < 5; k++) { const h = [26, 14, 34, 18, 28][k]; pinta(g, "#efe6c8", poli([[775 + k * 24, 378 + k * 3], [781 + k * 24 + (k % 2) * 5, 378 + k * 3 - h], [793 + k * 24, 380 + k * 3]]), 4); }
  pinta(g, C, poli([[690, 250], [760, 222], [840, 238], [915, 280], [920, 312], [880, 318], [760, 310], [705, 300]]), 12); // crânio + focinho
  for (let k = 0; k < 6; k++) { const h = [30, 16, 40, 20, 34, 14][k]; pinta(g, "#efe6c8", poli([[768 + k * 25, 311], [776 + k * 25 - (k % 2) * 4, 311 + h], [788 + k * 25, 313]]), 4); }
  g.strokeStyle = "rgba(190,230,200,.85)"; g.lineWidth = 6; for (const [x, l] of [[800, 70], [852, 50]]) { g.beginPath(); g.moveTo(x, 400); g.quadraticCurveTo(x + 6, 400 + l / 2, x - 2, 400 + l); g.stroke(); g.fillStyle = "rgba(190,230,200,.85)"; g.beginPath(); g.arc(x - 2, 404 + l, 7, 0, 7); g.fill(); }
  // chifres curvados
  pinta(g, "#2b2730", (q) => { q.moveTo(712, 248); q.quadraticCurveTo(620, 230, 570, 110); q.quadraticCurveTo(660, 190, 735, 232); q.closePath(); }, 9); pinta(g, "#c1121f", poli([[570, 110], [585, 150], [600, 135]]), 5);
  pinta(g, "#2b2730", (q) => { q.moveTo(745, 232); q.quadraticCurveTo(690, 160, 705, 70); q.quadraticCurveTo(735, 170, 775, 226); q.closePath(); }, 9); pinta(g, "#c1121f", poli([[705, 70], [708, 112], [722, 104]]), 5);
  for (const [x, y] of [[800, 240], [830, 246], [858, 258]]) pinta(g, "#2b2730", poli([[x - 10, y + 4], [x, y - 18], [x + 10, y + 4]]), 5);
  // olho bravo e narina
  const ge = g.createRadialGradient(790, 262, 2, 790, 262, 60); ge.addColorStop(0, "rgba(255,40,40,.9)"); ge.addColorStop(1, "rgba(255,0,0,0)"); g.fillStyle = ge; g.beginPath(); g.arc(790, 262, 60, 0, 7); g.fill();
  pinta(g, "#ff2a2a", (q) => q.ellipse(790, 262, 24, 14, -0.15, 0, Math.PI * 2), 7);
  g.fillStyle = INKC; g.beginPath(); g.ellipse(794, 262, 4, 12, 0, 0, 7); g.fill();
  g.lineWidth = 12; g.strokeStyle = INKC; g.beginPath(); g.moveTo(755, 238); g.lineTo(825, 255); g.stroke();
  g.fillStyle = INKC; g.beginPath(); g.ellipse(895, 288, 9, 5, 0.4, 0, 7); g.fill();
  // fumaça saindo da narina
  g.fillStyle = "rgba(200,200,210,.7)"; for (const [x, y, r] of [[925, 270, 14], [948, 252, 11], [966, 232, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
};
const RABISCOS = {
  pizza: (g) => {
    pinta(g, "#ffd166", poli([[70, 110], [442, 110], [256, 450]]), 12);
    pinta(g, "#c98a3c", (q) => { q.moveTo(60, 110); q.quadraticCurveTo(256, 50, 452, 110); q.lineTo(442, 140); q.quadraticCurveTo(256, 90, 70, 140); q.closePath(); }, 12);
    for (const [x, y, r] of [[190, 190, 30], [310, 185, 28], [255, 285, 30], [225, 370, 20]]) pinta(g, "#e63946", elip(x, y, r, r), 7);
    g.fillStyle = "#52b788"; for (const [x, y] of [[270, 210], [200, 260], [320, 260]]) { g.beginPath(); g.ellipse(x, y, 10, 5, 0.6, 0, 7); g.fill(); }
  },
  cachorro: (g) => {
    g.lineCap = "round"; g.strokeStyle = INKC; g.lineWidth = 34; g.beginPath(); g.moveTo(125, 260); g.quadraticCurveTo(70, 220, 85, 150); g.stroke();
    g.strokeStyle = "#c68b59"; g.lineWidth = 20; g.beginPath(); g.moveTo(125, 260); g.quadraticCurveTo(70, 220, 85, 150); g.stroke();
    for (const x of [150, 200, 290, 340]) { pinta(g, "#c68b59", (q) => q.roundRect(x, 300, 40, 110, 18), 9); pinta(g, "#a8724a", elip(x + 22, 412, 26, 12), 7); }
    pinta(g, "#c68b59", elip(245, 280, 130, 70));
    pinta(g, "#8d5a3a", elip(205, 255, 42, 26, -0.2), 0);
    pinta(g, "#e63946", (q) => q.roundRect(318, 215, 60, 26, 10), 7);
    pinta(g, "#c68b59", elip(375, 170, 72, 64));
    pinta(g, "#f1d3b0", elip(432, 200, 46, 32));
    pinta(g, "#ff7aa2", (q) => q.roundRect(420, 222, 26, 40, 13), 7);
    pinta(g, "#8d5a3a", elip(330, 165, 26, 58, 0.35), 9);
    pinta(g, INKC, elip(470, 186, 15, 11), 0);
    g.fillStyle = INKC; g.beginPath(); g.arc(392, 152, 11, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(396, 148, 4, 0, 7); g.fill();
    g.lineWidth = 7; g.strokeStyle = INKC; g.beginPath(); g.moveTo(410, 212); g.quadraticCurveTo(430, 226, 455, 212); g.stroke();
  },
  ponte: (g) => { pinta(g, "#a8724a", (q) => q.roundRect(14, 290, 484, 34, 10), 10); g.strokeStyle = "#e63946"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(20, 292); g.quadraticCurveTo(255, 40, 492, 292); g.stroke(); g.lineWidth = 8; for (let x = 60; x < 480; x += 52) { const t = (x - 20) / 472, y = 292 - 2 * t * (1 - t) * 252 * 2 / 2 * 2; g.beginPath(); g.moveTo(x, 292); g.lineTo(x, Math.max(80, 292 - 4 * t * (1 - t) * 126)); g.stroke(); } },
  carro: (g) => { pinta(g, "#e63946", poli([[50, 330], [50, 250], [150, 240], [200, 170], [340, 170], [400, 240], [465, 255], [465, 330]]), 12); pinta(g, "#bfe6ff", poli([[215, 185], [265, 185], [265, 240], [175, 240]]), 8); pinta(g, "#bfe6ff", poli([[285, 185], [330, 185], [375, 240], [285, 240]]), 8); for (const x of [140, 380]) { pinta(g, INKC, elip(x, 335, 44, 44), 0); pinta(g, "#c0c7d1", elip(x, 335, 18, 18), 6); } pinta(g, "#FFD21F", elip(455, 275, 12, 10), 6); },
  borracha: (g) => { g.save(); g.translate(256, 256); g.rotate(-0.4); g.fillStyle = "#ff8fab"; g.strokeStyle = INKC; g.lineWidth = 14; g.beginPath(); g.roundRect(-200, -90, 260, 180, 24); g.fill(); g.stroke(); g.fillStyle = "#2E86F0"; g.beginPath(); g.roundRect(60, -90, 150, 180, 24); g.fill(); g.stroke(); g.restore(); },
  bolo: (g) => { pinta(g, "#ff8fab", (q) => q.roundRect(100, 250, 312, 170, 20), 12); pinta(g, "#fff3b0", (q) => { q.moveTo(100, 270); for (let x = 100; x <= 412; x += 52) q.quadraticCurveTo(x + 26, 320, x + 52, 270); q.lineTo(412, 250); q.lineTo(100, 250); q.closePath(); }, 8); pinta(g, "#2E86F0", (q) => q.roundRect(246, 160, 20, 90, 6), 7); pinta(g, "#ff8c3a", elip(256, 140, 14, 22), 6); for (const x of [150, 210, 300, 360]) pinta(g, "#e63946", elip(x, 248, 14, 14), 6); },
};
export const rabisco = (fx, forma, x, y, z, s = 1.6, k = 1, f = 0) => forma === "dragao" ? k > 0.02 && fx.push({ key: "dragao" + Math.round((Math.sin(f * 0.25) + 1) * 2), cw: 1024, ch: 768, x, y: y + s * 0.375 * k, z, w: s * k, h: s * 0.75 * k, draw: (p) => DRAGAO(p.g, Math.round((Math.sin(f * 0.25) + 1) * 2) / 4 - 0.5) }) : k > 0.02 && fx.push({ key: "rab" + forma, cw: 512, ch: 512, x, y: y + s * 0.5 * k, z, w: s * k, h: s * k, draw: (p) => (RABISCOS[forma] || RABISCOS.pizza)(p.g) });
export const caderno = (fx, x, y, z, s = 0.9) => fx.push({ key: "caderno", cw: 512, ch: 384, x, y, z, w: s, h: s * 0.75, draw: (p) => { const g = p.g; g.fillStyle = "#fffdf5"; g.strokeStyle = "#241726"; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, 484, 356, 20); g.fill(); g.stroke(); g.strokeStyle = "#9ad0ff"; g.lineWidth = 4; for (let yy = 80; yy < 360; yy += 40) { g.beginPath(); g.moveTo(30, yy); g.lineTo(480, yy); g.stroke(); } g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 14); g.lineTo(256, 370); g.stroke(); } });
export const botao = (fx, pts, x, y, z, apertado = false, s = 0.7) => { fx.push({ key: "botao" + (apertado ? 1 : 0), cw: 256, ch: 256, x, y, z, w: s, h: s, draw: (p) => { p.ell(128, 180, 100, 44, "#5c677d", 10); p.ell(128, apertado ? 165 : 140, 80, 38, "#e63946", 10); if (!apertado) p.poly([[48, 140], [48, 170], [208, 170], [208, 140]], "#e63946", 0); p.ell(100, apertado ? 158 : 128, 18, 8, "#ff8fa3", 0); } }); pts.push({ pos: [x, y + 0.3, z + 0.4], col: "#ff3b5c", i: 0.8, d: 2 }); };
export const vergonha = (fx, x, y, z, f, s = 1) => { fx.push({ key: "vergonha", kind: "soft", cw: 256, ch: 128, x, y: y + 1.62 * s, z: z + 0.06, w: 0.62 * s, h: 0.31 * s, draw: (p) => { const g = p.g; for (const cx of [52, 204]) { const gr = g.createRadialGradient(cx, 70, 2, cx, 70, 46); gr.addColorStop(0, "rgba(255,70,110,.85)"); gr.addColorStop(1, "rgba(255,70,110,0)"); g.fillStyle = gr; g.fillRect(cx - 50, 20, 100, 100); } } });
  fx.push({ key: "gota" + (Math.floor(f / 8) % 2), cw: 64, ch: 96, x: x + 0.33 * s, y: y + 1.95 * s - (f % 16) * 0.004, z: z + 0.07, w: 0.1 * s, h: 0.15 * s, draw: (p) => p.ell(32, 56, 18, 30, "#9fd4ff", 5) }); };
export const mascara = (fx, x, y, z, s = 1) => fx.push({ key: "mascara", cw: 256, ch: 96, x, y: y + 1.74 * s, z: z + 0.07, w: 0.62 * s, h: 0.23 * s, draw: (p) => { p.poly([[8, 30], [248, 30], [236, 80], [150, 70], [128, 50], [106, 70], [20, 80]], "#241726", 0); p.ell(80, 52, 22, 13, "#fff", 0); p.ell(176, 52, 22, 13, "#fff", 0); } });
export const relogio = (fx, x, y, z, txt, s = 0.9) => fx.push({ key: "rel" + txt, cw: 256, ch: 256, x, y, z, w: s, h: s, draw: (p) => { p.ell(128, 128, 110, 110, "#fff3b0", 12); const g = p.g; g.fillStyle = "#e63946"; g.font = "900 110px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 136); } });
export const lupa = (fx, x, y, z, s = 0.5) => fx.push({ key: "lupa", cw: 256, ch: 256, x, y, z, w: s, h: s, draw: (p) => { p.ell(100, 100, 70, 70, "#bfe6ff", 14); p.stroke([[150, 150], [230, 230]], 26); } });
export const coracoes = (fx, x, y, z, f) => { for (let i = 0; i < 3; i++) { const ph = (f * 0.02 + i / 3) % 1; fx.push({ key: "cor", cw: 128, ch: 128, x: x + (i - 1) * 0.35, y: y + ph * 0.9, z, w: 0.25 * (1 - ph * 0.4), h: 0.25 * (1 - ph * 0.4), draw: (p) => { const g = p.g; g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(-5, 60, 20, 5, 64, 35); g.bezierCurveTo(108, 5, 133, 60, 64, 110); g.fillStyle = "#ff3b5c"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#241726"; g.stroke(); } }); } };
export const pensa = (fx, txt, x, y, z, k, w = 1.6) => k > 0.01 && fx.push({ key: "pensa" + txt, cw: 768, ch: 384, x, y, z, w: w * k, h: w * 0.5 * k, draw: (p) => { const g = p.g; g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 12; for (const [cx, cy, r] of [[384, 150, 140], [230, 160, 100], [540, 160, 100], [300, 90, 90], [470, 90, 90]]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(384, 160, 330, 110, 0, 0, 7); g.fill(); for (const [cx, cy, r] of [[250, 300, 26], [200, 350, 16]]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "#241726"; let s = 80; g.font = `900 ${s}px Arial Black, Arial`; while (g.measureText(txt).width > 560 && s > 30) { s -= 6; g.font = `900 ${s}px Arial Black, Arial`; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 384, 160); } });
export const meteoro = (fx, pts, x, y, z, f, s = 3) => { fx.push({ key: "meteoro", kind: "glow", cw: 512, ch: 512, x, y, z, w: s * 1.6, h: s * 1.6, rot: -0.7, draw: (p) => { const g = p.g, gr = g.createLinearGradient(256, 0, 256, 512); gr.addColorStop(0, "rgba(255,120,40,0)"); gr.addColorStop(1, "rgba(255,200,80,.9)"); g.fillStyle = gr; g.beginPath(); g.moveTo(180, 0); g.lineTo(332, 0); g.lineTo(380, 380); g.lineTo(132, 380); g.fill(); } });
  fx.push({ key: "meteoroR" + (Math.floor(f / 3) % 3), cw: 256, ch: 256, x, y, z: z + 0.1, w: s, h: s, draw: (p) => { const k = Math.floor(f / 3) % 3; p.poly([[128, 20 + k * 4], [210, 70], [236, 150], [180, 226], [90, 230], [26, 160], [40, 70]], "#6b4f3a", 10); p.ell(100, 110, 26, 20, "#4a3426", 0); p.ell(160, 170, 20, 16, "#4a3426", 0); } });
  pts.push({ pos: [x, y, z + 1], col: "#ff8c3a", i: 3, d: 14 }); };
export const vulcao = (fx, x, y, z, k = 0, s = 0.9) => fx.push({ key: "vulcao" + Math.round(k * 4), cw: 256, ch: 256, x, y: y + s * 0.5, z, w: s, h: s, draw: (p) => { p.poly([[40, 236], [110, 80], [146, 80], [216, 236]], "#8d6e63", 8); p.ell(128, 84, 20, 8, "#4a3426", 4); if (k > 0) { p.ell(128, 70 - 30 * k, 14 + 16 * k, 10 + 10 * k, "#ff7b29", 4); } } });
export const placa = (fx, txt, x, y, z, w = 1.6, fundo = "#FFD21F", tinta = "#241726") => fx.push({ key: "placa" + txt + fundo, cw: 768, ch: 256, x, y, z, w, h: w / 3, draw: (p) => { const g = p.g; g.fillStyle = fundo; g.strokeStyle = "#241726"; g.lineWidth = 14; g.beginPath(); g.roundRect(10, 10, 748, 236, 30); g.fill(); g.stroke(); let s = 130; g.font = `900 ${s}px Arial Black, Arial`; while (g.measureText(txt).width > 680 && s > 30) { s -= 6; g.font = `900 ${s}px Arial Black, Arial`; } g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 384, 134); } });
