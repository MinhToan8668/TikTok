// Phim 09 "He burned his own land" — dựng theo giọng đọc tự động work/voice09.wav, mốc chữ ở work/tu09.json.
// Nhịp học từ mẫu: mỗi câu một hình, máy quay đổi khung mỗi 2–3 giây, lia nối cảnh cùng ánh sáng, chớp sáng khi đổi thời điểm.
import { M, camFromKeys, blinkAt, q, lerp, ramp } from '../motion.js';
import { NZ, DAI, WX } from './world.js';

export const FPS = 30;
const F = (s) => Math.round(s * 30);
const CUT = [['hook', 0, 'dusk'], ['smoke', 3.64, 'day'], ['both', 8.76, 'day'], ['wall', 10.92, 'day'], ['match', 19.44, 'dusk'], ['mock', 25.86, 'dusk'], ['kids', 30.52, 'dusk'], ['porch', 32.28, 'dusk'],
  ['orange', 35.66, 'night'], ['stop', 39.88, 'night'], ['guest', 44.5, 'night'], ['cook', 49.86, 'night'], ['bright', 53.36, 'night'], ['gold', 56.7, 'dawn'], ['bucket', 59.04, 'dawn']];
const KET = 63.2;
export const SHOTS = CUT.map(([id, t, light], i) => ({ id, a: F(t), b: F(i + 1 < CUT.length ? CUT[i + 1][1] : KET) - 1, light }));
export const TOTAL = F(KET);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const sm = (t, a, b) => M.smooth(ramp(t, a, b));

export const LIGHTS = {
  day: { expo: 1.25, ink: 0.55, az: 20, el: 48, lit: [1.3, 1.24, 1.1], shade: [0.42, 0.42, 0.6], shadeLift: [0.02, 0.025, 0.05], charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96],
    sky: '#dcecff', ground: '#b49a78', hemi: 1.6, sun: '#fff3e0', sunI: 3.4, fog: '#b8d0ec', fogNear: 60, fogFar: 1100, skyTop: '#3373cc', skyMid: '#6a9fe0', skyHor: '#b8d0ec', sat: 1.14, tintS: [0.004, 0.0, 0.012], curve: 0.18, vig: 0.2, shadowExt: 20,
    bien: ['#06325c', '#1a7fa6', '#f4fbff'], nangK: 1.0 },
  dusk: { expo: 1.5, ink: 0.55, az: -78, el: 9, lit: [1.5, 0.92, 0.5], shade: [0.3, 0.29, 0.5], shadeLift: [0.03, 0.04, 0.1], term: 0.07, charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95],
    sky: '#d8b0b8', ground: '#8a6a60', hemi: 2.1, sun: '#ffab5e', sunI: 4.6, fog: '#efb489', fogNear: 60, fogFar: 700, skyTop: '#8a6f8a', skyMid: '#e8967c', skyHor: '#ffc47c', sunDisc: '#ffcf9e', sunSize: 0.0035, sat: 1.12, tintS: [0.0, 0.004, 0.03], tintH: [0.03, 0.012, 0.0], curve: 0.25, vig: 0.26, shadowExt: 22,
    bien: ['#14274a', '#3a5a8a', '#ffe8d0'], nangK: 1.6, phan: 0.6 },
  night: { expo: 1.4, ink: 0.5, az: -90, el: 13, lit: [1.25, 0.66, 0.36], shade: [0.15, 0.17, 0.42], shadeLift: [0.01, 0.015, 0.05], term: 0.07, charTint: [1.0, 0.7, 0.48], charShade: 0.7, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.7, 0.72, 1.0],
    sky: '#4a4a82', ground: '#3a2a30', hemi: 1.25, sun: '#ff9a4a', sunI: 3.2, fog: '#3a2238', fogNear: 30, fogFar: 520, skyTop: '#090c2a', skyMid: '#3c2050', skyHor: '#ff7a2a', sat: 1.12, tintS: [0.0, 0.003, 0.03], tintH: [0.03, 0.01, 0.0], curve: 0.25, vig: 0.36, shadowExt: 24 },
  dawn: { expo: 1.5, ink: 0.55, az: -104, el: 11, lit: [1.42, 1.02, 0.7], shade: [0.36, 0.33, 0.54], shadeLift: [0.03, 0.035, 0.08], term: 0.07, charTint: [1.0, 0.84, 0.66], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.86, 0.82, 0.96],
    sky: '#ffd8c8', ground: '#8a7a70', hemi: 2.1, sun: '#ffc890', sunI: 4.0, fog: '#ffd0b0', fogNear: 60, fogFar: 700, skyTop: '#7f8fd0', skyMid: '#f0a890', skyHor: '#ffcfa0', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, tintS: [0.0, 0.003, 0.022], tintH: [0.025, 0.012, 0.0], curve: 0.22, vig: 0.22, shadowExt: 22,
    bien: ['#143a66', '#3f7fa6', '#fff2e2'], nangK: 0.9, phan: 0.5 },
};
// bản vẽ tay không qua tone map ACES nên hạ độ sáng mặt nắng để màu không cháy
export const lightFor = (S) => { const L = { ...LIGHTS[S.light] }; if (S.light !== 'night') L.lit = L.lit.map((v) => v * 0.84); return L; };

