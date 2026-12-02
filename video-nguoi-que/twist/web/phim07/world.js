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
  const tiles = cv(256, 256, (g, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#e9dfcc' : '#b9a58a'; g.fillRect(i * 128, j * 128, 128, 128); } g.strokeStyle = '#8a7860'; g.lineWidth = 4; g.strokeRect(0, 0, w, w); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); const r = P.rng(4); for (let i = 0; i < 30; i++) { g.strokeStyle = '#ffffff30'; g.lineWidth = 2; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + r() * 40 - 20, y + r() * 40 - 20); g.stroke(); } });
  const wallC = cv(256, 512, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#dccfae'; g.fillRect(i * 64 + 26, 0, 12, h); } });
  const wood = cv(256, 256, (g, w, h) => { g.fillStyle = '#6e4426'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4e3020'; g.lineWidth = 6; g.strokeRect(22, 30, w - 44, h - 60); g.strokeStyle = '#8a5a36'; g.lineWidth = 3; g.strokeRect(34, 42, w - 68, h - 84); });
  const doorTex = (base, hi) => cv(128, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff22' : '#00000018'; g.fillRect(i * 22, 0, 10, h); } g.strokeStyle = hi; g.lineWidth = 6; g.strokeRect(14, 18, w - 28, h - 36); });
  const M = { floor: texMat(tiles, 1, 1), wall: texMat(wallC, 1, 1), wood: texMat(wood, 1, 1), dark: flat('#3a2a22'), brass: flat('#c9a04a'), steel: flat('#c4ccd4'), ceil: flat('#f1e9d8'),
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
  // đèn trần
  for (const x of [-5, -1, 3]) for (const z of [-2, 3]) { add(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 5), M.dark, x, H - 0.6, z, world, { cast: false }); add(new THREE.SphereGeometry(0.28, 12, 10), basic('#fff3c8'), x, H - 1.3, z, world, { cast: false }); }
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
    plane(2.6, 0.6, new THREE.MeshBasicMaterial({ map: P.tex(label('L O B B Y', 512, 120, '#3a2a22', '#e8c45a')) }), 0.6, 4.6, ZW + 0.02);
    const clock = cv(200, 200, (g) => { g.fillStyle = '#f7f3e8'; g.beginPath(); g.arc(100, 100, 92, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(100 + 74 * Math.cos(a), 100 + 74 * Math.sin(a)); g.lineTo(100 + 84 * Math.cos(a), 100 + 84 * Math.sin(a)); g.stroke(); } g.lineWidth = 8; g.beginPath(); g.moveTo(100, 100); g.lineTo(100, 40); g.moveTo(100, 100); g.lineTo(140, 112); g.stroke(); });
    plane(0.9, 0.9, new THREE.MeshBasicMaterial({ map: P.tex(clock), transparent: true, alphaTest: 0.5 }), 0.6, 3.5, ZW + 0.03); }
  const roll = new THREE.Group(); world.add(roll); { const r = add(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 10), flat('#dfe9f5'), 0, 0, 0, roll); r.rotation.z = Math.PI / 2; add(new THREE.CylinderGeometry(0.072, 0.072, 0.08, 10), flat('#7fa8d8'), 0, 0.3, 0, r); }

  // ---------- cửa hàng kim khí (x = SX) ----------
  { const g = new THREE.Group(); g.position.set(SX, 0, 0); world.add(g);
    add(tbox(12, 0.2, 10, 2), texMat(P.planks(3), 1, 1), 0, -0.1, 1, g, { cast: false });
    const shelf = cv(1024, 512, (c, w, h) => { c.fillStyle = '#d9c8a2'; c.fillRect(0, 0, w, h); const r = P.rng(8), cols = ['#c8342c', '#3f6fb5', '#f2c531', '#5d8a3a', '#aeb6bf', '#7a4a2a'];
      for (let j = 0; j < 4; j++) { const y = 20 + j * 122; c.fillStyle = '#7a5434'; c.fillRect(0, y + 100, w, 16); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-4, y + 100, w + 8, 16); let x = 14; while (x < w - 60) { const ww = 30 + r() * 70, hh = 40 + r() * 56; c.fillStyle = cols[Math.floor(r() * 6)]; c.fillRect(x, y + 100 - hh, ww, hh); c.strokeRect(x, y + 100 - hh, ww, hh); x += ww + 8 + r() * 14; } } });
    plane(12, 5, texMat(shelf), 0, 2.5, -3, g); add(box(12, 5, 0.2), flat('#b9a58a'), 0, 2.5, -3.15, g, { cast: false });
    plane(4.2, 0.8, new THREE.MeshBasicMaterial({ map: P.tex(label('HARDWARE', 640, 130, '#c8342c', '#fff8e0', 'Arial, sans-serif')) }), 0, 4.5, -2.95, g);
    add(tbox(4.6, 1.05, 0.9, 1), M.wood, -0.2, 0.52, -0.9, g); add(box(4.8, 0.08, 1.1), M.dark, -0.2, 1.09, -0.9, g);
    add(box(0.6, 0.4, 0.5), flat('#4a4d58'), -1.7, 1.33, -0.9, g); add(box(0.5, 0.3, 0.05), basic('#9fe0b0'), -1.7, 1.62, -0.75, g, { cast: false });
    for (let i = 0; i < 4; i++) { const m = add(box(0.75, 1.2, 0.05), M.brass, 0.9 + i * 0.07, 1.74, -0.95 + i * 0.07, g); m.rotation.x = -0.14; plane(0.64, 1.08, new THREE.MeshBasicMaterial({ color: '#b9d2e2' }), 0, 0, 0.03, m); }
    plane(0.7, 0.42, new THREE.MeshBasicMaterial({ map: P.tex(label('$10 each', 256, 150, '#f2c531', INK, 'Arial, sans-serif')) }), 1.75, 1.36, -0.5, g).rotation.z = -0.08; }

  // ---------- trạm xe buýt ngoài trời (x = BX), cho đoạn giải thích ----------
  { const g = new THREE.Group(); g.position.set(BX, 0, 0); world.add(g);
    add(new THREE.PlaneGeometry(400, 400), flat('#7aa64c'), 0, -0.12, 0, g, { cast: false }).rotation.x = -Math.PI / 2;
    add(box(120, 0.12, 9), flat('#5b5d68'), 0, -0.06, 6.5, g, { cast: false }); add(tbox(120, 0.22, 4.5, 2), M.floor, 0, 0.0, 0, g, { cast: false });
    for (let i = -6; i <= 6; i++) add(box(2.4, 0.02, 0.16), M.yellow, i * 5, 0.01, 6.5, g, { cast: false });
    const pal = ['#e8d6b0', '#d9a98a', '#b8c4cf', '#d6c0d2', '#bcd0b0']; for (let i = -6; i <= 6; i++) { const h = 7 + ((i * 37) % 5 + 5) % 5 * 1.6; add(box(8.6, h, 6), flat(pal[(i + 6) % 5]), i * 9, h / 2, -6, g); for (let r = 0; r < Math.floor(h / 2.4) - 1; r++) for (let k = -1; k <= 1; k++) add(box(1.2, 1.4, 0.06), flat('#6f93b4'), i * 9 + k * 2.6, 2.6 + r * 2.4, -2.98, g, { cast: false }); }
    // nhà chờ: khung thép, mái, ghế, biển
    for (const s of [-1, 1]) add(box(0.1, 2.6, 0.1), M.steel, s * 1.6, 1.3, -1.2, g); add(box(3.6, 0.1, 1.5), flat('#3f7fc8'), 0, 2.65, -0.7, g); add(box(3.2, 1.5, 0.04), new THREE.MeshToonMaterial({ gradientMap: grad, color: '#bfe3f2', transparent: true, opacity: 0.55 }), 0, 1.6, -1.2, g, { cast: false });
    add(box(2.6, 0.1, 0.5), M.wood, 0, 0.5, -0.8, g); for (const s of [-1, 1]) add(box(0.1, 0.5, 0.4), M.dark, s * 1.1, 0.25, -0.8, g);
    add(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 8), M.steel, 2.5, 1.5, -0.2, g); plane(0.9, 0.9, new THREE.MeshBasicMaterial({ map: P.tex(label('BUS', 256, 256, '#3f7fc8', '#ffffff', 'Arial, sans-serif')) }), 2.5, 2.9, -0.14, g);
    plane(0.9, 0.42, new THREE.MeshBasicMaterial({ map: P.tex(label('LATE', 256, 120, '#10141c', '#ff5a4a', 'Arial, sans-serif')) }), 2.5, 2.2, -0.14, g); }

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
