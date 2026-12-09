// Thế giới phim 12 "Ladder Man": làng tuyết bên hồ đóng băng, đảo nhỏ có tháp chuông ở phía bắc (-z).
// Bờ làng ở z > 0, mặt băng từ z = 0 tới đảo. Our guy bò trên thang ở làn x = -2.5, đối thủ kéo xe trượt ở làn x = +2.5.
export const DAO_Z = -42, BO_DAO = -34.5, LAN_TA = -2.5, LAN_DT = 2.5;
export const PBR = false; // bản vẽ tay: màu phẳng rực + viền mực
export const TWO_TONE = true;

export function build(E) {
  const { THREE, world, add, box, tbox, P, grad } = E;
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const flat = (c, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, color: c, ...o });
  const veTam = (base, seed, n = 46, a = 0.07) => cv(160, 160, (g, w, h) => { const r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.globalAlpha = 0.04 + r() * a; g.fillStyle = r() < 0.5 ? '#ffffff' : '#20123a'; const x = r() * w, y = r() * h, L = 14 + r() * 40, t = 3 + r() * 7; for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, L, t, r() * 0.5 - 0.25, 0, 6.3); g.fill(); } } g.globalAlpha = 1; });
  const ve = (c, rx = 1, ry = 1, seed = 7, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(veTam(c, seed), rx, ry), ...o });
  const lump = (r, detail, amp, freq, seed) => { const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * freq + seed) * Math.cos(v.y * freq * 1.3 + seed * 2) + Math.sin(v.z * freq * 0.9 + seed * 3) * 0.6; v.multiplyScalar(1 + amp * n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; };
  const Gop = () => { const pos = [], nor = [], col = [], c = new THREE.Color(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), e = new THREE.Euler(), qq = new THREE.Quaternion(), sc = new THREE.Vector3();
    return { them(geo, x, y, z, sx, sy, sz, rx, ry, rz, mau) { m4.compose(v.set(x, y, z), qq.setFromEuler(e.set(rx, ry, rz)), sc.set(sx, sy, sz)); n3.getNormalMatrix(m4); c.set(mau); const gp = geo.attributes.position, gn = geo.attributes.normal;
        for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(gn, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } },
      luoi(par = world) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        return add(g, new THREE.MeshToonMaterial({ gradientMap: grad, vertexColors: true }), 0, 0, 0, par, { cast: true }); } }; };
  const nam = (m) => { m.rotation.x = -Math.PI / 2; return m; };
  const sang = (w, h, op) => { const tex = P.tex(cv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,224,150,1)'); gr.addColorStop(0.5, 'rgba(255,170,70,0.45)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), 1, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.userData.ndSkip = true; world.add(m); return m; };

  const M = { tuyet: ve('#eef2f8', 60, 50, 3), tuyetToi: ve('#dde6f2', 4, 4, 4), go: ve('#8a5f3a', 1, 1, 13), goSang: ve('#c8955a', 1, 1, 14), goToi: flat('#5a3e26'), da: ve('#9aa0a8', 1, 1, 15),
    sat: flat('#8c949e'), satToi: flat('#4a5058'), do: ve('#c0392f', 1, 1, 17), vang: flat('#f2c14e'), trang: flat('#fbf8f0'), kinh: flat('#ffd98a', { emissive: '#6a4a10' }), cua: flat('#5a3a26'),
    thong: ['#2f6a4a', '#3a7a52', '#28583f'].map((c) => c), mai: [ve('#a34a3a', 2, 2, 19), ve('#3f5a8a', 2, 2, 21), ve('#4a7a5a', 2, 2, 23), ve('#8a4a6a', 2, 2, 25)],
    tuong: [ve('#f1e6cf', 2, 1, 27), ve('#e8c87a', 2, 1, 29), ve('#d8dfe6', 2, 1, 31), ve('#e9b4a0', 2, 1, 33)], dong: flat('#c9973a', { emissive: '#3a2408' }) };

  // ---------- đất tuyết, mặt băng, bờ ----------
  nam(add(new THREE.PlaneGeometry(900, 700), M.tuyet, 0, 0, 0, world, { cast: false }));
  const BANG = cv(512, 512, (g, w, h) => { const r = P.rng(41); g.fillStyle = '#bfe0ee'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.05 + r() * 0.12; g.fillStyle = r() < 0.6 ? '#ffffff' : '#6aa6c6'; g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 90, 4 + r() * 10, r() * 0.4 - 0.2, 0, 6.3); g.fill(); }
    g.globalAlpha = 0.35; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; for (let i = 0; i < 14; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; });
  const matBang = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(BANG, 14, 10) });
  nam(add(new THREE.PlaneGeometry(240, 150), matBang, 0, 0.02, -75.2, world, { cast: false }));
  // vệt tuyết phủ trên băng
  { const r = P.rng(5); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 70, z = -3 - r() * 60; if (Math.abs(x) < 5 && z > BO_DAO) continue; const m = nam(add(new THREE.CircleGeometry(1, 20), M.tuyetToi, x, 0.03 + i * 0.0005, z, world, { cast: false })); m.scale.set(2 + r() * 5, 0.6 + r() * 1.4, 1); m.rotation.z = r(); } }
  // bờ tuyết ụ lên dọc mép hồ
  { const G = Gop(), r = P.rng(8), u = lump(1, 2, 0.12, 2.4, 3); for (let x = -70; x < 70; x += 2.2) G.them(u, x + r(), 0, 0.6 + r() * 0.6, 1.6 + r(), 0.35 + r() * 0.35, 1.0 + r() * 0.6, 0, r() * 3, 0, r() < 0.5 ? '#f4f7fb' : '#e6edf6'); G.luoi(); }

  // ---------- cây thông phủ tuyết (tầng nón + mũ tuyết + thân) ----------
  const non = new THREE.ConeGeometry(1, 1, 9).toNonIndexed(), than = new THREE.CylinderGeometry(0.12, 0.16, 1, 6).toNonIndexed();
  const thongG = Gop(), rr = P.rng(909);
  const thong = (G, x, z, h, y = 0) => { const mau = M.thong[Math.floor(rr() * 3)]; G.them(than, x, y + h * 0.12, z, h * 0.6, h * 0.25, h * 0.6, 0, 0, 0, '#5a3a24');
    for (let k = 0; k < 4; k++) { const r = h * (0.36 - k * 0.075), yy = y + h * (0.28 + k * 0.17); G.them(non, x, yy + h * 0.13, z, r, h * 0.3, r, 0, k, 0, mau); G.them(non, x, yy + h * 0.2, z, r * 0.7, h * 0.14, r * 0.7, 0, k + 0.5, 0, '#f4f7fb'); } };
  for (let i = 0; i < 60; i++) { const x = -70 + rr() * 140, z = 22 + rr() * 30; thong(thongG, x, z, 5 + rr() * 4); }
  for (const [x, z, h] of [[-16, 5, 5.5], [-21, 9, 6.5], [15, 6, 5], [22, 4, 6], [-30, 4, 6.5], [30, 9, 7], [-8.5, 15, 6], [9, 16, 6.5], [-26, 14, 7], [26, 16, 7], [-12, 3.6, 3.8], [12.5, 3.4, 4.2]]) thong(thongG, x, z, h);
  // đồi tuyết xa và rừng ở bờ bên kia
  for (let i = 0; i < 45; i++) thong(thongG, -110 + i * 5 + rr() * 2, -95 - rr() * 10, 6 + rr() * 4);
  thongG.luoi();
  [[-120, -220, 90, 45], [10, -260, 130, 70], [140, -220, 90, 50], [-40, -330, 200, 95]].forEach(([x, z, r, h], i) => { const m = add(lump(1, 3, 0.07, 3, i), ve(i % 2 ? '#e4ecf6' : '#d4e0ee', 3, 3, 40 + i), x, -2, z, world, { cast: false }); m.scale.set(r, h, r * 0.5); });

  // ---------- đảo + tháp chuông có đồng hồ ----------
  { const m = add(lump(1, 3, 0.06, 2.5, 7), M.tuyet, 0, -0.9, DAO_Z, world, { cast: false }); m.scale.set(13, 2.6, 8.5);
    const G = Gop(); for (const [x, z, h] of [[-8, -44, 5], [-5, -47, 6.5], [6, -46, 6], [9, -43, 5], [2, -49, 7], [-10, -41, 4.2], [11, -40, 4]]) thong(G, x, z, h, 1.0); G.luoi(); }
  const thap = new THREE.Group(); thap.position.set(0, 0, BO_DAO - 1.6); world.add(thap);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.26, 5.2, 0.26), M.go, sx * 1.0, 2.6, sz * 1.0, thap);
  add(box(2.5, 0.2, 2.5), M.goSang, 0, 2.2, 0, thap); add(box(2.5, 0.2, 2.5), M.goSang, 0, 5.2, 0, thap);
  for (const sz of [-1, 1]) add(box(2.3, 0.12, 0.12), M.go, 0, 1.0, sz * 1.0, thap, { cast: false });
  { const g = new THREE.ConeGeometry(2.1, 1.7, 4); g.rotateY(Math.PI / 4); add(g, M.mai[0], 0, 6.15, 0, thap); const t = new THREE.ConeGeometry(1.7, 0.5, 4); t.rotateY(Math.PI / 4); add(t, M.trang, 0, 6.85, 0, thap, { cast: false }); }
  add(box(0.5, 0.5, 0.06), M.vang, 0, 7.15, 0, thap, { cast: false });
  // chuông đồng (tiện xoay) treo dưới mái, dây thừng thả xuống đất
  const chuong = new THREE.Group(); chuong.position.set(0, 4.95, 0); thap.add(chuong);
  { const pts = [[0, 0], [0.18, -0.02], [0.3, -0.3], [0.34, -0.62], [0.5, -0.86], [0.52, -0.92], [0, -0.92]].map(([x, y]) => new THREE.Vector2(x, y)); add(new THREE.LatheGeometry(pts, 20), M.dong, 0, 0, 0, chuong); add(new THREE.SphereGeometry(0.1, 10, 8), M.satToi, 0, -0.95, 0, chuong); }
  const day = add(new THREE.CylinderGeometry(0.03, 0.03, 4.3, 5), flat('#d9c08a'), 0.25, -2.85, 0.1, chuong, { cast: false });
  // mặt đồng hồ quay về phía làng
  const dhC = cv(256, 256, () => {}), dhT = P.tex(dhC, 1, 1); let dhPhut = -1;
  const veDH = (phut) => { const g = dhC.getContext('2d'); g.clearRect(0, 0, 256, 256); g.fillStyle = '#fbf6e6'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2a1a14'; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
    const h = (11 + phut / 60) / 12 * 6.283, m = phut / 60 * 6.283; g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(h) * 58, 128 - Math.cos(h) * 58); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(m) * 92, 128 - Math.cos(m) * 92); g.stroke(); g.fillStyle = '#c0392f'; g.beginPath(); g.arc(128, 128, 10, 0, 6.3); g.fill(); dhT.needsUpdate = true; };
  { const m = add(new THREE.CircleGeometry(0.75, 32), new THREE.MeshToonMaterial({ gradientMap: grad, map: dhT, transparent: true }), 0, 3.55, 1.08, thap, { cast: false }); m.userData.ndSkip = true; add(new THREE.CircleGeometry(0.86, 32), M.do, 0, 3.55, 1.06, thap, { cast: false }); add(box(1.9, 2.4, 0.08), M.goSang, 0, 3.6, 1.0, thap, { cast: false }); }
  // vạch đích: hai cọc cờ trên bờ đảo
  for (const x of [-4.5, 4.5]) { add(box(0.12, 2.6, 0.12), M.go, x, 1.3, BO_DAO, world); add(box(0.9, 0.55, 0.03), x < 0 ? M.do : M.vang, x + 0.45, 2.3, BO_DAO, world, { cast: false }); }

  // ---------- làng: nhà gỗ mái dốc phủ tuyết, đèn cửa sổ, ống khói ----------
  const nha = (x, z, i, ry = 0, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); world.add(g);
    add(tbox(5.4, 2.8, 4.4, 2), M.tuong[i % 4], 0, 1.4, 0, g);
    const sh = new THREE.Shape(); sh.moveTo(-2.75, 0); sh.lineTo(2.75, 0); sh.lineTo(0, 2.3); const mai = add(new THREE.ExtrudeGeometry(sh, { depth: 6.0, bevelEnabled: false }), M.mai[i % 4], 3.0, 2.8, 0, g); mai.rotation.y = -Math.PI / 2;
    const sh2 = new THREE.Shape(); sh2.moveTo(-2.95, 0.12); sh2.lineTo(2.95, 0.12); sh2.lineTo(0, 2.62); sh2.lineTo(-0.2, 2.62); const t = add(new THREE.ExtrudeGeometry(sh2, { depth: 6.2, bevelEnabled: false }), M.tuyet, 3.1, 2.86, 0, g, { cast: false }); t.rotation.y = -Math.PI / 2; t.scale.set(1, 0.92, 1);
    add(box(0.6, 1.4, 0.6), M.da, 1.6, 4.4, 0.6, g); add(box(0.72, 0.2, 0.72), M.tuyet, 1.6, 5.15, 0.6, g, { cast: false });
    add(box(1.0, 1.9, 0.08), M.cua, 0, 0.95, -2.23, g, { cast: false });
    for (const px of [-1.75, 1.75]) { add(box(1.0, 0.9, 0.08), M.kinh, px, 1.65, -2.23, g, { cast: false }); add(box(1.16, 0.09, 0.1), M.trang, px, 1.65, -2.26, g, { cast: false }); add(box(0.09, 0.9, 0.1), M.trang, px, 1.65, -2.26, g, { cast: false }); add(box(1.2, 0.14, 0.3), M.tuyet, px, 1.15, -2.3, g, { cast: false }); }
    return g; };
  [[-11, 9, 0, 0.05], [-4.5, 12.5, 1, -0.05], [4.0, 12, 2, 0.04], [10.5, 8.6, 3, -0.08], [-18, 13, 2, 0.2], [17, 12.5, 0, -0.2], [-25, 9, 3, 0.3], [24, 8, 1, -0.3]].forEach(([x, z, i, ry]) => nha(x, z, i, ry));
  // lều câu cá nhiều màu kéo lên bờ (năm nay băng mỏng, không ai dám đặt ra hồ)
  [[-8, 3.2, '#3f6fb5'], [-6.2, 3.8, '#e2a33a'], [7, 3.4, '#4fa3a0'], [8.8, 3.9, '#c0392f']].forEach(([x, z, c], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (i - 1.5) * 0.2; world.add(g); add(tbox(1.4, 1.6, 1.3, 1), ve(c, 1, 1, 50 + i), 0, 0.8, 0, g); const m = add(box(1.7, 0.12, 1.6), M.tuyet, 0, 1.7, 0, g, { cast: false }); m.rotation.z = 0.08; add(box(0.5, 0.9, 0.05), M.cua, 0, 0.6, -0.66, g, { cast: false }); });
  // hàng rào gỗ thấp dọc bờ + đèn lồng
  for (const s of [-1, 1]) { for (let x = 5.2; x < 30; x += 2.2) add(box(0.12, 0.9, 0.12), M.go, s * x, 0.45, 1.9, world); for (const y of [0.35, 0.72]) add(box(25, 0.08, 0.06), M.go, s * 17.5, y, 1.9, world, { cast: false }); }
  const DEN = []; for (const x of [-5.2, 5.2, -14, 14]) { add(box(0.12, 2.4, 0.12), M.goToi, x, 1.2, 1.9, world); const l = add(box(0.28, 0.36, 0.28), new THREE.MeshBasicMaterial({ color: '#ffd98a', fog: false }), x, 2.5, 1.9, world, { cast: false }); const q = sang(1.6, 1.6, 0.6); q.position.set(x, 2.5, 1.98); DEN.push(q); }
  // băng rôn vạch xuất phát
  { add(box(0.14, 3.6, 0.14), M.go, -5.2, 1.8, 0.4, world); add(box(0.14, 3.6, 0.14), M.go, 5.2, 1.8, 0.4, world);
    const c = cv(1024, 160, (g) => { g.fillStyle = '#c0392f'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#fbf6e6'; g.fillRect(0, 10, 1024, 8); g.fillRect(0, 142, 1024, 8); g.font = '900 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BELL RACE', 512, 84); });
    const m = add(new THREE.PlaneGeometry(9.6, 1.5), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c, 1, 1), side: THREE.DoubleSide }), 0, 3.0, 0.4, world, { cast: false }); m.rotation.y = Math.PI; }
  // hiên nhà gần bờ: gối đỏ cho con mèo
  add(box(5.2, 0.24, 1.8), M.goSang, -11, 0.12, 9 - 3.1, world); const goi = add(new THREE.SphereGeometry(0.5, 16, 10), ve('#c0392f', 1, 1, 61), -10.0, 0.42, 9 - 3.1, world); goi.scale.set(1.2, 0.36, 0.85);

  // ---------- cái thang 12 feet (3,66 m), nằm dọc hướng đi ----------
  const thang = new THREE.Group(); world.add(thang);
  for (const s of [-1, 1]) add(box(0.09, 0.09, 3.66), M.goSang, s * 0.26, 0.07, 0, thang);
  for (let z = -1.65; z <= 1.66; z += 0.33) add(box(0.52, 0.05, 0.06), M.goSang, 0, 0.1, z, thang, { cast: false });
  // ---------- xe trượt mới: thùng đỏ, càng sắt uốn, đồ nghề chất cao ----------
  const xe = new THREE.Group(); world.add(xe);
  { add(tbox(1.15, 0.36, 2.0, 1), M.do, 0, 0.42, 0, xe); for (const s of [-1, 1]) { add(box(0.07, 0.07, 2.4), M.sat, s * 0.5, 0.06, 0.05, xe); const c = add(new THREE.TorusGeometry(0.22, 0.035, 6, 12, Math.PI), M.sat, s * 0.5, 0.28, -1.15, xe); c.rotation.y = Math.PI / 2; c.rotation.z = Math.PI / 2; for (const z of [-0.6, 0.6]) add(box(0.05, 0.3, 0.05), M.satToi, s * 0.5, 0.2, z, xe); }
    add(box(0.6, 0.45, 0.6), M.goSang, -0.2, 0.83, 0.45, xe); add(box(0.5, 0.36, 0.5), M.go, 0.25, 0.79, -0.3, xe);
    const bao = add(lump(1, 2, 0.1, 3, 2), ve('#a89468', 1, 1, 63), 0.15, 1.15, 0.3, xe); bao.scale.set(0.42, 0.34, 0.5); const bao2 = add(lump(1, 2, 0.1, 3, 5), ve('#6a8f5a', 1, 1, 64), -0.25, 1.1, -0.35, xe); bao2.scale.set(0.36, 0.3, 0.42);
    add(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), M.satToi, 0.4, 1.05, 0.0, xe).rotation.x = Math.PI / 2; add(new THREE.ConeGeometry(0.14, 0.4, 5), M.sat, 0.4, 1.05, -0.85, xe).rotation.x = -Math.PI / 2;   // xà beng đục băng
    add(box(0.7, 0.05, 0.05), M.goToi, 0, 0.42, -1.35, xe, { cast: false }); }
  const thung = []; // dây kéo
  // ---------- lỗ thủng: nước tối, mép băng vỡ lởm chởm, mảnh băng nổi ----------
  const lo = new THREE.Group(); world.add(lo);
  { const sh = new THREE.Shape(), r = P.rng(13); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, R = 1.8 + (r() - 0.5) * 0.7; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * R * 1.2, Math.sin(a) * R); }
    const n = nam(add(new THREE.ShapeGeometry(sh), new THREE.MeshToonMaterial({ gradientMap: grad, color: '#123a58' }), 0, 0.045, 0, lo, { cast: false })); n.receiveShadow = true;
    const v = nam(add(new THREE.RingGeometry(1.9, 2.6, 18, 1), flat('#e6f4fb'), 0, 0.05, 0, lo, { cast: false })); v.scale.set(1.15, 1, 1);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r(), R = 1.2 + r() * 0.7, m = add(box(0.5 + r() * 0.6, 0.12, 0.4 + r() * 0.5), flat(i % 2 ? '#d4ecf6' : '#bfe0ee'), Math.cos(a) * R * 1.15, 0.07, Math.sin(a) * R, lo); m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); } }
  // ---------- vết nứt trên băng: tấm trong suốt vẽ nứt toả nhánh, to dần theo k ----------
  const nutC = cv(512, 512, (g) => { const r = P.rng(77); g.lineCap = 'round'; const nhanh = (x, y, a, L, w, d) => { if (d > 4 || L < 8) return; let x2 = x, y2 = y; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.7; x2 += Math.cos(a) * L / 5; y2 += Math.sin(a) * L / 5; g.lineTo(x2, y2); }
      g.strokeStyle = '#ffffff'; g.lineWidth = w + 4; g.globalAlpha = 0.8; g.stroke(); g.strokeStyle = '#1e4a6a'; g.lineWidth = w; g.globalAlpha = 1; g.stroke(); for (let k = 0; k < 2; k++) if (r() < 0.7) nhanh(x2, y2, a + (r() - 0.5) * 1.6, L * 0.62, w * 0.7, d + 1); nhanh((x + x2) / 2, (y + y2) / 2, a + (r() < 0.5 ? 1 : -1) * (0.6 + r()), L * 0.5, w * 0.6, d + 2); };
    for (let i = 0; i < 9; i++) nhanh(256, 256, i / 9 * 6.283 + r() * 0.4, 120 + r() * 40, 6, 0); });
  const nutTex = P.tex(nutC, 1, 1), NUT = [0, 1, 2, 3, 4].map((i) => { const m = nam(add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: nutTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 - i }), 0, 0.05 + i * 0.002, 0, world, { cast: false })); m.userData.ndSkip = true; return m; });

  // ---------- trạng thái ----------
  const state = (S, f) => {
    const t = f / 30;
    const ta = S.thang; thang.visible = !!ta; if (ta) { thang.position.set(ta.x, ta.y || 0, ta.z); thang.rotation.set(ta.rx || 0, ta.ry || 0, 0); }
    const x = S.xe; xe.visible = !!x; if (x) { xe.position.set(x.x, x.y || 0, x.z); xe.rotation.set(x.rx || 0, x.ry || 0, x.rz || 0); }
    const h = S.lo; lo.visible = !!h; if (h) lo.position.set(h.x, 0, h.z);
    NUT.forEach((m, i) => { const n = (S.nut || [])[i]; m.visible = !!n && n.k > 0.02; if (m.visible) { m.position.x = n.x; m.position.z = n.z; m.scale.set(n.k * 9, n.k * 9, 1); m.rotation.z = i * 1.3; } });
    chuong.rotation.z = S.lac ? 0.45 * Math.sin(t * 7) : 0; chuong.rotation.x = S.lac ? 0.12 * Math.sin(t * 7 + 1) : 0;
    const p = S.phut ?? 40; if (p !== dhPhut) { dhPhut = p; veDH(p); }
    DEN.forEach((q) => { q.visible = !!S.den; });
  };
  return { state };
}
