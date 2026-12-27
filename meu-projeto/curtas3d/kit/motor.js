// Motor dos curtas 3D (estilo da skill cartoon-audio-short): mundo three.js com sombreado em dois tons (shade.js),
// personagens 2D desenhados em cartões (toon.js), céu em degradê, sol relativo à câmera, contorno de tinta (ink.js),
// desfoque de lente (lensblur.js), bloom + tone map neutro + correção de cor (grade.js).
// Código do kit: github.com/mromidev/claude-animated-shorts (MIT), adaptado para rodar sem Remotion/React.
//
//   const M = new Motor(canvas);           // 1080x1920
//   M.root.add(...)                        // o mundo (use lam() para materiais)
//   M.render(S)                            // S = estado do quadro (ver render())
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BlendFunction } from "postprocessing";
import { Pen, bodyFront, bodySide, fxContact, fxShadow } from "./toon.js";
import { twoTone, TONE, CHAR, untone } from "./shade.js";
import { cardShade, blobMaterial, CARD_K } from "./cardshade.js";
import { InkPass, NOINK, noInkFallback } from "./ink.js";
import { Boneco3D } from "./boneco3d.js";
import { LensBlur } from "./lensblur.js";
import { GradeEffect, GRADES, GRADE_STRENGTH } from "./grade.js";
import { LIGHTS, LOOK } from "./lights.js";
import { cloudHD } from "./paint.js";

export { NOINK };
export const W = 1080, H = 1920, FPS = 30;

// ---------- materiais ----------
const mats = new Map();
/** material Lambert em dois tons (cache por chave) */
export const lam = (key, make) => { let m = mats.get(key); if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make())); mats.set(key, m); } return m; };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- cartões (personagens e efeitos) ----------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // 1000 unidades de desenho = 2,16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

class Pool {
  constructor() { this.live = new Map(); this.free = []; this.reqs = []; }
  req(key, w, h, k, draw) { const r = { key: `${w}x${h}|${key}`, w, h, k, draw }; this.reqs.push(r); return r; }
  flush() {
    const want = new Map();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        if (i >= 0) e = this.free.splice(i, 1)[0];
        else {
          const cv = document.createElement("canvas"); cv.width = r.w; cv.height = r.h;
          const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
          e = { cv, tex, w: r.w, h: r.h };
        }
        const g = e.cv.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

class Actor {
  constructor(parent) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh); this.r = null;
  }
  bind() { const t = this.r && this.r.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
class Fx {
  constructor(parent) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.glow = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh); this.r = null; this.kind = "hard";
  }
  bind() {
    const t = this.r && this.r.tex; if (!t) return;
    if (this.kind === "blob") { if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; } this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5; return; }
    const m = this.kind === "soft" ? this.soft : this.kind === "glow" ? this.glow : this.mat;
    m.map = t; this.mesh.material = m; this.mesh.renderOrder = this.kind === "glow" ? 3 : this.kind === "soft" ? 2 : 0;
  }
}

const q = (v, n = 120) => Math.round(v * n) / n;
const fkey = (o) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const tier = (d) => (d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);
const toSrgb = (v) => { const c = Math.max(0, Math.min(1, v)); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c, k) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");

// textura de disco / halo do sol
const radial = (stops) => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, s]) => gr.addColorStop(o, s)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); return t; };

