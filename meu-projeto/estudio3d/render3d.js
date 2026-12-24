#!/usr/bin/env node
// Renderiza um vídeo 3D do estúdio (vertical 1080x1920, 30 fps, com narração).
//
// Uso:
//   node estudio3d/render3d.js ponte            -> saida/ponte.mp4
//   node estudio3d/render3d.js ponte --previa   -> um PNG por bloco (rápido, para conferir)
//   node estudio3d/render3d.js ponte --sem-voz  -> sem narração (tempos estimados)
//   --escala=1  renderiza o 3D em 720x1280 (mais rápido); padrão 1.5 = 1080x1920
//   --horizontal  vídeo deitado 1920x1080 (YouTube)
//   --rapido    prévia rápida em 720x1280 (para conferir o vídeo antes do render final)
//   --2k        qualidade 2K: 1440x2560 (ou config.qualidade = '2k' no vídeo)
//   --so-audio  refaz só o áudio (voz + efeitos + música) em cima do vídeo já pronto (rápido)
//   --so-audio --refazer-final  troca só o final (renderiza o último bloco e emenda no vídeo pronto)
//   --final-antigo  usa o final antigo "link na bio" (para remixar vídeos antigos)
//   --limpo --de=10 --ate=13  recorta só esse trecho, sem textos e sem áudio (saida/clipes/)
// Música de fundo original entra automaticamente (desligue com config.musica = false no vídeo).

const { chromium } = require('playwright');
const { spawn, spawnSync, execFileSync } = require('child_process');
const crypto = require('crypto');
const express = require('express');
const fs = require('fs');
const path = require('path');
const { musicar } = require('./musicar');

