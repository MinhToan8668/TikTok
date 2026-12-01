// Video 04 — The band that marched badly. 9:16, 30 fps. Mới dựng 6 cảnh chính để duyệt hình.
// Phần máy dựng chép từ phim01.js (xem ghi chú ở phim02.js): cần tách thành module chung.
import * as THREE from 'three';
import { RGBELoader } from './node_modules/three/examples/jsm/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920, FPS = 30;
const gl = document.createElement('canvas');
const r = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const ra = document.getElementById('cv'); ra.width = W; ra.height = H; const o2 = ra.getContext('2d');
const sc = new THREE.Scene(); sc.fog = new THREE.Fog('#bcd9ee', 60, 420);
const cam = new THREE.PerspectiveCamera(42, W / H, 0.1, 900);

// ───────── tiện ích ─────────
let _s = 20261201; const rnd = () => { _s |= 0; _s = _s + 0x6D2B79F5 | 0; let t = Math.imul(_s ^ _s >>> 15, 1 | _s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const kep = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const tron = u => u * u * (3 - 2 * u), vao = u => 1 - Math.pow(1 - u, 3), nay = u => 1 - Math.pow(1 - u, 1.7);
const tex = (w, h, ve, lap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (lap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(lap[0], lap[1]); } return t; };
// vân kiểu tô tay: nhiều vệt màu chồng lên nền
const van = (nen, mau, n, co, dai) => (c, w, h) => { c.fillStyle = nen; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.globalAlpha = 0.12 + rnd() * 0.25; c.fillStyle = mau[i % mau.length]; const x = rnd() * w, y = rnd() * h, a = (dai ? 1 + rnd() * dai : 1) * co * (0.5 + rnd()); c.beginPath(); c.ellipse(x, y, a, co * (0.4 + rnd() * 0.6), rnd() * (dai ? 0.3 : 3.14), 0, 7); c.fill(); } c.globalAlpha = 1; };
const M = (mau, o = {}) => new THREE.MeshStandardMaterial({ color: mau, roughness: 0.85, ...o });
const them = (geo, mat, x, y, z, cha) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (cha || sc).add(m); return m; };
const hop = (w, h, d, mat, x, y, z, cha) => { const nho = Math.min(w, h, d); return them(nho < 0.1 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 3, Math.min(0.16, nho * 0.3)), mat, x, y, z, cha); };
const tru = (rt, rb, h, mat, x, y, z, cha, n = 20) => them(new THREE.CylinderGeometry(rt, rb, h, n), mat, x, y, z, cha);

