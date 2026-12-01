// node render.mjs [trang.html] [ten-file.mp4] — vẽ mọi frame trong một trang, đẩy thẳng JPEG vào ffmpeg
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import {spawn} from 'node:child_process'; import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module'; const {chromium}=createRequire(import.meta.url)('playwright');
const goc=path.dirname(fileURLToPath(import.meta.url)), trang=process.argv[2]||'canh.html', ra=path.join(goc,'out',process.argv[3]||'canh-thu.mp4');
fs.mkdirSync(path.join(goc,'out'),{recursive:true});
const KIEU={'.woff2':'font/woff2','.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg'};
const may=http.createServer((q,s)=>{ const f=path.join(goc,decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(goc)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200,{'Content-Type':KIEU[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(s); });
await new Promise(r=>may.listen(0,'127.0.0.1',r)); const cong=may.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('LỖI TRANG',e.message)); p.on('console',m=>{ if(m.type()==='error') console.log('console:',m.text()); });
await p.goto(`http://127.0.0.1:${cong}/${trang}?render=1`); await p.waitForFunction('window.veKhung&&window.TONG&&(window.SAN_SANG||!document.fonts||document.title.startsWith("Cảnh thử"))',null,{timeout:60000});
if(process.env.CHI_DEM){ console.log(await p.evaluate('window.TONG')); await b.close(); may.close(); process.exit(0); }  // chỉ in tổng số khung hình
const tong=await p.evaluate('window.TONG'), chi=process.env.CHI_KHUNG, tu=+(process.env.TU||0), den=+(process.env.DEN||tong);
if(chi){ for(const f of chi.split(',')){ await p.evaluate(f=>window.veKhung(f),+f); const d=await p.evaluate(()=>document.getElementById('cv').toDataURL('image/jpeg',0.9)); fs.writeFileSync(path.join(goc,'out',`khung-${f}.jpg`),Buffer.from(d.split(',')[1],'base64')); } }
else { const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',ra],{stdio:['pipe','inherit','inherit']});
  const t0=Date.now(); for(let f=tu;f<den;f++){ await p.evaluate(f=>window.veKhung(f),f); const d=await p.evaluate(()=>document.getElementById('cv').toDataURL('image/jpeg',0.93)); ff.stdin.write(Buffer.from(d.split(',')[1],'base64')); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log(`Xong ${den-tu} frame trong ${((Date.now()-t0)/1000).toFixed(1)} giây → ${ra}`); }
await b.close(); may.close();
