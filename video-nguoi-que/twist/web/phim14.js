// Phim 14 "Kentucky for Christmas" — ghép người que 2D động lên tấm nền 3D (Cycles) theo từng khung 30 fps.
// Chạy kèm web/stick14.html (dùng chung nguoi(), tk(), TU, MAT, đạo cụ). Điều khiển: dung14.mjs gọi veKhung(i).
// Dữ liệu nạp từ ngoài: DL.nen[c] (ảnh nền), DL.truoc[c] (lớp trước có alpha), DL.neo[c] (vị trí/cỡ nhân vật), DL.vang (âm lượng giọng/khung).
const FPS = 30, DUR = 48.0, DL = { nen: {}, truoc: {}, neo: {}, vang: [] };
const SHOT = [
  ['s01', 0.0, 5.35], ['s02', 5.35, 8.85], ['s03', 8.85, 14.75], ['s04', 14.75, 17.35], ['s05', 17.35, 22.95], ['s06', 22.95, 26.45],
  ['s07', 26.45, 28.25], ['s08', 28.25, 33.45], ['s09', 33.45, 35.35], ['s10a', 35.35, 38.35], ['s10b', 38.35, 40.75], ['s11', 40.75, 43.85], ['s12', 43.85, DUR],
];
const KHUNG = { s02: [1.22, 560, 1080], s09: [1.3, 640, 1020], s10a: [1.12, 540, 1000], s11: [1.28, 540, 1060] };   // [phóng, tâm x, tâm y] trên tấm nền 1080x1920
const SANG = { s01: -0.12, s02: 0.2, s04: 0.13, s05: 0.13, s06: 0.07, s07: 0.07, s08: -0.12, s09: 0.12, s10a: 0.08, s10b: 0.08, s11: 0.08 };
const CHUYEN = 0.22;                                   // thời lượng hoà cảnh (giây)
const QUET = new Set(['s04', 's08', 's11']);           // cảnh vào bằng cú lia nhanh thay vì hoà
const lerp1 = (a, b, t) => a + (b - a) * t, kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = t => 1 - Math.pow(1 - kep(t), 3);            // ease-out
const nay = (t, t0, d = 0.35) => { const k = (t - t0) / d; return k < 0 ? 0 : k > 1 ? 1 : 1 + Math.sin(k * Math.PI) * 0.35 * (1 - k); }   // bật nảy
const vang = t => DL.vang[Math.min(DL.vang.length - 1, Math.max(0, Math.round(t * FPS)))] || 0;
const noi = (t, a, b) => t >= a && t <= b;
// miệng theo giọng: khi nói thì đổi hình miệng theo âm lượng
function matNoi(goc, t, dangNoi) {
  const m = { ...MAT[goc] }; if (!dangNoi) return m;
  const v = vang(t); m.mieng = v > 0.55 ? 'O' : v > 0.2 ? 'Dnho' : 'phang'; return m;
}
// chớp mắt: mỗi nhân vật một nhịp riêng
function chop(t, pha) { const k = (t + pha * 1.7) % 3.1; return k < 0.12; }
function mat_(goc, t, pha, dangNoi = false) { const m = matNoi(goc, t, dangNoi); if (chop(t, pha) && ['cham', 'to', 'lim'].includes(m.mat)) m.mat = 'chop'; return m; }
function bongDat(x, y, u) { g.save(); g.filter = `blur(${Math.max(2, u * 0.18)}px)`; g.fillStyle = 'rgba(10,6,14,0.38)'; g.beginPath(); g.ellipse(x, y + u * 0.05, u * 1.5, u * 0.32, 0, 0, 7); g.fill(); g.restore(); }
const neo = (c, ten) => DL.neo[c][ten];
// người đứng ở neo (chân tại neo.x, neo.y); k = tỉ lệ cỡ (trẻ em 120/170)
function dung(c, ten, o, k = 1, dx = 0, dy = 0, bong = true) {
  const n = neo(c, ten), u = n.u * k, x = n.x + dx, y = n.y + dy;
  if (bong) bongDat(x, y, u);
  return nguoi({ ...o, x, y: y - DAT * u, u });
}
function buocDi(t, toc = 2.2) { const s = Math.sin(t * toc * Math.PI); return { chan: [[0.95 * s, 4.35], [-0.95 * s, 4.35]], goi: 0.6, ban: [1, 1], tay: [[-0.8 * s - 0.1, 2.55], [0.8 * s + 0.1, 2.55]], cucTay: [[-1.2, 1.5], [1.2, 1.5]] }; }
function dam(t, toc = 3) { const s = Math.sin(t * toc * Math.PI); return { chan: [[-0.3, 4.5 - Math.max(0, s) * 0.6], [0.3, 4.5 - Math.max(0, -s) * 0.6]], goi: 0.4 }; }
function hoiThoKhi(x, y, s, t, pha) { const k = ((t + pha) % 1.8) / 1.8; if (k > 0.55) return; g.save(); g.globalAlpha = 0.85 * (1 - k / 0.55); hoiTho(x + k * 60 * s, y - k * 30 * s, s * (0.6 + k), 1); g.restore(); }
function chuNay(txt, x, y, px, t, t0, mau = '#fff', vien = MUC) { if (t < t0) return; const s = nay(t, t0, 0.3); g.save(); g.translate(x, y); g.scale(s, s); g.font = `900 ${px}px "Arial Black",sans-serif`; g.textAlign = 'center';
  g.lineWidth = px * 0.16; g.strokeStyle = vien; g.lineJoin = 'round'; g.strokeText(txt, 0, 0); g.fillStyle = mau; g.fillText(txt, 0, 0); g.restore(); }
