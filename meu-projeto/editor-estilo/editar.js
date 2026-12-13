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
const titulo = opt('titulo', null), emoji = opt('emoji', 'caveira'), textoFinal = opt('final', '?/10');
const musica = opt('musica', null), acel = parseFloat(opt('acelerar', '1')), manterAudio = opt('manter-audio', false) === true;
const saida = opt('saida', path.join(path.dirname(entrada), path.basename(entrada, path.extname(entrada)) + '-editado.mp4'));
const W = 1080, H = 1920, BY = 249, BH = 1428, FPS = 30, FINAL = 1.8;
const REC = path.join(__dirname, 'recursos');
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'edit-'));

const dur0 = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', entrada]).toString());
const dur = dur0 / acel;
const temAudio = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', entrada]).toString().trim() !== '';

// 1) cortes do vídeo (para piscar a linha branca)
const det = spawnSync('ffmpeg', ['-i', entrada, '-vf', "select='gt(scene,0.32)',showinfo", '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const cortes = [...det.matchAll(/pts_time:([\d.]+)/g)].map((m) => parseFloat(m[1]) / acel).filter((t) => t > 0.3 && t < dur - FINAL);

// 2) camadas gráficas (título e final animado) desenhadas no navegador
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(REC, f)).toString('base64');
const imgEmoji = b64(emoji === 'fogo' ? 'fogo_3d.png' : 'caveira_3d.png');
const estilo = `<style>*{margin:0}body{width:${W}px;height:${H}px;background:transparent;overflow:hidden;font-family:Inter,sans-serif}
.t{position:absolute;font-weight:800;color:#fff;-webkit-text-stroke:9px #000;paint-order:stroke fill;white-space:nowrap}.t b{color:#E8261F}
.f{position:absolute;left:0;right:0;text-align:center;font-weight:900;color:#E8261F;-webkit-text-stroke:16px #fff;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.35)}</style>`;
const html = (corpo) => `<html><head>${estilo}</head><body>${corpo}</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  // título
  const camadas = [];
  if (titulo) {
    const t = String(titulo).replace(/\*([^*]+)\*/g, '<b>$1</b>');
    await page.setContent(html(`<div class="t" style="left:70px;top:${BY + 150}px;font-size:54px">${t}</div><img src="${imgEmoji}" style="position:absolute;left:${70 + 230}px;top:${BY + 222}px;width:64px">`));
    await page.screenshot({ path: path.join(tmp, 'titulo.png'), omitBackground: true });
    camadas.push('titulo');
  }
  // final animado: vinheta azul + "?/10" + emoji que entra grande e quica
  fs.mkdirSync(path.join(tmp, 'fim'));
  const nF = Math.round(FINAL * FPS);
  for (let i = 0; i < nF; i++) {
    const k = i / FPS;
    const pulo = k < 0.12 ? 1.9 - (k / 0.12) * 0.9 : 1 + Math.max(0, Math.sin((k - 0.12) * 12)) * 0.12 * Math.exp(-(k - 0.12) * 3);
    const s = 430 * pulo, op = Math.min(1, k / 0.06);
    await page.setContent(html(`<div style="position:absolute;left:0;right:0;top:${BY}px;height:${BH}px;background:radial-gradient(ellipse 70% 62% at 50% 50%,rgba(30,90,255,0) 55%,rgba(30,90,255,.55) 100%);opacity:${op}"></div>
      <div class="f" style="top:${BY + 120}px;font-size:132px;transform:scale(${k < 0.1 ? 1.4 - k * 4 : 1})">${textoFinal}</div>
      <img src="${imgEmoji}" style="position:absolute;left:${W / 2 - s / 2 - 40}px;top:${BY + 1010 - s / 2}px;width:${s}px;opacity:${op};filter:drop-shadow(0 18px 24px rgba(0,0,0,.45))">`));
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
  let v = `[0:v]setpts=PTS/${acel},fps=${FPS},scale=${W}:${BH}:force_original_aspect_ratio=increase,crop=${W}:${BH},` +
    `eq=saturation=1.35:contrast=1.06:brightness=0.01,unsharp=5:5:0.6,pad=${W}:${H}:0:${BY}:black${linhas ? ',' + linhas : ''}[base]`;
  let ult = 'base';
  if (titulo) { v += `;[base][${iT}:v]overlay=0:0:enable='lt(t,2.5)'[c1]`; ult = 'c1'; }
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
