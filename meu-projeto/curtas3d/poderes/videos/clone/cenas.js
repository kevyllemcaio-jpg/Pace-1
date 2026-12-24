// "E se você tivesse um clone... e sua mãe gostasse mais dele?" — quintal com máquina, cozinha, parque, quarto
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, balao, explosao, fumaca, estrelas, coracoes, pensa, placa, botao, rabisco, MAE, CLONE, QUINTAL, PARQUE } from "../../web/livre.js";
const [QX, , QZ] = QUINTAL, CX = 215, CZ = 200.9; // quintal; cozinha
const [PX, , PZ] = PARQUE;
// o clone: sempre sorrindo de olhos fechados, com brilho azul de "cópia"
const clone = (fx, pts, f, x, z, opts = {}, ex = {}) => { aura(fx, pts, x, ex.y || 0, z, f, "gelo", 0.35, 1.6 * (ex.scale || 0.85)); return ator(CLONE, x, z, { expr: "smile_closed", blink: 0, ...opts }, { scale: 0.85, seed: 4, ...ex }); };
const bola = (fx, x, y, z, s = 0.35) => fx.push({ key: "bola", cw: 128, ch: 128, x, y: y + s / 2, z, w: s, h: s, draw: (p) => { p.ell(64, 64, 54, 54, "#ffffff", 8); p.ell(64, 64, 16, 16, "#241726", 0); } });
// máquina do vô: armário com placa, luzes e botão vermelho
const desenhaMaquina = (fx, pts, f, x, z, on) => { fx.push({ key: "maquina" + (on ? 1 : 0), cw: 256, ch: 384, x, y: 1.05, z, w: 1.4, h: 2.1, draw: (p) => { p.poly([[16, 16], [240, 16], [240, 380], [16, 380]], "#8fa3b8", 10); p.poly([[50, 60], [206, 60], [206, 250], [50, 250]], on ? "#bff3ff" : "#3a3f5c", 8); for (let i = 0; i < 4; i++) p.ell(64 + i * 42, 300, 12, 12, ["#ff3b5c", "#52b788", "#FFD21F", "#2E86F0"][(i + Math.floor(f / 6)) % 4], 4); } });
  placa(fx, "CLONADOR DO VÔ", x, 2.45, z + 0.02, 1.3); if (on) pts.push({ pos: [x, 1.2, z + 0.6], col: "#7fe8ff", i: 2.4, d: 5 }); };

