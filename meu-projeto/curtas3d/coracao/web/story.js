// Linha do tempo do Short 1 (800 quadros = voz.wav 26,66 s). Palavras (quadro de início):
// coração 54 · parado 124 · minuto 151 · explode 231 · dia 261 · levanta 275 · enfermeira 323 · semana 370 · socorro 406
// puxa 422 · janela 452 · gato 471 · descansa 546 · dorme 574 · almoça 589 · banho 628 · mês 651 · famoso 699 · cama 779
import { fxBurst, fxPuff, fxStars } from "../../kit/toon.js";
import { HEROI, ENF, MED, POVO } from "./elenco.js";

export const TOTAL = 800;
const cl = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const pr = (f, a, b) => cl((f - a) / (b - a));
const eo = (x) => 1 - (1 - cl(x)) ** 3, ei = (x) => cl(x) ** 3;
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** câmera por chaves: [{f, pos, look, fov, roll}] com transição suave de `dur` quadros (padrão 24) */
const cam = (keys, f) => {
  let c = { ...keys[0] };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]; if (f < k.f) break;
    const t = k.cut ? 1 : sm((f - k.f) / (k.dur ?? 24));
    c = { pos: L3(c.pos, k.pos, t), look: L3(c.look, k.look, t), fov: lerp(c.fov ?? 40, k.fov ?? c.fov ?? 40, t), roll: lerp(c.roll ?? 0, k.roll ?? 0, t) };
  }
  return c;
};
const creep = (c, f, k = 0.004) => ({ ...c, pos: [c.pos[0] + Math.sin(f * 0.021) * k * 20, c.pos[1] + Math.sin(f * 0.017) * k * 8, c.pos[2] - f * k * 0.3] });
const kick = (c, f, at, a = 1) => { const d = f - at; if (d < 0 || d > 7) return c; const s = (d % 2 ? -1 : 1) * a * (1 - d / 8) * 0.06; return { ...c, look: [c.look[0] + s, c.look[1] + s * 0.6, c.look[2]], roll: (c.roll || 0) + s * 0.15 }; };
const blink = (f, seed) => { const per = 70 + (seed * 37) % 50, ph = (f + seed * 13) % per; return ph < 4 ? [0.5, 1, 1, 0.5][ph] : 0; };

