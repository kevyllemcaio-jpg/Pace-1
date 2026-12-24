// "GELADEIRA DO AMOR — Episódio 1": reality de frutas dentro de uma geladeira gigante (cenário próprio GEL).
// Ganchos do formato viral de microdrama de frutas: Episódio numerado, apresentadora, casais, confessionário, bomba entrando,
// traição flagrada, leitura de comentários, recombinação, eliminação (liquidificador) e cliffhanger pedindo comentário.
import { quadro, sm, pr, eo, lerp, kick, shake, estrelas, coracoes, fumaca, GEL } from "../../web/livre.js";
import { fruta, MORANGELA, BANANILDO, UVANESSA, LIMONEL, PITAIA, DONAPOTE } from "../../web/fruta.js";

const [GX, , GZ] = GEL, PZ = GZ + 0.6, PY = 0.2;
const pisca = (f, s = 0) => (f + s * 41) % 103 < 4;
const fala = (c, f) => (f > c.a + 4 && f < c.b - 8 ? Math.max(0, Math.sin(f * 1.7) * 0.55 + Math.sin(f * 0.63) * 0.35 + 0.2) : 0);
const movel = (A, B, k) => ({ pos: A.pos.map((v, i) => lerp(v, B.pos[i], k)), look: A.look.map((v, i) => lerp(v, B.look[i], k)), fov: lerp(A.fov, B.fov, k) });
const punch = (cam, f, at, a = 0.15) => (at == null || f < at ? cam : { ...cam, fov: cam.fov * (1 - a * eo(pr(f, at, at + 5))) });
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const FONTE = "Inter, 'Arial Black', sans-serif";

