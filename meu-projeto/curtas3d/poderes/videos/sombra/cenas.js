// "E se a sua sombra cansasse de te seguir?" — parque, porta de casa, sala de aula, cozinha, mirante, praça à noite,
// ferro-velho à noite, quadra (lanterna) e shopping. Sombras = sósias pretos com olhos brancos que saem do chão.
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, balao, explosao, fumaca, estrelas, velocidade, coracoes, pensa, placa, MAE, PAI, PROF, POVO, KAIRO, PARQUE, PORTA, ESCOLA, MIRANTE, FERRO, QUADRA, SHOPPING, LUGAR } from "../../web/livre.js";

// sombra = mesma silhueta, tudo preto-azulado
const PRETO = "#15131f", PELE = "#1f1c2c";
const escuro = (o) => { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = typeof v === "string" && v.startsWith("#") ? PRETO : v; r.skin = PELE; return r; };
const SOMBRA_K = escuro(KAIRO);
// noite: escurece e puxa pro azul
const noite = (k = 1) => (g) => { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(70,90,170,${0.55 * k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const olhos = (fx, x, y, z, s = 0.85, k = 1) => k > 0.02 && fx.push({ key: "olhos", kind: "glow", cw: 256, ch: 128, x, y, z: z + 0.32 * s, w: 0.34 * s, h: 0.17 * s, draw: (p) => { const g = p.g; for (const cx of [78, 178]) { const gr = g.createRadialGradient(cx, 64, 4, cx, 64, 52); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,240,240,.95)"); gr.addColorStop(0.6, "rgba(255,60,60,.5)"); gr.addColorStop(1, "rgba(255,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, 64, 52, 40, 0, 0, 7); g.fill(); } } });
const sAtor = (fx, o, x, z, opts, ex = {}) => { const sc = ex.scale ?? 1; olhos(fx, x, (ex.y || 0) + 1.45 * sc, z, sc); return ator(o, x, z, opts, { noBlob: true, ...ex }); };
const sobe = (f, a, d = 14) => eo(pr(f, a, a + d)); // 0→1: sombra saindo do chão

export function abre(c) {
  const { f } = c, [PX, , PZ] = PARQUE, x = PX + 3, z = PZ + 4, de = c.em("decidisse", c.a + 40), vi = c.em("vida", c.b - 20), fx = [], pts = [];
  const S = escuro(c.H), k = sobe(f, de - 3, 16);
  const gente = [ator(c.H, x + 0.35, z + 0.4, { expr: f >= vi ? "shock" : "smile", mode: f < vi ? "stroll" : "stand", phase: f * 0.06, blink: pis(f, 1), look: f >= vi ? -1 : 0, pose: f >= vi ? "cheeks" : undefined }, { scale: 0.85, seed: 3 })];
  if (k > 0) gente.push(sAtor(fx, S, x - 0.7, z - 0.3, { expr: "grin", blink: 0, look: 1, pose: f >= vi ? "point" : undefined }, { scale: 0.85, seed: 3, y: lerp(-1.9, 0, k), noBlob: true }));
  if (f >= de - 3 && f < de + 20) fumaca(fx, x - 0.7, 0.2, z - 0.2, pr(f, de - 3, de + 20), 1.1);
  const cam = desliza(c, { pos: [x, 1.5, z + 6.2], look: [x, 1.2, z], fov: 46 }, { pos: [x - 0.2, 1.35, z + 4.2], look: [x - 0.2, 1.25, z], fov: 44 });
  return quadro({ luz: "golden", sun: { az: 250, el: 10 }, cam: kick(cam, f, de, 1.2), foco: [x, 1.2, z], gente, fx, pts });
}

export function sumiu(c) {
  const { f } = c, x = PORTA[0], z = PORTA[2] + 2.2, ch = c.em("chão", c.a + 30), su = c.em("sumido", c.b - 25), fx = [], pts = [];
  const gente = [ator(c.H, x, z, { expr: f >= su ? "shock" : f >= ch ? "nervous" : "smile", pose: f >= su ? "cheeks" : undefined, blink: f >= su ? 0 : pis(f, 1), look: 0 }, { scale: 0.9, seed: 3, noBlob: true })];
  if (f >= su) pensa(fx, "CADÊ?", x + 0.55, 2.25, z + 0.1, eo(pr(f, su, su + 8)), 1.3);
  // começa olhando os pés (sem sombra nenhuma) e sobe até a cara de susto
  const k = sm(pr(f, su - 18, su + 4));
  const cam = viagem2({ pos: [x + 0.6, 1.0, z + 3.2], look: [x, 0.05, z], fov: 44 }, { pos: [x + 0.1, 1.55, z + 2.6], look: [x, 1.45, z], fov: 40 }, k, f);
  return quadro({ luz: "day", sun: { az: 180, el: 70 }, cam: kick(cam, f, su, 1.4), foco: [x, 0.8, z], gente, fx, pts });
}
const viagem2 = (A, B, k, f) => { const L = (u, v) => u.map((q, i) => lerp(q, v[i], k)); return { pos: L(A.pos, B.pos).map((q, i) => q + (i === 0 ? Math.sin(f * 0.02) * 0.05 : 0)), look: L(A.look, B.look), fov: lerp(A.fov, B.fov, k) }; };

export function prova(c) {
  const { f } = c, [EX, , EZ] = ESCOLA, sx = EX - 0.3, sz = EZ + 2.6, PFX = EX + 1.5, PFZ = EZ - 2.0, dz = c.em("dez", c.a + 40), fx = [], pts = [];
  const S = escuro(c.H), kp = eo(pr(f, dz - 2, dz + 6));
  if (kp > 0) fx.push({ key: "prova10", cw: 384, ch: 512, x: sx + 0.55, y: 1.75, z: sz + 0.35, w: 0.62 * kp + 0.01, h: 0.82 * kp + 0.01, rot: -0.08, draw: (p) => { const g = p.g; g.fillStyle = "#fffdf5"; g.fillRect(10, 10, 364, 492); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(10, 10, 364, 492); g.strokeStyle = "#9ad0ff"; g.lineWidth = 4; for (let y = 120; y < 480; y += 44) { g.beginPath(); g.moveTo(30, y); g.lineTo(354, y); g.stroke(); } g.fillStyle = "#e63946"; g.font = "900 190px Arial Black, Arial"; g.textAlign = "center"; g.fillText("10", 192, 330); g.strokeStyle = "#e63946"; g.lineWidth = 14; g.beginPath(); g.arc(192, 270, 150, 0, 7); g.stroke(); } });
  if (f >= dz + 4) estrelas(fx, sx + 0.55, 2.35, sz + 0.3, 1.1);
  const turma = [0, 1, 2].map((i) => ator(POVO(i * 5 + 3), EX - 1.9 + i * 1.6, EZ + 0.1 - (i % 2) * 0.9, { expr: f >= dz ? "shock" : "neutral", blink: pis(f, i + 2), look: i ? -1 : 1 }, { scale: 0.74, seed: i + 9 }));
  const gente = [sAtor(fx, S, sx, sz, { expr: f >= dz ? "grin" : "smile_closed", pose: f >= dz ? "up" : undefined, blink: 0 }, { scale: 0.8, seed: 3 }),
    ator(PROF, PFX, PFZ, { expr: f >= dz ? "shock" : "neutral", pose: f >= dz ? "cheeks" : "point", blink: pis(f, 6), look: -1 }, { seed: 6 }), ...turma];
  const cam = desliza(c, { pos: [sx + 0.7, 1.7, sz + 6.2], look: [sx + 0.7, 1.4, sz - 2], fov: 50 }, { pos: [sx + 0.5, 1.6, sz + 4.4], look: [sx + 0.5, 1.45, sz - 0.5], fov: 48 });
  return quadro({ interior: true, cam: kick(cam, f, dz, 1.2), foco: [sx, 1.4, sz], gente, fx, pts });
}

export function janta(c) {
  const { f } = c, [CX, , CZ] = LUGAR.cozinha, ja = c.em("jantou", c.a + 6), ed = c.em("educada", c.b - 25), fx = [], pts = [];
  const S = escuro(c.H);
  // mesa posta
  fx.push({ key: "mesaJanta", cw: 768, ch: 256, x: CX, y: 0.55, z: CZ + 0.9, w: 2.6, h: 0.86, draw: (p) => { const g = p.g; g.fillStyle = "#a0693f"; g.fillRect(20, 70, 728, 50); g.fillStyle = "#7a4a2a"; g.fillRect(60, 120, 30, 130); g.fillRect(678, 120, 30, 130); g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 6; for (const cx of [170, 384, 598]) { g.beginPath(); g.ellipse(cx, 62, 80, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#f4a261"; g.beginPath(); g.ellipse(cx, 52, 44, 16, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; } } });
  if (f >= ed) { balao(fx, "QUE EDUCADA!", CX - 0.6, 2.45, CZ + 0.5, eo(pr(f, ed - 4, ed + 4)), 1.5, "#e76f51"); coracoes(fx, CX - 0.85, 1.9, CZ + 0.5, f); }
  const gente = [ator(MAE, CX - 0.85, CZ + 0.2, { expr: f >= ed ? "smile_closed" : "smile", pose: f >= ed ? "cheeks" : undefined, blink: pis(f, 4), look: 1 }, { seed: 4 }),
    sAtor(fx, S, CX, CZ + 0.3, { expr: "smile_closed", pose: "fork", blink: 0 }, { scale: 0.8, seed: 3 }),
    ator(PAI, CX + 0.85, CZ + 0.2, { expr: "smile", pose: "fork", blink: pis(f, 5), look: -1 }, { seed: 5 })];
  const cam = desliza(c, { pos: [CX, 1.5, CZ + 6.2], look: [CX, 1.2, CZ], fov: 50 }, { pos: [CX - 0.15, 1.5, CZ + 5.4], look: [CX - 0.15, 1.3, CZ], fov: 50 });
  return quadro({ interior: true, luz: "golden", cam: kick(cam, f, ed, 0.8), foco: [CX, 1.2, CZ], gente, fx, pts });
}

export function apaga(c) {
  const { f } = c, [MX, , MZ] = MIRANTE, x = MX + 1, z = MZ + 1.5, lu = c.em("luz", c.a + 30), ap = c.em("apagou", c.b - 35), fx = [], pts = [];
  const desl = eo(pr(f, ap - 4, ap + 2)), esc = sm(pr(f, ap, ap + 10));
  // alavanca gigante vermelha
  fx.push({ key: "alav" + Math.round(desl * 8), cw: 384, ch: 512, x: x + 0.95, y: 0.85, z: z + 0.1, w: 0.95, h: 1.27, draw: (p) => { const g = p.g; g.fillStyle = "#5c677d"; g.strokeStyle = "#241726"; g.lineWidth = 10; g.fillRect(80, 330, 224, 170); g.strokeRect(80, 330, 224, 170); g.fillStyle = "#FFD21F"; g.fillRect(100, 350, 184, 40); g.fillStyle = "#241726"; g.font = "900 34px Arial Black, Arial"; g.textAlign = "center"; g.fillText("CIDADE", 192, 383); g.save(); g.translate(192, 360); g.rotate(-0.7 + desl * 1.4); g.fillStyle = "#8d949c"; g.fillRect(-14, -260, 28, 260); g.strokeRect(-14, -260, 28, 260); g.fillStyle = "#e63946"; g.beginPath(); g.arc(0, -270, 46, 0, 7); g.fill(); g.stroke(); g.restore(); } });
  if (f >= lu && f < ap) pensa(fx, "SEM LUZ!", x - 0.2, 2.35, z, eo(pr(f, lu, lu + 8)), 1.4);
  const gente = [ator(c.K, x + 0.35, z, { expr: f >= ap ? "grin" : "stern", pose: f >= ap - 4 ? "lift" : "point", blink: pis(f, 7), look: 1 }, { scale: 0.85, seed: 7 }),
    ator(c.H, x - 0.75, z + 0.2, { expr: f >= ap ? "shock" : "nervous", pose: f >= ap ? "cheeks" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [x - 0.2, 1.9, z + 6.4], look: [x - 0.2, 0.6, z - 30], fov: 50 }, { pos: [x - 0.1, 1.6, z + 4.6], look: [x, 0.9, z - 30], fov: 48 });
  return quadro({ luz: "golden", sun: { az: 200, el: 6 }, dim: lerp(1, 0.4, esc), cam: shake(kick(cam, f, ap, 1.3), f, f >= ap && f < ap + 8 ? 0.6 : 0), foco: [x, 1.2, z], gente, fx, pts, over: noite(esc) });
}

export function acordam(c) {
  const { f } = c, [QX, , QZ] = LUGAR.rua, x = QX, z = QZ, es = c.em("escuro", c.a + 10), ac = c.em("acordaram", c.b - 30), fx = [], pts = [];
  const gente = [ator(c.H, x - 0.75, z + 3.4, { expr: f >= ac ? "shock" : "nervous", pose: f >= ac ? "cheeks" : undefined, blink: 0, look: -1 }, { scale: 0.82, seed: 3 }),
    ator(c.K, x + 0.75, z + 3.5, { expr: f >= ac ? "shock" : "nervous", blink: 0, look: 1 }, { scale: 0.82, seed: 7 })];
  // sombras da cidade saindo do chão, uma atrás da outra
  for (let i = 0; i < 9; i++) {
    const t0 = ac - 26 + i * 4, k = sobe(f, t0, 12); if (k <= 0) continue;
    const xx = x - 3.2 + (i % 5) * 1.6 + (i > 4 ? 0.8 : 0), zz = z - 0.4 - (i > 4 ? 1.8 : 0) + ((i * 37) % 7) / 10;
    gente.push(sAtor(fx, escuro(POVO(i * 4 + 1)), xx, zz, { expr: "grin", blink: 0, pose: i % 3 === 0 ? "up" : undefined, look: xx < x ? 1 : -1 }, { scale: 0.8, seed: i + 20, y: lerp(-1.9, 0, k), noBlob: true }));
    if (k < 1) fumaca(fx, xx, 0.2, zz + 0.1, k, 0.9);
  }
  const cam = desliza(c, { pos: [x, 1.7, z + 8.6], look: [x, 1.1, z], fov: 54 }, { pos: [x, 1.6, z + 7.6], look: [x, 1.15, z], fov: 54 });
  return quadro({ luz: "golden", sun: { az: 140, el: 5 }, dim: 0.42, cam: kick(cam, f, ac, 1.2), foco: [x, 1.2, z + 2], gente, fx, pts, flash: f >= ac && f < ac + 3 ? 0.25 : 0, over: noite(1) });
}

export function fuga(c) {
  const { f } = c, [FX, , FZ] = FERRO, cor = sm(pr(f, c.a, c.b)), x = FX, z = FZ - 4 + cor * 6, fx = [], pts = [];
  const gente = [ator(c.H, x - 0.5, z, { mode: "stroll", phase: f * 0.16, expr: "shock", blink: 0, pose: "up", look: 0 }, { scale: 0.85, seed: 3 }),
    ator(c.K, x + 0.6, z - 0.2, { mode: "stroll", phase: f * 0.16 + 0.5, expr: "nervous", blink: 0, pose: "cheeks", look: 0 }, { scale: 0.85, seed: 7 })];
  for (let i = 0; i < 14; i++) {
    const fila = Math.floor(i / 5), xx = x - 3 + (i % 5) * 1.5 + (fila % 2) * 0.6, zz = z - 2.6 - fila * 1.5 - ((i * 13) % 5) / 10;
    gente.push(sAtor(fx, escuro(POVO(i * 3 + 2)), xx, zz, { mode: "stroll", phase: f * 0.16 + i * 0.13, expr: i % 2 ? "grin" : "laugh", blink: 0, pose: i % 3 ? "point" : "up" }, { scale: 0.82, seed: i + 30, noBlob: true }));
  }
  velocidade(fx, x - 1.6, 1.2, z + 0.2, -1); velocidade(fx, x + 1.7, 1.0, z, 1);
  const cam = { pos: [x + 0.2, 1.3, z + 5.4], look: [x, 1.25, z - 1.5], fov: 54 };
  return quadro({ luz: "golden", sun: { az: 120, el: 5 }, dim: 0.45, cam: shake(cam, f, 0.35), foco: [x, 1.2, z], gente, fx, pts, over: noite(0.9) });
}

export function lanterna(c) {
  const { f } = c, [QX, , QZ] = QUADRA, x = QX, z = QZ + 2, la = c.em("lanterna", c.a + 25), vo = c.em("voltou", c.b - 40), fx = [], pts = [];
  const luz = eo(pr(f, la, la + 6)), volta = sm(pr(f, vo - 2, vo + 14));
  if (luz > 0) {
    fx.push({ key: "feixe", kind: "glow", cw: 512, ch: 512, x: x - 0.1, y: 2.4, z: z - 0.6, w: 3.6 * luz, h: 3.6 * luz, draw: (p) => { const g = p.g, gr = g.createRadialGradient(256, 256, 10, 256, 256, 250); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.35, "rgba(255,245,180,.55)"); gr.addColorStop(1, "rgba(255,240,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); } });
    pts.push({ pos: [x - 0.3, 2.2, z], col: "#fff6c8", i: 3 * luz, d: 12 });
  }
  const gente = [ator(c.H, x - 0.35, z + 0.6, { expr: f >= vo ? "grin" : "stern", pose: "up", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }),
    ator(c.K, x + 0.75, z + 0.7, { expr: f >= vo ? "laugh" : "shock", pose: f >= vo ? "up" : "cheeks", blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 })];
  for (let i = 0; i < 8; i++) {
    const xx = x - 3.2 + (i % 4) * 2.1 + (i > 3 ? 1 : 0), zz = z - 1.4 - (i > 3 ? 1.8 : 0), k = sm(pr(f, vo - 4 + i * 2, vo + 8 + i * 2));
    if (k < 1) gente.push(sAtor(fx, escuro(POVO(i * 5 + 2)), xx, zz, { expr: f >= la ? "shock" : "grin", pose: f >= la ? "cheeks" : "point", blink: 0 }, { scale: 0.8 * (1 - k * 0.6), seed: i + 40, y: -1.6 * k, noBlob: true }));
    if (k > 0 && k < 1) fumaca(fx, xx, 0.3, zz + 0.1, k, 1.0);
  }
  const cam = desliza(c, { pos: [x + 0.2, 1.5, z + 6.4], look: [x, 1.4, z - 1], fov: 50 }, { pos: [x + 0.2, 1.5, z + 5.2], look: [x, 1.5, z - 1], fov: 50 });
  const claro = Math.max(luz * 0.35, volta);
  return quadro({ luz: "golden", sun: { az: 140, el: 5 }, dim: lerp(0.42, 1, claro), cam: kick(cam, f, la, 1), foco: [x, 1.3, z], gente, fx, pts, flash: f >= la && f < la + 3 ? [0.6, 0.35, 0.15][f - la] : 0, over: noite(1 - claro) });
}

export function fim(c) {
  const { f } = c, [SX, , SZ] = SHOPPING, x = SX + 1, z = SZ - 3.5, me = c.em("menos", c.a + 25), ms = c.em("mesada", c.b - 25), fx = [], pts = [];
  const sai = sm(pr(f, c.a, me + 10)), sx2 = lerp(x + 2.4, x + 0.85, sai);
  // sacolas de compra na mão da sombra do Kairo
  [["#ff5fa2", -0.34], ["#2E86F0", 0.36], ["#FFD21F", 0.5]].forEach(([cc, dx], i) => fx.push({ key: "sacola" + cc, cw: 256, ch: 320, x: sx2 + dx, y: 0.62 + (i === 2 ? -0.08 : 0), z: z + 0.25, w: 0.36, h: 0.45, draw: (p) => { const g = p.g; g.fillStyle = cc; g.strokeStyle = "#241726"; g.lineWidth = 12; g.fillRect(30, 90, 196, 220); g.strokeRect(30, 90, 196, 220); g.beginPath(); g.arc(128, 90, 52, Math.PI, 0); g.stroke(); g.fillStyle = "#fff"; g.font = "900 60px Arial Black, Arial"; g.textAlign = "center"; g.fillText("$", 128, 230); } }));
  if (f >= ms) balao(fx, "MINHA MESADA!", x - 0.25, 2.35, z + 1.3, eo(pr(f, ms - 4, ms + 3)), 1.6, "#6a3fb5");
  const gente = [sAtor(fx, SOMBRA_K, sx2, z, { mode: sai < 1 ? "stroll" : "stand", phase: f * 0.08, expr: "grin", pose: "carry", blink: 0, look: 1 }, { scale: 0.85, seed: 7, noBlob: true }),
    ator(c.K, x - 0.25, z + 1.2, { expr: f >= ms ? "pained" : f >= me ? "shock" : "neutral", pose: f >= ms ? "cheeks" : "point", blink: pis(f, 7), look: 1 }, { scale: 0.85, seed: 7 }),
    ator(c.H, x - 1.1, z + 1.6, { expr: f >= ms ? "laugh" : "smile", pose: f >= ms ? "point" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [x - 0.1, 1.6, z + 7.4], look: [x - 0.1, 1.3, z + 0.6], fov: 50 }, { pos: [x - 0.1, 1.55, z + 6.6], look: [x - 0.1, 1.35, z + 0.8], fov: 48 });
  return quadro({ interior: true, cam: kick(cam, f, ms, 1), foco: [x - 0.3, 1.2, z + 1], gente, fx, pts });
}
