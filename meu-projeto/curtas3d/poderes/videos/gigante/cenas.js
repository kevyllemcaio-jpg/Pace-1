// "E se você crescesse um metro por hora?" — Kairo gigante: quarto, porta de casa, avenida, montanhas, tempestade
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, balao, explosao, estrelas, raio, chuva, coracoes, rabisco, placa, etiqueta, POVO, MAE, PROF, PORTA } from "../../web/livre.js";
const GX = 40, GZ = 74; // Kairo gigante atrás da praça (sem prédios); câmera na avenida olhando +z
const povo = (f, x, z, expr, pose, n = 6, esc = 0.9) => Array.from({ length: n }, (_, i) => ator(POVO(i * 7 + 1), x - n * 0.6 + i * 1.2, z + (i % 2) * 0.8, { expr: typeof expr === "function" ? expr(i) : expr, pose: typeof pose === "function" ? pose(i) : pose, blink: pis(f, i) }, { scale: esc, seed: i + 10 }));
const hora = (txt, c) => etiqueta(txt, c.f, c.a + 2, c.a + 60);

export function acorda(c) {
  const { f } = c, cr = c.em("crescendo", c.a + 20), s = lerp(0.85, 1.45, sm(pr(f, cr, c.b))), fx = [], pts = [];
  if (f >= cr) estrelas(fx, 199.6, 0.6 + 1.6 * s, 199.6, 0.5);
  const cam = desliza(c, { pos: [200.1, 1.5, 205.2], look: [199.9, 1.3, 199.8], fov: 46 }, { pos: [200.1, 1.6, 205.6], look: [199.9, 1.6, 199.8], fov: 50 });
  return quadro({ interior: true, cam, foco: [199.8, 1.3, 199.6], gente: [ator(c.H, 199.6, 199.6, { mode: "sit", expr: f >= cr ? "shock" : "dazed", blink: f < cr ? 0.6 : 0, look: 0.3 }, { y: 0.6, scale: s, seed: 3, noBlob: true })], fx, pts, over: hora("7:00", c) });
}
export function porta(c) {
  const { f } = c, [px, , pz] = PORTA, po = c.em("porta", c.a + 30), fx = [], pts = [], esp = f >= po ? Math.sin(f * 0.6) * 0.04 : 0;
  if (f >= po) estrelas(fx, px, 3.4, pz + 0.3, 0.7);
  const gente = [ator(c.H, px, pz + 0.2 + esp, { expr: f >= po ? "pained" : "nervous", pose: f >= po ? "cheeks" : undefined, blink: pis(f, 1) }, { scale: 1.9, seed: 3, roll: f >= po ? 0.12 : 0 }),
    ator(MAE, px + 2.1, pz + 1.5, { expr: f >= po ? "shock" : "nervous", pose: f >= po ? "cheeks" : undefined, blink: pis(f, 6), look: -1 }, { seed: 6 })];
  const cam = desliza(c, { pos: [px + 1.2, 1.8, pz + 9], look: [px + 0.6, 2.4, pz], fov: 46 }, { pos: [px + 1.0, 1.6, pz + 8], look: [px + 0.6, 2.6, pz], fov: 48 });
  return quadro({ cam: kick(cam, f, po, 1.2), foco: [px, 2, pz], gente, fx, pts, over: hora("8:00", c) });
}
export function aula(c) {
  const { f } = c, x = 30, z = -9, fx = [], pts = []; // em frente aos prédios do lado sul
  placa(fx, "2 + 2 = ?", x + 2.6, 2.7, -12.2, 1.6, "#2f5d50", "#ffffff");
  const gente = [ator(c.H, x, z, { mode: "sit", expr: "smile", pose: f > c.em("janela", c.a + 30) ? "up" : undefined, blink: pis(f, 1), look: 1 }, { scale: 4.2, seed: 3 }),
    ator(PROF, x + 4.2, z - 1.5, { expr: "nervous", pose: "point", blink: pis(f, 6), look: -1 }, { seed: 6 }), ...povo(f, x + 4.8, z - 0.2, "shock", undefined, 3, 0.75)];
  const cam = desliza(c, { pos: [x + 3, 2.2, z + 16], look: [x + 2, 4.5, z - 2], fov: 50 }, { pos: [x + 3.4, 2.0, z + 14], look: [x + 2, 4.8, z - 2], fov: 50 });
  return quadro({ cam, foco: [x + 2, 4, z], gente, fx, pts, over: hora("10:00", c) });
}
export function almoco(c) {
  const { f } = c, x = GX, z = GZ, qu = c.em("quarenta", c.a + 30), fo = c.em("fome", c.a + 70), fx = [], pts = [];
  for (let i = 0; i < 6; i++) rabisco(fx, "pizza", x + 3 + (i % 3) * 1.6, Math.floor(i / 3) * 0.9, z - 4, 1.4, f >= qu ? 1 : 0);
  const gente = [ator(c.H, x, z, { expr: f >= fo ? "pained" : f >= qu ? "laugh" : "smile", pose: f >= fo ? "cheeks" : f >= qu ? "fork" : undefined, blink: pis(f, 1), look: 0.6 }, { scale: 6.5, seed: 3 }),
    ator(c.K, x + 4, z - 5, { expr: f >= fo ? "shock" : "grin", pose: f >= fo ? "cheeks" : "up", blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 })];
  if (f >= fo) balao(fx, "MAIS?!", x + 4.6, 2.1, z - 4.8, eo(pr(f, fo, fo + 6)), 1.2);
  const cam = desliza(c, { pos: [x + 5, 1.4, z - 15], look: [x + 2.5, 5, z], fov: 54 }, { pos: [x + 5.5, 1.2, z - 13], look: [x + 2.5, 6.5, z], fov: 56 });
  return quadro({ cam, foco: [x + 3, 3, z - 3], gente, fx, pts, over: hora("12:00", c) });
}
export function predios(c) {
  const { f } = c, x = GX, z = GZ, jo = c.em("joelho", c.a + 30), gr = c.em("gritava", c.a + 60), fx = [], pts = [];
  if (f >= gr) { balao(fx, "SAI DAQUI!", x + 5, 3.0, z - 26, eo(pr(f, gr, gr + 6)), 3.2); balao(fx, "GIGANTE!", x - 4, 2.6, z - 25, eo(pr(f, gr + 6, gr + 12)), 2.8, "#2E86F0"); }
  const gente = [ator(c.H, x, z, { expr: f >= gr ? "pained" : "nervous", blink: pis(f, 1) }, { scale: 26, seed: 3 }), ...povo(f, x, z - 27, f >= gr ? "stern" : "shock", f >= gr ? "point" : "cheeks", 8, 1)];
  const cam = desliza(c, { pos: [x + 3, 1.6, z - 38], look: [x + 1, 12, z], fov: 66 }, { pos: [x + 2, 1.4, z - 37], look: [x, 20, z], fov: 70 });
  return quadro({ cam: shake(kick(cam, f, jo, 1.4), f, f >= jo && f < jo + 12 ? 1.2 : 0), foco: null, gente, fx, pts, over: hora("15:00", c) });
}
export function sozinho(c) {
  const { f } = c, fx = [], pts = [];
  const cam = desliza(c, { pos: [44, 17, 36], look: [72, 22, 190], fov: 50 }, { pos: [45, 19, 42], look: [73, 27, 190], fov: 48 });
  return quadro({ luz: "golden", sun: { az: 20, el: 8 }, cam, gente: [ator(c.H, 75, 200, { mode: "sit", expr: "pained", blink: pis(f, 1), look: 0.4 }, { scale: 30, seed: 3 })], fx, pts, over: hora("18:00", c) });
}
const SOMBRA = 0.42, escuro = (k = 1) => (g) => { g.fillStyle = `rgba(16,22,48,${0.42 * k})`; g.fillRect(0, 0, 1080, 1920); };
export function tempestade(c) {
  const { f } = c, fx = [], pts = [], x = GX, z = GZ - 26;
  for (let i = 0; i < 2; i++) if ((f + i * 9) % 26 < 4) raio(fx, pts, [x + (i ? 14 : -10), 60, z + 40], [x + (i ? 6 : -4), 0, z + 20], f, Math.floor(f / 26) + i);
  chuva(fx, x, 0, z - 6, f, "gota", 40, 10, 8, 6);
  const gente = povo(f, x, z - 8, "shock", "cheeks", 6, 0.9);
  const cam = desliza(c, { pos: [x + 1, 1.4, z - 16], look: [x, 8, z + 20], fov: 60 }, { pos: [x + 1, 1.2, z - 15], look: [x, 12, z + 20], fov: 62 });
  return quadro({ dim: SOMBRA, cam: shake(cam, f, 0.5), gente, fx, pts, flash: (f % 26) < 2 ? 0.35 : 0, over: escuro() });
}
export function bracos(c) {
  const { f } = c, co = c.em("correndo", c.a + 10), br = c.em("braços", c.a + 40), fx = [], pts = [];
  const k = sm(pr(f, co, br)), x = lerp(75, GX, k), z = lerp(200, GZ, k);
  chuva(fx, GX, 0, GZ - 30, f, "gota", 40, 10, 8, 6);
  if ((f % 26) < 4) raio(fx, pts, [x + 10, 90, z - 10], [x + 2, 48, z], f, Math.floor(f / 26));
  const gente = [ator(c.H, x, z, { mode: f < br ? "stroll" : "stand", phase: f * 0.18, expr: f < br ? "stern" : "pained", pose: f >= br ? "up" : undefined, blink: 0 }, { scale: 26, seed: 3 })];
  const cam = desliza(c, { pos: [GX + 1, 2, GZ - 40], look: [x, 22, z], fov: 66 }, { pos: [GX + 1, 1.6, GZ - 37], look: [GX, 26, GZ], fov: 70 });
  return quadro({ dim: SOMBRA, cam: shake(cam, f, f < br ? 0.9 : 0.4), gente, fx, pts, flash: (f % 26) < 2 ? 0.3 : 0, over: escuro() });
}
export function protege(c) {
  const { f } = c, ra = c.em("raios", c.a + 8), ni = c.em("ninguém", c.a + 55), x = GX, z = GZ, fx = [], pts = [];
  const fase = f < ni ? 0 : 1;
  if (fase === 0) { chuva(fx, x, 40, z, f, "gota", 50, 30, 10, 10); if ((f - ra) % 18 < 5) raio(fx, pts, [x + 8, 90, z], [x + 1, 45, z + 0.5], f, Math.floor(f / 18)); }
  const gente = [ator(c.H, x, z, { expr: fase ? "smile_closed" : "pained", pose: "up", blink: 0 }, { scale: 26, seed: 3 }), ...povo(f, x + 1, GZ - 26, fase ? "laugh" : "shock", fase ? "up" : "cheeks", 7, 0.9)];
  if (fase) coracoes(fx, x + 1, 2.4, GZ - 25.5, f);
  const cam = fase === 0 ? desliza(c, { pos: [x + 12, 30, z - 44], look: [x, 40, z], fov: 60 }, { pos: [x + 10, 34, z - 40], look: [x, 44, z], fov: 60 }, pr(f, c.a, ni))
    : desliza(c, { pos: [x + 1.5, 1.3, GZ - 34], look: [x + 1, 1.8, GZ - 26], fov: 48 }, { pos: [x + 1.5, 1.2, GZ - 33], look: [x + 1, 6, GZ - 22], fov: 56 }, pr(f, ni, c.b));
  return quadro({ dim: fase ? 0.55 : SOMBRA, cam: shake(cam, f, fase ? 0 : 0.6), foco: fase ? [x + 1, 1.5, GZ - 26] : null, gente, fx, pts, flash: fase === 0 && (f - ra) % 18 < 2 ? 0.35 : 0, over: escuro(fase ? 0.5 : 1) });
}
export function fim(c) {
  const { f } = c, po = c.em("porta", c.b - 40), x = GX, z = GZ, fx = [], pts = [], k = eo(pr(f, po - 10, po + 10));
  fx.push({ key: "portaGigante", cw: 256, ch: 512, x: x + 34, y: 0, z: z + 6, w: 26 * k + 0.01, h: 52 * k + 0.01, draw: (p) => { p.poly([[20, 20], [236, 20], [236, 506], [20, 506]], "#8a5a3c", 10); p.poly([[40, 40], [216, 40], [216, 250], [40, 250]], "#a8724a", 6); p.ell(196, 300, 12, 12, "#FFD21F", 5); } });
  if (k > 0.9) placa(fx, "PORTA DO KAIRO", x + 34, 54, z + 5.8, 16);
  const gente = [ator(c.H, x, z, { expr: k > 0 ? "laugh" : "smile", pose: k > 0.5 ? "up" : undefined, blink: pis(f, 1), look: 1 }, { scale: 26, seed: 3 }),
    ator(c.K, x + 3.6, z - 0.6, { mode: "sit", expr: "laugh", pose: "up", blink: pis(f, 7) }, { y: 34.5, scale: 1.0, seed: 7, noBlob: true })];
  const cam = desliza(c, { pos: [x + 6, 35, z - 14], look: [x + 2, 36, z], fov: 46 }, { pos: [x + 20, 10, z - 40], look: [x + 15, 26, z], fov: 58 });
  return quadro({ luz: "golden", sun: { az: 200, el: 14 }, cam, gente, fx, pts });
}
