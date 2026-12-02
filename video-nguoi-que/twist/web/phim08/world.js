// Thế giới phim 08 "The wall full of holes": cánh đồng trên vách đá, biển ở phía bắc (-z).
// Tường chạy dọc mép vách ở z = WZ. Ruộng của "our guy" là x < 0 (tường có khe), của đối thủ là x > 0 (tường đặc).
export const WZ = -10, EDGE = -12.5, WH = 1.55, LEN = 17;

export function build(E) {
  const { THREE, world, add, box, tbox, toon, P, grad } = E;
  const INK = '#241726', rng = P.rng(808);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const flat = (c) => toon({ color: c });
  const texMat = (c, rx = 1, ry = 1, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c, rx, ry), ...o });

  // ---------- chất liệu ----------
  const co = cv(256, 256, (g, w, h) => { g.fillStyle = '#6fa544'; g.fillRect(0, 0, w, h); const r = P.rng(6); for (let i = 0; i < 700; i++) { g.strokeStyle = ['#5c9438', '#86b85a', '#7aad4c', '#4f8a30'][i % 4]; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y - 6 - r() * 8); g.stroke(); } for (let i = 0; i < 14; i++) { g.fillStyle = ['#f4efe2', '#f2c531', '#e2607a'][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 2.4, 0, 7); g.fill(); } });
  const da = cv(256, 256, (g, w, h) => { g.fillStyle = '#8a8478'; g.fillRect(0, 0, w, h); const r = P.rng(4); for (let i = 0; i < 26; i++) { g.strokeStyle = r() > 0.5 ? '#6e685e' : '#a39c8e'; g.lineWidth = 2 + r() * 5; g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 50; y += 46; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? '#9a9488' : '#7a7468'; g.fillRect(r() * w, r() * h, 8 + r() * 26, 4 + r() * 10); } });
  const xay = cv(512, 256, (g, w, h) => { g.fillStyle = '#d9d2c2'; g.fillRect(0, 0, w, h); const r = P.rng(12); for (let j = 0; j < 4; j++) { let x = j % 2 ? -40 : 0; while (x < w) { const ww = 70 + r() * 50; g.fillStyle = ['#cfc7b6', '#e2dccd', '#c4bcab', '#d6cfbf'][Math.floor(r() * 4)]; g.fillRect(x, j * 64, ww, 64); g.strokeStyle = '#8f8878'; g.lineWidth = 5; g.strokeRect(x, j * 64, ww, 64); g.fillStyle = '#ffffff30'; g.fillRect(x + 5, j * 64 + 5, ww - 10, 8); x += ww; } } });
  const M = { co: texMat(co, 70, 70), da: texMat(da, 1, 1), xay: texMat(xay, 1, 1), bien: flat('#2f7fa8'), bien2: flat('#4fa0c4'), bot: flat('#eef6fa'), dat: flat('#b8a078'), len: flat('#f4efe6'), len2: flat('#e6dfd2'), den: flat('#2e2a30'), go: flat('#7a5434'), mai: flat('#b08a4a'), voi: flat('#f1ece0'), do: flat('#c8342c') };
  const STONE = ['#9a968c', '#8a8478', '#a8a296', '#7c766c', '#b0aa9c'].map(flat);

  // ---------- đất, vách đá, biển ----------
  add(new THREE.PlaneGeometry(600, 300), M.co, 0, 0, EDGE + 150, world, { cast: false }).rotation.x = -Math.PI / 2;
  add(tbox(600, 16, 3, 4), M.da, 0, -8, EDGE - 1.5, world, { cast: false });
  for (let i = 0; i < 40; i++) { const x = -90 + i * 4.6 + rng() * 2, s = 1 + rng() * 1.6; const m = add(new THREE.DodecahedronGeometry(s, 0), STONE[i % 5], x, -1 - rng() * 9, EDGE - 2.6 - rng() * 1.5, world, { cast: false }); m.rotation.set(rng() * 3, rng() * 3, rng() * 3); }
  add(new THREE.PlaneGeometry(1600, 900), M.bien, 0, -15, EDGE - 450, world, { cast: false }).rotation.x = -Math.PI / 2;
  const waves = []; for (let i = 0; i < 46; i++) { const m = add(box(5 + rng() * 9, 0.05, 0.5), M.bot, -110 + rng() * 220, -14.95, EDGE - 6 - rng() * 150, world, { cast: false }); m.userData.x0 = m.position.x; m.userData.ph = rng() * 6.28; waves.push(m); }
  // mũi đất xa + hải đăng + mấy hòn đảo
  for (const [x, z, w, h] of [[95, -70, 70, 22], [-120, -110, 90, 30], [20, -260, 60, 16], [-40, -200, 30, 10]]) { add(box(w, h + 15, w * 0.5), M.da, x, (h - 15) / 2, z, world, { cast: false }); add(box(w + 1, 1.2, w * 0.5 + 1), flat('#7aa64c'), x, h + 0.6, z, world, { cast: false }); }
  { const g = new THREE.Group(); g.position.set(88, 22, -62); world.add(g); add(new THREE.CylinderGeometry(1.5, 2.2, 13, 12), M.voi, 0, 6.5, 0, g); for (const y of [3.5, 9]) add(new THREE.CylinderGeometry(1.75, 1.9, 2, 12), M.do, 0, y, 0, g, { cast: false }); add(new THREE.CylinderGeometry(1.9, 1.9, 0.4, 12), M.den, 0, 13.2, 0, g); add(new THREE.CylinderGeometry(1.2, 1.2, 1.8, 10), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 14.3, 0, g, { cast: false }); add(new THREE.ConeGeometry(1.8, 1.6, 10), M.do, 0, 16, 0, g); }
  // lối đi chia đôi ruộng + cổng gỗ
  add(box(2.2, 0.04, 80), M.dat, 0, 0.02, WZ + 41, world, { cast: false });
  { const g = new THREE.Group(); g.position.set(0, 0, WZ); world.add(g); for (const s of [-1, 1]) add(box(0.22, 1.7, 0.22), M.go, s * 1.0, 0.85, 0, g); for (const y of [0.45, 0.85, 1.25]) add(box(1.9, 0.12, 0.08), M.go, 0, y, 0, g); const d = add(box(2.1, 0.1, 0.08), M.go, 0, 0.85, 0.02, g); d.rotation.z = 0.5; }
  // hai căn nhà đá mái rạ phía sau máy quay và ở xa
  const nha = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g); add(box(6.5, 2.8, 4.2), M.voi, 0, 1.4, 0, g); const r = add(new THREE.CylinderGeometry(0.01, 3.1, 2.4, 4, 1), M.mai, 0, 4.0, 0, g); r.rotation.y = Math.PI / 4; r.scale.set(1.55, 1, 1.0); add(box(0.9, 1.8, 0.1), M.go, -1.2, 0.9, 2.12, g, { cast: false }); for (const s of [0.6, 2.2]) add(box(0.8, 0.8, 0.1), flat('#3a5068'), s, 1.6, 2.12, g, { cast: false }); add(box(0.7, 1.6, 0.7), M.da, 2.4, 4.3, 0, g); return g; };
  nha(-24, 14, 0.5); nha(26, 20, -0.6); nha(-52, -2, 1.0);
  // cỏ bụi, đá lăn, hoa
  for (let i = 0; i < 170; i++) { const x = (rng() - 0.5) * 120, z = WZ + 1 + rng() * 60; if (Math.abs(x) < 1.6) continue; const s = 0.25 + rng() * 0.35, t = add(new THREE.ConeGeometry(0.16 * s * 3, 0.9 * s, 5), flat(['#5c9438', '#86b85a', '#4f8a30'][i % 3]), x, 0.4 * s, z, world, { cast: false }); t.rotation.z = (rng() - 0.5) * 0.5; }
  for (let i = 0; i < 26; i++) { const x = (rng() - 0.5) * 100, z = WZ + 2 + rng() * 50, s = 0.2 + rng() * 0.5; const m = add(new THREE.DodecahedronGeometry(s, 0), STONE[i % 5], x, s * 0.4, z, world); m.rotation.set(rng() * 3, rng() * 3, rng() * 3); m.scale.y = 0.6; }

  // ---------- tường có khe (bên trái): từng viên đá xếp khan, chừa lỗ ----------
  const stones = [];
  { const r = P.rng(21); for (let row = 0; row < 6; row++) { let x = -LEN - 1 + (row % 2) * 0.3; while (x < -1.3) { const w = 0.42 + r() * 0.34, h = 0.22 + r() * 0.06, d = 0.36 + r() * 0.14;
        if (r() > 0.13) { const m = add(new THREE.DodecahedronGeometry(0.5, 0), STONE[Math.floor(r() * 5)], x + w / 2, 0.14 + row * 0.26, WZ + (r() - 0.5) * 0.08, world); m.scale.set(w * 1.15, h * 1.25, d * 1.2); m.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); m.userData.p0 = m.position.clone(); m.userData.ph = r() * 6.28; stones.push(m); }
        x += w + 0.1 + r() * 0.16; } }
    // đống đá chờ xếp
    for (let i = 0; i < 12; i++) { const m = add(new THREE.DodecahedronGeometry(0.24, 0), STONE[i % 5], -5.2 + (i % 4) * 0.42, 0.14 + Math.floor(i / 4) * 0.24, WZ + 2.4 + (i % 3) * 0.3, world); m.scale.set(1.2, 0.7, 1); m.rotation.y = i; } }

  // ---------- tường đặc (bên phải): ba đoạn, mỗi đoạn có trục xoay ở chân để đổ rạp về phía đất liền ----------
  const segs = [];
  for (let i = 0; i < 3; i++) { const L = (LEN - 0.4) / 3, cx = 1.3 + L / 2 + i * L, g = new THREE.Group(); g.position.set(cx, 0, WZ + 0.24); world.add(g);
    add(tbox(L - 0.06, WH, 0.48, 1), M.xay, 0, WH / 2, -0.24, g); add(box(L, 0.16, 0.62), flat('#c4bcab'), 0, WH + 0.08, -0.24, g); segs.push(g); }
  // xô vữa, bay, thước của đối thủ
  { const g = new THREE.Group(); g.position.set(4.6, 0, WZ + 1.6); world.add(g); add(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 12), flat('#8f98a4'), 0, 0.21, 0, g); add(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), flat('#b9b2a4'), 0, 0.4, 0, g, { cast: false }); add(box(1.6, 0.05, 0.12), flat('#f2c531'), 1.0, 0.03, 0.3, g); }

  // ---------- cừu ----------
  const cuu = () => { const g = new THREE.Group(); world.add(g);
    const b = add(new THREE.SphereGeometry(0.42, 12, 10), M.len, 0, 0.72, 0, g); b.scale.set(1.35, 1, 1.0);
    for (const [x, y, z] of [[-0.3, 0.98, 0.12], [0.2, 1.02, -0.12], [0.02, 0.98, 0.2], [-0.42, 0.74, -0.1], [0.36, 0.8, 0.12]]) add(new THREE.SphereGeometry(0.22, 8, 7), M.len2, x, y, z, g);
    const hd = add(new THREE.SphereGeometry(0.19, 10, 8), M.den, 0.62, 0.86, 0, g); hd.scale.set(1.15, 1, 0.85); for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.07, 6, 5), M.den, 0.56, 0.98, s * 0.17, g).scale.set(0.8, 0.5, 1.4); add(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0.76, 0.9, s * 0.09, g, { cast: false }); }
    add(new THREE.SphereGeometry(0.1, 6, 5), M.len, 0.5, 1.02, 0, g);
    g.userData.legs = [[0.3, 0.14], [0.3, -0.14], [-0.3, 0.14], [-0.3, -0.14]].map(([x, z]) => add(new THREE.CylinderGeometry(0.045, 0.045, 0.44, 6), M.den, x, 0.22, z, g)); return g; };
  const flock = Array.from({ length: 18 }, cuu);

  // ---------- trạng thái ----------
  const state = (S, f) => {
    const t = f / 30, gio = S.gio || 0; // gio 0..1: sức gió
    for (const m of waves) { m.position.x = m.userData.x0 + Math.sin(t * (0.5 + gio) + m.userData.ph) * (1.5 + gio * 3); m.scale.y = 1 + gio * 3; }
    M.bien.color.set(S.bien || '#2f7fa8');
    for (const m of stones) { const p = m.userData.p0, k = gio * 0.012; m.position.set(p.x + Math.sin(f * 1.7 + m.userData.ph) * k, p.y + Math.abs(Math.sin(f * 2.3 + m.userData.ph)) * k, p.z + Math.cos(f * 1.3 + m.userData.ph) * k); }
    segs.forEach((g, i) => { const k = Math.max(0, Math.min(1, (S.do || 0) * 1.3 - i * 0.15)), e = k * k; g.rotation.x = e * (Math.PI / 2 - 0.04); g.position.y = e * 0.04; });
    flock.forEach((g, i) => { const v = S.cuu && S.cuu[i]; if (!v) { g.position.set(0, -60, 0); return; } g.position.set(v.x, v.y || 0, v.z); g.rotation.set(0, v.ry || 0, v.rz || 0);
      const w = v.buoc ? Math.sin(f * 0.6 + i) * 0.5 : 0; g.userData.legs.forEach((l, k) => { l.rotation.z = (k % 2 ? -1 : 1) * (k < 2 ? 1 : -1) * w; }); });
  };
  return { state };
}
