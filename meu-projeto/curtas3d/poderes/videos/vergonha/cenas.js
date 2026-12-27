// "E se o seu superpoder só funcionasse quando você passa vergonha?" — cenas próprias
import { ator, pis, anda, desliza, quadro, camadas, sm, pr, eo, lerp, kick, shake, viagem, aura, balao, explosao, fumaca, estrelas, raio, vergonha, pensa, vulcao, meteoro, placa, etiqueta, rabisco, POVO, PROFA, AUDITORIO, LUGAR } from "../../web/livre.js";
const [AX, , AZ] = AUDITORIO, PALCO = 0.7, TZ = AZ - 2.2; // Tyk no palco
const [PX, PZ] = [46, 17]; // canto livre da praça (longe da árvore grande)
// plateia sentada no auditório
const plateia = (f, expr, pose, pula = 0) => { const g = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c, x = AX - 3.75 + c * 1.5, z = AZ + 2.4 + r * 1.4; g.push(ator(POVO(i * 5 + 2), x, z, { mode: "sit", expr: typeof expr === "function" ? expr(i) : expr, pose: typeof pose === "function" ? pose(i) : pose, blink: pis(f, i) }, { y: 0.45 + (pula ? Math.max(0, Math.sin(f * 0.5 + i)) * 0.12 : 0), scale: 0.78, seed: i + 1, noBlob: true })); } return g; };
// turma em pé na praça
const turma = (f, cx, cz, expr, pose, n = 7) => Array.from({ length: n }, (_, i) => ator(POVO(i * 3 + 1), cx - 3 + (i % 4) * 2 + (i > 3 ? 1 : 0), cz - 1.2 - (i > 3 ? 1.6 : 0), { expr: typeof expr === "function" ? expr(i) : expr, pose: typeof pose === "function" ? pose(i) : pose, blink: pis(f, i + 3), look: (i % 4) < 2 ? 0.6 : -0.6 }, { scale: 0.78, seed: i + 2 }));

