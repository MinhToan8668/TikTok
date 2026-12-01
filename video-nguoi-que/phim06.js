// Video 06 — The town with no traffic lights. 9:16, 30 fps. Mới dựng 6 cảnh chính để duyệt hình.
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

// ═════════ PHIM 06 — The town with no traffic lights: hai ngã tư trong một thị trấn hiện đại ═════════
Object.assign(TD, { chieu: ['#3f86e0', '#ffc890', '#ffe9b8', '#ffe0b8', '#ffc27a', 3.0, [-0.75, 0.42, 0.5], '#ffe6c6', '#a89a6a', 1.2, '#ffe6c8', 1.08] });
const NT2 = 220;                                                                       // tâm ngã tư "cây thông Noel"
const mNhua = pbr('asphalt_02', 12, 12), mVia = pbr('concrete_floor_worn_001', 10, 10, { color: '#efe9dc' }), mKhung = M('#4a4038'), mVan = pbr('wood_planks', 2, 2), mCot = M('#5a5f66', { roughness: .5, metalness: .5 });
const mCuaSo = M('#bfe6ff', { emissive: '#ffe9a8', emissiveIntensity: 0.06, roughness: .2 }), mTrang = new THREE.MeshBasicMaterial({ color: '#f4f2ea' });
const MAU_TN = ['#d98a6a', '#e6c68a', '#9fc4d8', '#c6d8a8', '#e6a8b8', '#b8a8d8', '#f0d8a8', '#a8c8b8'].map(c => pbr('painted_plaster_wall', 2, 2, { color: c }));
{ const d = them(new THREE.PlaneGeometry(1200, 900), pbr('leafy_grass', 260, 200, { color: '#c6e88a' }), 110, -0.05, 0); d.rotation.x = -Math.PI / 2; d.castShadow = false; }
const chuBien = (chu, nen, mau) => tex(512, 128, (c, w, h) => { c.fillStyle = nen; c.fillRect(0, 0, w, h); c.fillStyle = mau; c.font = '900 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(chu, w / 2, h / 2 + 4); });
// cửa hàng ở góc phố: thân nhà, cửa kính, mái hiên sọc, biển hiệu
function cuaHang(x, z, w, h, d, mi, ten, mauHien, dx, dz) { hop(w, h, d, MAU_TN[mi % 8], x, h / 2 + 0.2, z); hop(w + 0.4, 0.5, d + 0.4, M('#5a5046'), x, h + 0.45, z);
  [[dz, 0, w, d], [0, dx, d, w]].forEach(([kz, kx, be, sau], mat) => { if (!kz && !kx) return; const fx = x + kx * (w / 2 + 0.04), fz = z + kz * (d / 2 + 0.04), ry = kz ? (kz > 0 ? 0 : Math.PI) : (kx > 0 ? Math.PI / 2 : -Math.PI / 2);
    const dat_ = (m, ox, oy, lui = 0) => { m.position.set(fx + (kz ? ox : kx * lui), oy, fz + (kz ? kz * lui : -kx * ox)); m.rotation.y = ry; m.castShadow = false; return m; };
    dat_(them(new THREE.PlaneGeometry(be * 0.8, 2.3), mCuaSo, 0, 0, 0), 0, 1.6); dat_(them(new THREE.PlaneGeometry(be * 0.86, 0.9), M('#fff', { map: chuBien(ten, '#2b2a30', '#fff6d8') }), 0, 0, 0), 0, 3.5, 0.02);
    const hien = dat_(them(new THREE.PlaneGeometry(be * 0.9, 1.5), M('#fff', { side: THREE.DoubleSide, map: tex(128, 32, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? mauHien : '#fff6e6'; c.fillRect(i * 16, 0, 16, 32); } }) }), 0, 0, 0), 0, 2.95, 0.7); hien.rotateX(-1.1);
    for (let t = 1; t < Math.round(h / 3.2); t++) for (let i = 0; i < Math.max(2, Math.round(be / 2.6)); i++) dat_(them(new THREE.PlaneGeometry(1.1, 1.5), mCuaSo, 0, 0, 0), -be / 2 + (i + 0.5) * be / Math.max(2, Math.round(be / 2.6)), 2.2 + t * 3.1); }); }
