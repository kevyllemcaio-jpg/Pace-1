import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const raiz = '/home/user/Pace-1/meu-projeto';
const srv = http.createServer((q, r) => { const p = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +(process.argv[4]||2400), height: +(process.argv[5]||1500) } });
pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/curtas3d/fichas/${process.argv[2]}.html`); await pg.waitForFunction('window.pronto === true');
await pg.locator('#c').screenshot({ path: process.argv[3] }); await b.close(); srv.close(); console.log('ok');
