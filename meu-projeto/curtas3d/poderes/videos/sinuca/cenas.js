// "e se você pausasse o mundo na sinuca com seu tio!?" — tudo no barzinho novo (BAR), 6 cenas, poder azul elétrico.
// Sem texto no cenário. Mundo pausado = tudo desbotado/azulado, menos quem não pausa (você e a mãe), com recorte.
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, fumaca, estrelas, MAE, BAR, BAR_BOLAS } from "../../web/livre.js";

const [BX, , BZ] = BAR, MX = BX + 0.5, MZ = BZ - 0.6, TOP = 0.86, R = 0.065;
const TIO = { jacket: "#e9c46a", pants: "#4a3b2a", boots: "#3a2a20", hat: "hair", hair: "#2b1a10", moustache: "#2b1a10", skin: "#d9a27a", build: "stout" };
const MAE_A = { ...MAE, jacket: "#e76f51", dress: "#e76f51" }; // mãe de avental laranja

// ---------- bolas 3D ----------
// layout base (dx, dz relativos ao centro da mesa); null = encaçapada/escondida
const BASE = { 0: [-0.85, 0.12], 1: [0.35, -0.3], 2: [0.62, 0.28], 3: [0.95, -0.12], 8: [1.05, 0.5] };
function bolas(pos) {
  BAR_BOLAS.v.forEach((m, i) => { const p = pos[i]; if (!p) { m.position.set(MX, -5, MZ); return; } m.position.set(MX + p[0], TOP + R + (p[2] || 0), MZ + p[1]); });
}
const rola = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k), k > 0.85 ? -(k - 0.85) * 0.6 : 0];

