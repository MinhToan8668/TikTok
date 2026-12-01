// Định nghĩa 5 nhân vật (thiết kế riêng). rong = bề ngang thân theo D.
function soi(c, ds, mau) { ds.forEach(p=>{c.beginPath(); c.moveTo(p[0],p[1]); c.quadraticCurveTo(p[2],p[3],p[4],p[5]); c.lineWidth=0.014; c.lineCap='round'; c.strokeStyle=mau; c.stroke();}); }
function to(c, f, mau) { c.lineJoin='round'; c.save(); c.translate(0.012,0.022); c.beginPath(); f(); c.closePath(); c.fillStyle=VIEN; c.fill(); c.lineWidth=0.03; c.strokeStyle=VIEN; c.stroke(); c.restore();
  c.beginPath(); f(); c.closePath(); c.fillStyle=mau; c.fill(); c.lineWidth=0.018; c.strokeStyle=VIEN; c.stroke(); }

const NHAN_VAT = [
 { ten:'LEO', nghe:'New student · 19', dang:'thường · 0.8D', rong:0.8, ao:['#99DF00','#5f9a00'],
   toc(c){ to(c,()=>{ c.moveTo(-0.5,-0.08); c.quadraticCurveTo(-0.56,-0.5,-0.2,-0.56); c.lineTo(-0.12,-0.68); c.lineTo(-0.02,-0.57); c.lineTo(0.1,-0.7); c.lineTo(0.19,-0.56); c.lineTo(0.33,-0.63); c.quadraticCurveTo(0.58,-0.42,0.5,-0.08);
       c.quadraticCurveTo(0.4,-0.3,0.2,-0.3); c.lineTo(0.1,-0.22); c.lineTo(0,-0.31); c.lineTo(-0.12,-0.22); c.lineTo(-0.22,-0.31); c.quadraticCurveTo(-0.42,-0.28,-0.5,-0.08); },'#2b2430');
     soi(c,[[-0.3,-0.5,-0.2,-0.42,-0.16,-0.34],[0.02,-0.56,0.04,-0.46,0.02,-0.36],[0.3,-0.52,0.26,-0.44,0.26,-0.36]],'rgba(255,255,255,.28)'); },
   vai(c,hw,yT,yB){ c.fillStyle='rgba(0,0,0,.07)'; for(let y=yT;y<yB;y+=0.045) for(let x=-hw;x<hw;x+=0.045) c.fillRect(x+((y*100|0)%2)*0.02,y,0.014,0.014); },
   do(c,hw,yT,yB){ net(c,()=>{c.moveTo(-0.1,yT+0.16); c.lineTo(-0.1,yT+0.42);},0.022); net(c,()=>{c.moveTo(0.1,yT+0.16); c.lineTo(0.1,yT+0.38);},0.022);
     c.beginPath(); c.moveTo(-0.22,yB-0.42); c.lineTo(0.22,yB-0.42); c.lineTo(0.28,yB-0.17); c.lineTo(-0.28,yB-0.17); c.closePath(); c.fillStyle='rgba(0,0,0,.14)'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke(); },
   tay:[{k:[-0.62,1.15],b:[-0.5,1.42]},{k:[0.75,1.1],b:[0.72,0.72]}],
   cam(c){ c.save(); c.translate(0.72,0.62); c.rotate(0.12); c.beginPath(); c.roundRect(-0.075,-0.13,0.15,0.26,0.03); c.fillStyle='#2b2430'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke(); c.fillStyle='#7ad7ff'; c.fillRect(-0.05,-0.1,0.1,0.18); c.restore(); } },

 { ten:'RUBY', nghe:'Milk tea shop owner · 30', dang:'gầy · 0.6D', rong:0.62, ao:['#ff7a59','#c94a35'], ma:true,
   tocSau(c){ to(c,()=>{ c.arc(0.02,-0.62,0.19,0,7); },'#6b3a2a'); },
   toc(c){ to(c,()=>{ c.moveTo(-0.52,0.12); c.quadraticCurveTo(-0.62,-0.5,-0.05,-0.57); c.quadraticCurveTo(0.6,-0.55,0.52,0.12); c.quadraticCurveTo(0.46,-0.12,0.36,-0.26); c.quadraticCurveTo(0.0,-0.22,-0.22,-0.4); c.quadraticCurveTo(-0.42,-0.2,-0.52,0.12); },'#6b3a2a');
     soi(c,[[-0.2,-0.5,0.1,-0.4,0.34,-0.34],[-0.36,-0.4,-0.44,-0.2,-0.47,-0.02],[0.3,-0.48,0.42,-0.3,0.46,-0.1]],'rgba(255,220,180,.35)'); },
   vai(c,hw,yT,yB){ c.strokeStyle='rgba(255,255,255,.22)'; c.lineWidth=0.016; for(let x=-hw;x<hw;x+=0.075){ c.beginPath(); c.moveTo(x,yT); c.lineTo(x,yB); c.stroke(); } },
   do(c,hw,yT,yB){ c.save(); duongThan(c,hw,yT,yB); c.clip(); c.beginPath(); c.moveTo(-0.17,yT+0.2); c.lineTo(0.17,yT+0.2); c.lineTo(0.4,yB); c.lineTo(-0.4,yB); c.closePath(); c.fillStyle='#fff6e6'; c.fill(); c.lineWidth=0.02; c.strokeStyle=VIEN; c.stroke();
     c.beginPath(); c.roundRect(-0.1,yB-0.42,0.2,0.16,0.02); c.stroke(); c.restore();
     net(c,()=>{c.moveTo(-0.17,yT+0.2); c.lineTo(-0.2,yT+0.02);},0.02); net(c,()=>{c.moveTo(0.17,yT+0.2); c.lineTo(0.2,yT+0.02);},0.02); },
   tay:[{k:[-0.6,1.05],b:[-0.5,1.22]},{k:[0.5,1.2],b:[0.42,1.3],sau:true}],
   cam(c){ c.save(); c.translate(-0.56,1.22); c.rotate(-0.08); c.beginPath(); c.rect(-0.17,-0.13,0.34,0.26); c.fillStyle='#d9a46a'; c.fill(); c.lineWidth=0.024; c.lineJoin='round'; c.strokeStyle=VIEN; c.stroke(); c.fillStyle='#f3dcb4'; c.fillRect(-0.03,-0.13,0.06,0.26); c.restore(); } },

 { ten:'MR. COLE', nghe:'Mentor · 42', dang:'thường · 0.85D', rong:0.85, ao:['#3d6bff','#2743b8'],
   toc(c){ to(c,()=>{ c.moveTo(-0.51,-0.02); c.quadraticCurveTo(-0.6,-0.52,-0.1,-0.57); c.quadraticCurveTo(0.56,-0.6,0.51,-0.02); c.quadraticCurveTo(0.47,-0.24,0.38,-0.3); c.quadraticCurveTo(0.0,-0.44,-0.3,-0.3); c.quadraticCurveTo(-0.46,-0.24,-0.51,-0.02); },'#3a3340');
     soi(c,[[-0.28,-0.5,0.0,-0.52,0.3,-0.42],[-0.4,-0.4,-0.1,-0.46,0.2,-0.4]],'rgba(255,255,255,.25)');
     // kính vuông
     c.lineWidth=0.026; c.strokeStyle=VIEN; c.lineJoin='round'; c.fillStyle='rgba(180,220,255,.16)';
     [-1,1].forEach(s=>{ c.beginPath(); c.roundRect(s*0.203-0.125,-0.16,0.25,0.23,0.04); c.fill(); c.stroke(); });
     c.beginPath(); c.moveTo(-0.078,-0.06); c.lineTo(0.078,-0.06); c.stroke(); },
   vai(c,hw,yT,yB){ c.strokeStyle='rgba(255,255,255,.13)'; c.lineWidth=0.012; for(let x=-hw;x<hw;x+=0.06){ c.beginPath(); c.moveTo(x,yT); c.lineTo(x,yB); c.stroke(); } for(let y=yT;y<yB;y+=0.06){ c.beginPath(); c.moveTo(-hw,y); c.lineTo(hw,y); c.stroke(); } },
   do(c,hw,yT,yB){ to(c,()=>{ c.moveTo(-0.16,yT+0.1); c.lineTo(0,yT+0.3); c.lineTo(0.16,yT+0.1); c.lineTo(0.1,yT+0.05); c.lineTo(-0.1,yT+0.05); },'#f4f4fa');
     to(c,()=>{ c.moveTo(-0.045,yT+0.26); c.lineTo(0.045,yT+0.26); c.lineTo(0.07,yT+0.66); c.lineTo(0,yT+0.75); c.lineTo(-0.07,yT+0.66); },'#ffb629');
     c.beginPath(); c.roundRect(0.14,yT+0.4,0.15,0.12,0.02); c.lineWidth=0.018; c.strokeStyle=VIEN; c.stroke(); net(c,()=>{c.moveTo(0.19,yT+0.34); c.lineTo(0.19,yT+0.46);},0.022); },
   tay:[{k:[-0.8,1.0],b:[-0.9,0.62]},{k:[0.66,1.15],b:[0.52,1.4]}],
   cam(c){ net(c,()=>{c.moveTo(-0.9,0.66); c.lineTo(-1.02,0.1);},0.03); c.beginPath(); c.arc(-1.025,0.08,0.035,0,7); c.fillStyle='#ff5a4d'; c.fill(); c.lineWidth=0.016; c.strokeStyle=VIEN; c.stroke(); } },

 { ten:'GRANNY MAE', nghe:'Corner store owner · 63', dang:'mập · 1.2D', rong:1.2, ao:['#8b5cf6','#5b34b8'], ma:true,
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

 { ten:'SAM', nghe:'Delivery rider · 27', dang:'thường · 0.8D', rong:0.8, ao:['#20b8a6','#11796d'],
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

 { ten:'NINA', nghe:'Third grader · 8', dang:'nhỏ · 0.6D', rong:0.6, tyLe:0.74, ao:['#ffd23f','#d9a400'], ma:true,
   tocSau(c){ [-1,1].forEach(s=>{ to(c,()=>{ c.arc(s*0.62,-0.06,0.17,0,7); },'#2b2430'); to(c,()=>{ c.arc(s*0.5,-0.2,0.06,0,7); },'#ff5a4d'); }); },
   toc(c){ to(c,()=>{ c.moveTo(-0.51,0); c.quadraticCurveTo(-0.6,-0.55,0,-0.57); c.quadraticCurveTo(0.6,-0.55,0.51,0); c.quadraticCurveTo(0.4,-0.3,0,-0.3); c.quadraticCurveTo(-0.4,-0.3,-0.51,0); },'#2b2430');
     soi(c,[[-0.2,-0.52,0,-0.46,0.24,-0.44]],'rgba(255,255,255,.28)'); },
   do(c,hw,yT){ to(c,()=>{ c.moveTo(-0.2,yT+0.06); c.quadraticCurveTo(-0.1,yT+0.27,0,yT+0.1); c.quadraticCurveTo(0.1,yT+0.27,0.2,yT+0.06); },'#fff'); },
   tay:[{k:[-0.5,1.1],b:[-0.42,1.38]},{k:[0.62,1.0],b:[0.62,0.7]}],
   cam(c){ net(c,()=>{c.moveTo(0.62,0.72); c.lineTo(0.68,0.4);},0.03); to(c,()=>{ c.arc(0.69,0.3,0.13,0,7); },'#ff8fc0'); net(c,()=>{ c.arc(0.69,0.3,0.06,0,4.5); },0.02); } },

 { ten:'DON', nghe:'Café owner · 48', dang:'mập · 1.15D', rong:1.15, ao:['#e2483d','#a52a22'],
   toc(c){ [-1,1].forEach(s=>to(c,()=>{ c.moveTo(s*0.5,-0.06); c.quadraticCurveTo(s*0.62,-0.3,s*0.42,-0.4); c.quadraticCurveTo(s*0.44,-0.2,s*0.5,-0.06); },'#3a3340'));
     soi(c,[[-0.26,-0.36,-0.1,-0.44,0.06,-0.44]],'rgba(255,255,255,.9)');
     to(c,()=>{ c.moveTo(-0.2,0.13); c.quadraticCurveTo(0,0.02,0.2,0.13); c.quadraticCurveTo(0,0.2,-0.2,0.13); },'#3a3340'); },
   do(c,hw,yT){ to(c,()=>{ c.moveTo(-0.2,yT+0.06); c.lineTo(0,yT+0.3); c.lineTo(0.2,yT+0.06); c.lineTo(0.1,yT+0.02); c.lineTo(0,yT+0.16); c.lineTo(-0.1,yT+0.02); },'#ff8f86');
     c.beginPath(); c.moveTo(-0.24,yT+0.12); c.quadraticCurveTo(0,yT+0.62,0.24,yT+0.12); c.lineWidth=0.034; c.strokeStyle='#f6c531'; c.stroke(); to(c,()=>{ c.arc(0,yT+0.38,0.05,0,7); },'#f6c531'); },
   tay:[{k:[-1.0,0.95],b:[-0.6,1.2]},{k:[0.95,1.15],b:[0.9,0.84]}],
   cam(c){ to(c,()=>{ c.moveTo(0.8,0.62); c.lineTo(1.0,0.62); c.lineTo(0.97,0.88); c.lineTo(0.83,0.88); },'#6b3a2a'); net(c,()=>{c.moveTo(0.92,0.62); c.lineTo(0.98,0.44);},0.024); } },

 { ten:'MS. HANNAH', nghe:'Accountant · 35', dang:'gầy · 0.7D', rong:0.7, ao:['#34406b','#1f2747'],
   tocSau(c){ to(c,()=>{ c.moveTo(-0.54,-0.1); c.lineTo(-0.57,0.6); c.quadraticCurveTo(0,0.72,0.57,0.6); c.lineTo(0.54,-0.1); },'#1d1a22'); },
   toc(c){ to(c,()=>{ c.moveTo(-0.52,0.1); c.quadraticCurveTo(-0.6,-0.52,0,-0.57); c.quadraticCurveTo(0.6,-0.52,0.52,0.1); c.quadraticCurveTo(0.44,-0.25,0,-0.42); c.quadraticCurveTo(-0.44,-0.25,-0.52,0.1); },'#1d1a22');
     net(c,()=>{c.moveTo(0,-0.56); c.lineTo(0,-0.42);},0.018);
     c.lineWidth=0.026; c.strokeStyle=VIEN; c.fillStyle='rgba(180,220,255,.16)'; [-1,1].forEach(s=>{ c.beginPath(); c.arc(s*0.203,-0.04,0.13,0,7); c.fill(); c.stroke(); }); c.beginPath(); c.moveTo(-0.073,-0.05); c.lineTo(0.073,-0.05); c.stroke(); },
   do(c,hw,yT){ to(c,()=>{ c.roundRect(-0.2,yT-0.03,0.4,0.15,0.05); },'#4a5a94'); },
   tay:[{k:[-0.6,1.1],b:[-0.2,1.12]},{k:[0.6,1.1],b:[0.2,1.02]}],
   cam(c){ to(c,()=>{ c.roundRect(-0.15,0.84,0.3,0.4,0.03); },'#2b2430'); c.fillStyle='#b9f5c4'; c.fillRect(-0.11,0.88,0.22,0.09); c.fillStyle='#fff'; for(let i=0;i<9;i++) c.fillRect(-0.1+(i%3)*0.075,1.0+Math.floor(i/3)*0.07,0.05,0.045); } },

 { ten:'LILY', nghe:'TikToker · 22', dang:'gầy · 0.66D', rong:0.66, ao:['#ff5fa2','#c93a7c'], ma:true,
   tocSau(c){ [-1,1].forEach(s=>to(c,()=>{ c.arc(s*0.38,-0.54,0.18,0,7); },'#f9a8d0')); },
   toc(c){ to(c,()=>{ c.moveTo(-0.52,0.05); c.quadraticCurveTo(-0.6,-0.54,0,-0.57); c.quadraticCurveTo(0.6,-0.54,0.52,0.05); c.quadraticCurveTo(0.42,-0.3,0.1,-0.32); c.lineTo(0.02,-0.24); c.lineTo(-0.08,-0.32); c.quadraticCurveTo(-0.42,-0.3,-0.52,0.05); },'#f9a8d0');
     soi(c,[[-0.3,-0.48,-0.1,-0.5,0.1,-0.42],[0.2,-0.5,0.36,-0.4,0.44,-0.2]],'rgba(255,255,255,.6)');
     c.fillStyle='#ffd23f'; c.beginPath(); for(let i=0;i<10;i++){ const r=i%2?0.025:0.06, a=i*Math.PI/5-1.57; c.lineTo(0.36+Math.cos(a)*r,0.14+Math.sin(a)*r); } c.fill(); },
   do(c,hw,yT){ c.fillStyle='#fff'; c.beginPath(); c.moveTo(0,yT+0.56); c.bezierCurveTo(-0.24,yT+0.36,-0.1,yT+0.24,0,yT+0.36); c.bezierCurveTo(0.1,yT+0.24,0.24,yT+0.36,0,yT+0.56); c.fill(); },
   tay:[{k:[-0.75,1.0],b:[-0.82,0.6]},{k:[0.8,0.9],b:[0.95,0.42]}],
   cam(c){ net(c,()=>{c.moveTo(0.95,0.44); c.lineTo(1.08,-0.2);},0.03); c.save(); c.translate(1.1,-0.32); c.rotate(0.2); to(c,()=>{ c.roundRect(-0.09,-0.15,0.18,0.3,0.03); },'#2b2430'); c.fillStyle='#7ad7ff'; c.fillRect(-0.06,-0.11,0.12,0.2); c.restore();
     net(c,()=>{c.moveTo(-0.82,0.6); c.lineTo(-0.9,0.46); c.moveTo(-0.82,0.6); c.lineTo(-0.78,0.44);},0.04); } },

 { ten:'GRANDPA BILL', nghe:'Retired · 70', dang:'gầy · 0.58D', rong:0.58, ao:['#8a5a3c','#5e3a24'],
   toc(c){ [-1,1].forEach(s=>to(c,()=>{ c.moveTo(s*0.5,0.02); c.quadraticCurveTo(s*0.62,-0.16,s*0.5,-0.3); c.quadraticCurveTo(s*0.46,-0.12,s*0.5,0.02); },'#e6e3ea'));
     to(c,()=>{ c.moveTo(-0.55,-0.26); c.quadraticCurveTo(-0.62,-0.7,0.05,-0.67); c.quadraticCurveTo(0.74,-0.62,0.55,-0.26); c.quadraticCurveTo(0,-0.4,-0.55,-0.26); },'#3d5a45'); to(c,()=>{ c.arc(0.05,-0.68,0.04,0,7); },'#3d5a45');
     to(c,()=>{ c.moveTo(-0.09,0.36); c.lineTo(0,0.62); c.lineTo(0.09,0.36); },'#e6e3ea'); },
   do(c,hw,yT,yB){ net(c,()=>{c.moveTo(0,yT+0.12); c.lineTo(0,yB-0.03);},0.018); c.fillStyle='#f4efe6'; for(let y=yT+0.25;y<yB-0.1;y+=0.2){ c.beginPath(); c.arc(0.05,y,0.024,0,7); c.fill(); } },
   tay:[{k:[-0.5,1.2],b:[-0.18,1.36],sau:true},{k:[0.6,1.15],b:[0.64,1.46]}],
   cam(c){ net(c,()=>{ c.moveTo(0.5,1.46); c.quadraticCurveTo(0.56,1.34,0.66,1.44); c.lineTo(0.7,2.68); },0.05); } },

 { ten:'DUKE', nghe:'Mechanic · 45', dang:'đậm · 1.0D', rong:1.0, ao:['#f08a24','#b85f0e'],
   toc(c){ to(c,()=>{ c.moveTo(-0.53,-0.2); c.quadraticCurveTo(-0.58,-0.66,0,-0.66); c.quadraticCurveTo(0.58,-0.66,0.53,-0.2); c.quadraticCurveTo(0,-0.36,-0.53,-0.2); },'#d6402f');
     to(c,()=>{ c.roundRect(-0.14,-0.42,0.28,0.1,0.03); },'#fff');
     c.fillStyle='rgba(39,25,39,.55)'; for(let a=0.35;a<2.8;a+=0.16) for(let r=0.36;r<0.46;r+=0.05){ c.beginPath(); c.arc(Math.cos(a)*r,Math.sin(a)*r+0.02,0.011,0,7); c.fill(); } },
   vai(c,hw,yT,yB){ c.fillStyle='#4a6fa5'; c.fillRect(-hw*1.3,yT+0.5,hw*2.6,1); c.fillRect(-0.3,yT+0.24,0.6,0.3); c.fillRect(-0.34,yT,0.1,0.3); c.fillRect(0.24,yT,0.1,0.3);
     c.strokeStyle=VIEN; c.lineWidth=0.018; c.strokeRect(-0.13,yT+0.34,0.26,0.16); c.fillStyle='#f6c531'; [-1,1].forEach(s=>{ c.beginPath(); c.arc(s*0.26,yT+0.3,0.03,0,7); c.fill(); }); },
   tay:[{k:[-0.85,1.2],b:[-0.72,1.46]},{k:[0.95,1.0],b:[0.95,0.62]}],
   cam(c){ c.save(); c.translate(0.95,0.56); c.rotate(0.3); net(c,()=>{c.moveTo(0,0.12); c.lineTo(0,-0.26);},0.07); c.strokeStyle='#b9c2cc'; c.lineWidth=0.04; c.beginPath(); c.moveTo(0,0.12); c.lineTo(0,-0.26); c.stroke();
     to(c,()=>{ c.arc(0,-0.36,0.12,-1.0,4.14); c.lineTo(-0.04,-0.33); c.lineTo(0.04,-0.33); },'#b9c2cc'); c.restore(); } },

 { ten:'MIA', nghe:'Freelance designer · 25', dang:'gầy · 0.64D', rong:0.64, ao:['#3a3340','#221d27'],
   toc(c){ to(c,()=>{ c.moveTo(-0.52,0.2); c.quadraticCurveTo(-0.62,-0.55,0,-0.58); c.quadraticCurveTo(0.62,-0.55,0.52,0.2); c.quadraticCurveTo(0.47,-0.15,0.3,-0.32); c.quadraticCurveTo(0.12,-0.2,-0.02,0.08); c.quadraticCurveTo(-0.25,0.16,-0.52,0.2); },'#1d1a22');
     soi(c,[[-0.1,-0.5,-0.3,-0.3,-0.36,0.06],[0.0,-0.5,-0.16,-0.3,-0.2,0.04]],'#20b8a6'); },
   do(c,hw,yT){ c.beginPath(); c.moveTo(-0.3,yT+0.14); c.quadraticCurveTo(0,yT+0.36,0.3,yT+0.14); c.lineWidth=0.07; c.strokeStyle=VIEN; c.stroke(); c.lineWidth=0.04; c.strokeStyle='#20b8a6'; c.stroke();
     [-1,1].forEach(s=>to(c,()=>{ c.ellipse(s*0.32,yT+0.14,0.08,0.11,0,0,7); },'#20b8a6')); },
   tay:[{k:[-0.5,1.2],b:[-0.4,1.4],sau:true},{k:[0.56,1.15],b:[0.42,1.04]}],
   cam(c){ to(c,()=>{ c.moveTo(0.3,0.86); c.lineTo(0.52,0.86); c.lineTo(0.49,1.16); c.lineTo(0.33,1.16); },'#f4efe6'); to(c,()=>{ c.roundRect(0.28,0.8,0.26,0.07,0.02); },'#6b3a2a'); } },
];

// Tính cách: mac = biểu cảm mặc định khi đứng yên, cau = câu cửa miệng (tiếng Anh, kênh hướng tới khán giả nước ngoài)
const TINH = {
 'LEO':['Eager, gullible, tries everything','“This one’s going viral!”','vui'],
 'RUBY':['Resourceful, counts every cent','“What’s the margin first?”','dacy'],
 'MR. COLE':['Calm, loves to explain, flips the question','“Try thinking backwards.”','binhthuong'],
 'GRANNY MAE':['Nosy, skeptical, soft on kids','“Thirty years, never seen that.”','binhthuong'],
 'SAM':['Rushed, honest, knows all the gossip','“Hurry, twelve more orders!”','lolang'],
 'NINA':['Curious, never stops asking why','“But why, though?”','ngacnhien'],
 'DON':['Stingy, proud, hates being outsmarted','“Waste of money! Forget it!”','tucgian'],
 'MS. HANNAH':['Meticulous, cold, trusts only numbers','“Where’s the data?”','binhthuong'],
 'LILY':['Loud, trend-chasing, films everything','“Hey guuuys!”','vui'],
 'GRANDPA BILL':['Old-school, grumpy, hard to convince','“Back in my day…”','tucgian'],
 'DUKE':['Easygoing, loves a bet, talks loud','“Bet you a coffee?”','dacy'],
 'MIA':['Quiet, observant, always right','“…wait, we got played.”','binhthuong'],
};
NHAN_VAT.forEach(nv=>{ const t=TINH[nv.ten]; nv.tinh=t[0]; nv.cau=t[1]; nv.mac=t[2]; });