// ───────── vật liệu thật (Poly Haven, CC0): ảnh màu + pháp tuyến + độ nhám, và ánh sáng từ bầu trời HDR ─────────
let taiXong = false; const QL = new THREE.LoadingManager(() => { taiXong = true; }), TL = new THREE.TextureLoader(QL);
const pbr = (id, rx, ry, o = {}) => { const t = k => { const x = TL.load(`tai-san/${id}_${k}.jpg`); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rx, ry); x.anisotropy = 8; if (k === 'mau') x.colorSpace = THREE.SRGBColorSpace; return x; }; return new THREE.MeshStandardMaterial({ map: t('mau'), normalMap: t('phap'), roughnessMap: t('nham'), roughness: 1, ...o }); };
new RGBELoader(QL).load('tai-san/troi.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; sc.environment = new THREE.PMREMGenerator(r).fromEquirectangular(t).texture; });

// ───────── bầu trời, ánh sáng, thời điểm trong ngày ─────────
const troi = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { tren: { value: new THREE.Color() }, duoi: { value: new THREE.Color() }, giua: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 p; uniform vec3 tren,duoi,giua; void main(){ float h=normalize(p).y; vec3 c=mix(duoi,giua,smoothstep(-.05,.18,h)); c=mix(c,tren,smoothstep(.12,.7,h)); gl_FragColor=vec4(c,1.); }' }));
troi.userData.khongNet = true; sc.add(troi);
const hemi = new THREE.HemisphereLight('#fff', '#888', 1); sc.add(hemi);
const nang = new THREE.DirectionalLight('#fff', 2); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); nang.shadow.bias = -0.0005; sc.add(nang); sc.add(nang.target);
const TD = { // thời điểm: trời trên/giữa/dưới, sương, nắng (màu, cường độ, hướng), hemi (trên, dưới, cường độ), màu phủ nhân vật, độ phơi sáng
  ngay:   ['#2f86ea', '#8fd0ff', '#fff3d6', '#dcefff', '#fff0c4', 2.9, [-0.55, 0.62, 0.55], '#e4f3ff', '#a8c078', 1.35, '#fff6ea', 1.08],
  hoangHon: ['#3b4fb8', '#ff8a52', '#ffd884', '#ffbf8a', '#ffab62', 2.7, [-0.75, 0.2, -0.62], '#ffc9a8', '#8a5a72', 1.1, '#ffd2ae', 1.05],
  dem:    ['#0b1238', '#1c2a6b', '#2e3f8f', '#18245c', '#8fa8ff', 0.9, [0.4, 1, 0.3], '#5b6fd0', '#1b1f3a', 0.75, '#aab4f2', 1.0],
  rangLanh: ['#3c5ab0', '#b6c4f0', '#ffd9cf', '#cfd6f0', '#e6ebff', 1.7, [0.25, 0.26, 0.93], '#d2dcfa', '#7a86a8', 1.05, '#e4e8fa', 1.02],
  rangAm: ['#5a8ee8', '#ffc08a', '#fff0b8', '#ffe0b8', '#ffc27a', 2.9, [0.25, 0.3, 0.92], '#ffe6c6', '#a89a6a', 1.25, '#ffe6c8', 1.1],
  nhaChua: ['#3f8fe0', '#9fd0f5', '#e6f3fb', '#cfe6f6', '#ffe0a8', 3.2, [-0.22, 0.42, 1], '#e6dcf0', '#6a5a62', 0.82, '#ffeeda', 1.08],
  nhaDem: ['#070c2c', '#16225e', '#27367f', '#0e1640', '#8fa8ff', 1.2, [-0.2, 0.38, 1], '#6a7cf0', '#2a3470', 0.5, '#b0baf8', 1.08],
  phong:  ['#3f8fe0', '#9fd0f5', '#e6f3fb', '#cfe6f6', '#ffd690', 4.2, [1, 0.5, 0.12], '#d8c0d8', '#4a3440', 0.42, '#ffe4c8', 1.08],
  bien:   ['#0a4a66', '#0e6a86', '#1486a0', '#0e6a86', '#bfefff', 1.3, [0.2, 1, 0.3], '#7fd8f0', '#0a3040', 1.1, '#bfe8f0', 1.0],
  toi:    ['#070a1c', '#0d1330', '#151c44', '#0d1330', '#ffffff', 1.6, [0.3, 1, 0.6], '#8f9bd8', '#20264a', 0.8, '#ffffff', 1.0],
};
let mauNV = new THREE.Color('#fff'), phoiSang = 1; const huongNangHT = new THREE.Vector3(0, 1, 0); let matTroi = null;
const phaTD = (a, b, k) => TD[a].map((v, i) => { const w = TD[b][i]; return typeof v === 'number' ? v + (w - v) * k : Array.isArray(v) ? v.map((x, j) => x + (w[j] - x) * k) : '#' + new THREE.Color(v).lerp(new THREE.Color(w), k).getHexString(); });
function datTD(ten, tam) { const p = Array.isArray(ten) ? ten : TD[ten]; troi.material.uniforms.tren.value.set(p[0]); troi.material.uniforms.giua.value.set(p[1]); troi.material.uniforms.duoi.value.set(p[2]);
  sc.fog.color.set(p[3]); nang.color.set(p[4]); nang.intensity = p[5]; hemi.color.set(p[7]); hemi.groundColor.set(p[8]); hemi.intensity = p[9] * 0.5; sc.environmentIntensity = p[9] * 0.6; mauNV.set(p[10]); phoiSang = p[11];
  const d = V(...p[6]).normalize().multiplyScalar(70); huongNangHT.copy(d).normalize(); if (matTroi) matTroi.material.color.set(p[4]); nang.position.copy(tam).add(d); nang.target.position.copy(tam); const s = nang.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.near = 1; s.far = 200; s.updateProjectionMatrix(); }

// ───────── vật liệu dùng chung ─────────
const tCo = tex(512, 512, van('#7cc644', ['#9ae052', '#5aa832', '#b6ea66', '#68b03a', '#8ad64c'], 900, 9, 0), [60, 60]);
const tBeTong = tex(512, 512, (c, w, h) => { van('#b9b4aa', ['#cfcabf', '#a39e94', '#8e8a82', '#d8d3c8'], 260, 26, 0)(c, w, h); c.strokeStyle = 'rgba(60,55,50,.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.beginPath(); let x = rnd() * w, y = rnd() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - .5) * 60; y += (rnd() - .5) * 60; c.lineTo(x, y); } c.lineWidth = 1; c.stroke(); } }, [12, 12]);
const tNhua = tex(256, 256, van('#4a4850', ['#5a5862', '#3c3a42', '#66646e'], 220, 10, 0), [6, 40]);
const tTon = tex(256, 256, (c, w, h) => { for (let i = 0; i < 16; i++) { const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, '#7f8d90'); g.addColorStop(.5, '#b9c6c8'); g.addColorStop(1, '#6f7c80'); c.fillStyle = g; c.fillRect(i * 16, 0, 16, h); } c.globalAlpha = .25; for (let i = 0; i < 60; i++) { c.fillStyle = ['#8a5a3c', '#55504a', '#d8e2e2'][i % 3]; c.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 10, 30 + rnd() * 90); } }, [10, 3]);
const tVo = tex(512, 512, (c, w, h) => { van('#75854a', ['#84955a', '#66753f', '#8e9d62', '#5c6a38'], 200, 28, 2)(c, w, h); c.strokeStyle = 'rgba(30,35,15,.45)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); } c.fillStyle = 'rgba(25,30,12,.5)'; for (let i = 0; i <= 4; i++) for (let k = 8; k < 512; k += 16) { c.fillRect(i * 128 + 5, k, 3, 3); c.fillRect(k, i * 128 + 5, 3, 3); } }, [3, 1]);
const tGo = tex(256, 256, (c, w, h) => { for (let i = 0; i < 4; i++) { c.fillStyle = ['#b9824e', '#a8713f', '#c48f58', '#9c6836'][i]; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(40,20,5,.3)'; c.fillRect(0, i * 64, w, 3); c.fillRect((i * 97) % w, i * 64, 3, 64); } c.globalAlpha = .18; c.strokeStyle = '#5a3516'; for (let i = 0; i < 70; i++) { const y = rnd() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + rnd() * 8 - 4, 170, y + rnd() * 8 - 4, w, y); c.stroke(); } }, [4, 3]);
const mVo = Object.assign(pbr('metal_plate', 3, 1, { metalness: .12 }), { map: tVo }), mVoToi = M('#4d5a2e', { roughness: .6 }), mThep = M('#9aa3ab', { roughness: .5, metalness: .2 }), mThepMoi = Object.assign(pbr('metal_plate', 1, 1, { metalness: .3, color: '#dfe5ea' }), { map: null });
const mDen = M('#1b1a20', { roughness: .7 }), mKinh = M('#9fd6ee', { roughness: .1, metalness: .3, transparent: true, opacity: .75 }), mGo = pbr('wood_planks', 1, 1), mDo = M('#c93a2e'), mVang = M('#f2c230');

// ═════════ PHIM 04 — The band that marched badly: hẻm núi, cầu treo gợn sóng, sân tập, khán đài ═════════
const mVan = pbr('wood_planks', 2, 2), mKhung = M('#6e4d2e'), mDaVach = pbr('concrete_floor_worn_001', 14, 10, { color: '#a07c58' }), mCo4 = pbr('leafy_grass', 30, 30, { color: '#c6e88a' });
// hai bờ vực (đỉnh ở y = 0), đáy vực có sông
[-130, 130].forEach(x => { const vach = hop(200, 90, 300, mDaVach, x, -45.06, 0); vach.castShadow = false; const co = them(new THREE.PlaneGeometry(200, 300), mCo4, x, 0.02, 0); co.rotation.x = -Math.PI / 2; co.castShadow = false; });
{ const s = them(new THREE.PlaneGeometry(60, 300), M('#4fb6e6', { roughness: .2, metalness: .1 }), 0, -62, 0); s.rotation.x = -Math.PI / 2; s.castShadow = false; for (let i = 0; i < 26; i++) { const k = i % 2 ? 1 : -1, d = them(new THREE.SphereGeometry(1, 8, 6), M(['#a08a72', '#8a765f', '#b8a288'][i % 3], { roughness: 1, flatShading: true }), k * (26 + rnd() * 4), -8 - rnd() * 50, (rnd() - .5) * 120); d.scale.set(3 + rnd() * 4, 4 + rnd() * 6, 5 + rnd() * 7); } }
// vách đá: các tầng đá nhô ra, đậm nhạt khác nhau
{ const mT = ['#9a7a58', '#b8946c', '#86684a', '#a8845e'].map(c => M(c, { roughness: 1 })); [-1, 1].forEach(k => { for (let i = 0; i < 12; i++) { const h = 3 + rnd() * 5, d = 1 + rnd() * 3.5; const t = hop(d * 2, h, 300, mT[i % 4], k * (30 + d * 0.2), -2.5 - i * 5.2 - rnd(), 0); t.castShadow = false; }
    for (let i = 0; i < 40; i++) { const da = them(new THREE.DodecahedronGeometry(1, 0), mT[i % 4], k * (28.6 + rnd() * 1.6), -1 - rnd() * 52, (rnd() - .5) * 160); da.scale.set(1.5 + rnd() * 2.5, 1.5 + rnd() * 3, 2 + rnd() * 5); da.rotation.set(rnd(), rnd(), rnd()); } }); }
// xích đu (minh hoạ cộng hưởng): khung chữ A, ghế treo quay quanh xà ngang
const XD = [-52, 3.6, 9], xdGhe = new THREE.Group(); { [-1.3, 1.3].forEach(dz => { [-1, 1].forEach(k => { const c = hop(0.14, 4.2, 0.14, mVan, XD[0] + k * 0.9, 1.9, XD[2] + dz); c.rotation.z = -k * 0.42; }); }); hop(0.16, 0.16, 3.0, mVan, XD[0], XD[1], XD[2]);
  [-0.4, 0.4].forEach(dz => hop(0.03, 2.5, 0.03, mKhung, 0, -1.25, dz, xdGhe)); hop(0.5, 0.08, 1.0, mVan, 0, -2.5, 0, xdGhe); xdGhe.position.set(XD[0], XD[1], XD[2]); sc.add(xdGhe); }
// thông trên hai bờ, núi xa
{ const n = 150, la = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.6, 8), M('#fff', { roughness: 1 }), n * 2), than = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 6), mKhung, n), o = new THREE.Object3D(); let j = 0;
  for (let i = 0; i < n; i++) { const k = i % 2 ? 1 : -1, x = k * (34 + rnd() * 70), z = (rnd() - .5) * 220; if (Math.abs(z) < 16 && Math.abs(x) < 70) { o.scale.setScalar(0); o.updateMatrix(); than.setMatrixAt(i, o.matrix); la.setMatrixAt(j++, o.matrix); la.setMatrixAt(j++, o.matrix); continue; }
    const s = 1.2 + rnd() * 1.4, mau = new THREE.Color().setHSL(0.3 + rnd() * 0.06, 0.5, 0.26 + rnd() * 0.12); o.rotation.set(0, rnd() * 6, 0); o.position.set(x, 0.8 * s, z); o.scale.setScalar(s); o.updateMatrix(); than.setMatrixAt(i, o.matrix);
    o.position.set(x, 2.6 * s, z); o.scale.set(s * 1.5, s * 1.3, s * 1.5); o.updateMatrix(); la.setMatrixAt(j, o.matrix); la.setColorAt(j++, mau); o.position.set(x, 4.2 * s, z); o.scale.set(s * 1.05, s * 1.1, s * 1.05); o.updateMatrix(); la.setMatrixAt(j, o.matrix); la.setColorAt(j++, mau.clone().offsetHSL(0, 0, 0.05)); }
  la.castShadow = than.castShadow = true; sc.add(la); sc.add(than);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, rr = 330 + rnd() * 50, h = 80 + rnd() * 90, nui = them(new THREE.ConeGeometry(70 + rnd() * 40, h, 7), M(['#8fa9d6', '#9db6de', '#7f9acb'][i % 3], { roughness: 1, flatShading: true }), Math.cos(a) * rr, h / 2 - 8, Math.sin(a) * rr); nui.castShadow = false; const tuyet = them(new THREE.ConeGeometry(24, h * 0.3, 7), M('#f4f8ff', { flatShading: true }), nui.position.x, h - h * 0.15 - 8, nui.position.z); tuyet.castShadow = false; } }
// trụ cầu, cáp chính, băng rôn
const NUA = 30, yCap = x => 2.6 + 11.4 * (x / NUA) * (x / NUA);
[-NUA, NUA].forEach(x => { [-2.6, 2.6].forEach(z => { hop(0.9, 17, 0.9, mVan, x, 7.5, z); hop(1.5, 1.2, 1.5, mDaVach, x, 0.6, z); }); hop(0.7, 0.9, 6.4, mVan, x, 14.6, 0); hop(0.5, 0.6, 6.0, mVan, x, 9.5, 0); });
const TRUC = new THREE.Vector3(0, 1, 0); const noi = (a, b, day, mat) => { const d = b.clone().sub(a), L = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(day, day, L, 6), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(TRUC, d.normalize()); m.castShadow = true; sc.add(m); return m; };
const mCap = M('#4a4038', { roughness: .7 }); [-2.6, 2.6].forEach(z => { for (let i = 0; i < 30; i++) { const x0 = -NUA + i * 2, x1 = x0 + 2; noi(new THREE.Vector3(x0, yCap(x0), z), new THREE.Vector3(x1, yCap(x1), z), 0.09, mCap); } [-1, 1].forEach(k => noi(new THREE.Vector3(k * NUA, 14, z), new THREE.Vector3(k * (NUA + 12), 0.3, z), 0.09, mCap)); });
{ const b = them(new THREE.PlaneGeometry(5.6, 1.5), M('#fff', { side: THREE.DoubleSide, map: tex(1024, 274, (c, w, h) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c93a2e'; c.lineWidth = 18; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#c93a2e'; c.font = '900 120px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GRAND OPENING', w / 2, h / 2 + 6); }) }), -NUA - 0.5, 11.6, 0); b.rotation.y = -Math.PI / 2; b.castShadow = false; b.material.side = THREE.FrontSide; const b2 = them(new THREE.PlaneGeometry(5.6, 1.5), b.material, -NUA - 0.45, 11.6, 0); b2.rotation.y = Math.PI / 2; b2.castShadow = false;
  for (let i = 0; i < 24; i++) { const z = -2.4 + i * 0.2, co = them(new THREE.ConeGeometry(0.11, 0.3, 3), M(['#c93a2e', '#f6c531', '#2f6fb0', '#6bb04a'][i % 4]), -NUA - 0.5, 9.0 - Math.sin(i / 23 * Math.PI) * 0.5, z); co.rotation.x = Math.PI; } }
