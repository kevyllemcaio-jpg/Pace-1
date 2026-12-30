// "e se você pudesse voltar 10 segundos no tempo!?" — cenários próprios: COZ (cozinha), SALA (sala de aula), RUA2 (rua com golzinhos).
// Poder: estalar os dedos -> anel azul + relógio gigante girando ao contrário + tudo azulado. Cada estalo deixa o cabelo mais branco.
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, fumaca, estrelas, velocidade, coracoes, pensa, balao, explosao, MAE, PROF, POVO, COZ, SALA, RUA2 } from "../../web/livre.js";

const [CX, , CZ] = COZ, [SX, , SZ] = SALA, [RX, , RZ] = RUA2;
const PIJ = { jacket: "#FFD21F", pants: "#FFD21F", boots: "#f5c9a0", hat: "hair", hair: "#5a3418", skin: "#c99067", sash: "#2E86F0" };
const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), k)).toString(16).padStart(2, "0")).join("");
const VOCE = (k = 0) => ({ ...PIJ, hair: mix("#5a3418", "#f4f4f4", k), ...(k >= 1 ? { moustache: "#f4f4f4", build: "stout" } : {}) });
const MAE_R = { ...MAE, jacket: "#9d4edd", dress: "#9d4edd", hair: "#5a3b2a" }; // roupão roxo
const MENINA = { jacket: "#ff70a6", pants: "#3b3f52", boots: "#4a3426", dress: "#ff70a6", hat: "hair", hair: "#2b1a10", skin: "#f5c9a0" };

