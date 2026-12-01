// Video 01 — Armor where the bullets aren't. 9:16, 30 fps.
// Một thế giới 3D (nhà chứa, sân đỗ, đường băng, phòng họp, bầu trời, nền tối minh hoạ),
// nhân vật 2D là tấm phẳng quay mặt về camera, 12 cảnh theo bảng trong file kịch bản.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { themChiTiet } from './chitiet.js';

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
  nhaDem: ['#070c2c', '#16225e', '#27367f', '#0e1640', '#8fa8ff', 1.5, [-0.2, 0.38, 1], '#6a7cf0', '#2a3470', 1.5, '#b0baf8', 1.08],
  phong:  ['#3f8fe0', '#9fd0f5', '#e6f3fb', '#cfe6f6', '#ffd690', 4.2, [1, 0.5, 0.12], '#d8c0d8', '#4a3440', 0.42, '#ffe4c8', 1.08],
  toi:    ['#070a1c', '#0d1330', '#151c44', '#0d1330', '#ffffff', 1.6, [0.3, 1, 0.6], '#8f9bd8', '#20264a', 0.8, '#ffffff', 1.0],
};
let mauNV = new THREE.Color('#fff'), phoiSang = 1; const huongNangHT = new THREE.Vector3(0, 1, 0); let matTroi = null;
function datTD(ten, tam) { const p = TD[ten]; troi.material.uniforms.tren.value.set(p[0]); troi.material.uniforms.giua.value.set(p[1]); troi.material.uniforms.duoi.value.set(p[2]);
  sc.fog.color.set(p[3]); nang.color.set(p[4]); nang.intensity = p[5]; hemi.color.set(p[7]); hemi.groundColor.set(p[8]); hemi.intensity = p[9]; mauNV.set(p[10]); phoiSang = p[11];
  const d = V(...p[6]).normalize().multiplyScalar(70); huongNangHT.copy(d).normalize(); if (matTroi) matTroi.material.color.set(p[4]); nang.position.copy(tam).add(d); nang.target.position.copy(tam); const s = nang.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.near = 1; s.far = 200; s.updateProjectionMatrix(); }

