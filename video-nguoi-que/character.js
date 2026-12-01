// Bộ vẽ nhân vật người que bằng canvas 2D. Đơn vị: D = đường kính đầu.
const VIEN = '#271927';
const BIEU_CAM = ['binhthuong','vui','dacy','ngacnhien','lolang','tucgian'];
const TEN_BC = {binhthuong:'Neutral',vui:'Happy',dacy:'Smug',ngacnhien:'Surprised',lolang:'Worried',tucgian:'Angry'};

function may(c, x, y, dai, nghieng, day) { // lông mày thuôn hai đầu
  c.save(); c.translate(x, y); c.rotate(nghieng);
  c.beginPath(); c.moveTo(-dai/2, 0);
  c.quadraticCurveTo(0, -day, dai/2, 0); c.quadraticCurveTo(0, day*0.55, -dai/2, 0);
  c.fillStyle = VIEN; c.fill(); c.restore();
}
function matSup(c, x, y, lech) { // mí sụp
  c.save(); c.beginPath(); c.rect(x-0.2, y-0.012, 0.4, 0.3); c.clip();
  c.beginPath(); c.ellipse(x+(lech||0), y, 0.052, 0.074, 0, 0, 7); c.fillStyle = VIEN; c.fill(); c.restore();
  c.beginPath(); c.moveTo(x-0.082, y-0.012); c.lineTo(x+0.082, y-0.012);
  c.lineWidth = 0.03; c.lineCap = 'round'; c.strokeStyle = VIEN; c.stroke();
}
function matTron(c, x, y, r) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.lineWidth = 0.024; c.strokeStyle = VIEN; c.stroke();
  c.beginPath(); c.arc(x, y+0.005, r*0.42, 0, 7); c.fillStyle = VIEN; c.fill();
}
// Nét mực tay: ghi lại đường đi rồi vẽ từng đoạn với bề rộng khác nhau.
// Tay chân (w >= 0.05): dày ở gốc, mảnh dần về ngọn. Nét nhỏ: mảnh hai đầu, dày ở giữa.
function net(c, f, w) { w = w || 0.03; const lenh = []; let hong = false, cx = 0, cy = 0;
  const ghi = { moveTo(x, y) { lenh.push([[x, y]]); cx = x; cy = y; },
    lineTo(x, y) { if (!lenh.length) lenh.push([[x, y]]); const d = lenh[lenh.length - 1], n = Math.max(2, Math.ceil(Math.hypot(x - cx, y - cy) / 0.03)); for (let i = 1; i <= n; i++) d.push([cx + (x - cx) * i / n, cy + (y - cy) * i / n]); cx = x; cy = y; },
    quadraticCurveTo(a, b, x, y) { if (!lenh.length) lenh.push([[cx, cy]]); const d = lenh[lenh.length - 1]; for (let i = 1; i <= 14; i++) { const t = i / 14, m = 1 - t; d.push([m * m * cx + 2 * m * t * a + t * t * x, m * m * cy + 2 * m * t * b + t * t * y]); } cx = x; cy = y; } };
  const giu = {}; ['moveTo', 'lineTo', 'quadraticCurveTo'].forEach(k => { giu[k] = Object.prototype.hasOwnProperty.call(c, k); c[k] = ghi[k]; });
  ['arc', 'bezierCurveTo', 'ellipse', 'rect', 'roundRect'].forEach(k => { c[k] = () => { hong = true; }; });
  try { c.beginPath(); f(); } finally { ['moveTo', 'lineTo', 'quadraticCurveTo', 'arc', 'bezierCurveTo', 'ellipse', 'rect', 'roundRect'].forEach(k => { delete c[k]; }); }
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = VIEN;
  if (hong || !lenh.length) { c.beginPath(); f(); c.lineWidth = w; c.stroke(); return; }
  lenh.forEach(d => { let dai = 0; const L = [0]; for (let i = 1; i < d.length; i++) { dai += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); L.push(dai); }
    for (let i = 1; i < d.length; i++) { const s = dai ? (L[i] + L[i - 1]) / 2 / dai : 0; c.lineWidth = w >= 0.05 ? w * (1.42 - 0.86 * s) : w * (0.5 + 1.0 * Math.sin(Math.PI * Math.min(1, s * 1.15))); c.beginPath(); c.moveTo(d[i - 1][0], d[i - 1][1]); c.lineTo(d[i][0], d[i][1]); c.stroke(); } }); }

