// Personagens/objetos originais do Short "Respawn": a sombra mascarada, máscara caída, espada, lâmina, lágrimas.
const T = "#120a14";
function gl(g, x, y, r, c) { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function mascara(g, x, y, s, olhos = true) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#f1f3f5"; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 62, 80, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#868e96"; g.lineWidth = 4; g.beginPath(); g.moveTo(10, -80); g.lineTo(22, -40); g.lineTo(8, -10); g.lineTo(26, 30); g.stroke();
  for (const d of [-1, 1]) { g.fillStyle = "#120a14"; g.beginPath(); g.moveTo(d * 12, -12); g.lineTo(d * 48, -26); g.lineTo(d * 44, -6); g.closePath(); g.fill(); if (olhos) { gl(g, d * 32, -16, 40, "rgba(255,30,50,.9)"); g.fillStyle = "#ff2a3d"; g.beginPath(); g.ellipse(d * 32, -16, 9, 5, d * -0.3, 0, 7); g.fill(); } }
  g.strokeStyle = "#adb5bd"; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 40); g.quadraticCurveTo(0, 50, 22, 40); g.stroke(); g.restore(); }
function desSombra(g, op) {
  g.save(); g.translate(256, 0); const T2 = op.fase || 0;
  // capa esfarrapada
  g.fillStyle = "#0b0b12"; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.moveTo(-70, 250); g.quadraticCurveTo(-200, 500, -190, 1000); for (let i = 0; i <= 10; i++) g.lineTo(-190 + i * 38, 1000 - (i % 2 ? 50 + Math.sin(T2 + i) * 14 : 0)); g.quadraticCurveTo(200, 500, 70, 250); g.closePath(); g.fill(); g.stroke();
  // braço com lâmina
  if (op.lamina) { const a = op.golpe ? -1.9 : -0.5; g.save(); g.translate(120, 420); g.rotate(a); g.fillStyle = "#0b0b12"; g.beginPath(); g.roundRect(-18, 0, 36, 190, 18); g.fill(); g.stroke(); g.translate(0, 190); g.fillStyle = "#1a1a24"; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(4, 300); g.lineTo(-4, 300); g.closePath(); g.fill(); g.strokeStyle = "#7b2cbf"; g.lineWidth = 4; g.stroke(); g.restore(); }
  // capuz
  g.fillStyle = "#0b0b12"; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.moveTo(-110, 330); g.quadraticCurveTo(-130, 120, 0, 60); g.quadraticCurveTo(130, 120, 110, 330); g.quadraticCurveTo(0, 290, -110, 330); g.fill(); g.stroke();
  g.fillStyle = "#020205"; g.beginPath(); g.ellipse(0, 220, 78, 100, 0, 0, 7); g.fill();
  if (!op.semMascara) mascara(g, 0, 215, 0.95);
  g.restore();
}
/** sombra mascarada (2,2 m); op: { lamina, golpe, semMascara, fase } */
export function sombra(fx, x, z, op = {}, ex = {}) { const h = ex.h ?? 2.2, fa = Math.round((op.fase || 0) * 2) / 2; fx.push({ key: `sombra|${op.lamina ? 1 : 0}|${op.golpe ? 1 : 0}|${op.semMascara ? 1 : 0}|${fa}`, cw: 512, ch: 1024, x, y: (ex.y ?? 0) + h / 2, z, w: h / 2 * (ex.espelho ? -1 : 1), h, draw: (p) => { p.g.clearRect(0, 0, 512, 1024); desSombra(p.g, { ...op, fase: fa }); } }); }
/** máscara solta (caindo/no chão); rot girada dentro do desenho */
export function mascaraSolta(fx, x, y, z, s = 0.34, rot = 0) { const r = Math.round(rot * 4) / 4; fx.push({ key: "mascaraSolta" + r, cw: 256, ch: 256, x, y, z, w: s, h: s, draw: (p) => { p.g.clearRect(0, 0, 256, 256); p.g.save(); p.g.translate(128, 128); p.g.rotate(r); mascara(p.g, 0, 0, 1.3, false); p.g.restore(); } }); }
/** espada (m de comprimento); rot em radianos, girada dentro do desenho (cartão quadrado) */
export function espada(fx, x, y, z, L = 1.1, rot = 0, brilho = 0) { const b = brilho > 0.5 ? 1 : 0, r = Math.round(rot * 10) / 10; fx.push({ key: "espada" + b + "|" + r, cw: 512, ch: 512, x, y, z, w: L, h: L, draw: (p) => { const g = p.g; g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 256); g.rotate(r); g.translate(-64, -256); if (b) gl(g, 64, 200, 120, "rgba(160,220,255,.7)"); g.fillStyle = "#e9ecef"; g.strokeStyle = T; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 10); g.lineTo(84, 60); g.lineTo(80, 380); g.lineTo(48, 380); g.lineTo(44, 60); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "#adb5bd"; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 40); g.lineTo(64, 370); g.stroke(); g.fillStyle = "#ffb703"; g.beginPath(); g.roundRect(14, 380, 100, 22, 8); g.fill(); g.stroke(); g.fillStyle = "#6f4518"; g.beginPath(); g.roundRect(50, 402, 28, 80, 8); g.fill(); g.stroke(); g.fillStyle = "#ffb703"; g.beginPath(); g.arc(64, 492, 14, 0, 7); g.fill(); g.stroke(); g.restore(); } }); }
/** lágrimas descendo (k 0..1) */
export function lagrimas(fx, x, y, z, k, cor = "#9bd5ff") { const q = Math.round(k * 8) / 8; fx.push({ key: "lagrima" + q + cor, cw: 128, ch: 256, x, y: y - 0.03, z, w: 0.2, h: 0.24, draw: (p) => { const g = p.g; g.clearRect(0, 0, 128, 256); g.fillStyle = cor; g.strokeStyle = T; g.lineWidth = 3; for (const dx of [-36, 36]) { const yy = 30 + q * 150; g.beginPath(); g.moveTo(64 + dx, yy - 18); g.quadraticCurveTo(64 + dx + 12, yy + 6, 64 + dx, yy + 12); g.quadraticCurveTo(64 + dx - 12, yy + 6, 64 + dx, yy - 18); g.fill(); g.stroke(); g.globalAlpha = 0.6; g.fillRect(64 + dx - 3, 30, 6, q * 150); g.globalAlpha = 1; } } }); }
/** brilho aditivo genérico */
export function luzFx(fx, x, y, z, w, cor = "255,40,60", a = 1) { const q = Math.round(a * 10) / 10; if (q <= 0) return; fx.push({ key: "luz" + cor + q, kind: "glow", cw: 256, ch: 256, x, y, z, w, h: w, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 126); gr.addColorStop(0, `rgba(${cor},${q})`); gr.addColorStop(1, `rgba(${cor},0)`); g.clearRect(0, 0, 256, 256); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }); }