// ---------- câmera / projeção para recortar quem não pausa ----------
function proj(cam, P) {
  const [px, py, pz] = cam.pos, [lx, ly, lz] = cam.look; let fx = lx - px, fy = ly - py, fz = lz - pz; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const qx = P[0] - px, qy = P[1] - py, qz = P[2] - pz, X = qx * rx + qz * rz, Y = qx * ux + qy * uy + qz * uz, Z = qx * fx + qy * fy + qz * fz;
  const t = Math.tan((cam.fov * Math.PI) / 360); return { x: 540 + (X / (Z * t * 0.5625)) * 540, y: 960 - (Y / (Z * t)) * 960, s: 960 / (Z * t) };
}
const buraco = (cam, x, z, s = 0.85) => { const c = proj(cam, [x, 0.95 * s, z]); return { x: c.x, y: c.y, rx: c.s * 0.5 * s, ry: c.s * 1.02 * s }; };
const congela = (k, furos = []) => (g) => {
  if (k <= 0) return; const N = 7;
  // recorte com borda suave: N camadas, cada uma fora de uma elipse um pouco maior
  for (let i = 0; i < N; i++) {
    const e = 1 + i * 0.055; g.save(); g.beginPath(); g.rect(0, 0, 1080, 1920); for (const h of furos) { g.moveTo(h.x + h.rx * e, h.y); g.ellipse(h.x, h.y, h.rx * e, h.ry * e, 0, 0, 7); } g.clip("evenodd");
    g.globalCompositeOperation = "saturation"; g.fillStyle = `rgba(128,128,128,${(0.88 * k) / N})`; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(${255 - (105 * k) / N},${255 - (70 * k) / N},255,1)`; g.fillRect(0, 0, 1080, 1920); g.restore();
  }
  g.save(); const gr = g.createRadialGradient(540, 960, 700, 540, 960, 1250); gr.addColorStop(0, "rgba(60,140,255,0)"); gr.addColorStop(1, `rgba(60,140,255,${0.45 * k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); g.restore();
};
const punch = (cam, f, at, a = 0.18) => (at == null || f < at ? cam : { ...cam, fov: cam.fov * (1 - a * eo(pr(f, at, at + 4))) });

// ---------- objetos (cartões) ----------
function taco(fx, x, y, z, rot, key = "taco") {
  fx.push({ key, cw: 512, ch: 48, x, y, z, w: 1.5, h: 0.14, rot, draw: (p) => { const g = p.g; const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "#3a1d0e"); gr.addColorStop(0.55, "#c98b4a"); gr.addColorStop(1, "#f1d3a1"); g.fillStyle = gr; g.strokeStyle = "#241726"; g.lineWidth = 5; g.beginPath(); g.moveTo(6, 10); g.lineTo(490, 19); g.lineTo(490, 29); g.lineTo(6, 38); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#2E86F0"; g.fillRect(490, 18, 16, 12); } });
}
function suor(fx, x, y, z, f, s = 1) {
  for (let i = 0; i < 3; i++) { const ph = ((f * 0.05 + i / 3) % 1), sx = (i - 1) * 0.28 * s; fx.push({ key: "gota", cw: 96, ch: 128, x: x + sx + Math.sign(sx || 1) * ph * 0.25, y: y + 0.15 * s - ph * 0.35 + Math.sin(ph * 3) * 0.1, z, w: 0.11 * s, h: 0.15 * s, draw: (p) => { const g = p.g; g.fillStyle = "#8fd8ff"; g.strokeStyle = "#241726"; g.lineWidth = 7; g.beginPath(); g.moveTo(48, 8); g.bezierCurveTo(90, 70, 84, 120, 48, 120); g.bezierCurveTo(12, 120, 6, 70, 48, 8); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(36, 86, 9, 14, 0, 0, 7); g.fill(); } }); }
}
function copo(fx, x, y, z, rot = 0) {
  fx.push({ key: "copo", cw: 160, ch: 256, x, y, z, w: 0.2, h: 0.32, rot, draw: (p) => { const g = p.g; g.fillStyle = "rgba(255,255,255,.55)"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.moveTo(20, 20); g.lineTo(140, 20); g.lineTo(125, 240); g.lineTo(35, 240); g.closePath(); g.fill(); g.fillStyle = "#f4a300"; g.beginPath(); g.moveTo(28, 80); g.lineTo(132, 80); g.lineTo(125, 236); g.lineTo(35, 236); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(80, 62, 62, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(20, 20); g.lineTo(140, 20); g.lineTo(125, 240); g.lineTo(35, 240); g.closePath(); g.stroke(); } });
}
function gotas(fx, x, y, z) { for (let i = 0; i < 5; i++) fx.push({ key: "gotaC", cw: 64, ch: 64, x: x - 0.2 + i * 0.1, y: y + 0.12 + ((i * 37) % 5) * 0.04, z, w: 0.05, h: 0.05, draw: (p) => { const g = p.g; g.fillStyle = "#ffc233"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fill(); g.stroke(); } }); }
function relogio(fx, x, y, z, ang) {
  fx.push({ key: "relogio" + Math.round(ang * 20), cw: 256, ch: 256, x, y, z, w: 0.55, h: 0.55, draw: (p) => { const g = p.g; g.fillStyle = "#fffdf5"; g.strokeStyle = "#241726"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke(); g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); g.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.stroke(); } g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 70); g.stroke(); g.strokeStyle = "#e63946"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ang) * 92, 128 - Math.cos(ang) * 92); g.stroke(); } });
}
function chinelo(fx, x, y, z, rot) {
  fx.push({ key: "chinelo", cw: 256, ch: 384, x, y, z, w: 0.26, h: 0.39, rot, draw: (p) => { const g = p.g; g.fillStyle = "#2E86F0"; g.strokeStyle = "#241726"; g.lineWidth = 12; g.beginPath(); g.ellipse(128, 200, 92, 170, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#FFD21F"; g.beginPath(); g.ellipse(128, 200, 70, 148, 0, 0, 7); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 22; g.beginPath(); g.moveTo(128, 110); g.lineTo(60, 200); g.moveTo(128, 110); g.lineTo(196, 200); g.stroke(); g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 110); g.lineTo(60, 200); g.moveTo(128, 110); g.lineTo(196, 200); g.stroke(); } });
}
const veia = (fx, x, y, z, s = 1) => fx.push({ key: "veia", cw: 128, ch: 128, x, y, z, w: 0.2 * s, h: 0.2 * s, draw: (p) => { const g = p.g; g.strokeStyle = "#e63946"; g.lineWidth = 16; g.lineCap = "round"; for (const [a, b, c, d] of [[20, 50, 50, 20], [78, 20, 108, 50], [20, 78, 50, 108], [78, 108, 108, 78]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(64, 64, c, d); g.stroke(); } } });

// posições fixas dos personagens
const TIOX = MX + 1.85, TIOZ = MZ + 0.75, VX = MX - 0.95, VZ = MZ + 1.25;

// 1 — GANCHO: tio rindo com o taco, você suando olhando a bola
export function abre(c) {
  const { f } = c, ri = c.em("rindo", c.b - 25), ci = c.em("cinquenta", c.a + 20), fx = [], pts = [];
  bolas(BASE);
  taco(fx, TIOX - 0.35, 1.05, TIOZ + 0.15, -0.9, "tacoTio");
  suor(fx, VX, 1.62, VZ + 0.35, f, 0.85);
  const gente = [ator(TIO, TIOX, TIOZ, { expr: f >= ri ? "laugh" : "grin", pose: f >= ri ? "cheeks" : "point", blink: pis(f, 5), look: -1 }, { seed: 5 }),
    ator(c.H, VX, VZ, { expr: f >= ci ? "nervous" : "neutral", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const W = { pos: [920.95, 1.95, 208.0], look: [920.95, 1.1, 200.3], fov: 54 }, V = { pos: [VX + 0.3, 1.5, VZ + 2.5], look: [VX + 0.2, 1.3, VZ], fov: 44 };
  const cam = f < ri - 2 ? desliza({ t: pr(f, c.a + 60, ri - 2) }, W, V) : punch({ pos: [TIOX - 0.3, 1.8, TIOZ + 2.9], look: [TIOX - 0.2, 1.6, TIOZ], fov: 46 }, f, ri - 2, 0.15);
  return quadro({ interior: true, luz: "golden", sun: { az: 200, el: 40 }, cam, foco: f < ri - 2 ? [VX, 1.2, VZ] : [TIOX, 1.4, TIOZ], gente, fx, pts });
}

// 2 — PODER: fecha o olho, mundo congela (copo no ar, tio congelado rindo, relógio parado)
export function poder(c) {
  const { f } = c, ol = c.em("olho", c.a + 12), mu = c.em("mundo", c.a + 40), dz = c.em("dez", c.b - 20), fx = [], pts = [];
  const k = eo(pr(f, mu - 2, mu + 6)), parado = f >= mu;
  bolas(BASE);
  const sec = parado ? 2.1 : 2.1 - (mu - f) * 0.105;
  relogio(fx, BX - 2.2, 2.85, BZ - 4.3, sec);
  const cy = parado ? 1.75 : lerp(1.2, 1.75, sm(pr(f, c.a, mu)));
  copo(fx, TIOX - 0.45, cy, TIOZ + 0.3, parado ? 0.5 : 0.5 * sm(pr(f, c.a, mu))); if (parado) gotas(fx, TIOX - 0.45, cy, TIOZ + 0.3);
  taco(fx, TIOX - 0.35, 1.05, TIOZ + 0.15, -0.9, "tacoTio");
  if (f >= ol) aura(fx, pts, VX, 0, VZ, f, "agua", lerp(0.6, 1.15, k), 2.0);
  if (k > 0) pts.push({ pos: [VX, 1.4, VZ + 0.6], col: "#4aa3ff", i: 2.5 * k, d: 5 });
  const gente = [ator(TIO, TIOX, TIOZ, { expr: "laugh", pose: "up", blink: 0, look: -1 }, { seed: 5 }),
    ator(c.H, VX, VZ, { expr: f >= dz ? "grin" : f >= ol ? "smile_closed" : "nervous", pose: f >= mu ? "lift" : undefined, blink: f >= ol && f < mu + 6 ? 1 : pis(f, 1), look: 0 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [VX + 0.25, 1.45, VZ + 2.3], look: [VX + 0.25, 1.35, VZ], fov: 44 }, { pos: [920.9, 1.95, 207.8], look: [920.9, 1.15, 200.3], fov: 52 }, sm(pr(f, mu + 4, mu + 40)));
  const cm = shake(punch(cam, f, mu, 0.1), f, f >= mu && f < mu + 8 ? 0.7 : 0);
  return quadro({ interior: true, luz: "golden", sun: { az: 200, el: 40 }, cam: cm, foco: [VX, 1.2, VZ], gente, fx, pts, flash: f >= mu && f < mu + 3 ? [0.5, 0.3, 0.12][f - mu] : 0, over: congela(k, [buraco(cm, VX, VZ, 0.85)]) });
}

// 3 — REGRA: você anda entre os congelados e ajeita a bola com a mão; despausou, ninguém viu
export function regra(c) {
  const { f } = c, me = c.em("mexe", c.a + 30), de = c.em("despausou", c.a + 60), er = c.em("era", c.b - 15), fx = [], pts = [];
  const k = 1 - eo(pr(f, de - 2, de + 5));
  // você caminha até a bola amarela e empurra pra caçapa do meio de baixo
  const andar = sm(pr(f, c.a, me)), vx = lerp(VX, MX + 0.35, andar), vz = lerp(VZ, MZ + 1.05, andar);
  const leva = sm(pr(f, me, de - 6)), b1 = rola(BASE[1], [0, 0.66], leva);
  bolas({ ...BASE, 1: leva >= 1 ? null : [b1[0], b1[1] + 0, b1[2]] });
  copo(fx, TIOX - 0.45, 1.75, TIOZ + 0.3, 0.5); if (k > 0.5) gotas(fx, TIOX - 0.45, 1.75, TIOZ + 0.3);
  taco(fx, TIOX - 0.35, 1.05, TIOZ + 0.15, -0.9, "tacoTio");
  if (k > 0) aura(fx, pts, vx, 0, vz, f, "agua", 0.9 * k + 0.2, 2.0);
  const tioOpts = k > 0.5 ? { expr: "laugh", pose: "up", blink: 0 } : { expr: f >= er ? "shock" : "dazed", pose: "cheeks", blink: pis(f, 5) };
  const gente = [ator(TIO, TIOX, TIOZ, { ...tioOpts, look: -1 }, { seed: 5 }),
    ator(c.H, vx, vz, { mode: andar > 0 && andar < 1 ? "stroll" : "stand", phase: f * 0.07, expr: f >= er ? "nervous" : f >= de ? "smile_closed" : "grin", pose: f >= me && f < de ? "carry" : f >= de && f < er ? "point" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  if (f >= de && f < de + 14) fumaca(fx, MX, TOP + 0.1, MZ + 0.66, pr(f, de, de + 14), 0.5);
  const cam = desliza(c, { pos: [921, 2.6, 207.4], look: [921, 0.95, 200.0], fov: 52 }, { pos: [921, 2.4, 206.8], look: [921, 1.0, 200.0], fov: 52 });
  const cm = punch(cam, f, er, 0.12);
  return quadro({ interior: true, luz: "golden", sun: { az: 200, el: 40 }, cam: cm, foco: [vx, 1.0, vz], gente, fx, pts, flash: f >= de && f < de + 2 ? 0.3 : 0, over: congela(k, [buraco(cm, vx, vz, 0.85)]) });
}

// 4 — ESCALADA: uma, duas, três bolas, cada uma com pausa; tio coçando a cabeça
export function escala(c) {
  const { f } = c, b1 = c.em("uma", c.a + 6), b2 = c.em("duas", c.a + 26), b3 = c.em("tres", c.a + 46), no = c.em("novo", c.a + 70), ca = c.em("cabeça", c.b - 30), fx = [], pts = [];
  const caiu = (at) => sm(pr(f, at - 8, at));
  const p2 = rola(BASE[2], [1.28, 0.63], caiu(b1)), p3 = rola(BASE[3], [1.28, -0.63], caiu(b2)), p8 = rola(BASE[8], [0, 0.66], caiu(b3));
  bolas({ 0: [-0.85, 0.12], 2: caiu(b1) >= 1 ? null : p2, 3: caiu(b2) >= 1 ? null : p3, 8: caiu(b3) >= 1 ? null : p8 });
  // pisca pausa a cada bola e no "de novo"
  const pulso = [b1, b2, b3, no, no + 16].reduce((m, at) => Math.max(m, f >= at - 8 && f < at + 2 ? 1 - Math.abs(f - (at - 3)) / 6 : 0), 0);
  const plano = f < b2 ? 0 : f < b3 ? 1 : f < no ? 2 : 3; // corte seco de ângulo a cada batida
  const cams = [{ pos: [MX + 0.9, 2.1, MZ + 2.3], look: [MX + 1.0, TOP, MZ + 0.2], fov: 42 }, { pos: [MX + 2.7, 2.1, MZ - 0.2], look: [MX + 0.9, TOP, MZ - 0.4], fov: 44 },
    { pos: [MX - 0.1, 2.2, MZ + 2.4], look: [MX + 0.1, TOP, MZ + 0.3], fov: 44 }, { pos: [TIOX - 0.4, 1.75, TIOZ + 2.8], look: [TIOX - 0.2, 1.55, TIOZ], fov: 46 }];
  let cam = cams[plano]; if (plano === 3) cam = { ...cam, fov: cam.fov - 6 * sm(pr(f, no, c.b)) };
  if (plano === 3) { veia(fx, TIOX + 0.15, 2.05, TIOZ + 0.4, 1); if (f >= ca) estrelas(fx, TIOX, 2.3, TIOZ + 0.2, 0.9); }
  const gente = [ator(TIO, TIOX, TIOZ, { expr: plano < 3 ? "shock" : f >= ca ? "dazed" : "pained", pose: f >= ca ? "cheeks" : plano < 3 ? undefined : "point", blink: pis(f, 5), look: -1 }, { seed: 5 }),
    ator(c.H, plano === 3 ? TIOX - 1.6 : VX + 0.6, plano === 3 ? TIOZ + 0.3 : VZ - 0.1, { expr: "grin", pose: plano === 3 ? "point" : "up", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  if (pulso > 0) aura(fx, pts, plano === 3 ? TIOX - 1.6 : VX + 0.6, 0, plano === 3 ? TIOZ + 0.3 : VZ - 0.1, f, "agua", 1, 2.0);
  return quadro({ interior: true, luz: "golden", sun: { az: 200, el: 40 }, cam: kick(cam, f, [b1, b2, b3][plano] ?? ca, 1), foco: cam.look, gente, fx, pts, flash: pulso * 0.18, over: congela(pulso * 0.8, []) });
}

// 5 — CLÍMAX: tudo pausado... e a mãe entra andando normal, de chinelo na mão
export function mae(c) {
  const { f } = c, pb = c.em("problema", c.a + 20), nu = c.em("nunca", c.a + 40), en = c.em("entrar", c.b - 50), ch = c.em("chinelo", c.b - 25), fx = [], pts = [];
  bolas({ 0: [-0.85, 0.12], 1: [0.35, -0.3] });
  const anda = sm(pr(f, c.a, ch + 6)), mx = lerp(BX - 4.6, BX - 1.4, anda), mz = lerp(BZ + 1.6, BZ + 1.2, anda);
  chinelo(fx, mx + 0.42, 1.25, mz + 0.25, -0.5 + Math.sin(f * 0.25) * 0.15);
  copo(fx, TIOX - 0.45, 1.75, TIOZ + 0.3, 0.5); gotas(fx, TIOX - 0.45, 1.75, TIOZ + 0.3);
  taco(fx, VX + 0.55, 1.0, VZ + 0.1, 0.25, "tacoVoce");
  aura(fx, pts, VX, 0, VZ, f, "agua", f >= nu ? 0.5 : 1, 2.0);
  if (f >= nu) suor(fx, VX, 1.62, VZ + 0.35, f, 0.9);
  const gente = [ator(TIO, TIOX, TIOZ, { expr: "laugh", pose: "up", blink: 0, look: -1 }, { seed: 5 }),
    ator(c.H, VX, VZ, { expr: f >= nu ? "shock" : "grin", pose: f >= nu ? "cheeks" : "carry", blink: f >= nu ? 0 : pis(f, 1), look: -1 }, { scale: 0.85, seed: 3 }),
    ator(MAE_A, mx, mz, { mode: anda < 1 ? "stroll" : "stand", phase: f * 0.07, expr: "stern", pose: "point", blink: pis(f, 4), look: 1 }, { seed: 4 })];
  if (f >= ch) veia(fx, mx + 0.18, 2.05, mz + 0.35, 1.1);
  // primeiro você mirando; no "problema" corta pra mãe entrando; zoom de reação no "nunca"
  const A = { pos: [VX + 0.6, 1.4, VZ + 2.2], look: [VX + 0.3, 1.2, VZ], fov: 46 }, B = { pos: [mx + 0.55, 1.7, mz + 4.4], look: [mx + 0.55, 1.3, mz], fov: 50 }, C = { pos: [mx + 0.25, 1.75, mz + 2.6], look: [mx + 0.2, 1.55, mz], fov: 44 };
  let cam = f < pb ? A : desliza({ t: 0 }, B, C, sm(pr(f, en, ch)));
  cam = punch(cam, f, nu, 0.2);
  const furos = [buraco(cam, mx, mz, 1), buraco(cam, VX, VZ, 0.85)];
  return quadro({ interior: true, luz: "golden", sun: { az: 200, el: 40 }, cam: shake(cam, f, f >= ch && f < ch + 8 ? 0.8 : 0), foco: [mx, 1.3, mz], gente, fx, pts, over: congela(1, furos) });
}

// 6 — FINAL EM LOOP: mãe te puxa pela orelha, tio congelado rindo, a bola cai sozinha
export function fim(c) {
  const { f } = c, si = c.em("sinuca", c.b - 30), fx = [], pts = [];
  const sai = sm(pr(f, c.a, c.b)), mx = lerp(BX - 0.4, BX - 2.7, sai), mz = BZ + 1.4, vx = mx + 0.75;
  const rolou = sm(pr(f, si - 14, si + 4)), b1 = rola(BASE[1], [-1.28, -0.63], rolou);
  bolas({ 0: [-0.85, 0.12], 1: rolou >= 1 ? null : b1 });
  chinelo(fx, mx - 0.4, 1.2, mz + 0.25, 0.4);
  copo(fx, TIOX - 0.45, 1.75, TIOZ + 0.3, 0.5); gotas(fx, TIOX - 0.45, 1.75, TIOZ + 0.3);
  taco(fx, TIOX - 0.35, 1.05, TIOZ + 0.15, -0.9, "tacoTio");
  const gente = [ator(TIO, TIOX, TIOZ, { expr: "laugh", pose: "up", blink: 0, look: -1 }, { seed: 5 }),
    ator(MAE_A, mx, mz, { mode: "stroll", phase: f * 0.07, expr: "stern", pose: "point", blink: pis(f, 4), look: 1 }, { seed: 4 }),
    ator(c.H, vx, mz + 0.1, { mode: "stroll", phase: f * 0.07 + 0.5, expr: "pained", pose: "cheeks", blink: pis(f, 1), look: -1 }, { scale: 0.85, seed: 3, roll: 0.12 })];
  const cam = desliza(c, { pos: [920.7, 1.9, 207.2], look: [920.7, 1.15, 200.4], fov: 54 }, { pos: [919.3, 1.9, 207.2], look: [919.3, 1.15, 200.4], fov: 54 });
  const furos = [buraco(cam, mx, mz, 1), buraco(cam, vx, mz + 0.1, 0.85)];
  return quadro({ interior: true, luz: "golden", sun: { az: 200, el: 40 }, cam, foco: [mx, 1.2, mz], gente, fx, pts, over: congela(1, furos) });
}
