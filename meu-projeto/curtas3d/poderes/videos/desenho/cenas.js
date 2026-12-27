// "E se tudo que você desenhasse virasse real?" — quarto, sala de aula, cidade à noite com dragão de giz
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, balao, explosao, fumaca, estrelas, chamas, coracoes, rabisco, caderno, placa, PROF, POVO, ESCOLA } from "../../web/livre.js";
const QX = 200.7, QZ = 200.6; // Tyk no quarto
const [EX, , EZ] = ESCOLA, TX = EX, TZ = EZ + 1.9; // Tyk na carteira do meio
const DX = 18, DZ = 6; // rua onde o dragão ataca
const DRG = (f, a) => [DX - 3.2 + Math.sin(f * 0.04) * 0.6, 6 + Math.sin(f * 0.13) * 0.4, DZ - 9]; // na frente dos prédios, cabeça perto do centro // dragão no céu
const salaAula = (f, expr, pose) => [0, 1, 2, 3].map((i) => ator(POVO(i * 6 + 4), EX - 2.8 + (i % 2) * 5.6, EZ - 0.6 + Math.floor(i / 2) * 2.2, { expr: typeof expr === "function" ? expr(i) : expr, pose, blink: pis(f, i + 2), look: i % 2 ? -1 : 1 }, { scale: 0.74, seed: i + 8 }));

