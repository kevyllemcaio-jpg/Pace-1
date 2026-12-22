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
const RABISCOS = {
  dragao: (g) => { giz(g, [[60, 330], [120, 250], [230, 240], [330, 200], [400, 120], [460, 140], [430, 200], [380, 230], [400, 330], [330, 360], [200, 360], [60, 330]], "#2a9d8f", 18); giz(g, [[230, 240], [250, 120], [330, 190]], "#e76f51", 14); giz(g, [[150, 360], [140, 430]], "#2a9d8f"); giz(g, [[300, 360], [310, 430]], "#2a9d8f"); g.fillStyle = "#241726"; g.beginPath(); g.arc(430, 160, 10, 0, 7); g.fill(); giz(g, [[470, 150], [500, 130], [490, 165], [510, 160]], "#ff7b29", 10); },
  pizza: (g) => { giz(g, [[80, 120], [440, 120], [260, 440], [80, 120]], "#f4a261", 18); for (const [x, y] of [[200, 190], [310, 180], [260, 280]]) { g.fillStyle = "#e63946"; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); } },
  cachorro: (g) => { giz(g, [[120, 300], [150, 220], [330, 220], [380, 300], [330, 330], [170, 330], [120, 300]], "#c68b59", 16); giz(g, [[330, 220], [360, 140], [440, 150], [450, 220], [380, 240]], "#c68b59", 16); giz(g, [[160, 330], [150, 420]], "#c68b59"); giz(g, [[320, 330], [330, 420]], "#c68b59"); giz(g, [[120, 300], [60, 250]], "#c68b59"); g.fillStyle = "#241726"; g.beginPath(); g.arc(410, 180, 9, 0, 7); g.fill(); },
  ponte: (g) => { giz(g, [[20, 300], [490, 300]], "#8d6e63", 22); giz(g, [[20, 300], [255, 150], [490, 300]], "#e63946", 14); for (let x = 60; x < 480; x += 60) giz(g, [[x, 300], [x, 300 - 150 * Math.sin(Math.PI * (x - 20) / 470)]], "#e63946", 8); },
  carro: (g) => { giz(g, [[60, 330], [60, 250], [150, 250], [200, 180], [340, 180], [400, 250], [460, 250], [460, 330], [60, 330]], "#2E86F0", 16); for (const x of [140, 380]) { g.strokeStyle = "#241726"; g.lineWidth = 14; g.beginPath(); g.arc(x, 335, 40, 0, 7); g.stroke(); } },
  borracha: (g) => { g.save(); g.translate(256, 256); g.rotate(-0.4); g.fillStyle = "#ff8fab"; g.strokeStyle = "#241726"; g.lineWidth = 14; g.beginPath(); g.roundRect(-200, -90, 260, 180, 24); g.fill(); g.stroke(); g.fillStyle = "#2E86F0"; g.beginPath(); g.roundRect(60, -90, 150, 180, 24); g.fill(); g.stroke(); g.restore(); },
  bolo: (g) => { giz(g, [[110, 400], [110, 220], [400, 220], [400, 400], [110, 400]], "#ff5fa2", 16); giz(g, [[110, 290], [400, 290]], "#fff3b0", 14); giz(g, [[255, 220], [255, 140]], "#2E86F0", 10); giz(g, [[255, 140], [245, 110], [265, 100]], "#ff7b29", 10); },
};
export const rabisco = (fx, forma, x, y, z, s = 1.6, k = 1) => k > 0.02 && fx.push({ key: "rab" + forma, cw: 512, ch: 512, x, y: y + s * 0.5 * k, z, w: s * k, h: s * k, draw: (p) => (RABISCOS[forma] || RABISCOS.pizza)(p.g) });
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