// mặt cầu, lan can, dây treo: InstancedMesh, cập nhật theo sóng mỗi khung hình
const SO_VAN = 76, van_ = new THREE.InstancedMesh(new THREE.BoxGeometry(0.76, 0.12, 4.3), mVan, SO_VAN), lanCan = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.07, 0.07), mCap, SO_VAN * 2), cotLC = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1.1, 0.07), mKhung, SO_VAN), dayTreo = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), mCap, SO_VAN);
[van_, lanCan, cotLC, dayTreo].forEach(im => { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; sc.add(im); });
let cauA = 0, lanRung = 0;                                                                         // biên độ sóng của mặt cầu
const yCau = (x, t) => Math.abs(x) >= NUA ? 0 : -1.3 * (1 - (x / NUA) * (x / NUA)) + cauA * (Math.sin(Math.PI * (x + NUA) / NUA) * Math.sin(t * 5.2) + 0.4 * Math.sin(1.5 * Math.PI * (x + NUA) / NUA) * Math.cos(t * 8.3));
const lacCau = (x, t) => cauA * 0.09 * Math.sin(Math.PI * (x + NUA) / (2 * NUA) * 3 + t * 5.2);   // xoắn nhẹ quanh trục cầu
const oC = new THREE.Object3D();
function capNhatCau(t) { for (let i = 0; i < SO_VAN; i++) { const x = -NUA + (i + 0.5) * (2 * NUA / SO_VAN), y = yCau(x, t), doc = Math.atan2(yCau(x + 0.4, t) - yCau(x - 0.4, t), 0.8), lac = lacCau(x, t);
    oC.position.set(x, y, 0); oC.rotation.set(lac, 0, doc); oC.scale.set(1, 1, 1); oC.updateMatrix(); van_.setMatrixAt(i, oC.matrix);
    [-1, 1].forEach((k, j) => { oC.position.set(x, y + 1.08 + k * 2.1 * Math.sin(lac) + lanRung * 0.05 * Math.sin(t * 75 + i * 1.3), k * 2.1); oC.rotation.set(0, 0, doc); oC.updateMatrix(); lanCan.setMatrixAt(i * 2 + j, oC.matrix); });
    const k = i % 2 ? 1 : -1; oC.position.set(x, y + 0.55 + k * 2.1 * Math.sin(lac), k * 2.1); oC.rotation.set(0, 0, 0); oC.scale.set(1, i % 3 === 0 ? 1 : 0.0001, 1); oC.updateMatrix(); cotLC.setMatrixAt(i, oC.matrix);
    const yt = y + 1.1 + k * 2.1 * Math.sin(lac), yc = yCap(x), L = Math.max(0.05, yc - yt); oC.position.set(x, yt + L / 2, k * 2.35); oC.scale.set(1, i % 3 === 0 ? L : 0.0001, 1); oC.updateMatrix(); dayTreo.setMatrixAt(i, oC.matrix); }
  [van_, lanCan, cotLC, dayTreo].forEach(im => im.instanceMatrix.needsUpdate = true); }