const args = process.argv.slice(2);
const nome = args.find((a) => !a.startsWith('--'));
if (!nome) {
  console.error('Uso: node estudio3d/render3d.js <video> [--previa] [--sem-voz] [--escala=1.5]');
  process.exit(1);
}
const previa = args.includes('--previa');
const comVoz = !args.includes('--sem-voz');
let escala = parseFloat((args.find((a) => a.startsWith('--escala=')) || '--escala=1.5').split('=')[1]);
const limpo = args.includes('--limpo');
const soAudio = args.includes('--so-audio');
const finalAntigo = args.includes('--final-antigo');
const refazerFinal = args.includes('--refazer-final'); // com --so-audio: renderiza de novo só o último bloco
const horizontal = args.includes('--horizontal'); // vídeo deitado 1920x1080 (YouTube)
// 2K: --2k ou `qualidade: '2k'` no config do vídeo -> 1440x2560 (vertical) / 2560x1440 (horizontal)
const rapido = args.includes('--rapido'); // prévia rápida: 720x1280, compressão veloz
const doisK = !rapido && (args.includes('--2k') || (() => { try { return /qualidade:\s*['"]2k['"]/.test(fs.readFileSync(path.join(__dirname, 'videos', `${nome}.js`), 'utf8')); } catch (e) { return false; } })());
const DSF = rapido ? 1 : doisK ? 2 : 1.5;
const VW = horizontal ? 1280 : 720, VH = horizontal ? 720 : 1280;
const SAIDA = rapido ? (horizontal ? '1280:720' : '720:1280') : doisK ? (horizontal ? '2560:1440' : '1440:2560') : (horizontal ? '1920:1080' : '1080:1920');
const CRF = rapido ? '23' : doisK ? '17' : '19';
const PRESET = rapido ? 'veryfast' : 'medium';
if (rapido && !args.some((a) => a.startsWith('--escala='))) escala = 1;
if (doisK && !args.some((a) => a.startsWith('--escala='))) escala = 2; // 3D renderizado já em 2K
const argNum = (n) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? parseFloat(a.split('=')[1]) : null; };
const trechoDe = argNum('de'), trechoAte = argNum('ate'); // recorte de cena (sem áudio)
const raiz = path.join(__dirname, '..');
const pastaSaida = path.join(raiz, 'saida');
const pastaVoz = path.join(pastaSaida, '.voz');
fs.mkdirSync(pastaVoz, { recursive: true });

const ATRASO_FALA = 0.2; // igual ao motor.js
const PAUSA = 0.35;
const FPS = 30;

function ffmpeg(a) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
}

// Fim real da fala (ignora o silêncio que a voz sintética deixa no final).
function fimDaFala(arq) {
  const total = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq]).toString());
  const log = spawnSync('ffmpeg', ['-i', arq, '-af', 'silencedetect=n=-45dB:d=0.15', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const ini = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => parseFloat(m[1]));
  const ult = ini[ini.length - 1];
  return ult && total - ult < 1.5 ? ult : total;
}

const { SONS, arquivoSom: gerarSom } = require('./sons');
const arquivoSom = (tipo) => gerarSom(tipo, pastaVoz);

(async () => {
  // Servidor local: o navegador precisa de http:// para carregar módulos (three.js).
  const app = express();
  app.use(express.static(raiz));
  const servidor = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const porta = servidor.address().port;

  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
  page.on('pageerror', (e) => console.error('ERRO NA PÁGINA:', e.message));
  page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()));
  await page.goto(`http://127.0.0.1:${porta}/estudio3d/pagina.html?video=${nome}&escala=${escala}${limpo ? '&limpo=1' : ''}${horizontal ? '&formato=horizontal' : ''}${finalAntigo ? '&finalAntigo=1' : ''}`);
  await page.waitForFunction(() => window.PRONTO === true, null, { timeout: 60000 });

  // 1) Narração: um MP3 + tempos das palavras por bloco (com cache).
  const config = await page.evaluate(() => MOTOR.config);
  const vozPadrao = config.voz || 'pt-BR-AntonioNeural';
  const velocidade = config.velocidade || '+10%';
  const falas = await page.evaluate(() => MOTOR.falas());
  const vozes = await page.evaluate(() => (MOTOR.vozes ? MOTOR.vozes() : []));
  const vels = await page.evaluate(() => (MOTOR.velocidades ? MOTOR.velocidades() : []));
  const tons = await page.evaluate(() => (MOTOR.tons ? MOTOR.tons() : []));
  const audios = [];
  const leads = []; // silêncio cortado do começo de cada fala (ritmo corrido)
  // ritmo: 'corrido' -> uma fala emenda na outra (corta o silêncio do começo/fim, quase sem pausa)
  const corrido = config.ritmo === 'corrido';
  const pausa = corrido ? (config.pausa ?? 0.18) : PAUSA; // corrido: só um respirinho entre as falas
  // narração GRAVADA pelo usuário (estudio3d/narracao/<nome>.json + .wav, gerados por narracao.py)
  const narr = config.narracao ? JSON.parse(fs.readFileSync(path.join(__dirname, 'narracao', `${config.narracao}.json`), 'utf8')) : null;
  if (narr) {
    const tempos = narr.blocos.map((b) => (b.inicio == null ? { dur: 0.05, palavras: [] } : { dur: b.fim - b.inicio, palavras: b.palavras.map((p) => ({ ...p, inicio: p.inicio - ATRASO_FALA, fim: p.fim - ATRASO_FALA })) }));
    await page.evaluate((t) => MOTOR.definirTempos(t), tempos);
    falas.forEach(() => { audios.push(null); leads.push(0); });
  } else if (comVoz) {
    const tempos = falas.map((fala, i) => {
      if (!fala) { audios.push(null); leads.push(0); return null; }
      const voz = vozes[i] || vozPadrao;
      const vel = vels[i] || velocidade, tom = tons[i];
      const id = crypto.createHash('sha1').update(`${voz}|${vel}|${fala}${tom ? '|' + tom : ''}`).digest('hex').slice(0, 12);
      const mp3 = path.join(pastaVoz, `${id}.mp3`), json = path.join(pastaVoz, `${id}.json`);
      if (!fs.existsSync(mp3) || !fs.existsSync(json)) {
        process.stdout.write(`voz: bloco ${i + 1}... `);
        execFileSync('python3', [path.join(raiz, 'estudio', 'voz.py'), fala, mp3, voz, vel, json, ...(tom ? [tom] : [])], { stdio: 'inherit' });
        console.log('ok');
      }
      audios.push(mp3);
      const pal = JSON.parse(fs.readFileSync(json, 'utf8'));
      const lead = corrido && pal.length ? Math.max(0, pal[0].inicio + ATRASO_FALA - 0.02) : 0;
      leads.push(lead);
      return { dur: ATRASO_FALA + fimDaFala(mp3) - lead + pausa, palavras: pal.map((p) => ({ ...p, inicio: p.inicio - lead, fim: p.fim - lead })) };
    });
    await page.evaluate((t) => MOTOR.definirTempos(t), tempos);
  }
  const duracao = await page.evaluate(() => MOTOR.duracao());
  const inicios = await page.evaluate(() => MOTOR.inicios());
  // --so-tempos: salva os inícios dos blocos (para montar a trilha por cena) e sai
  if (args.includes('--so-tempos')) {
    fs.writeFileSync(path.join(pastaSaida, `${nome}-tempos.json`), JSON.stringify({ duracao, inicios }));
    console.log(`tempos: saida/${nome}-tempos.json (${duracao.toFixed(1)} s)`);
    await browser.close(); servidor.close(); return;
  }
  const desenhar = (t) => page.evaluate((t) => MOTOR.quadro(t), t);

  // --quadros=1.2,3.4  -> um PNG em cada instante (para conferir impactos)
  const quadrosArg = args.find((a) => a.startsWith('--quadros='));
  if (quadrosArg) {
    for (const t of quadrosArg.split('=')[1].split(',').map(Number)) {
      await desenhar(t);
      const arq = path.join(pastaSaida, `${nome}-t${t.toFixed(2)}.png`);
      await page.screenshot({ path: arq });
      console.log(arq);
    }
    await browser.close(); servidor.close(); return;
  }
  if (previa) {
    for (let i = 0; i < inicios.length; i++) {
      const fim = i + 1 < inicios.length ? inicios[i + 1] : duracao;
      await desenhar(inicios[i] + (fim - inicios[i]) * 0.75);
      const arq = path.join(pastaSaida, `${nome}-bloco${String(i + 1).padStart(2, '0')}.png`);
      await page.screenshot({ path: arq });
      console.log(arq);
    }
    await browser.close();
    servidor.close();
    return;
  }

  // Recorte de um trecho (cena limpa, sem áudio) — usado nos criativos de anúncio
  if (trechoDe != null && trechoAte != null) {
    const pasta = path.join(pastaSaida, 'clipes');
    fs.mkdirSync(pasta, { recursive: true });
    const arq = path.join(pasta, `${nome}_${trechoDe.toFixed(2)}_${trechoAte.toFixed(2)}.mp4`);
    const ffc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `scale=${SAIDA}`, '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', 'yuv420p', arq], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fimC = new Promise((ok, erro) => ffc.on('close', (c) => (c === 0 ? ok() : erro(new Error(`ffmpeg ${c}`)))));
    for (let f = Math.round(trechoDe * FPS); f < Math.round(trechoAte * FPS); f++) {
      await desenhar(f / FPS);
      const img = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ffc.stdin.write(img)) await new Promise((r) => ffc.stdin.once('drain', r));
    }
    ffc.stdin.end();
    await fimC;
    await browser.close();
    servidor.close();
    console.log(arq);
    return;
  }

  // 2) Quadros -> vídeo, em PEDAÇOS de 10 s salvos no disco (retomável: se o ambiente
  //    reiniciar, os pedaços já prontos são reaproveitados e o render continua de onde parou).
  const semAudio = path.join(pastaSaida, `.${nome}-sem-audio.mp4`);
  let pastaPedacos = null;
  if (soAudio) {
    const anterior = path.join(pastaSaida, '.sem-musica', `${nome}.mp4`);
    if (!fs.existsSync(anterior)) throw new Error(`não achei ${anterior} (renderize o vídeo inteiro primeiro)`);
    if (!refazerFinal) ffmpeg(['-i', anterior, '-map', '0:v', '-c', 'copy', semAudio]);
    else {
      // renderiza só o último bloco e emenda no vídeo anterior cortado no início dele
      const ini = inicios[inicios.length - 1];
      const clipe = path.join(pastaSaida, `.${nome}-final.mp4`);
      const ffc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-vf', `scale=${SAIDA}`, '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', 'yuv420p', clipe], { stdio: ['pipe', 'inherit', 'inherit'] });
      const fimC = new Promise((ok, erro) => ffc.on('close', (c) => (c === 0 ? ok() : erro(new Error(`ffmpeg ${c}`)))));
      for (let f = Math.round(ini * FPS); f < Math.round(duracao * FPS); f++) {
        await desenhar(f / FPS);
        const img = await page.screenshot({ type: 'jpeg', quality: 92 });
        if (!ffc.stdin.write(img)) await new Promise((r) => ffc.stdin.once('drain', r));
      }
      ffc.stdin.end();
      await fimC;
      const nIni = Math.round(ini * FPS);
      ffmpeg(['-i', anterior, '-i', clipe, '-filter_complex',
        `[0:v]trim=end_frame=${nIni},setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0[v]`,
        '-map', '[v]', '-r', String(FPS), '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', 'yuv420p', semAudio]);
      fs.rmSync(clipe);
    }
  } else {
  const total = Math.round(duracao * FPS);
  const PEDACO = FPS * 10;
  const assinatura = crypto.createHash('sha1').update(JSON.stringify({ nome, total, escala, horizontal, inicios, codigo: [`estudio3d/videos/${nome}.js`, 'estudio3d/motor.js', 'estudio3d/cenarios/rua.js', 'estudio3d/cenarios/cozinha.js', 'estudio3d/cenarios/quarto.js', 'estudio3d/cenarios/sala.js', 'estudio3d/cenarios/jogo-blocos.js', 'estudio3d/personagem3d.js', 'estudio3d/personagem-toon.js', 'estudio3d/rosto-objeto.js', 'estudio3d/desenho2d.js', 'estudio3d/desenho-medieval.js', 'estudio3d/personagem-flat.js', 'estudio3d/estilo-cinema.js', 'estudio3d/cenarios/cidade-sp.js', 'estudio3d/cenarios/medieval3d.js', 'estudio3d/formato-dias.js', 'estudio3d/cenarios/campo-rpg.js', 'estudio3d/hud-rpg.js'].map((f) => { try { return fs.readFileSync(path.join(raiz, f), 'utf8'); } catch (e) { return ''; } }).join('') })).digest('hex').slice(0, 10);
  pastaPedacos = path.join(pastaSaida, '.pedacos', `${nome}-${assinatura}`);
  fs.mkdirSync(pastaPedacos, { recursive: true });
  const nPedacos = Math.ceil(total / PEDACO);
  const t0 = Date.now();
  let feitos = 0;
  for (let k = 0; k < nPedacos; k++) {
    const arq = path.join(pastaPedacos, `p${String(k).padStart(4, '0')}.mp4`);
    if (fs.existsSync(arq)) continue; // já renderizado antes
    const tmpArq = arq + '.tmp.mp4';
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `scale=${SAIDA}`, '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', 'yuv420p', tmpArq], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fimFF = new Promise((ok, erro) => ff.on('close', (c) => (c === 0 ? ok() : erro(new Error(`ffmpeg saiu com ${c}`)))));
    const ini = k * PEDACO, fim = Math.min(total, ini + PEDACO);
    for (let f = ini; f < fim; f++) {
      await desenhar(f / FPS);
      const img = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
      feitos++;
      if (f % FPS === 0) {
        const resta = ((Date.now() - t0) / feitos) * (total - f) / 1000;
        process.stdout.write(`\rquadros: ${f}/${total}  (faltam ~${Math.round(resta)} s)   `);
      }
    }
    ff.stdin.end();
    await fimFF;
    fs.renameSync(tmpArq, arq); // só vira "pronto" quando o pedaço termina inteiro
  }
  const listaPedacos = path.join(pastaPedacos, 'lista.txt');
  fs.writeFileSync(listaPedacos, Array.from({ length: nPedacos }, (_, k) => `file 'p${String(k).padStart(4, '0')}.mp4'`).join('\n'));
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', listaPedacos, '-c', 'copy', semAudio]);
  console.log(`\rquadros: ${total}/${total}                         `);
  }

  // 3) Áudio: narração + efeitos
  const sons = await page.evaluate(() => MOTOR.sons());
  console.log('efeitos: ' + sons.map((s) => `${s.tipo}@${s.t.toFixed(1)}`).join(' '));
  await browser.close();
  servidor.close();
  const faixas = []; // [arquivo, início, volume]
  // o começo silencioso cortado (lead) entra antes do início do bloco; atrim tira o que sobraria antes de 0
  audios.forEach((a, i) => a && faixas.push([a, inicios[i] + ATRASO_FALA - (leads[i] || 0), 1.5, leads[i] || 0]));
  if (narr) faixas.push([path.join(__dirname, 'narracao', narr.audio), 0, 1.0]);
  sons.forEach((s) => SONS[s.tipo] && faixas.push([arquivoSom(s.tipo), Math.max(0, s.t), 0.55]));
  const entradas = ['-i', semAudio];
  // sem voz e sem efeitos (ex.: o áudio entra depois): faixa de silêncio para o amix não falhar
  if (!faixas.length) { const silencio = path.join(pastaVoz, 'silencio.wav'); if (!fs.existsSync(silencio)) ffmpeg(['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '1', silencio]); faixas.push([silencio, 0, 1]); }
  faixas.forEach(([a]) => entradas.push('-i', a));
  const filtro =
    faixas.map(([, ini, vol], i) => `[${i + 1}:a]aresample=44100,${ini < 0 ? `atrim=start=${(-ini).toFixed(3)},asetpts=PTS-STARTPTS,` : ''}volume=${vol},adelay=${Math.round(Math.max(0, ini) * 1000)}:all=1[s${i}]`).join(';') +
    `;${faixas.map((_, i) => `[s${i}]`).join('')}amix=inputs=${faixas.length}:normalize=0,alimiter=limit=0.95,apad[a]`;
  // versão só com voz e efeitos (guardada) + versão final com música de fundo
  const semMusica = path.join(pastaSaida, '.sem-musica', `${nome}.mp4`);
  fs.mkdirSync(path.dirname(semMusica), { recursive: true });
  ffmpeg([...entradas, '-filter_complex', filtro, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', semMusica]);
  fs.rmSync(semAudio);
  if (config.musica === false) fs.copyFileSync(semMusica, path.join(pastaSaida, `${nome}.mp4`));
  else musicar(nome);
  if (pastaPedacos) fs.rmSync(pastaPedacos, { recursive: true, force: true });
  console.log(`Pronto: ${path.join(pastaSaida, `${nome}.mp4`)} (${duracao.toFixed(1)} s)`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
