// Pessoa com proporções normais (corpo humano, mãos com 5 dedos, cabelo volumoso cacheado e arredondado,
// olhos e boca normais), desenhada num cartão 512×1024 (= 1 m × 2 m). Vista de frente ou de costas.
// pessoa(fx, o, x, z, opts, ex) — o = visual; opts = { vista, expr, olhar:[x,y], piscar, bracos:{e,d}, agacha, passo, fase, boca, escova, inclina }
const TINTA = "#241726";
const q = (v, s = 20) => Math.round(v * s) / s;
// ângulos dos braços: [ombro, antebraço] (0 = para baixo; + = para fora/cima), por lado
export const POSE = {
  baixo: [0.12, 0.06], cintura: [0.55, -0.9], escova: [0.38, -2.78], alto: [2.75, 2.95], aponta: [1.45, 1.5], vidro: [2.15, 2.75], tchau: [2.05, 2.85],
  rosto: [0.5, -2.55], cabeca: [2.7, -1.9], frente: [0.9, 1.6], abre: [0.75, 0.9],
};
const ang = (p) => (typeof p === "string" ? POSE[p] : p) || POSE.baixo;

function capsula(g, pts, w, cor, contorno = 5) {
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = TINTA; g.lineWidth = w + contorno * 2; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke();
  g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke();
}
const sombra = (c, k = 0.82) => { const n = parseInt(c.slice(1), 16); return `rgb(${((n >> 16) & 255) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`; };

function mao(g, W, d, s, pele, aberta = 1) {
  const [dx, dy] = d, px = W[0] + dx * 20, py = W[1] + dy * 20, a = Math.atan2(dy, dx);
  g.save(); g.translate(px, py); g.rotate(a);
  // dedos (4) + polegar, saindo da palma
  const dedo = (ax, len, ox, oy) => { const ex = ox + Math.cos(ax) * len, ey = oy + Math.sin(ax) * len; capsula(g, [[ox, oy], [ex, ey]], 9, pele, 3.5); };
  const abr = 0.12 + 0.22 * aberta;
  [-1.5, -0.5, 0.5, 1.5].forEach((i, j) => dedo(i * abr, [21, 25, 24, 19][j] * (0.75 + 0.25 * aberta), 14, i * 6));
  dedo(-s * (1.0 + 0.4 * aberta), 18, 2, -s * 12);
  g.fillStyle = pele; g.strokeStyle = TINTA; g.lineWidth = 4.5; g.beginPath(); g.ellipse(4, 0, 19, 17, 0, 0, 7); g.fill(); g.stroke();
  g.restore();
}

function braco(g, S, a1, af, s, o, tras) {
  const L1 = 128, L2 = 112, E = [S[0] + s * Math.sin(a1) * L1, S[1] + Math.cos(a1) * L1], d = [s * Math.sin(af), Math.cos(af)], Wr = [E[0] + d[0] * L2, E[1] + d[1] * L2];
  const manga = [S[0] + (E[0] - S[0]) * 0.55, S[1] + (E[1] - S[1]) * 0.55];
  capsula(g, [S, E, Wr], 38, o.pele);
  g.strokeStyle = sombra(o.pele, 0.85); g.lineWidth = 9; g.beginPath(); g.moveTo(E[0] - s * 8, E[1]); g.lineTo(Wr[0] - s * 8, Wr[1]); g.stroke();
  if (o.mangaLonga) { const pu = [E[0] + d[0] * L2 * 0.88, E[1] + d[1] * L2 * 0.88]; capsula(g, [S, E, pu], 46, o.camisa); } else capsula(g, [S, manga], 46, o.camisa);
  mao(g, Wr, d, s, o.pele, o.maoAberta ?? 1);
  return Wr;
}