// ---------- máy quay ----------
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: typeof u === 'string' ? F(+u.slice(1)) : Math.round(s.a + u * n), pos, look, fov, ...o })); };
const ZD = NZ - DAI / 2; // tâm dải đất đốt trước
const CAMS = {
  hook: K('hook', [[0, [-2.3, 1.35, -7.3], [-3.3, 1.3, -10.3], 36], ['s1.5', [-2.3, 1.35, -7.1], [-3.3, 1.3, -10.3], 35], ['s2.2', [-0.6, 2.9, -4.4], [-6.5, 0.6, -12.2], 46, { ease: 'easeOut' }], [1, [-0.4, 3.1, -4.0], [-6.5, 0.6, -12.2], 45]]),
  smoke: K('smoke', [[0, [-6, 3.0, 4.0], [10, 22, -330], 40], ['s6.3', [-6, 3.0, 3.4], [10, 20, -330], 38], ['s6.9', [-5.6, 1.5, -1.6], [-7.5, 1.3, -5.2], 38, { ease: 'easeOut' }], [1, [-5.7, 1.5, -1.9], [-7.5, 1.3, -5.2], 37]]),
  both: K('both', [[0, [5.6, 1.5, -1.6], [7.5, 1.3, -5.2], 38], [1, [5.7, 1.5, -1.9], [7.5, 1.3, -5.2], 37]]),
  wall: K('wall', [[0, [5.7, 1.5, -1.9], [7.5, 1.3, -5.2], 37], ['s12.6', [5.8, 1.5, -2.1], [7.5, 1.3, -5.2], 36], ['s13.1', [6.4, 1.6, -4.4], [6.2, 1.7, -9.6], 46, { ease: 'easeOut' }], ['s13.7', [6.4, 1.6, -4.6], [6.2, 1.7, -9.6], 45],
    ['s14.2', [7.3, 0.5, -5.6], [6.8, 2.6, -9.6], 54, { ease: 'easeOut', roll: -4 }], ['s14.9', [7.3, 0.5, -5.7], [6.8, 2.7, -9.6], 53, { roll: -4 }], ['s15.4', [10.9, 1.6, -4.6], [11.6, 1.6, -9.4], 46, { ease: 'easeOut' }], ['s16.9', [11.0, 1.6, -4.9], [11.6, 1.6, -9.4], 45],
    ['s17.9', [11.2, 1.6, -5.4], [11.6, 1.6, -9.4], 42], ['s18.4', [9, 4.4, -0.4], [9, 1.5, -9.6], 50, { ease: 'easeOut' }], [1, [9, 4.6, 0.0], [9, 1.5, -9.6], 49]]),
  match: K('match', [[0, [-2.3, 1.4, -6.3], [-3.2, 1.38, -9.0], 34], ['s20.5', [-2.3, 1.4, -6.5], [-3.2, 1.38, -9.0], 33], ['s21.0', [-1.4, 1.5, -7.4], [-3.4, 1.2, -10.4], 40, { ease: 'easeOut' }], ['s22.0', [-1.4, 1.5, -7.6], [-3.4, 1.2, -10.4], 39],
    ['s22.6', [-0.5, 1.9, -11.0], [-8, 0.6, ZD], 46, { ease: 'easeOut' }], ['s23.6', [-0.7, 1.9, -11.0], [-9, 0.6, ZD], 45], ['s24.2', [-9, 8.2, -5.0], [-9, 0, ZD], 46, { ease: 'easeOut' }], [1, [-9, 8.6, -4.6], [-9, 0, ZD], 45]]),
  mock: K('mock', [[0, [-1.4, 1.6, -6.4], [2.9, 3.0, -9.3], 42], ['s27.4', [-1.3, 1.6, -6.6], [2.9, 3.0, -9.3], 40], ['s27.9', [0.6, 2.2, -7.2], [3.0, 3.25, -9.2], 34, { ease: 'easeOut', roll: 3 }], [1, [0.7, 2.2, -7.3], [3.0, 3.25, -9.2], 33, { roll: 3 }]]),
  kids: K('kids', [[0, [-6, 5.2, -6.0], [-6, 0.5, ZD - 0.4], 50], [1, [-6, 4.8, -6.4], [-6, 0.5, ZD - 0.4], 48]]),
  porch: K('porch', [[0, [-9.9, 1.62, 5.4], [-10.6, 1.6, 8.3], 34], ['s33.2', [-9.9, 1.62, 5.2], [-10.6, 1.6, 8.3], 33], ['s33.8', [-7.2, 1.9, 2.2], [-9.4, 1.6, 9], 46, { ease: 'easeOut' }], [1, [-7.0, 1.9, 1.8], [-9.4, 1.6, 9], 45]]),
  orange: K('orange', [[0, [-10.5, 2.3, 6.4], [-4, 9, -150], 46], ['s37.6', [-10.4, 2.3, 6.0], [-4, 8, -150], 44], ['s38.1', [-12, 3.6, -7], [-4, 2.5, -60], 42, { ease: 'easeOut' }], [1, [-12, 3.4, -8.5], [-4, 2.0, -60], 40, { roll: -3 }]]),
  stop: K('stop', [[0, [-0.8, 1.3, -12.6], [-10, 1.0, -15.9], 46], ['s41.3', [-1.0, 1.3, -12.8], [-10, 1.0, -15.9], 44], ['s41.8', [-3.4, 1.0, -13.0], [-7, 1.1, -15.9], 38, { ease: 'easeOut', roll: -3 }], ['s43.0', [-3.5, 1.0, -13.1], [-7, 1.0, -15.9], 37, { roll: -3 }], [1, [-3.6, 0.8, -13.3], [-7, 0.6, -15.9], 35, { roll: -2 }]]),
  guest: K('guest', [[0, [-14, 3.0, -8.6], [-6, 0.3, -15.6], 48], ['s45.9', [-13.6, 2.9, -8.8], [-6, 0.3, -15.6], 46], ['s46.4', [8, 9.5, -7.5], [8, 0, -13], 46, { ease: 'easeOut' }], ['s47.3', [8, 9.2, -7.5], [8, 0, -12.6], 45], ['s47.9', [-9.9, 1.62, 5.5], [-10.6, 1.6, 8.3], 33, { ease: 'easeOut' }], [1, [-9.9, 1.62, 5.3], [-10.6, 1.6, 8.3], 32]]),
  cook: K('cook', [[0, [9.6, 1.5, -4.2], [7.8, 2.1, -9.6], 46], ['s51.2', [9.5, 1.5, -4.5], [7.8, 2.1, -9.6], 44], ['s51.7', [8.9, 1.5, -6.0], [8.0, 1.5, -8.0], 34, { ease: 'easeOut' }], [1, [8.9, 1.5, -6.1], [8.0, 1.5, -8.0], 33]]),
  bright: K('bright', [[0, [4.5, 2.2, -2.5], [9, 2.3, -9.6], 46], ['s54.9', [4.4, 2.2, -2.2], [9, 2.3, -9.6], 45], ['s55.5', [-3, 7.5, 9], [8, 2, -9.6], 48, { ease: 'easeOut' }], [1, [-3.4, 8.0, 10], [8, 2, -9.6], 47]]),
  gold: K('gold', [[0, [-5.4, 1.5, -0.8], [-7.5, 1.3, -5.2], 40], [1, [-5.6, 1.5, -1.3], [-7.5, 1.3, -5.2], 37]]),
  bucket: K('bucket', [[0, [6.0, 1.5, -1.4], [7.6, 1.25, -5.2], 38], ['s60.7', [6.1, 1.5, -1.7], [7.6, 1.25, -5.2], 37], ['s61.4', [0, 11, 7.5], [0, 0, -5.5], 58, { ease: 'easeOut' }], [1, [0, 11.6, 8.2], [0, 0, -5.5], 57]]),
};
const camOf = (S, f) => camFromKeys(CAMS[S.id], f, {});
const NOI = 5; // số khung mỗi bên cho cú lia nối hai cảnh cùng ánh sáng (mẫu: lia nhanh thay cho cắt cứng)
const noi = (A, B, t, dau) => { const a = camOf(A, A.b - NOI), b = camOf(B, B.a + NOI), e = t * t * t * (t * (6 * t - 15) + 10), w = Math.sin(Math.PI * t);
  return { pos: a.pos.map((v, k) => lerp(v, b.pos[k], e)), look: a.look.map((v, k) => lerp(v, b.look[k], e)), fov: lerp(a.fov, b.fov, e) + 7 * w, roll: lerp(a.roll || 0, b.roll || 0, e) + 5 * w * dau, flash: 0 }; };