// ---------- efeitos do poder ----------
// tela azulada + anéis concêntricos saindo do centro (rebobinar)
const rebobina = (k, f, cx = 540, cy = 900) => (g) => {
  if (k <= 0) return; g.save();
  g.globalCompositeOperation = "saturation"; g.fillStyle = `rgba(128,128,128,${0.6 * k})`; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(${255 - 120 * k},${255 - 50 * k},255,1)`; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = "source-over";
  for (let i = 0; i < 4; i++) { const ph = ((f * 0.04 + i / 4) % 1), r = 1400 * (1 - ph); g.strokeStyle = `rgba(120,220,255,${0.5 * k * ph})`; g.lineWidth = 18 * ph + 4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
  const gr = g.createRadialGradient(540, 960, 650, 540, 960, 1250); gr.addColorStop(0, "rgba(40,140,255,0)"); gr.addColorStop(1, `rgba(40,140,255,${0.55 * k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  g.restore();
};
const pulsos = (f, ats, d = 10) => ats.reduce((m, a) => Math.max(m, f >= a && f < a + d ? 1 - (f - a) / d : 0), 0);
const punch = (cam, f, at, a = 0.16) => (at == null || f < at ? cam : { ...cam, fov: cam.fov * (1 - a * eo(pr(f, at, at + 4))) });

// relógio azul gigante, ponteiro girando ao contrário
function relogioAzul(fx, x, y, z, ang, s = 1, k = 1) {
  if (k <= 0.02) return; const a = Math.round(((ang % 6.283) + 6.283) % 6.283 * 12);
  fx.push({ key: "relAz" + a, kind: "glow", cw: 384, ch: 384, x, y, z, w: 1.5 * s * k, h: 1.5 * s * k, draw: (p) => { const g = p.g, c = 192; const gr = g.createRadialGradient(c, c, 40, c, c, 190); gr.addColorStop(0, "rgba(150,230,255,.55)"); gr.addColorStop(0.75, "rgba(60,170,255,.35)"); gr.addColorStop(1, "rgba(60,170,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 384, 384);
    g.strokeStyle = "#bff0ff"; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 150, 0, 7); g.stroke(); g.lineWidth = 8; for (let i = 0; i < 12; i++) { const t = (i * Math.PI) / 6; g.beginPath(); g.moveTo(c + Math.cos(t) * 118, c + Math.sin(t) * 118); g.lineTo(c + Math.cos(t) * 138, c + Math.sin(t) * 138); g.stroke(); }
    g.lineCap = "round"; g.lineWidth = 14; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.sin(-a / 12) * 70, c - Math.cos(-a / 12) * 70); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.sin(-a / 3) * 115, c - Math.cos(-a / 3) * 115); g.stroke(); } });
}
// panela de feijão
function pote(fx, x, y, z, rot = 0, cheio = 1, key = "pote") {
  fx.push({ key: key + Math.round(cheio * 4), cw: 320, ch: 256, x, y, z, w: 0.62, h: 0.5, rot, draw: (p) => { const g = p.g; g.strokeStyle = "#241726"; g.lineWidth = 9; g.fillStyle = "#adb5bd"; g.beginPath(); g.moveTo(40, 70); g.lineTo(280, 70); g.lineTo(262, 230); g.lineTo(58, 230); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#dee2e6"; g.fillRect(60, 95, 30, 110);
    g.fillStyle = "#495057"; g.fillRect(4, 80, 40, 22); g.fillRect(276, 80, 40, 22); if (cheio > 0) { g.fillStyle = "#6f3b1e"; g.beginPath(); g.ellipse(160, 72, 118, 24 + 10 * cheio, 0, 0, 7); g.fill(); g.fillStyle = "#8b4a26"; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(70 + i * 22, 66 + (i % 3) * 5, 9, 6, 0.4, 0, 7); g.fill(); } } } });
}
// feijões voando: k=0 dentro da panela, k=1 espalhados (parede/chão/teto)
function feijoes(fx, ox, oy, oz, k, n = 26, seed = 1) {
  for (let i = 0; i < n; i++) { const r = (j) => ((Math.sin((i + 1) * 12.9898 * (j + seed) * 0.7) * 43758.5453) % 1 + 1) % 1;
    const tx = ox + (r(1) - 0.5) * 4.2, tz = oz + (r(2) - 0.3) * 2.2, ty = r(3) < 0.25 ? 2.6 + r(4) * 1.2 : r(3) < 0.5 ? 0.9 + r(4) * 1.4 : 0.05;
    const x = lerp(ox, tx, k), z = lerp(oz, tz, k), y = lerp(oy, ty, k) + Math.sin(Math.PI * k) * (1.2 + r(5));
    fx.push({ key: "feij" + (i % 3), cw: 64, ch: 64, x, y, z, w: 0.09 + r(6) * 0.05, h: 0.09 + r(6) * 0.05, rot: r(7) * 6, draw: (p) => { const g = p.g; g.fillStyle = ["#6f3b1e", "#8b4a26", "#5a2d14"][i % 3]; g.strokeStyle = "#241726"; g.lineWidth = 5; g.beginPath(); g.ellipse(32, 32, 24, 16, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(24, 26, 6, 4, 0, 0, 7); g.fill(); } }); }
}
const manchas = (fx, ox, oz, k = 1) => k > 0 && fx.push({ key: "manchaF", cw: 512, ch: 256, x: ox + 0.2, y: 0.05, z: oz + 0.6, w: 2.4 * k, h: 0.9 * k, draw: (p) => { const g = p.g; g.fillStyle = "#6f3b1e"; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(80 + i * 60, 140 + Math.sin(i * 2) * 50, 60 - (i % 3) * 12, 26, i, 0, 7); g.fill(); } } });
function suor(fx, x, y, z, f, s = 1) {
  for (let i = 0; i < 3; i++) { const ph = ((f * 0.05 + i / 3) % 1), sx = (i - 1) * 0.28 * s; fx.push({ key: "gota", cw: 96, ch: 128, x: x + sx + Math.sign(sx || 1) * ph * 0.25, y: y + 0.15 * s - ph * 0.35, z, w: 0.11 * s, h: 0.15 * s, draw: (p) => { const g = p.g; g.fillStyle = "#8fd8ff"; g.strokeStyle = "#241726"; g.lineWidth = 7; g.beginPath(); g.moveTo(48, 8); g.bezierCurveTo(90, 70, 84, 120, 48, 120); g.bezierCurveTo(12, 120, 6, 70, 48, 8); g.fill(); g.stroke(); } }); }
}
const veia = (fx, x, y, z, s = 1) => fx.push({ key: "veia", cw: 128, ch: 128, x, y, z, w: 0.2 * s, h: 0.2 * s, draw: (p) => { const g = p.g; g.strokeStyle = "#e63946"; g.lineWidth = 16; g.lineCap = "round"; for (const [a, b, c, d] of [[20, 50, 50, 20], [78, 20, 108, 50], [20, 78, 50, 108], [78, 108, 108, 78]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(64, 64, c, d); g.stroke(); } } });
const bengala = (fx, x, y, z) => fx.push({ key: "bengala", cw: 96, ch: 384, x, y, z, w: 0.14, h: 0.56, rot: 0.08, draw: (p) => { const g = p.g; g.strokeStyle = "#7a4a2a"; g.lineWidth = 18; g.lineCap = "round"; g.beginPath(); g.moveTo(60, 370); g.lineTo(60, 60); g.arc(36, 60, 24, 0, Math.PI, true); g.stroke(); } });
const flor = (fx, x, y, z) => fx.push({ key: "flor", cw: 128, ch: 256, x, y, z, w: 0.18, h: 0.36, draw: (p) => { const g = p.g; g.strokeStyle = "#2d6a4f"; g.lineWidth = 10; g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 90); g.stroke(); g.fillStyle = "#ff4d6d"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(64 + Math.cos(i) * 30, 64 + Math.sin(i) * 30, 24, 0, 7); g.fill(); } g.fillStyle = "#ffd166"; g.beginPath(); g.arc(64, 64, 20, 0, 7); g.fill(); } });
const bola = (fx, x, y, z, rot = 0) => fx.push({ key: "bola", cw: 128, ch: 128, x, y, z, w: 0.24, h: 0.24, rot, draw: (p) => { const g = p.g; g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#241726"; for (const [a, b] of [[64, 64], [30, 40], [98, 40], [40, 100], [90, 100]]) { g.beginPath(); g.arc(a, b, 12, 0, 7); g.fill(); } } });
const folha10 = (fx, x, y, z, k) => k > 0 && fx.push({ key: "prova10", cw: 384, ch: 512, x, y, z, w: 0.6 * k + 0.01, h: 0.8 * k + 0.01, rot: -0.08, draw: (p) => { const g = p.g; g.fillStyle = "#fffdf5"; g.fillRect(10, 10, 364, 492); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(10, 10, 364, 492); g.strokeStyle = "#9ad0ff"; g.lineWidth = 4; for (let y = 120; y < 480; y += 44) { g.beginPath(); g.moveTo(30, y); g.lineTo(354, y); g.stroke(); } g.fillStyle = "#e63946"; g.font = "900 190px Arial Black, Arial"; g.textAlign = "center"; g.fillText("10", 192, 330); g.strokeStyle = "#e63946"; g.lineWidth = 14; g.beginPath(); g.arc(192, 270, 150, 0, 7); g.stroke(); } });
const mao = (fx, x, y, z, k, velho = false) => fx.push({ key: "mao" + (k > 0.5 ? 1 : 0) + (velho ? "v" : ""), cw: 256, ch: 256, x, y, z, w: 0.36, h: 0.36, draw: (p) => { const g = p.g; g.fillStyle = velho ? "#d9a27a" : "#c99067"; g.strokeStyle = "#241726"; g.lineWidth = 9; g.beginPath(); g.ellipse(128, 160, 62, 70, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(k > 0.5 ? 150 : 128, k > 0.5 ? 70 : 80, 22, 52, k > 0.5 ? 0.5 : 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(80, 110, 20, 40, -0.6, 0, 7); g.fill(); g.stroke(); if (velho) { g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(95, 140 + i * 14); g.quadraticCurveTo(128, 132 + i * 14, 160, 140 + i * 14); g.stroke(); } } if (k > 0.5 && !velho) { g.strokeStyle = "#8fe3ff"; g.lineWidth = 10; for (let i = 0; i < 5; i++) { const t = -1.2 + i * 0.5; g.beginPath(); g.moveTo(190 + Math.cos(t) * 30, 50 + Math.sin(t) * 30); g.lineTo(190 + Math.cos(t) * 60, 50 + Math.sin(t) * 60); g.stroke(); } } } });

// posições
const FOG = [CX - 1.35, CZ - 2.95], PORTA = [CX + 4.6, CZ + 1.8];

// 1 — derrubou o feijão: panela vira, feijão pra todo lado; corte pra porta (ela tá chegando)
export function derruba(c) {
  const { f } = c, de = c.em("derrubou", c.a + 30), te = c.em("teto", c.a + 120), ch = c.em("chegando", c.b - 25), fx = [], pts = [];
  const k = eo(pr(f, de - 2, de + 16)), [vx, vz] = FOG;
  pote(fx, vx + 0.45, lerp(1.05, 0.25, k), vz - 0.2, lerp(0, 2.2, k), 1 - k);
  if (k > 0) feijoes(fx, vx + 0.45, 1.05, vz - 0.2, k, 30); manchas(fx, vx, vz, sm(pr(f, de + 10, de + 20)));
  if (f >= de) suor(fx, vx, 1.6, vz + 0.35, f, 0.9);
  const gente = [ator(VOCE(0), vx, vz, { expr: f >= de ? "shock" : "smile", pose: f >= de ? "cheeks" : "carry", blink: f >= de ? 0 : pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  let cam = desliza({ t: pr(f, c.a, de) }, { pos: [vx + 0.4, 1.55, vz + 4.6], look: [vx + 0.3, 1.1, vz], fov: 48 }, { pos: [vx + 0.3, 1.4, vz + 3.0], look: [vx + 0.3, 1.15, vz], fov: 46 });
  if (f >= te) cam = { pos: [vx + 1.2, 1.2, vz + 3.6], look: [vx + 0.4, 2.2, vz - 1], fov: 56 };
  if (f >= ch) cam = { pos: [PORTA[0] - 2.6, 1.6, PORTA[1] + 0.4], look: [PORTA[0] + 1, 1.3, PORTA[1]], fov: 46 };
  if (f >= ch) gente.push(ator(MAE_R, PORTA[0] + lerp(1.6, 0.9, sm(pr(f, ch, c.b))), PORTA[1], { mode: "stroll", phase: f * 0.07, expr: "neutral", blink: pis(f, 4), look: -1 }, { seed: 4 }));
  return quadro({ interior: true, luz: "day", cam: shake(kick(cam, f, de, 1.3), f, f >= de && f < de + 10 ? 0.7 : 0), foco: f >= ch ? [PORTA[0] + 1, 1.3, PORTA[1]] : [vx, 1.1, vz], gente, fx, pts, flash: f >= de && f < de + 2 ? 0.35 : 0 });
}

// 2 — estala os dedos: tudo para, relógio azul gigante, tempo corre pra trás
export function estala(c) {
  const { f } = c, es = c.em("estala", c.a + 20), pa = c.em("para", es + 20), re = c.em("relógio", c.a + 80), tr = c.em("trás", c.b - 20), fx = [], pts = [];
  const [vx, vz] = FOG, k = eo(pr(f, pa - 4, pa + 6)), kr = eo(pr(f, re - 4, re + 10));
  pote(fx, vx + 0.45, 0.25, vz - 0.2, 2.2, 0); feijoes(fx, vx + 0.45, 1.05, vz - 0.2, f >= tr ? 1 - 0.25 * sm(pr(f, tr, c.b)) : 0.62, 30);
  relogioAzul(fx, vx + 0.3, 2.35, vz - 0.6, f >= tr ? -(f - tr) * 0.35 : 0, 1.1, kr);
  if (f >= es) aura(fx, pts, vx, 0, vz, f, "agua", 0.6 + 0.6 * k, 2.0);
  const gente = [ator(VOCE(0), vx, vz, { expr: f >= tr ? "grin" : f >= es ? "stern" : "nervous", pose: f >= es && f < pa + 10 ? "lift" : f >= re ? "up" : undefined, blink: pis(f, 1), look: 0 }, { scale: 0.85, seed: 3 })];
  const close = f < pa + 4;
  if (close) mao(fx, vx + 0.45, 1.35, vz + 0.7, f >= es ? 1 : 0);
  const cam = close ? { pos: [vx + 0.35, 1.35, vz + 1.9], look: [vx + 0.3, 1.3, vz], fov: 40 } : desliza({ t: pr(f, pa, c.b) }, { pos: [vx + 0.3, 1.6, vz + 4.2], look: [vx + 0.3, 1.5, vz], fov: 50 }, { pos: [vx + 0.3, 1.5, vz + 3.4], look: [vx + 0.3, 1.6, vz], fov: 52 });
  return quadro({ interior: true, luz: "day", cam: shake(punch(cam, f, es, 0.12), f, f >= pa && f < pa + 8 ? 0.6 : 0), foco: [vx, 1.3, vz], gente, fx, pts, flash: f >= es && f < es + 3 ? [0.6, 0.35, 0.15][f - es] : 0, over: rebobina(k, f) });
}

// 3 — o feijão sobe de volta, a mãe entra sem saber de nada; "dez segundos"
export function volta(c) {
  const { f } = c, so = c.em("sobe", c.a + 6), ma = c.em("mãe", c.a + 70), de = c.em("descobriu", c.b - 50), dz = c.em("dez", c.b - 25), fx = [], pts = [];
  const [vx, vz] = FOG, kv = sm(pr(f, so, ma - 6)), kb = 1 - eo(pr(f, ma - 8, ma));
  pote(fx, vx + 0.45, lerp(0.25, 1.05, kv), vz - 0.2, lerp(2.2, 0, kv), kv);
  if (kv < 1) feijoes(fx, vx + 0.45, 1.05, vz - 0.2, 0.75 * (1 - kv), 30);
  relogioAzul(fx, vx + 0.3, 2.35, vz - 0.6, -f * 0.35, 1.1, kb);
  const mx = lerp(PORTA[0] + 1.2, CX + 0.1, sm(pr(f, ma - 4, de)));
  const gente = [ator(VOCE(0), vx, vz, { expr: f >= de ? "grin" : "smile", pose: f >= dz ? "up" : f >= ma ? "carry" : "lift", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  if (f >= ma - 4) gente.push(ator(MAE_R, mx, vz - 0.3, { mode: f < de ? "stroll" : "stand", phase: f * 0.07, expr: "smile", blink: pis(f, 4), look: -1 }, { seed: 4 }));
  if (f >= dz) estrelas(fx, vx, 2.0, vz + 0.2, 1.0);
  const cam = f < ma ? { pos: [vx + 0.5, 1.5, vz + 3.2], look: [vx + 0.4, 1.0, vz], fov: 46 } : desliza({ t: pr(f, ma, c.b) }, { pos: [vx + 0.9, 1.7, vz + 4.4], look: [vx + 0.9, 1.2, vz], fov: 52 }, { pos: [vx + 0.8, 1.55, vz + 3.6], look: [vx + 0.8, 1.3, vz], fov: 48 });
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, de, 1.2), foco: [vx, 1.1, vz], gente, fx, pts, over: rebobina(kb * 0.8, f) });
}

// 4 — prova surpresa: espia, estala, tira dez
export function prova(c) {
  const { f } = c, es = c.em("espia", c.a + 50), et = c.em("estala", c.a + 110), dz = c.em("dez", c.b - 18), fx = [], pts = [];
  const vx = SX - 0.2, vz = SZ + 2.8, PX = SX + 2.4, PZ = SZ - 2.3, kp = eo(pr(f, et + 10, et + 20)), pul = pulsos(f, [et], 12);
  folha10(fx, vx + 0.5, 1.6, vz + 0.35, f >= dz - 30 ? eo(pr(f, dz - 30, dz - 20)) : 0);
  if (f >= dz) estrelas(fx, vx + 0.5, 2.2, vz + 0.3, 1.1);
  if (pul > 0) aura(fx, pts, vx, 0, vz, f, "agua", 1, 2.0);
  const turma = [0, 1, 2, 3].map((i) => ator(POVO(i * 5 + 2), SX - 2.6 + (i % 2) * 4.8, SZ - 1.3 + Math.floor(i / 2) * 3.4 - 0.4, { mode: "sit", expr: f >= dz ? "shock" : "neutral", blink: pis(f, i + 2), look: i % 2 ? -1 : 1 }, { scale: 0.74, seed: i + 9 }));
  const gente = [ator(VOCE(0), vx, vz, { mode: f < et ? "sit" : "stand", expr: f >= dz ? "grin" : f >= es ? "nervous" : "neutral", pose: f >= dz ? "up" : undefined, blink: pis(f, 1), look: f >= es && f < et ? 1 : 0 }, { scale: 0.8, seed: 3 }),
    ator(PROF, PX, PZ, { expr: f >= dz ? "shock" : "stern", pose: f >= dz ? "cheeks" : undefined, blink: pis(f, 6), look: -1 }, { seed: 6 }), ...turma];
  let cam = desliza({ t: pr(f, c.a, es) }, { pos: [SX, 2.0, SZ + 6.2], look: [SX, 1.2, SZ - 2], fov: 54 }, { pos: [vx + 0.8, 1.5, vz + 2.8], look: [vx + 0.5, 1.15, vz], fov: 46 });
  if (f >= es && f < et) cam = { pos: [vx + 1.0, 1.5, vz + 1.0], look: [PX, 1.0, PZ], fov: 40 };
  if (f >= dz - 30) cam = punch({ pos: [vx + 0.5, 1.45, vz + 2.6], look: [vx + 0.4, 1.4, vz], fov: 46 }, f, dz, 0.16);
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, dz, 1.0), foco: [vx, 1.2, vz], gente, fx, pts, flash: pul * 0.3, over: rebobina(pul, f) });
}

// 5 — futebol na rua: isola no telhado, estala, gol de bicicleta
export function futebol(c) {
  const { f } = c, ch = c.em("chuta", c.a + 50), is = c.em("isola", ch + 10), et = c.em("Estala", c.a + 120), bi = c.em("bicicleta", c.b - 60), go = c.em("gol", c.b - 35), fx = [], pts = [];
  const vx = RX - 1.5, vz = RZ + 1.6, GX = RX + 5, pul = pulsos(f, [et], 12);
  let bx = vx + 0.45, by = 0.12, br = 0;
  if (f >= ch && f < et) { const k = pr(f, ch, ch + 24); bx = lerp(vx + 0.45, RX + 1.5, k); by = 0.12 + Math.sin(Math.min(k, 1) * 2.4) * 5 + k * 2.5; br = f * 0.4; }
  else if (f >= et && f < bi) { const k = 1 - sm(pr(f, et, et + 16)); bx = lerp(vx + 0.45, RX + 1.5, k); by = 0.12 + k * 4.5; br = -f * 0.4; }
  else if (f >= bi) { const k = pr(f, bi, go); bx = lerp(vx + 0.3, GX, k); by = lerp(1.5, 0.5, k) + Math.sin(k * 3) * 0.5; br = f * 0.6; }
  if (by > 0) bola(fx, bx, by, vz + 0.1, br);
  if (f >= bi && f < go) velocidade(fx, vx - 0.8, 1.2, vz, -1);
  if (pul > 0) aura(fx, pts, vx, 0, vz, f, "agua", 1, 2.0);
  if (f >= go) { explosao(fx, GX, 1.0, vz, pr(f, go, go + 20), 2.4); estrelas(fx, vx, 2.3, vz, 1.2); }
  const amigos = [0, 1, 2].map((i) => ator(POVO(i * 7 + 4), RX - 3.5 + i * 3.2, RZ - 2.6, { expr: f >= go ? "laugh" : f >= is && f < et ? "laugh" : "neutral", pose: f >= go ? "up" : undefined, blink: pis(f, i + 3), look: 0 }, { scale: 0.78, seed: i + 14 }));
  const gente = [ator(VOCE(0), vx, vz, { mode: f >= ch - 6 && f < ch + 6 ? "swing" : "stand", expr: f >= go ? "grin" : f >= is && f < et ? "pained" : "stern", pose: f >= go ? "up" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3, roll: f >= bi && f < go ? -2.6 * pr(f, bi, go) : 0, y: f >= bi && f < go ? Math.sin(Math.PI * pr(f, bi, go)) * 0.9 : 0 }), ...amigos];
  let cam = { pos: [vx + 1.6, 1.6, vz + 5.6], look: [vx + 1.2, 1.2, vz], fov: 52 };
  if (f >= is && f < et) cam = { pos: [vx + 1.5, 1.2, vz + 5.0], look: [RX + 1.5, 3.5, RZ - 8], fov: 58 };
  if (f >= bi) cam = desliza({ t: pr(f, bi, go + 10) }, { pos: [vx + 0.6, 1.3, vz + 3.6], look: [vx + 0.5, 1.4, vz], fov: 46 }, { pos: [GX - 1.8, 1.4, vz + 4.2], look: [GX - 0.5, 0.9, vz], fov: 50 });
  return quadro({ luz: "day", sun: { az: 200, el: 50 }, cam: kick(cam, f, go, 1.2), foco: [vx, 1.0, vz], gente, fx, pts, flash: pul * 0.3, over: rebobina(pul, f) });
}

// 6 — chama a menina pra sair; ela ri; estala, estala, estala
export function menina(c) {
  const { f } = c, ri = c.em("ri", c.a + 90), fx = [], pts = [];
  const base = c.em("Estala", c.b - 70);
  const ats = [base, base + 22, base + 40, base + 56].filter((a) => a < c.b);
  const pul = pulsos(f, ats, 9), vx = SX + 3.4, vz = SZ + 2.7, gx = vx + 1.15;
  flor(fx, vx + 0.42, 1.0, vz + 0.3);
  if (pul > 0) aura(fx, pts, vx, 0, vz, f, "agua", 1, 2.0);
  const rindo = f >= ri && (f < base || ats.some((a) => f >= a + 4 && f < a + 14));
  if (f >= ri) suor(fx, vx, 1.55, vz + 0.35, f, 0.85);
  const gente = [ator(VOCE(lerp(0, 0.35, pr(f, base, c.b))), vx, vz, { expr: f >= ri ? "nervous" : "smile", pose: f >= base ? "lift" : "carry", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }),
    ator(MENINA, gx, vz - 0.1, { expr: rindo ? "laugh" : "neutral", pose: rindo ? "cheeks" : undefined, blink: pis(f, 8), look: -1 }, { scale: 0.85, seed: 11 })];
  const plano = ats.reduce((n, a) => (f >= a ? n + 1 : n), 0);
  const cams = [{ pos: [vx + 0.6, 1.5, vz + 3.4], look: [vx + 0.6, 1.25, vz], fov: 46 }, { pos: [gx + 0.2, 1.4, vz + 2.2], look: [gx, 1.35, vz], fov: 42 }, { pos: [vx - 0.2, 1.4, vz + 2.2], look: [vx, 1.35, vz], fov: 42 }, { pos: [vx + 0.6, 1.7, vz + 4.2], look: [vx + 0.6, 1.2, vz], fov: 50 }, { pos: [gx + 0.2, 1.4, vz + 2.0], look: [gx, 1.4, vz], fov: 40 }];
  return quadro({ interior: true, luz: "day", cam: kick(cams[plano % cams.length], f, ri, 0.8), foco: [vx + 0.6, 1.2, vz], gente, fx, pts, flash: pul * 0.3, over: rebobina(pul, f) });
}

// 7 — cada estalo deixa o cabelo mais branco (close)
export function branco(c) {
  const { f } = c, de = c.em("detalhe", c.a + 20), br = c.em("branco", c.b - 18), fx = [], pts = [];
  const vx = SX + 3.4, vz = SZ + 2.7, k = lerp(0.35, 0.85, sm(pr(f, de, br)));
  suor(fx, vx, 1.55, vz + 0.35, f, 0.85);
  if (f >= br) explosao(fx, vx, 1.3, vz - 0.4, pr(f, br, br + 20), 2.6, "#ffffff");
  const gente = [ator(VOCE(k), vx, vz, { expr: f >= br ? "shock" : "nervous", pose: "cheeks", blink: f >= br ? 0 : pis(f, 1), look: 0 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [vx, 1.45, vz + 2.6], look: [vx, 1.35, vz], fov: 44 }, { pos: [vx, 1.5, vz + 1.8], look: [vx, 1.45, vz], fov: 40 });
  return quadro({ interior: true, luz: "day", cam: shake(punch(cam, f, br, 0.2), f, f >= br && f < br + 8 ? 0.6 : 0), foco: [vx, 1.3, vz], gente, fx, pts, flash: f >= br && f < br + 2 ? 0.4 : 0 });
}

// 8 — ela diz sim... pro velhinho, que é você
export function velho(c) {
  const { f } = c, si = c.em("sim", c.a + 50), vo = c.em("você", c.a + 120), oi = c.em("oitenta", c.b - 25), fx = [], pts = [];
  const vx = SX + 3.4, vz = SZ + 2.7, gx = vx + 1.15;
  bengala(fx, vx - 0.38, 0.3, vz + 0.2); flor(fx, vx + 0.42, 1.0, vz + 0.3);
  if (f >= si) coracoes(fx, gx, 1.9, vz, f);
  if (f >= oi) explosao(fx, vx, 1.3, vz - 0.4, pr(f, oi, oi + 20), 2.4);
  const gente = [ator(VOCE(1), vx, vz, { expr: f >= vo ? "dazed" : "grin", pose: f >= vo ? "cheeks" : "carry", blink: pis(f, 1), look: 1 }, { scale: 0.8, seed: 3, roll: 0.08 }),
    ator(MENINA, gx, vz - 0.1, { expr: f >= si ? "smile_closed" : "neutral", pose: f >= si ? "cheeks" : undefined, blink: pis(f, 8), look: -1 }, { scale: 0.85, seed: 11 })];
  let cam = { pos: [gx + 0.2, 1.4, vz + 2.2], look: [gx, 1.35, vz], fov: 42 };
  if (f >= si + 20) cam = { pos: [vx + 0.6, 1.5, vz + 3.6], look: [vx + 0.6, 1.2, vz], fov: 48 };
  if (f >= vo) cam = punch({ pos: [vx, 1.35, vz + 2.0], look: [vx, 1.3, vz], fov: 42 }, f, oi, 0.2);
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, vo, 1.2), foco: [vx, 1.2, vz], gente, fx, pts });
}

// 9 — corre pra casa, o dedo velho não estala mais
export function corre(c) {
  const { f } = c, co = c.em("corre", c.a + 6), es = c.em("estala", c.b - 60), fx = [], pts = [];
  const andou = pr(f, c.a, es - 10), vx = lerp(RX - 6, RX + 4, andou), vz = RZ + 2;
  bengala(fx, vx - 0.38, 0.3, vz + 0.2);
  if (f < es - 10) { velocidade(fx, vx - 0.7, 1.0, vz, -1); fumaca(fx, vx - 0.4, 0.15, vz, (f % 20) / 20, 0.6); }
  const gente = [ator(VOCE(1), vx, vz, { mode: f < es - 10 ? "stroll" : "stand", phase: f * 0.12, expr: f >= es ? "pained" : "nervous", pose: f >= es ? "lift" : undefined, blink: pis(f, 1), look: 0 }, { scale: 0.8, seed: 3, roll: 0.1 })];
  if (f >= es) { mao(fx, vx + 0.62, 1.12, vz + 0.5, 0, true); pensa(fx, "...", vx + 0.5, 2.1, vz, eo(pr(f, es + 10, es + 18)), 0.9); }
  const cam = f < es - 10 ? { pos: [vx + 0.5, 1.5, vz + 4.6], look: [vx + 0.4, 1.1, vz], fov: 48 } : { pos: [vx + 0.4, 1.35, vz + 2.0], look: [vx + 0.35, 1.3, vz], fov: 42 };
  return quadro({ luz: "day", sun: { az: 200, el: 45 }, cam: kick(cam, f, es, 0.8), foco: [vx, 1.1, vz], gente, fx, pts });
}

// 10 — tenta, tenta, esbarra na mesa: o feijão cai de novo
export function cai(c) {
  const { f } = c, eb = c.em("esbarra", c.a + 60), ca = c.em("cai", c.b - 25), fx = [], pts = [];
  const [vx, vz] = FOG, k = eo(pr(f, eb, ca + 6));
  pote(fx, vx + 0.45, lerp(1.05, 0.25, k), vz - 0.2, lerp(0, 2.2, k), 1 - k); if (k > 0) feijoes(fx, vx + 0.45, 1.05, vz - 0.2, k, 30, 2);
  bengala(fx, vx - 0.38, 0.3, vz + 0.2);
  if (f < eb) mao(fx, vx + 0.55, 1.1, vz + 0.5, 0, true);
  const gente = [ator(VOCE(1), vx - (f >= eb ? 0.2 : 0), vz, { expr: f >= ca ? "shock" : "pained", pose: f >= eb ? "cheeks" : "lift", blink: pis(f, 1), look: 1 }, { scale: 0.8, seed: 3, roll: f >= eb && f < ca ? 0.25 : 0.1 })];
  const cam = f < eb ? { pos: [vx + 0.2, 1.35, vz + 2.0], look: [vx + 0.15, 1.3, vz], fov: 42 } : { pos: [vx + 0.25, 1.25, vz + 3.4], look: [vx + 0.2, 0.95, vz], fov: 50 };
  return quadro({ interior: true, luz: "day", cam: shake(kick(cam, f, ca, 1.2), f, f >= ca && f < ca + 10 ? 0.7 : 0), foco: [vx, 1.0, vz], gente, fx, pts, flash: f >= ca && f < ca + 2 ? 0.3 : 0 });
}

// 11 — a mãe entra: "quem é esse senhor no meio do meu feijão?"
export function mae(c) {
  const { f } = c, gr = c.em("grita", c.a + 60), se = c.em("senhor", c.b - 40), fx = [], pts = [];
  const [vx, vz] = FOG, mx = lerp(PORTA[0] + 0.8, CX + 1.4, sm(pr(f, c.a, gr)));
  pote(fx, vx + 0.45, 0.25, vz - 0.2, 2.2, 0); feijoes(fx, vx + 0.45, 1.05, vz - 0.2, 1, 30, 2); manchas(fx, vx, vz, 1); bengala(fx, vx - 0.38, 0.3, vz + 0.2);
  if (f >= gr) { veia(fx, mx + 0.18, 2.05, CZ - 1.25, 1.1); balao(fx, "QUEM É?!", mx - 0.2, 2.5, CZ - 1.3, eo(pr(f, gr, gr + 6)), 1.4, "#e63946"); }
  const gente = [ator(MAE_R, mx, CZ - 1.6, { mode: f < gr ? "stroll" : "stand", phase: f * 0.07, expr: f >= gr ? "stern" : "neutral", pose: f >= gr ? "point" : undefined, blink: pis(f, 4), look: -1 }, { seed: 4 }),
    ator(VOCE(1), vx, vz, { expr: "nervous", pose: "cheeks", blink: pis(f, 1), look: 1 }, { scale: 0.8, seed: 3, roll: 0.1 })];
  if (f >= se) suor(fx, vx, 1.5, vz + 0.35, f, 0.85);
  let cam = { pos: [CX + 0.2, 1.7, CZ + 3.4], look: [CX, 1.2, CZ - 2], fov: 56 };
  if (f >= gr) cam = punch({ pos: [mx - 0.2, 1.7, CZ + 1.2], look: [mx, 1.6, CZ - 1.6], fov: 44 }, f, gr, 0.18);
  if (f >= se) cam = { pos: [vx + 0.3, 1.35, vz + 2.1], look: [vx + 0.3, 1.25, vz], fov: 42 };
  return quadro({ interior: true, luz: "day", cam: shake(cam, f, f >= gr && f < gr + 8 ? 0.7 : 0), foco: [mx, 1.3, CZ - 1.6], gente, fx, pts });
}

// 12 — final em loop: "sou eu, mãe... e o feijão tá no chão de novo"
export function fim(c) {
  const { f } = c, ma = c.em("mãe", c.a + 70), ch = c.em("chão", c.b - 15), fx = [], pts = [];
  const [vx, vz] = FOG;
  feijoes(fx, vx + 0.45, 1.05, vz - 0.2, 1, 30, 2); manchas(fx, vx, vz, 1); bengala(fx, vx - 0.38, 0.3, vz + 0.2); pote(fx, vx + 0.45, 0.25, vz - 0.2, 2.2, 0);
  suor(fx, vx, 1.5, vz + 0.35, f, 0.85);
  const gente = [ator(VOCE(1), vx, vz, { expr: f >= ma ? "smile_closed" : "neutral", blink: pis(f, 1), look: f >= ma ? 1 : 0 }, { scale: 0.8, seed: 3, roll: 0.1 }),
    ator(MAE_R, CX + 1.4, CZ - 1.6, { expr: f >= ma ? "shock" : "stern", pose: f >= ma ? "cheeks" : "point", blink: pis(f, 4), look: -1 }, { seed: 4 })];
  const cam = f < ch ? desliza({ t: pr(f, c.a, ch) }, { pos: [vx + 0.3, 1.35, vz + 1.9], look: [vx + 0.3, 1.25, vz], fov: 40 }, { pos: [vx + 0.3, 1.3, vz + 2.4], look: [vx + 0.3, 1.2, vz], fov: 42 }) : { pos: [vx + 0.6, 1.0, vz + 2.6], look: [vx + 0.5, 0.2, vz], fov: 50 };
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, ch, 1.0), foco: [vx, 1.0, vz], gente, fx, pts });
}