function perna(g, Hp, F, s, o, Lc = 200, Ls = 196) {
  const dx = F[0] - Hp[0], dy = F[1] - Hp[1], D = Math.min(Math.hypot(dx, dy), Lc + Ls - 1);
  const a = Math.acos((Lc * Lc + D * D - Ls * Ls) / (2 * Lc * D)), b = Math.atan2(dy, dx) - s * a; // joelho para fora
  const K = [Hp[0] + Math.cos(b) * Lc, Hp[1] + Math.sin(b) * Lc];
  capsula(g, [Hp, K, F], 56, o.calca);
  g.strokeStyle = sombra(o.calca, 0.8); g.lineWidth = 10; g.beginPath(); g.moveTo(K[0] + s * 12, K[1]); g.lineTo(F[0] + s * 10, F[1] - 10); g.stroke();
  // tênis
  g.fillStyle = o.tenis; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.ellipse(F[0] + s * 8, F[1] + 14, 34, 17, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = o.sola || "#ffffff"; g.fillRect(F[0] + s * 8 - 30, F[1] + 20, 60, 6);
}

function cabeloLiso(g, cx, cy, o, costas) {
  // cabelo liso bagunçado: massa com pontas irregulares (estilo anime)
  const c1 = o.cabelo, c2 = sombra(o.cabelo, 0.6), my = cy - 26;
  g.fillStyle = c1; g.strokeStyle = TINTA; g.lineWidth = 5; g.lineJoin = "round";
  const P = [[-86, 10], [-96, -30], [-80, -40], [-92, -70], [-62, -78], [-70, -108], [-30, -96], [-18, -126], [12, -100], [36, -124], [48, -94], [82, -104], [76, -72], [100, -60], [86, -30], [96, 6], [74, 30], [-70, 30]];
  g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, cx + x, my + y)); if (costas) { g.lineTo(cx + 74, cy + 60); g.lineTo(cx - 74, cy + 60); } g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = c2; g.lineWidth = 4; for (const [x0, y0, x1, y1] of [[-50, -70, -30, -20], [-10, -90, 0, -40], [30, -90, 20, -40], [60, -70, 46, -20]]) { g.beginPath(); g.moveTo(cx + x0, my + y0); g.quadraticCurveTo(cx + (x0 + x1) / 2 + 8, my + (y0 + y1) / 2, cx + x1, my + y1); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 7; g.beginPath(); g.arc(cx - 20, my - 50, 50, 3.7, 4.7); g.stroke();
}
function franjaLisa(g, cx, headCy, o) {
  // mechas caindo sobre a testa
  const c1 = o.cabelo; g.fillStyle = c1; g.strokeStyle = TINTA; g.lineWidth = 5; g.lineJoin = "round";
  g.beginPath(); g.moveTo(cx - 56, headCy - 30); g.lineTo(cx - 44, headCy - 4); g.lineTo(cx - 30, headCy - 30); g.lineTo(cx - 14, headCy + 4); g.lineTo(cx - 2, headCy - 28); g.lineTo(cx + 18, headCy + 8); g.lineTo(cx + 22, headCy - 28); g.lineTo(cx + 40, headCy - 2); g.lineTo(cx + 44, headCy - 32); g.lineTo(cx + 58, headCy - 16); g.lineTo(cx + 54, headCy - 62); g.lineTo(cx - 54, headCy - 62); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = c1; g.beginPath(); g.ellipse(cx, headCy - 60, 54, 20, 0, 0, 7); g.fill();
}
function cabeloMassa(g, cx, cy, o, costas) {
  if (o.estilo === "liso") return cabeloLiso(g, cx, cy, o, costas);
  const c1 = o.cabelo, c2 = sombra(o.cabelo, 0.72), R = o.volume ?? 1;
  const rx = 84 * R, ry = 72 * R, my = cy - 30;
  g.fillStyle = c1; g.strokeStyle = TINTA; g.lineWidth = 5;
  g.beginPath(); g.ellipse(cx, my, rx, ry, 0, 0, 7); if (costas) g.ellipse(cx, cy + 10, rx * 0.86, ry * 0.95, 0, 0, 7); g.fill(); g.stroke();
  // cachos arredondados no contorno
  const n = 18; for (let i = 0; i < n; i++) { const t = Math.PI * (costas ? 2 : 1.25) * (i / (n - 1)) - (costas ? 0 : Math.PI * 1.125); const x = cx + Math.cos(t) * rx * 0.96, y = my + Math.sin(t) * ry * 0.96; if (!costas && y > cy + 25) continue;
    g.fillStyle = c1; g.beginPath(); g.arc(x, y, 24 * R, 0, 7); g.fill(); g.stroke(); g.strokeStyle = c2; g.lineWidth = 4; g.beginPath(); g.arc(x - 3, y + 2, 11 * R, 0.6, 4.6); g.stroke(); g.strokeStyle = TINTA; g.lineWidth = 5; }
  g.fillStyle = c1; g.beginPath(); g.ellipse(cx, my, rx * 0.9, ry * 0.88, 0, 0, 7); g.fill();
  g.strokeStyle = c2; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const x = cx - rx * 0.6 + (i % 3) * rx * 0.6, y = my - ry * 0.45 + Math.floor(i / 3) * ry * 0.42; g.beginPath(); g.arc(x, y, 12 * R, 0.4 + i, 3.9 + i); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 7; g.beginPath(); g.arc(cx - rx * 0.25, my - ry * 0.3, rx * 0.45, 3.6, 4.6); g.stroke();
}

