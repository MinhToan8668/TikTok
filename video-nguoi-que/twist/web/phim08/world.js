// Thế giới phim 08 "The wall full of holes": cánh đồng trên vách đá, biển ở phía bắc (-z).
// Tường chạy dọc mép vách ở z = WZ. Ruộng của "our guy" là x < 0 (tường có khe), của đối thủ là x > 0 (tường đặc).
export const WZ = -10, EDGE = -12.5, WH = 1.55, LEN = 17;
// Mặc định: bản vẽ tay kiểu Ricks Clips (màu phẳng rực, viền mực, không ảnh chụp). Thêm ?ve=0 để xem bản vật liệu thật.
const VE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('ve') !== '0';
export const VE_TAY = VE;
export const PBR = !VE; // vật liệu thật (Poly Haven CC0) + tone map ACES + môi trường phản chiếu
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
  const MAU_VE = { grass_ground: '#79c443', cliff_side: '#a7a3b4', rock_boulder_dry: '#c9c2b6', rock_wall_08: '#a39aa6', stone_wall: '#cfc2a6', stony_dirt_path: '#a9763f', coast_land_rocks_01: '#8f7b63', curly_teddy_natural: '#ffffff', mossy_rock: '#8fae58', rock_face: '#9a8f86' };
  // tấm màu vẽ tay: nền phẳng + vài vệt cọ đậm nhạt, không hạt ảnh chụp
  const veTam = (base, seed) => cv(160, 160, (g, w, h) => { const r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.globalAlpha = 0.05 + r() * 0.07; g.fillStyle = r() < 0.5 ? '#ffffff' : '#20123a'; const x = r() * w, y = r() * h, L = 14 + r() * 40, t = 3 + r() * 7; for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, L, t, r() * 0.5 - 0.25, 0, 6.3); g.fill(); } } g.globalAlpha = 1; });
  const veMat = (id, rx, ry, o) => { const c = new THREE.Color(MAU_VE[id] || '#bbbbbb'); if (o.color && !o.vertexColors) c.multiply(new THREE.Color(o.color).lerp(new THREE.Color('#ffffff'), 0.45)); else if (o.color) c.set(o.color); if (o.vertexColors) c.set('#ffffff');
    return new THREE.MeshToonMaterial({ gradientMap: grad, map: o.vertexColors ? null : P.tex(veTam('#' + c.getHexString(), id.length * 7 + rx), Math.max(1, rx / 3), Math.max(1, ry / 3)), color: o.vertexColors ? c : '#ffffff', vertexColors: !!o.vertexColors, side: o.side ?? THREE.FrontSide }); };
  const pbr = (id, rx = 1, ry = 1, o = {}) => VE ? veMat(id, rx, ry, o) : new THREE.MeshStandardMaterial({ map: anh(id + '_mau', rx, ry, true), normalMap: anh(id + '_phap', rx, ry), roughnessMap: anh(id + '_nham', rx, ry), roughness: 1, metalness: 0, envMapIntensity: 0.55, ...o });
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
  const M = { co: pbr('grass_ground', 110, 55, { color: '#cdf58a', normalScale: new THREE.Vector2(1.4, 1.4) }), da: pbr('cliff_side', 0.18, 0.18, { color: '#a4b2c0' }), daOld: texMat(daVach, 14, 1), xay: texMat(xay, 1, 1), bien: new THREE.MeshToonMaterial({ gradientMap: grad, map: bienTex, color: '#2f7fa8' }), bot: flat('#f4fafc'), dat: pbr('stony_dirt_path', 0.5, 0.5, { color: '#e6d2b0' }), len: new THREE.MeshStandardMaterial({ map: P.tex(len, 2, 2), roughness: 1, color: '#fffaf0', envMapIntensity: 0.5 }), lenToi: new THREE.MeshStandardMaterial({ map: P.tex(len, 2, 2), roughness: 1, color: '#d9d0c0', envMapIntensity: 0.5 }),
    den: flat('#2e2a30'), mong: flat('#1c1a1e'), go: flat('#7a5434'), mai: texMat(ra, 2, 1), voi: pbr('stone_wall', 0.45, 0.45, { color: '#f4efe4' }), do: flat('#c8342c'), hoaTim: flat('#a070c0'), hoaVang: flat('#f2c531'), hoaTrang: flat('#f7f3e8') };
  const STONE = ['#dfe3e8', '#cdd1d6', '#eceff2', '#bcc1c8', '#d6d9dc'].map((c, i) => { const m = pbr('rock_boulder_dry', 0.45, 0.45, { color: c }); for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.offset.set(i * 0.21, i * 0.37); return m; });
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
  // [x, z, rộng, cao, sâu, hạt giống, kiểu]: 'mui' = mũi đất mặt cỏ có vách dựng, 'nui' = núi có sống núi và đỉnh, 'cot' = cột đá giữa biển
  const MUI = [[110, -84, 120, 24, 70, 1.3, 'mui'], [-135, -120, 130, 34, 80, 4.1, 'mui'], [30, -330, 150, 46, 80, 2.2, 'nui'], [-40, -200, 34, 13, 24, 5.7, 'cot'], [210, -240, 170, 60, 100, 0.6, 'nui'], [-70, -235, 30, 9, 20, 3.4, 'cot'], [-100, -262, 14, 5, 10, 6.2, 'cot']];
  const seaU = { dao: { value: MUI.map(m => new THREE.Vector4(m[0], m[1], m[2] / 2, m[4] / 2)) }, daoS: { value: MUI.map(m => m[5]) }, t: { value: 0 }, gio: { value: 0 }, deep: { value: new THREE.Color('#0b3c66') }, shal: { value: new THREE.Color('#1f86a8') }, foam: { value: new THREE.Color('#f4fbff') },
    skyHor: { value: new THREE.Color('#b8d0ec') }, skyTop: { value: new THREE.Color('#3373cc') }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color('#fff3e0') }, sunK: { value: 1 }, phan: { value: 0.86 }, shoreZ: { value: EDGE - 3 } };
  const seaMat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...seaU }, fog: true,
    vertexShader: `#include <fog_pars_vertex>
      varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `#include <fog_pars_fragment>
      uniform vec4 dao[7]; uniform float daoS[7]; uniform float t, gio, sunK, shoreZ, phan; uniform vec3 deep, shal, foam, skyHor, skyTop, sunDir, sunCol; varying vec3 vW;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      // chiều cao mặt sóng: năm lớp sóng chạy vào bờ + gợn nhỏ; gió mạnh thì sóng cao và dốc hơn
      float Sg(float x){ return 1. - 2.*pow(abs(sin(x*.5)), 1.15); }
      float H(vec2 p){ float a = .22 + .5*gio, h = 0.;
        vec2 q = p + 2.5*vec2(noise(p*.045 + 3.), noise(p*.045 + 11.));   // bẻ cong đầu sóng để không thành vạch thẳng
        h += a* .55*Sg(dot(q, vec2( .09, .27)) + t*1.0);
        h += a* .40*Sg(dot(q, vec2(-.23, .31)) + t*1.3 + 1.3);
        h += a* .30*Sg(dot(q, vec2( .41, .52)) + t*1.8 + 4.1);
        h += a* .20*Sg(dot(q, vec2(-.77, .93)) + t*2.4 + 2.2);
        h += a* .55*(noise(p*.55 + vec2(t*.3, t*.5)) - .5);
        h += a* .34*(noise(p*1.6 + vec2(-t*.5, t*.8)) - .5);
        h += a* .16*(noise(p*4.3 + vec2(t*.7, -t*.6)) - .5);
        return h; }
      void main(){
        vec2 p = vW.xz; float d = distance(p, cameraPosition.xz);
        float e = .22 + d*.0035;                                    // bước lấy đạo hàm lớn dần theo khoảng cách để xa không lấm tấm
        float h0 = H(p), hx = H(p + vec2(e, 0.)), hz = H(p + vec2(0., e));
        float lam = max(.2, 1. / (1. + d*.011));                            // xa thì sóng phẳng dần
        vec3 n = normalize(vec3(-(hx - h0)/e*lam, 1., -(hz - h0)/e*lam));
        vec3 v = normalize(cameraPosition - vW);
        float nv = max(dot(n, v), 0.);
        float fres = .02 + .98*pow(1. - nv, 5.);
        vec3 r = reflect(-v, n);
        vec3 sky = mix(skyHor, skyTop, clamp(r.y*1.5, 0., 1.));
        vec3 body = mix(deep, shal, clamp(.25 + h0*1.2*lam + pow(1. - nv, 2.)*.4, 0., 1.)); // lưng sóng trong hơn, nhìn xiên sáng hơn
        vec3 c = mix(body, sky*phan, clamp(fres, 0., .62));
        float sd = max(dot(r, normalize(sunDir)), 0.);
        c += sunCol * sunK * (pow(sd, 260.)*5. + pow(sd, 40.)*.09);  // lấp lánh nắng
        float cap = smoothstep(.55, .95, h0/(.22 + .5*gio)*.5 + .5) * smoothstep(.45, .8, noise(p*1.7 + t*.5)) * (.12 + .88*gio) * lam;
        float bo = smoothstep(shoreZ - 9., shoreZ, vW.z) * smoothstep(.35, .7, noise(p*vec2(.5, 1.6) + vec2(t*.3, -t*1.2)) + .25*sin(vW.z*1.4 + t*2.));
        float chan = 0., toi = 0.;
        for (int i = 0; i < 7; i++) { vec2 dd = (p - dao[i].xy) / dao[i].zw; float ag = atan(dd.y, dd.x), q = length(dd) / (1. + .16*sin(ag*3. + daoS[i]) + .07*sin(ag*5. + daoS[i]*2.3)) / .965;
          float rong = 2.2 / min(dao[i].z, dao[i].w);                 // dải bọt rộng chừng vài mét dù đảo to hay nhỏ
          chan = max(chan, (1. - smoothstep(1.05, 1.05 + rong*2.2, q)) * smoothstep(.3, .62, noise(p*.9 + vec2(t*.5, -t*.4)) + .35*sin(q*26./rong*.08 - t*1.6)));
          toi = max(toi, 1. - smoothstep(1., 1.05 + rong*5., q)); }
        c = mix(c, shal*1.15, toi*.35);                               // nước nông quanh chân đá trong hơn
        c = mix(c, foam, clamp(cap + bo + chan*.85, 0., 1.));
        gl_FragColor = vec4(c, 1.);
        #include <fog_fragment>
      }` });
  for (const k in seaU) seaMat.uniforms[k] = seaU[k];
  add(new THREE.PlaneGeometry(1800, 1000), seaMat, 0, -15, EDGE - 500, world, { cast: false }).rotation.x = -Math.PI / 2;
  const waves = []; for (let i = 0; i < 0; i++) { const m = add(box(4 + rng() * 10, 0.05, 0.35 + rng() * 0.3), M.bot, -140 + rng() * 280, -14.95, EDGE - 8 - rng() * 190, world, { cast: false }); m.userData.x0 = m.position.x; m.userData.ph = rng() * 6.28; waves.push(m); }
  // ---------- núi đá / mũi đất: vách dựng lồi lõm có thớ tầng, đỉnh phủ cỏ rêu, đá lở dưới chân ----------
  // Hình thật: mũi đất là mặt cỏ nghiêng, kết thúc bằng vách dựng xuống biển; núi có sống núi toả từ đỉnh, sườn thoải dần ra chân; cột đá thì nhọn, mảnh.
  const h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const nh = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
  const fbm = (x, y, o = 5) => { let s = 0, k = 0.5; for (let i = 0; i < o; i++) { s += k * nh(x, y); x = x * 2.03 + 11.3; y = y * 2.03 + 7.7; k *= 0.5; } return s; };
  const songNui = (x, y, o = 5) => { let s = 0, k = 0.5, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(2 * nh(x, y) - 1); n *= n; s += k * n * w; w = Math.min(1, n * 1.6 + 0.25); x = x * 2.07 + 5.1; y = y * 2.07 + 9.2; k *= 0.5; } return s; }; // nhiễu sống núi
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const nuiM = pbr('rock_boulder_dry', 1, 1, { envMapIntensity: 0.25, vertexColors: true, side: THREE.DoubleSide });
  if (!VE) nuiM.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = (modelMatrix * vec4(transformed, 1.)).xyz; vTN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <map_fragment>', `vec3 tW = pow(abs(normalize(vTN)), vec3(5.)); tW /= (tW.x + tW.y + tW.z); const float tS = 1. / 8.;
        diffuseColor *= texture2D(map, vTP.zy*tS)*tW.x + texture2D(map, vTP.xz*tS)*tW.y + texture2D(map, vTP.xy*tS)*tW.z;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (texture2D(roughnessMap, vTP.zy*tS).g*tW.x + texture2D(roughnessMap, vTP.xz*tS).g*tW.y + texture2D(roughnessMap, vTP.xy*tS).g*tW.z);')
      .replace('#include <normal_fragment_maps>', `{ vec3 wn = normalize(vTN); const float nk = 1.5;
        vec3 a1 = texture2D(normalMap, vTP.zy*tS).xyz*2. - 1., a2 = texture2D(normalMap, vTP.xz*tS).xyz*2. - 1., a3 = texture2D(normalMap, vTP.xy*tS).xyz*2. - 1.;
        a1 = vec3(a1.xy*nk + wn.zy, abs(a1.z)*wn.x); a2 = vec3(a2.xy*nk + wn.xz, abs(a2.z)*wn.y); a3 = vec3(a3.xy*nk + wn.xy, abs(a3.z)*wn.z);
        vec3 wB = normalize(a1.zyx*tW.x + a2.xzy*tW.y + a3.xyz*tW.z);
        normal = normalize((viewMatrix * vec4(wB, 0.)).xyz) * faceDirection; }`); };
  const cDa = new THREE.Color('#b9bfc4'), cDaCao = new THREE.Color('#d8d6d0'), cUot = new THREE.Color('#3e4448'), cCo = new THREE.Color('#86b84c'), cCoKho = new THREE.Color('#a8ad5c'), cDat = new THREE.Color('#8a7358');
  const CAO = [];
  const mui = (x, z, w, h, d, seed, kieu) => { const N = kieu === 'cot' ? 120 : 150, rx = w / 2 * 1.4, rz = d / 2 * 1.4;
    const vien = a => 1 + 0.16 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 5 + seed * 2.3);
    const cao = (u, v) => { const a = Math.atan2(v, u), q = Math.hypot(u, v) * 1.4 / vien(a) / 0.965 + 0.05 * (fbm(u * 5 + seed, v * 5) - 0.5), duoi = ss(1.1, 0.985, q); let tren;
      if (kieu === 'nui') { const l = Math.pow(ss(1.0, 0.05, q), 1.25); tren = h * l * (0.22 + 0.78 * songNui(u * 1.5 + seed, v * 1.5 + seed * 0.3) * 1.55) + h * 0.05 * ss(1.0, 0.9, q); }
      else if (kieu === 'cot') { const lech = 0.16 * Math.cos(a - seed), n = fbm(u * 2.4 + seed, v * 2.4, 4), t1 = ss(1.0, 0.9, q), t2 = ss(0.74 + lech, 0.62 + lech, q), t3 = ss(0.42 + lech, 0.34 + lech, q); tren = h * (0.5 * t1 + 0.32 * t2 + 0.18 * t3) * (0.86 + 0.28 * n); tren = tren + (Math.round(tren / (h * 0.11)) * h * 0.11 - tren) * 0.45; } // ba bậc thềm, mặt đá phân tầng ngang
      else { const l = ss(1.0, 0.86 + 0.05 * Math.sin(a * 7 + seed), q); tren = h * l * (0.6 + 0.22 * (u * Math.cos(seed) + v * Math.sin(seed)) + 0.3 * fbm(u * 2.2 + seed, v * 2.2, 4)) + h * 0.1 * songNui(u * 3 + seed, v * 3, 3) * l; } // mặt cỏ nghiêng về một phía
      return -18 + 18.4 * duoi + Math.max(0, tren); };
    const pos = new Float32Array((N + 1) * (N + 1) * 3), uv = new Float32Array((N + 1) * (N + 1) * 2), idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, k = j * (N + 1) + i; pos[k * 3] = u * rx; pos[k * 3 + 1] = cao(u, v); pos[k * 3 + 2] = v * rz; uv[k * 2] = u * rx / 9; uv[k * 2 + 1] = v * rz / 9 + pos[k * 3 + 1] / 7; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b2 = a + 1, c = a + N + 1, e = c + 1; idx.push(a, c, b2, b2, c, e); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    // tô theo độ dốc và độ cao: dốc đứng lộ đá, thoải thì cỏ, sát nước sẫm ướt, đỉnh cao trơ đá nhạt
    const nor = geo.attributes.normal, col = new Float32Array(pos.length), c = new THREE.Color();
    for (let k = 0; k < pos.length / 3; k++) { const y = pos[k * 3 + 1], ny = nor.getY(k), px = pos[k * 3], pz = pos[k * 3 + 2], lm = fbm(px * 0.21 + seed, pz * 0.21, 3);
      const co = ss(0.62, 0.84, ny + (lm - 0.5) * 0.25) * (kieu === 'nui' ? 1 - ss(h * 0.5, h * 0.82, y + lm * h * 0.2) : 1) * ss(-13.6, -11.5, y);
      c.copy(cDa).lerp(cDat, 0.35 * ss(0.35, 0.7, lm) * (1 - co)).lerp(cDaCao, kieu === 'nui' ? ss(h * 0.55, h * 0.95, y) * 0.7 : 0).lerp(cCo, co).lerp(cCoKho, co * ss(0.45, 0.75, fbm(px * 0.07, pz * 0.07 + seed, 3)) * 0.6).lerp(cUot, 1 - ss(-15.2, -12.8, y));
      const tang = 0.9 + 0.2 * (1 - co) * Math.sin(y * 2.6 + lm * 5);   // thớ tầng ngang trên vách đá
      col[k * 3] = c.r * tang; col[k * 3 + 1] = c.g * tang; col[k * 3 + 2] = c.b * tang; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    add(geo, nuiM, x, 0, z, world, { cast: false });
    CAO.push((wx, wz) => cao((wx - x) / rx, (wz - z) / rz));
    // đá lở ngay mép nước
    if (kieu !== 'nui') for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + seed * 2, r = vien(a) * 0.965 / 1.4 * (1.0 + (i % 3) * 0.03), k = (1.0 + (i % 4) * 0.7) * Math.min(1, w / 50), bx = add(lump(1, 1, 0.22, 2.1, i * 3 + seed), nuiM0, x + Math.cos(a) * r * rx, -15 + k * 0.1, z + Math.sin(a) * r * rz, world, { cast: false }); bx.scale.set(k * 1.7, k * 0.7, k * 1.3); bx.rotation.y = i; } };
  const nuiM0 = pbr('rock_boulder_dry', 1, 1, { color: '#6d747a', envMapIntensity: 0.25 });
  for (const m of MUI) mui(...m);
  // dãy núi xa mờ trong sương: lớp nền cho chân trời
  mui(-330, -640, 520, 120, 190, 8.4, 'nui'); mui(140, -720, 600, 150, 200, 3.9, 'nui'); mui(520, -560, 420, 95, 170, 7.1, 'nui');
  { const g = new THREE.Group(); g.position.set(104, CAO[0](104, -92) - 0.4, -92); world.add(g); add(new THREE.CylinderGeometry(1.5, 2.2, 13, 14), M.voi, 0, 6.5, 0, g); for (const y of [3.5, 9]) add(new THREE.CylinderGeometry(1.76, 1.92, 2, 14), M.do, 0, y, 0, g, { cast: false }); add(new THREE.CylinderGeometry(2.0, 2.0, 0.4, 14), M.den, 0, 13.2, 0, g); add(new THREE.CylinderGeometry(1.2, 1.2, 1.8, 10), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 14.3, 0, g, { cast: false }); add(new THREE.ConeGeometry(1.8, 1.6, 10), M.do, 0, 16, 0, g); add(box(4, 2.4, 3), M.voi, 3.4, 1.2, 0, g); }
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
  const VOI = ['#e2e6ec', '#ced3da', '#f0f2f5', '#bec4cc', '#d8dce0', '#e6e8ea'].map((c, i) => { const m = pbr('rock_boulder_dry', 0.5, 0.32, { color: c, normalScale: new THREE.Vector2(1.5, 1.5) }); for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.offset.set(i * 0.17, i * 0.29); return m; });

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

  // ---------- cừu: dựng theo hình thật. Thân hình thùng hơi vuông, lưng phẳng, bụng sâu, mông tròn; cổ vươn chéo lên; đầu hình nêm thuôn về mõm,
  //            mắt ở hai bên, tai lá chìa ngang; chân mảnh so với thân, chân sau có khuỷu gập ra sau; đuôi ngắn rủ. ----------
  /** ống uốn theo các mặt cắt [x, tâmY, bánKínhY, bánKínhZ]; n = độ vuông của mặt cắt (2 = elip) */
  const ong = (mc, n = 2, seg = 28, bui = 0, seed = 0) => { const sub = [], M2 = bui > 0.05 ? 13 : 6, mau = []; // nội suy mượt giữa các mặt cắt
    for (let i = 0; i < mc.length - 1; i++) for (let k = 0; k < M2; k++) { const t = k / M2, e = t * t * (3 - 2 * t); sub.push(mc[i].map((v, j) => j === 0 ? v + (mc[i + 1][j] - v) * t : v + (mc[i + 1][j] - v) * e)); } sub.push(mc[mc.length - 1]);
    const pos = [], uv = [], idx = [], R = sub.length, x0 = sub[0][0], x1 = sub[R - 1][0];
    for (let i = 0; i < R; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * 6.2832, ca = Math.cos(a), sa = Math.sin(a), [x, cy, ry, rz] = sub[i];
      const k = Math.pow(Math.pow(Math.abs(ca), n) + Math.pow(Math.abs(sa), n), -1 / n); let y = ca * k * ry, z = sa * k * rz, xx = x;
      let toi = 1;
      if (bui) { const px = x * 30 + seed, py = (cy + y) * 30, pz = z * 30, b1 = Math.abs(2 * nh(px + pz * 0.6, py + pz * 0.8) - 1), b2 = Math.abs(2 * nh(px * 2.3 - pz * 1.1 + 7, py * 2.3 + pz * 1.7) - 1), lo = Math.pow(b1, 0.6) * 0.72 + Math.pow(b2, 0.7) * 0.28;
        const dd = bui * 0.3 * (lo - 0.45), rr = Math.hypot(y, z) || 1; y += y / rr * dd; z += z / rr * dd; toi = 0.72 + 0.28 * Math.min(1, lo * 1.5); }   // búi lông lồi tròn, khe giữa các búi sẫm hơn
      mau.push(toi, toi, toi);
      pos.push(xx, cy + y, z); uv.push((x - x0) / (x1 - x0), j / seg); }
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b2 = a + 1, c = a + seg + 1, e = c + 1; idx.push(a, b2, c, b2, e, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(mau, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const THAN = ong([[-0.60, 0.70, 0.01, 0.01], [-0.57, 0.69, 0.13, 0.12], [-0.48, 0.67, 0.21, 0.20], [-0.30, 0.655, 0.235, 0.245], [-0.05, 0.64, 0.245, 0.27], [0.18, 0.645, 0.24, 0.26], [0.36, 0.665, 0.225, 0.225], [0.47, 0.70, 0.185, 0.17], [0.53, 0.73, 0.11, 0.10], [0.55, 0.74, 0.01, 0.01]], 2.7, 84, 0.10, 1);
  const CO = ong([[-0.10, 0, 0.17, 0.15], [0.0, 0, 0.165, 0.145], [0.14, 0.005, 0.135, 0.115], [0.27, 0.01, 0.105, 0.09], [0.33, 0.01, 0.085, 0.075]], 2.3, 48, 0.07, 4);
  const DAU = ong([[-0.115, 0.0, 0.008, 0.008], [-0.095, 0.0, 0.07, 0.07], [-0.04, 0.005, 0.098, 0.092], [0.03, 0.0, 0.094, 0.086], [0.10, -0.008, 0.074, 0.066], [0.17, -0.016, 0.058, 0.052], [0.215, -0.02, 0.052, 0.049], [0.245, -0.024, 0.038, 0.04], [0.255, -0.026, 0.006, 0.008]], 2.25, 20);
  const CHOM = ong([[-0.13, 0, 0.01, 0.01], [-0.10, 0, 0.055, 0.075], [-0.03, 0, 0.07, 0.092], [0.03, 0, 0.05, 0.07], [0.06, 0, 0.008, 0.01]], 2.2, 30, 0.06, 7);          // chỏm lông trên trán
  const DUI = ong([[-0.15, 0, 0.01, 0.01], [-0.11, 0, 0.085, 0.07], [0, 0, 0.105, 0.08], [0.1, 0, 0.07, 0.06], [0.14, 0, 0.01, 0.01]], 2.2, 14, 0.03, 9);                     // lông đùi
  const DUOI = ong([[0, 0, 0.03, 0.03], [0.08, 0, 0.026, 0.026], [0.15, 0, 0.012, 0.012]], 2, 10);
  const TAI = new THREE.SphereGeometry(1, 12, 8); TAI.scale(0.075, 0.016, 0.034); TAI.translate(0.06, 0, 0);
  const longM = (c) => pbr('curly_teddy_natural', 7, 3, { color: c, normalScale: new THREE.Vector2(3.4, 3.4), envMapIntensity: 0.3, vertexColors: true });
  const LONG = [longM('#fffaf0'), longM('#efe6d6'), longM('#d8cdb8')], daMat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, envMapIntensity: 0.4 });
  const MAT_DEN = daMat('#2a262c'), MAT_SANG = daMat('#e9e1d2'), MAT_MONG = daMat('#17151a'), MAT_MAT = new THREE.MeshStandardMaterial({ color: '#b98a3a', roughness: 0.15, metalness: 0, envMapIntensity: 1.2 }), MAT_DONG = new THREE.MeshStandardMaterial({ color: '#0c0b0e', roughness: 0.2 }), MAT_MUI = daMat('#3a2e30'), MAT_HONG = daMat('#c9a7a0');
  const truc = (r1, r2, len) => { const g = new THREE.CylinderGeometry(r1, r2, len, 10); g.translate(0, -len / 2, 0); return g; };
  const XUONG = { tren: truc(0.04, 0.028, 0.20), goi: new THREE.SphereGeometry(0.031, 8, 6), duoi: truc(0.024, 0.022, 0.19), mong: truc(0.026, 0.034, 0.05), khuyu: truc(0.05, 0.028, 0.2) };
  const cuu = (i) => { const g = new THREE.Group(); world.add(g); const sc = 0.92 + ((i * 37) % 10) / 45, lamb = i % 9 === 8, k = lamb ? 0.6 : sc; g.scale.setScalar(k);
    const wool = LONG[i % 5 === 3 ? 2 : i % 3 === 1 ? 1 : 0], den = i % 4 !== 1, face = den ? MAT_DEN : MAT_SANG;
    add(THAN, wool, 0, 0, 0, g);
    const tl = add(DUOI, wool, -0.575, 0.70, 0, g); tl.rotation.z = -Math.PI / 2 - 0.12;                                   // đuôi ngắn rủ
    // cổ + đầu: xoay quanh vai
    const hd = new THREE.Group(); hd.position.set(0.42, 0.74, 0); g.add(hd); g.userData.head = hd;
    const co = new THREE.Group(); co.rotation.z = 0.72; hd.add(co); add(CO, wool, 0, 0, 0, co);
    const dau = new THREE.Group(); dau.position.set(0.33 * Math.cos(0.72) + 0.01, 0.33 * Math.sin(0.72) + 0.03, 0); dau.rotation.z = -0.5; hd.add(dau); g.userData.dau = dau;
    add(DAU, face, 0.02, 0, 0, dau); add(CHOM, wool, -0.035, 0.05, 0, dau);
    const mu = add(new THREE.SphereGeometry(0.03, 8, 6), den ? MAT_MUI : MAT_HONG, 0.262, -0.02, 0, dau, { cast: false }); mu.scale.set(0.45, 0.6, 1.1);
    for (const s2 of [-1, 1]) { add(new THREE.SphereGeometry(0.008, 6, 5), MAT_DONG, 0.272, -0.012, s2 * 0.018, dau, { cast: false });
      const e = add(TAI, face, -0.055, 0.03, s2 * 0.08, dau); e.rotation.set(s2 * 0.25, -s2 * 1.35, -0.2);                        // tai lá chìa ngang, hơi cụp
      add(new THREE.SphereGeometry(0.021, 12, 10), MAT_MAT, 0.05, 0.03, s2 * 0.079, dau, { cast: false }); const dt = add(new THREE.SphereGeometry(0.012, 8, 6), MAT_DONG, 0.052, 0.03, s2 * 0.094, dau, { cast: false }); dt.scale.set(1.6, 0.55, 0.6); } // đồng tử nằm ngang
    // chân: trước thẳng, sau gập khuỷu
    g.userData.legs = [[0.36, 0.13, 0], [0.36, -0.13, 0], [-0.40, 0.14, 1], [-0.40, -0.14, 1]].map(([x, z, sau]) => { const l = new THREE.Group(); l.position.set(x, 0.50, z); g.add(l);
      if (sau) { const u = add(XUONG.khuyu, face, -0.01, -0.06, 0, l); u.rotation.z = -0.42; add(XUONG.goi, face, -0.092, -0.243, 0, l); add(XUONG.duoi, face, -0.092, -0.25, 0, l).scale.y = 1.05; add(XUONG.mong, MAT_MONG, -0.092, -0.45, 0, l); }
      else { add(XUONG.tren, face, 0, -0.06, 0, l); add(XUONG.goi, face, 0, -0.26, 0, l); add(XUONG.duoi, face, 0, -0.26, 0, l); add(XUONG.mong, MAT_MONG, 0, -0.45, 0, l); }
      return l; });
    return g; };
  const flock = Array.from({ length: 18 }, (_, i) => cuu(i));

  // ---------- vật tiền cảnh đóng khung ----------
  const TIEN = { coc: [], lau: [], da: [] };
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); world.add(g); add(box(0.2, 2.3, 0.2), M.go, 0, 1.15, 0, g); add(box(0.26, 0.08, 0.26), flat('#5a3e26'), 0, 2.32, 0, g); const w = add(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 5), flat('#6a6a72'), 1.5, 1.7, 0, g); w.rotation.z = Math.PI / 2 - 0.06; const w2 = add(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 5), flat('#6a6a72'), 1.5, 1.1, 0, g); w2.rotation.z = Math.PI / 2 - 0.04; TIEN.coc.push(g); }
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); world.add(g); for (let k = 0; k < 11; k++) { const h = 1.3 + ((k * 37) % 7) * 0.12, b = add(new THREE.ConeGeometry(0.035, h, 4), GRASS[k % 4], (k - 5) * 0.07, h / 2, ((k * 13) % 5) * 0.04, g, { cast: false }); b.rotation.z = (k - 5) * 0.06; if (k % 3 === 0) add(new THREE.SphereGeometry(0.05, 6, 5), flat('#d9c89a'), (k - 5) * 0.07 - (k - 5) * 0.06 * h * 0.5, h, 0, g, { cast: false }).scale.set(0.7, 2.4, 0.7); } TIEN.lau.push(g); }
  for (let i = 0; i < 2; i++) { const g = new THREE.Group(); world.add(g); const m = add(PHIEN[i + 2], VOI[i + 1], 0, 0.9, 0, g); m.scale.set(0.7, 1.9, 0.5); m.rotation.z = 0.08; add(PHIEN[i], VOI[i + 3], 0.5, 0.25, 0.1, g).scale.set(0.6, 0.5, 0.5); TIEN.da.push(g); }

  // ---------- cỏ bụi, hoa dại rải khắp ruộng (gộp thành một lưới để vẫn có viền mực) ----------
  { const r = P.rng(4242), pos = [], nor = [], col = [], c = new THREE.Color(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), e = new THREE.Euler(), qq = new THREE.Quaternion();
    const la = new THREE.ConeGeometry(0.034, 1, 4, 1, true).translate(0, 0.5, 0).toNonIndexed(), hoa = new THREE.IcosahedronGeometry(0.05, 0);
    const gop = (geo, x, y, z, sx, sy, sz, rx, ry, rz, mau) => { m4.compose(v.set(x, y, z), qq.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); n3.getNormalMatrix(m4); c.set(mau); const gp = geo.attributes.position, gn = geo.attributes.normal;
      for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(gn, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } };
    const CO = ['#4f9a32', '#6cb445', '#3f8a2c', '#8cc657', '#5aa63a'], HOA = ['#ffffff', '#ffe066', '#ff9fc0', '#ffffff'];
    for (let i = 0; i < 1500; i++) { const x = -19 + r() * 38, z = -9.3 + r() * 15.5; if (Math.abs(x) < 1.35) continue; const n = 3 + Math.floor(r() * 3), h = 0.14 + r() * 0.24, mau = CO[Math.floor(r() * 5)];
      for (let k = 0; k < n; k++) gop(la, x + (r() - 0.5) * 0.12, 0, z + (r() - 0.5) * 0.12, 1, h * (0.7 + r() * 0.5), 1, (r() - 0.5) * 0.7, r() * 6.28, (r() - 0.5) * 0.7, mau);
      if (i % 9 === 0) { const hy = 0.16 + r() * 0.1; gop(la, x + 0.1, 0, z, 0.5, hy, 0.5, 0, 0, 0, '#4f9a32'); gop(hoa, x + 0.1, hy, z, 1, 0.7, 1, 0, r() * 6, 0, HOA[i % 4]); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    add(geo, new THREE.MeshToonMaterial({ gradientMap: grad, vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, world, { cast: false }); }
  // ---------- đèn bão treo cọc bên ruộng của our guy: quầng sáng ấm trên nền xanh lạnh ----------
  const denG = new THREE.Group(); denG.position.set(-11.6, 0, -7.6); world.add(denG);
  { add(box(0.09, 1.7, 0.09), M.go, 0, 0.85, 0, denG); add(box(0.5, 0.07, 0.07), M.go, 0.2, 1.62, 0, denG);
    const lo = add(box(0.2, 0.26, 0.2), new THREE.MeshBasicMaterial({ color: '#ffd98a', fog: false }), 0.4, 1.38, 0, denG, { cast: false }); add(box(0.24, 0.04, 0.24), flat('#3a2c20'), 0.4, 1.53, 0, denG); add(box(0.24, 0.04, 0.24), flat('#3a2c20'), 0.4, 1.23, 0, denG);
    const quang = P.tex(cv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(0.45, 'rgba(255,170,80,0.45)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), 1, 1);
    const sang = (w, op, x, y, z, rx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: quang, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.x = rx; m.userData.ndSkip = true; denG.add(m); return m; };
    sang(7.5, 0.75, 0.4, 0.05, 0, -Math.PI / 2); denG.userData.quang = [sang(1.5, 0.9, 0.4, 1.38, 0.12, 0), sang(1.5, 0.9, 0.4, 1.38, -0.12, 0)]; }

  // ---------- trạng thái ----------
  const state = (S, f) => {
    const t = f / 30, gio = S.gio || 0; // gio 0..1: sức gió
    denG.visible = !!S.den; if (S.den) { const k = 0.9 + 0.1 * Math.sin(f * 1.3) * Math.sin(f * 0.37); for (const m of denG.userData.quang) m.material.opacity = 0.9 * k; denG.rotation.y = S.den === true ? 0 : S.den; }
    seaU.t.value = t; seaU.gio.value = gio; if (S.bien) { seaU.deep.value.set(S.bien[0]); seaU.shal.value.set(S.bien[1]); seaU.foam.value.set(S.bien[2]); }
    if (S.troi) { const az = S.troi.az * Math.PI / 180, el = S.troi.el * Math.PI / 180; seaU.sunDir.value.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); seaU.skyHor.value.set(S.troi.hor); seaU.skyTop.value.set(S.troi.top); seaU.sunCol.value.set(S.troi.sun); seaU.sunK.value = S.troi.k; seaU.phan.value = S.troi.phan ?? 0.86; }
    const dem = { coc: 0, lau: 0, da: 0 }; for (const k in TIEN) TIEN[k].forEach((g) => g.position.set(0, -80, 0)); for (const v of S.tien || []) { const g = TIEN[v.k][dem[v.k]++]; if (!g) continue; g.position.set(v.x, v.y || 0, v.z); g.rotation.y = v.ry || 0; g.scale.setScalar(v.s || 1); }
    for (const m of waves) { m.position.x = m.userData.x0 + Math.sin(t * (0.5 + gio) + m.userData.ph) * (1.5 + gio * 3); m.scale.y = 1 + gio * 3; }
    for (const m of foam) { const k = 1 + (0.15 + gio * 0.5) * Math.sin(t * (1.2 + gio * 2) + m.userData.ph); m.scale.set(m.userData.s0.x * k, m.userData.s0.y * (1 + gio * 3), m.userData.s0.z * k); }
    for (const m of stones) { const p = m.userData.p0, k = gio * 0.012; m.position.set(p.x + Math.sin(f * 1.7 + m.userData.ph) * k, p.y + Math.abs(Math.sin(f * 2.3 + m.userData.ph)) * k, p.z + Math.cos(f * 1.3 + m.userData.ph) * k); }
    segs.forEach((g, i) => { const k = Math.max(0, Math.min(1, (S.do || 0) * 1.3 - i * 0.15)), e = k * k; g.rotation.x = e * (Math.PI / 2 - 0.04); g.position.y = e * 0.04; });
    flock.forEach((g, i) => { const v = S.cuu && S.cuu[i]; if (!v) { g.position.set(0, -60, 0); return; } g.position.set(v.x, v.y || 0, v.z); g.rotation.set(0, v.ry || 0, v.rz || 0);
      g.userData.head.rotation.z = v.an ? -1.72 : (v.nhin ? 0.16 : -0.06) + (v.buoc ? Math.sin(f * 0.6 + i) * 0.05 : 0); g.userData.dau.rotation.z = v.an ? 0.15 : v.nhin ? -0.35 : -0.5;
      const w = v.buoc ? Math.sin(f * 0.6 + i) * 0.38 : 0; g.userData.legs.forEach((l, k) => { l.rotation.z = (k % 2 ? -1 : 1) * (k < 2 ? 1 : -1) * w; }); });
  };
  return { state, ready: Promise.all(cho) };
}
