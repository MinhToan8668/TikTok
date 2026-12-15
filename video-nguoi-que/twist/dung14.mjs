// Phim 14: dựng khung hình — nạp tấm nền + vị trí nhân vật, gọi veKhung(i) trong web/phim14.js, ghi frames14/f%04d.jpg
// Dùng: node dung14.mjs [tu_khung] [den_khung]
import { chromium } from 'playwright';
import fs from 'fs'; import path from 'path';
const D = 'stills/s14/tam', RA = 'frames14'; fs.mkdirSync(RA, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('LOI', e.message));
await p.goto('file://' + path.resolve('web/stick14.html') + '?canh=none');
await p.addScriptTag({ path: path.resolve('web/phim14.js') });
const shots = await p.evaluate(() => SHOT.map(s => s[0]));
for (const c of shots) {
  const nen = `${D}/${c}_1080.jpg`, tr = `${D}/${c}_truoc.png`, js = `${D}/${c}.json`;
  const dl = { c, nen: fs.existsSync(nen) ? 'data:image/jpeg;base64,' + fs.readFileSync(nen).toString('base64') : null,
    truoc: fs.existsSync(tr) ? 'data:image/png;base64,' + fs.readFileSync(tr).toString('base64') : null, neo: fs.existsSync(js) ? JSON.parse(fs.readFileSync(js)) : {} };
  await p.evaluate(async dl => { const nap = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    if (dl.nen) DL.nen[dl.c] = await nap(dl.nen); if (dl.truoc) DL.truoc[dl.c] = await nap(dl.truoc); DL.neo[dl.c] = dl.neo; }, dl);
}
await p.evaluate(v => { DL.vang = v; }, JSON.parse(fs.readFileSync('work/vang14.json')));
const N = await p.evaluate(() => Math.round(DUR * FPS)); const a = +(process.argv[2] || 0), z = +(process.argv[3] || N);
for (let i = a; i < z; i++) {
  const u = await p.evaluate(i => veKhung(i), i);
  fs.writeFileSync(`${RA}/f${String(i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
  if (i % 150 === 0) console.log('khung', i);
}
await b.close(); console.log('xong', z - a);