function rosto(g, cx, cy, op, o) {
  const ex = op.expr || "neutro", [lx, ly] = op.olhar || [0, 0], pis = op.piscar;
  // sobrancelhas
  const SB = { neutro: [0, 0], sorriso: [-2, 0.05], susto: [-10, -0.1], medo: [-8, 0.32], sono: [3, 0], mal: [2, -0.35], grito: [-12, 0.3], foco: [4, -0.2], feliz: [-4, 0.08] }[ex] || [0, 0];
  g.strokeStyle = sombra(o.cabelo, 0.7); g.lineWidth = 7; g.lineCap = "round";
  for (const s of [-1, 1]) { const bx = cx + s * 21, by = cy - 19 + SB[0]; g.beginPath(); g.moveTo(bx - s * 11, by + s * 0 + SB[1] * 14); g.quadraticCurveTo(bx, by - 5, bx + s * 11, by - SB[1] * 14 + 2); g.stroke(); }
  // olhos normais: branco, íris, pupila, brilho, pálpebra
  const abertura = pis ? 0 : ex === "sono" ? 0.45 : ex === "susto" || ex === "grito" ? 1.25 : ex === "mal" ? 0.7 : 1;
  for (const s of [-1, 1]) {
    const ox = cx + s * 20, oy = cy;
    if (abertura < 0.1) { g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.moveTo(ox - 12, oy); g.quadraticCurveTo(ox, oy + 5, ox + 12, oy); g.stroke(); continue; }
    g.save(); g.beginPath(); g.ellipse(ox, oy, 14, 11 * abertura, 0, 0, 7); g.fillStyle = "#ffffff"; g.fill(); g.clip();
    g.fillStyle = o.olhos || "#5a3418"; g.beginPath(); g.arc(ox + lx * 4, oy + ly * 3, 8.5, 0, 7); g.fill(); g.fillStyle = "#120b0b"; g.beginPath(); g.arc(ox + lx * 4, oy + ly * 3, 3.8, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(ox + lx * 4 - 2.5, oy + ly * 3 - 2.5, 2.2, 0, 7); g.fill(); g.restore();
    g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.ellipse(ox, oy, 14, 11 * abertura, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.ellipse(ox, oy, 14, 11 * abertura, 0, 0.15, Math.PI - 0.15); g.stroke();
  }
  // nariz
  g.strokeStyle = sombra(o.pele, 0.7); g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 2, cy + 6); g.quadraticCurveTo(cx + 6, cy + 18, cx - 5, cy + 20); g.stroke();
  // bochechas
  g.fillStyle = "rgba(230,90,90,.18)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 27, cy + 16, 9, 5, 0, 0, 7); g.fill(); }
  // boca
  const my = cy + 34, b = op.boca ?? 0; g.strokeStyle = TINTA; g.lineWidth = 4.5; g.fillStyle = "#7a1f2b";
  if (ex === "susto" || ex === "grito" || b > 0.3) { const h = ex === "grito" ? 15 : ex === "susto" ? 10 : 4 + b * 9; g.beginPath(); g.ellipse(cx, my + 1, ex === "grito" ? 13 : 9, h, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(cx - 7, my - h + 2, 14, 4); }
  else if (ex === "sorriso" || ex === "feliz") { g.beginPath(); g.moveTo(cx - 14, my - 3); g.quadraticCurveTo(cx, my + 12, cx + 14, my - 3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(cx - 9, my - 3, 18, 4); }
  else if (ex === "mal") { g.beginPath(); g.moveTo(cx - 15, my - 1); g.quadraticCurveTo(cx + 2, my + 9, cx + 16, my - 7); g.stroke(); }
  else if (ex === "medo") { g.beginPath(); g.moveTo(cx - 12, my + 3); for (let i = 0; i <= 6; i++) g.lineTo(cx - 12 + i * 4, my + (i % 2 ? -1 : 3)); g.stroke(); }
  else if (ex === "foco" || ex === "sono") { g.beginPath(); g.moveTo(cx - 8, my); g.lineTo(cx + 8, my); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - 10, my - 1); g.quadraticCurveTo(cx, my + 4, cx + 10, my - 1); g.stroke(); }
}

function desenha(g, o, op) {
  const costas = op.vista === "costas", ag = op.agacha || 0, fase = op.fase || 0, passo = op.passo || 0;
  const bob = Math.abs(Math.sin(fase)) * 8 * passo, desce = ag * 170 - bob;
  const cx = 256, hipY = 590 + desce, ombroY = 340 + desce, headCy = 246 + desce, inc = op.inclina || 0;
  g.save(); g.translate(256, 1000); g.rotate(inc); g.translate(-256, -1000);
  // pernas (IK com pés no chão; caminhada levanta um pé de cada vez)
  for (const s of [-1, 1]) { const lev = passo * Math.max(0, Math.sin(fase + (s > 0 ? Math.PI : 0))) * 45; perna(g, [cx + s * 42, hipY], [cx + s * (48 + ag * 40), 985 - lev], s, o); }
  // braço de trás (vista de costas desenha braços depois do tronco)
  const be = ang(op.bracos?.e), bd = ang(op.bracos?.d);
  const SH = (s) => [cx + s * 92, ombroY + 8];
  // pescoço e tronco
  capsula(g, [[cx, headCy + 50], [cx, ombroY + 10]], 40, o.pele);
  g.fillStyle = o.camisa; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath();
  g.moveTo(cx - 98, ombroY + 20); g.quadraticCurveTo(cx - 100, ombroY - 2, cx - 70, ombroY - 6); g.lineTo(cx + 70, ombroY - 6); g.quadraticCurveTo(cx + 100, ombroY - 2, cx + 98, ombroY + 20);
  g.lineTo(cx + 80, hipY - 40); g.lineTo(cx + 86, hipY + 20); g.lineTo(cx - 86, hipY + 20); g.lineTo(cx - 80, hipY - 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = sombra(o.camisa, 0.85); g.beginPath(); g.moveTo(cx + 40, ombroY); g.lineTo(cx + 96, ombroY + 22); g.lineTo(cx + 80, hipY - 40); g.lineTo(cx + 84, hipY + 18); g.lineTo(cx + 50, hipY + 18); g.closePath(); g.fill();
  if (!costas) { g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 26, ombroY - 5); g.quadraticCurveTo(cx, ombroY + 22, cx + 26, ombroY - 5); g.stroke(); if (o.estampa) { g.fillStyle = o.estampa; g.beginPath(); g.arc(cx, ombroY + 95, 28, 0, 7); g.fill(); g.stroke(); } }
  // jaqueta aberta: camiseta por baixo + lapelas + zíper
  if (o.miolo && !costas) { g.fillStyle = o.miolo; g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 34, ombroY - 4); g.lineTo(cx + 34, ombroY - 4); g.lineTo(cx + 40, hipY + 18); g.lineTo(cx - 40, hipY + 18); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.camisa; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx + s2 * 34, ombroY - 6); g.lineTo(cx + s2 * 66, ombroY - 6); g.lineTo(cx + s2 * 44, ombroY + 70); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = "#8d99ae"; g.lineWidth = 3; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx + s2 * 38, ombroY + 70); g.lineTo(cx + s2 * 42, hipY + 16); g.stroke(); } }
  // cós da calça
  g.fillStyle = o.calca; g.fillRect(cx - 86, hipY + 4, 172, 22); g.strokeStyle = TINTA; g.lineWidth = 4; g.strokeRect(cx - 86, hipY + 4, 172, 22);
  const maos = {};
  for (const s of [-1, 1]) { const a = s < 0 ? be : bd; maos[s] = braco(g, SH(s), a[0] + (op.balanco ? Math.sin(fase + (s < 0 ? 0 : Math.PI)) * 0.18 * passo : 0), a[1] + (op.aceno && s > 0 ? Math.sin(op.aceno) * 0.4 : 0), s, o); }
  // escova de dentes na mão direita
  if (op.escova && !costas) { const [hx, hy] = maos[1]; g.save(); g.translate(hx - 6, hy - 12); g.rotate(-0.9); g.fillStyle = "#4cc9f0"; g.strokeStyle = TINTA; g.lineWidth = 4; g.fillRect(-4, -60, 10, 70); g.strokeRect(-4, -60, 10, 70); g.fillStyle = "#fff"; g.fillRect(-6, -66, 14, 14); g.strokeRect(-6, -66, 14, 14); g.restore(); }
  // cabeça (um pouco maior, estilizada)
  g.save(); g.translate(cx, headCy + 40); g.scale(1.18, 1.18); g.translate(-cx, -headCy - 40);
  if (costas) { cabeloMassa(g, cx, headCy, o, true); }
  else {
    cabeloMassa(g, cx, headCy, o, false);
    for (const s of [-1, 1]) { g.fillStyle = o.pele; g.strokeStyle = TINTA; g.lineWidth = 5; g.beginPath(); g.ellipse(cx + s * 50, headCy + 6, 10, 15, 0, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = o.pele; g.beginPath(); g.moveTo(cx - 50, headCy - 18); g.quadraticCurveTo(cx - 52, headCy + 44, cx, headCy + 62); g.quadraticCurveTo(cx + 52, headCy + 44, cx + 50, headCy - 18); g.quadraticCurveTo(cx, headCy - 70, cx - 50, headCy - 18); g.fill(); g.stroke();
    g.fillStyle = sombra(o.pele, 0.9); g.beginPath(); g.moveTo(cx + 30, headCy + 40); g.quadraticCurveTo(cx + 50, headCy + 30, cx + 50, headCy - 10); g.quadraticCurveTo(cx + 44, headCy + 46, cx + 4, headCy + 60); g.fill();
    rosto(g, cx, headCy + 4, op, o);
    // franja de cachos sobre a testa
    if (o.estilo === "liso") franjaLisa(g, cx, headCy, o); else {
    const c1 = o.cabelo, c2 = sombra(o.cabelo, 0.72), R = o.volume ?? 1; g.lineWidth = 5;
    for (let i = 0; i < 6; i++) { const x = cx - 46 + i * 18.5, y = headCy - 44 + Math.abs(i - 2.5) * 5; g.fillStyle = c1; g.strokeStyle = TINTA; g.beginPath(); g.arc(x, y, 15 * R, 0, 7); g.fill(); g.stroke(); g.strokeStyle = c2; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y + 2, 7, 0.5, 4.4); g.stroke(); g.lineWidth = 5; }
    g.fillStyle = c1; g.beginPath(); g.ellipse(cx, headCy - 62, 52, 22, 0, 0, 7); g.fill(); }
  }
  g.restore();
  g.restore();
}