// ───────── vật liệu dùng chung ─────────
const tCo = tex(512, 512, van('#7cc644', ['#9ae052', '#5aa832', '#b6ea66', '#68b03a', '#8ad64c'], 900, 9, 0), [60, 60]);
const tBeTong = tex(512, 512, (c, w, h) => { van('#b9b4aa', ['#cfcabf', '#a39e94', '#8e8a82', '#d8d3c8'], 260, 26, 0)(c, w, h); c.strokeStyle = 'rgba(60,55,50,.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.beginPath(); let x = rnd() * w, y = rnd() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - .5) * 60; y += (rnd() - .5) * 60; c.lineTo(x, y); } c.lineWidth = 1; c.stroke(); } }, [12, 12]);
const tNhua = tex(256, 256, van('#4a4850', ['#5a5862', '#3c3a42', '#66646e'], 220, 10, 0), [6, 40]);
const tTon = tex(256, 256, (c, w, h) => { for (let i = 0; i < 16; i++) { const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, '#7f8d90'); g.addColorStop(.5, '#b9c6c8'); g.addColorStop(1, '#6f7c80'); c.fillStyle = g; c.fillRect(i * 16, 0, 16, h); } c.globalAlpha = .25; for (let i = 0; i < 60; i++) { c.fillStyle = ['#8a5a3c', '#55504a', '#d8e2e2'][i % 3]; c.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 10, 30 + rnd() * 90); } }, [10, 3]);
const tVo = tex(512, 512, (c, w, h) => { van('#75854a', ['#84955a', '#66753f', '#8e9d62', '#5c6a38'], 200, 28, 2)(c, w, h); c.strokeStyle = 'rgba(30,35,15,.45)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); } c.fillStyle = 'rgba(25,30,12,.5)'; for (let i = 0; i <= 4; i++) for (let k = 8; k < 512; k += 16) { c.fillRect(i * 128 + 5, k, 3, 3); c.fillRect(k, i * 128 + 5, 3, 3); } }, [3, 1]);
const tGo = tex(256, 256, (c, w, h) => { for (let i = 0; i < 4; i++) { c.fillStyle = ['#b9824e', '#a8713f', '#c48f58', '#9c6836'][i]; c.fillRect(0, i * 64, w, 64); c.fillStyle = 'rgba(40,20,5,.3)'; c.fillRect(0, i * 64, w, 3); c.fillRect((i * 97) % w, i * 64, 3, 64); } c.globalAlpha = .18; c.strokeStyle = '#5a3516'; for (let i = 0; i < 70; i++) { const y = rnd() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + rnd() * 8 - 4, 170, y + rnd() * 8 - 4, w, y); c.stroke(); } }, [4, 3]);
const mVo = M('#ffffff', { map: tVo, roughness: .6, metalness: .15 }), mVoToi = M('#4d5a2e', { roughness: .6 }), mThep = M('#9aa3ab', { roughness: .5, metalness: .2 }), mThepMoi = M('#d3dae0', { roughness: .45, metalness: .2 });
const mDen = M('#1b1a20', { roughness: .7 }), mKinh = M('#9fd6ee', { roughness: .1, metalness: .3, transparent: true, opacity: .75 }), mGo = M('#fff', { map: tGo }), mDo = M('#c93a2e'), mVang = M('#f2c230');

// ───────── máy bay ném bom (dựng từ khối cơ bản) ─────────
function taoMayBay(o = {}) { const g = new THREE.Group(), q = { g, canh: [], lo: [], vong: [], giapCanh: [], giapDC: [], khoi: [] };
  const than = them(new THREE.CapsuleGeometry(0.9, 7.6, 8, 20), mVo, 0, 0, 0, g); than.rotation.x = Math.PI / 2;
  const mui = them(new THREE.SphereGeometry(0.86, 20, 14), mKinh, 0, 0.02, 4.25, g); mui.scale.set(1, 1, 1.1);
  hop(0.9, 0.5, 1.5, mKinh, 0, 0.75, 2.6, g);                                              // buồng lái
  hop(14, 0.24, 2.5, mVo, 0, -0.1, 0.9, g); hop(5.2, 0.16, 1.4, mVo, 0, 0.25, -4.5, g);    // cánh, đuôi ngang
  hop(0.16, 2.1, 1.7, mVo, 0, 1.1, -4.6, g);                                               // đuôi đứng
  tru(0.92, 0.92, 0.5, mVang, 0, 0, 3.3, g).rotation.x = Math.PI / 2;                      // vạch sơn mũi
  [-5, -2.6, 2.6, 5].forEach(x => { const n = tru(0.48, 0.4, 2.3, mVo, x, -0.1, 1.9, g); n.rotation.x = Math.PI / 2; tru(0.5, 0.5, 0.3, mVoToi, x, -0.1, 3.0, g).rotation.x = Math.PI / 2;
    tru(0.13, 0.05, 0.4, mDen, x, -0.1, 3.3, g).rotation.x = Math.PI / 2;
    const c = them(new THREE.CircleGeometry(1.15, 24), new THREE.MeshBasicMaterial({ color: '#222', transparent: true, opacity: .22, side: THREE.DoubleSide }), x, -0.1, 3.42, g); c.castShadow = false;
    const la = hop(2.3, 0.16, 0.04, mDen, x, -0.1, 3.44, g); q.canh.push(la); la.userData.dia = c;
    const gi = hop(1.15, 0.1, 2.2, mThepMoi, x, 0.46, 1.9, g); gi.visible = false; q.giapDC.push(gi); });
  [-2.6, 2.6].forEach(x => { tru(0.07, 0.07, 1.5, mThep, x, -1.0, 1.4, g); tru(0.5, 0.5, 0.3, mDen, x, -1.75, 1.4, g).rotation.z = Math.PI / 2; });
  tru(0.2, 0.2, 0.14, mDen, 0, -1.3, -4.2, g).rotation.z = Math.PI / 2; tru(0.04, 0.04, 0.7, mThep, 0, -0.95, -4.2, g);
  if (o.lo) { const mLo = new THREE.MeshBasicMaterial({ color: '#15130f' }), mVong = new THREE.MeshBasicMaterial({ color: '#fdfdf5', side: THREE.DoubleSide });
    const dat = (x, y, z, rx, ry) => { const rr = 0.07 + rnd() * 0.07; [1, -1].forEach(k => { const l = new THREE.Mesh(new THREE.CircleGeometry(rr, 10), mLo); l.position.set(x + (ry ? k * 0.085 : 0), y + (rx ? k * 0.125 : 0), z); if (rx) l.rotation.x = -k * Math.PI / 2; if (ry) l.rotation.y = k * Math.PI / 2; g.add(l);
      const v = new THREE.Mesh(new THREE.RingGeometry(rr + 0.07, rr + 0.11, 20), mVong); v.position.copy(l.position).addScaledVector(rx ? V(0, k, 0) : V(k, 0, 0), 0.004); v.rotation.copy(l.rotation); v.visible = false; g.add(v); q.vong.push(v); }); };
    for (let i = 0; i < 46; i++) { let x = (rnd() * 2 - 1) * 6.7; if ([-5, -2.6, 2.6, 5].some(e => Math.abs(x - e) < 0.62)) { i--; continue; } if (Math.abs(x) < 1) { i--; continue; } dat(x, -0.1, 0.9 + (rnd() - .5) * 2.1, true); }
    for (let i = 0; i < 14; i++) dat((rnd() * 2 - 1) * 2.4, 0.25, -4.5 + (rnd() - .5) * 1.1, true);
    for (let i = 0; i < 12; i++) dat(0, 0.4 + rnd() * 1.6, -4.6 + (rnd() - .5) * 1.4, false, true); }
  [[-5.3, 2.6], [-3.6, 1.4], [3.6, 1.4], [5.3, 2.6]].forEach(([x, w]) => { const p = hop(w, 0.09, 2.3, mThepMoi, x, 0.08, 0.9, g); p.visible = false; q.giapCanh.push(p); });
  [[0, 0.36, -4.5, 4.6, 0.09, 1.2], [0.14, 1.2, -4.6, 0.09, 1.7, 1.4]].forEach(a => { const p = hop(a[3], a[4], a[5], mThepMoi, a[0], a[1], a[2], g); p.visible = false; q.giapCanh.push(p); });
  if (o.kin) { q.giapCanh.forEach(p => p.visible = true); q.giapDC.forEach(p => p.visible = true); for (let i = 0; i < 5; i++) { const p = tru(0.97, 0.97, 1.3, mThepMoi, 0, 0, -3 + i * 1.5, g); p.rotation.x = Math.PI / 2; } }
  g.traverse(m => { if (m.isMesh && m.material.isMeshBasicMaterial) m.castShadow = false; });
  sc.add(g); return q; }
const quayCanh = (q, f, nhanh = 1) => q.canh.forEach((la, i) => { la.rotation.z = f * 1.9 * nhanh + i; });

// ───────── sân bay: cỏ, sân đỗ, đường băng, nhà chứa ─────────
const dat = them(new THREE.PlaneGeometry(900, 900), M('#fff', { map: tCo }), 0, 0, 0); dat.rotation.x = -Math.PI / 2; dat.castShadow = false;
const san = them(new THREE.PlaneGeometry(40, 56), M('#fff', { map: tBeTong }), 0, 0.02, 36); san.rotation.x = -Math.PI / 2; san.castShadow = false;
const sanTrong = them(new THREE.PlaneGeometry(18, 24), M('#d8d2c6', { map: tBeTong }), 0, 0.03, -1); sanTrong.rotation.x = -Math.PI / 2; sanTrong.castShadow = false;
const db = them(new THREE.PlaneGeometry(14, 260), M('#fff', { map: tNhua }), 40, 0.02, 60); db.rotation.x = -Math.PI / 2; db.castShadow = false;
for (let z = -60; z < 185; z += 12) { const v = them(new THREE.PlaneGeometry(0.5, 6), new THREE.MeshBasicMaterial({ color: '#f2efe6' }), 40, 0.04, z); v.rotation.x = -Math.PI / 2; v.castShadow = false; }
const O_DO = [[-7.2, 20], [7.2, 20], [-7.2, 34], [7.2, 34], [-7.2, 48], [7.2, 48]];
const tSo = n => tex(128, 128, (c) => { c.fillStyle = '#f2c230'; c.font = '900 100px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 70); });
O_DO.forEach(([x, z], i) => { const mv = new THREE.MeshBasicMaterial({ color: '#f2c230' }); [[0, -5.6, 12.4, .28], [0, 5.6, 12.4, .28], [-6.2, 0, .28, 11.5], [6.2, 0, .28, 11.5]].forEach(a => { const v = them(new THREE.PlaneGeometry(a[2], a[3]), mv, x + a[0], 0.045, z + a[1]); v.rotation.x = -Math.PI / 2; v.castShadow = false; });
  const s = them(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: tSo(i + 1), transparent: true }), x - 4.6, 0.05, z + 4); s.rotation.x = -Math.PI / 2; s.rotation.z = Math.PI; s.castShadow = false; });
// nhà chứa vòm tôn, mở về phía +z
const vom = them(new THREE.CylinderGeometry(9.5, 9.5, 24, 40, 1, true, -Math.PI / 2, Math.PI), M('#fff', { map: tTon, side: THREE.DoubleSide, roughness: .6, metalness: .3 }), 0, 0, -1); vom.rotation.set(-Math.PI / 2, 0, 0);
const hoi = them(new THREE.CircleGeometry(9.5, 40, 0, Math.PI), M('#8f9da0', { side: THREE.DoubleSide }), 0, 0, -13);
for (let i = 0; i < 5; i++) { const a = them(new THREE.TorusGeometry(9.35, 0.14, 6, 40, Math.PI), M('#5a4a3c', { metalness: .4 }), 0, 0, -12 + i * 5.6); }
const DEN_NC = []; [[-4, -6], [4, -6], [-4, 2], [4, 2], [0, 8]].forEach(([x, z]) => { tru(0.02, 0.02, 2.4, mDen, x, 7.6, z); const ch = them(new THREE.ConeGeometry(0.55, 0.4, 16, 1, true), M('#3a4a3c', { side: THREE.DoubleSide }), x, 6.4, z);
  const b = them(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), x, 6.28, z); b.castShadow = false;
  const non = them(new THREE.ConeGeometry(3.4, 6.3, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), x, 3.15, z); non.castShadow = false; non.receiveShadow = false;
  const l = new THREE.SpotLight('#ffcf8a', 0, 26, 0.66, 0.75, 1.5); l.position.set(x, 6.2, z); l.target.position.set(x, 0, z); sc.add(l); sc.add(l.target); DEN_NC.push({ l, non, b }); });
