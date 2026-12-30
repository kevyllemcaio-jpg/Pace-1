// GUERRA DE ANIMES — luta 2D estilo anime (personagens originais). 30 fps, 1080x1920, sem texto.
const W = 1080, H = 1920, FPS = 30;
const CV = document.getElementById('c'), X = CV.getContext('2d');
const INK = '#120a14';
const D2R = Math.PI / 180;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ez = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const eo = (t) => 1 - Math.pow(1 - cl(t), 3);
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// ---------------- lutadores
const CH = {
  kaito: { skin: '#f3c9a3', skinS: '#d9a27e', hair: '#e8202a', hairS: '#a8101a', hairStyle: 'spike', eye: '#ff8a1a', top: '#ff7a1a', topS: '#cc5a0a', belt: '#1d1d28', pants: '#ff7a1a', pantsS: '#c85e12', boots: '#22222a', arms: 'skin', aura: ['#ffd23f', '#ff7a1a', '#ff3b1a'] },
  ren: { skin: '#f6d6bd', skinS: '#dcb08f', hair: '#f2f2f8', hairS: '#b9bfd6', hairStyle: 'pony', eye: '#3fa9ff', top: '#1e2233', topS: '#121524', belt: '#3fa9ff', pants: '#1e2233', pantsS: '#121524', boots: '#121524', arms: 'top', scarf: '#3fa9ff', aura: ['#e8fbff', '#7fd8ff', '#1f8fff'] },
  mika: { skin: '#f8d8c2', skinS: '#e0b394', hair: '#8a3ccf', hairS: '#5c2196', hairStyle: 'long', eye: '#c45cff', top: '#f5f5fa', topS: '#c9c9d8', belt: '#c45cff', pants: '#3a1f5c', pantsS: '#26133e', boots: '#26133e', arms: 'top', sword: true, fem: true, aura: ['#ffe0f6', '#ff8fe0', '#d63aa8'] },
  draven: { skin: '#d9c4d4', skinS: '#b39aae', hair: '#1a0f22', hairS: '#0a050e', hairStyle: 'messy', eye: '#ff2040', top: '#2a2238', topS: '#17121f', belt: '#8b1e3f', pants: '#1a1424', pantsS: '#0e0a14', boots: '#0e0a14', arms: 'top', armor: true, cape: '#5a0f2e', scar: true, aura: ['#f0c8ff', '#a020ff', '#4a0a8a'] },
};
function tube(g, a, b, w, col, colS) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = w + 14; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
  if (colS) { g.strokeStyle = colS; g.lineWidth = w * 0.35; g.beginPath(); g.moveTo(a[0] + w * 0.25, a[1]); g.lineTo(b[0] + w * 0.25, b[1]); g.stroke(); }
}
function limb(base, len1, len2, a1, a2) { // ângulos em graus: 0 = pra baixo, + = pra frente (direita no espaço local)
  const r1 = a1 * D2R, k = [base[0] + Math.sin(r1) * len1, base[1] + Math.cos(r1) * len1];
  const r2 = (a1 + a2) * D2R, e = [k[0] + Math.sin(r2) * len2, k[1] + Math.cos(r2) * len2];
  return [k, e];
}
const POSES = {
  close: { lean: 2, armF: [18, -25], armB: [12, -20], legF: [10, -5], legB: [-10, 5], head: -4 },
  guarda: { lean: 6, armF: [70, -110], armB: [40, -120], legF: [25, -20], legB: [-25, 20], head: 0 },
  soco: { lean: 16, armF: [92, 0], armB: [20, -130], legF: [35, -15], legB: [-35, 15], head: 4 },
  soco2: { lean: 16, armF: [30, -120], armB: [92, 0], legF: [35, -15], legB: [-35, 15], head: 4 },
  corre: { lean: 35, armF: [-50, -60], armB: [-60, -50], legF: [60, -80], legB: [-50, 30], head: 10 },
  chute: { lean: -18, armF: [40, -80], armB: [-40, -60], legF: [100, 0], legB: [-10, 10], head: -6 },
  defesa: { lean: 4, armF: [115, -150], armB: [100, -140], legF: [25, -20], legB: [-25, 20], head: 8 },
  grito: { lean: -14, armF: [-25, -40], armB: [-35, -40], legF: [35, -10], legB: [-35, 10], head: -18 },
  carga: { lean: 12, armF: [90, -10], armB: [80, -5], legF: [45, -30], legB: [-45, 20], head: 0 },
  corte0: { lean: -6, armF: [190, -30], armB: [30, -90], legF: [40, -40], legB: [-40, 30], head: 0 },
  corte1: { lean: 24, armF: [60, 10], armB: [-20, -60], legF: [55, -60], legB: [-55, 30], head: 6 },
  caido: { lean: 0, armF: [80, 20], armB: [100, 10], legF: [10, 10], legB: [-10, 10], head: 0 },
  voando: { lean: -40, armF: [-20, -30], armB: [-30, -20], legF: [30, 40], legB: [10, 50], head: -20 },
  vitoria: { lean: -4, armF: [160, -20], armB: [15, -10], legF: [15, -5], legB: [-15, 5], head: -6 },
};
function mixPose(a, b, t) { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)] : lerp(a[k], b[k], t); return o; }
function cabelo(g, c, s, t) {
  g.fillStyle = c.hair; g.strokeStyle = INK; g.lineWidth = 10;
  const wv = Math.sin(t * 9) * 6;
  g.beginPath();
  if (c.hairStyle === 'spike') { const pts = [[-78, 10], [-110, -40], [-80, -60], [-120, -110], [-60, -100], [-70, -170], [-20, -120], [10, -190], [35, -120], [90, -160], [80, -95], [130, -80], [82, -40], [95, 5], [70, -30], [-60, -30]]; pts.forEach((p, i) => (i ? g.lineTo(p[0] + (i % 2 ? wv : 0), p[1]) : g.moveTo(p[0], p[1]))); }
  else if (c.hairStyle === 'pony') { const pts = [[-80, 20], [-95, -60], [-60, -105], [0, -118], [60, -105], [92, -60], [84, 10], [70, -30], [40, -55], [0, -45], [-40, -55], [-70, -30]]; pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }
  else if (c.hairStyle === 'long') { const pts = [[-85, 160 + wv], [-100, 0], [-90, -70], [-40, -112], [30, -112], [88, -70], [100, 0], [90, 160 - wv], [60, 60], [62, -20], [10, -55], [-40, -40], [-62, -10], [-60, 60]]; pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }
  else { const pts = [[-84, 20], [-115, -30], [-88, -55], [-110, -100], [-50, -95], [-30, -140], [10, -100], [50, -145], [60, -95], [115, -95], [88, -45], [112, -5], [84, 15], [60, -20], [-60, -25]]; pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = c.hairS; g.beginPath(); g.ellipse(-30, -70, 40, 14, -0.4, 0, 6.3); g.fill();
  if (c.hairStyle === 'pony') { g.fillStyle = c.hair; g.beginPath(); g.moveTo(-60, -60); g.quadraticCurveTo(-190 + wv * 3, -30, -230, 120 + wv * 2); g.quadraticCurveTo(-150, 20, -70, -20); g.closePath(); g.fill(); g.stroke(); }
}
function olhoAnime(g, x, y, s, c, expr, side, blink) {
  g.save(); g.translate(x, y); g.scale(s * side, s);
  const ang = { raiva: 0.28, grito: 0.22, serio: 0.15, sorriso: -0.05, dor: 0.35 }[expr] || 0;
  if (blink > 0.6 || expr === 'fechado') { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-26, 2); g.quadraticCurveTo(0, 12, 26, 2); g.stroke(); g.restore(); return; }
  g.rotate(ang * 0.5);
  g.beginPath(); g.moveTo(-28, 4); g.quadraticCurveTo(-6, -24, 28, -12); g.quadraticCurveTo(22, 14, 0, 18); g.quadraticCurveTo(-20, 16, -28, 4); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.save(); g.clip();
  const ir = expr === 'grito' ? 11 : 15, grd = g.createLinearGradient(0, -18, 0, 18); grd.addColorStop(0, INK); grd.addColorStop(0.45, c.eye); grd.addColorStop(1, '#ffffff');
  g.fillStyle = grd; g.beginPath(); g.ellipse(4, 0, ir, ir * 1.25, 0, 0, 6.3); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(4, 1, ir * 0.42, ir * 0.62, 0, 0, 6.3); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-1, -8, 4.5, 0, 6.3); g.fill(); g.beginPath(); g.arc(10, 8, 2.2, 0, 6.3); g.fill();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, 6); g.quadraticCurveTo(-6, -26, 32, -14); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(-26, 6); g.quadraticCurveTo(-18, 18, 0, 19); g.stroke();
  if (c.fem) { g.lineWidth = 4; g.beginPath(); g.moveTo(30, -13); g.lineTo(40, -22); g.stroke(); }
  g.lineWidth = 7; g.beginPath(); g.moveTo(-26, -30 + ang * 30); g.lineTo(30, -36 - ang * 40); g.stroke();
  g.restore();
}
function cabeca(g, c, expr, t, blink) {
  // pescoço + rosto 3/4 olhando pra +x
  g.fillStyle = c.skin; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(-70, -20); g.quadraticCurveTo(-78, 60, -30, 92); g.lineTo(28, 102); g.quadraticCurveTo(76, 70, 80, -10); g.quadraticCurveTo(70, -95, 0, -98); g.quadraticCurveTo(-70, -92, -70, -20); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = c.skinS; g.beginPath(); g.moveTo(-70, -10); g.quadraticCurveTo(-74, 55, -30, 88); g.quadraticCurveTo(-52, 40, -50, -10); g.closePath(); g.fill();
  g.fillStyle = c.skin; g.beginPath(); g.ellipse(-66, -6, 11, 17, 0, 0, 6.3); g.fill(); g.stroke();
  olhoAnime(g, -6, 8, 1.15, c, expr, 1, blink); olhoAnime(g, 52, 8, 0.95, c, expr, 1, blink);
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(34, 30); g.lineTo(40, 46); g.lineTo(32, 48); g.stroke();
  g.lineWidth = 6;
  if (expr === 'grito') { g.fillStyle = '#5a0f1f'; g.beginPath(); g.moveTo(-2, 62); g.quadraticCurveTo(26, 56, 50, 62); g.quadraticCurveTo(34, 104, 8, 96); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(4, 60, 40, 7); }
  else if (expr === 'sorriso') { g.beginPath(); g.moveTo(0, 66); g.quadraticCurveTo(26, 80, 52, 62); g.stroke(); g.beginPath(); g.moveTo(50, 62); g.lineTo(58, 56); g.stroke(); }
  else if (expr === 'dor') { g.fillStyle = '#5a0f1f'; g.beginPath(); g.ellipse(24, 72, 14, 9, 0, 0, 6.3); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(6, 70); g.lineTo(46, 66); g.stroke(); }
  if (c.scar) { g.strokeStyle = '#8e2b3c'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, -30); g.lineTo(66, 40); g.stroke(); }
  if (expr === 'grito' || expr === 'raiva') { g.strokeStyle = 'rgba(200,60,60,.5)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-50 + i * 10, 40); g.lineTo(-44 + i * 10, 52); g.stroke(); } }
  cabelo(g, c, null, t);
}
// F = {who, x, y, s, flip, pose, expr, t, rot, blink, aura}
function lutador(g, F) {
  const c = CH[F.who], P = typeof F.pose === 'string' ? POSES[F.pose] : F.pose, t = F.t || 0;
  g.save(); g.translate(F.x, F.y); if (F.rot) g.rotate(F.rot); g.scale((F.s || 1) * (F.flip || 1), F.s || 1);
  const bob = Math.sin(t * 4) * 6, hip = [0, -430 + bob], lean = P.lean * D2R;
  const neck = [hip[0] + Math.sin(lean) * 300, hip[1] - Math.cos(lean) * 300];
  const shF = [neck[0] + 30, neck[1] + 30], shB = [neck[0] - 40, neck[1] + 34];
  if (c.cape) { g.fillStyle = c.cape; g.strokeStyle = INK; g.lineWidth = 10; const w = Math.sin(t * 6) * 30; g.beginPath(); g.moveTo(shB[0] - 20, shB[1]); g.quadraticCurveTo(-260 + w, -150, -300 + w * 1.5, 20); g.lineTo(-120 + w, 10); g.quadraticCurveTo(-60, -200, shF[0], shF[1]); g.closePath(); g.fill(); g.stroke(); }
  if (c.scarf) { g.strokeStyle = INK; g.lineWidth = 46; const w = Math.sin(t * 8) * 40; g.beginPath(); g.moveTo(neck[0], neck[1] + 20); g.quadraticCurveTo(-200, neck[1] - 10 + w, -380, neck[1] + 40 - w); g.stroke(); g.strokeStyle = c.scarf; g.lineWidth = 32; g.stroke(); }
  const armCol = c.arms === 'skin' ? c.skin : c.top, armS = c.arms === 'skin' ? c.skinS : c.topS;
  const [kB, fB] = limb(shB, 150, 145, P.armB[0], P.armB[1]); tube(g, shB, kB, 52, armCol, armS); tube(g, kB, fB, 46, armCol, armS); punho(g, fB, c);
  const [jB, pB] = limb([hip[0] - 25, hip[1]], 215, 215, P.legB[0], P.legB[1]); tube(g, [hip[0] - 25, hip[1]], jB, 68, c.pantsS, null); tube(g, jB, pB, 58, c.pantsS, null); bota(g, pB, c, P.legB[0] + P.legB[1]);
  // tronco
  g.fillStyle = c.top; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(neck[0] - 80, neck[1] + 20); g.lineTo(neck[0] + 85, neck[1] + 20); g.lineTo(hip[0] + 55, hip[1] + 20); g.lineTo(hip[0] - 60, hip[1] + 20); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = c.topS; g.beginPath(); g.moveTo(neck[0] - 80, neck[1] + 20); g.lineTo(neck[0] - 30, neck[1] + 20); g.lineTo(hip[0] - 20, hip[1] + 20); g.lineTo(hip[0] - 60, hip[1] + 20); g.closePath(); g.fill();
  if (c.arms === 'skin') { g.fillStyle = c.skin; g.beginPath(); g.moveTo(neck[0] - 10, neck[1] + 22); g.lineTo(neck[0] + 30, neck[1] + 22); g.lineTo(neck[0] + 8, neck[1] + 110); g.closePath(); g.fill(); g.stroke(); }
  if (c.armor) { g.fillStyle = '#3a2e4f'; for (const s of [shB, shF]) { g.beginPath(); g.ellipse(s[0], s[1] - 4, 62, 44, 0, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#e8e0d0'; g.beginPath(); g.moveTo(s[0] - 18, s[1] - 40); g.lineTo(s[0], s[1] - 90); g.lineTo(s[0] + 18, s[1] - 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3a2e4f'; } }
  g.fillStyle = c.belt; g.beginPath(); g.moveTo(hip[0] - 64, hip[1] - 10); g.lineTo(hip[0] + 60, hip[1] - 10); g.lineTo(hip[0] + 58, hip[1] + 26); g.lineTo(hip[0] - 62, hip[1] + 26); g.closePath(); g.fill(); g.stroke();
  const [jF, pF] = limb([hip[0] + 20, hip[1]], 215, 215, P.legF[0], P.legF[1]); tube(g, [hip[0] + 20, hip[1]], jF, 70, c.pants, c.pantsS); tube(g, jF, pF, 60, c.pants, c.pantsS); bota(g, pF, c, P.legF[0] + P.legF[1]);
  // cabeça
  g.save(); g.translate(neck[0] + 6, neck[1] - 78); g.rotate((P.head || 0) * D2R + lean * 0.3); g.scale(1.05, 1.05); cabeca(g, c, F.expr || 'serio', t, F.blink || 0); g.restore();
  const [kF, fF] = limb(shF, 150, 145, P.armF[0], P.armF[1]); tube(g, shF, kF, 54, armCol, armS); tube(g, kF, fF, 48, armCol, armS); punho(g, fF, c);
  if (c.sword) { const ang = (P.armF[0] + P.armF[1]) * D2R; g.save(); g.translate(fF[0], fF[1]); g.rotate(-ang + Math.PI); g.shadowColor = '#ff6fd8'; g.shadowBlur = 40; g.fillStyle = '#ffd6f4'; g.strokeStyle = '#ff6fd8'; g.lineWidth = 8; g.beginPath(); g.moveTo(-10, 30); g.lineTo(-12, 430); g.lineTo(0, 470); g.lineTo(10, 430); g.lineTo(10, 30); g.closePath(); g.fill(); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#2a1a14'; g.fillRect(-12, -40, 24, 70); g.fillStyle = '#ffd23f'; g.fillRect(-34, 26, 68, 14); g.restore(); }
  g.restore();
}
function punho(g, p, c) { g.fillStyle = c.skin; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(p[0], p[1], 34, 0, 6.3); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(p[0] - 10, p[1] - 20); g.lineTo(p[0] - 10, p[1] + 14); g.stroke(); }
function bota(g, p, c, ang) { g.save(); g.translate(p[0], p[1]); g.rotate(-(ang || 0) * D2R * 0.3); g.fillStyle = c.boots; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(-36, -30); g.lineTo(34, -30); g.quadraticCurveTo(90, -10, 88, 20); g.lineTo(-38, 22); g.closePath(); g.fill(); g.stroke(); g.restore(); }

// ---------------- efeitos
function aura(g, x, y, s, cols, t, k = 1) {
  if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(s * k, s * k); g.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < 3; layer++) {
    const col = cols[2 - layer]; g.fillStyle = col; g.globalAlpha = [0.25, 0.35, 0.55][layer];
    const w = [330, 260, 190][layer], h = [1250, 1100, 950][layer];
    g.beginPath(); g.moveTo(-w, 40);
    for (let i = 0; i <= 12; i++) { const u = i / 12, xx = lerp(-w, w, u), fl = Math.sin(t * 18 + i * 2.1 + layer) * 70 + hash(i + Math.floor(t * 12) + layer * 9) * 110; g.lineTo(xx * (1 - 0.35 * Math.sin(u * Math.PI)), -h * (0.6 + 0.4 * Math.sin(u * Math.PI)) - fl); }
    g.lineTo(w, 40); g.quadraticCurveTo(0, 140, -w, 40); g.fill();
  }
  g.restore();
}
function linhasVel(g, cx, cy, n, t, col = 'rgba(255,255,255,.85)', radial = true) {
  g.save(); g.strokeStyle = col; const r = rnd(Math.floor(t * 20) + 7);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, r0 = 420 + r() * 300, r1 = r0 + 300 + r() * 700; g.lineWidth = 3 + r() * 10;
    if (radial) { g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
    else { const y = r() * H; g.beginPath(); g.moveTo(-50, y); g.lineTo(-50 + 400 + r() * 900, y); g.stroke(); }
  }
  g.restore();
}
function anel(g, x, y, r, w, col, a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, 6.3); g.stroke(); g.restore(); }
function faiscas(g, x, y, k, seed, col = '#fff3b0', n = 18) { if (k <= 0 || k >= 1) return; const r = rnd(seed); g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = r() * 6.283, v = 300 + r() * 600, d = v * k, l = 40 + 80 * (1 - k); g.lineWidth = 8 * (1 - k) + 2; g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * (d + l), y + Math.sin(a) * (d + l)); g.stroke(); } g.restore(); }
function raio(g, x1, y1, x2, y2, seed, col = '#bff0ff', w = 10) { const r = rnd(seed); g.save(); g.strokeStyle = col; g.shadowColor = '#3fa9ff'; g.shadowBlur = 30; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); for (let i = 1; i < 8; i++) { const u = i / 8; g.lineTo(lerp(x1, x2, u) + (r() - 0.5) * 80, lerp(y1, y2, u) + (r() - 0.5) * 80); } g.lineTo(x2, y2); g.stroke(); g.restore(); }
function rajada(g, x1, x2, y, w, cols, t) {
  if (Math.abs(x2 - x1) < 2) return; g.save(); g.globalCompositeOperation = 'lighter';
  const a = Math.min(x1, x2), b = Math.max(x1, x2);
  for (let k = 0; k < 3; k++) { const ww = w * [1.3, 0.85, 0.4][k] * (1 + 0.08 * Math.sin(t * 40 + k)); g.fillStyle = cols[2 - k]; g.globalAlpha = [0.45, 0.7, 1][k];
    g.beginPath(); g.moveTo(a, y - ww / 2); for (let i = 0; i <= 20; i++) { const xx = lerp(a, b, i / 20); g.lineTo(xx, y - ww / 2 + Math.sin(t * 30 + i * 1.3 + k) * ww * 0.08); } for (let i = 20; i >= 0; i--) { const xx = lerp(a, b, i / 20); g.lineTo(xx, y + ww / 2 + Math.cos(t * 31 + i * 1.2 + k) * ww * 0.08); } g.closePath(); g.fill(); }
  g.restore();
}
function bola(g, x, y, r, cols, t) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const rr = r * [1.6, 1.2, 0.85, 0.5][k] * (1 + 0.06 * Math.sin(t * 30 + k)); const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, k === 3 ? '#ffffff' : cols[Math.min(2, 3 - k)]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill(); } g.restore(); }
function arco(g, x, y, r, a0, a1, k, col) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = col; g.shadowBlur = 50; for (let i = 0; i < 3; i++) { g.strokeStyle = i === 2 ? '#fff' : col; g.globalAlpha = [0.4, 0.7, 1][i] * (1 - Math.max(0, k - 0.6) / 0.4); g.lineWidth = [90, 50, 16][i]; g.beginPath(); g.arc(x, y, r, a0, lerp(a0, a1, Math.min(1, k * 1.6))); g.stroke(); } g.restore(); }
function pedras(g, t, lift, seed) { const r = rnd(seed); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 2400, y0 = 1000 + r() * 400, s = 20 + r() * 55; const y = y0 - lift * (200 + r() * 900) + Math.sin(t * 2 + i) * 20 * lift; g.save(); g.translate(x, y); g.rotate(t * (r() - 0.5) * 2 * lift + r() * 3); g.fillStyle = r() > 0.5 ? '#8f7c69' : '#6f5e4f'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-s, -s * 0.6); g.lineTo(s * 0.7, -s); g.lineTo(s, s * 0.5); g.lineTo(-s * 0.4, s); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
// ---------------- cenário
function ceu(g, mode) {
  const gr = g.createLinearGradient(0, -2400, 0, 900);
  if (mode === 'roxo') { gr.addColorStop(0, '#1a0830'); gr.addColorStop(0.6, '#5a1a7a'); gr.addColorStop(1, '#ff6a3a'); }
  else { gr.addColorStop(0, '#3a1a6a'); gr.addColorStop(0.45, '#c2407a'); gr.addColorStop(0.75, '#ff8a3a'); gr.addColorStop(1, '#ffd27a'); }
  g.fillStyle = gr; g.fillRect(-4000, -3000, 8000, 4200);
  g.save(); g.globalCompositeOperation = 'lighter'; const sg = g.createRadialGradient(300, 500, 0, 300, 500, 700); sg.addColorStop(0, 'rgba(255,230,150,.9)'); sg.addColorStop(0.2, 'rgba(255,170,80,.5)'); sg.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = sg; g.fillRect(-500, -300, 1600, 1600); g.restore();
  for (let i = 0; i < 7; i++) { const x = -2200 + i * 720, y = -900 + (i % 3) * 260; g.fillStyle = 'rgba(255,190,170,.35)'; for (const [dx, r] of [[-160, 130], [0, 190], [180, 140], [330, 100]]) { g.beginPath(); g.ellipse(x + dx, y, r * 1.6, r * 0.6, 0, 0, 6.3); g.fill(); } }
}
function arena(g, t) {
  g.fillStyle = '#3a2440'; g.beginPath(); g.moveTo(-4000, 900); for (let i = 0; i <= 16; i++) g.lineTo(-4000 + i * 500, 520 + Math.sin(i * 1.7) * 160 + (i % 2) * 120); g.lineTo(4000, 900); g.closePath(); g.fill();
  g.fillStyle = '#56324f'; g.beginPath(); g.moveTo(-4000, 900); for (let i = 0; i <= 20; i++) g.lineTo(-4000 + i * 400, 720 + Math.sin(i * 2.3) * 90); g.lineTo(4000, 900); g.closePath(); g.fill();
  const pg = g.createLinearGradient(0, 850, 0, 2400); pg.addColorStop(0, '#c99a7a'); pg.addColorStop(1, '#6e4a3e'); g.fillStyle = pg; g.fillRect(-4000, 880, 8000, 2000);
  g.strokeStyle = 'rgba(70,40,40,.45)'; g.lineWidth = 5; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(i * 90, 880); g.lineTo(i * 420, 2400); g.stroke(); } for (let j = 0; j < 8; j++) { const y = 880 + Math.pow(j / 8, 1.8) * 1500; g.beginPath(); g.moveTo(-4000, y); g.lineTo(4000, y); g.stroke(); }
  for (const [x, h] of [[-1500, 700], [-900, 420], [1000, 560], [1650, 800]]) { g.fillStyle = '#d9b89c'; g.strokeStyle = INK; g.lineWidth = 10; g.fillRect(x - 70, 900 - h, 140, h); g.strokeRect(x - 70, 900 - h, 140, h); g.fillStyle = '#b8917a'; g.fillRect(x - 70, 900 - h, 40, h); g.fillStyle = '#e8cbb0'; g.fillRect(x - 100, 900 - h - 40, 200, 50); g.strokeRect(x - 100, 900 - h - 40, 200, 50); }
}
// ---------------- câmera e quadro
let CAM = { x: 0, y: 0, z: 1, r: 0 };
function cam(cx, cy, z, sh, t, r = 0) { const s = sh || 0; CAM = { x: cx + Math.sin(t * 61) * s * 40, y: cy + Math.cos(t * 53) * s * 40, z, r: r + Math.sin(t * 47) * s * 0.02 }; X.setTransform(1, 0, 0, 1, 0, 0); X.translate(W / 2, H / 2); X.rotate(CAM.r); X.scale(z, z); X.translate(-CAM.x, -CAM.y); }
function tela() { X.setTransform(1, 0, 0, 1, 0, 0); }
function flash(a, col = '#fff') { if (a <= 0) return; tela(); X.globalAlpha = cl(a); X.fillStyle = col; X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
function impacto() { tela(); X.globalCompositeOperation = 'difference'; X.fillStyle = '#fff'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'saturation'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over'; }
function vinheta() { tela(); const v = X.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,20,.55)'); X.fillStyle = v; X.fillRect(0, 0, W, H); }
function fundoLinhas(cor1, cor2, t) { tela(); const gr = X.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.8); gr.addColorStop(0, cor1); gr.addColorStop(1, cor2); X.fillStyle = gr; X.fillRect(0, 0, W, H); linhasVel(X, W / 2, H / 2, 70, t, 'rgba(255,255,255,.35)'); }
const blink = (t, s) => (((t + s * 1.3) % 3.2) < 0.1 ? 1 : 0);
// ---------------- cenas (segundos)
const SC = [
  [0, 2.6, (t, T) => { cam(0, 760, lerp(0.6, 0.7, ez(t / T)), 0, t); ceu(X); arena(X, t); pedras(X, t, 0.05 + 0.05 * Math.sin(t * 8), 3);
    aura(X, -620, 1250, 0.95, CH.kaito.aura, t, 0.35); lutador(X, { who: 'kaito', x: -620, y: 1250, s: 0.95, pose: 'guarda', expr: 'raiva', t, blink: blink(t, 1) });
    aura(X, 620, 1250, 1.05, CH.draven.aura, t, 0.35); lutador(X, { who: 'draven', x: 620, y: 1250, s: 1.05, flip: -1, pose: 'guarda', expr: 'sorriso', t, blink: blink(t, 2) });
    tela(); for (let i = 0; i < 30; i++) { const x = (hash(i) * W + t * 600 * (0.5 + hash(i + 3))) % W, y = hash(i + 7) * H; X.fillStyle = 'rgba(255,220,180,.5)'; X.fillRect(x, y, 40, 4); } vinheta(); }],
  [2.6, 3.8, (t, T) => { fundoLinhas('#ff9a3a', '#5a0f0f', t); cam(-20, -760, lerp(2.6, 3.0, t / T), 0, t); aura(X, 0, 0, 1, CH.kaito.aura, t, 0.9); lutador(X, { who: 'kaito', x: 0, y: 0, s: 1, pose: 'close', expr: 'raiva', t }); vinheta(); }],
  [3.8, 5.0, (t, T) => { fundoLinhas('#9a3aff', '#12001f', t); cam(20, -760, lerp(2.6, 3.0, t / T), 0, t); aura(X, 0, 0, 1, CH.draven.aura, t, 0.9); lutador(X, { who: 'draven', x: 0, y: 0, s: 1, flip: -1, pose: 'close', expr: 'sorriso', t }); vinheta(); }],
  [5.0, 7.8, (t, T) => { const k = ez(t / 1.2), hit = t > 1.2, q = cl((t - 1.2) / 0.7);
    cam(0, 800, 0.78, hit ? 0.6 * (1 - q) : 0, t); ceu(X); arena(X, t); if (!hit) linhasVel(X, 0, 500, 60, t, 'rgba(255,255,255,.6)', false);
    const yk = 1250 - Math.sin(Math.PI * cl(t / 1.2)) * 300;
    aura(X, lerp(-620, -250, k), hit ? 1150 : yk, 0.95, CH.kaito.aura, t, 0.6); lutador(X, { who: 'kaito', x: lerp(-620, -250, k), y: hit ? 1150 : yk, s: 0.95, pose: hit ? 'soco' : 'corre', expr: 'grito', t });
    aura(X, lerp(620, 250, k), hit ? 1150 : yk, 1.0, CH.draven.aura, t, 0.6); lutador(X, { who: 'draven', x: lerp(620, 250, k), y: hit ? 1150 : yk, s: 1.0, flip: -1, pose: hit ? 'soco' : 'corre', expr: 'grito', t });
    if (hit) { anel(X, 0, 650, 120 + q * 1400, 40 * (1 - q) + 6, '#fff6d0', 1 - q); anel(X, 0, 650, 60 + q * 900, 20, '#ffd27a', 1 - q); faiscas(X, 0, 650, q, 4); pedras(X, t, q * 0.5, 5); }
    vinheta(); if (hit && t < 1.32) impacto(); if (hit) flash(0.8 * (1 - cl((t - 1.2) / 0.25))); }],
  [7.8, 11.0, (t, T) => { const ph = Math.floor(t * 6) % 2, sub = (t * 6) % 1; fundoLinhas('#ffb36a', '#6a1a2a', t); cam(30, 760, 0.85, 0.15, t);
    aura(X, -260, 1100, 1, CH.kaito.aura, t, 0.5); lutador(X, { who: 'kaito', x: -260 + Math.sin(t * 12) * 30, y: 1100, s: 1, pose: ph ? 'soco' : 'soco2', expr: 'grito', t });
    lutador(X, { who: 'draven', x: 330, y: 1100, s: 1.05, flip: -1, pose: 'defesa', expr: 'raiva', t });
    if (sub < 0.5) faiscas(X, 120, 400 + ph * 120, sub * 2, Math.floor(t * 6), '#ffe07a', 12); tela(); linhasVel(X, W / 2, H * 0.4, 30, t, 'rgba(255,255,255,.5)'); vinheta(); }],
  [11.0, 13.4, (t, T) => { const q = cl(t / 0.45), sl = ez(cl((t - 0.5) / 0.9)); cam(150, 800, 0.66, t > 0.45 && t < 0.9 ? 0.5 : 0.05, t); ceu(X); arena(X, t);
    lutador(X, { who: 'kaito', x: -500, y: 1250, s: 0.95, pose: 'guarda', expr: 'sorriso', t });
    const xr = lerp(-1400, 120, eo(q)); aura(X, xr, 1150, 0.95, CH.ren.aura, t, 0.5); lutador(X, { who: 'ren', x: xr, y: 1150 - Math.sin(Math.PI * q) * 250, s: 0.95, pose: q < 1 ? 'voando' : 'chute', expr: 'grito', t });
    for (let i = 0; i < 3; i++) raio(X, xr - 200, 700 + i * 120, xr + 200, 650 + i * 140, Math.floor(t * 20) + i);
    lutador(X, { who: 'draven', x: 520 + sl * 700, y: 1250, s: 1.0, flip: -1, pose: sl > 0 ? 'voando' : 'defesa', expr: 'dor', t, rot: sl * 0.15 });
    if (t > 0.45) { faiscas(X, 420, 650, cl((t - 0.45) / 0.6), 9, '#bff0ff', 22); X.fillStyle = 'rgba(200,180,160,.5)'; for (let i = 0; i < 8; i++) { X.beginPath(); X.ellipse(520 + sl * 700 - i * 80, 1260, 60 + i * 10, 25, 0, 0, 6.3); X.fill(); } }
    vinheta(); if (t > 0.45 && t < 0.55) impacto(); }],
  [13.4, 16.4, (t, T) => { const k = t / T; X.save(); cam(0, 650, lerp(0.75, 0.95, k), 0.08 + 0.12 * k, t); tela(); X.fillStyle = '#12001f'; X.fillRect(0, 0, W, H); cam(0, 650, lerp(0.75, 0.95, k), 0.08 + 0.12 * k, t);
    ceu(X, 'roxo'); X.save(); X.translate(0, 0); arena(X, t); X.restore(); pedras(X, t, 0.3 + k * 0.8, 11);
    aura(X, 0, 1250, 1.2, CH.draven.aura, t, 0.6 + k * 0.9); lutador(X, { who: 'draven', x: 0, y: 1250, s: 1.2, flip: -1, pose: 'grito', expr: 'grito', t });
    X.strokeStyle = '#d070ff'; X.lineWidth = 10; X.shadowColor = '#a020ff'; X.shadowBlur = 30; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; X.beginPath(); X.moveTo(0, 1260); X.lineTo(Math.cos(a) * 300 * k * 3, 1260 + Math.abs(Math.sin(a)) * 80 * k); X.stroke(); } X.shadowBlur = 0; X.restore();
    vinheta(); flash(0.25 * Math.max(0, Math.sin(t * 12)) * k, '#c070ff'); }],
  [16.4, 19.0, (t, T) => { const q = eo(cl(t / 0.5)), s = cl((t - 0.7) / 0.5); fundoLinhas('#ff9ad8', '#3a0a3a', t); cam(40, 720, 0.85, s > 0 && s < 0.5 ? 0.4 : 0.05, t);
    aura(X, 330, 1150, 1.05, CH.draven.aura, t, 0.7); lutador(X, { who: 'draven', x: 330, y: 1150, s: 1.05, flip: -1, pose: 'defesa', expr: 'raiva', t });
    aura(X, lerp(-1200, -220, q), 1150, 1, CH.mika.aura, t, 0.5); lutador(X, { who: 'mika', x: lerp(-1200, -220, q), y: 1150 - Math.sin(Math.PI * q) * 200, s: 1.0, pose: t < 0.7 ? 'corte0' : mixPose(POSES.corte0, POSES.corte1, ez(s * 2)), expr: 'grito', t });
    arco(X, 60, 380, 520, -2.4, 0.6, s, '#ff6fd8'); faiscas(X, 260, 450, s, 21, '#ffc8f0', 20); vinheta(); if (s > 0.25 && s < 0.32) impacto(); }],
  [19.0, 24.6, (t, T) => { const mid = Math.sin(t * 2.4) * 120 + Math.sin(t * 7) * 30, a = t / T; ceu(X, 'roxo');
    cam(0, 820, 0.55 + 0.05 * Math.sin(t), 0.12, t, Math.sin(t * 0.7) * 0.05); ceu(X, 'roxo'); arena(X, t); pedras(X, t, 0.4, 13);
    aura(X, -880, 1250, 0.95, CH.kaito.aura, t, 0.9); lutador(X, { who: 'kaito', x: -880, y: 1250, s: 0.95, pose: 'carga', expr: 'grito', t });
    aura(X, 880, 1250, 1.05, CH.draven.aura, t, 1.0); lutador(X, { who: 'draven', x: 880, y: 1250, s: 1.05, flip: -1, pose: 'carga', expr: 'grito', t });
    const yb = 760; bola(X, -560, yb, 130, CH.kaito.aura, t); bola(X, 545, yb, 140, CH.draven.aura, t);
    if (t > 0.5) { rajada(X, -560, mid, yb, 190, CH.kaito.aura, t); rajada(X, mid, 545, yb, 200, CH.draven.aura, t); bola(X, mid, yb, 260 + 30 * Math.sin(t * 20), ['#ffffff', '#ffe0f0', '#ffb070'], t); faiscas(X, mid, yb, (t * 2) % 1, Math.floor(t * 2), '#fff', 24); }
    vinheta(); flash(0.12 * Math.max(0, Math.sin(t * 25)), '#fff'); }],
  [24.6, 27.4, (t, T) => { const push = ez(cl(t / 2.2)), mid = lerp(0, 520, push); cam(-300, 850, 0.55, 0.15 + push * 0.2, t); ceu(X, 'roxo'); arena(X, t); pedras(X, t, 0.6, 17);
    aura(X, -1000, 1250, 1.1, CH.ren.aura, t, 0.9); aura(X, -1000, 1250, 1.2, CH.mika.aura, t, 0.8); aura(X, -880, 1250, 1.3, CH.kaito.aura, t, 1.4);
    lutador(X, { who: 'ren', x: -1130, y: 1290, s: 0.9, pose: 'carga', expr: 'grito', t }); lutador(X, { who: 'mika', x: -1210, y: 1230, s: 0.9, pose: 'carga', expr: 'grito', t }); lutador(X, { who: 'kaito', x: -880, y: 1250, s: 0.95, pose: 'carga', expr: 'grito', t });
    aura(X, 880, 1250, 1.05, CH.draven.aura, t, 0.6); lutador(X, { who: 'draven', x: 880, y: 1250, s: 1.05, flip: -1, pose: 'carga', expr: 'dor', t });
    const yb = 760; bola(X, -560, yb, 180, CH.kaito.aura, t); rajada(X, -560, mid, yb, 300, CH.kaito.aura, t); rajada(X, mid, 545, yb, 130, CH.draven.aura, t); bola(X, mid, yb, 300, ['#ffffff', '#ffe8b0', '#ff9a3a'], t);
    tela(); linhasVel(X, W * 0.7, H * 0.4, 50, t, 'rgba(255,240,200,.45)'); vinheta(); }],
  [27.4, 29.2, (t, T) => { const q = cl(t / 1.2); cam(0, 820, 0.55, 0.8 * (1 - q), t); ceu(X, 'roxo'); arena(X, t);
    lutador(X, { who: 'kaito', x: -880, y: 1250, s: 0.95, pose: 'carga', expr: 'grito', t }); lutador(X, { who: 'ren', x: -1130, y: 1290, s: 0.9, pose: 'carga', expr: 'grito', t }); lutador(X, { who: 'mika', x: -1210, y: 1230, s: 0.9, pose: 'carga', expr: 'grito', t });
    bola(X, 700, 800, 200 + q * 2600, ['#ffffff', '#ffe0a0', '#ff6a1a'], t); anel(X, 700, 1200, 200 + q * 2400, 60 * (1 - q), '#fff', 1 - q); pedras(X, t, q, 23);
    vinheta(); if (t < 0.1) impacto(); flash(0.9 * (1 - cl(t / 0.6))); }],
  [29.2, 32.0, (t, T) => { const k = ez(t / T); cam(lerp(-450, -150, k), lerp(900, 760, k), lerp(0.85, 0.62, k), 0, t); ceu(X); arena(X, t);
    tela(); X.fillStyle = `rgba(255,230,200,${0.5 * (1 - k)})`; X.fillRect(0, 0, W, H); cam(lerp(-450, -150, k), lerp(900, 760, k), lerp(0.85, 0.62, k), 0, t);
    lutador(X, { who: 'draven', x: 950, y: 1300, s: 1.0, flip: -1, pose: 'caido', expr: 'fechado', t, rot: -1.45 });
    lutador(X, { who: 'ren', x: -820, y: 1260, s: 0.92, pose: 'guarda', expr: 'serio', t, blink: blink(t, 2) }); lutador(X, { who: 'mika', x: -140, y: 1270, s: 0.92, pose: 'guarda', expr: 'sorriso', t, blink: blink(t, 3) });
    aura(X, -470, 1250, 0.98, CH.kaito.aura, t, 0.2); lutador(X, { who: 'kaito', x: -470, y: 1250, s: 0.98, pose: 'vitoria', expr: 'sorriso', t, blink: blink(t, 1) });
    tela(); for (let i = 0; i < 40; i++) { const x = hash(i) * W, y = (hash(i + 5) * H - t * 120 * (0.5 + hash(i + 2))) % H; X.fillStyle = 'rgba(255,170,90,.8)'; X.beginPath(); X.arc(x, (y + H) % H, 4 + hash(i) * 5, 0, 6.3); X.fill(); } vinheta(); }],
];
const TOTAL = 32.0;
function renderFrame(f) {
  const t = f / FPS; tela(); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  for (const [a, b, fn] of SC) if (t >= a && (t < b || b === TOTAL)) { fn(t - a, b - a); break; }
  return CV.toDataURL('image/jpeg', 0.93);
}
window.renderFrame = renderFrame; window.ready = true;
