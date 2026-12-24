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
  // (g é reatribuído temporariamente para desenhar na camada)
  // O PRESO: todo preto, levemente musculoso, sem cauda e sem garras. Contorno com brilho frio pra separar as formas,
  // marcas de músculo em cinza-azulado, estrelas brilhando pelo corpo e o símbolo do relógio pequeno e pixelado no peito.
  const f = op.f || 0, ab = op.boca ?? 0.5, P0 = "#07070a", MARCA = "#2c3350", BORDA = "#5b6a9e";
  // as partes são pintadas numa camada separada (silhueta); marcas e estrelas só aparecem dentro dela
  const L = document.createElement("canvas"); L.width = 512; L.height = 1024; const lg = L.getContext("2d");
  const parte = (path) => { lg.fillStyle = P0; lg.fill(path); };
  const tubo = (pts, w) => { const p = new Path2D(); for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l * w / 2, ny = (x2 - x1) / l * w / 2; p.moveTo(x1 + nx, y1 + ny); p.lineTo(x2 + nx, y2 + ny); p.lineTo(x2 - nx, y2 - ny); p.lineTo(x1 - nx, y1 - ny); p.closePath(); p.moveTo(x2 + w / 2, y2); p.arc(x2, y2, w / 2, 0, 7); } p.moveTo(pts[0][0] + w / 2, pts[0][1]); p.arc(pts[0][0], pts[0][1], w / 2, 0, 7); return p; };
  // pernas um pouco mais grossas (coxa e panturrilha)
  for (const s of [-1, 1]) { parte(tubo([[256 + s * 46, 640], [256 + s * 64, 815]], 62)); parte(tubo([[256 + s * 64, 815], [256 + s * 60, 970]], 46)); const pe = new Path2D(); pe.ellipse(256 + s * 66, 985, 44, 16, 0, 0, 7); parte(pe); }
  // tronco em V levemente musculoso
  const t = new Path2D(); t.moveTo(150, 305); t.quadraticCurveTo(256, 262, 362, 305); t.quadraticCurveTo(350, 430, 322, 540); t.lineTo(314, 650); t.lineTo(198, 650); t.lineTo(190, 540); t.quadraticCurveTo(162, 430, 150, 305); t.closePath(); parte(t);
  const h = new Path2D(); h.moveTo(196, 600); h.lineTo(316, 600); h.quadraticCurveTo(330, 650, 314, 700); h.quadraticCurveTo(256, 690, 198, 700); h.quadraticCurveTo(182, 650, 196, 600); h.closePath(); parte(h);
  // braços com ombro, bíceps e antebraço; mãos de 5 dedos normais (sem garras)
  const maos = [];
  for (const s of [-1, 1]) { const a = (op.alcanca ? 1.5 : 0.24) + Math.sin(f * 0.05 + s) * 0.04, S = [256 + s * 98, 318], E = [S[0] + s * (30 + Math.sin(a) * 100), S[1] + Math.cos(a) * 180], W = [E[0] + s * Math.sin(a) * 120, E[1] + Math.cos(a) * 150];
    const om = new Path2D(); om.arc(S[0], S[1] + 4, 40, 0, 7); parte(om); parte(tubo([S, E], 50)); parte(tubo([E, W], 38));
    const m = new Path2D(); m.ellipse(W[0], W[1] + 12, 20, 24, 0, 0, 7); parte(m);
    for (let k = 0; k < 5; k++) { const da = (k - 2) * 0.17 + a, L = k === 0 || k === 4 ? 30 : 40, b0 = [W[0] + s * Math.sin(da) * 16, W[1] + 12 + Math.cos(da) * 16]; parte(tubo([b0, [b0[0] + s * Math.sin(da) * L, b0[1] + Math.cos(da) * L]], 11)); }
    maos.push({ S, E, W, s }); }
  // cabeça arredondada emendando no pescoço
  { const n = new Path2D(); n.moveTo(214, 318); n.quadraticCurveTo(256, 296, 298, 318); n.lineTo(290, 250); n.lineTo(222, 250); n.closePath(); parte(n); }
  const cab = new Path2D(); cab.moveTo(164, 190); cab.bezierCurveTo(160, 90, 220, 66, 256, 66); cab.bezierCurveTo(292, 66, 352, 90, 348, 190); cab.bezierCurveTo(346, 262, 304, 300, 256, 302); cab.bezierCurveTo(208, 300, 166, 262, 164, 190); cab.closePath(); parte(cab);
  // marcas de músculo e estrelas desenhadas só sobre a silhueta (source-atop)
  const G = g; g = lg; g.save(); g.globalCompositeOperation = "source-atop"; g.strokeStyle = MARCA; g.lineWidth = 4; g.lineCap = "round";
  g.beginPath(); g.moveTo(256, 330); g.lineTo(256, 640); for (const s of [-1, 1]) { g.moveTo(256, 420); g.quadraticCurveTo(256 + s * 70, 425, 256 + s * 82, 345); } g.stroke();
  for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { g.beginPath(); g.roundRect(256 + (s < 0 ? -50 : 6), 446 + r * 54, 44, 44, 12); g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 30, 600); g.quadraticCurveTo(256 + s * 52, 650, 256 + s * 60, 700); g.stroke(); g.beginPath(); g.arc(256 + s * 62, 812, 13, 0.4, 2.7); g.stroke(); g.beginPath(); g.moveTo(256 + s * 50, 700); g.quadraticCurveTo(256 + s * 80, 745, 256 + s * 68, 790); g.stroke(); }
  for (const { S, E, W, s } of maos) { g.beginPath(); g.arc(S[0], S[1] + 6, 26, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.beginPath(); g.moveTo(S[0] + s * 4, S[1] + 42); g.quadraticCurveTo((S[0] + E[0]) / 2 + s * 20, (S[1] + E[1]) / 2, E[0] + s * 4, E[1] - 8); g.stroke(); g.beginPath(); g.moveTo(E[0] - s * 4, E[1] + 12); g.quadraticCurveTo((E[0] + W[0]) / 2 - s * 10, (E[1] + W[1]) / 2, W[0] - s * 2, W[1] - 12); g.stroke(); }
  const R = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 90; i++) { const x = 110 + R(i) * 300, y = 80 + R(i + 99) * 920, k = 0.5 + 0.5 * Math.sin(f * 0.12 + i * 1.7), r = (i % 7 === 0 ? 5 : i % 3 === 0 ? 3 : 1.8) * (0.7 + 0.5 * k);
    brilho(g, x, y, r * 4, `rgba(200,215,255,${0.35 * k})`); g.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * k})`;
    if (r > 3) { g.beginPath(); for (let j = 0; j < 8; j++) { const aa = (j * Math.PI) / 4, rr = j % 2 ? r * 0.35 : r * 1.6; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); } else { g.beginPath(); g.arc(x, y, r * 0.6, 0, 7); g.fill(); } }
  g.restore(); g = G;
  // silhueta com contorno azulado fino + brilho frio por fora (separa as formas do fundo)
  g.save(); g.shadowColor = "rgba(120,140,230,.9)"; g.shadowBlur = 16; g.drawImage(L, 0, 0); g.shadowBlur = 3; g.shadowColor = BORDA; g.drawImage(L, 0, 0); g.restore(); g.drawImage(L, 0, 0);
  // olhos brilhando
  for (const s of [-1, 1]) { brilho(g, 256 + s * 42, 175, 56, "rgba(230,230,255,.55)"); g.fillStyle = "#f4f4ff"; g.beginPath(); g.ellipse(256 + s * 42, 175, 29, 17, s * -0.35, 0, 7); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.ellipse(256 + s * 42, 176, 5, 13, 0, 0, 7); g.fill(); }
  // boca com os dentes dentro
  const by = 236, bh = 14 + ab * 30, bo = new Path2D(); bo.moveTo(192, by); bo.quadraticCurveTo(256, by + bh * 2, 320, by); bo.quadraticCurveTo(256, by + 10, 192, by); bo.closePath();
  g.fillStyle = "#000"; g.fill(bo); g.save(); g.clip(bo); g.fillStyle = "#f4f4ff"; g.strokeStyle = "#000"; g.lineWidth = 2;
  for (let i = 0; i < 11; i++) { const x = 196 + i * 11.6; g.beginPath(); g.moveTo(x - 1, by - 4); g.lineTo(x + 5, by + 16); g.lineTo(x + 11, by - 4); g.fill(); g.stroke(); }
  for (let i = 0; i < 9; i++) { const x = 205 + i * 11.6, yb = by + bh * 0.95 - Math.abs(i - 4) * 3; g.beginPath(); g.moveTo(x - 1, yb + 6); g.lineTo(x + 5, yb - 14); g.lineTo(x + 11, yb + 6); g.fill(); g.stroke(); }
  g.restore(); g.strokeStyle = BORDA; g.lineWidth = 2.5; g.stroke(bo);
  // símbolo do relógio pequeno e PIXELADO no peito (grade 9×9)
  { const px = 3.2, cx = 256, cy = 385, N = 9, c0 = (N - 1) / 2;
    for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) { const dx = xx - c0, dy = yy - c0, d = Math.hypot(dx, dy); let cor = null;
      if (d <= 4.4 && d > 3.5) cor = "#f8f9fa"; else if (d <= 3.5) cor = Math.abs(dx) / 1.9 + Math.abs(dy) / 3.4 <= 1 ? "#050506" : (d < 2.2 ? "#39ff6a" : "#14b34a");
      if (cor) { g.fillStyle = cor; g.fillRect(Math.round(cx + dx * px - px / 2), Math.round(cy + dy * px - px / 2), Math.ceil(px), Math.ceil(px)); } }
    brilho(g, cx, cy, 26, "rgba(57,255,106,.35)"); }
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
