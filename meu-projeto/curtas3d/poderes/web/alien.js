// Aliens originais do vídeo "relógio sombrio": MAGMO (pedra e lava, 3 m), O PRESO (criatura presa no relógio) e o RELÓGIO-JAULA.
// alien(fx, tipo, x, z, op, ex) — cartão 512×1024 (= 1,5 m × 3 m para o Magmo; escala por ex.scale)
const TINTA = "#140c14";
const q = (v, s = 20) => Math.round(v * s) / s;
function cap(g, pts, w, cor, c = 6) { g.lineCap = g.lineJoin = "round"; for (const [st, lw] of [[TINTA, w + c * 2], [cor, w]]) { g.strokeStyle = st; g.lineWidth = lw; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); } }
const brilho = (g, x, y, r, cor, a = 1) => { const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, cor); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

// rachaduras de lava
function lava(g, pts, w, t) { g.strokeStyle = "#ff7b00"; g.lineWidth = w; g.lineCap = "round"; g.shadowColor = "#ff4800"; g.shadowBlur = 18; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); g.strokeStyle = "#ffe169"; g.lineWidth = w * 0.4; g.stroke(); g.shadowBlur = 0; }

function magmo(g, op) {
  // dinossauro musculoso laranja, em pé, de frente (forma de pedra-lava substituída)
  const f = op.f || 0, ap = op.bracos || 0, boca = op.boca ?? 0.35;
  const V = "#f77f00", VE = "#c25e00", VC = "#ffc27a", BAR = "#fff1d6", ESP = "#8a3b00";
  const pele = (path, cor = V) => { g.fillStyle = cor; g.strokeStyle = TINTA; g.lineWidth = 7; g.fill(path); g.stroke(path); };
  // cauda grossa saindo por trás (lado direito)
  { // cauda normal: grossa na base, afinando, curvando pra fora; escamas no corpo e placas no dorso
    g.save(); g.beginPath(); g.moveTo(326, 690); g.lineTo(400, 757); g.lineTo(512, 690); g.lineTo(512, 1024); g.lineTo(326, 1024); g.closePath(); g.clip(); // só aparece saindo de trás do quadril
    const P = (t) => [300 + 175 * Math.sin(t * 1.7) - 10 * t, 735 + 275 * t], W = (t) => 66 * (1 - t) ** 1.2 + 6;
    const N = 24, esq = [], dir = [];
    for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = P(t), [x2, y2] = P(Math.min(1, t + 0.01)), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; esq.push([x + nx * W(t), y + ny * W(t)]); dir.push([x - nx * W(t), y - ny * W(t)]); }
    const c = new Path2D(); c.moveTo(...esq[0]); esq.forEach((p) => c.lineTo(...p)); dir.reverse().forEach((p) => c.lineTo(...p)); c.closePath();
    pele(c, V); g.save(); g.clip(c);
    g.strokeStyle = VE; g.lineWidth = 3.5;
    for (let i = 1; i < 22; i++) { const t = i / 23, [x, y] = P(t), w = W(t); for (let j = -2; j <= 2; j++) { const xx = x + j * w * 0.42 + (i % 2) * w * 0.21; g.beginPath(); g.arc(xx, y, w * 0.24, 0.15, Math.PI - 0.15); g.stroke(); } }
    g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); dir.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineTo(P(1)[0], P(1)[1]); g.fill();
    g.restore(); g.strokeStyle = TINTA; g.lineWidth = 7; g.stroke(c);
    g.fillStyle = ESP; g.strokeStyle = TINTA; g.lineWidth = 4;
    for (let k = 2; k < 10; k++) { const t = k / 11, [x, y] = P(t), [x2, y2] = P(t + 0.01), a = Math.atan2(y2 - y, x2 - x), w = W(t), h = 10 + w * 0.45, ex = x + Math.cos(a - Math.PI / 2) * w, ey = y + Math.sin(a - Math.PI / 2) * w; g.save(); g.translate(ex, ey); g.rotate(a); g.beginPath(); g.moveTo(-h * 0.55, 2); g.lineTo(0, -h); g.lineTo(h * 0.55, 2); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    g.restore();
  }
  // pernas musculosas com garras
  for (const s of [-1, 1]) { const l = new Path2D(); l.moveTo(256 + s * 30, 700); l.quadraticCurveTo(256 + s * 170, 720, 256 + s * 150, 860); l.lineTo(256 + s * 130, 960); l.lineTo(256 + s * 50, 960); l.quadraticCurveTo(256 + s * 60, 830, 256 + s * 20, 760); l.closePath(); pele(l);
    g.fillStyle = VE; g.beginPath(); g.ellipse(256 + s * 120, 800, 36, 60, s * 0.3, 0, 7); g.fill();
    g.fillStyle = V; g.strokeStyle = TINTA; g.lineWidth = 6; g.beginPath(); g.ellipse(256 + s * 92, 975, 70, 26, 0, 0, 7); g.fill(); g.stroke();
    for (const k of [-1, 0, 1]) { const x = 256 + s * 92 + k * 40; g.fillStyle = V; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 986, 18, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = BAR; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 9, 992); g.quadraticCurveTo(x - 3, 1014, x + 3, 1018); g.quadraticCurveTo(x + 8, 1006, x + 9, 992); g.closePath(); g.fill(); g.stroke(); }
    }
  // tronco em V (ombros largos), peitoral e abdômen claro com placas
  const t = new Path2D(); t.moveTo(70, 330); t.quadraticCurveTo(256, 250, 442, 330); t.quadraticCurveTo(440, 470, 350, 560); t.lineTo(330, 720); t.lineTo(182, 720); t.lineTo(162, 560); t.quadraticCurveTo(72, 470, 70, 330); t.closePath(); pele(t);
  const bar = new Path2D(); bar.moveTo(170, 360); bar.quadraticCurveTo(256, 330, 342, 360); bar.lineTo(318, 700); bar.lineTo(194, 700); bar.closePath(); g.fillStyle = VC; g.fill(bar);
  g.strokeStyle = VE; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 370); g.lineTo(256, 470); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 470); g.quadraticCurveTo(256 + s * 80, 470, 256 + s * 92, 380); g.stroke(); }
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { g.beginPath(); g.roundRect(256 + (s < 0 ? -62 : 6), 490 + r * 64, 56, 54, 16); g.stroke(); }
  // quadril: junta a cintura com as coxas (preenche o vão e esconde a borda de baixo do tronco)
  { const h = new Path2D(); h.moveTo(176, 682); h.lineTo(336, 682); h.quadraticCurveTo(352, 712, 400, 755); h.quadraticCurveTo(340, 800, 272, 790); h.quadraticCurveTo(256, 772, 240, 790); h.quadraticCurveTo(172, 800, 112, 750); h.quadraticCurveTo(160, 712, 176, 682); h.closePath();
    g.fillStyle = V; g.fill(h); g.fillStyle = VC; g.beginPath(); g.moveTo(196, 682); g.lineTo(316, 682); g.quadraticCurveTo(300, 740, 256, 766); g.quadraticCurveTo(212, 740, 196, 682); g.fill();
    g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.moveTo(340, 560); g.lineTo(336, 690); g.quadraticCurveTo(352, 720, 400, 755); g.moveTo(172, 560); g.lineTo(176, 690); g.quadraticCurveTo(160, 720, 112, 755); g.moveTo(296, 792); g.quadraticCurveTo(256, 770, 216, 792); g.stroke();
    g.strokeStyle = VE; g.lineWidth = 5; g.beginPath(); g.moveTo(180, 700); g.quadraticCurveTo(256, 728, 332, 700); g.stroke(); }
  // sombra de volume nos ombros
  g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(400, 420, 50, 110, -0.3, 0, 7); g.fill();
  // losango do relógio no peito
  { const cx = 256, cy = 420, r = 34; g.fillStyle = "#0b0b0d"; g.beginPath(); g.arc(cx, cy, r + 12, 0, 7); g.fill(); g.strokeStyle = "#f8f9fa"; g.lineWidth = 6; g.stroke(); const gr = g.createRadialGradient(cx, cy, 2, cx, cy, r); gr.addColorStop(0, "#39ff6a"); gr.addColorStop(1, "#0f9d3a"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = "#050506"; g.beginPath(); g.moveTo(cx, cy - r * 0.9); g.lineTo(cx + r * 0.55, cy); g.lineTo(cx, cy + r * 0.9); g.lineTo(cx - r * 0.55, cy); g.closePath(); g.fill(); }
  // braços enormes: bíceps, antebraço e mão de 3 garras
  for (const s of [-1, 1]) { const a = ap * 2.3 + 0.18, S = [256 + s * 165, 345], E = [S[0] + s * Math.sin(a) * 70 + s * 20, S[1] + Math.cos(a) * 160], W = [E[0] + s * Math.sin(a * 1.05) * 30, E[1] + Math.cos(a * 1.05) * 150];
    cap(g, [S, E], 92, V, 7); cap(g, [E, W], 74, V, 7);
    g.fillStyle = VE; g.beginPath(); g.ellipse((S[0] + E[0]) / 2 + s * 18, (S[1] + E[1]) / 2, 22, 50, 0, 0, 7); g.fill();
    g.fillStyle = V; g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.arc(W[0], W[1], 46, 0, 7); g.fill(); g.stroke();
    for (const k of [-1, 0, 1]) { const x0 = W[0] + k * 26, y0 = W[1] + 24, x1 = x0 + k * 8, y1 = y0 + 34; cap(g, [[x0, y0], [x1, y1]], 22, V, 5); g.fillStyle = BAR; g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.moveTo(x1 - 9, y1 + 2); g.quadraticCurveTo(x1 - 4, y1 + 30, x1 + 2, y1 + 34); g.quadraticCurveTo(x1 + 8, y1 + 20, x1 + 9, y1 + 2); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = V; g.beginPath(); g.arc(W[0], W[1], 42, 0, 7); g.fill(); }
  // pescoço e cabeça de dinossauro (de frente): focinho largo, mandíbula aberta, dentes, olhos amarelos
  const pes = new Path2D(); pes.moveTo(176, 336); pes.quadraticCurveTo(256, 300, 336, 336); pes.lineTo(320, 260); pes.lineTo(192, 260); pes.closePath(); g.fillStyle = V; g.fill(pes);
  // espinhos no topo da cabeça e costas
  g.fillStyle = ESP; g.strokeStyle = TINTA; g.lineWidth = 5; for (const [x, y, h] of [[256, 70, 60], [206, 92, 46], [306, 92, 46], [166, 130, 34], [346, 130, 34]]) { g.beginPath(); g.moveTo(x - 20, y + 30); g.lineTo(x, y - h + 30); g.lineTo(x + 20, y + 30); g.closePath(); g.fill(); g.stroke(); }
  const cab = new Path2D(); cab.moveTo(150, 200); cab.quadraticCurveTo(150, 90, 256, 86); cab.quadraticCurveTo(362, 90, 362, 200); cab.bezierCurveTo(366, 270, 320, 312, 256, 314); cab.bezierCurveTo(192, 312, 146, 270, 150, 200); cab.closePath(); pele(cab);
  // sobrancelha óssea + olhos amarelos de réptil
  g.fillStyle = VE; g.beginPath(); g.moveTo(160, 150); g.quadraticCurveTo(256, 120, 352, 150); g.lineTo(352, 165); g.quadraticCurveTo(256, 140, 160, 165); g.fill();
  for (const s of [-1, 1]) { const ox = 256 + s * 62; brilho(g, ox, 178, 40, "rgba(255,214,10,.6)"); g.fillStyle = "#ffd60a"; g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.ellipse(ox, 180, 24, 15, s * -0.25, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#140c14"; g.beginPath(); g.ellipse(ox, 180, 5, 13, 0, 0, 7); g.fill(); }
  // narinas
  g.fillStyle = TINTA; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 20, 212, 7, 5, 0, 0, 7); g.fill(); }
  // boca aberta com dentes
  const by = 232, bh = 18 + boca * 52, bo = new Path2D(); bo.moveTo(175, by); bo.quadraticCurveTo(256, by + bh * 2, 337, by); bo.quadraticCurveTo(256, by + 12, 175, by); bo.closePath(); g.fillStyle = "#5a0f1b"; g.fill(bo); g.save(); g.clip(bo);
  g.fillStyle = "#fffaf0"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 186 + i * 17.5; g.beginPath(); g.moveTo(x - 1, by - 6); g.lineTo(x + 8, by + 24); g.lineTo(x + 17, by - 6); g.fill(); g.stroke(); }
  for (let i = 0; i < 7; i++) { const x = 203 + i * 15.5, yb = by + bh * 0.95 - Math.abs(i - 3) * 4; g.beginPath(); g.moveTo(x - 1, yb + 6); g.lineTo(x + 7, yb - 18); g.lineTo(x + 15, yb + 6); g.fill(); g.stroke(); }
  g.restore(); g.strokeStyle = TINTA; g.lineWidth = 6; g.stroke(bo);
  // pintas escuras de dinossauro
  g.fillStyle = "rgba(138,59,0,.5)"; for (const [x, y, r] of [[110, 360, 14], [400, 360, 12], [140, 420, 9], [380, 450, 10], [200, 120, 9], [320, 120, 8], [120, 820, 12], [395, 820, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
}

function preso(g, op) {
  // O PRESO: todo preto, magro e alto; cabeça arredondada emendando no pescoço, dentes dentro da boca,
  // dedos com garra na ponta, quadril unindo cintura e pernas, cauda fina com escamas saindo colada no quadril
  const f = op.f || 0, ab = op.boca ?? 0.5, P0 = "#0a0a0c", P1 = "#16161b", P2 = "#24242c";
  const pele = (path, cor = P0) => { g.fillStyle = cor; g.strokeStyle = "#000"; g.lineWidth = 6; g.fill(path); g.stroke(path); };
  // cauda (atrás, recortada para sair de trás do quadril)
  { g.save(); g.beginPath(); g.moveTo(300, 650); g.lineTo(360, 700); g.lineTo(512, 640); g.lineTo(512, 1024); g.lineTo(300, 1024); g.closePath(); g.clip();
    const P = (t) => [285 + 175 * Math.sin(t * 1.6), 650 + 330 * t], W = (t) => 30 * (1 - t) ** 1.1 + 4, N = 24, e = [], d = [];
    for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = P(t), [x2, y2] = P(Math.min(1, t + 0.01)), l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l; e.push([x + nx * W(t), y + ny * W(t)]); d.push([x - nx * W(t), y - ny * W(t)]); }
    const c = new Path2D(); c.moveTo(...e[0]); e.forEach((p) => c.lineTo(...p)); d.reverse().forEach((p) => c.lineTo(...p)); c.closePath(); pele(c, P1);
    g.save(); g.clip(c); g.strokeStyle = P2; g.lineWidth = 3; for (let i = 1; i < 22; i++) { const t = i / 23, [x, y] = P(t), w = W(t); for (let j = -1; j <= 1; j++) { g.beginPath(); g.arc(x + j * w * 0.6 + (i % 2) * w * 0.3, y, w * 0.32, 0.15, Math.PI - 0.15); g.stroke(); } } g.restore();
    g.fillStyle = P0; g.strokeStyle = "#000"; g.lineWidth = 3; const [tx, ty] = P(1); g.beginPath(); g.moveTo(tx - 12, ty - 6); g.lineTo(tx + 4, ty + 34); g.lineTo(tx + 14, ty - 4); g.closePath(); g.fill(); g.stroke();
    g.restore(); }
  // pernas finas
  for (const s of [-1, 1]) { cap(g, [[256 + s * 44, 640], [256 + s * 64, 820], [256 + s * 58, 975]], 40, P0, 6);
    g.fillStyle = P0; g.strokeStyle = "#000"; g.lineWidth = 5; g.beginPath(); g.ellipse(256 + s * 64, 985, 46, 17, 0, 0, 7); g.fill(); g.stroke();
    for (const k of [-1, 0, 1]) { const x = 256 + s * 64 + k * 26; g.fillStyle = "#e9e9f2"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, 996); g.quadraticCurveTo(x - 2, 1012, x + 2, 1016); g.quadraticCurveTo(x + 6, 1006, x + 6, 996); g.closePath(); g.fill(); g.stroke(); } }
  // tronco esguio
  const t = new Path2D(); t.moveTo(164, 300); t.quadraticCurveTo(256, 262, 348, 300); t.quadraticCurveTo(336, 440, 318, 560); t.lineTo(312, 650); t.lineTo(200, 650); t.lineTo(194, 560); t.quadraticCurveTo(176, 440, 164, 300); t.closePath(); pele(t);
  // quadril unindo cintura e coxas
  { const h = new Path2D(); h.moveTo(198, 610); h.lineTo(314, 610); h.quadraticCurveTo(326, 640, 312, 690); h.quadraticCurveTo(286, 700, 270, 692); h.quadraticCurveTo(256, 680, 242, 692); h.quadraticCurveTo(226, 700, 200, 690); h.quadraticCurveTo(186, 640, 198, 610); h.closePath(); g.fillStyle = P0; g.fill(h);
    g.strokeStyle = "#000"; g.lineWidth = 6; g.beginPath(); g.moveTo(314, 560); g.lineTo(314, 615); g.quadraticCurveTo(326, 640, 312, 690); g.moveTo(198, 560); g.lineTo(198, 615); g.quadraticCurveTo(186, 640, 200, 690); g.moveTo(288, 698); g.quadraticCurveTo(256, 676, 224, 698); g.stroke(); }
  // costelas sutis
  g.strokeStyle = P2; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = 360 + i * 34; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 14, y); g.quadraticCurveTo(256 + s * 60, y - 10, 256 + s * 74, y + 14); g.stroke(); } }
  // braços longos com mãos de 5 dedos e garra na ponta de cada dedo
  for (const s of [-1, 1]) { const a = (op.alcanca ? 1.5 : 0.22) + Math.sin(f * 0.05 + s) * 0.04, S = [256 + s * 84, 310], E = [S[0] + s * (36 + Math.sin(a) * 110), S[1] + Math.cos(a) * 190], W = [E[0] + s * Math.sin(a) * 140, E[1] + Math.cos(a) * 160];
    cap(g, [S, E, W], 26, P0, 6);
    for (let k = 0; k < 5; k++) { const da = (k - 2) * 0.2 + a, L = 46, F = [W[0] + s * Math.sin(da) * L, W[1] + Math.cos(da) * L]; cap(g, [W, F], 9, P0, 3.5); const ux = s * Math.sin(da), uy = Math.cos(da); g.fillStyle = "#e9e9f2"; g.strokeStyle = "#000"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(F[0] - uy * 5, F[1] + ux * 5); g.quadraticCurveTo(F[0] + ux * 14, F[1] + uy * 14, F[0] + ux * 20 + uy * 3, F[1] + uy * 20 - ux * 3); g.lineTo(F[0] + uy * 5, F[1] - ux * 5); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = P0; g.strokeStyle = "#000"; g.lineWidth = 5; g.beginPath(); g.arc(W[0], W[1], 17, 0, 7); g.fill(); g.stroke(); }
  // pescoço + cabeça arredondada emendando no queixo
  { const n = new Path2D(); n.moveTo(214, 312); n.quadraticCurveTo(256, 290, 298, 312); n.lineTo(290, 250); n.lineTo(222, 250); n.closePath(); g.fillStyle = P0; g.fill(n); }
  const cab = new Path2D(); cab.moveTo(164, 190); cab.bezierCurveTo(160, 90, 220, 66, 256, 66); cab.bezierCurveTo(292, 66, 352, 90, 348, 190); cab.bezierCurveTo(346, 262, 304, 300, 256, 302); cab.bezierCurveTo(208, 300, 166, 262, 164, 190); cab.closePath(); pele(cab);
  // olhos brilhando
  for (const s of [-1, 1]) { brilho(g, 256 + s * 42, 175, 56, "rgba(230,230,255,.55)"); g.fillStyle = "#f4f4ff"; g.beginPath(); g.ellipse(256 + s * 42, 175, 29, 17, s * -0.35, 0, 7); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.ellipse(256 + s * 42, 176, 5, 13, 0, 0, 7); g.fill(); }
  // boca com os dentes dentro (recortados pelo formato da boca)
  const by = 236, bh = 14 + ab * 30, bo = new Path2D(); bo.moveTo(192, by); bo.quadraticCurveTo(256, by + bh * 2, 320, by); bo.quadraticCurveTo(256, by + 10, 192, by); bo.closePath();
  g.fillStyle = "#000"; g.fill(bo); g.save(); g.clip(bo); g.fillStyle = "#f4f4ff"; g.strokeStyle = "#000"; g.lineWidth = 2;
  for (let i = 0; i < 11; i++) { const x = 196 + i * 11.6; g.beginPath(); g.moveTo(x - 1, by - 4); g.lineTo(x + 5, by + 16); g.lineTo(x + 11, by - 4); g.fill(); g.stroke(); }
  for (let i = 0; i < 9; i++) { const x = 205 + i * 11.6, yb = by + bh * 0.95 - Math.abs(i - 4) * 3; g.beginPath(); g.moveTo(x - 1, yb + 6); g.lineTo(x + 5, yb - 14); g.lineTo(x + 11, yb + 6); g.fill(); g.stroke(); }
  g.restore(); g.strokeStyle = "#000"; g.lineWidth = 5; g.stroke(bo);
  // losango do relógio no peito
  { const cx = 256, cy = 430, r = 30; g.fillStyle = "#0b0b0d"; g.beginPath(); g.arc(cx, cy, r + 11, 0, 7); g.fill(); g.strokeStyle = "#f8f9fa"; g.lineWidth = 5; g.stroke(); const gr = g.createRadialGradient(cx, cy, 2, cx, cy, r); gr.addColorStop(0, "#39ff6a"); gr.addColorStop(1, "#0f9d3a"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = "#050506"; g.beginPath(); g.moveTo(cx, cy - r * 0.9); g.lineTo(cx + r * 0.55, cy); g.lineTo(cx, cy + r * 0.9); g.lineTo(cx - r * 0.55, cy); g.closePath(); g.fill(); }
}

// símbolo rúnico do relógio (original: triângulo invertido cortado + olho)
export function simbolo(g, x, y, r, cor) { g.save(); g.strokeStyle = cor; g.lineWidth = r * 0.18; g.lineCap = "round"; g.shadowColor = cor; g.shadowBlur = r * 0.6; g.beginPath(); g.moveTo(x - r, y - r * 0.7); g.lineTo(x + r, y - r * 0.7); g.lineTo(x, y + r); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.5, y - r * 0.05); g.quadraticCurveTo(x, y - r * 0.5, x + r * 0.5, y - r * 0.05); g.quadraticCurveTo(x, y + r * 0.35, x - r * 0.5, y - r * 0.05); g.stroke(); g.fillStyle = cor; g.beginPath(); g.arc(x, y - r * 0.05, r * 0.12, 0, 7); g.fill(); g.restore(); }