// đồ đạc trong nhà chứa
[[-7.2, -4, '#c93a2e'], [-7.4, -1.6, '#2f6fb0'], [7.3, -6, '#c93a2e']].forEach(([x, z, m]) => { hop(1.3, 1.1, 0.7, M(m), x, 0.55, z); hop(1.36, 0.08, 0.76, mThep, x, 1.14, z); for (let i = 0; i < 3; i++) hop(0.9, 0.04, 0.02, mThep, x, 0.3 + i * 0.3, z + 0.36); });
[[7.6, 1.5], [7.9, 2.6], [7.3, 3.4], [-8, 4.5]].forEach(([x, z], i) => { tru(0.38, 0.38, 1.1, M(['#2f6fb0', '#c93a2e', '#59682f', '#f2c230'][i]), x, 0.55, z); tru(0.4, 0.4, 0.05, mDen, x, 0.3, z); tru(0.4, 0.4, 0.05, mDen, x, 0.8, z); });
[[6.6, -9.5], [5.3, -9.8], [6, -9.6, 1]].forEach(([x, z, y]) => hop(1.2, 1, 1.2, mGo, x, 0.5 + (y || 0), z));
const thang = new THREE.Group(); [-0.35, 0.35].forEach(x => { hop(0.07, 3.4, 0.07, mGo, x, 1.7, 0, thang); }); for (let i = 0; i < 8; i++) hop(0.7, 0.05, 0.07, mGo, 0, 0.35 + i * 0.4, 0, thang); thang.position.set(-4.3, 0, 2.3); thang.rotation.x = -0.22; sc.add(thang);
// đài kiểm soát, ống gió, cây, đồi xa, mây
hop(5, 9, 5, M('#d9cdb8'), -26, 4.5, 30); hop(6.4, 2.6, 6.4, mKinh, -26, 10.3, 30); hop(7, 0.4, 7, M('#b3261e'), -26, 11.8, 30); tru(0.05, 0.05, 3, mDen, -26, 13.5, 30);
tru(0.06, 0.06, 6, mThep, 24, 3, 14); const ongGio = them(new THREE.ConeGeometry(0.5, 2.2, 12, 1, true), M('#ff7a2e', { side: THREE.DoubleSide }), 25.1, 5.8, 14); ongGio.rotation.z = Math.PI / 2;
{ const n = 90, tg = new THREE.ConeGeometry(2.4, 6, 7), tm = M('#3f8a3a', { flatShading: true }), im = new THREE.InstancedMesh(tg, tm, n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, rr = 95 + rnd() * 120; d.position.set(Math.cos(a) * rr, 3 + rnd() * 1.5, 40 + Math.sin(a) * rr); const s = 0.8 + rnd() * 1.3; d.scale.set(s, s * (0.9 + rnd() * .6), s); d.rotation.y = rnd() * 6; d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, new THREE.Color().setHSL(0.28 + rnd() * 0.08, 0.5, 0.3 + rnd() * 0.12)); } im.castShadow = true; sc.add(im); }
{ const n = 2600, bg = new THREE.SphereGeometry(0.2, 6, 4), im = new THREE.InstancedMesh(bg, M('#8fd24a', { flatShading: true }), n), d = new THREE.Object3D(); for (let i = 0; i < n; i++) { const benDB = rnd() < 0.6; const x = benDB ? 58 + rnd() * 10 : (rnd() < .5 ? -21 - rnd() * 6 : 21 + rnd() * 6), z = benDB ? -20 + rnd() * 130 : 8 + rnd() * 56; d.position.set(x, 0.1, z); d.rotation.set(0, rnd() * 6, 0); const s = 0.7 + rnd() * 0.9; d.scale.set(s, s * 0.75, s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, new THREE.Color().setHSL(0.25 + rnd() * 0.08, 0.6, 0.38 + rnd() * 0.18)); } im.castShadow = false; im.userData.khongNet = true; sc.add(im); }
const tDoi = tex(1024, 256, (c, w, h) => { [['#8fb6c9', 150, 70], ['#6f9fa8', 185, 50], ['#5c9070', 215, 34]].forEach(([m, y0, a], k) => { c.fillStyle = m; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 - Math.abs(Math.sin(x * 0.012 + k * 2) * a) - Math.sin(x * 0.05 + k) * 6); c.lineTo(w, h); c.fill(); }); });
[0, 1, 2, 3].forEach(i => { const p = them(new THREE.PlaneGeometry(620, 90), new THREE.MeshBasicMaterial({ map: tDoi, transparent: true, fog: true }), Math.sin(i * Math.PI / 2) * 300, 38, 40 - Math.cos(i * Math.PI / 2) * 300); p.rotation.y = -i * Math.PI / 2; p.castShadow = false; p.userData.khongNet = true; });
const tMay = tex(256, 128, (c) => { c.fillStyle = '#fff'; [[70, 80, 44], [120, 62, 52], [170, 80, 42], [100, 92, 40], [150, 94, 38]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill(); }); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 30, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,140,190,.45)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); });
const MAY = []; for (let i = 0; i < 46; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tMay, transparent: true, opacity: .92, fog: false })); const xa = i < 30; m.position.set(xa ? (rnd() - .5) * 700 : -200 + (rnd() - .5) * 220, xa ? 70 + rnd() * 90 : 30 + rnd() * 70, xa ? 40 + (rnd() - .5) * 700 : (rnd() - .5) * 260 - 40); const s = 30 + rnd() * 50; m.scale.set(s, s / 2, 1); sc.add(m); MAY.push(m); }

const bo = { THREE, sc, M, hop, tru, them, tex, van, rnd, mGo, mThep, mDen, mDo, mVang, mKinh, tGo, PX: 520 }; themChiTiet(bo);


// ───────── cho cảnh sống động: mặt trời có quầng, quầng đèn ấm, đồi tròn nhiều lớp, chim, khói bếp ─────────
const tQuang = tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const quang = (mau, co, mo) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tQuang, color: mau, transparent: true, opacity: mo, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(co); sc.add(sp); return sp; };
const matTroiLoi = quang('#ffffff', 90, 1); matTroi = quang('#fff2c0', 330, 0.95); matTroi.material.depthTest = matTroiLoi.material.depthTest = false; matTroi.renderOrder = matTroiLoi.renderOrder = -1;
const QUANG_NC = DEN_NC.map(d => { const q = quang('#ffd27a', 2.8, 0.7); q.position.copy(d.b.position); return q; });
const quangPhong = quang('#ffd9a0', 4.2, 0.7); quangPhong.position.set(520, 3.45, -0.4);
{ const mauDoi = ['#7fc04a', '#6bb04a', '#8fd05a', '#5ca050', '#9ad862']; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rnd() * 0.2, rr = 150 + rnd() * 110, co = 34 + rnd() * 46; const d = them(new THREE.SphereGeometry(1, 20, 12), M(mauDoi[i % 5], { roughness: 1 }), Math.cos(a) * rr, -co * 0.28, 40 + Math.sin(a) * rr); d.scale.set(co * 1.5, co * 0.62, co * 1.3); d.castShadow = false; }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + rnd() * 0.3, rr = 330 + rnd() * 60, h = 70 + rnd() * 80; const n = them(new THREE.ConeGeometry(60 + rnd() * 40, h, 7), M(['#8fa9d6', '#9db6de', '#7f9acb'][i % 3], { roughness: 1, flatShading: true }), Math.cos(a) * rr, h / 2 - 6, 40 + Math.sin(a) * rr); n.castShadow = false; const tuyet = them(new THREE.ConeGeometry(22, h * 0.3, 7), M('#f4f8ff', { flatShading: true }), n.position.x, h - h * 0.15 - 6, n.position.z); tuyet.castShadow = false; } }
const tChim = tex(64, 32, (c) => { c.strokeStyle = '#2a2238'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(4, 20); c.quadraticCurveTo(18, 2, 32, 18); c.quadraticCurveTo(46, 2, 60, 20); c.stroke(); });
const CHIM = []; for (let i = 0; i < 12; i++) { const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: tChim, transparent: true, fog: false })); b.userData = { r: 22 + rnd() * 40, cao: 16 + rnd() * 22, pha: rnd() * 6.28, tam: [(rnd() - .5) * 40, 30 + (rnd() - .5) * 50], nhanh: 0.25 + rnd() * 0.3 }; sc.add(b); CHIM.push(b); }
const ONG_KHOI = [[-33, 46], [-33, 58], [-33, 70], [-46, 52], [-46, 64]];
function songDong(t, ngoai, huongNang) { matTroi.visible = matTroiLoi.visible = ngoai; if (ngoai) { matTroi.position.copy(cam.position).addScaledVector(huongNang, 640); matTroiLoi.position.copy(matTroi.position); }
  CHIM.forEach((b, i) => { b.visible = ngoai; const u = b.userData, a = t * u.nhanh + u.pha; b.position.set(u.tam[0] + Math.cos(a) * u.r, u.cao + Math.sin(t * 2 + i) * 0.6, u.tam[1] + Math.sin(a) * u.r); const vo = 0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i)); b.scale.set(2.2, 1.1 * vo, 1); });
  ongGio.rotation.y = Math.sin(t * 1.4) * 0.35; ongGio.rotation.x = Math.sin(t * 3.1) * 0.12;
  if (ngoai) ONG_KHOI.forEach(([x, z], i) => { for (let k = 0; k < 5; k++) { const u = (t * 0.35 + k / 5 + i * 0.13) % 1; phunKhoi(V(x + 1.5 + u * 3, 6.4 + u * 7, z + Math.sin(u * 5 + i) * 0.8), 1.2 + u * 3.2, '#f4f1ea', 0.5 * (1 - u)); } }); }

