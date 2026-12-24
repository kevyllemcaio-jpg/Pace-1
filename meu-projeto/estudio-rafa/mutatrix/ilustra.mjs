// node ilustra.mjs [indices]  -> img/NN.png (1620×2880)
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs'; import path from 'path';
const AQUI = path.dirname(new URL(import.meta.url).pathname), WEB = path.join(AQUI, '../../curtas3d/poderes/web');
const tira = (f) => fs.readFileSync(f, 'utf8').replace(/^import .*$/mg, '').replace(/export /g, '');
const src = [tira(`${WEB}/pessoa.js`).replace(/const TINTA/, 'var TINTA_P').replace(/\bTINTA\b/g, 'TINTA_P').replace(/const q =/, 'var qP ='), tira(`${WEB}/alien.js`), tira(`${AQUI}/cenas.js`)];
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text()));
const quais = process.argv[2] ? process.argv[2].split(',').map(Number) : [...Array(14).keys()];
for (const i of quais) {
  await p.goto('about:blank');
  await p.setContent(`<canvas id=c width=1620 height=2880></canvas><script>${src.join('\n;\n')}
  const g=document.getElementById('c').getContext('2d'); g.scale(1.5,1.5); CENAS[${i}](g);</script>`);
  const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  fs.writeFileSync(`${AQUI}/img/${String(i).padStart(2, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', i);
}
await b.close();
