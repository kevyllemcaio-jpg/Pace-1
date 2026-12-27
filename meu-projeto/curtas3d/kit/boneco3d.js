// Boneco 3D "brinquedo": cabeça lisa e brilhante, cabelo espetado de verdade, faixa nos olhos, gola alta.
// Usado pelo motor quando a pessoa tem o.tipo === "3d". Altura ~1,7 m com scale 1.
// o: { skin, hair, jacket, pants, boots, iris, venda (0 = nos olhos, 1 = tirada, null = sem), cabelo: "espetado"|"curto" }
// opts: { mode: "stand"|"stroll", phase, pose: "up"|"abre"|"point"|"cheeks"|"hold", expr: "smile"|"neutral"|"shock", look }
import * as THREE from "three";

const MATS = new Map();
const mat = (cor, rough = 0.45, extra = {}) => { const k = cor + "|" + rough + JSON.stringify(extra); let m = MATS.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: cor, roughness: rough, metalness: 0, emissive: cor, emissiveIntensity: 0.32, ...extra }); MATS.set(k, m); } return m; };
const G = {
  esfera: new THREE.SphereGeometry(1, 48, 32),
  capsula: new THREE.CapsuleGeometry(1, 1, 10, 20),
  cone: new THREE.ConeGeometry(1, 1, 14),
  cil: new THREE.CylinderGeometry(1, 1, 1, 40, 1, true),
  cilF: new THREE.CylinderGeometry(1, 1, 1, 40),
  disco: new THREE.CircleGeometry(1, 32),
  toro: new THREE.TorusGeometry(1, 0.22, 12, 32, Math.PI),
};
const M = (geo, m, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; return o; };

const HEAD_Y = 1.42, HEAD_R = 0.27;