// khán đài, cờ, sân tập bên bờ gần
{ [0, 1, 2].forEach(i => hop(14, 0.5 + i * 0.5, 1.3, mVan, -41, 0.25 + i * 0.25, -6.5 - i * 1.3)); for (let i = 0; i < 8; i++) { tru(0.05, 0.05, 4.2, mKhung, -34 - i * 3.2, 2.1, 9); const co = them(new THREE.PlaneGeometry(1.3, 0.8), M(['#c93a2e', '#f6c531', '#2f6fb0', '#6bb04a'][i % 4], { side: THREE.DoubleSide }), -33.35 - i * 3.2, 3.8, 9); co.castShadow = false; }
  hop(5, 0.4, 4, mVan, -58, 0.2, -6); [[-2.3, -1.8], [2.3, -1.8], [-2.3, 1.8], [2.3, 1.8]].forEach(([a, b]) => tru(0.1, 0.1, 3.2, mKhung, -58 + a, 1.8, -6 + b)); const mai = them(new THREE.ConeGeometry(3.9, 1.6, 4), M('#c93a2e'), -58, 4.2, -6); mai.rotation.y = Math.PI / 4;
  [[-36, 6.5], [-37.2, 6.9], [-46, 8], [34, -5], [35.2, -5.4]].forEach(([x, z]) => { tru(0.4, 0.34, 0.95, mVan, x, 0.48, z); }); }
const giay = hop(0.5, 0.18, 0.22, M('#5a3a22'), 0, -100, 0);                          // chiếc giày bị ném

const tMay = tex(256, 128, (c) => { c.fillStyle = '#fff'; [[70, 80, 44], [120, 62, 52], [170, 80, 42], [100, 92, 40], [150, 94, 38]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill(); }); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 30, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,140,190,.45)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); });
const MAY = []; for (let i = 0; i < 46; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tMay, transparent: true, opacity: .92, fog: false })); const xa = i < 30; m.position.set(xa ? (rnd() - .5) * 700 : -200 + (rnd() - .5) * 220, xa ? 70 + rnd() * 90 : 30 + rnd() * 70, xa ? 40 + (rnd() - .5) * 700 : (rnd() - .5) * 260 - 40); const s = 30 + rnd() * 50; m.scale.set(s, s / 2, 1); sc.add(m); MAY.push(m); }
const tQuang = tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const quang = (mau, co, mo) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tQuang, color: mau, transparent: true, opacity: mo, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(co); sc.add(sp); return sp; };
const matTroiLoi = quang('#ffffff', 90, 1); matTroi = quang('#fff2c0', 330, 0.95); matTroi.material.depthTest = matTroiLoi.material.depthTest = false; matTroi.renderOrder = matTroiLoi.renderOrder = -1;
// khói / lửa dạng sprite
const tKhoi = tex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const KHOI = []; for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tKhoi, transparent: true, depthWrite: false, fog: false })); s.visible = false; sc.add(s); KHOI.push(s); }
let _k = 0; const phunKhoi = (p, co, mau, mo) => { const s = KHOI[_k++ % KHOI.length]; s.visible = true; s.position.copy(p); s.scale.setScalar(co); s.material.color.set(mau); s.material.opacity = mo; };

// ───────── nhân vật ─────────
const DS_NV = [];
function taoNV(nv, co = 1) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 960; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = new THREE.PlaneGeometry(1.6, 2.4); g.translate(0, 1.2 - 0.1, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, fog: false })); m.visible = false; sc.add(m);
  m.layers.enable(1); const o = { goc: nv, nv: Object.assign({}, nv), cv, ctx: cv.getContext('2d'), t, m, co, pha: DS_NV.length * 1.37, matN: new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, color: 0x000000, fog: false }) }; DS_NV.push(o); return o; }
const KH = [0.15, 0.8, 0.35, 1, 0.1, 0.6, 0.9, 0.25, 0.7, 0, 0.5, 0.95];
function veNV(o, f, x, z, bc, opt = {}) { const t = f / FPS; o.m.visible = true; o.m.position.set(x, opt.y || 0, z);
  o.nv._nham = Math.floor((f + o.pha * 31) % 82) < 3; o.nv._buoc = opt.di; o.nv._vung = !!opt.vung; o.nv._noi = opt.noi ? KH[Math.floor(f / 3) % KH.length] : 0; o.nv._mat = opt.mat || null; o.nv._khoi = opt.khoi ? (t * 1.3) % 1 : 0;
  if (opt.gio !== undefined) { const g = opt.gio; o.nv.tay = [{ k: [-0.8 - 0.1 * g, 1.1 - 0.15 * g], b: [-0.62 - 0.36 * g, 1.3 - 0.82 * g] }, o.goc.tay[1]]; o.nv._tayB = o.nv.tay[0].b; } else { o.nv.tay = o.goc.tay; o.nv._tayB = null; } // giơ que chỉ
  o.ctx.clearRect(0, 0, 640, 960); veNguoi(o.ctx, o.nv, 320, 910, 200, bc); o.t.needsUpdate = true;
  const s = o.co * (opt.co || 1), tho = 1 + Math.sin(t * 2.6 + o.pha) * 0.008 + (opt.nhun ? Math.abs(Math.sin(t * 11)) * 0.03 : 0); o.m.scale.set(s, s * tho, s);
  o.m.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0); o.m.rotateZ(Math.sin(t * 1.7 + o.pha) * 0.012 + (opt.noi ? Math.sin(t * 9) * 0.014 : 0) + (opt.rung ? Math.sin(t * 40) * 0.012 : 0));
  o.m.material.color.copy(mauNV); }
// ───────── nhân vật phim 04 ─────────
// nhân bản: nhiều tấm dùng chung một hình (ban hoàn hảo giống hệt nhau, bước đều như một)
const nhanBan = (o, k) => { o.ban = []; for (let i = 0; i < k; i++) { const m = new THREE.Mesh(o.m.geometry, o.m.material); m.layers.enable(1); m.visible = false; sc.add(m); const e = { m, matN: o.matN }; DS_NV.push(e); o.ban.push(e); } return o; };
const veNhom = (o, f, ds, bc, opt = {}) => { veNV(o, f, ds[0][0], ds[0][2], bc, Object.assign({}, opt, { y: ds[0][1] })); o.ban.forEach((e, i) => { const p = ds[i + 1]; if (!p) return; e.m.visible = true; e.m.position.set(p[0], p[1], p[2]); e.m.scale.copy(o.m.scale); e.m.rotation.set(0, Math.atan2(cam.position.x - p[0], cam.position.z - p[2]), 0); }); };
const nTruong = taoNV(NHAC_TRUONG, 1.02), nDoi = taoNV(DOI_TRUONG, 1.2), nThi = taoNV(THI_TRUONG, 1.0), nLN = LN.map((m, i) => taoNV(m, i === 3 ? 0.78 : 1)), nHH = HH.map(m => nhanBan(taoNV(m), 7)), nKG = KG.map(m => nhanBan(taoNV(m), 3));

