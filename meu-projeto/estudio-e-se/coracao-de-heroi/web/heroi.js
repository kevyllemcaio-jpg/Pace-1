// extras for "E se você recebesse o coração de um herói?":
// nurse, sets 'hospital' / 'banho' / 'cidade', props hbed / monitor / tree / billboard, fx heart / boom / smoke, screen tags
CAST.heroi = { skin: '#d9a27a', hair: 'boy', hc: '#2b1b1e', pj: '#3a86ff', pj2: '#8ab8ff', pat: 'none', pants: '#2b2d42', slip: '#e63946' };
CAST.enf = { skin: '#e0a98a', hair: 'bunTop', hc: '#3a2314', pj: '#7fd1c7', pj2: '#b8ece5', pat: 'none', pants: '#4fb3a7', slip: '#ffffff', adult: true, dress: true };
CAST.medico = { skin: '#f2caa6', hair: 'boy', hc: '#5a4030', pj: '#ffffff', pj2: '#e8f4ff', pat: 'none', pants: '#3b6fb6', slip: '#2b1b1e', adult: true, glasses: true };
POSES.lift1 = { L: [20, 40], R: [175, 0] };
POSES.flyR = { L: [100, 10], R: [168, 0] };
POSES.towel = { L: [70, -120], R: [70, -120] };
POSES.carry = { L: [80, -70], R: [80, -70] };

const chestPos = (a) => [a.x, a.y - (a.hop || 0) - 440 * (a.s || 0.5) * (1 - (a.sq || 0))];

function heartShape(ctx, x, y, r) {
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ctx.closePath();
}