export const camAt = (f) => { const S = shotAt(f), i = SHOTS.indexOf(S), g = f - S.a, tr = SHOTS[i - 1], sau = SHOTS[i + 1]; let c = camOf(S, f); c.flash = 0;
  if (sau && sau.light === S.light && f > S.b - NOI) c = noi(S, sau, (f - (S.b - NOI)) / (2 * NOI + 1), i % 2 ? 1 : -1);
  else if (tr && tr.light === S.light && g < NOI) c = noi(tr, S, (f - (tr.b - NOI)) / (2 * NOI + 1), (i - 1) % 2 ? 1 : -1);
  else if (tr && tr.light !== S.light && g < 10) { const k = Math.pow(1 - g / 10, 3); c.fov *= 1 + 0.18 * k; c.roll = (c.roll || 0) + 5 * k; c.flash = g < 4 ? 0.75 * (1 - g / 4) : 0; }
  const k = CAMS[S.id][0].look; c.shadowAt = [Math.max(-14, Math.min(14, Math.round(k[0] / 2) * 2)), 0, Math.max(-12, Math.min(6, Math.round(k[2] / 2) * 2))]; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look); return { focus: Math.min(d, 40), cinf: d > 30 ? 0 : S.id === 'hook' && f < F(1.6) ? 9 : 5 }; };

