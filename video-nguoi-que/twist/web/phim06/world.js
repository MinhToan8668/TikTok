// Thế giới phim 06 "The town with no traffic lights": hai ngã tư trong một thị trấn hiện đại.
// Ngã tư A (của Cole) ở x = 0, ngã tư B (của Don, "cây thông Noel") ở x = XB. Đường chính chạy dọc trục x.
export const XB = 420, RW = 4.6, SW = 3.2; // tâm ngã tư B, nửa bề rộng đường, bề rộng vỉa hè

export function build(E) {
  const { THREE, world, add, box, tbox, toon, P, grad } = E;
  const rng = P.rng(606);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const INK = '#241726';
  const flat = (c) => toon({ color: c });
  const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
  const texMat = (c, rx = 1, ry = 1, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c, rx, ry), ...o });

  // ---------- chất liệu vẽ tay (phẳng, đường nối sẫm) ----------
  const asphalt = cv(256, 256, (g, w, h) => { g.fillStyle = '#5b5d68'; g.fillRect(0, 0, w, h); const r = P.rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? '#666874' : '#52545e'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 2); } });
  const pave = cv(256, 256, (g, w, h) => { g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a39c8e'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } const r = P.rng(5); for (let i = 0; i < 16; i++) { g.fillStyle = r() > 0.5 ? '#d3ccbf' : '#bdb6a8'; g.fillRect(Math.floor(r() * 4) * 64 + 3, Math.floor(r() * 4) * 64 + 3, 58, 58); } });
  const M = {
    road: texMat(asphalt, 1, 1), pave: texMat(pave, 1, 1), grass: texMat(P.grass(6), 60, 60), kerb: flat('#9a968c'),
    white: flat('#f1eee4'), yellow: flat('#f2c531'), pole: flat('#4a4d58'), dark: flat('#2b2d36'), trunk: flat('#6a4a32'),
    leaf: flat('#5c9a3c'), leaf2: flat('#78ad48'), red: flat('#c8342c'), tyre: flat('#26262c'), glass: flat('#9fc4dc'), steel: flat('#b9c0c8'),
  };

  // ---------- nền, đường, vỉa hè ----------
  add(new THREE.PlaneGeometry(3000, 3000), M.grass, 200, -0.06, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
  const slab = (w, d, mat, x, z, y = 0, t = 4) => add(tbox(w, 0.12, d, t), mat, x, y - 0.06, z, world, { cast: false });
  slab(1100, RW * 2, M.road, 200, 0);
  for (const cx of [0, XB]) slab(RW * 2, 520, M.road, cx, 0, 0.001);
  // vỉa hè: 4 dải dọc đường chính, cắt ở ngã tư; cao 0.16
  const walk = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0; add(tbox(w, 0.22, d, 3), M.pave, (x0 + x1) / 2, 0.05, (z0 + z1) / 2, world, { cast: false }); };
  const A = RW, Bq = RW + SW;
  for (const s of [-1, 1]) {
    const z0 = s > 0 ? A : -Bq, z1 = s > 0 ? Bq : -A;
    walk(-350, -A, z0, z1); walk(A, XB - A, z0, z1); walk(XB + A, 750, z0, z1);
    for (const cx of [0, XB]) for (const t of [-1, 1]) { const x0 = cx + (t > 0 ? A : -Bq), x1 = cx + (t > 0 ? Bq : -A); walk(x0, x1, s > 0 ? Bq : -260, s > 0 ? 260 : -Bq); }
  }

  // ---------- vạch kẻ đường (nhóm riêng để "cạo sạch") ----------
  const lines = (cx) => {
    const g = new THREE.Group(); g.position.set(cx, 0.012, 0); world.add(g);
    const L = (w, d, x, z, m = M.white) => add(box(w, 0.02, d), m, x, 0, z, g, { cast: false });
    for (let i = 0; i < 26; i++) { const x = 9 + i * 5; for (const s of [-1, 1]) L(2.6, 0.16, s * x, 0, M.yellow); }
    for (let i = 0; i < 26; i++) { const z = 9 + i * 5; for (const s of [-1, 1]) L(0.16, 2.6, 0, s * z, M.yellow); }
    for (const s of [-1, 1]) { // vạch qua đường 4 phía + vạch dừng
      for (let k = -4; k <= 4; k++) { L(1.7, 0.55, s * (RW + 1.6), k * 0.98); L(0.55, 1.7, k * 0.98, s * (RW + 1.6)); }
      L(0.3, RW, s * (RW + 3.2), s * RW / 2); L(RW, 0.3, -s * RW / 2, s * (RW + 3.2));
    }
    return g;
  };
  const linesA = lines(0), linesB = lines(XB);

  // ---------- nhà phố: hộp + mặt tiền vẽ tay ----------
  const facade = (w, h, col, shop, seed) => cv(Math.round(w * 64), Math.round(h * 64), (g, W, H) => {
    const r = P.rng(seed), px = 64;
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = r() > 0.5 ? '#ffffff14' : '#00000010'; g.fillRect(r() * W, r() * H, 30 + r() * 80, 6 + r() * 10); }
    const gf = shop ? 3.4 * px : 0; // tầng trệt
    const cols = Math.max(2, Math.floor(w / 2.6)), rows = Math.max(1, Math.floor((H - gf - 0.6 * px) / (2.5 * px)));
    const cw = W / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cw + cw * 0.22, y = 0.7 * px + j * 2.5 * px, ww = cw * 0.56, hh = 1.6 * px;
      g.fillStyle = '#f4efe2'; g.fillRect(x - 8, y - 8, ww + 16, hh + 16);
      g.fillStyle = r() > 0.75 ? '#f6dc8c' : '#6f93b4'; g.fillRect(x, y, ww, hh);
      g.fillStyle = '#ffffff40'; g.beginPath(); g.moveTo(x, y + hh * 0.7); g.lineTo(x + ww * 0.6, y); g.lineTo(x + ww * 0.85, y); g.lineTo(x, y + hh); g.fill();
      g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x, y, ww, hh); g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh); g.stroke();
      g.fillStyle = '#8a4a3a'; g.fillRect(x - 12, y + hh + 6, ww + 24, 12);
    }
    g.fillStyle = '#00000022'; g.fillRect(0, 0, W, 0.28 * px); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0.28 * px); g.lineTo(W, 0.28 * px); g.stroke();
    if (shop) {
      const y0 = H - gf;
      g.fillStyle = shop.col || '#3a4a66'; g.fillRect(0, y0, W, gf);
      g.fillStyle = '#f7f1e3'; g.fillRect(0, y0, W, 0.95 * px); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(0, y0, W, 0.95 * px);
      g.fillStyle = shop.ink || '#c8342c'; g.font = `900 ${0.62 * px}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = 0.62 * px; while (g.measureText(shop.name).width > W * 0.86 && fs > 12) { fs -= 2; g.font = `900 ${fs}px Georgia, serif`; }
      g.fillText(shop.name, W / 2, y0 + 0.5 * px);
      const dx = W * 0.5 - 0.6 * px; // cửa giữa, hai ô kính hai bên
      g.fillStyle = '#5a3a24'; g.fillRect(dx, y0 + 1.25 * px, 1.2 * px, gf - 1.25 * px); g.strokeRect(dx, y0 + 1.25 * px, 1.2 * px, gf - 1.25 * px);
      g.fillStyle = '#f2c531'; g.beginPath(); g.arc(dx + 1.0 * px, y0 + 2.4 * px, 5, 0, 7); g.fill();
      for (const s of [0, 1]) { const x = s ? dx + 1.5 * px : 0.3 * px, ww = dx - 0.6 * px; if (ww < 20) continue;
        g.fillStyle = '#bfe3f2'; g.fillRect(x, y0 + 1.3 * px, ww, 1.5 * px); g.fillStyle = '#ffffff55'; g.beginPath(); g.moveTo(x, y0 + 2.5 * px); g.lineTo(x + ww * 0.5, y0 + 1.3 * px); g.lineTo(x + ww * 0.75, y0 + 1.3 * px); g.lineTo(x, y0 + 2.8 * px); g.fill();
        g.strokeRect(x, y0 + 1.3 * px, ww, 1.5 * px); }
    }
  });
  const stripes = (col) => cv(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f7f1e3' : col; g.fillRect(i * 32, 0, 32, h); } });
  const PAL = ['#e8d6b0', '#d9a98a', '#b8c4cf', '#c7b08f', '#d6c0d2', '#bcd0b0', '#e6c38c', '#c9d6e2'];
  const ROOF = ['#8a4a3a', '#5a6272', '#7a5a48', '#4f6a5a'];
  /** nhà: (x,z) tâm, w theo x, d theo z, cao h; face = hướng mặt tiền ('+z' | '-z' | '+x' | '-x') */
  const nha = (x, z, w, d, h, o = {}) => {
    const col = o.col || PAL[Math.floor(rng() * PAL.length)], seed = Math.floor(rng() * 1e6), g = new THREE.Group(); g.position.set(x, 0.16, z); world.add(g);
    add(box(w, h, d), flat(col), 0, h / 2, 0, g);
    add(box(w + 0.5, 0.4, d + 0.5), flat(ROOF[seed % 4]), 0, h + 0.2, 0, g);
    if (seed % 3 === 0) add(box(1.2, 1.1, 1.2), flat('#8c8f98'), w * 0.2, h + 0.9, -d * 0.15, g);
    const faces = o.faces || ['+z'];
    faces.forEach((f, i) => {
      const along = f[1] === 'z' ? w : d, sgn = f[0] === '+' ? 1 : -1, shop = i === 0 ? o.shop : null;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(along, h), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(facade(along, h, col, shop, seed + i)) }));
      if (f[1] === 'z') { pl.position.set(0, h / 2, sgn * (d / 2 + 0.02)); pl.rotation.y = sgn > 0 ? 0 : Math.PI; } else { pl.position.set(sgn * (w / 2 + 0.02), h / 2, 0); pl.rotation.y = sgn * Math.PI / 2; }
      pl.receiveShadow = true; g.add(pl);
      if (shop) { // mái hiên sọc
        const aw = new THREE.Mesh(box(along * 0.86, 0.12, 1.5), texMat(stripes(shop.awn || '#c8342c'), Math.max(1, Math.round(along / 3)), 1)); aw.castShadow = true;
        if (f[1] === 'z') { aw.position.set(0, 2.55, sgn * (d / 2 + 0.7)); aw.rotation.x = sgn * 0.32; } else { aw.position.set(sgn * (w / 2 + 0.7), 2.55, 0); aw.rotation.y = Math.PI / 2; aw.rotation.z = 0; aw.rotation.order = 'YXZ'; aw.rotation.x = sgn * 0.32; }
        g.add(aw);
      }
    });
    return g;
  };
  const SHOPS = [
    { name: 'BAKERY', awn: '#c8342c', col: '#7a3b34', ink: '#7a3b34' }, { name: 'CAFE', awn: '#2f7a5a', col: '#2f5a48', ink: '#2f5a48' },
    { name: 'BOOKS', awn: '#3f6fb5', col: '#30486e', ink: '#30486e' }, { name: 'FLOWERS', awn: '#d9608a', col: '#8a3b5a', ink: '#8a3b5a' },
    { name: 'PHARMACY', awn: '#3a9a6a', col: '#2a6a4a', ink: '#2a6a4a' }, { name: 'TOYS', awn: '#f2a531', col: '#9a5a1a', ink: '#9a5a1a' },
    { name: 'BARBER', awn: '#c8342c', col: '#34466a', ink: '#34466a' }, { name: 'PIZZA', awn: '#c8342c', col: '#8a3a2a', ink: '#c8342c' },
    { name: 'LAUNDRY', awn: '#5aa0d0', col: '#3a6a8a', ink: '#3a6a8a' }, { name: 'HARDWARE', awn: '#e8a531', col: '#5a4a3a', ink: '#5a4a3a' },
  ];
  let si = 0;
  const khuPho = (cx) => {
    const e = RW + SW + 0.1; // mép vỉa hè
    for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
      // nhà góc + dãy nhà dọc đường chính và dọc đường ngang
      const f1 = sz > 0 ? '-z' : '+z', f2 = sx > 0 ? '-x' : '+x';
      nha(cx + sx * (e + 6), sz * (e + 5.5), 12, 11, 8 + rng() * 5, { shop: SHOPS[si++ % SHOPS.length], faces: [f1, f2] });
      let x = e + 12.4; for (let i = 0; i < 7; i++) { const w = 7 + rng() * 5, h = 6 + rng() * 7; nha(cx + sx * (x + w / 2), sz * (e + 5), w, 10, h, { shop: i < 5 ? SHOPS[si++ % SHOPS.length] : null, faces: [f1] }); x += w + 0.4; }
      let z = e + 11.4; for (let i = 0; i < 7; i++) { const d = 7 + rng() * 5, h = 6 + rng() * 6; nha(cx + sx * (e + 5), sz * (z + d / 2), 10, d, h, { shop: i < 3 ? SHOPS[si++ % SHOPS.length] : null, faces: [f2] }); z += d + 0.4; }
    }
  };
  khuPho(0); khuPho(XB);

  // ---------- cây, đèn đường, ghế, thùng rác ----------
  const cay = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0.16, z); world.add(g);
    add(box(1.3, 0.14, 1.3), M.dark, 0, 0.02, 0, g, { cast: false }); add(new THREE.CylinderGeometry(0.13, 0.18, 2.2 * s, 7), M.trunk, 0, 1.1 * s, 0, g);
    const a = add(new THREE.SphereGeometry(1.25 * s, 12, 10), M.leaf, 0, 2.9 * s, 0, g); a.scale.y = 0.9; add(new THREE.SphereGeometry(0.85 * s, 10, 8), M.leaf2, 0.55 * s, 3.5 * s, 0.3 * s, g); add(new THREE.SphereGeometry(0.8 * s, 10, 8), M.leaf2, -0.6 * s, 3.2 * s, -0.35 * s, g); return g; };
  const denDuong = (x, z, sgn) => { const g = new THREE.Group(); g.position.set(x, 0.16, z); world.add(g);
    add(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8), M.pole, 0, 2.6, 0, g); add(box(0.1, 0.1, 1.5), M.pole, 0, 5.1, -sgn * 0.7, g); add(box(0.34, 0.16, 0.7), basic('#fff3c8'), 0, 5.0, -sgn * 1.3, g); return g; };
  for (const cx of [0, XB]) for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const x = 13 + i * 10.5; for (const t of [-1, 1]) { cay(cx + t * x, s * (RW + 0.9), 0.9 + rng() * 0.3); if (i % 2 === 0) denDuong(cx + t * (x + 5), s * (RW + 0.7), s); } }
    for (let i = 0; i < 7; i++) { const z = 14 + i * 11; for (const t of [-1, 1]) cay(cx + s * (RW + 0.9), t * z, 0.9 + rng() * 0.3); }
  }
  // nền xa: dãy nhà cao mờ + đồi
  for (let i = 0; i < 46; i++) { const a = rng() * Math.PI * 2, d = 230 + rng() * 240, w = 14 + rng() * 22, h = 18 + rng() * 46; const x = 200 + Math.cos(a) * d * 1.5, z = Math.sin(a) * d; if (Math.abs(z) < 60) continue; add(box(w, h, w), flat(['#9db0c6', '#b3c0d2', '#a9b6c4'][i % 3]), x, h / 2, z, world, { cast: false }); }
  for (let i = 0; i < 14; i++) { const a = rng() * Math.PI * 2, d = 600 + rng() * 300; const m = add(new THREE.SphereGeometry(120 + rng() * 120, 18, 10), flat(i % 2 ? '#86ad60' : '#7aa64c'), 200 + Math.cos(a) * d, -30, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.45; }

  // ---------- đèn tín hiệu và biển báo ----------
  const lamp = { r: basic('#ff4a3a'), y: basic('#ffd23a'), g: basic('#3fe07a'), off: flat('#3a2f33') };
  const denTH = (g, x, z, ry, arm = 0) => { const t = new THREE.Group(); t.position.set(x, 0.16, z); t.rotation.y = ry; g.add(t);
    add(new THREE.CylinderGeometry(0.1, 0.14, 4.6, 8), M.pole, 0, 2.3, 0, t);
    const hd = new THREE.Group(); hd.position.set(arm ? 0 : 0, 4.3, 0.2); t.add(hd);
    if (arm) { add(box(arm, 0.14, 0.14), M.pole, arm / 2, 0.5, -0.2, hd); hd.position.x = 0; }
    const bx = new THREE.Group(); bx.position.set(arm, 0, 0); hd.add(bx);
    add(box(0.56, 1.5, 0.4), M.dark, 0, 0, 0, bx); add(box(0.66, 0.1, 0.5), M.yellow, 0, 0.8, 0, bx);
    const L = ['r', 'y', 'g'].map((k, i) => { const m = add(new THREE.SphereGeometry(0.17, 12, 10), lamp.off, 0, 0.46 - i * 0.46, 0.2, bx, { cast: false }); m.userData.k = k; return m; });
    t.userData.L = L; return t; };
  const setLamp = (t, on) => t.userData.L.forEach((m) => { m.material = m.userData.k === on ? lamp[on] : lamp.off; });
  const SIGNS = [];
  const bienTex = (kind, txt) => cv(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = INK;
    const T_ = (s, y, col, fs) => { g.fillStyle = col; g.font = `900 ${fs}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = fs; while (g.measureText(s).width > w * 0.66 && f > 10) { f -= 2; g.font = `900 ${f}px Arial, sans-serif`; } g.fillText(s, w / 2, y); };
    if (kind === 'stop') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g[i ? 'lineTo' : 'moveTo'](128 + 112 * Math.cos(a), 128 + 112 * Math.sin(a)); } g.closePath(); g.fillStyle = '#d2372f'; g.fill(); g.stroke(); T_(txt || 'STOP', 132, '#fff', 74); }
    else if (kind === 'tri') { g.beginPath(); g.moveTo(128, 18); g.lineTo(240, 228); g.lineTo(16, 228); g.closePath(); g.fillStyle = '#f6c531'; g.fill(); g.stroke(); T_(txt || '!', 160, INK, 110); }
    else if (kind === 'round') { g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.beginPath(); g.arc(128, 128, 92, 0, 7); g.lineWidth = 24; g.strokeStyle = '#d2372f'; g.stroke(); T_(txt || '30', 134, INK, 96); }
    else if (kind === 'blue') { g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = '#2f6fc0'; g.fill(); g.stroke(); T_(txt || '↑', 132, '#fff', 130); }
    else { g.fillStyle = kind === 'green' ? '#2f8a5a' : '#fff'; g.beginPath(); g.roundRect(14, 50, 228, 156, 16); g.fill(); g.stroke(); T_(txt || 'SLOW', 130, kind === 'green' ? '#fff' : INK, 66); }
  });
  const KINDS = [['stop'], ['tri', '!'], ['round', '30'], ['blue', '↑'], ['rect', 'SLOW'], ['round', '20'], ['tri', '?'], ['green', 'EXIT'], ['rect', 'NO U-TURN'], ['blue', '→'], ['rect', 'YIELD'], ['round', '10'], ['rect', 'LOOK LEFT'], ['rect', 'LOOK RIGHT'], ['tri', '!!'], ['rect', 'KEEP CALM']];
  const bien = (g, x, z, ry, kind, txt, hgt = 2.5, s = 1) => { const t = new THREE.Group(); t.position.set(x, 0.16, z); t.rotation.y = ry; g.add(t);
    add(new THREE.CylinderGeometry(0.05, 0.06, hgt + 0.4, 6), M.steel, 0, (hgt + 0.4) / 2, 0, t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95 * s, 0.95 * s), new THREE.MeshBasicMaterial({ map: P.tex(bienTex(kind, txt)), transparent: true, alphaTest: 0.5 })); m.position.set(0, hgt, 0.07); m.castShadow = true; t.add(m);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.8 * s, 0.8 * s), M.steel); bk.position.set(0, hgt, 0.05); bk.rotation.y = Math.PI; t.add(bk);
    SIGNS.push(t); return t; };

  // Ngã tư A: 4 đèn + vài biển (gỡ dần theo trạng thái)
  const gearA = new THREE.Group(); world.add(gearA);
  const e = RW + 0.8;
  const lightsA = [denTH(gearA, e, e, Math.PI), denTH(gearA, -e, -e, 0), denTH(gearA, -e, e, Math.PI / 2), denTH(gearA, e, -e, -Math.PI / 2)];
  lightsA.forEach((t, i) => setLamp(t, i < 2 ? 'g' : 'r'));
  bien(gearA, e + 1.6, e + 0.3, Math.PI, 'stop'); bien(gearA, -e - 1.6, -e - 0.3, 0, 'round', '30'); bien(gearA, -e - 0.3, e + 1.6, Math.PI / 2, 'tri', '!'); bien(gearA, e + 0.3, -e - 1.6, -Math.PI / 2, 'rect', 'SLOW');
  // Ngã tư B: "cây thông Noel" — 6 đèn, 40 biển, mũi tên nhấp nháy, camera, hàng rào
  const gearB = new THREE.Group(); gearB.position.x = XB; world.add(gearB);
  const lightsB = [denTH(gearB, e, e, Math.PI, -2.6), denTH(gearB, -e, -e, 0, -2.6), denTH(gearB, -e, e, Math.PI / 2, -2.6), denTH(gearB, e, -e, -Math.PI / 2, -2.6), denTH(gearB, e + 6, e, Math.PI), denTH(gearB, -e - 6, -e, 0)];
  let ki = 0; const signsB = [];
  for (const sz of [-1, 1]) for (let i = 0; i < 20; i++) { // 40 biển dọc hai bên đường chính, quay về phía xe tới (từ -x)
    const x = -52 + i * 2.3, k = KINDS[ki % KINDS.length], num = ki + 1; ki++;
    const hgt = 2.2 + (i % 3) * 0.75, t = bien(gearB, x, sz * (RW + 0.55), -Math.PI / 2, k[0], k[1], hgt, 1.05); signsB.push(t);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: P.tex(cv(128, 76, (g, w, h) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = INK; g.font = '900 50px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('No.' + num, w / 2, h / 2 + 3); })) }));
    tag.position.set(0, hgt - 0.72, 0.075); t.add(tag);
  }
  const arrows = []; for (let i = 0; i < 6; i++) { const m = add(box(1.5, 0.9, 0.12), basic('#ffd23a'), -8 - i * 2.2, 5.6, -RW - 0.6, gearB, { cast: false }); const tip = add(new THREE.ConeGeometry(0.75, 0.9, 3), basic('#ffd23a'), 1.1, 0, 0, m, { cast: false }); tip.rotation.z = -Math.PI / 2; add(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 6), M.pole, 0, -3.0, 0, m); arrows.push(m); }
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * (e + 2.4), 0.16, -s * e); gearB.add(c); add(new THREE.CylinderGeometry(0.07, 0.09, 5.4, 6), M.pole, 0, 2.7, 0, c); add(box(0.7, 0.36, 0.36), M.white, s * -0.3, 5.3, 0, c); add(new THREE.CylinderGeometry(0.12, 0.14, 0.2, 10), M.dark, s * -0.72, 5.3, 0, c).rotation.z = Math.PI / 2; }
  for (const sz of [-1, 1]) for (let i = 0; i < 16; i++) { const x = (i < 8 ? -1 : 1) * (RW + SW + 1 + (i % 8) * 2); const f = add(box(1.9, 0.9, 0.08), M.yellow, x, 0.75, sz * (RW + 0.25), gearB); add(box(1.9, 0.12, 0.1), M.dark, 0, 0.1, 0, f); for (const k of [-0.8, 0.8]) add(box(0.08, 1.1, 0.08), M.dark, k, -0.1, 0, f); }

  // ---------- băng rôn DEATH SQUARE ----------
  const banner = new THREE.Group(); banner.position.set(0, 0, RW + SW - 0.4); world.add(banner);
  { const c = cv(1024, 256, (g, w, h) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '900 64px Georgia, serif'; g.fillText('WELCOME TO', w / 2, 72); g.fillStyle = '#c8342c'; g.font = '900 104px Georgia, serif'; g.fillText('DEATH SQUARE', w / 2, 166); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.1, 20, 4), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c), side: THREE.DoubleSide })); m.position.set(0, 5.0, 0); m.rotation.y = Math.PI; m.castShadow = true; banner.add(m); banner.userData.cloth = m; banner.userData.base = Float32Array.from(m.geometry.attributes.position.array);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.09, 0.11, 6.4, 8), M.pole, s * 4.4, 3.2, 0, banner); }

  // ---------- thang + đèn bị gỡ (cảnh mở đầu) ----------
  const ladder = new THREE.Group(); world.add(ladder);
  { for (const s of [-1, 1]) add(box(0.09, 4.2, 0.09), M.yellow, s * 0.32, 2.1, 0, ladder); for (let i = 0; i < 9; i++) add(box(0.64, 0.07, 0.07), M.yellow, 0, 0.45 + i * 0.42, 0, ladder); }
  const loose = new THREE.Group(); world.add(loose); // hộp đèn rời đang bị giật ra
  { add(box(0.56, 1.5, 0.4), M.dark, 0, 0, 0, loose); add(box(0.66, 0.1, 0.5), M.yellow, 0, 0.8, 0, loose); ['#ff4a3a', '#5a4a2a', '#2a4a3a'].forEach((c, i) => add(new THREE.SphereGeometry(0.17, 12, 10), basic(c), 0, 0.46 - i * 0.46, 0.2, loose, { cast: false })); const w = add(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), M.red, 0.1, -1.1, 0, loose); w.rotation.z = 0.5; }
  const pile = new THREE.Group(); world.add(pile); // đống biển đã gỡ
  { ['stop', 'round', 'tri', 'rect', 'blue'].forEach((k, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: P.tex(bienTex(k)), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set((i - 2) * 0.5, 0.25 + i * 0.07, (i % 2) * 0.4); m.rotation.set(-1.35 + i * 0.05, 0, i * 0.7); m.castShadow = true; pile.add(m); });
    for (let i = 0; i < 3; i++) { const p = add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), M.steel, 0.4 * i - 0.3, 0.26 + i * 0.1, -0.5, pile); p.rotation.z = Math.PI / 2; p.rotation.y = i * 0.25; } }

  // ---------- xe cộ ----------
  const banh = (g, x, z, r) => { const w = add(new THREE.CylinderGeometry(r, r, 0.3, 14), M.tyre, x, r, z, g); w.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.32, 10), M.steel, 0, 0, 0, w); return w; };
  /** xe con, đầu xe hướng +x; cabin hở (không kính) để thấy tài xế là card 2D đặt bên trong */
  const xeCon = (col, taxi) => { const g = new THREE.Group(); world.add(g); const m = flat(col);
    add(box(4.2, 0.62, 1.8), m, 0, 0.72, 0, g); add(box(1.2, 0.25, 1.7), m, 1.45, 1.1, 0, g); add(box(0.9, 0.3, 1.7), m, -1.6, 1.12, 0, g);
    add(box(2.0, 0.1, 1.72), m, -0.25, 1.86, 0, g); for (const [x, z] of [[0.72, 0.84], [0.72, -0.84], [-1.22, 0.84], [-1.22, -0.84]]) add(box(0.09, 0.82, 0.09), m, x, 1.44, z, g);
    for (const s of [-1, 1]) { add(box(0.18, 0.2, 0.42), basic('#fff6c8'), 2.1, 0.86, s * 0.6, g, { cast: false }); add(box(0.1, 0.18, 0.36), basic('#e23a2a'), -2.1, 0.9, s * 0.62, g, { cast: false }); }
    add(box(0.16, 0.2, 1.84), M.dark, 2.08, 0.5, 0, g); add(box(0.16, 0.2, 1.84), M.dark, -2.08, 0.5, 0, g);
    for (const x of [1.3, -1.3]) for (const z of [0.86, -0.86]) banh(g, x, z, 0.36);
    if (taxi) { add(box(0.6, 0.24, 0.3), basic('#fbf6e6'), -0.25, 2.03, 0, g); for (let i = -4; i < 4; i++) for (const z of [0.905, -0.905]) add(box(0.22, 0.2, 0.02), i % 2 ? M.dark : M.white, i * 0.44 + 0.2, 0.86, z, g, { cast: false }); }
    return g; };
  const xeBuyt = () => { const g = new THREE.Group(); world.add(g); const m = flat('#3f7fc8');
    add(box(9.6, 2.5, 2.5), m, 0, 1.75, 0, g); add(box(9.7, 0.3, 2.56), M.white, 0, 1.3, 0, g); add(box(9.2, 0.14, 2.3), flat('#2f5f98'), 0, 3.05, 0, g);
    for (const z of [1.26, -1.26]) for (let i = 0; i < 6; i++) add(box(1.2, 0.95, 0.03), M.glass, -3.6 + i * 1.42, 2.25, z, g, { cast: false });
    add(box(0.03, 1.2, 2.2), M.glass, 4.81, 2.1, 0, g, { cast: false }); add(box(0.06, 0.34, 1.5), basic('#ffd23a'), 4.82, 2.82, 0, g, { cast: false });
    for (const s of [-1, 1]) add(box(0.1, 0.24, 0.5), basic('#fff6c8'), 4.82, 0.86, s * 0.85, g, { cast: false });
    add(box(0.2, 0.3, 2.56), M.dark, 4.8, 0.55, 0, g);
    for (const x of [3.2, -3.0]) for (const z of [1.15, -1.15]) banh(g, x, z, 0.5); return g; };
  const xeTai = () => { const g = new THREE.Group(); world.add(g);
    add(box(2.3, 2.3, 2.5), flat('#d2472f'), 2.9, 1.75, 0, g); add(box(5.6, 2.9, 2.6), flat('#e9e4d6'), -1.2, 2.05, 0, g); add(box(8.2, 0.3, 2.3), M.dark, 0, 0.55, 0, g);
    add(box(0.03, 0.95, 2.1), M.glass, 4.06, 2.25, 0, g, { cast: false }); add(box(0.24, 0.5, 2.5), M.steel, 4.1, 0.75, 0, g);
    for (const s of [-1, 1]) add(box(0.1, 0.24, 0.5), basic('#fff6c8'), 4.22, 0.8, s * 0.85, g, { cast: false });
    add(box(0.1, 0.9, 0.1), M.steel, 3.3, 3.3, 1.1, g);
    for (const x of [3.0, -1.6, -3.0]) for (const z of [1.15, -1.15]) banh(g, x, z, 0.52); return g; };
  const V = { truck: xeTai(), bus: xeBuyt(), taxi: xeCon('#f2c531', true), don: xeCon('#2f3a55'), bill: xeCon('#7fae6a'), c1: xeCon('#c8342c'), c2: xeCon('#e9e4d6'), c3: xeCon('#5aa0d0'), c4: xeCon('#8a6ac8') };

  // ---------- trạng thái theo khung hình ----------
  const HIDE = [-999, -50, 0];
  const state = (S, f) => {
    linesA.visible = !S.noLines;
    gearA.visible = S.gearA !== 'gone';
    lightsA.forEach((t, i) => { t.visible = !(S.gearA === 'hook' && i === 0); });
    const ph = Math.floor(f / 45) % 2; lightsB.forEach((t, i) => setLamp(t, S.redB ? 'r' : (i % 2 === ph ? 'g' : 'r')));
    arrows.forEach((m, i) => { m.visible = (Math.floor(f / 5) + i) % 3 !== 0; });
    banner.visible = !!S.banner;
    if (banner.visible) { const pa = banner.userData.cloth.geometry.attributes.position, b = banner.userData.base; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(f * 0.16 + b[i * 3] * 1.3) * 0.12 * (1 - Math.abs(b[i * 3]) / 4.2)); pa.needsUpdate = true; }
    const put = (g, v) => { if (!v) { g.position.set(...HIDE); return; } g.position.set(v.x, v.y || 0, v.z); g.rotation.set(v.rx || 0, v.ry || 0, v.rz || 0); };
    put(ladder, S.ladder); put(loose, S.loose); put(pile, S.pile);
    for (const k in V) { const v = S.cars && S.cars[k]; if (!v) { V[k].position.set(...HIDE); continue; } V[k].position.set(v.x, (v.bob || 0), v.z); V[k].rotation.set(0, v.ry || 0, v.rz || 0); }
  };
  return { state };
}
