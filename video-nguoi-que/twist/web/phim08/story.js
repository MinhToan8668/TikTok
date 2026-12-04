// Phim 08 "The wall full of holes" — dựng theo giọng đọc work/voice08_nhanh.wav (đã rút khoảng lặng, nhanh 1,06 lần), mốc chữ ở work/tu08.json.
// Nhịp học từ mẫu: mỗi câu một hình, máy quay đổi khung mỗi 2–3 giây, nhân vật đứng yên thì đứng im hẳn, bốn kiểu ánh sáng theo nhịp truyện.
import { M, camFromKeys, blinkAt, q, lerp, ramp } from '../motion.js';
import { WZ, EDGE, VE_TAY } from './world.js';

export const FPS = 30;
const F = (s) => Math.round(s * 30);
// [id, giây bắt đầu, ánh sáng] — mốc lấy từ chữ đầu câu trong tu08.json
const CUT = [['hook', 0, 'day'], ['past', 4.4, 'storm'], ['lord', 9.9, 'day'], ['proper', 16.0, 'day'], ['pat', 22.0, 'day'], ['stack', 23.66, 'day'], ['gaps', 27.4, 'day'],
  ['mock', 30.5, 'dusk'], ['notes', 34.85, 'dusk'], ['sky', 39.3, 'dusk'], ['hit', 42.15, 'storm'], ['storm', 43.66, 'storm'], ['stare', 48.34, 'storm'],
  ['door', 50.36, 'storm'], ['push', 54.2, 'storm'], ['racket', 55.78, 'storm'], ['count', 59.18, 'dawn'], ['end', 61.75, 'dawn'], ['walk', 65.1, 'dawn']];
const KET = 68.6;
export const SHOTS = CUT.map(([id, t, light], i) => ({ id, a: F(t), b: F(i + 1 < CUT.length ? CUT[i + 1][1] : KET) - 1, light }));
export const TOTAL = F(KET);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const G = (id, sec) => F(sec) - SH[id].a; // giây tuyệt đối → khung tính từ đầu cảnh

// Số đo lấy từ references/reports của skill cartoon-3d-short (lighting.md, depth.md, grade.md, textures.md):
// lit / shade = màu nhân cho mặt sáng / mặt bóng; charTint... = ánh sáng trên thẻ nhân vật; skyMid = chặng giữa của bầu trời;
// tintS / tintH / curve = chỉnh màu vùng tối, vùng sáng và độ tương phản; bien = [gần, giữa, xa, ngọn sóng, lõm sóng].
// Hoàng hôn và bình minh là NGƯỢC SÁNG: mặt trời ở phía biển, bóng đổ dài về phía máy quay.
export const LIGHTS = {
  day: { expo: 1.25, ink: 0.55, az: 20, el: 48, lit: [1.3, 1.24, 1.1], shade: [0.42, 0.42, 0.6], shadeLift: [0.02, 0.025, 0.05], charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96],
    sky: '#dcecff', ground: '#b49a78', hemi: 1.6, sun: '#fff3e0', sunI: 3.4, fog: '#b8d0ec', fogNear: 60, fogFar: 1100, skyTop: '#3373cc', skyMid: '#6a9fe0', skyHor: '#b8d0ec', sat: 1.14, tintS: [0.004, 0.0, 0.012], curve: 0.18, vig: 0.2, shadowExt: 20,
    bien: ['#06325c', '#1a7fa6', '#f4fbff'], nangK: 1.0 },
  dusk: { expo: 1.5, ink: 0.55, az: -78, el: 9, lit: [1.5, 0.92, 0.5], shade: [0.3, 0.29, 0.5], shadeLift: [0.03, 0.04, 0.1], term: 0.07, charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95],
    sky: '#d8b0b8', ground: '#8a6a60', hemi: 2.1, sun: '#ffab5e', sunI: 4.6, fog: '#efb489', fogNear: 60, fogFar: 700, skyTop: '#8a6f8a', skyMid: '#e8967c', skyHor: '#ffc47c', sunDisc: '#ffcf9e', sunSize: 0.0035, sat: 1.12, tintS: [0.0, 0.004, 0.03], tintH: [0.03, 0.012, 0.0], curve: 0.25, vig: 0.26, shadowExt: 22,
    bien: ['#14274a', '#3a5a8a', '#ffe8d0'], nangK: 1.6, phan: 0.6 },
  storm: { expo: 1.6, ink: 0.5, az: 60, el: 40, lit: [0.5, 0.58, 0.9], shade: [0.17, 0.2, 0.38], shadeLift: [0.01, 0.015, 0.04], charTint: [0.62, 0.72, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.84, 1.0],
    sky: '#5a6c9c', ground: '#2c3454', hemi: 1.6, sun: '#9fb4e8', sunI: 2.0, fog: '#1e2748', fogNear: 14, fogFar: 150, skyTop: '#0b1028', skyMid: '#162048', skyHor: '#263460', sat: 1.02, gain: '#e4ecff', tintS: [0.0, 0.004, 0.02], curve: 0.2, vig: 0.4, shadowExt: 20,
    bien: ['#060c1c', '#12203c', '#c4d0ee'], nangK: 0.25 },
  dawn: { expo: 1.5, ink: 0.55, az: -104, el: 11, lit: [1.42, 1.02, 0.7], shade: [0.36, 0.33, 0.54], shadeLift: [0.03, 0.035, 0.08], term: 0.07, charTint: [1.0, 0.84, 0.66], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.86, 0.82, 0.96],
    sky: '#ffd8c8', ground: '#8a7a70', hemi: 2.1, sun: '#ffc890', sunI: 4.0, fog: '#ffd0b0', fogNear: 60, fogFar: 700, skyTop: '#7f8fd0', skyMid: '#f0a890', skyHor: '#ffcfa0', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, tintS: [0.0, 0.003, 0.022], tintH: [0.025, 0.012, 0.0], curve: 0.22, vig: 0.22, shadowExt: 22,
    bien: ['#143a66', '#3f7fa6', '#fff2e2'], nangK: 0.9, phan: 0.5 },
};
// bản vẽ tay không qua tone map ACES nên hạ độ sáng mặt nắng để màu không cháy
export const lightFor = (S) => { const L = { ...LIGHTS[S.light] }; if (VE_TAY) { const k = S.light === 'storm' ? 0.8 : 0.84; L.lit = L.lit.map((v) => v * k); if (S.light === 'storm') { L.shade = [0.2, 0.2, 0.46]; L.skyTop = '#150f3a'; L.skyMid = '#2a2168'; L.skyHor = '#4a3c8c'; L.fog = '#2c2560'; } } return L; };

