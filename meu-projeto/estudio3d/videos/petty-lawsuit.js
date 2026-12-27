// PettyLawsuit — vídeo promocional ANIMADO (9:16, 1080x1920, PT-BR), a partir do briefing do cliente.
// Esquete de comédia CLARAMENTE FICTÍCIA + explicação educativa. Não é depoimento: ninguém se apresenta
// como cliente, nada de experiência pessoal inventada, nenhuma promessa de resultado.
// Os textos sobre a plataforma são só os do briefing (traduzidos), sem acrescentar afirmações.
import * as THREE from 'three';
import { suave, lim, mistura, salto } from '../motor.js';
import { criarPersonagemFlat } from '../personagem-flat.js';

export const config = {
  velocidade: '-4%',
  ritmo: 'corrido',
  pausa: 0.34,
  voz: 'pt-BR-AntonioNeural',
  legendaTopo: 1010,
};

const ESCRITORIO = 0, APTO = 100;
const CSS = `<style>
.legenda{text-transform:uppercase;font-family:Inter,sans-serif;font-weight:900;font-size:46px}
.selo{position:absolute;left:50%;top:46px;transform:translateX(-50%);font-family:Inter,sans-serif;font-weight:900;font-size:19px;letter-spacing:1.5px;color:#fff;background:rgba(200,30,40,.92);padding:7px 16px;border-radius:999px;white-space:nowrap}
.tela{position:absolute;left:30px;right:30px;text-align:center;font-family:Inter,sans-serif;font-weight:900;color:#fff;-webkit-text-stroke:11px #111;paint-order:stroke fill;line-height:1.05}
.tela b{color:#FFD21F}
.chat{position:absolute;left:110px;width:500px;top:170px;height:640px;background:#F2F3F7;border-radius:42px;border:10px solid #16161A;overflow:hidden;font-family:Inter,sans-serif}
.chat .topo{background:#fff;padding:18px 20px;font-weight:900;font-size:24px;color:#222;border-bottom:1px solid #ddd}
.chat .topo span{display:block;font-weight:600;font-size:15px;color:#888}
.msg{max-width:340px;margin:12px 16px;padding:12px 16px;border-radius:20px;font-size:20px;font-weight:600;line-height:1.25}
.eu{margin-left:auto;background:#2F80ED;color:#fff;border-bottom-right-radius:6px}
.ele{background:#fff;color:#222;border-bottom-left-radius:6px}
.visto{text-align:right;margin:-6px 22px 0;font-size:14px;color:#888;font-weight:700}
.passos{position:absolute;left:60px;right:60px;top:200px;font-family:Inter,sans-serif;font-weight:900}
.passo{display:flex;align-items:center;gap:18px;background:#fff;border-radius:22px;padding:16px 20px;margin-bottom:16px;box-shadow:0 8px 0 rgba(0,0,0,.18);font-size:28px;color:#1B2B4A}
.passo i{font-style:normal;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:#1B2B4A;color:#FFD21F;font-size:28px;flex:none}
.aviso{position:absolute;left:50px;right:50px;font-family:Inter,sans-serif;font-weight:800;font-size:22px;color:#fff;background:rgba(10,15,30,.82);border-radius:16px;padding:12px 16px;text-align:center}
</style>`;
const selo = '<div class="selo">ENCENAÇÃO FICTÍCIA · NÃO É DEPOIMENTO</div>';
const pop = (lt, ini) => Math.max(0.01, salto(lim((lt - ini) / 0.3)));

function sala(g, cores) {
  const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), M(cores.piso)); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(20, 8, 0.2), M(cores.parede)); fundo.position.set(0, 4, -3); g.add(fundo);
  const lado = new THREE.Mesh(new THREE.BoxGeometry(0.2, 8, 20), M(cores.parede2)); lado.position.set(-5, 4, 2); g.add(lado);
  const janela = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ color: '#BFE3FF' })); janela.position.set(cores.janelaX ?? 2.2, 2.6, -2.88); g.add(janela);
  const moldura = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 0.08), M('#F4F1EA')); moldura.position.set(cores.janelaX ?? 2.2, 2.6, -2.92); g.add(moldura);
  return M;
}

