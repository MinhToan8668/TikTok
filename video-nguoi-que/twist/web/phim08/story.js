// Phim 08 "The wall full of holes" — bản xem ảnh: 12 cảnh chính, mỗi cảnh 90 khung.
// Khi có giọng đọc, đổi a/b của SHOTS theo thời gian thật rồi dời mốc trong CAMS (xem phim07/story.js).
// Quy tắc nhịp học từ mẫu: nhân vật đứng yên thì đứng im hẳn (không nhún), ba kiểu ánh sáng theo nhịp truyện.
import { M, camFromKeys, blinkAt, q, lerp, ramp } from '../motion.js';
import { WZ, EDGE } from './world.js';

export const FPS = 30;
const N = 90, IDS = [['hook', 'day'], ['past', 'storm'], ['lord', 'day'], ['proper', 'day'], ['gaps', 'day'], ['mock', 'dusk'], ['notes', 'dusk'], ['sky', 'dusk'], ['storm', 'storm'], ['racket', 'storm'], ['count', 'dawn'], ['end', 'dawn']];
export const SHOTS = IDS.map(([id, light], i) => ({ id, a: i * N, b: i * N + N - 1, light }));
export const TOTAL = IDS.length * N;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));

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
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- máy quay ----------
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: Math.round(s.a + u * n), pos, look, fov, ...o })); };
const CAMS = {
  hook: K('hook', [[0, [-5.3, 1.5, -6.2], [-6.1, 1.4, -9.6], 36], [0.25, [-5.3, 1.5, -6.0], [-6.1, 1.4, -9.6], 35], [0.7, [-11, 5.6, 5.5], [-6.5, 1.0, -10.5], 44, { ease: 'easeOut' }], [1, [-11.3, 5.8, 6.2], [-6.5, 1.0, -10.5], 43]]),
  past: K('past', [[0, [-33, 1.2, -6.5], [-33, 1.9, -12.5], 44], [1, [-33.4, 1.2, -7.2], [-33, 2.1, -12.5], 42, { roll: -5 }]]),
  lord: K('lord', [[0, [0, 1.7, -0.4], [0, 1.5, -6.6], 46], [1, [0, 1.68, -1.0], [0, 1.5, -6.6], 44]]),
  proper: K('proper', [[0, [6.9, 1.5, -5.6], [5.9, 1.2, -9.7], 42], [1, [6.6, 1.5, -6.0], [5.9, 1.2, -9.7], 40]]),
  gaps: K('gaps', [[0, [-8.0, 1.0, -12.3], [-8.0, 0.9, -6.5], 52], [1, [-8.4, 1.0, -11.9], [-8.2, 0.9, -6.5], 48]]),
  mock: K('mock', [[0, [1.2, 1.5, -4.2], [1.3, 1.35, -9.4], 44], [1, [1.3, 1.5, -4.8], [1.5, 1.4, -9.4], 41]]),
  notes: K('notes', [[0, [-8.4, 2.0, -7.6], [-10.5, 1.0, -10.0], 42], [1, [-8.8, 1.9, -7.9], [-10.5, 1.05, -10.0], 39]]),
  sky: K('sky', [[0, [-4.5, 1.05, -6.3], [-5.3, 1.9, -9.0], 36], [1, [-4.6, 1.0, -6.6], [-5.3, 2.1, -9.0], 33, { roll: 3 }]]),
  storm: K('storm', [[0, [-11.5, 1.6, -3.4], [-8, 1.1, -10], 48], [1, [-10.8, 1.5, -4.4], [-8, 1.1, -10], 45, { roll: -4 }]]),
  racket: K('racket', [[0, [0.7, 1.5, -1.4], [-0.1, 1.7, -5], 40], [1, [0.6, 1.5, -1.9], [-0.1, 1.8, -5], 38, { roll: 4 }]]),
  count: K('count', [[0, [-3.6, 1.7, -1.6], [-5.4, 1.1, -8.2], 46], [1, [-3.8, 1.7, -2.3], [-5.4, 1.1, -8.2], 44]]),
  end: K('end', [[0, [9.8, 2.4, -1.8], [6.8, 0.8, -8.8], 48], [1, [9.3, 2.1, -2.8], [6.6, 0.8, -8.8], 45, { roll: 2 }]]),
};
export const camAt = (f) => { const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, {}); c.flash = 0; const k = CAMS[S.id][0].look; c.shadowAt = [Math.round(k[0] / 2) * 2, 0, -7]; return c; };

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), g = f - S.a, D = (p, cinf) => ({ focus: dist(C.pos, p), cinf });
  switch (S.id) {
    case 'hook': return D([-6.1, 1.4, -9.0], lerp(10, 0, M.smooth(ramp(g, 24, 56))));
    case 'past': return D([-33, 1.2, -11.6], 4);
    case 'lord': return D([0, 1.5, -6.4], 6);
    case 'proper': return D([5.8, 1.3, -9.0], 6);
    case 'gaps': return D([-8, 0.9, -10], 7);
    case 'mock': return D([1.9, 1.4, -9.2], 8);
    case 'notes': return D([-10.4, 1.2, -9.8], 6);
    case 'sky': return D([-5.3, 1.6, -9.0], 9);
    case 'storm': return D([-8, 1.1, -8.5], 3);
    case 'racket': return D([-0.1, 1.6, -5], 9);
    case 'count': return D([-4.6, 1.4, -6.6], 4);
    case 'end': return D([7.4, 1.0, -7.4], 3);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- cừu: hai đàn, mỗi đàn 8 con ----------
const LEFT = [[-12.5, -6.8, 0.4], [-11.2, -8.0, -0.6], [-9.8, -6.2, 1.2], [-8.6, -7.6, 0.2], [-7.4, -6.0, -1.0], [-10.6, -4.8, 2.4], [-13.4, -8.4, 0.9], [-12.0, -4.4, -0.3]];
const RIGHT = [[4.2, -6.6, 2.6], [6.0, -7.6, 3.4], [7.6, -6.0, 2.0], [9.2, -7.4, 3.0], [10.8, -6.2, 2.4], [12.4, -7.8, 3.6], [5.2, -4.8, 1.2], [8.6, -4.6, 2.8]];
const dan = (list) => list.map(([x, z, ry], i) => ({ x, z, ry, an: i % 3 === 1 })); // cứ ba con thì một con cúi gặm cỏ
const truoc = (id, k, ben, o = {}) => { const c = CAMS[id][0], dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], L = Math.hypot(dx, dz), d = (o.d || 0.34) * L, hw = d * Math.tan(c.fov * Math.PI / 360) * 0.5625;
  return { k, x: c.pos[0] + dx / L * d + (-dz / L) * ben * hw * (o.m || 0.92), z: c.pos[2] + dz / L * d + (dx / L) * ben * hw * (o.m || 0.92), y: o.y || 0, ry: Math.atan2(dx, dz) + (o.ry || 0), s: o.s || 1 }; };