// ---------- máy quay ----------
// K(id, [[u hoặc 's<giây>', vị trí, nhìn, fov, tuỳ chọn]]): u = 0..1 trong cảnh; chuỗi 's12.3' = giây tuyệt đối
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: typeof u === 'string' ? F(+u.slice(1)) : Math.round(s.a + u * n), pos, look, fov, ...o })); };
const CAMS = {
  hook: K('hook', [[0, [-5.3, 1.5, -6.2], [-6.1, 1.4, -9.6], 36], ['s1.2', [-5.3, 1.5, -6.0], [-6.1, 1.4, -9.6], 35], ['s2.9', [-11, 5.6, 5.5], [-6.5, 1.0, -10.5], 44, { ease: 'easeOut' }], [1, [-11.5, 6.0, 6.6], [-6.5, 1.0, -10.5], 43]]),
  past: K('past', [[0, [-24.6, 1.9, -9.2], [-32.4, 1.0, -12.0], 44, { roll: -3 }], ['s7.3', [-25.0, 1.85, -9.3], [-32.4, 1.0, -12.0], 43, { roll: -4 }], ['s7.9', [-25.6, 1.7, -9.0], [-31.4, 1.5, -13.4], 42, { roll: -8, ease: 'easeOut' }], [1, [-25.7, 1.7, -8.9], [-31.4, 1.1, -13.8], 41, { roll: -9 }]]),
  lord: K('lord', [[0, [0, 1.7, -0.4], [0, 1.5, -6.6], 46], ['s12.9', [0, 1.68, -1.0], [0, 1.5, -6.6], 44], ['s13.5', [0.25, 1.75, -4.2], [0, 1.74, -6.7], 32, { ease: 'easeOut' }], [1, [0.25, 1.75, -4.5], [0, 1.74, -6.7], 31]]),
  proper: K('proper', [[0, [6.0, 1.5, -5.4], [5.2, 1.2, -9.7], 42], ['s17.4', [5.9, 1.5, -5.7], [5.2, 1.2, -9.7], 41], ['s17.9', [6.9, 1.3, -6.4], [5.0, 1.1, -9.5], 40, { ease: 'easeOut' }], ['s19.0', [7.0, 1.3, -6.5], [5.0, 1.1, -9.5], 39],
    ['s19.6', [8.4, 1.3, -7.3], [11.4, 1.2, -9.6], 40, { ease: 'easeOut' }], ['s20.4', [8.7, 1.3, -7.4], [11.5, 1.2, -9.6], 39], ['s20.9', [9.25, 0.3, -8.2], [8.75, 0.22, -9.6], 34, { ease: 'easeOut' }], [1, [9.2, 0.3, -8.3], [8.72, 0.22, -9.6], 33]]),
  pat: K('pat', [[0, [7.6, 1.5, -6.6], [6.2, 1.25, -9.3], 36], [1, [7.5, 1.5, -6.9], [6.2, 1.25, -9.3], 34]]),
  stack: K('stack', [[0, [-4.5, 0.75, -6.9], [-5.8, 1.15, -9.3], 40], ['s25.2', [-4.6, 0.75, -7.1], [-5.8, 1.15, -9.3], 39], ['s25.9', [-9.8, 1.7, -4.9], [-6.6, 1.0, -9.8], 48, { ease: 'easeOut' }], [1, [-10.1, 1.75, -4.6], [-6.6, 1.0, -9.8], 47]]),
  gaps: K('gaps', [[0, [-8.0, 1.0, -12.3], [-8.0, 0.9, -6.5], 52], ['s28.7', [-8.2, 1.0, -12.1], [-8.1, 0.9, -6.5], 50], ['s29.3', [-8.3, 0.95, -11.8], [-8.2, 0.85, -6.5], 44, { ease: 'easeOut' }], [1, [-8.4, 0.95, -11.7], [-8.2, 0.85, -6.5], 43]]),
  mock: K('mock', [[0, [2.3, 1.5, -5.0], [1.6, 1.35, -9.3], 44], ['s33.3', [2.2, 1.5, -5.4], [1.6, 1.38, -9.3], 42], ['s33.8', [1.5, 1.5, -6.3], [1.95, 1.45, -9.3], 36, { ease: 'easeOut', roll: 3 }], [1, [1.5, 1.5, -6.5], [1.95, 1.45, -9.3], 35, { roll: 3 }]]),
  notes: K('notes', [[0, [-8.4, 3.4, -6.4], [-10.5, 0.9, -10.0], 40], ['s37.6', [-8.7, 3.3, -6.7], [-10.5, 0.95, -10.0], 38], ['s38.2', [-10.6, 1.6, -5.9], [-12.5, 1.25, -8.7], 36, { ease: 'easeOut' }], [1, [-10.7, 1.6, -6.1], [-12.5, 1.25, -8.7], 35]]),
  sky: K('sky', [[0, [-4.5, 1.05, -6.3], [-5.3, 1.75, -9.0], 36], ['s41.0', [-4.55, 1.03, -6.45], [-5.3, 1.8, -9.0], 35], ['s41.6', [-4.6, 0.9, -6.7], [-5.3, 2.0, -9.0], 34, { roll: 3, ease: 'easeOut' }], [1, [-4.6, 0.9, -6.8], [-5.3, 2.05, -9.0], 34, { roll: 3 }]]),
  hit: K('hit', [[0, [-13, 6.5, 4.5], [-5, 1, -11], 50, { roll: -4 }], [1, [-12.4, 6.0, 3.4], [-5, 1, -11], 47, { roll: -7 }]]),
  storm: K('storm', [[0, [-11.5, 1.6, -3.4], [-8, 1.1, -10], 48], ['s46.4', [-10.9, 1.5, -4.3], [-8, 1.1, -10], 46, { roll: -4 }], ['s47.0', [-6.4, 0.9, -5.6], [-8.4, 1.0, -10], 40, { roll: -5, ease: 'easeOut' }], [1, [-6.5, 0.9, -5.8], [-8.4, 1.0, -10], 39, { roll: -5 }]]),
  stare: K('stare', [[0, [-7.2, 0.8, -3.2], [-7.2, 0.78, -7.4], 36], ['s49.3', [-7.2, 0.8, -3.6], [-7.2, 0.78, -7.4], 34], ['s49.6', [-7.2, 0.8, -3.9], [-7.2, 0.8, -7.4], 31, { ease: 'easeOut' }], [1, [-7.2, 0.8, -3.9], [-7.2, 0.8, -7.4], 31]]),
  door: K('door', [[0, [-4.0, 1.35, -6.2], [-8.6, 0.95, -10.0], 44, { roll: -3 }], ['s52.2', [-4.3, 1.3, -6.5], [-8.6, 0.95, -10.0], 42, { roll: -3 }], ['s52.7', [-5.4, 1.15, -7.0], [-8.4, 0.95, -10.0], 40, { ease: 'easeOut', roll: -2 }], [1, [-5.5, 1.15, -7.1], [-8.5, 0.95, -10.0], 39, { roll: -2 }]]),
  push: K('push', [[0, [2.4, 1.55, -12.0], [9, 1.0, -10.1], 46, { roll: 3 }], [1, [2.9, 1.5, -11.9], [9, 1.0, -10.1], 42, { roll: 5 }]]),
  racket: K('racket', [[0, [0.7, 1.5, -1.4], [-0.1, 1.7, -5], 40], ['s57.7', [0.65, 1.5, -1.7], [-0.1, 1.75, -5], 39], ['s58.1', [0.6, 1.5, -2.2], [-0.1, 1.9, -5], 36, { roll: 5, ease: 'easeOut' }], [1, [0.6, 1.5, -2.3], [-0.1, 1.9, -5], 36, { roll: 6 }]]),
  count: K('count', [[0, [-3.6, 1.7, -1.6], [-5.4, 1.1, -8.2], 46], ['s61.1', [-3.75, 1.7, -2.1], [-5.4, 1.1, -8.2], 45], ['s61.5', [-3.9, 1.6, -4.0], [-4.4, 1.5, -6.2], 34, { ease: 'easeOut' }], [1, [-3.9, 1.6, -4.1], [-4.4, 1.5, -6.2], 34]]),
  end: K('end', [[0, [9.8, 2.4, -1.8], [6.8, 0.8, -8.8], 48], ['s62.5', [9.6, 2.3, -2.2], [6.7, 0.8, -8.8], 47], ['s63.2', [8.6, 3.6, -5.2], [6.4, 0.3, -9.0], 44, { ease: 'easeOut', roll: 2 }], [1, [8.3, 3.5, -5.5], [6.2, 0.3, -9.0], 43, { roll: 2 }]]),
  walk: K('walk', [[0, [2.2, 1.0, -5.2], [6.0, 0.8, -9.0], 42], [1, [2.6, 1.0, -5.6], [6.2, 0.8, -9.0], 40, { roll: -2 }]]),
};
const rung = (f, a) => [Math.sin(f * 2.7) * a, Math.sin(f * 3.9 + 1) * a, 0];
const camOf = (S, f) => camFromKeys(CAMS[S.id], f, {});
const NOI = 5; // số khung mỗi bên cho cú lia nối hai cảnh cùng ánh sáng (mẫu: lia nhanh thay cho cắt cứng)
const noi = (A, B, t, dau) => { const a = camOf(A, A.b - NOI), b = camOf(B, B.a + NOI), e = t * t * t * (t * (6 * t - 15) + 10), w = Math.sin(Math.PI * t);
  return { pos: a.pos.map((v, k) => lerp(v, b.pos[k], e)), look: a.look.map((v, k) => lerp(v, b.look[k], e)), fov: lerp(a.fov, b.fov, e) + 7 * w, roll: lerp(a.roll || 0, b.roll || 0, e) + 5 * w * dau, flash: 0 }; };
