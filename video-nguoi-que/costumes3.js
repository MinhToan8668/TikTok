// Trang phục cho video 03 (He sold the Eiffel Tower): Paris 1925, com-lê và mũ.
const _goc = ten => NHAN_VAT.find(n => n.ten === ten);
const bienThe = (ten, them) => Object.assign({}, _goc(ten), them);
const _mu = (c, kieu, mau) => { if (kieu === 'dua') { to(c, () => { c.ellipse(0, -0.4, 0.66, 0.1, 0, 0, 7); }, mau); to(c, () => { c.moveTo(-0.42, -0.42); c.quadraticCurveTo(-0.44, -0.86, 0, -0.86); c.quadraticCurveTo(0.44, -0.86, 0.42, -0.42); c.quadraticCurveTo(0, -0.34, -0.42, -0.42); }, mau); }
  else if (kieu === 'chop') { to(c, () => { c.ellipse(0, -0.42, 0.62, 0.1, 0, 0, 7); }, mau); to(c, () => { c.rect(-0.36, -1.0, 0.72, 0.58); }, mau); c.fillStyle = '#c9b68a'; c.fillRect(-0.36, -0.55, 0.72, 0.08); }
  else if (kieu === 'phot') { to(c, () => { c.ellipse(0, -0.38, 0.74, 0.12, 0, 0, 7); }, mau); to(c, () => { c.moveTo(-0.4, -0.4); c.quadraticCurveTo(-0.36, -0.82, -0.08, -0.74); c.quadraticCurveTo(0, -0.7, 0.08, -0.74); c.quadraticCurveTo(0.36, -0.82, 0.4, -0.4); c.quadraticCurveTo(0, -0.32, -0.4, -0.4); }, mau); c.fillStyle = '#1d1a22'; c.fillRect(-0.4, -0.5, 0.8, 0.08); } };
// áo com-lê: ve áo, sơ mi, cà vạt; soc = có sọc
const _vest = (caVat, soc) => function (c, hw, yT, yB) { if (soc) { c.save(); duongThan(c, hw, yT, yB); c.clip(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 0.012; for (let x = -hw; x < hw; x += 0.09) { c.beginPath(); c.moveTo(x, yT); c.lineTo(x, yB); c.stroke(); } c.restore(); }
  to(c, () => { c.moveTo(-0.17, yT + 0.04); c.lineTo(0, yT + 0.46); c.lineTo(0.17, yT + 0.04); }, '#f4efe6'); to(c, () => { c.moveTo(-0.045, yT + 0.14); c.lineTo(0.045, yT + 0.14); c.lineTo(0.065, yT + 0.4); c.lineTo(0, yT + 0.47); c.lineTo(-0.065, yT + 0.4); }, caVat);
  net(c, () => { c.moveTo(-0.17, yT + 0.04); c.lineTo(-0.3, yT + 0.3); c.lineTo(0, yT + 0.47); }, 0.022); net(c, () => { c.moveTo(0.17, yT + 0.04); c.lineTo(0.3, yT + 0.3); c.lineTo(0, yT + 0.47); }, 0.022); c.fillStyle = '#f6c531'; [0.62, 0.78].forEach(y => { c.beginPath(); c.arc(0.02, yT + y, 0.022, 0, 7); c.fill(); }); };
const TAY_THA = [{ k: [-0.62, 1.15], b: [-0.52, 1.42] }, { k: [0.62, 1.15], b: [0.52, 1.42] }];
const _tocCole = _goc('MR. COLE').toc, _tocDon = _goc('DON').toc;

// Kẻ lừa: com-lê sọc, mũ quả dưa, hoa cài áo, cặp da
const KE_LUA = bienThe('MR. COLE', { ao: ['#2f3a5e', '#1a2038'], vai() {},
  toc(c) { _tocCole(c); _mu(c, 'dua', '#1d1a22'); },
  do(c, hw, yT, yB) { _vest('#b3261e', true)(c, hw, yT, yB); to(c, () => { c.arc(-0.24, yT + 0.36, 0.06, 0, 7); }, '#ff8fc0'); },
  tay: [{ k: [-0.8, 1.0], b: [-0.9, 0.62] }, { k: [0.66, 1.15], b: [0.56, 1.42] }],
  cam(c) { const b = this._tayB || [-0.9, 0.62]; if (this._giay) { c.save(); c.translate(b[0] - 0.05, b[1] - 0.3); c.rotate(-0.15); to(c, () => { c.rect(-0.26, -0.34, 0.52, 0.66); }, '#fbf6e6'); c.fillStyle = '#8a8a8a'; for (let i = 0; i < 4; i++) c.fillRect(-0.18, -0.24 + i * 0.09, 0.36, 0.022); c.strokeStyle = '#d21f1f'; c.lineWidth = 0.035; c.strokeRect(-0.17, 0.12, 0.34, 0.14); c.fillStyle = '#d21f1f'; c.font = '900 0.1px sans-serif'; c.textAlign = 'center'; c.fillText('SOLD', 0, 0.225); c.restore(); }
    to(c, () => { c.roundRect(0.36, 1.42, 0.44, 0.3, 0.04); }, '#7a4a2c'); net(c, () => { c.moveTo(0.5, 1.42); c.quadraticCurveTo(0.58, 1.33, 0.66, 1.42); }, 0.03); } });
// Lái buôn hay lo: com-lê nâu chật; _moHoi = true thì vã mồ hôi
const LAI_LO = bienThe('DON', { ao: ['#8a6a4a', '#5e4630'], cam: null, tay: TAY_THA, do: _vest('#2f7d4a'),
  toc(c) { _tocDon(c); _mu(c, 'dua', '#5e4630'); if (this._moHoi) [[-0.6, -0.1], [0.62, 0.02], [0.48, -0.36], [-0.5, 0.24]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 0.11); c.quadraticCurveTo(x + 0.08, y, x, y + 0.05); c.quadraticCurveTo(x - 0.08, y, x, y - 0.11); c.fillStyle = '#8fd3f4'; c.fill(); c.lineWidth = 0.016; c.strokeStyle = VIEN; c.stroke(); }); } });