function cam(x, y, r, t, t0) { if (t < t0) return; const s = nay(t, t0, 0.3); g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = r * 0.16; g.strokeStyle = '#e02525'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-r * 0.7, -r * 0.7); g.lineTo(r * 0.7, r * 0.7); g.stroke(); g.restore(); }
function laNhay(t, x, y, n = 5, R = 160, t0 = 0) { for (let i = 0; i < n; i++) { const a = i * 2.4 + t0, k = (Math.sin(t * 3 + i) + 1) / 2; lap(x + Math.cos(a) * R * (0.6 + 0.4 * k), y + Math.sin(a) * R * 0.8, 0.6 + k * 0.9, '#ffd23a'); } }
function ganTay(x, y, s, goc) { ongNghe(x, y, s, goc); }

// ---------- từng cảnh: hàm vẽ nhân vật/hiệu ứng (t: giây tuyệt đối, tl: giây trong cảnh) ----------
const VE = {
  s01(t, tl) {   // hàng người trong tuyết: dậm chân, thở khói, nói chuyện, xem đồng hồ, bé nhảy
    const c = 's01', L = [], H = ten => huggo(neo(c, ten).u);
    const dsn = [
      ['q8', { mau: '#2f6b55', than: 'vay', toc: 'bui', mat: 'cuoi', ...H('q8') }, 0.2],
      ['q7', { mau: '#8b3b3b', than: 'vay', toc: 'bob', mat: 'lanh', khan: '#fff', ...TU.xoaTay, ...dam(t + 0.3, 2.4) }, 0.9],
      ['q6', { mau: MUC, toc: 'takeshi', mat: 'nghi', mu: MU.len('#2e6fd6'), khan: '#fff', tay: [[-0.42, kep(0.1 + Math.sin(t * 1.3) * 0.5, -0.3, 0.6)], [0.42, 2.7]], cucTay: [[-1.8, 1.6], null], cam: [(x, y) => dongHo(x, y, 2), null] }, 1.6],
      ['q3', { mau: '#7a5a2a', than: 'vay', toc: 'bob', mat: 'cuoiTrai', mu: MU.len('#e33b3b'), ...H('q3'), dauNg: Math.sin(t * 6) * 4 }, 2.3],
      ['q2', { mau: MUC, toc: 'ngan', mat: 'noi', khan: '#ffcc33', tay: [[-0.42, 2.7], [1.3, 1.2 + Math.sin(t * 5) * 0.3]], cucTay: [null, [1.2, 2.4]] }, 0.5],
      ['q4', { mau: '#3d4a66', toc: 'nau', mat: 'lanh', khan: '#3fbf6a', tay: [[-0.12, 1.45], [0.12, 1.5]], cucTay: [[-1.6, 1.2], [1.6, 1.2]], ...dam(t, 3.2) }, 1.2],
      ['q1', { mau: '#2e6fd6', toc: 'xoan', than: 'vay', mat: 'vui', khan: '#ff5fa2', ...H('q1') }, 2.0],
    ];
    for (const [ten, o, pha] of dsn) { const n = neo(c, ten); const r = dung(c, ten, { ...o, mat: mat_(o.mat, t, pha) }); hoiThoKhi(r.C[0] + n.u * 1.15, r.C[1] + n.u * 0.45, n.u / 75, t, pha); L.push(r); }
    // bé nhảy cẫng
    const bay = Math.max(0, Math.sin(t * 5.5)) * neo(c, 'q5').u * 0.9;
    dung(c, 'q5', { mau: '#ffcc33', than: 'vay', toc: 'bim', mat: mat_('sung', t, 3), mu: MU.len('#3fbf6a'), ...TU.hoan2 }, 120 / 170, 0, -bay);
    const n4 = neo(c, 'q4'); g.strokeStyle = MUC; g.lineWidth = 4; if (Math.sin(t * 3.2 * Math.PI) > 0.6) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(n4.x + s * n4.u * 1.3, n4.y - 6); g.lineTo(n4.x + s * n4.u * 2.0, n4.y - 20); g.stroke(); }
    if (tl > 1.0) { const n2 = neo(c, 'q2'); bongThoai2(n2.x + n2.u * 2.4, n2.y - n2.u * 10.6, ['So cold!'], 30, -30); }
  },
  s02(t, tl) { return { sau: () => {
    const lau = Math.sin(t * 7) * 0.55;
    dung('s02', 'tk', { ...TK, mat: mat_('nhinXuong', t, 0.4), dauNg: 8, tay: [[-1.0, 1.9], [1.2 + lau, 1.9]], cucTay: [[-1.8, 0.8], [1.9, 0.8]] }, 1, 0, 0, false);
  }, truoc: () => { const n = neo('s02', 'tk'); const r = { C: [n.x, n.y - n.u * 7.98] }; const Ny = n.y - 6.9 * n.u, lau = Math.sin(t * 7) * 0.55;
    { const hx = n.x + (1.2 + lau) * n.u, hy = Ny + 1.95 * n.u; const k = new Path2D(); k.roundRect(hx - 40, hy - 12, 80, 30, 9); vf(k, '#7fc6ff', 4); g.fillStyle = MUC; g.beginPath(); g.ellipse(hx, hy - 4, n.u * 0.13, n.u * 0.1, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(n.x - 1.0 * n.u, Ny + 1.95 * n.u - 4, n.u * 0.13, n.u * 0.1, 0, 0, 7); g.fill(); } const k = (t * 1.2) % 1; vf(ov(r.C[0] + n.u * 1.1, r.C[1] - n.u * 0.4 + k * n.u * 1.2, n.u * 0.13, n.u * 0.2), '#7fd0ff', 3);
    for (const [dx, dy] of [[1.9, -2.2], [2.3, -1.9]]) { g.strokeStyle = MUC; g.lineWidth = 4; g.beginPath(); g.arc(n.x + dx * n.u + Math.sin(t * 7) * n.u * 0.5, n.y - 6.9 * n.u + 2.3 * n.u + dy * 10, 14, Math.PI, Math.PI * 1.6); g.stroke(); } } }; },
  s03(t, tl) {   // nhân viên văn phòng đi vội; biểu tượng "không gà tây", "không bữa tối gia đình"
    const ds = [['m1', 1, 0.0], ['m2', -1, 0.6], ['m3', -1, 1.1], ['m4', 1, 1.7], ['m5', -1, 0.3]];
    const sx = { m1: 1, m2: 1, m3: -1, m4: 1, m5: -1 };
    const o = ds.map(([ten, h, pha]) => [ten, neo('s03', ten)]).sort((a, b) => a[1].u - b[1].u);
    for (const [ten, n] of o) { const dir = sx[ten]; const dx = dir * (tl * n.u * 6.5 - n.u * 14) ; const ph = { m1: 0, m2: 0.5, m3: 1.0, m4: 1.5, m5: 0.8 }[ten];
      dung('s03', ten, { mau: '#2c3550', soMi: true, caVat: '#5a6b8a', toc: ten === 'm3' ? 'takeshi' : ten === 'm4' ? 'nau' : 'ngan', mat: mat_(ten === 'm2' ? 'nghi' : 'lo', t, ph), nghieng: 0.3 * dir, ...buocDi(t + ph, 2.4),
        cam: [null, (x, y) => capTay(x, y, n.u / 60)] }, 1, dx, 0); }
    if (t >= 12.85) { cam(300, 520, 120, t, 12.85); const s = nay(t, 12.85); g.save(); g.translate(300, 520); g.scale(s * 0.9, s * 0.9); vf(ov(0, 10, 80, 50), '#c8742c', 6); for (const d of [-1, 1]) { tru2(d); } g.restore(); chuNay('NO TURKEY', 300, 690, 52, t, 12.9); }
    if (t >= 13.65) { cam(780, 520, 120, t, 13.65); const s = nay(t, 13.65); g.save(); g.translate(780, 520); g.scale(s, s); vf(ov(0, 0, 80, 40), '#fff', 6); vf(ov(0, 0, 50, 24), '#f3e3c3', 4); g.restore(); chuNay('NO FAMILY DINNER', 780, 690, 44, t, 13.7); }
    function tru2(d) { g.strokeStyle = MUC; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 60, -20); g.lineTo(d * 100, -50); g.stroke(); vf(ov(d * 104, -54, 12, 12), '#fff', 4); }
  },
  s04(t, tl) {   // tiệm trống: cỏ lăn, Takeshi buồn thở dài
    const n = neo('s04', 'tk'), cx = neo('s04', 'colan'); const gục = t > 16.6 ? Math.min(1, (t - 16.6) / 0.3) : 0;
    dung('s04', 'tk', { ...TK, ...TU.ruTay, mat: mat_('buon', t, 1), dauNg: 16 + gục * 10 });
    const x = lerp1(1180, -200, tl / 2.6), rot = -tl * 5; g.save(); bongDat(x, cx.y, cx.u * 0.8); g.translate(x, cx.y - cx.u * 1.25); g.rotate(rot); coLan(0, 0, cx.u / 34); g.restore();
    if (t > 16.6) chuNay('...', n.x + n.u * 2.6, n.y - n.u * 10, 90, t, 16.6, '#fff');
  },
  s05(t, tl) { return { sau: () => {
    const nt = neo('s05', 'tk'); dung('s05', 'tk', { ...TK, mat: mat_(tl < 1.2 ? 'cuoi' : 'y', t, 0.7), tay: [[-0.6, 2.3], [0.6, 2.3]] }, 1, 0, 0, false);
  }, truoc: () => {
    const vao = eo((t - 17.4) / 2.3), dangDi = t < 19.7; const noiNe = noi(t, 20.15, 22.95);
    const k1 = neo('s05', 'kh1'), k2 = neo('s05', 'kh2'); const lech = (1 - vao) * -700;
    dung('s05', 'kh1', { mau: '#2e6fd6', khan: '#ffcc33', toc: 'nau', kinh: true, mat: mat_('buon', t, 0.2, noiNe), mayAnh: true, dauNg: 6, ...(dangDi ? buocDi(t, 2.4) : {}) }, 0.8, lech + 190, -40);
    dung('s05', 'kh2', { mau: '#7a3fb0', than: 'vay', khan: '#ff5fa2', toc: 'xoan', mat: mat_('khoc', t, 0.9), ...(dangDi ? buocDi(t + 0.4, 2.4) : { tay: [[-0.45, -1.0], [0.45, -1.0]], cucTay: [[-1.2, 1.5], [1.2, 1.5]] }) }, 0.8, lech * 1.1 + 90, -40);
    if (t > 20.15) { const dong = ['"Christmas without', 'turkey… just isn\'t', 'Christmas."']; const nchu = Math.floor((t - 20.15) / 0.06); let con = nchu; const hien = dong.map(d => { const s = d.slice(0, Math.max(0, con)); con -= d.length; return s; });
      bongThoai2(k1.x + 190 + k1.u * 2.2, k1.y - 40 - k1.u * 9.2, hien.map(h => h || ' '), 40, -k1.u * 1.2); }
  } }; },
  s06(t, tl) {   // cận: nhìn quanh rồi nhìn đùi gà, bóng đèn bật
    const u = 240, nhin = t < 25.0 ? [Math.sin(t * 3) > 0 ? 1 : -1, 0] : [0.9, -0.5];
    const m = { ...MAT[t < 25.0 ? 'lo' : 'nhinGa'], nhin }; if (chop(t, 0.3)) m.mat = 'chop';
    const r = tk(470, 850 + 3.48 * u, u, 'thong', m, { tay: [[-0.42, 2.7], [1.55, -1.0 + Math.sin(t * 2) * 0.05]], cucTay: [null, [2.4, 1.2]], cam: [null, (x, y) => dui(x, y, 2.0, 12 + Math.sin(t * 3) * 3)] });
    if (t >= 25.85) { const s = nay(t, 25.85, 0.4); g.save(); g.translate(r.C[0] - u * 0.3, r.C[1] - u * 1.95); g.scale(s, s); bong(0, 0, 1.7); g.restore(); }
  },
  s07(t, tl) {   // giơ đùi gà như cúp, nói câu thoại, nhảy nhẹ
    const noiNe = noi(t, 26.45, 28.25), bay = Math.max(0, Math.sin(tl * 7)) * 14;
    dung('s07', 'tk', { ...TK, ...TU.hoan2, mat: mat_('sung', t, 0.5, noiNe), cam: [null, (x, y) => dui(x, y - 6, neo('s07', 'tk').u / 100 * 1.0, 8 + Math.sin(t * 8) * 6)] }, 1, 0, -bay);
    const n = neo('s07', 'tk'); laNhay(t, n.x, n.y - n.u * 9, 6, n.u * 3.2);
  },
  s08(t, tl) {   // TV: chữ 1974, gáy đầu cả nhà, lấp lánh khi "Kentucky for Christmas!"
    chuNay('1974', 540, 300, 120, t, 28.3, '#ffd23a');
    if (t > 32.15) laNhay(t, 540, 760, 8, 380);
    const gay = (x, y, uu, kieu, pha) => { const b = Math.sin(t * 2 + pha) * 6; const tt = new Path2D(); tt.roundRect(x - uu * 0.9, y + uu * 0.6 + b, uu * 1.8, uu * 2.4, uu * 0.6); vf(tt, '#2c3550', 7);
      g.save(); g.translate(x, y + b); if (kieu === 'bob') vf(ov(0, 0, uu * 1.2, uu * 1.25), MUC, 7); else if (kieu === 'bui') { vf(ov(-uu * 0.55, -uu * 1.0, uu * 0.36, uu * 0.34), MUC, 6); vf(ov(uu * 0.55, -uu * 1.0, uu * 0.36, uu * 0.34), MUC, 6); vf(ov(0, 0, uu, uu), MUC, 7); } else vf(ov(0, -uu * 0.08, uu * 1.05, uu * 1.05), MUC, 7); g.restore(); };
    gay(230, 1780, 125, 'ngan', 0); gay(560, 1830, 95, 'bui', 1); gay(860, 1770, 125, 'bob', 2);
  },
  s09(t, tl) { return { sau: () => {   // gật gù xem TV; "yes" thì giơ tay reo
    const yes = t > 34.6, gat = Math.sin(t * 9) * 7;
    dung('s09', 'be', { mau: '#ffcc33', than: 'vay', toc: 'bim', mat: mat_(yes ? 'sung' : 'xemTV', t, 0.1), dauNg: -8 + gat, ...TU.hoan2 }, 120 / 170, 0, -(yes ? Math.max(0, Math.sin(t * 9)) * 20 : 0));
    dung('s09', 'bo', { mau: '#2c3550', soMi: true, caVat: '#2e6fd6', toc: 'ngan', kinh: true, mat: mat_(yes ? 'vui' : 'xemTV', t, 0.8), dauNg: -10 + gat, ...(yes ? TU.hoan2 : TU.hong) });
    dung('s09', 'me', { mau: MUC, than: 'vay', toc: 'bob', mat: mat_(yes ? 'vui' : 'xemTV', t, 1.5), dauNg: -12 + gat, ...(yes ? TU.hoan2 : TU.xoaTay) });
  }, truoc: () => { if (t > 34.6) { const n = neo('s09', 'bo'); bongThoai2(n.x, n.y - n.u * 10.8, ['YES!'], 54, 0); } } }; },
  s10a(t, tl) { return { sau: () => {
    const rung = Math.sin(t * 40) * 0.08;
    dung('s10a', 'tk', { ...TK, ...TU.omDau, mat: mat_('soc', t, 0.2), cam: [(x, y) => ganTay(x, y, 0.9 * neo('s10a', 'tk').u / 85, -20 + rung * 60), (x, y) => ganTay(x, y, 0.9 * neo('s10a', 'tk').u / 85, 20 - rung * 60)] }, 1, 0, 0, false);
  }, truoc: () => {
    for (const ph of ['ph1', 'ph2']) { const n = neo('s10a', ph), j = Math.sin(t * 45 + (ph === 'ph1' ? 0 : 1)) * 6; g.strokeStyle = MUC; g.lineWidth = 5; g.lineCap = 'round';
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(n.x + s * (70 + k * 16) + j, n.y - 40 - k * 14); g.lineTo(n.x + s * (88 + k * 16) + j, n.y - 58 - k * 16); g.stroke(); }
    }
    if (t > 37.15) { const n = neo('s10a', 'ke'); g.save(); g.translate(Math.max(140, n.x), n.y); g.rotate(-0.15); const s = nay(t, 37.15, 0.3); g.scale(s, s); const p = new Path2D(); p.roundRect(-150, -55, 300, 110, 14); g.lineWidth = 12; g.strokeStyle = '#d42f2f'; g.stroke(p); chuNay('SOLD OUT', 0, 22, 62, t, 37.15, '#d42f2f', '#fff'); g.restore(); }
  } }; },
  s10b(t, tl) {   // tượng đá xám → "poof" → đồ Noel
    const doi = t > 39.35, n = neo('s10b', 'tuong');
    const o = doi ? { mau: '#e33b3b', vien: '#fff', mu: MU.noel, mat: mat_('cuoi', t, 0.4) } : { mau: '#9a958e', da: '#b9b4ac', mat: { ...MAT.cuoi } };
    dung('s10b', 'tuong', { ...o, toc: 'khong', rau: true, tay: [[-0.42, 2.7], [1.15, -2.05]], cucTay: [null, [2, 0]], cam: [null, (x, y) => dui(x, y, n.u / 100, 12)] }, 0.92);
    if (t > 39.35 && t < 40.0) { const k = (t - 39.35) / 0.65; g.save(); g.globalAlpha = 1 - k; for (let i = 0; i < 10; i++) { const a = i * 0.63; vf(ov(n.x + Math.cos(a) * n.u * 4 * (0.4 + k), n.y - n.u * 6 + Math.sin(a) * n.u * 4 * (0.4 + k), n.u * 1.2, n.u * 1.0), '#fff', 3); } g.restore(); }
    if (doi) laNhay(t, n.x, n.y - n.u * 7, 6, n.u * 4);
  },
  s11(t, tl) { return { sau: () => {
    const n = neo('s11', 'tk'); dung('s11', 'tk', { ...TK, ...TU.hong, mau: '#2c3550', caVat: '#e33b3b', no: null, mat: mat_('sep', t, 0.6), dauNg: Math.sin(t * 2) * 3 }, 1, 0, 0, false);
  }, truoc: () => { { const p = new Path2D(); p.roundRect(330, 1198, 420, 66, 10); vf(p, '#d9a72a', 5); chu('BOSS', 540, 1250, 54, '#1b1408'); }   // bảng tên (chữ 3D bị ngược)
    if (t > 41.75) { const n = neo('s11', 'tk'); laNhay(t, n.x, n.y - n.u * 8, 5, n.u * 3.5); } } }; },
  s12(t, tl) {   // cận: nháy mắt, mũ Noel, xô gà; chốt câu
    const u = 230, nhay = t > 45.65; const m = nhay ? { ...MAT.nhay } : mat_('cuoi', t, 0.2, noi(t, 43.85, 45.6));
    tk(560, 860 + 3.48 * u + Math.sin(t * 2) * 6, u, 'thong', m, { mu: MU.noel, tay: [[-1.7, -0.2], [1.25, nhay ? 0.2 : 0.6]], cucTay: [[-2.4, 1.5], [2.4, 1.6]], cam: [(x, y) => xo(x + 60, y + 260, 1.55), null], ngon: nhay ? [null, [0, -1]] : null });
    if (nhay) { laNhay(t, 560, 700, 7, 420); chuNay('KENTUCKY FOR CHRISTMAS', 540, 300, 62, t, 46.4, '#ffd23a'); }
  },
};

