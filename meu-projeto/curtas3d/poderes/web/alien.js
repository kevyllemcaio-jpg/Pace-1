// Aliens originais do vídeo "relógio sombrio": MAGMO (pedra e lava, 3 m), O PRESO (criatura presa no relógio) e o RELÓGIO-JAULA.
// alien(fx, tipo, x, z, op, ex) — cartão 512×1024 (= 1,5 m × 3 m para o Magmo; escala por ex.scale)
const TINTA = "#140c14";
const q = (v, s = 20) => Math.round(v * s) / s;
function cap(g, pts, w, cor, c = 6) { g.lineCap = g.lineJoin = "round"; for (const [st, lw] of [[TINTA, w + c * 2], [cor, w]]) { g.strokeStyle = st; g.lineWidth = lw; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); } }
const brilho = (g, x, y, r, cor, a = 1) => { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, cor); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

// rachaduras de lava
function lava(g, pts, w, t) { g.strokeStyle = "#ff7b00"; g.lineWidth = w; g.lineCap = "round"; g.shadowColor = "#ff4800"; g.shadowBlur = 18; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); g.strokeStyle = "#ffe169"; g.lineWidth = w * 0.4; g.stroke(); g.shadowBlur = 0; }

function magmo(g, op) {
  const f = op.f || 0, ap = op.bracos || 0; // ap: 0 baixo, 1 erguido
  // pernas grossas
  for (const s of [-1, 1]) { g.fillStyle = "#3d3533"; g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.moveTo(256 + s * 30, 700); g.lineTo(256 + s * 120, 705); g.lineTo(256 + s * 135, 990); g.lineTo(256 + s * 40, 995); g.closePath(); g.fill(); g.stroke(); lava(g, [[256 + s * 80, 740], [256 + s * 95, 830], [256 + s * 78, 900]], 9); }
  // tronco de rocha em blocos
  g.fillStyle = "#4a403d"; g.beginPath(); g.moveTo(90, 330); g.lineTo(150, 270); g.lineTo(362, 270); g.lineTo(422, 330); g.lineTo(400, 560); g.lineTo(340, 720); g.lineTo(172, 720); g.lineTo(112, 560); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5c514d"; for (const [x, y, w, h] of [[130, 300, 110, 120], [270, 300, 110, 110], [160, 440, 90, 110], [270, 430, 100, 120], [190, 570, 130, 110]]) { g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); g.stroke(); }
  // núcleo de lava no peito
  brilho(g, 256, 420, 150, "rgba(255,120,0,.75)"); g.fillStyle = "#ff9e00"; g.beginPath(); g.arc(256, 420, 38, 0, 7); g.fill(); g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(256, 420, 18, 0, 7); g.fill();
  lava(g, [[150, 420], [200, 470], [256, 420]], 10); lava(g, [[362, 330], [320, 380], [256, 420], [300, 520], [260, 650]], 11); lava(g, [[180, 560], [230, 610]], 8);
  // braços enormes
  for (const s of [-1, 1]) { const a = ap * 2.4 + 0.12, E = [256 + s * (175 + Math.sin(a) * 60), 330 + Math.cos(a) * 150], W = [E[0] + s * Math.sin(a * 1.05) * 40, E[1] + Math.cos(a * 1.05) * 140]; cap(g, [[256 + s * 150, 320], E, W], 62, "#4a403d", 7); lava(g, [[256 + s * 160, 330], E], 8); g.fillStyle = "#3d3533"; g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.arc(W[0], W[1], 46, 0, 7); g.fill(); g.stroke(); lava(g, [[W[0] - 20, W[1] - 10], [W[0] + 10, W[1] + 15]], 6); }
  // cabeça: bloco com olhos de fogo
  g.fillStyle = "#3d3533"; g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.moveTo(170, 290); g.lineTo(180, 150); g.lineTo(256, 110); g.lineTo(332, 150); g.lineTo(342, 290); g.closePath(); g.fill(); g.stroke();
  for (const s of [-1, 1]) { brilho(g, 256 + s * 40, 200, 50, "rgba(255,160,0,.9)"); g.fillStyle = "#fff3b0"; g.beginPath(); g.moveTo(256 + s * 18, 205); g.lineTo(256 + s * 66, 185); g.lineTo(256 + s * 60, 212); g.closePath(); g.fill(); }
  lava(g, [[215, 255], [256, 262], [297, 252]], 8);
  // fumaça de calor saindo do topo
  g.fillStyle = "rgba(120,110,110,.35)"; for (let i = 0; i < 3; i++) { const ph = ((f * 0.02) + i / 3) % 1; g.beginPath(); g.arc(256 + (i - 1) * 40, 100 - ph * 90, 20 + ph * 25, 0, 7); g.fill(); }
}