const _rau = c => { c.fillStyle = 'rgba(39,25,39,.55)'; for (let a = 0.35; a < 2.8; a += 0.16) for (let r = 0.36; r < 0.46; r += 0.05) { c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r + 0.02, 0.011, 0, 7); c.fill(); } };
// Các lái buôn khác; bộ thứ hai (cảnh kết) đổi màu áo và mũ
const _lai = (ten, ao, mu, mauMu, caVat, tocGoc) => bienThe(ten, { ao, vai() {}, cam: null, tay: TAY_THA, do: _vest(caVat), tocSau: null, toc(c) { if (tocGoc) tocGoc(c); else if (ten === 'DUKE') _rau(c); if (mu) _mu(c, mu, mauMu); } });
const LAI_CUOI = _lai('DUKE', ['#3a3340', '#221d27'], 'chop', '#1d1a22', '#f6c531'), LAI3 = _lai('GRANDPA BILL', ['#5a6a5c', '#3a463c'], null, null, '#b3261e', _goc('GRANDPA BILL').toc),
  LAI4 = _lai('SAM', ['#6a5a8a', '#463a60'], 'phot', '#463a60', '#f4efe6'), LAI5 = _lai('LEO', ['#4a6a8a', '#2e4660'], 'phot', '#8a6a4a', '#b3261e'), LAI6 = _lai('MIA', ['#7a3a4a', '#52242e'], 'dua', '#1d1a22', '#f6c531', _goc('MIA').toc);
const MOI = [_lai('DUKE', ['#2f7d4a', '#1c5230'], 'phot', '#1c5230', '#f4efe6'), _lai('DON', ['#b3261e', '#7a1a14'], 'chop', '#1d1a22', '#f6c531', _tocDon), _lai('SAM', ['#c98a2e', '#8a5a14'], 'dua', '#5e4630', '#2f3a5e'), _lai('LEO', ['#8b5cf6', '#5b34b8'], 'chop', '#3a3340', '#f4efe6'), _lai('MIA', ['#20b8a6', '#11796d'], 'phot', '#11796d', '#b3261e', _goc('MIA').toc), _lai('GRANDPA BILL', ['#3d6bff', '#2743b8'], null, null, '#f6c531', _goc('GRANDPA BILL').toc)];
