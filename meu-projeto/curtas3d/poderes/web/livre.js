// Ajudantes para cenas próprias de cada vídeo (videos/<slug>/cenas.js). Cada cena recebe
// c = { f, a, b, t, p, W, pal(palavra), em(palavra, padrão), H, K } e devolve o estado do Motor.
export * from "./fx.js";
export { ELENCO, TYK, KAIRO, MAE, PAI, VO, PROF, PROFA, VILAO, CLONE, POVO, MED, DEUS } from "./elenco.js";
export { LUGAR, CASA, PORTA, QUINTAL, ESCOLA, CAMPO, AUDITORIO, SHOPPING, LAB, PARQUE, QUADRA, FERRO, MIRANTE, MUNDO_ALVO, BAR, BAR_BOLAS, COZ, SALA, RUA2, BAN, PAT, BAN_PORTA, GEL, GEL_LUZ, MQ, MR, MZ, MUT, RP, RF, RA, RQ, XR, XF, XA, XD, XT, EXP } from "./mundo.js";
import { blink, viagem, sm, pr, lerp } from "./fx.js";
let semente = 1;
/** ator: o = personagem, opts do toon (expr, pose, mode...), ex = { y, scale, seed, roll, noBlob } */
export const ator = (o, x, z, opts = {}, ex = {}) => { const seed = ex.seed ?? semente++ % 40; return { o, x, y: ex.y ?? 0, z, seed, opts: { mode: "stand", look: 0, expr: "neutral", ...opts }, ...ex }; };
/** piscar automático */
export const pis = (f, s) => blink(f, s);
/** anda de A para B no intervalo [a,b] (quadros); devolve [x, z, andando] */
export const anda = (f, a, b, A, B) => { const k = sm(pr(f, a, b)); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k), k > 0 && k < 1]; };
/** câmera que desliza de A para B durante o plano */
export const desliza = (c, A, B, k) => viagem(A, B, sm(k ?? c.t));
/** monta o estado do Motor com padrões */
export const quadro = ({ luz = "day", interior, cam, foco, dof, gente = [], fx = [], pts = [], ...resto }) => ({ light: luz, interior, cam, dof: dof || (foco ? { cInf: 6, focus: foco } : { cInf: 0 }), people: gente, fx, points: pts, ...resto });
/** dessatura a imagem inteira (mundo pausado) */
export const pausado = (k, extra) => (g, f) => { if (k > 0) { g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = `rgba(128,128,128,${0.75 * k})`; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = "source-over"; g.fillStyle = `rgba(120,170,255,${0.12 * k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); } if (extra) extra(g, f); };
/** junta várias camadas de sobreposição */
export const camadas = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
