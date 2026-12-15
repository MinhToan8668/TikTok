// Chụp các khung thử phong cách người que (phim 14): node chup14.mjs A B C cast
import { chromium } from 'playwright';
import path from 'path';
const ra = path.resolve('stills/s14'), trang = 'file://' + path.resolve('web/stick14.html');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const c of process.argv.slice(2)) {
  const the = c.startsWith('the:') ? c.slice(4) : null;
  await p.goto(trang + (the ? '?the=' + the : '?canh=' + c)); await p.waitForFunction(() => document.title === 'xong');
  const loi = await p.evaluate(() => window.__loi || ''); if (loi) console.log(loi);
  await p.locator('#c').screenshot({ path: the ? `${ra}/the/${the}.png` : `${ra}/stick_${c}.png`, omitBackground: c === 'C' || !!the });
  console.log('xong', c);
}
await b.close();
