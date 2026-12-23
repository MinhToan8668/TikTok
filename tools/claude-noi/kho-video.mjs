#!/usr/bin/env node
/* kho-video.mjs: đưa proxy và file bàn giao lên/xuống kho R2 (cloudflare/kho-video).
   node kho-video.mjs proxy <thư mục source> <thư mục ra>   tạo proxy 540p + proxy.json (cần ffmpeg), không đụng file gốc
   node kho-video.mjs day   <thư mục> <dự án>               gửi file mới hoặc đã đổi lên kho
   node kho-video.mjs keo   <dự án> <thư mục>               tải file mới hoặc đã đổi về
   node kho-video.mjs ds    [dự án]                         xem kho và dung lượng
   node kho-video.mjs link  <dự án>/<file> [giờ]            link xem tạm (mặc định 24 giờ)
   Cấu hình: biến KHO_URL, KHO_KEY, hoặc file ~/.kho-video.json {"url":"…","key":"…"}. */
import { createReadStream, createWriteStream, existsSync, mkdirSync, openSync, readSync, closeSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const PHAN = 50 * 1024 * 1024;   // Cloudflare gói Free nhận tối đa 100 MB mỗi request
const SO_LAN = 4, CANH_NGAN = 540, DUOI_VIDEO = /\.(mov|mp4|m4v|mxf|mts|avi|mkv)$/i;
const KIEU = { '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.srt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const mb = n => (n / 1e6).toFixed(1) + ' MB';

function cauHinh() {
  const f = join(homedir(), '.kho-video.json'), c = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  const url = (process.env.KHO_URL || c.url || '').replace(/\/+$/, ''), key = process.env.KHO_KEY || c.key || 'proxy-tu-dien';   // trên cloud, network secret tự thay header này
  if (!/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)/.test(url)) throw new Error('Thiếu KHO_URL (https://kho-video.<tài khoản>.workers.dev)');
  return { url, key };
}
async function goi(duong, tuy = {}) {
  const c = cauHinh();
  for (let lan = 1; ; lan++) {
    let r, ly;
    try { r = await fetch(c.url + duong, { ...tuy, headers: { ...tuy.headers, authorization: 'Bearer ' + c.key } }); if (r.ok) return r; ly = `http ${r.status} ${(await r.text()).slice(0, 200)}`; }
    catch (e) { ly = e.cause?.message || e.message; }
    if (lan >= SO_LAN || (r && r.status < 500 && r.status !== 429)) throw new Error(`${tuy.method || 'GET'} ${duong.split('?')[0]}: ${ly}`);
    await new Promise(x => setTimeout(x, 1000 * 2 ** lan));
  }
}
const goiJson = async (...a) => (await goi(...a)).json();
const maTen = t => t.split('/').map(encodeURIComponent).join('/');
async function bam(f) { const h = createHash('sha256'); for await (const b of createReadStream(f)) h.update(b); return h.digest('hex'); }
function quet(goc) {
  return readdirSync(goc, { withFileTypes: true }).filter(e => !e.name.startsWith('.') && !e.name.endsWith('.dang-tai'))
    .flatMap(e => { const p = join(goc, e.name); return e.isDirectory() ? quet(p) : e.isFile() ? [p] : []; });
}
function duAn(t) { if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(t || '')) throw new Error('Tên dự án chỉ gồm chữ thường không dấu, số, gạch ngang. Ví dụ: vlog-da-lat'); return t; }
async function danhSach(dau) {
  const ra = []; let tiep = '';
  do { const r = await goiJson(`/ds?dau=${encodeURIComponent(dau)}&tiep=${encodeURIComponent(tiep)}`); ra.push(...r.file); tiep = r.tiep; } while (tiep);
  return ra;
}

