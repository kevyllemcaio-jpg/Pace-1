// Ilustrações do Short "Mutatrix" (14 quadros, 1080×1920 lógicos, desenhados em 1620×2880).
// Personagens: LEO (pessoa.js), Colossauro = alien 'magmo', Vazio = alien 'preso' (alien.js),
// robôs azuis e o caçador são desenhados aqui. Cenários próprios deste vídeo.
const W = 1080, H = 1920;
const R = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function grad(g, y0, y1, cs) { const gr = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => gr.addColorStop(i / (cs.length - 1), c)); return gr; }
function glow(g, x, y, r, cor, a = 1) { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, cor); gr.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.globalAlpha = a; g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
function card(g, fn, cx, base, h, flip = false) { const o = document.createElement("canvas"); o.width = 512; o.height = 1024; fn(o.getContext("2d")); g.save(); g.translate(cx, base - h); if (flip) { g.scale(-1, 1); g.drawImage(o, -h / 4, 0, h / 2, h); } else g.drawImage(o, -h / 4, 0, h / 2, h); g.restore(); }
const menino = (op) => (c) => { const fx = []; pessoa(fx, LEO, 0, 0, op, { semSombra: true }); fx[0].draw({ g: c }); };
const colo = (op = {}) => (c) => { const fx = []; alien(fx, "magmo", 0, 0, op); fx[0].draw({ g: c }); };
const vazio = (op = {}) => (c) => { const fx = []; alien(fx, "preso", 0, 0, op); fx[0].draw({ g: c }); };
function sombraChao(g, x, y, w) { g.save(); g.fillStyle = "rgba(10,5,20,.45)"; g.beginPath(); g.ellipse(x, y, w, w * 0.18, 0, 0, 7); g.fill(); g.restore(); }
function contorno(g, w = 6) { g.strokeStyle = "#140c14"; g.lineWidth = w; g.lineJoin = "round"; }
// ---------- personagens novos ----------
function robo(g, x, base, h, k = 0, quebra = 0) {
  // robô azul original: corpo de cápsula, visor de um olho ciano, antena, braços de mola
  const s = h / 300; g.save(); g.translate(x, base); g.scale(s, s); g.rotate(Math.sin(k) * 0.08);
  g.globalAlpha = 1 - quebra * 0.7;
  contorno(g, 6);
  for (const d of [-1, 1]) { g.fillStyle = "#1d4ed8"; g.beginPath(); g.roundRect(d * 34 - 16, -110, 32, 110, 12); g.fill(); g.stroke(); g.fillStyle = "#93c5fd"; g.fillRect(d * 34 - 10, -60, 20, 6); }
  g.fillStyle = "#2563eb"; g.beginPath(); g.roundRect(-70, -240, 140, 140, 40); g.fill(); g.stroke();
  g.fillStyle = "#1e3a8a"; g.beginPath(); g.roundRect(-40, -200, 80, 60, 14); g.fill(); g.stroke();
  for (let i = 0; i < 3; i++) { g.fillStyle = i === (k * 3 | 0) % 3 ? "#67e8f9" : "#1e40af"; g.beginPath(); g.arc(-20 + i * 20, -170, 7, 0, 7); g.fill(); }
  for (const d of [-1, 1]) { g.strokeStyle = "#140c14"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(d * 70, -220); g.quadraticCurveTo(d * 120, -190, d * 110, -130); g.stroke(); g.strokeStyle = "#60a5fa"; g.lineWidth = 12; g.stroke(); g.fillStyle = "#1d4ed8"; contorno(g, 5); g.beginPath(); g.arc(d * 110, -126, 20, 0, 7); g.fill(); g.stroke(); }
  contorno(g, 6); g.fillStyle = "#3b82f6"; g.beginPath(); g.ellipse(0, -290, 66, 56, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#0b1026"; g.beginPath(); g.roundRect(-46, -312, 92, 40, 20); g.fill();
  g.restore(); glow(g, x, base - 300 * s + 8 * s, 60 * s, "rgba(103,232,249,.9)"); g.save(); g.translate(x, base); g.scale(s, s);
  g.fillStyle = "#a5f3fc"; g.beginPath(); g.ellipse(0, -292, 16, 12, 0, 0, 7); g.fill();
  contorno(g, 5); g.beginPath(); g.moveTo(0, -346); g.lineTo(0, -390); g.stroke(); g.fillStyle = "#f87171"; g.beginPath(); g.arc(0, -394, 10, 0, 7); g.fill(); g.stroke();
  g.restore();
}
function cacador(g, x, base, h) {
  // caçador original: armadura preta com placas, ombreiras pontudas, viseira vermelha em V, capa rasgada roxo-escura
  const s = h / 1000; g.save(); g.translate(x, base); g.scale(s, s); contorno(g, 9);
  g.fillStyle = "#2b0f3a"; g.beginPath(); g.moveTo(-200, -760); g.lineTo(200, -760); g.lineTo(260, -40); for (let i = 0; i <= 8; i++) g.lineTo(260 - i * 65, -40 + (i % 2 ? -60 : 0)); g.lineTo(-260, -40); g.closePath(); g.fill(); g.stroke();
  for (const d of [-1, 1]) { g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(d * 40, -420); g.lineTo(d * 120, -420); g.lineTo(d * 130, -10); g.lineTo(d * 30, -10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#2a2a35"; g.beginPath(); g.roundRect(d * 85 - 45, -260, 90, 50, 10); g.fill(); g.stroke(); }
  g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(-170, -760); g.lineTo(170, -760); g.lineTo(120, -420); g.lineTo(-120, -420); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#2a2a35"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-100 + i * 6, -680 + i * 80); g.lineTo(100 - i * 6, -680 + i * 80); g.lineTo(90 - i * 8, -630 + i * 80); g.lineTo(-90 + i * 8, -630 + i * 80); g.closePath(); g.fill(); g.stroke(); }
  for (const d of [-1, 1]) { g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(d * 150, -780); g.lineTo(d * 300, -820); g.lineTo(d * 250, -700); g.lineTo(d * 170, -690); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(d * 190, -700); g.lineTo(d * 230, -420); g.lineTo(d * 180, -400); g.lineTo(d * 150, -690); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#2a2a35"; g.beginPath(); g.arc(d * 205, -390, 38, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "#18181f"; g.beginPath(); g.moveTo(-90, -790); g.lineTo(-100, -900); g.lineTo(0, -960); g.lineTo(100, -900); g.lineTo(90, -790); g.lineTo(0, -760); g.closePath(); g.fill(); g.stroke();
  g.restore(); glow(g, x, base - 880 * s, 160 * s, "rgba(255,40,40,.9)"); g.save(); g.translate(x, base); g.scale(s, s);
  g.fillStyle = "#ff2a2a"; g.beginPath(); g.moveTo(-70, -900); g.lineTo(0, -870); g.lineTo(70, -900); g.lineTo(64, -884); g.lineTo(0, -852); g.lineTo(-64, -884); g.closePath(); g.fill();
  g.restore();
}
function nave(g, x, y, w) { g.save(); g.translate(x, y); contorno(g, 8); g.fillStyle = "#1e1b2e"; g.beginPath(); g.ellipse(0, 0, w / 2, w * 0.12, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#312e4f"; g.beginPath(); g.ellipse(0, -w * 0.07, w * 0.22, w * 0.09, 0, Math.PI, 0); g.fill(); g.stroke();
  for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; const px = Math.cos(a) * w * 0.42, py = Math.sin(a) * w * 0.05 + w * 0.02; g.fillStyle = "#67e8f9"; g.beginPath(); g.arc(px, py, w * 0.012, 0, 7); g.fill(); }
  g.restore(); glow(g, x, y + w * 0.1, w * 0.3, "rgba(80,180,255,.6)"); }
function relogioPulso(g, cx, cy, R, luz = 1) { relogio(g, cx, cy, R, { luz, pixel: R / 9 }); }
function chuvaParada(g, n = 160) { g.save(); g.strokeStyle = "rgba(190,220,255,.75)"; g.lineWidth = 3; for (let i = 0; i < n; i++) { const x = R(i) * W, y = R(i + 50) * H * 0.85; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 18); g.stroke(); } g.restore(); }
function cidade(g, yBase, cor1, cor2, janelas = true, seed = 0) { for (let i = 0; i < 14; i++) { const w = 90 + R(i + seed) * 120, x = i * 82 - 60, h = 300 + R(i + 9 + seed) * 700; g.fillStyle = i % 2 ? cor1 : cor2; g.fillRect(x, yBase - h, w, h); if (janelas) for (let yy = yBase - h + 30; yy < yBase - 20; yy += 46) for (let xx = x + 14; xx < x + w - 20; xx += 32) if (R(xx * 0.3 + yy) > 0.45) { g.fillStyle = R(xx + yy * 0.7) > 0.5 ? "#ffd166" : "#fca311"; g.fillRect(xx, yy, 16, 22); } } }
function estrelasCeu(g, n, y1) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + R(i) * 0.7})`; g.beginPath(); g.arc(R(i + 3) * W, R(i + 7) * y1, 1 + R(i + 1) * 2.4, 0, 7); g.fill(); } }
function linhasVel(g, cx, cy, cor = "rgba(255,255,255,.55)", n = 60) { g.save(); g.strokeStyle = cor; for (let i = 0; i < n; i++) { const a = R(i) * 7, r0 = 380 + R(i + 4) * 200; g.lineWidth = 2 + R(i + 8) * 6; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * 1500, cy + Math.sin(a) * 1500); g.stroke(); } g.restore(); }
function chao(g, y, c1, c2) { g.fillStyle = grad(g, y, H, [c1, c2]); g.fillRect(0, y, W, H - y); }
// ---------- cenas ----------
const QUINTAL = (g, luz = 0) => {
  g.fillStyle = grad(g, 0, 1100, ["#3a0ca3", "#7209b7", "#f72585", "#ff9e00"]); g.fillRect(0, 0, W, 1100); estrelasCeu(g, 40, 500);
  g.fillStyle = "#ffd166"; g.beginPath(); g.arc(820, 860, 120, 0, 7); g.fill(); glow(g, 820, 860, 400, "rgba(255,180,60,.6)");
  // casa (parede de tijolos + janela acesa) à esquerda
  g.fillStyle = "#9d4e3a"; g.fillRect(-20, 520, 420, 700); g.strokeStyle = "rgba(60,20,20,.5)"; g.lineWidth = 3; for (let y = 540; y < 1220; y += 40) for (let x = (y / 40) % 2 ? 0 : -40; x < 400; x += 80) g.strokeRect(x, y, 80, 40);
  contorno(g, 8); g.fillStyle = "#ffd166"; g.fillRect(110, 640, 200, 220); g.strokeRect(110, 640, 200, 220); g.beginPath(); g.moveTo(210, 640); g.lineTo(210, 860); g.moveTo(110, 750); g.lineTo(310, 750); g.stroke(); glow(g, 210, 750, 260, "rgba(255,200,90,.5)");
  g.fillStyle = "#5e2a1f"; g.beginPath(); g.moveTo(-40, 540); g.lineTo(200, 400); g.lineTo(440, 540); g.closePath(); g.fill(); g.stroke();
  // cerca de madeira
  for (let x = 380; x < W + 40; x += 70) { g.fillStyle = x % 140 ? "#b5651d" : "#a0522d"; g.beginPath(); g.moveTo(x, 1180); g.lineTo(x, 900); g.lineTo(x + 30, 870); g.lineTo(x + 60, 900); g.lineTo(x + 60, 1180); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = "#8b4513"; g.fillRect(370, 960, W, 26); g.fillRect(370, 1100, W, 26);
  // grama
  chao(g, 1150, "#2d6a4f", "#081c15"); g.strokeStyle = "#52b788"; g.lineWidth = 4; for (let i = 0; i < 260; i++) { const x = R(i) * W, y = 1160 + R(i + 2) * 760; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R(i + 5) - 0.5) * 20, y - 20 - R(i + 9) * 26); g.stroke(); }
  // árvore
  g.fillStyle = "#5c3d2e"; g.fillRect(900, 700, 60, 480); contorno(g, 8); g.strokeRect(900, 700, 60, 480); g.fillStyle = "#1b4332"; for (const [x, y, r] of [[930, 640, 170], [840, 700, 120], [1020, 700, 120]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
};
const LADEIRA = (g) => {
  g.fillStyle = grad(g, 0, 1000, ["#4cc9f0", "#90e0ef", "#caf0f8"]); g.fillRect(0, 0, W, 1000);
  for (const [x, y] of [[200, 200], [700, 140], [950, 320]]) { g.fillStyle = "#fff"; for (const d of [[-60, 0, 70], [0, -30, 90], [70, 0, 70]]) { g.beginPath(); g.arc(x + d[0], y + d[1], d[2], 0, 7); g.fill(); } }
  // escola ao fundo
  contorno(g, 8); g.fillStyle = "#ffb703"; g.fillRect(560, 420, 520, 420); g.strokeRect(560, 420, 520, 420); g.fillStyle = "#fb8500"; g.fillRect(540, 390, 560, 50); g.strokeRect(540, 390, 560, 50);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.fillStyle = "#8ecae6"; g.fillRect(600 + c * 120, 470 + r * 120, 80, 80); g.strokeRect(600 + c * 120, 470 + r * 120, 80, 80); }
  g.fillStyle = "#fff"; g.font = "900 46px Inter, sans-serif"; g.textAlign = "center"; g.fillText("ESCOLA", 820, 430);
  // ladeira (rua inclinada)
  g.fillStyle = "#495057"; g.beginPath(); g.moveTo(0, 760); g.lineTo(W, 980); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  g.fillStyle = "#adb5bd"; g.beginPath(); g.moveTo(0, 700); g.lineTo(W, 920); g.lineTo(W, 990); g.lineTo(0, 770); g.closePath(); g.fill();
  g.strokeStyle = "#ffd60a"; g.lineWidth = 14; g.setLineDash([70, 60]); g.beginPath(); g.moveTo(0, 1300); g.lineTo(W, 1520); g.stroke(); g.setLineDash([]);
};
function onibus(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(0.2); contorno(g, 9);
  g.fillStyle = "#ffc300"; g.beginPath(); g.roundRect(-330, -300, 660, 420, 40); g.fill(); g.stroke(); g.fillStyle = "#111"; g.fillRect(-330, 30, 660, 30);
  g.fillStyle = "#bde0fe"; g.beginPath(); g.roundRect(-280, -260, 560, 170, 20); g.fill(); g.stroke();
  for (const d of [-1, 1]) { g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(d * 240, -20, 36, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#222"; g.beginPath(); g.arc(d * 230, 130, 70, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "#111"; g.font = "900 60px Inter, sans-serif"; g.textAlign = "center"; g.fillText("ESCOLAR", 0, 10); g.restore(); }
function poeira(g, x, y, n = 10, r = 60) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(230,220,200,${0.5 + R(i) * 0.4})`; g.beginPath(); g.arc(x + (R(i + 1) - 0.5) * r * 6, y + (R(i + 2) - 0.5) * r, r * (0.5 + R(i + 3)), 0, 7); g.fill(); } }
function choque(g, x, y, r, cor = "rgba(255,255,255,.8)") { g.save(); g.strokeStyle = cor; g.lineWidth = 12; g.beginPath(); g.ellipse(x, y, r, r * 0.25, 0, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.35, 0, 0, 7); g.stroke(); g.restore(); }
function explosao(g, x, y, r, c1 = "#ffd60a", c2 = "#ff5400") { for (const [rr, c] of [[r, c2], [r * 0.7, c1]]) { g.fillStyle = c; contorno(g, 7); g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 7, k = i % 2 ? 0.55 : 1; g.lineTo(x + Math.cos(a) * rr * k, y + Math.sin(a) * rr * k); } g.closePath(); g.fill(); g.stroke(); } }
const NOITE = (g, rasgo = 0) => {
  g.fillStyle = grad(g, 0, 1300, ["#03001c", "#301e67", "#5b8fb9"]); g.fillRect(0, 0, W, 1300); estrelasCeu(g, 120, 900);
  if (rasgo) { g.save(); g.translate(540, 360); g.rotate(-0.3); glow(g, 0, 0, 620, "rgba(120,200,255,.9)"); g.fillStyle = "#e0fbfc"; g.beginPath(); g.moveTo(-520, 0); for (let i = 0; i <= 12; i++) g.lineTo(-520 + i * 87, (i % 2 ? -1 : 1) * (40 + 60 * Math.sin(i / 12 * Math.PI))); for (let i = 12; i >= 0; i--) g.lineTo(-520 + i * 87, (i % 2 ? 1 : -1) * 20 * Math.sin(i / 12 * Math.PI)); g.closePath(); g.fill(); g.restore(); }
  cidade(g, 1300, "#1b1b3a", "#24244d", true, 3); chao(g, 1300, "#2b2d42", "#0b090a");
  g.strokeStyle = "#fca311"; g.lineWidth = 10; g.setLineDash([60, 50]); g.beginPath(); g.moveTo(540, 1310); g.lineTo(540, H); g.stroke(); g.setLineDash([]);
  for (const x of [120, 960]) { g.fillStyle = "#444"; g.fillRect(x - 8, 900, 16, 420); glow(g, x, 900, 220, "rgba(255,210,120,.7)"); g.fillStyle = "#ffe8a3"; g.beginPath(); g.arc(x, 900, 22, 0, 7); g.fill(); }
};
const ZONA = (g, cor = "57,255,106") => {
  g.fillStyle = "#05010d"; g.fillRect(0, 0, W, H); glow(g, 540, 1000, 1100, `rgba(${cor},.35)`);
  g.save(); g.strokeStyle = `rgba(${cor},.55)`; g.lineWidth = 3; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(540, 1050); g.lineTo(540 + i * 220, H); g.stroke(); } for (let k = 0; k < 12; k++) { const y = 1050 + Math.pow(k / 12, 1.8) * 900; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.restore();
  g.save(); g.strokeStyle = `rgba(${cor},.8)`; g.lineWidth = 6; g.beginPath(); g.arc(540, 1050, 900, Math.PI, 0); g.stroke(); g.lineWidth = 2; for (let i = 1; i < 10; i++) { g.beginPath(); g.ellipse(540, 1050, 900 * Math.sin(i / 10 * Math.PI / 1), 900, 0, Math.PI, 0); g.stroke(); } g.restore();
  for (let i = 0; i < 60; i++) { const x = R(i) * W, y = R(i + 40) * 1000; g.fillStyle = `rgba(${cor},${0.4 + R(i + 2) * 0.6})`; g.fillRect(x, y, 6 + R(i) * 10, 6 + R(i) * 10); }
};
const CENAS = [
  // 0 acha: menino olhando pro chão, relógio piscando verde na grama
  (g) => { QUINTAL(g); card(g, menino({ expr: "susto", olhar: [0, 1], bracos: { e: "frente", d: "baixo" }, inclina: 0.12 }), 470, 1560, 1050); sombraChao(g, 470, 1560, 220);
    glow(g, 760, 1640, 380, "rgba(57,255,106,.9)"); relogioPulso(g, 760, 1640, 80); linhasVel(g, 760, 1640, "rgba(150,255,170,.35)", 30); },
  // 1 gira: explosão verde e o Colossauro surgindo
  (g) => { QUINTAL(g); g.fillStyle = "rgba(10,40,20,.35)"; g.fillRect(0, 0, W, H); linhasVel(g, 540, 900, "rgba(160,255,180,.6)", 80); glow(g, 540, 900, 900, "rgba(57,255,106,.8)"); explosao(g, 540, 820, 520, "#b9fbc0", "#39ff6a");
    card(g, colo({ boca: 1 }), 540, 1780, 1500); poeira(g, 540, 1760, 14, 70); },
  // 2 ônibus: Colossauro segura o ônibus na ladeira
  (g) => { LADEIRA(g); onibus(g, 560, 1240, 1.05); card(g, colo({ boca: 0.8, bracos: 1 }), 520, 1830, 1250); poeira(g, 520, 1800, 12, 60); explosao(g, 330, 1050, 120, "#fff", "#ffd60a"); choque(g, 520, 1820, 360); },
  // 3 cresce: Colossauro gigante entre os prédios
  (g) => { g.fillStyle = grad(g, 0, H, ["#ff9e00", "#ff5400", "#9d0208"]); g.fillRect(0, 0, W, H); cidade(g, 1900, "#3c096c", "#5a189a", true, 11);
    card(g, colo({ boca: 1 }), 540, 1900, 1800); cidade(g, 1920, "#240046", "#10002b", true, 20);
    for (let i = 0; i < 9; i++) { const x = 40 + i * 120, y = 1880; g.fillStyle = "#111"; g.beginPath(); g.arc(x, y - 70, 18, 0, 7); g.fill(); g.fillRect(x - 16, y - 52, 32, 52); g.fillStyle = "#e0fbfc"; g.fillRect(x + 8, y - 95, 22, 34); glow(g, x + 19, y - 78, 40, "rgba(255,255,255,.8)"); } },
  // 4 vazio: chuva parada no ar, carro sumindo
  (g) => { NOITE(g); card(g, vazio({}), 540, 1700, 1350); chuvaParada(g, 220);
    g.save(); g.globalAlpha = 0.35; contorno(g, 8); g.fillStyle = "#e63946"; g.beginPath(); g.roundRect(700, 1520, 330, 140, 30); g.fill(); g.stroke(); g.fillStyle = "#222"; for (const x of [770, 960]) { g.beginPath(); g.arc(x, 1670, 40, 0, 7); g.fill(); } g.restore();
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(700 + R(i) * 330, 1440 + R(i + 9) * 240, 8, 8); } glow(g, 860, 1580, 260, "rgba(160,180,255,.5)"); },
  // 5 roubado: no espaço, o relógio fugindo e a nave atrás
  (g) => { g.fillStyle = "#03001c"; g.fillRect(0, 0, W, H); estrelasCeu(g, 260, H); glow(g, 300, 400, 500, "rgba(120,60,200,.5)"); glow(g, 800, 1500, 600, "rgba(60,120,255,.4)");
    g.fillStyle = "#0d3b66"; g.beginPath(); g.arc(540, 2300, 900, 0, 7); g.fill(); glow(g, 540, 1500, 700, "rgba(100,200,255,.4)");
    nave(g, 700, 520, 620); linhasVel(g, 380, 1100, "rgba(150,255,170,.45)", 40); glow(g, 380, 1100, 300, "rgba(57,255,106,.9)"); relogioPulso(g, 380, 1100, 110); },
  // 6 invasão: céu rasgado, nave e robôs caindo
  (g) => { NOITE(g, 1); nave(g, 540, 520, 900); for (let i = 0; i < 16; i++) { const x = 80 + R(i) * 920, y = 700 + R(i + 6) * 1100, h = 120 + R(i + 2) * 200; robo(g, x, y, h, i); g.save(); g.strokeStyle = "rgba(120,200,255,.5)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - h * 1.3); g.lineTo(x, y - h * 2.4); g.stroke(); g.restore(); } },
  // 7 caçador
  (g) => { NOITE(g, 1); for (const [x, h] of [[120, 420], [960, 420], [250, 300], [830, 300]]) robo(g, x, 1820, h, x); cacador(g, 540, 1900, 1550); glow(g, 540, 1880, 500, "rgba(255,40,40,.25)"); },
  // 8 zona: menino ergue o relógio e a Zona Zero abre
  (g) => { ZONA(g); linhasVel(g, 540, 700, "rgba(120,255,150,.5)", 70); card(g, menino({ expr: "foco", bracos: { e: "baixo", d: "alto" } }), 540, 1800, 1200); glow(g, 640, 640, 380, "rgba(57,255,106,1)"); relogioPulso(g, 645, 650, 60); },
  // 9 luta 1: Colossauro esmaga robôs
  (g) => { ZONA(g); card(g, colo({ boca: 1 }), 540, 1950, 1900); for (let i = 0; i < 8; i++) robo(g, 80 + i * 130, 1900, 160, i, 0.3); explosao(g, 300, 1780, 200); explosao(g, 820, 1800, 170); choque(g, 540, 1900, 520, "rgba(120,255,150,.9)"); poeira(g, 540, 1880, 16, 80); },
  // 10 luta 2: Vazio apaga os robôs
  (g) => { ZONA(g, "140,160,255"); card(g, vazio({}), 540, 1750, 1400); for (let i = 0; i < 10; i++) { const x = 70 + (i % 5) * 235, y = 1500 + Math.floor(i / 5) * 330; robo(g, x, y, 220, i, i % 2 ? 0.95 : 0.2); if (i % 2) for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(200,215,255,${R(k + i)})`; g.fillRect(x + (R(k) - 0.5) * 200 + 60, y - R(k + 3) * 300, 8, 8); } } glow(g, 450, 680, 200, "rgba(255,255,255,.8)"); glow(g, 630, 680, 200, "rgba(255,255,255,.8)"); },
  // 11 vermelho: close no pulso, relógio vermelho
  (g) => { g.fillStyle = grad(g, 0, H, ["#370617", "#6a040f", "#03071e"]); g.fillRect(0, 0, W, H); linhasVel(g, 540, 900, "rgba(255,80,80,.4)", 60);
    g.save(); g.translate(540, 1000); g.rotate(-0.25); contorno(g, 10); g.fillStyle = LEO.pele; g.beginPath(); g.roundRect(-700, -150, 1400, 300, 150); g.fill(); g.stroke(); g.restore(); glow(g, 540, 1000, 600, "rgba(255,40,40,.9)"); relogioPulso(g, 540, 1000, 260, 0);
    g.fillStyle = "#ffd6d6"; g.font = "900 120px Inter, sans-serif"; g.textAlign = "center"; g.fillText("!", 860, 640); },
  // 12 joelhos: menino de joelhos, caçador olhando de cima
  (g) => { NOITE(g); g.fillStyle = "rgba(60,0,0,.35)"; g.fillRect(0, 0, W, H); cacador(g, 680, 1700, 1700); card(g, menino({ expr: "medo", agacha: 1, olhar: [0.4, -1], bracos: { e: "baixo", d: "baixo" } }), 330, 1880, 820); sombraChao(g, 330, 1870, 170); glow(g, 380, 1560, 90, "rgba(255,40,40,.8)"); },
  // 13 fim: relógio pisca verde e mostra um alien misterioso
  (g) => { ZONA(g); glow(g, 540, 1300, 700, "rgba(57,255,106,.9)"); linhasVel(g, 540, 1300, "rgba(160,255,180,.6)", 90); relogioPulso(g, 540, 1350, 200);
    g.save(); g.fillStyle = "rgba(0,0,0,.92)"; g.beginPath(); g.ellipse(540, 620, 210, 260, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(330, 900); g.quadraticCurveTo(540, 760, 750, 900); g.lineTo(820, 1100); g.lineTo(260, 1100); g.closePath(); g.fill(); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(540 + d * 120, 420); g.lineTo(540 + d * 260, 220); g.lineTo(540 + d * 180, 460); g.fill(); } g.restore();
    g.fillStyle = "#39ff6a"; g.font = "900 300px Inter, sans-serif"; g.textAlign = "center"; g.fillText("?", 540, 720); glow(g, 540, 620, 300, "rgba(57,255,106,.5)"); },
];