export function abre(c) {
  const { f } = c, r = c.em("real", c.b - 30), k = eo(pr(f, r, r + 12)), fx = [], pts = [];
  caderno(fx, QX + 0.32, 1.05, QZ + 0.2, 0.6);
  rabisco(fx, "dragao", QX + 0.35 + k * 0.4, 1.0 + k * 0.5, QZ + 0.1, 0.6 + k * 1.4, 1, f);
  if (k > 0) aura(fx, pts, QX + 0.6, 1.0, QZ, f, "ouro", 0.6 * k, 1.6);
  const cam = desliza(c, { pos: [QX + 0.3, 1.5, QZ + 4.4], look: [QX + 0.2, 1.3, QZ], fov: 44 }, { pos: [QX + 0.3, 1.45, QZ + 3.0], look: [QX + 0.3, 1.45, QZ], fov: 42 });
  return quadro({ interior: true, cam: kick(cam, f, r, 1), foco: [QX, 1.3, QZ], gente: [ator(c.H, QX - 0.2, QZ, { expr: k > 0 ? "shock" : "smile", pose: "carry", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })], fx, pts });
}
export function pizza(c) {
  const { f } = c, sa = c.em("saiu", c.a + 25), go = c.em("gosto", c.a + 60), k = eo(pr(f, sa, sa + 12)), fx = [], pts = [];
  caderno(fx, QX + 0.32, 1.05, QZ + 0.2, 0.6);
  rabisco(fx, "pizza", lerp(QX + 0.35, QX + 0.1, k), lerp(1.0, 1.35, k), QZ + 0.3, lerp(0.3, 0.55, k), f >= go ? 0.7 : 1);
  if (f >= go) estrelas(fx, QX - 0.2, 2.0, QZ, 0.5);
  const cam = desliza(c, { pos: [QX + 0.1, 1.5, QZ + 2.6], look: [QX + 0.1, 1.5, QZ], fov: 40 }, { pos: [QX + 0.1, 1.55, QZ + 2.2], look: [QX + 0.1, 1.55, QZ], fov: 38 });
  return quadro({ interior: true, cam: kick(cam, f, go, 1), foco: [QX, 1.4, QZ], gente: [ator(c.H, QX - 0.2, QZ, { expr: f >= go ? "pained" : f >= sa ? "laugh" : "smile", pose: f >= sa ? "fork" : "carry", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })], fx, pts });
}
export function cachorro(c) {
  const { f } = c, ca = c.em("cachorro", c.a + 20), k = eo(pr(f, ca, ca + 10)), pulo = Math.abs(Math.sin(f * 0.25)) * 0.25 * k, fx = [], pts = [];
  rabisco(fx, "cachorro", QX + 0.7, pulo, QZ + 0.4, 1.1 * k, 1);
  if (f >= c.em("melhor", c.a + 50)) coracoes(fx, QX + 0.2, 1.9, QZ + 0.3, f);
  const cam = desliza(c, { pos: [QX + 0.4, 1.3, QZ + 4.2], look: [QX + 0.3, 1.0, QZ], fov: 44 }, { pos: [QX + 0.5, 1.2, QZ + 3.6], look: [QX + 0.4, 1.0, QZ], fov: 44 });
  return quadro({ interior: true, cam, foco: [QX + 0.3, 1, QZ], gente: [ator(c.H, QX - 0.4, QZ, { expr: k > 0 ? "laugh" : "smile", pose: k > 0 ? "up" : "carry", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })], fx, pts });
}
export function ponte(c) {
  const { f } = c, po = c.em("ponte", c.a + 20), fu = c.em("fugir", c.a + 45), k = eo(pr(f, po, po + 12)), w = sm(pr(f, fu, c.b)), fx = [], pts = [];
  rabisco(fx, "ponte", lerp(TX + 0.6, TX + 2.6, k), lerp(0.8, 0.4, k), TZ - 0.8, lerp(0.4, 4.2, k), 1);
  placa(fx, "PROVA", TX, 0.98, TZ - 0.35, 0.5, "#ffffff");
  const tx = lerp(TX, TX + 2.6, w), ty = w > 0 ? Math.sin(w * Math.PI) * 0.9 + w * 0.3 : 0;
  const gente = [ator(c.H, tx, TZ, { mode: w > 0 && w < 1 ? "stroll" : "stand", phase: f * 0.3, expr: w > 0 ? "grin" : "smile", pose: w > 0 ? undefined : "point", blink: pis(f, 1), look: 1 }, { y: ty, scale: 0.78, seed: 3, noBlob: ty > 0.05 }),
    ator(PROF, EX + 1.8, EZ - 3, { expr: w > 0 ? "shock" : "neutral", pose: w > 0 ? "point" : undefined, blink: pis(f, 6), look: -1 }, { seed: 6 }), ...salaAula(f, w > 0 ? "shock" : "neutral")];
  const cam = desliza(c, { pos: [EX + 0.6, 1.6, EZ + 7.2], look: [EX + 0.6, 1.1, EZ], fov: 48 }, { pos: [EX + 1.3, 1.5, EZ + 6.6], look: [EX + 1.2, 1.2, EZ], fov: 48 });
  return quadro({ interior: true, cam: kick(cam, f, po, 1), foco: [TX + 1, 1, TZ], gente, fx, pts });
}
export function confisca(c) {
  const { f } = c, co = c.em("confiscou", c.a + 12), k = eo(pr(f, co, co + 8)), fx = [], pts = [];
  const px = EX + 0.75, pz = TZ - 0.5; caderno(fx, lerp(TX + 0.1, px + 0.5, k), lerp(1.0, 0.95, k), lerp(TZ + 0.2, pz + 0.25, k), 0.45);
  const cam = desliza(c, { pos: [EX + 0.4, 1.55, TZ + 4.2], look: [EX + 0.35, 1.35, TZ - 0.3], fov: 44 }, { pos: [EX + 0.35, 1.5, TZ + 3.6], look: [EX + 0.35, 1.4, TZ - 0.3], fov: 42 });
  return quadro({ interior: true, cam: kick(cam, f, co, 1), foco: [EX + 0.3, 1.3, TZ], gente: [ator(c.H, TX - 0.3, TZ, { expr: f >= co ? "pained" : "nervous", pose: f >= co ? "cheeks" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.78, seed: 3 }),
    ator(PROF, px, pz, { expr: f >= co ? "grin" : "stern", pose: f >= co ? "carry" : "point", blink: pis(f, 6), look: -1 }, { seed: 6 })], fx, pts });
}
export function dragao(c) {
  const { f } = c, dr = c.em("dragão", c.a + 15), k = eo(pr(f, dr, dr + 20)), d = DRG(f), fx = [], pts = [];
  rabisco(fx, "dragao", d[0], d[1] - 4 * k, d[2], 16 * k + 0.01, 1, f);
  const gente = [0, 1, 2].map((i) => ator(POVO(i * 5 + 3), DX - 2 + i * 2, DZ + 1 - (i % 2), { expr: k > 0 ? "shock" : "neutral", pose: k > 0 ? (i % 2 ? "cheeks" : "point") : undefined, blink: 0 }, { scale: 0.88, seed: i + 4 }));
  gente.push(ator(c.H, DX + 0.3, DZ + 2.5, { expr: "shock", blink: 0, look: 0 }, { scale: 0.82, seed: 3 }));
  const cam = desliza(c, { pos: [DX + 0.6, 1.2, DZ + 9], look: [DX + 0.8, 4.5, DZ - 9], fov: 60 }, { pos: [DX + 0.6, 0.9, DZ + 8], look: [DX + 0.8, 6.5, DZ - 9], fov: 62 });
  return quadro({ luz: "golden", sun: { az: 240, el: 6 }, dim: 0.6, cam: shake(cam, f, k > 0 && k < 1 ? 1 : 0.3), gente, fx, pts });
}
export function fogo(c) {
  const { f } = c, cu = c.em("cuspiu", c.a + 10), d = DRG(f), fx = [], pts = [];
  rabisco(fx, "dragao", d[0], d[1] - 4, d[2], 16, 1, f);
  for (let i = 0; i < 5; i++) { const x = DX - 8 + i * 5, z = DZ - 8 - (i % 2) * 6; if (f > cu + i * 5) { chamas(fx, pts, x, 0, z, f + i * 7, 2.2); fumaca(fx, x, 3, z, ((f - cu) * 0.03 + i * 0.2) % 1, 4); } }
  if (f >= cu && f < cu + 20) for (let i = 0; i < 3; i++) fx.push({ key: "baforada" + i, kind: "glow", cw: 256, ch: 256, x: lerp(d[0] + 4.6, DX - 4, (f - cu) / 20 + i * 0.1), y: lerp(d[1] + 6.2, 1, (f - cu) / 20), z: lerp(d[2] + 0.5, DZ - 6, (f - cu) / 20), w: 5, h: 5, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 5, 128, 128, 120); gr.addColorStop(0, "rgba(255,230,120,1)"); gr.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  explosao(fx, DX, 2, DZ - 8, pr(f, cu + 18, cu + 34), 6);
  const cam = desliza(c, { pos: [DX - 1, 4, DZ + 14], look: [DX + 0.6, 5.5, DZ - 9], fov: 58 }, { pos: [DX - 0.4, 3.4, DZ + 12.5], look: [DX + 0.8, 5.5, DZ - 9], fov: 58 });
  return quadro({ luz: "golden", sun: { az: 240, el: 6 }, dim: 0.55, cam: shake(cam, f, 0.8), gente: [ator(c.H, DX - 1, DZ + 3, { expr: "shock", pose: "cheeks", blink: 0 }, { scale: 0.85, seed: 3 })], fx, pts, flash: f >= cu + 18 && f < cu + 21 ? 0.3 : 0 });
}
export function capricho(c) {
  const { f } = c, gz = c.em("giz", c.a + 15), ca = c.em("capricho", c.b - 30), d = DRG(f), fx = [], pts = [];
  rabisco(fx, "dragao", d[0], d[1] - 4, d[2], 16, 1, f); chamas(fx, pts, DX - 6, 0, DZ - 9, f, 2);
  fx.push({ key: "folhaGrande", cw: 256, ch: 256, x: DX + 0.7, y: 0.05, z: DZ + 2.2, w: 1.0, h: 0.7, draw: (p) => p.poly([[8, 8], [248, 8], [248, 248], [8, 248]], "#fffdf5", 8) });
  if (f >= ca) { aura(fx, pts, DX, 0, DZ + 2.4, f, "ouro", eo(pr(f, ca, ca + 10))); rabisco(fx, "borracha", DX + 0.7, 0.1, DZ + 2.3, 0.9 * eo(pr(f, ca, ca + 10)), 1); }
  const cam = desliza(c, { pos: [DX + 0.15, 1.5, DZ + 7.4], look: [DX + 0.15, 1.0, DZ + 2.4], fov: 44 }, { pos: [DX + 0.15, 1.4, DZ + 6.6], look: [DX + 0.15, 1.0, DZ + 2.4], fov: 42 });
  return quadro({ luz: "golden", sun: { az: 240, el: 6 }, dim: 0.65, cam: kick(cam, f, ca, 1), foco: [DX, 1, DZ + 2.4], gente: [ator(c.H, DX - 0.4, DZ + 2.4, { mode: f >= gz && f < ca ? "sit" : "stand", expr: f >= ca ? "grin" : "stern", pose: f >= gz ? "point" : undefined, blink: pis(f, 1), look: 1 }, { y: f >= gz && f < ca ? 0.15 : 0, scale: 0.85, seed: 3 })], fx, pts });
}
export function borracha(c) {
  const { f } = c, ap = c.em("apaguei", c.a + 25), d = DRG(f), k = sm(pr(f, ap, ap + 26)), fx = [], pts = [];
  const bx = lerp(d[0] - 14, d[0] + 10, k), by = d[1] - 4 + Math.sin(k * 18) * 2;
  if (k < 0.75) rabisco(fx, "dragao", d[0], d[1] - 4, d[2], 16 * (1 - sm(pr(k, 0.35, 0.75))) + 0.01, 1, f);
  rabisco(fx, "borracha", bx, by, d[2] + 2, 11, 1); aura(fx, pts, bx, by + 3, d[2] + 2, f, "ouro", 1.4, 10);
  if (k > 0.3 && k < 0.9) for (let i = 0; i < 4; i++) fumaca(fx, d[0] + (i - 1.5) * 4, d[1] + (i % 2) * 3, d[2] + 1, ((f - ap) * 0.05 + i * 0.25) % 1, 4);
  const fe = k >= 1, cam = desliza(c, { pos: [DX + 0.5, 1.2, DZ + 9.5], look: [DX + 0.6, 6, d[2]], fov: 62 }, { pos: [DX + 0.5, 1.2, DZ + 9], look: [DX + 0.6, 5.5, d[2]], fov: 62 });
  return quadro({ luz: "golden", sun: { az: 240, el: 8 }, dim: lerp(0.6, 0.95, k), cam: shake(cam, f, k > 0 && k < 1 ? 0.7 : 0), gente: [ator(c.H, DX, DZ + 3, { expr: fe ? "laugh" : "stern", pose: "up", blink: pis(f, 1) }, { scale: 0.85, seed: 3 }), ...[0, 1].map((i) => ator(POVO(i * 9 + 2), DX - 1.6 + i * 3.4, DZ + 2, { expr: fe ? "laugh" : "shock", pose: fe ? "up" : "cheeks", blink: pis(f, i) }, { scale: 0.85, seed: i + 5 }))], fx, pts });
}
export function fim(c) {
  const { f } = c, bo = c.em("bonito", c.b - 30), fx = [], pts = [];
  caderno(fx, TX + 0.5, 0.85, TZ + 0.2, 0.45); if (f >= bo - 6) balao(fx, "CAPRICHA!", EX + 1.0, 2.45, EZ - 2.8, eo(pr(f, bo - 6, bo)), 1.4, "#2E86F0");
  const gente = [ator(c.H, TX, TZ, { expr: f >= bo ? "nervous" : "grin", pose: "carry", blink: pis(f, 1), look: 1 }, { scale: 0.78, seed: 3 }),
    ator(PROF, EX + 1.4, EZ - 2.6, { expr: f >= bo ? "grin" : "smile", pose: f >= bo ? "point" : "up", blink: pis(f, 6), look: -1 }, { seed: 6 }), ...salaAula(f, "laugh")];
  const cam = desliza(c, { pos: [EX + 0.8, 1.7, EZ + 7.4], look: [EX + 0.7, 1.2, EZ - 0.6], fov: 48 }, { pos: [EX + 0.7, 1.5, EZ + 6.2], look: [EX + 0.7, 1.3, EZ - 0.6], fov: 46 });
  return quadro({ interior: true, luz: "golden", cam, foco: [EX + 0.7, 1.2, EZ], gente, fx, pts });
}
