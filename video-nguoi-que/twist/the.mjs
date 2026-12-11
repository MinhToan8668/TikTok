// Xuất ảnh nhân vật (PNG nền trong) cho Blender:  node the.mjs <thư mục> <file danh sách .json: [{ten, who, o}]>
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outdir, list] = process.argv; fs.mkdirSync(outdir, { recursive: true }); const L = JSON.parse(fs.readFileSync(list, 'utf8')), root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.jpg') ? 'image/jpeg' : p.endsWith('.png') ? 'image/png' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/the.html`); await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
for (const it of L) { const d = await pg.evaluate(([w, o]) => window.ve(w, o), [it.who, it.o || {}]); const ra = path.join(outdir, it.ten + '.png'); fs.mkdirSync(path.dirname(ra), { recursive: true }); fs.writeFileSync(ra, Buffer.from(d.split(',')[1], 'base64')); }
console.log('xong', L.length); await b.close(); srv.close();