function veMat(c, bc) {
  const ex = 0.175, ey = -0.03, by = -0.2, my = 0.2;
  if (bc === 'binhthuong') {
    matSup(c,-ex,ey); matSup(c,ex,ey);
    may(c,-ex,by,0.2,0,0.05); may(c,ex,by,0.2,0,0.05);
    net(c,()=>{c.moveTo(-0.07,my); c.quadraticCurveTo(0,my+0.012,0.07,my);});
  } else if (bc === 'vui') {
    net(c,()=>{c.moveTo(-ex-0.07,ey+0.02); c.quadraticCurveTo(-ex,ey-0.075,-ex+0.07,ey+0.02);},0.034);
    net(c,()=>{c.moveTo(ex-0.07,ey+0.02); c.quadraticCurveTo(ex,ey-0.075,ex+0.07,ey+0.02);},0.034);
    may(c,-ex,by-0.03,0.2,-0.12,0.05); may(c,ex,by-0.03,0.2,0.12,0.05);
    c.beginPath(); c.moveTo(-0.13,my-0.03); c.lineTo(0.13,my-0.03); c.quadraticCurveTo(0,my+0.2,-0.13,my-0.03); c.closePath();
    c.fillStyle = '#7a1f2b'; c.fill(); c.lineWidth=0.026; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke();
    c.save(); c.clip(); c.beginPath(); c.ellipse(0.01,my+0.12,0.07,0.05,0,0,7); c.fillStyle='#e8707a'; c.fill();
    c.fillStyle='#fff'; c.fillRect(-0.13,my-0.03,0.26,0.03); c.restore();
  } else if (bc === 'dacy') {
    matSup(c,-ex,ey,0.012); matSup(c,ex,ey,0.012);
    may(c,-ex,by+0.015,0.2,0.1,0.05); may(c,ex,by-0.055,0.21,-0.28,0.055);
    net(c,()=>{c.moveTo(-0.09,my+0.01); c.quadraticCurveTo(0.03,my+0.06,0.12,my-0.05);},0.032);
    net(c,()=>{c.moveTo(0.11,my-0.085); c.quadraticCurveTo(0.145,my-0.055,0.13,my-0.02);},0.02);
  } else if (bc === 'ngacnhien') {
    matTron(c,-ex,ey-0.01,0.082); matTron(c,ex,ey-0.01,0.082);
    may(c,-ex,by-0.075,0.19,-0.18,0.045); may(c,ex,by-0.075,0.19,0.18,0.045);
    c.beginPath(); c.ellipse(0,my+0.03,0.045,0.06,0,0,7); c.fillStyle='#7a1f2b'; c.fill(); c.lineWidth=0.026; c.strokeStyle=VIEN; c.stroke();
  } else if (bc === 'lolang') {
    matTron(c,-ex,ey,0.068); matTron(c,ex,ey,0.068);
    may(c,-ex,by-0.02,0.19,-0.38,0.045); may(c,ex,by-0.02,0.19,0.38,0.045);
    net(c,()=>{c.moveTo(-0.1,my+0.02); c.quadraticCurveTo(-0.05,my-0.03,0,my+0.02); c.quadraticCurveTo(0.05,my+0.07,0.1,my+0.02);});
    c.beginPath(); c.moveTo(0.37,-0.3); c.quadraticCurveTo(0.44,-0.2,0.37,-0.16); c.quadraticCurveTo(0.3,-0.2,0.37,-0.3);
    c.fillStyle='#8fd3f4'; c.fill(); c.lineWidth=0.016; c.strokeStyle=VIEN; c.stroke();
  } else if (bc === 'tucgian') {
    matSup(c,-ex,ey+0.01); matSup(c,ex,ey+0.01);
    may(c,-ex+0.01,by+0.06,0.23,0.42,0.065); may(c,ex-0.01,by+0.06,0.23,-0.42,0.065);
    c.beginPath(); c.moveTo(-0.12,my+0.07); c.quadraticCurveTo(0,my-0.06,0.12,my+0.07); c.quadraticCurveTo(0,my+0.035,-0.12,my+0.07); c.closePath();
    c.fillStyle='#fff'; c.fill(); c.lineWidth=0.026; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke();
  }
}