// cột đèn tín hiệu: trả về ba bóng (đỏ, vàng, xanh) để bật tắt
function denTH(x, z, ry, cha) { const g = new THREE.Group(); tru(0.09, 0.11, 4.2, mCot, 0, 2.1, 0, g); hop(0.5, 1.3, 0.4, M('#2b2a30'), 0, 4.3, 0.1, g); const bong = ['#ff3b30', '#ffcc00', '#34c759'].map((m, i) => { const b = them(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: m }), 0, 4.72 - i * 0.42, 0.32, g); b.castShadow = false; b.userData.mau = m; return b; }); g.position.set(x, 0, z); g.rotation.y = ry; (cha || sc).add(g); g.userData.bong = bong; return g; }
const batDen = (g, k) => g.userData.bong.forEach((b, i) => b.material.color.set(i === k ? b.userData.mau : '#3a3636'));
// biển báo: 8 mẫu, tạo sẵn kết cấu rồi dùng lại
const MAU_BIEN = [['tron', '#d21f1f', '30'], ['tam', '#f2c230', '!'], ['vuong', '#2f6fb0', 'P'], ['tron', '#2f6fb0', '↑'], ['bat', '#d21f1f', 'STOP'], ['tam', '#f2c230', '⚠'], ['vuong', '#2f8a4a', '→'], ['tron', '#d21f1f', '—']].map(([hinh, mau, chu]) => tex(128, 128, c => { c.clearRect(0, 0, 128, 128); c.fillStyle = mau; c.beginPath();
  if (hinh === 'tron') c.arc(64, 64, 58, 0, 7); else if (hinh === 'vuong') c.roundRect(8, 8, 112, 112, 12); else if (hinh === 'tam') { c.moveTo(64, 6); c.lineTo(122, 116); c.lineTo(6, 116); } else for (let i = 0; i < 8; i++) c.lineTo(64 + Math.cos(i * Math.PI / 4 + Math.PI / 8) * 60, 64 + Math.sin(i * Math.PI / 4 + Math.PI / 8) * 60); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = hinh === 'tam' ? '#1b1a20' : '#fff'; c.font = `900 ${chu.length > 2 ? 34 : 60}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(chu, 64, hinh === 'tam' ? 80 : 68); }));
function bien(x, z, ry, i, cao = 2.6, cha) { const g = new THREE.Group(); tru(0.045, 0.045, cao, mCot, 0, cao / 2, 0, g); const p = them(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: MAU_BIEN[i % 8], transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), 0, cao + 0.25, 0.05, g); p.castShadow = false; g.position.set(x, 0, z); g.rotation.y = ry; (cha || sc).add(g); return g; }
// một ngã tư: đường, vỉa hè bốn góc, cửa hàng, cây, đèn đường; trả về nhóm vạch kẻ và nhóm đèn/biển để ẩn hiện
function nutGiao(cx, ten) { const duong1 = them(new THREE.PlaneGeometry(10, 150), mNhua, cx, 0.0, 0); duong1.rotation.x = -Math.PI / 2; duong1.castShadow = false; const duong2 = them(new THREE.PlaneGeometry(150, 10), mNhua, cx, 0.004, 0); duong2.rotation.x = -Math.PI / 2; duong2.castShadow = false;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => { hop(60, 0.22, 60, mVia, cx + a * 35, 0.11, b * 35); cuaHang(cx + a * 14, b * 14, 13, 6.5 + (i % 2) * 3.2, 13, i * 2 + (cx ? 1 : 0), ten[i], ['#c93a2e', '#2f6fb0', '#2f8a4a', '#c98a2e'][i], -a, -b);
    cuaHang(cx + a * 29, b * 14.5, 14, 9 + ((i + 1) % 3) * 2.4, 12, i + 3, ten[i + 4] || 'SHOP', '#8a2e5a', 0, -b); cuaHang(cx + a * 14.5, b * 29, 12, 8 + (i % 3) * 2.6, 14, i + 5, ten[(i + 2) % 4 + 4] || 'MARKET', '#2f8a4a', -a, 0);
    tru(0.1, 0.14, 5.4, mCot, cx + a * 6.2, 2.9, b * 9.5); hop(1.6, 0.12, 0.3, mCot, cx + a * 5.5, 5.5, b * 9.5); them(new THREE.SphereGeometry(0.22, 10, 8), M('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.3 }), cx + a * 4.9, 5.38, b * 9.5);
    [[8.5, 7.2], [7.2, 12.5], [12.5, 7.2]].forEach(([px, pz], k) => { tru(0.14, 0.18, 2.2, mKhung, cx + a * px, 1.3, b * pz); const tan = them(new THREE.SphereGeometry(1, 12, 9), M(['#5fae4a', '#4f9a3a', '#72c05a'][k], { roughness: 1 }), cx + a * px, 3.4, b * pz); tan.scale.set(1.5, 1.35, 1.5); hop(1.0, 0.24, 1.0, mKhung, cx + a * px, 0.34, b * pz); });
    hop(1.8, 0.08, 0.5, mVan, cx + a * 9.6, 0.72, b * 6.1); [-0.7, 0.7].forEach(k => hop(0.08, 0.5, 0.5, mCot, cx + a * 9.6 + k, 0.47, b * 6.1)); tru(0.26, 0.22, 0.8, M('#2f8a4a'), cx + a * 6.0, 0.62, b * 6.9); });
  const vach = new THREE.Group(); const soc = (x, z, w, d) => { const m = them(new THREE.PlaneGeometry(w, d), mTrang, x, 0.012, z, vach); m.rotation.x = -Math.PI / 2; m.castShadow = false; };
  [-1, 1].forEach(k => { for (let i = 0; i < 6; i++) { soc(cx - 4.2 + i * 1.68, k * 6.6, 0.9, 2.6); soc(cx + k * 6.6, -4.2 + i * 1.68, 2.6, 0.9); } for (let i = 0; i < 12; i++) { soc(cx, k * (10 + i * 5.2), 0.22, 2.6); soc(cx + k * (10 + i * 5.2), 0, 2.6, 0.22); } soc(cx + k * 2.4, k * 8.3, 4.6, 0.4); soc(cx - k * 8.3, k * 2.4, 0.4, 4.6); }); sc.add(vach);
  const tinHieu = new THREE.Group(); sc.add(tinHieu); const den = [[-6, -6, Math.PI / 2], [6, 6, -Math.PI / 2], [6, -6, 0], [-6, 6, Math.PI]].map(([x, z, ry]) => denTH(cx + x, z, ry, tinHieu)); [[-6.3, 7.6, 0, 4], [6.3, -7.6, Math.PI, 0], [7.6, 6.3, -Math.PI / 2, 2], [-7.6, -6.3, Math.PI / 2, 3]].forEach(([x, z, ry, i]) => bien(cx + x, z, ry, i, 2.6, tinHieu));
  return { vach, tinHieu, den }; }
const N1 = nutGiao(0, ['CAFÉ', 'BAKERY', 'BOOKS', 'PIZZA', 'BANK', 'FLOWERS', 'PHARMACY', 'TOYS']), N2 = nutGiao(NT2, ['HOTEL', 'GYM', 'DINER', 'BIKES', 'CINEMA', 'TAILOR', 'MUSIC', 'PETS']);
// ngã tư "cây thông Noel": thêm đèn, 40 biển, mũi tên nhấp nháy, camera, hàng rào
const muiTen = []; { for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, rr = 7.4 + (i % 3) * 1.1; bien(NT2 + Math.cos(a) * rr * (Math.abs(Math.cos(a)) > 0.6 ? 1 : 0.92), Math.sin(a) * rr, -a + Math.PI / 2, i, 2.0 + (i % 4) * 0.7); }
  [[-8, -4.6, Math.PI / 2], [8, 4.6, -Math.PI / 2]].forEach(([x, z, ry]) => denTH(NT2 + x, z, ry));
  [[-7.4, 0], [7.4, 0], [0, -7.4], [0, 7.4]].forEach(([x, z], i) => { tru(0.1, 0.12, 6.4, mCot, NT2 + x * 1.02, 3.2, z * 1.02); const m = them(new THREE.PlaneGeometry(2.4, 1.1), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: tex(256, 118, c => { c.fillStyle = '#1b1a20'; c.fillRect(0, 0, 256, 118); c.fillStyle = '#ffcc00'; c.beginPath(); c.moveTo(20, 44); c.lineTo(150, 44); c.lineTo(150, 14); c.lineTo(238, 59); c.lineTo(150, 104); c.lineTo(150, 74); c.lineTo(20, 74); c.fill(); }) }), NT2 + x * 1.02, 6.2, z * 1.02); m.rotation.y = i * Math.PI / 2; m.castShadow = false; muiTen.push(m);
    hop(0.5, 0.36, 0.7, M('#f4f4f4'), NT2 + x * 0.9 + (z ? 2.2 : 0), 4.6, z * 0.9 + (x ? 2.2 : 0)); tru(0.06, 0.06, 4.6, mCot, NT2 + x * 0.9 + (z ? 2.2 : 0), 2.3, z * 0.9 + (x ? 2.2 : 0)); });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { for (let i = 0; i < 9; i++) { hop(0.08, 1.1, 0.08, M('#f2c230'), NT2 + a * (5.4 + i * 1.1), 0.75, b * 5.4); hop(0.08, 1.1, 0.08, M('#f2c230'), NT2 + a * 5.4, 0.75, b * (5.4 + i * 1.1)); } hop(9.2, 0.08, 0.08, M('#1b1a20'), NT2 + a * 9.9, 1.2, b * 5.4); hop(0.08, 0.08, 9.2, M('#1b1a20'), NT2 + a * 5.4, 1.2, b * 9.9); hop(9.2, 0.08, 0.08, M('#1b1a20'), NT2 + a * 9.9, 0.7, b * 5.4); hop(0.08, 0.08, 9.2, M('#1b1a20'), NT2 + a * 5.4, 0.7, b * 9.9); }); }
// băng rôn "WELCOME TO DEATH SQUARE" ở ngã tư của anh ta
const bangRon = new THREE.Group(); { [-6.4, 6.4].forEach(x => tru(0.08, 0.08, 6.2, mCot, x, 3.1, -6.6, bangRon)); const b = them(new THREE.PlaneGeometry(12.4, 1.7), M('#fff', { side: THREE.DoubleSide, map: tex(1024, 140, (c, w, h) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b1a20'; c.lineWidth = 12; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#d21f1f'; c.font = '900 78px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WELCOME TO DEATH SQUARE', w / 2, h / 2 + 4); }) }), 0, 5.2, -6.6, bangRon); b.castShadow = false; sc.add(bangRon); }
// thang, cột đèn đang bị gỡ (cảnh mở đầu)
const thang = new THREE.Group(); { [-0.32, 0.32].forEach(x => hop(0.07, 3.6, 0.07, M('#c9c2b8', { metalness: .5 }), x, 1.8, 0, thang)); for (let i = 0; i < 8; i++) hop(0.64, 0.05, 0.07, M('#c9c2b8', { metalness: .5 }), 0, 0.4 + i * 0.42, 0, thang); thang.rotation.x = -0.2; sc.add(thang); }
// xe cộ: mũi xe hướng +z; userData.banh để quay bánh, userData.phanh để bật đèn phanh
const mLop = M('#24222a', { roughness: .95 }), mKinhXe = M('#9fd6ee', { roughness: .1, transparent: true, opacity: .55 });
function banhXe(g, ds, r = 0.42) { g.userData.banh = ds.map(([x, z]) => { const b = tru(r, r, 0.3, mLop, x, r, z, g); b.rotation.z = Math.PI / 2; tru(r * 0.5, r * 0.5, 0.32, M('#c9c2b8', { metalness: .6 }), x, r, z, g).rotation.z = Math.PI / 2; return b; }); }
function denXe(g, w, zT, zS, y) { [-1, 1].forEach(k => { them(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6c8' }), k * w, y, zT, g).castShadow = false; }); g.userData.phanh = [-1, 1].map(k => { const p = hop(0.3, 0.16, 0.06, new THREE.MeshBasicMaterial({ color: '#7a1414' }), k * w, y, zS, g); p.castShadow = false; return p; }); }
function xeCon(mau, taxi) { const g = new THREE.Group(), m = M(mau, { roughness: .35, metalness: .3 }); hop(1.9, 0.62, 4.3, m, 0, 0.78, 0, g); hop(1.7, 0.1, 2.0, m, 0, 1.86, -0.2, g); [[-0.8, 0.8], [0.8, 0.8], [-0.8, -1.2], [0.8, -1.2]].forEach(([x, z]) => hop(0.1, 0.78, 0.1, m, x, 1.45, z, g));
  const kt = them(new THREE.PlaneGeometry(1.6, 0.74), mKinhXe, 0, 1.46, 0.84, g); kt.castShadow = false; const ks = them(new THREE.PlaneGeometry(1.6, 0.74), mKinhXe, 0, 1.46, -1.24, g); ks.rotation.y = Math.PI; ks.castShadow = false; banhXe(g, [[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]]); denXe(g, 0.7, 2.16, -2.16, 0.86);
  if (taxi) { hop(0.7, 0.26, 0.3, M('#fff6d8', { emissive: '#ffe9a8', emissiveIntensity: .6 }), 0, 2.05, -0.2, g); const s = them(new THREE.PlaneGeometry(1.2, 0.34), M('#fff', { map: chuBien('TAXI', '#1b1a20', '#ffd23f') }), 0.96, 0.82, 0, g); s.rotation.y = Math.PI / 2; s.castShadow = false; } sc.add(g); return g; }
function xeBuyt() { const g = new THREE.Group(), m = M('#e2483d', { roughness: .4 }); hop(2.5, 2.5, 9, m, 0, 1.75, 0, g); hop(2.54, 0.9, 8.2, M('#1f2a36', { roughness: .15 }), 0, 2.1, -0.2, g); hop(2.3, 1.1, 0.06, mKinhXe, 0, 2.0, 4.52, g); hop(2.52, 0.3, 9.02, M('#f4efe6'), 0, 0.9, 0, g); banhXe(g, [[-1.2, 2.9], [1.2, 2.9], [-1.2, -2.9], [1.2, -2.9]], 0.5); denXe(g, 0.9, 4.52, -4.52, 0.9); const s = them(new THREE.PlaneGeometry(1.8, 0.4), M('#fff', { map: chuBien('12 CENTRAL', '#1b1a20', '#ffcc00') }), 0, 2.78, 4.53, g); s.castShadow = false; sc.add(g); return g; }
function xeTai() { const g = new THREE.Group(); hop(2.4, 2.2, 2.2, M('#2f6fb0', { roughness: .4 }), 0, 1.7, 2.9, g); hop(2.2, 0.9, 0.06, mKinhXe, 0, 2.2, 4.02, g); hop(2.6, 2.9, 6, M('#e9e4d8', { roughness: .7 }), 0, 2.05, -1.3, g); hop(2.2, 0.3, 8.4, M('#3a3a40'), 0, 0.5, 0, g); banhXe(g, [[-1.15, 2.9], [1.15, 2.9], [-1.15, -1.6], [1.15, -1.6], [-1.15, -3.2], [1.15, -3.2]], 0.52); denXe(g, 0.85, 4.02, -4.32, 0.95); sc.add(g); return g; }
const XE = { tai: xeTai(), bus: xeBuyt(), taxi: xeCon('#ffd23f', true), doiThu: xeCon('#34406b'), doc: xeCon('#8a6a4a'), con1: xeCon('#c93a2e'), con2: xeCon('#2f8a4a'), tai2: xeTai() };
// đặt xe: vị trí, hướng (radian), quãng đã lăn (để quay bánh), có phanh không
const datXe = (g, x, z, ry, lan = 0, phanh = false) => { g.visible = true; g.position.set(x, 0, z); g.rotation.y = ry; g.userData.banh.forEach(b => { b.rotation.x = lan / 0.42; }); g.userData.phanh.forEach(p => p.material.color.set(phanh ? '#ff2a1a' : '#7a1414')); };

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
  o.nv._nham = !!opt.nham || Math.floor((f + o.pha * 31) % 82) < 3; o.nv._buoc = opt.di; o.nv._vung = !!opt.vung; o.nv._noi = opt.noi ? KH[Math.floor(f / 3) % KH.length] : 0; o.nv._mat = opt.mat || null; o.nv._khoi = opt.khoi ? (t * 1.3) % 1 : 0;
  if (opt.gio !== undefined) { const g = opt.gio; o.nv.tay = [{ k: [-0.8 - 0.1 * g, 1.1 - 0.15 * g], b: [-0.62 - 0.36 * g, 1.3 - 0.82 * g] }, o.goc.tay[1]]; o.nv._tayB = o.nv.tay[0].b; } else { o.nv.tay = o.goc.tay; o.nv._tayB = null; } // giơ que chỉ
  o.ctx.clearRect(0, 0, 640, 960); veNguoi(o.ctx, o.nv, 320, 910, 200, bc); o.t.needsUpdate = true;
  const s = o.co * (opt.co || 1), tho = 1 + Math.sin(t * 2.6 + o.pha) * 0.008 + (opt.nhun ? Math.abs(Math.sin(t * 11)) * 0.03 : 0); o.m.scale.set(s, s * tho, s);
  o.m.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0); o.m.rotateZ(Math.sin(t * 1.7 + o.pha) * 0.012 + (opt.noi ? Math.sin(t * 9) * 0.014 : 0) + (opt.rung ? Math.sin(t * 40) * 0.012 : 0));
  o.m.material.color.copy(mauNV); }
// ───────── nhân vật phim 06 ─────────
const nKS = taoNV(KY_SU, 1.02), nDT = taoNV(DOI_THU, 1.18), nTT = taoNV(THI_TRUONG, 1.0), nTai = taoNV(TX_TAI, 0.9), nBus = taoNV(TX_BUS, 0.9), nTaxi = taoNV(TX_TAXI, 0.9), nDoc = taoNV(TX_DOC, 0.9), nDan = DAN.map((m, i) => taoNV(m, i === 1 ? 0.78 : 1));

// ───────── lời (tạm: mới dựng 6 cảnh chính để duyệt hình; kịch bản đủ ở file 06 - … .md) ─────────
const LOI = [
  [0, 4, 'He ripped the traffic lights out of the most dangerous intersection in town.'],
  [4, 9, 'Six traffic lights. Forty signs. It looks like a Christmas tree with a parking problem.'],
  [9, 14, 'The other engineer drives past, rolls down his window, and yells: did you get robbed?'],
  [14, 19, 'Somebody hangs up a banner. Welcome to Death Square.'],
  [19, 25, 'He shuts his eyes, turns around, and walks into the road backwards.'],
  [25, 30, 'A driver finishes reading sign number thirty-seven and misses the red light.'],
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
const anTatCa = () => { DS_NV.forEach(o => o.m.visible = false); KHOI.forEach(s => s.visible = false); _k = 0; MAY.forEach(m => m.visible = true); Object.values(XE).forEach(g => g.visible = false); N1.vach.visible = true; N1.tinHieu.visible = true; bangRon.visible = false; thang.visible = false; nTT.nv._che = false;
  [...N1.den, ...N2.den].forEach((d, i) => batDen(d, i % 2 ? 0 : 2)); };
const di = (t, k = 1) => t * 6.283 * k;                                              // pha bước chân
// tài xế ngồi trong xe: hình người đặt ở ghế lái, thân bị vỏ xe che
const ngoiXe = (o, f, g, bc, cao = 0.2, opt = {}) => { const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y), dx = 0.42, dz = 0.1; veNV(o, f, g.position.x + dx * c + dz * s, g.position.z - dx * s + dz * c, bc, Object.assign({ y: cao }, opt)); };
const CANH = [
  // 1. Anh ta đứng trên thang, giật cột đèn tín hiệu xuống; xe cộ dừng lại nhìn
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); thang.visible = true; thang.position.set(-6, 0, -5.2); const d = N1.den[0]; d.rotation.z = Math.sin(t * 9) * 0.05 + u * 0.5; batDen(d, Math.floor(t * 6) % 3);
      const [p, l] = quaDiem([[0, [-4.6, 3.6, -2.2], [-6.0, 3.5, -5.2]], [1, [-2.6, 2.6, 1.6], [-6.2, 3.2, -5.6]]], u, vao); datCam(p, l, 50, -0.06);
      veNV(nKS, f, -6.0, -5.0, 'tucgian', { y: 1.75, gio: 0.5 + 0.5 * Math.abs(Math.sin(t * 8)), rung: true }); datXe(XE.con1, 2.4, -14, 0, 0, true); ngoiXe(nDan[2], f, XE.con1, 'ngacnhien'); veNV(nDan[3], f, -8.6, -7.6, 'ngacnhien'); veNV(nDan[1], f, -9.6, -6.4, 'vui', { y: Math.abs(Math.sin(t * 8)) * 0.1 });
      for (let i = 0; i < 4; i++) phunKhoi(V(-6.0 + Math.sin(t * 20 + i) * 0.3, 4.5 + i * 0.2, -5.6), 0.3 + i * 0.12, '#ffd27a', 0.7 - i * 0.15); lamNet(-6, 3.4, -5, 0.5); } },
  // 2. Ngã tư kia: sáu đèn, bốn mươi biển; cả thị trấn tới chụp ảnh
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(NT2, 0, 0)); muiTen.forEach((m, i) => m.material.opacity = Math.floor(t * 3 + i) % 2 ? 1 : 0.25);
      const [p, l] = quaDiem([[0, [NT2 - 7, 2.0, 24], [NT2, 3.2, 0]], [1, [NT2 - 3, 2.6, 20], [NT2, 3.0, 0]]], u, vao); datCam(p, l, 56, 0.05);
      veNV(nDT, f, NT2 - 2.4, 14.6, 'dacy', { noi: true }); [[-5.6, 13.4, 'vui'], [-6.8, 15.0, 'ngacnhien'], [0.6, 13.8, 'vui'], [1.9, 15.2, 'vui']].forEach(([x, z, bc], i) => veNV(nDan[[0, 1, 2, 4][i]], f, NT2 + x, z, bc, { y: Math.abs(Math.sin(t * 7 + i)) * 0.06 })); datXe(XE.con2, NT2 - 2.4, -16 + u * 4, 0, u * 4); } },
  // 3. Kỹ sư kia lái xe ngang qua, hạ kính, hét: bị trộm à?
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); N1.vach.visible = false; N1.tinHieu.visible = false; const x = -12 + u * 9;
      datXe(XE.doiThu, x, 2.4, Math.PI / 2, u * 9); datCam([x + 3.6, 1.5, 7.4], [x + 0.4, 1.35, 2.2], 50, 0.04);
      ngoiXe(nDT, f, XE.doiThu, 'vui', 0.1, { noi: u > 0.3, co: 0.8 }); veNV(nKS, f, x + 2.2, -2.4, 'binhthuong', { gio: 0.2 + 0.2 * Math.sin(t * 5) }); } },
  // 4. Băng rôn "Welcome to Death Square"; phụ huynh dắt con đi vòng
  { ngoai: 1, ve(u, t, f) { datTD('ngay', V(0, 0, 0)); N1.vach.visible = false; N1.tinHieu.visible = false; bangRon.visible = true;
      const [p, l] = quaDiem([[0, [2.4, 1.3, 12.6], [0, 4.4, -6.6]], [1, [-1.6, 1.6, 10.2], [0, 4.2, -6.6]]], u, vao); datCam(p, l, 54, -0.03);
      const xd = 3.4 - u * 3; veNV(nDan[3], f, xd, 6.4, 'lolang', { di: di(t, 0.8), vung: true }); veNV(nDan[1], f, xd - 1.2, 6.8, 'ngacnhien', { di: di(t, 1.1), vung: true }); veNV(nKS, f, -8.2, -8.4, 'binhthuong'); veNV(nDan[4], f, -9.6, 7.4, 'tucgian'); } },
  // 5. Giờ tan tầm: nhắm mắt, quay lưng, đi giật lùi ra giữa ngã tư; xe tải chậm lại, xe buýt dừng, taxi vẫy
  { ngoai: 1, ve(u, t, f) { datTD('chieu', V(0, 0, 0)); N1.vach.visible = false; N1.tinHieu.visible = false; bangRon.visible = true; nTT.nv._che = true; const k = nay(u), zk = 6.4 - u * 9;
      datXe(XE.tai, -2.4, -22 + k * 9.5, 0, k * 9.5, true); datXe(XE.bus, -20 + k * 9, 2.4, Math.PI / 2, k * 9, true); datXe(XE.taxi, 17 - k * 8, -2.4, -Math.PI / 2, k * 8, true); datXe(XE.con1, 2.4, 22 - k * 9, Math.PI, k * 9, true);
      const [p, l] = quaDiem([[0, [1.4, 1.6, 9.4], [0.2, 1.6, 6.4]], [0.35, [1.8, 1.7, 7.6], [0.2, 1.55, 3.4]], [1, [6.5, 6.5, 10.5], [0, 1.0, -1.5]]], u); datCam(p, l, 54, 0.04);
      veNV(nKS, f, 0.2, zk, 'binhthuong', { nham: true, di: -di(t, 0.9), vung: true }); ngoiXe(nTai, f, XE.tai, 'ngacnhien', 1.2); ngoiXe(nBus, f, XE.bus, 'lolang', 1.0); ngoiXe(nTaxi, f, XE.taxi, 'vui', 0.1);
      veNV(nTT, f, 7.6, 7.8, 'lolang'); veNV(nDan[0], f, -7.6, 7.6, 'ngacnhien'); veNV(nDan[2], f, -8.8, 8.4, 'lolang'); } },
  // 6. Ngã tư kia: tài xế mải đọc biển số 37, không thấy đèn đỏ
  { ngoai: 1, ve(u, t, f) { datTD('chieu', V(NT2, 0, 0)); muiTen.forEach((m, i) => m.material.opacity = Math.floor(t * 3 + i) % 2 ? 1 : 0.25); N2.den.forEach(d => batDen(d, 0)); const z = 19 - u * 13;
      datXe(XE.doc, NT2 + 2.4, z, Math.PI, u * 13); datXe(XE.tai2, NT2 - 24 + u * 19, 2.4, Math.PI / 2, u * 19);
      const [p, l] = quaDiem([[0, [NT2 + 1.0, 1.5, z - 4.6], [NT2 + 2.7, 1.42, z]], [1, [NT2 + 0.2, 1.9, z - 6.2], [NT2 + 2.4, 1.4, z]]], u); datCam(p, l, 54, -0.06);
      ngoiXe(nDoc, f, XE.doc, 'ngacnhien', 0.1, { co: 0.8 }); ngoiXe(nTai, f, XE.tai2, 'lolang', 1.2); lamNet(NT2 + 2.6, 1.5, z, 0.4); } },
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