function preso(g, op) {
  const f = op.f || 0, ab = op.boca || 0;
  // corpo esguio de sombra com veias roxas, braços longos, 6 dedos-garra
  g.fillStyle = "#1a1024"; g.strokeStyle = TINTA; g.lineWidth = 6;
  for (const s of [-1, 1]) { cap(g, [[256 + s * 40, 640], [256 + s * 70, 820], [256 + s * 60, 990]], 40, "#1a1024"); }
  g.beginPath(); g.moveTo(170, 300); g.quadraticCurveTo(256, 250, 342, 300); g.lineTo(320, 520); g.quadraticCurveTo(300, 660, 256, 680); g.quadraticCurveTo(212, 660, 192, 520); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#9d4edd"; g.lineWidth = 4; g.shadowColor = "#c77dff"; g.shadowBlur = 12; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 340); g.quadraticCurveTo(256 + s * 50, 420, 256 + s * 30, 560); g.stroke(); } g.shadowBlur = 0;
  for (const s of [-1, 1]) { const a = (op.alcanca ? 1.5 : 0.25) + Math.sin(f * 0.05 + s) * 0.05, E = [256 + s * (110 + Math.sin(a) * 120), 320 + Math.cos(a) * 170], W = [E[0] + s * Math.sin(a) * 150, E[1] + Math.cos(a) * 150];
    cap(g, [[256 + s * 82, 310], E, W], 26, "#1a1024");
    for (let k = 0; k < 6; k++) { const da = (k - 2.5) * 0.22 + a, L = 58; cap(g, [W, [W[0] + s * Math.sin(da) * L, W[1] + Math.cos(da) * L]], 7, "#2d1b3d", 3); g.fillStyle = "#e0aaff"; g.beginPath(); g.arc(W[0] + s * Math.sin(da) * L, W[1] + Math.cos(da) * L, 4, 0, 7); g.fill(); } }
  // cabeça alongada sem nariz, olhos grandes brancos-roxos e sorriso enorme
  g.fillStyle = "#1a1024"; g.strokeStyle = TINTA; g.lineWidth = 6; g.beginPath(); g.ellipse(256, 200, 92, 128, 0, 0, 7); g.fill(); g.stroke();
  for (const s of [-1, 1]) { brilho(g, 256 + s * 42, 185, 60, "rgba(199,125,255,.8)"); g.fillStyle = "#f3e8ff"; g.beginPath(); g.ellipse(256 + s * 42, 185, 30, 18, s * -0.35, 0, 7); g.fill(); g.fillStyle = "#3c096c"; g.beginPath(); g.ellipse(256 + s * 42, 186, 6, 14, 0, 0, 7); g.fill(); }
  g.fillStyle = "#0b0610"; g.beginPath(); g.moveTo(190, 255); g.quadraticCurveTo(256, 300 + ab * 40, 322, 255); g.quadraticCurveTo(256, 275, 190, 255); g.fill();
  g.fillStyle = "#f3e8ff"; for (let i = 0; i < 12; i++) { const x = 198 + i * 10.5, y = 258 + Math.sin((i / 11) * Math.PI) * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 12 + ab * 10); g.lineTo(x + 10, y + 1); g.fill(); }
  // marcas do relógio no peito (símbolo)
  simbolo(g, 256, 420, 34, "#c77dff");
}