// ---------- thế giới theo thời gian ----------
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, dem = S.light === 'night', W = { khoi: dem ? 0 : 1, tuong: 1, uot: 1, dai: 1, chu: t >= 30.52, den: S.light !== 'day' && S.light !== 'dawn', chay: 0, truoc: 0, quang: [] };
  switch (S.id) {
    case 'hook': W.dai = 0.3 + 0.25 * sm(t, 0.3, 3.6); W.quang = [{ x: -0.9 - 18.6 * W.dai, z: ZD, w: 9, h: 7, k: 0.8 }]; break;
    case 'smoke': case 'both': W.tuong = 0; W.uot = 0; W.dai = 0; break;
    case 'wall': W.dai = 0; W.tuong = t < 12.9 ? 0 : 0.12 + 0.88 * sm(t, 12.9, 14.9); W.uot = sm(t, 15.6, 17.6); W.thang = true; break;
    case 'match': W.dai = sm(t, 22.2, 25.0); W.thang = true; if (t > 22.1 && t < 25.4) W.quang = [{ x: -0.9 - 18.6 * W.dai, z: ZD, w: 10, h: 7.5, k: 0.85 }]; break;
    case 'mock': case 'kids': case 'porch': W.thang = true; break;
    case 'orange': W.chay = 0.12 + 0.68 * sm(t, 37.0, 39.88); W.ray = 0.55 + 0.35 * sm(t, 35.7, 37.5); break;
    case 'stop': W.chay = 0.8 + 0.2 * sm(t, 39.88, 41.2); W.ray = 0.9 - 0.5 * sm(t, 43.0, 44.5); W.truoc = 0.0; if (t < 44.2) W.quang = [{ x: -9, z: NZ - DAI - 1.6, w: 26, h: 7, k: 0.8 * (1 - sm(t, 43.0, 44.3)) }]; break;
    case 'guest': W.chay = 1; W.ray = 0.4; W.truoc = 0.75 * sm(t, 45.6, 49.86); W.quang = [{ x: 12, z: NZ - DAI - 0.3 + (DAI + 0.1) * W.truoc, w: 30, h: 6, k: 0.8 }]; break;
    case 'cook': W.chay = 1; W.ray = 0.45; W.truoc = 0.75 + 0.25 * sm(t, 49.86, 52.5); W.quang = [{ x: 9, z: NZ - 1.2, w: 26, h: 6, k: 0.85 }, { x: 8, z: NZ + 1.5, w: 10, h: 5, k: 0.35 }]; break;
    case 'bright': W.chay = 1; W.ray = 0.5; W.truoc = 1; W.uot = 1 - sm(t, 53.4, 54.4); W.tuongChay = sm(t, 55.0, 56.6) * 0.8; W.quang = [{ x: 10, z: NZ + 1.6, w: 24, h: 9, k: 0.35 + 0.55 * sm(t, 55.0, 55.8) }, { x: 9, z: NZ - 1.2, w: 26, h: 6, k: 0.6 }]; break;
    case 'gold': case 'bucket': W.chay = 1; W.truoc = 1; W.tuongChay = 1; W.tuongTan = true; W.hxChay = true; W.khoi = 0; break;
  }
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: (typeof who === 'string' ? who : who.top) + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const cuoi = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
const DAN_LANG = [['bill', 31], ['mae', 41], ['sam', 51], ['nina', 61], ['leo', 71], ['lily', 81]];
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30, tint = '#ffffff';
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, blink: blinkAt(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  const xo = (x, z, i, cao = 0) => { const [ten, seed] = DAN_LANG[i % 6], nem = Math.floor((g + i * 7) / 11) % 2; put(ten, { seed, expr: 'smile', R: nem ? 'lift' : 'out', prop: 'bucket', L: 'hip', facing: i % 2 ? 1 : -1, look: 0 }, [x, cao, z]); };
  switch (S.id) {
    case 'hook': put('farmer', { seed: 3, expr: t > 0.9 ? 'grin' : 'stubborn', R: 'out', prop: 'torch', L: 'hip', facing: -1, look: -0.4 }, [-3.3, 0, -10.3]); break;
    case 'smoke': put('farmer', { seed: 3, expr: 'nervous', L: 'eyes', R: 'hang', facing: 1, look: 0.4, headTilt: -6 }, [-7.5, 0, -5.2]); break;
    case 'both': put('neigh', { seed: 22, expr: 'nervous', L: 'cheek', R: 'hang', facing: -1, look: -0.4, headTilt: -6 }, [7.5, 0, -5.2]); break;
    case 'wall': { if (t < 13.0) { const nghi = t > 11.6; put('neigh', { seed: 22, expr: nghi ? 'grin' : 'nervous', R: nghi ? 'up' : 'hang', L: nghi ? 'hip' : 'cheek', facing: -1, look: -0.2 }, [7.5, 0, -5.2]); }
      else if (t < 15.2) { const k = Math.floor(g / 7) % 2; put('neigh', { seed: 22, expr: 'grin', R: k ? 'lift' : 'out', prop: 'hammer', L: 'hip', facing: -1 }, [6.9, 0, -8.7]); }
      else if (t < 18.2) { xo(10.3, -8.3, 0); xo(11.6, -8.6, 1); xo(12.9, -8.3, 2); }
      else { for (let i = 0; i < 6; i++) xo(4.4 + i * 1.9, -8.4 + (i % 2) * 0.5, i); put('neigh', { seed: 22, expr: 'happy', R: 'thumb', L: 'hip' }, [9, 0, -6.2]); } break; }
    case 'match': { const z = t < 20.6 ? -9.0 : lerp(-9.0, -10.3, sm(t, 20.6, 21.9)), dot = t >= 22.2, x = dot ? lerp(-3.3, -5.6, sm(t, 22.2, 24.0)) : -3.3;
      put('farmer', { seed: 3, expr: dot ? 'stubborn' : 'squint', R: 'out', prop: 'torch', L: 'hip', facing: -1, look: dot ? -0.5 : 0, step: t >= 20.6 && t < 21.9 ? q(Math.sin(g * 0.7), 1) : 0 }, [x, 0, z]); break; }
    case 'mock': { const sh = t >= 27.5; put('neigh', { seed: 22, expr: sh ? 'laugh' : 'smirk', L: 'out', R: sh ? 'point' : 'hip', facing: -1, look: -0.7, ...(sh ? cuoi(f) : {}) }, [3.0, 1.95, -9.05]);
      put('farmer', { seed: 3, back: true, R: 'hold', prop: 'torch', L: 'hip' }, [-2.2, 0, -8.6]); break; }
    case 'kids': { const k = Math.floor(g / 8) % 2; put('mia', { seed: 17, expr: 'happy', R: k ? 'out' : 'point', facing: -1, look: -0.4 }, [-4.5, 0, -13.7], { s: 0.7 }); put('ruby', { seed: 15, expr: 'grin', L: k ? 'point' : 'out', facing: 1, look: 0.4 }, [-7.5, 0, -13.8], { s: 0.7 }); break; }
    case 'porch': put('farmer', { seed: 3, expr: t < 33.3 ? 'stubborn' : 'neutral', R: 'hold', prop: 'sack', L: 'hip', look: 0.1 }, [-10.6, 0.24, 8.3]); break;
    case 'orange': put('farmer', { seed: 3, back: true, R: 'hold', prop: 'sack', L: 'hip' }, [-10.6, 0.24, 8.3]); break;
    case 'guest': if (t >= 47.6) put('farmer', { seed: 3, expr: t > 48.8 ? 'smirk' : 'neutral', R: 'hold', prop: 'sack', L: 'hip', look: 0.1 }, [-10.6, 0.24, 8.3]); break;
    case 'cook': put('neigh', { seed: 22, expr: t > 51.4 ? 'shock' : 'nervous', R: 'hold', prop: 'bucket', L: 'cheek', facing: 1, look: 0.2, tilt: q(2 * Math.sin(g * 0.9), 1) }, [8.0, 0, -7.9]); break;
    case 'bright': { const chay = t > 55.2; put('neigh', { seed: 22, expr: 'shock', R: 'lift', prop: 'bucket', L: 'cheek', facing: chay ? -1 : 1, look: chay ? -0.5 : 0.3, step: chay ? q(Math.sin(g * 0.9), 1) : 0, bob: q(0.03 * Math.abs(Math.sin(g * 0.6)), 3) }, [8.0 - (chay ? (t - 55.2) * 2.2 : 0), 0, -6.5 + (chay ? (t - 55.2) * 1.5 : 0)]); break; }
    case 'gold': put('farmer', { seed: 3, expr: t > 57.9 ? 'grin' : 'neutral', L: 'cross', R: 'cross', facing: 1, look: 0.3 }, [-7.5, 0, -5.2]); break;
    case 'bucket': put('neigh', { seed: 22, expr: 'nervous', R: 'hold', prop: 'bucket', L: 'hang', facing: -1, look: -0.3, headTilt: 8 }, [7.6, 0, -5.2]);
      if (t > 61.2) put('farmer', { seed: 3, expr: 'grin', R: 'wave', L: 'hip', facing: 1, look: 0.5 }, [-6.5, 0, -3.5]); break;
  }
  return out;
};

