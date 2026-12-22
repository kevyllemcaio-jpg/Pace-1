// "E se o seu professor fosse o vilão secreto da cidade?" — sala de aula, telão na cidade, laboratório secreto no porão
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, balao, explosao, fumaca, estrelas, raio, coracoes, pensa, placa, mascara, lupa, caderno, etiqueta, PROF, VILAO, POVO, ESCOLA, LAB } from "../../web/livre.js";
const [EX, , EZ] = ESCOLA, [LX, , LZ] = LAB;
const PFX = EX + 1.2, PFZ = EZ - 2.4; // professor na frente da lousa
const turma = (f, expr, pose) => [0, 1, 2, 3].map((i) => ator(POVO(i * 6 + 4), EX - 2.8 + (i % 2) * 5.6, EZ - 0.6 + Math.floor(i / 2) * 2.2, { expr: typeof expr === "function" ? expr(i) : expr, pose, blink: pis(f, i + 2), look: i % 2 ? -1 : 1 }, { scale: 0.74, seed: i + 8 }));
const duo = (c, f, xT, xK, z, eT, eK, pT, pK, s = 0.78) => [ator(c.H, xT, z, { expr: eT, pose: pT, blink: pis(f, 1), look: 1 }, { scale: s, seed: 3 }), ator(c.K, xK, z + 0.2, { expr: eK, pose: pK, blink: pis(f, 7), look: -1 }, { scale: s, seed: 7 })];
const vilao = (fx, f, x, z, opts = {}, ex = {}) => { mascara(fx, x, (ex.y || 0) - 0.16 * (ex.scale || 1), z + 0.03, ex.scale || 1); return ator(VILAO, x, z, { expr: "grin", blink: 0, ...opts }, { seed: 6, ...ex }); };