// ───────── lời (mốc ước lượng; am-thanh/giong.py ghi mốc thật vào moc4.js) ─────────
const LOI = [
  [0, 4, 'He trained his marching band to walk out of step.'],
  [4, 12, "You see, the town just built a footbridge across the gorge, the longest anyone's ever seen. And two bands are fighting to be the first across on opening day."],
  [12, 19, 'The other band is perfect. Two hundred boots hitting the ground like one. The mayor cries just watching them rehearse.'],
  [19, 25, 'His band looks like a bag of cats. And every time two of them fall into step, he whacks one with his baton.'],
  [25, 28, 'The mayor asks, are they marching, or escaping?'],
  [28, 36, "So of course his band goes first, as the warm-up. They shuffle across like they're late for a bus. The crowd boos. Somebody throws a shoe."],
  [36, 42, 'Then the perfect band steps onto the bridge. Boom. Boom. Boom. And the crowd goes wild.'],
  [42, 45, 'But halfway across, the handrail starts to hum.'],
  [45, 56, 'You see, push a kid on a swing at just the right moment, and a tiny shove sends her over the bar. A bridge is a swing. And two hundred boots landing together is one giant shove. Again. And again. And again.'],
  [56, 60, 'Now the deck is rolling like a wave. The drum major screams, keep the beat!'],
  [60, 62, 'And they do.'],
  [62, 65, 'So the last thing that band ever does in perfect unison'],
  [65, 68, 'is jump.'],
];
const MOC = window.MOC || LOI.map(l => l[0]).concat([LOI[LOI.length - 1][1]]);   // 13 mốc: đầu mỗi cảnh + hết phim
const nhomTu = tu => { const nhom = []; let cur = []; tu.forEach((w, k) => { cur.push(k); const chu = cur.map(j => tu[j]).join(' '); if (cur.length >= 2 || chu.length > 9 || /[.,?!:"]$/.test(w)) { nhom.push(cur); cur = []; } }); if (cur.length) nhom.push(cur); return nhom; };
const PD = []; LOI.forEach(([a0, b0, s], i) => { const tu = s.split(' '), nhom = nhomTu(tu), that = window.TU && window.TU[i], chu = n => n.map(j => tu[j]).join(' ').replace(/^"|"$/g, '');
  if (that && that.length === tu.length) nhom.forEach((n, k) => PD.push([that[n[0]][0], k + 1 < nhom.length ? that[nhom[k + 1][0]][0] : that[n[n.length - 1]][1] + 0.18, chu(n)]));
  else { const a = window.MOC ? MOC[i] : a0, b = window.MOC ? MOC[i + 1] : b0, tong = nhom.reduce((m, n) => m + chu(n).length + 2, 0); let t = a; nhom.forEach(n => { const d = (b - a - 0.25) * (chu(n).length + 2) / tong; PD.push([t, t + d, chu(n)]); t += d; }); } });
window.TONG = Math.round(MOC[MOC.length - 1] * FPS);
// ───────── camera theo từng cảnh ─────────
const tmpL = new THREE.Vector3(); let netTieu = 10, netMo = 0;
const lamNet = (x, y, z, mo) => { netTieu = cam.position.distanceTo(new THREE.Vector3(x, y, z)); netMo = mo; }; // lấy nét vào một điểm, hậu cảnh mờ
function datCam(p, l, fov = 42, lac = 0) { cam.position.set(p[0], p[1], p[2]); cam.up.set(0, 1, 0); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tmpL.set(l[0], l[1], l[2])); if (lac) cam.rotateZ(lac); }
const tr = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// đi qua nhiều điểm: ds = [[u, p, l], …]
function quaDiem(ds, u, e = tron) { let i = 0; while (i < ds.length - 2 && u > ds[i + 1][0]) i++; const a = ds[i], b = ds[i + 1], k = e(kep(u, a[0], b[0])); return [tr(a[1], b[1], k), tr(a[2], b[2], k)]; }
const anTatCa = () => { DS_NV.forEach(o => o.m.visible = false); KHOI.forEach(s => s.visible = false); _k = 0; MAY.forEach(m => m.visible = true); cauA = 0; lanRung = 0; xdGhe.rotation.z = 0; giay.position.set(0, -100, 0); nThi.nv._khoc = false; };
const buoc = (t, ph = 0) => Math.abs(Math.sin(t * 6.28 + ph)) * 0.1;                    // nhún theo bước chân
// đội hình ban hoàn hảo: 4 cột × 8 hàng, đầu đội ở x0, đi về phía +x; mỗi kiểu nhạc công một cột
const hangHH = (f, t, x0, bc, yFn, opt) => nHH.forEach((o, c) => veNhom(o, f, Array.from({ length: 8 }, (_, r) => { const x = x0 - r * 1.25, z = -1.5 + c * 1.0; return [x, yFn(x, r, c), z]; }), bc, Object.assign({ di: t * 6.283 }, opt)));
const khanGia = (f, t, bc, nhun) => nKG.forEach((o, i) => veNhom(o, f, Array.from({ length: 4 }, (_, r) => [-36.5 - i * 1.5 - r * 2.9, 0.5 + (i % 3) * 0.25 + (nhun ? buoc(t, i + r) : 0), -6.5 - (i % 3) * 1.3]), bc));
const LN_CHO = [[-45.6, 2.2], [-47.0, 3.6], [-46.0, 0.6], [-44.4, 1.2], [-48.2, 1.6], [-47.4, -0.6]];
const lonXon = (f, t, bc, lac = 0) => LN_CHO.forEach(([x, z], i) => veNV(nLN[i], f, x + Math.sin(t * (1.1 + i * 0.3) + i) * lac, z + Math.cos(t * (0.9 + i * 0.27) + i * 2) * lac, Array.isArray(bc) ? bc[i] : bc, { y: buoc(t * (0.7 + i * 0.13), i * 1.1), di: t * 6.283 * (0.7 + i * 0.13) + i * 1.1, vung: i % 2 === 1 }));
const CANH = [
  // 1. Nhạc trưởng quất gậy vào ai lỡ bước đều
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-44, 0, 3));
      const [p, l] = quaDiem([[0, [-41.6, 1.6, 6.6], [-43.6, 1.62, 3.6]], [1, [-40.2, 1.8, 8.6], [-44.6, 1.5, 2.6]]], u, vao); datCam(p, l, 48, -0.05);
      veNV(nTruong, f, -43.6, 3.6, 'tucgian', { gio: 0.4 + 0.6 * Math.abs(Math.sin(t * 6)), rung: true }); lonXon(f, t, ['lolang', 'vui', 'ngacnhien', 'vui', 'binhthuong', 'lolang']); lamNet(-43.6, 1.65, 3.6, 0.5); } },
  // 2. Cây cầu mới bắc qua hẻm núi; hai ban nhạc tranh nhau đi trước
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-20, 0, 0)); cauA = 0.05;
      const [p, l] = quaDiem([[0, [6, 26, 62], [0, -4, 0]], [0.55, [-18, 12, 34], [-12, 0, 0]], [1, [-46, 5, 17], [-40, 1.6, 0]]], u); datCam(p, l, 50, 0.03 * (1 - u));
      hangHH(f, t, -40, 'binhthuong', () => buoc(t)); veNV(nDoi, f, -37.6, -0.2, 'dacy', { y: buoc(t) }); LN_CHO.forEach(([x, z], i) => veNV(nLN[i], f, x + 8, z + 5.5, 'lolang', { y: buoc(t * (0.7 + i * 0.13), i) })); veNV(nTruong, f, -35.2, 8.4, 'tucgian'); khanGia(f, t, 'vui', true); } },
  // 3. Ban kia hoàn hảo; thị trưởng khóc vì xúc động
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-48, 0, 0)); nThi.nv._khoc = u > 0.55;
      const [p, l] = quaDiem([[0, [-37.6, 0.8, 5.4], [-46.5, 1.6, -0.2]], [0.55, [-38.6, 1.2, 4.6], [-46.5, 1.6, -0.2]], [1, [-40.6, 1.55, 4.9], [-42.4, 1.55, 2.2]]], u); datCam(p, l, 50, 0.04);
      hangHH(f, t, -45.5, 'binhthuong', () => buoc(t)); veNV(nDoi, f, -43.2, -0.4, 'dacy', { y: buoc(t) }); veNV(nThi, f, -42.4, 2.2, 'vui', { co: 0.9 }); lamNet(-42.4, 1.5, 2.2, kep(u, 0.6, 0.9) * 0.6); } },
  // 4. Ban của anh ta như một bao mèo; ai lỡ bước đều là ăn gậy
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-46, 0, 2));
      const [p, l] = quaDiem([[0, [-50.5, 1.3, 6.6], [-46.4, 1.4, 1.6]], [1, [-42.6, 1.7, 7.4], [-45.6, 1.5, 1.8]]], u); datCam(p, l, 50, -0.04 + u * 0.08);
      lonXon(f, t, ['lolang', 'vui', 'ngacnhien', 'vui', 'lolang', 'ngacnhien'], 0.5); veNV(nTruong, f, -44.6 + Math.sin(t * 1.4) * 0.6, 2.8, 'tucgian', { gio: 0.3 + 0.7 * Math.abs(Math.sin(t * 7)), rung: true }); } },
  // 5. Thị trưởng hỏi: họ đang diễu hành hay đang chạy trốn?
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-44, 0, 3));
      const [p, l] = quaDiem([[0, [-40.2, 1.6, 7.4], [-42.0, 1.5, 4.4]], [1, [-40.6, 1.65, 6.8], [-42.0, 1.55, 4.4]]], u, vao); datCam(p, l, 46, 0.05);
      veNV(nThi, f, -42.0, 4.4, 'binhthuong', { noi: true }); lonXon(f, t, 'lolang', 0.5); veNV(nTruong, f, -44.4, 2.6, 'tucgian'); lamNet(-42, 1.6, 4.4, 0.85); } },
  // 6. Ban lệch nhịp đi trước làm màn dạo đầu: lê qua cầu, bị la ó, bị ném giày
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-10, 0, 0)); cauA = 0.12; const tien = u * 7;
      const [p, l] = quaDiem([[0, [-15, 2.6, 6.4], [-6, 0.8, 0]], [0.55, [-7, 2.0, 7.0], [1, 0.8, 0]], [0.78, [-30, 2.4, 7.0], [-37, 1.6, -6.5]], [1, [-31.5, 2.2, 5.6], [-38, 1.7, -6.8]]], u); datCam(p, l, 52, 0.03);
      [[-9, 0.9], [-6.6, -1.1], [-4.2, 0.4], [-1.8, -0.8], [0.6, 1.0], [3, -0.3]].forEach(([x, z], i) => veNV(nLN[i], f, x + tien, z + Math.sin(t * 2 + i) * 0.3, 'lolang', { y: yCau(x + tien, t) + 0.06 + buoc(t * (0.7 + i * 0.13), i * 1.1), di: t * 6.283 * (0.7 + i * 0.13) + i * 1.1, vung: i % 2 === 1 })); veNV(nTruong, f, 5.6 + tien, 0.2, 'dacy', { y: yCau(5.6 + tien, t) + 0.06 });
      const ug = kep(u, 0.25, 0.6); if (ug > 0 && ug < 1) { giay.position.set(-26 + ug * 26, 2.6 + Math.sin(ug * 3.14) * 4, 1.6 - ug * 1.2); giay.rotation.set(t * 9, t * 5, 0); } khanGia(f, t, 'tucgian', true); } },
  // 7. Ban hoàn hảo bước lên cầu: Boom. Boom. Boom.
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(-10, 0, 0)); cauA = 0.05 + u * 0.3; const x0 = -18 + u * 8, cx = x0 + 6.5;
      const nhip = (t * 2) % 1, giat = Math.exp(-nhip * 9) * 0.09;   // máy giật nhẹ mỗi lần ủng chạm ván
      datCam([cx, yCau(cx, t) + 0.7 - giat, 0.5], [x0 - 2, yCau(x0, t) + 1.7 + giat * 0.5, 0], 52, 0.04 + giat * 0.2);
      hangHH(f, t, x0, 'binhthuong', x => yCau(x, t) + 0.06 + buoc(t));
      for (let c2 = 0; c2 < 4; c2++) for (let r = 0; r < 3; r++) phunKhoi(V(x0 - r * 1.25 + 0.3, yCau(x0 - r * 1.25, t) + 0.12 + nhip * 0.5, -1.5 + c2), 0.5 + nhip * 1.2, '#e6d6b8', 0.5 * (1 - nhip)); veNV(nDoi, f, x0 + 2.2, 0.2, 'dacy', { y: yCau(x0 + 2.2, t) + 0.06 + buoc(t), di: t * 6.283 }); } },
  // 8. Tới giữa cầu, lan can bắt đầu rung
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); cauA = 0.35 + u * 0.3; lanRung = 0.4 + u * 1.2; const x0 = -4 + u * 3;
      const [p, l] = quaDiem([[0, [x0 + 3.4, 1.5, 4.6], [x0 + 1.0, 1.0, 2.1]], [1, [x0 + 2.6, 1.4, 3.9], [x0 + 0.6, 1.0, 2.1]]], u, vao); datCam([p[0], p[1] + yCau(p[0], t), p[2]], [l[0], l[1] + yCau(l[0], t), l[2]], 46, 0.05);
      hangHH(f, t, x0 + 2, u > 0.5 ? 'lolang' : 'binhthuong', x => yCau(x, t) + 0.06 + buoc(t)); lamNet(x0 + 1, 1 + yCau(x0 + 1, t), 2.1, 0.5); } },
  // 9. Xích đu: đẩy đúng nhịp thì cú đẩy nhỏ cũng hất em bé qua xà; cây cầu là cái xích đu
  { ngoai: 1, ve(u, t, f) { if (u < 0.42) { datTD('ngay', V(XD[0], 0, XD[2])); const uu = u / 0.42, goc = (0.25 + uu * 1.25) * Math.sin(t * 3.4); xdGhe.rotation.z = goc;
        const [p, l] = quaDiem([[0, [XD[0] + 1.6, 1.6, XD[2] + 9.0], [XD[0], 2.0, XD[2]]], [1, [XD[0] + 0.6, 1.3, XD[2] + 8.0], [XD[0], 2.6, XD[2]]]], uu, vao); datCam(p, l, 52, 0.03);
        veNV(nLN[3], f, XD[0] + Math.sin(goc) * 2.5, XD[2], uu > 0.6 ? 'ngacnhien' : 'vui', { y: XD[1] - Math.cos(goc) * 2.5 - 0.1 }); veNV(nKG[0], f, XD[0] - 2.6, XD[2] + 0.4, 'vui', { y: 0 }); }
      else { const uu = (u - 0.42) / 0.58; datTD('ngay', V(0, 0, 0)); cauA = 0.6 + uu * 2.0; lanRung = 1.5; const x0 = 2;
        const [p, l] = quaDiem([[0, [-1, 0.5, 9.5], [0, 0.4, 0]], [1, [1, -0.6, 12.5], [0, 0.6, 0]]], uu); datCam(p, l, 54, 0.04);
        hangHH(f, t, x0, 'binhthuong', x => yCau(x, t) + 0.06 + buoc(t)); veNV(nDoi, f, x0 + 2.4, 0.2, 'dacy', { y: yCau(x0 + 2.4, t) + 0.06 + buoc(t), di: t * 6.283 }); } } },
  // 10. Mặt cầu cuộn như sóng; đội trưởng gào "giữ nhịp!"
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); cauA = 3.0 + u * 0.6; lanRung = 2; const x0 = 4;
      const [p, l] = quaDiem([[0, [-3, -0.8, 13], [0, 0.8, 0]], [1, [7.6, 1.4 + yCau(6.4, t), 3.6], [6.4, 1.6 + yCau(6.4, t), 0.2]]], u); datCam(p, l, 54, 0.07);
      hangHH(f, t, x0, 'lolang', x => yCau(x, t) + 0.06 + buoc(t)); veNV(nDoi, f, x0 + 2.4, 0.2, 'tucgian', { y: yCau(x0 + 2.4, t) + 0.06 + buoc(t), di: t * 6.283, noi: true, rung: true }); } },
  // 11. Và họ giữ nhịp thật
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); cauA = 3.6; lanRung = 2; const x0 = 3, cx = x0 + 5.5;
      datCam([cx, yCau(cx, t) + 0.9, 0.4], [x0 - 2, yCau(x0, t) + 1.7, 0], 54, Math.sin(t * 5.2) * 0.12);
      hangHH(f, t, x0, 'tucgian', x => yCau(x, t) + 0.06 + buoc(t)); veNV(nDoi, f, x0 + 2.2, 0.2, 'tucgian', { y: yCau(x0 + 2.2, t) + 0.06 + buoc(t), di: t * 6.283 }); } },
  // 12. Việc cuối cùng họ làm đều nhau…
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); cauA = 4.0 + u * 0.8; lanRung = 2.5; const x0 = 4;
      const [p, l] = quaDiem([[0, [-2, 1.5, 15], [0, 1, 0]], [1, [-6, 4, 24], [0, 1.5, 0]]], u, vao); datCam(p, l, 52, -0.04);
      hangHH(f, t, x0, 'ngacnhien', x => yCau(x, t) + 0.06 - u * 0.25); veNV(nDoi, f, x0 + 2.4, 0.2, 'ngacnhien', { y: yCau(x0 + 2.4, t) + 0.06 }); khanGia(f, t, 'ngacnhien', false); } },
  // 13. …là nhảy: cả ban tung mình ra hai bên thành cầu
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); cauA = 5.0; lanRung = 3; const x0 = 4, k = Math.min(1, u * 1.5);
      const [p, l] = quaDiem([[0, [-5.5, 2.6, 0.5], [4, 3.6, 0]], [1, [-9.5, 5.2, 1.2], [4, 3.2, 0]]], u, vao); datCam(p, l, 58, 0.05);
      hangHH(f, t, x0, 'ngacnhien', (x, r, c) => yCau(x, 0) * 0.3 + 0.5 + Math.sin(Math.min(1, k * (0.8 + (r % 3) * 0.12)) * 3.14) * (4.6 + c * 0.5) - k * k * 5.5);
      nHH.forEach((o, c) => { [o, ...o.ban].forEach((e, r) => { e.m.position.z += (c < 2 ? -1 : 1) * k * (2.4 + (c % 2) * 2.2 + (r % 4) * 0.9); e.m.rotation.z = (c < 2 ? 1 : -1) * k * 0.7; }); });
      veNV(nDoi, f, x0 + 2.4 + k * 2, 0.2 + k * 5.2, 'ngacnhien', { y: 0.5 + Math.sin(k * 3.14) * 5.4 - k * k * 5.5 }); } },
];
CANH.forEach((c, i) => { c.a = MOC[i]; c.b = MOC[i + 1]; });

