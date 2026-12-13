#!/usr/bin/env node
// EDITOR NO ESTILO "SHORTS DE GAMEPLAY" (aprendido do vídeo de referência enviado pelo usuário).
//
// O que o estilo faz (medido na referência):
//  - Vertical 9:16 com FAIXAS PRETAS em cima e embaixo; a imagem fica numa faixa central de 720x952
//    (em 1080x1920: 1080x1428, começando em y=249), recortada do centro do vídeo original (zoom "cover").
//  - Cores vivas: saturação ~+35%, contraste leve, nitidez.
//  - Ritmo rápido: trechos acelerados; em cada corte, uma LINHA BRANCA vertical fininha pisca (2 quadros).
//  - Título pequeno no canto de cima da faixa (branco com contorno preto, 1 palavra em VERMELHO) + emoji 3D
//    embaixo, nos primeiros ~2,5 s. Ex.: "Crazy *FIRE* Cannon..." + 💀
//  - FINAL (~1,8 s antes do fim): vinheta AZUL nas bordas, texto grande vermelho com contorno ("?/10") no topo
//    da faixa e um EMOJI 3D grande (caveira) que entra grande e "quica" até o tamanho final.
//  - Áudio: só música (sem narração), comprimida, volume final -14 LUFS.
//
// Uso:
//   node editor-estilo/editar.js ENTRADA.mp4 [--titulo "Canhão de *FOGO*..."] [--emoji caveira|fogo]
//        [--final "?/10"] [--musica musica.mp3] [--acelerar 1.5] [--manter-audio] [--saida saida.mp4]
//   (palavra entre *asteriscos* no título fica vermelha)
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const entrada = args.find((a, i) => !a.startsWith('--') && (i === 0 || !args[i - 1].startsWith('--')));
const opt = (n, def) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : (i >= 0 ? true : def); };
if (!entrada) { console.error('Uso: node editar.js ENTRADA.mp4 [--titulo "..."] [--emoji caveira] [--final "?/10"] [--musica x.mp3] [--acelerar 1.5] [--saida out.mp4]'); process.exit(1); }
const titulo = opt('titulo', null), emoji = opt('emoji', 'braba'), textoFinal = opt('final', '?/10');
const musica = opt('musica', null), manterAudio = opt('manter-audio', false) === true;
const recorte = opt('recorte', null); // "w:h:x:y" — parte útil do vídeo original (ex.: tirar faixas pretas que já existem)
const duracaoAlvo = opt('duracao', null); // segundos: acelera o vídeo inteiro para caber nessa duração
const congelarEm = opt('congelar-em', null); // segundo do vídeo ORIGINAL em que a imagem trava (fogo saindo) e entra o final
const saida = opt('saida', path.join(path.dirname(entrada), path.basename(entrada, path.extname(entrada)) + '-editado.mp4'));
const W = 1080, H = 1920, BY = 249, BH = 1428, FPS = 30, FINAL = 1.8;
const REC = path.join(__dirname, 'recursos');
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'edit-'));

