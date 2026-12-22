// "E se o Gojo e o Sukuna lutassem de verdade?" — luta no meio do cruzamento de Tóquio, domínios e Roxo
import { ator, pis, desliza, quadro, sm, pr, eo, ei, lerp, kick, shake, explosao, POVO, TOQUIO } from "../../web/livre.js";
import { glow, tinta, preto, junta, R, particulas, corteRisco, pedra, PEDACOS, DOMINIO, CIRCULO, anelEnergia, chamaBola, SUKU } from "../sukuna/cenas.js";
const GOJO = { jacket: "#14151b", pants: "#14151b", boots: "#0b0b10", skin: "#efc3a0", hat: "messy", hair: "#f1f4fa", limbs: "normal", golaAlta: "#0e0f14", iris: "#47c6ff", irisGlow: 1 };
const SS = 0.97, EY = 1.41 * SS;
const [CX, , CZ] = TOQUIO, X = CX, Z = CZ - 3;
const suku = (x, opts = {}, ex = {}) => ator(SUKU, x, ex.z ?? Z, { expr: "evil", blink: 0, look: 1, ...opts }, { scale: SS, seed: 31, ...ex });
const gojo = (x, opts = {}, ex = {}) => { const { venda = 1, ...o } = opts; return ator(venda < 1 ? { ...GOJO, venda } : GOJO, x, ex.z ?? Z, { expr: "smirk", blink: 0, look: -1, ...o }, { scale: SS, seed: 22, ...ex }); };
const AZUL = "70,170,255", VERM = "255,60,60", ROXO = "190,90,255";
const bola = (fx, x, y, z, w, rgb, nome) => { fx.push({ key: "bG" + nome, kind: "glow", cw: 256, ch: 256, x, y, z, w: w * 3, h: w * 3, draw: glow(rgb, 0.7) }); fx.push({ key: "bN" + nome, kind: "glow", cw: 256, ch: 256, x, y, z: z + 0.01, w, h: w, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 8, 128, 128, 120); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } }); };
const impacto = (fx, x, y, z, t, w = 1, rgb = "255,255,255") => { if (t <= 0 || t >= 1) return; fx.push({ key: "imp" + rgb + Math.round(t * 8), kind: "glow", cw: 256, ch: 256, x, y, z, w: w * (0.3 + t), h: w * (0.3 + t), draw: (p) => { const g = p.g; g.translate(128, 128); g.fillStyle = `rgba(${rgb},${1 - t})`; for (let i = 0; i < 10; i++) { g.rotate(0.628); g.beginPath(); g.moveTo(-8, 0); g.lineTo(0, -120); g.lineTo(8, 0); g.fill(); } g.beginPath(); g.arc(0, 0, 30 * (1 - t), 0, 7); g.fill(); } }); };
const infinito = (fx, x, y, z, t) => t > 0 && t < 1 && fx.push({ key: "inf" + Math.round(t * 8), kind: "glow", cw: 256, ch: 256, x, y, z, w: 1.0, h: 1.25, draw: (p) => { const g = p.g; for (let k = 0; k < 3; k++) { const r = 40 + ((t * 3 + k / 3) % 1) * 80; g.strokeStyle = `rgba(${AZUL},${0.6 * (1 - t) * (1 - r / 130)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(128, 128, r * 0.8, r, 0, 0, 7); g.stroke(); } } });
const rachaduras = (fx, x, z, k) => k > 0 && fx.push({ key: "racha", cw: 512, ch: 512, x, y: 0.03, z, w: 6 * k, h: 6 * k, flat: true, draw: (p) => { const g = p.g; g.strokeStyle = "#141018"; g.lineCap = "round"; g.translate(256, 256); for (let i = 0; i < 9; i++) { const a = i * 0.7 + R(i) * 0.4; let px = 0, py = 0; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); for (let j = 1; j < 5; j++) { px += Math.cos(a + (R(i, j) - 0.5)) * 55; py += Math.sin(a + (R(i, j) - 0.5)) * 55; g.lineTo(px, py); g.lineWidth = 12 - j * 2; } g.stroke(); } g.fillStyle = "rgba(20,16,24,.6)"; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); } });
const destrocos = (fx, x, z, t, n = 12, nome = "d") => { if (t <= 0 || t >= 1.5) return; for (let i = 0; i < n; i++) { const a = R(i, 3) * 6.28, v = 1 + R(i, 4) * 2; pedra(fx, x + Math.cos(a) * v * t, Math.max(0.06, 0.2 + t * (2.5 + R(i, 5) * 2) - t * t * 4), z + Math.sin(a) * v * t * 0.4, 0.12 + R(i, 6) * 0.14, t * 6 * (R(i, 7) - 0.5), nome + (i % 3)); } };
const fumacaNuvem = (fx, x, y, z, k, w = 3) => { if (k <= 0.02) return; for (let i = 0; i < 9; i++) fx.push({ key: "fum" + (i % 3), kind: "soft", cw: 128, ch: 128, x: x + (R(i) - 0.5) * w, y: y + R(i, 2) * w * 0.4, z: z + 0.2 + i * 0.01, w: w * 0.6 * (0.7 + R(i, 3) * 0.5), h: w * 0.6 * (0.7 + R(i, 3) * 0.5), draw: (p) => { const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, `rgba(150,145,150,${0.85 * k})`); gr.addColorStop(1, "rgba(150,145,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }); };
const VAZIO = (p) => { const g = p.g; g.fillStyle = "#03040a"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 4 ? "255,255,255" : AZUL},${0.4 + R(i, 2) * 0.6})`; g.beginPath(); g.arc(R(i) * 1024, R(i, 3) * 1024, 1 + R(i, 4) * 3, 0, 7); g.fill(); } const gr = g.createRadialGradient(512, 420, 10, 512, 420, 360); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.15, "rgba(160,220,255,.7)"); gr.addColorStop(0.5, "rgba(60,80,200,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = "rgba(200,230,255,.5)"; g.lineWidth = 3; for (let k = 1; k < 6; k++) { g.beginPath(); g.ellipse(512, 420, 70 * k, 22 * k, 0, 0, 7); g.stroke(); } };
const corte2 = (c, a) => c.f >= a; // utilitário

export function abre(c) {
  const { f } = c, r = f - c.a, fx = [], pts = [];
  particulas(fx, f, X - 1.0, Z + 0.2, 16, 0.8, "120,10,30"); particulas(fx, f, X + 1.0, Z + 0.2, 16, 0.8, AZUL);
  const gente = [suku(X - 1.0, { pose: "guarda" }), gojo(X + 1.0, { venda: 0, look: 0 })];
  let cam;
  if (r < 60) cam = desliza(c, { pos: [X, 7, Z + 14], look: [X, 1.2, Z], fov: 50 }, { pos: [X, 2.2, Z + 8], look: [X, 1.3, Z], fov: 48 }, sm(pr(f, c.a, c.a + 60)));
  else if (r < 100) cam = desliza(c, { pos: [X - 0.85, EY, Z + 1.6], look: [X - 1.0, EY - 0.05, Z], fov: 38 }, { pos: [X - 0.95, EY, Z + 1.3], look: [X - 1.0, EY - 0.05, Z], fov: 36 }, pr(f, c.a + 60, c.a + 100));
  else cam = desliza(c, { pos: [X + 0.85, EY, Z + 1.6], look: [X + 1.0, EY - 0.05, Z], fov: 38 }, { pos: [X + 0.95, EY, Z + 1.3], look: [X + 1.0, EY - 0.05, Z], fov: 36 }, pr(f, c.a + 100, c.b));
  return quadro({ cam, foco: [X, 1.3, Z], gente, fx, pts, flash: r === 60 || r === 100 ? 0.3 : 0 });
}
export function venda(c) {
  const { f } = c, v = c.em("venda", c.a + 20), so = c.em("sorri", v + 30), fx = [], pts = [];
  const tira = sm(pr(f, v - 6, v + 16));
  if (f < so) { const gente = [gojo(X + 1.0, { venda: tira, look: 0, pose: tira < 1 ? "towel" : undefined, expr: tira > 0.8 ? "smirk" : "neutral" })];
    if (tira >= 1) particulas(fx, f, X + 1.0, Z + 0.2, 12, 0.6, AZUL);
    return quadro({ cam: desliza(c, { pos: [X + 1.0, EY, Z + 1.5], look: [X + 1.0, EY, Z], fov: 36 }, { pos: [X + 1.0, EY, Z + 1.05], look: [X + 1.0, EY, Z], fov: 32 }, pr(f, c.a, so)), foco: [X + 1.0, EY, Z], gente, fx, pts, flash: f >= v + 14 && f < v + 17 ? 0.3 : 0 }); }
  particulas(fx, f, X - 1.0, Z + 0.2, 16, 0.7, "120,10,30");
  return quadro({ cam: desliza(c, { pos: [X - 1.0, EY, Z + 1.3], look: [X - 1.0, EY, Z], fov: 34 }, { pos: [X - 1.0, EY, Z + 1.0], look: [X - 1.0, EY, Z], fov: 32 }, pr(f, so, c.b)), foco: [X - 1.0, EY, Z], gente: [suku(X - 1.0, { look: 0 })], fx, pts });
}
export function choque(c) {
  const { f } = c, av = c.em("avançam", c.a + 15), im = c.em("impacto", av + 25), fx = [], pts = [], k = ei(pr(f, av, im));
  const xs = lerp(X - 1.0, X - 0.42, k), xg = lerp(X + 1.0, X + 0.42, k), bate = f >= im;
  const gente = [suku(xs, { pose: f >= av ? "soco" : "guarda", tilt: f >= av && !bate ? 12 : 0, mode: "stand" }), gojo(xg, { pose: f >= av ? "socoE" : "guarda", tilt: f >= av && !bate ? -12 : 0 })];
  if (bate) { impacto(fx, X, EY - 0.05, Z + 0.3, pr(f, im, im + 12), 2.4); anelEnergia(fx, X, 0.1, Z, pr(f, im, im + 22), "255,255,255", 10); rachaduras(fx, X, Z, sm(pr(f, im, im + 8))); destrocos(fx, X, Z + 0.3, (f - im) / 40, 14); }
  for (let i = 0; i < 6; i++) if (f >= av && !bate) corteRisco(fx, xs - 0.4 - i * 0.2, 0.9 + i * 0.12, Z + 0.1, 0.6, 0, 0.4, "vs" + i), corteRisco(fx, xg + 0.4 + i * 0.2, 0.9 + i * 0.12, Z + 0.1, 0.6, 0, 0.4, "vg" + i);
  const cam = bate ? desliza(c, { pos: [X, 0.8, Z + 4.2], look: [X, 1.1, Z], fov: 50 }, { pos: [X, 1.6, Z + 5.4], look: [X, 0.9, Z], fov: 52 }, sm(pr(f, im, c.b))) : desliza(c, { pos: [X, 1.2, Z + 6], look: [X, 1.2, Z], fov: 52 }, { pos: [X, 1.0, Z + 4.4], look: [X, 1.2, Z], fov: 50 }, pr(f, c.a, im));
  return quadro({ cam: shake(kick(cam, f, im, 1.4), f, bate && f < im + 20 ? 1.2 : 0), foco: [X, 1.2, Z], gente, fx, pts, flash: bate && f < im + 4 ? [0.8, 0.5, 0.3, 0.1][f - im] : 0 });
}
export function socos(c) {
  const { f } = c, fx = [], pts = [], golpes = ["Soco", "chute", "esquiva", "rápido", "acompanhar"].map((w, i) => c.em(w, c.a + 10 + i * 24));
  let i = golpes.filter((g) => f >= g).length - 1; if (i < 0) i = 0;
  const g0 = golpes[i], t = f - g0, ladoS = i % 2 === 0; // golpe do Sukuna nos pares, do Gojo nos ímpares
  const esq = i === 2 && t >= 0 && t < 14 ? Math.sin(pr(f, g0, g0 + 14) * Math.PI) * 0.35 : 0;
  const gente = [suku(X - 0.45 - (ladoS ? 0 : 0.08), { pose: ladoS ? (t < 8 ? "soco" : "guarda") : "bloqueio", tilt: ladoS && t < 6 ? 10 : -4, expr: "evil" }, { y: 0 }),
    gojo(X + 0.45 + esq + (ladoS ? 0.08 : 0), { pose: !ladoS ? (t < 8 ? "socoE" : "guarda") : i === 2 ? "guarda" : "bloqueio", tilt: !ladoS && t < 6 ? -10 : 4, expr: "smirk" }, { y: esq * 0.6 })];
  if (t >= 0 && t < 10 && i !== 2) impacto(fx, X + (ladoS ? 0.2 : -0.2), EY - 0.1 - (i === 1 ? 0.5 : 0), Z + 0.35, t / 10, 1.1);
  const ang = [[-0.9, 1.3, 2.6], [0.8, 0.9, 2.4], [0, 2.4, 3.2], [-0.5, 0.6, 2.2], [0.6, 1.6, 2.8]][i];
  const cam = { pos: [X + ang[0] + Math.sin(f * 0.07) * 0.1, ang[1], Z + ang[2] - (f - g0) * 0.008], look: [X, 1.15, Z], fov: 46 };
  return quadro({ cam: shake(kick(cam, f, g0, 0.9), f, t >= 0 && t < 8 ? 0.6 : 0), foco: [X, 1.2, Z], gente, fx, pts, flash: t >= 0 && t < 2 && i !== 2 ? 0.3 : 0 });
}
export function cortes(c) {
  const { f } = c, co = c.em("cortes", c.a + 15), pa = c.em("param", co + 30), bl = c.em("bloqueia", pa + 40), fx = [], pts = [], xs = X - 1.0, xg = X + 1.0;
  for (let k = 0; k < 7; k++) { const t0 = co + k * 4, t = pr(f, t0, pa); const xx = lerp(xs + 0.6, xg - 0.55, ei(t)); if (f >= t0) corteRisco(fx, xx, 0.7 + k * 0.17, Z + 0.15, 0.9, -0.5 + (k % 3) * 0.5, f < pa ? 0.25 : 0.25 + pr(f, pa + 20, pa + 40) * 0.75, "c" + k); }
  if (f >= pa - 4) for (let k = 0; k < 3; k++) infinito(fx, xg - 0.5, 1.2, Z + 0.2, ((f - pa + k * 10) % 30) / 30);
  const gente = [suku(xs, { pose: f >= co ? "point" : "guarda" }), gojo(xg, { pose: f >= bl ? "towel" : undefined, expr: "smirk" })];
  const cam = f < pa ? desliza(c, { pos: [X - 1.2, 1.3, Z + 3.8], look: [X, 1.2, Z], fov: 50 }, { pos: [X, 1.2, Z + 3.6], look: [X + 0.6, 1.2, Z], fov: 48 }, pr(f, c.a, pa)) : desliza(c, { pos: [X + 0.9, 1.3, Z + 2.4], look: [xg - 0.3, 1.25, Z], fov: 44 }, { pos: [X + 1.3, 1.35, Z + 2.0], look: [xg - 0.2, 1.3, Z], fov: 42 }, pr(f, pa, c.b));
  return quadro({ cam: kick(cam, f, pa, 0.6), foco: [xg, 1.3, Z], gente, fx, pts, over: tinta(`rgba(${AZUL},${f >= pa && f < pa + 10 ? 0.12 : 0})`) });
}
export function azul(c) {
  const { f } = c, az = c.em("Azul", c.a + 15), go = c.em("golpe", az + 30), fx = [], pts = [], xg = X + 0.9;
  const puxa = sm(pr(f, az, go - 3)), voa = pr(f, go, go + 26), xs = f < go ? lerp(X - 1.0, xg - 0.55, puxa) : lerp(xg - 0.55, X - 3.6, eo(voa));
  const ys = f >= go ? Math.sin(voa * Math.PI) * 1.2 : 0;
  if (f >= az - 5 && f < go + 4) { bola(fx, xs + 0.1, 1.1, Z + 0.3, 0.35 + Math.sin(f * 0.6) * 0.05, AZUL, "az"); for (let i = 0; i < 8; i++) { const a = f * 0.3 + i * 0.78; fx.push({ key: "azp", kind: "glow", cw: 64, ch: 64, x: xs + 0.1 + Math.cos(a) * 0.5, y: 1.1 + Math.sin(a) * 0.5, z: Z + 0.32, w: 0.08, h: 0.08, draw: glow(AZUL) }); } }
  if (f >= go) { impacto(fx, xg - 0.35, EY - 0.1, Z + 0.35, pr(f, go, go + 12), 2); }
  if (f >= go + 24) { fumacaNuvem(fx, X - 3.6, 0.5, Z - 0.5, 1 - pr(f, go + 40, c.b + 30), 3); destrocos(fx, X - 3.6, Z, (f - go - 24) / 40, 10, "e"); }
  const gente = [suku(xs, { pose: f >= go ? "dor" : "fly", expr: f >= go ? "shock" : "evil", tilt: f >= go ? -25 : 0 }, { y: ys }), gojo(xg, { pose: f >= go - 4 ? "socoE" : "point", look: -1 })];
  const cam = f < go ? desliza(c, { pos: [X - 0.4, 1.3, Z + 4.2], look: [X - 0.2, 1.2, Z], fov: 52 }, { pos: [X, 1.2, Z + 3.4], look: [X + 0.2, 1.2, Z], fov: 50 }, pr(f, c.a, go)) : desliza(c, { pos: [X - 0.6, 1.6, Z + 7.5], look: [X - 1.4, 1.3, Z], fov: 58 }, { pos: [X - 1.6, 1.5, Z + 7.5], look: [X - 2.4, 1.1, Z], fov: 58 }, sm(pr(f, go, c.b)));
  return quadro({ cam: shake(kick(cam, f, go, 1.3), f, f >= go && f < go + 14 ? 1 : f >= go + 24 && f < go + 34 ? 0.8 : 0), foco: [X, 1.2, Z], gente, fx, pts, flash: f >= go && f < go + 3 ? [0.6, 0.35, 0.15][f - go] : 0 });
}
export function fogo(c) {
  const { f } = c, ri = c.em("rindo", c.a + 10), fl = c.em("flecha", ri + 30), il = c.em("ilumina", fl + 25), fx = [], pts = [], xg = X + 1.0, xs = lerp(X - 4, X - 1.0, sm(pr(f, c.a, ri + 10)));
  const t = pr(f, fl, il), ax = lerp(xs + 0.6, xg - 0.5, ei(t));
  if (f >= fl - 12 && f < il) { if (f < fl) chamaBola(fx, xs + 0.45, EY - 0.05, Z + 0.3, 0.3, f, "fh"); else { chamaBola(fx, ax, EY - 0.05, Z + 0.3, 0.45, f, "fa"); fx.push({ key: "rastro" + (f % 3), kind: "glow", cw: 256, ch: 64, x: ax - 0.8, y: EY - 0.05, z: Z + 0.29, w: 1.6, h: 0.25, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(255,120,30,0)"); gr.addColorStop(1, "rgba(255,200,80,.95)"); g.fillStyle = gr; g.fillRect(0, 16, 256, 32); } }); } pts.push({ pos: [f < fl ? xs + 0.4 : ax, EY, Z + 0.8], col: "#ff8a2a", i: 6, d: 7 }); }
  if (f >= il) { explosao(fx, xg - 0.3, 1.2, Z + 0.4, pr(f, il, il + 22), 5, "#ffb347"); infinito(fx, xg - 0.5, 1.2, Z + 0.5, pr(f, il, il + 20)); }
  const k = f >= il ? 1 - pr(f, il + 8, il + 40) : 0;
  const gente = [suku(xs, { pose: f >= fl - 12 ? "point" : "dor", expr: "evil", mode: f < ri + 10 ? "march" : "stand", phase: f * 0.05 }), gojo(xg, { pose: f >= il ? "bloqueio" : "guarda", expr: f >= il ? "stern" : "smirk" })];
  const cam = f < il ? desliza(c, { pos: [X - 2.4, 1.3, Z + 4.2], look: [X - 1.4, 1.3, Z], fov: 50 }, { pos: [X - 0.5, 1.3, Z + 4.6], look: [X + 0.2, 1.3, Z], fov: 52 }, pr(f, c.a, il)) : desliza(c, { pos: [X, 2.0, Z + 7], look: [X + 0.5, 1.6, Z], fov: 56 }, { pos: [X, 2.6, Z + 8.5], look: [X + 0.5, 2, Z], fov: 58 }, pr(f, il, c.b));
  return quadro({ cam: shake(cam, f, f >= il && f < il + 18 ? 1 : 0), foco: [X, 1.3, Z], gente, fx, pts, flash: f >= il && f < il + 4 ? [0.7, 0.45, 0.25, 0.1][f - il] : 0, over: tinta(`rgba(255,140,40,${k * 0.22})`) });
}
export function dominios(c) {
  const { f } = c, ex = c.em("expandem", c.a + 10), sa = c.em("Santuário", ex + 30), vz = c.em("Vazio", sa + 20), fx = [], pts = [], xs = X - 1.0, xg = X + 1.0;
  const a = sm(pr(f, ex, sa)), b = sm(pr(f, ex + 8, vz));
  if (a > 0) { fx.push({ key: "dom0", cw: 1024, ch: 1024, x: X - 2.1, y: 2.6, z: Z - 4, w: 4.4 * a + 0.01, h: 5.2, draw: (p) => DOMINIO(p, 0) }); fx.push({ key: "circulo", kind: "glow", cw: 1024, ch: 1024, x: xs, y: 0.06, z: Z, w: 2.6 * a, h: 2.6 * a, flat: true, rot: f * 0.01, draw: (p) => CIRCULO(p, 0.95) }); }
  if (b > 0) fx.push({ key: "vazio", cw: 1024, ch: 1024, x: X + 2.1, y: 2.6, z: Z - 4, w: 4.4 * b + 0.01, h: 5.2, draw: VAZIO });
  particulas(fx, f, xs, Z + 0.2, 20, 0.9, "200,20,40"); particulas(fx, f, xg, Z + 0.2, 20, 0.9, AZUL);
  if (f >= vz) for (let k = 0; k < 2; k++) { anelEnergia(fx, X, 1.2, Z + 0.1, ((f - vz + k * 12) % 24) / 24, k ? AZUL : VERM, 5); }
  const gente = [suku(xs, { pose: f >= ex ? "abre" : "guarda", look: 0 }), gojo(xg, { pose: f >= ex ? "point" : "guarda", look: 0 })];
  const cam = desliza(c, { pos: [X, 1.4, Z + 4.2], look: [X, 1.3, Z], fov: 54 }, { pos: [X, 2.2, Z + 6.2], look: [X, 2.0, Z - 2], fov: 58 }, sm(pr(f, c.a, c.b)));
  return quadro({ dim: lerp(1, 0.6, Math.max(a, b)), cam: shake(cam, f, f >= vz ? 0.35 : 0), foco: [X, 1.3, Z], gente, fx, pts, flash: f === sa || f === vz ? 0.35 : 0, over: preto(Math.max(a, b) * 0.15) });
}
export function roxo(c) {
  const { f } = c, ju = c.em("junta", c.a + 15), rx = c.em("Roxo", ju + 30), fx = [], pts = [], xg = X + 0.9, xs = X - 1.1, hy = EY - 0.1;
  const m = sm(pr(f, ju, ju + 18)), sx = lerp(0.5, 0, m);
  if (f < rx) { if (m < 1) { bola(fx, xg - sx, hy, Z + 0.35, 0.22, AZUL, "a1"); bola(fx, xg + sx, hy, Z + 0.36, 0.22, VERM, "v1"); } else bola(fx, xg - 0.35, hy, Z + 0.37, 0.3 + pr(f, ju + 18, rx) * 0.35, ROXO, "r1"); }
  const t = pr(f, rx, rx + 14);
  if (f >= rx) { const bx = lerp(xg - 0.4, xs - 1, t); fx.push({ key: "feixe", kind: "glow", cw: 512, ch: 128, x: (xg - 0.4 + bx) / 2, y: hy, z: Z + 0.38, w: Math.abs(xg - 0.4 - bx) + 0.6, h: 0.9 * (1 - pr(f, rx + 20, rx + 40)) + 0.01, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, `rgba(${ROXO},0)`); gr.addColorStop(0.5, "rgba(255,240,255,1)"); gr.addColorStop(1, `rgba(${ROXO},0)`); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); } }); }
  if (f >= rx + 10) { explosao(fx, xs, 1.4, Z + 0.3, pr(f, rx + 10, rx + 40), 9, "#c38bff"); destrocos(fx, xs, Z + 0.3, (f - rx - 10) / 40, 16, "r"); rachaduras(fx, xs, Z, 1); }
  const close = f < rx;
  const gente = [suku(xs, { pose: f >= rx + 8 ? "dor" : "guarda", expr: f >= rx + 8 ? "shock" : "evil" }), gojo(xg, { pose: f < ju + 18 ? "abre" : "socoE", look: -1, expr: "smirk" })];
  const cam = close ? desliza(c, { pos: [xg, EY - 0.05, Z + 2.2], look: [xg - 0.15, EY - 0.1, Z], fov: 42 }, { pos: [xg - 0.2, EY - 0.05, Z + 1.7], look: [xg - 0.2, EY - 0.1, Z], fov: 40 }, pr(f, c.a, rx)) : desliza(c, { pos: [X - 0.2, 1.4, Z + 7.5], look: [X - 0.6, 1.4, Z], fov: 58 }, { pos: [X - 0.2, 2.2, Z + 9.5], look: [X - 0.8, 1.8, Z], fov: 60 }, pr(f, rx, c.b));
  return quadro({ cam: shake(cam, f, f >= rx + 10 && f < rx + 34 ? 1.3 : 0), foco: [X, 1.3, Z], gente, fx, pts, flash: f >= rx + 10 && f < rx + 15 ? [0.9, 0.7, 0.45, 0.25, 0.1][f - rx - 10] : 0, over: tinta(`rgba(${ROXO},${f >= rx ? (1 - pr(f, rx + 20, c.b)) * 0.25 : 0})`) });
}
export function fumaca(c) {
  const { f } = c, fx = [], pts = [], k = 1 - sm(pr(f, c.a, c.a + 50)), xs = X - 0.9, xg = X + 0.9;
  fumacaNuvem(fx, X - 0.4, 0.4, Z, k, 6); rachaduras(fx, xs, Z, 1);
  const gente = [suku(xs, { pose: "guarda", expr: "evil" }), gojo(xg, { pose: "guarda", expr: "smirk" })];
  particulas(fx, f, xs, Z + 0.2, 12, 0.7, "120,10,30"); particulas(fx, f, xg, Z + 0.2, 12, 0.7, AZUL);
  const cam = desliza(c, { pos: [X - 0.2, 1.0, Z + 6.5], look: [X - 0.2, 1.3, Z], fov: 50 }, { pos: [X - 0.2, 1.2, Z + 4.6], look: [X - 0.2, 1.3, Z], fov: 50 });
  return quadro({ cam: kick(cam, f, c.em("pé", c.b - 12), 0.6), foco: [X, 1.3, Z], gente, fx, pts });
}
export function final(c) {
  const { f } = c, fx = [], pts = [], r = f - c.a;
  particulas(fx, f, X - 0.6, Z + 0.2, 14, 0.7, "120,10,30"); particulas(fx, f, X + 0.6, Z + 0.2, 14, 0.7, AZUL);
  const gente = [suku(X - 0.6, { look: 0, expr: "evil" }), gojo(X + 0.6, { look: 0, expr: "smirk" })];
  const cam = desliza(c, { pos: [X, 1.25, Z + 4.2], look: [X, 1.3, Z], fov: 46 }, { pos: [X, EY - 0.1, Z + 2.9], look: [X, EY - 0.15, Z], fov: 44 });
  return quadro({ cam, foco: [X, 1.3, Z], gente, fx, pts, over: (g) => { if (r > c.b - c.a - 12) { g.fillStyle = `rgba(0,0,0,${(r - (c.b - c.a - 12)) / 12})`; g.fillRect(0, 0, 1080, 1920); } } });
}
