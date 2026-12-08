// Xuất khung hình sang JSON cho Blender:  HASH="?phim=08" node xuat-blender.mjs <thư mục ra> "120,450"
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outdir, spec] = process.argv; fs.mkdirSync(outdir, { recursive: true });
const frames = spec.split(',').map(Number), root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.HASH || ''}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
for (const f of frames) { const d = await pg.evaluate((f) => JSON.stringify(window.exportFrame(f, { shader: true })), f); fs.writeFileSync(path.join(outdir, `f${String(f).padStart(4, '0')}.json`), d); console.log(f, (d.length / 1e6).toFixed(1), 'MB'); }
await b.close(); srv.close();
