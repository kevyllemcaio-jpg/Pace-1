// Mundo do kit de poderes: a cidade do Short 1 + casa da família com quintal (75,0,32), sala de aula (250,0,200),
// campo aberto (40,0,80) com montanha que cresce. Interiores herdados: hospital z=300, quarto 200, cozinha 215, banheiro 230.
import * as THREE from "three";
import { lam } from "../../kit/motor.js";
import { facadeHD, roofHD, planksHD, ctex } from "../../kit/paint.js";
import { construir as cidade } from "../../coracao/web/world.js";
const box = (w, h, d, m, x, y, z, ry = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y + h / 2, z); g.rotation.y = ry; g.castShadow = g.receiveShadow = true; return g; };
const cor = (c) => lam("c" + c, () => ({ color: c }));
export const CASA = [75, 0, 32], PORTA = [75, 0, 36.9], QUINTAL = [75, 0, 40], ESCOLA = [250, 0, 200], CAMPO = [40, 0, 80];
export function construir(M) {
  const W = cidade(M), R = M.root;
  // casa da família (frente para +z)
  const mf = lam("facCasa", () => ({ map: facadeHD("casaF", 10, 6, { wall: "#ffe0a3", shutter: "#2E86F0", door: true }) }));
  const ms = lam("facCasaS", () => ({ map: facadeHD("casaS", 9, 6, { wall: "#ffe0a3", shutter: "#2E86F0" }) }));
  const top = cor("#8d8a96"), casa = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 9), [ms, ms, top, top, mf, mf]);
  casa.position.set(75, 3, 32); casa.castShadow = casa.receiveShadow = true; R.add(casa);
  const tel = new THREE.Mesh(new THREE.ConeGeometry(7.4, 3.4, 4, 1), lam("roofCasa", () => ({ map: roofHD("#c0533a") }))); tel.rotation.y = Math.PI / 4; tel.scale.set(1.0, 1, 0.9); tel.position.set(75, 7.7, 32); tel.castShadow = true; R.add(tel);
  R.add(box(1.5, 2.4, 0.12, cor("#7a4a2a"), 75, 0, 36.5)); // porta
  R.add(box(2.6, 0.18, 1.6, cor("#c9c3b5"), 75, 0, 37.3)); // degrau
  for (let x = 66; x <= 84; x += 1.2) R.add(box(0.12, 1.0, 0.12, cor("#ffffff"), x, 0, 45)); R.add(box(18.2, 0.12, 0.1, cor("#ffffff"), 75, 0.8, 45));
  // sala de aula
  const [ex, , ez] = ESCOLA, piso = lam("pisoEsc", () => ({ map: planksHD() }));
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), piso); ch.rotation.x = -Math.PI / 2; ch.position.set(ex, 0.03, ez); ch.receiveShadow = true; R.add(ch);
  R.add(box(10, 3.4, 0.2, cor("#fff1c9"), ex, 0, ez - 4)); R.add(box(0.2, 3.4, 8, cor("#fff1c9"), ex - 5, 0, ez)); R.add(box(0.2, 3.4, 8, cor("#fff1c9"), ex + 5, 0, ez));
  const lousa = ctex("lousa", 1024, 400, (g) => { g.fillStyle = "#2f5d50"; g.fillRect(0, 0, 1024, 400); g.strokeStyle = "#8a5a3c"; g.lineWidth = 30; g.strokeRect(0, 0, 1024, 400); g.fillStyle = "rgba(255,255,255,.85)"; g.font = "64px Comic Sans MS, Arial"; g.fillText("2 + 2 = 4", 90, 150); g.fillText("Aula de Ciências", 90, 260); });
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.95), new THREE.MeshLambertMaterial({ map: lousa })); lm.position.set(ex, 1.9, ez - 3.88); R.add(lm);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = ex - 2.8 + c * 2.8, z = ez - 0.8 + r * 2.2; R.add(box(1.2, 0.08, 0.7, cor("#d9a066"), x, 0.72, z)); for (const [dx, dz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]]) R.add(box(0.06, 0.72, 0.06, cor("#5c677d"), x + dx, 0, z + dz)); }
  // montanha que cresce no campo
  const montanha = new THREE.Group(); montanha.position.set(CAMPO[0] + 6, 0, CAMPO[2] - 14); R.add(montanha);
  const mm = new THREE.Mesh(new THREE.ConeGeometry(9, 14, 7), cor("#8aa57e")); mm.position.y = 7; mm.castShadow = mm.receiveShadow = true; montanha.add(mm);
  const nv = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.4, 7), cor("#f4f6fb")); nv.position.y = 12.1; montanha.add(nv);
  montanha.scale.set(1, 0.001, 1); montanha.visible = false;
  return { ...W, montanha };
}
