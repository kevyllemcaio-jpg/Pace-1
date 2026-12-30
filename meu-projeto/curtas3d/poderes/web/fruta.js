// Frutas personagens (reality "Geladeira do Amor"): corpo da fruta com rosto expressivo (olhos normais, boca que fala),
// braços com mãos de 4 dedos, pernas com tênis. Cartão 512×768 (= 0,9 m × 1,35 m).
// fruta(fx, o, x, z, op, ex) — op = { expr, olhar, piscar, fala(0..1), bracos:{e,d}, passo, fase, pula, inclina, tampa, oculos }
const TINTA = "#241726";
const q = (v, s = 20) => Math.round(v * s) / s;
export const POSE_F = { baixo: [0.25, 0.15], cintura: [0.7, -1.2], alto: [2.7, 2.9], aponta: [1.5, 1.55], tchau: [2.2, 2.9], rosto: [0.6, -2.5], cabeca: [2.6, -2.0], abre: [1.0, 1.2], peito: [0.5, -1.9], mic: [0.55, -2.2] };
const ang = (p) => (typeof p === "string" ? POSE_F[p] : p) || POSE_F.baixo;
const sombra = (c, k = 0.8) => { const n = parseInt(c.slice(1), 16); return `rgb(${((n >> 16) & 255) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`; };
function cap(g, pts, w, cor, c = 5) { g.lineCap = g.lineJoin = "round"; for (const [st, lw] of [[TINTA, w + c * 2], [cor, w]]) { g.strokeStyle = st; g.lineWidth = lw; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); } }

