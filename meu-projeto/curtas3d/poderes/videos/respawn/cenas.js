// "Respawn" (parte 1) — cenários próprios: RP (praça da fonte com dois sóis), RF (floresta), RA (arena), RQ (quarto da pousada).
// Personagens originais: você (LEO), a menina de cabelo branco, a sombra mascarada e você mais velho.
// Edição do canal: CADA CORTE É UMA CENA NOVA, começando na palavra exata da narração (planos por palavra).
import { quadro, sm, pr, eo, lerp, kick, shake, explosao, fumaca, RP, RF, RA, RQ } from "../../web/livre.js";
import { pessoa, LEO } from "../../web/pessoa.js";
import { sombra, mascaraSolta, espada, lagrimas, luzFx } from "../../web/respawn.js";

const [PX, , PZ] = RP, [FX, , FZ] = RF, [AX, , AZ] = RA, [QX, , QZ] = RQ;
const MENINA = { id: "menina", pele: "#f6d7c3", cabelo: "#f1f3f5", olhos: "#9d4edd", camisa: "#cdb4db", calca: "#b8a1d1", tenis: "#6d597a", volume: 1.18 };
const MENINA_V = { ...MENINA, id: "meninaV", olhos: "#e63946" };
const VELHO = { ...LEO, id: "leoVelho", cabelo: "#9aa0a6", camisa: "#212529", calca: "#212529", tenis: "#343a40" };
const pisca = (f, s = 0) => (f + s * 37) % 97 < 4;
const C = (pos, look, fov = 40) => ({ pos, look, fov });
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const noite = (k = 0.72) => (g) => { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(50,60,140,${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const tinta = (cor, k) => (g) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = `rgba(${cor},${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const preto = (k) => (g) => { if (k <= 0) return; g.fillStyle = `rgba(0,0,0,${Math.min(1, k)})`; g.fillRect(0, 0, 1080, 1920); };
const vinheta = (k = 0.6) => (g) => { const gr = g.createRadialGradient(540, 900, 460, 540, 960, 1250); gr.addColorStop(0, "rgba(8,6,20,0)"); gr.addColorStop(1, `rgba(8,6,20,${k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const linhas = (k, cor = "255,255,255") => (g, f) => { if (k <= 0) return; g.save(); g.strokeStyle = `rgba(${cor},${0.45 * k})`; for (let i = 0; i < 46; i++) { const a = i * 2.39 + Math.floor(f / 2) * 0.13, r0 = 430 + ((i * 53) % 200); g.lineWidth = 2 + (i % 4) * 2; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * 1500, 900 + Math.sin(a) * 1500); g.stroke(); } g.restore(); };
const glitch = (k, f) => (g) => { if (k <= 0) return; g.save(); for (let i = 0; i < 9; i++) { const y = ((f * 37 + i * 211) % 1920), h = 20 + (i * 13) % 60; g.fillStyle = i % 2 ? `rgba(255,40,80,${0.35 * k})` : `rgba(60,220,255,${0.35 * k})`; g.fillRect(0, y, 1080, h); } g.restore(); };
function texto(g, t, y, cor, tam, k = 1) { if (k <= 0) return; g.save(); g.translate(540, y); g.scale(k, k); g.font = `900 ${tam}px Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = tam * 0.13; g.strokeStyle = "#000"; g.fillStyle = cor; g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); }
const contador = (n, f, t0) => (g) => texto(g, `MORTE Nº ${n}`, 300, "#ff3b3b", 92, f >= t0 ? lerp(1.5, 1, eo(pr(f, t0, t0 + 6))) : 0);
const flashEm = (f, at, n = 4) => (at != null && f >= at && f < at + n ? [0.85, 0.55, 0.3, 0.12][Math.floor(f - at)] ?? 0 : 0);
const vermelhoEm = (f, at) => (at != null && f >= at && f < at + 8 ? 0.55 * (1 - (f - at) / 8) : 0);
/** planos por palavra: lista [[palavra|null, (f, t0) => ({cam, fx?, over?, flash?, luz?, interior?})]] */
function planos(c, lista) { let i = 0, t0 = c.a; lista.forEach(([w], k) => { const t = w == null ? c.a : c.em(w, null) - 2; if (t != null && c.f >= t && t >= t0 - 1) { i = k; t0 = t; } }); const r = lista[i][1](c.f, t0, c.f - t0); r.cam = kick({ ...r.cam, fov: r.cam.fov * (1 - 0.0025 * Math.min(40, c.f - t0)) }, c.f, t0, 0.6); r.t0 = t0; return r; }
function mk(c, base, lista) { const r = planos(c, lista), fx = []; base(fx, c.f, r); if (r.fx) r.fx(fx); const sh = r.shake ?? 0;
  return quadro({ luz: r.luz || base.luz || "day", interior: r.interior ?? base.interior, cam: shake(r.cam, c.f, sh), foco: r.foco || r.cam.look, fx, flash: r.flash || 0, over: junta(r.noite ? noite(r.noite) : null, r.over, vinheta(0.55)) }); }
// rosto (cabeça ~1,52 m) e corpo
const rosto = (x, z, d = 1.0, dx = 0, fov = 30) => C([x + dx * 1.6, 1.5, z + d * 1.75], [x, 1.47, z], Math.max(30, fov));
const corpo = (x, z, d = 3.6, fov = 40) => C([x + 0.3, 1.2, z + d], [x, 1.0, z], fov);
const LX = PX + 0.4, LZ = PZ + 4.6, MX = PX + 1.6, MZ = PZ + 5.4; // você e a menina na frente da fonte

// 1 — atropelado → acorda num mundo de fantasia
export function chega(c) {
  const at = c.em("escola", c.a + 50);
  return mk(c, (fx, f, r) => { if (r.t0 >= c.em("acordasse", 1e9) - 2) pessoa(fx, LEO, LX, LZ, { expr: f < c.em("mundo", 1e9) ? "sono" : "susto", olhar: f >= c.em("dois", 1e9) ? [0.2, -1] : [0, 0], piscar: pisca(f) }); }, [
    [null, (f, t0) => ({ cam: C([PX, 2, PZ + 30], [PX, 2, PZ], 40), over: (g) => { g.fillStyle = "#0b0d17"; g.fillRect(0, 0, 1080, 1920); const k = pr(f, t0, at); for (const dx of [-1, 1]) { const gr = g.createRadialGradient(540 + dx * 180 * (0.4 + k), 1000, 5, 540 + dx * 180 * (0.4 + k), 1000, 120 + 900 * k * k); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); } g.fillStyle = "#1b1b1b"; g.fillRect(0, 1500, 1080, 420); }, shake: 0.4 })],
    ["escola", (f, t0) => ({ cam: C([PX, 2, PZ + 30], [PX, 2, PZ], 40), flash: flashEm(f, t0), over: (g) => { preto(1)(g); g.save(); g.strokeStyle = `rgba(255,40,60,${1 - pr(f, t0 + 6, t0 + 40)})`; g.lineWidth = 8; g.beginPath(); for (let x = 0; x <= 1080; x += 12) { const u = (x / 1080) * 6 - pr(f, t0, t0 + 40) * 6, b = Math.abs(u % 1) < 0.08 && pr(f, t0, t0 + 40) < 0.7 ? -180 : 0; g.lineTo(x, 960 + b); } g.stroke(); g.restore(); }, shake: f < t0 + 10 ? 2 : 0 })],
    ["acordasse", (f, t0) => ({ cam: { ...rosto(LX, LZ, 0.9), roll: 0.25 * (1 - pr(f, t0, t0 + 20)) }, over: preto(1 - pr(f, t0, t0 + 14)) })],
    ["mundo", () => ({ cam: C([PX + 6, 1.4, PZ + 16], [PX, 4, PZ - 10], 54) })],
    ["dois", () => ({ cam: C([PX + 1, 1.6, PZ + 8], [PX - 6, 30, PZ - 70], 44) })],
    ["fonte", () => ({ cam: C([PX + 3.5, 1.2, PZ + 3.5], [PX, 1.8, PZ], 46) })],
    ["pedra", () => ({ cam: C([LX + 2.2, 1.3, LZ + 4.2], [PX, 1.4, PZ + 1.5], 44) })],
  ]);
}
// 2 — a menina: "finalmente você chegou" → cidade, comida, quarto
export function menina(c) {
  const ma = c.em("mão", c.a + 30);
  return mk(c, (fx, f, r) => {
    const noQuarto = f >= c.em("quarto", 1e9) - 2;
    if (!noQuarto) { pessoa(fx, MENINA, MX, MZ, { expr: f >= c.em("sorri", 1e9) ? "sorriso" : "feliz", piscar: pisca(f, 3), bracos: { d: f >= ma ? "tchau" : "baixo" }, aceno: f >= ma ? f * 0.3 : 0 }); pessoa(fx, LEO, LX, LZ, { expr: "susto", olhar: [1, 0], piscar: pisca(f) }); }
    else pessoa(fx, LEO, QX - 2, QZ - 0.6, { expr: "sono", agacha: 0.45, piscar: true });
  }, [
    [null, () => ({ cam: corpo(MX, MZ, 4.4, 42) })],
    ["cabelo", () => ({ cam: rosto(MX, MZ, 1.1, 0.2, 32) })],
    ["mão", () => ({ cam: C([MX + 0.9, 1.6, MZ + 1.6], [MX + 0.4, 1.7, MZ], 36) })],
    ["sorri", () => ({ cam: rosto(MX, MZ, 0.85, -0.1, 28) })],
    ["finalmente", () => ({ cam: rosto(LX, LZ, 0.95, 0.15, 30) })],
    ["cidade", () => ({ cam: C([PX - 5, 1.8, PZ + 13], [PX + 1, 1.4, PZ + 4], 50) })],
    ["comida", () => ({ cam: C([PX + 9.5, 1.9, PZ + 5.5], [PX + 9, 1.2, PZ + 1], 40) })],
    ["quarto", () => ({ cam: C([QX + 2.5, 2.2, QZ + 3.2], [QX - 1.5, 0.8, QZ - 1.5], 54), interior: true })],
    ["dormir", () => ({ cam: rosto(QX - 2, QZ - 0.6, 1.0, 0.3, 32), interior: true })],
  ]);
}
// 3 — a sombra entra pela janela e atravessa o seu peito; tudo apaga
export function morte1(c) {
  const at = c.em("atravessa", c.a + 80), ap = c.em("apaga", c.b - 20);
  return mk(c, (fx, f) => {
    pessoa(fx, LEO, QX - 2, QZ - 0.6, { expr: f >= at ? "grito" : "sono", agacha: 0.45, piscar: f < at });
    const dentro = f >= c.em("janela", 1e9) + 6;
    sombra(fx, dentro ? QX - 1.0 : QX + 1.5, dentro ? QZ - 0.2 : QZ - 3.4, { lamina: true, golpe: f >= at, fase: f * 0.1 }, { h: 2.1 });
    if (f >= at) luzFx(fx, QX - 2, 1.0, QZ - 0.4, 1.4 * (1 - pr(f, at + 10, at + 30)), "255,30,50", 0.8);
  }, [
    [null, () => ({ cam: C([QX + 2.5, 2.2, QZ + 3.2], [QX - 1.5, 0.8, QZ - 1.5], 54), interior: true, noite: 0.78 })],
    ["sombra", () => ({ cam: C([QX + 0.4, 1.3, QZ + 2.6], [QX + 1.5, 1.2, QZ - 3.4], 46), interior: true, noite: 0.78 })],
    ["olhos", () => ({ cam: C([QX + 1.5, 1.72, QZ - 1.9], [QX + 1.5, 1.72, QZ - 3.4], 34), interior: true, noite: 0.78 })],
    ["janela", () => ({ cam: C([QX + 2.6, 1.2, QZ + 2.6], [QX - 1, 1.3, QZ - 0.5], 46), interior: true, noite: 0.78 })],
    ["atravessa", (f, t0) => ({ cam: rosto(QX - 2, QZ - 0.6, 1.0, 0.2, 30), interior: true, noite: 0.7, flash: flashEm(f, t0), over: tinta("255,30,40", vermelhoEm(f, t0)), shake: f < t0 + 10 ? 1.6 : 0 })],
    ["lâmina", () => ({ cam: C([QX + 1.4, 1.4, QZ + 3.4], [QX - 1.5, 1.0, QZ - 0.5], 40), interior: true, noite: 0.78 })],
    ["apaga", (f, t0) => ({ cam: rosto(QX - 2, QZ - 0.6, 0.8, 0, 26), interior: true, noite: 0.78, over: preto(pr(f, t0, t0 + 14)) })],
  ]);
}
// 4 — volta: mesma manhã, mesma frase
export function volta(c) {
  return mk(c, (fx, f) => { pessoa(fx, LEO, LX, LZ, { expr: f >= c.em("chegou", 1e9) ? "medo" : "susto", olhar: [1, 0], piscar: pisca(f) }); if (f >= c.em("menina", 1e9) - 2) pessoa(fx, MENINA, MX, MZ, { expr: "sorriso", bracos: { d: f >= c.em("mão", 1e9) ? "tchau" : "baixo" }, aceno: f * 0.3, piscar: pisca(f, 3) }); }, [
    [null, (f, t0) => ({ cam: rosto(LX, LZ, 0.8, 0, 26), over: preto(1 - pr(f, t0, t0 + 10)), flash: flashEm(f, t0 + 10) * 0.5 })],
    ["fonte", () => ({ cam: C([PX - 3, 0.8, PZ + 3.4], [PX, 2.2, PZ], 48) })],
    ["manhã", () => ({ cam: C([PX + 6, 1.4, PZ + 16], [PX, 4, PZ - 10], 54) })],
    ["sóis", () => ({ cam: C([PX + 1, 1.6, PZ + 8], [PX - 6, 30, PZ - 70], 44) })],
    ["menina", () => ({ cam: corpo(MX, MZ, 4.4, 42) })],
    ["mão", () => ({ cam: C([MX + 0.9, 1.6, MZ + 1.6], [MX + 0.4, 1.7, MZ], 36) })],
    ["finalmente", () => ({ cam: rosto(MX, MZ, 0.85, -0.1, 28) })],
    ["chegou", (f, t0) => ({ cam: rosto(LX, LZ, 0.8, 0.1, 26), shake: 0.6, over: glitch(f < t0 + 8 ? 1 : 0, f) })],
  ]);
}
// 5 — "Você morreu e voltou. Respawn."
export function respawn(c) {
  return mk(c, (fx, f) => pessoa(fx, LEO, LX, LZ, { expr: "medo", piscar: pisca(f) }), [
    [null, () => ({ cam: rosto(LX, LZ, 1.0, 0.2, 30), over: tinta("255,30,40", 0.12) })],
    ["voltou", (f, t0) => ({ cam: corpo(LX, LZ, 3.2, 44), over: glitch(1, f), shake: 0.8 })],
    ["Respawn", (f, t0) => ({ cam: rosto(LX, LZ, 1.3, 0, 34), flash: flashEm(f, t0), shake: f < t0 + 10 ? 1.4 : 0, over: junta(glitch(0.6, f), (g) => { texto(g, "RESPAWN", 960, "#39ff6a", 170, lerp(1.6, 1, eo(pr(f, t0, t0 + 6)))); contador(1, f, t0)(g); }) })],
  ]);
}
// 6 — tenta fugir pela floresta (morre), se esconder no castelo (morre), lutar (morre)
export function tenta(c) {
  const m1 = c.em("morre", c.a + 40), ca = c.em("castelo", c.a + 120), m2 = ca + 16, no = c.em("novo", c.b - 10);
  const n = c.f >= no ? 4 : c.f >= m2 ? 3 : c.f >= m1 ? 2 : 0;
  return mk(c, (fx, f, r) => {
    if (r.t0 < c.em("Volta", 1e9) - 2) { pessoa(fx, LEO, FX, FZ - lerp(0, 8, pr(f, c.a, m1)), { expr: f >= m1 ? "grito" : "medo", passo: 1, fase: f * 0.4, balanco: 1 }); if (f >= m1 - 8) sombra(fx, FX + 0.9, FZ - 8 - 0.6, { lamina: true, golpe: f >= m1, fase: f * 0.1 }); }
    else if (r.t0 < c.em("lutar", 1e9) - 2) { pessoa(fx, LEO, PX - 6.3, PZ - 8.5, { expr: f >= m2 ? "grito" : "medo", agacha: 0.5, olhar: [1, 0] }); if (f >= m2 - 8) sombra(fx, PX - 5.4, PZ - 8.2, { lamina: true, golpe: f >= m2 }); }
    else { pessoa(fx, LEO, LX, LZ, { expr: f >= no ? "grito" : "foco", bracos: { e: "frente", d: "cintura" } }); sombra(fx, LX + 1.3, LZ - 0.4, { lamina: true, golpe: f >= no, fase: f * 0.1 }); }
  }, [
    [null, () => ({ cam: C([FX + 1.5, 1.2, FZ + 3], [FX, 1.2, FZ - 8], 46), noite: 0.45 })],
    ["morre", (f, t0) => ({ cam: rosto(FX, FZ - 8, 1.1, 0.2, 32), noite: 0.45, flash: flashEm(f, t0), over: junta(tinta("255,30,40", vermelhoEm(f, t0)), contador(2, f, t0)), shake: 1.4 })],
    ["Volta", (f, t0) => ({ cam: C([PX - 3, 0.8, PZ + 3.4], [PX, 2.2, PZ], 48), flash: flashEm(f, t0) * 0.6, over: junta(glitch(f < t0 + 6 ? 1 : 0, f), contador(2, f, 0)) })],
    ["esconder", () => ({ cam: C([PX - 4.6, 1.0, PZ - 6.2], [PX - 6.3, 0.9, PZ - 8.5], 40), over: contador(2, 1, 0) })],
    ["castelo", (f, t0) => ({ cam: f < m2 ? C([PX + 2, 2, PZ + 6], [PX, 12, PZ - 40], 46) : rosto(PX - 6.3, PZ - 8.5, 1.0, 0.3, 32), flash: flashEm(f, m2), over: junta(tinta("255,30,40", vermelhoEm(f, m2)), contador(f >= m2 ? 3 : 2, f, f >= m2 ? m2 : 0)), shake: f >= m2 && f < m2 + 10 ? 1.4 : 0 })],
    ["lutar", () => ({ cam: C([LX + 3, 1.4, LZ + 3.5], [LX + 0.6, 1.2, LZ], 44), over: contador(3, 1, 0) })],
    ["novo", (f, t0) => ({ cam: rosto(LX, LZ, 0.9, -0.1, 30), flash: flashEm(f, t0), over: junta(tinta("255,30,40", vermelhoEm(f, t0)), contador(4, f, t0)), shake: 1.4 })],
  ]);
}
// 7 — morte 47: você já sabe tudo. cada passo, cada golpe, cada segundo
export function sabe(c) {
  return mk(c, (fx, f, r) => { pessoa(fx, LEO, AX, AZ + 2, { expr: "foco", piscar: pisca(f), inclina: f >= c.em("golpe", 1e9) && f < c.em("golpe", 1e9) + 14 ? -0.12 : 0 }); sombra(fx, AX + 1.2, AZ + 1.2, { lamina: true, golpe: f >= c.em("golpe", 1e9), fase: f * 0.1 }); }, [
    [null, (f, t0) => ({ cam: C([AX + 0.3, 1.5, AZ + 7 - pr(f, t0, t0 + 60) * 1.5], [AX + 0.5, 1.2, AZ + 1.6], 40), noite: 0.55, over: (g) => { preto(0.5)(g); texto(g, "MORTE Nº 47", 940, "#ff3b3b", 130, lerp(1.6, 1, eo(pr(f, t0, t0 + 6)))); } })],
    ["sabe", () => ({ cam: rosto(AX, AZ + 2, 0.95, 0.15, 30), noite: 0.5 })],
    ["passo", () => ({ cam: C([AX + 0.4, 0.5, AZ + 5], [AX + 0.6, 0.7, AZ + 1.6], 42), noite: 0.5 })],
    ["golpe", (f, t0) => ({ cam: C([AX - 1.6, 1.4, AZ + 4.2], [AX + 0.5, 1.4, AZ + 1.5], 42), noite: 0.5, over: linhas(f < t0 + 10 ? 1 : 0), shake: 0.8 })],
    ["segundo", () => ({ cam: rosto(AX, AZ + 2, 0.7, 0, 22), noite: 0.5, over: tinta("120,200,255", 0.1) })],
  ]);
}
// 8 — desvia, pega a espada, treina toda noite, vira o mais forte do reino
export function forte(c) {
  const es = c.em("espada", c.a + 50), tr = c.em("treina", c.a + 80);
  return mk(c, (fx, f, r) => {
    if (f < tr - 2) { pessoa(fx, LEO, AX, AZ + 2, { expr: "foco", inclina: f < es ? -0.15 : 0, agacha: f >= es - 4 && f < es + 12 ? 0.4 : 0, bracos: { d: f >= es + 10 ? "alto" : "baixo" } }); sombra(fx, AX + 1.3, AZ + 1.1, { lamina: true, golpe: f < es, fase: f * 0.1 }); if (f < es + 10) espada(fx, AX + 0.4, 0.06, AZ + 2.4, 1.1, Math.PI / 2); else espada(fx, AX + 0.32, 2.25, AZ + 2.05, 1.1, 0.1, 1); }
    else { const s = Math.sin(f * 0.35); pessoa(fx, LEO, PX + 3, PZ + 8, { expr: "foco", bracos: { d: s > 0 ? "alto" : "cintura" }, passo: 0.4, fase: f * 0.35 }); espada(fx, PX + 3 + (s > 0 ? 0.32 : 0.45), s > 0 ? 2.25 : 1.3, PZ + 8.05, 1.1, s > 0 ? 0.1 : 1.3, 1); }
  }, [
    [null, (f, t0) => ({ cam: C([AX - 1.8, 1.3, AZ + 5], [AX + 0.5, 1.3, AZ + 1.5], 44), noite: 0.5, over: linhas(0.6), shake: 0.5 })],
    ["espada", (f, t0) => ({ cam: f < es + 10 ? C([AX + 1.2, 1.0, AZ + 5], [AX + 0.3, 0.6, AZ + 2.2], 40) : corpo(AX, AZ + 2, 3.2, 42), noite: 0.5, flash: flashEm(f, es + 10) * 0.6 })],
    ["treina", () => ({ cam: C([PX + 4, 1.4, PZ + 13.5], [PX + 3, 1.35, PZ + 8], 44), noite: 0.7 })],
    ["reino", () => ({ cam: C([PX + 3.6, 0.5, PZ + 12], [PX + 3, 1.7, PZ + 8], 50), noite: 0.55 })],
    ["tudo", () => ({ cam: rosto(PX + 3, PZ + 8, 1.0, 0.2, 30), noite: 0.6 })],
  ]);
}
// 9 — morte 100: você vence a sombra
export function vence(c) {
  const ve = c.em("vence", c.b - 30);
  return mk(c, (fx, f) => { pessoa(fx, LEO, AX - 0.6, AZ + 2, { expr: "grito", bracos: { d: f >= ve ? "cintura" : "alto" } }); espada(fx, AX - 0.6 + (f >= ve ? 0.45 : 0.32), f >= ve ? 1.3 : 2.25, AZ + 2.05, 1.1, f >= ve ? 1.4 : 0.1, 1); sombra(fx, AX + 0.9, AZ + 1.4, { lamina: false, fase: f * 0.1 }, { h: f >= ve ? lerp(2.2, 1.5, eo(pr(f, ve, ve + 8))) : 2.2 }); if (f >= ve) explosao(fx, AX + 0.4, 1.4, AZ + 1.8, pr(f, ve, ve + 14), 3, "#ffd23f"); }, [
    [null, (f, t0) => ({ cam: C([AX - 0.2, 1.5, AZ + 6.5 - pr(f, t0, t0 + 60) * 1.5], [AX, 1.3, AZ + 1.6], 40), noite: 0.5, over: (g) => { preto(0.45)(g); texto(g, "MORTE Nº 100", 940, "#ff3b3b", 130, lerp(1.6, 1, eo(pr(f, t0, t0 + 6)))); } })],
    ["vence", (f, t0) => ({ cam: C([AX + 2.6, 1.0, AZ + 4.6], [AX, 1.4, AZ + 1.6], 44), noite: 0.5, flash: flashEm(f, t0), over: linhas(f < t0 + 14 ? 1 : 0, "255,220,120"), shake: f < t0 + 12 ? 1.6 : 0 })],
  ]);
}
// 10 — tira a máscara: o seu próprio rosto, mais velho, cansado
export function mascara(c) {
  const ma = c.em("máscara", c.a + 20), ro = c.em("rosto", c.a + 60);
  return mk(c, (fx, f) => {
    if (f < ro - 2) { sombra(fx, AX + 0.9, AZ + 1.4, { semMascara: f >= ma + 6 }, { h: 1.5 }); if (f >= ma) mascaraSolta(fx, AX + 0.9 + pr(f, ma, ma + 20) * 0.6, lerp(1.25, 0.12, eo(pr(f, ma, ma + 20))), AZ + 1.6, 0.3, pr(f, ma, ma + 20) * 2.5); }
    else { pessoa(fx, VELHO, AX + 0.9, AZ + 1.4, { expr: "sono", agacha: 0.3, piscar: pisca(f, 7) }); mascaraSolta(fx, AX + 1.5, 0.12, AZ + 1.6, 0.3, 2.5); }
    pessoa(fx, LEO, AX - 0.6, AZ + 2.2, { expr: f >= ro ? "susto" : "foco", olhar: [1, 0.3] });
  }, [
    [null, () => ({ cam: C([AX + 0.9, 1.2, AZ + 2.6], [AX + 0.9, 1.0, AZ + 1.4], 34), noite: 0.5 })],
    ["máscara", () => ({ cam: C([AX + 1.6, 0.7, AZ + 3.0], [AX + 1.1, 0.7, AZ + 1.6], 40), noite: 0.5 })],
    ["rosto", (f, t0) => ({ cam: rosto(AX + 0.9, AZ + 1.4, 0.85, 0, 28), noite: 0.45, flash: flashEm(f, t0) * 0.6, shake: f < t0 + 8 ? 0.8 : 0 })],
    ["velho", () => ({ cam: C([AX + 0.9, 1.45, AZ + 2.4], [AX + 0.9, 1.25, AZ + 1.4], 32), noite: 0.45 })],
    ["Cansado", () => ({ cam: rosto(AX - 0.6, AZ + 2.2, 0.9, -0.1, 28), noite: 0.45 })],
  ]);
}
// 11 — "eu também voltei. muitas vezes. agora é a sua vez de ficar preso aqui."
export function sussurra(c) {
  const ag = c.em("agora", c.a + 80);
  return mk(c, (fx, f) => { pessoa(fx, VELHO, AX + 0.9, AZ + 1.4, { expr: f >= ag ? "mal" : "sono", agacha: 0.3, piscar: pisca(f, 7) }); pessoa(fx, LEO, AX - 0.6, AZ + 2.2, { expr: "medo", olhar: [1, 0.3] }); }, [
    [null, () => ({ cam: rosto(AX + 0.9, AZ + 1.4, 0.75, 0.15, 26), noite: 0.45 })],
    ["voltei", (f, t0) => ({ cam: C([PX - 3, 0.8, PZ + 3.4], [PX, 2.2, PZ], 48), over: junta(glitch(1, f), tinta("255,255,255", 0.15)) })],
    ["vezes", (f, t0) => ({ cam: C([PX - 3, 0.8, PZ + 3.4], [PX, 2.2, PZ], 48), over: (g) => { preto(0.6)(g); texto(g, `MORTE Nº ${Math.floor(lerp(100, 999, pr(f, t0, t0 + 30)))}`, 940, "#ff3b3b", 120, 1); glitch(0.7, f)(g); } })],
    ["agora", () => ({ cam: rosto(AX + 0.9, AZ + 1.4, 0.7, -0.1, 24), noite: 0.45, over: tinta("255,30,40", 0.1) })],
    ["preso", (f, t0) => ({ cam: rosto(AX - 0.6, AZ + 2.2, 0.8, 0, 26), noite: 0.45, over: tinta("255,30,40", 0.16), shake: 0.6 })],
  ]);
}
// 12 — acorda na fonte; a menina não estende a mão; fica parada olhando
export function acorda(c) {
  return mk(c, (fx, f) => { pessoa(fx, LEO, LX, LZ, { expr: "susto", olhar: [1, 0], piscar: pisca(f) }); pessoa(fx, MENINA, MX, MZ, { expr: "neutro", piscar: false, olhar: [-0.6, 0] }); }, [
    [null, (f, t0) => ({ cam: rosto(LX, LZ, 0.8, 0, 26), over: preto(1 - pr(f, t0, t0 + 10)) })],
    ["fonte", () => ({ cam: C([PX - 3, 0.8, PZ + 3.4], [PX, 2.2, PZ], 48) })],
    ["manhã", () => ({ cam: C([PX + 1, 1.6, PZ + 8], [PX - 6, 30, PZ - 70], 44) })],
    ["menina", () => ({ cam: corpo(MX, MZ, 4.6, 42) })],
    ["estende", () => ({ cam: C([MX + 0.8, 0.9, MZ + 1.6], [MX + 0.2, 0.9, MZ], 36) })],
    ["parada", () => ({ cam: rosto(MX, MZ, 0.9, 0, 28), over: tinta("120,0,30", 0.05) })],
    ["olhando", () => ({ cam: rosto(LX, LZ, 0.85, 0.1, 28) })],
  ]);
}
// 13 — os olhos dela ficam vermelhos; ela chora: "você não devia ter vencido". parte dois
export function fim(c) {
  const ve = c.em("vermelhos", c.a + 30), ch = c.em("chora", c.a + 50), pa = c.em("parte", c.b - 40);
  return mk(c, (fx, f) => { pessoa(fx, f >= ve ? MENINA_V : MENINA, MX, MZ, { expr: f >= ch ? "medo" : "neutro", piscar: false }); if (f >= ve) luzFx(fx, MX, 1.6, MZ + 0.12, 0.3, "255,30,50", 0.35); if (f >= ch) lagrimas(fx, MX, 1.46, MZ + 0.1, pr(f, ch, ch + 40)); }, [
    [null, () => ({ cam: rosto(MX, MZ, 0.7, 0, 22) })],
    ["vermelhos", (f, t0) => ({ cam: rosto(MX, MZ, 0.55, 0, 20), flash: flashEm(f, t0) * 0.5, over: tinta("255,30,40", vermelhoEm(f, t0)), shake: 0.6 })],
    ["chora", () => ({ cam: rosto(MX, MZ, 0.9, 0.2, 28) })],
    ["vencido", (f, t0) => ({ cam: rosto(MX, MZ, lerp(1.2, 0.6, sm(pr(f, t0, t0 + 30))), 0, 26), over: tinta("255,30,40", 0.08) })],
    ["parte", (f, t0) => ({ cam: corpo(MX, MZ, 4.2, 42), over: junta(preto(0.35), (g) => texto(g, "PARTE 2", 1500, "#ff3b3b", 130, eo(pr(f, t0, t0 + 8)))) })],
  ]);
}