async function guiFile(f, ten, sha) {
  const size = statSync(f).size, d = maTen(ten), headers = { 'content-type': KIEU[extname(f).toLowerCase()] || 'application/octet-stream', 'x-sha256': sha };
  if (size <= PHAN) { await goi('/f/' + d, { method: 'PUT', headers, body: readFileSync(f) }); return; }
  const id = encodeURIComponent((await goiJson('/mp/' + d, { method: 'POST', headers })).id), fd = openSync(f, 'r');
  try {
    const phan = [];
    for (let i = 0; i * PHAN < size; i++) {
      const b = Buffer.alloc(Math.min(PHAN, size - i * PHAN));
      if (readSync(fd, b, 0, b.length, i * PHAN) !== b.length) throw new Error('File đổi trong lúc gửi: ' + f);
      phan.push((await goiJson(`/mp/${d}?id=${id}&phan=${i + 1}`, { method: 'PUT', body: b })).phan);
    }
    await goi(`/mp/${d}?id=${id}`, { method: 'POST', body: JSON.stringify({ phan }) });
  } catch (e) { await goi(`/mp/${d}?id=${id}`, { method: 'DELETE' }).catch(() => {}); throw e; }
  finally { closeSync(fd); }
}
async function day(goc, da) {
  duAn(da); const co = new Map((await danhSach(da + '/')).map(o => [o.ten, o])); let n = 0;
  for (const f of quet(goc)) {
    const ten = da + '/' + relative(goc, f).split(sep).join('/').normalize('NFC'), sha = await bam(f);
    if (co.get(ten)?.sha256 === sha) continue;
    await guiFile(f, ten, sha); n++; console.log(`↑ ${ten} (${mb(statSync(f).size)})`);
  }
  console.log(`✓ Đã gửi ${n} file, các file còn lại đã có sẵn trên kho`);
}
async function keo(da, dich) {
  duAn(da); const goc = resolve(dich); let n = 0; const ds = await danhSach(da + '/');
  if (!ds.length) throw new Error('Kho chưa có dự án ' + da);
  for (const o of ds) {
    const p = resolve(goc, o.ten.slice(da.length + 1));
    if (!p.startsWith(goc + sep)) throw new Error('Tên file không an toàn: ' + o.ten);
    if (existsSync(p) && o.sha256 && await bam(p) === o.sha256) continue;
    mkdirSync(dirname(p), { recursive: true });
    const tam = p + '.dang-tai', r = await goi('/f/' + maTen(o.ten));
    await pipeline(Readable.fromWeb(r.body), createWriteStream(tam));
    if (o.sha256 && await bam(tam) !== o.sha256) { rmSync(tam); throw new Error('File tải về bị hỏng, chạy lại: ' + o.ten); }
    renameSync(tam, p); n++; console.log(`↓ ${o.ten} (${mb(o.size)})`);
  }
  console.log(`✓ Đã tải ${n} file về ${goc}`);
}

function thongTin(f) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], { encoding: 'utf8', maxBuffer: 1 << 26 }));
  const v = j.streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic); if (!v) return null;
  const so = s => { const [a, b] = String(s).split('/').map(Number); return a / (b || 1); };
  return { fps: v.r_frame_rate, fps_khong_deu: Math.abs(so(v.r_frame_rate) - so(v.avg_frame_rate)) / so(v.r_frame_rate) > 0.001, giay: +j.format.duration,
    timecode: v.tags?.timecode || j.streams.find(s => s.tags?.timecode)?.tags.timecode || j.format.tags?.timecode || null };
}
function taoProxy(goc, ra) {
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
  writeFileSync(join(ra, 'proxy.json'), JSON.stringify(ds, null, 1));
}

const [lenh, a, b] = process.argv.slice(2);
try {
  if (lenh === 'proxy' && a && b) taoProxy(a, b);
  else if (lenh === 'day' && a && b) await day(a, b);
  else if (lenh === 'keo' && a && b) await keo(a, b);
  else if (lenh === 'ds') { const ds = await danhSach(a ? duAn(a) + '/' : ''); ds.forEach(o => console.log(`${o.ten}  ${mb(o.size)}  ${o.luc}`)); console.log(`Tổng: ${mb(ds.reduce((t, o) => t + o.size, 0))} (R2 miễn phí 10 GB)`); }
  else if (lenh === 'link' && a) console.log((await goiJson(`/link/${maTen(a)}?gio=${Number(b) || 24}`, { method: 'POST' })).link);
  else console.log(readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0].split('\n').slice(1).join('\n'));
} catch (e) { console.error('⚠ ' + e.message); process.exit(1); }
