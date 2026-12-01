// Video 03 — He sold the Eiffel Tower. 9:16, 30 fps. Mới dựng 6 cảnh chính để duyệt hình.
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

// ═════════ PHIM 03 — He sold the Eiffel Tower: quảng trường và tháp, sàn đỉnh tháp, toa tàu ═════════
Object.assign(TD, { demPho: ['#070c2c', '#16225e', '#27367f', '#0e1640', '#7f98ff', 0.3, [-0.4, 0.8, 0.5], '#3a4cc8', '#0c1030', 0.14, '#9aa6f0', 0.95],
  toa: ['#3f8fe0', '#9fd0f5', '#e6f3fb', '#cfe6f6', '#ffe0a8', 2.6, [-0.3, 0.5, -1], '#e6dcf0', '#5a4a52', 0.7, '#ffeeda', 1.05] });
const DX = 1500, TX3 = -300;                                                            // sàn đỉnh tháp, toa tàu
const mSat = M('#7a5640', { roughness: .55, metalness: .45 }), mDa = pbr('cobblestone_floor_01', 14, 40), mVan = pbr('wood_planks', 2, 2), mKhung = M('#6e4d2e');
const mTuongP = pbr('painted_plaster_wall', 3, 2, { color: '#f4e6c8' }), mMaiP = M('#56607a', { roughness: .5, metalness: .2 }), mCuaSo = M('#ffe9a8', { emissive: '#ffcf6a', emissiveIntensity: 0.1 });
{ const d = them(new THREE.PlaneGeometry(900, 900), pbr('leafy_grass', 200, 200, { color: '#c6e88a' }), 0, -0.03, 0); d.rotation.x = -Math.PI / 2; d.castShadow = false;
  const p = them(new THREE.PlaneGeometry(26, 150), mDa, 0, 0, 20); p.rotation.x = -Math.PI / 2; p.castShadow = false; }
// thanh sắt nối hai điểm
const TRUC = new THREE.Vector3(0, 1, 0);
function thanh(a, b, day, cha) { const d = b.clone().sub(a), L = d.length(), m = new THREE.Mesh(new THREE.BoxGeometry(day, L, day), mSat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(TRUC, d.normalize()); m.castShadow = true; (cha || sc).add(m); return m; }
// tháp sắt: bốn chân cong thu dần, giằng chéo, ba tầng sàn, chóp
{ const g = new THREE.Group(), cao = 64, w = h => 0.8 + 14 * Math.pow(1 - h / cao, 2.4), muc = []; for (let i = 0; i <= 20; i++) muc.push(cao * Math.pow(i / 20, 1.25));
  const P = (a, h, k) => new THREE.Vector3([-a, a, a, -a][k], h, [-a, -a, a, a][k]);
  for (let i = 0; i < 20; i++) { const h0 = muc[i], h1 = muc[i + 1], a = w(h0), b = w(h1); for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; thanh(P(a, h0, k), P(b, h1, k), 0.3 + a * 0.05, g); thanh(P(b, h1, k), P(b, h1, k2), 0.26, g);
      if (i >= 3) { thanh(P(a, h0, k), P(b, h1, k2), 0.16, g); thanh(P(a, h0, k2), P(b, h1, k), 0.16, g); } else { const m0 = P(a, h0, k).lerp(P(a, h0, k2), 0.28), m1 = P(b, h1, k).lerp(P(b, h1, k2), 0.34); thanh(P(a, h0, k), m1, 0.16, g); thanh(m0, P(b, h1, k), 0.16, g); thanh(m0, m1, 0.22, g);
        const n0 = P(a, h0, k2).lerp(P(a, h0, k), 0.28), n1 = P(b, h1, k2).lerp(P(b, h1, k), 0.34); thanh(P(a, h0, k2), n1, 0.16, g); thanh(n0, P(b, h1, k2), 0.16, g); thanh(n0, n1, 0.22, g); } } }
  [[muc[3], 1.2], [muc[7], 1.0], [muc[17], 0.8]].forEach(([h, ra]) => { const a = w(h) + ra; hop(a * 2, 0.5, a * 2, mSat, 0, h, 0, g); hop(a * 2 + 0.3, 0.9, 0.12, mSat, 0, h + 0.7, a, g); hop(a * 2 + 0.3, 0.9, 0.12, mSat, 0, h + 0.7, -a, g); hop(0.12, 0.9, a * 2 + 0.3, mSat, a, h + 0.7, 0, g); hop(0.12, 0.9, a * 2 + 0.3, mSat, -a, h + 0.7, 0, g); });
  for (let k = 0; k < 4; k++) { const vom = them(new THREE.TorusGeometry(w(0) * 0.62, 0.3, 6, 18, Math.PI), mSat, 0, muc[3] - w(0) * 0.62 + 0.3, 0, g); vom.rotation.y = k * Math.PI / 2; vom.position.set([0, 1, 0, -1][k] * w(1), muc[3] - w(0) * 0.62 + 0.2, [-1, 0, 1, 0][k] * w(1)); }
  hop(2.2, 2.2, 2.2, mSat, 0, cao + 1, 0, g); tru(0.12, 0.3, 7, mSat, 0, cao + 5.5, 0, g); g.position.set(0, 0, -34); sc.add(g); }
