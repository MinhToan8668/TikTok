#!/usr/bin/env node
/* kho.mjs: chuyển proxy giữa Mac và cloud qua GitHub Releases của repo PRIVATE này.
   node kho.mjs proxy <thư mục source> <dự án>   (Mac) tạo proxy 540p vào <dự án>/proxy + proxy.json, cần ffmpeg, không đụng file gốc
   node kho.mjs day   <dự án>                    (Mac) gửi proxy lên release tên <dự án>, ghi kho.json
   node kho.mjs keo   <dự án>                    (cloud) tải proxy theo kho.json về <dự án>/proxy
   File chữ (BAN-GIAO.md, timeline.json, proxy.json, kho.json) đi bằng git commit + push như thường.
   Đăng nhập: biến GH_TOKEN, hoặc `gh auth login` trên Mac. */
import { createReadStream, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import https from 'node:https';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const GOC = dirname(fileURLToPath(import.meta.url)), API = process.env.KHO_API || 'https://api.github.com';
const TOI_DA = 2 * 1024 ** 3, CANH_NGAN = 540, DUOI_VIDEO = /\.(mov|mp4|m4v|mxf|mts|avi|mkv)$/i;   // GitHub: mỗi file dưới 2 GiB
const mb = n => (n / 1e6).toFixed(1) + ' MB';

function duAn(t) { if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(t || '')) throw new Error('Tên dự án chỉ gồm chữ thường không dấu, số, gạch ngang. Ví dụ: vlog-da-lat'); return t; }
function khoa() {
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try { return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim(); } catch { throw new Error('Chưa đăng nhập GitHub: chạy gh auth login'); }
}
function tenRepo() {
  if (process.env.KHO_REPO) return process.env.KHO_REPO;
  const u = execFileSync('git', ['-C', GOC, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
  const m = u.replace(/\.git$/, '').match(/([\w.-]+)\/([\w.-]+)$/); if (!m) throw new Error('Không đọc được tên repo từ git remote');
  return m[1] + '/' + m[2];
}
const dau = () => ({ authorization: 'Bearer ' + khoa(), 'user-agent': 'kho-video', 'x-github-api-version': '2022-11-28' });
async function goi(duong, tuy = {}) {
  const r = await fetch(API + '/repos/' + tenRepo() + duong, { ...tuy, headers: { accept: 'application/vnd.github+json', ...dau(), ...tuy.headers } });
  if (r.status === 404 && tuy.cho404) return null;
  if (!r.ok) throw new Error(`GitHub ${duong || '/'}: http ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r;
}
async function dsAsset(id) {
  const ra = [];
  for (let trang = 1; ; trang++) { const d = await (await goi(`/releases/${id}/assets?per_page=100&page=${trang}`)).json(); ra.push(...d); if (d.length < 100) return ra; }
}
async function bam(f) { const h = createHash('sha256'); for await (const b of createReadStream(f)) h.update(b); return h.digest('hex'); }
function quet(goc) {
  return readdirSync(goc, { withFileTypes: true }).filter(e => !e.name.startsWith('.') && !e.name.endsWith('.dang-tai'))
    .flatMap(e => { const p = join(goc, e.name); return e.isDirectory() ? quet(p) : e.isFile() ? [p] : []; });
}

/* tên file trên GitHub đặt theo mã băm vì GitHub đổi dấu tiếng Việt và khoảng trắng thành dấu chấm */
function guiAsset(uploadUrl, f, ten) {
  const u = new URL(uploadUrl.replace(/\{.*$/, '')); u.searchParams.set('name', ten);
  return new Promise((ok, hong) => {
    const r = (u.protocol === 'http:' ? http : https).request(u, { method: 'POST', headers: { ...dau(), 'content-type': 'application/octet-stream', 'content-length': statSync(f).size } }, res => {
      let t = ''; res.on('data', b => { t += b; }); res.on('end', () => res.statusCode === 201 ? ok() : hong(new Error(`Gửi ${basename(f)}: http ${res.statusCode} ${t.slice(0, 200)}`)));
    });
    r.on('error', hong); createReadStream(f).on('error', hong).pipe(r);
  });
}
async function day(da) {
  duAn(da); const thu = join(GOC, da, 'proxy');
  if (!existsSync(thu)) throw new Error(`Chưa có ${da}/proxy, chạy lệnh proxy trước`);
  const repo = await (await goi('')).json();
  if (!repo.private) throw new Error('Repo đang CÔNG KHAI, không gửi video lên. Chuyển repo sang private trước.');
  const rel = await goi('/releases/tags/' + da, { cho404: true }) || await goi('/releases', { method: 'POST', body: JSON.stringify({ tag_name: da, name: da, body: 'Proxy tạm' }) });
  const { id, upload_url } = await rel.json(), co = new Map((await dsAsset(id)).map(a => [a.name, a])), kho = []; let n = 0;
  for (const f of quet(thu)) {
    const size = statSync(f).size; if (size >= TOI_DA) throw new Error(`${basename(f)} quá 2 GB, cắt nhỏ source rồi tạo lại proxy`);
    const sha256 = await bam(f), asset = sha256.slice(0, 32) + extname(f).toLowerCase(), cu = co.get(asset);
    if (!cu || cu.state !== 'uploaded' || cu.size !== size) {
      if (cu) await goi('/releases/assets/' + cu.id, { method: 'DELETE' });   // lần gửi trước đứt giữa chừng
      await guiAsset(upload_url, f, asset); n++; console.log(`↑ ${basename(f)} (${mb(size)})`);
    }
    kho.push({ ten: basename(f), asset, size, sha256 });
  }
  writeFileSync(join(GOC, da, 'kho.json'), JSON.stringify(kho, null, 1));
  console.log(`✓ Đã gửi ${n} file mới, tổng ${kho.length} file (${mb(kho.reduce((t, x) => t + x.size, 0))}). Giờ commit và push thư mục ${da}.`);
}
async function keo(da) {
  duAn(da); const fk = join(GOC, da, 'kho.json'), thu = join(GOC, da, 'proxy'); let n = 0;
  if (!existsSync(fk)) throw new Error(`Chưa có ${da}/kho.json: git pull, hoặc Mac chưa gửi xong`);
  const { id } = await (await goi('/releases/tags/' + da)).json(), co = new Map((await dsAsset(id)).map(a => [a.name, a]));
  mkdirSync(thu, { recursive: true });
  for (const o of JSON.parse(readFileSync(fk, 'utf8'))) {
    if (basename(o.ten) !== o.ten || o.ten.startsWith('.')) throw new Error('Tên file không an toàn: ' + o.ten);
    const p = join(thu, o.ten), tam = p + '.dang-tai', a = co.get(o.asset);
    if (existsSync(p) && await bam(p) === o.sha256) continue;
    if (!a) throw new Error('Trên GitHub thiếu file ' + o.ten);
    const r = await goi('/releases/assets/' + a.id, { headers: { accept: 'application/octet-stream' } });
    await pipeline(Readable.fromWeb(r.body), createWriteStream(tam));
    if (await bam(tam) !== o.sha256) { rmSync(tam); throw new Error('File tải về bị hỏng, chạy lại: ' + o.ten); }
    renameSync(tam, p); n++; console.log(`↓ ${o.ten} (${mb(o.size)})`);
  }
  console.log(`✓ Đã tải ${n} file, đủ proxy trong ${da}/proxy`);
}

function thongTin(f) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], { encoding: 'utf8', maxBuffer: 1 << 26 }));
  const v = j.streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic); if (!v) return null;
  const so = s => { const [a, b] = String(s).split('/').map(Number); return a / (b || 1); };
  return { fps: v.r_frame_rate, fps_khong_deu: Math.abs(so(v.r_frame_rate) - so(v.avg_frame_rate)) / so(v.r_frame_rate) > 0.001, giay: +j.format.duration,
    timecode: v.tags?.timecode || j.streams.find(s => s.tags?.timecode)?.tags.timecode || j.format.tags?.timecode || null };
}
function taoProxy(goc, da) {
  const ra = join(GOC, duAn(da), 'proxy');
  if (resolve(goc) === resolve(ra)) throw new Error('Thư mục ra phải khác thư mục source');
  mkdirSync(ra, { recursive: true }); const ds = [], daDung = new Set();
  const nguon = quet(goc).filter(f => DUOI_VIDEO.test(f) && !resolve(f).startsWith(resolve(ra) + sep));
  for (const f of nguon) {
    const t = thongTin(f); if (!t) continue;
    let ten = basename(f, extname(f)) + '.mp4'; for (let i = 2; daDung.has(ten.toLowerCase()); i++) ten = `${basename(f, extname(f))}__${i}.mp4`;
    daDung.add(ten.toLowerCase());
    const p = join(ra, ten), tam = p + '.dang-tai';
    if (!existsSync(p) || statSync(p).mtimeMs < statSync(f).mtimeMs) {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-map', '0:v:0', '-map', '0:a:0?', '-dn', '-vf', `scale='if(gt(iw,ih),-2,${CANH_NGAN})':'if(gt(iw,ih),${CANH_NGAN},-2)',format=yuv420p`,
        '-r', t.fps, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-maxrate', '1500k', '-bufsize', '3000k', '-g', '30', '-c:a', 'aac', '-b:a', '96k', '-ac', '2',
        ...(t.timecode ? ['-timecode', t.timecode] : []), '-movflags', '+faststart', '-f', 'mp4', tam], { stdio: ['ignore', 'inherit', 'inherit'] });
      renameSync(tam, p);
    }
    ds.push({ proxy: ten, goc: resolve(f), ...t });
    console.log(`✓ ${ten} (${mb(statSync(p).size)})${t.fps_khong_deu ? '  ⚠ fps không đều: chuyển file gốc sang fps cố định trước khi dựng' : ''}`);
  }
  if (!ds.length) throw new Error('Không thấy video nào trong ' + goc);
  writeFileSync(join(GOC, da, 'proxy.json'), JSON.stringify(ds, null, 1));
}

const [lenh, a, b] = process.argv.slice(2);
try {
  if (lenh === 'proxy' && a && b) taoProxy(a, b);
  else if (lenh === 'day' && a) await day(a);
  else if (lenh === 'keo' && a) await keo(a);
  else console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n'));
} catch (e) { console.error('⚠ ' + e.message); process.exit(1); }