export function abre(c) {
  const { f } = c, cl = c.em("clone", c.a + 12), k = eo(pr(f, cl, cl + 10)), fx = [], pts = [];
  const gente = [ator(c.H, 199.7, 200.6, { expr: k > 0 ? "shock" : "smile", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  if (k > 0) gente.push(clone(fx, pts, f, 200.8, 200.5, { pose: "up" }, { scale: 0.85 * k }));
  if (k > 0 && k < 1) estrelas(fx, 200.8, 1.4, 200.6, 0.8);
  const cam = desliza(c, { pos: [200.3, 1.5, 205], look: [200.25, 1.3, 200.4], fov: 44 }, { pos: [200.25, 1.45, 204.2], look: [200.25, 1.35, 200.4], fov: 42 });
  return quadro({ interior: true, cam: kick(cam, f, cl, 1), foco: [200.2, 1.3, 200.5], gente, fx, pts });
}
export function maquina(c) {
  const { f } = c, bt = c.em("botão", c.a + 30), sa = c.em("saiu", c.a + 60), on = f >= bt, k = eo(pr(f, sa, sa + 10)), fx = [], pts = [];
  desenhaMaquina(fx, pts, f, QX + 0.9, QZ - 1.2, on); botao(fx, pts, QX + 0.3, 0.95, QZ - 0.3, f >= bt && f < bt + 6, 0.4);
  const gente = [ator(c.H, QX - 0.35, QZ, { expr: f >= sa ? "shock" : on ? "nervous" : "grin", pose: f < bt ? "point" : f >= sa ? "cheeks" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  if (k > 0) gente.push(clone(fx, pts, f, QX + 0.9, QZ - 0.4, { pose: "up" }, { scale: 0.85 * k }));
  if (f >= sa && f < sa + 16) { fumaca(fx, QX + 1.2, 0.4, QZ - 0.3, pr(f, sa, sa + 16), 1.6); explosao(fx, QX + 1.2, 1.2, QZ - 0.2, pr(f, sa, sa + 12), 2, "#bff3ff"); }
  const cam = desliza(c, { pos: [QX + 0.3, 1.6, QZ + 4.8], look: [QX + 0.3, 1.4, QZ - 0.6], fov: 48 }, { pos: [QX + 0.3, 1.5, QZ + 4.3], look: [QX + 0.3, 1.4, QZ - 0.6], fov: 48 });
  return quadro({ cam: shake(kick(cam, f, sa, 1.3), f, f >= sa && f < sa + 10 ? 1 : 0), foco: [QX + 0.4, 1.2, QZ - 0.3], gente, fx, pts, flash: f >= sa && f < sa + 3 ? [0.7, 0.4, 0.15][f - sa] : 0 });
}
export function tarefas(c) {
  const { f } = c, fx = [], pts = [], marcas = ["louça", "quarto", "lição"].map((w, i) => c.em(w, c.a + 15 + i * 25));
  const x = CX + 1.4 + Math.sin(f * 0.35) * 0.9;
  marcas.forEach((m, i) => { if (f >= m) placa(fx, ["LOUÇA ✓", "QUARTO ✓", "LIÇÃO ✓"][i], CX + 0.2, 2.9 - i * 0.36, CZ - 0.9, 0.95, "#52b788", "#ffffff"); });
  for (let i = 0; i < 3; i++) fumaca(fx, x - 0.3 * Math.sign(Math.cos(f * 0.35)), 0.3, CZ - 0.2, ((f * 0.06) + i / 3) % 1, 0.5);
  const gente = [clone(fx, pts, f, x, CZ - 0.3, { mode: "stroll", phase: f * 0.6, pose: "carry" }), ator(c.H, CX - 0.9, CZ + 0.1, { mode: "sit", expr: "grin", pose: "fork", blink: pis(f, 1), look: 1 }, { y: 0.45, scale: 0.85, seed: 3, noBlob: true })];
  const cam = desliza(c, { pos: [CX + 0.3, 1.6, CZ + 4.8], look: [CX + 0.2, 1.3, CZ - 0.4], fov: 48 }, { pos: [CX + 0.3, 1.5, CZ + 4.2], look: [CX + 0.2, 1.3, CZ - 0.4], fov: 48 });
  return quadro({ interior: true, cam, foco: [CX, 1.2, CZ], gente, fx, pts });
}
export function parque(c) {
  const { f } = c, x = PX - 2.5, z = PZ - 0.6, bo = c.em("bola", c.a + 20), fx = [], pts = [];
  const quica = f >= bo ? Math.abs(Math.sin((f - bo) * 0.18)) * 0.6 * Math.max(0, 1 - (f - bo) / 50) : 0;
  bola(fx, x + 0.6 + Math.min(1.6, Math.max(0, f - bo) * 0.03), quica, z + 0.2);
  const cam = desliza(c, { pos: [x + 0.2, 1.5, z + 5.2], look: [x + 0.2, 1.3, z - 2], fov: 50 }, { pos: [x + 0.2, 1.4, z + 4.4], look: [x + 0.3, 1.2, z - 1], fov: 46 });
  return quadro({ luz: "golden", sun: { az: 230, el: 10 }, cam, foco: [x, 1.2, z], gente: [ator(c.H, x, z, { expr: f >= bo + 30 ? "pained" : "smile", blink: pis(f, 1), look: 0.6 }, { scale: 0.85, seed: 3 })], fx, pts });
}
export function favorito(c) {
  const { f } = c, fa = c.em("favorito", c.a + 40), corte = c.em("chamando", fa - 14), fx = [], pts = [];
  const gente = [ator(MAE, CX + 0.4, CZ - 0.3, { expr: "smile_closed", pose: "carry", blink: 1 }, { seed: 6 }), clone(fx, pts, f, CX + 1.1, CZ - 0.1, { pose: "up" })];
  coracoes(fx, CX + 0.75, 2.0, CZ - 0.1, f);
  if (f >= corte) balao(fx, "MEU FILHO FAVORITO!", CX + 0.8, 2.55, CZ, eo(pr(f, corte, corte + 6)), 2.0, "#ff5fa2");
  gente.push(ator(c.H, CX - 2.6, CZ + 1.6, { expr: f >= fa ? "shock" : "neutral", pose: f >= fa ? "cheeks" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }));
  const tyk = f >= fa;
  const cam = !tyk ? desliza(c, { pos: [CX + 0.8, 1.6, CZ + 4.2], look: [CX + 0.75, 1.5, CZ - 0.2], fov: 42 }, { pos: [CX + 0.8, 1.6, CZ + 3.6], look: [CX + 0.75, 1.6, CZ - 0.2], fov: 42 }, pr(f, c.a, fa))
    : desliza(c, { pos: [CX - 2.5, 1.5, CZ + 3.8], look: [CX - 2.6, 1.5, CZ + 1.6], fov: 40 }, { pos: [CX - 2.55, 1.5, CZ + 3.4], look: [CX - 2.6, 1.55, CZ + 1.6], fov: 38 }, pr(f, fa, c.b));
  return quadro({ interior: true, cam: kick(cam, f, fa, 1.2), foco: tyk ? [CX - 2.6, 1.4, CZ + 1.6] : [CX + 0.8, 1.4, CZ - 0.2], gente, fx, pts });
}
export function mesa(c) {
  const { f } = c, so = c.em("sobremesa", c.a + 40), fx = [], pts = [];
  rabisco(fx, "bolo", CX + 0.35, 0.82, CZ - 0.6, 0.45, f >= so ? 1 : 0);
  const gente = [clone(fx, pts, f, CX + 0.4, CZ - 1.4, { mode: "sit", pose: f >= so ? "fork" : undefined }, { y: 0.45, noBlob: true }), ator(MAE, CX - 1.0, CZ - 1.5, { mode: "sit", expr: "smile", blink: pis(f, 6), look: 1 }, { y: 0.45, seed: 6, noBlob: true }),
    ator(c.H, CX + 1.0, CZ + 0.9, { expr: f >= so ? "pained" : "nervous", blink: pis(f, 1), look: -1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [CX + 0.15, 1.8, CZ + 5.8], look: [CX + 0.15, 1.1, CZ - 0.6], fov: 48 }, { pos: [CX + 0.15, 1.7, CZ + 5.3], look: [CX + 0.15, 1.1, CZ - 0.6], fov: 48 });
  return quadro({ interior: true, cam: kick(cam, f, so, 1), foco: [CX + 0.5, 1.1, CZ - 0.5], gente, fx, pts });
}
export function ideia(c) {
  const { f } = c, un = c.em("única", c.a + 20), fx = [], pts = [];
  pensa(fx, "...ABRAÇO?", 199.9, 2.2, 200.6, eo(pr(f, un, un + 8)), 1.6);
  const cam = desliza(c, { pos: [199.9, 1.5, 204.4], look: [199.8, 1.55, 200.6], fov: 42 }, { pos: [199.85, 1.5, 203.9], look: [199.8, 1.6, 200.6], fov: 42 });
  return quadro({ interior: true, dim: 0.85, cam, foco: [199.8, 1.3, 200.6], gente: [ator(c.H, 199.7, 200.6, { expr: f >= un ? "stern" : "pained", blink: pis(f, 1), look: 0.4 }, { scale: 0.85, seed: 3 })], fx, pts });
}
export function abraco(c) {
  const { f } = c, ab = c.em("abraço", c.a + 40), k = sm(pr(f, ab - 16, ab)), fx = [], pts = [];
  const tx = lerp(CX - 0.9, CX - 0.1, k);
  if (f >= ab) { coracoes(fx, CX + 0.1, 2.0, CZ + 0.4, f); aura(fx, pts, CX + 0.1, 0, CZ + 0.3, f, "ouro", 0.6, 2); }
  const gente = [ator(c.H, tx, CZ + 0.45, { mode: k > 0 && k < 1 ? "stroll" : "stand", phase: f * 0.3, expr: f >= ab ? "smile_closed" : "pained", pose: f >= ab ? "carry" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }),
    ator(MAE, CX + 0.35, CZ + 0.3, { expr: f >= ab ? "relief" : "neutral", pose: f >= ab ? "carry" : undefined, blink: f >= ab ? 1 : pis(f, 6), look: -1 }, { seed: 6 })];
  const cam = desliza(c, { pos: [CX + 0.1, 1.55, CZ + 4.2], look: [CX, 1.4, CZ + 0.3], fov: 42 }, { pos: [CX + 0.1, 1.55, CZ + 3.3], look: [CX + 0.1, 1.5, CZ + 0.3], fov: 40 });
  return quadro({ interior: true, luz: "golden", cam, foco: [CX, 1.4, CZ + 0.3], gente, fx, pts });
}
export function trava(c) {
  const { f } = c, tr = c.em("travou", c.a + 8), ab = c.em("abraçar", c.b - 26), some = eo(pr(f, ab, ab + 14)), fx = [], pts = [];
  const gl = f >= tr && Math.floor(f / 3) % 4 === 0, jx = f >= tr ? Math.sin(f * 2.3) * 0.05 : 0;
  if (f >= tr && some < 1) placa(fx, "ERRO: ABRAÇO", CX + 1.2 + jx, 2.35, CZ - 0.3, 1.1, "#241726", "#ff3b5c");
  const gente = [ator(c.H, CX - 0.3, CZ + 0.45, { expr: "shock", blink: 0, look: 1 }, { scale: 0.85, seed: 3 }), ator(MAE, CX + 0.2, CZ + 0.3, { expr: "shock", blink: 0, look: 1 }, { seed: 6 })];
  if (some < 1) gente.push(clone(fx, pts, f, CX + 1.5 + jx, CZ - 0.3, { expr: f >= tr ? (gl ? "dazed" : "nervous") : "smile_closed", pose: gl ? "up" : "carry" }, { scale: 0.85 * (1 - some), roll: gl ? 0.15 : 0 }));
  if (f >= ab) { fumaca(fx, CX + 1.5, 0.6, CZ - 0.2, pr(f, ab, ab + 22), 1.8); estrelas(fx, CX + 1.5, 1.4, CZ - 0.1, 0.9 * (1 - pr(f, ab + 10, ab + 30))); }
  const cam = desliza(c, { pos: [CX + 0.7, 1.55, CZ + 4.6], look: [CX + 0.7, 1.35, CZ], fov: 44 }, { pos: [CX + 0.9, 1.5, CZ + 4.0], look: [CX + 0.9, 1.35, CZ], fov: 44 });
  return quadro({ interior: true, cam: shake(kick(cam, f, ab, 1.2), f, gl ? 0.4 : 0), foco: [CX + 0.8, 1.3, CZ], gente, fx, pts, flash: f >= ab && f < ab + 3 ? [0.6, 0.35, 0.15][f - ab] : 0 });
}
export function fim(c) {
  const { f } = c, ab = c.em("abraça", c.b - 30), fx = [], pts = [];
  fx.push({ key: "pia", cw: 256, ch: 160, x: CX - 0.3, y: 0, z: CZ - 1.4, w: 1.4, h: 0.88, draw: (p) => { p.poly([[10, 20], [246, 20], [246, 150], [10, 150]], "#dfe5ec", 8); p.ell(128, 34, 90, 12, "#9fd4ff", 5); } });
  for (let i = 0; i < 3; i++) fumaca(fx, CX - 0.3 + (i - 1) * 0.3, 0.9, CZ - 1.2, (f * 0.03 + i / 3) % 1, 0.35);
  if (f >= ab) coracoes(fx, CX + 0.1, 2.0, CZ - 0.8, f);
  const gente = [ator(c.H, CX - 0.3, CZ - 0.8, { expr: f >= ab ? "smile_closed" : "smile", pose: "carry", blink: pis(f, 1) }, { scale: 0.85, seed: 3 }),
    ator(MAE, CX + 0.55, CZ - 0.7, { expr: "smile_closed", pose: f >= ab ? "carry" : undefined, blink: 1, look: -1 }, { seed: 6 })];
  const cam = desliza(c, { pos: [CX + 0.2, 1.7, CZ + 4.4], look: [CX + 0.1, 1.3, CZ - 0.9], fov: 44 }, { pos: [CX + 0.15, 1.6, CZ + 3.6], look: [CX + 0.1, 1.35, CZ - 0.9], fov: 42 });
  return quadro({ interior: true, luz: "golden", cam, foco: [CX, 1.3, CZ - 0.8], gente, fx, pts });
}