// ---------- cartões de efeito ----------
const SU = 0.00216;
const peito = (x, y, z, sit = false, sc = 1) => [x, y + (sit ? 0.42 : 1.1) * sc, z];
function coracao(fx, pts, [x, y, z], f, rate = 1.3, forte = 1, dz = 0.06) {
  const ph = ((f / 30) * rate) % 1, beat = ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : ph > 0.2 && ph < 0.3 ? 0.5 * Math.sin(((ph - 0.2) / 0.1) * Math.PI) : 0;
  const s = 0.17 * (1 + 0.3 * beat);
  fx.push({ key: "brilho", kind: "glow", cw: 256, ch: 256, x, y, z: z + dz + 0.02, w: (0.36 + 0.22 * beat) * forte, h: (0.36 + 0.22 * beat) * forte,
    draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,110,130,.8)"); gr.addColorStop(0.4, "rgba(255,70,100,.25)"); gr.addColorStop(1, "rgba(255,40,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  fx.push({ key: "coracao", cw: 256, ch: 256, x, y, z: z + dz, w: s, h: s, draw: (p) => {
    const g = p.g; g.beginPath(); g.moveTo(128, 220); g.bezierCurveTo(-10, 120, 40, 10, 128, 70); g.bezierCurveTo(216, 10, 266, 120, 128, 220); g.closePath();
    g.fillStyle = "#ff3b5c"; g.fill(); g.lineWidth = 16; g.strokeStyle = "#241726"; g.stroke(); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(90, 85, 18, 12, -0.6, 0, 7); g.fill(); } });
  
}
const balao = (fx, txt, x, y, z, k, w = 1.6) => k > 0.01 && fx.push({ key: "balao" + txt, cw: 512, ch: 256, x, y, z, w: w * k, h: (w / 2) * k, draw: (p) => {
  const g = p.g; g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 12; g.beginPath(); g.roundRect(20, 20, 472, 160, 50); g.moveTo(200, 178); g.lineTo(170, 240); g.lineTo(260, 178); g.fill(); g.stroke();
  g.fillStyle = "#e63946"; g.font = "900 92px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 102); } });
const explosao = (fx, x, y, z, t, w = 2.4) => t > 0 && t < 1 && fx.push({ key: "burst" + Math.round(t * 30), cw: 512, ch: 512, x, y, z, w, h: w, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxBurst(p, t, "#ffd23f", 12, 40, 280); } });
const fumaca = (fx, x, y, z, t, w = 1.2) => t > 0 && t < 1 && fx.push({ key: "puff" + Math.round(t * 20), kind: "soft", cw: 256, ch: 256, x, y: y + t * 0.8, z, w: w * (0.6 + t), h: w * (0.6 + t), draw: (p) => { p.g.scale(256 / 600, 256 / 600); fxPuff(p, t); } });
const zzz = (fx, x, y, z, f) => fx.push({ key: "zzz" + (Math.floor(f / 6) % 6), cw: 256, ch: 256, x, y, z, w: 0.7, h: 0.7, draw: (p) => {
  const g = p.g, k = Math.floor(f / 6) % 6; g.font = "900 70px Arial Black, Arial"; g.lineWidth = 10; g.strokeStyle = "#241726"; g.fillStyle = "#fff";
  for (let i = 0; i < 3; i++) { const t = ((k / 6) + i / 3) % 1; g.globalAlpha = Math.sin(t * Math.PI); g.strokeText("z", 40 + t * 120, 220 - t * 160); g.fillText("z", 40 + t * 120, 220 - t * 160); } } });
const gato = (fx, x, y, z, salvo) => fx.push({ key: "gato" + (salvo ? 1 : 0), cw: 256, ch: 256, x, y, z, w: 0.55, h: 0.55, draw: (p) => {
  p.ell(128, 170, 62, 58, "#f39c3d", 9); p.ell(128, 100, 58, 50, "#f39c3d", 9);
  p.poly([[82, 75], [92, 30], [118, 62]], "#f39c3d", 8); p.poly([[174, 75], [164, 30], [138, 62]], "#f39c3d", 8);
  if (salvo) { p.arc(108, 100, 10, 8, 200, 340, 7); p.arc(148, 100, 10, 8, 200, 340, 7); } else { p.ell(108, 98, 10, 14, "#241726", 0); p.ell(148, 98, 10, 14, "#241726", 0); }
  p.ell(128, 122, 10, salvo ? 4 : 10, "#7a1f3b", 0); } });
const velocidade = (fx, x, y, z, dir = -1) => fx.push({ key: "vel" + dir, kind: "soft", cw: 512, ch: 256, x, y, z, w: 2.2, h: 1.1, draw: (p) => { const g = p.g; g.strokeStyle = "rgba(255,255,255,.85)"; g.lineCap = "round"; g.lineWidth = 14; for (let i = 0; i < 5; i++) { const yy = 40 + i * 44, x0 = dir < 0 ? 40 + (i % 2) * 60 : 300 - (i % 2) * 60; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + 200, yy); g.stroke(); } } });

// etiqueta de tempo (canto superior) desenhada por cima do quadro
const etiqueta = (txt, f, a, b) => (g) => {
  if (f < a || f >= b) return; const k = Math.min(eo((f - a) / 8), 1 - pr(f, b - 8, b)); if (k <= 0) return;
  g.save(); g.translate(540, 260); g.scale(k, k); g.rotate(-0.04); g.font = "900 86px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  const w = g.measureText(txt).width + 90; g.beginPath(); g.roundRect(-w / 2, -72, w, 144, 30); g.fillStyle = "#FFD21F"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.fillStyle = "#241726"; g.fillText(txt, 0, 6); g.restore();
};

const H = 300; // z do quarto do hospital
const pessoa = (o, x, y, z, opts, extra = {}) => ({ o, x, y, z, opts, ...extra });

// ---------- cenas ----------
const SHOTS = [
  // 1 gancho: no quarto do hospital, o coração de herói brilha; a cama começa a tremer ("não sabe ficar parado")
  { a: 0, b: 137, interior: true, light: "day", build(f, W) {
    W.camaBase(); W.mon.desenhar(f, f < 93 ? 1.3 : 3, false);
    const tre = f >= 93 ? Math.sin(f * 1.7) * 0.03 : 0; W.cama.position.x += tre; W.cama.rotation.z = tre * 0.6;
    const hop = f >= 93 ? Math.abs(Math.sin(f * 0.55)) * 0.08 : 0;
    const P = [pessoa(HEROI.base, -0.5 + tre, 0.92 + hop, H - 0.2, { mode: "sit", expr: f < 60 ? "shock" : f < 93 ? "grin" : "nervous", blink: blink(f, 1), look: 0.3, pose: f >= 100 ? "cheeks" : undefined }, { noBlob: true, seed: 3 }),
      pessoa(MED, -2.6, 0, H - 0.6, { mode: "stand", expr: f < 93 ? "smile" : "shock", blink: blink(f, 5), look: 1, pose: f >= 96 ? "cheeks" : undefined }, { seed: 5 })];
    const fx = [], pts = []; coracao(fx, pts, peito(-0.5 + tre, 0.92 + hop, H - 0.2, true), f, f < 93 ? 1.4 : 4, f < 93 ? 1 : 1.4);
    const c = cam([{ f: 0, pos: [-0.4, 1.4, H + 3.0], look: [-0.5, 1.4, H - 0.2], fov: 36 }, { f: 40, dur: 60, pos: [0.3, 1.6, H + 5.4], look: [-0.7, 1.3, H - 0.4], fov: 42 }], f);
    return { cam: kick(kick(c, f, 96, 1), f, 114, 1), dof: { cInf: 10, focus: [-0.5, 1.2, H - 0.2] }, people: P, fx, points: pts };
  } },
  // 2 primeiro minuto: o monitor dispara e explode
  { a: 137, b: 247, interior: true, light: "day", build(f, W) {
    W.camaBase(); const boom = f >= 231, rate = lerp(1.5, 10, ei(pr(f, 160, 230)));
    W.mon.desenhar(f, rate, boom); W.monitor.rotation.z = boom ? Math.min(0.25, (f - 231) * 0.03) : Math.sin(f * 2.3) * 0.01 * rate;
    const P = [pessoa(HEROI.base, -0.5, 0.92, H - 0.2, { mode: "sit", expr: boom ? "shock" : "nervous", blink: blink(f, 1), look: 1, pose: boom ? "cheeks" : undefined }, { noBlob: true, seed: 3 }),
      pessoa(MED, -2.6, boom ? Math.sin(pr(f, 231, 244) * Math.PI) * 0.3 : 0, H - 0.6, { mode: "stand", expr: boom ? "shock" : "nervous", blink: blink(f, 5), look: 1, pose: boom ? "cheeks" : undefined }, { seed: 5, ground: 0 })];
    const fx = [], pts = []; coracao(fx, pts, peito(-0.5, 0.92, H - 0.2, true), f, boom ? 3 : rate * 0.55, 1.3);
    if (boom) { explosao(fx, 1.0, 1.75, H - 1.7, pr(f, 231, 246), 2.6); fumaca(fx, 1.0, 1.9, H - 1.8, pr(f, 233, 246)); fx.push({ key: "estrelas", cw: 512, ch: 512, x: 1.0, y: 1.9, z: H - 1.6, w: 1.4, h: 1.4, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxStars(p, 0.5); } }); }
    const c = cam([{ f: 137, pos: [1.6, 1.5, H + 2.6], look: [0.6, 1.4, H - 1.0], fov: 38 }, { f: 160, dur: 70, pos: [1.4, 1.7, H + 0.9], look: [1.0, 1.7, H - 2.0], fov: 34 }, { f: 231, cut: true, pos: [0.6, 1.6, H + 4.4], look: [0.2, 1.3, H - 0.8], fov: 44 }], f);
    return { cam: kick(c, f, 231, 2.5), dof: { cInf: f < 231 ? 12 : 0, focus: f < 231 ? [1.0, 1.75, H - 2.0] : undefined }, people: P, fx, points: pts, flash: f >= 231 && f < 235 ? [0.9, 0.6, 0.35, 0.15][f - 231] : 0, over: etiqueta("1º MINUTO", f, 139, 205) };
  } },
  // 3 primeiro dia: levanta a cama com uma mão... com a enfermeira em cima
  { a: 247, b: 356, interior: true, light: "day", build(f, W) {
    W.mon.desenhar(f, 0, true);
    const up = eo(pr(f, 282, 300)), wob = f >= 300 ? Math.sin(f * 0.6) * 0.04 : 0;
    W.cama.position.set(lerp(-0.8, 0.9, up), lerp(0, 1.25, up), H - 0.2); W.cama.rotation.set(0, 0, wob);
    const hx = 0.9, P = [pessoa(HEROI.base, hx, 0, H + 0.2, { mode: "stand", expr: f < 282 ? "neutral" : f < 316 ? "smile" : "grin", blink: blink(f, 1), look: f < 316 ? -1 : 0, pose: f >= 280 ? "lift" : undefined }, { seed: 3 }),
      pessoa(ENF, W.cama.position.x + 0.3, W.cama.position.y + 0.78, H - 0.2, { mode: "sit", expr: f < 300 ? "smile" : "shock", blink: blink(f, 8), look: f < 300 ? 1 : 0, pose: f >= 300 ? "cheeks" : undefined }, { noBlob: true, seed: 2 })];
    const fx = [], pts = []; coracao(fx, pts, peito(hx, 0, H + 0.2), f, 2);
    if (f >= 316 && f < 350) balao(fx, "!!", W.cama.position.x + 1.4, W.cama.position.y + 2.2, H - 0.2, eo((f - 316) / 6), 1.0);
    const c = cam([{ f: 247, pos: [0.4, 1.4, H + 4.6], look: [0.2, 1.2, H - 0.4], fov: 42 }, { f: 290, dur: 30, pos: [0.8, 1.9, H + 6.8], look: [0.8, 2.0, H - 0.2], fov: 46 }, { f: 318, dur: 30, pos: [1.0, 2.0, H + 6.2], look: [0.9, 2.2, H - 0.2], fov: 44 }], f);
    return { cam: kick(c, f, 300, 1.2), dof: { cInf: 6, focus: [0.9, 1.5, H] }, people: P, fx, points: pts, over: etiqueta("1º DIA", f, 249, 300) };
  } },
  // 4 primeira semana: um grito de socorro puxa o peito pela janela
  { a: 356, b: 463, interior: true, light: "day", build(f, W) {
    W.mon.desenhar(f, 0, true); W.camaBase(); W.cama.position.x = -2.2;
    const abre = eo(pr(f, 424, 434)); W.janH.forEach((p, i) => (p.rotation.y = (i ? -1 : 1) * abre * 1.4));
    W.vid.forEach((p, i) => (p.rotation.y = (i ? 1 : -1) * eo(pr(f, 436, 444)) * 1.4));
    const fx = [], pts = [];
    if (f < 436) { // dentro: puxado de costas para a janela
      const t = ei(pr(f, 422, 436)), x = lerp(0.6, 5.2, t), y = lerp(0, 0.9, t);
      const P = [pessoa(HEROI.base, x, y, H - 0.4, { mode: f >= 422 ? "fall" : "stand", expr: f < 394 ? "smile" : f < 422 ? "shock" : "dazed", blink: blink(f, 1), look: 1 }, { seed: 3, roll: f >= 422 ? -0.5 * t : 0, ground: 0 })];
      coracao(fx, pts, peito(x, y, H - 0.4), f, f >= 394 ? 4 : 1.4, f >= 394 ? 1.6 : 1);
      if (f >= 394) balao(fx, "SOCORRO!", 6.4, 2.6, H - 0.5, eo((f - 394) / 6), 2.0);
      const c = cam([{ f: 356, pos: [0.8, 1.5, H + 4.4], look: [0.8, 1.3, H - 0.4], fov: 40 }, { f: 396, dur: 20, pos: [1.8, 1.6, H + 4.8], look: [2.2, 1.5, H - 0.4], fov: 48 }], f);
      return { cam: kick(c, f, 422, 1.5), dof: { cInf: 6, focus: [x, 1.2, H - 0.4] }, people: P, fx, points: pts, over: etiqueta("1ª SEMANA", f, 358, 418) };
    }
    // fora: sai voando pela janela do hospital
    const t = pr(f, 436, 463), x = lerp(6, 14, eo(t)), y = lerp(5.0, 9.5, t), z = lerp(-14.4, -6, eo(t));
    const P = [pessoa(HEROI.base, x, y, z, { mode: "stand", expr: "shock", look: 1, pose: "fly", blink: 0 }, { seed: 3, roll: -0.9, noBlob: true })];
    coracao(fx, pts, [x + 0.45, y + 0.75, z], f, 4, 1.5); velocidade(fx, x - 1.6, y + 0.7, z, -1);
    for (let i = 0; i < 6; i++) fx.push({ key: "caco" + (i % 3), cw: 64, ch: 64, x: 6 + i * 0.4 * t * 3, y: 5.3 - t * t * 3 + i * 0.2, z: -14.6 + t * 2, w: 0.25, h: 0.25, rot: f * 0.3 + i, draw: (p) => p.poly([[8, 8], [56, 20], [24, 56]], "#bfe6ff", 4) });
    const c = { pos: [lerp(2.5, 6, t), lerp(3, 6.5, t), lerp(7, 10, t)], look: [lerp(6.5, x, 0.75), lerp(5.6, y + 0.8, 0.75), lerp(-14.5, z, 0.75)], fov: 46 };
    return { cam: kick(c, f, 437, 1.4), dof: { cInf: 0 }, people: P, fx, points: pts, flash: f >= 436 && f < 439 ? [0.8, 0.45, 0.2][f - 436] : 0 };
  } },
  // 5 até gato preso em árvore
  { a: 463, b: 502, light: "day", build(f, W) {
    const t = eo(pr(f, 463, 486)), pego = f >= 486;
    const x = lerp(31, 41.2, t), y = lerp(8, 4.6, t), z = lerp(33, 27.8, t);
    const P = [pessoa(HEROI.capa, x, y, z, { mode: "stand", expr: pego ? "grin" : "stern", look: 1, pose: pego ? "carry" : "fly", capeFly: 1, capeT: f / 30, blink: blink(f, 1) }, { seed: 3, roll: pego ? 0 : -0.7, noBlob: true })];
    const fx = [], pts = []; coracao(fx, pts, [x + (pego ? 0 : 0.4), y + (pego ? 1.1 : 0.8), z], f, 2.5);
    gato(fx, pego ? x : 41.4, pego ? y + 0.95 : 5.4, pego ? z + 0.12 : 27.6, pego);
    if (pego) fx.push({ key: "estrelas", cw: 512, ch: 512, x: x + 0.6, y: y + 2.0, z, w: 1.0, h: 1.0, draw: (p) => { p.g.scale(512 / 600, 512 / 600); fxStars(p, 0.5); } });
    else velocidade(fx, x - 1.5, y + 0.8, z, -1);
    const c = { pos: [lerp(36, 39.8, sm(pr(f, 463, 492))), lerp(4.2, 5.0, t), lerp(41, 34.2, sm(pr(f, 463, 492)))], look: [lerp(x, 41.2, 0.5 + 0.5 * t), lerp(y + 0.8, 5.6, 0.5 + 0.5 * t), lerp(z, 27.6, 0.5 + 0.5 * t)], fov: 42 };
    return { cam: c, dof: { cInf: 8, focus: [41.2, 5.6, 27.6] }, people: P, fx, points: pts };
  } },
  // 6 um coração de herói nunca descansa (fim de tarde, close no peito)
  { a: 502, b: 561, light: "golden", build(f, W) {
    const P = [pessoa(HEROI.capa, 42, 0, 22, { mode: "stand", expr: f < 539 ? "nervous" : "pained", blink: blink(f, 1), look: 0, capeT: f / 30 }, { seed: 3 })];
    const fx = [], pts = []; coracao(fx, pts, peito(42, 0, 22), f, 2.4, 1.8);
    const c = cam([{ f: 502, pos: [42, 1.35, 24.1], look: [42, 1.2, 22], fov: 36 }, { f: 503, dur: 58, pos: [42, 1.45, 23.4], look: [42, 1.3, 22], fov: 34 }], f);
    return { cam: c, dof: { cInf: 14, focus: [42, 1.2, 22] }, people: P, fx, points: pts, sun: { az: -30, el: 9 } };
  } },
  // 7 sem dormir, sem almoço, nem o banho termina
  { a: 561, b: 645, interior: true, light: "day", build(f, W) {
    const fx = [], pts = [];
    if (f < 587) { // cama de casa: puxado no "dorme"
      const t = ei(pr(f, 574, 586)), x = lerp(199.3, 203.5, t), y = lerp(0.62, 2.4, t);
      const P = [pessoa(HEROI.base, x, y, 199.6, { mode: t > 0 ? "fall" : "sit", expr: f < 574 ? "smile_closed" : "shock", blink: f < 574 ? 1 : 0, look: 1 }, { seed: 3, roll: -t * 0.8, noBlob: true })];
      coracao(fx, pts, peito(x, y, 199.6, t === 0), f, 3); if (f < 574) zzz(fx, 199.9, 1.6, 199.6, f); else velocidade(fx, x - 1.4, y + 0.6, 199.6, -1);
      return { cam: kick(cam([{ f: 561, pos: [200.2, 1.5, 203.4], look: [199.6, 1.0, 199.6], fov: 40 }], f), f, 574, 1.4), dof: { cInf: 6, focus: [199.4, 1, 199.6] }, people: P, fx, points: pts, dim: 0.75 };
    }
    if (f < 604) { // almoço: puxado no "almoça"
      const t = ei(pr(f, 590, 600)), x = lerp(214.3, 219, t), y = lerp(0, 1.8, t);
      const P = [pessoa(HEROI.base, x, y, 200.6, { mode: t > 0 ? "fall" : "stand", expr: f < 590 ? "grin" : "shock", look: 1, pose: f < 590 ? "fork" : undefined, blink: 0 }, { seed: 3, roll: -t * 0.8, ground: 0 })];
      coracao(fx, pts, peito(x, y, 200.6), f, 3); if (t > 0) velocidade(fx, x - 1.4, y + 0.7, 200.6, -1);
      return { cam: kick(cam([{ f: 587, pos: [215.2, 1.6, 204], look: [214.8, 1.0, 200.2], fov: 38 }], f), f, 590, 1.4), dof: { cInf: 6, focus: [214.5, 1, 200.4] }, people: P, fx, points: pts };
    }
    // banho: puxado no "termina", de toalha e espuma na cabeça
    const t = ei(pr(f, 612, 626)), x = lerp(229.6, 234, t), y = lerp(0, 1.8, t);
    const P = [pessoa(HEROI.toalha, x, y, 198.6, { mode: t > 0 ? "fall" : "stand", expr: f < 612 ? "smile_closed" : "shock", look: 1, pose: f < 612 ? "towel" : undefined, blink: f < 612 ? 1 : 0 }, { seed: 3, roll: -t * 0.8, ground: 0 })];
    coracao(fx, pts, peito(x, y, 198.6), f, 3);
    for (let i = 0; i < 7; i++) fx.push({ key: "bolha" + (i % 3), cw: 128, ch: 128, x: x - 0.3 + (i % 4) * 0.2, y: y + 1.95 + Math.floor(i / 4) * 0.18 + Math.sin(f * 0.1 + i) * 0.02, z: 198.7, w: 0.22 + (i % 3) * 0.06, h: 0.22 + (i % 3) * 0.06, draw: (p) => { p.ell(64, 64, 50, 46, "#ffffff", 8); p.ell(48, 48, 12, 9, "#cfefff", 0); } });
    if (f < 612) for (let i = 0; i < 10; i++) fx.push({ key: "gota", cw: 32, ch: 96, x: 229.1 + (i % 5) * 0.16, y: 2.1 - (((f * 0.08) + i * 0.37) % 1) * 1.6, z: 197.8 + Math.floor(i / 5) * 0.3, w: 0.04, h: 0.14, draw: (p) => p.ell(16, 48, 10, 40, "#9ad0ff", 0) });
    if (t > 0) velocidade(fx, x - 1.4, y + 0.7, 198.6, -1);
    return { cam: kick(cam([{ f: 604, pos: [230.2, 1.6, 202.4], look: [229.7, 1.3, 198.6], fov: 40 }], f), f, 612, 1.4), dof: { cInf: 6, focus: [229.6, 1.3, 198.6] }, people: P, fx, points: pts, flash: [587, 604].includes(f) ? 0.5 : 0 };
  } },
  // 8 um mês depois: o herói mais famoso da cidade
  { a: 645, b: 729, light: "day", build(f, W) {
    const P = [];
    for (let i = 0; i < 14; i++) {
      const x = -39.5 + (i % 7) * 1.6 + (Math.floor(i / 7) % 2) * 0.8, z = 5.5 - Math.floor(i / 7) * 1.3;
      P.push(pessoa(POVO(i), x, Math.max(0, Math.sin(f * 0.35 + i)) * 0.25, z, { mode: "stand", expr: i % 2 ? "laugh" : "grin", pose: i % 3 ? "up" : "cheeks", blink: blink(f, i + 10) }, { seed: (i % 7) + 1, ground: 0 }));
    }
    const fx = [], pts = [];
    if (f >= 688) {
      const t = pr(f, 688, 729), x = lerp(-44, -24, t), y = lerp(12, 13, t);
      P.push(pessoa(HEROI.capa, x, y, 6, { mode: "stand", expr: "grin", look: 1, pose: "fly", capeFly: 1, capeT: f / 30 }, { seed: 3, roll: -0.8, noBlob: true }));
      coracao(fx, pts, [x + 0.4, y + 0.8, 7], f, 2); velocidade(fx, x - 1.6, y + 0.7, 7, -1);
    }
    for (let i = 0; i < 30; i++) fx.push({ key: "conf" + (i % 5), cw: 32, ch: 32, x: -42 + ((i * 7.3) % 16), y: 12 - (((f - 645) * 0.06 + i * 0.37) % 1) * 11, z: 2 + (i % 4), w: 0.25, h: 0.16, rot: f * 0.2 + i, draw: (p) => { p.g.fillStyle = ["#ff5fa2", "#FFD21F", "#4cc9f0", "#52b788", "#2E86F0"][i % 5]; p.g.fillRect(0, 0, 32, 32); } });
    const c = cam([{ f: 645, pos: [-34, 1.7, -3], look: [-34, 2.4, 6], fov: 44 }, { f: 655, dur: 45, pos: [-34, 4.0, -17], look: [-34, 8.6, 9], fov: 46 }], f);
    return { cam: creep(c, f - 645), dof: { cInf: 0 }, people: P, fx, points: pts, flash: f < 649 ? [0.9, 0.6, 0.35, 0.15][f - 645] : 0, over: etiqueta("1 MÊS DEPOIS", f, 647, 700) };
  } },
  // 9 virada: tudo que ele queria era voltar pra cama — puxado de novo no "cama"
  { a: 729, b: TOTAL, light: "golden", build(f, W) {
    const t = ei(pr(f, 779, 795)), x = lerp(0, 9, t), y = lerp(18, 20.5, t) + Math.sin(f * 0.08) * 0.08;
    const P = [pessoa(HEROI.capa, x, y, -2, { mode: f < 779 ? "stand" : "fall", expr: f < 760 ? "neutral" : f < 779 ? "nervous" : "shock", blink: f < 770 ? Math.max(0.5, blink(f, 1)) : 0, look: 0, capeT: f / 30, capeFly: 0.4 }, { seed: 3, roll: -t * 0.9, noBlob: true })];
    const fx = [], pts = []; coracao(fx, pts, peito(x, y, -2), f, f < 779 ? 1.6 : 5, f < 779 ? 1 : 1.6);
    if (f >= 736 && f < 779) zzz(fx, x + 0.5, y + 2.0, -2, f);
    if (f >= 779) velocidade(fx, x - 1.6, y + 0.7, -2, -1);
    const c = cam([{ f: 729, pos: [0.6, 19.6, 3.4], look: [0, 19.2, -2], fov: 40, roll: 0 }, { f: 735, dur: 40, pos: [0.3, 19.4, 1.6], look: [0, 19.1, -2], fov: 36, roll: -0.04 }, { f: 779, dur: 14, pos: [2.0, 20, 5], look: [x, y + 1, -2], fov: 46, roll: 0.03 }], f);
    return { cam: kick(c, f, 779, 1.8), dof: { cInf: 12, focus: [x, y + 1.2, -2] }, people: P, fx, points: pts, sun: { az: 20, el: 6 } };
  } },
];

export function estado(f, W) {
  const s = SHOTS.find((x) => f >= x.a && f < x.b) || SHOTS[SHOTS.length - 1];
  W.janH.forEach((p) => (p.rotation.y = 0)); W.vid.forEach((p) => (p.rotation.y = 0)); W.monitor.rotation.z = 0;
  const S = s.build(f, W);
  S.light = s.light;
  if (!S.sun && s.interior) S.sun = { az: 160, el: 55 };
  return S;
}