function veDau(c, nv, bc) { // tâm đầu ở (0,0), R = 0.5
  if (nv.tocSau) nv.tocSau(c);
  c.beginPath(); c.arc(0.014, 0.03, 0.552, 0, 7); c.fillStyle = VIEN; c.fill();   // viền mảnh trên-trái, dày dưới-phải
  const g = c.createRadialGradient(-0.16,-0.2,0.05, 0,0,0.56);
  if (nv._mat) { g.addColorStop(0,nv._mat[0]); g.addColorStop(1,nv._mat[1]); } // mặt đổi màu khi tức
  else { g.addColorStop(0,'#ffffff'); g.addColorStop(0.62,'#f6f1ee'); g.addColorStop(1,'#cfc3cf'); }
  c.beginPath(); c.arc(0,0,0.5,0,7); c.fillStyle = g; c.fill();
  if (nv.ma) { c.fillStyle='rgba(240,120,120,.28)'; c.beginPath(); c.ellipse(-0.31,0.12,0.075,0.05,0,0,7); c.ellipse(0.31,0.12,0.075,0.05,0,0,7); c.fill(); }
  c.save(); c.scale(1.16,1.16); veMat(c, bc); c.restore(); // mắt mày to hơn cho đậm nét
  if (nv._nham) { // chớp mắt: che mắt bằng màu da rồi vẽ một nét
    [-1,1].forEach(k=>{ c.beginPath(); c.ellipse(k*0.203,-0.03,0.115,0.105,0,0,7); c.fillStyle='#f4efed'; c.fill();
      c.beginPath(); c.moveTo(k*0.203-0.085,-0.02); c.lineTo(k*0.203+0.085,-0.02); c.lineWidth=0.034; c.lineCap='round'; c.strokeStyle=VIEN; c.stroke(); });
  }
  if (nv._noi > 0) { // khẩu hình khi nói: _noi từ 0 tới 1
    c.beginPath(); c.ellipse(0,0.25,0.19,0.13,0,0,7); c.fillStyle='#f1ebe9'; c.fill();
    c.beginPath(); c.ellipse(0,0.245,0.05+0.06*nv._noi,0.02+0.075*nv._noi,0,0,7); c.fillStyle='#7a1f2b'; c.fill(); c.lineWidth=0.026; c.strokeStyle=VIEN; c.stroke();
  }
  if (nv.toc) nv.toc(c, bc);
  if (nv._khoi) { // khói bốc hai bên đầu, _khoi chạy 0..1 lặp lại
    [-1,1].forEach(k=>{ const u=(nv._khoi+(k>0?0.5:0))%1, x=k*(0.5+u*0.16), y=-0.42-u*0.3, r=0.1+u*0.07;
      c.globalAlpha=1-u*0.7; [[0,0,r],[r*0.8,0.03,r*0.75],[-r*0.7,0.05,r*0.7],[0.02,-r*0.6,r*0.7]].forEach(p=>{ c.beginPath(); c.arc(x+p[0],y+p[1],p[2],0,7); c.fillStyle='#fff'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke(); });
      [[0,0,r],[r*0.8,0.03,r*0.75],[-r*0.7,0.05,r*0.7],[0.02,-r*0.6,r*0.7]].forEach(p=>{ c.beginPath(); c.arc(x+p[0],y+p[1],p[2]-0.012,0,7); c.fillStyle='#fff'; c.fill(); }); c.globalAlpha=1; });
  }
}

function duongThan(c, hw, yT, yB) {
  const h = yB - yT;
  c.beginPath(); c.moveTo(-hw*0.62, yT); c.lineTo(hw*0.62, yT);
  c.bezierCurveTo(hw*1.08, yT+h*0.22, hw*1.18, yB, 0, yB);
  c.bezierCurveTo(-hw*1.18, yB, -hw*1.08, yT+h*0.22, -hw*0.62, yT); c.closePath();
}

