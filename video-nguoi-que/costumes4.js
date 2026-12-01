// Trang phục cho video 04 (The band that marched badly): hai ban nhạc diễu hành, thị trưởng, đám đông.
const _goc = ten => NHAN_VAT.find(n => n.ten === ten);
const bienThe = (ten, them) => Object.assign({}, _goc(ten), them);
const TAY_THA = [{ k: [-0.62, 1.15], b: [-0.52, 1.42] }, { k: [0.62, 1.15], b: [0.52, 1.42] }];
// mũ shako có chùm lông; nghieng = độ lệch (ban lệch nhịp đội mũ xiêu vẹo)
const _shako = (c, mau, long, nghieng = 0) => { c.save(); c.translate(0, -0.36); c.rotate(nghieng); to(c, () => { c.moveTo(-0.38, 0); c.lineTo(-0.33, -0.52); c.lineTo(0.33, -0.52); c.lineTo(0.38, 0); }, mau); to(c, () => { c.moveTo(-0.5, 0.02); c.quadraticCurveTo(0, -0.1, 0.5, 0.02); c.quadraticCurveTo(0, 0.14, -0.5, 0.02); }, '#1d1a22');
  c.fillStyle = '#f6c531'; c.fillRect(-0.36, -0.12, 0.72, 0.07); to(c, () => { c.ellipse(0, -0.7, 0.1, 0.22, 0, 0, 7); }, long); c.restore(); };
const _ao = (day) => function (c, hw, yT, yB) { c.strokeStyle = day; c.lineWidth = 0.035; c.lineCap = 'round'; [0.22, 0.4, 0.58].forEach(y => { c.beginPath(); c.moveTo(-0.2, yT + y); c.lineTo(0.2, yT + y); c.stroke(); }); c.fillStyle = day; [0.22, 0.4, 0.58].forEach(y => [-0.2, 0.2].forEach(x => { c.beginPath(); c.arc(x, yT + y, 0.03, 0, 7); c.fill(); })); c.fillStyle = '#f4efe6'; c.fillRect(-hw * 0.9, yB - 0.34, hw * 1.8, 0.07); };
// nhạc cụ
const _trong = c => { to(c, () => { c.ellipse(0, 1.2, 0.46, 0.34, 0, 0, 7); }, '#f4efe6'); c.strokeStyle = '#c93a2e'; c.lineWidth = 0.05; c.beginPath(); c.ellipse(0, 1.2, 0.46, 0.34, 0, 0, 7); c.stroke(); net(c, () => { c.moveTo(-0.5, 0.9); c.lineTo(-0.16, 1.14); }, 0.035); net(c, () => { c.moveTo(0.5, 0.9); c.lineTo(0.16, 1.14); }, 0.035); };
const _ken = c => { to(c, () => { c.moveTo(0.3, 0.52); c.lineTo(1.0, 0.36); c.lineTo(1.0, 0.72); c.closePath(); }, '#f6c531'); to(c, () => { c.rect(0.02, 0.5, 0.36, 0.08); }, '#f6c531'); };
const _tuba = c => { c.strokeStyle = VIEN; c.lineWidth = 0.2; c.beginPath(); c.arc(0.1, 1.05, 0.5, 0.5, 5.2); c.stroke(); c.strokeStyle = '#f6c531'; c.lineWidth = 0.14; c.beginPath(); c.arc(0.1, 1.05, 0.5, 0.5, 5.2); c.stroke(); to(c, () => { c.ellipse(0.52, 0.2, 0.42, 0.2, -0.4, 0, 7); }, '#f6c531'); to(c, () => { c.ellipse(0.52, 0.2, 0.26, 0.11, -0.4, 0, 7); }, '#8a6a14'); };
const _chapCheng = c => { to(c, () => { c.ellipse(-0.62, 0.9, 0.1, 0.34, 0.2, 0, 7); }, '#f6c531'); to(c, () => { c.ellipse(0.62, 0.9, 0.1, 0.34, -0.2, 0, 7); }, '#f6c531'); };
const TAY_KEN = [{ k: [-0.62, 1.15], b: [-0.5, 1.42] }, { k: [0.7, 0.9], b: [0.36, 0.56] }], TAY_GIO = [{ k: [-0.85, 1.0], b: [-0.62, 0.9] }, { k: [0.85, 1.0], b: [0.62, 0.9] }], TAY_TRONG = [{ k: [-0.8, 0.8], b: [-0.5, 0.9] }, { k: [0.8, 0.8], b: [0.5, 0.9] }];
const _nhacCong = (ten, ao, mauMu, long, nghieng, cu, tay, tocGoc) => bienThe(ten, { ao, vai() {}, do: _ao('#f6c531'), tocSau: null, cam: cu, tay, toc(c) { if (tocGoc) tocGoc(c); _shako(c, mauMu, long, nghieng); } });
// Ban hoàn hảo: bốn kiểu nhạc công, đồng phục đỏ giống hệt
const DO = ['#d23a2e', '#96241c'];
const HH = [_nhacCong('SAM', DO, '#d23a2e', '#f4efe6', 0, _trong, TAY_TRONG), _nhacCong('LEO', DO, '#d23a2e', '#f4efe6', 0, _ken, TAY_KEN), _nhacCong('DUKE', DO, '#d23a2e', '#f4efe6', 0, _tuba, TAY_THA), _nhacCong('MIA', DO, '#d23a2e', '#f4efe6', 0, _chapCheng, TAY_GIO)];
// Ban lệch nhịp: mỗi người một màu, mũ xiêu vẹo
const LN = [_nhacCong('LEO', ['#3d8bff', '#2757b8'], '#3d8bff', '#ffd23f', 0.28, _ken, TAY_KEN), _nhacCong('LILY', ['#20b8a6', '#11796d'], '#20b8a6', '#ff8fc0', -0.3, _chapCheng, TAY_GIO), _nhacCong('SAM', ['#8b5cf6', '#5b34b8'], '#8b5cf6', '#99df00', 0.4, _trong, TAY_TRONG),
  _nhacCong('NINA', ['#ffb24a', '#c97a14'], '#ffb24a', '#3d6bff', -0.2, _ken, TAY_KEN), _nhacCong('MIA', ['#5ac8fa', '#2a8ab8'], '#5ac8fa', '#ff5a4d', 0.5, _trong, TAY_TRONG), _nhacCong('DUKE', ['#6bb04a', '#3f7a2a'], '#6bb04a', '#f4efe6', -0.45, _tuba, TAY_THA)];