// ---------- hiệu ứng 2D: lửa, khói, hơi nước, nước hắt, gió ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
// ngọn lửa hoạt hình: ba lớp lưỡi lửa (đỏ cam có viền, cam, vàng), ng = độ nghiêng theo gió
const veLua = (p, ph, ng = 0) => { const g = p.g; g.save(); g.translate(300, 985); g.transform(1, 0, -ng, 1, 0, 0); g.lineJoin = 'round';
  const lop = (k, mau, vien) => { for (let i = 0; i < 5; i++) { const x = (i - 2) * 105 * k, b = (70 + (i % 2) * 22) * k, h = (520 + 330 * Math.abs(Math.sin(i * 2.3 + ph * 6.283))) * k * (1 - Math.abs(i - 2) * 0.16), sw = 46 * Math.sin(ph * 6.283 + i * 1.7) * k;
      g.beginPath(); g.moveTo(x - b, 0); g.bezierCurveTo(x - b * 1.15, -h * 0.45, x + sw - b * 0.25, -h * 0.72, x + sw, -h); g.bezierCurveTo(x + sw + b * 0.35, -h * 0.6, x + b * 1.15, -h * 0.4, x + b, 0); g.closePath();
      if (vien) { g.lineWidth = 16; g.strokeStyle = '#7a2418'; g.stroke(); } g.fillStyle = mau; g.fill(); } };
  lop(1, '#ff5a1e', true); lop(1, '#ff5a1e', false); lop(0.68, '#ff9a1e', false); lop(0.38, '#ffe066', false); g.restore(); };