// nhà kiểu Paris hai bên đại lộ: tường kem, mái mansard xám xanh, hàng cửa sổ
function nhaP(x, z, w, h, d, trai) { hop(d, h, w, mTuongP, x, h / 2, z); const mai = hop(d * 0.86, 2.4, w * 0.98, mMaiP, x, h + 1.1, z); const k = trai ? 1 : -1, xf = x + k * (d / 2 + 0.03);
  for (let t = 0; t < Math.round(h / 3); t++) for (let cI = 0; cI < Math.round(w / 2.4); cI++) { const wz = z - w / 2 + (cI + 0.5) * w / Math.round(w / 2.4), wy = 2 + t * 3; const cs = them(new THREE.PlaneGeometry(1.0, 1.8), mCuaSo, xf, wy, wz); cs.rotation.y = k * Math.PI / 2; cs.castShadow = false; hop(0.14, 0.12, 1.3, mKhung, xf, wy - 1.0, wz); } }
for (let i = 0; i < 7; i++) { nhaP(-24, 70 - i * 14.5, 13.5, 12 + (i % 3) * 3, 10, true); nhaP(24, 70 - i * 14.5, 13.5, 12 + ((i + 1) % 3) * 3, 10, false); }
// hàng cây, cột đèn, ghế
{ const n = 28, tan = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), M('#fff', { roughness: 1 }), n), than = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.28, 3, 6), mKhung, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const x = (i % 2 ? 1 : -1) * 15.5, z = 74 - Math.floor(i / 2) * 7.2; o.position.set(x, 1.5, z); o.scale.set(1, 1, 1); o.updateMatrix(); than.setMatrixAt(i, o.matrix); const s = 2.2 + rnd() * 0.6; o.position.set(x, 4.4, z); o.scale.set(s, s * 0.9, s); o.updateMatrix(); tan.setMatrixAt(i, o.matrix); tan.setColorAt(i, new THREE.Color().setHSL(0.25 + rnd() * 0.08, 0.55, 0.36 + rnd() * 0.12)); } tan.castShadow = than.castShadow = true; sc.add(tan); sc.add(than); }
const DEN_P = []; for (let z = 4; z <= 70; z += 11) [-11.5, 11.5].forEach(x => { tru(0.08, 0.12, 3.8, mDen, x, 1.9, z); them(new THREE.SphereGeometry(0.3, 12, 8), M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.3 }), x, 4.0, z); DEN_P.push([x, z]); });
[[-10, 22], [10, 30], [-10, 40]].forEach(([x, z]) => { hop(0.5, 0.08, 2.2, mVan, x, 0.5, z); hop(0.08, 0.6, 2.2, mVan, x + (x < 0 ? -0.24 : 0.24), 0.85, z); [-0.9, 0.9].forEach(dz => hop(0.4, 0.5, 0.08, mDen, x, 0.25, z + dz)); });
const denDem = [0, 1].map(() => { const l = new THREE.PointLight('#ffcf8a', 0, 18, 1.5); sc.add(l); return l; });
// xe limousine kiểu 1925
const xe = new THREE.Group(); { const mXe = M('#1b1a20', { roughness: .25, metalness: .6 }), mLop = M('#24222a', { roughness: .95 });
  hop(1.7, 0.5, 5.2, mXe, 0, 0.75, 0, xe); hop(1.6, 1.0, 2.6, mXe, 0, 1.45, -0.8, xe); hop(1.3, 0.6, 1.5, mXe, 0, 1.2, 1.7, xe); hop(1.5, 0.6, 0.06, M('#9fd6ee', { roughness: .1, transparent: true, opacity: .7 }), 0, 1.6, 0.52, xe);
  [[-0.72, 0.2], [0.72, 0.2], [-0.72, -1.2], [0.72, -1.2]].forEach(([x, z]) => hop(0.06, 0.6, 0.9, M('#9fd6ee', { roughness: .1, transparent: true, opacity: .7 }), x * 1.12, 1.6, z, xe));
  [[-0.95, 1.75], [0.95, 1.75], [-0.95, -1.7], [0.95, -1.7]].forEach(([x, z]) => { tru(0.44, 0.44, 0.26, mLop, x, 0.44, z, xe).rotation.z = Math.PI / 2; tru(0.2, 0.2, 0.28, M('#c9b68a'), x, 0.44, z, xe).rotation.z = Math.PI / 2; hop(0.36, 0.08, 1.2, mXe, x, 0.92, z, xe); });
  [-0.5, 0.5].forEach(x => { them(new THREE.SphereGeometry(0.16, 10, 8), M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.5 }), x, 1.05, 2.5, xe); }); hop(1.0, 0.5, 0.1, M('#c9b68a', { metalness: .6, roughness: .3 }), 0, 1.0, 2.48, xe); hop(1.9, 0.08, 0.2, mXe, 0, 0.5, 2.7, xe); sc.add(xe); }
