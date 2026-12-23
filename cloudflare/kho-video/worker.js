/* Kho video tạm trên R2: cổng vào có khoá, bucket để riêng tư.
   Mọi đường dẫn cần "Authorization: Bearer <KHO_KEY>", trừ GET /xem/ (link tạm có chữ ký và hạn dùng).
     GET    /ds?dau=<tiền tố>&tiep=<cursor>    danh sách file
     GET    /f/<tên>                           tải file (có Range)
     PUT    /f/<tên>                           gửi file nhỏ (header x-sha256)
     DELETE /f/<tên>                           xoá file
     POST   /mp/<tên>                          mở lượt gửi nhiều phần → {id}
     PUT    /mp/<tên>?id=&phan=<n>             gửi một phần
     POST   /mp/<tên>?id=                      ghép các phần, body {phan:[…]}
     DELETE /mp/<tên>?id=                      huỷ lượt gửi
     POST   /link/<tên>?gio=<1..168>           tạo link xem tạm trên điện thoại
   Bí mật: KHO_KEY (npx wrangler secret put KHO_KEY), tối thiểu 32 ký tự. */
const KHOA_TOI_THIEU = 32, GIO_MAC_DINH = 24, GIO_TOI_DA = 168;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const loi = (ma, status) => json({ ok: false, error: ma }, status);
const chu = s => new TextEncoder().encode(s);

async function ky(khoa, noiDung) {
  const k = await crypto.subtle.importKey('raw', chu(khoa), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, chu(noiDung)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
/* so qua HMAC để thời gian so sánh không lộ khoá */
async function giong(khoa, a, b) { return (await ky(khoa, 'so:' + a)) === (await ky(khoa, 'so:' + b)); }

function tenHopLe(ten) {
  return !!ten && ten.length <= 900 && !/[\\\u0000-\u001f]/.test(ten) && ten.split('/').every(p => p && p !== '.' && p !== '..');
}

async function traFile(req, env, ten) {
  const coRange = req.headers.has('range');
  let o;
  try { o = await env.KHO.get(ten, coRange ? { range: req.headers } : {}); } catch { return loi('range_sai', 416); }
  if (!o) return loi('khong_co_file', 404);
  const h = new Headers({ 'accept-ranges': 'bytes', etag: o.httpEtag, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' });
  o.writeHttpMetadata(h);
  if (o.customMetadata?.sha256) h.set('x-sha256', o.customMetadata.sha256);
  /* R2 trả cả file khi range bắt đầu quá cuối file: tự báo 416 */
  if (coRange && Number(/^bytes=(\d+)-/.exec(req.headers.get('range'))?.[1] ?? -1) >= o.size) { await o.body.cancel(); return new Response(null, { status: 416, headers: { 'content-range': `bytes */${o.size}` } }); }
  if (!coRange || !o.range) { h.set('content-length', String(o.size)); return new Response(o.body, { headers: h }); }
  const dai = o.range.suffix ?? o.range.length ?? o.size - (o.range.offset || 0);
  const dau = o.range.suffix != null ? o.size - dai : o.range.offset || 0;
  h.set('content-range', `bytes ${dau}-${dau + dai - 1}/${o.size}`); h.set('content-length', String(dai));
  return new Response(o.body, { status: 206, headers: h });
}

async function nhieuPhan(req, env, ten, q, meta) {
  const id = q.get('id');
  if (req.method === 'POST' && !id) return json({ ok: true, id: (await env.KHO.createMultipartUpload(ten, meta)).uploadId });
  if (!id) return loi('thieu_id', 400);
  const lan = env.KHO.resumeMultipartUpload(ten, id);
  if (req.method === 'PUT') {
    const so = Number(q.get('phan'));
    if (!Number.isInteger(so) || so < 1 || so > 10000) return loi('phan_sai', 400);
    return json({ ok: true, phan: await lan.uploadPart(so, req.body) });
  }
  if (req.method === 'POST') { const b = await req.json(); const o = await lan.complete(b.phan); return json({ ok: true, size: o.size }); }
  if (req.method === 'DELETE') { await lan.abort(); return json({ ok: true }); }
  return loi('sai_phuong_thuc', 405);
}

async function xuLy(req, env) {
  const url = new URL(req.url), q = url.searchParams;
  const khoa = String(env.KHO_KEY || '');
  if (khoa.length < KHOA_TOI_THIEU) return loi('chua_dat_KHO_KEY', 503);
  const m = url.pathname.match(/^\/(ds|f|mp|link|xem)(?:\/(.*))?$/s);
  if (!m) return loi('khong_co_duong_dan', 404);
  let ten = ''; try { ten = decodeURIComponent(m[2] || ''); } catch { return loi('ten_sai', 400); }
  if (m[1] !== 'ds' && !tenHopLe(ten)) return loi('ten_sai', 400);

  if (m[1] === 'xem') {
    if (req.method !== 'GET') return loi('sai_phuong_thuc', 405);
    const han = Number(q.get('han'));
    if (!(han > Date.now() / 1000)) return loi('link_het_han', 403);
    if (!await giong(khoa, q.get('ky') || '', await ky(khoa, `xem:${han}:${ten}`))) return loi('link_sai', 403);
    return traFile(req, env, ten);
  }
  if (!await giong(khoa, req.headers.get('authorization') || '', 'Bearer ' + khoa)) return loi('sai_khoa', 401);

  if (m[1] === 'ds') {
    const r = await env.KHO.list({ prefix: q.get('dau') || '', cursor: q.get('tiep') || undefined, include: ['customMetadata'] });
    return json({ ok: true, file: r.objects.map(o => ({ ten: o.key, size: o.size, luc: o.uploaded, sha256: o.customMetadata?.sha256 || '' })), tiep: r.truncated ? r.cursor : null });
  }
  const meta = { httpMetadata: { contentType: req.headers.get('content-type') || 'application/octet-stream' }, customMetadata: { sha256: req.headers.get('x-sha256') || '' } };
  if (m[1] === 'mp') return nhieuPhan(req, env, ten, q, meta);
  if (m[1] === 'link') {
    if (req.method !== 'POST') return loi('sai_phuong_thuc', 405);
    if (!await env.KHO.head(ten)) return loi('khong_co_file', 404);
    const gio = Math.min(GIO_TOI_DA, Math.max(1, Number(q.get('gio')) || GIO_MAC_DINH)), han = Math.floor(Date.now() / 1000 + gio * 3600);
    return json({ ok: true, gio, link: `${url.origin}/xem/${ten.split('/').map(encodeURIComponent).join('/')}?han=${han}&ky=${await ky(khoa, `xem:${han}:${ten}`)}` });
  }
  if (req.method === 'GET') return traFile(req, env, ten);
  if (req.method === 'PUT') { const o = await env.KHO.put(ten, req.body, meta); return json({ ok: true, size: o.size }); }
  if (req.method === 'DELETE') { await env.KHO.delete(ten); return json({ ok: true }); }
  return loi('sai_phuong_thuc', 405);
}

export default {
  async fetch(req, env) {
    try { return await xuLy(req, env); } catch (e) { console.error(e); return loi('loi_kho', 500); }
  }
};