const dur0 = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', entrada]).toString());
const usado = congelarEm ? parseFloat(congelarEm) : dur0; // trecho do original usado até o final congelado
const teaser = Math.min(parseFloat(opt('teaser', '0')), Math.max(0, (dur0 - usado) / 1.5)); // "spoiler" do resultado no começo
const VEL_TEASER = 1.5;
const foco = String(opt('foco', '0.5,0.45')).split(',').map(Number); // ponto (fração da imagem) onde o final aproxima
const ZOOM_FIM = parseFloat(opt('zoom-final', '1.35'));
// velocidades por trecho do original: --rapido "24-28:5" --lento "30.5-34.5:1.4"
const faixas = (txt) => (txt && txt !== true ? String(txt).split(',').map((x) => { const [r, f] = x.split(':'); const [a, b] = r.split('-').map(Number); return { a, b, f: parseFloat(f) }; }) : []);
const especiais = [...faixas(opt('rapido', null)), ...faixas(opt('lento', null))].filter((x) => x.a < usado).map((x) => ({ ...x, b: Math.min(x.b, usado) })).sort((x, y) => x.a - y.a);
const durEsp = especiais.reduce((t, x) => t + (x.b - x.a), 0), durEspOut = especiais.reduce((t, x) => t + (x.b - x.a) / x.f, 0);
const alvoMeio = duracaoAlvo ? parseFloat(duracaoAlvo) - (congelarEm ? FINAL : 0) - teaser : null;
const acel = alvoMeio ? (usado - durEsp) / (alvoMeio - durEspOut) : parseFloat(opt('acelerar', '1')); // velocidade base
const segs = []; { let t0 = 0; for (const x of especiais) { if (x.a > t0) segs.push({ a: t0, b: x.a, f: acel }); segs.push(x); t0 = x.b; } if (t0 < usado) segs.push({ a: t0, b: usado, f: acel }); }
const dur = teaser + segs.reduce((t, x) => t + (x.b - x.a) / x.f, 0) + (congelarEm ? FINAL : 0);
const mapa = (t) => { let o = teaser; for (const x of segs) { if (t < x.b) return o + (t - x.a) / x.f; o += (x.b - x.a) / x.f; } return o; };
const temAudio = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', entrada]).toString().trim() !== '';