// relógio: todo preto, aro branco, mostrador com dois triângulos verdes (base com base = losango) e dois pretos nos cantos;
// apagado, o verde vira vermelho. op = { luz (1 aceso, 0 apagado), giro }
export function relogio(g, cx, cy, R, op = {}) {
  const luz = op.luz ?? 1, gi = op.giro || 0, ac = luz > 0.5, C = ac ? "#39ff6a" : "#ff2a2a", C2 = ac ? "#0f9d3a" : "#9d0f0f";
  // pulseira preta com placas
  for (const s of [-1, 1]) { const y0 = s < 0 ? cy - R * 1.95 : cy + R * 0.55; g.fillStyle = "#121214"; g.strokeStyle = TINTA; g.lineWidth = R * 0.05; g.beginPath(); g.roundRect(cx - R * 0.62, y0, R * 1.24, R * 1.4, R * 0.14); g.fill(); g.stroke();
    for (let k = 0; k < 3; k++) { const yy = y0 + R * 0.3 + k * R * 0.38; g.fillStyle = "#26262b"; g.beginPath(); g.roundRect(cx - R * 0.5, yy - R * 0.1, R, R * 0.2, R * 0.06); g.fill(); g.fillStyle = "#e9ecef"; g.fillRect(cx - R * 0.5, yy - R * 0.02, R * 0.12, R * 0.04); g.fillRect(cx + R * 0.38, yy - R * 0.02, R * 0.12, R * 0.04); } }
  // corpo preto redondo com 4 encaixes
  g.fillStyle = "#0b0b0d"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = R * 0.06; g.strokeStyle = TINTA; g.stroke();
  g.fillStyle = "#1e1e22"; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92, R * 0.13, 0, 7); g.fill(); }
  // aro branco
  g.strokeStyle = "#f8f9fa"; g.lineWidth = R * 0.12; g.beginPath(); g.arc(cx, cy, R * 0.74, 0, 7); g.stroke();
  // brilho
  const gr = g.createRadialGradient(cx, cy, 1, cx, cy, R * 1.7); gr.addColorStop(0, ac ? "rgba(57,255,106,.45)" : "rgba(255,42,42,.28)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.globalCompositeOperation = "lighter"; g.fillRect(cx - R * 1.7, cy - R * 1.7, R * 3.4, R * 3.4); g.globalCompositeOperation = "source-over";
  // mostrador quadrado girado: 2 triângulos verdes (losango) + 2 pretos nos cantos
  g.save(); g.translate(cx, cy); g.rotate(gi); const r = R * 0.6;
  g.beginPath(); g.arc(0, 0, R * 0.69, 0, 7); const fd = g.createRadialGradient(0, 0, r * 0.2, 0, 0, R * 0.69); fd.addColorStop(0, ac ? "#1f8f3f" : "#8f1f1f"); fd.addColorStop(1, ac ? "#0b4d20" : "#4d0b0b"); g.fillStyle = fd; g.fill(); g.clip();
  // invertido: fundo verde/vermelho brilhante e o losango preto no meio (dois triângulos pretos base com base)
  { const gg = g.createRadialGradient(0, 0, r * 0.1, 0, 0, R * 0.69); gg.addColorStop(0, C); gg.addColorStop(1, C2); g.fillStyle = gg; g.fillRect(-R, -R, R * 2, R * 2); }
  g.fillStyle = "#050506"; g.beginPath(); g.moveTo(0, -r * 0.95); g.lineTo(r * 0.62, 0); g.lineTo(0, r * 0.95); g.lineTo(-r * 0.62, 0); g.closePath(); g.fill();
  g.strokeStyle = C; g.globalAlpha = 0.5; g.lineWidth = R * 0.025; g.beginPath(); g.moveTo(0, -r * 0.8); g.lineTo(0, r * 0.8); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.45, r * 0.25, r * 0.1, -0.6, 0, 7); g.fill();
  g.restore();
}

export function alien(fx, tipo, x, z, op = {}, ex = {}) {
  const sc = ex.scale ?? 1, y = ex.y ?? 0, H = (tipo === "magmo" ? 3.0 : 2.6) * sc;
  const key = "ali|" + tipo + JSON.stringify(op, (_k, v) => (typeof v === "number" ? q(v) : v));
  fx.push({ key, cw: 512, ch: 1024, x, y: y + H / 2, z, w: (H / 2) * (ex.espelho ? -1 : 1), h: H, draw: (p) => { p.g.clearRect(0, 0, 512, 1024); (tipo === "magmo" ? magmo : preso)(p.g, op); } });
}
