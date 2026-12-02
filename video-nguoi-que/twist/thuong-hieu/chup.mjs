// node chup.mjs → ghi avatar.png và banner.png cạnh file này (cần ../web/toon.js, chạy bash ../caidat.sh trước)
import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright'), goc = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({args: ['--allow-file-access-from-files']}), p = await b.newPage({viewport: {width: 2600, height: 2400}});
p.on('pageerror', e => console.log('LỖI TRANG', e.message)); await p.goto('file://' + path.join(goc, 'trang.html')); await p.waitForFunction('window.XONG');
for (const ten of ['avatar', 'banner']) await p.locator('#' + ten).screenshot({path: path.join(goc, ten + '.png')});
await b.close();
