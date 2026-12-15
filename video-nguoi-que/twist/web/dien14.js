// Phim 14: diễn xuất từng khung cho thẻ nhân vật (nền trong suốt, chân ở giữa đáy: x 540, y 1880, người lớn u = 170).
// Nạp sau web/stick14.html + web/phim14.js (dùng nguoi, tk, TU, MAT, đạo cụ, mat_, buocDi, dam, hoiThoKhi, chuNay, nay...).
// dien14.mjs gọi veThe(tên, giây, tỉ lệ) → PNG.
const NLON = 170, DAY0 = 1880;
function nv(o, k = 1, dx = 0, dy = 0) { const u = NLON * k; return nguoi({ ...o, x: 540 + dx, y: DAY0 + dy - DAT * u, u }); }
const HUG14 = huggo(NLON);
function lung(o, kieu, k = 1, nghieng = 0) {   // nhìn từ sau lưng: tóc phủ kín đầu
  const r = nv({ ...o, mat: { ...MAT.cuoi }, nghieng }, k); const u = NLON * k, [cx, cy] = r.C;
  if (kieu === 'bob') vf(ov(cx, cy - u * 0.05, u * 1.18, u * 1.18), MUC, u * 0.09);
  else if (kieu === 'bim') { vf(ov(cx - u * 0.55, cy - u * 1.0, u * 0.36, u * 0.34), MUC, u * 0.08); vf(ov(cx + u * 0.55, cy - u * 1.0, u * 0.36, u * 0.34), MUC, u * 0.08); vf(ov(cx, cy, u * 1.02, u * 1.0), MUC, u * 0.09); }
  else { vf(ov(cx, cy - u * 0.12, u * 1.06, u * 1.0), MUC, u * 0.09); vf(ov(cx, cy + u * 0.35, u * 0.7, u * 0.55), MUC, u * 0.07); }
}
const ACT = {
  // ---- hàng người trong tuyết ----
  q1: t => nv({ mau: '#2e6fd6', toc: 'xoan', than: 'vay', mat: mat_('vui', t, 2.0), khan: '#ff5fa2', ...HUG14 }),
  q2: t => { const r = nv({ mau: MUC, toc: 'ngan', mat: mat_('noi', t, 0.5, true), khan: '#ffcc33', tay: [[-0.42, 2.7], [1.3, 1.2 + Math.sin(t * 5) * 0.3]], cucTay: [null, [1.2, 2.4]] }); hoiThoKhi(r.C[0] + 200, r.C[1] + 80, 2.2, t, 0.5); },
  q3: t => nv({ mau: '#7a5a2a', than: 'vay', toc: 'bob', mat: mat_('cuoiTrai', t, 2.3), mu: MU.len('#e33b3b'), ...HUG14, dauNg: Math.sin(t * 6) * 4 }),
  q4: t => { const r = nv({ mau: '#3d4a66', toc: 'nau', mat: mat_('lanh', t, 1.2), khan: '#3fbf6a', tay: [[-0.12, 1.45], [0.12, 1.5]], cucTay: [[-1.6, 1.2], [1.6, 1.2]], ...dam(t, 3.2) }); hoiThoKhi(r.C[0] + 190, r.C[1] + 80, 2.2, t, 1.2); },
  q5: t => nv({ mau: '#ffcc33', than: 'vay', toc: 'bim', mat: mat_('sung', t, 3), mu: MU.len('#3fbf6a'), ...TU.hoan2 }, 120 / 170, 0, -Math.max(0, Math.sin(t * 5.5)) * 120),
  q6: t => nv({ mau: MUC, toc: 'takeshi', mat: mat_('nghi', t, 1.6), mu: MU.len('#2e6fd6'), khan: '#fff', tay: [[-0.42, kep(0.1 + Math.sin(t * 1.3) * 0.5, -0.3, 0.6)], [0.42, 2.7]], cucTay: [[-1.8, 1.6], null], cam: [(x, y) => dongHo(x, y, 3), null] }),
  q7: t => { const r = nv({ mau: '#8b3b3b', than: 'vay', toc: 'bob', mat: mat_('lanh', t, 0.9), khan: '#fff', ...TU.xoaTay, ...dam(t + 0.3, 2.4) }); hoiThoKhi(r.C[0] + 190, r.C[1] + 80, 2.2, t, 0.9); },
  q8: t => nv({ mau: '#2f6b55', than: 'vay', toc: 'bui', mat: mat_('cuoi', t, 0.2), ...HUG14 }),
  q9: t => { const r = nv({ mau: '#5a3d7a', toc: 'ngan', mat: mat_('lanh', t, 2.7), khan: '#e33b3b', mu: MU.len('#ffcc33'), ...TU.xoaTay, ...dam(t + 0.6, 2.8) }); hoiThoKhi(r.C[0] + 190, r.C[1] + 80, 2.2, t, 2.7); },
  // ---- người đi làm vội (phố 1970) ----
  m1: t => nv({ mau: '#2c3550', soMi: true, caVat: '#5a6b8a', toc: 'ngan', mat: mat_('lo', t, 0.3), ...buocDi(t, 2.6), cam: [null, (x, y) => capTay(x, y, 2.6)] }),
  m2: t => nv({ mau: '#3a3a44', soMi: true, caVat: '#a83a3a', toc: 'takeshi', kinh: true, mat: mat_('nghi', t, 0.8), ...buocDi(t + 0.4, 2.8), cam: [null, (x, y) => capTay(x, y, 2.6)] }),
  m4: t => nv({ mau: '#4a3a2a', soMi: true, caVat: '#2e6fd6', toc: 'nau', mat: mat_('lo', t, 1.5), ...buocDi(t + 0.8, 2.6), cam: [null, (x, y) => capTay(x, y, 2.6)] }),
  m3: t => lung({ mau: '#2c3550', toc: 'ngan', ...buocDi(t + 0.2, 2.6) }, 'ngan'),
  m5: t => lung({ mau: '#5a4a3a', toc: 'nau', ...buocDi(t + 0.6, 2.4) }, 'ngan'),
  // ---- Takeshi ----
  tk_lau: t => { const lau = Math.sin(t * 7) * 0.55; nv({ ...TK, mat: mat_('lo', t, 0.4), dauNg: 8, tay: [[-1.0, 2.25], [1.2 + lau, 2.25]], cucTay: [[-1.8, 0.8], [1.9, 0.8]],
    cam: [null, (x, y) => { const k = new Path2D(); k.roundRect(x - 44, y - 16, 88, 34, 9); vf(k, '#7fc6ff', 5); }] }); },
  tk_buon: t => { const g_ = t > 16.6 ? Math.min(1, (t - 16.6) / 0.3) : 0; const r = nv({ ...TK, ...TU.ruTay, mat: mat_('buon', t, 1), dauNg: 16 + g_ * 12 }); if (t > 16.6) chuNay('...', r.C[0] + 260, r.C[1] - 120, 120, t, 16.6, '#fff'); },
  tk_y: t => nv({ ...TK, mat: mat_(t < 18.6 ? 'cuoi' : 'y', t, 0.7), tay: [[-0.6, 2.3], [0.6, 2.3]] }),
  tk_nhin: t => { const nhin = t < 25.0 ? [Math.sin(t * 3) > 0 ? 1 : -1, 0] : [0.9, -0.5]; const m = { ...MAT[t < 25.0 ? 'lo' : 'nhinGa'], nhin }; if (chop(t, 0.3)) m.mat = 'chop';
    nv({ ...TK, mat: m, tay: [[-0.42, 2.7], [1.55, -1.0 + Math.sin(t * 2) * 0.05]], cucTay: [null, [2.4, 1.2]], cam: [null, (x, y) => dui(x, y, 1.5, 12 + Math.sin(t * 3) * 3)] }); },
  tk_cup: t => { const bay = Math.max(0, Math.sin((t - 26.45) * 7)) * 50; nv({ ...TK, ...TU.hoan2, mat: mat_('sung', t, 0.5, t < 28.25), cam: [null, (x, y) => dui(x, y - 6, 1.7, 8 + Math.sin(t * 8) * 6)] }, 1, 0, -bay); laNhay(t, 540, 700, 6, 420); },
  tk_dt: t => { const rung = Math.sin(t * 40) * 0.08; nv({ ...TK, ...TU.omDau, mat: mat_('soc', t, 0.2), cam: [(x, y) => ongNghe(x, y, 1.8, -20 + rung * 60), (x, y) => ongNghe(x, y, 1.8, 20 - rung * 60)] }); },
  tk_sep: t => { nv({ ...TK, ...TU.hong, mau: '#2c3550', caVat: '#e33b3b', no: null, mat: mat_('sep', t, 0.6), dauNg: Math.sin(t * 2) * 3 }); if (t > 41.75) laNhay(t, 540, 900, 6, 420); },
  tk_nhay: t => { const nh = t > 45.65; const m = nh ? { ...MAT.nhay } : mat_('cuoi', t, 0.2, t < 45.6);
    nv({ ...TK, mu: MU.noel, mat: m, tay: [[-1.7, -0.2], [1.25, nh ? 0.2 : 0.6]], cucTay: [[-2.4, 1.5], [2.4, 1.6]], cam: [(x, y) => xo(x + 40, y + 200, 1.3), null], ngon: nh ? [null, [0, -1]] : null }, 1, 0, Math.sin(t * 2) * 8);
    if (nh) laNhay(t, 540, 700, 7, 460); },
  // ---- du khách ----
  kh1: t => { const di = t < 19.7; nv({ mau: '#2e6fd6', khan: '#ffcc33', toc: 'nau', kinh: true, mat: mat_('buon', t, 0.2, t > 20.15 && t < 22.95), mayAnh: true, dauNg: 6, ...(di ? buocDi(t, 2.4) : {}) }); },
  kh2: t => { const di = t < 19.7; nv({ mau: '#7a3fb0', than: 'vay', khan: '#ff5fa2', toc: 'xoan', mat: mat_('khoc', t, 0.9), ...(di ? buocDi(t + 0.4, 2.4) : { tay: [[-0.45, -1.0], [0.45, -1.0]], cucTay: [[-1.2, 1.5], [1.2, 1.5]] }) }); },
  bubble: t => { if (t < 20.15) return; const dong = ['"Christmas without', 'turkey… just isn\'t', 'Christmas."']; let con = Math.floor((t - 20.15) / 0.06);
    const hien = dong.map(d => { const s = d.slice(0, Math.max(0, con)); con -= d.length; return s || ' '; }); g.save(); g.translate(540, 1830); g.scale(2.2, 2.2); bongThoai2(0, 0, hien, 40, -60); g.restore(); },
  // ---- đạo cụ / biểu tượng ----
  colan: t => { g.save(); g.translate(540, 1880 - 330); g.rotate(-t * 6); coLan(0, 0, 9); g.restore(); },
  dui_lon: t => dui(560, 1560, 5, 10 + Math.sin(t * 2) * 3),
  bulb: t => { if (t < 25.85) return; const s = nay(t, 25.85, 0.4); g.save(); g.translate(540, 1500); g.scale(s * 3.2, s * 3.2); bong(0, 0, 1); g.restore(); },
  icon_turkey: t => { if (t < 12.85) return; cam(540, 1250, 300, t, 12.85); const s = nay(t, 12.85); g.save(); g.translate(540, 1250); g.scale(s * 2.4, s * 2.4); vf(ov(0, 10, 80, 50), '#c8742c', 6);
    for (const d of [-1, 1]) { g.strokeStyle = MUC; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 60, -20); g.lineTo(d * 100, -50); g.stroke(); vf(ov(d * 104, -54, 12, 12), '#fff', 4); } g.restore(); chuNay('NO TURKEY', 540, 1700, 130, t, 12.9); },
  icon_dinner: t => { if (t < 13.65) return; cam(540, 1250, 300, t, 13.65); const s = nay(t, 13.65); g.save(); g.translate(540, 1250); g.scale(s * 2.4, s * 2.4); vf(ov(0, 0, 80, 40), '#fff', 6); vf(ov(0, 0, 50, 24), '#f3e3c3', 4); g.restore(); chuNay('NO FAMILY', 540, 1640, 120, t, 13.7); chuNay('DINNER', 540, 1780, 120, t, 13.7); },
  nam1974: t => chuNay('1974', 540, 1700, 380, t, 28.3, '#ffd23a'),
  soldout: t => { if (t < 37.15) return; const s = nay(t, 37.15, 0.3); g.save(); g.translate(540, 1500); g.rotate(-0.15); g.scale(s * 2, s * 2); const p = new Path2D(); p.roundRect(-160, -60, 320, 120, 16); vf(p, '#fff', 6); g.lineWidth = 12; g.strokeStyle = '#d42f2f'; g.stroke(p); g.restore(); chuNay('SOLD OUT', 540, 1545, 120, t, 37.15, '#d42f2f', '#fff'); },
  // ---- gia đình ----
  bo_lung: t => lung({ mau: '#2c3550', toc: 'ngan', ...TU.thong }, 'ngan', 1, t > 30.0 && t < 32.0 ? 0.15 : 0),
  me_lung: t => lung({ mau: MUC, than: 'vay', toc: 'bob', ...TU.xoaTay }, 'bob', 1, t > 30.2 && t < 32.2 ? -0.12 : 0),
  be_lung: t => lung({ mau: '#ffcc33', than: 'vay', toc: 'bim', ...(t > 32.2 ? TU.hoan2 : TU.thong) }, 'bim', 120 / 170),
  be_tv: t => { const y = t > 34.6; nv({ mau: '#ffcc33', than: 'vay', toc: 'bim', mat: mat_(y ? 'sung' : 'xemTV', t, 0.1), dauNg: -8 + Math.sin(t * 9) * 7, ...TU.hoan2 }, 120 / 170, 0, y ? -Math.max(0, Math.sin(t * 9)) * 90 : 0); },
  bo_tv: t => { const y = t > 34.6; nv({ mau: '#2c3550', soMi: true, caVat: '#2e6fd6', toc: 'ngan', kinh: true, mat: mat_(y ? 'vui' : 'xemTV', t, 0.8), dauNg: -10 + Math.sin(t * 9) * 7, ...(y ? TU.hoan2 : TU.hong) }, 1, 0, y ? -Math.max(0, Math.sin(t * 9 + 1)) * 60 : 0); if (y) { g.save(); g.translate(540, 300); g.scale(2.5, 2.5); bongThoai2(0, 0, ['YES!'], 54, 0); g.restore(); } },
  me_tv: t => { const y = t > 34.6; nv({ mau: MUC, than: 'vay', toc: 'bob', mat: mat_(y ? 'vui' : 'xemTV', t, 1.5), dauNg: -12 + Math.sin(t * 9) * 7, ...(y ? TU.hoan2 : TU.xoaTay) }, 1, 0, y ? -Math.max(0, Math.sin(t * 9 + 2)) * 60 : 0); },
  // ---- khách đông, tượng ----
  kh_a: t => nv({ mau: '#c0353a', than: 'vay', toc: 'bob', mat: mat_('vui', t, 0.3), khan: '#fff', ...HUG14, dauNg: Math.sin(t * 5) * 5 }),
  kh_b: t => nv({ mau: '#2f6b55', toc: 'ngan', mat: mat_('sung', t, 1.1), mu: MU.noel, ...TU.hoan2 }, 1, 0, -Math.max(0, Math.sin(t * 6)) * 40),
  kh_c: t => nv({ mau: '#3d4a66', toc: 'nau', kinh: true, mat: mat_('cuoi', t, 1.8), ...HUG14 }),
  kh_d: t => nv({ mau: '#ffcc33', than: 'vay', toc: 'bim', mat: mat_('vui', t, 2.4), ...TU.hoan2 }, 120 / 170, 0, -Math.max(0, Math.sin(t * 7)) * 80),
  tuong: t => { const doi = t > 39.35; const o = doi ? { mau: '#e33b3b', vien: '#fff', mu: MU.noel, mat: mat_('cuoi', t, 0.4) } : { mau: '#9a958e', da: '#b9b4ac', mat: { ...MAT.cuoi } };
    nv({ ...o, toc: 'khong', rau: true, tay: [[-0.42, 2.7], [1.15, -2.05]], cucTay: [null, [2, 0]], cam: [null, (x, y) => dui(x, y, 1.7, 12)] }, 0.92);
    if (t > 39.35 && t < 40.0) { const k = (t - 39.35) / 0.65; g.save(); g.globalAlpha = 1 - k; for (let i = 0; i < 10; i++) { const a = i * 0.63; vf(ov(540 + Math.cos(a) * 600 * (0.4 + k), 1000 + Math.sin(a) * 600 * (0.4 + k), 180, 150), '#fff', 5); } g.restore(); }
    if (doi) laNhay(t, 540, 900, 6, 500); },
  // ---- ảnh cửa sổ văn phòng (người làm việc tí hon) ----
  cuaso: t => { const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#cfe6ff'); gr.addColorStop(1, '#8ab8e8'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#7a5a3a'; g.fillRect(0, 1350, 1080, 90); nguoi({ ...TK, toc: 'ngan', mau: '#2c3550', mat: { ...MAT.nghi }, x: 330, y: 1360 - DAT * 70 + 200, u: 70, tay: [[-0.5, 1.6], [0.5, 1.6]] });
    nguoi({ mau: '#7a3fb0', than: 'vay', toc: 'bob', mat: { ...MAT.cuoi }, x: 760, y: 1360 - DAT * 70 + 200, u: 70, tay: [[-0.6, 2.4], [0.9, -1.6]] }); hop2(); function hop2() { g.fillStyle = '#e8e8e8'; g.fillRect(420, 1290, 120, 60); } },
};
const out_ = document.createElement('canvas');
function veThe(ten, t, s = 0.55) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, 1080, 1920);
  ACT[ten](t);
  out_.width = Math.round(1080 * s); out_.height = Math.round(1920 * s); const o = out_.getContext('2d'); o.clearRect(0, 0, out_.width, out_.height);
  o.imageSmoothingQuality = 'high'; o.drawImage(cv, 0, 0, out_.width, out_.height); return out_.toDataURL('image/png');
}
window.veThe = veThe; window.ACT = ACT;
