// Thế giới phim 10 "The stone boat": bờ sông làng quê, sông chảy dọc trục x, bờ làng ở z > 0, bờ bên kia ở z < -24.
// Thuyền đá (bát xi măng) của "our guy" hạ thuỷ ở x ≈ -5, bè gỗ của đối thủ ở x ≈ +4.5, đống bao lúa ở giữa, cầu đá gãy ở x = -17.
export const WY = -0.35, BOAT_X = -5, RAFT_X = 4.6, BRIDGE_X = -17, FAR = -24;
export const PBR = false; // bản vẽ tay: màu phẳng rực + viền mực
export const TWO_TONE = true;

export function build(E) {
  const { THREE, world, add, box, tbox, P, grad } = E;
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const flat = (c, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, color: c, ...o });
  // tấm màu vẽ tay: nền phẳng + vài vệt cọ đậm nhạt
  const veTam = (base, seed) => cv(160, 160, (g, w, h) => { const r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.globalAlpha = 0.05 + r() * 0.07; g.fillStyle = r() < 0.5 ? '#ffffff' : '#20123a'; const x = r() * w, y = r() * h, L = 14 + r() * 40, t = 3 + r() * 7; for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, L, t, r() * 0.5 - 0.25, 0, 6.3); g.fill(); } } g.globalAlpha = 1; });
  const ve = (c, rx = 1, ry = 1, seed = 7, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(veTam(c, seed), rx, ry), ...o });
  const lump = (r, detail, amp, freq, seed) => { const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * freq + seed) * Math.cos(v.y * freq * 1.3 + seed * 2) + Math.sin(v.z * freq * 0.9 + seed * 3) * 0.6; v.multiplyScalar(1 + amp * n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; };
  /** gộp nhiều bản sao của một hình thành một lưới có màu theo đỉnh */
  const Gop = () => { const pos = [], nor = [], col = [], c = new THREE.Color(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), e = new THREE.Euler(), qq = new THREE.Quaternion(), sc = new THREE.Vector3();
    return { them(geo, x, y, z, sx, sy, sz, rx, ry, rz, mau) { const gg = geo.index ? geo.toNonIndexed() : geo; m4.compose(v.set(x, y, z), qq.setFromEuler(e.set(rx, ry, rz)), sc.set(sx, sy, sz)); n3.getNormalMatrix(m4); c.set(mau); const gp = gg.attributes.position, gn = gg.attributes.normal;
        for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(gn, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } },
      luoi(o = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        const m = add(g, new THREE.MeshToonMaterial({ gradientMap: grad, vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, o.cha || world, { cast: !!o.cast }); if (o.khongVien) m.userData.ndSkip = true; return m; } }; };
  const sang = (w, h, op) => { const tex = P.tex(cv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,224,150,1)'); gr.addColorStop(0.45, 'rgba(255,170,70,0.5)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), 1, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide })); m.userData.ndSkip = true; world.add(m); return m; };
  const nam = (m) => { m.rotation.x = -Math.PI / 2; return m; };
  const rr = P.rng(1010);

  const M = { co: ve('#86c84a', 90, 60, 3), bun: ve('#9a7448', 40, 1, 5), cat: ve('#e8d49a', 1, 1, 9), go: ve('#9a6a3e', 1, 1, 13), goSang: ve('#e0b878', 1, 1, 14), goToi: flat('#5a3e26'), da: ve('#b4ada2', 1, 1, 15), daCau: ve('#c9bba0', 1, 1, 16),
    xm: ve('#a9a8a4', 2, 1, 17), xmUot: ve('#7e7f84', 2, 1, 18), tuong1: ve('#f4e8cc', 2, 1, 19), mai1: ve('#c2503c', 2, 2, 21), tuong2: ve('#dfe6ec', 2, 1, 23), mai2: ve('#4a6a9a', 2, 2, 25), tuong3: ve('#f2d58a', 2, 1, 27), mai3: ve('#6a4a8a', 2, 2, 29),
    trang: flat('#fbf6ea'), cua: flat('#6a4a32'), kinh: flat('#9fd4ee'), bao: ve('#c9ab74', 1, 1, 31), baoToi: flat('#8a7048'), day: flat('#6a5030'), sat: flat('#6a707a'), nuoc: flat('#4aa6dc') };

  // ---------- sông: mặt nước vẽ tay (gợn trắng), trôi theo +x ----------
  const songTex = P.tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#3c9cd6'; g.fillRect(0, 0, w, h); const r = P.rng(41); g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, L = 30 + r() * 70; g.strokeStyle = r() < 0.6 ? 'rgba(255,255,255,0.75)' : 'rgba(20,60,120,0.35)'; g.lineWidth = 3 + r() * 4;
      for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + L / 2, y + dy - 7, x + dx + L, y + dy); g.stroke(); } } }), 1, 1);
  songTex.repeat.set(70, 10);
  const nuoc = nam(add(new THREE.PlaneGeometry(560, 80), new THREE.MeshToonMaterial({ gradientMap: grad, map: songTex }), 0, WY, -12, world, { cast: false }));

  // ---------- bờ: cỏ phẳng + mép bùn dốc xuống nước ----------
  nam(add(new THREE.PlaneGeometry(600, 300), M.co, 0, 0, 150, world, { cast: false }));
  nam(add(new THREE.PlaneGeometry(600, 300), M.co, 0, 0, FAR - 150, world, { cast: false }));
  for (const [z, s] of [[0, 1], [FAR, -1]]) { const m = add(new THREE.PlaneGeometry(600, 1.3), M.bun, 0, -0.32, z - s * 0.5, world, { cast: false }); m.rotation.x = -Math.PI / 2 + s * 0.5; }
  // bãi cát nhỏ chỗ đúc thuyền + lối đất ra bến
  nam(add(new THREE.CircleGeometry(3.6, 28), M.cat, BOAT_X, 0.01, 3.6, world, { cast: false })).scale.set(1.4, 1, 1);
  nam(add(new THREE.PlaneGeometry(2.2, 9), ve('#c79a62', 1, 3, 33), 0.4, 0.012, 6.5, world, { cast: false }));

  // ---------- cỏ, lau sậy, hoa, đá ----------
  const la = new THREE.ConeGeometry(0.04, 1, 4, 1, true).translate(0, 0.5, 0), lau = new THREE.CylinderGeometry(0.05, 0.05, 1, 6).translate(0, 0.5, 0), cau = new THREE.SphereGeometry(1, 6, 5), cuong = new THREE.CylinderGeometry(0.012, 0.012, 1, 3).translate(0, 0.5, 0);
  const CO = ['#5aa838', '#6fbf44', '#4a9430', '#82cc52'], HOA = ['#ff5a7a', '#ffd23a', '#ffffff', '#b57aff', '#ff8a3a'];
  { const G = Gop(); const bui = (x, z, h) => { const n = 3 + Math.floor(rr() * 3), m = CO[Math.floor(rr() * 4)]; for (let k = 0; k < n; k++) G.them(la, x + (rr() - 0.5) * 0.16, 0, z + (rr() - 0.5) * 0.16, 1, h * (0.7 + rr() * 0.6), 1, (rr() - 0.5) * 0.6, rr() * 6.3, (rr() - 0.5) * 0.6, m); };
    for (let i = 0; i < 1300; i++) { const x = -40 + rr() * 80, z = 0.5 + rr() * 26; if (Math.abs(x - BOAT_X) < 4.6 && z < 6.5 && z > 0.7) continue; if (Math.abs(x - 0.4) < 1.2 && z > 2) continue; bui(x, z, 0.2 + rr() * 0.25); }
    for (let i = 0; i < 500; i++) bui(-50 + rr() * 100, FAR - 0.6 - rr() * 18, 0.25 + rr() * 0.3);
    // lau sậy ven nước (chừa chỗ hạ thuỷ thuyền và bè)
    for (let i = 0; i < 340; i++) { const x = -40 + rr() * 80; if (Math.abs(x - BOAT_X) < 3.4 || Math.abs(x - RAFT_X) < 3.0) continue; const z = 0.3 - rr() * 1.1, h = 0.9 + rr() * 0.9; G.them(la, x, WY, z, 0.8, h, 0.8, (rr() - 0.5) * 0.3, rr() * 6, (rr() - 0.5) * 0.3, CO[Math.floor(rr() * 4)]); if (rr() < 0.4) G.them(lau, x, WY + h * 0.78, z, 1, 0.22, 1, 0, 0, 0, '#7a4a2a'); }
    for (let i = 0; i < 200; i++) { const x = -50 + rr() * 100, z = FAR + 0.2 + rr() * 1.0, h = 0.9 + rr() * 0.9; G.them(la, x, WY, z, 0.8, h, 0.8, (rr() - 0.5) * 0.3, rr() * 6, (rr() - 0.5) * 0.3, CO[Math.floor(rr() * 4)]); }
    // hoa dại
    for (let i = 0; i < 420; i++) { const x = -30 + rr() * 60, z = 0.8 + rr() * 20; if (Math.abs(x - BOAT_X) < 4.4 && z < 6.5) continue; const h = 0.18 + rr() * 0.2; G.them(cuong, x, 0, z, 1, h, 1, 0, 0, 0, '#3f8a2a'); G.them(cau, x, h, z, 0.055, 0.045, 0.055, 0, 0, 0, HOA[Math.floor(rr() * 5)]); }
    G.luoi(); }
  { const G = Gop(); const daG = lump(1, 1, 0.12, 2.5, 3); for (let i = 0; i < 70; i++) { const x = -36 + rr() * 72, z = 0.6 + rr() * 22; if (Math.abs(x - BOAT_X) < 4 && z < 6.5) continue; const s = 0.12 + rr() * 0.3; G.them(daG, x, s * 0.3, z, s * 1.3, s, s, rr(), rr() * 6, 0, ['#b4ada2', '#a39a8c', '#c8c0b2'][i % 3]); }
    for (let i = 0; i < 24; i++) { const x = -36 + rr() * 72, s = 0.25 + rr() * 0.35; G.them(daG, x, WY + 0.05, 0.2 - rr() * 0.8, s * 1.4, s * 0.7, s, rr(), rr() * 6, 0, '#9a9488'); } G.luoi({ cast: true }); }

  // ---------- cây: thân thuôn + tán nhiều cụm (hình cây thật, không phải quả cầu trên que) ----------
  const tanG = lump(1, 2, 0.1, 2.2, 5), than = new THREE.CylinderGeometry(0.12, 0.22, 1, 7).translate(0, 0.5, 0);
  { const G = Gop(); const cay = (x, z, h, mau) => { G.them(than, x, 0, z, 1, h * 0.55, 1, 0, 0, 0, '#7a5434'); for (let k = 0; k < 5; k++) { const a = k * 1.3 + x, r = h * 0.28; G.them(tanG, x + Math.cos(a) * r * 0.7, h * (0.62 + (k % 3) * 0.1), z + Math.sin(a) * r * 0.6, r * 1.1, r * 0.95, r * 1.1, 0, a, 0, mau[k % 2]); } };
    const XANH = [['#4f9a3a', '#64b046'], ['#3f8a3a', '#5aa64a'], ['#6aa83a', '#82c050']];
    for (const [x, z, h] of [[-12, 6, 5.5], [-21, 9, 6.5], [9.5, 7.5, 5], [19, 5, 6], [-28, 4, 6], [26, 10, 7], [-9, 20, 7], [4, 22, 6.5], [15, 19, 6.8], [-30, 16, 7]]) cay(x, z, h, XANH[Math.abs(Math.round(x)) % 3]);
    for (let i = 0; i < 30; i++) cay(-60 + i * 4.2 + rr() * 2, FAR - 4 - rr() * 12, 4 + rr() * 3, XANH[i % 3]);
    // bụi cây thấp
    for (let i = 0; i < 26; i++) { const x = -34 + rr() * 68, z = 3 + rr() * 16; if (Math.abs(x - BOAT_X) < 5 && z < 7) continue; if (Math.abs(x - 0.4) < 2) continue; const s = 0.35 + rr() * 0.4; G.them(tanG, x, s * 0.6, z, s * 1.3, s, s * 1.2, 0, rr() * 6, 0, XANH[i % 3][0]); }
    G.luoi({ cast: true }); }
  // đồi xa hai phía
  { const doiM = ve('#7fb85a', 8, 5, 35), doiM2 = ve('#9cc6a0', 8, 5, 36); [[-90, -150, 90, 18, doiM], [20, -170, 120, 24, doiM], [150, -140, 90, 16, doiM], [-40, -260, 200, 40, doiM2], [180, -250, 150, 30, doiM2], [-120, 160, 120, 22, doiM], [90, 170, 110, 20, doiM]].forEach(([x, z, r, h, m], i) => { add(lump(1, 3, 0.05, 3, i), m, x, -1.5, z, world, { cast: false }).scale.set(r, h, r * 0.55); }); }

  // ---------- nhà: thân, mái đầu hồi, cửa, cửa sổ, ống khói, hiên ----------
  const nha = (x, z, ry, s, tuong, mai) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); world.add(g);
    add(tbox(5.2, 2.7, 4.2, 2), tuong, 0, 1.35, 0, g); const sh = new THREE.Shape(); sh.moveTo(-2.5, 0); sh.lineTo(2.5, 0); sh.lineTo(0, 1.8); const m = add(new THREE.ExtrudeGeometry(sh, { depth: 5.8, bevelEnabled: false }), mai, 2.9, 2.7, 0, g); m.rotation.y = -Math.PI / 2;
    add(box(0.6, 1.4, 0.6), M.da, 1.5, 4.0, 0.5, g);
    add(box(0.95, 1.9, 0.08), M.cua, 0, 0.95, -2.12, g, { cast: false }); for (const px of [-1.6, 1.6]) { add(box(0.9, 0.9, 0.08), M.kinh, px, 1.6, -2.12, g, { cast: false }); add(box(1.06, 0.1, 0.1), M.trang, px, 1.6, -2.15, g, { cast: false }); add(box(0.08, 0.9, 0.1), M.trang, px, 1.6, -2.15, g, { cast: false }); add(box(1.1, 0.12, 0.2), M.trang, px, 1.1, -2.18, g, { cast: false }); }
    // chậu hoa dưới cửa sổ
    for (const px of [-1.6, 1.6]) { add(box(0.9, 0.2, 0.25), M.mai1, px, 1.02, -2.28, g, { cast: false }); for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.09, 6, 5), flat(HOA[(k + Math.round(x)) % 5]), px - 0.3 + k * 0.2, 1.18, -2.3, g, { cast: false }); }
    return g; };
  nha(-14, 14, 0.15, 1, M.tuong1, M.mai1); nha(-5, 17, 0, 0.95, M.tuong3, M.mai3); nha(8, 15, -0.1, 1, M.tuong2, M.mai2); nha(17, 13.5, -0.3, 0.9, M.tuong1, M.mai2); nha(-24, 12, 0.35, 1, M.tuong2, M.mai1);
  // làng bên kia sông (chợ, nơi lúa phải tới)
  for (let i = 0; i < 7; i++) nha(-30 + i * 9.5, FAR - 9 - (i % 2) * 3, Math.PI + (i % 3 - 1) * 0.15, 0.85, [M.tuong1, M.tuong2, M.tuong3][i % 3], [M.mai1, M.mai2, M.mai3][(i + 1) % 3]);
  // hàng rào gỗ dọc làng
  { const G = Gop(); for (let x = -30; x < 30; x += 1.6) { if (Math.abs(x - 0.4) < 1.4) continue; G.them(new THREE.BoxGeometry(0.12, 1, 0.12), x, 0.5, 9.5, 1, 1, 1, 0, 0, 0, '#a07a4a'); }
    for (const y of [0.4, 0.8]) for (const [a, b] of [[-30, -1], [1.8, 30]]) G.them(new THREE.BoxGeometry(1, 0.08, 0.06), (a + b) / 2, y, 9.5, b - a, 1, 1, 0, 0, 0, '#b88a54'); G.luoi({ cast: true }); }

  // ---------- cầu đá gãy: trụ, vòm, lan can; nhịp giữa bị lũ cuốn ----------
  { const g = new THREE.Group(); g.position.set(BRIDGE_X, 0, 0); world.add(g); const top = 1.2;
    const vom = (z0, z1) => { const L = z0 - z1, sh = new THREE.Shape(); sh.moveTo(0, WY - 0.6); sh.lineTo(0, top); sh.lineTo(L, top); sh.lineTo(L, WY - 0.6); sh.lineTo(L - 0.5, WY - 0.6);
      sh.absarc(L / 2, WY - 0.6, L / 2 - 0.5, 0, Math.PI, false); sh.lineTo(0, WY - 0.6); const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 18 });
      const m = add(geo, M.daCau, -1.2, 0, z0, g); m.rotation.y = Math.PI / 2;
      for (const s of [-1, 1]) add(tbox(0.22, 0.55, L, 1), M.daCau, s * 1.1, top + 0.27, z0 - L / 2, g); };
    vom(1.0, -6); vom(-12, -18); vom(-18, FAR - 1);
    for (const z of [-6, -12, -18]) add(tbox(3.0, 2.4, 1.4, 1), M.da, 0, WY + 0.2, z, g);
    // mỏm gãy lởm chởm hai đầu nhịp mất
    for (const [z, d] of [[-6.6, -1], [-11.4, 1]]) for (let k = 0; k < 4; k++) { const m = add(box(0.6, 0.5 + (k % 2) * 0.4, 0.7), M.daCau, -0.9 + k * 0.6, top - 0.2, z + d * (k % 2) * 0.3, g); m.rotation.set(0.3 * d, k * 0.4, 0.2); }
    // ván, đá vụn trôi dưới chỗ gãy
    for (let k = 0; k < 5; k++) { const m = add(box(0.2, 0.08, 1.6), M.go, -2 + k * 1.1, WY + 0.03, -8 - (k % 3) * 1.1, g); m.rotation.y = k * 0.7; } }

  // ---------- cối xay nước: nhà xay + bánh xe guồng quay ----------
  const banhXe = new THREE.Group(); banhXe.position.set(13.2, 0.95, -0.55); world.add(banhXe);
  { const g = new THREE.Group(); g.position.set(13.2, 0, 3.2); world.add(g); add(tbox(5.4, 3.6, 4.6, 2), ve('#e8d8b8', 2, 1, 37), 0, 1.8, 0, g); const sh = new THREE.Shape(); sh.moveTo(-2.7, 0); sh.lineTo(2.7, 0); sh.lineTo(0, 2.0); const m = add(new THREE.ExtrudeGeometry(sh, { depth: 6.0, bevelEnabled: false }), M.mai1, 3.0, 3.6, 0, g); m.rotation.y = -Math.PI / 2;
    add(box(1.4, 2.0, 0.08), M.cua, -1.2, 1.0, -2.33, g, { cast: false }); add(box(1.0, 0.9, 0.08), M.kinh, 1.3, 2.2, -2.33, g, { cast: false });
    // biển MILL
    const bien = add(new THREE.PlaneGeometry(2.0, 0.6), new THREE.MeshBasicMaterial({ map: P.tex(cv(400, 120, (c) => { c.fillStyle = '#6a4a32'; c.fillRect(0, 0, 400, 120); c.fillStyle = '#fbf2d8'; c.font = '900 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MILL', 200, 64); }), 1, 1) }), 0.2, 3.05, -2.36, g, { cast: false }); bien.rotation.y = Math.PI;
    for (const s of [-1, 1]) add(box(0.18, 2.2, 0.18), M.goToi, s * 0.7, 0.4, -1.6 - 1.0, g); add(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 8), M.sat, 0, 0.95, -2.0, g).rotation.x = Math.PI / 2;
    const vanh = new THREE.TorusGeometry(1.5, 0.07, 6, 28); for (const dz of [-0.28, 0.28]) add(vanh, M.go, 0, 0, dz, banhXe);
    for (let k = 0; k < 8; k++) { const sp = add(box(0.08, 3.0, 0.08), M.goToi, 0, 0, 0, banhXe); sp.rotation.z = k * Math.PI / 8; }
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, pd = add(box(0.5, 0.06, 0.64), M.goSang, Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0, banhXe); pd.rotation.z = a; } }

  // ---------- bao lúa: hình bao bố thật (thân phình, vai xuôi, túm miệng buộc dây) ----------
  const baoG = (() => { const g = new THREE.SphereGeometry(1, 14, 12), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const sx = Math.sign(v.x) * Math.pow(Math.abs(v.x), 0.55), sz = Math.sign(v.z) * Math.pow(Math.abs(v.z), 0.6), sy = v.y > 0 ? v.y * (1 - 0.35 * v.y * v.y) : Math.sign(v.y) * Math.pow(Math.abs(v.y), 0.5);
      const k = v.y > 0.6 ? 1 - (v.y - 0.6) * 1.6 : 1; p.setXYZ(i, sx * k * (1 + 0.04 * Math.sin(v.y * 9)), sy, sz * k); } g.computeVertexNormals(); return g; })();
  const coBao = new THREE.CylinderGeometry(0.06, 0.1, 0.12, 8), tuaBao = new THREE.ConeGeometry(0.12, 0.12, 8);
  const taoBao = (cha) => { const g = new THREE.Group(); cha.add(g); add(baoG, M.bao, 0, 0.26, 0, g).scale.set(0.24, 0.26, 0.17); add(coBao, M.day, 0, 0.53, 0, g); add(tuaBao, M.bao, 0, 0.62, 0, g).rotation.x = Math.PI; g.visible = false; return g; };
  const DONG = []; { const pos = []; for (let tang = 0; tang < 4; tang++) { const n = [14, 12, 9, 5][tang]; for (let i = 0; i < n; i++) pos.push([((i % 7) - 3) * 0.48 + (tang % 2) * 0.24, tang * 0.5, Math.floor(i / 7) * 0.4 - (tang > 1 ? 0.1 : 0.2)]); }
    for (const [x, y, z] of pos) { const b = taoBao(world); b.position.set(0.4 + x, y, 2.6 + z); b.rotation.y = rr() * 0.6 - 0.3; DONG.push(b); } }

  // ---------- thuyền đá: bát xi măng mỏng, 12 múi (để "đổ" dần lên ụ cát) ----------
  const THUYEN = new THREE.Group(); world.add(THUYEN); const ruot = new THREE.Group(); ruot.position.y = -0.42; ruot.scale.set(1.6, 1, 1); THUYEN.add(ruot);
  const prof = [[0, 0], [0.7, 0.02], [1.15, 0.12], [1.42, 0.32], [1.56, 0.6], [1.6, 0.85], [1.49, 0.87], [1.45, 0.62], [1.32, 0.38], [1.06, 0.2], [0.65, 0.13], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  const MUI = []; for (let k = 0; k < 12; k++) MUI.push(add(new THREE.LatheGeometry(prof, 5, k * Math.PI / 6, Math.PI / 6), M.xm, 0, 0, 0, ruot));
  const mieng = add(new THREE.TorusGeometry(1.55, 0.07, 6, 48), M.xm, 0, 0.86, 0, ruot); mieng.rotation.x = Math.PI / 2;
  // chữ THE ANCHOR lũ trẻ sơn bên hông (mặt quay về +z)
  const chuTex = cv(800, 180, (g) => { g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.translate(400, 96); g.rotate(-0.03); g.strokeStyle = '#7a1a14'; g.lineWidth = 14; g.strokeText('THE ANCHOR', 0, 0); g.fillStyle = '#e2453c'; g.fillText('THE ANCHOR', 0, 0); });
  const chuMat = new THREE.MeshBasicMaterial({ map: P.tex(chuTex, 1, 1), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 });
  const chu = add(new THREE.PlaneGeometry(1.45, 0.34), chuMat, 0, 0.5, 1.5, ruot, { cast: false }); chu.rotation.x = -0.45; chu.userData.ndSkip = true;
  // ụ cát dưới bát (lúc đúc) và ba khúc gỗ lăn
  const u = add(lump(1, 3, 0.03, 3, 7), M.cat, BOAT_X, 0, 3.6, world, { cast: false }); u.scale.set(2.3, 0.72, 1.4);
  const LAN = [0, 1, 2].map(() => { const m = add(new THREE.CylinderGeometry(0.16, 0.16, 3.4, 10), M.go, 0, 0, 0, world); m.rotation.set(0, 0, Math.PI / 2); return m; });
  const BAO_T = []; { const pos = []; for (let tang = 0; tang < 2; tang++) for (let i = 0; i < 20; i++) { const c = i % 5, r = Math.floor(i / 5); pos.push([(c - 2) * 0.62 + tang * 0.2, tang * 0.46, (r - 1.5) * 0.46 + tang * 0.1]); } for (const [x, y, z] of pos) { const b = taoBao(THUYEN); b.position.set(x, -0.3 + y, z); b.rotation.y = rr() * 0.8; BAO_T.push(b); } }

  // ---------- bè gỗ: 9 khúc gỗ nhẹ, đầu gỗ có vân tròn, hai thanh ngang, dây buộc ----------
  const BE = new THREE.Group(); world.add(BE);
  { const dau = P.tex(cv(64, 64, (g) => { g.fillStyle = '#f2d8a8'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#b8864a'; g.lineWidth = 2.5; for (let r = 6; r < 32; r += 6) { g.beginPath(); g.arc(32, 32, r, 0, 6.3); g.stroke(); } }), 1, 1);
    const goBe = [ve('#e8c48a', 3, 1, 43), ve('#dcb676', 3, 1, 44)], dauM = new THREE.MeshToonMaterial({ gradientMap: grad, map: dau });
    for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 4.2 + (k % 3) * 0.15, 12), [goBe[k % 2], dauM, dauM]); m.castShadow = true; m.receiveShadow = true; m.rotation.z = Math.PI / 2; m.position.set(((k % 3) - 1) * 0.06, 0, (k - 4) * 0.34); BE.add(m); }
    for (const x of [-1.5, 1.5]) { add(box(0.18, 0.12, 3.2), M.goToi, x, 0.2, 0, BE); for (let k = 0; k < 9; k += 2) add(new THREE.TorusGeometry(0.19, 0.03, 4, 10), M.day, x, 0, (k - 4) * 0.34, BE, { cast: false }).rotation.y = Math.PI / 2; }
    add(box(0.08, 2.2, 0.08), M.goToi, 1.9, 1.1, -1.3, BE); }  // sào chống
  const BAO_B = []; { for (let tang = 0; tang < 3; tang++) for (let i = 0; i < 10; i++) { const b = taoBao(BE); b.position.set(((i % 5) - 2) * 0.62 + tang * 0.15, 0.17 + tang * 0.46, (Math.floor(i / 5) - 0.5) * 0.9 - 0.2); b.rotation.y = rr() * 0.8; BAO_B.push(b); } }
  // bao trôi dạt quanh bè lúc chìm
  const BAO_TROI = [0, 1, 2, 3, 4].map(() => taoBao(world));

  // ---------- xe cút kít đầy xi măng, bao xi măng, xẻng ----------
  { const g = new THREE.Group(); g.position.set(BOAT_X + 3.6, 0, 5.4); g.rotation.y = -0.5; world.add(g);
    const thung = add(new THREE.CylinderGeometry(0.62, 0.38, 0.42, 4, 1, true), M.mai2, 0, 0.62, 0, g); thung.rotation.y = Math.PI / 4; thung.scale.set(1.3, 1, 1); thung.material = flat('#3f7fc0', { side: THREE.DoubleSide });
    add(new THREE.BoxGeometry(0.7, 0.04, 0.52), flat('#2f5f90'), 0, 0.42, 0, g, { cast: false }); const xm = add(new THREE.CylinderGeometry(0.58, 0.58, 0.04, 4), M.xmUot, 0, 0.78, 0, g); xm.rotation.y = Math.PI / 4; xm.scale.set(1.25, 1, 0.95);
    const banh = add(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 16), flat('#3a3a40'), -0.85, 0.25, 0, g); banh.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10), flat('#e2453c'), -0.85, 0.25, 0, g).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const tay = add(box(1.9, 0.07, 0.07), M.go, 0.1, 0.5, s * 0.3, g); tay.rotation.z = -0.12; add(box(0.06, 0.45, 0.06), M.sat, 0.5, 0.22, s * 0.3, g); }
    for (let k = 0; k < 3; k++) { const b = add(tbox(0.7, 0.22, 0.45, 1), ve('#d8d2c0', 1, 1, 50 + k), 1.4 + (k % 2) * 0.1, 0.11 + k * 0.22, 0.9, g); b.rotation.y = k * 0.3; } }
  // xô nước, bàn chân thợ
  for (const [x, z] of [[BOAT_X - 3.2, 5.2], [BOAT_X - 2.6, 5.9]]) { add(new THREE.CylinderGeometry(0.26, 0.21, 0.5, 12), M.sat, x, 0.25, z, world); add(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 12), M.nuoc, x, 0.48, z, world, { cast: false }); }

  // ---------- chậu tắm thiếc: cái bát nổi, thanh gỗ nổi (minh hoạ lời giải thích) ----------
  const CHAU = new THREE.Group(); CHAU.position.set(8.6, 0, 4.4); world.add(CHAU);
  { const pc = [[0, 0.05], [0.7, 0.05], [0.82, 0.12], [0.9, 0.55], [0.96, 0.62], [0.9, 0.63], [0.84, 0.55], [0.76, 0.14], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
    add(new THREE.LatheGeometry(pc, 28), flat('#b8c2cc', { side: THREE.DoubleSide }), 0, 0, 0, CHAU).scale.set(1.5, 1, 1);
    for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.12, 0.025, 4, 10), M.sat, s * 1.45, 0.5, 0, CHAU, { cast: false }).rotation.y = Math.PI / 2;
    add(new THREE.CircleGeometry(0.83, 28), M.nuoc, 0, 0.46, 0, CHAU, { cast: false }).rotation.x = -Math.PI / 2; CHAU.children[CHAU.children.length - 1].scale.set(1.5, 1, 1);
    const bat = add(new THREE.LatheGeometry([[0, 0], [0.18, 0.01], [0.28, 0.08], [0.32, 0.2], [0.3, 0.2], [0.26, 0.09], [0.17, 0.03], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 20), flat('#e8e2d4', { side: THREE.DoubleSide }), -0.45, 0.4, 0, CHAU); CHAU.userData.bat = bat;
    const que = add(tbox(0.7, 0.12, 0.16, 1), M.goSang, 0.6, 0.47, 0.05, CHAU); CHAU.userData.que = que; }

  // ---------- vịt: thân bầu, đuôi vểnh, cổ, đầu, mỏ dẹt ----------
  const VIT = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); world.add(g); const nau = i === 0 ? '#fbfaf2' : '#a8805a';
    add(new THREE.SphereGeometry(0.22, 12, 10), flat(nau), 0, 0.08, 0, g).scale.set(1.4, 0.75, 0.9); add(new THREE.ConeGeometry(0.12, 0.2, 8), flat(nau), -0.32, 0.16, 0, g).rotation.z = 1.0;
    add(new THREE.SphereGeometry(0.12, 10, 8), flat(i === 0 ? '#fbfaf2' : '#2f7a4a'), 0.24, 0.34, 0, g); add(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 8), flat(i === 0 ? '#fbfaf2' : '#2f7a4a'), 0.22, 0.22, 0, g);
    const mo = add(new THREE.BoxGeometry(0.16, 0.035, 0.09), flat('#ff9a2a'), 0.38, 0.32, 0, g); mo.rotation.z = -0.15;
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.022, 6, 5), flat('#111111'), 0.3, 0.38, s * 0.085, g, { cast: false });
    g.scale.setScalar(i === 0 ? 1.0 : 0.85); return g; });

  // ---------- đèn lồng ven bến (sáng khi chiều tối) ----------
  const DEN = [[-8.4, 1.4], [-1.6, 1.6], [7.8, 1.4], [1.9, 1.5]].map(([x, z]) => { add(box(0.1, 2.2, 0.1), M.goToi, x, 1.1, z, world); add(box(0.5, 0.06, 0.06), M.goToi, x + 0.2, 2.2, z, world, { cast: false });
    const den = add(box(0.24, 0.3, 0.24), new THREE.MeshBasicMaterial({ color: '#ffd98a', fog: false }), x + 0.4, 1.98, z, world, { cast: false }); const q = sang(2.0, 2.0, 0.85); q.position.set(x + 0.4, 1.98, z - 0.1); const q2 = nam(sang(4, 4, 0.5)); q2.position.set(x + 0.4, 0.03, z); return { den, q, q2 }; });

  // ---------- trạng thái ----------
  const c0 = new THREE.Color(), cXm = M.xm.color.clone(), cUot = new THREE.Color('#8a8c94');
  const state = (S, f) => {
    const t = f / 30;
    songTex.offset.set(-t * 0.02, Math.sin(t * 0.7) * 0.003); banhXe.rotation.z = -t * 0.9;
    // thuyền đá
    const T = S.thuyen || { x: BOAT_X, y: 0.42, z: 3.6, rx: 0 }; THUYEN.position.set(T.x, T.y, T.z); THUYEN.rotation.set(T.rx || 0, T.ry || 0, T.rz || 0);
    const muoi = T.mui ?? 12; MUI.forEach((m, k) => { m.visible = k < muoi; }); mieng.visible = muoi >= 12; M.xm.color.copy(cXm).lerp(cUot, T.uot || 0);
    chu.visible = (T.son || 0) > 0; chu.scale.x = Math.max(0.01, T.son || 0); chu.position.x = -0.725 * (1 - (T.son || 0));
    u.visible = !!S.u; BAO_T.forEach((b, i) => { b.visible = i < (T.bao || 0); });
    LAN.forEach((m, i) => { const L = (S.lan || [])[i]; m.visible = !!L; if (L) { m.position.set(L[0], L[2] ?? 0.16, L[1]); m.rotation.x = L[3] || 0; } });
    // bè
    const B = S.be || { x: RAFT_X, y: WY + 0.04, z: -2.8 }; BE.visible = B.hien !== false; BE.position.set(B.x, B.y, B.z); BE.rotation.set(B.rx || 0, B.ry || 0, B.rz || 0); BAO_B.forEach((b, i) => { b.visible = i < (B.bao || 0); });
    BAO_TROI.forEach((b, i) => { const p = (S.troi || [])[i]; b.visible = !!p; if (p) { b.position.set(p[0], WY - 0.3 + 0.03 * Math.sin(t * 2 + i), p[1]); b.rotation.set(1.3, i, 0.2 * Math.sin(t + i)); } });
    // đống bao trên bờ
    const nd = S.dong ?? 0; DONG.forEach((b, i) => { b.visible = i < nd; });
    // vịt
    VIT.forEach((v, i) => { const p = (S.vit || [])[i]; v.visible = !!p; if (p) { v.position.set(p[0], WY + 0.02 * Math.sin(t * 3 + i), p[1]); v.rotation.y = p[2] || 0; v.rotation.z = 0.04 * Math.sin(t * 2.4 + i); } });
    // chậu: bát nổi nhấp nhô
    CHAU.userData.bat.position.y = 0.4 + 0.012 * Math.sin(t * 2.2); CHAU.userData.que.position.y = 0.47 + 0.01 * Math.sin(t * 2.6 + 1);
    // đèn
    DEN.forEach((d, i) => { d.q.visible = d.q2.visible = !!S.den; d.den.material.color.set(S.den ? '#ffe29a' : '#d8c8a0'); if (S.den) d.q.material.opacity = 0.8 + 0.12 * Math.sin(f * 1.1 + i * 2); });
  };
  return { state };
}
