// Efeitos de luta "sem estado" (tudo é função do tempo t, então qualquer quadro pode ser renderizado
// direto, em qualquer ordem): poeira/fumaça, destroços de asfalto, cacos de vidro, faíscas,
// clarão, onda de choque, cratera com rachaduras, buraco na fachada, anéis de aura dourada
// e tremida de câmera.
//
//   const E = criarEfeitos(ctx)
//   E.poeira(t0, [x,y,z], { n, raio, vida, tam, cor, sobe, dir:[x,y,z], vel })
//   E.detritos(t0, pos, { n, vel, cima, tam, cor, dir, espalha })
//   E.vidro(t0, pos, { n, normal:[x,y,z], vel, tam })
//   E.faiscas(t0, pos, { n, vel, cor })
//   E.clarao(t0, pos, { tam, cor, vida })
//   E.choque(t0, pos, { raio, vida, normal:[x,y,z] | 'camera', cor, esp })
//   E.cratera(t0, pos, { raio, placas })      (fica até o fim)
//   E.buraco(t0, pos, normal, { raio })       (rachadura em teia + buraco escuro numa fachada; fica)
//   E.aura(t0, t1, alvoFn, { cor, tam })      (anéis dourados saindo do personagem)
//   E.tremor(t0, forca, vida)
//   E.atualizar(t, camera)  -> chame todo quadro (depois de posicionar a câmera)
//   E.tremida(t) -> [dx,dy,dz] para somar na câmera
import * as THREE from 'three';

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

let sem = 3; const r = () => ((sem = (sem * 1664525 + 1013904223) >>> 0) / 4294967296);
/** Nuvem de fumaça fofa (vários blocos sobrepostos, mais clara em cima). */
function texFumaca(v) {
  sem = 11 + v * 97;
  return canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2, d = r() * 62, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.85, rr = 34 + r() * 40;
      const sh = y < 128 ? 255 : 228;
      const gr = g.createRadialGradient(x - rr * 0.25, y - rr * 0.3, rr * 0.1, x, y, rr);
      gr.addColorStop(0, `rgba(${sh},${sh},${sh},0.95)`); gr.addColorStop(0.6, `rgba(${sh - 25},${sh - 25},${sh - 22},0.75)`); gr.addColorStop(1, 'rgba(200,200,200,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
    }
    // borda suave
    const id = g.getImageData(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 128, y - 128) / 128; if (d > 0.75) id.data[(y * w + x) * 4 + 3] *= Math.max(0, 1 - (d - 0.75) / 0.25); }
    g.putImageData(id, 0, 0);
  });
}
function texBrilho() {
  return canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
}
function texAnel(esp = 0.1) {
  return canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1 - esp * 2, 'rgba(255,255,255,0)'); gr.addColorStop(1 - esp, 'rgba(255,255,255,1)'); gr.addColorStop(0.985, 'rgba(255,255,255,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
}
/** Rachaduras radiais no chão (centro escuro afundado + trincas). */
function texCratera() {
  sem = 5;
  return canvasTex(1024, 1024, (g, w, h) => {
    const c = 512;
    const gr = g.createRadialGradient(c, c, 0, c, c, 300); gr.addColorStop(0, 'rgba(20,20,24,.85)'); gr.addColorStop(0.45, 'rgba(40,40,46,.7)'); gr.addColorStop(0.8, 'rgba(60,60,66,.35)'); gr.addColorStop(1, 'rgba(60,60,66,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(c, c, 300, 0, 7); g.fill();
    g.strokeStyle = 'rgba(15,15,18,.95)'; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      let a = (i / 26) * Math.PI * 2 + r() * 0.2, x = c + Math.cos(a) * 60, y = c + Math.sin(a) * 60, wdt = 9;
      g.lineWidth = wdt; g.beginPath(); g.moveTo(x, y);
      const L = 260 + r() * 230;
      for (let s = 0; s < L; s += 18) { a += (r() - 0.5) * 0.5; x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); if (r() < 0.12) { g.stroke(); wdt *= 0.8; g.lineWidth = wdt; g.beginPath(); g.moveTo(x, y); } }
      g.stroke();
    }
    // anéis concêntricos (teia)
    for (let k = 1; k <= 4; k++) { g.lineWidth = 5 - k * 0.8; g.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.15) { const rr = k * 85 + (r() - 0.5) * 30; const x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr; a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  });
}
/** Vidro estilhaçado em teia, com buraco escuro no meio. */
function texBuraco() {
  sem = 9;
  return canvasTex(1024, 1024, (g, w, h) => {
    const c = 512;
    g.fillStyle = 'rgba(12,14,20,.96)'; g.beginPath(); for (let a = 0; a <= Math.PI * 2; a += 0.3) { const rr = 150 + r() * 70; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.fill();
    g.fillStyle = 'rgba(90,100,115,.6)'; g.beginPath(); for (let a = 0; a <= Math.PI * 2; a += 0.3) { const rr = 230 + r() * 60; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } for (let a = Math.PI * 2; a >= 0; a -= 0.3) { const rr = 170; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.fill();
    g.strokeStyle = 'rgba(235,245,255,.95)'; g.lineCap = 'round';
    for (let i = 0; i < 30; i++) { let a = (i / 30) * Math.PI * 2, x = c + Math.cos(a) * 180, y = c + Math.sin(a) * 180; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 300; s += 20) { a += (r() - 0.5) * 0.25; x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); } g.stroke(); }
    for (let k = 1; k <= 5; k++) { g.lineWidth = 3; g.beginPath(); for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.2) { const rr = 180 + k * 55 + (r() - 0.5) * 30; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.stroke(); }
  });
}

