// Capa 16:9 do vídeo da Academia: "PEGUEI LEVE?" — Téo (direita) com orbe GIGANTE, Duda (esquerda) em choque com orbe minúsculo.
// node estudio3d/render3d.js capa-academia --previa --sem-voz --horizontal  -> saida/capa-academia-bloco01.png
import * as THREE from 'three';
import { criarStick, criarOrbe } from '../personagem-stick.js';
import { ELENCO } from '../personagens-stick.js';
import { montarAcademia, L } from '../cenarios/academia.js';

export const config = { semLegenda: true, musica: false };

export function criar(ctx) {
  const { cena, camera } = ctx;
  camera.fov = 30; camera.updateProjectionMatrix();
  const P = montarAcademia(ctx);
  const teo = criarStick(ELENCO.TEO), duda = criarStick(ELENCO.DUDA);
  [teo, duda].forEach((p) => cena.add(p));
  const orbe = criarOrbe('#FFD23F'); cena.add(orbe);
  return {
    blocos: [{
      dur: 2, camera: { pos: [0.1, 1.3, 3.75], alvo: [0.1, 1.12, 0] },
      camada: () => `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 52% 55%, rgba(0,0,0,0) 45%, rgba(0,0,20,.55) 100%)"></div>
        <div style="position:absolute;left:46px;top:34px;transform:rotate(-7deg);font:900 112px/1 'Arial Black',Inter,sans-serif;color:#FFD21F;-webkit-text-stroke:16px #000;paint-order:stroke fill;letter-spacing:2px;filter:drop-shadow(0 8px 0 rgba(0,0,0,.45))">PEGUEI<br>LEVE?</div>`,
    }],
    inicial() {},
    sempre(t) {
      P.luz('salao');
      ['medidor', 'pedra', 'palco', 'purpurina', 'bolo', 'cacosPlaca', 'placaNova', 'incendio', 'raio'].forEach((k) => (P[k].visible = false));
      P.placaVelha.visible = false; P.porta.visible = false;
      teo.position.set(L.salao + 0.95, 0, 0.1); teo.rotation.y = -0.35;
      teo.estado = { bracos: 'frenteCabeca', expr: 'vergonha', suor: true, coroaBrilho: 0.9 };
      duda.position.set(L.salao - 0.95, 0, 0.05); duda.rotation.y = 0.45;
      duda.estado = { bracos: 'frente', expr: 'choque' }; duda.orbe(0.07);
      teo.animar(0.5); duda.animar(0.5);
      orbe.position.set(L.salao + 0.22, 1.1, 0.45); orbe.scale.setScalar(0.78); orbe.pulsar(0);
      P.luzPoder.position.set(L.salao + 0.12, 1.1, 0.9); P.luzPoder.intensity = 22; P.luzPoder.distance = 8;
    },
  };
}
