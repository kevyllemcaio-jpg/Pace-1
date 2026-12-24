// "Reencarnei em um mundo onde matar monstros dá dinheiro" — ep. 1. Cenários próprios: XR (rua à noite), XF (floresta gigante),
// XA (praça da Associação + portal), XD (dungeon com porta preta), XT (sala do trono). Protagonista: Lucas (original).
// Edição: corte para cena nova na palavra exata da narração; janelas do SISTEMA sincronizadas com a voz.
import { quadro, sm, pr, eo, lerp, kick, shake, explosao, XR, XF, XA, XD, XT, EXP } from "../../web/livre.js";
import { pessoa } from "../../web/pessoa.js";
import { espada } from "../../web/respawn.js";
import { lagarto, criatura, rei, brilho, nevoa, janela, espadaPunho } from "../../web/explorador.js";

const LUCAS = { id: "lucas", pele: "#f0c7a4", cabelo: "#141418", olhos: "#5a3418", camisa: "#18181d", miolo: "#3a3d46", calca: "#141418", tenis: "#e9ecef", estilo: "liso", mangaLonga: true };
const AV = (i) => ({ id: "av" + i, pele: ["#e0ac69", "#8d5524", "#f1c27d", "#c68642"][i % 4], cabelo: ["#7f4f24", "#1b1b1b", "#e9c46a", "#a8442a"][i % 4], olhos: "#3a2a1a", camisa: ["#8d99ae", "#6c757d", "#adb5bd", "#5c677d"][i % 4], calca: ["#343a40", "#495057", "#3d405b", "#2b2d42"][i % 4], tenis: "#5c3d2e", volume: 0.85, estilo: i % 2 ? "liso" : undefined });
const [RX, , RZ] = XR, [FX, , FZ] = XF, [AX, , AZ] = XA, [DX, , DZ] = XD, [TX, , TZ] = XT;
const C = (pos, look, fov = 40) => ({ pos, look, fov });
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const pisca = (f, s = 0) => (f + s * 37) % 97 < 4;
const noite = (k = 0.7) => (g) => { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(55,60,130,${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const tinta = (cor, k) => (g) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = `rgba(${cor},${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const mult = (cor, k) => (g) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(${cor},${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const preto = (k) => (g) => { if (k <= 0) return; g.fillStyle = `rgba(0,0,0,${Math.min(1, k)})`; g.fillRect(0, 0, 1080, 1920); };
const branco = (k) => (g) => { if (k <= 0) return; g.fillStyle = `rgba(255,255,255,${Math.min(1, k)})`; g.fillRect(0, 0, 1080, 1920); };
const vinheta = (k = 0.6) => (g) => { const gr = g.createRadialGradient(540, 900, 460, 540, 960, 1250); gr.addColorStop(0, "rgba(8,6,20,0)"); gr.addColorStop(1, `rgba(8,6,20,${k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const linhas = (k, cor = "255,255,255") => (g, f) => { if (k <= 0) return; g.save(); g.strokeStyle = `rgba(${cor},${0.45 * k})`; for (let i = 0; i < 46; i++) { const a = i * 2.39 + Math.floor(f / 2) * 0.13, r0 = 430 + ((i * 53) % 200); g.lineWidth = 2 + (i % 4) * 2; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * 1500, 900 + Math.sin(a) * 1500); g.stroke(); } g.restore(); };
const glitch = (k, f) => (g) => { if (k <= 0) return; g.save(); for (let i = 0; i < 9; i++) { const y = ((f * 37 + i * 211) % 1920), h = 20 + (i * 13) % 60; g.fillStyle = i % 2 ? `rgba(255,40,80,${0.35 * k})` : `rgba(60,220,255,${0.35 * k})`; g.fillRect(0, y, 1080, h); } g.restore(); };
const palpebra = (k) => (g) => { const h = (1 - k) * 980; if (h <= 0) return; g.fillStyle = "#000"; g.beginPath(); g.moveTo(0, 0); g.lineTo(1080, 0); g.lineTo(1080, h); g.quadraticCurveTo(540, h + 160 * (1 - k), 0, h); g.fill(); g.beginPath(); g.moveTo(0, 1920); g.lineTo(1080, 1920); g.lineTo(1080, 1920 - h); g.quadraticCurveTo(540, 1920 - h - 160 * (1 - k), 0, 1920 - h); g.fill(); };
const moedas = (f, t0) => (g) => { const t = f - t0; if (t < 0) return; g.save(); for (let i = 0; i < 26; i++) { const x = (i * 197) % 1080, y = -80 + ((t * (18 + (i % 5) * 4) + i * 151) % 2100), w = 26 + (i % 3) * 8; g.fillStyle = "#ffd23f"; g.strokeStyle = "#7a5200"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, w * Math.abs(Math.cos(t * 0.2 + i)), w, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); };
const flashEm = (f, at, n = 4) => (at != null && f >= at && f < at + n ? [0.85, 0.55, 0.3, 0.12][Math.floor(f - at)] ?? 0 : 0);
function texto(g, t, y, cor, tam, k = 1) { if (k <= 0) return; g.save(); g.translate(540, y); g.scale(k, k); g.font = `900 ${tam}px Inter, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = tam * 0.13; g.strokeStyle = "#000"; g.fillStyle = cor; g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); }
/** boca do Lucas quando ele fala (entre duas palavras) */
const fala = (c, de, ate) => { const a = c.em(de, null), b = ate ? c.em(ate, null) + 14 : c.b; return a != null && c.f >= a - 2 && c.f <= b ? 0.25 + 0.55 * Math.abs(Math.sin(c.f * 0.95)) : 0; };
/** espada empunhada: mão em (hx, hy), r = inclinação da lâmina */
const espadaMao = (fx, hx, hy, z, r = 0.6, L = 1.0, b = 0) => espadaPunho(fx, hx, hy, z + 0.06, r, LUCAS.pele, b, L);
const PULSO = { alto: [0.316, 1.77], baixo: [0.223, 0.854] };
// ===== animação articulada: posição real da mão (mesma geometria do boneco) e golpe com preparação, giro e follow-through =====
const resp = (f) => Math.sin(f * 0.08) * 0.015; // respiração (ninguém fica duro parado)
function maoMundo(a, ag = 0, inc = 0) { const S = [348, 348 + ag * 170], E = [S[0] + Math.sin(a[0]) * 128, S[1] + Math.cos(a[0]) * 128], W = [E[0] + Math.sin(a[1]) * 112, E[1] + Math.cos(a[1]) * 112];
  const dx = W[0] - 256, dy = W[1] - 1000, c = Math.cos(inc), sn = Math.sin(inc), px = 256 + dx * c - dy * sn, py = 1000 + dx * sn + dy * c; return { hx: (px - 256) / 512, hy: (1024 - py) / 512, r: Math.PI - a[1] + inc }; }
const L2 = (A, B, t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)];
const KF = [[0, [0.9, 2.3], 0, 0], [0.32, [2.55, 3.45], -0.13, 0.1], [0.5, [-0.25, -0.45], 0.2, 0.28], [0.68, [-0.5, -0.95], 0.16, 0.22], [1, [0.9, 2.3], 0, 0]];
/** golpe de espada (t 0..1): guarda → arma atrás da cabeça (corpo recua) → corte diagonal (corpo gira e abaixa) → follow-through → guarda */
function golpeAnim(t) { t = Math.max(0, Math.min(1, t)); let i = 0; while (i < KF.length - 2 && t > KF[i + 1][0]) i++; const [t0, a0, i0, g0] = KF[i], [t1, a1, i1, g1] = KF[i + 1]; let k = (t - t0) / (t1 - t0); k = i === 1 ? eo(k) : sm(k); return { a: L2(a0, a1, k), inc: lerp(i0, i1, k), ag: lerp(g0, g1, k) }; }
/** Lucas com espada numa pose articulada qualquer */
function lucasEspada(fx, x, z, a, op = {}, brilhoE = 1) { const ag = op.agacha || 0, inc = op.inclina || 0; pessoa(fx, LUCAS, x, z, { ...op, bracos: { ...(op.bracos || {}), d: a } }); const m = maoMundo(a, ag, inc); espadaPunho(fx, x + m.hx, m.hy, z + 0.06, m.r, LUCAS.pele, brilhoE); }
const GUARDA = [0.9, 2.3], ALTO = [2.75, 2.95];
const porta = (k) => { if (EXP.portaE) { EXP.portaE.rotation.y = -k * 1.35; EXP.portaD.rotation.y = k * 1.35; } };
/** planos por palavra */
function planos(c, lista) { let i = 0, t0 = c.a; lista.forEach(([w], k) => { const t = w == null ? c.a : c.em(w, null) - 2; if (t != null && t >= 0 && c.f >= t && t >= t0 - 1) { i = k; t0 = t; } }); const r = lista[i][1](c.f, t0, c.f - t0); r.cam = kick({ ...r.cam, fov: r.cam.fov * (1 - 0.0025 * Math.min(40, c.f - t0)) }, c.f, t0, 0.6); r.t0 = t0; return r; }
function mk(c, base, lista, ui, portaK = 0) { porta(portaK); const r = planos(c, lista), fx = []; base(fx, c.f, r); if (r.fx) r.fx(fx);
  return quadro({ luz: r.luz || "day", interior: r.interior, cam: shake(r.cam, c.f, r.shake ?? 0), foco: r.foco || r.cam.look, fx, flash: r.flash || 0, over: junta(r.noite ? noite(r.noite) : null, r.over, vinheta(0.55), ui) }); }
const rosto = (x, z, d = 1.0, dx = 0, fov = 30) => C([x + dx * 1.6, 1.5, z + d * 1.75], [x, 1.47, z], Math.max(30, fov));
const corpo = (x, z, d = 3.6, fov = 40) => C([x + 0.3, 1.2, z + d], [x, 1.0, z], fov);

// 1 — rua à noite, celular, luz branca
export function rua(c) {
  const lu = c.em("luz", c.b - 30), lx = RX + 7, lz = RZ - (c.f - c.a) * 0.03;
  return mk(c, (fx, f) => { pessoa(fx, LUCAS, lx, lz, { expr: f >= lu ? "susto" : "neutro", passo: f >= lu ? 0 : 1, fase: f * 0.32, balanco: 1, bracos: { d: "frente" }, olhar: f >= lu ? [0, -0.6] : [0.3, 0.6], piscar: pisca(f) });
    fx.push({ key: "celularX", cw: 64, ch: 128, x: lx + 0.2, y: 1.13, z: lz + 0.12, w: 0.08, h: 0.16, draw: (p) => { const g = p.g; g.fillStyle = "#111"; g.beginPath(); g.roundRect(4, 4, 56, 120, 10); g.fill(); g.fillStyle = "#8fd3ff"; g.fillRect(10, 14, 44, 96); } });
    for (let i = 0; i < 4; i++) pessoa(fx, AV(i + 4), RX + 6 + (i % 2) * 2.4, RZ - 6 - i * 4 + (f - c.a) * 0.04 * (i % 2 ? 1 : -1), { passo: 1, fase: f * 0.3 + i, balanco: 1 }, { seed: i });
    if (f >= lu) brilho(fx, lx, 1.5, lz - 3, 3 + pr(f, lu, lu + 20) * 30, "255,255,255", 1); }, [
    [null, () => ({ cam: C([lx + 1.2, 1.6, lz + 4.5], [lx, 1.3, lz], 42), noite: 0.62 })],
    ["normal", () => ({ cam: rosto(lx, lz, 0.9, 0.2, 30), noite: 0.6 })],
    ["casa", () => ({ cam: C([lx - 3.5, 4, lz + 9], [lx, 1, lz - 3], 50), noite: 0.62 })],
    ["celular", () => ({ cam: C([lx + 0.4, 1.35, lz + 1.4], [lx + 0.05, 1.3, lz], 32), noite: 0.6, over: tinta("80,160,255", 0.08) })],
    ["luz", (f, t0) => ({ cam: rosto(lx, lz, 1.0, -0.1, 30), noite: 0.6 * (1 - pr(f, t0, t0 + 14)), over: branco(pr(f, t0 + 4, t0 + 22)), shake: 0.6 })],
    ["engoliu", (f, t0) => ({ cam: rosto(lx, lz, 1.0, 0, 30), over: junta(branco(1), linhas(1, "150,200,255")) })],
  ]);
}
// 2 — acorda na floresta gigante, céu vermelho, castelo
export function floresta(c) {
  const fl = c.em("floresta", c.a + 30);
  return mk(c, (fx, f) => { pessoa(fx, LUCAS, FX, FZ, { expr: "susto", agacha: f < c.em("vermelho", 1e9) ? 0.55 : 0, olhar: f >= c.em("castelo", 1e9) ? [0, -0.2] : [0, -0.8], piscar: pisca(f) }); }, [
    [null, (f, t0) => ({ cam: C([FX, 0.5, FZ + 0.6], [FX + 0.5, 30, FZ - 8], 60), luz: "golden", over: junta(branco(1 - pr(f, t0, t0 + 8)), palpebra(Math.min(1, Math.max(0, Math.sin(pr(f, t0, fl) * Math.PI * 1.5) * 1.2)))) })],
    ["floresta", () => ({ cam: C([FX + 4, 1.8, FZ + 8], [FX, 2.2, FZ - 2], 52), luz: "golden", over: mult("255,150,140", 0.25) })],
    ["gigantes", () => ({ cam: C([FX + 3, 0.6, FZ + 4], [FX - 2, 26, FZ - 14], 58), luz: "golden", over: mult("255,150,140", 0.25) })],
    ["vermelho", () => ({ cam: C([FX + 1, 1.5, FZ + 3], [FX + 6, 26, FZ - 30], 50), luz: "golden", over: mult("255,140,130", 0.2) })],
    ["castelo", () => ({ cam: C([FX + 0.9, 1.6, FZ + 2.2], [FX, 10, FZ - 39], 40), luz: "golden", over: mult("255,150,140", 0.22) })],
    ["horizonte", () => ({ cam: rosto(FX, FZ, 0.85, 0.2, 30), luz: "golden", over: mult("255,150,140", 0.2) })],
  ]);
}
// 3 — aventureiros de armadura, placa da Associação
const avs = (fx, f, a) => { for (let i = 0; i < 4; i++) { const x = AX - 8 + ((f - a) * 0.045 + i * 4.2) % 16, z = AZ + 1 + (i % 2) * 3; pessoa(fx, AV(i), x, z, { passo: 1, fase: f * 0.32 + i, balanco: 1, expr: i % 2 ? "foco" : "neutro" }, { seed: i }); espada(fx, x - 0.36, 1.15, z - 0.06, 1.0, -0.35); } };
export function assoc(c) {
  const lx = AX - 2, lz = AZ + 7;
  return mk(c, (fx, f) => { avs(fx, f, c.a); pessoa(fx, LUCAS, lx, lz, { expr: "susto", olhar: f >= c.em("placa", 1e9) ? [0, -0.8] : [0.8, 0], piscar: pisca(f) }); }, [
    [null, () => ({ cam: C([AX - 4, 1.4, AZ + 8], [AX - 2, 1.3, AZ + 1], 44), luz: "golden", over: mult("255,190,170", 0.15) })],
    ["armadura", () => ({ cam: C([AX + 1, 1.5, AZ + 6], [AX, 1.3, AZ + 1.5], 34), luz: "golden", over: mult("255,190,170", 0.15) })],
    ["mim", () => ({ cam: rosto(lx, lz, 0.95, 0.2, 30), luz: "golden" })],
    ["placa", () => ({ cam: C([lx - 1, 1.0, lz + 3.5], [AX, 8, AZ - 16], 58), luz: "golden" })],
    ["Associação", (f, t0) => ({ cam: C([AX - 1.5 + (f - t0) * 0.06, 7.2 + (f - t0) * 0.02, AZ + 4 - (f - t0) * 0.08], [AX, 10, AZ - 16], 46), luz: "golden" })],
    ["dungeons", () => ({ cam: C([AX - 6, 3, AZ + 16], [AX + 2, 4, AZ - 8], 54), luz: "golden" })],
  ]);
}
// 4 — grupo entra no portal azul; "isso é um jogo?"
export function portal(c) {
  const lx = AX - 2, lz = AZ + 7, ga = c.a, gb = c.em("gigante", c.a + 60) + 20, PXp = AX + 11, PZp = AZ - 6;
  return mk(c, (fx, f) => {
    for (let i = 0; i < 3; i++) { const k = pr(f, ga + i * 6, gb + i * 6); if (k >= 1) continue; const x = lerp(AX + 2 + i * 1.2, PXp - 0.3, k), z = lerp(AZ + 3 - i, PZp + 0.6, k); pessoa(fx, AV(i + 1), x, z, { passo: 1, fase: f * 0.32 + i, balanco: 1, vista: "costas" }, { seed: i }); }
    brilho(fx, PXp, 5.6, PZp + 0.3, 9 + Math.sin(f * 0.3) * 0.6, "100,210,255", 0.6);
    avs(fx, f, c.a); pessoa(fx, LUCAS, lx, lz, { expr: f >= c.em("Espera", 1e9) ? "susto" : "neutro", boca: fala(c, "Espera"), olhar: [0.9, -0.2], piscar: pisca(f) }); }, [
    [null, () => ({ cam: C([AX - 3, 2.2, AZ + 10], [AX + 8, 3, AZ - 4], 50), luz: "golden" })],
    ["portal", () => ({ cam: C([AX + 6, 1.4, AZ + 4], [PXp, 4.5, PZp], 46), luz: "golden", over: tinta("80,190,255", 0.08) })],
    ["gigante", () => ({ cam: C([AX + 8, 0.5, AZ + 1], [PXp, 7, PZp], 60), luz: "golden", over: tinta("80,190,255", 0.1) })],
    ["matar", () => ({ cam: C([AX + 1, 1.5, AZ + 6], [AX, 1.3, AZ + 1.5], 34), luz: "golden" })],
    ["dinheiro", (f, t0) => ({ cam: C([AX - 1, 2.5, AZ + 9], [AX, 1.8, AZ], 48), luz: "golden", over: moedas(f, t0) })],
    ["Espera", () => ({ cam: rosto(lx, lz, 0.95, 0.15, 30), luz: "golden" })],
    ["jogo", () => ({ cam: rosto(lx, lz, 0.72, 0, 30), luz: "golden", shake: 0.4 })],
  ]);
}
// 5 — a janela do SISTEMA
export function sistema(c) {
  const lx = AX - 2, lz = AZ + 7, ja = c.em("janela", c.a + 20);
  const ui = (g, f) => janela(g, f, ja, [["USUÁRIO: LUCAS", c.em("Usuário", 1e9)], ["NÍVEL: 1", c.em("Nível", 1e9)], ["CLASSE: ???", c.em("Classe", 1e9)], ["HABILIDADE: DESCONHECIDA", c.em("desconhecida", 1e9), "#ffd166"]], { titulo: c.f >= c.em("Sistema", 1e9) ? "SISTEMA IDENTIFICADO" : "...", y: 1400, fs: 46, lh: 70 });
  return mk(c, (fx, f) => { pessoa(fx, LUCAS, lx, lz, { expr: "susto", olhar: [0, 0], piscar: pisca(f) }); if (f >= ja) brilho(fx, lx, 1.4, lz - 0.4, 2.2, "90,200,255", 0.35); avs(fx, f, c.a); }, [
    [null, () => ({ cam: corpo(lx, lz, 3.4, 42), luz: "golden" })],
    ["janela", (f, t0) => ({ cam: rosto(lx, lz, 0.95, 0, 30), luz: "golden", over: tinta("70,170,255", 0.05), flash: flashEm(f, t0) * 0.4 })],
    ["Sistema", (f, t0) => ({ cam: C([lx + 1.2 - (f - t0) * 0.03, 1.1 + (f - t0) * 0.006, lz + 3.2 - (f - t0) * 0.03], [lx, 1.5, lz], 44), luz: "golden", over: tinta("70,170,255", 0.05) })],
    ["Nível", () => ({ cam: rosto(lx, lz, 0.8, 0.15, 30), luz: "golden", over: tinta("70,170,255", 0.05) })],
    ["Classe", () => ({ cam: corpo(lx, lz, 3.0, 40), luz: "golden", over: tinta("70,170,255", 0.1) })],
  ], ui);
}
// 6 — "Como assim? Eu consigo ver isso?" — só ele enxerga
export function unico(c) {
  const lx = AX - 2, lz = AZ + 7;
  const ui = (g, f) => { const j = c.em("único", 1e9); if (f < j + 30) janela(g, f, c.a - 20, [["USUÁRIO: LUCAS", -99], ["NÍVEL: 1", -99]], { titulo: "SISTEMA", y: 1420, fs: 50, lh: 78 }); };
  return mk(c, (fx, f) => { avs(fx, f, c.a); pessoa(fx, LUCAS, lx, lz, { expr: "susto", boca: fala(c, "Como", "isso"), bracos: { d: f >= c.em("ver", 1e9) && f < c.em("único", 1e9) ? "frente" : "baixo" }, olhar: [0, 0], piscar: pisca(f) }); }, [
    [null, () => ({ cam: rosto(lx, lz, 0.9, -0.15, 30), luz: "golden", over: tinta("70,170,255", 0.08) })],
    ["ver", () => ({ cam: corpo(lx, lz, 3.0, 42), luz: "golden", over: tinta("70,170,255", 0.06) })],
    ["único", () => ({ cam: C([AX - 7, 2.6, AZ + 15], [AX - 1, 1.3, AZ + 4], 46), luz: "golden" })],
    ["Ninguém", () => ({ cam: C([AX + 3, 1.6, AZ + 12], [AX - 1, 1.3, AZ + 3], 46), luz: "golden" })],
    ["sistema", () => ({ cam: rosto(lx, lz, 0.75, 0.1, 30), luz: "golden", over: tinta("70,170,255", 0.1) })],
  ], ui);
}
// 7 — espada velha, primeira dungeon
const grupo = (fx, f, z) => { for (const [i, dx, dz] of [[1, -1.6, -0.6], [2, 1.7, -0.4]]) { pessoa(fx, AV(i), DX + dx, z + dz, { expr: "medo", olhar: [0, -0.3] }, { seed: i }); espada(fx, DX + dx - 0.36, 1.15, z + dz - 0.06, 1.0, -0.35); } };
export function dungeon(c) {
  const jg = c.em("jogaram", c.a + 40), lz = DZ - 2;
  return mk(c, (fx, f, r) => {
    if (f < jg - 2) { pessoa(fx, LUCAS, AX - 2, AZ + 7, { expr: "medo", bracos: { d: "baixo" }, olhar: [0.4, 0.4] }); espadaMao(fx, AX - 2 + PULSO.baixo[0], PULSO.baixo[1], AZ + 7, 0.7); }
    else { pessoa(fx, LUCAS, DX, lz, { expr: "medo", bracos: { d: "baixo" }, passo: 0.5, fase: f * 0.25, piscar: pisca(f) }); espadaMao(fx, DX + PULSO.baixo[0], PULSO.baixo[1], lz, 0.7); grupo(fx, f, lz); nevoa(fx, DX, 0.3, lz - 2, 10, f, 0.4); }
  }, [
    [null, (f, t0) => ({ cam: C([AX - 0.6 - (f - t0) * 0.025, 1.3, AZ + 10.4 - (f - t0) * 0.03], [AX - 1.8, 1.1, AZ + 7], 38), luz: "golden" })],
    ["jogaram", (f, t0) => ({ cam: C([DX + 2, 2.2, lz + 7], [DX, 1.3, lz - 3], 50), noite: 0.6, flash: flashEm(f, t0) * 0.6, over: linhas(f < t0 + 8 ? 1 : 0) })],
    ["Pedra", () => ({ cam: C([DX + 3, 2.5, lz - 2], [DX + 7, 3, lz - 6], 50), noite: 0.6 })],
    ["cristais", () => ({ cam: C([DX - 2, 1.6, lz - 2], [DX - 6.2, 0.8, lz - 12], 46), noite: 0.3, over: tinta("60,170,255", 0.08) })],
    ["névoa", () => ({ cam: C([DX + 0.5, 0.35, lz + 3.5], [DX, 0.5, lz - 6], 50), noite: 0.6 })],
  ]);
}
// 8 — o lagarto sai da escuridão; os outros recuam; "minha nova vida começa agora"
export function lagarto_(c) {
  const lz = DZ - 2, sa = c.em("saiu", c.a + 60), re = c.em("recuaram", c.a + 90), zl = lz - 6;
  return mk(c, (fx, f) => {
    const lg = c.em("goblin", 1e9) - 2, vis = f >= lg; if (vis) lagarto(fx, DX, zl - (1 - sm(pr(f, lg, lg + 20))) * 3, { fase: f * 0.15, ataque: false });
    else for (const s2 of [-0.06, 0.06]) brilho(fx, DX + s2, 1.25, zl - 3, 0.35, "255,214,10", 0.9 * pr(f, c.a, c.a + 10));
    { const ag2 = c.em("agora", 1e9), kk = sm(pr(f, ag2 - 4, ag2 + 8)); const pose = f < ag2 - 4 ? GUARDA : L2(GUARDA, ALTO, kk);
      lucasEspada(fx, DX, lz, pose, { expr: f >= c.em("Tá", 1e9) ? "foco" : "medo", boca: fala(c, "Tá"), inclina: resp(f) - 0.05 * kk, agacha: 0.08 * Math.sin(kk * Math.PI), piscar: pisca(f) }, f >= ag2 ? 1 : 0); }
    grupo(fx, f, lz + 2.2 * sm(pr(f, re, re + 14))); nevoa(fx, DX, 0.3, lz - 3, 10, f, 0.35); }, [
    [null, () => ({ cam: C([DX + 1.6, 1.5, lz + 0.5], [DX, 1.8, zl - 3], 36), noite: 0.5 })],
    ["goblin", () => ({ cam: C([DX + 1.5, 1.2, lz - 1], [DX, 1.2, lz - 11], 44), noite: 0.6 })],
    ["olhos", () => ({ cam: C([DX + 0.2, 1.15, zl + 2.0], [DX, 1.12, zl], 30), noite: 0.55 })],
    ["garras", () => ({ cam: C([DX - 1.0, 0.75, zl + 2.2], [DX - 0.25, 0.7, zl], 34), noite: 0.55 })],
    ["escuridão", (f, t0) => ({ cam: C([DX - 2.5, 1.3, lz + 3], [DX, 1.2, lz - 5], 48), noite: 0.6, shake: 0.4 })],
    ["recuaram", () => ({ cam: C([DX + 3, 1.4, lz + 4], [DX, 1.1, lz], 46), noite: 0.6 })],
    ["Tá", () => ({ cam: rosto(DX, lz, 0.95, 0.15, 30), noite: 0.5 })],
    ["nova", () => ({ cam: C([DX - 1.2, 1.2, lz + 3], [DX, 1.3, lz - 2], 44), noite: 0.5 })],
    ["vida", () => ({ cam: rosto(DX, lz, 0.75, -0.2, 30), noite: 0.5, over: tinta("90,190,255", 0.04) })],
    ["agora", (f, t0) => ({ cam: C([DX + 0.8, 0.5, lz + 2.8], [DX, 1.6, lz], 50), noite: 0.55, flash: flashEm(f, t0) * 0.4 })],
  ]);
}
// 9 — avança, desvia, golpe; monstro derrotado, +XP +moedas
export function golpe(c) {
  const lz = DZ - 2, av = c.a, de = c.em("desviei", c.a + 25), go = c.em("golpe", c.a + 50), mo = c.em("Monstro", c.a + 70), ci = c.em("cinquenta", c.b - 30);
  const ui = (g, f) => { if (f >= mo - 2) janela(g, f, mo - 2, [["+20 XP", ci - 14, "#a7f3d0"], ["+50 MOEDAS", ci, "#ffd166"]], { titulo: "MONSTRO DERROTADO", y: 1420, fs: 58 }); if (f >= ci) moedas(f, ci)(g); };
  const gs = go - 7; // preparação começa antes da palavra; o corte acerta na palavra
  return mk(c, (fx, f) => {
    const zl = f < de ? lerp(lz - 6, lz - 0.5, eo(pr(f, av, de))) : lz - 0.5, xl = DX - 1.0;
    const atq = f < de - 4 ? 0.5 * pr(f, av, de - 4) : f < go ? 0.5 + 0.5 * pr(f, de - 4, de + 6) : 1; // ergue as garras → golpeia
    if (f < mo + 30) lagarto(fx, xl, zl, { ataque: f >= go ? 1 - 0.6 * pr(f, go, go + 5) : atq, fase: f * 0.2, morto: pr(f, mo - 4, mo + 26) });
    if (f >= go && f < go + 14) explosao(fx, xl + 0.2, 0.95, zl + 0.3, pr(f, go, go + 14), 2.4, "#9be7ff");
    const desv = sm(pr(f, de - 3, de + 5)) * (1 - sm(pr(f, gs - 2, gs + 4)) * 0.4), lx = DX + 0.75 * desv;
    let pose = GUARDA, inc = resp(f) - 0.28 * desv, ag = 0.32 * desv * (1 - pr(f, de + 6, gs)) + 0.05;
    if (f >= gs) { const A = golpeAnim(pr(f, gs, gs + 20)); pose = A.a; inc = A.inc; ag = A.ag; }
    lucasEspada(fx, lx, lz, pose, { expr: f >= gs && f < gs + 16 ? "grito" : f < de + 6 ? "susto" : "foco", inclina: inc, agacha: ag, passo: f >= de - 3 && f < de + 5 ? 0.6 : 0, fase: f * 0.6, piscar: false }, 1);
  }, [
    [null, (f, t0) => ({ cam: C([DX, 1.4, lz + 5.2], [DX - 0.15, 1.3, lz - 1], 48), noite: 0.55, over: linhas(1), shake: 0.6 })],
    ["desviei", (f, t0) => ({ cam: C([DX + 1.0, 1.2, lz + 5], [DX, 1.2, lz - 0.3], 48), noite: 0.55, over: linhas(0.7) })],
    ["golpe", (f, t0) => ({ cam: C([DX - 0.2, 1.1, lz + 5.4], [DX - 0.2, 1.2, lz - 0.3], 48), noite: 0.5, flash: flashEm(f, t0), shake: f < t0 + 10 ? 1.6 : 0, over: linhas(f < t0 + 12 ? 1 : 0, "160,230,255") })],
    ["Monstro", () => ({ cam: C([DX - 0.2, 1.4, lz + 4], [DX - 0.3, 1.2, lz - 0.5], 46), noite: 0.5, over: tinta("90,190,255", 0.06) })],
    ["cinquenta", () => ({ cam: rosto(DX + 0.45, lz, 0.9, 0.1, 30), noite: 0.5 })],
  ], ui);
}
const lx0 = () => DX + 0.6;
// 10 — luz azul, nível 2, habilidade
export function nivel(c) {
  const lz = DZ - 2, lx = DX + 0.6, ni = c.em("Nível", c.a + 30), ha = c.em("Habilidade", c.a + 50), ab = c.em("absorção", c.b - 20);
  const ui = (g, f) => { if (f >= ni - 2) janela(g, f, ni - 2, [["NÍVEL 1  →  NÍVEL 2", ni, "#a7f3d0"], ...(f >= ha ? [["HABILIDADE DESBLOQUEADA:", ha, "#e7fbff"], ["ABSORÇÃO DE EXPERIÊNCIA", ab, "#7ae0ff"]] : [])], { titulo: "LEVEL UP", y: 1400, fs: 50, lh: 80 }); };
  return mk(c, (fx, f) => { pessoa(fx, LUCAS, lx, lz, { expr: f >= ha ? "feliz" : "susto", inclina: resp(f), bracos: { d: "baixo", e: "abre" }, piscar: pisca(f) }); espadaMao(fx, lx + PULSO.baixo[0], PULSO.baixo[1], lz, 0.7, 1.0, 1);
    brilho(fx, lx, 1.1, lz - 0.1, 2.6 + Math.sin(f * 0.4) * 0.3, "90,190,255", 0.28); for (let i = 0; i < 10; i++) brilho(fx, lx - 0.6 + (i * 0.37) % 1.2, ((f * 0.03 + i * 0.27) % 2.4), lz + 0.2, 0.14, "170,230,255", 0.9); }, [
    [null, (f, t0) => ({ cam: corpo(lx, lz, 3.6, 44), noite: 0.5, flash: flashEm(f, t0) * 0.5 })],
    ["corpo", () => ({ cam: C([lx + 0.6, 0.4, lz + 2.6], [lx, 1.6, lz], 54), noite: 0.5 })],
    ["Nível", (f, t0) => ({ cam: rosto(lx, lz, 0.95, 0.15, 30), noite: 0.45, over: tinta("90,190,255", 0.04), flash: flashEm(f, t0) * 0.4 })],
    ["Habilidade", () => ({ cam: corpo(lx, lz, 3.0, 42), noite: 0.45, over: tinta("90,190,255", 0.04) })],
    ["absorção", (f, t0) => ({ cam: rosto(lx, lz, 0.78, -0.1, 30), noite: 0.45, over: tinta("90,190,255", 0.05), shake: 0.4 })],
  ], ui);
}
// 11 — AVISO vermelho; a porta preta se abre
export function aviso(c) {
  const lz = DZ - 2, lx = DX + 0.6, av = c.em("aviso", c.a + 15), pa = c.em("porta", c.b - 50), abr = c.em("abrir", c.b - 20);
  const ui = (g, f) => { if (f >= av - 2 && f < pa - 2) janela(g, f, av - 2, [["DUNGEON ESPECIAL DETECTADA", c.em("dungeon", 1e9)], ["RANK: DESCONHECIDO", c.em("Rank", 1e9), "#ff6b6b"]], { titulo: "⚠ AVISO", cor: "#ff4d4d", y: 1420, fs: 50 }); };
  const k = pr(c.f, pa, c.b);
  return mk(c, (fx, f) => { pessoa(fx, LUCAS, lx, lz, { expr: f >= av ? "medo" : "feliz", bracos: { d: "baixo" }, olhar: f >= pa ? [0, 0] : [0, 0.2], piscar: pisca(f) }, { espelho: false }); espadaMao(fx, lx + PULSO.baixo[0], PULSO.baixo[1], lz, 0.7);
    if (f >= pa) brilho(fx, DX, 4, DZ - 44.5, 3 + k * 4, "255,40,40", 0.3 * k); }, [
    [null, () => ({ cam: rosto(lx, lz, 0.95, 0.1, 30), noite: 0.5 })],
    ["aviso", (f, t0) => ({ cam: rosto(lx, lz, 0.85, -0.1, 30), noite: 0.5, over: junta(tinta("255,40,40", 0.12), glitch(f < t0 + 6 ? 1 : 0, f)), shake: 0.5 })],
    ["Rank", (f, t0) => ({ cam: corpo(lx, lz, 3.2, 42), noite: 0.5, over: junta(tinta("255,40,40", 0.12), glitch(f < t0 + 8 ? 0.8 : 0, f)) })],
    ["porta", () => ({ cam: C([lx + 0.4, 1.7, lz + 3], [DX, 3.5, DZ - 46], 40), noite: 0.6 })],
    ["abrir", () => ({ cam: C([DX + 1.5, 1.8, DZ - 27], [DX, 3.8, DZ - 46], 46), noite: 0.6, over: tinta("255,30,30", 0.04), shake: 0.4 })],
  ], ui, c.f >= pa ? sm(pr(c.f, pa, c.b + 10)) : 0);
}
// 12 — a criatura no trono; olhos vermelhos; "que tipo de monstro é esse?"
export function trono(c) {
  const ol = c.em("olhos", c.a + 70), lx = TX, lz = TZ + 8;
  const kO = pr(c.f, ol, ol + 16);
  return mk(c, (fx, f) => { rei(fx, TX, TZ - 9.8, { olhos: kO }); pessoa(fx, LUCAS, lx, lz, { expr: "medo", boca: fala(c, "Que"), bracos: { d: "baixo" }, piscar: false }, {}); espadaMao(fx, lx + PULSO.baixo[0], PULSO.baixo[1], lz, 0.7);
    for (let i = 0; i < 8; i++) brilho(fx, TX + (i % 2 ? 8 : -8), 3.8, TZ + 8 - Math.floor(i / 2) * 6, 1.6, "255,90,30", 0.5); }, [
    [null, (f, t0) => ({ cam: C([DX, 3.6, DZ - 36 - pr(f, t0, t0 + 40) * 8], [DX, 3.6, DZ - 46], 46), noite: 0.6, over: tinta("255,30,30", 0.06 + pr(f, t0, t0 + 40) * 0.2) })],
    ["criatura", () => ({ cam: C([TX + 0.5, 3, TZ + 17], [TX, 6.3, TZ - 10], 50), noite: 0.5, over: tinta("120,0,0", 0.12) })],
    ["gigante", () => ({ cam: C([TX + 3, 0.8, TZ - 1], [TX, 7.5, TZ - 10], 62), noite: 0.5, over: tinta("120,0,0", 0.12) })],
    ["sentada", () => ({ cam: C([TX - 1, 1.2, TZ + 8], [TX, 5, TZ - 10], 62), noite: 0.5, over: tinta("120,0,0", 0.1) })],
    ["trono", () => ({ cam: C([TX + 6, 3.5, TZ + 13], [TX, 6.3, TZ - 10], 50), noite: 0.5, over: tinta("120,0,0", 0.1) })],
    ["olhos", (f, t0) => ({ cam: C([TX, 10.3, TZ - 3.5], [TX, 10.4, TZ - 9.8], 34), noite: 0.5, flash: flashEm(f, t0 + 12) * 0.3, shake: f > t0 + 10 ? 0.8 : 0 })],
    ["Que", () => ({ cam: rosto(lx, lz, 0.95, 0.15, 30), noite: 0.6, over: tinta("140,0,0", 0.14) })],
    ["monstro", () => ({ cam: rosto(lx, lz, 0.7, -0.05, 30), noite: 0.6, over: tinta("140,0,0", 0.16), shake: 0.8 })],
  ], null, 1);
}
// 13 — congela; escolha A/B; 500 likes; tela preta
export function cta(c) {
  const en = c.em("enfrentar", c.a + 30), fu = c.em("fugir", c.a + 70), qu = c.em("quinhentos", c.b - 60);
  const ui = (g, f) => { janela(g, f, c.a + 4, [["A — ENFRENTAR O MONSTRO", en, "#ff8787"], ["B — FUGIR E FICAR MAIS FORTE", fu, "#7ae0ff"]], { titulo: "VOCÊ DECIDE", y: 1410, fs: 46, lh: 90, w: 940 });
    if (f >= qu) texto(g, "500 LIKES = HABILIDADE SECRETA", 1820, "#ffd166", 52, eo(pr(f, qu, qu + 6))); preto(pr(f, c.b - 14, c.b - 2))(g); };
  return mk(c, (fx, f) => { rei(fx, TX, TZ - 9.8, { olhos: 1, levanta: 0.35 }); for (let i = 0; i < 8; i++) brilho(fx, TX + (i % 2 ? 8 : -8), 3.8, TZ + 8 - Math.floor(i / 2) * 6, 1.6, "255,90,30", 0.5); }, [
    [null, (f, t0) => ({ cam: C([TX + 0.3, 3.5, TZ + 13 - pr(f, t0, c.b) * 3], [TX, 6.8, TZ - 10], 50), noite: 0.5, over: junta(tinta("120,0,0", 0.1), (g) => { g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "rgba(128,128,128,.55)"; g.fillRect(0, 0, 1080, 1920); g.restore(); }) })],
  ], ui, 1);
}