export class Boneco3D {
  constructor(parent) {
    this.g = new THREE.Group(); parent.add(this.g); this.key = null;
  }
  build(o) {
    const k = JSON.stringify(o); if (k === this.key) return; this.key = k;
    while (this.g.children.length) this.g.remove(this.g.children[0]);
    const g = this.g, skin = mat(o.skin || "#f0c49a", 0.32), jaq = mat(o.jacket || "#1b1830", 0.55), cal = mat(o.pants || o.jacket || "#16142a", 0.6), bota = mat(o.boots || "#0c0c14", 0.4), cab = mat(o.hair || "#f4f6fb", 0.5);
    // corpo
    this.tronco = M(G.capsula, jaq, 0.2, 0.2, 0.16); this.tronco.position.y = 0.86; g.add(this.tronco); // capsula: altura total = 1+2r -> escala y
    this.tronco.scale.set(0.2, 0.28, 0.15);
    const gola = M(G.cilF, jaq, 0.15, 0.17, 0.15); gola.position.y = 1.1; g.add(gola);
    const fecho = M(G.cilF, mat("#0a0912", 0.5), 0.006, 0.42, 0.006); fecho.position.set(0, 0.88, 0.15); g.add(fecho);
    // cabeça
    this.cab = new THREE.Group(); this.cab.position.y = HEAD_Y; g.add(this.cab);
    this.cab.add(M(G.esfera, skin, HEAD_R, HEAD_R * 0.96, HEAD_R * 0.95));
    // rosto (boca + olhos)
    this.boca = M(G.toro, mat("#2a1418", 0.5), 0.055, 0.055, 0.03); this.boca.rotation.z = Math.PI; this.boca.position.set(0, -0.11, HEAD_R * 0.9); this.boca.rotation.x = -0.25; this.cab.add(this.boca);
    this.olhos = new THREE.Group(); this.cab.add(this.olhos);
    for (const s of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(s * 0.095, 0.0, HEAD_R * 0.93); e.rotation.y = s * 0.33; e.rotation.x = -0.05;
      e.add(M(G.esfera, mat("#ffffff", 0.2), 0.058, 0.066, 0.025));
      const iris = M(G.esfera, mat(o.iris || "#3b2618", 0.15, o.iris ? { emissive: o.iris, emissiveIntensity: 0.55 } : {}), 0.04, 0.046, 0.02); iris.position.z = 0.012; e.add(iris);
      const pup = M(G.esfera, mat("#05060c", 0.1), 0.019, 0.022, 0.012); pup.position.z = 0.024; e.add(pup);
      const br = M(G.esfera, mat("#ffffff", 0.1, { emissive: "#ffffff", emissiveIntensity: 0.6 }), 0.009, 0.009, 0.006); br.position.set(0.014, 0.018, 0.03); e.add(br);
      this.olhos.add(e);
    }
    // marcas no rosto e segundo par de olhos (Sukuna)
    if (o.marcas) { const tinta = mat("#0a0a0f", 0.6, { emissiveIntensity: 0 });
      for (const s of [-1, 1]) { for (const [y, w] of [[-0.075, 0.07], [-0.105, 0.055]]) { const t = M(G.esfera, tinta, w, 0.008, 0.01); t.position.set(s * 0.13, y, HEAD_R * 0.83); t.rotation.y = s * 0.5; this.cab.add(t); } }
      const t = M(G.esfera, tinta, 0.05, 0.008, 0.01); t.position.set(0, 0.16, HEAD_R * 0.82); t.rotation.x = -0.5; this.cab.add(t); }
    if (o.olhos4) for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.16, -0.035, HEAD_R * 0.86); e.rotation.y = s * 0.6;
      e.add(M(G.esfera, mat("#ffffff", 0.2), 0.03, 0.022, 0.012)); const ir = M(G.esfera, mat(o.iris, 0.15, { emissive: o.iris, emissiveIntensity: 0.6 }), 0.02, 0.016, 0.01); ir.position.z = 0.007; e.add(ir); this.cab.add(e); }
    if (o.cachecol) { const c = M(new THREE.TorusGeometry(0.17, 0.06, 12, 30), mat(o.cachecol, 0.7), 1, 1, 1); c.rotation.x = Math.PI / 2; c.position.y = 1.13; g.add(c); const p2 = M(G.capsula, mat(o.cachecol, 0.7), 0.05, 0.1, 0.03); p2.position.set(0.1, 0.98, 0.14); p2.rotation.z = 0.2; g.add(p2); }
    // faixa nos olhos (cilindro aberto em volta da cabeça)
    this.faixa = M(G.cilF, mat("#0b0b10", 0.75), HEAD_R * 1.03, 0.1, HEAD_R * 1.0); this.faixa.position.y = 0.0; this.cab.add(this.faixa);
    // cabelo
    this.cabelo = new THREE.Group(); this.cab.add(this.cabelo);
    const calota = M(G.esfera, cab, HEAD_R * 1.04, HEAD_R * 0.8, HEAD_R * 1.02); calota.position.set(0, 0.07, -0.012); this.cabelo.add(calota);
    if (o.cabelo === "curto") {
      let n = 0; calota.scale.set(HEAD_R * 1.05, HEAD_R * 0.78, HEAD_R * 1.04);
      for (let i = 0; i < 26; i++) { const az = i * 2.4, e = 0.25 + (i % 5) * 0.28; const dir = new THREE.Vector3(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)); if (dir.z > 0.6 && dir.y < 0.5) continue;
        const len = 0.12 + (i % 3) * 0.03, c = M(G.cone, cab, 0.06, len, 0.06); const pos = dir.clone().multiplyScalar(HEAD_R * 0.9); pos.y += 0.06; c.position.copy(pos);
        const up = dir.clone(); up.z -= 0.6; up.y += 0.4; up.normalize(); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); c.translateY(len * 0.4); this.cabelo.add(c); n++; }
      for (const x of [-0.1, 0.02, 0.13]) { const c = M(G.cone, cab, 0.055, 0.16, 0.04); c.position.set(x, 0.17, HEAD_R * 0.78); c.rotation.set(-0.9, 0, -x); this.cabelo.add(c); }
    } else if ((o.cabelo || "espetado") === "espetado") {
      let n = 0;
      for (let anel = 0; anel < 4; anel++) {
        const qtd = [1, 7, 11, 13][anel], el = [90, 62, 34, 10][anel];
        for (let i = 0; i < qtd; i++) {
          const az = (i / qtd) * Math.PI * 2 + anel * 0.4, e = THREE.MathUtils.degToRad(el);
          const dir = new THREE.Vector3(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az));
          if (dir.z > 0.55 && dir.y < 0.45) continue; // deixa a testa livre
          const len = 0.2 + ((n * 37) % 10) / 100 + (anel === 0 ? 0.06 : 0), base = 0.075 + ((n * 13) % 4) / 200;
          const c = M(G.cone, cab, base, len, base); n++;
          const pos = dir.clone().multiplyScalar(HEAD_R * 0.86); pos.y += 0.06; c.position.copy(pos);
          const up = dir.clone(); up.y += 0.55; up.normalize(); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
          c.translateY(len * 0.42); this.cabelo.add(c);
        }
      }
      // franja caindo na testa
      for (const [x, r] of [[-0.12, 0.35], [0, 0.05], [0.12, -0.3]]) { const c = M(G.cone, cab, 0.07, 0.2, 0.05); c.position.set(x, 0.12, HEAD_R * 0.82); c.rotation.set(2.6, 0, r); this.cabelo.add(c); }
    }
    // braços e pernas (grupos com pivô no ombro/quadril)
    const membro = (m, r, comp, mao) => { const piv = new THREE.Group(); const c = M(G.capsula, m, r, comp / 2, r); c.position.y = -comp / 2 - r * 0.5; piv.add(c); const ponta = M(G.esfera, mao, r * 1.35, r * (mao === bota ? 0.9 : 1.35), r * (mao === bota ? 2.0 : 1.35)); ponta.position.set(0, -comp - r * 1.2, mao === bota ? r * 0.9 : 0); piv.add(ponta); return piv; };
    this.bE = membro(jaq, 0.058, 0.4, skin); this.bE.position.set(-0.23, 1.02, 0); g.add(this.bE);
    this.bD = membro(jaq, 0.058, 0.4, skin); this.bD.position.set(0.23, 1.02, 0); g.add(this.bD);
    this.pE = membro(cal, 0.072, 0.44, bota); this.pE.position.set(-0.095, 0.6, 0); g.add(this.pE);
    this.pD = membro(cal, 0.072, 0.44, bota); this.pD.position.set(0.095, 0.6, 0); g.add(this.pD);
  }
  pose(o, opts = {}) {
    const ph = opts.phase || 0, anda = opts.mode === "stroll" ? 1 : 0, sw = Math.sin(ph * 2.2) * 0.55 * anda;
    this.pE.rotation.set(sw, 0, 0.03); this.pD.rotation.set(-sw, 0, -0.03);
    this.g.children.forEach((c) => {}); this.g.position.y = Math.abs(Math.sin(ph * 2.2)) * 0.03 * anda;
    const P = { // [ombroE x,z , ombroD x,z] em radianos: z abre lateral, x leva pra frente
      up: [[-0.2, -2.6], [-0.2, 2.6]], abre: [[0, -1.35], [0, 1.35]], hold: [[-0.9, -0.9], [-0.9, 0.9]],
      point: [[sw, -0.12], [-1.45, 0.25]], cheeks: [[-2.3, -0.5], [-2.3, 0.5]],
    }[opts.pose] || [[-sw * 0.8, -0.12], [sw * 0.8, 0.12]];
    this.bE.rotation.set(P[0][0], 0, P[0][1]); this.bD.rotation.set(P[1][0], 0, P[1][1]);
    // rosto
    const v = o.venda; this.faixa.visible = v != null && v < 1; if (this.faixa.visible) { this.faixa.position.y = -v * 0.32; this.faixa.scale.x = this.faixa.scale.z = HEAD_R * (1.03 - v * 0.25); }
    this.olhos.visible = !(v != null && v < 0.25);
    const ex = opts.expr || "smile"; this.boca.scale.set(ex === "shock" ? 0.04 : ex === "grin" ? 0.085 : 0.055, ex === "shock" ? 0.07 : 0.055, 0.03); this.boca.rotation.z = ex === "neutral" ? Math.PI * 0.95 : Math.PI;
    this.cab.rotation.y = (opts.look || 0) * 0.25;
  }
}
