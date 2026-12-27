// Ficha rápida dos dois lutadores (para conferir as roupas).
// node estudio3d/render3d.js ficha-luta --previa --sem-voz --horizontal
import { criarStick } from '../personagem-stick.js';
import { ELENCO } from '../personagens-stick.js';
import { vestirPreto, vestirRosa } from '../fantasias-luta.js';

export const config = { semLegenda: true, musica: false, sonsAuto: false };

export function criar(ctx) {
  const { cena, camera, THREE } = ctx;
  camera.fov = 30; camera.updateProjectionMatrix();
  cena.background = new THREE.Color('#9FD3F5');
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#8A8A90' }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  const teo = vestirPreto(criarStick(ELENCO.TEO));
  const kael = vestirRosa(criarStick({}));
  const teo2 = vestirPreto(criarStick(ELENCO.TEO));
  const kael2 = vestirRosa(criarStick({}));
  [teo, kael, teo2, kael2].forEach((p) => cena.add(p));
  return {
    blocos: [
      { dur: 2, camera: { pos: [0, 1.0, 6], alvo: [0, 0.8, 0] } },
      { dur: 2, corteSeco: true, camera: { pos: [0, 1.2, 2.2], alvo: [-0.6, 1.0, 0] } },
    ],
    inicial() {},
    sempre(t) {
      teo.position.set(-1.6, 0, 0); teo.rotation.y = 0.3; teo.estado = { bracos: 'normal', expr: 'bravo' };
      kael.position.set(-0.5, 0, 0); kael.rotation.y = -0.3; kael.estado = { bracos: 'abre', expr: 'deboche' };
      teo2.position.set(0.6, 0, 0); teo2.rotation.y = Math.PI * 0.85; teo2.estado = { bracos: 'aponta', expr: 'bravo' };
      kael2.position.set(1.6, 0, 0); kael2.rotation.y = Math.PI; kael2.estado = { bracos: 'normal', expr: 'serio' };
      [teo, kael, teo2, kael2].forEach((p) => p.animar(0.3));
    },
  };
}