// ───────── các máy bay trong phim ─────────
const mbA = taoMayBay({ lo: true }); mbA.g.position.set(0, 2.25, 0);                                   // chiếc trong nhà chứa
const mbDo = [0, 3, 4].map(i => { const q = taoMayBay(); q.g.scale.setScalar(0.85); q.g.position.set(O_DO[i][0], 1.92, O_DO[i][1]); q.g.rotation.y = Math.PI; return q; }); // đã về
const mbVe = [1, 2, 5].map(i => { const q = taoMayBay(); q.g.scale.setScalar(0.85); q.g.rotation.y = Math.PI; q.o = O_DO[i]; return q; });                              // về ở cảnh cuối
const mbNang = taoMayBay({ kin: true });                                                                // chiếc bọc kín thép
const DOI = [[0, 0, 0], [-9, 1.5, -8], [9, 1.5, -8], [-18, 3, -16], [18, 3, -16], [0, 3.5, -18]].map(p => { const q = taoMayBay(); q.goc = p; return q; }); // đội hình trên trời
const mbMau = taoMayBay(); const mbL = taoMayBay(), mbR = taoMayBay();                                  // nền tối minh hoạ
// tấm thép treo xích hạ xuống động cơ
const tam1 = new THREE.Group(); hop(1.25, 0.12, 2.3, mThepMoi, 0, 0, 0, tam1); [[-.5, -1], [.5, -1], [-.5, 1], [.5, 1]].forEach(([x, z]) => tru(0.05, 0.05, 0.04, mDen, x, 0.07, z, tam1)); tru(0.025, 0.025, 6, mDen, 0, 3.05, 0, tam1); sc.add(tam1);
// tia lửa đinh tán
const tiaG = new THREE.BufferGeometry(); tiaG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 3), 3)); const tia = new THREE.Points(tiaG, new THREE.PointsMaterial({ color: '#ffd27a', size: 0.09, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sc.add(tia);
// khói / lửa dạng sprite
const tKhoi = tex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const KHOI = []; for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tKhoi, transparent: true, depthWrite: false, fog: false })); s.visible = false; sc.add(s); KHOI.push(s); }
let _k = 0; const phunKhoi = (p, co, mau, mo) => { const s = KHOI[_k++ % KHOI.length]; s.visible = true; s.position.copy(p); s.scale.setScalar(co); s.material.color.set(mau); s.material.opacity = mo; };

// ───────── phòng họp (đặt ở x = 120) ─────────
const PX = 520; { const mTuong = M('#cdb89a', { map: tex(256, 256, van('#cdb89a', ['#d9c6aa', '#bfa888', '#e0cfb6'], 120, 30, 2)) });
  const s = them(new THREE.PlaneGeometry(12, 10), M('#fff', { map: tGo }), PX, 0.01, 0); s.rotation.x = -Math.PI / 2; s.castShadow = false;
  hop(12, 5, 0.2, mTuong, PX, 2.5, -4.6); hop(0.2, 5, 10, mTuong, PX - 6, 2.5, 0); hop(0.2, 1.1, 10, mTuong, PX + 6, 0.55, 0); hop(0.2, 1.3, 10, mTuong, PX + 6, 4.35, 0); hop(0.2, 2.6, 3, mTuong, PX + 6, 2.4, -3.5); hop(0.2, 2.6, 3.4, mTuong, PX + 6, 2.4, 3.3);
  hop(12, 0.2, 10, M('#bfae94'), PX, 5.1, 0).castShadow = false; hop(12, 0.9, 0.12, M('#6e4d2e'), PX, 0.45, -4.48); hop(0.08, 2.6, 0.08, mGo, PX + 5.95, 2.4, -0.1);
  hop(3.6, 0.12, 2.0, mGo, PX, 0.95, -0.4); [[-1.6, -.8], [1.6, -.8], [-1.6, .8], [1.6, .8]].forEach(([x, z]) => hop(0.14, 0.9, 0.14, mGo, PX + x, 0.45, -0.4 + z));
  hop(2.0, 0.8, 0.9, M('#5a6a5c'), PX + 4.2, 0.4, -3.7); hop(0.5, 0.26, 0.4, mDen, PX + 4.2, 0.95, -3.7); hop(0.44, 0.3, 0.02, M('#f4efe6'), PX + 4.2, 1.2, -3.78);
  [[-5.3, -3.9], [-5.3, -2.9]].forEach(([x, z]) => { hop(0.9, 1.9, 0.8, M('#6f7d6a'), PX + x, 0.95, z); for (let i = 0; i < 3; i++) hop(0.04, 0.1, 0.4, mThep, PX + x + 0.46, 0.4 + i * 0.6, z); });
  tru(0.02, 0.02, 1.4, mDen, PX, 4.4, -0.4); them(new THREE.ConeGeometry(0.7, 0.4, 16, 1, true), M('#3a5a3c', { side: THREE.DoubleSide }), PX, 3.6, -0.4);
  const tia = them(new THREE.BoxGeometry(5.5, 2.3, 3.2), new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending }), PX + 3.4, 1.7, -0.3); tia.rotation.z = 0.42; tia.castShadow = false; tia.receiveShadow = false; }
const denPhong = new THREE.SpotLight('#ffcf8a', 0, 16, 0.8, 0.8, 1.5); denPhong.position.set(PX, 3.4, -0.4); denPhong.target.position.set(PX, 0, -0.4); sc.add(denPhong); sc.add(denPhong.target);
// sơ đồ lỗ đạn trên bàn
const veMB2D = (c, cx, cy, s, mau) => { c.fillStyle = mau; c.beginPath(); c.ellipse(cx, cy, 16 * s, 92 * s, 0, 0, 7); c.fill(); c.fillRect(cx - 130 * s, cy - 30 * s, 260 * s, 44 * s); c.fillRect(cx - 48 * s, cy + 66 * s, 96 * s, 22 * s); [-92, -48, 48, 92].forEach(x => { c.beginPath(); c.ellipse(cx + x * s, cy - 38 * s, 9 * s, 24 * s, 0, 0, 7); c.fill(); }); };
const tSoDo = tex(1024, 640, (c, w, h) => { c.fillStyle = '#f1e7cf'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,100,60,.25)'; for (let x = 0; x < w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.save(); c.translate(w / 2, h / 2 + 10); c.rotate(Math.PI / 2); veMB2D(c, 0, 0, 2.6, '#c9d2c0'); c.strokeStyle = '#3a4a3c'; c.lineWidth = 5; c.restore();
  c.fillStyle = '#d22b2b'; for (let i = 0; i < 120; i++) { let x, y; const k = rnd(); if (k < 0.7) { y = h / 2 + 10 + (rnd() * 2 - 1) * 330; x = w / 2 + 20 + rnd() * 90; if ([-239, -125, 125, 239].some(e => Math.abs(y - (h / 2 + 10) - e) < 34) || Math.abs(y - h / 2 - 10) < 50) { i--; continue; } } else { x = w / 2 - 240 + rnd() * 70; y = h / 2 + 10 + (rnd() * 2 - 1) * 120; } c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }
  c.fillStyle = '#3a2a20'; c.font = '900 34px sans-serif'; c.fillText('BULLET HOLES — RETURNING AIRCRAFT', 40, 56); });
{ const p = them(new THREE.PlaneGeometry(3.0, 1.9), M('#fff', { map: tSoDo }), PX, 1.02, -0.4); p.rotation.x = -Math.PI / 2; p.castShadow = false; }
// bảng phấn đếm máy bay mất, vẽ lại theo thời gian
const cvBang = document.createElement('canvas'); cvBang.width = 1024; cvBang.height = 640; const tBang = new THREE.CanvasTexture(cvBang); tBang.colorSpace = THREE.SRGBColorSpace;
function veBang(soX) { const c = cvBang.getContext('2d'); c.fillStyle = '#7a5a3c'; c.fillRect(0, 0, 1024, 640); c.fillStyle = '#1f3d33'; c.fillRect(22, 22, 980, 596); c.fillStyle = '#eef3ea'; c.font = '900 54px sans-serif'; c.textAlign = 'left'; c.fillText('AIRCRAFT LOST', 60, 96); c.fillRect(60, 112, 440, 5);
  for (let i = 0; i < 28; i++) { const x = 110 + (i % 7) * 134, y = 220 + Math.floor(i / 7) * 108; veMB2D(c, x, y, 0.36, '#dfe8dc'); if (i < soX) { c.strokeStyle = '#ff5a4d'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 40, y - 36); c.lineTo(x + 40, y + 36); c.moveTo(x + 40, y - 36); c.lineTo(x - 40, y + 36); c.stroke(); } } tBang.needsUpdate = true; }
{ const p = them(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshStandardMaterial({ map: tBang, roughness: .9 }), PX - 1.6, 2.55, -4.48); p.castShadow = false; }
{ const tBD = tex(512, 384, (c, w, h) => { van('#d8cfa8', ['#b9c98f', '#9fc0c9', '#e6dcb8'], 60, 50, 1)(c, w, h); c.strokeStyle = '#7a5a3c'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); c.strokeStyle = '#b3261e'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(80, 300); c.bezierCurveTo(200, 80, 320, 320, 440, 90); c.stroke(); }); const p = them(new THREE.PlaneGeometry(2.4, 1.8), M('#fff', { map: tBD }), PX + 2.9, 2.6, -4.48); p.castShadow = false; }