const TIEN = { lord: [truoc('lord', 'lau', -1, { m: 1.25 })], mock: [truoc('mock', 'lau', -1, { d: 0.4, m: 1.2 })], notes: [truoc('notes', 'lau', 1, { d: 0.45, m: 1.15 })], 
  storm: [truoc('storm', 'coc', 1, { d: 0.26, ry: 1.3, m: 1.05 })], racket: [truoc('racket', 'lau', -1, { d: 0.4, m: 1.2 })], count: [truoc('count', 'da', -1, { d: 0.3, m: 1.35, s: 0.8 })], end: [truoc('end', 'coc', -1, { d: 0.26, ry: -1.2, m: 1.05 })] };
export const worldAt = (f) => {
  const S = shotAt(f), g = f - S.a, L = LIGHTS[S.light], W = { bien: L.bien, troi: { top: L.skyTop, hor: L.skyHor, az: L.az, el: L.el, sun: L.sun, k: L.nangK ?? 1, phan: L.phan }, tien: TIEN[S.id], gio: S.light === 'storm' ? 1 : S.light === 'dusk' ? 0.25 : 0.08, cuu: [...dan(LEFT), ...dan(RIGHT)] };
  switch (S.id) {
    case 'past': W.cuu = [-34.6, -33.2, -31.8, -30.6].map((x, i) => ({ x: x + g * 0.012 * (i + 1), z: EDGE + 0.7 + i * 0.25, ry: 1.2, rz: -0.18 - i * 0.06, y: i === 3 ? Math.max(0, (g - 30) * 0.03) : 0 }));
      W.cuu[3].x += Math.max(0, g - 30) * 0.02; W.cuu[3].z -= Math.max(0, g - 30) * 0.03; W.cuu[3].rz = -0.3 - Math.max(0, g - 30) * 0.04; break;
    case 'proper': W.cuu = [...dan(LEFT), ...dan(RIGHT.filter(([x]) => x > 9))]; break;
    case 'gaps': W.cuu = [[-9.2, -8.2, 1.6], [-8.0, -7.4, -1.6], [-6.9, -8.4, 1.4], [-10.2, -6.4, -1.2], [-7.6, -5.6, 1.9]].map(([x, z, ry]) => ({ x, z, ry })); break;
    case 'storm': W.cuu = [...LEFT.map(([x, z], i) => ({ x: -8.6 + (i % 4) * 0.95 + (i > 3 ? 0.4 : 0), z: -7.6 + (i > 3 ? 1.0 : 0), ry: -Math.PI / 2, nhin: true })), ...dan(RIGHT)]; break;
    case 'count': W.do = 1; break;
    case 'end': W.do = 1; W.cuu = [...dan(LEFT), ...RIGHT.map(([x, z], i) => ({ x: 8.6 - i * 1.15 - g * 0.012, z: -9.1 + (i % 2) * 0.45, y: 0.5, ry: Math.PI, buoc: true }))]; break;
  }
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: (typeof who === 'string' ? who : who.top) + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const cuoi = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const tint = '#ffffff'; // ánh sáng trên nhân vật do shader thẻ lo (charTint của LIGHTS)
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, blink: blinkAt(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': { const set = M.back(ramp(g, 8, 18)); put('shep', { seed: 3, expr: g > 20 ? 'grin' : 'stubborn', R: set > 0.5 ? 'out' : 'lift', prop: set > 0.5 ? null : 'stone', L: 'hip', look: -0.3, facing: -1 }, [-5.75, 0, -9.1]); break; }
    case 'lord': { const pl = g > 26 && g < 46, pr = g >= 46 && g < 66;
      put('lord', { seed: 71, expr: 'stern', L: pl ? 'point' : 'hip', R: pr ? 'point' : 'hang' }, [0, 0, -6.7]);
      put('shep', { seed: 3, expr: 'neutral', R: 'hold', prop: 'crook', facing: 1, look: 0.5 }, [-0.95, 0, -6.0]);
      put('rival', { seed: 22, expr: 'smirk', L: 'hip', facing: -1, look: -0.5 }, [0.95, 0, -6.0]); break; }
    case 'proper': put('rival', { seed: 22, expr: 'grin', R: 'lift', prop: 'trowel', L: 'hip' }, [5.1, 0, -9.0]);
      put('lord', { seed: 71, expr: 'happy', L: 'out', facing: -1, look: -0.5, tilt: q(-3 + 2 * Math.sin(g * 0.5), 1) }, [6.5, 0, -9.05]); break;
    case 'gaps': put('shep', { seed: 3, back: true, R: 'lift', prop: 'stone' }, [-8.9, 0, -9.3]); break;
    case 'mock': { const sh = g > 22; put('rival', { seed: 22, expr: sh ? 'laugh' : 'smirk', L: 'out', R: sh ? 'point' : 'hip', facing: -1, look: -0.7, ...(sh ? cuoi(f) : {}) }, [2.1, 0, -9.2]);
      put('shep', { seed: 3, expr: 'squint', R: 'hold', prop: 'stone', facing: 1, look: 0.6 }, [0.25, 0, -8.4]); break; }
    case 'notes': put('mia', { seed: 17, expr: 'happy', R: 'out', prop: 'note', facing: -1, look: -0.5 }, [-10.2, 0, -9.3], { s: 0.7 });
      put('ruby', { seed: 15, expr: 'grin', L: 'out', facing: 1, look: 0.5 }, [-10.9, 0, -10.8], { s: 0.7 });
      put('shep', { seed: 3, expr: 'neutral', L: 'cross', R: 'cross' }, [-12.6, 0, -8.6]); break;
    case 'sky': put('shep', { seed: 3, expr: 'squint', R: 'hold', prop: 'crook', look: 0.2, headTilt: -8 }, [-5.3, 0, -9.0]); break;
    case 'storm': put('shep', { seed: 3, expr: 'stubborn', R: 'hold', prop: 'crook', L: 'cheek', facing: 1, tilt: q(5 + 2 * Math.sin(g * 0.8), 1) }, [-10.4, 0, -6.6]); break;
    case 'racket': { const um = g >= 45, fl = g >= 62;
      put('tom', { seed: 12, expr: um ? (fl ? 'shock' : 'nervous') : 'smile', R: 'lift', prop: um ? 'umbrella' : 'racket', flip: fl ? 1 : 0, L: fl ? 'cheek' : 'hip', tilt: um ? q(8 + 3 * Math.sin(g * 0.9), 1) : 0, bob: fl ? q(-0.03 * Math.abs(Math.sin(g * 0.5)), 3) : 0 }, [-0.1 + (fl ? (g - 62) * 0.02 : 0), 0, -5]); break; }
    case 'count': put('shep', { seed: 3, expr: g > 50 ? 'grin' : 'neutral', R: 'point', L: 'hold', prop: 'crook', facing: -1, look: -0.5, headTilt: q(3 * Math.sin(g * 0.35), 1) }, [-4.3, 0, -6.2]); break;
    case 'end': put('rival', { seed: 22, expr: 'shock', L: 'cheek', R: 'cheek', facing: 1, look: 0.6 }, [7.9, 0, -6.4]);
      put('lord', { seed: 71, expr: 'shock', L: 'hip' }, [9.1, 0, -6.0]); break;
  }
  return out;
};

// ---------- hiệu ứng 2D: gió, mưa ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const gio = (cx, z, n, s = 2.2) => { for (let i = 0; i < n; i++) { const t = q(((g * 0.05 + i * 0.37) % 1), 2); out.push(FX('gio' + i % 3 + t, (p) => T.fxGio(p, t), [cx + (i - n / 2) * 2.3, 0.2, z + (i % 2) * 1.4], s, { alpha: 0.75 })); } };
  if (S.id === 'storm') gio(-8, -9.2, 5); if (S.id === 'racket') gio(0, -4.2, 3, 1.8); if (S.id === 'past') gio(-33, -10.5, 4);
  return out;
};