// va-li tiền
const vaLi = new THREE.Group(); { hop(0.9, 0.5, 0.6, M('#7a4a2c'), 0, 0.25, 0, vaLi); const nap = hop(0.9, 0.06, 0.6, M('#7a4a2c'), 0, 0.72, -0.26, vaLi); nap.rotation.x = -1.1; for (let i = 0; i < 6; i++) hop(0.24, 0.07, 0.42, M('#6bb04a'), -0.28 + (i % 3) * 0.28, 0.5 + Math.floor(i / 3) * 0.07, 0.02, vaLi); sc.add(vaLi); }

// ── sàn đỉnh tháp (x = DX): sàn sắt, lan can, dầm, thành phố phía dưới ──
{ hop(13, 0.3, 13, pbr('metal_plate', 4, 4, { color: '#8a6a52' }), DX, -0.15, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, cx = Math.cos(a) * 6.4, cz = Math.sin(a) * 6.4; const lc = hop(k % 2 ? 13 : 0.12, 0.1, k % 2 ? 0.12 : 13, mSat, DX + cx, 1.15, cz), lc2 = hop(k % 2 ? 13 : 0.12, 0.08, k % 2 ? 0.12 : 13, mSat, DX + cx, 0.6, cz);
      for (let i = -6; i <= 6; i++) tru(0.04, 0.04, 1.15, mSat, DX + (k % 2 ? i : cx), 0.58, k % 2 ? cz : i); }
  [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]].forEach(([x, z]) => { hop(0.7, 9, 0.7, mSat, DX + x * 0.9, 4.5, z * 0.9); for (let y = 0.6; y < 8; y += 0.7) [-0.2, 0.2].forEach(dx => them(new THREE.SphereGeometry(0.05, 6, 5), mSat, DX + x * 0.9 + dx, y, z * 0.9 + (z > 0 ? -0.36 : 0.36))); });
  const V3 = (x, y, z) => new THREE.Vector3(DX + x, y, z); [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a, b, c2, d]) => { thanh(V3(a * 4.1, 4.2, b * 4.1), V3(c2 * 4.1, 7.6, d * 4.1), 0.3); thanh(V3(a * 4.1, 7.6, b * 4.1), V3(c2 * 4.1, 4.2, d * 4.1), 0.3); thanh(V3(a * 4.1, 7.8, b * 4.1), V3(c2 * 4.1, 7.8, d * 4.1), 0.4); });
  const dat2 = them(new THREE.PlaneGeometry(900, 900), M('#c9d6a8', { roughness: 1 }), DX, -70, 0); dat2.rotation.x = -Math.PI / 2; dat2.castShadow = false; const song = them(new THREE.PlaneGeometry(900, 26), M('#6fc8f0', { roughness: .2 }), DX, -69.8, -70); song.rotation.x = -Math.PI / 2; song.rotation.z = 0.3; song.castShadow = false;
  const n = 1100, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M('#fff', { roughness: 1 }), n), mai = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mMaiP, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const gx = (i % 34) - 17, gz = Math.floor(i / 34) - 17, x = DX + gx * 22 + (rnd() - .5) * 5, z = gz * 22 + (rnd() - .5) * 5 - 20, w2 = 12 + rnd() * 7, h2 = 8 + rnd() * 10;
      o.position.set(x, -70 + h2 / 2, z); o.scale.set(w2, h2, w2 * (0.7 + rnd() * 0.6)); o.rotation.y = 0.3; o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color().setHSL(0.1 + rnd() * 0.03, 0.4, 0.78 + rnd() * 0.1)); o.position.y = -70 + h2 + 0.8; o.scale.set(w2 * 0.9, 1.8, w2 * 0.6); o.updateMatrix(); mai.setMatrixAt(i, o.matrix); } im.castShadow = mai.castShadow = false; sc.add(im); sc.add(mai); }