// ───────── phong cách riêng: viền mực tay (chỗ dày chỗ mảnh) + tô bóng gạch chéo ─────────
// Lượt 1: màu (HDR) → rtMau. Lượt 2: pháp tuyến + độ sâu → rtNet (nhân vật vẽ đen làm vật che).
// Lượt 3: shader dò cạnh từ pháp tuyến/độ sâu, bề rộng nét đổi theo nhiễu, rồi ghép lên màu.
const rtMau = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const rtNet = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) });
const mPhap = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }); // hai mặt, để vòm nhà chứa nhìn từ trong vẫn có độ sâu
const DS_AN = []; sc.traverse(o => { if (o.userData.khongNet || o.isSprite || o.isPoints || o.isLight || (o.isMesh && o.material && o.material.transparent && (o.material.blending === THREE.AdditiveBlending || o.material.opacity < 0.5))) DS_AN.push(o); });
const scHau = new THREE.Scene(), camHau = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const mHau = new THREE.ShaderMaterial({ uniforms: { tMau: { value: rtMau.texture }, tPhap: { value: rtNet.texture }, tSau: { value: rtNet.depthTexture }, kt: { value: new THREE.Vector2(W, H) }, gan: { value: 0.1 }, xa: { value: 900 }, hat: { value: 0 }, phoi: { value: 1 }, suongDo: { value: 1 }, tieu: { value: 10 }, mo: { value: 0 }, suong: { value: new THREE.Color('#dcefff') }, muc: { value: new THREE.Color('#2a2040') } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tMau,tPhap,tSau; uniform vec2 kt; uniform float gan,xa,hat,phoi,suongDo,tieu,mo; uniform vec3 muc,suong;
    float bam(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float nhieu(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(bam(i),bam(i+vec2(1,0)),f.x),mix(bam(i+vec2(0,1)),bam(i+vec2(1,1)),f.x),f.y); }
    float sau(vec2 u){ float z=texture2D(tSau,u).x*2.-1.; return 2.*gan*xa/(xa+gan-z*(xa-gan)); }
    void main(){
      vec2 run=(vec2(nhieu(vUv*vec2(54.,96.)+hat),nhieu(vUv*vec2(54.,96.)+7.3+hat))-.5)*2.2/kt;           // nét hơi run tay
      vec2 u=vUv+run; float day=0.35+0.8*pow(nhieu(vUv*vec2(7.,12.)+hat*0.37),1.6);                      // bề rộng nét: chỗ mảnh chỗ dày
      vec3 n0=texture2D(tPhap,u).xyz; float d0=sau(u); float nv0=step(length(n0),0.08); float c=0.;
      for(int i=0;i<8;i++){ float a=float(i)*0.7854; vec2 o=vec2(cos(a),sin(a))*day*(mod(float(i),2.)<.5?1.:0.72)/kt;
        vec3 n1=texture2D(tPhap,u+o).xyz; float d1=sau(u+o); float nv1=step(length(n1),0.08);
        float cn=smoothstep(0.3,0.75,length(n1-n0)); float cd=smoothstep(0.035,0.09,abs(d1-d0)/min(d0,d1))*1.25;
        c+=max(cn,cd)*(1.-max(nv0,nv1)); }
      c=clamp(c/3.2,0.,1.)*(1.-smoothstep(120.,330.,d0));                                                // xa thì nét nhạt dần
      float coc=clamp((abs(d0-tieu)/tieu-0.22)*1.3,0.,1.)*mo; vec3 m=texture2D(tMau,vUv).rgb;
      if(coc>0.01){ for(int i=0;i<16;i++){ float a=float(i)*2.39996, rr=sqrt((float(i)+.5)/16.)*coc*15.; m+=texture2D(tMau,vUv+vec2(cos(a),sin(a))*rr/kt).rgb; } m/=17.; }
      c*=1.-coc*0.85; m*=phoi; m=(m*(2.51*m+0.03))/(m*(2.43*m+0.59)+0.14); m=pow(clamp(m,0.,1.),vec3(1./2.2));
      float sang=dot(m,vec3(.299,.587,.114)); m=clamp(mix(vec3(sang),m,1.18),0.,1.);
      m=mix(m,floor(m*6.+.5)/6.,0.0);                                                                   // gom nhẹ thành mảng màu
      m=mix(m,m*vec3(0.80,0.74,1.06),smoothstep(0.42,0.08,sang)*0.5);                                    // bóng ngả tím
      m=mix(m,m*vec3(1.05,1.01,0.92),smoothstep(0.6,0.95,sang)*0.5);                                     // sáng ngả ấm
      float g1=smoothstep(.42,.58,abs(fract((gl_FragCoord.x+gl_FragCoord.y)/11.+nhieu(vUv*30.)*.25)-.5)*2.);
      float g2=smoothstep(.42,.58,abs(fract((gl_FragCoord.x-gl_FragCoord.y)/11.)-.5)*2.);
      float chan=1.-nv0; m=mix(m,m*0.80,(1.-g1)*smoothstep(0.30,0.16,sang)*chan*0.0); m=mix(m,m*0.82,(1.-g2)*smoothstep(0.15,0.06,sang)*chan*0.0); // gạch chéo trong bóng
      float xaMo=smoothstep(35.,300.,d0)*(1.-step(xa*0.9,d0))*suongDo; m=mix(m,mix(suong,vec3(1.),0.25),xaMo*0.5);
      gl_FragColor=vec4(mix(m,muc,c*0.3*(1.-xaMo*0.7)),1.); }` });
scHau.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mHau));
function veHau(f) {
  r.setRenderTarget(rtMau); r.setClearColor('#000', 1); r.clear(); cam.layers.set(0); r.render(sc, cam);
  const an = DS_AN.filter(o => o.visible), nv = DS_NV.filter(o => o.m.visible); an.forEach(o => o.visible = false); nv.forEach(o => o.m.visible = false);
  const nen = sc.background, suong = sc.fog; sc.fog = null; sc.overrideMaterial = mPhap; r.setRenderTarget(rtNet); r.setClearColor(0x8080ff, 1); r.clear(); r.shadowMap.autoUpdate = false; r.render(sc, cam);
  sc.overrideMaterial = null; nv.forEach(o => { o.m.visible = true; o.luu = o.m.material; o.m.material = o.matN; }); cam.layers.set(1); r.autoClear = false; r.render(sc, cam); r.autoClear = true; cam.layers.set(0);
  nv.forEach(o => { o.m.material = o.luu; }); an.forEach(o => o.visible = true); sc.fog = suong; sc.background = nen; r.shadowMap.autoUpdate = true;
  mHau.uniforms.hat.value = Math.floor(f / 4) * 1.618; mHau.uniforms.phoi.value = phoiSang; mHau.uniforms.tieu.value = netTieu; mHau.uniforms.mo.value = netMo; mHau.uniforms.suong.value.copy(sc.fog.color); mHau.uniforms.suongDo.value = sc.fog.near < 50 ? 0 : 1; mHau.uniforms.gan.value = cam.near; mHau.uniforms.xa.value = cam.far;
  r.setRenderTarget(null); r.render(scHau, camHau); }

// ───────── vẽ một khung hình ─────────
function vePhuDe(t) { const d = PD.find(x => t >= x[0] && t < x[1]); if (!d) return; const k = Math.min(1, (t - d[0]) / 0.07), co = 78 * (0.86 + 0.14 * k);
  o2.font = `800 ${co}px Poppins, sans-serif`; o2.textAlign = 'center'; o2.textBaseline = 'middle'; o2.lineJoin = 'round'; const y = H * 0.705;
  o2.shadowColor = 'rgba(0,0,0,.55)'; o2.shadowBlur = 14; o2.shadowOffsetY = 6; o2.lineWidth = 20; o2.strokeStyle = '#0c0c10'; o2.strokeText(d[2], W / 2, y); o2.shadowColor = 'transparent'; o2.fillStyle = '#fff'; o2.fillText(d[2], W / 2, y); }
const hat = document.createElement('canvas'); hat.width = 270; hat.height = 480; { const c = hat.getContext('2d'), im = c.createImageData(270, 480); for (let i = 0; i < im.data.length; i += 4) { const v = 110 + rnd() * 60; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 26; } c.putImageData(im, 0, 0); }
window.veKhung = f => { const t = f / FPS; const cn = CANH.find(c => t >= c.a && t < c.b) || CANH[CANH.length - 1]; anTatCa(); netMo = 0; sc.fog.near = 60; sc.fog.far = 420;
  cn.ve(kep(t, cn.a, cn.b), t, f); capNhatCau(t); troi.position.copy(cam.position);
  matTroi.visible = matTroiLoi.visible = !!cn.ngoai; if (cn.ngoai) { matTroi.position.copy(cam.position).addScaledVector(huongNangHT, 640); matTroiLoi.position.copy(matTroi.position); } veHau(f);
  o2.drawImage(gl, 0, 0); const g = o2.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.74); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,20,.42)'); o2.fillStyle = g; o2.fillRect(0, 0, W, H);
  o2.globalCompositeOperation = 'overlay'; o2.drawImage(hat, (f * 37) % 40 - 40, (f * 53) % 40 - 40, W + 80, H + 80); o2.globalCompositeOperation = 'source-over'; vePhuDe(t); return true; };
const choTai = () => new Promise(ok => { const k = () => taiXong ? ok() : setTimeout(k, 50); k(); });
Promise.all([document.fonts.load('800 78px Poppins'), choTai()]).then(() => { window.SAN_SANG = true; if (!new URLSearchParams(location.search).has('render')) { let f = 0; setInterval(() => { veKhung(f); f = (f + 2) % TONG; }, 66); } });