// ---------- sobreposições (tela 1080×1920) ----------
const caixa = (g, x, y, w, h, r, cor) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = cor; g.fill(); };
const ep = (g) => { caixa(g, 40, 120, 250, 86, 24, "#ff4d6d"); g.fillStyle = "#fff"; g.font = `900 46px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EP. 1", 165, 165); g.font = `800 26px ${FONTE}`; g.fillStyle = "#ffffffcc"; g.textAlign = "left"; g.fillText("🍓 GELADEIRA DO AMOR", 306, 165); };
const etiqueta = (nome, sub, cor, k = 1) => (g) => { if (k <= 0) return; g.save(); g.globalAlpha = k; const x = lerp(-600, 50, eo(k)); caixa(g, x, 1290, 640, 170, 30, cor); g.fillStyle = "#fff"; g.font = `900 72px ${FONTE}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(nome, x + 36, 1350); g.font = `700 36px ${FONTE}`; g.fillText(sub, x + 36, 1418); g.restore(); };
const faixa = (txt, cor, y = 300, k = 1) => (g) => { if (k <= 0) return; g.save(); g.translate(540, y); g.rotate(-0.04); g.scale(lerp(1.6, 1, eo(k)), lerp(1.6, 1, eo(k))); g.globalAlpha = Math.min(1, k * 2); caixa(g, -480, -80, 960, 160, 36, cor); g.fillStyle = "#fff"; g.font = `900 84px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, 4); g.restore(); };
const confess = (g) => { caixa(g, 190, 250, 700, 110, 30, "#7b2cbf"); g.fillStyle = "#fff"; g.font = `900 64px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🎥 CONFESSIONÁRIO", 540, 306); };
const escuro = (k = 1) => (g) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(55,70,150,${0.72 * k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const vinheta = (k = 1, c = "10,8,25") => (g) => { const gr = g.createRadialGradient(540, 900, 480, 540, 960, 1250); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(1, `rgba(${c},${0.6 * k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const vermelho = (k) => (g) => { if (k <= 0) return; g.fillStyle = `rgba(220,0,40,${0.18 * k})`; g.fillRect(0, 0, 1080, 1920); };
function comentario(g, txt, user, y, k) { if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k * 1.5); const x = lerp(1100, 70, eo(k)); caixa(g, x, y, 940, 150, 34, "#ffffff"); g.fillStyle = "#ff8fab"; g.beginPath(); g.arc(x + 75, y + 75, 44, 0, 7); g.fill(); g.font = `52px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🍉", x + 75, y + 78); g.textAlign = "left"; g.fillStyle = "#6c757d"; g.font = `700 30px ${FONTE}`; g.fillText(user, x + 140, y + 46); g.fillStyle = "#212529"; g.font = `800 40px ${FONTE}`; g.fillText(txt, x + 140, y + 100); g.restore(); }

// ---------- câmeras ----------
const LARGA = { pos: [GX + 0.4, 2.0, GZ + 7.2], look: [GX, 0.9, GZ], fov: 50 };
const PALCO = { pos: [GX, 1.05, PZ + 3.3], look: [GX, 0.95, PZ], fov: 42 };
const conf = (x) => ({ pos: [x + 0.15, 0.95, GZ - 0.6], look: [x, 0.78, GZ - 2.7], fov: 40 });
const CONF_X = GX - 1.6;
function confessionario(fx, o, op, f) {
  fx.push({ key: "confFundo", cw: 512, ch: 512, x: CONF_X, y: 1.1, z: GZ - 3.25, w: 3.2, h: 3.2, flat: false, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#c77dff"); gr.addColorStop(1, "#7b2cbf"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 18; i++) { const x = (i * 97) % 512, y = (i * 61) % 512; g.beginPath(); g.moveTo(x, y + 20); g.bezierCurveTo(x - 30, y, x - 10, y - 22, x, y - 6); g.bezierCurveTo(x + 10, y - 22, x + 30, y, x, y + 20); g.fill(); } } });
  fruta(fx, o, CONF_X, GZ - 2.7, { ...op, piscar: pisca(f, 3) });
}
// elenco no fundo do palco
function plateia(fx, f, quem, op = () => ({})) { quem.forEach(([o, x, z], i) => fruta(fx, o, x, z, { piscar: pisca(f, i + 1), ...op(o, i) })); }

// 1 — gancho: liquidificador girando, "quem termina a noite sozinho vira vitamina"
export function abertura(c) {
  const { f } = c, vi = c.em("vitamina", c.b - 30), fx = [];
  const gira = f >= vi - 4;
  fx.push({ key: "suco" + (gira ? (f % 6) : "p"), cw: 256, ch: 512, x: GX - 4.7, y: 1.9, z: GZ - 1.0, w: 1.5, h: gira ? 1.6 * eo(pr(f, vi - 4, vi + 8)) + 0.05 : 0.05, draw: (p) => { const g = p.g; g.fillStyle = "#ff4d6d"; g.fillRect(0, 0, 256, 512); g.strokeStyle = "#ffb3c1"; g.lineWidth = 16; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128, 80 + i * 80 + (f % 6) * 12, 90, 0.3 + i, 2.2 + i); g.stroke(); } } });
  fruta(fx, LIMONEL, GX - 4.7, GZ - 1.0, { silhueta: true, bracos: { e: "alto", d: "alto" } }, { y: 1.05, scale: 0.75, semSombra: true });
  const A = { pos: [GX - 2.4, 1.6, GZ + 3.2], look: [GX - 4.7, 1.9, GZ - 1.0], fov: 46 }, B = { pos: [GX - 3.6, 1.9, GZ + 1.2], look: [GX - 4.7, 2.0, GZ - 1.0], fov: 40 };
  const cam = shake(movel(A, B, sm(pr(f, c.a, c.b))), f, gira ? 1.2 : 0.15);
  const logo = (g) => { const k = eo(pr(f, c.a + 6, c.a + 18)); if (k <= 0) return; g.save(); g.translate(540, 330); g.scale(k, k); caixa(g, -470, -120, 940, 240, 60, "#ff4d6d"); g.lineWidth = 12; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 92px ${FONTE}`; g.fillText("GELADEIRA", 0, -38); g.font = `900 70px ${FONTE}`; g.fillText("DO AMOR 🍓", 0, 50); g.restore(); };
  return quadro({ interior: true, luz: "day", dim: 0.7, cam: kick(cam, f, vi, 1.4), foco: [GX - 4.7, 1.9, GZ - 1.0], fx, over: junta(vermelho(gira ? 1 : 0.3), vinheta(1.2), logo, ep), flash: f >= vi && f < vi + 3 ? 0.5 : 0 });
}

// 2 — apresentadora Dona Pote: "pareço sorvete, mas sou feijão"
export function apresenta(c) {
  const { f } = c, fe = c.em("feijão", c.a + 140), nd = c.em("nada", c.b - 50), fx = [];
  const tampa = eo(pr(f, fe - 2, fe + 6)) * (1 - sm(pr(f, nd, nd + 12)));
  fruta(fx, DONAPOTE, GX, PZ, { expr: f >= fe && f < nd ? "feliz" : "neutro", fala: fala(c, f), mic: 1, bracos: { d: "mic", e: f < c.a + 40 ? "tchau" : "baixo" }, aceno: f * 0.4, tampa, piscar: pisca(f) }, { y: PY });
  plateia(fx, f, [[MORANGELA, GX - 2.6, GZ - 1.6], [BANANILDO, GX - 1.4, GZ - 2.0], [UVANESSA, GX + 1.4, GZ - 2.0], [LIMONEL, GX + 2.6, GZ - 1.6]], (o, i) => ({ expr: f >= fe && f < fe + 40 ? "susto" : "feliz", bracos: f < c.a + 60 ? { d: "tchau" } : {}, aceno: f * 0.4 + i }));
  const cam = f < c.a + 60 ? movel(LARGA, { ...LARGA, pos: [GX, 1.6, GZ + 5.4], fov: 46 }, sm(pr(f, c.a, c.a + 60))) : f < fe ? PALCO : punch({ ...PALCO, pos: [GX, 1.25, PZ + 2.2], look: [GX, 1.1, PZ], fov: 40 }, f, fe, 0.15);
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, fe, 1), foco: [GX, 0.9, PZ], fx, over: junta(ep, etiqueta("DONA POTE", "apresentadora • é feijão", "#4895ef", eo(pr(f, c.a + 30, c.a + 45)) * (f < fe ? 1 : 0))) });
}

// 3 — primeiro casal
export function casal1(c) {
  const { f } = c, mo = c.em("Morangela", c.a + 30), ba = c.em("Bananildo", c.a + 60), fx = [];
  fruta(fx, MORANGELA, GX - 0.55, PZ, { expr: "apaixonada", bracos: { d: f >= ba ? "peito" : "tchau" }, aceno: f * 0.4, piscar: pisca(f, 1) }, { y: PY });
  if (f >= ba - 6) fruta(fx, BANANILDO, lerp(GX + 2.5, GX + 0.55, eo(pr(f, ba - 6, ba + 8))), PZ, { expr: "conv", passo: f < ba + 8 ? 1 : 0, fase: f * 0.4, balanco: 1, bracos: { e: "cintura" } }, { y: PY });
  fruta(fx, DONAPOTE, GX + 2.4, PZ - 0.6, { expr: "feliz", fala: fala(c, f), mic: 1, bracos: { d: "mic" } });
  if (f >= ba + 8) coracoes(fx, GX, 1.7, PZ, f);
  const cam = f < ba ? { pos: [GX - 0.5, 0.95, PZ + 2.6], look: [GX - 0.5, 0.85, PZ], fov: 42 } : { ...PALCO, fov: 44 };
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, f < ba ? mo : ba, 1), foco: [GX, 0.9, PZ], fx, over: junta(ep, f < ba ? etiqueta("MORANGELA", "morango • romântica", "#ef233c", eo(pr(f, mo, mo + 10))) : etiqueta("BANANILDO", "banana • galã da geladeira", "#e9a800", eo(pr(f, ba, ba + 10)))) });
}

// 4 — confessionário Morangela
export function confm(c) {
  const { f } = c, ca = c.em("caroço", c.a + 60), fx = [];
  confessionario(fx, MORANGELA, { expr: "apaixonada", fala: fala(c, f), bracos: { e: "peito", d: f >= ca ? "aponta" : "peito" } }, f);
  coracoes(fx, CONF_X, 1.5, GZ - 2.6, f);
  return quadro({ interior: true, luz: "day", cam: kick(punch(conf(CONF_X), f, ca, 0.12), f, ca, 0.8), foco: [CONF_X, 0.8, GZ - 2.7], fx, over: junta(confess, ep) });
}

// 5 — segundo casal: Uvanessa e Limonel (ele de cara fechada)
export function casal2(c) {
  const { f } = c, li = c.em("Limonel", c.a + 30), fx = [];
  fruta(fx, UVANESSA, GX - 0.55, PZ, { expr: "feliz", celular: 1, bracos: { d: "peito" }, piscar: pisca(f, 2) }, { y: PY });
  fruta(fx, LIMONEL, GX + 0.55, PZ, { expr: "raiva", bracos: { e: "cintura", d: "cintura" }, piscar: pisca(f, 4) }, { y: PY });
  fruta(fx, DONAPOTE, GX - 2.4, PZ - 0.6, { expr: "feliz", fala: fala(c, f), mic: 1, bracos: { d: "mic" } });
  return quadro({ interior: true, luz: "day", cam: kick(movel(PALCO, { ...PALCO, pos: [GX + 0.3, 1.0, PZ + 2.5] }, sm(pr(f, c.a, c.b))), f, li, 0.8), foco: [GX, 0.9, PZ], fx, over: junta(ep, f < li ? etiqueta("UVANESSA", "uva • fofoqueira oficial", "#8e44ad", eo(pr(f, c.a + 4, c.a + 14))) : etiqueta("LIMONEL", "limão • ciumento", "#4f7a28", eo(pr(f, li, li + 10)))) });
}

// 6 — confessionário Limonel
export function confl(c) {
  const { f } = c, si = c.em("sincero", c.b - 20), fx = [];
  confessionario(fx, LIMONEL, { expr: f >= si ? "conv" : "raiva", fala: fala(c, f), bracos: { e: "cintura", d: f >= si ? "aponta" : "cintura" } }, f);
  return quadro({ interior: true, luz: "day", cam: kick(punch(conf(CONF_X), f, si, 0.14), f, si, 1), foco: [CONF_X, 0.8, GZ - 2.7], fx, over: junta(confess, ep) });
}

// 7 — a porta da geladeira abre: entra uma bomba
export function bomba(c) {
  const { f } = c, ab = c.em("abriu", c.a + 40), bo = c.em("bomba", c.b - 25), fx = [];
  const luz = eo(pr(f, ab, ab + 10));
  plateia(fx, f, [[MORANGELA, GX - 1.9, GZ - 0.2], [BANANILDO, GX - 0.65, GZ - 0.5], [UVANESSA, GX + 0.65, GZ - 0.5], [LIMONEL, GX + 1.9, GZ - 0.2]], () => ({ expr: f >= ab ? "susto" : "neutro", olhar: [0, 0.4], bracos: f >= bo ? { e: "rosto", d: "rosto" } : {} }));
  // contraluz da porta: silhueta da Pitaia na luz
  if (f >= ab + 6) fruta(fx, PITAIA, GX, GZ + 2.4, { silhueta: true, bracos: { e: "cintura", d: "cabeca" } }, { semSombra: true, scale: 1.05 });
  const cam = movel({ pos: [GX, 1.1, GZ - 2.6], look: [GX, 0.9, GZ + 3], fov: 52 }, { pos: [GX, 0.8, GZ - 2.0], look: [GX, 0.9, GZ + 3], fov: 46 }, sm(pr(f, ab, c.b)));
  return quadro({ interior: true, luz: "day", dim: lerp(0.6, 1.0, luz), cam: kick(cam, f, bo, 1.3), foco: [GX, 0.9, GZ + 2.4], fx, over: junta((g) => { if (luz <= 0) return; const gr = g.createRadialGradient(540, 1000, 50, 540, 1000, 900); gr.addColorStop(0, `rgba(255,252,230,${0.85 * luz})`); gr.addColorStop(1, "rgba(255,252,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }, ep, faixa("💣 UMA BOMBA ENTROU!", "#ff4d6d", 320, pr(f, bo, bo + 8))), flash: f >= ab && f < ab + 4 ? 0.6 : 0 });
}

// 8 — Pitaia: importada, trinta reais o quilo
export function pitaia(c) {
  const { f } = c, im = c.em("Importada", c.a + 50), tr = c.em("Trinta", c.a + 80), fx = [];
  const x = lerp(GX + 3.2, GX, eo(pr(f, c.a, c.a + 30)));
  fruta(fx, PITAIA, x, PZ, { expr: f >= im ? "mal" : "feliz", fala: fala(c, f), oculos: f < im, passo: f < c.a + 30 ? 1 : 0, fase: f * 0.4, balanco: 1, bracos: { e: "cintura", d: f >= tr ? "aponta" : f >= im ? "cabeca" : "tchau" }, aceno: f * 0.4, piscar: pisca(f, 5) }, { y: PY });
  plateia(fx, f, [[BANANILDO, GX - 1.7, GZ - 1.3], [MORANGELA, GX - 2.7, GZ - 1.1], [LIMONEL, GX + 1.8, GZ - 1.4], [UVANESSA, GX + 2.8, GZ - 1.1]], (o) => ({ expr: o === BANANILDO ? "apaixonada" : o === MORANGELA ? "raiva" : o === UVANESSA ? "fofoca" : "susto", celular: o === UVANESSA ? 1 : 0, bracos: o === UVANESSA ? { d: "peito" } : o === MORANGELA ? { e: "cintura", d: "cintura" } : {} }));
  if (f >= tr) { fx.push({ key: "preco", cw: 512, ch: 256, x: GX + 0.75, y: 1.6, z: PZ + 0.1, w: 0.9, h: 0.45, rot: -0.12, draw: (p) => { const g = p.g; g.fillStyle = "#ffd60a"; g.beginPath(); g.roundRect(8, 8, 496, 240, 40); g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke(); g.fillStyle = "#241726"; g.font = "900 110px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("R$ 30/kg", 256, 132); } }); estrelas(fx, GX, 1.6, PZ - 0.2, 1.1); }
  const cam = f < im ? movel(LARGA, PALCO, sm(pr(f, c.a, c.a + 40))) : f < tr ? { pos: [GX, 1.1, PZ + 2.2], look: [GX, 1.0, PZ], fov: 40 } : { pos: [GX - 2.4, 1.2, GZ + 1.4], look: [GX - 1.9, 0.95, GZ - 1.3], fov: 40 };
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, f < tr ? im : tr, 1), foco: cam.look, fx, over: junta(ep, f < tr ? etiqueta("PITAIA", "pitaia • importada", "#ff2d95", eo(pr(f, c.a + 20, c.a + 32))) : null) });
}

// 9 — confessionário Bananildo
export function confb(c) {
  const { f } = c, tr = c.em("trinta", c.a + 50), fx = [];
  confessionario(fx, BANANILDO, { expr: f >= tr ? "apaixonada" : "conv", fala: fala(c, f), bracos: { e: "cintura", d: f >= tr ? "cabeca" : "peito" } }, f);
  return quadro({ interior: true, luz: "day", cam: kick(punch(conf(CONF_X), f, tr, 0.16), f, tr, 1), foco: [CONF_X, 0.8, GZ - 2.7], fx, over: junta(confess, ep) });
}

// 10 — de madrugada, Bananildo vai escondido pra gaveta de legumes
export function noite(c) {
  const { f } = c, ga = c.em("gaveta", c.b - 40), fx = [];
  const k = pr(f, c.a, c.b), x = lerp(GX - 1.5, GX + 2.6, k);
  fruta(fx, BANANILDO, x, GZ + 0.9, { expr: "mal", passo: 1, fase: f * 0.3, balanco: 1, bracos: { e: "peito", d: "peito" }, olhar: [-1, 0] });
  plateia(fx, f, [[MORANGELA, GX - 3.4, GZ - 2.2], [UVANESSA, GX - 2.4, GZ - 2.5], [LIMONEL, GX - 1.3, GZ - 2.5]], () => ({ piscar: true, expr: "neutro", inclina: 0.08 }));
  fruta(fx, PITAIA, GX + 4.4, GZ - 0.9, { expr: "mal", bracos: { d: "tchau" }, aceno: f * 0.3, piscar: pisca(f, 6) }, { scale: 0.9 });
  const cam = { pos: [x - 0.6, 1.1, GZ + 4.0], look: [x + 0.3, 0.8, GZ + 0.5], fov: 46 };
  const zz = (g) => { g.fillStyle = "#fff"; g.font = `900 60px ${FONTE}`; g.textAlign = "center"; for (let i = 0; i < 3; i++) { const ph = (f * 0.02 + i / 3) % 1; g.globalAlpha = 1 - ph; g.fillText("Z", 160 + ph * 80 + i * 20, 900 - ph * 260); } g.globalAlpha = 1; };
  return quadro({ interior: true, luz: "day", dim: 0.45, cam, foco: [x, 0.8, GZ + 0.9], fx, over: junta(escuro(1), zz, vinheta(1.2), ep, faixa("🌙 03:00 DA MANHÃ", "#3a0ca3", 320, pr(f, c.a + 4, c.a + 14))) });
}

// 11 — flagra: Uvanessa filma o Bananildo com a Pitaia na gaveta
export function flagra(c) {
  const { f } = c, ge = c.em("Gente", c.a + 6), de = c.em("descascando", c.a + 40), fx = [];
  fruta(fx, UVANESSA, GX + 1.4, GZ + 2.2, { expr: f >= de ? "susto" : "fofoca", fala: fala(c, f), celular: 1, bracos: { d: "peito", e: "aponta" } });
  fruta(fx, BANANILDO, GX + 4.0, GZ - 0.6, { expr: f >= de + 10 ? "susto" : "apaixonada", bracos: { e: "abre" } }, { scale: 0.9 });
  fruta(fx, PITAIA, GX + 4.8, GZ - 0.7, { expr: "apaixonada", bracos: { e: "peito" } }, { scale: 0.9 });
  if (f < de + 10) coracoes(fx, GX + 4.4, 1.4, GZ - 0.6, f);
  const cam = f < de ? { pos: [GX + 0.4, 1.2, GZ + 4.6], look: [GX + 2.6, 0.85, GZ + 0.6], fov: 48 } : punch({ pos: [GX + 3.4, 0.95, GZ + 2.4], look: [GX + 4.4, 0.8, GZ - 0.6], fov: 40 }, f, de, 0.18);
  const rec = (g) => { if (f % 30 < 18) { g.fillStyle = "#ff0033"; g.beginPath(); g.arc(880, 170, 22, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = `900 46px ${FONTE}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("REC", 915, 172); };
  return quadro({ interior: true, luz: "day", dim: 0.6, cam: shake(kick(cam, f, f < de ? ge : de, 1.3), f, f >= de ? 0.5 : 0), foco: cam.look, fx, over: junta(escuro(0.6), vinheta(1), rec, ep, faixa("😱 FLAGRA NA GAVETA!", "#e63946", 330, pr(f, de, de + 8))), flash: f >= ge && f < ge + 3 ? 0.4 : 0 });
}

// 12 — comentários de vocês
export function coment(c) {
  const { f } = c, me = c.em("merece", c.a + 40), po = c.em("ponto", c.b - 30), fx = [];
  fruta(fx, DONAPOTE, GX + 0.9, PZ, { expr: f >= po ? "feliz" : "conv", fala: fala(c, f), celular: 1, bracos: { d: "peito" }, piscar: pisca(f) }, { y: PY });
  fruta(fx, MORANGELA, GX - 0.9, PZ, { expr: f >= me && f < po ? "choro" : "susto", bracos: { e: "rosto", d: "rosto" } }, { y: PY });
  fruta(fx, BANANILDO, GX - 2.6, GZ - 1.2, { expr: f >= po ? "susto" : "conv", bracos: { e: "cintura" }, piscar: pisca(f, 2) });
  const ov = (g) => { comentario(g, "a Morangela merece coisa melhor 😭", "@fofoqueira_da_feira", 1240, pr(f, me - 6, me + 6)); comentario(g, "Bananildo já tá passando do ponto 🍌", "@time_morangela", 1430, pr(f, po - 22, po - 10)); };
  return quadro({ interior: true, luz: "day", cam: kick(movel(PALCO, { ...PALCO, pos: [GX, 1.2, PZ + 2.8] }, sm(pr(f, c.a, c.b))), f, po, 1), foco: [GX, 0.9, PZ], fx, over: junta(ep, faixa("💬 VOCÊS COMENTARAM", "#4895ef", 320, pr(f, c.a + 4, c.a + 14)), ov) });
}

// 13 — cerimônia de recombinação
const FILA = (f, op) => [[MORANGELA, -1.6], [BANANILDO, -0.55], [PITAIA, 0.55], [UVANESSA, 1.6], [LIMONEL, 2.6]];
export function cerimonia(c) {
  const { f } = c, pi = c.em("Pitaia", c.a + 50), fx = [];
  FILA().forEach(([o, dx], i) => fruta(fx, o, GX + dx, PZ - 0.2 + Math.abs(dx) * 0.15, { expr: o === PITAIA ? "mal" : "medo", piscar: pisca(f, i), olhar: [o === PITAIA ? 0 : 0.5, 0] }, { y: Math.abs(dx) < 2 ? PY : 0 }));
  fruta(fx, DONAPOTE, GX - 2.9, PZ + 0.4, { expr: "conv", fala: fala(c, f), mic: 1, bracos: { d: "mic", e: f >= pi ? "aponta" : "baixo" } });
  const spot = (g) => { const gr = g.createRadialGradient(540, 1150, 80, 540, 1150, 800); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(5,0,20,.65)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
  const cam = f < pi ? movel(LARGA, { pos: [GX, 1.3, PZ + 4.4], look: [GX, 0.9, PZ], fov: 50 }, sm(pr(f, c.a, pi))) : punch({ pos: [GX + 0.55, 1.05, PZ + 2.0], look: [GX + 0.55, 0.95, PZ], fov: 40 }, f, pi, 0.15);
  return quadro({ interior: true, luz: "day", dim: 0.75, cam: kick(cam, f, pi, 1), foco: [GX, 0.9, PZ], fx, over: junta(spot, ep, faixa("💔 RECOMBINAÇÃO", "#7b2cbf", 320, pr(f, c.a + 4, c.a + 14))) });
}

// 14 — Pitaia escolhe o Bananildo
export function escolha(c) {
  const { f } = c, ba = c.em("Bananildo", c.a + 40), fx = [];
  const junto = eo(pr(f, ba + 4, ba + 18));
  fruta(fx, PITAIA, GX + 0.55, PZ - 0.2, { expr: "mal", fala: fala(c, f), bracos: { d: f >= ba ? "aponta" : "cintura", e: "cintura" }, inclina: -0.0, espelho: 0 }, { y: PY, espelho: true });
  fruta(fx, BANANILDO, lerp(GX - 0.55, GX + 0.05, junto), PZ - 0.2, { expr: f >= ba ? "apaixonada" : "medo", passo: junto > 0 && junto < 1 ? 1 : 0, fase: f * 0.4 }, { y: PY });
  fruta(fx, MORANGELA, GX - 1.6, PZ + 0.04, { expr: f >= ba ? "susto" : "medo" }, { y: PY });
  if (f >= ba + 10) coracoes(fx, GX + 0.3, 1.6, PZ, f);
  const cam = f < ba ? { pos: [GX + 0.5, 1.0, PZ + 2.0], look: [GX + 0.4, 0.95, PZ], fov: 40 } : punch({ pos: [GX - 0.3, 1.1, PZ + 2.8], look: [GX - 0.4, 0.9, PZ], fov: 44 }, f, ba, 0.14);
  return quadro({ interior: true, luz: "day", dim: 0.75, cam: kick(cam, f, ba, 1.4), foco: [GX, 0.9, PZ], fx, over: junta(vinheta(1), ep), flash: f >= ba && f < ba + 3 ? 0.5 : 0 });
}

// 15 — Morangela sozinha
export function sozinha(c) {
  const { f } = c, fx = [];
  fruta(fx, MORANGELA, GX - 1.6, PZ + 0.04, { expr: "choro", fala: fala(c, f), bracos: { e: "peito", d: "peito" } }, { y: PY });
  fruta(fx, BANANILDO, GX + 0.05, PZ - 0.2, { expr: "apaixonada" }, { y: PY }); fruta(fx, PITAIA, GX + 0.55, PZ - 0.2, { expr: "mal" }, { y: PY, espelho: true });
  const cam = movel({ pos: [GX - 1.5, 1.0, PZ + 2.2], look: [GX - 1.6, 0.95, PZ], fov: 42 }, { pos: [GX - 1.55, 0.98, PZ + 1.6], look: [GX - 1.6, 0.98, PZ], fov: 36 }, sm(pr(f, c.a, c.b)));
  return quadro({ interior: true, luz: "day", dim: 0.7, cam, foco: [GX - 1.6, 0.95, PZ], fx, over: junta(vinheta(1.3), ep) });
}

// 16 — vai pro liquidificador
const LX = GX - 4.7, LZ = GZ - 1.0;
function noCopo(fx, f, op = {}) { fruta(fx, MORANGELA, LX, LZ + 0.1, { expr: "choro", bracos: { e: "abre", d: "abre" }, ...op }, { y: 1.05, scale: 0.78, semSombra: true }); }
export function liquid(c) {
  const { f } = c, li = c.em("liquidificador", c.a + 30), fx = [];
  if (f < li) fruta(fx, MORANGELA, GX - 1.6, PZ + 0.04, { expr: "medo" }, { y: PY }); else noCopo(fx, f);
  fruta(fx, DONAPOTE, LX + 1.9, LZ + 1.2, { expr: "conv", fala: fala(c, f), mic: 1, bracos: { d: "mic", e: "aponta" } }, { espelho: true });
  const cam = f < li ? { pos: [GX - 1.6, 1.0, PZ + 2.2], look: [GX - 1.6, 0.95, PZ], fov: 42 } : punch({ pos: [LX + 1.2, 1.9, LZ + 3.4], look: [LX, 1.8, LZ], fov: 46 }, f, li, 0.15);
  return quadro({ interior: true, luz: "day", dim: 0.7, cam: kick(cam, f, li, 1.4), foco: [LX, 1.8, LZ], fx, over: junta(vermelho(f >= li ? 1 : 0), vinheta(1.3), ep), flash: f >= li && f < li + 3 ? 0.5 : 0 });
}

// 17 — antes de apertarem o botão... (mão chegando no botão)
export function botao(c) {
  const { f } = c, bt = c.em("botão", c.a + 40), gr = c.em("gritou", c.b - 30), fx = [];
  noCopo(fx, f, { bracos: { e: "alto", d: "alto" }, expr: "susto" });
  const k = eo(pr(f, c.a, bt + 10));
  fruta(fx, DONAPOTE, LX + lerp(1.9, 1.15, k), LZ + 1.15, { expr: "conv", fala: fala(c, f), bracos: { e: "aponta" } }, { espelho: true });
  const cam = f < bt ? { pos: [LX + 1.2, 1.9, LZ + 3.4], look: [LX, 1.8, LZ], fov: 46 } : { pos: [LX + 0.6, 0.6, LZ + 2.4], look: [LX, 0.45, LZ + 0.9], fov: 34 };
  return quadro({ interior: true, luz: "day", dim: 0.7, cam: shake(kick(cam, f, bt, 1.2), f, f >= gr ? 0.8 : 0.2), foco: cam.look, fx, over: junta(vermelho(1), vinheta(1.3), ep) });
}

// 18 — "PARA TUDO! Eu fico no lugar dela!" — silhueta misteriosa no fundo escuro
export function grito(c) {
  const { f } = c, fx = [];
  fruta(fx, LIMONEL, GX + 5.6, GZ - 2.6, { silhueta: true, fala: 0, bracos: { e: "alto", d: "aponta" } }, { semSombra: true, scale: 1.1 });
  plateia(fx, f, [[DONAPOTE, GX - 2.0, GZ + 0.6], [BANANILDO, GX - 0.4, GZ + 0.2], [PITAIA, GX + 0.6, GZ + 0.2], [UVANESSA, GX + 1.8, GZ + 0.7]], () => ({ expr: "susto", olhar: [1, 0], bracos: { e: "rosto", d: "rosto" } }));
  const cam = punch(movel({ pos: [GX - 1.4, 1.3, GZ + 4.2], look: [GX + 4.0, 1.0, GZ - 2.6], fov: 50 }, { pos: [GX + 1.6, 1.1, GZ + 1.4], look: [GX + 5.6, 0.9, GZ - 2.6], fov: 40 }, eo(pr(f, c.a, c.a + 12))), f, c.a + 12, 0.12);
  const q = (g) => { g.fillStyle = "#fff"; g.font = `900 260px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = 0.9 * eo(pr(f, c.a + 30, c.a + 40)); g.fillText("?", 760, 760); g.globalAlpha = 1; };
  return quadro({ interior: true, luz: "day", dim: 0.5, cam: shake(kick(cam, f, c.a + 2, 1.5), f, 0.4), foco: [GX + 5.6, 0.9, GZ - 2.6], fx, over: junta(escuro(0.4), vinheta(1.4), q, ep), flash: f < c.a + 3 ? 0.5 : 0 });
}

// 19 — fim: congela no suspense + "CONTINUA... EP. 2" + pergunta pros comentários
export function fim(c) {
  const { f } = c, e2 = c.em("Episódio", c.a + 30), co = c.em("Comenta", c.a + 70), fx = [];
  noCopo(fx, f, { expr: "susto", olhar: [1, 0], bracos: { e: "alto", d: "alto" } });
  fruta(fx, DONAPOTE, LX + 1.15, LZ + 1.15, { expr: "susto", fala: fala(c, f), bracos: { e: "aponta" }, olhar: [1, 0] }, { espelho: true });
  const cam = movel({ pos: [LX + 1.2, 1.9, LZ + 3.4], look: [LX + 0.3, 1.6, LZ], fov: 46 }, { pos: [LX + 1.0, 1.8, LZ + 4.2], look: [LX + 0.4, 1.5, LZ], fov: 50 }, sm(pr(f, c.a, c.b)));
  const ov = (g) => {
    g.fillStyle = `rgba(10,5,25,${0.45 * eo(pr(f, c.a, c.a + 15))})`; g.fillRect(0, 0, 1080, 1920);
    faixa("CONTINUA...", "#ff4d6d", 520, pr(f, c.a + 2, c.a + 12))(g);
    faixa("EP. 2 AMANHÃ 🍓", "#7b2cbf", 720, pr(f, e2, e2 + 10))(g);
    const k = pr(f, co, co + 10); if (k > 0) { g.save(); g.globalAlpha = Math.min(1, k * 2); caixa(g, 70, 1300, 940, 300, 50, "#ffffff"); g.fillStyle = "#212529"; g.font = `900 64px ${FONTE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("COMENTA AÍ 👇", 540, 1380); g.font = `800 52px ${FONTE}`; g.fillStyle = "#e63946"; g.fillText("SALVA a Morangela", 540, 1465); g.fillStyle = "#7b2cbf"; g.fillText("ou VITAMINA? 🥤", 540, 1535); g.restore(); }
  };
  return quadro({ interior: true, luz: "day", dim: 0.7, cam, foco: [LX, 1.6, LZ], fx, over: junta(vermelho(0.6), vinheta(1.2), ov, ep) });
}
