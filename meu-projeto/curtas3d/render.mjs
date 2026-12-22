// node curtas3d/render.mjs <projeto> <pasta-saida> "0,30,60-90"   (renderiza quadros JPEG via Playwright)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [proj, saida, spec] = process.argv.slice(2);
const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = path.join(raiz, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': tipos[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const porta = srv.address().port;
let frames = []; for (const part of spec.split(',')) { const [a, b] = part.split('-').map(Number); if (b == null) frames.push(a); else for (let i = a; i <= b; i++) frames.push(i); }
fs.mkdirSync(saida, { recursive: true });
if (process.env.RESUME) frames = frames.filter((f) => !fs.existsSync(path.join(saida, `f${String(f).padStart(4, '0')}.jpg`)));
const N = Math.min(Number(process.env.WORKERS || 2), frames.length);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let feitos = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: N }, async (_, w) => {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[pg]', m.text().slice(0, 300)); });
  pg.on('pageerror', (e) => console.log('[pgerr]', e.message));
  const [pj, qs] = proj.split('?'); await pg.goto(`http://localhost:${porta}/curtas3d/${pj}/web/index.html${qs ? '?' + qs : ''}`);
  await pg.waitForFunction('window.pronto === true', null, { timeout: 120000 });
  for (let i = w; i < frames.length; i += N) {
    const f = frames[i];
    const url = await pg.evaluate((f) => window.renderFrame(f), f);
    fs.writeFileSync(path.join(saida, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    feitos++; if (feitos % 20 === 0 || feitos === frames.length) console.log(`quadros ${feitos}/${frames.length} ${((Date.now() - t0) / feitos / 1000).toFixed(1)}s/q`);
  }
}));
await browser.close(); srv.close(); console.log('pronto', frames.length);