function braco(g, S, a, s, cor, luva) {
  const L1 = 72, L2 = 66, E = [S[0] + s * Math.sin(a[0]) * L1, S[1] + Math.cos(a[0]) * L1], W = [E[0] + s * Math.sin(a[1]) * L2, E[1] + Math.cos(a[1]) * L2];
  cap(g, [S, E, W], 18, cor);
  const d = [s * Math.sin(a[1]), Math.cos(a[1])], at = Math.atan2(d[1], d[0]);
  g.save(); g.translate(W[0] + d[0] * 12, W[1] + d[1] * 12); g.rotate(at);
  for (const [i, l] of [[-1.5, 15], [-0.5, 19], [0.5, 18], [1.5, 14]]) cap(g, [[8, i * 6], [8 + Math.cos(i * 0.28) * l, i * 6 + Math.sin(i * 0.28) * l]], 8, luva, 3.5);
  cap(g, [[0, -s * 8], [6, -s * 22]], 8, luva, 3.5);
  g.fillStyle = luva; g.strokeStyle = TINTA; g.lineWidth = 4.5; g.beginPath(); g.ellipse(4, 0, 15, 14, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  return W;
}
function perna(g, H, F, s, o) {
  const K = [(H[0] + F[0]) / 2 + s * 6, (H[1] + F[1]) / 2];
  cap(g, [H, K, F], 20, o.membro);
  g.fillStyle = o.tenis || "#fff"; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.ellipse(F[0] + s * 10, F[1] + 10, 32, 16, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = o.sola || "#e63946"; g.fillRect(F[0] + s * 10 - 30, F[1] + 16, 60, 6);
}

function rosto(g, cx, cy, op, o, k = 1) {
  const ex = op.expr || "neutro", [lx, ly] = op.olhar || [0, 0], pis = op.piscar, r = 21 * k, sep = 36 * k;
  const SB = { neutro: [0, 0], feliz: [-4, 0.1], susto: [-14, -0.1], medo: [-10, 0.35], raiva: [6, -0.45], mal: [3, -0.35], choro: [-8, 0.45], apaixonada: [-6, 0.12], fofoca: [-8, -0.2], conv: [-2, -0.15] }[ex] || [0, 0];
  g.strokeStyle = o.sobrancelha || TINTA; g.lineWidth = 7 * k; g.lineCap = "round";
  for (const s of [-1, 1]) { const bx = cx + s * sep, by = cy - r * 1.6 + SB[0] * k; g.beginPath(); g.moveTo(bx - s * 14 * k, by + SB[1] * 16); g.quadraticCurveTo(bx, by - 6 * k, bx + s * 14 * k, by - SB[1] * 16 + 2); g.stroke(); }
  const ab = pis ? 0 : ex === "susto" ? 1.25 : ex === "mal" || ex === "conv" ? 0.62 : ex === "raiva" ? 0.75 : 1;
  for (const s of [-1, 1]) {
    const ox = cx + s * sep, oy = cy;
    if (op.oculos) continue;
    if (ab < 0.1) { g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.moveTo(ox - r * 0.8, oy); g.quadraticCurveTo(ox, oy + 7 * k, ox + r * 0.8, oy); g.stroke(); continue; }
    g.save(); g.beginPath(); g.ellipse(ox, oy, r, r * 1.08 * ab, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); g.clip();
    g.fillStyle = o.olhos || "#5a3418"; g.beginPath(); g.arc(ox + lx * 6 * k, oy + ly * 5 * k, r * 0.6, 0, 7); g.fill();
    g.fillStyle = "#120b0b"; g.beginPath(); g.arc(ox + lx * 6 * k, oy + ly * 5 * k, r * 0.28, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(ox + lx * 6 * k - r * 0.2, oy + ly * 5 * k - r * 0.22, r * 0.14, 0, 7); g.fill();
    if (ex === "apaixonada") { g.fillStyle = "#ff2e63"; g.beginPath(); const hx = ox, hy = oy - 2; g.moveTo(hx, hy + 9 * k); g.bezierCurveTo(hx - 16 * k, hy - 4 * k, hx - 6 * k, hy - 14 * k, hx, hy - 5 * k); g.bezierCurveTo(hx + 6 * k, hy - 14 * k, hx + 16 * k, hy - 4 * k, hx, hy + 9 * k); g.fill(); }
    g.restore();
    g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.ellipse(ox, oy, r, r * 1.08 * ab, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.ellipse(ox, oy, r, r * 1.08 * ab, 0, 0.1, Math.PI - 0.1); g.stroke();
    if (o.cilios) { g.lineWidth = 4; for (const t of [0.15, 0.32, 0.5]) { const aa = Math.PI * (1.02 + (s > 0 ? 1 - t : t) * 0.96); const px = ox + Math.cos(aa) * r, py = oy + Math.sin(aa) * r * ab; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(aa) * 9, py + Math.sin(aa) * 9 - 2); g.stroke(); } }
  }
  if (op.oculos) { g.fillStyle = "#14121f"; g.strokeStyle = TINTA; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * sep, cy, r * 1.35, r * 1.0, 0, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(cx - sep + r, cy - 4); g.lineTo(cx + sep - r, cy - 4); g.stroke(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * sep - 6, cy - 6, r * 0.6, 3.5, 4.4); g.stroke(); } }
  if (ex === "choro") { g.fillStyle = "#7cc6fe"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * sep, cy + r + 14 * k, 6 * k, 12 * k, 0, 0, 7); g.fill(); } }
  g.fillStyle = "rgba(255,80,110,.28)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * (sep + 16 * k), cy + r * 1.25, 13 * k, 7 * k, 0, 0, 7); g.fill(); }
  // boca (fala abre a boca)
  const my = cy + r * 2.1, b = op.fala || 0; g.strokeStyle = TINTA; g.lineWidth = 5; g.fillStyle = "#7a1f2b";
  if (ex === "susto" || ex === "choro" || b > 0.15) { const h = Math.max(ex === "susto" ? 16 : ex === "choro" ? 10 : 0, 4 + b * 16) * k, w = (ex === "susto" ? 15 : 13 + b * 4) * k; g.beginPath(); g.ellipse(cx, my, w, h, 0, 0, 7); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = "#ff6b81"; g.beginPath(); g.ellipse(cx, my + h * 0.8, w * 0.7, h * 0.5, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(cx - w * 0.7, my - h, w * 1.4, 5 * k); g.restore(); }
  else if (ex === "feliz" || ex === "apaixonada") { g.beginPath(); g.moveTo(cx - 18 * k, my - 4); g.quadraticCurveTo(cx, my + 16 * k, cx + 18 * k, my - 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(cx - 12 * k, my - 4, 24 * k, 5 * k); }
  else if (ex === "mal" || ex === "conv") { g.beginPath(); g.moveTo(cx - 18 * k, my); g.quadraticCurveTo(cx + 2, my + 10 * k, cx + 18 * k, my - 8 * k); g.stroke(); }
  else if (ex === "raiva" || ex === "medo") { g.beginPath(); g.moveTo(cx - 14 * k, my + 4); g.quadraticCurveTo(cx, my - 6 * k, cx + 14 * k, my + 4); g.stroke(); }
  else if (ex === "fofoca") { g.beginPath(); g.ellipse(cx, my, 8 * k, 9 * k, 0, 0, 7); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - 13 * k, my - 2); g.quadraticCurveTo(cx, my + 6 * k, cx + 13 * k, my - 2); g.stroke(); }
  if (o.batom && !(b > 0.15)) { g.strokeStyle = o.batom; g.lineWidth = 3; g.stroke(); }
}

// ---- corpos ----
const CORPO = {
  morango(g, o) {
    const p = new Path2D(); p.moveTo(256, 215); p.bezierCurveTo(330, 170, 440, 200, 430, 320); p.bezierCurveTo(420, 450, 320, 560, 256, 610); p.bezierCurveTo(192, 560, 92, 450, 82, 320); p.bezierCurveTo(72, 200, 182, 170, 256, 215); p.closePath();
    g.fillStyle = o.cor; g.strokeStyle = TINTA; g.lineWidth = 6; g.fill(p); g.save(); g.clip(p);
    g.fillStyle = sombra(o.cor, 0.78); g.beginPath(); g.ellipse(360, 420, 110, 220, -0.3, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.ellipse(170, 270, 40, 22, -0.5, 0, 7); g.fill();
    g.fillStyle = "#ffe066"; for (let i = 0; i < 40; i++) { const x = 100 + (i % 8) * 44 + (Math.floor(i / 8) % 2) * 22, y = 250 + Math.floor(i / 8) * 70; if (Math.abs(x - 256) < 95 && y < 470 && y > 260) continue; g.beginPath(); g.ellipse(x, y, 5, 8, 0, 0, 7); g.fill(); }
    g.restore(); g.stroke(p);
    g.fillStyle = "#2d9a4b"; g.strokeStyle = TINTA; g.lineWidth = 5;
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5; g.beginPath(); g.moveTo(256, 205); g.quadraticCurveTo(256 + Math.cos(a - 0.3) * 70, 205 + Math.sin(a - 0.3) * 45, 256 + Math.cos(a) * 95, 205 + Math.sin(a) * 50 + 20); g.quadraticCurveTo(256 + Math.cos(a + 0.3) * 50, 215, 256, 210); g.fill(); g.stroke(); }
    cap(g, [[256, 190], [262, 150]], 12, "#2d9a4b");
    if (o.laco) { g.fillStyle = o.laco; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(330, 196); g.lineTo(330 + s * 34, 176); g.lineTo(330 + s * 34, 220); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.arc(330, 198, 10, 0, 7); g.fill(); g.stroke(); }
    return { rosto: [256, 330, 1], ombro: [[100, 370], [412, 370]], quadril: 545 };
  },
  banana(g, o) {
    const p = new Path2D(); p.moveTo(250, 110); p.bezierCurveTo(330, 150, 390, 300, 360, 460); p.bezierCurveTo(345, 545, 300, 600, 250, 625); p.bezierCurveTo(200, 600, 150, 520, 150, 420); p.bezierCurveTo(150, 280, 200, 170, 230, 112); p.closePath();
    g.fillStyle = o.cor; g.strokeStyle = TINTA; g.lineWidth = 6; g.fill(p); g.save(); g.clip(p);
    g.fillStyle = sombra(o.cor, 0.82); g.beginPath(); g.ellipse(345, 380, 50, 260, -0.12, 0, 7); g.fill();
    g.strokeStyle = sombra(o.cor, 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(240, 120); g.bezierCurveTo(300, 250, 320, 420, 260, 615); g.stroke();
    g.fillStyle = "#6b4226"; g.beginPath(); g.ellipse(250, 625, 24, 12, 0, 0, 7); g.fill(); g.restore(); g.stroke(p);
    g.fillStyle = "#6b4226"; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.moveTo(228, 116); g.lineTo(236, 70); g.lineTo(258, 70); g.lineTo(252, 116); g.closePath(); g.fill(); g.stroke();
    if (o.corrente) { g.strokeStyle = "#ffd43b"; g.lineWidth = 7; g.beginPath(); g.moveTo(170, 400); g.quadraticCurveTo(260, 470, 352, 395); g.stroke(); g.fillStyle = "#ffd43b"; g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.arc(262, 448, 14, 0, 7); g.fill(); g.stroke(); }
    return { rosto: [262, 275, 0.92], ombro: [[160, 380], [356, 380]], quadril: 560 };
  },
  uva(g, o) {
    const B = []; [[4, 230], [4, 295], [3, 360], [3, 420], [2, 480], [1, 535]].forEach(([n, y], r) => { for (let i = 0; i < n; i++) B.push([256 + (i - (n - 1) / 2) * 78 + (r % 2) * 6, y]); });
    g.strokeStyle = TINTA; g.lineWidth = 6; g.fillStyle = o.cor; for (const [x, y] of B) { g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.stroke(); }
    for (const [x, y] of B) { g.fillStyle = sombra(o.cor, 0.75); g.beginPath(); g.arc(x + 10, y + 12, 30, 0.2, 2.6); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(x - 16, y - 16, 9, 0, 7); g.fill(); }
    g.fillStyle = o.cor; g.beginPath(); g.ellipse(256, 340, 125, 95, 0, 0, 7); g.fill();
    cap(g, [[256, 186], [262, 140]], 12, "#7f5539"); g.fillStyle = "#52b788"; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.moveTo(262, 150); g.quadraticCurveTo(330, 110, 360, 150); g.quadraticCurveTo(320, 180, 262, 150); g.fill(); g.stroke();
    if (o.brinco) { g.fillStyle = "#ffd43b"; for (const s of [-1, 1]) { g.beginPath(); g.arc(256 + s * 132, 372, 11, 0, 7); g.fill(); g.stroke(); } }
    return { rosto: [256, 315, 1], ombro: [[120, 400], [392, 400]], quadril: 520 };
  },
  limao(g, o) {
    const p = new Path2D(); p.ellipse(256, 395, 158, 190, 0, 0, 7);
    g.fillStyle = o.cor; g.strokeStyle = TINTA; g.lineWidth = 6; g.fill(p); g.save(); g.clip(p);
    g.fillStyle = sombra(o.cor, 0.8); g.beginPath(); g.ellipse(360, 440, 90, 200, -0.2, 0, 7); g.fill();
    g.fillStyle = "rgba(0,0,0,.07)"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(120 + (i * 53) % 280, 230 + (i * 37) % 330, 4, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.ellipse(170, 290, 34, 18, -0.6, 0, 7); g.fill(); g.restore(); g.stroke(p);
    g.fillStyle = o.cor; g.beginPath(); g.ellipse(256, 200, 26, 16, 0, 0, 7); g.fill(); g.stroke();
    if (o.bone) { g.fillStyle = o.bone; g.beginPath(); g.arc(256, 228, 92, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(310, 228, 88, 16, 0, 0, 7); g.fill(); g.stroke(); }
    return { rosto: [256, 360, 1], ombro: [[104, 420], [408, 420]], quadril: 560 };
  },
  pitaia(g, o) {
    const p = new Path2D(); p.ellipse(256, 395, 162, 196, 0, 0, 7);
    g.strokeStyle = TINTA; g.lineWidth = 5;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, x = 256 + Math.cos(a) * 150, y = 395 + Math.sin(a) * 182; g.fillStyle = o.cor; g.beginPath(); g.moveTo(x - Math.sin(a) * 26, y + Math.cos(a) * 26); g.quadraticCurveTo(x + Math.cos(a) * 60, y + Math.sin(a) * 60 - 20, x + Math.cos(a) * 66, y + Math.sin(a) * 66); g.quadraticCurveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30 + 14, x + Math.sin(a) * 26, y - Math.cos(a) * 26); g.fill(); g.stroke(); g.fillStyle = "#80ed99"; g.beginPath(); g.arc(x + Math.cos(a) * 62, y + Math.sin(a) * 62, 9, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = o.cor; g.lineWidth = 6; g.fill(p); g.save(); g.clip(p);
    g.fillStyle = sombra(o.cor, 0.8); g.beginPath(); g.ellipse(360, 440, 90, 200, -0.2, 0, 7); g.fill();
    for (let i = 0; i < 7; i++) { const x = 150 + (i % 3) * 105 + (i > 2 ? 50 : 0), y = i < 3 ? 520 : i < 6 ? 250 : 470; g.fillStyle = o.cor; g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 20, y + 16); g.quadraticCurveTo(x, y - 30, x + 20, y + 16); g.fill(); g.stroke(); g.fillStyle = "#80ed99"; g.beginPath(); g.arc(x, y - 14, 6, 0, 7); g.fill(); }
    g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.ellipse(165, 300, 34, 18, -0.6, 0, 7); g.fill(); g.restore(); g.strokeStyle = TINTA; g.lineWidth = 6; g.stroke(p);
    return { rosto: [256, 360, 1], ombro: [[100, 420], [412, 420]], quadril: 565 };
  },
  pote(g, o, op) {
    const t = op.tampa || 0;
    const p = new Path2D(); p.moveTo(96, 236); p.lineTo(416, 236); p.lineTo(396, 590); p.quadraticCurveTo(394, 612, 370, 612); p.lineTo(142, 612); p.quadraticCurveTo(118, 612, 116, 590); p.closePath();
    g.fillStyle = "#fdfdfd"; g.strokeStyle = TINTA; g.lineWidth = 6; g.fill(p); g.save(); g.clip(p); g.fillStyle = "#e3e7ee"; g.fillRect(330, 230, 100, 400); g.restore(); g.stroke(p);
    // rótulo "SORVETE" (é feijão)
    g.fillStyle = "#ff8fab"; g.fillRect(120, 470, 272, 92); g.strokeRect(120, 470, 272, 92); g.fillStyle = "#fff"; g.font = "900 46px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SORVETE", 256, 506); g.font = "800 22px Inter, sans-serif"; g.fillStyle = "#7a1f2b"; g.fillText("CREME • 2 L", 256, 542);
    if (t > 0) { g.fillStyle = "#5c2e1a"; g.beginPath(); g.ellipse(256, 236, 158, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#3d1d10"; for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(120 + (i * 61) % 270, 230 - (i % 3) * 6, 12, 8, i, 0, 7); g.fill(); } }
    g.save(); g.translate(256, 236 - t * 90); g.rotate(-t * 0.35);
    g.fillStyle = "#4895ef"; g.beginPath(); g.moveTo(-170, 0); g.lineTo(170, 0); g.lineTo(164, -44); g.lineTo(-164, -44); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#3a7bd5"; g.fillRect(-164, -14, 328, 10);
    g.restore();
    return { rosto: [256, 340, 1], ombro: [[112, 380], [400, 380]], quadril: 590 };
  },
};

function desenha(g, o, op) {
  const pula = op.pula || 0, fase = op.fase || 0, passo = op.passo || 0, bob = Math.abs(Math.sin(fase)) * 10 * passo;
  g.save(); g.translate(256, 760); g.rotate(op.inclina || 0); g.translate(-256, -760 - pula * 120);
  g.save(); g.translate(0, -bob);
  // pernas: desenhadas antes (o corpo tampa o quadril)
  const quad = { morango: 545, banana: 560, uva: 520, limao: 560, pitaia: 565, pote: 590 }[o.tipo];
  for (const s of [-1, 1]) { const lev = passo * Math.max(0, Math.sin(fase + (s > 0 ? Math.PI : 0))) * 34; perna(g, [256 + s * 48, quad], [256 + s * 56, 724 - lev + bob], s, o); }
  const info = CORPO[o.tipo](g, o, op);
  const [rx, ry, rk] = info.rosto; rosto(g, rx, ry, op, o, rk);
  const be = ang(op.bracos?.e), bd = ang(op.bracos?.d), maos = {};
  for (const s of [-1, 1]) { const a = (s < 0 ? be : bd).slice(); if (op.balanco) a[0] += Math.sin(fase + (s < 0 ? 0 : Math.PI)) * 0.3 * passo; if (op.aceno && s > 0) a[1] += Math.sin(op.aceno) * 0.45; maos[s] = braco(g, info.ombro[s < 0 ? 0 : 1], a, s, o.membro, o.luva || "#ffffff"); }
  // adereços na mão direita
  if (op.mic) { const [hx, hy] = maos[1]; g.save(); g.translate(hx, hy - 8); g.rotate(-0.35); g.fillStyle = "#2b2d42"; g.strokeStyle = TINTA; g.lineWidth = 4; g.fillRect(-7, -10, 14, 60); g.strokeRect(-7, -10, 14, 60); g.fillStyle = "#adb5bd"; g.beginPath(); g.arc(0, -22, 18, 0, 7); g.fill(); g.stroke(); g.restore(); }
  if (op.celular) { const [hx, hy] = maos[1]; g.save(); g.translate(hx, hy - 20); g.rotate(-0.2); g.fillStyle = "#212529"; g.strokeStyle = TINTA; g.lineWidth = 4; g.fillRect(-18, -34, 36, 64); g.strokeRect(-18, -34, 36, 64); g.fillStyle = "#4cc9f0"; g.fillRect(-13, -28, 26, 50); g.restore(); }
  g.restore(); g.restore();
}

export function fruta(fx, o, x, z, op = {}, ex = {}) {
  const sc = ex.scale ?? 1, y = ex.y ?? 0;
  const key = "fru|" + o.id + JSON.stringify(op, (_k, v) => (typeof v === "number" ? q(v) : v));
  fx.push({ key, cw: 512, ch: 768, x, y: y + 0.675 * sc, z, w: 0.9 * sc * (ex.espelho ? -1 : 1), h: 1.35 * sc, draw: (p) => { p.g.clearRect(0, 0, 512, 768); desenha(p.g, o, op); if (op.silhueta) { p.g.save(); p.g.globalCompositeOperation = "source-atop"; p.g.fillStyle = "rgba(12,8,22,0.96)"; p.g.fillRect(0, 0, 512, 768); p.g.restore(); } } });
  if (!ex.semSombra) fx.push({ key: "fruSombra", kind: "soft", cw: 128, ch: 128, x, y: y + 0.02, z, w: 0.6 * sc, h: 0.3 * sc, flat: true, draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(20,15,35,.4)"); gr.addColorStop(1, "rgba(20,15,35,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } });
}

// elenco
export const MORANGELA = { id: "morangela", tipo: "morango", cor: "#ef233c", membro: "#2d9a4b", olhos: "#3a2418", cilios: true, batom: "#9d0208", laco: "#ff8fab", tenis: "#ffffff", sola: "#ff8fab" };
export const BANANILDO = { id: "bananildo", tipo: "banana", cor: "#ffd43b", membro: "#c99a2e", olhos: "#2b1b14", corrente: true, tenis: "#212529", sola: "#ffd43b", sobrancelha: "#6b4226" };
export const UVANESSA = { id: "uvanessa", tipo: "uva", cor: "#8e44ad", membro: "#5a2d82", olhos: "#2b1b14", cilios: true, brinco: true, tenis: "#ff70a6", sola: "#ffffff" };
export const LIMONEL = { id: "limonel", tipo: "limao", cor: "#80c342", membro: "#4f7a28", olhos: "#2b1b14", bone: "#264653", tenis: "#ffffff", sola: "#264653", sobrancelha: "#1b3a12" };
export const PITAIA = { id: "pitaia", tipo: "pitaia", cor: "#ff2d95", membro: "#c2185b", olhos: "#2b1b14", cilios: true, batom: "#7b0034", tenis: "#80ed99", sola: "#ffffff" };
export const DONAPOTE = { id: "donapote", tipo: "pote", cor: "#ffffff", membro: "#9aa5b1", olhos: "#2b1b14", cilios: true, tenis: "#4895ef", sola: "#ffffff" };
