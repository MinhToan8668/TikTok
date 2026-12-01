// Trang phục cho video 01 (sân bay thời chiến): biến thể từ dàn nhân vật gốc.
const _goc = ten => NHAN_VAT.find(n => n.ten === ten);
const bienThe = (ten, them) => Object.assign({}, _goc(ten), them);
const OLIU = ['#7c8a48', '#525e2a'];

const TUONG = bienThe('DON', { ao: OLIU,
  toc(c) { _goc('DON').toc(c);
    to(c,()=>{ c.moveTo(-0.57,-0.3); c.quadraticCurveTo(-0.68,-0.74,0,-0.76); c.quadraticCurveTo(0.68,-0.74,0.57,-0.3); c.quadraticCurveTo(0,-0.43,-0.57,-0.3); },'#66753a');
    to(c,()=>{ c.moveTo(-0.55,-0.35); c.quadraticCurveTo(0,-0.48,0.55,-0.35); c.lineTo(0.53,-0.25); c.quadraticCurveTo(0,-0.38,-0.53,-0.25); },'#b3261e');
    to(c,()=>{ c.moveTo(-0.42,-0.27); c.quadraticCurveTo(0,-0.41,0.42,-0.27); c.quadraticCurveTo(0,-0.17,-0.42,-0.27); },'#1d1a22');
    to(c,()=>{ c.arc(0,-0.58,0.06,0,7); },'#f6c531'); },
  do(c,hw,yT,yB) { to(c,()=>{ c.moveTo(-0.2,yT+0.05); c.lineTo(0,yT+0.3); c.lineTo(0.2,yT+0.05); c.lineTo(0.12,yT+0.02); c.lineTo(0,yT+0.17); c.lineTo(-0.12,yT+0.02); },'#525e2a');
    net(c,()=>{ c.moveTo(0,yT+0.3); c.lineTo(0,yB-0.04); },0.018); c.fillStyle='#f6c531'; for(let y=yT+0.42;y<yB-0.2;y+=0.17){ c.beginPath(); c.arc(0.05,y,0.026,0,7); c.fill(); }
    [['#b3261e',0],['#f6c531',1],['#3d6bff',2]].forEach(([m,i])=>{ c.fillStyle=m; c.fillRect(-0.42+i*0.09,yT+0.36,0.08,0.06); to(c,()=>{ c.arc(-0.38+i*0.09,yT+0.48,0.035,0,7); },'#f6c531'); });
    c.fillStyle='#3a2a20'; c.fillRect(-hw,yB-0.3,hw*2,0.07); to(c,()=>{ c.rect(-0.07,yB-0.32,0.14,0.11); },'#f6c531');
    [-1,1].forEach(k=>to(c,()=>{ c.rect(k*hw*0.78-0.11,yT+0.16,0.22,0.07); },'#b3261e')); },
  tay: [{k:[-1.0,0.95],b:[-0.6,1.2]},{k:[0.95,1.15],b:[0.9,0.84]}],
  cam(c) { net(c,()=>{ c.moveTo(0.9,0.9); c.lineTo(1.12,0.38); },0.05); } });

const TOAN = bienThe('MR. COLE', { ao: ['#a87a4e', '#6e4d2e'],
  cam(c) { const b = this._tayB || [-0.9, 0.62]; const dx = -0.16 - (this._tayB ? 0.1 : 0), dy = -0.6; // que chỉ đi theo bàn tay
    net(c,()=>{ c.moveTo(b[0], b[1] + 0.04); c.lineTo(b[0] + dx, b[1] + dy); },0.03); c.beginPath(); c.arc(b[0] + dx, b[1] + dy - 0.02, 0.04, 0, 7); c.fillStyle='#ff5a4d'; c.fill(); c.lineWidth=0.016; c.strokeStyle=VIEN; c.stroke(); } });