export const camAt = (f) => { const S = shotAt(f), i = SHOTS.indexOf(S), g = f - S.a, tr = SHOTS[i - 1], sau = SHOTS[i + 1]; let c = camOf(S, f); c.flash = 0;
  if (sau && sau.light === S.light && f > S.b - NOI) c = noi(S, sau, (f - (S.b - NOI)) / (2 * NOI + 1), i % 2 ? 1 : -1);
  else if (tr && tr.light === S.light && g < NOI) c = noi(tr, S, (f - (tr.b - NOI)) / (2 * NOI + 1), (i - 1) % 2 ? 1 : -1);
  else if (tr && tr.light !== S.light && g < 10) { const k = Math.pow(1 - g / 10, 3); c.fov *= 1 + 0.18 * k; c.roll = (c.roll || 0) + 5 * k; c.flash = g < 4 ? 0.75 * (1 - g / 4) : 0; }          // đổi thời điểm: chớp sáng + bung vào
  if (S.light === 'storm' && S.id !== 'stare') { const r = rung(f, S.id === 'push' ? 0.035 : 0.014); c.look = [c.look[0] + r[0], c.look[1] + r[1], c.look[2]]; }   // gió giật máy quay
  if (S.id === 'hit') c.flash = Math.max(c.flash, g < 3 ? 0.85 : g < 7 ? 0.25 : g > 20 && g < 23 ? 0.6 : 0);                                                          // chớp
  const k = CAMS[S.id][0].look; c.shadowAt = [Math.round(k[0] / 2) * 2, 0, -7]; return c; };

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), D = (p, cinf) => ({ focus: dist(C.pos, p), cinf });
  switch (S.id) {
    case 'hook': return D([-6.1, 1.4, -9.0], lerp(10, 0, M.smooth(ramp(f, F(1.3), F(2.6)))));
    case 'past': return D([-32, 1.2, -11.8], 3);
    case 'lord': return D([0, 1.5, -6.6], 6);
    case 'proper': return D(C.look, 5);
    case 'pat': return D([6.4, 1.3, -9.0], 7);
    case 'stack': return D(f < F(25.5) ? [-5.8, 1.2, -9.1] : [-9.5, 0.9, -10], 6);
    case 'gaps': return D([-8, 0.9, -10], 7);
    case 'mock': return D([1.9, 1.4, -9.2], 8);
    case 'notes': return D(f < F(37.9) ? [-10.4, 1.0, -9.8] : [-12.6, 1.3, -8.6], 6);
    case 'sky': return D([-5.3, 1.6, -9.0], 9);
    case 'hit': return D([-6, 1, -10], 1);
    case 'storm': return D([-8, 1.1, -8.5], 4);
    case 'stare': return D([-7.2, 0.8, -7.0], 8);
    case 'door': case 'push': return D(C.look, 5);
    case 'racket': return D([-0.1, 1.6, -5], 9);
    case 'count': return D([-4.6, 1.4, -6.4], 5);
    case 'end': return D([7.0, 0.6, -8.6], 3);
    case 'walk': return D([6.2, 0.8, -9.0], 6);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- cừu: hai đàn, mỗi đàn 8 con ----------
const LEFT = [[-12.5, -6.8, 0.4], [-11.2, -8.0, -0.6], [-9.8, -6.2, 1.2], [-8.6, -7.6, 0.2], [-7.4, -6.0, -1.0], [-10.6, -4.8, 2.4], [-13.4, -8.4, 0.9], [-12.0, -4.4, -0.3]];
const RIGHT = [[4.2, -6.6, 2.6], [6.0, -7.6, 3.4], [7.6, -6.0, 2.0], [9.2, -7.4, 3.0], [10.8, -6.2, 2.4], [12.4, -7.8, 3.6], [5.2, -4.8, 1.2], [8.6, -4.6, 2.8]];
const dan = (list) => list.map(([x, z, ry], i) => ({ x, z, ry, an: i % 3 === 1 })); // cứ ba con thì một con cúi gặm cỏ
const chum = (x0, z0, o = {}) => LEFT.map((_, i) => ({ x: x0 + (i % 4) * 0.95 + (i > 3 ? 0.4 : 0), z: z0 + (i > 3 ? 1.0 : 0), ry: -Math.PI / 2, nhin: true, ...o })); // đàn cừu co cụm, quay mặt vào trong
const truoc = (id, k, ben, o = {}) => { const c = CAMS[id][0], dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], L = Math.hypot(dx, dz), d = (o.d || 0.34) * L, hw = d * Math.tan(c.fov * Math.PI / 360) * 0.5625;
  return { k, x: c.pos[0] + dx / L * d + (-dz / L) * ben * hw * (o.m || 0.92), z: c.pos[2] + dz / L * d + (dx / L) * ben * hw * (o.m || 0.92), y: o.y || 0, ry: Math.atan2(dx, dz) + (o.ry || 0), s: o.s || 1 }; };
