// Trang phục cho video 02 (The rat farmer): biến thể từ dàn nhân vật gốc.
const _goc = ten => NHAN_VAT.find(n => n.ten === ten);
const bienThe = (ten, them) => Object.assign({}, _goc(ten), them);

// Người bắt chuột: mũ rơm, áo vải thô, bao tải; _huy = true thì đeo huy chương
const NGUOI_BAT = bienThe('DUKE', { ao: ['#b89466', '#7a5a36'], vai() {},
  toc(c) { c.fillStyle = 'rgba(39,25,39,.55)'; for (let a = 0.35; a < 2.8; a += 0.16) for (let r = 0.36; r < 0.46; r += 0.05) { c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r + 0.02, 0.011, 0, 7); c.fill(); }
    to(c, () => { c.ellipse(0, -0.34, 0.86, 0.17, 0, 0, 7); }, '#e6c468'); to(c, () => { c.moveTo(-0.42, -0.36); c.quadraticCurveTo(-0.4, -0.78, 0, -0.8); c.quadraticCurveTo(0.4, -0.78, 0.42, -0.36); c.quadraticCurveTo(0, -0.28, -0.42, -0.36); }, '#f0d27a');
    to(c, () => { c.moveTo(-0.42, -0.42); c.quadraticCurveTo(0, -0.34, 0.42, -0.42); c.lineTo(0.42, -0.36); c.quadraticCurveTo(0, -0.28, -0.42, -0.36); }, '#8a5a3c'); },
  do(c, hw, yT, yB) { net(c, () => { c.moveTo(-0.16, yT + 0.08); c.lineTo(0, yT + 0.3); c.lineTo(0.16, yT + 0.08); }, 0.022); c.fillStyle = '#8a5a3c'; c.fillRect(-hw * 0.95, yB - 0.36, hw * 1.9, 0.07);
    if (this._huy) { c.fillStyle = '#c93a2e'; c.beginPath(); c.moveTo(0.14, yT + 0.3); c.lineTo(0.3, yT + 0.3); c.lineTo(0.26, yT + 0.52); c.lineTo(0.18, yT + 0.52); c.fill(); to(c, () => { c.arc(0.22, yT + 0.6, 0.1, 0, 7); }, '#f6c531'); } },
  tay: [{ k: [-0.85, 1.2], b: [-0.72, 1.46] }, { k: [0.95, 1.0], b: [0.9, 0.7] }],
  cam(c) { to(c, () => { c.moveTo(0.82, 0.62); c.quadraticCurveTo(1.5, 0.5, 1.42, 1.2); c.quadraticCurveTo(1.1, 1.5, 0.8, 1.2); c.quadraticCurveTo(0.74, 0.9, 0.82, 0.62); }, '#cbb48a'); net(c, () => { c.moveTo(0.84, 0.66); c.lineTo(0.98, 0.72); }, 0.03); } });

// Thống đốc: mũ chóp cao, áo đuôi tôm, dải băng chéo
const _tocDon = _goc('DON').toc;
const THONG_DOC = bienThe('DON', { ao: ['#34406b', '#1b2140'],
  toc(c) { _tocDon(c); to(c, () => { c.ellipse(0, -0.42, 0.62, 0.1, 0, 0, 7); }, '#1d1a22'); to(c, () => { c.rect(-0.36, -1.02, 0.72, 0.6); }, '#1d1a22'); c.fillStyle = '#c93a2e'; c.fillRect(-0.36, -0.56, 0.72, 0.09); },
  do(c, hw, yT, yB) { to(c, () => { c.moveTo(-0.2, yT + 0.05); c.lineTo(0, yT + 0.36); c.lineTo(0.2, yT + 0.05); c.lineTo(0.1, yT + 0.02); c.lineTo(0, yT + 0.16); c.lineTo(-0.1, yT + 0.02); }, '#f4efe6');
    c.save(); duongThan(c, hw, yT, yB); c.clip(); c.beginPath(); c.moveTo(-hw, yT + 0.12); c.lineTo(-hw + 0.26, yT + 0.02); c.lineTo(hw, yB - 0.3); c.lineTo(hw - 0.2, yB - 0.12); c.closePath(); c.fillStyle = '#c93a2e'; c.fill(); c.lineWidth = 0.018; c.strokeStyle = VIEN; c.stroke(); c.restore();
    to(c, () => { c.arc(0.3, yT + 0.72, 0.085, 0, 7); }, '#f6c531'); },
  tay: [{ k: [-1.0, 0.95], b: [-0.6, 1.2] }, { k: [0.95, 1.15], b: [0.9, 0.84] }], cam: null });