const _drawSetH = drawSet;
drawSet = function (ctx, st, cam, f) {
  if (st.set === 'hospital') {
    ctx.fillStyle = '#d8f1ee'; ctx.fillRect(-3000, -2600, 6000, 2600);
    ctx.fillStyle = '#c9e9e5'; for (let x = -3000; x < 3000; x += 240) ctx.fillRect(x, -2600, 110, 2600);
    rr(ctx, -3000, -560, 6000, 560, 0); paint(ctx, '#9fd8cf', INK, wink());
    rr(ctx, -3000, -580, 6000, 30, 0); paint(ctx, '#f6fbfa', INK, wink());
    // window (right) — city outside
    const wx = 520, wy = -1500, ww = 640, wh = 760, open = st.window || 0;
    rr(ctx, wx - 26, wy - 26, ww + 52, wh + 52, 10); paint(ctx, '#ffffff', INK, wink());
    ctx.save(); rr(ctx, wx, wy, ww, wh, 4); ctx.clip();
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, st.night ? '#22315e' : '#5ec2ff'); g.addColorStop(1, st.night ? '#4b3f7a' : '#cdeeff'); ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
    for (let i = 0; i < 7; i++) { const bx = wx + i * 100 - 20, bh = 220 + hash(i + 3) * 320; rr(ctx, bx, wy + wh - bh, 90, bh, 0); paint(ctx, ['#7d8ab8', '#9aa5cf', '#6c7aa8'][i % 3], INK, wink(0.6)); for (let k = 0; k < 6; k++) { ctx.fillStyle = hash(i * 9 + k) > 0.5 ? '#ffe9a8' : 'rgba(255,255,255,.35)'; ctx.fillRect(bx + 18 + (k % 2) * 34, wy + wh - bh + 30 + Math.floor(k / 2) * 60, 20, 30); } }
    ctx.restore();
    if (open > 0) { // window panes swing open
      for (const sx of [-1, 1]) { const x0 = sx < 0 ? wx : wx + ww, w = (ww / 2) * Math.cos(open * 80 * D2R) * -sx; ctx.beginPath(); ctx.moveTo(x0, wy); ctx.lineTo(x0 + w, wy - 20 * open); ctx.lineTo(x0 + w, wy + wh + 20 * open); ctx.lineTo(x0, wy + wh); ctx.closePath(); paint(ctx, 'rgba(220,245,255,.75)', INK, wink()); }
    } else { rr(ctx, wx + ww / 2 - 10, wy, 20, wh, 0); paint(ctx, '#ffffff', INK, wink(0.7)); }
    // red cross sign + clock
    rr(ctx, -1250, -1500, 300, 300, 20); paint(ctx, '#ffffff', INK, wink());
    rr(ctx, -1135, -1460, 70, 220, 6); paint(ctx, '#e63946'); rr(ctx, -1210, -1385, 220, 70, 6); paint(ctx, '#e63946');
    ctx.save(); ctx.translate(-300, -1350); drawClock(ctx, st, f); ctx.restore();
    // curtain rail + curtain (left)
    rr(ctx, -2000, -1750, 900, 20, 8); paint(ctx, '#adb5bd', INK, wink(0.7));
    ctx.beginPath(); ctx.moveTo(-2000, -1740); for (let i = 0; i <= 6; i++) ctx.lineTo(-2000 + i * 70, -1740 + (i % 2) * 20); ctx.lineTo(-1580, -300); ctx.lineTo(-2000, -300); ctx.closePath(); paint(ctx, '#f7c6d9', INK, wink());
    tileFloor(ctx, '#eef3f6', 'rgba(70,110,120,.3)');
    return;
  }
  if (st.set === 'banho') {
    ctx.fillStyle = '#bfe6ff'; ctx.fillRect(-3000, -2600, 6000, 2700);
    ctx.strokeStyle = 'rgba(40,90,140,.35)'; ctx.lineWidth = wink(0.8);
    for (let x = -3000; x < 3000; x += 160) { ctx.beginPath(); ctx.moveTo(x, -2600); ctx.lineTo(x, 0); ctx.stroke(); }
    for (let y = -2600; y < 0; y += 160) { ctx.beginPath(); ctx.moveTo(-3000, y); ctx.lineTo(3000, y); ctx.stroke(); }
    // shower pipe + head
    rr(ctx, -40, -1900, 30, 700, 8); paint(ctx, '#c0c7d1', INK, wink());
    ctx.beginPath(); ctx.moveTo(-25, -1900); ctx.quadraticCurveTo(-25, -2000, 120, -2000); paint(ctx, null, '#c0c7d1', 34); ctx.beginPath(); ctx.moveTo(-25, -1900); ctx.quadraticCurveTo(-25, -2000, 120, -2000); paint(ctx, null, INK, wink(0.6));
    ctx.beginPath(); ctx.moveTo(60, -2000); ctx.lineTo(240, -2000); ctx.lineTo(280, -1900); ctx.lineTo(20, -1900); ctx.closePath(); paint(ctx, '#dfe5ec', INK, wink());
    if (st.water) { ctx.strokeStyle = 'rgba(120,190,255,.7)'; ctx.lineWidth = wink(1.2); for (let i = 0; i < 14; i++) { const x = 30 + i * 18, ph = (f * 40 + i * 97) % 300; ctx.beginPath(); ctx.moveTo(x - (i - 7) * 4, -1880 + ph); ctx.lineTo(x - (i - 7) * 6, -1820 + ph); ctx.stroke(); } }
    // curtain (pink, half open)
    ctx.beginPath(); ctx.moveTo(-1300, -2100); for (let i = 0; i <= 8; i++) ctx.lineTo(-1300 + i * 70, -2100 + (i % 2) * 24); ctx.lineTo(-760, 0); ctx.lineTo(-1300, 0); ctx.closePath(); paint(ctx, '#ff9fc8', INK, wink());
    rr(ctx, -1400, -2120, 2800, 20, 8); paint(ctx, '#adb5bd', INK, wink(0.7));
    ctx.fillStyle = '#e9f6ff'; ctx.fillRect(-3000, 0, 6000, 3000);
    ctx.strokeStyle = 'rgba(40,90,140,.3)'; for (let x = -3000; x < 3000; x += 200) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x * 1.6, 3000); ctx.stroke(); }
    return;
  }
  if (st.set === 'cidade') {
    const night = st.night || 0;
    const g = ctx.createLinearGradient(0, -3200, 0, 0);
    g.addColorStop(0, night ? '#1b2350' : st.eve ? '#ff9a6b' : '#5ec2ff'); g.addColorStop(1, night ? '#6a4f9c' : st.eve ? '#ffd9a0' : '#d6f0ff');
    ctx.fillStyle = g; ctx.fillRect(-5000, -3600, 10000, 3700);
    if (night) for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))})`; ctx.fillRect(-3000 + hash(i) * 6000, -3400 + hash(i + 7) * 1600, 6, 6); }
    else for (let i = 0; i < 4; i++) { const cx = -2600 + i * 1500 + (f * 0.7) % 1500, cy = -2600 + (i % 2) * 250; for (const [dx, r] of [[-90, 90], [0, 120], [100, 85]]) { ell(ctx, cx + dx, cy, r, r * 0.75); paint(ctx, '#ffffff'); } }
    // far skyline
    for (let i = 0; i < 26; i++) { const bx = -4000 + i * 320, bh = 900 + hash(i) * 1300; rr(ctx, bx, -bh, 300, bh, 0); paint(ctx, night ? '#2f2a5a' : '#9fb3d9', INK, wink(0.7)); for (let k = 0; k < 14; k++) { const lit = hash(i * 31 + k) > (night ? 0.45 : 0.8); ctx.fillStyle = lit ? (night ? '#ffe08a' : '#e6f4ff') : 'rgba(0,0,0,.12)'; ctx.fillRect(bx + 40 + (k % 3) * 80, -bh + 60 + Math.floor(k / 3) * 140, 46, 70); } }
    // billboard
    if (st.billboard) {
      const bx = st.bbx || 0, by = -1900;
      for (const sx of [-1, 1]) { rr(ctx, bx + sx * 380 - 20, by + 600, 40, 1300, 6); paint(ctx, '#5c677d', INK, wink()); }
      rr(ctx, bx - 620, by - 420, 1240, 1020, 24); paint(ctx, '#ffd23f', INK, wink(1.3));
      rr(ctx, bx - 580, by - 380, 1160, 940, 16); paint(ctx, '#3a0ca3', INK, wink());
      const rays = ctx.createRadialGradient(bx, by + 40, 20, bx, by + 40, 600); rays.addColorStop(0, '#7b2ff7'); rays.addColorStop(1, '#3a0ca3'); ctx.fillStyle = rays; ctx.fillRect(bx - 580, by - 380, 1160, 940);
      drawKid(ctx, { who: 'heroi', x: bx, y: by + 500, s: 0.95, pose: 'hero', expr: 'proud', look: [0, 0], cape: true }, f);
      const [hx, hy] = [bx, by + 500 - 440 * 0.95]; heartShape(ctx, hx, hy, 52); paint(ctx, '#ff3b5c', INK, wink());
      sign(ctx, 'HERÓI DA CIDADE', bx, by + 470, 78, '#ffffff', '#e63946', 40);
    }
    // street
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(-5000, 0, 10000, 600);
    rr(ctx, -5000, 600, 10000, 40, 0); paint(ctx, '#b0b0b0', INK, wink());
    ctx.fillStyle = '#4a4e69'; ctx.fillRect(-5000, 640, 10000, 3000);
    ctx.fillStyle = '#ffffff'; for (let x = -5000; x < 5000; x += 400) ctx.fillRect(x, 1000, 200, 30);
    return;
  }
  _drawSetH(ctx, st, cam, f);
};

const _drawPropH = drawProp;
drawProp = function (ctx, a, f) {
  const k = a.s || 1;
  if (a.type === 'hbed') { // hospital bed; a.lift rotates/raises it, a.shake jitters
    ctx.save(); ctx.translate(a.x + (a.shake ? Math.sin(f * 2.7) * a.shake : 0), a.y); ctx.rotate(a.rot || 0); ctx.scale(k, k);
    const iw = wink() / k;
    for (const sx of [-1, 1]) { rr(ctx, sx * 330 - 10, -260, 20, 260, 6); paint(ctx, '#adb5bd', INK, iw); ell(ctx, sx * 330, 0, 26, 26); paint(ctx, '#495057', INK, iw); }
    rr(ctx, -380, -300, 760, 60, 12); paint(ctx, '#ced4da', INK, iw);
    rr(ctx, -360, -360, 720, 80, 30); paint(ctx, '#ffffff', INK, iw);
    rr(ctx, -440, -520, 40, 300, 10); paint(ctx, '#adb5bd', INK, iw); // headboard
    rr(ctx, 400, -440, 40, 220, 10); paint(ctx, '#adb5bd', INK, iw);
    if (a.blanket !== false) { rr(ctx, -120, -390, 480, 110, 40); paint(ctx, '#8ecae6', INK, iw); }
    ell(ctx, -300, -380, 80, 40); paint(ctx, '#ffffff', INK, iw); // pillow
    ctx.restore(); return;
  }
  if (a.type === 'monitor') { // heart monitor on a pole: a.rate (beats/s), a.boom (0..1 explosion)
    ctx.save(); ctx.translate(a.x, a.y); ctx.scale(k, k); const iw = wink() / k;
    rr(ctx, -12, -900, 24, 900, 6); paint(ctx, '#adb5bd', INK, iw); ell(ctx, 0, 0, 120, 26); paint(ctx, '#6c757d', INK, iw);
    const b = a.boom || 0;
    if (b < 0.05) {
      rr(ctx, -230, -1260, 460, 360, 24); paint(ctx, '#3d4451', INK, iw);
      rr(ctx, -200, -1230, 400, 300, 12); paint(ctx, '#0b1d16', INK, iw * 0.6);
      ctx.save(); rr(ctx, -200, -1230, 400, 300, 12); ctx.clip();
      ctx.strokeStyle = '#3cff8f'; ctx.lineWidth = 7; ctx.beginPath();
      const rate = a.rate || 1, amp = Math.min(130, 40 + rate * 9);
      for (let x = -200; x <= 200; x += 4) { const ph = ((x + 200) / 400 * 2 + f / 30 * rate) % 1; const y = ph > 0.42 && ph < 0.5 ? -1080 - amp * Math.sin((ph - 0.42) / 0.08 * Math.PI) : ph > 0.5 && ph < 0.55 ? -1080 + amp * 0.4 * Math.sin((ph - 0.5) / 0.05 * Math.PI) : -1080; x === -200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke(); ctx.restore();
      ctx.fillStyle = rate > 5 ? '#ff4d4d' : '#3cff8f'; ctx.font = '900 54px Arial Black, Arial'; ctx.textAlign = 'right'; ctx.fillText(String(Math.round(60 * rate)), 185, -1170);
      if (rate > 5) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(f * 1.2); ctx.fillStyle = '#ff4d4d'; ctx.font = '900 40px Arial'; ctx.textAlign = 'left'; ctx.fillText('!!!', -185, -1170); ctx.globalAlpha = 1; }
    } else { // broken: blackened shell, cracked screen
      rr(ctx, -230, -1260, 460, 360, 24); paint(ctx, '#2a2a2e', INK, iw);
      ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = iw; for (let i = 0; i < 7; i++) { const an = i / 7 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, -1080); ctx.lineTo(Math.cos(an) * 200, -1080 + Math.sin(an) * 150); ctx.stroke(); }
    }
    ctx.restore(); return;
  }
  if (a.type === 'tree') {
    ctx.save(); ctx.translate(a.x, a.y); ctx.scale(k, k); const iw = wink() / k;
    ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-60, -600, -40, -1300); ctx.lineTo(60, -1300); ctx.quadraticCurveTo(70, -600, 110, 0); ctx.closePath(); paint(ctx, '#8d5a3b', INK, iw);
    ctx.beginPath(); ctx.moveTo(20, -1000); ctx.quadraticCurveTo(300, -1100, 560, -1080); paint(ctx, null, INK, 48 + 2 * iw); ctx.beginPath(); ctx.moveTo(20, -1000); ctx.quadraticCurveTo(300, -1100, 560, -1080); paint(ctx, null, '#8d5a3b', 48);
    for (const [x, y, r] of [[0, -1550, 420], [-330, -1350, 300], [330, -1380, 320], [520, -1220, 220], [-150, -1800, 300], [220, -1780, 280]]) { ell(ctx, x, y, r, r * 0.85); paint(ctx, '#52b788', INK, iw); }
    for (let i = 0; i < 10; i++) { ell(ctx, -400 + hash(i) * 900, -1900 + hash(i + 4) * 700, 26, 20); paint(ctx, '#74c69d'); }
    ctx.restore(); return;
  }
  if (a.type === 'plate') {
    ctx.save(); ctx.translate(a.x, a.y); ctx.scale(k, k); const iw = wink() / k;
    rr(ctx, -500, -300, 1000, 50, 12); paint(ctx, '#d9a066', INK, iw);
    for (const sx of [-1, 1]) { rr(ctx, sx * 430 - 14, -250, 28, 250, 6); paint(ctx, '#b07a4a', INK, iw); }
    ell(ctx, 0, -320, 190, 40); paint(ctx, '#ffffff', INK, iw);
    ell(ctx, -40, -335, 70, 24); paint(ctx, '#f4a261', INK, iw * 0.7); ell(ctx, 50, -330, 60, 20); paint(ctx, '#52b788', INK, iw * 0.7); ell(ctx, 0, -345, 50, 18); paint(ctx, '#fff3b0', INK, iw * 0.7);
    if (a.steam) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 8; for (let i = -1; i <= 1; i++) { ctx.beginPath(); for (let y = 0; y < 160; y += 10) ctx.lineTo(i * 50 + Math.sin(y * 0.05 + f * 0.2 + i) * 14, -380 - y); ctx.stroke(); } }
    rr(ctx, 230, -330, 12, 120, 4); paint(ctx, '#adb5bd', INK, iw * 0.6);
    ctx.restore(); return;
  }
  if (a.type === 'bedhome') { // simple home bed seen from the side
    ctx.save(); ctx.translate(a.x, a.y); ctx.scale(k, k); const iw = wink() / k;
    rr(ctx, -520, -420, 60, 420, 12); paint(ctx, '#7a4a2a', INK, iw); rr(ctx, 460, -300, 60, 300, 12); paint(ctx, '#7a4a2a', INK, iw);
    rr(ctx, -480, -280, 960, 140, 20); paint(ctx, '#9c6644', INK, iw);
    rr(ctx, -470, -350, 940, 90, 30); paint(ctx, '#ffffff', INK, iw);
    ell(ctx, -360, -370, 100, 46); paint(ctx, '#fff3b0', INK, iw);
    if (a.blanket !== false) { rr(ctx, -200, -390, 660, 120, 40); paint(ctx, '#ff8fab', INK, iw); }
    ctx.restore(); return;
  }
  return _drawPropH(ctx, a, f);
};

// fx: glowing heart on the chest, explosion, smoke, cat-carrying etc.
const _drawFxH = drawFx;
drawFx = function (ctx, fx, f) {
  _drawFxH(ctx, fx, f);
  for (const e of fx || []) {
    if (e.type === 'heart') { // e.x,e.y chest; e.r size; e.rate beats/s; e.glow
      const ph = (f / 30 * (e.rate || 1.2)) % 1, beat = ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : ph > 0.2 && ph < 0.3 ? 0.5 * Math.sin((ph - 0.2) / 0.1 * Math.PI) : 0;
      const r = (e.r || 40) * (1 + 0.28 * beat);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r * (3.2 + 1.5 * beat) * (e.glow || 1));
      gr.addColorStop(0, 'rgba(255,90,120,.75)'); gr.addColorStop(0.4, 'rgba(255,60,100,.28)'); gr.addColorStop(1, 'rgba(255,40,80,0)');
      ctx.fillStyle = gr; ctx.fillRect(e.x - r * 6, e.y - r * 6, r * 12, r * 12); ctx.restore();
      heartShape(ctx, e.x, e.y, r); paint(ctx, '#ff3b5c', INK, wink(0.8));
      ell(ctx, e.x - r * 0.35, e.y - r * 0.35, r * 0.18, r * 0.12, -0.6); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
      if (e.rings) for (let i = 0; i < 2; i++) { const t = ((f / 30 * (e.rate || 1.2)) + i * 0.5) % 1; ctx.save(); ctx.globalAlpha = (1 - t) * 0.7; ell(ctx, e.x, e.y, r * (1.2 + t * 4), r * (1.2 + t * 4)); paint(ctx, null, '#ff6b8a', wink(1.2)); ctx.restore(); }
    }
    if (e.type === 'boom') { // e.t 0..1
      const t = clamp(e.t), R = (e.r || 400) * easeOut(t);
      ctx.save(); ctx.globalAlpha = 1 - t * 0.8;
      ctx.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2, rr2 = R * (i % 2 ? 0.55 : 1); ctx.lineTo(e.x + Math.cos(an) * rr2, e.y + Math.sin(an) * rr2); } ctx.closePath(); paint(ctx, '#ffd23f', INK, wink(1.2));
      ctx.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2 + 0.13, rr2 = R * 0.6 * (i % 2 ? 0.6 : 1); ctx.lineTo(e.x + Math.cos(an) * rr2, e.y + Math.sin(an) * rr2); } ctx.closePath(); paint(ctx, '#ff6b35');
      for (let i = 0; i < 14; i++) { const an = hash(i) * Math.PI * 2, d = R * (0.8 + hash(i + 5) * 0.9); ctx.save(); ctx.translate(e.x + Math.cos(an) * d, e.y + Math.sin(an) * d + t * t * 300); ctx.rotate(f * 0.3 + i); rr(ctx, -16, -10, 32, 20, 4); paint(ctx, ['#3d4451', '#adb5bd', '#3cff8f'][i % 3], INK, wink(0.5)); ctx.restore(); }
      ctx.restore();
    }
    if (e.type === 'smoke') { for (let i = 0; i < 6; i++) { const t = ((f - (e.f0 || 0)) * 0.012 + i / 6) % 1; ctx.save(); ctx.globalAlpha = (1 - t) * 0.6 * (e.k == null ? 1 : e.k); ell(ctx, e.x + Math.sin(i * 2 + f * 0.04) * 40, e.y - t * 500, 60 + t * 120, 50 + t * 100); paint(ctx, '#8d8f9a'); ctx.restore(); } }
    if (e.type === 'foam') { for (let i = 0; i < (e.n || 12); i++) { const x = e.x + (hash(i) - 0.5) * (e.w || 300), y = e.y + (hash(i + 3) - 0.5) * (e.h || 160) + Math.sin(f * 0.1 + i) * 6, r = 30 + hash(i + 7) * 40; ell(ctx, x, y, r, r * 0.9); paint(ctx, '#ffffff', INK, wink(0.5)); ell(ctx, x - r * 0.3, y - r * 0.3, r * 0.2, r * 0.15); ctx.fillStyle = '#cfefff'; ctx.fill(); } }
    if (e.type === 'zzz') { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = wink(0.8); ctx.font = '900 80px Arial Black, Arial'; for (let i = 0; i < 3; i++) { const t = ((f * 0.02) + i / 3) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.strokeText('z', e.x + t * 120 + i * 10, e.y - t * 220); ctx.fillText('z', e.x + t * 120 + i * 10, e.y - t * 220); } ctx.restore(); }
    if (e.type === 'pull') { // dotted pull line from the chest toward a target
      ctx.save(); ctx.strokeStyle = 'rgba(255,90,120,.85)'; ctx.lineWidth = wink(2); ctx.setLineDash([30, 26]); ctx.lineDashOffset = -f * 8; ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.lineTo(e.x1, e.y1); ctx.stroke(); ctx.restore();
    }
  }
};

// screen-space tags (time stamps)
function drawScreen(items) {
  const g = CTX; g.setTransform(1, 0, 0, 1, 0, 0);
  for (const it of items || []) {
    const k = it.k == null ? 1 : it.k; if (k <= 0.01) continue;
    g.save(); g.translate(W / 2, it.y || 230); g.scale(k, k); g.rotate(-0.04);
    g.font = '900 86px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(it.text).width + 90;
    rr(g, -w / 2, -72, w, 144, 30); paint(g, it.bg || '#ffd23f', INK, 9);
    g.fillStyle = it.col || '#1c1222'; g.fillText(it.text, 0, 6);
    g.restore();
  }
}
