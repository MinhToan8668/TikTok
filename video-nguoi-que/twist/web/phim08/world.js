// Thế giới phim 08 "The wall full of holes": cánh đồng trên vách đá, biển ở phía bắc (-z).
// Tường chạy dọc mép vách ở z = WZ. Ruộng của "our guy" là x < 0 (tường có khe), của đối thủ là x > 0 (tường đặc).
export const WZ = -10, EDGE = -12.5, WH = 1.55, LEN = 17;
export const PBR = true; // vật liệu thật (Poly Haven CC0) + tone map ACES + môi trường phản chiếu
export const TWO_TONE = true; // bật tô hai tông của engine (bóng xanh tím, mặt sáng ấm)

export function build(E) {
  const { THREE, world, add, box, tbox, toon, P, grad } = E;
  const INK = '#241726', rng = P.rng(808);
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const flat = (c) => toon({ color: c });
  const texMat = (c, rx = 1, ry = 1, o = {}) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c, rx, ry), ...o });
  // ---------- vật liệu thật: ảnh màu + pháp tuyến + độ nhám, tải từ web/tai-san (python3 tai-vat-lieu.py) ----------
  const cho = [], loader = new THREE.TextureLoader();
  const anh = (ten, rx, ry, srgb) => { const t = loader.load(`tai-san/${ten}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; cho.push(new Promise((ok) => { const k = setInterval(() => { if (t.image && t.image.complete !== false && t.image.width) { clearInterval(k); ok(); } }, 30); })); return t; };
  const pbr = (id, rx = 1, ry = 1, o = {}) => new THREE.MeshStandardMaterial({ map: anh(id + '_mau', rx, ry, true), normalMap: anh(id + '_phap', rx, ry), roughnessMap: anh(id + '_nham', rx, ry), roughness: 1, metalness: 0, envMapIntensity: 0.55, ...o });
  /** khối tròn méo: cầu bị đẩy lồi lõm theo nhiễu, cho đá và lông cừu khỏi tròn vo */
  const lump = (r, detail, amp, freq, seed) => { const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * freq + seed) * Math.cos(v.y * freq * 1.3 + seed * 2) + Math.sin(v.z * freq * 0.9 + seed * 3) * 0.6 + Math.sin((v.x + v.z) * freq * 2.1 + seed) * 0.35; v.multiplyScalar(1 + amp * n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; };

  // ---------- chất liệu vẽ tay ----------
  const co = cv(512, 512, (g, w, h) => { const r = P.rng(6); g.fillStyle = '#6aa040'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = ['#5d9436', '#78ad4a', '#86b858', '#57893a', '#93b85c'][i % 5] + '88'; g.beginPath(); g.ellipse(r() * w, r() * h, 40 + r() * 90, 24 + r() * 50, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) { g.strokeStyle = ['#4f8a30', '#86b85a', '#7aad4c', '#3f7a2a', '#a0c868'][i % 5]; g.lineWidth = 1.5 + r(); const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 6 - 3, y - 6, x + r() * 10 - 5, y - 9 - r() * 9); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#f4efe2', '#f2c531', '#e2607a', '#b48ad8'][i % 4]; g.beginPath(); g.arc(r() * w, r() * h, 2.2, 0, 7); g.fill(); } });
  const daVach = cv(512, 512, (g, w, h) => { const r = P.rng(4); for (let j = 0; j < 12; j++) { const y = j * 44 + r() * 10; g.fillStyle = ['#8a8274', '#7a7266', '#9a9282', '#6e665c', '#857c6e'][j % 5]; g.fillRect(0, y, w, 60); }
    for (let i = 0; i < 90; i++) { g.strokeStyle = r() > 0.5 ? '#5a5248' : '#b0a898'; g.lineWidth = 1.5 + r() * 4; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += 30 + r() * 50; y += (r() - 0.5) * 16; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = '#4a443c'; g.lineWidth = 2 + r() * 3; g.beginPath(); let x = r() * w, y = 0; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 30; y += 80; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = '#6c8a4466'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 12, 0, 0, 7); g.fill(); } });
  const daVien = (base, seed) => cv(128, 128, (g, w, h) => { const r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { g.fillStyle = r() > 0.5 ? '#ffffff22' : '#00000022'; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
    for (let i = 0; i < 5; i++) { g.fillStyle = ['#b8c070aa', '#e8e0c066', '#8aa05c88'][i % 3]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 14, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 3; i++) { g.strokeStyle = '#00000030'; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * w, r() * h); g.lineTo(r() * w, r() * h); g.stroke(); } });
  const xay = cv(512, 256, (g, w, h) => { g.fillStyle = '#b9b2a2'; g.fillRect(0, 0, w, h); const r = P.rng(12); for (let j = 0; j < 4; j++) { let x = j % 2 ? -40 : 0; while (x < w) { const ww = 70 + r() * 50, c = ['#cfc7b6', '#dcd5c5', '#c4bcab', '#d3cbbb'][Math.floor(r() * 4)]; const gr = g.createLinearGradient(0, j * 64, 0, j * 64 + 64); gr.addColorStop(0, '#e6dfd0'); gr.addColorStop(0.2, c); gr.addColorStop(1, '#b0a898'); g.fillStyle = gr; g.fillRect(x + 3, j * 64 + 3, ww - 6, 58); for (let k = 0; k < 14; k++) { g.fillStyle = r() > 0.5 ? '#ffffff22' : '#00000018'; g.fillRect(x + 6 + r() * (ww - 16), j * 64 + 6 + r() * 50, 3 + r() * 6, 2 + r() * 3); } g.strokeStyle = '#7a7366'; g.lineWidth = 3; g.strokeRect(x + 3, j * 64 + 3, ww - 6, 58); x += ww; } } });
  const song = cv(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e4eef4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = P.rng(31);
    for (let i = 0; i < 70; i++) { g.strokeStyle = r() > 0.6 ? '#ffffff' : '#00000022'; g.lineWidth = 2 + r() * 4; g.beginPath(); const x = r() * w, y = r() * h, l = 30 + r() * 90; g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6 - r() * 8, x + l, y); g.stroke(); } });
  const len = cv(256, 256, (g, w, h) => { g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); const r = P.rng(55); for (let i = 0; i < 240; i++) { g.strokeStyle = ['#d8cfbe', '#ffffff', '#c9c0ae', '#e6dfd0'][i % 4]; g.lineWidth = 2 + r() * 2; const x = r() * w, y = r() * h, s = 5 + r() * 7; g.beginPath(); g.arc(x, y, s, r() * 6, r() * 6 + 3.6); g.stroke(); } });
  const dat = cv(256, 256, (g, w, h) => { g.fillStyle = '#a8906a'; g.fillRect(0, 0, w, h); const r = P.rng(71); for (let i = 0; i < 500; i++) { g.fillStyle = ['#8f7a58', '#bca682', '#9a8460', '#c8b490'][i % 4]; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3, 0, 0, 7); g.fill(); } for (const x of [80, 176]) { g.strokeStyle = '#7a684a88'; g.lineWidth = 16; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h); g.stroke(); } });
  const ra = cv(256, 256, (g, w, h) => { g.fillStyle = '#b89650'; g.fillRect(0, 0, w, h); const r = P.rng(81); for (let i = 0; i < 500; i++) { g.strokeStyle = ['#9a7a3c', '#d0b068', '#8a6a30', '#c4a45c'][i % 4]; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y + 16 + r() * 22); g.stroke(); } });
  const voi = cv(256, 256, (g, w, h) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, w, h); const r = P.rng(91); for (let i = 0; i < 22; i++) { g.strokeStyle = '#c9c0ac'; g.lineWidth = 3; g.beginPath(); g.ellipse(r() * w, r() * h, 16 + r() * 22, 10 + r() * 12, r(), 0, 7); g.stroke(); } for (let i = 0; i < 120; i++) { g.fillStyle = r() > 0.5 ? '#ffffff55' : '#00000012'; g.fillRect(r() * w, r() * h, 3 + r() * 8, 2 + r() * 4); } });
  const bienTex = P.tex(song, 60, 40);
  const M = { co: pbr('grass_ground', 110, 55, { color: '#cdf58a', normalScale: new THREE.Vector2(1.4, 1.4) }), da: pbr('cliff_side', 0.18, 0.18, { color: '#d2d6dc' }), daOld: texMat(daVach, 14, 1), xay: texMat(xay, 1, 1), bien: new THREE.MeshToonMaterial({ gradientMap: grad, map: bienTex, color: '#2f7fa8' }), bot: flat('#f4fafc'), dat: pbr('stony_dirt_path', 0.5, 0.5, { color: '#e6d2b0' }), len: new THREE.MeshStandardMaterial({ map: P.tex(len, 2, 2), roughness: 1, color: '#fffaf0', envMapIntensity: 0.5 }), lenToi: new THREE.MeshStandardMaterial({ map: P.tex(len, 2, 2), roughness: 1, color: '#d9d0c0', envMapIntensity: 0.5 }),
    den: flat('#2e2a30'), mong: flat('#1c1a1e'), go: flat('#7a5434'), mai: texMat(ra, 2, 1), voi: pbr('stone_wall', 0.45, 0.45, { color: '#f4efe4' }), do: flat('#c8342c'), hoaTim: flat('#a070c0'), hoaVang: flat('#f2c531'), hoaTrang: flat('#f7f3e8') };
  const STONE = ['#dfe3e8', '#cdd1d6', '#eceff2', '#bcc1c8', '#d6d9dc'].map((c, i) => { const m = pbr('rock_boulder_dry', 0.45, 0.45, { color: c }); for (const t of [m.map, m.normalMap, m.roughnessMap]) t.offset.set(i * 0.21, i * 0.37); return m; });
  const GRASS = ['#5c9438', '#86b85a', '#4f8a30', '#9ac060'].map(flat);

  // ---------- đất: mặt cỏ, gò thoải phía xa, dải đất đá sát mép vách ----------
  add(new THREE.PlaneGeometry(600, 300), M.co, 0, 0, EDGE + 150, world, { cast: false }).rotation.x = -Math.PI / 2;
  for (const [x, z, r, h] of [[-70, 60, 60, 9], [60, 80, 80, 12], [0, 150, 120, 16], [-150, 110, 90, 14], [150, 40, 70, 10]]) { const m = add(lump(1, 3, 0.05, 3, x), M.co, x, -1, z, world, { cast: false }); m.scale.set(r, h, r * 0.8); }
  add(tbox(600, 0.06, 2.2, 1), pbr('coast_land_rocks_01', 0.25, 0.25, { color: '#d8d4c8' }), 0, 0.03, EDGE + 1.1, world, { cast: false });
  // ---------- vách đá có thớ tầng, đá nhô, bọt sóng dưới chân ----------
  add(tbox(600, 16, 3, 16), M.da, 0, -8, EDGE - 1.5, world, { cast: false });
  for (let i = 0; i < 70; i++) { const x = -150 + i * 4.3 + rng() * 2, s = 1.2 + rng() * 2.2; const m = add(lump(1, 1, 0.14, 2.4, i), STONE[i % 5], x, -0.6 - rng() * 12, EDGE - 2.4 - rng() * 1.8, world, { cast: false }); m.scale.set(s * 1.3, s, s); m.rotation.set(rng(), rng() * 3, rng() * 0.5); }
  for (let i = 0; i < 34; i++) { const s = 0.4 + rng() * 0.7, m = add(lump(1, 1, 0.16, 2.6, i * 3), STONE[i % 5], -70 + i * 4.2 + rng() * 2, s * 0.3, EDGE + 0.3 + rng() * 1.2, world); m.scale.set(s * 1.4, s * 0.7, s); m.rotation.y = rng() * 6; }
  const foam = []; for (let i = 0; i < 40; i++) { const m = add(lump(1, 1, 0.2, 2, i), M.bot, -150 + i * 7.6 + rng() * 3, -14.8, EDGE - 3.6 - rng() * 2.4, world, { cast: false }); m.scale.set(3 + rng() * 3, 0.3, 1.2 + rng()); m.userData.s0 = m.scale.clone(); m.userData.ph = rng() * 6.28; foam.push(m); }
  // ---------- biển có vân sóng trôi + dải bọt ----------
  const seaU = { t: { value: 0 }, gio: { value: 0 }, near: { value: new THREE.Color('#1a5596') }, mid: { value: new THREE.Color('#167fb2') }, far: { value: new THREE.Color('#7fc4e0') }, crest: { value: new THREE.Color('#e9f8ff') }, trough: { value: new THREE.Color('#0e4a80') } };
  const seaMat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...seaU }, fog: true,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform float t, gio; uniform vec3 near, mid, far, crest, trough; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      void main(){ float d = distance(vW.xz, cameraPosition.xz); float k = smoothstep(8., 320., d);
        vec3 c = k < .35 ? mix(near, mid, k/.35) : mix(mid, far, (k-.35)/.65);
        vec2 p = vec2(vW.x*.07, vW.z*.55) + vec2(t*.12*(1.+gio), t*.35*(1.+gio*2.));
        float n = noise(p) * .65 + noise(p*2.1 + 9.) * .35;
        float w = .012 + .02*gio;                                         // gợn thưa: chỉ vài phần trăm mặt nước
        c = mix(c, trough, smoothstep(.30 + w, .30, n) * (.5 - .3*k));
        c = mix(c, crest, smoothstep(.74 - w*2., .78, n) * (.55 + .45*gio) * (1. - .5*k));
        gl_FragColor = vec4(c,1.);
        #include <fog_fragment>
      }` });
  for (const k in seaU) seaMat.uniforms[k] = seaU[k];
  add(new THREE.PlaneGeometry(1800, 1000), seaMat, 0, -15, EDGE - 500, world, { cast: false }).rotation.x = -Math.PI / 2;
  const waves = []; for (let i = 0; i < 0; i++) { const m = add(box(4 + rng() * 10, 0.05, 0.35 + rng() * 0.3), M.bot, -140 + rng() * 280, -14.95, EDGE - 8 - rng() * 190, world, { cast: false }); m.userData.x0 = m.position.x; m.userData.ph = rng() * 6.28; waves.push(m); }
  // ---------- mũi đất xa: khối đá méo có chỏm cỏ; hải đăng; đảo nhỏ ----------
  const mui = (x, z, w, h, d) => { const g = new THREE.Group(); g.position.set(x, -15, z); world.add(g); for (let i = 0; i < 5; i++) { const m = add(lump(1, 2, 0.1, 1.6, x + i), M.da, (i - 2) * w * 0.2, (h + 15) * 0.42, (i % 2) * d * 0.15, g, { cast: false }); m.scale.set(w * 0.2, (h + 15) * (0.5 + (i % 3) * 0.06), d * 0.5); }
    const c = add(lump(1, 2, 0.06, 2, x * 2), flat('#6aa040'), 0, h + 15 - 0.5, 0, g, { cast: false }); c.scale.set(w * 0.5, 5.5, d * 0.46); c.position.y = h + 15 - 3.2; return g; };
  mui(95, -70, 76, 22, 44); mui(-125, -110, 100, 30, 60); mui(20, -270, 70, 16, 40); mui(-40, -200, 30, 9, 20); mui(170, -180, 80, 26, 50);
  { const g = new THREE.Group(); g.position.set(92, 22.5, -66); world.add(g); add(new THREE.CylinderGeometry(1.5, 2.2, 13, 14), M.voi, 0, 6.5, 0, g); for (const y of [3.5, 9]) add(new THREE.CylinderGeometry(1.76, 1.92, 2, 14), M.do, 0, y, 0, g, { cast: false }); add(new THREE.CylinderGeometry(2.0, 2.0, 0.4, 14), M.den, 0, 13.2, 0, g); add(new THREE.CylinderGeometry(1.2, 1.2, 1.8, 10), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 14.3, 0, g, { cast: false }); add(new THREE.ConeGeometry(1.8, 1.6, 10), M.do, 0, 16, 0, g); add(box(4, 2.4, 3), M.voi, 3.4, 1.2, 0, g); }
  // ---------- lối đất chia đôi ruộng + cổng gỗ ----------
  add(tbox(2.3, 0.04, 80, 4), M.dat, 0, 0.02, WZ + 41, world, { cast: false });
  { const g = new THREE.Group(); g.position.set(0, 0, WZ); world.add(g); for (const s of [-1, 1]) add(box(0.24, 1.75, 0.24), M.go, s * 1.0, 0.87, 0, g); for (const y of [0.4, 0.8, 1.2]) add(box(1.9, 0.12, 0.08), M.go, 0, y, 0, g); const d = add(box(2.2, 0.1, 0.08), M.go, 0, 0.8, 0.03, g); d.rotation.z = 0.42; }
  // ---------- nhà đá mái rạ, có ống khói và hàng rào đá thấp ----------
  const nha = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g); add(tbox(6.5, 2.8, 4.2, 2), M.voi, 0, 1.4, 0, g);
    const r = add(new THREE.CylinderGeometry(0.01, 3.1, 2.6, 4, 1), M.mai, 0, 4.1, 0, g); r.rotation.y = Math.PI / 4; r.scale.set(1.6, 1, 1.05);
    add(box(0.9, 1.8, 0.1), M.go, -1.2, 0.9, 2.12, g, { cast: false }); for (const s of [0.6, 2.2]) { add(box(0.8, 0.8, 0.1), flat('#3a5068'), s, 1.6, 2.12, g, { cast: false }); add(box(0.96, 0.12, 0.16), M.go, s, 1.14, 2.14, g, { cast: false }); }
    add(tbox(0.8, 1.8, 0.8, 1), STONE[1], 2.4, 4.3, 0, g); for (let i = 0; i < 9; i++) { const m = add(lump(0.3, 1, 0.15, 3, i), STONE[i % 5], -4.6 + i * 0.5, 0.25, 3.4, g); m.scale.set(1.3, 0.9, 1); } return g; };
  nha(-24, 14, 0.5); nha(26, 20, -0.6); nha(-52, -2, 1.0); nha(48, 2, -1.1);
  // ---------- cỏ bụi nhiều tầng, thạch nam tím, hoa dại, đá lăn ----------
  for (let i = 0; i < 520; i++) { const x = (rng() - 0.5) * 130, z = WZ + 0.8 + rng() * 64; if (Math.abs(x) < 1.5) continue; const s = 0.2 + rng() * 0.4, g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
    for (let k = 0; k < 3; k++) { const t = add(new THREE.ConeGeometry(0.028 * s * 3, 0.9 * s * (0.7 + k * 0.2), 4), GRASS[(i + k) % 4], (k - 1) * 0.08 * s * 3, 0.4 * s, (k % 2) * 0.06, g, { cast: false }); t.rotation.z = (k - 1) * 0.35 + (rng() - 0.5) * 0.2; } }
  for (let i = 0; i < 60; i++) { const x = (rng() - 0.5) * 110, z = WZ + 1.5 + rng() * 50; if (Math.abs(x) < 1.8) continue; const s = 0.3 + rng() * 0.4, b = add(lump(1, 1, 0.2, 3, i), flat('#4f7a34'), x, s * 0.35, z, world); b.scale.set(s * 1.3, s * 0.7, s); for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.08 + rng() * 0.05, 5, 4), [M.hoaTim, M.hoaTim, M.hoaVang, M.hoaTrang][(i + k) % 4], x + (rng() - 0.5) * s * 1.6, s * 0.6 + rng() * 0.15, z + (rng() - 0.5) * s, world, { cast: false }); }
  for (let i = 0; i < 40; i++) { const x = (rng() - 0.5) * 100, z = WZ + 2 + rng() * 50, s = 0.2 + rng() * 0.5; if (Math.abs(x) < 1.6) continue; const m = add(lump(1, 1, 0.16, 2.6, i * 5), STONE[i % 5], x, s * 0.35, z, world); m.scale.set(s * 1.3, s * 0.7, s); m.rotation.y = rng() * 6; }

  // ---------- đá phiến góc cạnh: hộp bị xô lệch tám góc (đá vôi tách lớp, không tròn như cuội) ----------
  const phien = (seed, k = 0.16) => { const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position, r = P.rng(seed), off = {};
    for (let i = 0; i < p.count; i++) { const key = `${Math.sign(p.getX(i))}${Math.sign(p.getY(i))}${Math.sign(p.getZ(i))}`; if (!off[key]) off[key] = [(r() - 0.5) * k, (r() - 0.5) * k * 0.7, (r() - 0.5) * k]; const o = off[key]; p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]); }
    g.computeVertexNormals(); return g; };
  const PHIEN = [1, 2, 3, 4, 5, 6, 7].map((k) => phien(k * 13));
  const voiDa = (base, seed) => cv(128, 128, (g, w, h) => { const r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.strokeStyle = r() > 0.5 ? '#ffffff2a' : '#0000002a'; g.lineWidth = 1 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + r() * 8 - 4, w * 0.7, y + r() * 8 - 4, w, y + r() * 6 - 3); g.stroke(); }
    for (let i = 0; i < 90; i++) { g.fillStyle = r() > 0.5 ? '#ffffff1c' : '#00000018'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#c9c46a99', '#e6e0c888', '#7f9a5488'][i % 3]; g.beginPath(); g.ellipse(r() * w, r() * h, 5 + r() * 12, 3 + r() * 8, r() * 3, 0, 7); g.fill(); } });
  const VOI = ['#e2e6ec', '#ced3da', '#f0f2f5', '#bec4cc', '#d8dce0', '#e6e8ea'].map((c, i) => { const m = pbr('rock_boulder_dry', 0.5, 0.32, { color: c, normalScale: new THREE.Vector2(1.5, 1.5) }); for (const t of [m.map, m.normalMap, m.roughnessMap]) t.offset.set(i * 0.17, i * 0.29); return m; });

  // ---------- tường có khe (bên trái): đá phiến xếp khan thành từng hàng, viên tựa vào viên, xen đá dựng đứng,
  //            lỗ thông gió rải rác nhìn xuyên được, hàng đá nóc dựng nghiêng ----------
  const stones = [];
  const dat1 = (geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { const m = add(geo, mat, x, y, z, world); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.userData.p0 = m.position.clone(); m.userData.ph = rng() * 6.28; stones.push(m); return m; };
  { const r = P.rng(21), X0 = -LEN - 1, X1 = -1.35; let y = 0.0;
    for (let row = 0; row < 6; row++) { const h = row < 2 ? 0.3 : 0.24 + r() * 0.04; let x = X0 + r() * 0.2;
      while (x < X1) { const dung = r() < 0.14 && row < 4; // đá dựng đứng, cao gấp đôi hàng
        const w = dung ? 0.16 + r() * 0.1 : 0.34 + r() * 0.42, hh = dung ? h * 2 - 0.02 : h, d = 0.4 + r() * 0.12;
        if (r() > 0.17 || row === 0) dat1(PHIEN[Math.floor(r() * 7)], VOI[Math.floor(r() * 6)], x + w / 2, y + hh / 2, WZ + (r() - 0.5) * 0.05, w * 0.98, hh * 0.96, d, (r() - 0.5) * 0.08, (r() - 0.5) * 0.14, dung ? (r() - 0.5) * 0.3 : (r() - 0.5) * 0.1);
        x += w + (r() < 0.45 ? 0.07 + r() * 0.1 : 0.015); }
      y += h; }
    for (let x = X0; x < X1; x += 0.2 + r() * 0.06) dat1(PHIEN[Math.floor(r() * 7)], VOI[Math.floor(r() * 6)], x, y + 0.17, WZ, 0.13 + r() * 0.05, 0.36 + r() * 0.08, 0.44, 0, (r() - 0.5) * 0.2, 0.32 + r() * 0.25); // hàng nóc
    for (let i = 0; i < 16; i++) { const m = add(PHIEN[i % 7], VOI[i % 6], -5.4 + (i % 5) * 0.5 + (i > 9 ? 0.2 : 0), 0.1 + Math.floor(i / 5) * 0.19, WZ + 2.5 + (i % 3) * 0.28, world); m.scale.set(0.5, 0.18, 0.4); m.rotation.y = i * 0.7; } }

  // ---------- tường đặc (bên phải): đá đẽo vuông xây vữa, mạch so le, đá nóc phẳng, trụ đầu tường.
  //            Ba đoạn, trục xoay ở chân để đổ rạp về phía đất liền ----------
  const segs = [];
  { const r = P.rng(33), vua = new THREE.MeshStandardMaterial({ color: '#8f887a', roughness: 1 }), khoi = ['#f6efdc', '#efe7d2', '#fbf5e6', '#e9e1cc'].map((c, i) => { const nm = anh('rock_boulder_dry_phap', 0.3, 0.16); nm.offset.set(i * 0.31, i * 0.13); return new THREE.MeshStandardMaterial({ color: c, normalMap: nm, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.82, metalness: 0, envMapIntensity: 0.6 }); }), Lg = (LEN - 0.4) / 3, vuong = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 3; i++) { const cx = 1.3 + Lg / 2 + i * Lg, g = new THREE.Group(); g.position.set(cx, 0, WZ + 0.24); world.add(g);
      add(box(Lg - 0.02, WH - 0.02, 0.4), vua, 0, WH / 2, -0.24, g);
      for (let row = 0; row < 5; row++) { const bh = WH / 5; let x = -Lg / 2 - (row % 2 ? 0.3 : 0);
        while (x < Lg / 2 - 0.02) { const w = 0.6, x0 = Math.max(x, -Lg / 2), x1 = Math.min(x + w, Lg / 2); if (x1 - x0 > 0.08) { const m = add(vuong, khoi[Math.floor(r() * 4)], (x0 + x1) / 2, row * bh + bh / 2, -0.24, g); m.scale.set((x1 - x0) - 0.03, bh - 0.03, 0.46); } x += w; } }
      for (let x = -Lg / 2; x < Lg / 2 - 0.05; x += 0.94) { const w = Math.min(0.92, Lg / 2 - x), m = add(vuong, khoi[2], x + w / 2, WH + 0.07, -0.24, g); m.scale.set(w - 0.02, 0.14, 0.6); }
      if (i === 0 || i === 2) { const px = (i === 0 ? -1 : 1) * (Lg / 2 - 0.3); add(box(0.62, WH + 0.34, 0.62), khoi[1], px, (WH + 0.34) / 2, -0.24, g); add(box(0.74, 0.12, 0.74), khoi[2], px, WH + 0.4, -0.24, g); const cp = add(new THREE.ConeGeometry(0.42, 0.3, 4), khoi[2], px, WH + 0.6, -0.24, g); cp.rotation.y = Math.PI / 4; }
      segs.push(g); } }
  { const g = new THREE.Group(); g.position.set(4.6, 0, WZ + 1.6); world.add(g); add(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 12), flat('#8f98a4'), 0, 0.21, 0, g); add(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), flat('#b9b2a4'), 0, 0.4, 0, g, { cast: false }); add(box(1.6, 0.05, 0.12), flat('#f2c531'), 1.0, 0.03, 0.3, g); }

  // ---------- cừu: thân lông xù lồi lõm, cổ, đầu thuôn có mõm, tai ngang, bốn chân có khớp và móng, đuôi ----------
  const woolBody = lump(0.46, 3, 0.085, 7.5, 1), woolSmall = lump(0.2, 2, 0.12, 9, 2);
  const cuu = (i) => { const g = new THREE.Group(); world.add(g); const sc = 0.88 + ((i * 37) % 10) / 40, lamb = i % 9 === 8, k = lamb ? 0.6 : sc; g.scale.setScalar(k);
    const wool = i % 5 === 3 ? M.lenToi : M.len, face = i % 4 === 1 ? flat('#e8dfd0') : M.den;
    const b = add(woolBody, wool, 0, 0.84, 0, g); b.scale.set(1.42, 1.0, 1.04);
    const ch = add(woolSmall, wool, 0.52, 0.92, 0, g); ch.scale.set(1.3, 1.5, 1.5); const rp = add(woolSmall, wool, -0.6, 0.86, 0, g); rp.scale.set(1.1, 1.5, 1.6);
    add(woolSmall, wool, -0.74, 0.72, 0, g).scale.set(0.5, 0.9, 0.5);
    const hd = new THREE.Group(); hd.position.set(0.66, 1.02, 0); g.add(hd); g.userData.head = hd;
    const sk = add(new THREE.SphereGeometry(0.17, 12, 10), face, 0.14, 0.02, 0, hd); sk.scale.set(1.25, 1.0, 0.86);
    const mz = add(new THREE.SphereGeometry(0.115, 10, 8), face, 0.32, -0.07, 0, hd); mz.scale.set(1.25, 0.9, 0.9);
    add(new THREE.SphereGeometry(0.04, 6, 5), M.mong, 0.44, -0.07, 0, hd, { cast: false }).scale.set(0.6, 0.7, 1.4);
    add(woolSmall, wool, 0.04, 0.16, 0, hd).scale.set(0.85, 0.6, 0.85);
    for (const s of [-1, 1]) { const e = add(new THREE.SphereGeometry(0.09, 8, 6), face, 0.03, 0.04, s * 0.2, hd); e.scale.set(0.55, 0.4, 1.35); e.rotation.x = s * 0.5;
      add(new THREE.SphereGeometry(0.034, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8c068' }), 0.2, 0.06, s * 0.125, hd, { cast: false }); add(new THREE.SphereGeometry(0.018, 6, 5), new THREE.MeshBasicMaterial({ color: '#1c1a1e' }), 0.225, 0.06, s * 0.14, hd, { cast: false }).scale.set(1, 0.5, 1.6); }
    g.userData.legs = [[0.36, 0.17], [0.36, -0.17], [-0.42, 0.17], [-0.42, -0.17]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.56, z); g.add(l);
      add(new THREE.CylinderGeometry(0.06, 0.045, 0.3, 7), face, 0, -0.14, 0, l); add(new THREE.CylinderGeometry(0.04, 0.035, 0.24, 7), face, 0, -0.4, 0, l); add(new THREE.CylinderGeometry(0.05, 0.055, 0.07, 7), M.mong, 0, -0.53, 0, l); return l; });
    return g; };
  const flock = Array.from({ length: 18 }, (_, i) => cuu(i));

  // ---------- vật tiền cảnh đóng khung ----------
  const TIEN = { coc: [], lau: [], da: [] };
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); world.add(g); add(box(0.2, 2.3, 0.2), M.go, 0, 1.15, 0, g); add(box(0.26, 0.08, 0.26), flat('#5a3e26'), 0, 2.32, 0, g); const w = add(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 5), flat('#6a6a72'), 1.5, 1.7, 0, g); w.rotation.z = Math.PI / 2 - 0.06; const w2 = add(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 5), flat('#6a6a72'), 1.5, 1.1, 0, g); w2.rotation.z = Math.PI / 2 - 0.04; TIEN.coc.push(g); }
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); world.add(g); for (let k = 0; k < 11; k++) { const h = 1.3 + ((k * 37) % 7) * 0.12, b = add(new THREE.ConeGeometry(0.035, h, 4), GRASS[k % 4], (k - 5) * 0.07, h / 2, ((k * 13) % 5) * 0.04, g, { cast: false }); b.rotation.z = (k - 5) * 0.06; if (k % 3 === 0) add(new THREE.SphereGeometry(0.05, 6, 5), flat('#d9c89a'), (k - 5) * 0.07 - (k - 5) * 0.06 * h * 0.5, h, 0, g, { cast: false }).scale.set(0.7, 2.4, 0.7); } TIEN.lau.push(g); }
  for (let i = 0; i < 2; i++) { const g = new THREE.Group(); world.add(g); const m = add(PHIEN[i + 2], VOI[i + 1], 0, 0.9, 0, g); m.scale.set(0.7, 1.9, 0.5); m.rotation.z = 0.08; add(PHIEN[i], VOI[i + 3], 0.5, 0.25, 0.1, g).scale.set(0.6, 0.5, 0.5); TIEN.da.push(g); }

  // ---------- trạng thái ----------
  const state = (S, f) => {
    const t = f / 30, gio = S.gio || 0; // gio 0..1: sức gió
    seaU.t.value = t; seaU.gio.value = gio; if (S.bien) { seaU.near.value.set(S.bien[0]); seaU.mid.value.set(S.bien[1]); seaU.far.value.set(S.bien[2]); seaU.crest.value.set(S.bien[3]); seaU.trough.value.set(S.bien[4]); }
    const dem = { coc: 0, lau: 0, da: 0 }; for (const k in TIEN) TIEN[k].forEach((g) => g.position.set(0, -80, 0)); for (const v of S.tien || []) { const g = TIEN[v.k][dem[v.k]++]; if (!g) continue; g.position.set(v.x, v.y || 0, v.z); g.rotation.y = v.ry || 0; g.scale.setScalar(v.s || 1); }
    for (const m of waves) { m.position.x = m.userData.x0 + Math.sin(t * (0.5 + gio) + m.userData.ph) * (1.5 + gio * 3); m.scale.y = 1 + gio * 3; }
    for (const m of foam) { const k = 1 + (0.15 + gio * 0.5) * Math.sin(t * (1.2 + gio * 2) + m.userData.ph); m.scale.set(m.userData.s0.x * k, m.userData.s0.y * (1 + gio * 3), m.userData.s0.z * k); }
    for (const m of stones) { const p = m.userData.p0, k = gio * 0.012; m.position.set(p.x + Math.sin(f * 1.7 + m.userData.ph) * k, p.y + Math.abs(Math.sin(f * 2.3 + m.userData.ph)) * k, p.z + Math.cos(f * 1.3 + m.userData.ph) * k); }
    segs.forEach((g, i) => { const k = Math.max(0, Math.min(1, (S.do || 0) * 1.3 - i * 0.15)), e = k * k; g.rotation.x = e * (Math.PI / 2 - 0.04); g.position.y = e * 0.04; });
    flock.forEach((g, i) => { const v = S.cuu && S.cuu[i]; if (!v) { g.position.set(0, -60, 0); return; } g.position.set(v.x, v.y || 0, v.z); g.rotation.set(0, v.ry || 0, v.rz || 0);
      g.userData.head.rotation.z = v.an ? -0.95 : (v.nhin ? 0.12 : -0.08) + (v.buoc ? Math.sin(f * 0.6 + i) * 0.06 : 0);
      const w = v.buoc ? Math.sin(f * 0.6 + i) * 0.5 : 0; g.userData.legs.forEach((l, k) => { l.rotation.z = (k % 2 ? -1 : 1) * (k < 2 ? 1 : -1) * w; }); });
  };
  return { state, ready: Promise.all(cho) };
}
