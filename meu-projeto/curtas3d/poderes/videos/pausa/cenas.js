// "E se você tivesse um botão que pausa o mundo... só por dez segundos?" — tudo no shopping
import { ator, pis, desliza, quadro, sm, pr, eo, lerp, kick, shake, aura, balao, explosao, fumaca, estrelas, coracoes, placa, botao, POVO, SHOPPING } from "../../web/livre.js";
const [SX, , SZ] = SHOPPING; // fonte em (SX, SZ + 1); vitrines em x = SX-7 (sorvetes), SX (games), SX+7 (brinquedos), z = SZ - 7.75
// versão "congelada" de um personagem: todas as cores viram cinza-azulado
const cinza = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => { if (typeof v !== "string" || v[0] !== "#") return [k, v]; const n = parseInt(v.slice(1, 7), 16), l = 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); const h = (x) => Math.round(Math.min(255, x)).toString(16).padStart(2, "0"); return [k, "#" + h(l * 0.8 + 30) + h(l * 0.85 + 34) + h(l * 0.9 + 48)]; }));
const SEG = { jacket: "#241726", pants: "#241726", boots: "#241726", hat: "hair", hair: "#3a2314", skin: "#c99067", build: "stout" };
const MENINA = { ...POVO(11), build: "kid", hat: "hair", hair: "#e76f51" };
// clientes do shopping: andando normalmente ou congelados no meio do passo
const clientes = (f, parado, n = 6) => Array.from({ length: n }, (_, i) => { const o = POVO(i * 5 + 2), x = SX - 6 + i * 2.4, z = SZ - 3 + (i % 3) * 1.6, ph = parado ? i * 1.3 : f * 0.2 + i;
  return ator(parado ? cinza(o) : o, x + (parado ? 0 : Math.sin(f * 0.02 + i) * 0.8), z, { mode: "stroll", phase: ph, expr: parado ? "neutral" : "smile", blink: parado ? 0 : pis(f, i), look: i % 2 ? 1 : -1 }, { scale: 0.92, seed: i + 10 }); });
// contagem regressiva grande no topo da tela
const contagem = (n, f) => (g) => { const t = String(Math.max(0, n)); g.save(); g.font = "900 200px Arial Black, Arial"; g.textAlign = "center"; g.lineWidth = 22; g.strokeStyle = "#241726"; g.fillStyle = n <= 3 ? "#ff3b5c" : "#FFD21F"; g.strokeText(t, 540, 300); g.fillText(t, 540, 300); g.restore(); };
const azul = (k) => (g) => { if (k > 0) { g.fillStyle = `rgba(90,140,255,${0.14 * k})`; g.fillRect(0, 0, 1080, 1920); } };
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const conta = (f, a, durQ) => 10 - Math.floor(((f - a) / durQ) * 10); // 10 → 0 ao longo de durQ quadros

