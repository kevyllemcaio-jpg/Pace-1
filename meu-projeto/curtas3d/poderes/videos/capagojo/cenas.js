// "E se você encontrasse alguém com os poderes do Gojo?" — personagem ORIGINAL (Ravi): pele normal, braços e pernas de verdade, olhos azuis
import { ator, pis, desliza, quadro, camadas, sm, pr, eo, ei, lerp, kick, shake, explosao, fumaca, estrelas, chuva, placa, rabisco, POVO, ESCOLA, QUADRA, FERRO, MIRANTE, MUNDO_ALVO, CORREDOR, TEMPLO, TOQUIO } from "../../web/livre.js";
const RAVI = { iris: "#2b8cff", irisGlow: 1, jacket: "#1d2747", pants: "#161c33", boots: "#0e0e16", skin: "#e2a97e", hat: "spiky", hair: "#17161f", limbs: "normal" };
const VALENTAO = { ...POVO(9), jacket: "#b23a48", pants: "#3b3f52", build: "stout", limbs: "normal", skin: "#c98b62", hat: "hair", hair: "#2a1b12" };
const [EX, , EZ] = ESCOLA, TZ = EZ + 1.9; // sala de aula
const [QX, , QZ] = TEMPLO, [FX, , FZ] = TOQUIO, [MX, , MZ] = MIRANTE; // quadra da escola, ferro-velho, mirante
const SR = 0.95; // escala do Ravi
const glow = (key, rgb, a = 1) => (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 124); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.25, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const AZ = "90,170,255", VM = "255,60,70", RX = "175,90,255";
// olhos azuis brilhando
const olhos = () => {};
const olhosVelho = (fx, x, z, s = SR, k = 1) => k > 0.02 && [-1, 1].forEach((d) => fx.push({ key: "olho", kind: "glow", cw: 256, ch: 256, x: x + d * 0.085 * s, y: 1.41 * s, z: z + 0.25, w: 0.17 * s * k, h: 0.17 * s * k, draw: glow("o", AZ) }));
// esfera de energia
const orbe = (fx, x, y, z, rgb, w, f, nome) => { fx.push({ key: "orbe" + nome, kind: "glow", cw: 256, ch: 256, x, y, z, w: w * (1 + Math.sin(f * 0.6) * 0.08), h: w * (1 + Math.sin(f * 0.6) * 0.08), draw: glow(nome, rgb) }); fx.push({ key: "anel" + nome, kind: "glow", cw: 256, ch: 256, x, y, z, w: w * 1.6, h: w * 1.6, rot: f * 0.15, draw: (p) => { const g = p.g; g.strokeStyle = `rgba(${rgb},.85)`; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(128, 128, 110 - i * 18, 40 + i * 14, i, 0, 6.3); g.stroke(); } } }); };
// barreira invisível: ondas onde algo para
const barreira = (fx, x, y, z, t, w = 0.9) => t > 0 && t < 1 && fx.push({ key: "onda" + Math.round(t * 8), kind: "glow", cw: 256, ch: 256, x, y, z, w: w * (0.5 + t), h: w * (0.5 + t), draw: (p) => { const g = p.g; for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(150,210,255,${(1 - t) * (0.9 - i * 0.25)})`; g.lineWidth = 8 - i * 2; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, r = 110 - i * 28; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.stroke(); } } });
const pelota = (fx, x, y, z, f, w = 0.34) => fx.push({ key: "bola", cw: 128, ch: 128, x, y, z, w, h: w, rot: f * 0.3, draw: (p) => { p.ell(64, 64, 54, 54, "#ffffff", 7); p.poly([[64, 44], [83, 58], [76, 80], [52, 80], [45, 58]], "#241726", 0); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; p.stroke([[64 + Math.cos(a) * 24, 64 + Math.sin(a) * 24], [64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50]], 5); } } });
const mochila = (fx, x, y, z, r = 0) => fx.push({ key: "mochila", cw: 128, ch: 160, x, y, z, w: 0.5, h: 0.62, rot: r, draw: (p) => { p.poly([[22, 40], [106, 40], [112, 150], [16, 150]], "#f4a261", 7); p.poly([[34, 90], [94, 90], [94, 130], [34, 130]], "#e76f51", 5); p.arc(64, 40, 26, 26, 180, 360, 8); } });
const lata = (fx, x, y, z, i, r = 0) => fx.push({ key: "lata" + (i % 3), cw: 64, ch: 96, x, y, z, w: 0.3, h: 0.45, rot: r, draw: (p) => { p.poly([[12, 10], [52, 10], [52, 88], [12, 88]], ["#e63946", "#2E86F0", "#52b788"][i % 3], 5); p.poly([[12, 40], [52, 40], [52, 58], [12, 58]], "#ffffff", 0); } });
const caminhao = (fx, x, y, z, r = 0, w = 4.2) => fx.push({ key: "caminhao", cw: 512, ch: 288, x, y, z, w, h: w * 0.5625, rot: r, draw: (p) => { p.poly([[20, 60], [330, 60], [330, 230], [20, 230]], "#52796f", 10); p.poly([[330, 110], [430, 110], [490, 170], [490, 230], [330, 230]], "#FFD21F", 10); p.poly([[350, 125], [420, 125], [465, 170], [350, 170]], "#bfe6ff", 7); for (const cx of [100, 250, 420]) { p.ell(cx, 236, 38, 38, "#241726", 0); p.ell(cx, 236, 15, 15, "#c0c7d1", 5); } } });
const tela = (rgba) => (g) => { g.fillStyle = rgba; g.fillRect(0, 0, 1080, 1920); };
const turma = (f, cx, cz, expr, pose, n = 5) => Array.from({ length: n }, (_, i) => ator(POVO(i * 3 + 2), cx - 2.4 + i * 1.2, cz - 1.4 - (i % 2) * 0.8, { expr: typeof expr === "function" ? expr(i) : expr, pose: typeof pose === "function" ? pose(i) : pose, blink: pis(f, i + 3), look: i < n / 2 ? 0.6 : -0.6 }, { scale: 0.8, seed: i + 2 }));
const ravi = (x, z, opts = {}, ex = {}) => { const { olhoAzul = 1, ...o } = opts; const e = o.expr === "smile_closed" ? "neutral" : o.expr === "grin" ? "stern" : o.expr; return ator(olhoAzul ? RAVI : { ...RAVI, iris: null }, x, z, { expr: "neutral", blink: 0, ...o, ...(e ? { expr: e } : {}) }, { scale: SR, seed: 21, ...ex }); };

function abreVelho(c) {
  const { f } = c, fx = [], pts = [], x = QX, z = (QZ - 2) + 4, ac = c.a + 12, k = sm(pr(f, ac + 8, ac + 34));
  pelota(fx, x + 0.3, 1.45 * SR, z + 0.6, 0); if (f >= ac + 20) barreira(fx, x + 0.3, 1.45 * SR, z + 0.55, ((f - ac - 20) % 30) / 30, 0.8);
  if (f >= ac && f < ac + 14) fx.push({ key: "acende" + Math.floor((f - ac) / 2), kind: "glow", cw: 256, ch: 256, x, y: 1.41 * SR, z: z + 0.3, w: 0.2 + (f - ac) * 0.05, h: 0.12 + (f - ac) * 0.015, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 2, 128, 128, 124); gr.addColorStop(0, `rgba(220,240,255,${1 - (f - ac) / 14})`); gr.addColorStop(0.3, `rgba(80,160,255,${0.7 * (1 - (f - ac) / 14)})`); gr.addColorStop(1, "rgba(40,120,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  const gente = [ravi(x, z, { expr: f >= ac ? "smile" : "neutral", olhoAzul: f >= ac ? 1 : 0, look: 0 }), ator(c.H, x + 1.3, z + 0.6, { expr: "shock", blink: 0, look: -1 }, { scale: 0.85, seed: 3 })];
  const perto = { pos: [x + 0.02, 1.41 * SR, z + 1.05 + 0.25 * Math.max(0, 1 - f / 24)], look: [x, 1.41 * SR, z], fov: 30 }, longe = { pos: [x + 0.4, 1.5, z + 3.6], look: [x + 0.35, 1.32, z], fov: 42 };
  const cam = desliza(c, perto, longe, k);
  return quadro({ dim: 0.25, cam: kick(cam, f, ac, 0.6), foco: [x, 1.4, z], gente, fx, pts, flash: f >= ac && f < ac + 3 ? [0.4, 0.22, 0.08][f - ac] : 0 });
}
export function chega(c) {
  const { f } = c, az = c.em("azul", c.a + 40), fx = [], pts = [], x = QX + 0.1, z = lerp(QZ + 13, QZ + 6, sm(pr(f, c.a, az - 4)));
  const alunos = [0, 1, 2, 3].map((i) => { const s = i % 2 ? 1 : -1, zz = QZ + 4.5 - Math.floor(i / 2) * 2.2; return ator(POVO(i * 7 + 3), QX + s * 1.7, zz, { expr: f >= az ? "shock" : "neutral", pose: f >= az && i % 3 === 0 ? "cheeks" : undefined, blink: pis(f, i + 2), look: -s }, { scale: 0.8, seed: i + 40 }); });
  const gente = [ravi(x, z, { mode: f < az - 4 ? "stroll" : "stand", phase: f * 0.22, olhoAzul: f >= az ? 1 : 0, expr: f >= az ? "smile" : "neutral" }), ator(c.H, QX - 1.3, QZ + 2.6, { expr: f >= az ? "shock" : "neutral", blink: pis(f, 1), look: 1 }, { scale: 0.82, seed: 3 }), ...alunos];
  if (f >= az && f < az + 14) fx.push({ key: "acende" + Math.floor((f - az) / 2), kind: "glow", cw: 256, ch: 256, x, y: 1.41 * SR, z: z - 0.3, w: 0.2 + (f - az) * 0.06, h: 0.12 + (f - az) * 0.02, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 2, 128, 128, 124); gr.addColorStop(0, `rgba(220,240,255,${1 - (f - az) / 14})`); gr.addColorStop(0.3, `rgba(80,160,255,${0.7 * (1 - (f - az) / 14)})`); gr.addColorStop(1, "rgba(40,120,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  const cam = f < az ? desliza(c, { pos: [QX + 0.3, 1.2, QZ - 3], look: [QX, 2.6, QZ + 10], fov: 60 }, { pos: [QX + 0.3, 1.3, QZ - 1.5], look: [QX, 2.2, QZ + 9], fov: 56 }, pr(f, c.a, az))
    : desliza(c, { pos: [x, 1.45, z - 2.2], look: [x, 1.4, z], fov: 34 }, { pos: [x, 1.45, z - 1.6], look: [x, 1.42, z], fov: 30 }, pr(f, az, c.b));
  return quadro({ flash: f >= az && f < az + 3 ? [0.35, 0.2, 0.08][f - az] : 0, cam: kick(cam, f, az, 0.8), foco: [x, 1.4, z], gente, fx, pts });
}
export function bola(c) {
  const { f } = c, ch = c.em("chuta", c.a + 25), pa = c.em("para", ch + 14), fx = [], pts = [], x = QX, z = (QZ - 2) + 2, tx = QX + 2.1, tz = (QZ - 2) + 3.4;
  const k = pr(f, ch, pa), parada = f >= pa;
  const bx = lerp(tx - 0.3, x + 0.02, ei(k) * 0 + k), by = parada ? 1.5 * SR : lerp(0.25, 1.5 * SR, k), bz = lerp(tz, z + 0.55, k);
  pelota(fx, f < ch ? tx - 0.35 : bx, f < ch ? 0.17 : by, f < ch ? tz + 0.1 : bz, f < ch ? 0 : f);
  olhos(fx, x, z, SR, parada ? 1 : 0.5); if (parada) barreira(fx, x + 0.02, 1.5 * SR, z + 0.5, pr(f, pa, pa + 16), 1);
  const gente = [ravi(x, z, { expr: parada ? "smile" : "smile_closed", look: 1 }), ator(c.H, f < ch ? lerp(tx + 1.2, tx, pr(f, c.a, ch)) : tx, tz, { mode: f < ch - 2 ? "stroll" : "stand", phase: f * 0.3, expr: parada ? "shock" : "grin", pose: f >= ch && !parada ? "point" : parada ? "cheeks" : undefined, blink: pis(f, 1), look: -1 }, { scale: 0.85, seed: 3 })];
  const cam = !parada ? desliza(c, { pos: [QX + 1.1, 1.4, QZ + 7.4], look: [QX + 1.0, 1.0, QZ + 0.5], fov: 58 }, { pos: [QX + 1.0, 1.35, QZ + 6.6], look: [QX + 1.0, 1.0, QZ + 0.5], fov: 58 }, pr(f, c.a, pa))
    : desliza(c, { pos: [x + 1.1, 1.5, z + 2.6], look: [x + 0.2, 1.4, z + 0.3], fov: 36 }, { pos: [x + 0.9, 1.5, z + 2.2], look: [x + 0.15, 1.42, z + 0.3], fov: 34 }, pr(f, pa, c.b));
  return quadro({ cam: kick(cam, f, pa, 1.2), foco: parada ? [x, 1.7, z + 0.5] : [QX + 1.6, 1, QZ + 2.2], gente, fx, pts, flash: f >= pa && f < pa + 3 ? [0.35, 0.2, 0.08][f - pa] : 0 });
}
// chuva realista: riscos finos e transparentes caindo rápido, respingos e ondinhas no chão molhado; em volta do Ravi as gotas param na barreira
const risco = (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(220,235,255,0)"); gr.addColorStop(0.5, "rgba(225,238,255,.75)"); gr.addColorStop(1, "rgba(250,252,255,1)"); g.fillStyle = gr; g.fillRect(5, 0, 6, 128); };
const respingo = (t) => (p) => { const g = p.g; g.clearRect(0, 0, 128, 128); g.strokeStyle = `rgba(230,240,255,${0.95 * (1 - t)})`; g.lineWidth = 8; g.beginPath(); g.ellipse(64, 64, 10 + t * 50, 10 + t * 50, 0, 0, 7); g.stroke(); if (t < 0.5) { g.fillStyle = `rgba(235,245,255,${0.9 * (1 - 2 * t)})`; for (let k = 0; k < 6; k++) { const a = k * 1.047, r = 8 + t * 40; g.beginPath(); g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.6 - t * 30, 6, 0, 7); g.fill(); } } };
const coroa = (t) => (p) => { const g = p.g; g.clearRect(0, 0, 64, 64); g.fillStyle = `rgba(235,245,255,${0.85 * (1 - t)})`; for (let k = 0; k < 5; k++) { const a = Math.PI * (0.15 + k * 0.175), r = 6 + t * 22; g.beginPath(); g.arc(32 + Math.cos(a) * r, 56 - Math.sin(a) * r * (1.2 - t), 2.4, 0, 7); g.fill(); } };
function chuvaReal(fx, x0, z0, f, rv, N = 260) {
  const H = 5, V = 0.34; // altura e queda por quadro (≈10 m/s)
  for (let i = 0; i < N; i++) {
    const r1 = (i * 0.6180339) % 1, r2 = (i * 0.4142135) % 1, r3 = (i * 0.7320508) % 1, gx = x0 + (r1 - 0.5) * 6.5, gz = z0 + (r2 - 0.6) * 5.5;
    const s = (f * V * (0.9 + r3 * 0.2) + r3 * H) % H, y = H - s, dx = gx - rv[0], dz = gz - rv[1], dentro = dx * dx + dz * dz < 0.62;
    const yd = dentro ? 2.15 - (dx * dx + dz * dz) * 0.9 : 0.02; // superfície da barreira (cúpula) ou chão
    if (y > yd) fx.push({ key: "risco", kind: "soft", cw: 16, ch: 128, x: gx + (H - y) * 0.03, y: y + 0.22, z: gz, w: 0.035, h: 0.6, rot: 0.06, draw: risco });
    const tb = (s - (H - yd)) / V; // quadros desde o impacto
    if (tb >= 0 && tb < 8) { const t = tb / 8;
      if (dentro) fx.push({ key: "bat" + Math.floor(t * 6), kind: "glow", cw: 128, ch: 128, x: gx, y: yd, z: gz, w: 0.35, h: 0.35, draw: (p) => { const g = p.g; g.clearRect(0, 0, 128, 128); g.strokeStyle = `rgba(150,210,255,${0.9 * (1 - t)})`; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, R = 14 + t * 46; g.lineTo(64 + Math.cos(a) * R, 64 + Math.sin(a) * R); } g.closePath(); g.stroke(); } });
      else { fx.push({ key: "resp" + Math.floor(t * 6), kind: "soft", cw: 128, ch: 128, x: gx, y: 0.06, z: gz, w: 0.55, h: 0.2, draw: respingo(Math.floor(t * 6) / 6) }); if (t < 0.6) fx.push({ key: "coroa" + Math.floor(t * 5), kind: "soft", cw: 64, ch: 64, x: gx, y: 0.06, z: gz + 0.01, w: 0.2, h: 0.2, draw: coroa(Math.floor(t * 5) / 5) }); } }
  }
}
// riscos de chuva ao longe (camada de tela, bem suave)
const chuvaTela = (f) => (g) => { g.save(); g.strokeStyle = "rgba(215,228,248,.28)"; g.lineWidth = 2.5; for (let i = 0; i < 220; i++) { const x = ((i * 137.5 + f * 9) % 1180) - 50, y = ((i * 263.1 + f * 70) % 2100) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 60); g.stroke(); } const ce = g.createLinearGradient(0, 0, 0, 900); ce.addColorStop(0, "rgba(95,105,120,.92)"); ce.addColorStop(1, "rgba(95,105,120,0)"); g.fillStyle = ce; g.fillRect(0, 0, 1080, 900); g.fillStyle = "rgba(55,70,95,.22)"; g.fillRect(0, 0, 1080, 1920); g.restore(); };
export function nada(c) {
  const { f } = c, jo = c.em("mochila", c.a + 50), pa = jo + 14, fx = [], pts = [], x = QX + 1, z = (QZ - 1) + 3;
  chuvaReal(fx, x + 0.5, z, f, [x, z]);
  // poças: manchas escuras e brilhantes no piso molhado
  for (let i = 0; i < 6; i++) fx.push({ key: "poca" + i, kind: "soft", cw: 128, ch: 64, x: x - 2.5 + i * 1.1, y: 0.05, z: z + 0.8 - (i % 3) * 1.1, w: 1.1, h: 0.5, flat: true, draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 32, 4, 64, 32, 60); gr.addColorStop(0, "rgba(40,50,70,.45)"); gr.addColorStop(1, "rgba(40,50,70,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 64); } });
  const k = pr(f, jo, pa);
  if (f >= jo) { mochila(fx, f < pa ? lerp(x + 1.0, x + 0.6, k) : x + 0.6, f < pa ? 1.3 + Math.sin(k * 3.14) * 0.5 : 1.3, z + 0.2, f < pa ? k * 6 : 0.4); if (f >= pa) barreira(fx, x + 0.45, 1.3, z + 0.2, pr(f, pa, pa + 14), 0.9); }
  const gente = [ravi(x, z, { expr: "smile" }), ator(POVO(17), x + 0.95, z + 1.3, { expr: f >= pa ? "shock" : "grin", pose: f >= jo && f < pa ? "point" : f >= pa ? "cheeks" : undefined, blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 }), ator(c.H, x - 0.95, z + 1.3, { expr: "shock", pose: "cheeks", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [x + 0.1, 1.3, z + 6.4], look: [x, 1.15, z], fov: 50 }, { pos: [x, 1.3, z + 5.8], look: [x, 1.2, z], fov: 50 });
  return quadro({ dim: 0.5, cam: kick(cam, f, pa, 0.8), foco: [x, 1.4, z], gente, fx, pts, over: chuvaTela(f) });
}
export function azul(c) {
  const { f } = c, az = c.em("azul", c.a + 20), pu = c.em("puxa", az + 30), so = c.em("só", pu + 40), fx = [], pts = [], x = FX, z = (FZ - 1) + 3, o = [x + 1.4, 1.5, z - 0.4];
  const ko = eo(pr(f, az, az + 10));
  if (f >= az) orbe(fx, o[0], o[1], o[2], AZ, 0.9 * ko + (f >= so ? 0.3 : 0), f, "azul");
  for (let i = 0; i < 14; i++) { const a0 = i * 2.4, r0 = 2 + (i % 4) * 0.9, p0 = [o[0] + Math.cos(a0) * r0, 0.12, o[2] + Math.sin(a0) * r0 * 0.6]; const k = ei(pr(f, pu + i * 1.5, so)); const a = a0 + k * 4, r = r0 * (1 - k);
    if (k < 1) lata(fx, lerp(p0[0], o[0] + Math.cos(a) * r, k), lerp(p0[1], o[1], k), lerp(p0[2], o[2] + Math.sin(a) * r * 0.6, k), i, k * 9 + (k ? 0 : i)); }
  if (f >= so) { fx.push({ key: "bolaLatas", cw: 256, ch: 256, x: o[0], y: o[1], z: o[2] + 0.05, w: 1.0, h: 1.0, rot: f * 0.05, draw: (p) => { for (let i = 0; i < 18; i++) { const a = i * 2.4, r = (i % 4) * 22; p.poly([[128 + Math.cos(a) * r - 16, 128 + Math.sin(a) * r - 24], [128 + Math.cos(a) * r + 16, 128 + Math.sin(a) * r - 24], [128 + Math.cos(a) * r + 16, 128 + Math.sin(a) * r + 24], [128 + Math.cos(a) * r - 16, 128 + Math.sin(a) * r + 24]], ["#e63946", "#2E86F0", "#52b788"][i % 3], 4); } } }); explosao(fx, o[0], o[1], o[2] + 0.1, pr(f, so, so + 14), 1.6, "#8fd8ff"); }
  olhos(fx, x, z, SR, 1);
  const gente = [ravi(x, z, { pose: f >= az ? "point" : undefined, expr: "smile", look: 1 }), ator(c.H, x - 1.6, z + 1, { expr: f >= pu ? "shock" : "neutral", pose: f >= so ? "cheeks" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [x + 0.3, 1.7, z + 6.4], look: [x + 0.8, 1.2, z - 0.6], fov: 50 }, { pos: [x + 0.6, 1.6, z + 5.4], look: [x + 1, 1.3, z - 0.8], fov: 48 });
  return quadro({ luz: "golden", dim: 0.3, cam: shake(kick(cam, f, so, 1), f, f >= pu && f < so ? 0.4 : 0), foco: [x + 0.8, 1.3, z - 0.5], gente, fx, pts, over: tela(`rgba(60,120,255,${f >= az ? 0.08 : 0})`) });
}
export function vermelha(c) {
  const { f } = c, vm = c.em("vermelha", c.a + 10), em = c.em("empurra", vm + 30), fx = [], pts = [], x = FX + 0.2, z = (FZ - 1) + 2.8;
  const ko = eo(pr(f, vm, vm + 10)), k = ei(pr(f, em, em + 18));
  if (f >= vm && f < em + 4) orbe(fx, x + 0.75, 1.55, z + 0.1, VM, 0.8 * ko, f, "verm");
  caminhao(fx, lerp(x + 2.6, x + 22, k), 1.0 + k * 3, z - 2.8 - k * 6, k * 2.2, 3.2);
  if (f >= em) { explosao(fx, x + 2.4, 1.3, z - 2.6, pr(f, em, em + 14), 3.5, "#ff5a5f"); fumaca(fx, x + 2.4, 0.8, z - 2.5, pr(f, em + 4, em + 30), 3); }
  olhos(fx, x, z, SR, 1);
  const gente = [ravi(x, z, { pose: f >= vm ? "point" : undefined, expr: f >= em ? "grin" : "smile", look: 1 }), ator(POVO(17), x - 0.9, z + 1.4, { expr: f >= em ? "shock" : "neutral", pose: f >= em ? "cheeks" : undefined, blink: pis(f, 7), look: 1 }, { scale: 0.85, seed: 7 })];
  const cam = desliza(c, { pos: [x + 1.0, 1.5, z + 4.6], look: [x + 1.2, 1.3, z - 2], fov: 60 }, { pos: [x + 1.2, 1.6, z + 5.0], look: [x + 1.8, 1.9, z - 4], fov: 64 });
  return quadro({ luz: "golden", dim: 0.3, cam: shake(kick(cam, f, em, 1.4), f, f >= em && f < em + 14 ? 1 : 0), foco: [x + 2, 1.3, z - 1], gente, fx, pts, flash: f >= em && f < em + 3 ? [0.5, 0.3, 0.1][f - em] : 0, over: tela(`rgba(255,40,60,${f >= vm && f < em + 10 ? 0.08 : 0})`) });
}
const MT = [MX + 2, 0, MZ - 60];
const alvo = (cortada) => { const A = MUNDO_ALVO.v; if (A) { A.pico.visible = !cortada; A.cortado.visible = cortada; } };
const serra = (fx, buraco) => fx.push({ key: "serra" + (buraco ? "b" : ""), cw: 1024, ch: 512, x: MT[0], y: 7, z: MT[2], w: 60, h: 30, draw: (p) => { const g = p.g; g.clearRect(0, 0, 1024, 512);
  const pol = (pts, c) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.lineJoin = "round"; g.stroke(); };
  pol([[0, 512], [330, 60], [470, 160], [620, 30], [1024, 512]], "#6c5b7b"); pol([[290, 113], [330, 60], [372, 115], [340, 100]], "#ffffff"); pol([[575, 90], [620, 30], [668, 95], [630, 80]], "#ffffff");
  if (buraco) { g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.ellipse(520, 230, 150, 130, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = 12; g.strokeStyle = "#b57bff"; g.beginPath(); g.ellipse(520, 230, 150, 130, 0, 0, 7); g.stroke(); } } });
export function roxo(c) {
  const { f } = c, ju = c.em("junta", c.a + 25), rx = c.em("roxo", ju + 30), fx = [], pts = [], x = MX, z = (MZ - 4) + 4;
  const k = ei(pr(f, ju, ju + 20)), sk = eo(pr(f, rx, rx + 20));
  alvo(false);
  if (f < ju + 20) { orbe(fx, x - 0.7 + k * 0.7, 1.9, z + 0.35, AZ, 0.45, f, "azul"); orbe(fx, x + 0.7 - k * 0.7, 1.9, z + 0.35, VM, 0.45, f, "verm"); }
  else orbe(fx, x, 2.1, z + 0.35, RX, 0.7 + sk * 0.3, f, "roxo");
  if (f >= ju + 20) explosao(fx, x, 2.1, z + 0.4, pr(f, ju + 20, ju + 34), 2, "#d9b3ff");
  olhos(fx, x, z, SR, 1);
  const gente = [ravi(x, z, { pose: "up", expr: f >= rx ? "grin" : "stern" }), ator(c.H, x - 2.2, z + 1.4, { expr: "shock", pose: f >= rx ? "cheeks" : undefined, blink: 0, look: 1 }, { scale: 0.85, seed: 3 }), ator(POVO(17), x + 2.2, z + 1.4, { expr: "shock", blink: 0, look: -1 }, { scale: 0.85, seed: 7 })];
  const cam = desliza(c, { pos: [x, 1.5, z + 4.6], look: [x, 1.7, z - 2], fov: 52 }, { pos: [x, 1.2, z + 5.4], look: [x, 2.6, z - 4], fov: 58 });
  return quadro({ luz: "golden", sun: { az: 240, el: 6 }, dim: 0.3 + sk * 0.3, cam: shake(cam, f, f >= ju + 20 ? 0.7 : 0), foco: [x, 1.4, z], gente, fx, pts, over: tela(`rgba(120,40,200,${0.38 * sk})`), flash: f >= ju + 20 && f < ju + 23 ? 0.4 : 0 });
}
export function montanha(c) {
  const { f } = c, mo = c.em("montanha", c.a + 15), su = c.em("some", mo + 25), fx = [], pts = [], x = MX, z = (MZ - 4) + 4;
  const tiro = f >= mo && f < su + 6, foi = f >= su;
  alvo(foi);
  orbe(fx, x, 1.5, z - 0.3, RX, f < mo ? 0.9 : 0.6, f, "roxo");
  if (tiro) { const t = pr(f, mo, su); for (let i = 0; i < 10; i++) { const k = Math.min(1, t * 1.2) * i / 9; fx.push({ key: "feixe", kind: "glow", cw: 256, ch: 256, x: lerp(x, MT[0], k), y: lerp(1.5, 18, k), z: lerp(z - 0.3, MT[2], k), w: lerp(1.8, 18, k), h: lerp(1.8, 18, k), draw: glow("f", RX) }); } }
  if (foi) { explosao(fx, MT[0], 14, MT[2] + 8, pr(f, su, su + 20), 26, "#d9b3ff"); fumaca(fx, MT[0], 12, MT[2] + 10, pr(f, su + 4, su + 50), 16); }
  const gente = [ravi(x, z, { pose: "point", expr: "smile" }, { scale: SR }), ator(c.H, x - 1.6, z + 2, { expr: "shock", pose: foi ? "cheeks" : undefined, blink: 0, look: 0 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [x + 0.8, 1.0, z + 5], look: [x, 8, z - 40], fov: 62 }, { pos: [x + 0.8, 0.9, z + 5.5], look: [x, 8, z - 40], fov: 62 });
  return quadro({ luz: "golden", sun: { az: 240, el: 6 }, dim: 0.55, cam: shake(cam, f, tiro ? 0.9 : foi ? 0.5 : 0), gente, fx, pts, over: tela("rgba(120,40,200,0.34)"), flash: f >= su && f < su + 4 ? [0.8, 0.5, 0.3, 0.1][f - su] : 0 });
}
// espaço infinito: fundo estrelado tapando tudo, todos parados olhando pro nada
const espaco = (k, f) => (g) => { if (k <= 0) return; g.save(); g.globalAlpha = k; const gr = g.createRadialGradient(540, 900, 50, 540, 900, 1300); gr.addColorStop(0, "#2a1a5e"); gr.addColorStop(0.5, "#0d0b2b"); gr.addColorStop(1, "#000004"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 260; i++) { const a = i * 2.399 + f * 0.002, r = ((i * 97) % 1000) / 1000 * 1200 * (1 + ((f * 0.004 + i * 0.013) % 1)); const x = 540 + Math.cos(a) * r, y = 900 + Math.sin(a) * r; g.fillStyle = i % 9 ? "#ffffff" : "#9fd0ff"; g.beginPath(); g.arc(x, y, 1 + (i % 4), 0, 7); g.fill(); }
  g.strokeStyle = "rgba(140,200,255,.35)"; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(540, 900, 200 + i * 160 + (f * 4) % 160, 90 + i * 70 + (f * 2) % 70, 0, 0, 7); g.stroke(); } g.restore(); };
export function dominio(c) {
  alvo(true);
  const { f } = c, ma = c.em("mão", c.a + 20), inf = c.em("infinito", ma + 30), ty = c.em("Tyk", c.b - 30), k = eo(pr(f, ma + 4, ma + 20)), fx = [], pts = [], x = MX, z = (MZ - 4) + 4;
  olhos(fx, x, z, SR, 1 + k * 0.6);
  const presos = f >= inf;
  const gente = [ravi(x, z, { pose: f >= ma ? "lift" : undefined, expr: "smile" }), ...[0, 1, 2].map((i) => ator(POVO(i * 4 + 6), x - 2.4 + i * 2.4 + (i === 1 ? 0.6 : 0), z + 1.6, { expr: presos ? "dazed" : "shock", blink: 0, look: 0 }, { scale: 0.8, seed: i + 30 })), ator(c.H, x + 1.3, z + 2.2, { expr: f >= ty ? "dazed" : presos ? "shock" : "shock", blink: 0, look: -1 }, { scale: 0.85, seed: 3 })];
  if (f >= ty) estrelas(fx, x + 1.3, 1.95, z + 2.25, 0.6);
  const cam = desliza(c, { pos: [x - 0.4, 1.9, z + 8], look: [x + 0.1, 1.3, z + 1], fov: 52 }, { pos: [x + 0.5, 1.6, z + 5.6], look: [x + 0.6, 1.5, z + 1.5], fov: 48 });
  // o espaço tapa o cenário mas os personagens ficam por cima: desenhamos um cartão enorme atrás deles
  if (k > 0) fx.push({ key: "vazio" + Math.floor(f / 2) % 40, cw: 540, ch: 960, x: x + 0.3, y: 3, z: z - 3, w: 13 * Math.max(0.05, k), h: 23 * Math.max(0.05, k), draw: (p) => { p.g.scale(0.5, 0.5); espaco(1, f)(p.g); } });
  return quadro({ cam, foco: [x + 0.6, 1.4, z + 1.5], gente, fx, pts, dim: 0.3 * k, flash: f >= ma + 4 && f < ma + 7 ? 0.5 : 0 });
}

export function abre(c) {
  const f = 20, fx = [], pts = [], x = FX, z = FZ + 2, Y = 75, s = SR;
  const RB = { ...RAVI, hair: "#f3f5fa", iris: null, venda: 0 };
  const hy = Y + 1.2, hx = 0.47;
  const solido = (ox, rgb, claro, nome) => { const oy = hy + 0.2; fx.push({ key: "halo" + nome, kind: "glow", cw: 256, ch: 256, x: ox, y: oy, z: z + 0.08, w: 0.75, h: 0.75, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, `rgba(${rgb},.9)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
    fx.push({ key: "esfera" + nome, kind: "hard", cw: 256, ch: 256, x: ox, y: oy, z: z + 0.1, w: 0.36, h: 0.36, draw: (p) => { const g = p.g; g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(100, 96, 6, 128, 128, 124); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, claro); gr.addColorStop(0.75, `rgb(${rgb})`); gr.addColorStop(1, `rgb(${rgb.split(",").map((v) => Math.round(v * 0.45)).join(",")})`); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); } });
    fx.push({ key: "aneis" + nome, kind: "hard", cw: 256, ch: 256, x: ox, y: oy, z: z + 0.12, w: 0.5, h: 0.5, draw: (p) => { const g = p.g; g.clearRect(0, 0, 256, 256); g.strokeStyle = claro; g.lineWidth = 7; for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(128, 128, 120, 34, i ? 0.5 : -0.5, 0, 6.3); g.stroke(); } } }); };
  solido(x - hx, "40,120,255", "#9fd0ff", "az"); solido(x + hx, "235,30,40", "#ff9a9a", "vm");
  for (let i = 0; i < 2; i++) fx.push({ key: "aura" + i, kind: "glow", cw: 256, ch: 256, x: x + (i ? 0.25 : -0.25), y: Y + 1.0 * s, z: z - 0.3, w: 3.2, h: 3.6, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 126); gr.addColorStop(0, i ? "rgba(255,80,90,.35)" : "rgba(80,150,255,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  const gente = [ator(RB, x, z, { expr: "smile", blink: 0, pose: "abre", venda: 0 }, { scale: s, seed: 21, y: Y })];
  const cam = { pos: [x, Y + 0.3, z + 3.3], look: [x, Y + 0.95, z], fov: 50 };
  return quadro({ luz: "golden", cam, foco: [x, Y + 1, z], gente, fx, pts });
}