// Vẽ cả người: (x, chanY) là điểm chạm đất, D là đường kính đầu tính bằng px
function veNguoi(ctx, nv, x, chanY, D, bc) {
  const c = ctx; c.save(); c.translate(x, chanY - 2.68*D); c.scale(D, D); // gốc = tâm đầu
  const hw = nv.rong/2, yT = 0.4, yB = 1.41, yF = 2.68;
  // bóng đổ
  c.save(); c.translate(0.06,yF+0.01); c.scale(1,0.18); c.beginPath(); c.arc(0,0,Math.max(0.42,hw*1.25),0,7); c.fillStyle='rgba(60,40,60,.22)'; c.fill(); c.restore();
  // chân
  const lx = hw*0.36;
  // nv._buoc = pha bước chân (radian): hai chân đưa trước sau lệch pha nhau, bàn chân nhấc lên khi đưa tới
  [-1,1].forEach(s=>{ const ph = nv._buoc === undefined ? null : nv._buoc + (s > 0 ? Math.PI : 0), dx = ph === null ? 0 : Math.sin(ph) * 0.24, nhac = ph === null ? 0 : Math.max(0, Math.cos(ph)) * 0.2;
    net(c,()=>{c.moveTo(s*lx,yB-0.08); c.quadraticCurveTo(s*lx*1.05+dx*0.9+nhac*0.5,(yB+yF)/2-nhac*0.4,s*(lx+0.02)+dx,yF-nhac); c.lineTo(s*(lx+0.02)+dx+0.14,yF-nhac+(nhac>0.02?-0.05:0));},0.055); });
  // tay sau thân
  const vai = [[-hw*0.82,yT+0.3],[hw*0.82,yT+0.3]];
  nv.tay.forEach((t,i)=>{ if (t.sau) net(c,()=>{c.moveTo(vai[i][0],vai[i][1]); c.quadraticCurveTo(t.k[0],t.k[1],t.b[0],t.b[1]);},0.055); });
  // thân
  c.save(); c.translate(0.014,0.03); duongThan(c,hw,yT,yB); c.lineWidth=0.078; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke(); c.restore();
  c.save(); duongThan(c,hw,yT,yB); c.lineWidth=0.03; c.strokeStyle=VIEN; c.stroke(); c.restore();
  duongThan(c,hw,yT,yB);
  const g = c.createLinearGradient(-hw,0,hw*1.1,0); g.addColorStop(0,nv.ao[0]); g.addColorStop(0.55,nv.ao[0]); g.addColorStop(1,nv.ao[1]);
  c.fillStyle = g; c.fill();
  c.save(); duongThan(c,hw,yT,yB); c.clip();
  if (nv.vai) nv.vai(c,hw,yT,yB);
  // viền sáng mép trái + bóng đáy
  c.beginPath(); c.moveTo(-hw*0.86,yT+0.2); c.quadraticCurveTo(-hw*1.0,yB-0.35,-hw*0.55,yB-0.1); c.lineWidth=0.03; c.lineCap='round'; c.strokeStyle='rgba(255,255,255,.45)'; c.stroke();
  const gb = c.createLinearGradient(0,yB-0.4,0,yB); gb.addColorStop(0,'rgba(40,20,50,0)'); gb.addColorStop(1,'rgba(40,20,50,.28)'); c.fillStyle=gb; c.fillRect(-1,yB-0.4,2,0.5);
  c.restore();
  if (nv.do) nv.do(c,hw,yT,yB);
  // tay trước thân
  nv.tay.forEach((t,i)=>{ const v = nv._vung && nv._buoc !== undefined ? Math.sin(nv._buoc + (i ? 0 : Math.PI)) * 0.22 : 0; if (!t.sau) net(c,()=>{c.moveTo(vai[i][0],vai[i][1]); c.quadraticCurveTo(t.k[0]+v*0.5,t.k[1],t.b[0]+v,t.b[1]-Math.abs(v)*0.3);},0.055); });
  if (nv.cam) nv.cam(c,hw);
  veDau(c, nv, bc||'binhthuong');
  c.restore();
}
if (typeof module !== 'undefined') module.exports = {veNguoi, veDau, BIEU_CAM, TEN_BC, VIEN};