export function abre(c) {
  const { f } = c, y = PALCO + 0.35 + Math.sin(f * 0.08) * 0.12, fx = [], pts = [];
  aura(fx, pts, AX, y, TZ, f, "ouro", 1.1); vergonha(fx, AX, y, TZ, f, 0.86);
  const cam = desliza(c, { pos: [AX, 2.6, AZ + 9], look: [AX, 1.6, TZ], fov: 44 }, { pos: [AX + 0.4, 1.9, AZ + 2.6], look: [AX, 1.75, TZ], fov: 40 });
  return quadro({ interior: true, cam, foco: [AX, 1.6, TZ], gente: [ator(c.H, AX, TZ, { expr: "nervous", pose: "cheeks", blink: pis(f, 1) }, { y, scale: 0.86, seed: 3, noBlob: true }), ...plateia(f, "shock", (i) => (i % 3 ? undefined : "cheeks"))], fx, pts });
}
export function feira(c) {
  const { f } = c, ex = c.em("explodiu"), ri = c.em("riu", c.a + 50), fx = [], pts = [];
  const virou = f >= ri - 2;
  vulcao(fx, AX + 0.8, PALCO + 0.7, TZ, f >= ex ? 0.25 : 0, 0.8); placa(fx, "VULCÃO", AX + 0.8, PALCO + 1.9, TZ, 0.9);
  fx.push({ key: "mesaFeira", cw: 256, ch: 128, x: AX + 0.8, y: PALCO + 0.35, z: TZ - 0.05, w: 1.2, h: 0.7, draw: (p) => p.poly([[10, 10], [246, 10], [246, 118], [10, 118]], "#d9a066", 8) });
  if (f >= ex && f < ex + 20) fumaca(fx, AX + 0.8, PALCO + 1.2, TZ + 0.1, pr(f, ex, ex + 20), 0.5);
  const tyk = ator(c.H, AX - 0.4, TZ, { expr: f < ex ? "grin" : virou ? "pained" : "nervous", pose: f < ex ? "point" : undefined, blink: pis(f, 1), look: 0.5 }, { y: PALCO, scale: 0.86, seed: 3 });
  const gente = [tyk, ...plateia(f, virou ? "laugh" : "neutral", virou ? (i) => (i % 2 ? "point" : undefined) : undefined, virou)];
  const cam = !virou ? desliza(c, { pos: [AX + 0.2, 1.9, AZ + 3.4], look: [AX + 0.2, 1.5, TZ], fov: 40 }, { pos: [AX + 0.2, 1.8, AZ + 2.6], look: [AX + 0.2, 1.5, TZ], fov: 40 }, pr(f, c.a, ri))
    : desliza(c, { pos: [AX + 0.3, 2.4, TZ + 0.8], look: [AX, 0.9, AZ + 3.6], fov: 50 }, { pos: [AX + 0.3, 2.2, TZ + 1.4], look: [AX, 0.9, AZ + 3.6], fov: 48 }, pr(f, ri, c.b));
  return quadro({ interior: true, cam: kick(cam, f, ri, 1), foco: virou ? [AX, 1, AZ + 3.6] : [AX, 1.5, TZ], gente, fx, pts });
}
export function flutua(c) {
  const { f } = c, pe = c.em("pés", c.a + 40), up = eo(pr(f, pe, pe + 24)), y = PALCO + up * 1.1 + Math.sin(f * 0.1) * 0.05 * up, fx = [], pts = [];
  vergonha(fx, AX, y, TZ, f, 0.86); if (up > 0) aura(fx, pts, AX, y, TZ, f, "ouro", up);
  const cam = up <= 0 ? desliza(c, { pos: [AX, 1.75, TZ + 2.6], look: [AX, 1.7, TZ], fov: 34 }, { pos: [AX, 1.75, TZ + 2.2], look: [AX, 1.7, TZ], fov: 32 }, pr(f, c.a, pe))
    : { pos: [AX + 0.3, 1.5, AZ + 2.2], look: [AX, PALCO + 1.2 + up * 0.6, TZ], fov: 44 };
  return quadro({ interior: true, cam: kick(cam, f, pe, 1), foco: [AX, y + 0.9, TZ], gente: [ator(c.H, AX, TZ, { expr: up > 0 ? "shock" : "pained", pose: up > 0.3 ? "up" : "cheeks", blink: pis(f, 1) }, { y, scale: 0.86, seed: 3, noBlob: up > 0 }), ...plateia(f, up > 0 ? "shock" : "laugh", up > 0 ? "cheeks" : undefined)], fx, pts });
}
export function entende(c) {
  const { f } = c, k = eo(pr(f, c.a + 10, c.a + 22)), fx = [], pts = [];
  pensa(fx, "VERGONHA = PODER", 199.9, 2.55, 199.9, k, 1.9); vergonha(fx, 199.4, 0.6, 199.6, f, 0.8);
  const cam = desliza(c, { pos: [199.9, 1.45, 204.6], look: [199.8, 1.4, 199.6], fov: 44 }, { pos: [199.8, 1.4, 203.6], look: [199.8, 1.5, 199.6], fov: 42 });
  return quadro({ interior: true, dim: 0.9, cam, foco: [199.5, 1.2, 199.6], gente: [ator(c.H, 199.4, 199.6, { mode: "sit", expr: k > 0.5 ? "grin" : "pained", blink: pis(f, 1), look: 0.4 }, { y: 0.6, scale: 0.8, seed: 3, noBlob: true })], fx, pts });
}
export function forca(c) {
  const { f } = c, tr = c.em("tropecei", c.a + 6), lv = c.em("levantei", c.a + 40), up = eo(pr(f, lv, lv + 14)), fx = [], pts = [];
  const caiu = f >= tr && f < lv, x = PX, z = PZ + 4;
  if (f >= tr) vergonha(fx, x, caiu ? -0.9 : 0, z, f, 0.85);
  if (f >= lv) aura(fx, pts, x, 0, z, f, "fogo", up);
  rabisco(fx, "carro", lerp(x + 2.2, x, up), lerp(0, 1.95, up), z - 0.2, 2.2);
  const gente = [ator(c.H, x, z, { mode: caiu ? "fall" : "stand", expr: caiu ? "dazed" : f >= lv ? "grin" : "smile", pose: f >= lv ? "up" : undefined, blink: pis(f, 1) }, { scale: 0.85, seed: 3, roll: caiu ? 1.4 : 0 }),
    ...turma(f, x, z, f >= lv ? "shock" : f >= tr ? "laugh" : "neutral", f >= lv ? "cheeks" : f >= tr ? (i) => (i % 2 ? "point" : undefined) : undefined)];
  if (caiu) estrelas(fx, x + 0.3, 0.8, z, 0.6);
  const cam = desliza(c, { pos: [x + 1.2, 1.4, z + 5.6], look: [x, 1.1, z - 0.5], fov: 48 }, { pos: [x + 0.4, 1.1, z + 4.6], look: [x, 1.5, z - 0.5], fov: 52 });
  return quadro({ cam: shake(kick(cam, f, lv, 1.2), f, f >= lv && f < lv + 10 ? 1 : 0), foco: [x, 1.2, z], gente, fx, pts });
}
export function laser(c) {
  const { f } = c, lz = c.em("laser", c.a + 30), x = PX + 3, z = PZ + 3, fx = [], pts = [];
  balao(fx, "♪ LÁ LÁ LÁ ♪", x + 0.7, 2.05, z + 0.1, f < lz + 4 ? eo(pr(f, c.a + 4, c.a + 10)) : 0, 1.5, "#2E86F0");
  vergonha(fx, x, 0, z, f, 0.85);
  if (f >= lz) { raio(fx, pts, [x + 0.1, 1.55, z + 0.1], [x + 3.2, 0.3, z - 2], f, 1, "fogo"); raio(fx, pts, [x - 0.1, 1.55, z + 0.1], [x + 3, 0.3, z - 2.1], f, 2, "fogo"); explosao(fx, x + 3.1, 0.8, z - 1.9, pr(f, lz + 2, lz + 18), 2.4); }
  const gente = [ator(c.H, x, z, { expr: f >= lz ? "shock" : "laugh", pose: f >= lz ? undefined : "up", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }),
    ...[0, 1, 2].map((i) => ator(POVO(i * 4 + 3), x - 1.4 + i * 0.9, z - 1.6, { expr: f >= lz ? "shock" : "pained", pose: "cheeks", blink: pis(f, i) }, { scale: 0.78, seed: i + 5 }))];
  const cam = f < lz ? desliza(c, { pos: [x + 0.4, 1.3, z + 4], look: [x, 1.3, z], fov: 44 }, { pos: [x + 0.4, 1.3, z + 3.4], look: [x, 1.35, z], fov: 42 }, pr(f, c.a, lz))
    : desliza(c, { pos: [x + 0.4, 1.7, z + 5.4], look: [x + 1.6, 1.1, z - 1], fov: 54 }, { pos: [x + 0.6, 1.6, z + 5], look: [x + 1.6, 1.1, z - 1], fov: 54 }, pr(f, lz, c.b));
  return quadro({ cam: shake(kick(cam, f, lz, 1.2), f, f >= lz ? 0.5 : 0), foco: [x, 1.3, z], gente, fx, pts, flash: f >= lz && f < lz + 3 ? [0.5, 0.3, 0.1][f - lz] : 0 });
}
// posição do meteoro no céu (desce devagar durante o vídeo)
const MET = (f) => [PX + 6, lerp(52, 30, Math.min(1, Math.max(0, (f - 600) / 500))), PZ - 70];
export function ceu(c) {
  const { f } = c, m = MET(f), fx = [], pts = []; meteoro(fx, pts, m[0], m[1], m[2], f, 15);
  const gente = [0, 1, 2, 3].map((i) => ator(POVO(i * 7 + 2), PX - 3 + i * 2, PZ + 3 - (i % 2), { expr: "shock", pose: i % 2 ? "point" : "cheeks", blink: 0, look: 0 }, { scale: i ? 0.9 : 0.8, seed: i + 4 }));
  gente.push(ator(c.H, PX, PZ + 4, { expr: "shock", blink: 0 }, { scale: 0.85, seed: 3 }));
  const cam = desliza(c, { pos: [PX + 1, 1.0, PZ + 9], look: [PX + 2, 5, PZ - 8], fov: 60 }, { pos: [PX + 0.6, 0.8, PZ + 8], look: [m[0], m[1] - 6, m[2]], fov: 60 });
  return quadro({ dim: 0.7, cam: shake(cam, f, 0.6), gente, fx, pts });
}
export function calmo(c) {
  const { f } = c, x = PX, z = PZ + 4, m = MET(f), fx = [], pts = []; meteoro(fx, pts, m[0], m[1], m[2], f, 15);
  const tenta = Math.floor((f - c.a) / 16) % 2; placa(fx, "VERGONHA: 0%", x, 2.3, z, 1.3, "#ffffff", "#e63946");
  const cam = desliza(c, { pos: [x + 0.5, 1.3, z + 4.2], look: [x, 1.5, z], fov: 46 }, { pos: [x + 0.3, 1.2, z + 3.6], look: [x, 1.5, z], fov: 44 });
  return quadro({ dim: 0.75, cam, foco: [x, 1.2, z], gente: [ator(c.H, x, z, { expr: tenta ? "pained" : "nervous", pose: tenta ? "up" : "point", blink: pis(f, 1), look: 0.5 }, { scale: 0.85, seed: 3 })], fx, pts });
}
export function mae(c) {
  const { f } = c, me = c.em("mãe", c.a + 50), tm = c.em("todo mundo", me + 30), x = PX, z = PZ + 4, fx = [], pts = [];
  const m = MET(f); meteoro(fx, pts, m[0], m[1], m[2], f, 15);
  const vx = x + 1.3, riu = f >= tm - 6, red = eo(pr(f, tm, tm + 20));
  balao(fx, "MÃE!", x - 0.2, 2.25, z + 0.2, f >= me && f < tm + 10 ? eo(pr(f, me, me + 5)) : 0, 1.3);
  vergonha(fx, x - 0.4, red * 0.2, z, f, 0.85 * (1 + red * 0.25));
  if (red > 0) aura(fx, pts, x - 0.4, 0, z, f, "fogo", 1.6 * red, 2.8);
  const gente = [ator(c.H, x - 0.4, z, { expr: f < me ? "smile" : f < tm ? "shock" : "pained", pose: f < me ? "point" : "cheeks", blink: pis(f, 1), look: 1 }, { y: red * 0.2, scale: 0.85, seed: 3, noBlob: red > 0 }),
    ator(PROFA, vx, z - 0.3, { expr: f < me ? "smile" : f < tm ? "shock" : "smile_closed", pose: f >= me && f < tm ? "cheeks" : undefined, blink: pis(f, 6), look: -1 }, { seed: 6 }),
    ...turma(f, x, z, riu ? "laugh" : f >= me ? "shock" : "neutral", riu ? (i) => (i % 2 ? "point" : undefined) : undefined, 6)];
  const plano = f < me - 4 ? 0 : f < tm ? 1 : 2;
  const cam = [desliza(c, { pos: [x + 0.6, 1.4, z + 5], look: [x + 0.4, 1.4, z], fov: 44 }, { pos: [x + 0.5, 1.4, z + 4.4], look: [x + 0.4, 1.4, z], fov: 44 }, pr(f, c.a, me)),
    { pos: [vx - 0.2, 1.75, z + 2.4], look: [vx, 1.75, z - 0.3], fov: 36 },
    desliza(c, { pos: [x - 0.3, 1.3, z + 2.6], look: [x - 0.4, 1.5, z], fov: 40 }, { pos: [x - 0.4, 1.4, z + 2.0], look: [x - 0.4, 1.6, z], fov: 38 }, pr(f, tm, c.b))][plano];
  return quadro({ dim: 0.8, cam: kick(cam, f, plano === 1 ? me : tm, 1.2), foco: plano === 1 ? [vx, 1.6, z] : [x - 0.4, 1.4, z], gente, fx, pts, flash: f >= tm && f < tm + 3 ? [0.4, 0.25, 0.1][f - tm] : 0,
    over: (g) => { if (red > 0) { g.fillStyle = `rgba(255,60,100,${0.22 * red})`; g.fillRect(0, 0, 1080, 1920); } } });
}
export function chute(c) {
  const { f } = c, vo = c.em("voei", c.a + 10), ch = c.em("chutei", c.a + 50), fx = [], pts = [];
  const m0 = MET(ch), k = eo(pr(f, vo, ch)), hx = lerp(PX, m0[0] - 1.5, k), hy = lerp(0, m0[1] - 2, k), hz = lerp(PZ + 4, m0[2] + 2, k);
  const ida = eo(pr(f, ch, ch + 30)), mx = m0[0] + ida * 20, my = m0[1] + ida * 80, mz = m0[2] - ida * 40;
  if (ida < 0.95) meteoro(fx, pts, mx, my, mz, f, 7 * (1 - ida * 0.7));
  aura(fx, pts, hx, hy, hz, f, "fogo", 1.4); vergonha(fx, hx, hy, hz, f, 0.85);
  explosao(fx, m0[0] - 0.5, m0[1], m0[2] + 1, pr(f, ch, ch + 16), 9);
  const cam = f < ch ? { pos: [hx + 2.5, hy + 0.6, hz + 6.5], look: [hx + 0.5, hy + 2.2, hz - 2], fov: 52 } : desliza(c, { pos: [m0[0] + 3, m0[1] - 4, m0[2] + 16], look: [m0[0], m0[1] + 4, m0[2]], fov: 56 }, { pos: [m0[0] + 3, m0[1] - 5, m0[2] + 18], look: [m0[0] + 4, m0[1] + 14, m0[2] - 8], fov: 60 }, pr(f, ch, c.b));
  return quadro({ dim: lerp(0.8, 1, ida), cam: shake(kick(cam, f, ch, 1.6), f, f >= ch && f < ch + 12 ? 1.5 : 0), gente: [ator(c.H, hx, hz, { expr: f < ch ? "stern" : "laugh", pose: f < ch ? "fly" : "up", blink: 0 }, { y: hy, scale: 0.9, seed: 3, noBlob: true, roll: f < ch ? -0.3 : 0 })], fx, pts, flash: f >= ch && f < ch + 4 ? [0.8, 0.5, 0.3, 0.1][f - ch] : 0 });
}
export function fim(c) {
  const { f } = c, pr2 = c.em("professora", c.b - 40), x = PX, z = PZ + 4, fx = [], pts = [];
  const zoa = f >= pr2 - 8; balao(fx, "FILHO DA PROF!", x + 2.1, 2.2, z - 1.2, zoa ? eo(pr(f, pr2 - 8, pr2)) : 0, 1.6, "#2E86F0");
  if (zoa) vergonha(fx, x, 0.15, z, f, 0.85); else estrelas(fx, x, 2.3, z, 0.8);
  const gente = [ator(c.H, x, z, { expr: zoa ? "pained" : "laugh", pose: zoa ? "cheeks" : "up", blink: pis(f, 1) }, { y: zoa ? 0.15 + Math.sin(f * 0.1) * 0.05 : 0, scale: 0.85, seed: 3, noBlob: zoa }),
    ator(PROFA, x - 1.3, z - 0.5, { expr: zoa ? "laugh" : "smile", blink: pis(f, 6), look: 1 }, { seed: 6 }),
    ...turma(f, x + 0.5, z, zoa ? "laugh" : "grin", zoa ? (i) => (i % 2 ? "point" : undefined) : "up", 6)];
  const cam = desliza(c, { pos: [x + 1.5, 2.2, z + 9], look: [x + 0.3, 1.2, z - 0.8], fov: 46 }, { pos: [x + 0.6, 1.6, z + 5.4], look: [x + 0.3, 1.3, z - 0.6], fov: 44 });
  return quadro({ luz: "golden", sun: { az: 200, el: 12 }, cam, foco: [x, 1.2, z], gente, fx, pts });
}
