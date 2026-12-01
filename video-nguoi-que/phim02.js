// Video 02 — The rat farmer. 9:16, 30 fps.
// Phần máy dựng (renderer, bầu trời, vật liệu, nhân vật, hậu kỳ, phụ đề) chép từ phim01.js;
// khi làm phim thứ ba nên tách phần chung ra một module riêng.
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

// ═════════ PHIM 02 — The rat farmer: phố cổ, toà thị chính, chuồng nuôi chuột, phòng ngủ thống đốc ═════════
Object.assign(TD, {
  chuong:   ['#1a1410', '#2a2018', '#3a2c20', '#2a2018', '#ffd9a0', 0.25, [0.3, 1, 0.4], '#7a6850', '#1a1410', 0.42, '#ffe2b8', 1.08],
  phongNgu: ['#0b1238', '#1c2a6b', '#2e3f8f', '#18245c', '#9fb4ff', 1.6, [-0.9, 0.5, 0.25], '#5466e0', '#1a2254', 0.6, '#b8c2fa', 1.05],
  demPho:   ['#070c2c', '#16225e', '#27367f', '#0e1640', '#7f98ff', 0.32, [-0.4, 0.8, 0.5], '#3a4cc8', '#0c1030', 0.2, '#9aa6f0', 0.95],
});
const SX = -200, BX = 200;                                                            // chuồng chuột, phòng ngủ
const mDa = pbr('cobblestone_floor_01', 50, 6), mNgoi = pbr('clay_roof_tiles_02', 3, 2), mVan = pbr('wood_planks', 2, 2), mVanToi = pbr('wood_planks', 3, 3, { color: '#9a7a58' });
const MAU_NHA = ['#f2d6a8', '#e9b0a0', '#bcd6e6', '#f0e6c8', '#c6dcb0', '#e6c6dc'].map(c => pbr('painted_plaster_wall', 2, 1.5, { color: c }));
const mCuaSo = M('#ffe9a8', { emissive: '#ffcf6a', emissiveIntensity: 0.12 }), mKhung = M('#6e4d2e'), mDaXam = pbr('concrete_floor_worn_001', 4, 3, { color: '#efe8dc' });
{ const d = them(new THREE.PlaneGeometry(900, 900), pbr('leafy_grass', 200, 200, { color: '#c6e88a' }), 0, -0.03, 0); d.rotation.x = -Math.PI / 2; d.castShadow = false;
  const p = them(new THREE.PlaneGeometry(200, 13), mDa, 10, 0, 0); p.rotation.x = -Math.PI / 2; p.castShadow = false; }
// nhà phố: thân, mái ngói, cửa sổ sáng đèn, cửa ra vào
function nha(x, w, h, d, mi, bac = true) { const z = bac ? -6 - d / 2 : 6 + d / 2, k = bac ? 1 : -1, zf = z + k * (d / 2 + 0.03), r = d * 0.62;
  hop(w, h, d, MAU_NHA[mi % 6], x, h / 2, z); const mai = tru(r, r, w + 0.5, mNgoi, x, h + r * 0.5 - 0.12, z, null, 3); mai.rotation.set(0, 0, Math.PI / 2);
  const tang = Math.max(1, Math.round(h / 2.9)), cot = Math.max(2, Math.round(w / 2.2));
  for (let t = 0; t < tang; t++) for (let cI = 0; cI < cot; cI++) { const wx = x - w / 2 + (cI + 0.5) * w / cot, wy = 1.7 + t * 2.7; if (t === 0 && cI === Math.floor(cot / 2)) { hop(1.05, 2.05, 0.1, mKhung, wx, 1.02, zf); continue; }
    hop(1.0, 1.25, 0.08, mKhung, wx, wy, zf - k * 0.02); const cs = them(new THREE.PlaneGeometry(0.82, 1.06), mCuaSo, wx, wy, zf + k * 0.03); if (!bac) cs.rotation.y = Math.PI; cs.castShadow = false; hop(1.2, 0.1, 0.22, mKhung, wx, wy - 0.68, zf + k * 0.06); }
  hop(0.6, 1.3, 0.6, MAU_NHA[(mi + 2) % 6], x + w * 0.28, h + r * 0.75, z); }
{ let i = 0; [[-44, 7, 6], [-36.5, 6, 8.4], [-29.5, 7, 5.6], [-22, 6.5, 8], [-15.5, 5.5, 6], [-5.2, 6.4, 8.6], [1.8, 6.6, 6], [9, 6.6, 8], [16, 6, 5.6], [22.2, 5.4, 8.4], [47.5, 7, 6.2], [55, 7, 8.4], [62.5, 7, 6]].forEach(([x, w, h]) => nha(x, w, h, 6, i++));
  [[-40, 9, 6], [-30, 9, 8], [-20, 9, 5.6], [-10, 9, 8.2], [0, 9, 6], [10, 9, 8], [20, 9, 5.8], [30, 9, 8], [40, 9, 6], [50, 9, 8.4]].forEach(([x, w, h]) => nha(x, w, h, 6, i++ + 3, false)); }