export function abre(c) {
  const { f } = c, vi = c.em("vilão", c.b - 30), pisca = f >= vi && Math.floor((f - vi) / 4) % 2 === 0, fx = [], pts = [];
  const gente = [...turma(f, "neutral"), ...duo(c, f, EX - 0.2, EX + 2.8, EZ + 1.9, "neutral", "neutral")];
  gente.push(pisca ? vilao(fx, f, PFX, PFZ, { pose: "up" }) : ator(PROF, PFX, PFZ, { expr: "smile", pose: "point", blink: pis(f, 6), look: -1 }, { seed: 6 }));
  const cam = desliza(c, { pos: [EX + 0.8, 1.7, EZ + 7.6], look: [EX + 0.8, 1.3, EZ - 1], fov: 48 }, { pos: [PFX - 0.1, 1.7, PFZ + 3.6], look: [PFX, 1.65, PFZ], fov: 40 });
  return quadro({ interior: true, dim: pisca ? 0.6 : 1, cam: kick(cam, f, vi, 1.2), foco: [PFX, 1.5, PFZ], gente, fx, pts, flash: f >= vi && f < vi + 2 ? 0.3 : 0 });
}
export function telao(c) {
  const { f } = c, te = c.em("telão", c.a + 15), fe = c.em("férias", c.b - 25), x = 46, z = 17, k = eo(pr(f, te, te + 10)), fx = [], pts = [];
  fx.push({ key: "telao", cw: 512, ch: 320, x, y: 4.6, z: z - 3, w: 6.4 * k + 0.01, h: 4 * k + 0.01, draw: (p) => { p.poly([[10, 10], [502, 10], [502, 310], [10, 310]], "#241726", 10); p.poly([[30, 30], [482, 30], [482, 290], [30, 290]], "#3d2b4f", 0); } });
  if (k > 0.9) { const v = vilao(fx, f, x, z - 2.9, { pose: Math.floor(f / 12) % 2 ? "up" : "point" }, { y: 2.9, scale: 1.4, noBlob: true }); c._v = v; if (f >= fe) placa(fx, "SEM FÉRIAS!", x, 3.2, z - 2.7, 3.0, "#ff3b5c", "#ffffff"); }
  const gente = [...[0, 1, 2, 3].map((i) => ator(POVO(i * 7 + 2), x - 2.4 + i * 1.6, z + 1 - (i % 2) * 0.6, { expr: f >= fe ? "pained" : "shock", pose: f >= fe ? "cheeks" : undefined, blink: 0 }, { scale: 0.88, seed: i + 4 })), ...duo(c, f, x - 0.6, x + 0.6, z + 2.6, "shock", "stern", undefined, "point", 0.82)];
  if (c._v && k > 0.9) gente.push(c._v);
  const cam = desliza(c, { pos: [x + 0.3, 1.6, z + 9.5], look: [x, 3.2, z - 3], fov: 54 }, { pos: [x + 0.3, 1.5, z + 8.6], look: [x, 3.6, z - 3], fov: 54 });
  return quadro({ luz: "golden", sun: { az: 230, el: 8 }, dim: 0.7, cam: kick(cam, f, te, 1), gente, fx, pts });
}
export function bigode(c) {
  const { f } = c, va = c.em("Válter", c.a + 40), fx = [], pts = [];
  const lado = f < va ? 0 : 1, x = lado ? PFX : LX, z = lado ? PFZ : LZ - 1.6;
  const gente = [lado ? ator(PROF, x, z, { expr: "smile", blink: pis(f, 6) }, { seed: 6 }) : vilao(fx, f, x, z, { expr: "grin" })];
  lupa(fx, x + 0.22, 1.36, z + 0.3, 0.3 + Math.sin(f * 0.2) * 0.02);
  const cam = desliza(c, { pos: [x, 1.6, z + 1.9], look: [x, 1.6, z], fov: 34 }, { pos: [x, 1.58, z + 1.5], look: [x, 1.58, z], fov: 32 });
  return quadro({ interior: true, dim: lado ? 1 : 0.6, cam: kick(cam, f, va, 1.2), foco: [x, 1.6, z], gente, fx, pts, over: etiqueta(lado ? "PROFESSOR VÁLTER" : "DOUTOR PROVA", f, lado ? va + 2 : c.a + 2, lado ? va + 40 : va - 2) });
}
export function investiga(c) {
  const { f } = c, x = EX - 2.2, z = EZ + 2.4, fx = [], pts = [];
  lupa(fx, x - 0.05, 1.2, z + 0.3, 0.4); caderno(fx, x + 1.25, 1.05, z + 0.45, 0.42);
  const gente = duo(c, f, x - 0.3, x + 0.9, z, "stern", "stern", "point", "carry", 0.8);
  const cam = desliza(c, { pos: [x + 0.3, 1.45, z + 5.0], look: [x + 0.3, 1.25, z], fov: 46 }, { pos: [x + 0.3, 1.4, z + 4.5], look: [x + 0.3, 1.3, z], fov: 46 });
  return quadro({ interior: true, cam, foco: [x + 0.3, 1.2, z], gente, fx, pts, over: etiqueta("INVESTIGAÇÃO", f, c.a + 6, c.b - 4) });
}
export function pista1(c) {
  const { f } = c, ro = c.em("roxa", c.a + 30), ca = c.em("capa", c.b - 30), fx = [], pts = [];
  fx.push({ key: "provaRoxa", cw: 384, ch: 512, x: EX + 0.15, y: 1.55, z: EZ + 2.2, w: 0.75, h: 1.0, draw: (p) => { p.poly([[10, 10], [374, 10], [374, 502], [10, 502]], "#fffdf5", 8); const g = p.g; g.strokeStyle = "#9ad0ff"; g.lineWidth = 4; for (let y = 90; y < 480; y += 44) { g.beginPath(); g.moveTo(30, y); g.lineTo(354, y); g.stroke(); } g.fillStyle = "#7b2cbf"; g.font = "900 120px Arial Black, Arial"; g.fillText("4,5", 110, 300); g.strokeStyle = "#7b2cbf"; g.lineWidth = 16; g.beginPath(); g.arc(190, 260, 130, 0, 7); g.stroke(); } });
  if (f >= ca) pensa(fx, "CAPA ROXA!", EX + 0.15, 2.55, EZ + 2.1, eo(pr(f, ca, ca + 8)), 1.5);
  const gente = duo(c, f, EX - 0.45, EX + 0.8, EZ + 2.6, f >= ro ? "shock" : "neutral", f >= ca ? "shock" : "stern", "carry", f >= ca ? "point" : undefined, 0.8);
  const cam = desliza(c, { pos: [EX + 0.15, 1.55, EZ + 6.6], look: [EX + 0.15, 1.55, EZ + 2.3], fov: 46 }, { pos: [EX + 0.15, 1.6, EZ + 6.1], look: [EX + 0.15, 1.7, EZ + 2.3], fov: 46 });
  return quadro({ interior: true, cam: kick(cam, f, ro, 1), foco: [EX + 0.15, 1.5, EZ + 2.3], gente, fx, pts });
}
export function pista2(c) {
  const { f } = c, ri = c.em("rindo", c.a + 20), fx = [], pts = [];
  balao(fx, "MUAHAHA... DIGO, BOM DIA!", PFX + 0.15, 2.55, PFZ + 0.1, eo(pr(f, ri - 6, ri)), 2.2, "#7b2cbf");
  const gente = [ator(PROF, PFX, PFZ, { expr: f >= ri ? "laugh" : "smile", pose: f >= ri ? "up" : undefined, blink: pis(f, 6), look: -1 }, { seed: 6 }), ...turma(f, f >= ri ? "shock" : "neutral"), ...duo(c, f, EX - 0.2, EX + 2.8, EZ + 1.9, f >= ri ? "stern" : "neutral", f >= ri ? "stern" : "neutral", f >= ri ? "point" : undefined, undefined)];
  const cam = desliza(c, { pos: [PFX - 0.2, 1.7, PFZ + 5.2], look: [PFX, 1.7, PFZ], fov: 44 }, { pos: [PFX - 0.2, 1.7, PFZ + 4.6], look: [PFX, 1.8, PFZ], fov: 44 });
  return quadro({ interior: true, cam: kick(cam, f, ri, 1), foco: [PFX, 1.6, PFZ], gente, fx, pts });
}
export function porao(c) {
  const { f } = c, x = LX - 3.6, z = LZ + 3, w = sm(pr(f, c.a, c.b)), fx = [], pts = [];
  lupa(fx, x - 0.4 + w * 1.6, 1.15, z + 0.3, 0.36);
  pts.push({ pos: [x + w * 1.6, 2.2, z + 1], col: "#ffe9a8", i: 1.6, d: 5 });
  const gente = duo(c, f, x - 0.4 + w * 1.6, x + 0.5 + w * 1.6, z, "nervous", "nervous", "point", "cheeks", 0.8).map((g) => ({ ...g, opts: { ...g.opts, mode: "stroll", phase: f * 0.15 } }));
  gente.push(ator(VILAO, LX + 0.6, LZ - 2.6, { mode: "stroll", phase: f * 0.2, expr: "grin", blink: 0 }, { seed: 6 }));
  const cam = desliza(c, { pos: [x + 0.6, 1.5, z + 4], look: [x + 1.2, 1.3, z - 2], fov: 46 }, { pos: [x + 2, 1.4, z + 3.6], look: [x + 2.4, 1.3, z - 2], fov: 46 });
  return quadro({ interior: true, dim: 0.45, cam, foco: [x + 1, 1.2, z], gente, fx, pts, over: etiqueta("PORÃO", f, c.a + 4, c.a + 50) });
}
export function maquina(c) {
  const { f } = c, ma = c.em("máquina", c.a + 10), ex = c.em("extra", c.b - 30), fx = [], pts = [];
  pts.push({ pos: [LX, 2.4, LZ - 2], col: "#3ad6ff", i: 2.2, d: 8 });
  if (f >= ex) balao(fx, "MUAHAHA!", LX + 1.0, 2.75, LZ - 1.6, eo(pr(f, ex, ex + 5)), 1.5, "#7b2cbf");
  const gente = [vilao(fx, f, LX + 0.4, LZ - 1.8, { pose: f >= ex ? "up" : "point", expr: f >= ex ? "laugh" : "grin" }), ...duo(c, f, LX - 1.5, LX - 0.6, LZ + 1.6, "shock", "shock", "cheeks", undefined, 0.8)];
  const cam = desliza(c, { pos: [LX - 0.4, 1.8, LZ + 6.6], look: [LX, 1.9, LZ - 3], fov: 50 }, { pos: [LX - 0.2, 1.6, LZ + 5.6], look: [LX + 0.2, 1.9, LZ - 2], fov: 48 });
  return quadro({ interior: true, dim: 0.55, cam: kick(cam, f, ma, 1.2), foco: [LX, 1.6, LZ - 1], gente, fx, pts });
}
export { tiraMascara as mascara };
function tiraMascara(c) {
  const { f } = c, de = c.em("desligou", c.a + 10), ma = c.em("máscara", c.b - 26), k = eo(pr(f, ma, ma + 10)), fx = [], pts = [];
  if (f >= de && f < de + 20) { explosao(fx, LX, 1.2, LZ - 2.1, pr(f, de, de + 16), 1.8, "#3ad6ff"); for (let i = 0; i < 2; i++) raio(fx, pts, [LX - 0.6 + i * 1.2, 1, LZ - 2.2], [LX - 0.3 + i * 0.6, 2.2, LZ - 2.3], f, i); }
  if (f >= de) fumaca(fx, LX, 1.2, LZ - 2.2, ((f - de) * 0.03) % 1, 1.2);
  const vx = LX + 0.4, vz = LZ - 0.6;
  if (k < 1) mascara(fx, vx, -0.16, vz + 0.03); else fx.push({ key: "mascaraVoa", cw: 256, ch: 96, x: vx - 0.9, y: 2.4, z: vz + 0.2, w: 0.62, h: 0.23, rot: 0.6, draw: (p) => { p.poly([[8, 30], [248, 30], [236, 80], [150, 70], [128, 50], [106, 70], [20, 80]], "#241726", 0); p.ell(80, 52, 22, 13, "#fff", 0); p.ell(176, 52, 22, 13, "#fff", 0); } });
  const gente = [ator(VILAO, vx, vz, { expr: f >= ma ? "shock" : f >= de ? "nervous" : "grin", pose: f >= ma ? "cheeks" : undefined, blink: 0 }, { seed: 6 }),
    ator(c.H, vx - 0.75, vz + 0.6, { expr: f >= ma ? "stern" : "stern", pose: f >= ma ? "up" : "point", blink: pis(f, 1), look: 1 }, { scale: 0.8, seed: 3 }),
    ator(c.K, LX - 1.6, LZ - 1.2, { expr: f >= de ? "grin" : "stern", pose: f >= de ? "up" : "point", blink: pis(f, 7) }, { scale: 0.8, seed: 7 })];
  const cam = desliza(c, { pos: [LX - 0.4, 1.7, LZ + 5.4], look: [LX - 0.3, 1.5, LZ - 1.2], fov: 46 }, { pos: [vx - 0.2, 1.7, vz + 2.6], look: [vx - 0.2, 1.6, vz], fov: 38 }, 0.2 * pr(f, c.a, ma - 20) + 0.8 * pr(f, ma - 20, ma + 6));
  return quadro({ interior: true, dim: f >= de ? 0.75 : 0.55, cam: shake(kick(cam, f, ma, 1.4), f, f >= de && f < de + 12 ? 0.8 : 0), foco: [vx, 1.5, vz], gente, fx, pts, flash: f >= de && f < de + 3 ? [0.5, 0.3, 0.1][f - de] : 0 });
}
export function fim(c) {
  const { f } = c, po = c.em("pouquinho", c.b - 30), fx = [], pts = [];
  if (f < po) coracoes(fx, PFX, 2.2, PFZ + 0.1, f); else balao(fx, "SÓ UM POUQUINHO!", EX - 0.3, 2.3, EZ + 2.0, eo(pr(f, po - 4, po + 2)), 1.6, "#2E86F0");
  const gente = [ator(PROF, PFX, PFZ, { expr: "smile_closed", pose: f >= po ? "cheeks" : "up", blink: 1, look: -1 }, { seed: 6 }), ...turma(f, "laugh"), ...duo(c, f, EX - 0.2, EX + 2.8, EZ + 1.9, f >= po ? "nervous" : "smile", "grin", undefined, f >= po ? "point" : "up")];
  const cam = desliza(c, { pos: [EX + 0.8, 1.7, EZ + 7.6], look: [EX + 0.8, 1.3, EZ - 1], fov: 48 }, { pos: [EX + 0.8, 1.6, EZ + 6.8], look: [EX + 0.8, 1.35, EZ - 0.8], fov: 48 });
  return quadro({ interior: true, luz: "golden", cam, foco: [EX + 0.8, 1.3, EZ], gente, fx, pts });
}