export function abre(c) {
  const { f } = c, pa = c.em("pausa", c.a + 30), p = f >= pa, fx = [], pts = [];
  botao(fx, pts, SX - 0.2, 1.05, SZ + 4.4, p && f < pa + 5, 0.35);
  const gente = [...clientes(f, p), ator(c.H, SX - 0.5, SZ + 4.2, { expr: p ? "grin" : "smile", pose: "carry", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }), ator(c.K, SX + 0.5, SZ + 4.1, { expr: p ? "laugh" : "smile", blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 })];
  const cam = desliza(c, { pos: [SX, 2.0, SZ + 9.5], look: [SX, 1.4, SZ + 2], fov: 50 }, { pos: [SX, 1.6, SZ + 7.8], look: [SX, 1.4, SZ + 3], fov: 46 });
  return quadro({ interior: true, cam: kick(cam, f, pa, 1.2), foco: [SX, 1.3, SZ + 4.2], gente, fx, pts, flash: f >= pa && f < pa + 3 ? [0.5, 0.3, 0.1][f - pa] : 0, over: junta(azul(p ? 1 : 0), p ? contagem(10, f) : null) });
}
export function acha(c) {
  const { f } = c, ac = c.em("achou", c.a + 12), k = eo(pr(f, ac, ac + 14)), fx = [], pts = [];
  botao(fx, pts, SX + 0.35, lerp(0.5, 1.5, k), SZ + 3.2, false, 0.32); if (k > 0) { placa(fx, "SÓ 10 SEGUNDOS", SX + 0.35, 2.05, SZ + 3.2, 1.0, "#ffffff", "#e63946"); estrelas(fx, SX + 0.35, 1.7, SZ + 3.3, 0.5); }
  const gente = [ator(c.K, SX + 0.15, SZ + 3.4, { expr: k > 0 ? "laugh" : "neutral", pose: k > 0 ? "up" : "point", blink: pis(f, 7), look: 0 }, { scale: 0.85, seed: 7 }), ator(c.H, SX - 0.85, SZ + 3.7, { expr: k > 0 ? "shock" : "smile", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 })];
  const cam = desliza(c, { pos: [SX - 0.1, 1.5, SZ + 7.4], look: [SX - 0.2, 1.3, SZ + 3], fov: 42 }, { pos: [SX - 0.1, 1.5, SZ + 6.8], look: [SX - 0.2, 1.4, SZ + 3], fov: 42 });
  return quadro({ interior: true, cam, foco: [SX, 1.3, SZ + 3.4], gente, fx, pts });
}
// os três testes: mesmo esquema (pausa na palavra "teste", contagem rápida, gag na vitrine)
const teste = (c, vx, fala, gag) => {
  const { f } = c, te = c.em("teste", c.a + 4), p = f >= te, fx = [], pts = [], n = p ? conta(f, te, c.b - te) : 10, z = SZ - 5.6;
  const gente = [...clientes(f, p, 4).map((g, i) => ({ ...g, x: vx + [-1.9, 1.9, -2.7, 2.7][i], z: z + 0.9 + (i % 2) * 0.3 }))];
  gag(fx, pts, gente, f, p, z);
  const cam = desliza(c, { pos: [vx + 0.2, 1.7, z + 6.2], look: [vx, 1.6, z - 0.6], fov: 46 }, { pos: [vx + 0.2, 1.6, z + 5.4], look: [vx, 1.6, z - 0.6], fov: 46 });
  return quadro({ interior: true, cam: kick(cam, f, te, 1), foco: [vx, 1.3, z], gente, fx, pts, over: junta(azul(p ? 1 : 0), p ? contagem(n, f) : null) });
};
export function sorvete(c) {
  const vx = SX - 7, gr = c.em("grátis", c.a + 40);
  return teste(c, vx, "", (fx, pts, gente, f, p, z) => {
    for (let i = 0; i < 6; i++) if (!(f >= gr && i < Math.min(6, (f - gr) / 3))) fx.push({ key: "casquinha" + (i % 3), cw: 128, ch: 256, x: vx - 1.0 + i * 0.4, y: 1.15, z: z - 0.3, w: 0.22, h: 0.44, draw: (q) => { q.poly([[34, 110], [94, 110], [64, 240]], "#e9b872", 6); q.ell(64, 80, 46, 44, ["#ff8fab", "#fff3b0", "#a0e7e5"][i % 3], 6); } });
    gente.push(ator(c.H, vx - 0.45, z + 0.4, { expr: "laugh", pose: "fork", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }), ator(c.K, vx + 0.55, z + 0.4, { expr: "grin", pose: "fork", blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 }));
    fx.push({ key: "balcaoSorv", cw: 256, ch: 96, x: vx, y: 0.5, z: z - 0.4, w: 3, h: 1.0, draw: (q) => q.poly([[8, 8], [248, 8], [248, 90], [8, 90]], "#ff5fa2", 6) });
  });
}
export function seguranca(c) {
  const vx = SX + 7, ca = c.em("cabelo", c.a + 30);
  return teste(c, vx, "", (fx, pts, gente, f, p, z) => {
    const troca = f >= ca, seg = { ...SEG, ...(troca ? { hat: "spiky", hair: "#2ec4b6" } : {}) };
    gente.push(ator(p ? cinza(seg) : seg, vx, z + 0.3, { expr: "stern", blink: p ? 0 : pis(f, 4) }, { seed: 9 }));
    if (troca) estrelas(fx, vx, 2.2, z + 0.35, 0.7);
    gente.push(ator(c.K, vx + 1.1, z + 0.7, { expr: troca ? "laugh" : "grin", pose: troca ? "point" : "up", blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 }), ator(c.H, vx - 1.1, z + 0.7, { expr: troca ? "laugh" : "grin", pose: troca ? "cheeks" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }));
  });
}
export function recorde(c) {
  const vx = SX, re = c.em("recorde", c.a + 30);
  return teste(c, vx, "", (fx, pts, gente, f, p, z) => {
    fx.push({ key: "fliper", cw: 256, ch: 384, x: vx, y: 1.0, z: z - 0.3, w: 1.1, h: 1.9, draw: (q) => { q.poly([[20, 20], [236, 20], [236, 380], [20, 380]], "#2E86F0", 8); q.poly([[44, 60], [212, 60], [212, 200], [44, 200]], "#0b1d3a", 6); q.ell(90, 280, 18, 18, "#ff3b5c", 4); q.ell(160, 280, 18, 18, "#FFD21F", 4); } });
    if (f >= re) { placa(fx, "RECORDE: TYK", vx, 2.35, z - 0.2, 1.3, "#FFD21F"); aura(fx, pts, vx - 0.5, 0, z + 0.5, f, "ouro", 0.6); }
    gente.push(ator(c.H, vx - 0.55, z + 0.5, { expr: f >= re ? "laugh" : "stern", pose: f >= re ? "up" : "point", blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }), ator(c.K, vx + 0.75, z + 0.7, { expr: f >= re ? "shock" : "grin", pose: f >= re ? "cheeks" : undefined, blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 }));
  });
}
export function tedio(c) {
  const { f } = c, fx = [], pts = [];
  botao(fx, pts, SX + 0.05, 0.95, SZ + 3.6, false, 0.3);
  const gente = [...clientes(f, false, 5), ator(c.H, SX - 0.45, SZ + 3.4, { mode: "sit", expr: "pained", blink: pis(f, 1), look: 1 }, { y: 0.55, scale: 0.85, seed: 3, noBlob: true }), ator(c.K, SX + 0.55, SZ + 3.4, { mode: "sit", expr: "dazed", blink: pis(f, 7), look: -1 }, { y: 0.55, scale: 0.85, seed: 7, noBlob: true })];
  const cam = desliza(c, { pos: [SX + 0.05, 1.4, SZ + 8.6], look: [SX, 1.1, SZ + 3.4], fov: 46 }, { pos: [SX + 0.05, 1.35, SZ + 8.0], look: [SX, 1.1, SZ + 3.4], fov: 46 });
  return quadro({ interior: true, cam, foco: [SX, 1.1, SZ + 3.4], gente, fx, pts, over: contagem(0, f) });
}
const MX = SX + 3.2, MZ = SZ - 6.8, Y2 = 5.0; // menina: borda do 2º andar (sacada em cima das vitrines)
const sacada = (fx) => fx.push({ key: "sacada", cw: 512, ch: 96, x: MX, y: Y2 - 0.25, z: MZ - 0.4, w: 5, h: 0.6, draw: (q) => { q.poly([[6, 6], [506, 6], [506, 90], [6, 90]], "#c9d7f2", 6); for (let x = 30; x < 500; x += 40) q.stroke([[x, 6], [x, 60]], 5); } });
export function cai(c) {
  const { f } = c, es = c.em("escorregou", c.a + 12), q = pr(f, es, es + 26), y = Y2 - 2.4 * q * q, fx = [], pts = []; sacada(fx);
  const gente = [ator(MENINA, MX, MZ, { mode: f >= es ? "fall" : "stand", expr: f >= es ? "shock" : "smile", pose: f >= es ? "up" : undefined, blink: pis(f, 2) }, { y, seed: 12, noBlob: true, roll: f >= es ? q * 1.2 : 0 }),
    ator(c.H, MX - 1.6, MZ + 4.2, { expr: f >= es ? "shock" : "neutral", pose: f >= es ? "cheeks" : undefined, blink: 0, look: 1 }, { scale: 0.85, seed: 3 }), ator(c.K, MX - 0.6, MZ + 4.6, { expr: f >= es ? "shock" : "neutral", blink: 0 }, { scale: 0.85, seed: 7 })];
  const cam = desliza(c, { pos: [MX - 1.4, 1.4, MZ + 9.5], look: [MX - 0.4, 3.4, MZ], fov: 52 }, { pos: [MX - 1.2, 1.3, MZ + 8.6], look: [MX - 0.3, 3.0, MZ], fov: 54 });
  return quadro({ interior: true, cam: shake(cam, f, f >= es ? 0.6 : 0), foco: [MX, 2.5, MZ], gente, fx, pts });
}
const YAR = Y2 - 2.4 * 0.42 * 0.42 - 0.6; // onde ela fica parada
export function para(c) {
  const { f } = c, ap = c.em("apertei", c.a + 8), p = f >= ap, fx = [], pts = []; sacada(fx);
  const yy = p ? YAR : YAR + 0.3, men = ator(p ? cinza(MENINA) : MENINA, MX, MZ, { mode: "fall", expr: "shock", pose: "up", blink: 0 }, { y: yy, seed: 12, noBlob: true, roll: 0.5 });
  botao(fx, pts, MX - 1.25, 1.0, MZ + 4.3, p && f < ap + 5, 0.3);
  const gente = [men, ator(c.H, MX - 1.6, MZ + 4.2, { expr: p ? "stern" : "shock", pose: "carry", blink: 0, look: 1 }, { scale: 0.85, seed: 3 }), ator(c.K, MX - 0.6, MZ + 4.6, { expr: "shock", pose: p ? "point" : undefined, blink: 0 }, { scale: 0.85, seed: 7 })];
  const cam = !p ? { pos: [MX - 1.45, 1.4, MZ + 6.8], look: [MX - 1.45, 1.3, MZ + 4.2], fov: 36 } : desliza(c, { pos: [MX - 0.8, 1.5, MZ + 9.8], look: [MX - 0.4, 2.6, MZ], fov: 54 }, { pos: [MX - 0.4, 2.0, MZ + 8.4], look: [MX - 0.2, 3.0, MZ], fov: 50 }, pr(f, ap, c.b));
  return quadro({ interior: true, cam: kick(cam, f, ap, 1.4), foco: p ? [MX, 3, MZ] : [MX - 1.5, 1.3, MZ + 4.2], gente, fx, pts, flash: f >= ap && f < ap + 3 ? [0.5, 0.3, 0.1][f - ap] : 0, over: junta(azul(p ? 1 : 0), p ? contagem(10, f) : null) });
}
const pilha = (fx, n, x, z) => { for (let i = 0; i < n; i++) fx.push({ key: "almof" + (i % 4), cw: 256, ch: 128, x: x + ((i * 37) % 5 - 2) * 0.12, y: 0.2 + i * 0.28, z: z + 0.1, w: 1.3, h: 0.5, draw: (q) => { q.g.fillStyle = ["#ff8fab", "#a0e7e5", "#FFD21F", "#b39ddb"][i % 4]; q.g.strokeStyle = "#241726"; q.g.lineWidth = 8; q.g.beginPath(); q.g.roundRect(10, 14, 236, 100, 40); q.g.fill(); q.g.stroke(); } }); };
export function almofadas(c) {
  const { f } = c, co = c.em("correu", c.a + 6), de = c.em("despausei", c.b - 20), n = Math.min(9, Math.max(0, Math.floor((f - co) / ((de - co) / 10)))), fx = [], pts = []; sacada(fx);
  const desp = f >= de, cont = desp ? 0 : 10 - Math.floor(((f - c.a) / (de - c.a)) * 10);
  pilha(fx, n, MX, MZ + 0.2);
  const ida = Math.floor((f - co) / 10) % 2, ph = ((f - co) % 10) / 10, px = ida ? lerp(MX + 3, MX + 0.6, ph) : lerp(MX + 0.6, MX + 3, ph);
  const gente = [ator(cinza(MENINA), MX, MZ, { mode: "fall", expr: "shock", pose: "up", blink: 0 }, { y: YAR, seed: 12, noBlob: true, roll: 0.5 }),
    ator(c.H, desp ? MX - 1.4 : px, MZ + 0.9, { mode: desp ? "stand" : "stroll", phase: f * 0.7, expr: desp ? "stern" : "nervous", pose: desp ? "carry" : "carry", blink: 0, look: ida ? -1 : 1 }, { scale: 0.85, seed: 3 }),
    ator(c.K, desp ? MX + 1.4 : lerp(MX - 3, MX - 0.6, 1 - ph), MZ + 1.3, { mode: desp ? "stand" : "stroll", phase: f * 0.7 + 1, expr: "stern", pose: "carry", blink: 0 }, { scale: 0.85, seed: 7 })];
  if (!desp) for (let i = 0; i < 2; i++) fumaca(fx, px, 0.3, MZ + 0.9, ((f - co) * 0.08 + i / 2) % 1, 0.6);
  const cam = desliza(c, { pos: [MX, 1.7, MZ + 9.6], look: [MX, 2.1, MZ], fov: 50 }, { pos: [MX, 1.7, MZ + 8.6], look: [MX, 2.1, MZ], fov: 50 });
  return quadro({ interior: true, cam: shake(cam, f, cont <= 3 && !desp ? 0.4 : 0), foco: [MX, 2, MZ], gente, fx, pts, over: junta(azul(desp ? 0 : 1), desp ? null : contagem(cont, f)) });
}
export function fim(c) {
  const { f } = c, fo = c.em("fofo", c.a + 10), q = eo(pr(f, c.a, fo)), y = lerp(YAR, 2.4 + 0.2, q), fx = [], pts = []; sacada(fx);
  pilha(fx, 9, MX, MZ + 0.2);
  if (f >= fo) { coracoes(fx, MX, 3.6, MZ + 0.3, f); estrelas(fx, MX, 3.6, MZ + 0.2, 0.6); }
  const gente = [ator(MENINA, MX, MZ, { mode: f >= fo ? "sit" : "fall", expr: f >= fo ? "laugh" : "shock", pose: f >= fo ? "up" : "up", blink: pis(f, 2) }, { y, seed: 12, noBlob: true, roll: f >= fo ? 0 : 0.5 }),
    ator(c.H, MX - 1.4, MZ + 0.9, { expr: f >= fo ? "laugh" : "nervous", pose: f >= fo ? "up" : undefined, blink: pis(f, 1), look: 1 }, { scale: 0.85, seed: 3 }), ator(c.K, MX + 1.4, MZ + 1.3, { expr: f >= fo ? "laugh" : "nervous", pose: f >= fo ? "up" : undefined, blink: pis(f, 7), look: -1 }, { scale: 0.85, seed: 7 }),
    ...clientes(f, false, 4).map((g, i) => ({ ...g, x: MX - 3 + i * 2, z: MZ + 3.2, opts: { ...g.opts, mode: "stand", expr: f >= fo ? "laugh" : "shock", pose: f >= fo ? "up" : "cheeks" } }))];
  const cam = desliza(c, { pos: [MX, 1.8, MZ + 10], look: [MX, 2.0, MZ], fov: 50 }, { pos: [MX + 0.3, 2.2, MZ + 12], look: [MX, 2.0, MZ], fov: 50 });
  return quadro({ interior: true, luz: "golden", cam: kick(cam, f, fo, 1), foco: [MX, 2, MZ], gente, fx, pts });
}