// ── toa tàu (x = TX3): ghế băng, cửa sổ có cảnh trôi, giá hành lý ──
const tCanh = tex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fd0ff'); g.addColorStop(0.55, '#e6f3fb'); c.fillStyle = g; c.fillRect(0, 0, w, h); [['#9fc98a', 170, 30], ['#7fb86a', 200, 22], ['#62a552', 226, 14]].forEach(([m, y0, a], k) => { c.fillStyle = m; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 - Math.sin(x * 2 * Math.PI / w * (k + 2)) * a); c.lineTo(w, h); c.fill(); }); for (let i = 0; i < 9; i++) { c.fillStyle = '#4f8a3a'; c.beginPath(); c.arc(i * 114 + 40, 196, 22, 0, 7); c.fill(); c.fillStyle = '#6e4d2e'; c.fillRect(i * 114 + 36, 206, 8, 30); } }, [1, 1]);
{ const mGoToa = pbr('wood_planks', 2, 1, { color: '#b88a5a' }), mNem = M('#2f6d4a', { roughness: 1 }); hop(4.4, 0.2, 3.2, mGoToa, TX3, -0.1, 0); hop(4.4, 0.2, 3.2, mGoToa, TX3, 2.9, 0).castShadow = false; hop(0.2, 3, 3.2, mGoToa, TX3 - 2.2, 1.4, 0); hop(0.2, 3, 3.2, mGoToa, TX3 + 2.2, 1.4, 0);
  hop(4.4, 1.0, 0.2, mGoToa, TX3, 0.5, -1.6); hop(4.4, 0.7, 0.2, mGoToa, TX3, 2.55, -1.6); hop(1.0, 1.3, 0.2, mGoToa, TX3 - 1.7, 1.6, -1.6); hop(1.0, 1.3, 0.2, mGoToa, TX3 + 1.7, 1.6, -1.6);
  const cs = them(new THREE.PlaneGeometry(2.6, 1.4), new THREE.MeshBasicMaterial({ map: tCanh }), TX3, 1.6, -1.72); cs.castShadow = false; hop(2.5, 0.08, 0.3, mKhung, TX3, 0.98, -1.5); hop(0.08, 1.3, 0.1, mKhung, TX3, 1.6, -1.52);
  [-1, 1].forEach(k => { hop(0.9, 0.3, 2.6, mNem, TX3 + k * 1.65, 0.6, -0.1); hop(0.3, 1.5, 2.6, mNem, TX3 + k * 2.0, 1.3, -0.1); hop(0.9, 0.5, 2.6, mGoToa, TX3 + k * 1.65, 0.25, -0.1); hop(0.7, 0.06, 2.6, M('#c9b68a', { metalness: .5 }), TX3 + k * 1.8, 2.3, -0.1); });
  hop(1.0, 0.07, 0.8, mGoToa, TX3, 0.95, -1.05); tru(0.04, 0.04, 0.9, mKhung, TX3, 0.48, -0.95); hop(0.6, 0.4, 0.4, M('#5a3a22'), TX3 + 1.8, 2.55, 0.4); }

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
// ───────── nhân vật phim 03 ─────────
const nLua = taoNV(KE_LUA, 1.02), nLo = taoNV(LAI_LO, 1.15), nCuoi = taoNV(LAI_CUOI, 1.05), n3 = taoNV(LAI3), n4 = taoNV(LAI4), n5 = taoNV(LAI5), n6 = taoNV(LAI6), nMoi = MOI.map((m, i) => taoNV(m, i === 1 ? 1.12 : 1));