const veKhoi = (p, ph, mau = '#6a6470') => { const g = p.g; g.save(); for (let i = 0; i < 6; i++) { const u = (ph + i / 6) % 1, y = 960 - u * 860, r = 46 + u * 95, x = 300 + Math.sin(u * 5 + i * 2.1) * 90; g.globalAlpha = 0.85 * (1 - u) ** 0.7; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fillStyle = mau; g.fill(); } g.restore(); };
const veNuoc = (p, ph) => { const g = p.g; g.save(); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (ph + i * 0.11) % 1, x = 90 + u * 420, y = 760 - Math.sin(u * Math.PI) * 430 + (i % 3) * 40; g.globalAlpha = 0.95 - u * 0.4; g.beginPath(); g.ellipse(x, y, 34 - (i % 3) * 8, 22 - (i % 3) * 5, 0.5, 0, 6.3); g.fillStyle = i % 2 ? '#8fd0ff' : '#5aa9e6'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a5a9a'; g.stroke(); } g.restore(); };
const veGio = (p, t, n = 5) => { const g = p.g; g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const y = 150 + ((i * 173) % 700), x = -260 + (((t + i * 0.23) % 1) * 1100), L = 250 + (i * 61) % 170, w = 20 - (i % 3) * 5; g.globalAlpha = 0.92 - (i % 3) * 0.14;
    for (let k = 0; k < 6; k++) { g.lineWidth = Math.max(2, w * (1 - Math.abs(k - 2.5) / 3.2)); g.beginPath(); g.moveTo(x + L * k / 6, y - 26 * Math.sin(Math.PI * k / 6)); g.lineTo(x + L * (k + 1) / 6, y - 26 * Math.sin(Math.PI * (k + 1) / 6)); g.stroke(); } }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30;
  const ph = (i, v = 0.09) => q((g * v + i * 0.37) % 1, 1);                                       // 10 pha cho mỗi ngọn, đổi hình mỗi ~1 khung
  const lua = (x, z, s, i, ng = 0, y = 0) => { if (s < 0.06) return; const a = ph(i), n = q(ng, 1); out.push(FX('lua' + a + '_' + n, (p) => veLua(p, a, n), [x, y, z], q(s, 2))); };
  const hang = (x0, x1, z, n, s, ng = 0, lech = 0.5, y = 0) => { for (let i = 0; i < n; i++) lua(x0 + (x1 - x0) * (i + 0.5) / n, z + ((i * 7) % 3 - 1) * lech, s * (0.75 + 0.25 * ((i * 5) % 4) / 3), i, ng, y); };
  const khoi = (x, y, z, s, i, mau, v = 0.02) => { const a = q((g * v + i * 0.29) % 1, 2); out.push(FX('kh' + mau + a, (p) => veKhoi(p, a, mau), [x, y, z], s, { alpha: 0.85 })); };
  const gio = (cx, z, n, s = 2.2) => { for (let i = 0; i < n; i++) { const a = q(((g * 0.045 + i * 0.37) % 1), 2); out.push(FX('vg' + i % 3 + a, (p) => veGio(p, a), [cx + (i - n / 2) * 2.6, 0.3, z + (i % 2) * 1.4], s, { alpha: 0.85 })); } };
  const zl = (chay) => -85 + (NZ - DAI - 0.3 + 85) * chay;
  switch (S.id) {
    case 'hook': { const d = 0.3 + 0.25 * sm(t, 0.3, 3.6), xe = -0.9 - 18.6 * d; hang(xe - 0.6, xe + 4.2, ZD, 4, 0.75, 0.15, 1.3); lua(-4.2, ZD + 1.7, 0.42, 9, 0.15); khoi(xe + 2, 1.2, ZD - 1, 1.6, 0, '#6a6470'); break; }
    case 'smoke': if (t > 4.9 && t < 6.8) gio(-2, -6, 4, 2.4); break;
    case 'wall': if (t >= 15.6 && t < 18.2) for (let i = 0; i < 3; i++) { const a = q((g * 0.06 + i * 0.33) % 1, 2); out.push(FX('nc' + a, (p) => veNuoc(p, a), [10.5 + i * 1.3, 0.6, -9.1], 1.0)); } break;
    case 'match': if (t >= 22.2) { const d = sm(t, 22.2, 25.0), xe = -0.9 - 18.6 * d, tat = 1 - sm(t, 25.0, 25.7); hang(xe - 0.4, Math.min(-1.2, xe + 5.5), ZD, 5, 0.8 * tat, 0.15, 1.5); khoi(xe + 2.5, 1.0, ZD - 0.8, 1.7, 0, '#6a6470'); khoi(xe + 5, 0.6, ZD + 0.6, 1.3, 1, '#6a6470'); } break;
    case 'mock': khoi(-8, 0.2, ZD, 1.5, 0, '#8a848e'); khoi(-13, 0.2, ZD - 0.6, 1.3, 1, '#8a848e'); break;
    case 'orange': { const z = zl(0.12 + 0.68 * sm(t, 37.0, 39.88)); hang(-34, 34, z, 15, 2.6, 0.22, 2.0); for (let i = 0; i < 5; i++) khoi(-28 + i * 14, 3, z - 8, 5.5, i, '#3a3040'); break; }
    case 'stop': { const z = zl(0.8 + 0.2 * sm(t, 39.88, 41.2)) - 0.5, nghieng = t < 41.7 ? 0.22 : t < 42.3 ? 0.55 : t < 43.0 ? 0.05 : 0.1, lon = t < 43.0 ? 1.15 : 1.15 * (1 - sm(t, 43.0, 44.3));
      hang(-19, -1.4, z, 8, lon, nghieng, 0.5); hang(1.4, 22, z + 0.4, 6, 1.3, 0.22, 0.6); if (t > 43.0) for (let i = 0; i < 4; i++) khoi(-16 + i * 4.4, 0.2, z, 1.5, i, '#8a848e'); break; }
    case 'guest': { const tk = 0.75 * sm(t, 45.6, 49.86), z = NZ - DAI - 0.3 + (DAI + 0.1) * tk; if (t < 47.7) { hang(1.6, 24, z, 8, 1.2, 0.22, 0.5); for (let i = 0; i < 4; i++) khoi(-16 + i * 4.4, 0.2, NZ - DAI - 1.2, 1.4, i, '#8a848e'); } break; }
    case 'cook': { hang(1.5, 19, NZ - 1.5, 7, 2.6, 0.2, 0.4, 1.6); for (let i = 0; i < 5; i++) khoi(3 + i * 3.2, 2.4, NZ + 0.25, 1.3, i, '#f4f6fa', 0.03); break; }
    case 'bright': { hang(1.5, 19, NZ - 1.5, 7, 2.6, 0.2, 0.4, 1.6); const k = sm(t, 54.9, 55.8); if (t < 55.3) for (let i = 0; i < 6; i++) khoi(2.5 + i * 2.9, 2.2, NZ + 0.25, 1.5, i, t < 54.5 ? '#f4f6fa' : '#6a6470', 0.035);
      hang(1.4, 19, NZ + 0.2, 9, 2.3 * k, 0.12, 0.05); if (k > 0.5) for (let i = 0; i < 4; i++) khoi(3 + i * 4.5, 5, NZ - 1, 3.2, i, '#3a3040'); break; }
    case 'bucket': case 'gold': for (let i = 0; i < 3; i++) khoi(4 + i * 5.5, 0.1, NZ - 0.2 + (i % 2) * 5, 1.4, i, '#8a848e', 0.012); break;
  }
  return out;
};