// ───────── nền tối minh hoạ (x = 240) và bầu trời đội hình (x = -200) ─────────
const TX = 240, TY = 260; const cham = []; { const mD = new THREE.MeshBasicMaterial({ color: '#ff3b30' }); const vung = [[-7, 7, -0.1, 0, -0.3, 2.1, 30], [-0.9, 0.9, -0.4, 0.5, -3.6, 4.2, 22], [-2.6, 2.6, 0.2, 0.3, -5.1, -3.9, 9], [-0.1, 0.1, 0.3, 2.1, -5.3, -3.9, 7], [-5.2, 5.2, -0.3, 0.3, 1.2, 3.1, 12]];
  vung.forEach(v => { for (let i = 0; i < v[6]; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mD); d.position.set(v[0] + rnd() * (v[1] - v[0]), v[2] + rnd() * (v[3] - v[2]) + 0.16, v[4] + rnd() * (v[5] - v[4])); d.visible = false; mbMau.g.add(d); cham.push(d); } }); cham.sort(() => rnd() - .5); }
const nhan = (chu, mau) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(512, 160, (c) => { let co = 96; c.font = `900 ${co}px Poppins, sans-serif`; const rong = c.measureText(chu).width; if (rong > 460) { co = Math.floor(co * 460 / rong); c.font = `900 ${co}px Poppins, sans-serif`; } // co chữ cho vừa khung, không bị cắt hai đầu
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = '#0b0f24'; c.lineJoin = 'round'; c.strokeText(chu, 256, 84); c.fillStyle = mau; c.fillText(chu, 256, 84); }), transparent: true, fog: false, depthTest: false })); s.scale.set(6.4, 2, 1); s.visible = false; sc.add(s); return s; };
let nhanL, nhanR;

// ───────── nhân vật ─────────
const DS_NV = [];
function taoNV(nv, co = 1) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 960; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = new THREE.PlaneGeometry(1.6, 2.4); g.translate(0, 1.2 - 0.1, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, fog: false })); m.visible = false; sc.add(m);
  m.layers.enable(1); const o = { goc: nv, nv: Object.assign({}, nv), cv, ctx: cv.getContext('2d'), t, m, co, pha: DS_NV.length * 1.37, matN: new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, color: 0x000000, fog: false }) }; DS_NV.push(o); return o; }
const KH = [0.15, 0.8, 0.35, 1, 0.1, 0.6, 0.9, 0.25, 0.7, 0, 0.5, 0.95];
function veNV(o, f, x, z, bc, opt = {}) { const t = f / FPS; o.m.visible = true; o.m.position.set(x, opt.y || 0, z);
  o.nv._nham = Math.floor((f + o.pha * 31) % 82) < 3; o.nv._noi = opt.noi ? KH[Math.floor(f / 3) % KH.length] : 0; o.nv._mat = opt.mat || null; o.nv._khoi = opt.khoi ? (t * 1.3) % 1 : 0;
  if (opt.gio !== undefined) { const g = opt.gio; o.nv.tay = [{ k: [-0.8 - 0.1 * g, 1.1 - 0.15 * g], b: [-0.62 - 0.36 * g, 1.3 - 0.82 * g] }, o.goc.tay[1]]; o.nv._tayB = o.nv.tay[0].b; } else { o.nv.tay = o.goc.tay; o.nv._tayB = null; } // giơ que chỉ
  o.ctx.clearRect(0, 0, 640, 960); veNguoi(o.ctx, o.nv, 320, 910, 200, bc); o.t.needsUpdate = true;
  const s = o.co * (opt.co || 1), tho = 1 + Math.sin(t * 2.6 + o.pha) * 0.008 + (opt.nhun ? Math.abs(Math.sin(t * 11)) * 0.03 : 0); o.m.scale.set(s, s * tho, s);
  o.m.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), 0); o.m.rotateZ(Math.sin(t * 1.7 + o.pha) * 0.012 + (opt.noi ? Math.sin(t * 9) * 0.014 : 0) + (opt.rung ? Math.sin(t * 40) * 0.012 : 0));
  o.m.material.color.copy(mauNV); }
const nPhi1 = taoNV(PHI1), nPhi2 = taoNV(PHI2), nPhu = taoNV(THO4);
const nToan = taoNV(TOAN, 0.9), nTuong = taoNV(TUONG, 1.22), nTho1 = taoNV(THO1), nTho2 = taoNV(THO2), nTho3 = taoNV(THO3), nThuKy = taoNV(THU_KY), nSiQuan = taoNV(SI_QUAN);

