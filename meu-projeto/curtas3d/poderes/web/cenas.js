// Cenas-padrão do kit de poderes. Cada linha do roteiro escolhe uma cena (tpl) + parâmetros.
// c = { f, a, b, t (0..1 no plano), p (parâmetros da linha), W (mundo), pal(palavra)->quadro|null, H (protagonista), K (parceiro) }
import { ELENCO, MAE, PAI, VO, MED, POVO, DEUS } from "./elenco.js";
import { QUINTAL, PORTA, ESCOLA, CAMPO } from "./mundo.js";
import { cl, sm, pr, eo, ei, lerp, L3, blink, kick, shake, viagem, aura, coroa, balao, explosao, fumaca, estrelas, velocidade, raio, chuva, chamas, bicho, etiqueta } from "./fx.js";

const P = (o, x, y, z, opts, extra = {}) => ({ o, x, y, z, opts, ...extra });
const quem = (n, c) => (n ? ELENCO[n] || c.H : c.H);
const bob = (f, s = 0) => Math.sin(f * 0.12 + s) * 0.06;
const em = (c, chave, def) => { const v = c.p[chave]; const q = v ? c.pal(v) : null; return q ?? (def ?? c.a + 12); };
const HOSP = 300;
// efeito de poder genérico em volta de um ponto (usado em várias cenas)
function poder(fx, pts, tipo, x, y, z, f, k = 1, W) {
  if (k <= 0) return;
  const cores = { fogo: "fogo", gelo: "gelo", raio: "raio", agua: "agua", animais: "verde", tempo: "roxo", chocolate: "ouro", doce: "ouro" };
  aura(fx, pts, x, y, z, f, cores[tipo] || "ouro", 0.8 + 0.4 * k);
  if (tipo === "fogo") chamas(fx, pts, x, y, z + 0.3, f, 1.2 * k);
  if (tipo === "gelo") chuva(fx, x, y, z, f, "neve", 22, 5, 4, 2);
  if (tipo === "raio") for (let i = 0; i < 2; i++) if ((Math.floor(f / 5) + i) % 3 === 0) raio(fx, pts, [x + (i ? 2.5 : -2.5), y + 9, z - 1], [x + (i ? 0.6 : -0.6), y + 1.8, z], f, i);
  if (tipo === "chocolate" || tipo === "doce" || tipo === "moeda") chuva(fx, x, y + 0.5, z, f, tipo, 30, 7, 4.5, 3);
  if (tipo === "agua") chuva(fx, x, y, z, f, "gota", 30, 6, 4.5, 3);
  if (tipo === "animais") for (let i = 0; i < 6; i++) bicho(fx, ["gato", "cachorro", "passaro", "pato"][i % 4], x - 2.6 + i * 1.05, i % 4 === 2 ? y + 1.6 + Math.sin(f * 0.2 + i) * 0.3 : y, z + 0.6 + (i % 2) * 0.5, f, 0.6, i % 4 === 2 ? 0 : 0.25);
  if (tipo === "tempo") for (let i = 0; i < 3; i++) fx.push({ key: "relogio", kind: "glow", cw: 256, ch: 256, x: x + Math.cos(f * 0.04 + i * 2.1) * 1.3, y: y + 1.2 + Math.sin(f * 0.04 + i * 2.1) * 0.6, z: z + 0.4, w: 0.6, h: 0.6, draw: (p) => { p.ell(128, 128, 100, 100, "#efe4ff", 10); p.stroke([[128, 128], [128, 52]], 10); p.stroke([[128, 128], [180, 150]], 10); } });
}

