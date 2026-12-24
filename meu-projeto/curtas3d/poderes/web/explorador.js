// Série "Explorador" (original): lagarto humanoide da dungeon, criatura gigante do trono, janelas do SISTEMA.
const T = "#120a14";
const gl = (g, x, y, r, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
function desLagarto(g, op) {
  const at = op.ataque || 0, fase = op.fase || 0, cx = 256, br = Math.sin(fase) * 6;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const V = "#5a8f3c", V2 = "#3f6b2a", B = "#c9d98f";
  // cauda
  g.fillStyle = V2; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + 30, 640); g.quadraticCurveTo(cx + 190, 760 + br, cx + 230, 960); g.quadraticCurveTo(cx + 150, 800, cx - 10, 690); g.closePath(); g.fill(); g.stroke();
  // pernas (curvadas, digitígradas)
  for (const s of [-1, 1]) { g.fillStyle = V; g.beginPath(); g.moveTo(cx + s * 30, 620); g.quadraticCurveTo(cx + s * 110, 760, cx + s * 60, 840); g.lineTo(cx + s * 90, 960); g.lineTo(cx + s * 40, 970); g.lineTo(cx + s * 20, 860); g.quadraticCurveTo(cx + s * 40, 760, cx - s * 10, 660); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f1f3f5"; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + s * (44 + k * 18), 968); g.lineTo(cx + s * (54 + k * 18), 998); g.lineTo(cx + s * (60 + k * 18), 966); g.fill(); g.stroke(); } }
  // tronco curvado pra frente
  g.fillStyle = V; g.beginPath(); g.moveTo(cx - 70, 330); g.quadraticCurveTo(cx - 110, 500, cx - 60, 660); g.lineTo(cx + 60, 660); g.quadraticCurveTo(cx + 110, 500, cx + 70, 330); g.quadraticCurveTo(cx, 300, cx - 70, 330); g.fill(); g.stroke();
  g.fillStyle = B; g.beginPath(); g.moveTo(cx - 36, 360); g.quadraticCurveTo(cx - 50, 520, cx - 26, 640); g.lineTo(cx + 26, 640); g.quadraticCurveTo(cx + 50, 520, cx + 36, 360); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#9aac5f"; g.lineWidth = 4; for (let y = 400; y < 640; y += 36) { g.beginPath(); g.moveTo(cx - 34, y); g.lineTo(cx + 34, y); g.stroke(); }
  // escamas no dorso
  g.fillStyle = V2; g.strokeStyle = T; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const y = 310 + i * 55; g.beginPath(); g.moveTo(cx - 90 - i * 3, y); g.lineTo(cx - 120 - i * 3, y + 20); g.lineTo(cx - 92 - i * 3, y + 40); g.fill(); g.stroke(); }
  // braços com garras compridas
  for (const s of [-1, 1]) { const a = at ? -s * 2.3 : -s * (0.32 + Math.sin(fase + s) * 0.06); g.save(); g.translate(cx + s * 80, 360); g.rotate(a); g.fillStyle = V; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.roundRect(-26, 0, 52, 230, 26); g.fill(); g.stroke(); g.fillStyle = "#f8f9fa";
    for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 14 - 7, 224); g.quadraticCurveTo(k * 22, 290, k * 26 + 4, 330); g.quadraticCurveTo(k * 14 + 10, 290, k * 14 + 9, 224); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
  // cabeça de lagarto (focinho comprido)
  g.save(); g.translate(cx, 240); g.rotate(at ? -0.12 : Math.sin(fase * 0.7) * 0.04);
  g.fillStyle = V; g.strokeStyle = T; g.lineWidth = 6; g.beginPath(); g.moveTo(-80, 30); g.quadraticCurveTo(-90, -80, 0, -96); g.quadraticCurveTo(90, -80, 80, 30); g.quadraticCurveTo(60, 110, 0, 120); g.quadraticCurveTo(-60, 110, -80, 30); g.fill(); g.stroke();
  g.fillStyle = V2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 22 - 10, -90); g.lineTo(i * 22, -126 + Math.abs(i) * 10); g.lineTo(i * 22 + 10, -90); g.fill(); g.stroke(); }
  // boca com dentes
  const ab = at ? 34 : 10; g.fillStyle = "#3a0d12"; g.beginPath(); g.moveTo(-54, 64); g.quadraticCurveTo(0, 64 + ab * 2.4, 54, 64); g.quadraticCurveTo(0, 74, -54, 64); g.fill(); g.stroke();
  g.fillStyle = "#f8f9fa"; for (let i = 0; i < 7; i++) { const x = -44 + i * 14.6; g.beginPath(); g.moveTo(x - 5, 66); g.lineTo(x, 66 + 12 + ab * 0.3); g.lineTo(x + 5, 66); g.fill(); }
  // olhos amarelos brilhantes
  for (const s of [-1, 1]) { gl(g, s * 40, -4, 60, "rgba(255,214,10,.55)"); g.fillStyle = "#ffd60a"; g.strokeStyle = T; g.lineWidth = 5; g.beginPath(); g.ellipse(s * 40, -4, 26, 18, s * -0.25, 0, 7); g.fill(); g.stroke(); g.fillStyle = T; g.beginPath(); g.ellipse(s * 40, -4, 5, 15, 0, 0, 7); g.fill(); }
  g.strokeStyle = T; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 70, -34); g.lineTo(s * 16, -18); g.stroke(); }
  g.restore(); g.restore();
}
/** lagarto humanoide (~2,1 m). op: { ataque, fase, morto (0..1 dissolve em luz azul) } */
export function lagarto(fx, x, z, op = {}, ex = {}) {
  const h = ex.h ?? 2.1, fa = Math.round((op.fase || 0) * 2) / 2, m = Math.round((op.morto || 0) * 10) / 10;
  fx.push({ key: `lag|${op.ataque ? 1 : 0}|${fa}|${m}`, cw: 512, ch: 1024, x, y: (ex.y ?? 0) + h / 2, z, w: h / 2 * (ex.espelho ? -1 : 1), h, draw: (p) => { const g = p.g; g.clearRect(0, 0, 512, 1024); g.save(); g.globalAlpha = 1 - m; desLagarto(g, { ...op, fase: fa }); g.restore();
    if (m > 0) { g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(140,220,255,${Math.min(1, m * 1.6)})`; g.fillRect(0, 0, 512, 1024); g.restore(); g.fillStyle = `rgba(160,230,255,${1 - m * 0.6})`; for (let i = 0; i < 60; i++) { const px = 120 + ((i * 97) % 280), py = 980 - ((i * 211) % 800) - m * 300; g.fillRect(px, py, 10, 10); } } } });
}
function desCriatura(g, op) {
  const k = op.olhos || 0, lv = op.levanta || 0;
  g.save(); g.translate(512, 1024); g.translate(0, -lv * 60); g.scale(1 + lv * 0.04, 1 + lv * 0.04); g.translate(-512, -1024);
  // silhueta gigantesca sentada: chifres, ombros largos, braços nos apoios
  g.fillStyle = "#050307"; g.beginPath(); g.moveTo(512, 210);
  g.bezierCurveTo(430, 210, 390, 260, 390, 330); g.lineTo(250, 380); g.bezierCurveTo(170, 400, 150, 470, 160, 560); g.lineTo(130, 760); g.lineTo(220, 780); g.lineTo(270, 600); g.lineTo(330, 700); g.lineTo(300, 1024); g.lineTo(724, 1024); g.lineTo(694, 700); g.lineTo(754, 600); g.lineTo(804, 780); g.lineTo(894, 760); g.lineTo(864, 560); g.bezierCurveTo(874, 470, 854, 400, 774, 380); g.lineTo(634, 330); g.bezierCurveTo(634, 260, 594, 210, 512, 210); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 60, 250); g.bezierCurveTo(512 + s * 150, 200, 512 + s * 190, 120, 512 + s * 160, 30); g.bezierCurveTo(512 + s * 150, 110, 512 + s * 110, 170, 512 + s * 40, 220); g.fill(); }
  // contorno de luz vermelha (rim light)
  g.strokeStyle = "rgba(255,40,40,.55)"; g.lineWidth = 6; g.stroke();
  // olhos vermelhos se abrindo
  if (k > 0) for (const s of [-1, 1]) { gl(g, 512 + s * 46, 300, 110 * k, "rgba(255,20,30,.75)"); g.fillStyle = "#ff1f2d"; g.beginPath(); g.ellipse(512 + s * 46, 300, 30, 12 * k, s * -0.25, 0, 7); g.fill(); g.fillStyle = "#fff0f0"; g.beginPath(); g.ellipse(512 + s * 46, 300, 10, 4 * k, s * -0.25, 0, 7); g.fill(); }
  g.restore();
}
/** criatura gigante no trono (silhueta, ~9 m). op: { olhos 0..1, levanta 0..1 } */
export function criatura(fx, x, y, z, op = {}, h = 9) { const k = Math.round((op.olhos || 0) * 8) / 8, lv = Math.round((op.levanta || 0) * 10) / 10; fx.push({ key: `criat|${k}|${lv}`, cw: 1024, ch: 1024, x, y: y + h / 2, z, w: h, h, draw: (p) => { p.g.clearRect(0, 0, 1024, 1024); desCriatura(p.g, { olhos: k, levanta: lv }); } }); }
/** brilho aditivo */
export function brilho(fx, x, y, z, w, cor = "120,210,255", a = 1) { const q = Math.round(a * 10) / 10; if (q <= 0) return; fx.push({ key: "xbr" + cor + q, kind: "glow", cw: 256, ch: 256, x, y, z, w, h: w, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 126); gr.addColorStop(0, `rgba(${cor},${q})`); gr.addColorStop(1, `rgba(${cor},0)`); g.clearRect(0, 0, 256, 256); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }); }
/** névoa rasteira */
export function nevoa(fx, x, y, z, w, f, a = 0.5) { const fq = Math.floor(f / 3) % 8; fx.push({ key: "xnev" + fq + a, kind: "soft", cw: 512, ch: 128, x: x + Math.sin(f * 0.02) * 0.4, y, z, w, h: w / 4, draw: (p) => { const g = p.g; g.clearRect(0, 0, 512, 128); for (let i = 0; i < 9; i++) { const cx = (i * 70 + fq * 9) % 560 - 20, gr = g.createRadialGradient(cx, 70, 4, cx, 70, 90); gr.addColorStop(0, `rgba(170,200,230,${a})`); gr.addColorStop(1, "rgba(170,200,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); } } }); }

// ===== interface do SISTEMA (2D, por cima do quadro) =====
/** janela azul com linhas que aparecem uma a uma. linhas: [[texto, frameInicio, cor?]] */
export function janela(g, f, t0, linhas, op = {}) {
  const k = Math.min(1, Math.max(0, (f - t0) / 6)); if (k <= 0) return;
  const W = op.w ?? 860, y = op.y ?? 560, lh = op.lh ?? 92, H = (op.titulo ? 120 : 40) + linhas.length * lh + 30, x = 540 - W / 2;
  g.save(); g.translate(540, y + H / 2); g.scale(1, 0.2 + 0.8 * (1 - (1 - k) ** 3)); g.translate(-540, -(y + H / 2));
  g.shadowColor = op.cor || "#4cc9f0"; g.shadowBlur = 40; g.fillStyle = "rgba(6,20,45,.82)"; g.strokeStyle = op.cor || "#7ae0ff"; g.lineWidth = 6; g.beginPath(); g.roundRect(x, y, W, H, 22); g.fill(); g.stroke(); g.shadowBlur = 0;
  g.strokeStyle = "rgba(122,224,255,.35)"; g.lineWidth = 2; g.strokeRect(x + 14, y + 14, W - 28, H - 28);
  g.textAlign = "center"; g.textBaseline = "middle";
  if (op.titulo) { g.font = "900 62px Inter, sans-serif"; g.fillStyle = op.cor || "#7ae0ff"; g.shadowColor = g.fillStyle; g.shadowBlur = 20; g.fillText(op.titulo, 540, y + 70); g.shadowBlur = 0; g.fillStyle = "rgba(122,224,255,.5)"; g.fillRect(x + 60, y + 112, W - 120, 3); }
  linhas.forEach(([t, at, c], i) => { if (f < at) return; const n = Math.min(t.length, Math.floor((f - at) * 2.2) + 1); g.font = `800 ${op.fs ?? 56}px Inter, sans-serif`; g.fillStyle = c || "#e7fbff"; g.fillText(t.slice(0, n), 540, y + (op.titulo ? 120 : 40) + lh * (i + 0.5) + 10); });
  g.restore();
}