const TIEN = { lord: [truoc('lord', 'lau', -1, { m: 1.25 })], mock: [truoc('mock', 'lau', -1, { d: 0.4, m: 1.2 })], hit: [truoc('hit', 'coc', 1, { d: 0.2, ry: 1.3, m: 1.0 })],
  racket: [truoc('racket', 'lau', -1, { d: 0.4, m: 1.2 })], end: [truoc('end', 'coc', -1, { d: 0.26, ry: -1.2, m: 1.05 })] };
export const worldAt = (f) => {
  const S = shotAt(f), g = f - S.a, L = LIGHTS[S.light], W = { bien: L.bien, troi: { top: L.skyTop, hor: L.skyHor, az: L.az, el: L.el, sun: L.sun, k: L.nangK ?? 1, phan: L.phan }, tien: TIEN[S.id], gio: S.light === 'storm' ? 1 : S.light === 'dusk' ? 0.25 : 0.08, cuu: [...dan(LEFT), ...dan(RIGHT)] };
  switch (S.id) {
    case 'past': { const k = Math.max(0, f - F(7.7)); // "it throws the sheep off that cliff": con ngoài cùng bị hất văng khỏi mép vách
      W.cuu = [-33.9, -32.8, -31.8, -30.8].map((x, i) => ({ x, z: EDGE + 1.0 + (i % 2) * 0.3, ry: 1.3, rz: -0.12 - i * 0.05 - 0.04 * Math.sin(g * 0.5 + i) }));
      const c = W.cuu[3]; c.z -= k * 0.085; c.x -= k * 0.01; c.y = k * 0.085 - k * k * 0.0030; c.rz = -0.3 - k * 0.11; break; }
    case 'proper': case 'pat': W.cuu = [...dan(LEFT), ...dan(RIGHT.filter(([x]) => x > 11.5))]; break;
    case 'stack': W.cuu = dan(LEFT.filter(([x, z]) => z > -7)); break;
    case 'gaps': W.cuu = [[-9.2, -8.2, 1.6], [-8.0, -7.4, -1.6], [-6.9, -8.4, 1.4], [-10.2, -6.4, -1.2], [-7.6, -5.6, 1.9]].map(([x, z, ry]) => ({ x, z, ry })); break;
    case 'hit': case 'storm': W.cuu = [...chum(-8.6, -7.6), ...dan(RIGHT)]; W.den = true; break;
    case 'stare': W.cuu = chum(-8.6, -7.6); W.den = true; break;
    case 'door': W.cuu = chum(-12.6, -7.2); W.den = true; break;
    case 'push': W.cuu = dan(RIGHT); W.do = 0.13 + 0.05 * Math.sin(g * 0.9) + g * 0.0022; break;                    // tường đặc oằn dần dưới gió
    case 'count': W.do = 1; break;
    case 'end': W.do = 1; W.cuu = [...dan(LEFT), ...RIGHT.map(([x, z], i) => ({ x: 9.6 - i * 1.15 - g * 0.012, z: -9.1 + (i % 2) * 0.45, y: 0.5, ry: Math.PI, buoc: true }))]; break;
    case 'walk': W.do = 1; W.cuu = RIGHT.map(([x, z], i) => ({ x: 9.6 - i * 1.15 - (g + 100) * 0.012, z: -9.1 + (i % 2) * 0.45, y: 0.5, ry: Math.PI, buoc: true })); break;
  }
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: (typeof who === 'string' ? who : who.top) + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const cuoi = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30;
  const tint = '#ffffff'; // ánh sáng trên nhân vật do shader thẻ lo (charTint của LIGHTS)
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, blink: blinkAt(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': { const set = M.back(ramp(g, 8, 18)); put('shep', { seed: 3, expr: g > 20 ? 'grin' : 'stubborn', R: set > 0.5 ? 'out' : 'lift', prop: set > 0.5 ? null : 'stone', L: 'hip', look: -0.3, facing: -1 }, [-5.75, 0, -9.1]); break; }
    case 'past': put('shep', { seed: 3, expr: t > 7.7 ? 'shock' : 'nervous', R: t > 7.7 ? 'out' : 'hold', prop: t > 7.7 ? null : 'crook', L: t > 7.7 ? 'cheek' : 'eyes', facing: 1, look: 0.6, tilt: q(6 + 2 * Math.sin(g * 0.8), 1) }, [-34.9, 0, -10.2]); break;
    case 'lord': { const pl = t > 10.9 && t < 11.9, pr = t >= 11.9 && t < 13.1, chot = t >= 13.4;
      put('lord', { seed: 71, expr: 'stern', L: pl ? 'point' : 'hip', R: pr ? 'point' : chot ? 'up' : 'hang' }, [0, 0, -6.7]);
      put('shep', { seed: 3, expr: 'neutral', R: 'hold', prop: 'crook', facing: 1, look: 0.5 }, [-0.95, 0, -6.0]);
      put('rival', { seed: 22, expr: 'smirk', L: 'hip', facing: -1, look: -0.5 }, [0.95, 0, -6.0]); break; }
    case 'proper': { const tr = Math.floor(g / 9) % 2; put('rival', { seed: 22, expr: 'grin', R: tr ? 'lift' : 'out', prop: 'trowel', L: 'hip' }, [5.1, 0, -9.0]);
      if (t >= 19.3) put('lord', { seed: 71, expr: 'happy', L: 'out', facing: -1, look: -0.5 }, [11.5, 0, -9.05]); break; }
    case 'pat': put('rival', { seed: 22, expr: 'grin', R: 'hip', L: 'hip' }, [5.0, 0, -9.0]);
      put('lord', { seed: 71, expr: 'happy', L: 'out', facing: -1, look: -0.5, tilt: q(-4 + 3 * Math.sin(g * 0.55), 1), bob: q(0.012 * Math.sin(g * 0.55), 3) }, [6.5, 0, -9.05]); break;
    case 'stack': { const k = Math.floor(g / 13) % 2; put('shep', { seed: 3, expr: 'stubborn', R: k ? 'out' : 'lift', prop: k ? null : 'stone', L: 'hip', look: -0.3, facing: -1 }, [-5.75, 0, -9.1]); break; }
    case 'gaps': put('shep', { seed: 3, back: true, R: 'lift', prop: 'stone' }, [-8.9, 0, -9.3]); break;
    case 'mock': { const sh = t >= 33.55; put('rival', { seed: 22, expr: sh ? 'laugh' : 'smirk', L: 'out', R: sh ? 'point' : 'hip', facing: -1, look: -0.7, ...(sh ? cuoi(f) : {}) }, [2.1, 0, -9.2]);
      put('shep', { seed: 3, expr: 'squint', R: 'hold', prop: 'stone', facing: 1, look: 0.6 }, [0.25, 0, -8.4]); break; }
    case 'notes': { const dua = Math.floor(g / 16) % 2; put('mia', { seed: 17, expr: 'happy', R: dua ? 'out' : 'lift', prop: 'note', facing: -1, look: -0.5 }, [-10.2, 0, -9.3], { s: 0.7 });
      put('ruby', { seed: 15, expr: 'grin', L: dua ? 'lift' : 'out', facing: 1, look: 0.5 }, [-10.9, 1.05, -10.75], { s: 0.7 });
      put('shep', { seed: 3, expr: 'stubborn', L: 'cross', R: 'cross' }, [-12.6, 0, -8.6]); break; }
    case 'sky': { const nhin = t >= 41.2; put('shep', nhin ? { seed: 3, expr: 'squint', R: 'hold', prop: 'crook', look: 0.2, headTilt: -10 } : { seed: 3, expr: 'stubborn', L: 'cross', R: 'cross', look: 0.1 }, [-5.3, 0, -9.0]); break; }
    case 'hit': case 'storm': put('shep', { seed: 3, expr: 'stubborn', R: 'hold', prop: 'crook', L: 'cheek', facing: 1, tilt: q(5 + 2 * Math.sin(g * 0.8), 1) }, [-10.4, 0, -6.6]); break;
    case 'racket': { const um = t >= 57.95, fl = t >= 58.6, k = Math.max(0, f - F(58.6));
      put('tom', { seed: 12, expr: um ? (fl ? 'shock' : 'nervous') : 'smile', R: 'lift', prop: um ? 'umbrella' : 'racket', flip: fl ? 1 : 0, L: fl ? 'cheek' : 'hip', tilt: um ? q(8 + 3 * Math.sin(g * 0.9), 1) : 0, bob: fl ? q(-0.03 * Math.abs(Math.sin(g * 0.5)), 3) : 0 }, [-0.1 + k * 0.03, 0, -5]); break; }
    case 'count': put('shep', { seed: 3, expr: t > 61.3 ? 'grin' : 'neutral', R: 'point', L: 'hold', prop: 'crook', facing: -1, look: -0.5, headTilt: t > 61.3 ? 0 : q(3 * Math.sin(g * 0.35), 1) }, [-4.3, 0, -6.2]); break;
    case 'end': put('rival', { seed: 22, expr: 'shock', L: 'cheek', R: 'cheek', facing: 1, look: 0.6 }, [7.9, 0, -6.4]);
      put('lord', { seed: 71, expr: 'shock', L: 'hip' }, [9.1, 0, -6.0]);
      put('bill', { seed: 31, expr: 'laugh', R: 'point', L: 'belly', facing: 1, look: 0.5, ...cuoi(f, 3) }, [5.3, 0, -5.6]); put('mae', { seed: 41, expr: 'shock', L: 'cheek', facing: 1, look: 0.5 }, [4.3, 0, -6.3]);
      put('mia', { seed: 17, expr: 'laugh', R: 'point', facing: 1, look: 0.5, ...cuoi(f, 9) }, [6.3, 0, -4.9], { s: 0.7 }); break;
    case 'walk': put('rival', { seed: 22, expr: 'shock', L: 'cheek', R: 'cheek', facing: -1, look: -0.4 }, [8.6, 0, -6.6]); break;
  }
  return out;
};