export const T = {
  // abertura: quintal da família, protagonista brilhando no meio, câmera desce do céu
  abre(c) {
    const { f, a, b, p } = c, [qx, , qz] = QUINTAL, H = c.H, fam = p.familia || ["mae", "pai"];
    const t = sm(pr(f, a, Math.min(b, a + 80)));
    const ppl = [P(H, qx, 0, qz, { mode: "stand", expr: p.expr || "grin", blink: blink(f, 1), look: 0 }, { seed: 3 })];
    fam.forEach((n, i) => ppl.push(P(ELENCO[n] || MAE, qx + (i ? 1.5 : -1.5), 0, qz - 0.4, { mode: "stand", expr: i ? "nervous" : "smile", blink: blink(f, 4 + i), look: i ? -1 : 1 }, { seed: 5 + i })));
    if (p.com) ppl.push(P(ELENCO[p.com], qx + 2.8, 0, qz + 0.3, { mode: "stand", expr: "grin", blink: blink(f, 9), look: -1 }, { seed: 7 }));
    const fx = [], pts = []; poder(fx, pts, p.poder || "ouro", qx, 0, qz, f, 1); if (p.coroa !== false) coroa(fx, qx, 2.12 + Math.sin(f * 0.1) * 0.03, qz);
    const cam = viagem({ pos: [qx, 16, qz + 22], look: [qx, 1.5, qz - 2], fov: 42 }, { pos: [qx + 0.4, 1.7, qz + 5.6], look: [qx, 1.25, qz], fov: 40 }, t);
    return { light: "day", cam, dof: { cInf: t > 0.8 ? 6 : 0, focus: [qx, 1.2, qz] }, people: ppl, fx, points: pts };
  },
  // nascimento no hospital: bebê brilhando, médico desmaia
  nasce(c) {
    const { f, a, p, W } = c, Z = HOSP; W.camaBase(); W.mon.desenhar(f, 1.3, false);
    const fall = p.desmaio ? ei(pr(f, em(c, "desmaio", a + 30), em(c, "desmaio", a + 30) + 12)) : 0;
    const bebe = { ...c.H, build: "kid", hat: c.H.hat === "spiky" ? "spiky" : null };
    const ppl = [P(bebe, -0.5, 0.86, Z - 0.2, { mode: "sit", expr: "laugh", blink: blink(f, 1), look: 0.4 }, { scale: 0.6, noBlob: true, seed: 3 }),
      P(MED, lerp(-1.45, -1.7, fall), lerp(0, 0.1, fall), Z + 1.0, { mode: fall > 0 ? "fall" : "stand", expr: fall > 0 ? "dazed" : "shock", blink: 0, look: 1, pose: fall ? undefined : "cheeks" }, { seed: 5, roll: fall * 1.35, ground: 0 }),
      P(MAE, 0.75, 0, Z - 0.6, { mode: "stand", expr: "smile_closed", blink: 1, look: -1 }, { seed: 6 }), P(PAI, 1.45, 0, Z - 1.3, { mode: "stand", expr: "shock", blink: 0, look: -1 }, { seed: 7 })];
    const fx = [], pts = []; aura(fx, pts, -0.5, 0.75, Z - 0.2, f, "ouro", 0.85, 1.4);
    for (let i = 0; i < 8; i++) fx.push({ key: "raioluz", kind: "glow", cw: 64, ch: 512, x: -0.5, y: 1.4, z: Z - 0.4, w: 0.35, h: 3.4, rot: i * 0.785 + f * 0.01, draw: (q) => { const g = q.g, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(255,230,140,0)"); gr.addColorStop(0.5, "rgba(255,230,140,.22)"); gr.addColorStop(1, "rgba(255,230,140,0)"); g.fillStyle = gr; g.fillRect(16, 0, 32, 512); } });
    if (fall > 0.9) estrelas(fx, -2.0, 0.9, Z + 1.0, 0.8);
    const cam = viagem({ pos: [-0.35, 1.45, Z + 6.6], look: [-0.4, 1.05, Z - 0.2], fov: 50 }, { pos: [-0.4, 1.4, Z + 6.0], look: [-0.4, 1.0, Z - 0.2], fov: 50 }, sm(c.t));
    return { light: "day", interior: true, dim: 0.82, cam: kick(cam, f, em(c, "desmaio", a + 30) + 10, 1.2), dof: { cInf: 8, focus: [-0.5, 1, Z - 0.2] }, people: ppl, fx, points: pts, over: etiqueta(p.etiqueta, f, a + 2, a + 60) };
  },
  // poder dentro de casa ou na escola, com plateia reagindo
  sala(c) {
    const { f, a, p, W } = c, loc = p.local || "escola", t0 = em(c, "em"), on = pr(f, t0, t0 + 10), idade = p.idade ?? 0.8;
    const ppl = [], fx = [], pts = []; let foco, cam;
    const prota = (x, z) => ppl.push(P(c.H, x, 0, z, { mode: "stand", expr: on > 0 ? "laugh" : "grin", pose: on > 0 ? "up" : undefined, blink: blink(f, 1), look: 0 }, { scale: idade, seed: 3 }));
    if (loc === "escola") {
      const [ex, , ez] = ESCOLA; prota(ex, ez + 2.6);
      for (let i = 0; i < 6; i++) { const x = ex - 2.8 + (i % 3) * 2.8 + 0.5, z = ez - 1.3 + Math.floor(i / 3) * 2.2; ppl.push(P(POVO(i * 3 + 1), x, on > 0 ? Math.max(0, Math.sin(f * 0.4 + i)) * 0.2 : 0, z, { mode: "stand", expr: on > 0 ? (i % 2 ? "laugh" : "shock") : "neutral", pose: on > 0 && i % 2 ? "up" : undefined, blink: blink(f, i + 10), look: 0 }, { scale: 0.72, seed: i + 1, ground: 0 })); }
      ppl.push(P(VO, ex + 1.5, 0, ez - 2.2, { mode: "stand", expr: on > 0 ? "shock" : "stern", pose: on > 0 ? "cheeks" : "point", blink: 0, look: -1 }, { seed: 12 }));
      poder(fx, pts, p.poder, ex, 0, ez + 1, f, on, W); foco = [ex, 1, ez + 2.6];
      cam = viagem({ pos: [ex + 1.2, 1.6, ez + 7.4], look: [ex, 1.2, ez + 1], fov: 46 }, { pos: [ex + 0.4, 1.3, ez + 5.8], look: [ex, 1.1, ez + 1.6], fov: 44 }, sm(c.t));
    } else {
      const base = loc === "cozinha" ? [215, 0, 200] : [200, 0, 200]; prota(base[0] - 0.55, base[2] + 1.2);
      ppl.push(P(p.quem2 ? ELENCO[p.quem2] : MAE, base[0] + 0.75, 0, base[2] + 0.5, { mode: "stand", expr: on > 0 ? "shock" : "smile", pose: on > 0 ? "cheeks" : undefined, blink: blink(f, 6), look: -1 }, { seed: 6 }));
      poder(fx, pts, p.poder, base[0] - 0.8, 0, base[2] + 1.2, f, on, W); foco = [base[0], 1, base[2] + 1];
      cam = viagem({ pos: [base[0] + 0.6, 1.6, base[2] + 5.4], look: [base[0] + 0.2, 1.1, base[2] + 0.6], fov: 44 }, { pos: [base[0] + 0.2, 1.4, base[2] + 4.6], look: [base[0], 1.1, base[2] + 0.8], fov: 42 }, sm(c.t));
    }
    return { light: "day", interior: true, cam: kick(cam, f, t0, 1), dof: { cInf: 6, focus: foco }, people: ppl, fx, points: pts, flash: f >= t0 && f < t0 + 3 ? [0.6, 0.35, 0.15][Math.floor(f - t0)] : 0, over: etiqueta(p.etiqueta, f, a + 2, a + 64) };
  },
  // castigo no quarto: cabeça baixa, mãe apontando
  castigo(c) {
    const { f, a, p } = c;
    const ppl = [P(c.H, 199.6, 0.6, 199.6, { mode: "sit", expr: "pained", blink: 0.5, look: 0 }, { scale: p.idade ?? 0.8, noBlob: true, seed: 3 }),
      P(p.quem2 ? ELENCO[p.quem2] : MAE, 200.95, 0, 200.5, { mode: "stand", expr: "stern", pose: "point", blink: blink(f, 6), look: -1 }, { seed: 6 })];
    const fx = [], pts = []; aura(fx, pts, 199.6, 0.4, 199.6, f, "ouro", 0.4, 1.4);
    const cam = viagem({ pos: [200.4, 1.5, 205.6], look: [200.25, 1.0, 199.9], fov: 46 }, { pos: [200.3, 1.4, 204.8], look: [200.25, 1.0, 200], fov: 44 }, sm(c.t));
    return { light: "day", interior: true, dim: 0.85, cam, dof: { cInf: 6, focus: [200, 1, 200] }, people: ppl, fx, points: pts, over: etiqueta(p.etiqueta || "CASTIGO", f, a + 4, a + 70) };
  },
  // poder gigante no campo aberto (montanha, raio, fogo, gelo, animais, água...)
  poder(c) {
    const { f, a, b, p, W } = c, [cx, , cz] = CAMPO, t0 = em(c, "em"), on = pr(f, t0, t0 + 12), x = cx, z = cz + 4;
    const ppl = [P(c.H, x, 0, z, { mode: "stand", expr: on > 0 ? "grin" : "smile", pose: on > 0 ? "up" : undefined, blink: blink(f, 1), look: 0 }, { scale: p.idade ?? 0.9, seed: 3 })];
    const fx = [], pts = []; let sh = 0;
    if (p.poder === "montanha") { const g = eo(pr(f, t0, t0 + 40)); W.montanha.visible = true; W.montanha.scale.set(1, Math.max(0.001, g), 1); sh = g > 0 && g < 1 ? 1.4 : 0; if (g > 0 && g < 1) for (let i = 0; i < 4; i++) fumaca(fx, x + 6 + (i - 1.5) * 5, 0.5, cz - 8, ((f - t0) * 0.05 + i * 0.25) % 1, 3); aura(fx, pts, x, 0, z, f, "ouro", on); }
    else poder(fx, pts, p.poder, x, 0, z, f, on, W);
    const acha = p.acha ? c.pal(p.acha) : null;
    if (acha != null && f >= acha) { const k = eo(pr(f, acha, acha + 8)); ppl.push(P(c.K, x + 1.4, 0, z - 0.6 + (1 - k) * 0, { mode: "stand", expr: "laugh", pose: "point", blink: blink(f, 9), look: -1 }, { seed: 7, scale: (p.idade ?? 0.9) * k })); estrelas(fx, x + 1.4, 2.0, z - 0.6, 0.7); }
    const wide = p.poder === "montanha";
    const A = wide ? { pos: [x - 1.2, 1.4, z + 6], look: [x + 1, 2.4, z - 4], fov: 50 } : { pos: [x + 0.8, 1.5, z + 5.4], look: [x, 1.3, z], fov: 42 };
    const B = wide ? { pos: [x - 3, 2.2, z + 9.5], look: [x + 3, 6, z - 12], fov: 54 } : { pos: [x + 2.6, 1.9, z + 6.6], look: [x, 1.6, z], fov: 46 };
    return { light: p.luz || "day", cam: shake(kick(viagem(A, B, sm(pr(f, t0 - 6, b))), f, t0, 1.4), f, sh), dof: { cInf: wide ? 0 : 5, focus: [x, 1.2, z] }, people: ppl, fx, points: pts, flash: f >= t0 && f < t0 + 3 ? [0.6, 0.35, 0.15][Math.floor(f - t0)] : 0, over: etiqueta(p.etiqueta, f, a + 2, a + 64) };
  },
  // invasão: deuses descem do céu sobre a casa, tempo fecha
  invasao(c) {
    const { f, a, b, p } = c, [qx, , qz] = QUINTAL, d = sm(pr(f, a, a + 50)), n = p.quantos || 3;
    const ppl = [P(c.H, qx, 0, qz, { mode: "stand", expr: "shock", blink: 0, look: 0 }, { seed: 3 })];
    const fx = [], pts = [];
    for (let i = 0; i < n; i++) { const gx = qx + (i - (n - 1) / 2) * 4.2, gy = lerp(34, 10.5 + (i % 2) * 1.6, d) + bob(f, i), gz = qz - 5 - (i % 2) * 2;
      ppl.push(P(DEUS(i), gx, gy, gz, { mode: "stand", expr: "stern", pose: i % 2 ? "point" : "up", blink: blink(f, i + 20), look: 0 }, { seed: i + 1, noBlob: true, scale: 1.5 }));
      aura(fx, pts, gx, gy, gz, f, "ouro", 1.4, 3.4); coroa(fx, gx, gy + 3.15, gz, 1.4); }
    const strike = (Math.floor(f) - a) % 23 === 0 && f > a + 10; if (((Math.floor(f) - a) % 23) < 4 && f > a + 10) raio(fx, pts, [qx + ((Math.floor(f / 23) * 37) % 14) - 7, 30, qz - 10], [qx + ((Math.floor(f / 23) * 53) % 10) - 5, 0, qz - 12], f, Math.floor(f / 23));
    const cam = viagem({ pos: [qx + 0.8, 1.3, qz + 6.5], look: [qx, 4, qz - 3], fov: 50 }, { pos: [qx + 0.4, 1.0, qz + 5.2], look: [qx, 6.5, qz - 4], fov: 54 }, sm(c.t));
    return { light: "day", dim: lerp(1, 0.55, d), cam: shake(cam, f, 0.4), dof: { cInf: 0 }, people: ppl, fx, points: pts, flash: ((Math.floor(f) - a) % 23) < 2 && f > a + 10 ? 0.35 : 0, over: etiqueta(p.etiqueta, f, a + 2, a + 60) };
  },
  // batalha no céu: protagonista contra os deuses, cortes de câmera a cada ~24 quadros
  batalha(c) {
    const { f, a, p } = c, [qx, , qz] = QUINTAL, n = p.quantos || 3, hx = qx + Math.sin(f * 0.07) * 1.5, hy = 8 + Math.sin(f * 0.11) * 0.6, hz = qz + 1;
    const ppl = [P(c.H, hx, hy, hz, { mode: "stand", expr: "stern", pose: Math.floor(f / 18) % 2 ? "point" : "up", blink: 0, look: 0 }, { seed: 3, noBlob: true, roll: Math.sin(f * 0.07) * 0.2 })];
    if (p.com) ppl.push(P(ELENCO[p.com], hx - 2, hy - 0.8, hz + 0.6, { mode: "stand", expr: "grin", pose: "point", blink: 0, look: 1 }, { seed: 7, noBlob: true }));
    const fx = [], pts = []; poder(fx, pts, p.poder || "raio", hx, hy, hz, f, 1);
    const deuses = []; for (let i = 0; i < n; i++) { const gx = qx + (i - (n - 1) / 2) * 4.5, gy = 11 + (i % 2) * 1.5 + bob(f, i), gz = qz - 6; deuses.push([gx, gy, gz]);
      ppl.push(P(DEUS(i), gx, gy, gz, { mode: "stand", expr: i % 2 ? "shock" : "stern", pose: "point", blink: 0, look: 0 }, { seed: i + 1, noBlob: true, scale: 1.5 })); aura(fx, pts, gx, gy, gz, f, "ouro", 1.2, 3.4); }
    const ciclo = Math.floor((f - a) / 12), alvo = deuses[ciclo % n];
    if ((f - a) % 12 < 6) raio(fx, pts, [hx, hy + 1.4, hz], [alvo[0], alvo[1] + 2, alvo[2]], f, ciclo, p.poder === "fogo" ? "fogo" : "raio");
    const hit = (f - a) % 12; explosao(fx, alvo[0], alvo[1] + 2, alvo[2] + 0.5, pr(hit, 5, 12), 3);
    const ang = [0, 2][Math.floor((f - a) / 24) % 2], cams = [
      { pos: [hx + 1, hy + 0.6, hz + 6], look: [(hx + alvo[0]) / 2, (hy + alvo[1]) / 2 + 1.5, (hz + alvo[2]) / 2], fov: 52 },
      { pos: [qx + 13, 9.5, qz - 2], look: [(hx + alvo[0]) / 2, (hy + alvo[1]) / 2 + 1.5, (hz + alvo[2]) / 2], fov: 50 },
      { pos: [hx - 1.5, 1.4, hz + 7], look: [hx, hy + 1.5, hz - 1], fov: 54 }];
    return { light: "day", dim: 0.6, cam: shake(cams[ang], f, 0.8), dof: { cInf: 0 }, people: ppl, fx, points: pts, flash: hit === 6 ? 0.3 : 0, over: etiqueta(p.etiqueta, f, a + 2, a + 60) };
  },
  // a mãe (ou vó) aparece na porta e manda (balão com a fala)
  mae(c) {
    const { f, a, b, p } = c, [mx, , mz] = PORTA, n = p.quantos || 3, quem2 = p.quem2 ? ELENCO[p.quem2] : MAE, fala = p.fala || "JÁ PRA DENTRO!";
    const t1 = em(c, "em", a + 8), mid = a + (b - a) * 0.55;
    const ppl = [P(quem2, mx, 0, mz + 0.4, { mode: "stand", expr: "stern", pose: "point", blink: blink(f, 6), look: 0 }, { seed: 6 })];
    const fx = [], pts = []; balao(fx, fala, mx + 0.6, 2.9, mz + 0.6, eo(pr(f, t1, t1 + 6)), 2.0);
    const hx = mx, hy = lerp(7, 5.5, sm(c.t)), hz = mz + 5;
    ppl.push(P(c.H, hx, hy, hz, { mode: "stand", expr: f < mid ? "stern" : "shock", blink: 0, look: 0, pose: f < mid ? "up" : "cheeks" }, { seed: 3, noBlob: true }));
    for (let i = 0; i < n; i++) ppl.push(P(DEUS(i), mx + (i - (n - 1) / 2) * 4.5, 11 + (i % 2) * 1.5, mz - 10, { mode: "stand", expr: "shock", blink: 0, look: 0 }, { seed: i + 1, noBlob: true, scale: 1.5 }));
    const cam = f < mid ? viagem({ pos: [mx + 1.6, 1.3, mz + 5.6], look: [mx + 0.2, 1.7, mz], fov: 40 }, { pos: [mx + 1.1, 1.4, mz + 4.6], look: [mx + 0.2, 1.8, mz], fov: 38 }, sm(pr(f, a, mid)))
      : { pos: [hx + 0.6, hy + 1.5, hz + 4.2], look: [hx, hy + 1.2, hz], fov: 40 };
    return { light: "day", dim: lerp(0.6, 0.85, c.t), cam: kick(cam, f, t1, 1.2), dof: { cInf: 6, focus: f < mid ? [mx, 1.6, mz] : [hx, hy + 1, hz] }, people: ppl, fx, points: pts, over: etiqueta(p.etiqueta, f, a + 2, a + 60) };
  },
  // final: deuses ajoelhados no quintal, ele entra em casa, luz dourada
  fim(c) {
    const { f, a, b, p } = c, [mx, , mz] = PORTA, n = p.quantos || 3, w = sm(pr(f, a + 10, b - 10)), quem2 = p.quem2 ? ELENCO[p.quem2] : MAE;
    const hx = mx, hz = lerp(mz + 4, mz + 1.1, w);
    const ppl = [P(c.H, hx - 0.2, 0, hz, { mode: w > 0 && w < 1 ? "stroll" : "stand", phase: f * 0.25, expr: w < 1 ? "smile" : "smile_closed", blink: blink(f, 1), look: 0 }, { seed: 3 }),
      P(quem2, mx + 0.9, 0, mz + 0.4, { mode: "stand", expr: "smile", pose: w > 0.85 ? "up" : undefined, blink: blink(f, 6), look: -1 }, { seed: 6 })];
    if (p.com) ppl.push(P(ELENCO[p.com], mx - 1.4, 0, mz + 0.8, { mode: "stand", expr: "laugh", blink: blink(f, 9), look: 1 }, { seed: 7 }));
    for (let i = 0; i < n; i++) ppl.push(P(DEUS(i), mx + [-1.7, 1.7, 2.6][i % 3], 0.35, mz + [3.4, 3.4, 1.6][i % 3], { mode: "sit", expr: "nervous", blink: blink(f, i + 20), look: 0 }, { seed: i + 1, scale: 1.3 }));
    const fx = [], pts = []; if (w > 0.9) estrelas(fx, mx + 0.4, 2.6, mz + 0.8, 0.9);
    const cam = viagem({ pos: [mx + 2.5, 2.6, mz + 13], look: [mx + 0.3, 1.2, mz + 2.4], fov: 46 }, { pos: [mx + 1.2, 2.0, mz + 10], look: [mx + 0.3, 1.2, mz + 2], fov: 46 }, sm(c.t));
    return { light: "golden", sun: { az: 200, el: 10 }, cam, dof: { cInf: 6, focus: [mx, 1.2, mz + 1.5] }, people: ppl, fx, points: pts, over: etiqueta(p.etiqueta, f, a + 2, a + 60) };
  },
};