// toà thị chính (x = 34): bậc thềm, cột, trán tường, biển
{ hop(15, 8, 8, mDaXam, 34, 4, -11); const tr = tru(4.9, 4.9, 15.6, mDaXam, 34, 10.1, -11, null, 3); tr.rotation.set(0, 0, Math.PI / 2); tr.scale.set(1, 0.55, 1);
  [0, 1, 2].forEach(i => hop(13 - i * 0.6, 0.25, 1.1, mDaXam, 34, 0.125 + i * 0.25, -4.1 - i * 0.55)); hop(13, 0.75, 2.2, mDaXam, 34, 0.375, -6.2);
  [-5.2, -1.8, 1.8, 5.2].forEach(dx => { tru(0.38, 0.44, 6.2, mDaXam, 34 + dx, 3.85, -5.9); hop(1.1, 0.3, 1.1, mDaXam, 34 + dx, 7.1, -5.9); }); hop(13.4, 0.9, 1.6, mDaXam, 34, 7.7, -6.1);
  hop(2.6, 4, 0.2, mKhung, 34, 2.75, -6.95); tex; const b = them(new THREE.PlaneGeometry(6.4, 0.72), M('#fff', { map: tex(1024, 116, (c, w, h) => { c.fillStyle = '#efe8dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3340'; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CITY HALL', w / 2, h / 2 + 4); }) }), 34, 7.7, -5.28); b.castShadow = false;
  tru(0.05, 0.05, 4, mKhung, 34, 13, -11); const co = them(new THREE.PlaneGeometry(2.2, 1.3), M('#c93a2e', { side: THREE.DoubleSide }), 35.15, 14.2, -11); co.castShadow = false; }
// bàn đổi thưởng, bảng thông báo
hop(3.2, 0.12, 1.2, mVan, 30.5, 0.95, -1.9); [[-1.4, -.45], [1.4, -.45], [-1.4, .45], [1.4, .45]].forEach(([a, b]) => hop(0.12, 0.9, 0.12, mVan, 30.5 + a, 0.45, -1.9 + b));
hop(0.9, 0.5, 0.6, mKhung, 29.5, 1.26, -1.9); hop(0.94, 0.08, 0.64, mVang, 29.5, 1.5, -1.9);
const veBang = (gach) => tex(512, 640, (c, w, h) => { c.fillStyle = '#f6efd8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3340'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#c93a2e'; c.font = '900 92px sans-serif'; c.textAlign = 'center'; c.fillText('REWARD', w / 2, 130);
  c.fillStyle = '#3a3340'; c.font = '900 150px sans-serif'; c.fillText('1 COIN', w / 2, 320); c.font = '900 60px sans-serif'; c.fillText('PER RAT TAIL', w / 2, 420); c.strokeStyle = '#e89aa0'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(130, 540); c.bezierCurveTo(220, 470, 300, 610, 390, 530); c.stroke();
  if (gach) { c.strokeStyle = '#d21f1f'; c.lineWidth = 46; c.beginPath(); c.moveTo(50, 60); c.lineTo(w - 50, h - 60); c.moveTo(w - 50, 60); c.lineTo(50, h - 60); c.stroke(); } });
tru(0.07, 0.07, 3.4, mKhung, 37.6, 1.7, -3.2); hop(2.0, 2.5, 0.1, mKhung, 37.6, 2.5, -3.2);
const bang = them(new THREE.PlaneGeometry(1.8, 2.25), M('#fff', { map: veBang(false) }), 37.6, 2.5, -3.13), bangGach = them(new THREE.PlaneGeometry(1.8, 2.25), M('#fff', { map: veBang(true) }), 37.6, 2.5, -3.12); bang.castShadow = bangGach.castShadow = false;
// đồ đạc trên phố: cột đèn, thùng, xe đẩy, sạp hàng, miệng cống
const DEN_PHO = []; for (let x = -42; x <= 62; x += 13) { tru(0.07, 0.1, 3.6, mDen, x, 1.8, -4.6); hop(0.5, 0.5, 0.5, M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.25 }), x, 3.8, -4.6); hop(0.62, 0.08, 0.62, mDen, x, 4.1, -4.6); DEN_PHO.push(x); }
[[-3, -4.8], [-2.1, -5.0], [12.5, -4.9], [18.6, -5], [25, -4.8], [-18, -4.9], [43, -4.8], [6, 4.9], [-8, 4.8]].forEach(([x, z], i) => { tru(0.42, 0.36, 1.0, mVan, x, 0.5, z); tru(0.44, 0.44, 0.06, mDen, x, 0.28, z); tru(0.44, 0.44, 0.06, mDen, x, 0.74, z); });
[[4.4, -5, 0], [5.5, -5.1, 0], [4.9, -5, 1], [-24, -5, 0], [50, -5, 0], [14, 5, 0]].forEach(([x, z, y]) => hop(0.95, 0.95, 0.95, mVan, x, 0.48 + y * 0.96, z));
{ const g = new THREE.Group(); hop(2.6, 0.12, 1.4, mVan, 0, 0.95, 0, g); [[-1.2, -.6], [1.2, -.6], [-1.2, .6], [1.2, .6]].forEach(([a, b]) => hop(0.1, 2.3, 0.1, mVan, a, 1.15, b, g)); const mai = them(new THREE.PlaneGeometry(3, 1.9), M('#fff', { side: THREE.DoubleSide, map: tex(128, 32, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#c93a2e' : '#fff6e6'; c.fillRect(i * 16, 0, 16, 32); } }) }), 0, 2.45, 0.2, g); mai.rotation.x = -1.25;
  [['#e2483d', -0.8], ['#f6c531', -0.2], ['#6bb04a', 0.4], ['#ff7a2e', 0.9]].forEach(([m, x]) => { for (let i = 0; i < 5; i++) them(new THREE.SphereGeometry(0.13, 8, 6), M(m), x + (i % 3) * 0.16 - 0.16, 1.14 + (i > 2 ? 0.16 : 0), (i % 2) * 0.2 - 0.1, g); }); g.position.set(-28, 0, -4.9); sc.add(g); const g2 = g.clone(); g2.position.set(54, 0, -4.9); sc.add(g2); }
[[-7, 0.6], [8, -1.2], [20, 1.4], [-20, -0.8], [38, 1.8]].forEach(([x, z]) => { const cg = them(new THREE.CircleGeometry(0.55, 20), M('#1b1a20', { roughness: .6 }), x, 0.012, z); cg.rotation.x = -Math.PI / 2; cg.castShadow = false; const vg = them(new THREE.RingGeometry(0.55, 0.7, 20), M('#5a5862'), x, 0.014, z); vg.rotation.x = -Math.PI / 2; vg.castShadow = false; });
const denDem = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffcf8a', 0, 16, 1.6); sc.add(l); return l; });

// ── bầy chuột: mỗi bộ phận một InstancedMesh, cập nhật vị trí mỗi khung hình ──
function taoBay(n) { const g = (geo, mau) => { const im = new THREE.InstancedMesh(geo, M(mau, { roughness: .9 }), n); im.castShadow = true; im.count = 0; im.frustumCulled = false; sc.add(im); return im; };
  const gB = new THREE.SphereGeometry(0.16, 10, 8); gB.scale(1, 0.82, 1.7); const gH = new THREE.SphereGeometry(0.105, 10, 8); gH.scale(1, 0.92, 1.3); gH.translate(0, 0.02, 0.3);
  const gE = new THREE.SphereGeometry(0.055, 8, 6); gE.scale(2.7, 1.1, 0.5); gE.translate(0, 0.115, 0.24); const gT = new THREE.CylinderGeometry(0.012, 0.026, 0.56, 5); gT.rotateX(Math.PI / 2); gT.translate(0, -0.04, -0.52);
  const gN = new THREE.SphereGeometry(0.028, 6, 5); gN.translate(0, 0.02, 0.445); const gM = new THREE.SphereGeometry(0.02, 6, 5); gM.scale(4.6, 1, 1); gM.translate(0, 0.065, 0.36);
  const than = g(gB, '#ffffff'), dau = g(gH, '#ffffff'), tai = g(gE, '#e8a8a8'), duoi = g(gT, '#e89aa0'), mui = g(gN, '#e88a9a'), mat = g(gM, '#1b1a20'); const o = new THREE.Object3D(), kh = new THREE.Matrix4().makeScale(0, 0, 0), mauC = new THREE.Color();
  for (let i = 0; i < n; i++) { mauC.setHSL(0.06 + rnd() * 0.05, 0.1 + rnd() * 0.18, 0.1 + rnd() * 0.14); than.setColorAt(i, mauC); dau.setColorAt(i, mauC); }
  return { n, dat(i, x, y, z, ry, s = 1, coDuoi = true) { const s2 = s * 0.62; o.position.set(x, y + 0.14 * s2, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s2); o.updateMatrix(); [than, dau, tai, mui, mat].forEach(im => im.setMatrixAt(i, o.matrix)); duoi.setMatrixAt(i, coDuoi ? o.matrix : kh); },
    xong(k) { [than, dau, tai, duoi, mui, mat].forEach(im => { im.count = k; im.instanceMatrix.needsUpdate = true; }); } }; }
const bay = taoBay(460);
// đống đuôi chuột và chồng tiền xu ở bàn đổi thưởng
const dongDuoi = (() => { const n = 900, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.024, 0.5, 5), M('#e89aa0', { roughness: .8 }), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const k = i / n, a = rnd() * 6.283, rr = Math.sqrt(rnd()) * (0.5 + k * 1.3), hMax = (0.5 + k * 1.3 - rr) * 0.9; o.position.set(32.9 + Math.cos(a) * rr, 0.04 + rnd() * Math.max(0.05, hMax), -1.5 + Math.sin(a) * rr * 0.8); o.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; im.count = 0; sc.add(im); return im; })();
const dongXu = (pos, n) => { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.022, 12), M('#f6c531', { roughness: .35, metalness: .6 }), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const cot = Math.floor(i / 12), tang = i % 12; o.position.set(pos[0] + (cot % 6) * 0.17, pos[1] + 0.012 + tang * 0.023, pos[2] + Math.floor(cot / 6) * 0.17); o.rotation.y = rnd(); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; im.count = 0; sc.add(im); return im; };
const xuBan = dongXu([30.2, 1.01, -2.2], 144), xuChuong = dongXu([SX + 2.0, 0.98, -2.6], 216);

// ── chuồng nuôi chuột (trong nhà, x = SX) ──
const LONG = [];                                                                     // vị trí từng lồng: [x, y, z]
{ const s = them(new THREE.PlaneGeometry(9.4, 8), mVanToi, SX, 0.01, 0.4); s.rotation.x = -Math.PI / 2; s.castShadow = false;
  hop(9.4, 4.4, 0.2, mVanToi, SX, 2.2, -3.6); hop(0.2, 4.4, 8, mVanToi, SX - 4.7, 2.2, 0.4); hop(0.2, 4.4, 2.4, mVanToi, SX + 4.7, 2.2, -2.4); hop(0.2, 4.4, 3.4, mVanToi, SX + 4.7, 2.2, 2.7); hop(0.2, 1.4, 2.2, mVanToi, SX + 4.7, 3.7, -0.1);
  hop(9.6, 0.2, 8.2, mVanToi, SX, 4.5, 0.4).castShadow = false; [-2.4, 0, 2.4].forEach(z => hop(9.4, 0.24, 0.24, mKhung, SX, 4.2, z));
  const nSong = (7 * 3 + 5 * 3) * 7, song = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 5), M('#3a3340', { metalness: .4 }), nSong), o = new THREE.Object3D(); let k = 0;
  for (let t = 0; t < 3; t++) { hop(8.6, 0.07, 0.9, mVan, SX - 0.3, 0.55 + t * 0.95, -3.05); for (let i = 0; i < 7; i++) { const x = SX - 3.9 + i * 1.2; LONG.push([x, 0.6 + t * 0.95, -3.05]); hop(0.05, 0.9, 0.86, mVan, x - 0.58, 0.95 + t * 0.95, -3.05); for (let b = 0; b < 7; b++) { o.position.set(x - 0.5 + b * 0.165, 0.9 + t * 0.95, -2.64); o.updateMatrix(); song.setMatrixAt(k++, o.matrix); } } }
  for (let t = 0; t < 3; t++) { hop(0.9, 0.07, 5.6, mVan, SX - 4.15, 0.55 + t * 0.95, 0.2); for (let i = 0; i < 5; i++) { const z = -2.0 + i * 1.1; LONG.push([SX - 4.15, 0.6 + t * 0.95, z]); for (let b = 0; b < 7; b++) { o.position.set(SX - 3.72, 0.9 + t * 0.95, z - 0.45 + b * 0.15); o.updateMatrix(); song.setMatrixAt(k++, o.matrix); } } }
  song.count = k; sc.add(song); window._song = song;
  hop(2.4, 0.1, 1.1, mVan, SX + 2.4, 0.93, -2.6); [[-1, -.4], [1, -.4], [-1, .4], [1, .4]].forEach(([a, b]) => hop(0.1, 0.9, 0.1, mVan, SX + 2.4 + a, 0.45, -2.6 + b));
  const bao = them(new THREE.SphereGeometry(0.5, 12, 10), M('#cbb48a', { roughness: 1 }), SX + 3.6, 0.42, 3.2); bao.scale.set(1, 0.85, 0.8); tru(0.34, 0.26, 0.12, mVan, SX + 0.4, 0.06, 1.6); tru(0.3, 0.3, 0.02, M('#e6c468'), SX + 0.4, 0.12, 1.6);
  tru(0.015, 0.015, 1.3, mDen, SX, 3.85, 0.6); hop(0.3, 0.42, 0.3, M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 1.4 }), SX, 3.05, 0.6); hop(0.38, 0.06, 0.38, mDen, SX, 3.3, 0.6); }
const denChuong = new THREE.PointLight('#ffcf8a', 0, 14, 1.4); denChuong.position.set(SX, 2.9, 0.6); sc.add(denChuong);

// ── phòng ngủ thống đốc (x = BX) ──
{ const s = them(new THREE.PlaneGeometry(9, 8), pbr('wood_floor_deck', 3, 2.5), BX, 0.01, 0); s.rotation.x = -Math.PI / 2; s.castShadow = false; const gt = pbr('decrepit_wallpaper', 3, 1.5, { color: '#d8c6e6' });
  hop(9, 4.6, 0.2, gt, BX, 2.3, -3.2); hop(0.2, 4.6, 8, gt, BX - 4.5, 2.3, 0); hop(0.2, 4.6, 8, gt, BX + 4.5, 2.3, 0); hop(9, 0.2, 8, M('#cfc2d8'), BX, 4.7, 0).castShadow = false;
  hop(3.2, 0.5, 4.2, mKhung, BX - 0.4, 0.35, -0.9); hop(3.0, 0.4, 4.0, M('#f4efe6', { roughness: 1 }), BX - 0.4, 0.75, -0.9); hop(3.06, 0.2, 2.6, M('#b3261e', { roughness: 1 }), BX - 0.4, 0.92, -0.1); hop(3.3, 1.7, 0.2, mKhung, BX - 0.4, 1.1, -3.0);
  [-1, 0.3].forEach(dx => { const g = them(new THREE.SphereGeometry(0.5, 12, 8), M('#ffffff', { roughness: 1 }), BX - 0.4 + dx, 1.02, -2.3); g.scale.set(1.1, 0.34, 0.7); });
  hop(0.8, 0.9, 0.7, mKhung, BX + 2.1, 0.45, -2.7); tru(0.05, 0.05, 0.3, M('#f4efe6'), BX + 2.1, 1.05, -2.7); const lua = them(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd76a' }), BX + 2.1, 1.26, -2.7); lua.castShadow = false;
  hop(2.0, 2.4, 0.1, mKhung, BX + 2.6, 2.6, -3.08); const cs = them(new THREE.PlaneGeometry(1.8, 2.2), new THREE.MeshBasicMaterial({ color: '#27408f' }), BX + 2.6, 2.6, -3.0); cs.castShadow = false; const trang = them(new THREE.CircleGeometry(0.4, 20), new THREE.MeshBasicMaterial({ color: '#fff6d8' }), BX + 2.9, 3.0, -2.98); trang.castShadow = false;
  hop(2.06, 0.08, 0.14, mKhung, BX + 2.6, 2.6, -2.98); hop(0.08, 2.4, 0.14, mKhung, BX + 2.6, 2.6, -2.98);
  const th = them(new THREE.PlaneGeometry(4.6, 3.2), M('#8a2e2a', { roughness: 1 }), BX + 1.6, 0.02, 1.4); th.rotation.x = -Math.PI / 2; th.castShadow = false; }
const denNgu = new THREE.PointLight('#ffcf8a', 0, 9, 1.5); denNgu.position.set(BX + 2.1, 1.5, -2.5); sc.add(denNgu);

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
// ───────── nhân vật phim 02 ─────────
const nBat = taoNV(NGUOI_BAT, 1.05), nTD = taoNV(THONG_DOC, 1.2), nTDN = taoNV(THONG_DOC_NGU, 1.2), nTT = taoNV(THANH_TRA), nTK = taoNV(THU_KY, 0.95);
const d1 = taoNV(DAN1), d2 = taoNV(DAN2), d3 = taoNV(DAN3), d4 = taoNV(DAN4), d5 = taoNV(DAN5), d6 = taoNV(DAN6), d7 = taoNV(DAN7), d8 = taoNV(DAN8);

// ───────── lời (mốc ước lượng; am-thanh/giong.py ghi mốc thật vào moc2.js) ─────────
const LOI = [
  [0, 4, 'He got rich breeding the one animal the city was paying him to kill.'],
  [4, 9, "You see, the city is drowning in rats. They're in the sewers, the kitchens,"],
  [9, 11, "even the governor's bed."],
  [11, 15, 'So the governor makes an offer. One coin for every rat tail.'],
  [15, 21, 'The whole city goes hunting. Every morning, tails pile up at city hall by the thousands.'],
  [21, 25, 'And the governor is thrilled. "We\'ll be rat-free by Christmas!"'],
  [25, 33, 'Except one rat catcher brings in more tails than anyone. A hundred a day. Then five hundred. And he never even looks tired.'],
  [33, 37, 'Does anyone ask how? Not really. They give him a medal.'],
  [37, 44, "But something's off. The more tails the city buys, the more rats run through the streets. And some of them have no tails."],
  [44, 49, "So one night, an inspector follows him home. Behind the house, there's a shed."],
  [49, 55, 'Inside the shed, cages. Hundreds of them. Fat, happy rats, raised like chickens.'],
  [55, 61, 'You see, a dead rat is worth one coin, once. But a live rat with no tail goes home and makes more tails.'],
  [61, 65, 'The governor is furious, and cancels the reward on the spot.'],
  [65, 68, 'So the rat catcher shrugs, opens every cage…'],
  [68, 74, 'and lets ten thousand worthless rats walk out into the city.'],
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
// ───────── bầy chuột theo cảnh ─────────
let nBay = 0; const chuot = (x, y, z, ry, s, duoi) => { if (nBay < bay.n) bay.dat(nBay++, x, y, z, ry, s, duoi); };
const chuotLong = t => LONG.forEach((p, j) => { for (let k = 0; k < 2; k++) { const ph = j * 1.7 + k * 2.3, ngang = p[2] < -3; chuot(p[0] + (ngang ? (k ? 0.24 : -0.24) + Math.sin(t * 1.3 + ph) * 0.06 : 0), p[1], p[2] + (ngang ? Math.cos(t * 1.1 + ph) * 0.06 : (k ? 0.22 : -0.22)), Math.sin(t * 0.7 + ph) * 0.9 + (ngang ? 0 : Math.PI / 2), 1.05, (j + k) % 2 === 0); } });
const chayPho = (t, n, o = {}) => { const L = o.L || 60; for (let i = 0; i < n; i++) { const hg = i % 3 === 0 ? -1 : 1, v = 3 + ((i * 37) % 10) * 0.35, x = (((i * 7.31 + t * v * hg) % L) + L) % L - L / 2 + (o.x || 0), z = -4 + ((i * 53) % 80) / 10 + Math.sin(t * 3 + i) * 0.2; chuot(x, Math.abs(Math.sin(t * 18 + i)) * 0.04, z, hg * Math.PI / 2, 1.0 + (i % 4) * 0.16, o.cut ? i % 3 !== 0 : true); } };
const denPho = (x, cd) => { DEN_PHO.slice().sort((a, b) => Math.abs(a - x) - Math.abs(b - x)).slice(0, 3).forEach((px, i) => { denDem[i].position.set(px, 3.5, -4.2); denDem[i].intensity = cd; }); mCuaSo.emissiveIntensity = 1.6; MAY.forEach(m => m.visible = false); };
const nhay = (t, k) => Math.abs(Math.sin(t * 9 + k)) * 0.12;
const TIM = k => { const a = new THREE.Color('#ffffff').lerp(new THREE.Color('#b06adf'), k), b = new THREE.Color('#cfc3cf').lerp(new THREE.Color('#7a3aa8'), k); return ['#' + a.getHexString(), '#' + b.getHexString()]; };
const anTatCa = () => { DS_NV.forEach(o => o.m.visible = false); KHOI.forEach(s => s.visible = false); _k = 0; nBay = 0; denDem.forEach(l => l.intensity = 0); denChuong.intensity = 0; denNgu.intensity = 0; mCuaSo.emissiveIntensity = 0.12;
  dongDuoi.count = 0; xuBan.count = 0; xuChuong.count = 0; bangGach.visible = false; window._song.visible = true; MAY.forEach(m => m.visible = true); nBat.nv._huy = false; };

const CANH = [
  // 1. Chuồng chuột: anh ta cười, rải thóc cho chuột ăn
  { ve(u, t, f) { datTD('chuong', V(SX, 0, 0)); denChuong.intensity = 24; chuotLong(t); xuChuong.count = 216; MAY.forEach(m => m.visible = false);
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.4; chuot(SX + 0.4 + Math.cos(a) * 0.62, 0, 1.6 + Math.sin(a) * 0.62, Math.atan2(-Math.cos(a), -Math.sin(a)), 0.7, i % 2 === 0); }
      const [p, l] = quaDiem([[0, [SX + 0.9, 1.75, 3.5], [SX - 0.3, 1.66, 2.0]], [0.35, [SX + 1.0, 1.7, 3.8], [SX - 0.3, 1.62, 2.0]], [1, [SX + 2.4, 2.2, 6.4], [SX - 0.9, 1.4, -1.6]]], u); datCam(p, l, 46, -0.05 + u * 0.06);
      veNV(nBat, f, SX - 0.3, 2.0, 'dacy', { gio: 0.25 + 0.6 * Math.abs(Math.sin(t * 5)) }); lamNet(SX - 0.3, 1.65, 2.0, 1 - kep(u, 0.4, 0.7)); } },
  // 2. Thành phố ngập chuột
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); chayPho(t, 170, { L: 50 });
      const [p, l] = quaDiem([[0, [-7, 0.5, 3.4], [0, 0.9, -1.5]], [1, [3, 1.4, 4.8], [3, 1.2, -2.5]]], u); datCam(p, l, 48, 0.04);
      veNV(d4, f, 1.5, -3.6, 'tucgian', { rung: true }); veNV(d1, f, -3, -2.6, 'lolang', { y: nhay(t, 0) }); veNV(d6, f, 4.6, -4.2, 'ngacnhien', { y: nhay(t, 2) }); veNV(d2, f, 7.2, -3, 'lolang', { y: nhay(t, 1) }); veNV(d5, f, -6.5, -4.0, 'tucgian'); } },
  // 3. …tới cả giường thống đốc
  { ve(u, t, f) { datTD('phongNgu', V(BX, 0, 0)); denNgu.intensity = 7; MAY.forEach(m => m.visible = false);
      for (let i = 0; i < 8; i++) chuot(BX - 0.4 + Math.sin(i * 2.1) * 1.05 + Math.sin(t * 2 + i) * 0.12, i === 0 ? 1.18 : 0.98, -0.7 + Math.cos(i * 1.7) * 1.25, t * 0.9 + i * 1.3, 0.72, true);
      const [p, l] = quaDiem([[0, [BX + 0.4, 2.4, 4.4], [BX - 0.2, 1.0, -0.8]], [1, [BX + 1.0, 1.9, 3.2], [BX + 0.8, 1.3, -0.4]]], u, vao); datCam(p, l, 46, 0.05);
      veNV(nTDN, f, BX + 2.5, 0.5, 'ngacnhien', { rung: true, y: nhay(t, 0) }); } },
  // 4. Thống đốc treo thưởng
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(34, 0, 0));
      const [p, l] = quaDiem([[0, [33.0, 1.5, 5.4], [34.6, 2.3, -5.2]], [1, [35.6, 1.9, 1.4], [36.6, 2.5, -3.8]]], u); datCam(p, l, 46, 0.03);
      veNV(nTD, f, 34.6, -5.2, 'vui', { y: 0.75, noi: true, gio: 0.5 + 0.4 * Math.abs(Math.sin(t * 4)) });
      [[d1, 31.6, -1.2], [d2, 33.0, -0.5], [d3, 35.2, -1.0], [d4, 30.2, -0.2], [d7, 38.6, -0.6], [nBat, 29.0, -1.6]].forEach(([o, x, z], k) => veNV(o, f, x, z, k === 5 ? 'dacy' : 'ngacnhien', { y: nhay(t, k) * 0.5 })); } },
  // 5. Cả thành phố đi săn; đuôi chất đống ở toà thị chính
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(15, 0, 0)); chayPho(t, 70, { L: 26, x: 8 + u * 8 }); dongDuoi.count = Math.floor(tron(kep(u, 0.5, 1)) * 420);
      const [p, l] = quaDiem([[0, [-5, 1.3, 4.6], [0, 1, -1.5]], [0.45, [7, 1.5, 4.8], [9, 1, -1.5]], [0.72, [29.6, 2.1, 3.0], [32.6, 0.7, -1.5]], [1, [30.8, 1.6, 2.2], [32.8, 0.6, -1.5]]], u); datCam(p, l, 48, 0.04 - u * 0.06);
      veNV(d1, f, -2 + u * 10, -1.5, 'tucgian', { y: nhay(t, 0) }); veNV(d2, f, 1 + u * 9, 0.8, 'tucgian', { y: nhay(t, 1) }); veNV(d3, f, -4 + u * 11, -2.8, 'tucgian', { y: nhay(t, 2) });
      veNV(nTK, f, 30.5, -2.8, 'binhthuong'); veNV(d4, f, 34.6, 0.2, 'vui'); veNV(d5, f, 35.8, -0.6, 'binhthuong'); } },
  // 6. Thống đốc khoái chí
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(34, 0, 0)); dongDuoi.count = 460;
      const [p, l] = quaDiem([[0, [36.0, 1.6, 2.4], [34.6, 1.5, -1.4]], [1, [35.4, 1.7, 0.9], [34.6, 1.55, -1.4]]], u, vao); datCam(p, l, 44, 0.06);
      veNV(nTD, f, 34.6, -1.4, 'vui', { noi: u > 0.35, nhun: true }); veNV(nTK, f, 30.5, -2.8, 'vui'); lamNet(34.6, 1.7, -1.4, 0.8); } },
  // 7. Một người bắt chuột nộp nhiều đuôi hơn tất cả
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(32, 0, 0)); dongDuoi.count = 460 + Math.floor(u * 440); xuBan.count = Math.floor(12 + u * 132);
      const [p, l] = quaDiem([[0, [28.8, 1.5, 2.8], [31.6, 1.2, -1.2]], [1, [34.0, 1.8, 3.2], [31.9, 1.1, -1.3]]], u); datCam(p, l, 46, -0.04);
      veNV(nBat, f, 31.7, -0.2, 'dacy', { gio: 0.4 + 0.5 * Math.abs(Math.sin(t * 3)) }); veNV(nTK, f, 30.4, -2.8, 'ngacnhien'); veNV(d5, f, 35.0, 0.3, 'ngacnhien'); veNV(d2, f, 36.2, -0.6, 'ngacnhien'); veNV(d1, f, 27.6, -1.4, 'lolang'); } },
  // 8. Không ai hỏi vì sao; họ trao huy chương
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(34, 0, 0)); dongDuoi.count = 900; nBat.nv._huy = u > 0.45;
      const [p, l] = quaDiem([[0, [34.3, 1.2, 3.8], [34.3, 2.3, -5.2]], [0.5, [34.3, 1.6, 0.4], [34.2, 2.35, -5.2]], [1, [34.0, 2.35, -2.4], [33.8, 2.4, -5.2]]], u); datCam(p, l, 46, 0.03);
      veNV(nTD, f, 35.1, -5.2, 'vui', { y: 0.75, noi: u < 0.5 }); veNV(nBat, f, 33.5, -5.2, 'dacy', { y: 0.75 });
      [[d1, 31.8, -1.2], [d2, 33.2, -0.4], [d3, 35.4, -0.9], [d4, 36.8, -0.2], [d7, 30.4, -0.3]].forEach(([o, x, z], k) => veNV(o, f, x, z, 'vui', { y: nhay(t, k) })); lamNet(33.8, 2.4, -5.2, kep(u, 0.6, 0.9) * 0.7); } },
  // 9. Càng mua đuôi, chuột càng nhiều; có con cụt đuôi
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); chayPho(t, 330, { L: 46, cut: true });
      const [p, l] = quaDiem([[0, [6, 1.7, 4.4], [0, 0.6, -1]], [0.5, [2.6, 0.42, 1.9], [-1, 0.28, -0.4]], [1, [1.4, 0.36, 1.5], [-1.6, 0.25, -0.2]]], u); datCam(p, l, 48, 0.05);
      veNV(d6, f, 2.2, -4.1, 'ngacnhien'); veNV(d5, f, -3.2, -4.3, 'tucgian', { rung: true }); veNV(d4, f, -6.2, -3.8, 'lolang', { y: nhay(t, 1) }); veNV(d8, f, 6.4, -4.2, 'binhthuong'); } },
  // 10. Một đêm, thanh tra bám theo anh ta về nhà
  { ngoai: 1, ve(u, t, f) { const xc = 6 - u * 16; datTD('demPho', V(xc, 0, 0)); denPho(xc, 26);
      datCam([xc + 2.6 + u * 0.6, 1.5, 4.7], [xc + 1.4, 1.35, -1.6], 46, 0.03);
      veNV(nBat, f, xc, -1.2, 'dacy', { y: Math.abs(Math.sin(t * 7)) * 0.06 }); veNV(nTT, f, xc + 4.6, -2.9, 'binhthuong', { y: Math.abs(Math.sin(t * 7 + 1)) * 0.03 }); } },
  // 11. Trong chuồng: hàng trăm cái lồng
  { ve(u, t, f) { datTD('chuong', V(SX, 0, 0)); denChuong.intensity = 18; chuotLong(t); xuChuong.count = 216; MAY.forEach(m => m.visible = false);
      const [p, l] = quaDiem([[0, [SX + 1.2, 1.6, 3.6], [SX + 3.5, 1.5, 1.4]], [0.3, [SX + 1.0, 1.6, 3.8], [SX + 3.3, 1.5, 1.2]], [1, [SX + 1.8, 2.0, 3.4], [SX - 2.2, 1.5, -3]]], u); datCam(p, l, 48, 0.03);
      veNV(nTT, f, SX + 3.5, 1.4, 'ngacnhien', { rung: u < 0.3 }); } },
  // 12. Chuột sống cụt đuôi về chuồng đẻ thêm đuôi
  { ve(u, t, f) { datTD('chuong', V(SX, 0, 0)); denChuong.intensity = 22; chuotLong(t); MAY.forEach(m => m.visible = false); const q = LONG[10], nb = Math.floor(u * 9);
      for (let b = 0; b < nb; b++) chuot(q[0] - 0.42 + b * 0.105, q[1] + Math.abs(Math.sin(t * 9 + b)) * 0.03, q[2] + 0.3, Math.sin(t * 2 + b) * 0.8, 0.34, true);
      const [p, l] = quaDiem([[0, [q[0] + 1.0, q[1] + 0.6, -0.4], [q[0], q[1] + 0.2, -3]], [1, [q[0] + 0.3, q[1] + 0.4, -1.3], [q[0], q[1] + 0.16, -3]]], u, vao); datCam(p, l, 44, -0.03); } },
  // 13. Thống đốc nổi giận, huỷ thưởng
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(36, 0, 0)); dongDuoi.count = 900; bangGach.visible = u > 0.45; const k = kep(u, 0, 0.3);
      const [p, l] = quaDiem([[0, [34.4, 1.6, 1.8], [36.2, 1.5, -2.2]], [1, [35.2, 1.75, 0.5], [36.7, 1.75, -2.7]]], u, vao); datCam(p, l, 46, -0.06);
      veNV(nTD, f, 36.0, -2.0, 'tucgian', { noi: u > 0.3, mat: TIM(k), khoi: u > 0.2, rung: true }); veNV(nTK, f, 33.8, -2.8, 'lolang'); } },
  // 14. Anh ta nhún vai, mở hết lồng
  { ve(u, t, f) { datTD('chuong', V(SX, 0, 0)); denChuong.intensity = 22; MAY.forEach(m => m.visible = false); window._song.visible = u < 0.45;
      if (u < 0.45) chuotLong(t); else LONG.forEach((q, j) => { for (let k = 0; k < 2; k++) { const kk = tron(kep(u, 0.45 + j * 0.006, 0.8 + j * 0.006)), x = q[0] + (SX + 5.2 - q[0]) * kk + (k ? 0.2 : -0.2), z = q[2] + (-0.1 + ((j * 7 + k * 3) % 9) * 0.12 - q[2]) * kk; chuot(x, q[1] * (1 - kk) * (1 - kk) + Math.abs(Math.sin(t * 18 + j)) * 0.04, z, Math.PI / 2, 0.72, (j + k) % 2 === 0); } });
      const [p, l] = quaDiem([[0, [SX + 1.9, 1.7, 4.8], [SX + 0.2, 1.6, 1.8]], [1, [SX + 2.2, 2.4, 6.2], [SX - 0.4, 1.3, -1.4]]], u); datCam(p, l, 46, 0.03);
      veNV(nBat, f, SX + 0.2, 1.8, u < 0.4 ? 'binhthuong' : 'dacy', { gio: u < 0.4 ? 1 : 0.2 }); } },
  // 15. Vạn con chuột vô giá trị tràn ra phố
  { ngoai: 1, ve(u, t, f) { datTD('rangAm', V(-6, 0, 0)); const tg = t - this.a;
      for (let i = 0; i < 460; i++) { const tt = tg * 5.2 - i * 0.055; if (tt <= 0) continue; const zl = -4 + ((i * 53) % 80) / 10, dz = zl + 6.4, hg = i % 2 ? 1 : -1;
        if (tt < dz) chuot(-10.5 + Math.sin(i * 1.7) * 0.7, Math.abs(Math.sin(t * 18 + i)) * 0.04, -6.4 + tt, 0, 1.0 + (i % 4) * 0.16, i % 3 !== 0);
        else chuot(-10.5 + hg * (tt - dz), Math.abs(Math.sin(t * 18 + i)) * 0.04, zl + Math.sin(t * 3 + i) * 0.2, hg * Math.PI / 2, 1.0 + (i % 4) * 0.16, i % 3 !== 0); }
      const [p, l] = quaDiem([[0, [-5.5, 0.7, 3.8], [-10.2, 0.5, -4.5]], [0.5, [-4, 5, 5.0], [-8, 0, -2]], [1, [-2, 21, 5.4], [-6, 0, -1.5]]], u); datCam(p, l, 48, 0.03 * (1 - u));
      veNV(d1, f, 0 + u * 9, -1.8, 'lolang', { y: nhay(t, 0) }); veNV(d2, f, 3 + u * 9, 0.6, 'lolang', { y: nhay(t, 1) }); veNV(d4, f, -17 - u * 5, -2.4, 'lolang', { y: nhay(t, 2) }); veNV(nBat, f, -12.6, -4.6, 'dacy'); } },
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
  cn.ve(kep(t, cn.a, cn.b), t, f); bay.xong(nBay); troi.position.copy(cam.position);
  matTroi.visible = matTroiLoi.visible = !!cn.ngoai; if (cn.ngoai) { matTroi.position.copy(cam.position).addScaledVector(huongNangHT, 640); matTroiLoi.position.copy(matTroi.position); } veHau(f);
  o2.drawImage(gl, 0, 0); const g = o2.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.74); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,20,.42)'); o2.fillStyle = g; o2.fillRect(0, 0, W, H);
  o2.globalCompositeOperation = 'overlay'; o2.drawImage(hat, (f * 37) % 40 - 40, (f * 53) % 40 - 40, W + 80, H + 80); o2.globalCompositeOperation = 'source-over'; vePhuDe(t); return true; };
const choTai = () => new Promise(ok => { const k = () => taiXong ? ok() : setTimeout(k, 50); k(); });
Promise.all([document.fonts.load('800 78px Poppins'), choTai()]).then(() => { window.SAN_SANG = true; if (!new URLSearchParams(location.search).has('render')) { let f = 0; setInterval(() => { veKhung(f); f = (f + 2) % TONG; }, 66); } });