export function criarEfeitos(ctx, { nFumaca = 900, nDetritos = 700, nVidro = 700, nFaisca = 260, nBrilho = 40, nAnel = 40 } = {}) {
  const { cena } = ctx;
  const eventos = [];
  const tremores = [];
  const g = new THREE.Group(); cena.add(g);
  const fumTex = [0, 1, 2, 3].map(texFumaca);
  const brilho = texBrilho(), anelTex = texAnel(0.08), anelGrosso = texAnel(0.2);

  // ---- pools ----
  const fumaca = Array.from({ length: nFumaca }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumTex[i % 4], transparent: true, depthWrite: false, fog: true })); s.visible = false; g.add(s); return s; });
  const geoPedra = new THREE.IcosahedronGeometry(0.5, 0);
  const detr = new THREE.InstancedMesh(geoPedra, new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95, flatShading: true }), nDetritos);
  detr.castShadow = true; detr.frustumCulled = false; g.add(detr);
  const geoCaco = new THREE.BufferGeometry(); geoCaco.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.4, 0, 0.55, -0.3, 0, -0.1, 0.6, 0], 3)); geoCaco.computeVertexNormals();
  const vid = new THREE.InstancedMesh(geoCaco, new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.85, side: THREE.DoubleSide, emissive: '#5A8FC8', emissiveIntensity: 0.35 }), nVidro);
  vid.frustumCulled = false; g.add(vid);
  const fais = Array.from({ length: nFaisca }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilho, color: '#FFC24A', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; g.add(s); return s; });
  const brilhos = Array.from({ length: nBrilho }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilho, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; g.add(s); return s; });
  const aneis = Array.from({ length: nAnel }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: anelTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.visible = false; g.add(m); return m; });
  const aneisFum = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: anelGrosso, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: '#E8E4DC' })); m.visible = false; g.add(m); return m; });
  const crTex = texCratera(), buTex = texBuraco();
  const decais = [];
  const placaMat = new THREE.MeshStandardMaterial({ color: '#73767E', roughness: 0.95, flatShading: true });

  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), COR = new THREE.Color();
  const v3 = (a) => new THREE.Vector3(...a);

  const E = {
    poeira(t0, pos, o = {}) { eventos.push({ tipo: 'poeira', t0, pos: v3(pos), n: 30, raio: 6, vida: 2.6, tam: 3.5, cor: '#D9D5CC', sobe: 2, vel: 1, dir: null, chao: true, ...o, id: eventos.length }); },
    detritos(t0, pos, o = {}) { eventos.push({ tipo: 'detritos', t0, pos: v3(pos), n: 40, vel: 10, cima: 9, tam: 0.35, cor: '#6E6F74', dir: null, espalha: 1, vida: 4, ...o, id: eventos.length }); },
    vidro(t0, pos, o = {}) { eventos.push({ tipo: 'vidro', t0, pos: v3(pos), n: 80, normal: [0, 0, 1], vel: 9, tam: 0.6, vida: 5, espalha: 1, ...o, id: eventos.length }); },
    faiscas(t0, pos, o = {}) { eventos.push({ tipo: 'faiscas', t0, pos: v3(pos), n: 40, vel: 14, cor: '#FFC24A', vida: 0.7, ...o, id: eventos.length }); },
    clarao(t0, pos, o = {}) { eventos.push({ tipo: 'clarao', t0, pos: typeof pos === 'function' ? pos : v3(pos), tam: 8, cor: '#FFF4D0', vida: 0.35, ...o, id: eventos.length }); },
    choque(t0, pos, o = {}) { eventos.push({ tipo: 'choque', t0, pos: v3(pos), raio: 14, vida: 0.6, normal: [0, 1, 0], cor: '#FFFFFF', fumaca: false, ...o, id: eventos.length }); },
    cratera(t0, pos, o = {}) {
      const e = { tipo: 'cratera', t0, pos: v3(pos), raio: 6, placas: 10, ...o, id: eventos.length };
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: crTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.rotation.x = -Math.PI / 2; m.position.copy(e.pos).setY(e.pos.y + 0.03); m.renderOrder = 1; m.visible = false; g.add(m); e.decal = m;
      e.pl = Array.from({ length: e.placas }, (_, i) => { const p = new THREE.Mesh(new THREE.BoxGeometry(1, 0.35, 1), placaMat); p.castShadow = true; p.receiveShadow = true; p.visible = false; g.add(p); return p; });
      eventos.push(e); decais.push(e);
    },
    buraco(t0, pos, normal, o = {}) {
      const e = { tipo: 'buraco', t0, pos: v3(pos), normal: v3(normal).normalize(), raio: 7, ...o, id: eventos.length };
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: buTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.position.copy(e.pos).addScaledVector(e.normal, 0.06); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), e.normal); m.visible = false; g.add(m); e.decal = m;
      eventos.push(e); decais.push(e);
    },
    aura(t0, t1, alvo, o = {}) { eventos.push({ tipo: 'aura', t0, t1, alvo, cor: '#FFC93C', tam: 2.4, ritmo: 0.22, ...o, id: eventos.length }); },
    tremor(t0, forca = 0.3, vida = 0.5) { tremores.push({ t0, forca, vida }); },
    tremida(t) {
      let x = 0, y = 0, z = 0;
      for (const s of tremores) { const d = t - s.t0; if (d < 0 || d > s.vida) continue; const k = s.forca * Math.pow(1 - d / s.vida, 2); x += Math.sin(t * 91 + s.t0) * k; y += Math.sin(t * 77 + 1.3 + s.t0) * k; z += Math.sin(t * 63 + 2.1) * k * 0.5; }
      return [x, y, z];
    },
    atualizar(t, camera) {
      let iF = 0, iD = 0, iV = 0, iS = 0, iB = 0, iA = 0, iAF = 0;
      const camPos = camera.position;
      for (const e of eventos) {
        const d = t - e.t0;
        if (e.tipo === 'cratera') {
          const on = d >= 0; e.decal.visible = on;
          if (on) { const k = Math.min(1, d / 0.12); e.decal.scale.setScalar(e.raio * 2 * (0.4 + 0.6 * k)); }
          e.pl.forEach((p, i) => {
            p.visible = on; if (!on) return;
            const a = hash(e.id, i) * Math.PI * 2, dd = e.raio * (0.25 + 0.45 * hash(e.id, i + 50)), s = Math.min(1.6, e.raio * (0.08 + 0.1 * hash(e.id, i + 90)));
            const sobe = Math.min(1, d / 0.1);
            p.position.set(e.pos.x + Math.cos(a) * dd, e.pos.y + 0.05 + s * 0.2 * sobe, e.pos.z + Math.sin(a) * dd);
            p.scale.set(s, 1 + s * 0.3, s * 0.8);
            p.rotation.set((hash(e.id, i + 7) - 0.5) * 0.9 * sobe, a, (0.25 + 0.35 * hash(e.id, i + 3)) * sobe * (i % 2 ? 1 : -1));
          });
          continue;
        }
        if (e.tipo === 'buraco') { const on = d >= 0; e.decal.visible = on; if (on) e.decal.scale.setScalar(e.raio * 2 * Math.min(1, 0.5 + d / 0.15)); continue; }
        if (e.tipo === 'aura') {
          if (t < e.t0 || t > e.t1) continue;
          const c = e.alvo(); const k = Math.min(1, (t - e.t0) / 0.2) * Math.min(1, (e.t1 - t) / 0.2);
          for (let j = 0; j < 4; j++) {
            const fase = ((t - e.t0) / e.ritmo + j / 4) % 1;
            const m = aneis[iA++]; if (!m) break;
            m.visible = true; m.position.copy(c); m.quaternion.copy(camera.quaternion);
            m.scale.setScalar(e.tam * (0.4 + fase * 1.6)); m.material.color.set(e.cor); m.material.opacity = k * (1 - fase) * 0.9;
          }
          const b = brilhos[iB++]; if (b) { b.visible = true; b.position.copy(c); b.scale.setScalar(e.tam * 1.6 * (1 + 0.1 * Math.sin(t * 30))); b.material.color.set(e.cor); b.material.opacity = 0.55 * k; }
          continue;
        }
        if (d < 0) continue;
        if (e.tipo === 'poeira') {
          if (d > e.vida) continue;
          for (let i = 0; i < e.n; i++) {
            const s = fumaca[iF++]; if (!s) break;
            const atraso = hash(e.id, i + 400) * 0.18 * (e.atraso ?? 1); const dl = d - atraso; if (dl < 0) { s.visible = false; continue; }
            const a = hash(e.id, i) * Math.PI * 2, el = hash(e.id, i + 1000);
            let dir;
            if (e.dir) { dir = v3(e.dir).normalize(); const esp = 0.9; V.set(Math.cos(a) * el * esp, (hash(e.id, i + 77) - 0.3) * esp, Math.sin(a) * el * esp); dir.add(V).normalize(); }
            else dir = new THREE.Vector3(Math.cos(a), e.chao ? 0.08 + el * 0.25 : (el - 0.5) * 1.6, Math.sin(a)).normalize();
            const alcance = e.raio * (0.45 + 0.55 * hash(e.id, i + 2000)) * e.vel;
            const k = 1 - Math.exp(-dl * 3.2);
            s.position.copy(e.pos).addScaledVector(dir, alcance * k);
            s.position.y += e.sobe * dl * (0.4 + hash(e.id, i + 3000)) + 0.4;
            const tam = e.tam * (0.55 + 0.7 * hash(e.id, i + 5000)) * (0.45 + 0.9 * k + dl * 0.18);
            s.scale.setScalar(tam);
            const vida = e.vida * (0.75 + 0.25 * hash(e.id, i + 6000));
            const op = Math.min(1, dl / 0.06) * Math.max(0, 1 - Math.pow(dl / vida, 1.6));
            s.material.opacity = op * (e.opac ?? 0.92);
            s.material.rotation = hash(e.id, i + 7000) * 6 + dl * (hash(e.id, i + 8000) - 0.5);
            const luz = 0.82 + 0.18 * hash(e.id, i + 9000);
            s.material.color.set(e.cor).multiplyScalar(luz);
            s.visible = op > 0.01;
          }
        } else if (e.tipo === 'detritos' || e.tipo === 'vidro') {
          if (d > e.vida) continue;
          const vidro = e.tipo === 'vidro';
          const n0 = vidro ? v3(e.normal).normalize() : null;
          for (let i = 0; i < e.n; i++) {
            const idx = vidro ? iV++ : iD++; const pool = vidro ? vid : detr; if (idx >= pool.count) break;
            const a = hash(e.id, i) * Math.PI * 2, u = hash(e.id, i + 11), w = hash(e.id, i + 22);
            let vx, vy, vz;
            if (vidro) {
              const lado = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
              const tq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n0); lado.applyQuaternion(tq);
              const sp = e.vel * (0.3 + 0.9 * u);
              vx = n0.x * sp + lado.x * sp * 0.7 * e.espalha; vy = n0.y * sp + lado.y * sp * 0.7 * e.espalha + 2; vz = n0.z * sp + lado.z * sp * 0.7 * e.espalha;
            } else if (e.dir) {
              const dv = v3(e.dir).normalize(); const sp = e.vel * (0.5 + 0.8 * u);
              vx = dv.x * sp + Math.cos(a) * e.vel * 0.45 * e.espalha; vy = dv.y * sp + e.cima * w; vz = dv.z * sp + Math.sin(a) * e.vel * 0.45 * e.espalha;
            } else { const sp = e.vel * (0.3 + 0.8 * u); vx = Math.cos(a) * sp; vz = Math.sin(a) * sp; vy = e.cima * (0.4 + 0.8 * w); }
            const gr = vidro ? 9.8 * 0.8 : 22;
            let x = e.pos.x + vx * d, y = e.pos.y + vy * d - 0.5 * gr * d * d, z = e.pos.z + vz * d;
            const tam = e.tam * (0.35 + 1.1 * Math.pow(hash(e.id, i + 33), 2));
            let parado = false;
            if (y < tam * 0.3) {
              // tocou o chão: para (calcula o tempo do toque)
              const A = 0.5 * gr, B = -vy, C = (tam * 0.3) - e.pos.y; const tc = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
              x = e.pos.x + vx * tc * 1.15; z = e.pos.z + vz * tc * 1.15; y = tam * 0.3; parado = true;
            }
            const rot = parado ? 1 : d;
            E3.set(hash(e.id, i + 44) * 6 + rot * 9 * (u - 0.5), hash(e.id, i + 55) * 6 + rot * 7, hash(e.id, i + 66) * 6 + rot * 8 * (w - 0.5));
            Q.setFromEuler(E3);
            const some = vidro && parado ? Math.max(0, 1 - (d - 1.5) / 1.5) : 1;
            S.set(tam, vidro ? tam : tam * (0.6 + 0.5 * w), tam * (0.7 + 0.5 * u)).multiplyScalar(some);
            M4.compose(V.set(x, y, z), Q, S); pool.setMatrixAt(idx, M4);
            if (vidro) { const bril = 0.65 + 0.6 * Math.abs(Math.sin(d * 9 + i)); COR.setRGB(0.72 * bril, 0.88 * bril, 1.0 * bril); }
            else COR.set(e.cor).multiplyScalar(0.75 + 0.45 * hash(e.id, i + 77));
            pool.setColorAt(idx, COR);
          }
        } else if (e.tipo === 'faiscas') {
          if (d > e.vida) continue;
          for (let i = 0; i < e.n; i++) {
            const s = fais[iS++]; if (!s) break;
            const a = hash(e.id, i) * Math.PI * 2, el = (hash(e.id, i + 5) - 0.3) * 1.6, sp = e.vel * (0.4 + hash(e.id, i + 9));
            const dir = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
            s.position.copy(e.pos).addScaledVector(dir, sp * d); s.position.y -= 6 * d * d;
            const vida = e.vida * (0.5 + 0.5 * hash(e.id, i + 13));
            s.visible = d < vida; s.scale.setScalar(0.35 * (1 - d / vida) + 0.08); s.material.color.set(e.cor); s.material.opacity = 1;
          }
        } else if (e.tipo === 'clarao') {
          if (d > e.vida) continue;
          const b = brilhos[iB++]; if (!b) continue;
          const k = d / e.vida;
          b.visible = true; b.position.copy(typeof e.pos === 'function' ? e.pos() : e.pos); b.scale.setScalar(e.tam * (0.6 + 0.8 * Math.sqrt(k))); b.material.color.set(e.cor); b.material.opacity = 1 - k;
        } else if (e.tipo === 'choque') {
          if (d > e.vida) continue;
          const k = d / e.vida;
          const m = e.fumaca ? aneisFum[iAF++] : aneis[iA++]; if (!m) continue;
          m.visible = true; m.position.copy(e.pos);
          if (e.normal === 'camera') m.quaternion.copy(camera.quaternion); else m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(e.normal).normalize());
          m.scale.setScalar(e.raio * 2 * (0.15 + 0.85 * (1 - Math.pow(1 - k, 3))));
          m.material.color.set(e.cor); m.material.opacity = (1 - k) * (e.fumaca ? 0.75 : 0.95);
        }
      }
      for (; iF < fumaca.length; iF++) fumaca[iF].visible = false;
      for (; iS < fais.length; iS++) fais[iS].visible = false;
      for (; iB < brilhos.length; iB++) brilhos[iB].visible = false;
      for (; iA < aneis.length; iA++) aneis[iA].visible = false;
      for (; iAF < aneisFum.length; iAF++) aneisFum[iAF].visible = false;
      M4.makeScale(0, 0, 0);
      for (let k = iD; k < detr.count; k++) detr.setMatrixAt(k, M4);
      for (let k = iV; k < vid.count; k++) vid.setMatrixAt(k, M4);
      detr.instanceMatrix.needsUpdate = true; vid.instanceMatrix.needsUpdate = true;
      if (detr.instanceColor) detr.instanceColor.needsUpdate = true;
      if (vid.instanceColor) vid.instanceColor.needsUpdate = true;
    },
  };
  return E;
}