// ───────── lời (tạm: mới dựng 6 cảnh chính để duyệt hình; kịch bản đủ ở file 03 - … .md) ─────────
const LOI = [
  [0, 4, 'He sold the Eiffel Tower. And then he sold it again.'],
  [4, 10, 'So he rents a limousine, forges a government badge, and drives six scrap dealers to the top.'],
  [10, 15, 'One dealer laughs in his face. But another one is sweating through his suit.'],
  [15, 20, "I'm a poor public servant. A little gift would speed things up."],
  [20, 26, 'He takes a suitcase of cash, jumps on the first train out of Paris, and waits for the police to come.'],
  [26, 31, 'and invites six new scrap dealers.'],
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
const anTatCa = () => { DS_NV.forEach(o => o.m.visible = false); KHOI.forEach(s => s.visible = false); _k = 0; denDem.forEach(l => l.intensity = 0); mCuaSo.emissiveIntensity = 0.1; MAY.forEach(m => m.visible = true); xe.visible = false; vaLi.visible = false; nLua.nv._giay = false; nLo.nv._moHoi = false; };
const dem = (x, z, cd) => { DEN_P.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z)).slice(0, 2).forEach((p, i) => { denDem[i].position.set(p[0] * 0.92, 3.7, p[1]); denDem[i].intensity = cd; }); mCuaSo.emissiveIntensity = 1.5; MAY.forEach(m => m.visible = false); };
const CANH = [
  // 1. Anh ta đứng trước tháp, giơ tờ giấy đóng dấu SOLD
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 20)); nLua.nv._giay = true;
      const [p, l] = quaDiem([[0, [1.5, 1.0, 33.4], [0.2, 2.5, 29]], [1, [2.2, 1.3, 35.5], [0, 4.5, 25]]], u, vao); datCam(p, l, 50, -0.06 + u * 0.04);
      veNV(nLua, f, 0.5, 30, 'dacy', { gio: 0.75 + 0.25 * Math.sin(t * 3) }); lamNet(0.5, 1.7, 30, 0.35); } },
  // 2. Xe limousine, phù hiệu giả, sáu lái buôn lên đỉnh tháp
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(DX, 0, 0)); sc.fog.near = 120; sc.fog.far = 700;
      const [p, l] = quaDiem([[0, [DX + 4.6, 2.5, 5.4], [DX - 1.0, 1.5, -0.4]], [1, [DX + 3.2, 2.0, 5.0], [DX - 1.6, 1.6, -1.0]]], u, vao); datCam(p, l, 50, 0.04);
      veNV(nLua, f, DX - 2.6, -1.4, 'dacy', { noi: true, gio: 0.4 + 0.5 * Math.abs(Math.sin(t * 6)) });
      [[nLo, 0.4, -0.4, 'lolang'], [nCuoi, 1.9, 0.8, 'vui'], [n3, -0.9, 1.3, 'tucgian'], [n4, 3.1, -0.9, 'ngacnhien'], [n5, -3.6, 1.6, 'ngacnhien'], [n6, 1.2, 2.5, 'binhthuong']].forEach(([o, x, z, bc]) => veNV(o, f, DX + x, z, bc)); } },
  // 3. Một người cười vào mặt; người khác vã mồ hôi
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(DX, 0, 0)); sc.fog.near = 120; sc.fog.far = 700; nLo.nv._moHoi = true;
      const [p, l] = quaDiem([[0, [DX + 2.9, 1.7, 3.0], [DX + 1.4, 1.6, 0.2]], [1, [DX + 1.4, 1.75, 2.3], [DX + 0.4, 1.6, -0.4]]], u); datCam(p, l, 46, -0.05);
      veNV(nCuoi, f, DX + 1.9, 0.6, 'vui', { nhun: true, noi: u < 0.5 }); veNV(nLo, f, DX + 0.4, -0.4, 'lolang', { rung: true }); veNV(n4, f, DX + 3.2, -1.0, 'vui'); lamNet(DX + 0.9, 1.7, 0.1, 0.8); } },
  // 4. Đêm: lời gợi ý hối lộ, va-li tiền
  { ngoai: 1, ve(u, t, f) { datTD('demPho', V(0, 0, 26)); dem(-9, 26, 13); vaLi.visible = true; vaLi.position.set(-8.4, 0, 27.2); vaLi.rotation.y = 0.5;
      const [p, l] = quaDiem([[0, [-6.4, 1.5, 30.6], [-9.2, 1.45, 26.4]], [1, [-7.0, 1.6, 29.6], [-9.2, 1.5, 26.4]]], u, vao); datCam(p, l, 46, 0.04);
      veNV(nLua, f, -9.9, 26.2, 'dacy', { noi: true }); veNV(nLo, f, -8.3, 25.8, u > 0.5 ? 'vui' : 'lolang'); } },
  // 5. Lên chuyến tàu đầu tiên, ôm va-li, chờ cảnh sát
  { ve(u, t, f) { datTD('toa', V(TX3, 0, 0)); MAY.forEach(m => m.visible = false); tCanh.offset.x = t * 0.22; vaLi.visible = true; vaLi.position.set(TX3 - 0.1, 0.99, -1.05); vaLi.rotation.y = 0;
      const [p, l] = quaDiem([[0, [TX3 + 0.5, 1.6, 2.6], [TX3 - 0.9, 1.5, -0.6]], [1, [TX3 + 0.2, 1.6, 2.0], [TX3 - 1.0, 1.55, -0.6]]], u, vao); datCam([p[0], p[1] + Math.sin(t * 13) * 0.012, p[2]], l, 50, 0.02);
      veNV(nLua, f, TX3 - 1.25, -0.5, 'lolang', { y: -0.25 + Math.sin(t * 13) * 0.012 }); } },
  // 6. Trở lại Paris: cùng chiếc xe, sáu lái buôn mới
  { ngoai: 1, ve(u, t, f) { datTD('rangAm', V(0, 0, 26)); xe.visible = true; xe.position.set(-3.6, 0, 26.4); xe.rotation.y = 0.9;
      const [p, l] = quaDiem([[0, [0.9, 1.4, 35.6], [0.2, 2.0, 28]], [1, [1.2, 3.4, 39.5], [0, 5, 22]]], u, vao); datCam(p, l, 52, 0.03);
      veNV(nLua, f, -0.9, 31.4, 'dacy', { noi: true, gio: 0.6 + 0.3 * Math.sin(t * 4) }); nMoi.forEach((o, i) => veNV(o, f, 0.6 + (i % 3) * 1.5 + (i > 2 ? 0.7 : 0), 29.4 - Math.floor(i / 3) * 1.5, ['ngacnhien', 'lolang', 'vui', 'binhthuong', 'ngacnhien', 'tucgian'][i])); } },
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
  cn.ve(kep(t, cn.a, cn.b), t, f); troi.position.copy(cam.position);
  matTroi.visible = matTroiLoi.visible = !!cn.ngoai; if (cn.ngoai) { matTroi.position.copy(cam.position).addScaledVector(huongNangHT, 640); matTroiLoi.position.copy(matTroi.position); } veHau(f);
  o2.drawImage(gl, 0, 0); const g = o2.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.74); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,20,.42)'); o2.fillStyle = g; o2.fillRect(0, 0, W, H);
  o2.globalCompositeOperation = 'overlay'; o2.drawImage(hat, (f * 37) % 40 - 40, (f * 53) % 40 - 40, W + 80, H + 80); o2.globalCompositeOperation = 'source-over'; vePhuDe(t); return true; };
const choTai = () => new Promise(ok => { const k = () => taiXong ? ok() : setTimeout(k, 50); k(); });
Promise.all([document.fonts.load('800 78px Poppins'), choTai()]).then(() => { window.SAN_SANG = true; if (!new URLSearchParams(location.search).has('render')) { let f = 0; setInterval(() => { veKhung(f); f = (f + 2) % TONG; }, 66); } });
