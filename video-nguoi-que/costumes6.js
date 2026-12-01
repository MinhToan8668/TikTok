// Trang phục cho video 06 (The town with no traffic lights): thị trấn hiện đại.
const _goc = ten => NHAN_VAT.find(n => n.ten === ten);
const bienThe = (ten, them) => Object.assign({}, _goc(ten), them);
const TAY_THA = [{ k: [-0.62, 1.15], b: [-0.52, 1.42] }, { k: [0.62, 1.15], b: [0.52, 1.42] }];
const _muBH = (c, mau) => { to(c, () => { c.moveTo(-0.56, -0.2); c.quadraticCurveTo(-0.6, -0.72, 0, -0.74); c.quadraticCurveTo(0.6, -0.72, 0.56, -0.2); c.lineTo(0.68, -0.18); c.lineTo(0.68, -0.1); c.lineTo(-0.56, -0.1); }, mau); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-0.05, -0.73, 0.1, 0.62); };
const _tocCole = _goc('MR. COLE').toc, _tocDon = _goc('DON').toc, _tocHannah = _goc('MS. HANNAH').toc;
// Kỹ sư của chúng ta: áo phản quang cam, mũ bảo hộ vàng, cờ lê trên tay
const KY_SU = bienThe('MR. COLE', { ao: ['#ff7a2e', '#c9520e'], vai(c, hw, yT, yB) { c.fillStyle = '#f4f4e6'; c.fillRect(-hw * 1.3, yT + 0.5, hw * 2.6, 0.08); c.fillRect(-hw * 1.3, yT + 0.72, hw * 2.6, 0.08); c.fillRect(-0.3, yT, 0.09, 1); c.fillRect(0.21, yT, 0.09, 1); },
  do: null, toc(c) { _tocCole(c); _muBH(c, '#ffd23f'); }, tay: [{ k: [-0.8, 1.0], b: [-0.9, 0.62] }, { k: [0.66, 1.15], b: [0.52, 1.4] }],
  cam(c) { const b = this._tayB || [-0.9, 0.62]; c.save(); c.translate(b[0], b[1]); c.rotate(-0.3); net(c, () => { c.moveTo(0, 0.1); c.lineTo(0, -0.34); }, 0.08); c.strokeStyle = '#b9c2cc'; c.lineWidth = 0.045; c.beginPath(); c.moveTo(0, 0.1); c.lineTo(0, -0.34); c.stroke(); to(c, () => { c.arc(0, -0.44, 0.13, -1.0, 4.14); c.lineTo(-0.045, -0.4); c.lineTo(0.045, -0.4); }, '#b9c2cc'); c.restore(); } });
// Kỹ sư kia: áo vest, mũ bảo hộ trắng, bảng kẹp
const DOI_THU = bienThe('DON', { ao: ['#34406b', '#1b2140'], toc(c) { _tocDon(c); _muBH(c, '#f4f4f4'); },
  do(c, hw, yT, yB) { to(c, () => { c.moveTo(-0.17, yT + 0.04); c.lineTo(0, yT + 0.46); c.lineTo(0.17, yT + 0.04); }, '#f4efe6'); to(c, () => { c.moveTo(-0.045, yT + 0.14); c.lineTo(0.045, yT + 0.14); c.lineTo(0.065, yT + 0.4); c.lineTo(0, yT + 0.47); c.lineTo(-0.065, yT + 0.4); }, '#b3261e'); },
  tay: [{ k: [-1.0, 0.95], b: [-0.5, 1.15] }, { k: [0.95, 1.15], b: [0.6, 1.2] }],
  cam(c) { to(c, () => { c.rect(-0.34, 0.96, 0.62, 0.46); }, '#c79a62'); c.fillStyle = '#fff'; c.fillRect(-0.29, 1.02, 0.52, 0.36); c.fillStyle = '#6bb04a'; for (let i = 0; i < 3; i++) { c.fillRect(-0.24, 1.07 + i * 0.1, 0.07, 0.06); } c.fillStyle = '#8a8a8a'; for (let i = 0; i < 3; i++) c.fillRect(-0.13, 1.08 + i * 0.1, 0.3, 0.025); } });
// Thị trưởng: vest công sở, dải băng; _che = true thì đưa hai tay che mặt
const THI_TRUONG = bienThe('MS. HANNAH', { ao: ['#8a2e5a', '#5e1a3c'], tay: TAY_THA,
  do(c, hw, yT, yB) { c.save(); duongThan(c, hw, yT, yB); c.clip(); c.beginPath(); c.moveTo(-hw, yT + 0.1); c.lineTo(-hw + 0.22, yT); c.lineTo(hw, yB - 0.3); c.lineTo(hw - 0.18, yB - 0.1); c.closePath(); c.fillStyle = '#f6c531'; c.fill(); c.restore(); },
  cam(c) { if (!this._che) return; [-1, 1].forEach(k => { net(c, () => { c.moveTo(k * 0.3, 0.72); c.quadraticCurveTo(k * 0.62, 0.5, k * 0.24, 0.06); }, 0.055); to(c, () => { c.ellipse(k * 0.2, -0.04, 0.17, 0.13, k * 0.3, 0, 7); }, '#f4efed'); }); } });
const TX_TAI = bienThe('DUKE', { cam: null, tay: TAY_THA }), TX_BUS = bienThe('SAM', { cam: null, vai() {}, ao: ['#2f6fb0', '#1c4a7a'], tay: TAY_THA, toc(c) { to(c, () => { c.moveTo(-0.55, -0.26); c.quadraticCurveTo(-0.6, -0.68, 0.05, -0.66); c.quadraticCurveTo(0.72, -0.62, 0.55, -0.26); c.quadraticCurveTo(0, -0.4, -0.55, -0.26); }, '#1c4a7a'); } }),
  TX_TAXI = bienThe('LEO', { cam: null, tay: [{ k: [-0.62, 1.15], b: [-0.5, 1.42] }, { k: [0.8, 0.8], b: [0.95, 0.42] }] }), TX_DOC = bienThe('GRANDPA BILL', { cam: null, tay: TAY_THA });
const DAN = [_goc('LILY'), _goc('NINA'), _goc('MIA'), _goc('GRANNY MAE'), _goc('RUBY')];
