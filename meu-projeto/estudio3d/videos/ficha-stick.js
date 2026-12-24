// Ficha dos personagens stickman (Téo, Bia, Duda, Kael, Diretor) + expressões. Gera PNG:
// node estudio3d/render3d.js ficha-stick --previa --sem-voz --horizontal
import * as THREE from 'three';
import { criarStick } from '../personagem-stick.js';
import { ELENCO } from '../personagens-stick.js';

export const config = { semLegenda: true, musica: false };

export function criar(ctx) {
  const { cena, camera } = ctx;
  camera.fov = 30; camera.updateProjectionMatrix();
  cena.background = new THREE.Color('#1B2550'); cena.fog = null;
  const chao = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshStandardMaterial({ color: '#2C3A6E' })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  const nomes = ['TEO', 'BIA', 'DUDA', 'KAEL', 'DIRETOR'];
  const ps = nomes.map((n, i) => { const p = criarStick(ELENCO[n]); p.position.x = (i - 2) * 0.85; cena.add(p); return p; });
  const exprs = ['feliz', 'alegria', 'surpreso', 'choque', 'medo', 'bravo', 'triste', 'vergonha', 'serio', 'deboche'];
  return {
    blocos: [
      { dur: 2, camera: { pos: [0, 1.0, 6.2], alvo: [0, 0.75, 0] }, aplicar() { ps.forEach((p, i) => (p.estado = { bracos: ['frente', 'aceno', 'cruzados', 'aponta', 'normal'][i], expr: ['vergonha', 'feliz', 'surpreso', 'deboche', 'serio'][i], suor: i === 0, coroaBrilho: 0.6 })); ps[0].orbe(0.35); ps[3].anel.visible = ps[3].gema.visible = true; } },
      ...exprs.map((ex) => ({ dur: 2, corteSeco: true, camera: { pos: [-1.7, 1.15, 1.6], alvo: [-1.7, 1.1, 0] }, aplicar() { ps[0].estado = { bracos: 'normal', expr: ex }; ps[0].orbe(0); }, camada: () => `<div style="position:absolute;top:30px;width:100%;text-align:center;color:#fff;font:900 40px Inter">${ex.toUpperCase()}</div>` })),
    ],
    inicial() {},
    sempre(t) { ctx.hemi.intensity = 1.6; ctx.sol.intensity = 2.0; ps.forEach((p) => p.animar(1.3)); },
  };
}