// ───────── lời và phụ đề (mốc thời gian ước lượng, sẽ thay bằng mốc thật khi có giọng) ─────────
const LOI = [
  [0.0, 4.6, 'He told them to put armor on the only part of the plane that never gets shot.'],
  [4.6, 10.0, "You see, there's a war on, and half the bombers that take off never come home."],
  [10.0, 15.6, "Armor would save them. But armor is heavy. Cover the whole plane, and it can't leave the ground."],
  [15.6, 25.6, "So every night, the general's men count bullet holes on the planes that land. And the pattern is obvious. The wings are shredded. The tail looks like Swiss cheese. The engines? Barely a scratch."],
  [25.6, 28.6, 'So the general bolts steel onto the wings and the tail.'],
  [28.6, 32.0, "But the losses don't drop. They get worse."],
  [32.0, 40.4, "That's when a quiet little math guy walks in, stares at the chart for ten seconds, and says: you've got it backwards. Armor the engines."],
  [40.4, 44.6, 'The general turns purple. "The engines are the one place nobody\'s hitting!"'],
  [44.6, 52.4, "The math guy doesn't argue. He just points out the hangar door, at the empty spots on the runway, and asks: where are those planes? And the room goes silent."],
  [52.4, 62.6, "You see, the bullets hit everywhere. A plane shot in the wing limps home and gets counted. A plane shot in the engine never comes home at all. They weren't looking at where planes get hit. They were looking at where planes get hit and survive."],
  [62.6, 64.6, 'So the steel goes on the engines.'],
  [64.6, 69.2, 'And one by one, the empty spots on the runway start filling up.'],
];
const MOC = window.MOC || LOI.map(l => l[0]).concat([69.8]);   // 13 mốc: đầu mỗi cảnh + hết phim
const nhomTu = tu => { const nhom = []; let cur = []; tu.forEach((w, k) => { cur.push(k); const chu = cur.map(j => tu[j]).join(' '); if (cur.length >= 2 || chu.length > 9 || /[.,?!:"]$/.test(w)) { nhom.push(cur); cur = []; } }); if (cur.length) nhom.push(cur); return nhom; };
const PD = []; LOI.forEach(([a0, b0, s], i) => { const tu = s.split(' '), nhom = nhomTu(tu), that = window.TU && window.TU[i], chu = n => n.map(j => tu[j]).join(' ').replace(/^"|"$/g, '');
  if (that && that.length === tu.length) nhom.forEach((n, k) => PD.push([that[n[0]][0], k + 1 < nhom.length ? that[nhom[k + 1][0]][0] : that[n[n.length - 1]][1] + 0.18, chu(n)]));
  else { const a = window.MOC ? MOC[i] : a0, b = window.MOC ? MOC[i + 1] : b0, tong = nhom.reduce((m, n) => m + chu(n).length + 2, 0); let t = a; nhom.forEach(n => { const d = (b - a - 0.25) * (chu(n).length + 2) / tong; PD.push([t, t + d, chu(n)]); t += d; }); } });
window.TONG = Math.round(MOC[12] * FPS);

// ───────── camera theo từng cảnh ─────────
const tmpL = new THREE.Vector3(); let netTieu = 10, netMo = 0;
const lamNet = (x, y, z, mo) => { netTieu = cam.position.distanceTo(new THREE.Vector3(x, y, z)); netMo = mo; }; // lấy nét vào một điểm, hậu cảnh mờ
function datCam(p, l, fov = 42, lac = 0) { cam.position.set(p[0], p[1], p[2]); cam.up.set(0, 1, 0); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tmpL.set(l[0], l[1], l[2])); if (lac) cam.rotateZ(lac); }
const tr = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// đi qua nhiều điểm: ds = [[u, p, l], …]
function quaDiem(ds, u, e = tron) { let i = 0; while (i < ds.length - 2 && u > ds[i + 1][0]) i++; const a = ds[i], b = ds[i + 1], k = e(kep(u, a[0], b[0])); return [tr(a[1], b[1], k), tr(a[2], b[2], k)]; }
const anTatCa = () => { DS_NV.forEach(o => o.m.visible = false); KHOI.forEach(s => s.visible = false); _k = 0; tia.visible = false; tam1.visible = false; mbNang.g.visible = false; DOI.forEach(q => q.g.visible = false); mbMau.g.visible = mbL.g.visible = mbR.g.visible = false; mbVe.forEach(q => q.g.visible = false); if (nhanL) nhanL.visible = nhanR.visible = false;
  denNhaChua(0); denPhong.intensity = 0; mbA.vong.forEach(v => v.visible = false); mbA.giapCanh.forEach(p => p.visible = false); mbA.giapDC.forEach(p => p.visible = false); MAY.forEach(m => m.visible = true); };
// cd = cường độ, ds = danh sách đèn bật (bỏ trống là bật hết)
const denNhaChua = (cd, ds) => { DEN_NC.forEach((d, i) => { const bat = cd > 0 && (!ds || ds.includes(i)); d.l.intensity = bat ? cd * 5 : 0; d.non.visible = bat; d.non.material.opacity = 0.022 + cd * 0.001; d.b.material.color.set(bat ? '#fff3c4' : '#4a4658'); QUANG_NC[i].visible = bat; }); };
const TAM_NC = V(0, 0, 10), TAM_PH = V(PX, 0, 0);

const CANH = [
  // 1. Tấm thép hạ xuống động cơ còn nguyên, cạnh cánh lỗ chỗ
  { a: 0, b: 4.6, ve(u, t, f) { datTD('nhaChua', TAM_NC); denNhaChua(4.5); mbA.vong.forEach(v => v.visible = true);
      const [p, l] = quaDiem([[0, [3.9, 1.25, 9.3], [2.3, 1.55, 6.6]], [0.3, [3.6, 1.3, 9.0], [2.2, 1.65, 6.6]], [0.6, [1.4, 1.5, 9.8], [-2.4, 2.9, 2.2]], [0.7, [1.5, 1.5, 10.0], [-2.4, 2.9, 2.2]], [1, [6.6, 1.2, 12.4], [-0.6, 2.9, 1.2]]], u); datCam(p, l, 46, (1 - u) * -0.06);
      tam1.visible = true; tam1.position.set(-2.6, 2.74 + (1 - nay(kep(u, 0.05, 0.62))) * 3.2, 4.15 - 2.25); tam1.rotation.y = Math.sin(t * 2.2) * 0.05 * (1 - u);
      // mở đầu bằng một người đang hành động: anh chàng toán vung que chỉ lên động cơ, thợ máy đứng thang siết ốc
      veNV(nToan, f, 2.4, 6.6, 'binhthuong', { noi: u < 0.6, gio: 0.55 + 0.45 * Math.abs(Math.sin(t * 7)) * (u < 0.62 ? 1 : 0.3), y: u < 0.5 ? Math.abs(Math.sin(t * 7)) * 0.07 : 0 });
      veNV(nTho1, f, -4.4, 3.4, u > 0.62 ? 'vui' : 'binhthuong', { y: 1.25, rung: u > 0.55 && u < 0.8 }); veNV(nTuong, f, 5.6, 4.2, 'tucgian', { co: 0.95, khoi: u > 0.6, rung: u > 0.6 }); veNV(nTho3, f, -6.6, 8.2, 'ngacnhien'); veNV(nPhu, f, 7.2, 8.6, 'ngacnhien'); lamNet(2.4, 1.6, 6.6, 1 - kep(u, 0.3, 0.6)); } },
  // 2. Đội hình bay đi, một nửa rơi rụng
  { ngoai: 1, a: 4.6, b: 10.0, ve(u, t, f) { const c0 = V(-200 + t * 6, 62, 0); datTD('hoangHon', c0);
      DOI.forEach((q, i) => { q.g.visible = true; const roi = [1, 4, 5].indexOf(i), ur = roi < 0 ? 0 : kep(u, 0.22 + roi * 0.2, 0.62 + roi * 0.2); q.g.position.set(c0.x + q.goc[0], c0.y + q.goc[1] + Math.sin(t * 1.3 + i) * 0.5 - ur * ur * 34, c0.z + q.goc[2] + 26 - ur * 14); q.g.rotation.set(-ur * 0.7, Math.PI / 2 - 0.0, Math.sin(t * 0.9 + i) * 0.05 + ur * 0.9); quayCanh(q, f);
        if (roi >= 0 && ur > 0) for (let k = 0; k < 7; k++) phunKhoi(V(q.g.position.x - k * 2.2 - 2, q.g.position.y + k * 1.2 * ur + 0.6, q.g.position.z + q.goc[0] * 0), 3 + k * 1.3, k < 2 ? '#ff9a3c' : '#3a3440', 0.75 - k * 0.09); });
      const [p, l] = quaDiem([[0, [-176, 64, 44], [-196, 63, 22]], [1, [-206, 67, 60], [-170, 58, 20]]], u, vao); datCam([p[0] + t * 6 - 27.6, p[1], p[2]], [l[0] + t * 6 - 27.6, l[1], l[2]], 44, 0.05); } },
  // 3. Bọc kín thép thì không cất cánh nổi
  { ngoai: 1, a: 10.0, b: 15.6, ve(u, t, f) { const z = -10 + nay(u) * 118; datTD('ngay', V(40, 0, z)); mbNang.g.visible = true; mbNang.g.position.set(40, 2.25 + Math.abs(Math.sin(t * 9)) * 0.1 * (1 - u * 0.5), z); mbNang.g.rotation.set(Math.sin(t * 7) * 0.012 - 0.02, 0, Math.sin(t * 5) * 0.02); quayCanh(mbNang, f, 1.4);
      for (let k = 0; k < 6; k++) phunKhoi(V(40 + (k % 2 ? 2.6 : -2.6), 0.5 + k * 0.25, z - 2 - k * 1.7), 1.6 + k * 0.7, '#cfc6b4', 0.4 - k * 0.06);
      const [p, l] = quaDiem([[0, [56, 1.1, z + 22], [40, 2.4, z + 2]], [0.55, [54, 0.8, z + 17], [40, 2.2, z]], [1, [52, 1.4, z + 13], [40, 2.4, z + 1]]], u, vao); datCam(p, l, 50, -0.04); } },
  // 4. Đêm: đếm lỗ đạn — cánh, đuôi, rồi động cơ
  { a: 15.6, b: 25.6, ve(u, t, f) { datTD('nhaDem', TAM_NC); denNhaChua(8, u < 0.5 ? [3, 1, 4] : u < 0.76 ? [1, 0, 2] : [2, 4]); const n = Math.floor(kep(u, 0.02, 0.62) * mbA.vong.length); mbA.vong.forEach((v, i) => v.visible = i < n);
      const [p, l] = quaDiem([[0, [8.3, 2.7, 6.6], [5.6, 2.0, 1.6]], [0.3, [7.4, 3.3, 5.6], [4.6, 2.1, 1.0]], [0.46, [6.9, 3.3, -3.4], [0.8, 2.6, -3.4]], [0.62, [4.4, 2.5, -10.4], [-0.3, 2.8, -5.2]], [0.72, [4.0, 2.45, -10.2], [-0.3, 2.8, -5.2]], [0.9, [-4.0, 2.3, 7.6], [-3.3, 2.05, 3.2]], [1, [-3.8, 2.25, 7.0], [-3.3, 2.05, 3.2]]], u); datCam(p, l, 44, Math.sin(u * 6) * 0.03);
      veNV(nTho2, f, 6.6, 2.9, 'ngacnhien'); veNV(nTho3, f, 1.5, -7.2, 'lolang'); veNV(nTho1, f, -4.9, 4.3, u > 0.8 ? 'ngacnhien' : 'binhthuong'); veNV(nPhu, f, 3.4, -8.2, 'binhthuong'); veNV(nTuong, f, -5.4, 7.4, 'dacy', { co: 0.95 }); } },
  // 5. Bắt thép lên cánh và đuôi
  { a: 25.6, b: 28.6, ve(u, t, f) { datTD('nhaDem', TAM_NC); denNhaChua(6.5, [2, 3]); mbA.vong.forEach(v => v.visible = true); const n = Math.floor(kep(u, 0.05, 0.75) * 4.99); mbA.giapCanh.forEach((p, i) => p.visible = i <= n && i < 4 || (i >= 4 && u > 0.8));
      const gx = [-5.3, -3.6, 3.6, 5.3][Math.min(3, n)]; tia.visible = u < 0.82; const a = tiaG.attributes.position.array; for (let i = 0; i < 120; i++) { const k = ((f * 7 + i * 13) % 17) / 17; a[i * 3] = gx + Math.sin(i * 12.9 + f) * 0.9 * k; a[i * 3 + 1] = 2.35 + Math.abs(Math.sin(i * 7.1 + f * 0.7)) * 1.1 * k - k * k * 0.9; a[i * 3 + 2] = 1.2 + Math.cos(i * 5.3 + f) * 0.9 * k; } tiaG.attributes.position.needsUpdate = true;
      const [p, l] = quaDiem([[0, [-7.6, 2.4, 9.6], [-4.4, 2.0, 1.6]], [1, [7.4, 2.3, 9.6], [4.2, 2.0, 1.6]]], u, vao); datCam(p, l, 46, 0.05 - u * 0.1);
      veNV(nTuong, f, 0.9, 6.9, 'dacy', { co: 0.95 }); veNV(nTho1, f, -6.4, 3.8, 'binhthuong'); veNV(nTho2, f, 6.6, 3.8, 'vui'); } },
  // 6. Thiệt hại không giảm: bảng phấn thêm dấu gạch
  { a: 28.6, b: 32.0, ve(u, t, f) { datTD('phong', TAM_PH); denPhong.intensity = 40; veBang(9 + Math.floor(nay(u) * 12));
      const [p, l] = quaDiem([[0, [PX + 1.9, 1.5, 1.9], [PX - 1.2, 2.3, -4.5]], [1, [PX - 1.0, 2.35, -1.5], [PX - 1.6, 2.5, -4.5]]], u, vao); datCam(p, l, 46, -0.05 + u * 0.05);
      veNV(nThuKy, f, PX - 4.1, -3.4, 'lolang'); veNV(nSiQuan, f, PX + 0.9, -3.4, 'tucgian', { co: 0.95 }); } },
  // 7. Anh chàng toán bước vào, nhìn sơ đồ, nói ngược lại
  { a: 32.0, b: 40.4, ve(u, t, f) { datTD('phong', TAM_PH); denPhong.intensity = 40; veBang(21); const vx = PX + 5.2 - nay(kep(u, 0, 0.3)) * 3.1, noi = u > 0.66;
      const [p, l] = quaDiem([[0, [PX - 3.2, 1.9, 3.4], [PX + 4.4, 1.2, -0.4]], [0.3, [PX - 1.4, 1.7, 3.6], [PX + 1.6, 1.3, -0.5]], [0.42, [PX + 0.2, 3.6, 0.5], [PX, 1.0, -0.4]], [0.62, [PX + 0.05, 3.2, 0.35], [PX, 1.0, -0.4]], [0.76, [PX + 1.1, 1.55, 3.9], [PX + 1.4, 1.4, -0.8]], [1, [PX + 1.3, 1.5, 3.1], [PX + 1.45, 1.4, -0.8]]], u); datCam(p, l, 46, Math.sin(u * 5) * 0.025);
      veNV(nToan, f, vx, 0.35 - 0.7 * kep(u, 0, 0.3), noi ? 'binhthuong' : 'ngacnhien', { noi, y: Math.abs(Math.sin(t * 9)) * 0.05 * (u < 0.3 ? 1 : 0) });
      veNV(nTuong, f, PX + 0.55, -1.6, noi ? 'ngacnhien' : 'dacy'); veNV(nSiQuan, f, PX - 1.3, -2.6, 'binhthuong', { co: 0.95 }); veNV(nThuKy, f, PX + 3.6, -2.9, 'binhthuong'); veNV(nTho1, f, PX - 4.2, -2.4, 'binhthuong'); lamNet(vx, 1.5, -0.35, kep(u, 0.7, 0.8) * 0.8); } },
  // 8. Viên tướng tím mặt
  { a: 40.4, b: 44.6, ve(u, t, f) { datTD('phong', TAM_PH); denPhong.intensity = 40; const k = kep(u, 0, 0.3), tim = new THREE.Color('#ffffff').lerp(new THREE.Color('#b06adf'), k), tim2 = new THREE.Color('#cfc3cf').lerp(new THREE.Color('#7a3aa8'), k);
      const [p, l] = quaDiem([[0, [PX + 2.4, 1.6, 2.4], [PX + 0.55, 1.45, -1.6]], [1, [PX + 1.25, 1.7, 0.55], [PX + 0.55, 1.5, -1.6]]], u, vao); datCam(p, l, 44, 0.07);
      veNV(nTuong, f, PX + 0.55, -1.6, 'tucgian', { noi: u > 0.3, mat: ['#' + tim.getHexString(), '#' + tim2.getHexString()], khoi: u > 0.2, rung: true }); veNV(nSiQuan, f, PX - 0.4, -2.6, 'lolang', { co: 0.95 }); veNV(nTho1, f, PX - 4.2, -2.4, 'lolang'); lamNet(PX + 0.55, 1.6, -1.6, 1); } },
  // 9. Chỉ ra cửa nhà chứa: những ô trống trên sân
  { ngoai: 1, a: 44.6, b: 52.4, ve(u, t, f) { datTD('rangLanh', V(0, 0, 30)); denNhaChua(10); mbA.vong.forEach(v => v.visible = true); mbA.giapCanh.forEach(p => p.visible = true);
      const [p, l] = quaDiem([[0, [1.6, 1.6, 16.4], [0.2, 1.45, 12]], [0.42, [0.9, 1.7, 15.6], [0.1, 1.45, 12]], [0.8, [0, 54, 26], [0, 0, 33.5]], [1, [0, 59, 29], [0, 0, 34.2]]], u); datCam(p, l, 50, (1 - kep(u, 0.2, 0.7)) * 0.04);
      veNV(nToan, f, 0.9, 12.6, 'binhthuong', { noi: u > 0.12 && u < 0.7 }); veNV(nTuong, f, -1.5, 11.6, u > 0.5 ? 'ngacnhien' : 'tucgian'); veNV(nSiQuan, f, -3.6, 11.0, 'ngacnhien', { co: 0.95 }); veNV(nTho1, f, 3.4, 11.2, 'ngacnhien'); veNV(nPhi1, f, 5.4, 12.4, 'lolang'); veNV(nPhi2, f, -5.6, 12.6, 'binhthuong'); veNV(nTho2, f, 7.2, 13.4, 'ngacnhien'); veNV(nTho3, f, -7.6, 13.6, 'lolang'); lamNet(0.9, 1.5, 12.6, (1 - kep(u, 0.36, 0.5)) * 0.9); } },
  // 10. Minh hoạ: đạn trúng khắp nơi; trúng cánh thì về, trúng động cơ thì không
  { a: 52.4, b: 62.6, ve(u, t, f) { datTD('toi', V(TX, TY, 0)); sc.fog.near = 30; sc.fog.far = 110; MAY.forEach(m => m.visible = false); const u1 = kep(u, 0, 0.3), u2 = kep(u, 0.3, 1);
      if (u < 0.3) { mbMau.g.visible = true; mbMau.g.position.set(TX, TY + 4, 0); mbMau.g.rotation.set(0.5, t * 0.5, 0.12); quayCanh(mbMau, f); const n = Math.floor(u1 * 1.25 * cham.length); cham.forEach((d, i) => d.visible = i < n); datCam([TX + 1, TY + 7.5 - u1 * 1, 19 - u1 * 3], [TX, TY + 4, 0], 46, 0.04); }
      else { mbL.g.visible = mbR.g.visible = true; const bay = (u2 - 0.5) * 18;
        mbL.g.scale.setScalar(0.8); mbR.g.scale.setScalar(0.8); mbL.g.position.set(TX + bay * 0.22, TY + 10.5 + Math.sin(t * 3) * 0.5, 0); mbL.g.rotation.set(0, Math.PI / 2, Math.sin(t * 3) * 0.16 + 0.12); quayCanh(mbL, f);
        for (let k = 0; k < 6; k++) phunKhoi(V(mbL.g.position.x - 1.5 - k * 1.5, mbL.g.position.y + 0.3 + k * 0.5, 4.5), 1.4 + k * 0.6, '#55505c', 0.65 - k * 0.09);
        const ur = kep(u2, 0.38, 1); mbR.g.position.set(TX + bay * 0.22 - ur * 2, TY + 2.6 - ur * ur * 22, 0); mbR.g.rotation.set(0, Math.PI / 2, 0); mbR.g.rotateX(ur * 1.0); mbR.g.rotateZ(ur * 1.4); quayCanh(mbR, f, 1 - ur);
        for (let k = 0; k < 8; k++) phunKhoi(V(mbR.g.position.x + 1.6 - k * 1.2, mbR.g.position.y + k * (0.5 + ur * 2.2), 2.6), 1.5 + k * 0.7, k < 3 ? '#ff8a2a' : '#2e2a36', 0.85 - k * 0.09);
        nhanL.visible = u2 > 0.25; nhanL.position.set(TX + 0.5, TY + 14.6, 0); nhanR.visible = u2 > 0.62; nhanR.position.set(TX + 0.5, TY + 6.2, 0);
        datCam([TX + 1.5, TY + 6.5, 34 - u2 * 3], [TX, TY + 6.6, 0], 46, -0.03); } } },
  // 11. Thép lên động cơ
  { a: 62.6, b: 64.6, ve(u, t, f) { datTD('nhaChua', TAM_NC); denNhaChua(4.5); mbA.vong.forEach(v => v.visible = true); mbA.giapDC.forEach((p, i) => p.visible = i !== 1 && u > 0.25 + i * 0.12 || (i === 1 && u > 0.5));
      tam1.visible = u <= 0.5; tam1.position.set(-2.6, 2.74 + (1 - nay(kep(u, 0, 0.5))) * 2.6, 1.9);
      const [p, l] = quaDiem([[0, [-6.4, 1.2, 8.2], [-2.6, 2.7, 2]], [1, [-1.2, 1.6, 9.6], [-0.6, 2.6, 2]]], u, vao); datCam(p, l, 46, 0.05);
      veNV(nTho1, f, -4.9, 4.3, 'vui'); veNV(nToan, f, 1.6, 6.4, 'vui'); } },
  // 12. Từng chiếc về lấp các ô trống
  { ngoai: 1, a: 64.6, b: 69.8, ve(u, t, f) { datTD('rangAm', V(0, 0, 30)); denNhaChua(6); mbA.giapDC.forEach(p => p.visible = true);
      mbVe.forEach((q, i) => { const k = nay(kep(u, 0.36 + i * 0.16, 0.68 + i * 0.16)); q.g.visible = k > 0; q.g.position.set(q.o[0] + (1 - k) * (i % 2 ? 10 : -10), 1.92 + (1 - k) * (1 - k) * 46, q.o[1] + (1 - k) * 120); q.g.rotation.set((1 - k) * 0.22, Math.PI, (1 - k) * (i % 2 ? -0.5 : 0.5)); quayCanh(q, f, 1 - k * 0.8); q.giapDC.forEach(p => p.visible = true); });
      const [p, l] = quaDiem([[0, [1.2, 1.6, 16.6], [0, 1.45, 12]], [0.3, [0.6, 1.8, 16.0], [0, 1.5, 12]], [0.7, [0, 50, 24], [0, 0, 33.5]], [1, [0, 56, 27], [0, 0, 34]]], u); datCam(p, l, 50, 0);
      veNV(nToan, f, 0.9, 12.6, 'vui'); veNV(nTuong, f, -1.5, 11.6, 'ngacnhien'); veNV(nTho1, f, 3.4, 11.2, 'vui', { nhun: true }); veNV(nPhi1, f, 5.4, 12.4, 'vui', { nhun: true }); veNV(nPhi2, f, -5.6, 12.6, 'vui'); veNV(nTho2, f, 7.2, 13.4, 'vui', { nhun: true }); veNV(nTho3, f, -7.6, 13.6, 'vui'); veNV(nSiQuan, f, -3.6, 11.0, 'vui', { co: 0.95 }); } },
];
mbDo.forEach(q => q.giapDC.forEach(p => p.visible = false));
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
      vec2 u=vUv+run; float day=0.45+1.35*pow(nhieu(vUv*vec2(7.,12.)+hat*0.37),1.6);                      // bề rộng nét: chỗ mảnh chỗ dày
      vec3 n0=texture2D(tPhap,u).xyz; float d0=sau(u); float nv0=step(length(n0),0.08); float c=0.;
      for(int i=0;i<8;i++){ float a=float(i)*0.7854; vec2 o=vec2(cos(a),sin(a))*day*(mod(float(i),2.)<.5?1.:0.72)/kt;
        vec3 n1=texture2D(tPhap,u+o).xyz; float d1=sau(u+o); float nv1=step(length(n1),0.08);
        float cn=smoothstep(0.3,0.75,length(n1-n0)); float cd=smoothstep(0.035,0.09,abs(d1-d0)/min(d0,d1))*1.25;
        c+=max(cn,cd)*(1.-max(nv0,nv1)); }
      c=clamp(c/3.2,0.,1.)*(1.-smoothstep(120.,330.,d0));                                                // xa thì nét nhạt dần
      float coc=clamp((abs(d0-tieu)/tieu-0.22)*1.3,0.,1.)*mo; vec3 m=texture2D(tMau,vUv).rgb;
      if(coc>0.01){ for(int i=0;i<16;i++){ float a=float(i)*2.39996, rr=sqrt((float(i)+.5)/16.)*coc*15.; m+=texture2D(tMau,vUv+vec2(cos(a),sin(a))*rr/kt).rgb; } m/=17.; }
      c*=1.-coc*0.85; m*=phoi; m=(m*(2.51*m+0.03))/(m*(2.43*m+0.59)+0.14); m=pow(clamp(m,0.,1.),vec3(1./2.2));
      float sang=dot(m,vec3(.299,.587,.114)); m=clamp(mix(vec3(sang),m,1.42),0.,1.);
      m=mix(m,floor(m*6.+.5)/6.,0.22);                                                                   // gom nhẹ thành mảng màu
      m=mix(m,m*vec3(0.80,0.74,1.06),smoothstep(0.42,0.08,sang)*0.5);                                    // bóng ngả tím
      m=mix(m,m*vec3(1.05,1.01,0.92),smoothstep(0.6,0.95,sang)*0.5);                                     // sáng ngả ấm
      float g1=smoothstep(.42,.58,abs(fract((gl_FragCoord.x+gl_FragCoord.y)/11.+nhieu(vUv*30.)*.25)-.5)*2.);
      float g2=smoothstep(.42,.58,abs(fract((gl_FragCoord.x-gl_FragCoord.y)/11.)-.5)*2.);
      float chan=1.-nv0; m=mix(m,m*0.80,(1.-g1)*smoothstep(0.30,0.16,sang)*chan*0.16); m=mix(m,m*0.82,(1.-g2)*smoothstep(0.15,0.06,sang)*chan*0.12); // gạch chéo trong bóng
      float xaMo=smoothstep(35.,300.,d0)*(1.-step(xa*0.9,d0))*suongDo; m=mix(m,mix(suong,vec3(1.),0.25),xaMo*0.5);
      gl_FragColor=vec4(mix(m,muc,c*0.78*(1.-xaMo*0.7)),1.); }` });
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
window.veKhung = f => { const t = f / FPS; const cn = CANH.find(c => t >= c.a && t < c.b) || CANH[CANH.length - 1]; anTatCa(); netMo = 0; sc.fog.near = 60; sc.fog.far = 420; mbA.canh.forEach(la => la.rotation.z = 0.4);
  if (!nhanL) { nhanL = nhan('COUNTED', '#7dff8a'); nhanR = nhan('NEVER SEEN', '#ff6a5c'); }
  cn.ve(kep(t, cn.a, cn.b), t, f); troi.position.copy(cam.position); quangPhong.visible = denPhong.intensity > 0; songDong(t, !!cn.ngoai, huongNangHT); if (bo.quat) bo.quat.rotation.y = t * 2.2; veHau(f);
  o2.drawImage(gl, 0, 0); const g = o2.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.74); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,20,.42)'); o2.fillStyle = g; o2.fillRect(0, 0, W, H);
  o2.globalCompositeOperation = 'overlay'; o2.drawImage(hat, (f * 37) % 40 - 40, (f * 53) % 40 - 40, W + 80, H + 80); o2.globalCompositeOperation = 'source-over'; vePhuDe(t); return true; };
document.fonts.load('800 78px Poppins').then(() => { window.SAN_SANG = true; if (!new URLSearchParams(location.search).has('render')) { let f = 0; setInterval(() => { veKhung(f); f = (f + 2) % TONG; }, 66); } });