// ---------- hiệu ứng 2D: gió ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
// vệt gió: vài nét trắng dày, đầu thuôn, hơi cong, một nét cuộn ở đuôi
const veGio = (p, t, n = 5) => { const g = p.g; g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const y = 150 + ((i * 173) % 700), x = -260 + (((t + i * 0.23) % 1) * 1100), L = 250 + (i * 61) % 170, w = 20 - (i % 3) * 5; g.globalAlpha = 0.92 - (i % 3) * 0.14;
    for (let k = 0; k < 6; k++) { g.lineWidth = Math.max(2, w * (1 - Math.abs(k - 2.5) / 3.2)); g.beginPath(); g.moveTo(x + L * k / 6, y - 26 * Math.sin(Math.PI * k / 6)); g.lineTo(x + L * (k + 1) / 6, y - 26 * Math.sin(Math.PI * (k + 1) / 6)); g.stroke(); }
    if (i % 2 === 0) { g.lineWidth = w * 0.55; g.beginPath(); g.arc(x + L + 4, y - 30, 30, Math.PI * 0.5, Math.PI * 1.9, true); g.stroke(); } }
  g.restore(); };
// con chuột xám thò mũi tìm khe hở ("not a crack for a mouse")
const veChuot = (p, lat) => { const g = p.g; g.save(); if (lat) { g.translate(600, 0); g.scale(-1, 1); } g.lineWidth = 14; g.strokeStyle = '#241726'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(170, 905); g.quadraticCurveTo(60, 930, 40, 820); g.stroke();
  const o = (x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.3); g.fillStyle = c; g.fill(); g.stroke(); };
  o(290, 880, 150, 92, '#9a94a0'); o(410, 770, 42, 46, '#b7b0bc'); o(440, 850, 82, 68, '#a8a2ae'); o(410, 770, 22, 26, '#e8b4bc'); o(520, 868, 16, 14, '#e88a9c');
  g.beginPath(); g.arc(462, 838, 9, 0, 6.3); g.fillStyle = '#241726'; g.fill(); g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t0 = f / 30;
  const gio = (cx, z, n, s = 2.2) => { for (let i = 0; i < n; i++) { const t = q(((g * 0.045 + i * 0.37) % 1), 2); out.push(FX('vg' + i % 3 + t, (p) => veGio(p, t), [cx + (i - n / 2) * 2.3, 0.15, z + (i % 2) * 1.4], s, { alpha: 0.9 })); } };
  // luồng gió từ biển dồn lại trước mặt tường đặc
  const dong = (x0, dx, n) => { for (let i = 0; i < n; i++) { const u = ((g * 0.03 + i * 0.29) % 1), t = q((g * 0.045 + i * 0.37) % 1, 2), z = -13.2 + Math.min(u * 1.25, 1) * 2.5;
    out.push(FX('vd' + i % 3 + t, (p) => veGio(p, t, 4), [x0 + i * dx, 0.1 + (i % 3) * 0.28, z], 1.3, { alpha: 0.6 + 0.4 * Math.min(u * 1.25, 1) })); } };
  if (S.id === 'storm' || S.id === 'hit') gio(-8, -9.2, 5); if (S.id === 'stare') gio(-7.2, -8.6, 3, 1.8); if (S.id === 'racket') gio(0, -4.2, 3, 1.8); if (S.id === 'past') gio(-31.5, -12.0, 4, 2.0);
  if (S.id === 'proper' && t0 >= 20.7) { const lat = t0 >= 21.45; out.push(FX('chuot' + lat, (p) => veChuot(p, lat), [8.75 + (lat ? (t0 - 21.45) * 0.45 : 0), q(0.012 * Math.abs(Math.sin(f * 0.9)), 3), -9.5], 0.3)); }
  if (S.id === 'door') gio(-8.4, -9.0, 6, 2.0); if (S.id === 'push') dong(4.6, 0.75, 9);
  return out;
};