// símbolo rúnico do relógio (original: triângulo invertido cortado + olho)
export function simbolo(g, x, y, r, cor) { g.save(); g.strokeStyle = cor; g.lineWidth = r * 0.18; g.lineCap = "round"; g.shadowColor = cor; g.shadowBlur = r * 0.6; g.beginPath(); g.moveTo(x - r, y - r * 0.7); g.lineTo(x + r, y - r * 0.7); g.lineTo(x, y + r); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.5, y - r * 0.05); g.quadraticCurveTo(x, y - r * 0.5, x + r * 0.5, y - r * 0.05); g.quadraticCurveTo(x, y + r * 0.35, x - r * 0.5, y - r * 0.05); g.stroke(); g.fillStyle = cor; g.beginPath(); g.arc(x, y - r * 0.05, r * 0.12, 0, 7); g.fill(); g.restore(); }

// relógio-jaula: caixa hexagonal preta, vidro roxo com o símbolo, pulseira com placas e pequenas garras
export function relogio(g, cx, cy, R, op = {}) {
  const luz = op.luz ?? 1, gi = op.giro || 0;
  // pulseira
  g.fillStyle = "#1b1b22"; g.strokeStyle = TINTA; g.lineWidth = R * 0.06;
  for (const s of [-1, 1]) { const y0 = s < 0 ? cy - R * 1.9 : cy + R * 0.6; g.fillStyle = "#1b1b22"; g.beginPath(); g.roundRect(cx - R * 0.55, y0, R * 1.1, R * 1.3, R * 0.12); g.fill(); g.stroke(); for (let k = 0; k < 3; k++) { const yy = y0 + R * 0.3 + k * R * 0.35; g.fillStyle = "#2e2e3a"; g.fillRect(cx - R * 0.48, yy - R * 0.07, R * 0.96, R * 0.14); g.fillStyle = "#6c757d"; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * R * 0.55, yy - R * 0.08); g.lineTo(cx + sx * R * 0.72, yy); g.lineTo(cx + sx * R * 0.55, yy + R * 0.08); g.fill(); } } }
  // caixa hexagonal com parafusos
  const hex = (r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); };
  hex(R); g.fillStyle = "#24242e"; g.fill(); g.stroke(); hex(R * 0.86); g.fillStyle = "#3a3a48"; g.fill(); g.stroke();
  g.fillStyle = "#9aa0a6"; for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93, R * 0.05, 0, 7); g.fill(); }
  // vidro com luz roxa
  brilho(g, cx, cy, R * 1.6, `rgba(157,78,221,${0.55 * luz})`);
  hex(R * 0.68); const gr = g.createRadialGradient(cx - R * 0.2, cy - R * 0.2, 2, cx, cy, R * 0.7); gr.addColorStop(0, `rgba(230,200,255,${0.4 + 0.6 * luz})`); gr.addColorStop(1, `rgba(60,9,108,1)`); g.fillStyle = gr; g.fill(); g.stroke();
  g.save(); g.translate(cx, cy); g.rotate(gi); simbolo(g, 0, 0, R * 0.38, luz > 0.3 ? "#f3e8ff" : "#7b2cbf"); g.restore();
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = R * 0.05; g.beginPath(); g.arc(cx - R * 0.05, cy - R * 0.05, R * 0.5, 3.6, 4.5); g.stroke();
}

export function alien(fx, tipo, x, z, op = {}, ex = {}) {
  const sc = ex.scale ?? 1, y = ex.y ?? 0, H = (tipo === "magmo" ? 3.0 : 2.6) * sc;
  const key = "ali|" + tipo + JSON.stringify(op, (_k, v) => (typeof v === "number" ? q(v) : v));
  fx.push({ key, cw: 512, ch: 1024, x, y: y + H / 2, z, w: (H / 2) * (ex.espelho ? -1 : 1), h: H, draw: (p) => { p.g.clearRect(0, 0, 512, 1024); (tipo === "magmo" ? magmo : preso)(p.g, op); } });
}
