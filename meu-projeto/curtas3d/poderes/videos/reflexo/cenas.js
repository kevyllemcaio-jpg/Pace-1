// "e se o seu reflexo se mexesse 1 segundo ANTES de você!?" — cenários próprios: BAN (banheiro com cômodo espelhado atrás do vidro)
// e PAT (pátio da escola com janelas). Personagens de proporção normal (web/pessoa.js). Reflexo = mesma pose com +30 quadros (1 s).
import { quadro, sm, pr, eo, lerp, kick, shake, estrelas, velocidade, fumaca, BAN, PAT, BAN_PORTA } from "../../web/livre.js";
import { pessoa, PIJAMA, LEO, COLEGA } from "../../web/pessoa.js";

const [BX, , BZ] = BAN, [PX, , PZ] = PAT, D = 0.75, RZ = BZ + D, MZ = BZ - D, UM = 30;
const pisca = (f, s = 0) => (f + s * 37) % 97 < 4;
const noite = (k = 1) => (g) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(60,75,160,${0.75 * k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const vinheta = (k = 1) => (g) => { const gr = g.createRadialGradient(540, 900, 520, 540, 960, 1250); gr.addColorStop(0, "rgba(10,8,25,0)"); gr.addColorStop(1, `rgba(10,8,25,${0.55 * k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const abrePorta = (ang) => BAN_PORTA.v.forEach((p) => (p.rotation.y = ang * p.userData.s));
const punch = (cam, f, at, a = 0.15) => (at == null || f < at ? cam : { ...cam, fov: cam.fov * (1 - a * eo(pr(f, at, at + 5))) });
// câmeras do banheiro
const OMBRO = { pos: [BX + 0.9, 1.74, RZ + 1.7], look: [BX - 0.1, 1.5, MZ], fov: 40 };
const ROSTO_R = { pos: [BX + 0.6, 1.62, BZ + 0.4], look: [BX - 0.02, 1.5, MZ], fov: 36 };
const ABERTO = { pos: [BX + 1.6, 1.9, BZ + 3.9], look: [BX - 0.2, 1.4, BZ - 0.6], fov: 50 };
const movel = (A, B, k) => ({ pos: A.pos.map((v, i) => lerp(v, B.pos[i], k)), look: A.look.map((v, i) => lerp(v, B.look[i], k)), fov: lerp(A.fov, B.fov, k) });

// você no banheiro + o reflexo (frente, do outro lado do vidro) com atraso/adiantamento
function banheiro(fx, o, P, f, adianta = UM, ex = {}) {
  if (!ex.semVoce) pessoa(fx, o, BX + (ex.x || 0), RZ, { ...P(f), vista: "costas" });
  if (!ex.semReflexo) pessoa(fx, ex.oR || o, BX + (ex.x || 0), MZ, { ...P(f + adianta), ...(ex.reflexo ? ex.reflexo(f) : {}) });
}
const espuma = (fx, x, y, z, k) => k > 0 && fx.push({ key: "espuma", cw: 128, ch: 128, x, y, z, w: 0.14 * k + 0.01, h: 0.14 * k + 0.01, draw: (p) => { const g = p.g; g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 5; for (const [a, b, r] of [[50, 60, 26], [80, 50, 20], [70, 84, 18], [36, 88, 14]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); } } });
const bolaC = (fx, x, y, z, rot = 0) => fx.push({ key: "bolaR", cw: 128, ch: 128, x, y, z, w: 0.24, h: 0.24, rot, draw: (p) => { const g = p.g; g.fillStyle = "#fff"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#241726"; for (const [a, b] of [[64, 64], [30, 40], [98, 40], [40, 100], [90, 100]]) { g.beginPath(); g.arc(a, b, 12, 0, 7); g.fill(); } } });
const lampada = (fx, x, y, z, k) => k > 0 && fx.push({ key: "lamp", kind: "glow", cw: 256, ch: 256, x, y, z, w: 0.5 * k, h: 0.5 * k, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 110, 10, 128, 110, 120); gr.addColorStop(0, "rgba(255,240,150,1)"); gr.addColorStop(1, "rgba(255,220,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffe066"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.arc(128, 100, 52, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#adb5bd"; g.fillRect(104, 150, 48, 40); g.strokeRect(104, 150, 48, 40); } });

// 1 — escovando, meio dormindo: o reflexo cospe antes
export function escova(c) {
  const { f } = c, cu = c.em("cuspiu", c.b - 40), fx = [];
  const P = (t) => { const k = sm(pr(t, cu + UM - 4, cu + UM + 4)) * (1 - sm(pr(t, cu + UM + 18, cu + UM + 26))); return { expr: t >= cu + UM && t < cu + UM + 20 ? "foco" : "sono", piscar: pisca(t), bracos: { d: [0.38, -2.78 + Math.sin(t * 0.9) * 0.1 * (1 - k)] }, escova: 1, agacha: 0.16 * k, olhar: [0, k] }; };
  banheiro(fx, PIJAMA, P, f);
  espuma(fx, BX + 0.02, 0.95, MZ + 0.35, f >= cu && f < cu + 24 ? eo(pr(f, cu, cu + 8)) : 0);
  if (f >= cu + 4) { /* você percebe */ }
  const cam = f < cu ? movel(ABERTO, OMBRO, sm(pr(f, c.a, cu - 10))) : punch(ROSTO_R, f, cu + 2, 0.12);
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, cu, 0.8), foco: [BX, 1.5, MZ], fx, over: vinheta(0.6) });
}

// 2 — congela, levanta a mão devagar: o reflexo já tá com a mão em cima, esperando
export function mao(c) {
  const { f } = c, le = c.em("Levanta", c.a + 25), es = c.em("esperando", c.b - 20), fx = [];
  const P = (t) => ({ expr: "susto", piscar: false, bracos: { d: [lerp(0.12, 2.75, sm(pr(t, le + UM, le + UM + 55))), lerp(0.06, 2.95, sm(pr(t, le + UM, le + UM + 55)))] }, olhar: [0, -0.2] });
  banheiro(fx, PIJAMA, P, f, UM, { reflexo: (t) => (t >= es ? { expr: "neutro", olhar: [0, 0] } : {}) });
  const cam = f < le ? OMBRO : f < es ? movel(OMBRO, { ...OMBRO, fov: 34 }, sm(pr(f, le, es))) : punch(ROSTO_R, f, es, 0.1);
  return quadro({ interior: true, luz: "day", cam: shake(cam, f, f < c.a + 8 ? 0.4 : 0), foco: [BX, 1.5, MZ], fx, over: vinheta(0.8) });
}

// 3 — pisca e ele pisca primeiro; vira a cabeça e ele já virou; um segundo na frente
export function testa(c) {
  const { f } = c, pi = c.em("Pisca", c.a + 30), vi = c.em("Vira", c.a + 80), se = c.em("segundo", c.b - 25), fx = [];
  const P = (t) => ({ expr: t >= se + UM ? "susto" : "foco", piscar: t >= pi + UM && t < pi + UM + 6, olhar: t >= vi + UM ? [-1, 0] : [0, 0], inclina: t >= vi + UM ? -0.03 : 0 });
  banheiro(fx, PIJAMA, P, f);
  const cams = [OMBRO, ROSTO_R, { ...ROSTO_R, pos: [BX - 0.6, 1.62, BZ + 0.4], look: [BX + 0.02, 1.5, MZ] }, punch({ ...ROSTO_R, fov: 26 }, f, se, 0.18)];
  const pl = f < pi - 6 ? 0 : f < vi - 6 ? 1 : f < se - 4 ? 2 : 3;
  return quadro({ interior: true, luz: "day", cam: kick(cams[pl], f, [pi, pi, vi, se][pl], 0.8), foco: [BX, 1.5, MZ], fx, over: vinheta(0.8) });
}

// 4 — tudo que você vai fazer, ele faz antes. isso te dá uma ideia
export function ideia(c) {
  const { f } = c, id = c.em("ideia", c.b - 25), fx = [];
  const P = (t) => ({ expr: t >= id ? "sorriso" : "foco", piscar: pisca(t, 2), olhar: t >= id ? [0.6, -0.4] : [0, 0], bracos: t >= id ? { d: "cintura", e: "cintura" } : {} });
  banheiro(fx, PIJAMA, P, f);
  lampada(fx, BX + 0.02, 2.05, MZ + 0.1, eo(pr(f, id - UM, id - UM + 8)));
  if (f >= id) { estrelas(fx, BX - 0.05, 2.0, RZ - 0.1, 0.8); lampada(fx, BX, 2.1, RZ + 0.05, eo(pr(f, id, id + 8))); }
  const cam = movel(OMBRO, { pos: [BX + 0.9, 1.6, RZ + 1.1], look: [BX - 0.2, 1.6, MZ], fov: 46 }, sm(pr(f, c.a, c.b)));
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, id, 1.0), foco: [BX, 1.5, MZ], fx });
}

// pátio: você do lado da janela; o reflexo no vidro (de costas, atrás do vidro)
const VX = PX + 1.2, VZ = PZ + 0.7;
function patio(fx, P, f, extra = {}) {
  pessoa(fx, LEO, VX, VZ, P(f));
  pessoa(fx, LEO, VX, PZ - 0.7, { ...P(f + UM), vista: "costas" }, { semSombra: true });
}
// 5 — o reflexo abaixa de repente; você abaixa também
export function janela(c) {
  const { f } = c, ab = c.em("abaixa", c.a + 70), fx = [];
  const P = (t) => ({ expr: t >= ab + UM ? "susto" : "neutro", piscar: pisca(t, 3), agacha: 0.62 * eo(pr(t, ab + UM - 3, ab + UM + 5)), bracos: t >= ab + UM ? { e: "cabeca", d: "cabeca" } : { d: "cintura" }, olhar: t >= ab && t < ab + UM ? [-1, 0] : [0, 0] });
  patio(fx, P, f);
  const amigos = [0, 1].map((i) => pessoa(fx, COLEGA(i), PX - 3.2 + i * 1.1, PZ + 4.2 + i * 0.6, { expr: "feliz", passo: 1, fase: f * 0.25 + i, balanco: 1, piscar: pisca(f, i + 5) }, { scale: 0.96 }));
  const cam = f < ab ? movel({ pos: [VX + 3.4, 1.6, VZ + 4.6], look: [VX, 1.3, PZ], fov: 50 }, { pos: [VX + 2.2, 1.5, VZ + 3.2], look: [VX - 0.3, 1.4, PZ], fov: 46 }, sm(pr(f, c.a, ab))) : { pos: [VX + 1.4, 1.35, VZ + 2.6], look: [VX - 0.3, 1.25, PZ - 0.4], fov: 46 };
  return quadro({ luz: "day", sun: { az: 200, el: 55 }, cam: kick(cam, f, ab, 1.0), foco: [VX, 1.2, VZ], fx });
}

// 6 — a bola passa onde tava sua cabeça; turma de boca aberta
export function bola(c) {
  const { f } = c, bo = c.em("bola", c.a + 30), ca = c.em("cabeça", bo + 45), ab = c.em("aberta", c.b - 20), fx = [];
  const P = () => ({ expr: f >= ca + 8 ? "sorriso" : "susto", agacha: 0.62, bracos: { e: "cabeca", d: "cabeca" }, olhar: [1, -0.5] });
  patio(fx, P, f);
  const k = pr(f, ca - 16, ca + 6); if (k > 0 && k < 1) { bolaC(fx, lerp(VX - 4, VX + 3, k), 1.55, VZ + 0.05, f * 0.5); velocidade(fx, lerp(VX - 4, VX + 3, k) - 0.5, 1.55, VZ + 0.05, -1); }
  if (f >= ca && f < ca + 14) fumaca(fx, VX + 3.2, 1.55, PZ + 0.15, pr(f, ca, ca + 14), 0.8);
  const turma = [0, 1, 2, 3].map((i) => pessoa(fx, COLEGA(i), PX - 2.4 + i * 1.15, PZ + 5.2 + (i % 2) * 0.5, { expr: f >= ab - 10 ? "susto" : "neutro", piscar: pisca(f, i), bracos: f >= ab - 10 ? { e: "rosto", d: "rosto" } : {}, olhar: [1, 0] }, { scale: 0.97 }));
  let cam = { pos: [VX - 1.2, 1.5, VZ + 3.6], look: [VX + 0.6, 1.4, VZ - 0.2], fov: 52 };
  if (f >= ab - 14) cam = punch({ pos: [PX - 0.8, 1.6, PZ + 8.6], look: [PX - 0.8, 1.3, PZ + 5.2], fov: 46 }, f, ab - 14, 0.14);
  return quadro({ luz: "day", sun: { az: 200, el: 55 }, cam: shake(kick(cam, f, ca, 1.2), f, f >= ca && f < ca + 8 ? 0.6 : 0), foco: [VX, 1.2, VZ], fx });
}

// 7 — uma semana invencível (montagem)
export function invencivel(c) {
  const { f } = c, t1 = c.em("tropeça", c.a + 40), t2 = c.em("bolada", c.a + 75), t3 = c.em("erra", c.a + 110), iv = c.em("invencível", c.b - 25), fx = [];
  const pl = f < t2 ? 0 : f < t3 ? 1 : f < iv - 12 ? 2 : 3;
  const amigos = (n, op) => [0, 1, 2].slice(0, n).forEach((i) => pessoa(fx, COLEGA(i + 1), VX - 1.6 + i * 1.3, VZ + 2.4 + (i % 2) * 0.5, { ...op(i), piscar: pisca(f, i + 1) }, { scale: 0.97 }));
  let cam;
  if (pl === 0) { const x = lerp(PX - 4, PX + 1.5, pr(f, c.a, t2)); pessoa(fx, LEO, x, PZ + 3, { expr: "sorriso", passo: 1, fase: f * 0.28, balanco: 1, piscar: pisca(f) }); cam = { pos: [x + 0.2, 1.4, PZ + 6.2], look: [x, 1.2, PZ + 3], fov: 46 }; }
  else if (pl === 1) { pessoa(fx, LEO, VX, VZ + 1.2, { expr: "feliz", bracos: { e: "alto" }, piscar: pisca(f) }); bolaC(fx, VX + 0.6, 2.25, VZ + 1.3, f * 0.3); amigos(2, () => ({ expr: "susto", bracos: { e: "rosto", d: "rosto" } })); cam = { pos: [VX + 0.4, 1.4, VZ + 5.0], look: [VX + 0.1, 1.5, VZ + 1.2], fov: 50 }; }
  else if (pl === 2) { pessoa(fx, LEO, VX, VZ + 1.2, { expr: "sorriso", bracos: { d: "aponta" }, olhar: [1, 0], piscar: pisca(f) }); amigos(3, (i) => ({ expr: "feliz", bracos: { d: "alto" }, aceno: f * 0.4 + i })); cam = { pos: [VX - 0.4, 1.5, VZ + 5.6], look: [VX - 0.2, 1.3, VZ + 2], fov: 52 }; }
  else { pessoa(fx, LEO, VX, VZ + 1.2, { expr: "feliz", bracos: { e: "alto", d: "alto" }, piscar: pisca(f) }); estrelas(fx, VX, 2.6, VZ + 1.3, 1.2); amigos(3, (i) => ({ expr: "feliz", bracos: { e: "alto", d: "alto" }, aceno: f * 0.5 + i })); cam = punch({ pos: [VX, 1.5, VZ + 4.6], look: [VX, 1.45, VZ + 1.2], fov: 48 }, f, iv, 0.14); }
  return quadro({ luz: "day", sun: { az: 200, el: 55 }, cam: kick(cam, f, [c.a, t2, t3, iv][pl], 0.9), foco: cam.look, fx });
}

// 8 — de noite, acende a luz: o espelho tá vazio
export function vazio(c) {
  const { f } = c, lu = c.em("luz", c.a + 50), va = c.em("vazio", lu + 30), se = c.em("Sem", c.b - 15), fx = [];
  abrePorta(0); const aceso = f >= lu ? (f < lu + 6 ? (f % 2 ? 0.4 : 1) : 1) : 0;
  banheiro(fx, PIJAMA, () => ({ expr: f >= va ? "susto" : "sono", piscar: pisca(f, 4), olhar: [0, 0] }), f, UM, { semReflexo: true });
  const cam = f < va ? OMBRO : movel({ pos: [BX + 0.75, 1.66, BZ + 0.5], look: [BX - 0.1, 1.5, MZ], fov: 44 }, { pos: [BX + 0.6, 1.62, BZ + 0.4], look: [BX - 0.1, 1.5, MZ - 1], fov: 34 }, sm(pr(f, va, c.b)));
  return quadro({ interior: true, luz: "day", dim: lerp(0.25, 0.75, aceso), cam: kick(cam, f, va, 1.0), foco: [BX, 1.5, MZ], fx, over: junta(noite(lerp(1, 0.5, aceso)), vinheta(1)) });
}

// 9 — o reflexo aparece correndo, desesperado, batendo no vidro e apontando pra trás de você
export function bate(c) {
  const { f } = c, ap = c.em("aparece", c.a + 12), ba = c.em("batendo", c.a + 50), tr = c.em("apontando", c.b - 35), fx = [];
  abrePorta(0);
  const x = lerp(BX - 2.2, BX, sm(pr(f, ap, ba - 4)));
  pessoa(fx, PIJAMA, BX, RZ, { vista: "costas", agacha: 0.06 });
  const op = f < ba ? { expr: "grito", passo: 1, fase: f * 0.5, balanco: 1 } : f < tr ? { expr: "grito", bracos: { e: "vidro", d: "vidro" }, agacha: Math.abs(Math.sin(f * 0.45)) * 0.05 } : { expr: "grito", bracos: { e: "vidro", d: "frente" }, olhar: [0.6, 0.6] };
  if (f >= ap) pessoa(fx, PIJAMA, x, BZ - 0.32, op);
  const bat = f >= ba && f < tr ? Math.max(0, Math.sin(f * 0.45)) : 0;
  const PERTO = { pos: [BX + 0.55, 1.65, BZ + 1.3], look: [BX - 0.1, 1.55, BZ - 0.32], fov: 44 };
  const cam = f < ba ? OMBRO : f < tr ? PERTO : punch(PERTO, f, tr, 0.15);
  return quadro({ interior: true, luz: "day", dim: 0.7, cam: shake(cam, f, bat * 0.6), foco: [BX, 1.5, MZ], fx, over: junta(noite(0.55), vinheta(1)) });
}

// 10 — você se vira: a porta abre sozinha, rangendo, e não tem ninguém
export function porta(c) {
  const { f } = c, ab = c.em("abrindo", c.a + 50), ni = c.em("ninguém", c.b - 30), fx = [];
  abrePorta(1.35 * sm(pr(f, ab, ni + 10)));
  const vira = sm(pr(f, c.a, c.a + 25));
  pessoa(fx, PIJAMA, BX - 0.45, RZ + 0.6, vira < 0.5 ? { vista: "costas" } : { expr: "medo", piscar: false, olhar: [0, 0], bracos: { e: "rosto", d: "rosto" } });
  pessoa(fx, PIJAMA, BX - 0.32, BZ - 0.32, { expr: "grito", bracos: { e: "vidro", d: "frente" } });
  const A = { pos: [BX - 0.45, 1.7, BZ + 0.3], look: [BX + 0.75, 1.35, BZ + 4.5], fov: 56 }, B = { pos: [BX - 0.3, 1.6, BZ + 0.3], look: [BX + 1.2, 1.1, BZ + 4.5], fov: 40 };
  const cam = f < ab ? A : movel(A, B, sm(pr(f, ab, ni)));
  return quadro({ interior: true, luz: "day", dim: 0.55, cam: kick(cam, f, ni, 0.7), foco: [BX - 0.45, 1.4, RZ + 0.6], fx, over: junta(noite(0.5), vinheta(1.2)) });
}

// 11 — olha de novo: o reflexo parou de bater, sorri e acena tchau
export function tchau(c) {
  const { f } = c, so = c.em("sorrindo", c.a + 60), tc = c.em("tchau", c.b - 20), fx = [];
  abrePorta(1.35);
  pessoa(fx, PIJAMA, BX, RZ, { vista: "costas" });
  pessoa(fx, PIJAMA, BX, BZ - 0.45, f < so ? { expr: "neutro", piscar: pisca(f) } : { expr: "mal", piscar: false, bracos: f >= tc - 10 ? { d: "tchau" } : {}, aceno: f * 0.35 });
  const cam = f < so ? OMBRO : punch({ pos: [BX + 0.6, 1.62, BZ + 0.4], look: [BX - 0.02, 1.52, MZ], fov: 32 }, f, so, 0.14);
  return quadro({ interior: true, luz: "day", dim: 0.65, cam: kick(cam, f, tc, 0.6), foco: [BX, 1.5, MZ], fx, over: junta(noite(0.6), vinheta(1.1)) });
}

// 12 — virada: quem tá preso do lado de dentro do vidro é você (câmera passa pro lado do espelho)
export function preso(c) {
  const { f } = c, ag = c.em("Agora", c.a + 70), vo = c.em("você", c.b - 20), fx = [];
  abrePorta(1.35);
  if (f < ag) {
    pessoa(fx, PIJAMA, BX, RZ, { vista: "costas" });
    pessoa(fx, PIJAMA, BX, BZ - 0.45, { expr: "mal", bracos: { d: "tchau" }, aceno: f * 0.35 });
    const cam = movel({ pos: [BX + 0.6, 1.62, BZ + 0.4], look: [BX - 0.02, 1.52, MZ], fov: 32 }, { pos: [BX + 0.1, 1.58, BZ + 0.12], look: [BX, 1.55, MZ], fov: 50 }, eo(pr(f, ag - 20, ag)));
    return quadro({ interior: true, luz: "day", dim: 0.8, cam, foco: [BX, 1.5, MZ], fx, over: junta(noite(0.45), vinheta(1.1)), flash: f >= ag - 3 ? 0.4 : 0 });
  }
  // do lado de dentro: você (de costas) batendo no vidro; lá fora ele sorri e acena
  const bat = Math.max(0, Math.sin(f * 0.45));
  pessoa(fx, PIJAMA, BX - 0.3, BZ - 0.32, { vista: "costas", bracos: { e: "vidro", d: "vidro" }, agacha: bat * 0.04 });
  pessoa(fx, PIJAMA, BX + 0.5, RZ + 0.2, { expr: "mal", bracos: { d: "tchau" }, aceno: f * 0.35, piscar: pisca(f) });
  const cam = punch({ pos: [BX - 0.75, 1.8, BZ - 2.6], look: [BX + 0.1, 1.5, RZ + 0.5], fov: 40 }, f, vo, 0.18);
  return quadro({ interior: true, luz: "day", dim: 0.7, cam: shake(cam, f, bat * 0.5), foco: [BX, 1.5, RZ], fx, over: junta(noite(0.55), vinheta(1.3)) });
}

// 13 — fim em loop: lá fora alguém escova os dentes, um segundo antes de você (o reflexo agora atrasado)
export function fim(c) {
  const { f } = c, an = c.em("antes", c.b - 20), fx = [];
  abrePorta(0);
  const P = (t) => ({ expr: "sono", piscar: pisca(t), bracos: { d: [0.38, -2.78 + Math.sin(t * 0.9) * 0.1] }, escova: 1 });
  banheiro(fx, PIJAMA, P, f, -UM, { reflexo: (t) => ({ expr: "medo", olhar: [0.5, 0], piscar: false }) });
  const cam = movel(OMBRO, { pos: [BX + 0.6, 1.62, BZ + 0.4], look: [BX - 0.02, 1.52, MZ], fov: 32 }, sm(pr(f, c.a + 20, c.b)));
  return quadro({ interior: true, luz: "day", cam: kick(cam, f, an, 0.6), foco: [BX, 1.5, MZ], fx, over: vinheta(0.9) });
}