export function criar(ctx) {
  const { cena, camera } = ctx;
  camera.fov = 40; camera.updateProjectionMatrix();
  ctx.renderer.toneMapping = THREE.ACESFilmicToneMapping; ctx.renderer.toneMappingExposure = 1.15;
  const em = (dx) => { const g = new THREE.Group(); g.position.x = dx; cena.add(g); return g; };

  // escritório do locador fictício
  const esc = em(ESCRITORIO);
  const M = sala(esc, { piso: '#6B4A3A', parede: '#7A8C6E', parede2: '#6A7C5E', janelaX: -1.8 });
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.2), M('#5A3A26')); mesa.position.set(0, 0.95, 0); mesa.castShadow = true; esc.add(mesa);
  [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), M('#3A2416')); p.position.set(x, 0.47, z); esc.add(p); });
  const gaveta = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.9), M('#6B4A30')); gaveta.position.set(0.8, 0.78, 0.1); esc.add(gaveta);
  const cp = document.createElement('canvas'); cp.width = 256; cp.height = 340; const gp = cp.getContext('2d');
  gp.fillStyle = '#fff'; gp.fillRect(0, 0, 256, 340); gp.fillStyle = '#1B2B4A'; gp.font = '900 22px Inter, sans-serif'; gp.fillText('PEDIDO DE', 18, 44); gp.fillText('DEVOLUÇÃO', 18, 72); gp.fillText('DA CAUÇÃO', 18, 100);
  gp.fillStyle = '#C8242C'; gp.font = '900 44px Inter, sans-serif'; gp.fillText('US$ 1.800', 18, 170); gp.fillStyle = '#B8B2A0'; for (let i = 0; i < 5; i++) gp.fillRect(18, 210 + i * 24, 200 - (i % 2) * 50, 6);
  const tp = new THREE.CanvasTexture(cp); tp.colorSpace = THREE.SRGBColorSpace;
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: tp, side: THREE.DoubleSide })); cena.add(papel);
  const cofre = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.0, 0.8), M('#3A3E48')); cofre.position.set(-2.0, 0.5, -1.8); esc.add(cofre);
  const roda = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 20), M('#C9A84C')); roda.position.set(-2.0, 0.55, -1.38); esc.add(roda);

  // apartamento da inquilina fictícia
  const apto = em(APTO);
  const M2 = sala(apto, { piso: '#C9A77A', parede: '#F2E2C8', parede2: '#E6D2B4' });
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.0), M2('#E06A4E')); sofa.position.set(-0.6, 0.45, -1.6); apto.add(sofa);
  const enc = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.3), M2('#C85A40')); enc.position.set(-0.6, 0.9, -2.05); apto.add(enc);
  const mesa2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.9), M2('#8A5A3C')); mesa2.position.set(0.9, 0.78, 0.2); apto.add(mesa2);
  [[0.2, -0.2], [1.6, -0.2], [0.2, 0.6], [1.6, 0.6]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), M2('#5A3A26')); p.position.set(x, 0.39, z); apto.add(p); });
  const note = new THREE.Group(); note.position.set(0.9, 0.82, -0.15); apto.add(note);
  note.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.42), M2('#B8BEC8')));
  const telaNote = new THREE.Group(); telaNote.position.set(0, 0.015, -0.2); note.add(telaNote);
  const tampa = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.02), M2('#B8BEC8')); tampa.position.y = 0.21; telaNote.add(tampa);
  const brilhoTela = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), new THREE.MeshBasicMaterial({ color: '#2F80ED' })); brilhoTela.position.set(0, 0.21, 0.012); telaNote.add(brilhoTela);
  telaNote.rotation.x = -0.25; note.rotation.y = Math.PI; // tela virada para a inquilina

  // elenco fictício
  const locador = criarPersonagemFlat({ roupa: '#3B3F6B', calca: '#24263F', cabeloTipo: 'careca', cabelo: '#4A3A30', pele: '#E9A97A', escCabeca: 1.12 });
  const inquilina = criarPersonagemFlat({ roupa: '#2E9E8A', calca: '#33384A', cabeloTipo: 'coque', cabelo: '#2A1A12', pele: '#C98B5E', escCabeca: 1.12 });
  cena.add(locador, inquilina);

  let E;
  function inicial() {
    E = { mundo: 'esc' };
    locador.position.set(0, 0, -0.9); locador.rotation.set(0, 0, 0); locador.estado = { bracos: 'normal', expr: 'feliz' };
    inquilina.position.set(APTO + 0.9, 0, -0.75); inquilina.rotation.set(0, 0, 0); inquilina.estado = { bracos: 'normal', expr: 'neutro' };
    papel.visible = false;
  }
  function sempre(t) {
    const c = E.mundo === 'esc' ? [ESCRITORIO, 0, 0] : [APTO, 0, 0];
    ctx.centro = c;
    cena.background = new THREE.Color(E.mundo === 'esc' ? '#2B3326' : '#F7EBD6'); cena.fog = null;
    ctx.hemi.color.set('#FFFFFF'); ctx.hemi.groundColor.set('#7A6A5A'); ctx.hemi.intensity = 1.3;
    ctx.sol.color.set('#FFF1DC'); ctx.sol.intensity = 2.2; ctx.sol.position.set(c[0] + 3, 6, 5); ctx.sol.target.position.set(...c);
    if (!ctx.sol.target.parent) cena.add(ctx.sol.target);
    locador.animar(t); inquilina.animar(t);
    brilhoTela.material.color.set(E.mundo === 'apto' && E.site ? '#FFFFFF' : '#2F80ED');
  }
  const T = (b, lt) => b.inicio + lt;
  const mao = (pose, k = 1) => (lt, b) => { const p = typeof pose === 'function' ? pose(lt, b) : pose; const tt = T(b, lt); return { pos: p.pos.map((v, i) => v + Math.sin(tt * (0.8 + i * 0.4) + i) * 0.025 * k), alvo: p.alvo }; };
  const tela = (extra = '') => CSS + selo + extra;

  // conversa fictícia (aparece mensagem por mensagem)
  const conversa = (lt, b) => {
    const msgs = [['eu', 'Oi! Já saí do apê. Quando cai a devolução da caução de US$ 1.800?', 'manda'], ['visto', 'Visto', 'manda', 0.6],
      ['eu', 'Oi, tudo bem? Alguma novidade sobre a caução?', 'pergunta'], ['visto', 'Visto', 'pergunta', 0.6],
      ['eu', 'Olá?? 👀', 'espera'], ['visto', 'Visto', 'espera', 0.5], ['ele', '...', 'jeito', 0]];
    const html = msgs.map(([tipo, txt, w, d = 0]) => (lt < b.palavra(w) + d ? '' : tipo === 'visto' ? `<div class="visto">${txt}</div>` : `<div class="msg ${tipo}" style="transform:scale(${pop(lt, b.palavra(w) + d)})">${txt}</div>`)).join('');
    return `<div class="chat"><div class="topo">Locador (fictício)<span>visto por último há 3 semanas</span></div>${html}</div>`;
  };
  const passos = (lt, b) => {
    const itens = [['1', 'Carta de cobrança', 'carta'], ['2', 'Ligações', 'ligações'], ['3', 'E-mails de acompanhamento', 'e-mails'], ['4', 'Aviso Final', 'aviso']];
    return `<div class="passos">${itens.map(([n, txt, w]) => (lt < b.palavra(w) - 0.1 ? '' : `<div class="passo" style="transform:scale(${pop(lt, b.palavra(w) - 0.1)})"><i>${n}</i>${txt}</div>`)).join('')}</div>`;
  };

  const blocos = [
    // ===== CENA 1 — GANCHO =====
    {
      fala: 'Imagine alguém segurar a sua caução de mil e oitocentos dólares... e achar que você vai simplesmente esquecer!',
      destaque: ['mil', 'esquecer'],
      camera: mao((lt, b) => ({ pos: [0.5, 1.7, mistura(3.2, 2.6, suave(lt / b.dur))], alvo: [0, 1.35, -0.6] })),
      aplicar(lt, b) {
        E.mundo = 'esc'; const k = lim((lt - b.palavra('esquecer') + 0.3) / 0.8);
        locador.estado = { bracos: k > 0 ? 'aponta' : 'normal', expr: 'feliz', olharLado: k > 0.5 ? 0.6 : -0.2 };
        papel.visible = true;
        papel.position.set(mistura(0.32, 0.8, k), mistura(1.05, 0.93, k), mistura(-0.55, 0.1, k)); papel.rotation.set(mistura(-0.2, -Math.PI / 2, k), 0, k * 2);
      },
      camada: (lt, b) => tela(`<div class="tela" style="top:150px;font-size:50px;transform:scale(${pop(lt, 0.1)})">CENA FICTÍCIA:<br><b>CAUÇÃO DE US$ 1.800!</b></div>`),
      sons: [{ em: () => 0.05, tipo: 'impacto' }, { em: 'esquecer', tipo: 'whoosh' }],
      pausaDepois: 0.6,
    },
    // ===== CENA 2 — O PROBLEMA =====
    {
      fala: 'Você manda mensagem. Faz perguntas. Espera uma resposta.',
      destaque: ['mensagem', 'perguntas', 'resposta'],
      corteSeco: true,
      camera: mao({ pos: [APTO + 0.2, 1.6, 2.4], alvo: [APTO + 0.6, 1.3, -0.6] }),
      aplicar(lt, b) { E.mundo = 'apto'; E.site = false; papel.visible = false; inquilina.position.set(APTO - 0.4, 0, -0.6); inquilina.estado = { bracos: 'celular', expr: lt > b.palavra('espera') ? 'serio' : 'neutro' }; },
      camada: (lt, b) => tela(conversa(lt, b)),
      sons: [{ em: 'manda', tipo: 'pop' }, { em: 'pergunta', tipo: 'pop' }, { em: 'espera', tipo: 'pop' }],
      pausaDepois: 0.8,
    },
    {
      fala: 'E, de algum jeito, o seu dinheiro continua sumido.',
      destaque: ['sumido'],
      pausaDepois: 0.4,
      camera: mao((lt, b) => ({ pos: [APTO - 0.2, 1.55, mistura(1.9, 1.5, suave(lt / b.dur))], alvo: [APTO - 0.4, 1.5, -0.6] })),
      aplicar(lt, b) { E.mundo = 'apto'; inquilina.position.set(APTO - 0.4, 0, -0.6); inquilina.estado = { bracos: lt > b.palavra('sumido') ? 'cabeca' : 'celular', expr: lt > b.palavra('sumido') ? 'surpreso' : 'serio' }; },
      camada: (lt, b) => tela(lt > b.palavra('sumido') ? `<div class="tela" style="top:170px;font-size:72px;transform:scale(${pop(lt, b.palavra('sumido'))})">US$ 1.800<br><b>???</b></div>` : ''),
      sons: [{ em: 'sumido', tipo: 'queda' }],
    },
    // ===== CENA 3 — A SOLUÇÃO =====
    {
      fala: 'Pouca gente sabe disso: o PettyLawsuit é uma plataforma de autoatendimento, feita para ajudar as pessoas a correr atrás do dinheiro que devem a elas.',
      destaque: ['pettylawsuit', 'autoatendimento', 'dinheiro'],
      corteSeco: true,
      camera: mao((lt, b) => ({ pos: [APTO + mistura(2.0, 1.6, suave(lt / b.dur)), 1.55, mistura(1.9, 1.5, suave(lt / b.dur))], alvo: [APTO + 0.85, 1.55, -0.6] })),
      aplicar(lt, b) { E.mundo = 'apto'; E.site = lt > b.palavra('pettylawsuit'); inquilina.position.set(APTO + 0.9, 0, -0.75); inquilina.rotation.set(0, 0, 0); inquilina.estado = { bracos: 'normal', expr: E.site ? 'surpreso' : 'neutro', olharLado: 0 }; },
      camada: (lt, b) => tela(lt > b.palavra('pettylawsuit') ? `<div class="tela" style="top:150px;font-size:60px;transform:scale(${pop(lt, b.palavra('pettylawsuit'))})">pettylawsuit<b>.com</b></div><div class="aviso" style="top:250px">Plataforma de autoatendimento · não é escritório de advocacia</div>` : ''),
      sons: [{ em: 'pettylawsuit', tipo: 'plim' }],
    },
    {
      fala: 'Começa com uma carta de cobrança... e pode continuar com ligações, e-mails de acompanhamento e um Aviso Final.',
      destaque: ['carta', 'ligações', 'e-mails', 'aviso'],
      corteSeco: true,
      camera: mao((lt, b) => ({ pos: [APTO + 0.2, 1.7, 2.3], alvo: [APTO + 0.85, 1.2, -0.6] })),
      aplicar(lt, b) { E.mundo = 'apto'; E.site = true; inquilina.position.set(APTO + 0.9, 0, -0.75); inquilina.rotation.set(0, 0, 0); inquilina.estado = { bracos: 'normal', expr: 'feliz' }; },
      camada: (lt, b) => tela(`<div style="position:absolute;inset:0;background:rgba(15,25,50,.55)"></div>` + passos(lt, b)),
      sons: ['carta', 'ligações', 'e-mails', 'aviso'].map((w) => ({ em: w, tipo: 'pop' })),
      pausaDepois: 0.9,
    },
    // ===== CENA 4 — EXPLICAÇÃO =====
    {
      fala: 'Ele não é um escritório de advocacia, e não garante resultados.',
      destaque: ['não', 'garante'],
      corteSeco: true,
      camera: mao({ pos: [APTO - 0.2, 1.62, 1.55], alvo: [APTO - 0.25, 1.62, -0.4] }, 0.6),
      aplicar(lt, b) { E.mundo = 'apto'; inquilina.position.set(APTO - 0.25, 0, -0.4); inquilina.rotation.set(0, 0, 0); inquilina.estado = { bracos: 'normal', expr: 'serio', falando: b.falando(lt) }; },
      camada: (lt, b) => tela(`<div class="aviso" style="top:150px">⚠️ Não é escritório de advocacia · Não garante resultados</div>`),
    },
    {
      fala: 'É uma plataforma que ajuda as pessoas a agir, em vez de simplesmente deixar pra lá.',
      destaque: ['agir', 'deixar'],
      pausaDepois: 0.4,
      camera: mao((lt, b) => ({ pos: [APTO - 0.15, 1.62, mistura(1.55, 1.25, suave(lt / b.dur))], alvo: [APTO - 0.25, 1.62, -0.4] }), 0.6),
      aplicar(lt, b) { E.mundo = 'apto'; inquilina.position.set(APTO - 0.25, 0, -0.4); inquilina.estado = { bracos: lt > b.palavra('agir') ? 'aponta' : 'normal', expr: 'feliz', falando: b.falando(lt) }; },
      camada: (lt, b) => tela(),
    },
    // ===== CENA 5 — CTA =====
    {
      fala: 'Então, não aceite automaticamente perder o dinheiro que te devem.',
      destaque: ['dinheiro'],
      corteSeco: true,
      camera: mao({ pos: [APTO + 0.5, 1.6, 2.2], alvo: [APTO - 0.25, 1.4, -0.4] }),
      aplicar(lt, b) { E.mundo = 'apto'; inquilina.position.set(APTO - 0.25, 0, -0.4); inquilina.estado = { bracos: 'normal', expr: 'serio', falando: b.falando(lt) }; },
      camada: (lt, b) => tela(),
    },
    {
      fala: 'Saiba mais em pettylawsuit ponto com.',
      destaque: ['pettylawsuit'],
      corteSeco: true,
      camera: mao({ pos: [APTO + 0.5, 1.6, 2.2], alvo: [APTO - 0.25, 1.4, -0.4] }),
      aplicar(lt, b) { E.mundo = 'apto'; inquilina.position.set(APTO - 0.25, 0, -0.4); inquilina.estado = { bracos: 'aponta', expr: 'feliz', falando: b.falando(lt) }; },
      camada: (lt, b) => tela(`<div style="position:absolute;inset:0;background:#0F1A33;opacity:${lim((lt - b.dur + 6.6) / 0.4)}"></div>` +
        `<div class="tela" style="top:390px;font-size:84px;transform:scale(${pop(lt, b.dur - 6.4)})">NÃO DEIXE<br><b>PRA LÁ.</b></div>` +
        `<div class="tela" style="top:640px;font-size:64px;-webkit-text-stroke:0;color:#FFD21F;transform:scale(${pop(lt, b.dur - 6.0)})">pettylawsuit.com</div>` +
        `<div class="aviso" style="top:820px;opacity:${lim((lt - b.dur + 5.6) / 0.4)}">Cena fictícia de humor. Não é escritório de advocacia e não garante resultados.</div>`),
      sons: [{ em: 'pettylawsuit', tipo: 'plim' }],
    },
  ];
  blocos[blocos.length - 1].pausaDepois = 7.5; // tela final segura
  blocos[blocos.length - 1].semLegenda = false;
  return { blocos, inicial, sempre };
}
