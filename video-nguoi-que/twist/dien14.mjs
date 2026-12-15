// Phim 14: vẽ chuỗi ảnh thẻ nhân vật cho Blender: work/seq14/<cảnh>_<thẻ>/fNNNN.png (liên kết tới work/seq14/u/<băm>.png, ảnh trùng chỉ lưu một lần).
// Cần: work/canh14.json (python3 blender/canh14.py), work/vang14.json (độ lớn giọng từng khung). Dùng: node dien14.mjs [chỉ cảnh...]
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const GOC = 'work/seq14', U = path.join(GOC, 'u'); fs.mkdirSync(U, { recursive: true });
const CAO = new Set(['tk_nhin', 'tk_nhay', 'tk_cup', 'dui_lon', 'bulb', 'tk_sep']);       // thẻ cận cảnh: ảnh nét hơn
const VUA = new Set(['icon_turkey', 'icon_dinner', 'nam1974', 'soldout', 'bubble']);
const chon = process.argv.slice(2);
const L = JSON.parse(fs.readFileSync('work/canh14.json')).filter(j => !chon.length || chon.includes(j.shot));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('LOI', e.message));
await p.goto('file://' + path.resolve('web/stick14.html') + '?canh=none');
await p.addScriptTag({ path: path.resolve('web/phim14.js') }); await p.addScriptTag({ path: path.resolve('web/dien14.js') });
await p.evaluate(v => { DL.vang = v; }, JSON.parse(fs.readFileSync('work/vang14.json')));
let moi = 0, tong = 0;
for (const j of L) {
  const thu = path.join(GOC, `${j.shot}_${j.ten}`); fs.rmSync(thu, { recursive: true, force: true }); fs.mkdirSync(thu, { recursive: true });
  const s = CAO.has(j.ten) ? 1.0 : VUA.has(j.ten) ? 0.6 : 0.55;
  for (let f = j.f0; f < j.f1; f++) {
    const d = await p.evaluate(([n, t, s]) => veThe(n, t, s), [j.ten, f / 30, s]);
    const buf = Buffer.from(d.split(',')[1], 'base64'), h = crypto.createHash('md5').update(buf).digest('hex').slice(0, 16), u = path.join(U, h + '.png');
    if (!fs.existsSync(u)) { fs.writeFileSync(u, buf); moi++; }
    fs.symlinkSync(path.join('..', 'u', h + '.png'), path.join(thu, `f${String(f).padStart(4, '0')}.png`)); tong++;
  }
  console.log(j.shot, j.ten, j.f1 - j.f0);
}
const cs = await p.evaluate(() => veThe('cuaso', 0, 0.4)); fs.mkdirSync('stills/s14/the', { recursive: true }); fs.writeFileSync('stills/s14/the/cuaso.png', Buffer.from(cs.split(',')[1], 'base64'));
const tv = await p.evaluate(() => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); THE.manTV(); const c = document.createElement('canvas'); c.width = 1080; c.height = 810; c.getContext('2d').drawImage(cv, 0, 0, 1080, 810, 0, 0, 1080, 810); return c.toDataURL('image/png'); });
fs.writeFileSync('stills/s14/the/manTV_crop.png', Buffer.from(tv.split(',')[1], 'base64'));
console.log('xong', tong, 'khung,', moi, 'ảnh mới'); await b.close();