// Nhạc trưởng ban lệch nhịp: áo xanh, gậy chỉ huy đi theo bàn tay
const _tocCole = _goc('MR. COLE').toc, _tocDon = _goc('DON').toc, _tocBill = _goc('GRANDPA BILL').toc;
const NHAC_TRUONG = bienThe('MR. COLE', { ao: ['#2f3a8a', '#1a205e'], vai() {}, do: _ao('#f6c531'), toc(c) { _tocCole(c); _shako(c, '#2f3a8a', '#ffd23f', 0.12); },
  tay: [{ k: [-0.8, 1.0], b: [-0.9, 0.62] }, { k: [0.66, 1.15], b: [0.52, 1.4] }],
  cam(c) { const b = this._tayB || [-0.9, 0.62]; net(c, () => { c.moveTo(b[0], b[1] + 0.04); c.lineTo(b[0] - 0.3, b[1] - 0.66); }, 0.04); c.beginPath(); c.arc(b[0] - 0.31, b[1] - 0.68, 0.045, 0, 7); c.fillStyle = '#f4efe6'; c.fill(); c.lineWidth = 0.016; c.strokeStyle = VIEN; c.stroke(); } });
// Đội trưởng ban hoàn hảo: mũ cao, chùm lông to, gậy cái
const DOI_TRUONG = bienThe('DON', { ao: DO, do: _ao('#f6c531'), tay: [{ k: [-1.0, 0.95], b: [-0.6, 1.2] }, { k: [0.95, 0.9], b: [0.86, 0.5] }], toc(c) { _tocDon(c); c.save(); c.scale(1.15, 1.25); c.translate(0, 0.06); _shako(c, '#f4efe6', '#d23a2e'); c.restore(); },
  cam(c) { net(c, () => { c.moveTo(0.86, 1.2); c.lineTo(0.86, -0.3); }, 0.05); to(c, () => { c.arc(0.86, -0.36, 0.11, 0, 7); }, '#f6c531'); } });
// Thị trưởng: mũ chóp, dải băng; _khoc = true thì chảy nước mắt
const THI_TRUONG = bienThe('GRANDPA BILL', { ao: ['#3a3340', '#221d27'], cam: null, tay: TAY_THA,
  toc(c) { _tocBill(c); to(c, () => { c.ellipse(0, -0.66, 0.6, 0.09, 0, 0, 7); }, '#1d1a22'); to(c, () => { c.rect(-0.34, -1.2, 0.68, 0.56); }, '#1d1a22'); if (this._khoc) [[-0.2, 0.12], [0.2, 0.12], [-0.22, 0.3], [0.22, 0.3]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 0.1); c.quadraticCurveTo(x + 0.07, y, x, y + 0.05); c.quadraticCurveTo(x - 0.07, y, x, y - 0.1); c.fillStyle = '#8fd3f4'; c.fill(); c.lineWidth = 0.014; c.strokeStyle = VIEN; c.stroke(); }); },
  do(c, hw, yT, yB) { c.save(); duongThan(c, hw, yT, yB); c.clip(); c.beginPath(); c.moveTo(-hw, yT + 0.1); c.lineTo(-hw + 0.24, yT); c.lineTo(hw, yB - 0.3); c.lineTo(hw - 0.18, yB - 0.1); c.closePath(); c.fillStyle = '#f6c531'; c.fill(); c.restore(); } });
const KG = [_goc('GRANNY MAE'), _goc('RUBY'), _goc('MS. HANNAH')];