const THONG_DOC_NGU = bienThe('DON', { ao: ['#f4efe6', '#cfc8ba'], cam: null,
  toc(c) { _tocDon(c); to(c, () => { c.moveTo(-0.5, -0.24); c.quadraticCurveTo(-0.3, -0.8, 0.2, -0.7); c.quadraticCurveTo(0.7, -0.6, 0.86, -0.2); c.quadraticCurveTo(0.5, -0.5, 0.5, -0.24); c.quadraticCurveTo(0, -0.38, -0.5, -0.24); }, '#8fb7e6'); to(c, () => { c.arc(0.86, -0.16, 0.08, 0, 7); }, '#f4efe6'); },
  do(c, hw, yT, yB) { c.strokeStyle = 'rgba(143,183,230,.7)'; c.lineWidth = 0.03; c.save(); duongThan(c, hw, yT, yB); c.clip(); for (let x = -hw; x < hw; x += 0.16) { c.beginPath(); c.moveTo(x, yT); c.lineTo(x, yB); c.stroke(); } c.restore(); },
  tay: [{ k: [-1.0, 0.8], b: [-0.9, 0.42] }, { k: [1.0, 0.8], b: [0.9, 0.42] }] });

// Thanh tra: áo choàng tối, đèn lồng
const THANH_TRA = bienThe('MS. HANNAH', { ao: ['#4a4458', '#2a2634'], do: null,
  tay: [{ k: [-0.6, 1.1], b: [-0.4, 1.3] }, { k: [0.75, 1.0], b: [0.78, 0.74] }],
  cam(c) { net(c, () => { c.moveTo(0.78, 0.76); c.lineTo(0.78, 0.92); }, 0.02); c.beginPath(); c.arc(0.78, 1.08, 0.34, 0, 7); c.fillStyle = 'rgba(255,214,120,.28)'; c.fill(); to(c, () => { c.roundRect(0.67, 0.92, 0.22, 0.32, 0.04); }, '#ffd76a'); to(c, () => { c.rect(0.65, 0.89, 0.26, 0.05); }, '#3a3340'); to(c, () => { c.rect(0.65, 1.23, 0.26, 0.05); }, '#3a3340'); } });

const THU_KY = bienThe('MR. COLE', { cam: null, tay: [{ k: [-0.6, 1.15], b: [-0.3, 1.2] }, { k: [0.66, 1.15], b: [0.52, 1.4] }] });
// Dân phố đi săn chuột: bỏ đồ hiện đại, cầm gậy / chổi
const _gay = (x, y, mau) => function (c) { net(c, () => { c.moveTo(x, y); c.lineTo(x + 0.12, y - 0.9); }, 0.06); if (mau) to(c, () => { c.moveTo(x + 0.02, y - 0.86); c.lineTo(x + 0.3, y - 1.2); c.lineTo(x - 0.06, y - 1.26); }, mau); };
const DAN1 = bienThe('LEO', { ao: ['#6fae8a', '#3f7a5a'], vai() {}, do: null, cam: _gay(0.72, 0.74) });
const DAN2 = bienThe('LILY', { ao: ['#e88aa8', '#b8587a'], do: null, tay: [{ k: [-0.75, 1.0], b: [-0.82, 0.6] }, { k: [0.8, 0.95], b: [0.86, 0.66] }], cam: _gay(0.86, 0.68, '#e6c468') });
const DAN3 = bienThe('SAM', { ao: ['#8a8fb8', '#5a5f8a'], vai() {}, cam: null, tay: [{ k: [-0.62, 1.2], b: [-0.5, 1.42] }, { k: [0.75, 1.0], b: [0.8, 0.66] }],
  toc(c) { to(c, () => { c.moveTo(-0.55, -0.26); c.quadraticCurveTo(-0.6, -0.68, 0.05, -0.66); c.quadraticCurveTo(0.72, -0.62, 0.55, -0.26); c.quadraticCurveTo(0, -0.4, -0.55, -0.26); }, '#6e5a48'); } });
const DAN4 = _goc('GRANNY MAE'), DAN5 = _goc('GRANDPA BILL'), DAN6 = _goc('NINA'), DAN7 = _goc('RUBY'), DAN8 = bienThe('MIA', { do: null, cam: null });