// ---------- máy quay 2D + ghép khung ----------
const off = document.createElement('canvas'); off.width = 1080; off.height = 1920;
function veCanh(c, t, ra) {   // vẽ một cảnh vào ngữ cảnh g (đã đổi tạm sang ra)
  const sh = SHOT.find(s => s[0] === c), tl = t - sh[1], dur = sh[2] - sh[1];
  const z = 1.0 + 0.05 * (tl / dur) + 0.07 * Math.exp(-tl * 5);   // đẩy chậm + vào cảnh nhanh rồi dịu (ease-out)
  const [kz, kx, ky] = KHUNG[c] || [1, 540, 960];   // khung cố định theo cảnh: phóng + tâm
  g.save(); g.translate(540, 960); g.scale(z * kz, z * kz); g.translate(-kx, -ky);
  if (DL.nen[c]) g.drawImage(DL.nen[c], 0, 0, 1080, 1920);
  const sang = SANG[c] || 0;   // chỉnh độ sáng tấm nền (sau LUT, đích 0.43–0.54 như Ricks); nhân vật giữ nguyên
  if (sang > 0) { g.fillStyle = `rgba(20,10,0,${sang})`; g.fillRect(0, 0, 1080, 1920); } else if (sang < 0) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,235,210,${-sang})`; g.fillRect(0, 0, 1080, 1920); g.restore(); }
  const kq = VE[c](t, tl);
  if (kq && kq.sau) { kq.sau(); if (DL.truoc[c]) g.drawImage(DL.truoc[c], 0, 0, 1080, 1920); kq.truoc && kq.truoc(); }
  g.restore();
}
function veKhung(i) {
  const t = i / FPS; let k = SHOT.findIndex(s => t >= s[1] && t < s[2]); if (k < 0) k = SHOT.length - 1;
  const [c, t0] = SHOT[k];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
  const vao = t - t0;
  if (k > 0 && vao < CHUYEN) {
    const p = eo(vao / CHUYEN), truoc_ = SHOT[k - 1][0];
    if (QUET.has(c)) {   // lia nhanh: cảnh cũ trượt ra trái, cảnh mới vào từ phải, nhoè chuyển động
      g.save(); g.filter = `blur(${(1 - p) * 18}px)`; g.translate(-p * 1080, 0); veCanh(truoc_, t, g); g.restore();
      g.save(); g.filter = `blur(${(1 - p) * 18}px)`; g.translate((1 - p) * 1080, 0); veCanh(c, t, g); g.restore();
    } else { veCanh(truoc_, t, g); g.save(); g.globalAlpha = p; veCanh(c, t, g); g.restore(); }
  } else veCanh(c, t, g);
  if (t > DUR - 0.5) { g.fillStyle = `rgba(0,0,0,${(t - (DUR - 0.5)) / 0.5})`; g.fillRect(0, 0, 1080, 1920); }
  return cv.toDataURL('image/jpeg', 0.93);
}
window.veKhung = veKhung; window.DL = DL; window.SHOT = SHOT;