/** Camada 2D por cima do vídeo: linhas de velocidade, quadro de impacto (negativo), clarão branco, vinheta. */
export const overlay = {
  linhas(t, forca = 1, cx = 50, cy = 50, cor = '255,255,255') {
    if (forca <= 0) return '';
    const n = 46; let s = '';
    const f = Math.floor(t * 30);
    for (let i = 0; i < n; i++) {
      const a = hash(f, i) * Math.PI * 2, r0 = 38 + hash(f, i + 99) * 22, r1 = r0 + 18 + hash(f, i + 199) * 40;
      const w = 0.25 + hash(f, i + 299) * 0.7;
      s += `<polygon points="${cx + Math.cos(a) * r1 * 1.8},${cy + Math.sin(a) * r1} ${cx + Math.cos(a + w * 0.02) * r0 * 1.8},${cy + Math.sin(a + w * 0.02) * r0} ${cx + Math.cos(a - w * 0.02) * r0 * 1.8},${cy + Math.sin(a - w * 0.02) * r0}" fill="rgba(${cor},${0.55 * forca})"/>`;
    }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${s}</svg>`;
  },
  /** linhas retas de movimento (horizontais, inclinadas) */
  riscos(t, forca = 1, ang = 0, cor = '255,255,255') {
    if (forca <= 0) return '';
    const f = Math.floor(t * 30); let s = '';
    for (let i = 0; i < 28; i++) { const y = hash(f, i) * 100, x = hash(f, i + 50) * 120 - 20, L = 15 + hash(f, i + 80) * 45; s += `<rect x="${x}" y="${y}" width="${L}" height="${0.18 + hash(f, i + 120) * 0.35}" fill="rgba(${cor},${0.6 * forca})"/>`; }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(${ang}deg) scale(1.4)">${s}</svg>`;
  },
  negativo: () => `<div style="position:absolute;inset:0;background:#fff;mix-blend-mode:difference"></div>`,
  flash: (op, cor = '#fff') => (op > 0.01 ? `<div style="position:absolute;inset:0;background:${cor};opacity:${op}"></div>` : ''),
  vinheta: (k = 0.45) => `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${k}) 100%)"></div>`,
  /** traços dourados diagonais cruzando a tela */
  dourados(t, t0, n = 7) {
    const d = t - t0; if (d < 0 || d > 0.9) return '';
    let s = '';
    for (let i = 0; i < n; i++) { const y0 = hash(i, 3) * 100, ang = -18 + hash(i, 4) * 36, k = Math.min(1, d / 0.15), op = Math.max(0, 1 - d / 0.9); const x1 = -10 + k * 130; s += `<line x1="-10" y1="${y0}" x2="${x1}" y2="${y0 + Math.tan(ang * Math.PI / 180) * (x1 + 10)}" stroke="rgba(255,205,70,${op})" stroke-width="${0.35 + hash(i, 5) * 0.5}"/>`; }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${s}</svg>`;
  },
};
