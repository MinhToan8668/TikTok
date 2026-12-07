// Thế giới phim 09 "He burned his own land": đồng cỏ khô, hai ruộng lúa mì cạnh nhau, lửa tới từ phía bắc (-z).
// Ruộng của "our guy" là x < 0 (đốt trước một dải đất đen ở mép bắc), của hàng xóm là x > 0 (dựng tường gỗ thông tưới nước).
export const NZ = -9.6, DAI = 5.6, WX = 19, TUONG_CAO = 3.6;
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
    return { them(geo, x, y, z, sx, sy, sz, rx, ry, rz, mau) { m4.compose(v.set(x, y, z), qq.setFromEuler(e.set(rx, ry, rz)), sc.set(sx, sy, sz)); n3.getNormalMatrix(m4); c.set(mau); const gp = geo.attributes.position, gn = geo.attributes.normal;
        for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(gn, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } },
      luoi(o = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        const m = add(g, new THREE.MeshToonMaterial({ gradientMap: grad, vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, world, { cast: false }); if (o.khongVien) m.userData.ndSkip = true; return m; } }; };
  const la = new THREE.ConeGeometry(0.034, 1, 4, 1, true).translate(0, 0.5, 0).toNonIndexed();          // lá cỏ
  const bong = new THREE.CylinderGeometry(0.026, 0.008, 1, 4, 1, true).translate(0, 0.5, 0).toNonIndexed(); // thân lúa mì, đầu to là bông
  const sang = (w, h, op, col = '#ffffff') => { const tex = P.tex(cv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(0.45, 'rgba(255,150,60,0.5)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), 1, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide })); m.userData.ndSkip = true; world.add(m); return m; };
  const nam = (m) => { m.rotation.x = -Math.PI / 2; return m; };

  // ---------- đất ----------
  const M = { dong: ve('#d9c56c', 70, 50, 3), ruong: ve('#c9a047', 6, 5, 5), duong: ve('#b98a52', 1, 6, 9), tro: ve('#2a2630', 14, 14, 11), go: ve('#8a5f3a', 1, 1, 13), goToi: flat('#5a3e26'), da: ve('#a8a29a', 1, 1, 15),
    tuong1: ve('#f1e6cf', 2, 1, 17), mai1: ve('#a34a3a', 2, 2, 19), tuong2: ve('#d8dfe6', 2, 1, 21), mai2: ve('#4a5a78', 2, 2, 23), kho: ve('#b5453f', 3, 2, 25), trang: flat('#fbf6ea'), cua: flat('#6a4a32'), kinh: flat('#9fd4ee') };
  nam(add(new THREE.PlaneGeometry(900, 700), M.dong, 0, 0, -120, world, { cast: false }));
  for (const s of [-1, 1]) nam(add(new THREE.PlaneGeometry(WX - 0.9, 15.2), M.ruong, s * (0.9 + (WX - 0.9) / 2), 0.012, NZ + 7.75, world, { cast: false }));
  nam(add(new THREE.PlaneGeometry(1.7, 40), M.duong, 0, 0.014, 6, world, { cast: false }));
  // đồi thoải phía bắc: lửa tràn qua đây
  const doiM = ve('#cdb962', 8, 5, 27), DOI = [[-90, -150, 90, 16], [20, -175, 120, 20], [140, -150, 90, 15], [-30, -260, 200, 30], [200, -250, 150, 26]].map(([x, z, r, h], i) => { const m = add(lump(1, 3, 0.05, 3, i), doiM, x, -1.5, z, world, { cast: false }); m.scale.set(r, h, r * 0.55); return m; });
  // nhà kho, cối xay gió xa xa cho nền có lớp
  { const g = new THREE.Group(); g.position.set(34, 0, 16); g.rotation.y = -0.5; world.add(g); add(tbox(9, 4.6, 6, 2), M.kho, 0, 2.3, 0, g); const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(3.4, 0); sh.lineTo(0, 2.6); const mai = add(new THREE.ExtrudeGeometry(sh, { depth: 9.6, bevelEnabled: false }), M.mai2, 4.8, 4.6, 0, g); mai.rotation.y = -Math.PI / 2; add(box(2.2, 3.0, 0.1), M.trang, 0, 1.5, -3.02, g, { cast: false }); }

  // ---------- cỏ dại (khô, màu rơm) và lúa mì ----------
  const RO = ['#c9b25a', '#b89e48', '#d8c876', '#a89040', '#e0d088'], LUA = ['#f2c230', '#e8b020', '#ffd84a', '#d9a018', '#f6cc3a'], rr = P.rng(909);
  const bui = (G, x, z, h, tones, geo = la) => { const n = 3 + Math.floor(rr() * 3), mau = tones[Math.floor(rr() * tones.length)]; for (let k = 0; k < n; k++) G.them(geo, x + (rr() - 0.5) * 0.14, 0, z + (rr() - 0.5) * 0.14, 1, h * (0.75 + rr() * 0.5), 1, (rr() - 0.5) * 0.5, rr() * 6.28, (rr() - 0.5) * 0.5, mau); };
  // dải băng phía bắc: 8 băng theo z, băng nào lửa đi qua thì ẩn
  const BANG = []; for (let b = 0; b < 8; b++) { const G = Gop(), z0 = NZ - DAI - 0.3 - b * 9; for (let i = 0; i < 330; i++) bui(G, -46 + rr() * 92, z0 - rr() * 9, 0.22 + rr() * 0.3, RO); BANG.push({ m: G.luoi(), z: z0 }); }
  // cỏ trên dải đất sẽ bị đốt trước (6 khúc theo x) và cỏ trước tường nhà hàng xóm (4 khúc theo z)
  const KHUC = []; for (let k = 0; k < 6; k++) { const G = Gop(), x0 = -0.9 - k * 3.02; for (let i = 0; i < 110; i++) bui(G, x0 - rr() * 3.02, NZ - 0.2 - rr() * (DAI - 0.2), 0.2 + rr() * 0.28, RO); KHUC.push(G.luoi()); }
  const TRUOC = []; for (let k = 0; k < 4; k++) { const G = Gop(), z0 = NZ - DAI - 0.3 + k * 1.33; for (let i = 0; i < 120; i++) bui(G, 0.9 + rr() * 45, z0 + rr() * 1.33, 0.2 + rr() * 0.28, RO); TRUOC.push({ m: G.luoi(), z: z0 + 1.33 }); }
  { const G = Gop(); for (let i = 0; i < 260; i++) bui(G, -46 + rr() * 26.5, NZ - rr() * DAI, 0.2 + rr() * 0.28, RO); for (let i = 0; i < 700; i++) { const x = -46 + rr() * 92, z = NZ + 0.2 + rr() * 26; if (Math.abs(x) < WX + 0.6 && z < NZ + 15.6) continue; bui(G, x, z, 0.16 + rr() * 0.26, RO); } G.luoi(); }
  const ruongLua = (s) => { const G = Gop(); for (let i = 0; i < 5200; i++) bui(G, s * (1.1 + rr() * (WX - 1.3)), NZ + 0.45 + rr() * 14.6, 0.5 + rr() * 0.2, LUA, bong); return G.luoi({ khongVien: true }); };
  const luaTa = ruongLua(-1), luaHX = ruongLua(1);
  // ruộng hàng xóm sau khi cháy: tro đen + gốc rạ cháy
  const troHX = nam(add(new THREE.PlaneGeometry(WX + 26, 15.4 + DAI + 0.5), M.tro, 0.9 + (WX + 26) / 2, 0.02, NZ + 7.7 - (DAI + 0.5) / 2, world, { cast: false }));
  const raHX = (() => { const G = Gop(); for (let i = 0; i < 700; i++) bui(G, 1.1 + rr() * (WX - 1.3), NZ + 0.45 + rr() * 14.6, 0.08 + rr() * 0.1, ['#1c1a20', '#2c2830', '#3a3438']); return G.luoi(); })();
  // tro: phía bắc (lớn dần theo lửa), dải đất đốt trước (dài dần theo người đốt), trước tường nhà hàng xóm
  const troBac = nam(add(new THREE.PlaneGeometry(200, 160), M.tro, 0, 0.016, 0, world, { cast: false }));
  const troDai = nam(add(new THREE.PlaneGeometry(1, DAI), M.tro, 0, 0.022, NZ - DAI / 2, world, { cast: false }));
  const troDaiXa = nam(add(new THREE.PlaneGeometry(26.5, DAI), M.tro, -19.5 - 13.25, 0.021, NZ - DAI / 2, world, { cast: false }));
  const troTruoc = nam(add(new THREE.PlaneGeometry(46, 1), M.tro, 0.9 + 23, 0.018, 0, world, { cast: false }));
  // chữ WELCOME lũ trẻ viết trên tro
  const chu = nam(add(new THREE.PlaneGeometry(4.6, 1.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, map: P.tex(cv(720, 170, (g) => { g.font = '900 128px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#d8d2c4'; g.lineWidth = 15; g.translate(360, 88); g.rotate(-0.03); g.strokeText('WELCOME', 0, 0); g.fillStyle = '#efe9da'; g.fillText('WELCOME', 0, 0); }), 1, 1) }), -6, 0.03, NZ - DAI / 2 - 0.1, world, { cast: false })); chu.userData.ndSkip = true;

  // ---------- đường đất + hàng rào hai bên ----------
  for (const s of [-1, 1]) { for (let z = NZ + 0.6; z < NZ + 15.4; z += 2.4) add(box(0.14, 1.05, 0.14), M.go, s * 0.95, 0.52, z, world); for (const y of [0.42, 0.82]) add(box(0.07, 0.1, 14.6), M.go, s * 0.95, y, NZ + 7.9, world, { cast: false }); }

  // ---------- nhà: thân, mái đầu hồi, hiên có cột, cửa, cửa sổ, ống khói ----------
  const nha = (x, z, tuong, mai) => { const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
    add(tbox(6.4, 2.9, 4.6, 2), tuong, 0, 1.45, 0, g); const sh = new THREE.Shape(); sh.moveTo(-2.7, 0); sh.lineTo(2.7, 0); sh.lineTo(0, 1.9); const m = add(new THREE.ExtrudeGeometry(sh, { depth: 7.0, bevelEnabled: false }), mai, 3.5, 2.9, 0, g); m.rotation.y = -Math.PI / 2;
    add(box(0.7, 1.5, 0.7), M.da, 1.9, 4.3, 0.6, g);
    // hiên quay về phía bắc (-z)
    add(box(6.4, 0.24, 2.0), M.go, 0, 0.12, -3.3, g); add(box(2.0, 0.12, 0.5), M.go, 0, 0.06, -4.5, g);
    for (const px of [-3.0, -1.0, 1.0, 3.0]) add(box(0.14, 2.3, 0.14), M.trang, px, 1.39, -4.2, g);
    const mh = add(box(6.9, 0.12, 2.4), mai, 0, 2.62, -3.4, g); mh.rotation.x = -0.16;
    for (const px of [-2.0, 2.0]) add(box(1.9, 0.08, 0.08), M.trang, px, 0.95, -4.2, g, { cast: false });           // lan can
    add(box(1.0, 2.0, 0.08), M.cua, 0, 1.24, -2.33, g, { cast: false }); for (const px of [-2.1, 2.1]) { add(box(1.1, 1.0, 0.08), M.kinh, px, 1.7, -2.33, g, { cast: false }); add(box(1.26, 0.1, 0.1), M.trang, px, 1.14, -2.36, g, { cast: false }); add(box(0.08, 1.0, 0.1), M.trang, px, 1.7, -2.36, g, { cast: false }); }
    return g; };
  const nhaTa = nha(-9, 12, M.tuong1, M.mai1); nha(11, 13, M.tuong2, M.mai2);
  // ghế bập bênh + đèn bão trên hiên nhà our guy
  add(box(0.7, 0.08, 0.6), M.goToi, -1.2, 0.72, -3.4, nhaTa); add(box(0.7, 0.9, 0.08), M.goToi, -1.2, 1.15, -3.08, nhaTa); for (const s of [-1, 1]) add(box(0.06, 0.5, 0.06), M.goToi, -1.2 + s * 0.3, 0.48, -3.65, nhaTa);
  const den = new THREE.Group(); den.position.set(-9 + 2.6, 2.0, 12 - 4.2); world.add(den); add(box(0.2, 0.26, 0.2), new THREE.MeshBasicMaterial({ color: '#ffd98a', fog: false }), 0, 0, 0, den, { cast: false }); add(box(0.03, 0.34, 0.03), M.goToi, 0, 0.3, 0, den, { cast: false });
  const quangDen = sang(1.6, 1.6, 0.9); quangDen.position.set(-9 + 2.6, 2.0, 12 - 4.3); const quangHien = nam(sang(6.5, 5, 0.6)); quangHien.position.set(-9 + 1.4, 0.27, 12 - 3.6);

  // ---------- bù nhìn giữa ruộng lúa (hình thật: cọc chữ thập, áo, đầu bao bố, mũ rơm) ----------
  { const g = new THREE.Group(); g.position.set(-13.2, 0, -3.2); g.rotation.y = 0.3; world.add(g); add(box(0.1, 2.3, 0.1), M.go, 0, 1.15, 0, g); add(box(1.8, 0.09, 0.09), M.go, 0, 1.62, 0, g);
    add(box(0.7, 0.75, 0.2), flat('#b5453f'), 0, 1.38, 0, g); for (const s of [-1, 1]) add(box(0.5, 0.2, 0.18), flat('#b5453f'), s * 0.6, 1.62, 0, g);
    add(new THREE.SphereGeometry(0.24, 12, 10), flat('#d9c08a'), 0, 2.02, 0, g); add(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 14), flat('#e8c45a'), 0, 2.2, 0, g); add(new THREE.CylinderGeometry(0.2, 0.24, 0.2, 12), flat('#e8c45a'), 0, 2.3, 0, g); }

  // ---------- giếng + thùng nước bên ruộng hàng xóm ----------
  { const g = new THREE.Group(); g.position.set(15.6, 0, -6.8); world.add(g); add(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 14), M.da, 0, 0.4, 0, g); for (const s of [-1, 1]) add(box(0.1, 1.7, 0.1), M.go, s * 0.7, 1.25, 0, g); const mg = add(box(1.9, 0.08, 1.1), M.mai2, 0, 2.15, 0, g); mg.rotation.x = 0.25; add(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), M.goToi, 0, 1.75, 0, g).rotation.z = Math.PI / 2; }
  for (const [x, z] of [[13.4, -8.3], [14.2, -8.0], [4.6, -8.4]]) { add(new THREE.CylinderGeometry(0.34, 0.3, 0.8, 12), M.go, x, 0.4, z, world); add(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 12), flat('#5aa9e6'), x, 0.79, z, world, { cast: false }); }

  // ---------- tường gỗ thông cao 12 feet: ván đứng, hai thanh giằng, cọc chống ----------
  const VAN = [], TG = new THREE.Group(); world.add(TG);
  const mauGo = ['#ecd9b0', '#e2cc9c', '#f2e2bf', '#d9c08e'].map((c, i) => ve(c, 0.3, 1.4, 31 + i)), GO0 = mauGo.map((m) => m.color.clone());
  { const r = P.rng(77); let x = 1.0, i = 0; while (x < WX) { const w = 0.42 + r() * 0.16, h = TUONG_CAO + (r() - 0.5) * 0.3, m = add(box(w - 0.03, 1, 0.1), mauGo[i % 4], x + w / 2, 0, NZ, TG); m.userData.h = h; m.userData.i = i; VAN.push(m); x += w; i++; } }
  const giang = [0.9, 2.7].map((y) => add(box(WX - 1, 0.16, 0.1), M.go, 1 + (WX - 1) / 2, y, NZ + 0.1, TG, { cast: false }));
  const chong = []; for (let x = 2.2; x < WX; x += 3.4) { const m = add(box(0.12, 3.0, 0.12), M.go, x, 1.25, NZ + 0.95, TG); m.rotation.x = -0.6; chong.push(m); }
  // thang dựa tường
  { const g = new THREE.Group(); g.position.set(3.0, 0, NZ + 0.75); g.rotation.x = -0.2; TG.add(g); for (const s of [-1, 1]) add(box(0.08, 3.5, 0.08), M.go, s * 0.3, 1.75, 0, g); for (let y = 0.4; y < 3.4; y += 0.45) add(box(0.6, 0.06, 0.06), M.go, 0, y, 0, g, { cast: false }); TG.userData.thang = g; }

  // ---------- khói ở chân trời (ban ngày) và quầng lửa ----------
  const khoi = new THREE.Group(); khoi.position.set(40, 0, -420); world.add(khoi); const khoiM = new THREE.MeshBasicMaterial({ color: '#8a8490', fog: false });
  for (let i = 0; i < 9; i++) { const m = add(lump(1, 2, 0.12, 2.2, i), khoiM, (i % 3 - 1) * 9 + i * 4, 10 + i * 9, (i % 2) * 8, khoi, { cast: false }); const s = 9 + i * 3.2; m.scale.set(s * 1.3, s, s); m.userData.y0 = m.position.y; m.userData.ndSkip = true; }
  const QUANG = [0, 1, 2, 3].map(() => nam(sang(1, 1, 0.8))), ray = sang(260, 60, 0.0, '#ff9a4a'); ray.position.set(0, 14, -150);   // ray: ánh cam cuối trời khi lửa tới

  // ---------- trạng thái ----------
  const cDen = new THREE.Color('#1e1a22'), cUot = new THREE.Color('#9a6a34'), c0 = new THREE.Color(), cDoi = new THREE.Color('#cdb962'), cDoiChay = new THREE.Color('#3a2e30');
  const state = (S, f) => {
    const t = f / 30, dai = S.dai || 0, chay = S.chay || 0, truocK = S.truoc || 0;
    // dải đất đốt trước: tro dài dần về phía tây, cỏ từng khúc biến mất
    const w = 18.6 * dai; troDai.visible = dai > 0.01; troDai.scale.x = Math.max(0.01, w); troDai.position.x = -0.9 - w / 2; troDaiXa.visible = dai >= 1; KHUC.forEach((m, k) => { m.visible = dai * 6 < k + 0.4; });
    chu.visible = !!S.chu;
    // lửa đồng cỏ: mép lửa đi từ z = -85 tới mép dải đất
    const zl = -85 + (NZ - DAI - 0.3 + 85) * chay; troBac.visible = chay > 0.01; troBac.position.set(0, 0.016, zl - 80);
    BANG.forEach((b) => { b.m.visible = chay <= 0.01 || zl < b.z - 4.5; });   // băng nào mép lửa đã qua nửa thì coi như cháy hết
    doiM.color.copy(cDoi).lerp(cDoiChay, Math.min(1, chay * 2.2));
    // bên hàng xóm: lửa đi tiếp tới chân tường
    const zt = NZ - DAI - 0.3 + (DAI + 0.1) * truocK; troTruoc.visible = truocK > 0.01; troTruoc.scale.y = Math.max(0.01, (DAI + 0.1) * truocK); troTruoc.position.z = NZ - DAI - 0.3 + (DAI + 0.1) * truocK / 2; TRUOC.forEach((b) => { b.m.visible = truocK <= 0.01 || zt < b.z - 0.6; });
    // tường: dựng dần, ướt, cháy, tàn
    const n = VAN.length, dung = S.tuong ?? 1, uot = S.uot || 0, tc = S.tuongChay || 0, tan = !!S.tuongTan;
    TG.visible = dung > 0; mauGo.forEach((m, i) => { m.color.copy(GO0[i]).lerp(c0.copy(cUot), uot * (1 - Math.min(1, tc * 1.5)) * 0.75).lerp(cDen, Math.min(1, tc)); });
    VAN.forEach((m) => { const co = m.userData.i < n * dung, h = tan ? (m.userData.i % 4 === 0 ? 0.5 + (m.userData.i % 3) * 0.25 : 0) : m.userData.h; m.visible = co && h > 0; m.scale.y = Math.max(0.01, h); m.position.y = h / 2; m.rotation.z = tan ? (m.userData.i % 2 ? 0.12 : -0.1) : 0; });
    giang.forEach((m) => { m.visible = dung > 0.2 && !tan; }); chong.forEach((m) => { m.visible = dung > 0.5 && !tan; }); TG.userData.thang.visible = !!S.thang && !tan;
    // ruộng hàng xóm
    const hx = !!S.hxChay; luaHX.visible = !hx; troHX.visible = hx; raHX.visible = hx;
    // khói chân trời, ánh cam, đèn hiên, quầng lửa
    khoi.visible = (S.khoi || 0) > 0; khoi.scale.setScalar(S.khoi || 1); khoi.children.forEach((m, i) => { m.position.y = m.userData.y0 + Math.sin(t * 0.5 + i) * 1.2; m.position.x += Math.sin(t * 0.3 + i * 2) * 0.004; });
    ray.material.opacity = S.ray || 0; ray.visible = (S.ray || 0) > 0;
    const d = !!S.den; den.visible = true; quangDen.visible = d; quangHien.visible = d; if (d) quangDen.material.opacity = 0.85 + 0.1 * Math.sin(f * 1.3) * Math.sin(f * 0.37);
    QUANG.forEach((m, i) => { const q = (S.quang || [])[i]; m.visible = !!q; if (q) { m.position.set(q.x, 0.04 + i * 0.004, q.z); m.scale.set(q.w, q.h, 1); m.material.opacity = (q.k ?? 0.8) * (0.88 + 0.12 * Math.sin(f * 1.7 + i)); } });
  };
  return { state };
}
