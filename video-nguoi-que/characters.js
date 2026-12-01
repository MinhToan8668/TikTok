// Định nghĩa 5 nhân vật (thiết kế riêng). rong = bề ngang thân theo D.
function soi(c, ds, mau) { ds.forEach(p=>{c.beginPath(); c.moveTo(p[0],p[1]); c.quadraticCurveTo(p[2],p[3],p[4],p[5]); c.lineWidth=0.014; c.lineCap='round'; c.strokeStyle=mau; c.stroke();}); }
function to(c, f, mau) { c.beginPath(); f(); c.closePath(); c.fillStyle=mau; c.fill(); c.lineWidth=0.034; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke(); }

const NHAN_VAT = [
 { ten:'BẢO', nghe:'Học viên mới · 19 tuổi', dang:'thường · 0.8D', rong:0.8, ao:['#99DF00','#5f9a00'],
   toc(c){ to(c,()=>{ c.moveTo(-0.5,-0.08); c.quadraticCurveTo(-0.56,-0.5,-0.2,-0.56); c.lineTo(-0.12,-0.68); c.lineTo(-0.02,-0.57); c.lineTo(0.1,-0.7); c.lineTo(0.19,-0.56); c.lineTo(0.33,-0.63); c.quadraticCurveTo(0.58,-0.42,0.5,-0.08);
       c.quadraticCurveTo(0.4,-0.3,0.2,-0.3); c.lineTo(0.1,-0.22); c.lineTo(0,-0.31); c.lineTo(-0.12,-0.22); c.lineTo(-0.22,-0.31); c.quadraticCurveTo(-0.42,-0.28,-0.5,-0.08); },'#2b2430');
     soi(c,[[-0.3,-0.5,-0.2,-0.42,-0.16,-0.34],[0.02,-0.56,0.04,-0.46,0.02,-0.36],[0.3,-0.52,0.26,-0.44,0.26,-0.36]],'rgba(255,255,255,.28)'); },
   vai(c,hw,yT,yB){ c.fillStyle='rgba(0,0,0,.07)'; for(let y=yT;y<yB;y+=0.045) for(let x=-hw;x<hw;x+=0.045) c.fillRect(x+((y*100|0)%2)*0.02,y,0.014,0.014); },
   do(c,hw,yT,yB){ net(c,()=>{c.moveTo(-0.1,yT+0.16); c.lineTo(-0.1,yT+0.42);},0.022); net(c,()=>{c.moveTo(0.1,yT+0.16); c.lineTo(0.1,yT+0.38);},0.022);
     c.beginPath(); c.moveTo(-0.22,yB-0.42); c.lineTo(0.22,yB-0.42); c.lineTo(0.28,yB-0.17); c.lineTo(-0.28,yB-0.17); c.closePath(); c.fillStyle='rgba(0,0,0,.14)'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke(); },
   tay:[{k:[-0.62,1.15],b:[-0.5,1.42]},{k:[0.75,1.1],b:[0.72,0.72]}],
   cam(c){ c.save(); c.translate(0.72,0.62); c.rotate(0.12); c.beginPath(); c.roundRect(-0.075,-0.13,0.15,0.26,0.03); c.fillStyle='#2b2430'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke(); c.fillStyle='#7ad7ff'; c.fillRect(-0.05,-0.1,0.1,0.18); c.restore(); } },

 { ten:'CHỊ VY', nghe:'Chủ shop online · 30 tuổi', dang:'gầy · 0.6D', rong:0.62, ao:['#ff7a59','#c94a35'], ma:true,
   tocSau(c){ to(c,()=>{ c.arc(0.02,-0.62,0.19,0,7); },'#6b3a2a'); },
   toc(c){ to(c,()=>{ c.moveTo(-0.52,0.12); c.quadraticCurveTo(-0.62,-0.5,-0.05,-0.57); c.quadraticCurveTo(0.6,-0.55,0.52,0.12); c.quadraticCurveTo(0.46,-0.12,0.36,-0.26); c.quadraticCurveTo(0.0,-0.22,-0.22,-0.4); c.quadraticCurveTo(-0.42,-0.2,-0.52,0.12); },'#6b3a2a');
     soi(c,[[-0.2,-0.5,0.1,-0.4,0.34,-0.34],[-0.36,-0.4,-0.44,-0.2,-0.47,-0.02],[0.3,-0.48,0.42,-0.3,0.46,-0.1]],'rgba(255,220,180,.35)'); },
   vai(c,hw,yT,yB){ c.strokeStyle='rgba(255,255,255,.22)'; c.lineWidth=0.016; for(let x=-hw;x<hw;x+=0.075){ c.beginPath(); c.moveTo(x,yT); c.lineTo(x,yB); c.stroke(); } },
   do(c,hw,yT,yB){ c.save(); duongThan(c,hw,yT,yB); c.clip(); c.beginPath(); c.moveTo(-0.17,yT+0.2); c.lineTo(0.17,yT+0.2); c.lineTo(0.4,yB); c.lineTo(-0.4,yB); c.closePath(); c.fillStyle='#fff6e6'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke();
     c.beginPath(); c.roundRect(-0.1,yB-0.42,0.2,0.16,0.02); c.stroke(); c.restore();
     net(c,()=>{c.moveTo(-0.17,yT+0.2); c.lineTo(-0.2,yT+0.02);},0.02); net(c,()=>{c.moveTo(0.17,yT+0.2); c.lineTo(0.2,yT+0.02);},0.02); },
   tay:[{k:[-0.6,1.05],b:[-0.5,1.22]},{k:[0.5,1.2],b:[0.42,1.3],sau:true}],
   cam(c){ c.save(); c.translate(-0.56,1.22); c.rotate(-0.08); c.beginPath(); c.rect(-0.17,-0.13,0.34,0.26); c.fillStyle='#d9a46a'; c.fill(); c.lineWidth=0.024; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke(); c.fillStyle='#f3dcb4'; c.fillRect(-0.03,-0.13,0.06,0.26); c.restore(); } },

 { ten:'THẦY KHOA', nghe:'Người hướng dẫn · 42 tuổi', dang:'thường · 0.85D', rong:0.85, ao:['#3d6bff','#2743b8'],
   toc(c){ to(c,()=>{ c.moveTo(-0.51,-0.02); c.quadraticCurveTo(-0.6,-0.52,-0.1,-0.57); c.quadraticCurveTo(0.56,-0.6,0.51,-0.02); c.quadraticCurveTo(0.47,-0.24,0.38,-0.3); c.quadraticCurveTo(0.0,-0.44,-0.3,-0.3); c.quadraticCurveTo(-0.46,-0.24,-0.51,-0.02); },'#3a3340');
     soi(c,[[-0.28,-0.5,0.0,-0.52,0.3,-0.42],[-0.4,-0.4,-0.1,-0.46,0.2,-0.4]],'rgba(255,255,255,.25)');
     // kính vuông
     c.lineWidth=0.026; c.strokeStyle=VIEN; c.lineJoin='round'; c.fillStyle='rgba(180,220,255,.16)';
     [-1,1].forEach(s=>{ c.beginPath(); c.roundRect(s*0.175-0.115,-0.135,0.23,0.2,0.04); c.fill(); c.stroke(); });
     c.beginPath(); c.moveTo(-0.06,-0.05); c.lineTo(0.06,-0.05); c.stroke(); },
   vai(c,hw,yT,yB){ c.strokeStyle='rgba(255,255,255,.13)'; c.lineWidth=0.012; for(let x=-hw;x<hw;x+=0.06){ c.beginPath(); c.moveTo(x,yT); c.lineTo(x,yB); c.stroke(); } for(let y=yT;y<yB;y+=0.06){ c.beginPath(); c.moveTo(-hw,y); c.lineTo(hw,y); c.stroke(); } },
   do(c,hw,yT,yB){ to(c,()=>{ c.moveTo(-0.16,yT+0.1); c.lineTo(0,yT+0.3); c.lineTo(0.16,yT+0.1); c.lineTo(0.1,yT+0.05); c.lineTo(-0.1,yT+0.05); },'#f4f4fa');
     to(c,()=>{ c.moveTo(-0.045,yT+0.26); c.lineTo(0.045,yT+0.26); c.lineTo(0.07,yT+0.66); c.lineTo(0,yT+0.75); c.lineTo(-0.07,yT+0.66); },'#ffb629');
     c.beginPath(); c.roundRect(0.14,yT+0.4,0.15,0.12,0.02); c.lineWidth=0.018; c.strokeStyle=VIEN; c.stroke(); net(c,()=>{c.moveTo(0.19,yT+0.34); c.lineTo(0.19,yT+0.46);},0.022); },
   tay:[{k:[-0.8,1.0],b:[-0.9,0.62]},{k:[0.66,1.15],b:[0.52,1.4]}],
   cam(c){ net(c,()=>{c.moveTo(-0.9,0.66); c.lineTo(-1.02,0.1);},0.03); c.beginPath(); c.arc(-1.025,0.08,0.035,0,7); c.fillStyle='#ff5a4d'; c.fill(); c.lineWidth=0.016; c.strokeStyle=VIEN; c.stroke(); } },

 { ten:'BÀ SÁU', nghe:'Chủ tiệm tạp hoá · 63 tuổi', dang:'mập · 1.2D', rong:1.2, ao:['#8b5cf6','#5b34b8'], ma:true,
   tocSau(c){ to(c,()=>{ c.arc(0.3,-0.52,0.17,0,7); },'#d9d6e0'); },
   toc(c){ to(c,()=>{ c.moveTo(-0.52,0.02); c.quadraticCurveTo(-0.6,-0.52,0,-0.57); c.quadraticCurveTo(0.6,-0.52,0.52,0.02); c.quadraticCurveTo(0.44,-0.3,0.02,-0.36); c.quadraticCurveTo(-0.44,-0.3,-0.52,0.02); },'#d9d6e0');
     soi(c,[[0.0,-0.55,0.0,-0.46,0.02,-0.37],[-0.3,-0.48,-0.38,-0.34,-0.45,-0.16],[0.3,-0.48,0.38,-0.34,0.45,-0.16]],'rgba(90,80,110,.45)'); },
   vai(c,hw,yT,yB){ c.fillStyle='rgba(255,255,255,.3)'; for(let y=yT+0.03,i=0;y<yB;y+=0.1,i++) for(let x=-hw;x<hw;x+=0.12){ c.beginPath(); c.arc(x+(i%2)*0.06,y,0.016,0,7); c.fill(); } },
   do(c,hw,yT,yB){ // khăn rằn
     c.save(); c.beginPath(); c.moveTo(-0.4,yT+0.04); c.quadraticCurveTo(0,yT+0.36,0.4,yT+0.04); c.lineTo(0.36,yT-0.05); c.lineTo(-0.36,yT-0.05); c.closePath(); c.fillStyle='#f4efe6'; c.fill(); c.clip();
     c.strokeStyle='#3a3340'; c.lineWidth=0.018; for(let x=-0.5;x<0.5;x+=0.07){ c.beginPath(); c.moveTo(x,yT-0.1); c.lineTo(x,yT+0.4); c.stroke(); } for(let y=yT;y<yT+0.4;y+=0.07){ c.beginPath(); c.moveTo(-0.5,y); c.lineTo(0.5,y); c.stroke(); } c.restore();
     net(c,()=>{ c.moveTo(-0.4,yT+0.04); c.quadraticCurveTo(0,yT+0.36,0.4,yT+0.04); },0.024);
     to(c,()=>{ c.moveTo(0.16,yT+0.2); c.lineTo(0.3,yT+0.5); c.lineTo(0.14,yT+0.48); },'#f4efe6'); },
   tay:[{k:[-0.86,1.2],b:[-0.76,1.44]},{k:[0.98,1.05],b:[0.98,0.7]}],
   cam(c){ c.save(); c.translate(0.98,0.7); c.rotate(0.25); to(c,()=>{ c.moveTo(0,0); c.arc(0,0,0.36,-2.3,-0.84); },'#ffd98a');
     c.strokeStyle=VIEN; c.lineWidth=0.012; for(let a=-2.1;a<-0.9;a+=0.24){ c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a)*0.36,Math.sin(a)*0.36); c.stroke(); } c.restore(); } },

 { ten:'ANH TÂM', nghe:'Shipper · 27 tuổi', dang:'thường · 0.8D', rong:0.8, ao:['#20b8a6','#11796d'],
   toc(c,bc){ c.save(); c.translate(0,-0.17); to(c,()=>{ c.moveTo(-0.56,-0.12); c.quadraticCurveTo(-0.62,-0.66,0,-0.68); c.quadraticCurveTo(0.62,-0.66,0.56,-0.12); c.lineTo(0.66,-0.1); c.lineTo(0.66,-0.03); c.lineTo(-0.56,-0.03); },'#ffb629');
     c.beginPath(); c.moveTo(-0.05,-0.675); c.lineTo(-0.05,-0.04); c.lineTo(0.05,-0.04); c.lineTo(0.05,-0.675); c.fillStyle='#fff'; c.fill();
     soi(c,[[-0.42,-0.5,-0.3,-0.6,-0.16,-0.62]],'rgba(255,255,255,.7)'); c.restore();
     net(c,()=>{c.moveTo(-0.5,-0.18); c.quadraticCurveTo(-0.5,0.28,-0.2,0.44);},0.022); net(c,()=>{c.moveTo(0.5,-0.18); c.quadraticCurveTo(0.5,0.28,0.2,0.44);},0.022); },
   vai(c,hw,yT,yB){ c.fillStyle='rgba(255,255,255,.85)'; c.fillRect(-hw*1.3,yT+0.5,hw*2.6,0.07); c.fillStyle='#ffb629'; c.fillRect(-hw*1.3,yT+0.6,hw*2.6,0.035); },
   do(c,hw,yT,yB){ net(c,()=>{c.moveTo(0,yT+0.1); c.lineTo(0,yB-0.02);},0.02); to(c,()=>{ c.moveTo(-0.14,yT+0.08); c.lineTo(0,yT+0.22); c.lineTo(0.14,yT+0.08); c.lineTo(0.2,yT+0.2); c.lineTo(0,yT+0.36); c.lineTo(-0.2,yT+0.2); },'#178f81'); },
   tay:[{k:[-0.62,1.2],b:[-0.44,1.28],sau:false},{k:[0.62,1.2],b:[0.44,1.28],sau:false}],
   cam(c){ c.save(); c.translate(0,1.3); c.beginPath(); c.rect(-0.36,-0.2,0.72,0.42); c.fillStyle='#d9a46a'; c.fill(); c.lineWidth=0.028; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke();
     c.fillStyle='#f3dcb4'; c.fillRect(-0.05,-0.2,0.1,0.42); c.fillStyle='#fff'; c.fillRect(0.12,-0.02,0.18,0.14); c.lineWidth=0.012; c.strokeRect(0.12,-0.02,0.18,0.14); c.restore();
     net(c,()=>{c.moveTo(-0.44,1.28); c.lineTo(-0.36,1.3);},0.055); net(c,()=>{c.moveTo(0.44,1.28); c.lineTo(0.36,1.3);},0.055); } },
];