/** empurra o cartão da pessoa (e a sombra no chão) para fx */
export function pessoa(fx, o, x, z, op = {}, ex = {}) {
  const sc = ex.scale ?? 1, y = ex.y ?? 0, key = "pes|" + (o.id || "") + JSON.stringify(op, (_k, v) => (typeof v === "number" ? q(v) : v)) + (ex.espelho ? "|m" : "");
  fx.push({ key, cw: 512, ch: 1024, x, y: y + 1.0 * sc, z, w: 1.0 * sc * (ex.espelho ? -1 : 1), h: 2.0 * sc, draw: (p) => { p.g.clearRect(0, 0, 512, 1024); desenha(p.g, o, op); } });
  if (!ex.semSombra) fx.push({ key: "pesSombra", kind: "soft", cw: 128, ch: 128, x, y: 0.02 + (ex.chao ?? 0), z, w: 0.62 * sc, h: 0.32 * sc, flat: true, draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(20,15,35,.45)"); gr.addColorStop(1, "rgba(20,15,35,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } });
}

// visual do protagonista: cabelo cacheado grande, camiseta laranja, jeans, tênis branco
export const LEO = { id: "leo", pele: "#c68a5e", cabelo: "#2b1b14", olhos: "#4a2c1a", camisa: "#ff7b54", calca: "#3d5a80", tenis: "#f8f9fa", volume: 1.08 };
export const PIJAMA = { ...LEO, id: "leoP", camisa: "#8ecae6", calca: "#5390d9", tenis: "#e9ecef", estampa: "#ffd166" };
export const COLEGA = (i) => ({ id: "col" + i, pele: ["#f1c27d", "#8d5524", "#e0ac69", "#ffdbac"][i % 4], cabelo: ["#e9c46a", "#1b1b1b", "#7f4f24", "#a8442a"][i % 4], olhos: ["#3a86ff", "#2b1b14", "#4f772d", "#5a3418"][i % 4], camisa: ["#06d6a0", "#ef476f", "#ffd166", "#118ab2"][i % 4], calca: ["#2b2d42", "#3d5a80", "#495057", "#6d597a"][i % 4], tenis: "#ffffff", volume: [0.85, 0.95, 0.8, 0.9][i % 4] });
