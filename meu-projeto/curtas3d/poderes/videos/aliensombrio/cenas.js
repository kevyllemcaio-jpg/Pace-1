// "Mutatrix" (parte 1) — cenários próprios: MQ (quintal), MR (avenida da escola), MZ (Zona Zero).
// Personagens originais: LEO (pessoa.js), Colossauro (alien 'magmo'), Vazio (alien 'preso'), robôs azuis e caçador (mutatrix.js).
// Edição no ritmo do canal: corte de câmera a cada ~0,75 s, push-in contínuo, kick/flash nas palavras fortes.
import { quadro, sm, pr, eo, lerp, kick, shake, explosao, fumaca, MQ, MR, MZ, MUT } from "../../web/livre.js";
import { pessoa, LEO, COLEGA } from "../../web/pessoa.js";
import { alien, relogio } from "../../web/alien.js";
import { robo, cacador, nave, carroSome, mutatrix, brilhoFx, misterio } from "../../web/mutatrix.js";

const [QX, , QZ] = MQ, [RX, , RZ] = MR, [ZX, , ZZ] = MZ, PASSO = 22;
const pisca = (f, s = 0) => (f + s * 37) % 97 < 4;
const junta = (...fs) => (g, f) => fs.forEach((x) => x && x(g, f));
const noite = (k = 0.7) => (g) => { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(55,70,150,${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const tinta = (cor, k) => (g) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = `rgba(${cor},${k})`; g.fillRect(0, 0, 1080, 1920); g.restore(); };
const vinheta = (k = 0.7) => (g) => { const gr = g.createRadialGradient(540, 900, 480, 540, 960, 1250); gr.addColorStop(0, "rgba(8,6,20,0)"); gr.addColorStop(1, `rgba(8,6,20,${k})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
const linhas = (k, cor = "255,255,255") => (g, f) => { if (k <= 0) return; g.save(); g.strokeStyle = `rgba(${cor},${0.45 * k})`; for (let i = 0; i < 46; i++) { const a = i * 2.39 + Math.floor(f / 2) * 0.13, r0 = 430 + ((i * 53) % 200); g.lineWidth = 2 + (i % 4) * 2; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * 1500, 900 + Math.sin(a) * 1500); g.stroke(); } g.restore(); };
const flashEm = (f, at, n = 4) => (at != null && f >= at && f < at + n ? [0.85, 0.55, 0.3, 0.12][Math.floor(f - at)] ?? 0 : 0);
// corte rápido entre câmeras + push-in dentro de cada corte + kick na troca
function cortes(c, cams, passo = PASSO, a = c.a) { const i = Math.max(0, Math.floor((c.f - a) / passo)), k = ((c.f - a) % passo) / passo, cm = cams[i % cams.length]; const cam = { ...cm, fov: cm.fov * (1 - 0.07 * k) }; return kick(cam, c.f, a + i * passo, 0.5); }
const punch = (cam, f, at, a = 0.18) => (at == null || f < at ? cam : { ...cam, fov: cam.fov * (1 - a * eo(pr(f, at, at + 5))) });
const C = (pos, look, fov = 40) => ({ pos, look, fov });
// pulso direito (lado direito da tela) para cada pose: deslocamento [x, y] a partir do pé da pessoa (cartão 1 m × 2 m)
const PULSO = { alto: [0.316, 1.77], baixo: [0.223, 0.854], cintura: [0.139, 0.97] };
function leo(fx, x, z, op, pose = "baixo", luz = 1, relogioOn = true) { pessoa(fx, LEO, x, z, { ...op, bracos: { e: op.be || "baixo", d: pose } }); if (relogioOn) { const [dx, dy] = PULSO[pose]; mutatrix(fx, x + dx, dy, z + 0.03, 0.13, luz); brilhoFx(fx, x + dx, dy, z + 0.04, 0.32, luz > 0.5 ? "57,255,106" : "255,40,40", 0.6); } }
const colo = (fx, x, z, sc, op = {}) => alien(fx, "magmo", x, z, op, { scale: sc });
const vazio = (fx, x, z, sc, op = {}) => alien(fx, "preso", x, z, op, { scale: sc });
const ceuRasgo = (k) => (g, f) => { if (k <= 0) return; g.save(); g.translate(540, 300); g.rotate(-0.28); const L = 560 * eo(k); const gr = g.createRadialGradient(0, 0, 10, 0, 0, L + 200); gr.addColorStop(0, "rgba(140,210,255,.85)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "screen"; g.fillStyle = gr; g.fillRect(-L - 220, -L - 220, (L + 220) * 2, (L + 220) * 2); g.globalCompositeOperation = "source-over"; g.fillStyle = "#e0fbfc"; g.beginPath(); g.moveTo(-L, 0); for (let i = 0; i <= 12; i++) g.lineTo(-L + i * L / 6, (i % 2 ? -1 : 1) * (20 + 50 * Math.sin(i / 12 * Math.PI)) * k + Math.sin(f * 0.3 + i) * 4); for (let i = 12; i >= 0; i--) g.lineTo(-L + i * L / 6, (i % 2 ? 1 : -1) * 14 * Math.sin(i / 12 * Math.PI)); g.closePath(); g.fill(); g.restore(); };
const gota = (g, x, y, l) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + l); g.stroke(); };
const chuva = (parada, k = 1) => (g, f) => { g.save(); g.strokeStyle = `rgba(200,225,255,${0.7 * k})`; g.lineWidth = 3; for (let i = 0; i < 170; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 37.3) * 24634.6, x = (a - Math.floor(a)) * 1080; let y = (b - Math.floor(b)) * 1920; if (parada == null || f < parada) y = (y + f * 55) % 1920; else y = (y + parada * 55) % 1920; gota(g, x, y, parada != null && f >= parada ? 14 : 46); } g.restore(); };

// 1 — quintal: você andando, olha pro chão, relógio piscando verde; pega; gruda; "você ganhou o Mutatrix"
export function acha(c) {
  const { f } = c, ol = c.em("olhasse", c.a + 90), vi = c.em("visse", c.a + 120), pe = c.em("pega", c.b - 120), gr = c.em("gruda", c.b - 90), mu = c.em("Mutatrix", c.b - 20), fx = [];
  const anda = f < ol; const x = QX + (anda ? lerp(-3, 0, sm(pr(f, c.a, ol))) : 0), z = QZ + 1;
  const agacha = f >= pe - 6 && f < gr + 10 ? 0.5 * eo(pr(f, pe - 6, pe + 4)) * (1 - sm(pr(f, gr, gr + 10))) : 0;
  const temRel = f >= gr;
  pessoa(fx, LEO, x, z, { expr: f >= gr ? "susto" : f >= vi ? "foco" : "neutro", passo: anda ? 1 : 0, fase: f * 0.25, balanco: anda ? 1 : 0, olhar: f >= ol ? [0.3, 1] : [0, 0], agacha, piscar: pisca(f), bracos: { d: temRel ? "alto" : "baixo" } });
  const pis = 0.5 + 0.5 * Math.sin(f * 0.5);
  if (!temRel) { mutatrix(fx, QX + 0.55, 0.06, z + 0.5, 0.26); brilhoFx(fx, QX + 0.55, 0.1, z + 0.52, 0.4 + pis * 0.2, "57,255,106", 0.3 + pis * 0.25); }
  else { const [dx, dy] = PULSO.alto; mutatrix(fx, x + dx, dy, z + 0.03, 0.13); brilhoFx(fx, x + dx, dy, z + 0.04, 0.35 + pis * 0.15, "57,255,106", 0.7); }
  const cams = f < ol ? [C([QX + 1.5, 1.6, QZ + 6.5], [QX - 0.5, 1.0, QZ], 46), C([QX - 2.6, 1.2, QZ + 3.2], [QX - 1.5, 1.1, QZ + 0.6], 40)]
    : f < gr ? [C([QX + 0.9, 0.35, QZ + 2.4], [QX + 0.5, 0.1, QZ + 1.4], 34), C([QX + 0.2, 1.55, QZ + 2.6], [QX + 0.0, 1.45, QZ + 1], 30), C([QX + 1.8, 1.4, QZ + 4.2], [QX + 0.2, 0.7, QZ + 1], 42)]
    : [C([QX + 0.6, 1.75, QZ + 2.0], [QX + 0.3, 1.72, QZ + 1], 28), C([QX + 0.3, 1.5, QZ + 3.2], [QX, 1.3, QZ + 1], 38)];
  const cam = punch(cortes(c, cams, PASSO, f < ol ? c.a : f < gr ? ol : gr), f, mu, 0.2);
  return quadro({ luz: "golden", cam: shake(cam, f, f >= gr && f < gr + 10 ? 0.8 : 0), foco: [x, 1, z], fx, flash: flashEm(f, gr) || flashEm(f, mu, 3) * 0.6, over: junta(linhas(f >= mu ? 0.8 : 0, "160,255,180"), vinheta(0.5)) });
}
// 2 — aperta o botão: explode em músculo e escama, o Colossauro
export function gira(c) {
  const { f } = c, ap = c.em("aperta", c.a + 12), ex = c.em("explode", c.a + 40), co = c.em("Colossauro", c.b - 25), fx = [];
  const x = QX, z = QZ + 1, k = eo(pr(f, ex, ex + 10));
  if (f < ex) leo(fx, x, z, { expr: f >= ap ? "grito" : "foco", piscar: false }, "alto", 1);
  else { colo(fx, x, z, 0.4 + 0.6 * k, { boca: f >= co ? 1 : 0.6, f }); fumaca(fx, x - 1, 0.4, z + 0.6, pr(f, ex, ex + 40), 2.2); fumaca(fx, x + 1.1, 0.4, z + 0.5, pr(f, ex + 4, ex + 44), 2); }
  explosao(fx, x, 1.4, z + 0.3, pr(f, ex - 2, ex + 14), 4.5, "#39ff6a");
  brilhoFx(fx, x, 1.4, z + 0.4, 3.2 * (1 - pr(f, ex, ex + 30)) * (f >= ap - 4 ? 1 : 0), "57,255,106", 0.7);
  const cams = f < ex ? [C([QX + 0.5, 1.5, QZ + 4], [QX + 0.2, 1.4, QZ + 1], 40), C([QX + 0.7, 1.7, QZ + 2.8], [QX + 0.2, 1.6, QZ + 1], 34)]
    : [C([QX + 0.6, 0.6, QZ + 7], [QX, 1.8, QZ + 1], 50), C([QX + 0.2, 2.6, QZ + 3.6], [QX, 2.6, QZ + 1], 34), C([QX - 2.5, 1.0, QZ + 5.5], [QX, 2.0, QZ + 1], 46)];
  const cam = punch(cortes(c, cams, PASSO, f < ex ? c.a : ex), f, co, 0.16);
  return quadro({ luz: "golden", cam: shake(cam, f, f >= ex && f < ex + 18 ? 1.4 : 0), foco: [x, 1.5, z], fx, flash: flashEm(f, ex), over: junta(linhas(f >= ex && f < ex + 30 ? 1 : 0, "160,255,180"), tinta("57,255,106", 0.25 * (1 - pr(f, ex, ex + 30)) * (f >= ex ? 1 : 0)), vinheta(0.5)) });
}
// 3 — ônibus sem freio na ladeira da escola: o Colossauro para com as mãos
export function onibus(c) {
  const { f } = c, fr = c.em("freio", c.a + 30), en = c.em("frente", c.a + 70), ma = c.em("mãos", c.b - 30), fx = [];
  const zc = RZ + 6, bus = MUT.onibus, parado = zc - 5.0;
  const zb = f < ma ? lerp(RZ - 40, parado, eo(pr(f, c.a, ma))) : parado - Math.sin(f * 0.9) * 0.05 * (1 - pr(f, ma, ma + 20));
  if (bus) { bus.position.set(RX + 2.0, 0, zb); bus.rotation.set(0, 0, 0); }
  if (f >= en - 10) colo(fx, RX + 2.0, zc, 1.75, { boca: 1, f, bracos: 1 });
  fumaca(fx, RX + 2, 0.4, zc - 0.4, pr(f, ma, ma + 34), 2.8);
  explosao(fx, RX + 2, 1.8, zc - 0.3, pr(f, ma - 1, ma + 10), 3.2, "#ffd23f");
  for (let i = 0; i < 4; i++) pessoa(fx, COLEGA(i), RX - 8.4 + i * 0.6, zc - 2 + i * 0.7, { expr: f >= ma ? "feliz" : "susto", bracos: { e: f >= ma ? "alto" : "cabeca", d: f >= ma ? "alto" : "cabeca" }, piscar: pisca(f, i) }, { scale: 0.85 });
  const cams = f < en ? [C([RX - 3, 1.7, zc + 4], [RX + 2, 1.6, zb], 44), C([RX + 7.5, 1.0, zb + 10], [RX + 2, 1.5, zb], 40)]
    : [C([RX + 9, 2.6, zc - 13], [RX + 2, 2.6, zc - 1], 46), C([RX + 7, 2.4, zc - 8], [RX + 2, 3.6, zc], 44), C([RX - 6, 1.6, zc - 11], [RX + 2, 2.4, zc - 1], 48)];
  const cam = punch(cortes(c, cams, PASSO, f < en ? c.a : en), f, ma, 0.2);
  return quadro({ luz: "day", cam: shake(cam, f, f >= ma && f < ma + 16 ? 1.6 : f < ma && f > fr ? 0.3 : 0), foco: [RX + 2, 1.5, zc], fx, flash: flashEm(f, ma), over: junta(linhas(f > fr && f < ma ? 0.7 : 0), vinheta(0.45)) });
}
// 4 — ele cresce até o tamanho de um prédio; a cidade filma
export function cresce(c) {
  const { f } = c, ci = c.em("cresce", c.a + 10), de = c.em("Dez", c.a + 40), pr2 = c.em("prédio", c.a + 80), fi = c.em("filma", c.b - 60), fx = [];
  const zc = RZ + 6, sc = f < ci ? 1 : f < de ? lerp(1, 1.7, eo(pr(f, ci, ci + 10))) : f < pr2 ? lerp(1.7, 3.3, eo(pr(f, de, de + 10))) : lerp(3.3, 9, eo(pr(f, pr2, pr2 + 14)));
  if (MUT.onibus) MUT.onibus.position.set(RX - 3.5, 0, zc - 9);
  colo(fx, RX + 1.5, zc - 2, sc, { boca: 1, f });
  for (let i = 0; i < 6; i++) { const x = RX - 6 + i * 2.2, z = zc + 9 + (i % 2) * 1.2; pessoa(fx, COLEGA(i), x, z, { vista: "costas", bracos: { e: "baixo", d: "rosto" } }, { scale: 0.95 }); brilhoFx(fx, x - 0.08, 1.75, z - 0.05, 0.35, "230,245,255", f >= fi ? 0.9 : 0.4); }
  const cams = [C([RX - 1, 1.6, zc + 14], [RX + 1.5, 1.5 + sc * 1.2, zc - 2], 52), C([RX + 4, 0.4, zc + 6], [RX + 1.5, sc * 2.4, zc - 2], 56), C([RX + 1.5, sc * 2.6, zc + 4 + sc], [RX + 1.5, sc * 2.6, zc - 2], 40)];
  const cam = cortes(c, cams);
  const hit = [ci, de, pr2].find((t) => f >= t && f < t + 10);
  return quadro({ luz: "golden", cam: shake(cam, f, hit != null ? 1.4 : 0), foco: [RX, sc * 1.5, zc - 2], fx, flash: hit != null ? flashEm(f, hit, 3) * 0.6 : 0, over: junta(vinheta(0.45)) });
}
// 5 — o Vazio: para a chuva no ar e apaga um carro com um olhar (noite)
export function vazio_(c) {
  const { f } = c, gi = c.em("gira", c.a + 6), va = c.em("Vazio", c.a + 60), pa = c.em("para", c.a + 90), ap = c.em("apaga", c.b - 40), fx = [];
  const zc = RZ + 10;
  if (f < gi + 8) leo(fx, RX, zc, { expr: "foco" }, "alto"); else vazio(fx, RX, zc, 1, { f });
  brilhoFx(fx, RX, 1.4, zc + 0.4, 3.5 * (1 - pr(f, gi + 4, gi + 20)) * (f >= gi + 4 ? 1 : 0), "190,200,255", 0.3);
  carroSome(fx, RX + 3.6, zc - 3, f < ap ? 1 : 1 - pr(f, ap + 6, ap + 26));
  if (f >= ap) brilhoFx(fx, RX + 3.6, 0.8, zc - 2.9, 3.5 * (1 - pr(f, ap + 20, ap + 40)), "190,200,255", 0.8);
  const cams = [C([RX + 0.4, 1.5, zc + 5], [RX, 1.5, zc], 40), C([RX - 2.6, 0.9, zc + 3.4], [RX + 1, 1.6, zc - 1], 44), C([RX + 0.2, 2.0, zc + 2.2], [RX, 2.1, zc], 30), C([RX - 1.5, 1.4, zc + 6], [RX + 3, 1, zc - 3], 42)];
  const cam = punch(cortes(c, cams), f, ap, 0.15);
  return quadro({ luz: "day", cam: shake(cam, f, f >= gi + 4 && f < gi + 14 ? 1 : 0), foco: [RX, 1.4, zc], fx, flash: flashEm(f, gi + 4) * 0.8, over: junta(noite(0.72), chuva(pa), vinheta(0.6)) });
}
// 6 — o relógio foi roubado; o dono quer de volta (espaço, 2D por cima)
export function roubado(c) {
  const { f } = c, ro = c.em("roubado", c.a + 50), dn = c.em("dono", c.b - 40);
  const over = (g) => {
    g.fillStyle = "#03001c"; g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 260; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 37.3) * 24634.6, x = ((a - Math.floor(a)) * 1080 - f * (1 + i % 3)) % 1080; g.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) / 7})`; g.fillRect(x < 0 ? x + 1080 : x, (b - Math.floor(b)) * 1920, 2 + (i % 3), 2 + (i % 3)); }
    const pg = g.createRadialGradient(540, 2400, 100, 540, 2400, 1100); pg.addColorStop(0, "#1d4ed8"); pg.addColorStop(0.7, "#0d3b66"); pg.addColorStop(1, "rgba(13,59,102,0)"); g.fillStyle = pg; g.fillRect(0, 1100, 1080, 820);
    const rx = lerp(1250, 360, sm(pr(f, c.a, c.b))), ry = 1050 + Math.sin(f * 0.1) * 30;
    g.save(); g.strokeStyle = "rgba(150,255,170,.5)"; for (let i = 0; i < 14; i++) { g.lineWidth = 3 + i % 3 * 3; g.beginPath(); g.moveTo(rx + 80, ry - 60 + i * 9); g.lineTo(rx + 600, ry - 60 + i * 9); g.stroke(); } g.restore();
    const gw = g.createRadialGradient(rx, ry, 5, rx, ry, 320); gw.addColorStop(0, "rgba(57,255,106,.9)"); gw.addColorStop(1, "rgba(57,255,106,0)"); g.fillStyle = gw; g.fillRect(rx - 320, ry - 320, 640, 640);
    relogio(g, rx, ry, 110, { luz: 1, pixel: 12 });
    const nx = lerp(1500, 760, sm(pr(f, ro, c.b))), ny = 460;
    if (f >= ro - 10) { g.save(); g.translate(nx, ny); g.fillStyle = "#1e1b2e"; g.strokeStyle = "#140c14"; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 0, 300, 70, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#312e4f"; g.beginPath(); g.ellipse(0, -20, 130, 70, 0, Math.PI, 0); g.fill(); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = (i + Math.floor(f / 6)) % 3 ? "#67e8f9" : "#fff"; g.beginPath(); g.arc(-240 + i * 60, 18, 10, 0, 7); g.fill(); } g.restore(); }
    if (f >= dn) { const gr2 = g.createRadialGradient(nx, ny + 30, 5, nx, ny + 30, 180); gr2.addColorStop(0, "rgba(255,40,40,.9)"); gr2.addColorStop(1, "rgba(255,40,40,0)"); g.fillStyle = gr2; g.fillRect(nx - 180, ny - 150, 360, 360); g.fillStyle = "#ff2a2a"; g.beginPath(); g.moveTo(nx - 50, ny + 30); g.lineTo(nx, ny + 48); g.lineTo(nx + 50, ny + 30); g.lineTo(nx + 44, ny + 42); g.lineTo(nx, ny + 62); g.lineTo(nx - 44, ny + 42); g.closePath(); g.fill(); }
    vinheta(0.6)(g);
  };
  const cam = C([ZX, 2, ZZ + 4], [ZX, 2, ZZ], 40);
  return quadro({ luz: "day", cam: shake(cam, f, f >= ro && f < ro + 10 ? 1 : 0), fx: [], flash: flashEm(f, ro, 3) * 0.5, over: (g) => { g.save(); const sh = f >= ro && f < ro + 10 ? Math.sin(f * 3) * 14 : 0; g.translate(sh, 0); over(g); g.restore(); } });
}
// 7 — o céu rasga, desce a nave e cai um exército de robôs azuis
export function invasao(c) {
  const { f } = c, ra = c.em("rasga", c.a + 30), na = c.em("nave", c.a + 60), ro = c.em("robôs", c.b - 30), fx = [];
  const zc = RZ + 4;
  nave(fx, RX, lerp(48, 19, eo(pr(f, na, na + 40))), zc - 30, 30, f);
  if (f >= ro - 14) for (let i = 0; i < 18; i++) { const t0 = ro - 14 + (i % 6) * 4, k = eo(pr(f, t0, t0 + 26)), x = RX - 6 + (i * 2.3) % 12, z = zc - 4 - Math.floor(i / 3) * 3.2; robo(fx, x, z, { k: f * 0.1 + i }, { y: lerp(30, 0, k) }); if (k >= 1 && f < t0 + 34) fumaca(fx, x, 0.3, z + 0.3, pr(f, t0 + 26, t0 + 46), 1.4); }
  leo(fx, RX + 1.2, zc + 4, { expr: "medo", olhar: [0, -1], vista: "costas" }, "baixo", 1, false);
  const cams = [C([RX + 2.5, 1.2, zc + 9], [RX, 11, zc - 20], 60), C([RX - 4, 0.8, zc + 4], [RX, 6, zc - 8], 54), C([RX + 1.6, 1.6, zc + 6.5], [RX + 0.5, 3, zc - 4], 46)];
  const cam = cortes(c, cams);
  return quadro({ luz: "day", cam: shake(cam, f, f >= ra && f < ra + 14 ? 1.2 : f >= ro ? 0.4 : 0), foco: [RX, 3, zc - 4], fx, flash: flashEm(f, ra), over: junta(noite(0.7), ceuRasgo(pr(f, ra - 4, ra + 20)), vinheta(0.6)) });
}
// 8 — o caçador: armadura preta, viseira vermelha — "me dá o relógio, humano"
export function cacador_(c) {
  const { f } = c, ca = c.em("caçador", c.a + 20), tr = c.em("tremer", c.a + 80), me = c.em("relógio", c.b - 40) - 10, fx = [];
  const zc = RZ + 4, zh = lerp(zc - 9, zc - 3, sm(pr(f, ca, me)));
  cacador(fx, RX, zh, { fala: f >= me && Math.floor(f / 4) % 2 === 0 });
  for (let i = 0; i < 8; i++) robo(fx, RX + (i < 4 ? -1 : 1) * (2.2 + (i % 4) * 1.4), zh - 1.5 - (i % 4) * 1.6, { k: f * 0.1 + i });
  leo(fx, RX + 0.9, zc + 3.2, { expr: "medo", vista: "costas" }, "baixo", 1, false);
  const cams = [C([RX + 0.5, 0.5, zh + 6], [RX, 1.9, zh], 46), C([RX + 0.1, 2.25, zh + 2.6], [RX, 2.3, zh], 34), C([RX + 2.6, 1.7, zh + 8.5], [RX, 1.8, zh], 44)];
  const cam = punch(cortes(c, cams), f, me, 0.14);
  return quadro({ luz: "day", cam: shake(cam, f, f >= tr && f < tr + 20 ? 1.2 : f >= me ? 0.5 : 0), foco: [RX, 2.5, zh], fx, flash: flashEm(f, ca, 3) * 0.5, over: junta(noite(0.74), tinta("255,30,30", f >= me ? 0.08 : 0), vinheta(0.7)) });
}
// 9 — "vem pegar." O Mutatrix abre a Zona Zero
export function zona(c) {
  const { f } = c, pe = c.em("pegar", c.a + 20), zo = c.em("Zona", c.a + 60), es = c.em("escuro", c.a + 90), fx = [];
  const dentro = f >= zo;
  const X = dentro ? ZX : RX + 0.9, Z = dentro ? ZZ + 4 : RZ + 7.2;
  leo(fx, X, Z, { expr: f >= pe ? "foco" : "medo", piscar: false }, f >= pe - 6 ? "alto" : "baixo", 1);
  if (f >= pe - 6) brilhoFx(fx, X + 0.32, 1.77, Z + 0.06, 0.8 + Math.sin(f * 0.6) * 0.2, "57,255,106", 0.8);
  if (dentro) for (let i = 0; i < 6; i++) robo(fx, ZX - 7 + i * 2.8, ZZ - 6 - (i % 2) * 2, { k: f * 0.1 + i, susto: true });
  const cams = dentro ? [C([ZX + 2, 0.6, Z + 6], [ZX, 2.4, Z - 2], 56), C([ZX + 0.5, 1.6, Z + 2.6], [ZX + 0.2, 1.6, Z], 34), C([ZX - 4, 3.5, Z + 7], [ZX, 1.2, Z - 3], 50)]
    : f < pe ? [C([X + 0.5, 1.6, Z + 2.8], [X + 0.1, 1.45, Z], 34), C([X - 1.2, 1.4, Z + 3.4], [X, 1.3, Z], 38)] : [C([X + 0.4, 1.8, Z + 1.9], [X + 0.3, 1.75, Z], 30), C([X + 0.5, 1.6, Z + 3], [X + 0.1, 1.5, Z], 36)];
  const cam = punch(cortes(c, cams, PASSO, dentro ? zo : f < pe ? c.a : pe), f, pe, 0.16);
  return quadro({ luz: "day", interior: dentro, cam: shake(cam, f, f >= zo && f < zo + 14 ? 1.3 : 0), foco: [X, 1.5, Z], fx, flash: flashEm(f, zo), over: junta(dentro ? null : noite(0.74), linhas(f >= pe ? 0.8 : 0, "160,255,180"), vinheta(0.6)) });
}
// 10 — o Colossauro cresce até as nuvens e esmaga dez robôs com um pisão; o rabo varre uma fileira
export function luta1(c) {
  const { f } = c, nu = c.em("nuvens", c.a + 30), es = c.em("esmaga", c.a + 55), va = c.em("varre", c.b - 30), fx = [];
  const sc = lerp(1, 7, eo(pr(f, c.a, nu + 10)));
  colo(fx, ZX, ZZ - 2, sc, { boca: 1, f });
  for (let i = 0; i < 10; i++) { const x = ZX - 9 + i * 2, z = ZZ + 1.5 + (i % 2) * 1.2, t = i < 6 ? es : va + (i - 6) * 3; robo(fx, x, z, { k: f * 0.1 + i, esmaga: pr(f, t, t + 5), some: pr(f, t + 10, t + 24), susto: f >= es - 20 }); }
  explosao(fx, ZX - 4, 1, ZZ + 2, pr(f, es, es + 14), 6, "#ffd23f"); explosao(fx, ZX + 3, 1, ZZ + 2.2, pr(f, va, va + 14), 5, "#ff7b00");
  fumaca(fx, ZX, 0.6, ZZ + 2.5, pr(f, es, es + 40), 7);
  const cams = [C([ZX + 6, 1.0, ZZ + 16], [ZX, 6 + sc, ZZ - 2], 58), C([ZX - 8, 0.5, ZZ + 10], [ZX - 2, 3, ZZ], 56), C([ZX + 1, sc * 2.6, ZZ + 6 + sc * 1.2], [ZX, sc * 2.6, ZZ - 2], 42)];
  const cam = punch(cortes(c, cams), f, es, 0.2);
  const hit = f >= es && f < es + 16 ? 1.8 : f >= va && f < va + 12 ? 1.4 : 0;
  return quadro({ luz: "day", interior: true, cam: shake(cam, f, hit), foco: [ZX, 3, ZZ], fx, flash: flashEm(f, es) || flashEm(f, va, 3) * 0.6, over: junta(linhas(hit ? 0.9 : 0, "255,220,120"), vinheta(0.55)) });
}
// 11 — troca pro Vazio: ele só olha, e metade do exército deixa de existir
export function luta2(c) {
  const { f } = c, tr = c.em("troca", c.a + 10), ol = c.em("olha", c.a + 50), ex = c.em("existir", c.b - 20), fx = [];
  vazio(fx, ZX, ZZ + 1, 1.25, { f });
  brilhoFx(fx, ZX, 1.8, ZZ + 1.4, 4 * (1 - pr(f, tr, tr + 16)) * (f >= tr ? 1 : 0), "190,200,255", 0.35);
  for (let i = 0; i < 12; i++) { const x = ZX - 8 + (i % 6) * 3.2, z = ZZ - 4 - Math.floor(i / 6) * 3, t = ol + 6 + (i % 6) * 3; robo(fx, x, z, { k: f * 0.1 + i, some: i % 2 ? 0 : pr(f, t, t + 26), susto: f >= ol }); }
  if (f >= ol) for (const d of [-1, 1]) brilhoFx(fx, ZX + d * 0.14, 2.66, ZZ + 1.06, 0.2 + 0.05 * Math.sin(f * 0.7), "235,240,255", 0.7);
  const cams = [C([ZX + 0.3, 2.5, ZZ + 4.2], [ZX, 2.45, ZZ + 1], 34), C([ZX + 3, 1.0, ZZ + 8], [ZX - 1, 1.6, ZZ - 4], 54), C([ZX - 1.4, 2.0, ZZ + 3.2], [ZX - 3, 1.2, ZZ - 4], 50)];
  const cam = punch(cortes(c, cams), f, ol, 0.2);
  return quadro({ luz: "day", interior: true, cam: shake(cam, f, f >= ol && f < ol + 10 ? 1 : 0), foco: [ZX, 2, ZZ], fx, flash: flashEm(f, ol, 3) * 0.7, over: junta(tinta("120,140,255", f >= ol ? 0.08 : 0), vinheta(0.6)) });
}
// 12 — o caçador avança; você gira o relógio... e o mostrador fica vermelho. Sem energia.
export function vermelho(c) {
  const { f } = c, av = c.em("avança", c.a + 10), gi = c.em("gira", c.a + 40), ve = c.em("vermelho", c.b - 40), en = c.em("energia", c.b - 12), fx = [];
  const luz = f >= ve ? 0 : 1, X = ZX, Z = ZZ + 4;
  cacador(fx, ZX + 0.4, lerp(ZZ - 10, ZZ - 2, sm(pr(f, av, c.b))), { fala: false });
  leo(fx, X, Z, { expr: f >= ve ? "medo" : "foco", olhar: f >= gi ? [0.6, 0.5] : [0, 0] }, f >= gi - 4 ? "cintura" : "baixo", luz);
  const pul = [X + PULSO.cintura[0], PULSO.cintura[1], Z];
  mutatrix(fx, pul[0], pul[1] + 0.02, pul[2] + 0.35, 0.34, luz); brilhoFx(fx, pul[0], pul[1], pul[2] + 0.36, 0.8, luz ? "57,255,106" : "255,40,40", f >= ve ? 0.45 + 0.35 * Math.sin(f * 0.8) : 0.6);
  const cams = f < gi ? [C([X + 1.6, 1.4, Z + 3.8], [X - 0.3, 1.6, Z - 3], 46), C([X + 0.2, 1.6, Z + 2.4], [X, 1.5, Z], 34)]
    : [C([pul[0] + 0.1, pul[1] + 0.3, pul[2] + 1.9], [pul[0], pul[1], pul[2] + 0.3], 32), C([X + 0.2, 1.62, Z + 1.6], [X, 1.55, Z], 28)];
  const cam = punch(cortes(c, cams, PASSO, f < gi ? c.a : gi), f, ve, 0.22);
  return quadro({ luz: "day", interior: true, cam: shake(cam, f, f >= ve && f < ve + 10 ? 1.2 : 0), foco: pul, fx, flash: flashEm(f, ve, 3) * 0.5, over: junta(tinta("255,30,30", f >= ve ? 0.14 : 0), vinheta(0.7)) });
}
// 13 — a Zona Zero quebra; você de joelhos no asfalto, o caçador olhando de cima
export function joelhos(c) {
  const { f } = c, qu = c.em("quebra", c.a + 10), me = c.em("menino", c.a + 50), ci = c.em("cima", c.b - 20), fx = [];
  const X = RX + 0.9, Z = RZ + 7.2;
  pessoa(fx, LEO, X, Z, { expr: "medo", agacha: 0.62, olhar: [0, -1], bracos: { e: "baixo", d: "baixo" }, piscar: pisca(f) });
  brilhoFx(fx, X + 0.22, 0.6, Z + 0.05, 0.5, "255,40,40", 0.6 + 0.4 * Math.sin(f * 0.8));
  cacador(fx, X - 0.4, Z - 2.2, { fala: false }, { h: 3.4 });
  for (let i = 0; i < 6; i++) robo(fx, X - 6 + i * 2.4, Z - 6 - (i % 2) * 2, { k: f * 0.1 + i });
  const cams = [C([X + 1.6, 0.25, Z + 2.6], [X - 0.4, 2.6, Z - 2.2], 50), C([X - 0.4, 3.6, Z - 1.5], [X, 0.6, Z], 44), C([X + 0.5, 1.0, Z + 1.8], [X, 0.95, Z], 32)];
  const cam = punch(cortes(c, cams), f, ci, 0.12);
  return quadro({ luz: "day", cam: shake(cam, f, f >= qu && f < qu + 12 ? 1.5 : 0), foco: [X, 0.9, Z], fx, flash: flashEm(f, qu), over: junta(noite(0.76), vinheta(0.7)) });
}
// 14 — ele estende a mão; o relógio pisca verde e mostra um alien que você nunca viu. Parte dois.
export function fim(c) {
  const { f } = c, es = c.em("estende", c.a + 10), pi = c.em("pisca", c.a + 40), al = c.em("alien", c.a + 80), pa = c.em("parte", c.b - 40), fx = [];
  const X = RX + 0.9, Z = RZ + 7.2, ver = f >= pi;
  pessoa(fx, LEO, X, Z, { expr: ver ? "susto" : "medo", agacha: 0.62, olhar: ver ? [0.5, 0.6] : [0, -1], bracos: { e: "baixo", d: "baixo" }, piscar: false });
  cacador(fx, X - 0.4, Z - 2.2, { fala: false }, { h: 3.4 });
  const pul = [X + 0.22, 0.62, Z];
  mutatrix(fx, pul[0], pul[1], pul[2] + 0.35, 0.3, ver ? 1 : 0); brilhoFx(fx, pul[0], pul[1], pul[2] + 0.36, ver ? 2.5 + Math.sin(f * 0.7) * 0.6 : 0.6, ver ? "57,255,106" : "255,40,40", 1);
  if (f >= al) { misterio(fx, X + 0.3, Z + 0.2, 2.2 * eo(pr(f, al, al + 10)) + 0.01); brilhoFx(fx, X + 0.3, 1.2, Z + 0.15, 4, "57,255,106", 0.5); }
  const cams = f < pi ? [C([X + 1.4, 0.6, Z + 2.4], [X - 0.3, 2.4, Z - 2], 48), C([pul[0] + 0.1, pul[1] + 0.2, pul[2] + 1.3], [pul[0], pul[1], pul[2] + 0.3], 30)]
    : f < al ? [C([pul[0] + 0.1, pul[1] + 0.2, pul[2] + 1.3], [pul[0], pul[1], pul[2] + 0.3], 28)] : [C([X + 0.3, 1.2, Z + 5], [X + 0.3, 1.3, Z], 42), C([X + 0.3, 1.5, Z + 3], [X + 0.3, 1.5, Z], 34)];
  const cam = punch(cortes(c, cams, PASSO, f < pi ? c.a : f < al ? pi : al), f, pa, 0.15);
  const over = (g, ff) => { noite(0.74)(g); linhas(ver ? 0.9 : 0, "160,255,180")(g, ff); vinheta(0.7)(g);
    if (ff >= pa) { const k = eo(pr(ff, pa, pa + 8)); g.save(); g.translate(540, 1500); g.scale(k, k); g.font = "900 120px Inter, sans-serif"; g.textAlign = "center"; g.lineWidth = 16; g.strokeStyle = "#000"; g.fillStyle = "#39ff6a"; g.strokeText("PARTE 2", 0, 0); g.fillText("PARTE 2", 0, 0); g.restore(); } };
  return quadro({ luz: "day", cam: shake(cam, f, f >= pi && f < pi + 10 ? 1 : 0), foco: pul, fx, flash: flashEm(f, pi) || flashEm(f, al, 3) * 0.6, over });
}