const THO1 = _goc('DUKE');
const THO2 = bienThe('LEO', { ao: OLIU,
  do(c,hw,yT,yB) { net(c,()=>{ c.moveTo(0,yT+0.08); c.lineTo(0,yB-0.03); },0.02); c.lineWidth=0.018; c.strokeStyle=VIEN; c.strokeRect(-0.3,yT+0.34,0.2,0.16); c.strokeRect(0.1,yT+0.34,0.2,0.16); },
  cam(c) { c.save(); c.translate(0.72,0.66); c.rotate(-0.9); c.beginPath(); c.moveTo(0.1,-0.05); c.lineTo(1.5,-0.5); c.lineTo(1.5,0.5); c.lineTo(0.1,0.05); c.fillStyle='rgba(255,236,150,.28)'; c.fill();
    to(c,()=>{ c.roundRect(-0.16,-0.06,0.3,0.12,0.03); },'#b9c2cc'); c.restore(); } });
const THO3 = bienThe('SAM', { ao: OLIU,
  toc(c) { c.save(); c.translate(0,-0.17); to(c,()=>{ c.moveTo(-0.6,-0.1); c.quadraticCurveTo(-0.6,-0.66,0,-0.68); c.quadraticCurveTo(0.6,-0.66,0.6,-0.1); c.quadraticCurveTo(0,-0.2,-0.6,-0.1); },'#59682f'); soi(c,[[-0.42,-0.5,-0.3,-0.6,-0.16,-0.62]],'rgba(255,255,255,.5)'); c.restore(); },
  vai() {},
  cam(c) { c.save(); c.translate(0,1.22); to(c,()=>{ c.rect(-0.26,-0.2,0.52,0.4); },'#c79a62'); c.fillStyle='#fff'; c.fillRect(-0.21,-0.14,0.42,0.3); c.fillStyle='#8a8a8a'; for(let i=0;i<4;i++) c.fillRect(-0.16,-0.08+i*0.06,0.32,0.016); to(c,()=>{ c.rect(-0.08,-0.24,0.16,0.07); },'#b9c2cc'); c.restore();
    net(c,()=>{ c.moveTo(-0.44,1.28); c.lineTo(-0.26,1.26); },0.055); net(c,()=>{ c.moveTo(0.44,1.28); c.lineTo(0.26,1.26); },0.055); } });
const THU_KY = _goc('MS. HANNAH');
const SI_QUAN = bienThe('GRANDPA BILL', { ao: OLIU });

const _phi = ten => bienThe(ten, { ao: ['#8a5a3c', '#5e3a24'],
  do(c,hw,yT,yB) { to(c,()=>{ c.moveTo(-0.22,yT+0.04); c.lineTo(0,yT+0.34); c.lineTo(0.22,yT+0.04); c.lineTo(0.12,yT); c.lineTo(0,yT+0.16); c.lineTo(-0.12,yT); },'#e9dcc0'); net(c,()=>{ c.moveTo(0,yT+0.34); c.lineTo(0,yB-0.03); },0.02); },
  toc(c) { to(c,()=>{ c.moveTo(-0.54,0.16); c.quadraticCurveTo(-0.62,-0.56,0,-0.6); c.quadraticCurveTo(0.62,-0.56,0.54,0.16); c.quadraticCurveTo(0.46,-0.2,0.3,-0.3); c.quadraticCurveTo(0,-0.4,-0.3,-0.3); c.quadraticCurveTo(-0.46,-0.2,-0.54,0.16); },'#7a4a2c');
    [-1,1].forEach(k=>{ to(c,()=>{ c.ellipse(k*0.2,-0.42,0.15,0.1,0,0,7); },'#9fd6ee'); }); net(c,()=>{ c.moveTo(-0.05,-0.42); c.lineTo(0.05,-0.42); },0.03); },
  tay: [{k:[-0.6,1.15],b:[-0.5,1.42]},{k:[0.62,1.15],b:[0.5,1.42]}], cam: null, tocSau: null, ma: false });
const PHI1 = _phi('LILY'), PHI2 = _phi('MIA');
const THO4 = bienThe('RUBY', { ao: OLIU, do(c,hw,yT,yB) { net(c,()=>{ c.moveTo(0,yT+0.08); c.lineTo(0,yB-0.03); },0.02); }, cam(c) { c.save(); c.translate(-0.56,1.22); c.rotate(-0.3); to(c,()=>{ c.roundRect(-0.07,-0.3,0.14,0.44,0.03); },'#b9c2cc'); to(c,()=>{ c.rect(-0.12,-0.4,0.24,0.12); },'#b9c2cc'); c.restore(); } });