export class Motor {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(1); this.renderer.setSize(W, H, false);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.pool = new Pool(); this.actors = []; this.fxs = []; this.bonecos = [];
    // céu
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); this.scene.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, "rgba(255,255,255,1)"], [0.6, "rgba(255,255,255,1)"], [1, "rgba(255,255,255,0)"]]), color: new THREE.Color(6, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, "rgba(255,255,255,.55)"], [0.3, "rgba(255,255,255,.18)"], [1, "rgba(255,255,255,0)"]]), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); this.scene.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.extra = []; // luzes pontuais (ex.: brilho do coração)
    this.fog = new THREE.Fog("#bccbec", 25, 420); this.scene.fog = this.fog;
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    this.clouds = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.userData.a = (i / 10) * Math.PI * 2 + 0.3; m.userData.d = 560 + (i % 3) * 70; m.userData.h = 110 + (i % 4) * 40; m.userData.w = 130 + (i % 4) * 35;
      m.layers.set(NOINK); this.clouds.push(m); this.scene.add(m);
    }
    // pós-processamento
    this.composer = new EffectComposer(this.renderer, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    this.composer.addPass(new RenderPass(this.scene, this.cam));
    this.ink = new InkPass(this.scene, this.cam); this.composer.addPass(this.ink);
    this.lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    this.composer.addPass(new EffectPass(this.cam, this.lens.pre));
    this.composer.addPass(new EffectPass(this.cam, this.lens.main));
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    this.grade = new GradeEffect(GRADES.day, GRADE_STRENGTH.day); this.gradeLight = "day";
    this.composer.addPass(new EffectPass(this.cam, bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), this.grade));
    this.composer.setSize(W, H);
  }

  actor(i) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  fxCard(i) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /**
   * S = { light: 'day'|'golden', cam: {pos, look, fov, roll}, sun?: {az, el}, dof?: {cInf, focus?},
   *       people: [{ o: outfit, x, y, z, opts, side?, scale?, mirror?, yaw?, roll?, noBlob? }],
   *       fx: [{ key, cw, ch, draw, x, y, z, w, h, kind?: 'hard'|'soft'|'glow', flat?, rot? }],
   *       points: [{ pos, col, i, d }] }
   */
  render(S, f) {
    const cam = this.cam, L = LIGHTS[S.light], K = LOOK[S.light], c = S.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll);
    cam.fov = c.fov || 40; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // sol relativo à câmera
    const fw = V(0, 0, 0); cam.getWorldDirection(fw); let fx = fw.x, fz = fw.z; const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad((S.sun && S.sun.az) ?? L.az), el = THREE.MathUtils.degToRad((S.sun && S.sun.el) ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const sunDir = V(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95); if (S.light === "golden") Rr = Math.max(Rr, 30); if (S.shadowR) Rr = S.shadowR;
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    if (S.dim) { TONE.uLitCol.value.multiplyScalar(S.dim); TONE.uShadeCol.value.multiplyScalar(S.dim); }
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // céu e neblina
    const su = this.skyMat.uniforms; K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = S.fogNear ?? L.fogNear; this.fog.far = S.fogFar ?? L.fogFar; this.scene.background = null;
    const showSun = S.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24))); this.sunHalo.material.color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], u = m.userData, a = u.a + f * 0.00015;
      m.position.set(cam.position.x + Math.cos(a) * u.d, u.h, cam.position.z + Math.sin(a) * u.d); m.scale.set(u.w, u.w / 2, 1);
      m.lookAt(cam.position.x, m.position.y, cam.position.z); m.material.map = this.cloudMaps[S.light][i % 4];
    }
    // luzes pontuais
    const pts = S.points || [];
    while (this.extra.length < pts.length) { const l = new THREE.PointLight("#ff4d6d", 0, 6, 2); this.extra.push(l); this.scene.add(l); }
    this.extra.forEach((l, i) => { const p = pts[i]; if (!p) { l.intensity = 0; return; } l.position.set(...p.pos); l.color.set(p.col); l.intensity = p.i; l.distance = p.d || 6; });
    // pessoas
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const SUN = sunDir, LNAME = S.light;
    const fxList = (S.fx || []).slice();
    let ai = 0, bi = 0; const used = [];
    for (const p of S.people || []) {
      const sc2 = p.scale ?? 1;
      if (p.o.sprite) { // personagem recortado de uma imagem (PNG com fundo transparente)
        const im = (globalThis.SPRITES || {})[p.o.sprite]; if (!im) continue;
        const hh = (p.o.alt || 1.85) * sc2, ww = hh * im.width / im.height;
        fxList.push({ key: "spr|" + p.o.sprite, kind: "hard", cw: im.width, ch: im.height, draw: (pp) => pp.g.drawImage(im, 0, 0), x: p.x, y: p.y + hh / 2 + (p.o.dy || 0), z: p.z, w: p.mirror ? -ww : ww, h: hh, rot: p.o.rot || 0 });
        if (!p.noBlob && !p.o.semSombra) fxList.push({ key: "blob|contact3d", kind: "blob", cw: 128, ch: 128, draw: (pp) => fxContact(pp, hexOf([0.2, 0.21, 0.33], 1)), x: p.x, y: (p.ground ?? p.y) + 0.022, z: p.z, w: 0.7 * sc2, h: 0.5 * sc2, flat: true });
        continue;
      }
      if (p.o.tipo === "3d") {
        while (this.bonecos.length <= bi) this.bonecos.push(new Boneco3D(this.root));
        const b = this.bonecos[bi++]; b.build(p.o); b.pose(p.o, p.opts || {}); b.g.visible = true;
        b.g.position.set(p.x, p.y + b.g.position.y, p.z); b.g.scale.setScalar(sc2);
        b.g.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
        if (!p.noBlob) fxList.push({ key: "blob|contact3d", kind: "blob", cw: 128, ch: 128, draw: (pp) => fxContact(pp, hexOf([0.2, 0.21, 0.33], 1)), x: p.x, y: (p.ground ?? p.y) + 0.022, z: p.z, w: 0.6 * sc2, h: 0.45 * sc2, flat: true });
        continue;
      }
      const d = cam.position.distanceTo(V(p.x, p.y + 1.2 * sc2, p.z)) / sc2;
      const [w, h, k] = tier(d);
      const sx = SUN.dot(right) * (p.mirror ? -1 : 1), sy = -SUN.y;
      const light = Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
      const opts = { ...(p.opts || {}), light, seed: p.seed ?? 1 };
      const key = (p.side ? "S|" : "F|") + fkey(p.o) + "|" + fkey(opts);
      const a = this.actor(ai++);
      a.r = this.pool.req(key, w, h, k, (pen) => (p.side ? bodySide(pen, p.o, opts) : bodyFront(pen, p.o, opts)));
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(p.pitch || 0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
      if (!p.noBlob) {
        const cc = hexOf(LNAME === "golden" ? [0.24, 0.2, 0.33] : [0.2, 0.21, 0.33], 1);
        const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
        const gy = p.ground ?? p.y;
        fxList.push({ key: `blob|contact|${cc}`, kind: "blob", cw: 128, ch: 128, draw: (pp) => fxContact(pp, cc), x: p.x, y: gy + 0.022, z: p.z, w: 0.52 * sc2, h: 0.4 * sc2, flat: true, rot });
      }
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = bi; i < this.bonecos.length; i++) this.bonecos[i].g.visible = false;
    let fi = 0; const fused = [];
    for (const p of fxList) {
      const e2 = this.fxCard(fi++);
      e2.kind = p.kind || "hard";
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    noInkFallback(this.root);
    // lente e cor
    const d = S.dof || { cInf: 0 };
    const fpt = d.focus ? V(...d.focus) : focus.clone();
    this.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fw));
    this.lens.cInf = d.cInf || 0;
    if (this.gradeLight !== S.light) { this.grade.set(GRADES[S.light]); this.gradeLight = S.light; }
    this.grade.amount = GRADE_STRENGTH[S.light];
    this.composer.render();
  }
}
