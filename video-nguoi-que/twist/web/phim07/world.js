// Thế giới phim 07 "The slowest elevators in the city": sảnh toà nhà có hai thang máy, cửa hàng kim khí (x = SX).
// Tường sau ở z = ZW. Thang trái (cũ, bằng đồng) tâm x = EL, thang phải (của kỹ sư) tâm x = ER. Bốn gương ở MX.
export const ZW = -5, EL = -1.2, ER = 2.4, MX = [-6.6, -5.35, -4.1, -2.85], SX = 60, BX = -80;

export function build(E) {
  const { THREE, world, add, box, tbox, toon, P, T, grad } = E;
  const INK = '#241726';
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const flat = (c) => toon({ color: c });
  const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
  const texMat = (c, rx = 1, ry = 1, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c, rx, ry), ...o });
  const plane = (w, h, mat, x, y, z, parent = world, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; parent.add(m); return m; };
  const label = (txt, w, h, bg, fg, font = 'Georgia, serif') => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = h * 0.6; g.font = `900 ${fs}px ${font}`; while (g.measureText(txt).width > w * 0.86 && fs > 10) { fs -= 2; g.font = `900 ${fs}px ${font}`; } g.fillText(txt, w / 2, h / 2 + 2); });

  // ---------- chất liệu ----------
  const tiles = cv(512, 512, (g, w) => { const r = P.rng(4);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const dk = (i + j) % 2, x = i * 256, y = j * 256; const gr = g.createLinearGradient(x, y, x + 256, y + 256); gr.addColorStop(0, dk ? '#8a6a52' : '#f2e8d6'); gr.addColorStop(1, dk ? '#6e5240' : '#dccdb4'); g.fillStyle = gr; g.fillRect(x, y, 256, 256);
      g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); for (let k = 0; k < 9; k++) { g.strokeStyle = dk ? `rgba(220,190,160,${0.10 + r() * 0.2})` : `rgba(140,110,90,${0.10 + r() * 0.22})`; g.lineWidth = 1 + r() * 4; g.beginPath(); let px = x + r() * 256, py = y; g.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (r() - 0.5) * 90; py += 50; g.lineTo(px, py); } g.stroke(); } g.restore();
      g.strokeStyle = '#c9a04a'; g.lineWidth = 5; g.strokeRect(x + 2.5, y + 2.5, 251, 251); g.strokeStyle = '#3a2a22'; g.lineWidth = 2; g.strokeRect(x, y, 256, 256); } });
  const wallC = cv(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0ebde'); gr.addColorStop(1, '#e2dac8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d7cdb6'; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 32; g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x + 14, y, x, y + 20); g.quadraticCurveTo(x - 14, y, x, y - 20); g.fill(); g.beginPath(); g.arc(x, y - 26, 3, 0, 7); g.fill(); }
    g.strokeStyle = '#cfc5ae'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } });
  const wood = cv(256, 256, (g, w, h) => { const r = P.rng(9), gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#7a4a28'); gr.addColorStop(0.5, '#8a5630'); gr.addColorStop(1, '#6a3e22'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(50,26,12,${0.1 + r() * 0.25})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * w; g.moveTo(x, 0); g.bezierCurveTo(x + r() * 16 - 8, h * 0.3, x + r() * 16 - 8, h * 0.7, x + r() * 10 - 5, h); g.stroke(); }
    g.strokeStyle = '#3e2414'; g.lineWidth = 7; g.strokeRect(22, 30, w - 44, h - 60); g.strokeStyle = '#a8703e'; g.lineWidth = 3; g.strokeRect(30, 38, w - 60, h - 76); g.strokeStyle = '#3e2414'; g.lineWidth = 3; g.strokeRect(40, 48, w - 80, h - 96); });
  const doorTex = (base, hi) => cv(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, hi); gr.addColorStop(0.25, base); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(0.62, base); gr.addColorStop(1, hi); g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = 0.45; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    g.strokeStyle = hi; g.lineWidth = 8; g.strokeRect(22, 26, w - 44, h - 52); g.lineWidth = 4; g.strokeRect(36, 40, w - 72, h - 80);
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(w / 2, 90 + k * 26); g.lineTo(w / 2 - 70 + k * 12, 190 + k * 26); g.moveTo(w / 2, 90 + k * 26); g.lineTo(w / 2 + 70 - k * 12, 190 + k * 26); g.stroke(); }
    g.beginPath(); g.arc(w / 2, 340, 46, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2, 340, 30, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(60 + k * 27, 420); g.lineTo(60 + k * 27, 470); g.stroke(); } });
  const M = { floor: texMat(tiles, 0.5, 0.5), wall: texMat(wallC, 1, 1), wood: texMat(wood, 1, 1), dark: flat('#3a2a22'), brass: flat('#c9a04a'), steel: flat('#c4ccd4'), ceil: flat('#f1e9d8'),
    doorL: texMat(doorTex('#b08a3a', '#7a5a1a')), doorR: texMat(doorTex('#c8d2dc', '#7f8fa0')), cab: flat('#f3e3bc'), pot: flat('#b5653a'), leaf: flat('#3e9a56'), leaf2: flat('#58b06a'), rope: flat('#93222b'), crate: flat('#c79a5a'), yellow: flat('#f2c531'), white: flat('#f7f3e8') };

  // ---------- sảnh ----------
  const X0 = -8, X1 = 6, H = 6, Z1 = 9;
  add(tbox(X1 - X0, 0.2, Z1 - ZW + 2, 2), M.floor, (X0 + X1) / 2, -0.1, (ZW + Z1) / 2 - 1, world, { cast: false });
  const ceil = plane(X1 - X0, Z1 - ZW, M.ceil, (X0 + X1) / 2, H, (ZW + Z1) / 2); ceil.rotation.x = Math.PI / 2;
  const DW = 1.8, DH = 2.5; // bề ngang, chiều cao cửa thang
  const seg = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; add(tbox(w, h, 0.3, 2), M.wall, (x0 + x1) / 2, (y0 + y1) / 2, ZW - 0.15, world, { cast: false }); };
  seg(X0, EL - DW / 2, 0, H); seg(EL + DW / 2, ER - DW / 2, 0, H); seg(ER + DW / 2, X1, 0, H); seg(EL - DW / 2, EL + DW / 2, DH, H); seg(ER - DW / 2, ER + DW / 2, DH, H);
  for (const [x0, x1] of [[X0, EL - DW / 2 - 0.2], [EL + DW / 2 + 0.2, ER - DW / 2 - 0.2], [ER + DW / 2 + 0.2, X1]]) add(tbox(x1 - x0, 1.0, 0.08, 1), M.wood, (x0 + x1) / 2, 0.5, ZW + 0.04, world, { cast: false });
  for (const sx of [X0, X1]) { const m = add(tbox(0.3, H, Z1 - ZW, 2), M.wall, sx + (sx < 0 ? -0.15 : 0.15), H / 2, (ZW + Z1) / 2, world, { cast: false }); add(tbox(0.08, 1.0, Z1 - ZW, 1), M.wood, sx + (sx < 0 ? 0.04 : -0.04), 0.5, (ZW + Z1) / 2, world, { cast: false }); }
  // quầng sáng và vệt nắng: mặt phẳng cộng màu, không viền mực
  const glowTex = P.tex(cv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
  const sang = (w, h, col, op, x, y, z, rot = [0, 0, 0], tex = glowTex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.position.set(x, y, z); m.rotation.set(...rot); m.userData.ndSkip = true; m.renderOrder = 3; world.add(m); return m; };
  const FL = [-Math.PI / 2, 0, 0];
  // trần ô vuông + phào
  for (let i = 0; i <= 7; i++) add(box(0.3, 0.3, Z1 - ZW), M.wood, X0 + i * 2, H - 0.15, (ZW + Z1) / 2, world, { cast: false });
  for (let j = 0; j <= 5; j++) add(box(X1 - X0, 0.3, 0.3), M.wood, (X0 + X1) / 2, H - 0.15, ZW + 0.15 + j * 2.75, world, { cast: false });
  add(box(X1 - X0, 0.28, 0.2), M.white, (X0 + X1) / 2, H - 0.45, ZW + 0.1, world, { cast: false });
  // đèn chùm thả
  for (const x of [-5, -1, 3]) for (const z of [-2, 3]) { add(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 5), M.brass, x, H - 0.8, z, world, { cast: false }); add(new THREE.CylinderGeometry(0.34, 0.2, 0.36, 12), basic('#fff0c0'), x, H - 1.45, z, world, { cast: false }); add(new THREE.TorusGeometry(0.34, 0.03, 6, 14), M.brass, x, H - 1.27, z, world, { cast: false }).rotation.x = Math.PI / 2;
    sang(2.2, 2.2, '#ffecc4', 0.3, x, H - 1.45, z + 0.05); sang(5.2, 5.2, '#fff0d0', 0.12, x, 0.09, z, FL); }
  // đèn tường hai bên mỗi thang + quầng sáng hắt lên tường
  for (const x of [EL - 1.5, ER + 1.5, -7.3]) { const g = new THREE.Group(); g.position.set(x, 2.95, ZW); world.add(g);
    add(box(0.16, 0.42, 0.04), M.brass, 0, 0, 0.03, g, { cast: false }); add(new THREE.SphereGeometry(0.05, 8, 6), M.brass, 0, 0.26, 0.04, g, { cast: false }); add(new THREE.SphereGeometry(0.05, 8, 6), M.brass, 0, -0.26, 0.04, g, { cast: false });
    add(box(0.04, 0.04, 0.2), M.brass, 0, -0.02, 0.14, g, { cast: false }); add(new THREE.CylinderGeometry(0.045, 0.07, 0.06, 10), M.brass, 0, 0.02, 0.24, g, { cast: false });
    const chao = add(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), basic('#fff4d8'), 0, 0.26, 0.24, g, { cast: false }); add(new THREE.TorusGeometry(0.2, 0.018, 6, 18), M.brass, 0, 0.26, 0.24, g, { cast: false }).rotation.x = Math.PI / 2;
    sang(1.8, 2.6, '#ffe6b8', 0.26, x, 3.7, ZW + 0.02); sang(0.9, 0.9, '#fff2d0', 0.45, x, 3.24, ZW + 0.26); }
  // cột ốp gỗ và vệt nắng từ cửa kính lớn phía trước
  for (const x of [X0 + 0.25, ER + 1.95 + 1.2, X1 - 0.25]) { add(tbox(0.5, H, 0.5, 2), M.wall, x, H / 2, ZW + 0.25, world, { cast: false }); add(box(0.62, 0.5, 0.62), M.wood, x, 0.25, ZW + 0.25, world); add(box(0.62, 0.3, 0.62), M.brass, x, H - 0.75, ZW + 0.25, world, { cast: false }); }
  const nang = P.tex(cv(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(6, 0, 52, 256); }));
  for (const x of [-5.6, -2.6, 0.6, 3.8]) { const m = sang(1.7, 9, '#fff8e6', 0.26, x - 0.9, 0.11, 0.6, FL, nang); m.rotation.z = 0.32; }
  // thảm đỏ, cọc đồng và dây chắn, ghế dài, bảng chỉ dẫn, bình chữa cháy, tranh
  { const tham = cv(256, 512, (g, w, h) => { g.fillStyle = '#8e2430'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60); g.fillStyle = '#a83240'; for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(w / 2, 60 + j * 60); g.lineTo(w / 2 + 40, 90 + j * 60); g.lineTo(w / 2, 120 + j * 60); g.lineTo(w / 2 - 40, 90 + j * 60); g.fill(); } });
    for (const cx of [EL, ER]) add(box(2.0, 0.05, 4.6), texMat(tham), cx, 0.025, ZW + 2.5, world, { cast: false });
    const coc = (x, z) => { add(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 12), M.brass, x, 0.03, z, world); add(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8), M.brass, x, 0.5, z, world); add(new THREE.SphereGeometry(0.075, 10, 8), M.brass, x, 1.0, z, world); };
    for (const z of [1.8, 3.6]) { coc(0.6, z); } const day = add(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), M.rope, 0.6, 0.86, 2.7, world); day.rotation.x = Math.PI / 2;
    const ghe = add(box(2.2, 0.14, 0.6), flat('#7e2a30'), X0 + 0.75, 0.5, 1.6, world); ghe.rotation.y = Math.PI / 2; for (const dz of [-0.9, 0.9]) add(box(0.5, 0.45, 0.1), M.dark, X0 + 0.75, 0.22, 1.6 + dz, world);
    const bang = cv(256, 384, (g, w, h) => { g.fillStyle = '#20242e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a04a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#e8c45a'; g.font = '900 26px Georgia'; g.textAlign = 'center'; g.fillText('DIRECTORY', w / 2, 44); g.font = '700 17px Arial'; g.textAlign = 'left'; g.fillStyle = '#f4efe2'; ['24  SKYLINE CAFE', '18-23  HARLOW & CO.', '12-17  NORTHWIND BANK', '8-11  BRIGHT DENTAL', '4-7  ATLAS TRAVEL', '2-3  POST ROOM', 'L  LOBBY'].forEach((t, i) => g.fillText(t, 26, 90 + i * 40)); });
    plane(1.1, 1.65, new THREE.MeshBasicMaterial({ map: P.tex(bang) }), 5.3, 1.95, ZW + 0.52); add(box(1.2, 1.75, 0.05), M.brass, 5.3, 1.95, ZW + 0.5, world, { cast: false });
    const fe = add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 10), flat('#c8342c'), ER + 1.35, 1.0, ZW + 0.16, world); add(box(0.1, 0.1, 0.1), M.dark, 0, 0.3, 0, fe);
    const tranh = (x, y, w, h, c1, c2) => { add(box(w + 0.16, h + 0.16, 0.06), M.brass, x, y, ZW + 0.05, world, { cast: false }); plane(w, h, new THREE.MeshBasicMaterial({ map: P.tex(cv(128, 96, (g) => { const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, c1); gr.addColorStop(1, '#f6e2b8'); g.fillStyle = gr; g.fillRect(0, 0, 128, 96); g.fillStyle = c2; g.beginPath(); g.moveTo(0, 96); g.lineTo(30, 40); g.lineTo(58, 70); g.lineTo(88, 28); g.lineTo(128, 96); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(100, 22, 9, 0, 7); g.fill(); })) }), x, y, ZW + 0.09); };
    tranh(0.6, 2.1, 0.9, 0.66, '#7fb0d8', '#5a7a5a'); }
  // thang máy
  const thang = (cx, old) => {
    const g = new THREE.Group(); g.position.set(cx, 0, ZW); world.add(g);
    const fr = old ? M.brass : M.steel;
    for (const s of [-1, 1]) add(box(0.2, DH + 0.2, 0.2), fr, s * (DW / 2 + 0.1), (DH + 0.2) / 2, 0.06, g);
    add(box(DW + 0.4, 0.22, 0.2), fr, 0, DH + 0.11, 0.06, g);
    // buồng thang phía sau tường
    add(box(DW, 0.1, 1.8), M.dark, 0, 0.0, -1.2, g, { cast: false }); add(box(DW + 0.2, DH + 0.2, 0.1), M.cab, 0, DH / 2, -2.1, g, { cast: false });
    for (const s of [-1, 1]) add(box(0.1, DH + 0.2, 1.8), M.cab, s * (DW / 2 + 0.05), DH / 2, -1.2, g, { cast: false });
    add(box(DW, 0.1, 1.8), M.cab, 0, DH + 0.05, -1.2, g, { cast: false }); add(box(0.8, 0.06, 0.5), basic('#fff6d0'), 0, DH - 0.03, -1.2, g, { cast: false });
    add(box(DW * 0.9, 0.06, 0.06), M.brass, 0, 1.0, -2.02, g, { cast: false });
    const doors = [-1, 1].map((s) => add(box(DW / 2, DH, 0.06), old ? M.doorL : M.doorR, s * DW / 4, DH / 2, -0.22, g));
    // bảng báo tầng
    if (old) { const dial = cv(256, 140, (c, w, h) => { c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3e3bc'; c.beginPath(); c.arc(128, 128, 108, Math.PI, 0); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = INK; c.font = '900 22px Georgia'; c.textAlign = 'center'; for (let i = 0; i <= 8; i++) { const a = Math.PI - i * Math.PI / 8; c.fillText(i ? String(i * 3) : 'L', 128 + Math.cos(a) * 84, 128 - Math.sin(a) * 84 + 6); } });
      plane(1.3, 0.7, new THREE.MeshBasicMaterial({ map: P.tex(dial) }), 0, DH + 0.75, 0.08, g);
      const nd = add(box(0.04, 0.5, 0.03), flat('#c0353a'), 0, 0.25, 0, new THREE.Group(), { cast: false }); const piv = nd.parent; piv.position.set(0, DH + 0.42, 0.11); g.add(piv); g.userData.needle = piv;
    } else { const scr = plane(1.3, 0.5, new THREE.MeshBasicMaterial({ map: P.tex(label('▲ 12', 256, 100, '#10141c', '#5fe08a', 'Arial, sans-serif')) }), 0, DH + 0.65, 0.08, g); g.userData.screen = scr; }
    const btn = add(box(0.16, 0.34, 0.05), M.brass, DW / 2 + 0.5, 1.25, 0.18, g, { cast: false }); add(new THREE.SphereGeometry(0.04, 8, 6), basic('#ffd23a'), 0, 0.07, 0.03, btn, { cast: false });
    g.userData.doors = doors; return g; };
  const eL = thang(EL, true), eR = thang(ER, false);
  // "NEW" + nơ đỏ cho thang của kỹ sư (sau nâng cấp)
  const neu = plane(1.5, 0.5, new THREE.MeshBasicMaterial({ map: P.tex(label('NEW!  $2,000,000', 512, 160, '#c8342c', '#fff8e0', 'Arial, sans-serif')) }), ER, DH + 1.5, ZW + 0.1);
  // công trường nâng cấp
  const up = new THREE.Group(); world.add(up);
  { const tape = cv(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2c531' : '#241726'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 - 16, h); g.fill(); } });
    for (const s of [-1, 1]) { const t = plane(3.2, 0.2, texMat(tape, 4, 1), ER, 1.3, ZW + 0.3, up); t.rotation.z = s * 0.72; }
    const crate = (x, z, s, txt) => { const c = add(box(s, s, s), M.crate, x, s / 2, z, up); plane(s * 0.8, s * 0.36, new THREE.MeshBasicMaterial({ map: P.tex(label(txt, 256, 110, '#e8d2a4', INK, 'Arial, sans-serif')) }), 0, 0, s / 2 + 0.01, c); return c; };
    crate(ER + 1.75, ZW + 0.9, 1.0, 'MOTOR'); crate(ER + 1.8, ZW + 0.95, 0.75, 'MOTOR').position.y = 1.38; crate(ER - 1.65, ZW + 0.8, 0.85, 'COMPUTER');
    const drum = add(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 16), M.dark, ER + 1.5, 0.6, ZW + 2.3, up); drum.rotation.x = Math.PI / 2; for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 16), M.crate, 0, s * 0.28, 0, drum);
    for (const s of [-1, 1]) { const c = add(new THREE.ConeGeometry(0.2, 0.55, 10), flat('#f28a1c'), ER + s * 1.5, 0.3, ZW + 3.2, up); add(box(0.5, 0.05, 0.5), flat('#f28a1c'), 0, -0.27, 0, c); } }
  // gương của bác lao công: mặt gương là canvas, vẽ lại ảnh phản chiếu mỗi khi đổi
  const mirrors = MX.map((x, i) => { const g = new THREE.Group(); g.position.set(x, 1.75, ZW + 0.06); world.add(g);
    add(box(1.06, 1.76, 0.06), M.brass, 0, 0, 0, g);
    const c = document.createElement('canvas'); c.width = 384; c.height = 640; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    plane(0.94, 1.62, new THREE.MeshBasicMaterial({ map: t }), 0, 0, 0.035, g).receiveShadow = false; g.userData = { c, t, key: null }; return g; });
  const veGuong = (m, d, stache) => { const key = JSON.stringify(d || 0) + stache; if (key === m.userData.key) return; m.userData.key = key;
    const { c, t } = m.userData, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
    const gr = g.createLinearGradient(0, 0, c.width, c.height); gr.addColorStop(0, '#dcecf4'); gr.addColorStop(0.5, '#b9d2e2'); gr.addColorStop(1, '#9fbcd0'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    if (d) { g.save(); g.translate(c.width, 0); g.scale(-1, 1); g.scale(1.6, 1.6); g.translate(-180, -250); T.nguoi(new T.Pen(g), d.who, { seed: 3, ...d.o }); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); }
    g.fillStyle = '#ffffff44'; g.beginPath(); g.moveTo(40, 0); g.lineTo(150, 0); g.lineTo(0, 260); g.lineTo(0, 110); g.fill(); g.beginPath(); g.moveTo(200, 0); g.lineTo(240, 0); g.lineTo(0, 420); g.lineTo(0, 350); g.fill();
    if (stache) { g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(192, 268); g.bezierCurveTo(156, 244, 122, 270, 96, 240); g.moveTo(192, 268); g.bezierCurveTo(228, 244, 262, 270, 288, 240); g.stroke(); }
    t.needsUpdate = true; };
  // quầy lễ tân, cây cảnh, dây chắn, đồng hồ, biển LOBBY
  { const d = add(tbox(0.9, 1.1, 3.0, 1), M.wood, X1 - 0.9, 0.55, 1.5, world); add(box(1.1, 0.08, 3.2), M.dark, 0, 0.59, 0, d);
    const cay = (x, z, s = 1) => { const p = add(new THREE.CylinderGeometry(0.34 * s, 0.24 * s, 0.6 * s, 10), M.pot, x, 0.3 * s, z, world); for (let i = 0; i < 6; i++) { const l = add(new THREE.SphereGeometry(0.3 * s, 8, 6), i % 2 ? M.leaf : M.leaf2, Math.cos(i * 1.05) * 0.3 * s, (0.75 + (i % 3) * 0.32) * s, Math.sin(i * 1.05) * 0.3 * s, p); l.scale.set(0.7, 1.5, 0.7); l.rotation.z = Math.cos(i * 1.05) * -0.5; } };
    cay(X1 - 0.7, ZW + 0.8, 1.2); cay(X0 + 0.7, 5, 1.3); cay(X1 - 0.8, 5.5, 1.2);
    plane(2.6, 0.6, new THREE.MeshBasicMaterial({ map: P.tex(label('L O B B Y', 512, 120, '#3a2a22', '#e8c45a')) }), 0.6, 4.75, ZW + 0.02);
    const clock = cv(200, 200, (g) => { g.fillStyle = '#f7f3e8'; g.beginPath(); g.arc(100, 100, 92, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(100 + 74 * Math.cos(a), 100 + 74 * Math.sin(a)); g.lineTo(100 + 84 * Math.cos(a), 100 + 84 * Math.sin(a)); g.stroke(); } g.lineWidth = 8; g.beginPath(); g.moveTo(100, 100); g.lineTo(100, 40); g.moveTo(100, 100); g.lineTo(140, 112); g.stroke(); });
    plane(0.9, 0.9, new THREE.MeshBasicMaterial({ map: P.tex(clock), transparent: true, alphaTest: 0.5 }), 0.6, 3.5, ZW + 0.03); }
  const roll = new THREE.Group(); world.add(roll); { const r = add(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 10), flat('#dfe9f5'), 0, 0, 0, roll); r.rotation.z = Math.PI / 2; add(new THREE.CylinderGeometry(0.072, 0.072, 0.08, 10), flat('#7fa8d8'), 0, 0.3, 0, r); }

  // ---------- cửa hàng kim khí (x = SX) ----------
  { const g = new THREE.Group(); g.position.set(SX, 0, 0); world.add(g);
    add(tbox(12, 0.2, 10, 2), texMat(P.planks(3), 1, 1), 0, -0.1, 1, g, { cast: false });
    const shelf = cv(1024, 512, (c, w, h) => { const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#e6d8b6'); bg.addColorStop(1, '#cdbb92'); c.fillStyle = bg; c.fillRect(0, 0, w, h); const r = P.rng(8), cols = ['#c8342c', '#3f6fb5', '#f2c531', '#5d8a3a', '#aeb6bf', '#7a4a2a', '#e8853a', '#6f5ab8'];
      c.lineJoin = 'round';
      for (let j = 0; j < 4; j++) { const y = 20 + j * 122; let x = 14; while (x < w - 60) { const ww = 34 + r() * 66, hh = 42 + r() * 56, col = cols[Math.floor(r() * 8)], kind = Math.floor(r() * 3);
          c.strokeStyle = INK; c.lineWidth = 5; c.fillStyle = col;
          if (kind === 0) { c.fillRect(x, y + 100 - hh, ww, hh); c.strokeRect(x, y + 100 - hh, ww, hh); c.fillStyle = '#fbf6e6'; c.fillRect(x + 6, y + 100 - hh * 0.7, ww - 12, hh * 0.34); c.strokeRect(x + 6, y + 100 - hh * 0.7, ww - 12, hh * 0.34); }
          else if (kind === 1) { c.beginPath(); c.ellipse(x + ww / 2, y + 100 - hh, ww / 2, 7, 0, 0, 7); c.rect(x, y + 100 - hh, ww, hh); c.fill(); c.stroke(); c.fillStyle = '#ffffff55'; c.fillRect(x + 6, y + 100 - hh + 6, 8, hh - 12); }
          else { for (let k = 0; k < 3; k++) { c.fillStyle = cols[(k + j) % 8]; c.fillRect(x, y + 100 - (k + 1) * hh / 3, ww, hh / 3); c.strokeRect(x, y + 100 - (k + 1) * hh / 3, ww, hh / 3); } }
          x += ww + 8 + r() * 14; }
        const wd = c.createLinearGradient(0, y + 100, 0, y + 116); wd.addColorStop(0, '#9a6a3e'); wd.addColorStop(1, '#6a4426'); c.fillStyle = wd; c.fillRect(0, y + 100, w, 16); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-4, y + 100, w + 8, 16); } });
    plane(12, 5, texMat(shelf), 0, 2.5, -3, g); add(box(12, 5, 0.2), flat('#b9a58a'), 0, 2.5, -3.15, g, { cast: false });
    plane(4.2, 0.8, new THREE.MeshBasicMaterial({ map: P.tex(label('HARDWARE', 640, 130, '#c8342c', '#fff8e0', 'Arial, sans-serif')) }), 0, 4.5, -2.95, g);
    // bảng lỗ treo đồ nghề bên tường trái
    const peg = cv(512, 512, (c, w, h) => { c.fillStyle = '#c9a070'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a6a44'; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.beginPath(); c.arc(16 + i * 32, 16 + j * 32, 3, 0, 7); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
      const bua = (x, y) => { c.fillStyle = '#8a5a34'; c.fillRect(x - 7, y, 14, 150); c.strokeRect(x - 7, y, 14, 150); c.fillStyle = '#aeb6bf'; c.fillRect(x - 40, y - 30, 80, 34); c.strokeRect(x - 40, y - 30, 80, 34); };
      const cua = (x, y) => { c.fillStyle = '#c9cfd6'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 170, y + 14); c.lineTo(x + 170, y + 60); c.lineTo(x, y + 70); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8853a'; c.fillRect(x - 46, y - 6, 50, 84); c.strokeRect(x - 46, y - 6, 50, 84); };
      const cole = (x, y) => { c.fillStyle = '#aeb6bf'; c.fillRect(x - 8, y, 16, 130); c.strokeRect(x - 8, y, 16, 130); c.beginPath(); c.arc(x, y - 6, 24, 0.6, Math.PI * 2 - 0.6 + 1.5); c.fill(); c.stroke(); };
      const vit = (x, y, col) => { c.fillStyle = col; c.fillRect(x - 12, y, 24, 70); c.strokeRect(x - 12, y, 24, 70); c.fillStyle = '#c9cfd6'; c.fillRect(x - 4, y + 70, 8, 80); c.strokeRect(x - 4, y + 70, 8, 80); };
      bua(90, 70); bua(200, 90); cua(300, 60); cole(120, 310); cole(210, 330); vit(320, 290, '#c8342c'); vit(390, 300, '#f2c531'); vit(460, 290, '#3f6fb5'); });
    plane(4.6, 3.4, texMat(peg), -5.9, 2.5, 0.6, g, Math.PI / 2); add(box(0.12, 3.6, 4.8), M.wood, -6.02, 2.5, 0.6, g, { cast: false }); add(box(0.2, 5, 10), flat('#cdbb92'), -6.15, 2.5, 1, g, { cast: false });
    add(tbox(4.6, 1.05, 0.9, 1), M.wood, -0.2, 0.52, -0.9, g); add(box(4.8, 0.08, 1.1), M.dark, -0.2, 1.09, -0.9, g);
    add(box(0.6, 0.4, 0.5), flat('#4a4d58'), -1.7, 1.33, -0.9, g); add(box(0.5, 0.3, 0.05), basic('#9fe0b0'), -1.7, 1.62, -0.75, g, { cast: false }); add(box(0.64, 0.1, 0.54), M.brass, -1.7, 1.16, -0.9, g, { cast: false });
    for (let i = 0; i < 4; i++) { const m = add(box(0.75, 1.2, 0.05), M.brass, 0.9 + i * 0.07, 1.74, -0.95 + i * 0.07, g); m.rotation.x = -0.14; plane(0.64, 1.08, new THREE.MeshBasicMaterial({ color: '#b9d2e2' }), 0, 0, 0.03, m); }
    plane(0.7, 0.42, new THREE.MeshBasicMaterial({ map: P.tex(label('$10 each', 256, 150, '#f2c531', INK, 'Arial, sans-serif')) }), 0.1, 1.36, -0.34, g).rotation.z = -0.08;
    // thùng sơn, thang, cuộn dây, thảm, đèn thả có quầng, vệt nắng qua cửa
    ['#c8342c', '#3f6fb5', '#f2c531', '#5d8a3a'].forEach((col, i) => { const x = 2.6 + (i % 2) * 0.5, y = 0.2 + Math.floor(i / 2) * 0.4, c = add(new THREE.CylinderGeometry(0.2, 0.2, 0.38, 12), M.steel, x, y, -1.9 + (i % 2) * 0.1, g); add(new THREE.CylinderGeometry(0.205, 0.205, 0.18, 12), flat(col), 0, 0, 0, c); });
    { const ld = new THREE.Group(); ld.position.set(-3.6, 0, -2.4); ld.rotation.x = -0.2; g.add(ld); for (const sx2 of [-1, 1]) add(box(0.08, 3.4, 0.08), M.yellow, sx2 * 0.3, 1.7, 0, ld); for (let i = 0; i < 8; i++) add(box(0.6, 0.06, 0.06), M.yellow, 0, 0.4 + i * 0.38, 0, ld); }
    { const t = add(new THREE.TorusGeometry(0.3, 0.09, 8, 16), flat('#e8853a'), -2.6, 0.1, 0.9, g); t.rotation.x = Math.PI / 2; }
    add(box(3.4, 0.04, 2.2), flat('#3f6e8c'), 0.6, 0.02, 1.4, g, { cast: false }); add(box(3.0, 0.04, 1.8), flat('#4f86a8'), 0.6, 0.045, 1.4, g, { cast: false });
    for (const x of [-1.6, 1.4]) { add(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 5), M.dark, x, 4.4, 0.4, g, { cast: false }); add(new THREE.ConeGeometry(0.42, 0.34, 14, 1, true), flat('#2f6a4a'), x, 3.75, 0.4, g, { cast: false }); add(new THREE.SphereGeometry(0.12, 10, 8), basic('#fff4d0'), x, 3.62, 0.4, g, { cast: false });
      sang(2.4, 2.4, '#fff0cc', 0.35, SX + x, 3.6, 0.45); sang(4.4, 4.4, '#fff4dc', 0.16, SX + x, 0.11, 0.4, FL); }
    for (const x of [-1.2, 1.6]) { const m = sang(1.5, 7, '#fff8e6', 0.24, SX + x, 0.13, 2.6, FL, nang); m.rotation.z = -0.3; } }

  // ---------- trạm xe buýt ngoài trời (x = BX), cho đoạn giải thích ----------
  { const g = new THREE.Group(); g.position.set(BX, 0, 0); world.add(g);
    add(new THREE.PlaneGeometry(400, 400), flat('#7aa64c'), 0, -0.12, 0, g, { cast: false }).rotation.x = -Math.PI / 2;
    const nhua = cv(256, 256, (c, w, h) => { c.fillStyle = '#5b5d68'; c.fillRect(0, 0, w, h); const r = P.rng(3); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? '#666874' : '#52545e'; c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 2); } });
    const lat = cv(256, 256, (c, w) => { c.fillStyle = '#c9c2b4'; c.fillRect(0, 0, w, w); c.strokeStyle = '#a39c8e'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, w); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } const r = P.rng(5); for (let i = 0; i < 16; i++) { c.fillStyle = r() > 0.5 ? '#d3ccbf' : '#bdb6a8'; c.fillRect(Math.floor(r() * 4) * 64 + 3, Math.floor(r() * 4) * 64 + 3, 58, 58); } });
    add(tbox(120, 0.12, 9, 4), texMat(nhua), 0, -0.06, 7.2, g, { cast: false }); add(tbox(120, 0.22, 5.4, 3), texMat(lat), 0, 0.0, 0, g, { cast: false }); add(box(120, 0.24, 0.3), flat('#9a968c'), 0, 0.0, 2.75, g, { cast: false });
    for (let i = -6; i <= 6; i++) add(box(2.4, 0.02, 0.16), M.yellow, i * 5, 0.01, 7.2, g, { cast: false });
    const mt = (w, h, col, seed, ten) => cv(Math.round(w * 64), Math.round(h * 64), (c, W, Hh) => { const r = P.rng(seed), px = 64; c.fillStyle = col; c.fillRect(0, 0, W, Hh); c.strokeStyle = INK; c.lineWidth = 6;
      const cols = Math.max(2, Math.floor(w / 2.6)), gf = 3.4 * px, rows = Math.max(1, Math.floor((Hh - gf - 0.6 * px) / (2.5 * px))), cw = W / cols;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = i * cw + cw * 0.22, y = 0.7 * px + j * 2.5 * px, ww = cw * 0.56, hh = 1.6 * px; c.fillStyle = '#f4efe2'; c.fillRect(x - 8, y - 8, ww + 16, hh + 16); c.fillStyle = r() > 0.75 ? '#f6dc8c' : '#6f93b4'; c.fillRect(x, y, ww, hh); c.fillStyle = '#ffffff40'; c.beginPath(); c.moveTo(x, y + hh * 0.7); c.lineTo(x + ww * 0.6, y); c.lineTo(x + ww * 0.85, y); c.lineTo(x, y + hh); c.fill(); c.strokeRect(x, y, ww, hh); c.beginPath(); c.moveTo(x + ww / 2, y); c.lineTo(x + ww / 2, y + hh); c.stroke(); c.fillStyle = '#8a4a3a'; c.fillRect(x - 12, y + hh + 6, ww + 24, 12); }
      const y0 = Hh - gf; c.fillStyle = '#34466a'; c.fillRect(0, y0, W, gf); c.fillStyle = '#f7f1e3'; c.fillRect(0, y0, W, 0.95 * px); c.strokeRect(0, y0, W, 0.95 * px); c.fillStyle = '#c8342c'; c.font = `900 ${0.6 * px}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ten, W / 2, y0 + 0.5 * px);
      c.fillStyle = '#bfe3f2'; c.fillRect(0.3 * px, y0 + 1.3 * px, W - 0.6 * px, 1.6 * px); c.fillStyle = '#ffffff55'; c.beginPath(); c.moveTo(0.3 * px, y0 + 2.5 * px); c.lineTo(W * 0.4, y0 + 1.3 * px); c.lineTo(W * 0.55, y0 + 1.3 * px); c.lineTo(0.3 * px, y0 + 2.9 * px); c.fill(); c.strokeRect(0.3 * px, y0 + 1.3 * px, W - 0.6 * px, 1.6 * px); });
    const pal = ['#e8d6b0', '#d9a98a', '#b8c4cf', '#d6c0d2', '#bcd0b0'], ten = ['CAFE', 'BOOKS', 'BAKERY', 'FLOWERS', 'PHARMACY', 'TOYS', 'BARBER'];
    for (let i = -6; i <= 6; i++) { const h = 8 + (((i * 37) % 5) + 5) % 5 * 1.5, col = pal[(i + 6) % 5]; add(box(8.6, h, 6), flat(col), i * 9, h / 2, -6.2, g); plane(8.6, h, new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(mt(8.6, h, col, 30 + i, ten[(i + 6) % 7])) }), i * 9, h / 2, -3.18, g); add(box(9, 0.4, 6.4), flat(['#8a4a3a', '#5a6272', '#7a5a48'][(i + 6) % 3]), i * 9, h + 0.2, -6.2, g); }
    const cay2 = (x, z, k = 1) => { add(new THREE.CylinderGeometry(0.13, 0.18, 2.2 * k, 7), flat('#6a4a32'), x, 1.1 * k, z, g); const a2 = add(new THREE.SphereGeometry(1.25 * k, 12, 10), flat('#5c9a3c'), x, 2.9 * k, z, g); a2.scale.y = 0.9; add(new THREE.SphereGeometry(0.85 * k, 10, 8), flat('#78ad48'), x + 0.55 * k, 3.5 * k, z + 0.3 * k, g); add(new THREE.SphereGeometry(0.8 * k, 10, 8), flat('#78ad48'), x - 0.6 * k, 3.2 * k, z - 0.35 * k, g); };
    for (const x of [-9, -4.6, 5.2, 10, 15]) cay2(x, 2.0, 0.95 + (x % 2) * 0.1);
    for (const x of [-7, 7.6]) { add(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8), flat('#4a4d58'), x, 2.6, 2.3, g); add(box(0.1, 0.1, 1.5), flat('#4a4d58'), x, 5.1, 3.0, g); add(box(0.34, 0.16, 0.7), basic('#fff3c8'), x, 5.0, 3.6, g, { cast: false }); }
    // nhà chờ: khung thép, mái, kính, ghế, biển, áp phích, thùng rác
    for (const s2 of [-1, 1]) { add(box(0.1, 2.6, 0.1), M.steel, s2 * 1.6, 1.3, -1.2, g); add(box(0.1, 2.6, 0.1), M.steel, s2 * 1.6, 1.3, 0.1, g); add(box(0.06, 1.7, 1.3), new THREE.MeshToonMaterial({ gradientMap: grad, color: '#bfe3f2', transparent: true, opacity: 0.4 }), s2 * 1.6, 1.5, -0.55, g, { cast: false }); }
    add(box(3.8, 0.12, 1.9), flat('#3f7fc8'), 0, 2.68, -0.55, g); add(box(3.8, 0.06, 0.1), M.steel, 0, 2.58, 0.4, g, { cast: false });
    add(box(3.2, 1.7, 0.04), new THREE.MeshToonMaterial({ gradientMap: grad, color: '#bfe3f2', transparent: true, opacity: 0.45 }), 0, 1.5, -1.2, g, { cast: false });
    const ap = cv(256, 384, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2a531'); gr.addColorStop(1, '#e2453c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#fff8e0'; c.textAlign = 'center'; c.font = '900 54px Arial'; c.fillText('NEW', w / 2, 120); c.fillText('PHONE', w / 2, 180); c.fillStyle = '#22242c'; c.fillRect(w / 2 - 34, 220, 68, 120); c.fillStyle = '#9fd4ff'; c.fillRect(w / 2 - 26, 230, 52, 96); });
    plane(0.9, 1.35, new THREE.MeshBasicMaterial({ map: P.tex(ap) }), -1.0, 1.5, -1.16, g);
    add(box(2.6, 0.1, 0.5), M.wood, 0.2, 0.5, -0.8, g); for (const s2 of [-1, 1]) add(box(0.1, 0.5, 0.4), M.dark, 0.2 + s2 * 1.1, 0.25, -0.8, g);
    add(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 8), M.steel, 2.5, 1.5, -0.2, g); plane(0.9, 0.9, new THREE.MeshBasicMaterial({ map: P.tex(label('BUS', 256, 256, '#3f7fc8', '#ffffff', 'Arial, sans-serif')) }), 2.5, 2.9, -0.14, g);
    plane(0.9, 0.42, new THREE.MeshBasicMaterial({ map: P.tex(label('LATE', 256, 120, '#10141c', '#ff5a4a', 'Arial, sans-serif')) }), 2.5, 2.2, -0.14, g);
    const tr = add(new THREE.CylinderGeometry(0.26, 0.2, 0.8, 12), flat('#3a7a5a'), -2.4, 0.5, -0.6, g); add(new THREE.TorusGeometry(0.26, 0.03, 6, 14), M.steel, 0, 0.4, 0, tr).rotation.x = Math.PI / 2; }

  // ---------- trạng thái ----------
  const HIDE = [0, -50, 0];
  const state = (S, f) => {
    const open = (g, k) => g.userData.doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (DW / 4 + (DW / 2 - 0.04) * (k || 0)); });
    open(eL, S.openL); open(eR, S.openR);
    eL.userData.needle.rotation.z = Math.PI / 2 - (0.5 + 0.5 * Math.sin(f * 0.012)) * Math.PI;
    up.visible = !!S.upgrade; neu.visible = !!S.newR; eR.userData.screen.visible = !S.upgrade;
    mirrors.forEach((m, i) => { m.visible = i < (S.nMirror ?? 0); if (m.visible) veGuong(m, S.refl && S.refl[i], S.stache === i); });
    if (S.roll) { roll.position.set(S.roll.x, S.roll.y, S.roll.z); roll.rotation.set(0, S.roll.ry || 0, S.roll.rz || 0); } else roll.position.set(...HIDE);
  };
  return { state };
}
