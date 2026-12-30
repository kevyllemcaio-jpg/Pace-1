// Personagens/objetos originais do Short "Mutatrix": robôs azuis, caçador de armadura preta, nave, carro que some,
// relógio no pulso (cartão) e brilho. Todos são cartões 2D no mundo 3D (padrão do motor).
import { relogio } from "./alien.js";
const T = "#140c14";
const ct = (g, w = 6) => { g.strokeStyle = T; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
function gl(g, x, y, r, c) { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function desRobo(g, k, susto) {
  g.save(); g.translate(256, 1012); g.scale(1.85, 1.85); ct(g);
  const pe = Math.sin(k) * 10;
  for (const d of [-1, 1]) { g.fillStyle = "#1d4ed8"; g.beginPath(); g.roundRect(d * 34 - 16, -110 + (d > 0 ? pe : -pe) * 0.3, 32, 110, 12); g.fill(); g.stroke(); g.fillStyle = "#93c5fd"; g.fillRect(d * 34 - 10, -60, 20, 6); }
  g.fillStyle = "#2563eb"; g.beginPath(); g.roundRect(-70, -240, 140, 140, 40); g.fill(); g.stroke();
  g.fillStyle = "#1e3a8a"; g.beginPath(); g.roundRect(-40, -200, 80, 60, 14); g.fill(); g.stroke();
  for (let i = 0; i < 3; i++) { g.fillStyle = i === Math.floor(k * 2) % 3 ? "#67e8f9" : "#1e40af"; g.beginPath(); g.arc(-20 + i * 20, -170, 7, 0, 7); g.fill(); }
  for (const d of [-1, 1]) { const up = susto ? -80 : Math.sin(k + d) * 12; g.strokeStyle = T; g.lineWidth = 22; g.beginPath(); g.moveTo(d * 70, -220); g.quadraticCurveTo(d * 120, -190 + up * 0.5, d * 110, -130 + up); g.stroke(); g.strokeStyle = "#60a5fa"; g.lineWidth = 12; g.stroke(); ct(g, 5); g.fillStyle = "#1d4ed8"; g.beginPath(); g.arc(d * 110, -126 + up, 20, 0, 7); g.fill(); g.stroke(); }
  ct(g); g.fillStyle = "#3b82f6"; g.beginPath(); g.ellipse(0, -290, 66, 56, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#0b1026"; g.beginPath(); g.roundRect(-46, -312, 92, 40, 20); g.fill();
  gl(g, 0, -292, 50, "rgba(103,232,249,.9)"); g.fillStyle = "#cffafe"; g.beginPath(); g.ellipse(0, -292, 15, 11, 0, 0, 7); g.fill();
  ct(g, 5); g.beginPath(); g.moveTo(0, -346); g.lineTo(0, -390); g.stroke(); g.fillStyle = Math.floor(k * 2) % 2 ? "#f87171" : "#fecaca"; g.beginPath(); g.arc(0, -394, 10, 0, 7); g.fill(); g.stroke();
  g.restore();
}
/** robô azul de h metros (padrão 1,8 m); op: { k (fase), some (0..1 desfaz em poeira), esmaga (0..1 achata), susto } */
export function robo(fx, x, z, op = {}, ex = {}) {
  const h = ex.h ?? 1.8, y = ex.y ?? 0, k = Math.round((op.k || 0) * 4) / 4, some = Math.round((op.some || 0) * 10) / 10, es = Math.round((op.esmaga || 0) * 10) / 10;
  if (some >= 1) return;
  const hh = h * (1 - es * 0.8);
  fx.push({ key: `robo|${k}|${some}|${es}|${op.susto ? 1 : 0}`, cw: 512, ch: 1024, x, y: y + hh / 2, z, w: h / 2 * (1 + es * 0.6), h: hh, draw: (p) => { const g = p.g; g.clearRect(0, 0, 512, 1024);
    if (some > 0) { const o = document.createElement("canvas"); o.width = 512; o.height = 1024; desRobo(o.getContext("2d"), k, op.susto); g.globalAlpha = 1 - some; g.drawImage(o, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260 * some; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 37.3) * 24634.6; g.fillRect((a - Math.floor(a)) * 512, (b - Math.floor(b)) * 1024, 26, 26); } g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(200,215,255,.9)"; for (let i = 0; i < 80; i++) { const a = Math.sin(i * 12.9) * 9000, b = Math.sin(i * 78.2) * 7000; g.fillRect((a - Math.floor(a)) * 512, (b - Math.floor(b)) * 1024 - some * 200, 9, 9); } }
    else desRobo(g, k, op.susto); } });
}
function desCacador(g, fala) {
  g.save(); g.translate(256, 1015); g.scale(0.84, 0.84); ct(g, 9);
  g.fillStyle = "#2b0f3a"; g.beginPath(); g.moveTo(-200, -760); g.lineTo(200, -760); g.lineTo(260, -40); for (let i = 0; i <= 8; i++) g.lineTo(260 - i * 65, -40 + (i % 2 ? -60 : 0)); g.closePath(); g.fill(); g.stroke();
  for (const d of [-1, 1]) { g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(d * 40, -420); g.lineTo(d * 120, -420); g.lineTo(d * 130, -10); g.lineTo(d * 30, -10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#2a2a35"; g.beginPath(); g.roundRect(d * 85 - 45, -260, 90, 50, 10); g.fill(); g.stroke(); }
  g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(-170, -760); g.lineTo(170, -760); g.lineTo(120, -420); g.lineTo(-120, -420); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#2a2a35"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-100 + i * 6, -680 + i * 80); g.lineTo(100 - i * 6, -680 + i * 80); g.lineTo(90 - i * 8, -630 + i * 80); g.lineTo(-90 + i * 8, -630 + i * 80); g.closePath(); g.fill(); g.stroke(); }
  for (const d of [-1, 1]) { g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(d * 150, -780); g.lineTo(d * 290, -820); g.lineTo(d * 250, -700); g.lineTo(d * 170, -690); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(d * 190, -700); g.lineTo(d * 230, -420); g.lineTo(d * 180, -400); g.lineTo(d * 150, -690); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#2a2a35"; g.beginPath(); g.arc(d * 205, -390, 38, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(-90, -790); g.lineTo(-100, -900); g.lineTo(0, -960); g.lineTo(100, -900); g.lineTo(90, -790); g.lineTo(0, -760); g.closePath(); g.fill(); g.stroke();
  gl(g, 0, -880, fala ? 190 : 140, "rgba(255,40,40,.9)"); g.fillStyle = fala ? "#ffb3b3" : "#ff2a2a"; g.beginPath(); g.moveTo(-70, -900); g.lineTo(0, -870); g.lineTo(70, -900); g.lineTo(64, -884); g.lineTo(0, -852); g.lineTo(-64, -884); g.closePath(); g.fill();
  g.restore();
}
/** caçador de h metros (padrão 3,2 m) */
export function cacador(fx, x, z, op = {}, ex = {}) { const h = ex.h ?? 3.2; fx.push({ key: "cacador|" + (op.fala ? 1 : 0), cw: 512, ch: 1024, x, y: (ex.y ?? 0) + h / 2, z, w: h / 2, h, draw: (p) => { p.g.clearRect(0, 0, 512, 1024); desCacador(p.g, op.fala); } }); }
/** nave (disco) de w metros */
export function nave(fx, x, y, z, w = 30, f = 0) { const k = Math.floor(f / 6) % 3; fx.push({ key: "nave" + k, cw: 1024, ch: 384, x, y, z, w, h: w * 0.375, draw: (p) => { const g = p.g; g.clearRect(0, 0, 1024, 384); ct(g, 10); gl(g, 512, 300, 300, "rgba(80,180,255,.55)");
  g.fillStyle = "#312e4f"; g.beginPath(); g.ellipse(512, 170, 220, 110, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "rgba(160,220,255,.5)"; g.beginPath(); g.ellipse(470, 120, 80, 30, -0.3, 0, 7); g.fill();
  g.fillStyle = "#1e1b2e"; g.beginPath(); g.ellipse(512, 200, 490, 90, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 11; i++) { const a = (i / 10) * Math.PI, px = 512 + Math.cos(a) * 420, py = 220 + Math.sin(a) * 40; g.fillStyle = (i + k) % 3 ? "#67e8f9" : "#ffffff"; g.beginPath(); g.arc(px, py, 14, 0, 7); g.fill(); } } }); }
/** carro vermelho que some (alpha 1 = inteiro) */
export function carroSome(fx, x, z, a = 1) { const q = Math.round(a * 10) / 10; if (q <= 0) return; fx.push({ key: "carro" + q, cw: 512, ch: 256, x, y: 0.7, z, w: 3.6, h: 1.8, draw: (p) => { const g = p.g; g.clearRect(0, 0, 512, 256); g.globalAlpha = q; ct(g, 8); g.fillStyle = "#e63946"; g.beginPath(); g.roundRect(20, 100, 472, 100, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(120, 100); g.lineTo(170, 40); g.lineTo(350, 40); g.lineTo(400, 100); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#a8dadc"; g.fillRect(185, 52, 70, 44); g.fillRect(270, 52, 70, 44); g.fillStyle = "#111"; for (const cx of [120, 392]) { g.beginPath(); g.arc(cx, 205, 40, 0, 7); g.fill(); }
  if (q < 1) { g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 300 * (1 - q); i++) { const a = Math.sin(i * 51.1) * 43758.5, b = Math.sin(i * 17.7) * 24634.6; g.fillRect((a - Math.floor(a)) * 512, (b - Math.floor(b)) * 256, 18, 18); } g.globalCompositeOperation = "source-over"; } g.globalAlpha = 1; } }); }
/** Mutatrix (relógio pixelado) como cartão: s = largura em metros; luz 1 verde / 0 vermelho */
export function mutatrix(fx, x, y, z, s = 0.14, luz = 1) { const L = luz > 0.5 ? 1 : 0; fx.push({ key: "mutatrix" + L, cw: 256, ch: 256, x, y, z, w: s, h: s, draw: (p) => { p.g.clearRect(0, 0, 256, 256); relogio(p.g, 128, 128, 58, { luz: L, pixel: 6 }); } }); }
/** brilho aditivo */
export function brilhoFx(fx, x, y, z, w, cor = "57,255,106", a = 1) { const q = Math.round(a * 10) / 10; if (q <= 0) return; fx.push({ key: "brilho" + cor + q, kind: "glow", cw: 256, ch: 256, x, y, z, w, h: w, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 126); gr.addColorStop(0, `rgba(${cor},${q})`); gr.addColorStop(1, `rgba(${cor},0)`); g.clearRect(0, 0, 256, 256); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }); }
/** silhueta misteriosa (alien da parte 2) */
export function misterio(fx, x, z, h = 3) { fx.push({ key: "misterio", cw: 512, ch: 1024, x, y: h / 2, z, w: h / 2, h, draw: (p) => { const g = p.g; g.clearRect(0, 0, 512, 1024); g.fillStyle = "#020302"; g.beginPath(); g.ellipse(256, 300, 150, 180, 0, 0, 7); g.fill(); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(256 + d * 80, 170); g.lineTo(256 + d * 190, 30); g.lineTo(256 + d * 140, 200); g.fill(); } g.beginPath(); g.moveTo(80, 1024); g.lineTo(110, 560); g.quadraticCurveTo(256, 440, 402, 560); g.lineTo(432, 1024); g.fill(); g.fillStyle = "#39ff6a"; g.font = "900 260px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 256, 320); } }); }