// 1) cortes do vídeo (para piscar a linha branca)
const det = spawnSync('ffmpeg', ['-i', entrada, '-vf', (recorte ? `crop=${recorte},` : '') + "select='gt(scene,0.32)',showinfo", '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const cortes = [...det.matchAll(/pts_time:([\d.]+)/g)].map((m) => parseFloat(m[1])).filter((t) => t < usado).map(mapa).filter((t) => t > teaser + 0.3 && t < dur - FINAL);

// 2) camadas gráficas (título e final animado) desenhadas no navegador
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(REC, f)).toString('base64');
const imgEmoji = b64(emoji === 'fogo' ? 'fogo_3d.png' : emoji === 'braba' ? 'caveira_braba.png' : emoji === 'ossos' ? 'caveira_ossos_braba.png' : 'caveira_3d.png');
const esc = emoji === 'braba' || emoji === 'ossos' ? 1.25 : 1; // a caveira braba tem margem para o brilho vermelho
const fonte = (f) => 'data:font/ttf;base64,' + fs.readFileSync(path.join(REC, f)).toString('base64');
const estilo = `<style>@font-face{font-family:Mont;src:url(${fonte('OpenSans.ttf')});font-weight:300 800}@font-face{font-family:Lilita;src:url(${fonte('LilitaOne.ttf')})}
*{margin:0}body{width:${W}px;height:${H}px;background:transparent;overflow:hidden;font-family:Mont,sans-serif}
.t{position:absolute;font-weight:800;color:#fff;-webkit-text-stroke:7px #1A1A1A;paint-order:stroke fill;white-space:nowrap;letter-spacing:-.5px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}
.t b{font-weight:800;color:#E3100F}
.f{position:absolute;left:0;right:0;text-align:center;font-family:Lilita,sans-serif;color:#F2100E;-webkit-text-stroke:20px #0A0A0A;paint-order:stroke fill;filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))}</style>`;
const html = (corpo) => `<html><head>${estilo}</head><body>${corpo}</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  // título
  const camadas = [];
  if (titulo) {
    const t = String(titulo).replace(/\*([^*]+)\*/g, '<b>$1</b>');
    await page.setContent(html(`<div class="t" style="left:72px;top:${BY + 128}px;font-size:52px">${t}</div><img src="${imgEmoji}" style="position:absolute;left:${300 - (esc - 1) * 35}px;top:${BY + 206 - (esc - 1) * 35}px;width:${70 * esc}px">`));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(tmp, 'titulo.png'), omitBackground: true });
    camadas.push('titulo');
  }
  // final animado: vinheta azul + "?/10" + emoji que entra grande e quica
  fs.mkdirSync(path.join(tmp, 'fim'));
  const nF = Math.round(FINAL * FPS);
  for (let i = 0; i < nF; i++) {
    const k = i / FPS;
    const pulo = k < 0.12 ? 1.9 - (k / 0.12) * 0.9 : 1 + Math.max(0, Math.sin((k - 0.12) * 12)) * 0.12 * Math.exp(-(k - 0.12) * 3);
    const s = 360 * pulo, op = k < 0.12 ? 0.55 + k * 3.7 : 1; // entra grande e meio transparente, encolhe e quica
    const anel = Math.min(1, k / 0.5); // onda clara em volta da caveira
    const ox = W / 2 - 15, oy = BY + 1060; // centro da caveira
    const olho = (184 / 256 - 0.5) * s, olhoY = (129 / 256 - 0.5) * s;
    await page.setContent(html(`<div style="position:absolute;left:0;right:0;top:${BY}px;height:${BH}px;background:radial-gradient(ellipse 70% 62% at 50% 50%,rgba(30,90,255,0) 55%,rgba(30,90,255,.55) 100%);opacity:${op}"></div>
      <div class="f" style="top:${BY + 170}px;font-size:170px;transform:scale(${k < 0.1 ? 1.4 - k * 4 : 1})">${textoFinal}</div>
      <div style="position:absolute;left:0;top:${BY}px;width:${W}px;height:${BH}px;overflow:hidden"><div style="position:absolute;left:${ox - 420 * (0.6 + anel * 0.5)}px;top:${oy - BY - 420 * (0.6 + anel * 0.5)}px;width:${840 * (0.6 + anel * 0.5)}px;height:${840 * (0.6 + anel * 0.5)}px;border-radius:50%;background:radial-gradient(circle,rgba(220,255,220,.0) 55%,rgba(220,255,220,.28) 70%,rgba(220,255,220,0) 72%);opacity:${1 - anel * 0.6}"></div></div>
      <img src="${imgEmoji}" style="position:absolute;left:${ox - s * esc / 2}px;top:${oy - s * esc / 2}px;width:${s * esc}px;opacity:${op};filter:drop-shadow(0 18px 24px rgba(0,0,0,.45))">
      ${k > 0.2 && k < 0.5 ? `<img src="${imgEmoji}" style="position:absolute;left:${ox - 360 * 1.9 * esc / 2}px;top:${oy - 360 * 1.9 * esc / 2 - 40}px;width:${360 * 1.9 * esc}px;opacity:${0.55 * (1 - (k - 0.2) / 0.3)}">` : ''}
      ${emoji === 'caveira' ? `<div style="position:absolute;left:${ox + olho - s * 0.12}px;top:${oy + olhoY - s * 0.12}px;width:${s * 0.24}px;height:${s * 0.24}px;border-radius:50%;background:radial-gradient(circle,#fff 0%,#FF2A2A 18%,rgba(255,0,0,.55) 40%,rgba(255,0,0,0) 70%);opacity:${op}"></div>` : ''}`));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(tmp, 'fim', `${String(i).padStart(3, '0')}.png`), omitBackground: true });
  }
  await browser.close();

  // 3) montagem
  const ins = ['-i', entrada];
  if (titulo) ins.push('-loop', '1', '-t', String(dur), '-i', path.join(tmp, 'titulo.png'));
  ins.push('-itsoffset', String(Math.max(0, dur - FINAL)), '-framerate', String(FPS), '-i', path.join(tmp, 'fim', '%03d.png'));
  if (musica) ins.push('-stream_loop', '-1', '-i', musica);
  const iT = titulo ? 1 : null, iF = titulo ? 2 : 1, iM = musica ? iF + 1 : null;
  const linhas = cortes.map((c, n) => `drawbox=x=${120 + ((n * 397) % 840)}:y=${BY}:w=5:h=${BH}:color=white@0.85:t=fill:enable='between(t,${c.toFixed(3)},${(c + 2 / FPS).toFixed(3)})'`).join(',');
  const partes = [...(teaser ? [{ a: usado, b: usado + teaser * VEL_TEASER, f: VEL_TEASER }] : []), ...segs];
  const T0 = (dur - FINAL).toFixed(3), K = `clip((t-${T0})/0.3,0,1)`, Z = `(1+${(ZOOM_FIM - 1).toFixed(3)}*${K})`;
  const treme = (amp, w) => `if(between(t,${T0},${(dur - FINAL + 0.4).toFixed(3)}),${amp}*sin(t*${w}),0)`;
  const Wc = Math.round(W * 1.04 / 2) * 2, Hc = Math.round(BH * 1.04 / 2) * 2;
  let v = `[0:v]${recorte ? `crop=${recorte},` : ''}fps=${FPS},split=${partes.length}${partes.map((_, n) => `[s${n}]`).join('')};` +
    partes.map((x, n) => `[s${n}]trim=start=${x.a.toFixed(3)}:end=${x.b.toFixed(3)},setpts=(PTS-STARTPTS)/${x.f.toFixed(4)}[p${n}]`).join(';') + ';' +
    `${partes.map((_, n) => `[p${n}]`).join('')}concat=n=${partes.length}:v=1:a=0,fps=${FPS},` +
    `${congelarEm ? `tpad=stop_mode=clone:stop_duration=${FINAL},` : ''}` +
    `scale=${Wc}:${Hc}:force_original_aspect_ratio=increase,crop=${Wc}:${Hc},` +
    `scale=w='trunc(${Wc}*${Z}/2)*2':h='trunc(${Hc}*${Z}/2)*2':eval=frame,` +
    `crop=${W}:${BH}:x='clip(iw*(0.5+(${foco[0]}-0.5)*${K})-ow/2+${treme(14, 95)},0,iw-ow)':y='clip(ih*(0.5+(${foco[1]}-0.5)*${K})-oh/2+${treme(10, 83)},0,ih-oh)',` +
    `eq=saturation=1.65:contrast=1.1:brightness=0.015,vibrance=intensity=0.25,unsharp=5:5:0.7,pad=${W}:${H}:0:${BY}:black` +
    `${linhas ? ',' + linhas : ''}${teaser ? `,drawbox=x=0:y=${BY}:w=${W}:h=${BH}:color=white@0.55:t=fill:enable='between(t,${teaser.toFixed(3)},${(teaser + 2 / FPS).toFixed(3)})'` : ''}[base]`;
  let ult = 'base';
  if (titulo) { v += `;[base][${iT}:v]overlay=0:0:enable='lt(t,${(teaser + 2.3).toFixed(2)})'[c1]`; ult = 'c1'; }
  v += `;[${ult}][${iF}:v]overlay=0:0:eof_action=pass[v]`;
  // áudio: música do usuário (preferida) e/ou som original acelerado; volume final -14 LUFS
  let a = '';
  const tempo = acel !== 1 ? `atempo=${Math.min(2, acel)}${acel > 2 ? `,atempo=${acel / 2}` : ''},` : '';
  if (musica && temAudio && manterAudio) a = `[0:a]${tempo}volume=0.35[ao];[${iM}:a]volume=1[am];[ao][am]amix=inputs=2:duration=first,acompressor=threshold=-18dB:ratio=3,loudnorm=I=-14:TP=-1.2:LRA=7[a]`;
  else if (musica) a = `[${iM}:a]atrim=0:${dur.toFixed(2)},afade=t=out:st=${(dur - 0.6).toFixed(2)}:d=0.6,acompressor=threshold=-18dB:ratio=3,loudnorm=I=-14:TP=-1.2:LRA=7[a]`;
  else if (temAudio) a = `[0:a]${tempo}acompressor=threshold=-18dB:ratio=3,loudnorm=I=-14:TP=-1.2:LRA=7[a]`;
  const fc = v + (a ? ';' + a : '');
  const cmd = ['-y', '-v', 'error', ...ins, '-filter_complex', fc, '-map', '[v]', ...(a ? ['-map', '[a]'] : []), '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), ...(a ? ['-c:a', 'aac', '-b:a', '192k'] : []), '-movflags', '+faststart', saida];
  const r = spawnSync('ffmpeg', cmd, { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status) process.exit(r.status);
  console.log(`Pronto: ${saida} (${dur.toFixed(1)} s, ${cortes.length} cortes com linha branca)`);
})();
