// Phim 12 "Ladder Man" — dựng theo giọng đọc tự động work/voice12.wav, mốc chữ ở work/tu12.json.
// Nhịp như phim 09: mỗi câu một hình, máy quay đổi khung 2–3 giây, lia nối cảnh cùng ánh sáng, chớp sáng khi đổi ánh sáng.
import { M, camFromKeys, blinkAt, q, lerp, ramp } from '../motion.js';
import { BO_DAO, LAN_TA, LAN_DT } from './world.js';

export const FPS = 30;
const F = (s) => Math.round(s * 30);
const CUT = [['hook', 0, 'sang'], ['bell', 4.64, 'sang'], ['thin', 9.92, 'sang'], ['rival', 12.18, 'day'], ['sled', 13.88, 'day'], ['gear', 16.04, 'day'], ['walk', 18.2, 'day'],
  ['ladder', 19.72, 'day'], ['worm', 21.12, 'day'], ['yell', 24.8, 'day'], ['kids', 27.7, 'day'], ['swim', 29.56, 'day'], ['noon', 32.06, 'day'],
  ['sing', 33.24, 'lanh'], ['cracks', 35.0, 'lanh'], ['weigh', 36.3, 'lanh'], ['step', 38.62, 'lanh'], ['heels', 40.7, 'lanh'], ['cat', 44.04, 'lanh'], ['stomp', 46.64, 'lanh'], ['louder', 48.02, 'lanh'],
  ['ring', 49.16, 'trua'], ['end', 51.46, 'trua']];
const KET = 57.8;
export const SHOTS = CUT.map(([id, t, light], i) => ({ id, a: F(t), b: F(i + 1 < CUT.length ? CUT[i + 1][1] : KET) - 1, light }));
export const TOTAL = F(KET);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const sm = (t, a, b) => M.smooth(ramp(t, a, b));

const TUYET = { sky: '#dfeeff', ground: '#c8d4e4' };
export const LIGHTS = {
  sang: { expo: 1.35, ink: 0.55, az: -70, el: 12, lit: [1.32, 1.04, 0.8], shade: [0.42, 0.44, 0.66], shadeLift: [0.03, 0.035, 0.08], term: 0.07, charTint: [1.0, 0.88, 0.74], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.24, sideTint: [0.86, 0.84, 0.98],
    sky: '#ffe2d0', ground: '#c8c4d4', hemi: 2.0, sun: '#ffd2a0', sunI: 3.8, fog: '#f4d6c8', fogNear: 60, fogFar: 700, skyTop: '#7a9ad8', skyMid: '#e8b8b0', skyHor: '#ffd8b8', sunDisc: '#fff0d0', sunSize: 0.0035, sat: 1.1, tintS: [0.0, 0.004, 0.03], tintH: [0.02, 0.01, 0.0], curve: 0.2, vig: 0.22, shadowExt: 22 },
  day: { expo: 1.2, ink: 0.55, az: 25, el: 32, lit: [1.18, 1.14, 1.08], shade: [0.46, 0.5, 0.7], shadeLift: [0.03, 0.035, 0.06], charTint: [1.0, 0.96, 0.94], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.92, 1.0],
    ...TUYET, hemi: 1.6, sun: '#fff6ea', sunI: 3.2, fog: '#cfe0f2', fogNear: 60, fogFar: 900, skyTop: '#2f6cc4', skyMid: '#6aa2e0', skyHor: '#cfe2f4', sat: 1.12, tintS: [0.0, 0.004, 0.02], curve: 0.16, vig: 0.2, shadowExt: 22 },
  lanh: { expo: 1.15, ink: 0.6, az: 40, el: 24, lit: [0.98, 1.02, 1.1], shade: [0.36, 0.42, 0.64], shadeLift: [0.03, 0.04, 0.07], charTint: [0.92, 0.96, 1.02], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.86, 0.9, 1.0],
    sky: '#c4d0e0', ground: '#9aa8bc', hemi: 1.9, sun: '#e4ecf8', sunI: 2.4, fog: '#aebccf', fogNear: 40, fogFar: 520, skyTop: '#4a5a7a', skyMid: '#7a8aa8', skyHor: '#c0cad8', sat: 0.96, tintS: [0.0, 0.006, 0.03], curve: 0.22, vig: 0.3, shadowExt: 22 },
  trua: { expo: 1.25, ink: 0.55, az: 10, el: 55, lit: [1.22, 1.18, 1.1], shade: [0.5, 0.54, 0.74], shadeLift: [0.03, 0.035, 0.06], charTint: [1.0, 0.97, 0.94], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.92, 0.94, 1.0],
    ...TUYET, hemi: 1.7, sun: '#fffaf0', sunI: 3.4, fog: '#d6e6f6', fogNear: 60, fogFar: 1000, skyTop: '#2466c8', skyMid: '#5aa0ea', skyHor: '#d0e6f8', sat: 1.14, tintS: [0.0, 0.004, 0.018], curve: 0.15, vig: 0.18, shadowExt: 24 },
};
export const lightFor = (S) => { const L = { ...LIGHTS[S.light] }; L.lit = L.lit.map((v) => v * 0.84); return L; };

// ---------- máy quay ----------
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: typeof u === 'string' ? F(+u.slice(1)) : Math.round(s.a + u * n), pos, look, fov, ...o })); };
const RZ = -26; // chỗ băng vỡ dưới chân đối thủ
const CHUONG_Z = BO_DAO - 1.6;
const CAMS = {
  hook: K('hook', [[0, [-6.4, 0.85, -5.6], [-2.5, 0.45, -7.4], 36], ['s1.6', [-6.6, 0.9, -5.8], [-2.5, 0.45, -7.4], 35], ['s2.3', [-7.5, 2.0, -13.5], [-1.2, 1.0, 1.5], 44, { ease: 'easeOut' }], [1, [-7.8, 2.2, -14.0], [-1.2, 1.0, 1.5], 43]]),
  bell: K('bell', [[0, [0.6, 2.6, 4.6], [0, 3.6, CHUONG_Z], 26], ['s7.2', [0.4, 2.8, -6], [0, 3.8, CHUONG_Z], 30, { ease: 'smooth' }], ['s7.7', [2.6, 2.4, -28.5], [0, 4.6, CHUONG_Z], 44, { ease: 'easeOut' }], [1, [2.4, 2.4, -29.2], [0, 4.7, CHUONG_Z], 43]]),
  thin: K('thin', [[0, [2.2, 0.75, -0.4], [0.2, 0.3, -2.4], 42], [1, [2.0, 0.65, -0.7], [0.2, 0.25, -2.4], 38]]),
  rival: K('rival', [[0, [6.6, 1.5, -5.4], [3.4, 1.35, -1.2], 40], [1, [6.2, 1.5, -5.0], [3.4, 1.35, -1.2], 37]]),
  sled: K('sled', [[0, [5.2, 1.2, -4.8], [2.6, 0.5, -2.6], 40], ['s15.2', [4.9, 1.1, -4.6], [2.6, 0.5, -2.6], 38], ['s15.6', [4.3, 0.4, -5.4], [2.5, 0.15, -3.2], 36, { ease: 'easeOut' }], [1, [4.4, 0.4, -5.6], [2.5, 0.15, -3.2], 35]]),
  gear: K('gear', [[0, [6.4, 1.5, -5.0], [3.6, 0.9, -1.8], 44], ['s17.0', [6.2, 1.5, -4.8], [3.6, 0.9, -1.8], 42], ['s17.4', [4.6, 0.3, -3.2], [3.6, 0.25, -1.1], 34, { ease: 'easeOut' }], [1, [4.6, 0.3, -3.3], [3.6, 0.25, -1.1], 33]]),
  walk: K('walk', [[0, [5.4, 1.65, -3.8], [3.6, 1.7, -1.0], 36], [1, [5.2, 1.65, -3.4], [3.6, 1.7, -1.0], 32, { roll: 3 }]]),
  ladder: K('ladder', [[0, [-5.0, 1.6, -3.6], [-2.6, 1.6, 0.9], 40], [1, [-4.7, 1.6, -3.2], [-2.6, 1.6, 0.9], 37]]),
  worm: K('worm', [[0, [-7.2, 1.3, -2.0], [-2.5, 0.4, -1.4], 38], ['s23.0', [-7.2, 1.3, -2.4], [-2.5, 0.4, -1.8], 37], ['s23.5', [-5.5, 3.0, -6.0], [-2.5, 0.2, -1.8], 44, { ease: 'easeOut' }], [1, [-5.6, 3.1, -6.3], [-2.5, 0.2, -1.8], 43]]),
  yell: K('yell', [[0, [5.6, 1.7, -9.6], [2.5, 1.6, -6.0], 40], ['s26.0', [5.4, 1.7, -9.4], [2.5, 1.6, -6.0], 38], ['s26.4', [4.0, 1.75, -8.2], [2.5, 1.85, -6.0], 32, { ease: 'easeOut', roll: 4 }], [1, [3.95, 1.75, -8.1], [2.5, 1.85, -6.0], 31, { roll: 4 }]]),
  kids: K('kids', [[0, [0.4, 1.0, -1.4], [-0.3, 0.75, 2.2], 42], [1, [0.3, 0.95, -1.0], [-0.3, 0.75, 2.2], 38]]),
  swim: K('swim', [[0, [-5.8, 0.85, -11.2], [-2.5, 0.45, -8.4], 36], [1, [-5.5, 0.8, -10.9], [-2.5, 0.45, -8.4], 33]]),
  noon: K('noon', [[0, [0, 3.6, -30.5], [0, 3.55, CHUONG_Z + 1], 34], [1, [0, 3.6, -31.6], [0, 3.55, CHUONG_Z + 1], 30]]),
  sing: K('sing', [[0, [9, 5.2, -9], [0, 0.4, -17.5], 44], [1, [8.6, 4.8, -10], [0, 0.4, -17.5], 42]]),
  cracks: K('cracks', [[0, [4.0, 0.45, -21.0], [2.5, 0.1, -18.4], 40], [1, [3.8, 0.4, -20.6], [2.5, 0.1, -18.4], 37]]),
  weigh: K('weigh', [[0, [0, 5.0, -32], [0, 0.4, -17.8], 50], [1, [0, 4.6, -31], [0, 0.4, -17.8], 48]]),
  step: K('step', [[0, [4.2, 0.55, -23.4], [2.5, 0.5, -20.6], 34], [1, [4.0, 0.5, -23.0], [2.5, 0.45, -20.6], 31]]),
  heels: K('heels', [[0, [-1.4, 1.3, 1.6], [-2.6, 0.9, 5.0], 38], [1, [-1.6, 1.2, 2.0], [-2.6, 0.85, 5.0], 34]]),
  cat: K('cat', [[0, [-8.6, 1.1, 3.2], [-10.0, 0.6, 5.9], 32], [1, [-8.8, 1.0, 3.6], [-10.0, 0.6, 5.9], 28]]),
  stomp: K('stomp', [[0, [6.4, 1.3, -21], [2.5, 0.8, -24.8], 40], [1, [6.0, 1.2, -21.6], [2.5, 0.7, -24.8], 37, { roll: -3 }]]),
  louder: K('louder', [[0, [6.0, 6.5, -38.5], [2.0, 0, -23.5], 44], [1, [5.6, 6.0, -37.5], [2.0, 0, -24.5], 40]]),
  ring: K('ring', [[0, [-4.6, 1.2, -31.0], [-0.4, 0.9, -34.2], 44], ['s50.2', [-4.5, 1.25, -31.2], [-0.4, 1.0, -34.2], 43], ['s50.7', [-4.0, 2.0, -30.6], [0, 4.6, CHUONG_Z], 40, { ease: 'easeOut' }], [1, [-4.0, 2.1, -30.8], [0, 4.7, CHUONG_Z], 39]]),
  end: K('end', [[0, [-3.6, 1.1, -31.4], [-0.4, 0.6, -34.2], 38], ['s53.2', [-3.7, 1.15, -31.6], [-0.4, 0.6, -34.2], 37], ['s54.0', [-4.8, 3.8, -40.5], [1.6, 0, -27], 44, { ease: 'smooth' }], ['s55.0', [-4.6, 3.6, -40], [1.8, 0, -27], 42], [1, [-3.4, 2.4, -37.5], [2.5, -0.1, RZ], 26, { ease: 'smooth' }]]),
};
const camOf = (S, f) => camFromKeys(CAMS[S.id], f, {});
const NOI = 5;
const noi = (A, B, t, dau) => { const a = camOf(A, A.b - NOI), b = camOf(B, B.a + NOI), e = t * t * t * (t * (6 * t - 15) + 10), w = Math.sin(Math.PI * t);
  return { pos: a.pos.map((v, k) => lerp(v, b.pos[k], e)), look: a.look.map((v, k) => lerp(v, b.look[k], e)), fov: lerp(a.fov, b.fov, e) + 7 * w, roll: lerp(a.roll || 0, b.roll || 0, e) + 5 * w * dau, flash: 0 }; };
// chỉ lia nối giữa hai cảnh gần nhau trong không gian, còn lại cắt cứng
const XA = new Set(['bell', 'thin', 'noon', 'heels', 'cat', 'stomp', 'kids', 'swim', 'ladder', 'yell', 'weigh']);
export const camAt = (f) => { const S = shotAt(f), i = SHOTS.indexOf(S), g = f - S.a, tr = SHOTS[i - 1], sau = SHOTS[i + 1]; let c = camOf(S, f); c.flash = 0;
  const lien = (a, b) => a && b && a.light === b.light && !XA.has(b.id);
  if (lien(S, sau) && f > S.b - NOI) c = noi(S, sau, (f - (S.b - NOI)) / (2 * NOI + 1), i % 2 ? 1 : -1);
  else if (lien(tr, S) && g < NOI) c = noi(tr, S, (f - (tr.b - NOI)) / (2 * NOI + 1), (i - 1) % 2 ? 1 : -1);
  else if (tr && tr.light !== S.light && g < 10) { const k = Math.pow(1 - g / 10, 3); c.fov *= 1 + 0.18 * k; c.roll = (c.roll || 0) + 5 * k; c.flash = g < 4 ? 0.75 * (1 - g / 4) : 0; }
  const k = CAMS[S.id][0].look; c.shadowAt = [Math.max(-14, Math.min(14, Math.round(k[0] / 2) * 2)), 0, Math.max(-40, Math.min(8, Math.round(k[2] / 2) * 2))]; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look); return { focus: Math.min(d, 40), cinf: d > 30 ? 0 : 5 }; };

// ---------- vị trí theo thời gian ----------
const zTa = (t) => t < 21.1 ? -7.2 - 0.06 * t : t < 25 ? lerp(-0.6, -2.2, sm(t, 21.1, 24.8)) : t < 32 ? -8 : t < 36.3 ? -15 : t < 46 ? -16.5 : -20;   // our guy (đầu thang)
const zDt = (t) => t < 24 ? 1.2 : t < 28 ? -6 : t < 36.3 ? -18 : t < 38.6 ? -19 : t < 46 ? -20.6 : RZ;                                                          // đối thủ

// ---------- thế giới theo thời gian ----------
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, W = { phut: 40, den: S.light === 'sang', nut: [] };
  const thangTa = (z) => ({ x: LAN_TA, z: z + 0.1 });
  switch (S.id) {
    case 'hook': W.thang = thangTa(zTa(t)); break;
    case 'bell': W.thang = thangTa(-7.4); break;
    case 'thin': W.nut = [{ x: 0.5, z: -2.5, k: 0.08 + 0.12 * sm(t, 10.4, 11.6) }]; break;
    case 'rival': case 'sled': case 'gear': case 'walk': W.xe = { x: LAN_DT, z: -2.8 }; break;
    case 'ladder': W.thang = { x: -1.6, y: 1.83, z: 1.0, rx: -Math.PI / 2 + 0.12 }; W.xe = { x: LAN_DT, z: -0.6 }; break;
    case 'worm': W.thang = thangTa(zTa(t)); W.xe = { x: LAN_DT, z: -0.6 }; break;
    case 'yell': W.xe = { x: LAN_DT, z: -6 + 1.9 }; W.thang = thangTa(-3); break;
    case 'kids': break;
    case 'swim': W.thang = thangTa(-8); break;
    case 'noon': break;
    case 'sing': W.thang = thangTa(-15); W.xe = { x: LAN_DT, z: -18 + 1.9 }; W.nut = [{ x: LAN_DT, z: -18.3, k: 0.25 + 0.35 * sm(t, 33.4, 35) }, { x: LAN_DT + 1.5, z: -16.5, k: 0.2 * sm(t, 34, 35) }]; break;
    case 'cracks': W.xe = { x: LAN_DT, z: -18 + 1.9 }; W.nut = [{ x: LAN_DT, z: -18.4, k: 0.45 + 0.3 * sm(t, 35, 36.3) }, { x: LAN_DT + 1.4, z: -17.0, k: 0.3 }]; break;
    case 'weigh': W.thang = thangTa(-16.5); W.xe = { x: LAN_DT, z: -19 + 1.9 }; W.nut = [{ x: LAN_DT, z: -19.3, k: 0.6 }, { x: LAN_DT + 1.2, z: -18, k: 0.35 }]; break;
    case 'step': W.xe = { x: LAN_DT, z: -20.6 + 1.9 }; W.nut = [{ x: LAN_DT, z: -20.8, k: 0.45 + 0.25 * Math.floor((t - 38.62) * 2.5) / 5 }]; break;
    case 'heels': case 'cat': W.den = false; break;
    case 'stomp': W.xe = { x: LAN_DT, z: RZ + 1.9 }; W.nut = [{ x: LAN_DT, z: RZ - 0.2, k: 0.6 + 0.5 * sm(t, 46.7, 48) }, { x: LAN_DT - 1.5, z: RZ + 1.2, k: 0.4 * sm(t, 47, 48) }, { x: LAN_DT + 1.6, z: RZ - 1.4, k: 0.45 * sm(t, 47.2, 48) }]; break;
    case 'louder': { const vo = t > 48.65; W.thang = thangTa(-31); W.nut = [{ x: LAN_DT, z: RZ, k: 1.2 }, { x: LAN_DT - 1.8, z: RZ + 1.5, k: 0.7 }, { x: LAN_DT + 1.8, z: RZ - 1.6, k: 0.75 }, { x: -0.5, z: -22, k: 0.5 }];
      W.xe = vo ? { x: LAN_DT + 0.9, y: -0.18, z: RZ + 1.1, rx: 0.25, rz: 0.3 } : { x: LAN_DT, z: RZ + 1.9 }; if (vo) W.lo = { x: LAN_DT, z: RZ }; break; }
    case 'ring': W.thang = { x: -0.4, z: BO_DAO + 0.5 }; W.phut = Math.round(lerp(58, 60, sm(t, 49.2, 49.8))); W.lac = t > 49.7; break;
    case 'end': W.thang = { x: -0.4, z: BO_DAO + 0.5 }; W.phut = 60; W.lac = t < 54; W.lo = { x: LAN_DT, z: RZ }; W.xe = { x: LAN_DT + 0.9, y: -0.18 + 0.03 * Math.sin(t * 2), z: RZ + 1.1, rx: 0.25, rz: 0.3 }; W.nut = [{ x: LAN_DT - 1.8, z: RZ + 1.5, k: 0.7 }, { x: LAN_DT + 1.8, z: RZ - 1.6, k: 0.75 }]; break;
  }
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: (typeof who === 'string' ? who : who.top) + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const cuoi = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
const DAN_LANG = [['bill', 31], ['mae', 41], ['sam', 51], ['nina', 61], ['leo', 71], ['lily', 81], ['jan', 91], ['tom', 13]];
// nằm sấp: lật thẻ 90° sao cho đầu chỉ về phía đảo (-z) trên màn hình
const nam = (c, x, z) => { const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], L = Math.hypot(fx, fz) || 1, rX = -fz / L, rZ = fx / L; return (0 * rX + -1 * rZ) > 0 ? -Math.PI / 2 : Math.PI / 2; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30, C = camAt(f);
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, blink: blinkAt(f, o.seed || 3), ...o }, pos, { tint: '#ffffff', ...extra }));
  const ta = (o, x, z) => { const bo = Math.floor(g / 9) % 2; put('laddr', { seed: 3, expr: 'stubborn', L: bo ? 'push' : 'out', R: bo ? 'out' : 'push', facing: 0, ...o }, [x, 0.42, z + 1.05], { roll: nam(C, x, z), blob: false }); };
  const dt = (o, x, z, extra = {}) => put('icer', { seed: 22, expr: 'smirk', R: 'hold', L: 'hip', ...o }, [x, 0, z], extra);
  const lang = (x0, x1, z, n, cuoiK = true) => { for (let i = 0; i < n; i++) { const [ten, seed] = DAN_LANG[i % DAN_LANG.length], x = x0 + (x1 - x0) * i / Math.max(1, n - 1), k = Math.floor((g + i * 5) / 8) % 2;
    put(ten, { seed, expr: cuoiK ? (k ? 'laugh' : 'grin') : 'nervous', R: cuoiK ? (i % 2 ? 'point' : 'belly') : 'hang', L: cuoiK ? (i % 3 ? 'belly' : 'hip') : 'cheek', facing: i % 2 ? 1 : -1, look: -0.3, ...(cuoiK ? cuoi(f, i * 3) : {}) }, [x, 0, z + (i % 2) * 0.6]); } };
  switch (S.id) {
    case 'hook': ta({ expr: t > 2.2 ? 'stubborn' : 'squint' }, LAN_TA, zTa(t)); lang(-7, 6, 2.4, 8); break;
    case 'bell': lang(-5, 5, 2.6, 6, false); ta({ expr: 'squint' }, LAN_TA, -7.4); break;
    case 'thin': put('ruby', { seed: 15, expr: t > 10.6 ? 'shock' : 'squint', R: 'point', L: 'hip', facing: -1, look: -0.5 }, [0.9, 0, -1.9], { s: 0.7 }); break;
    case 'rival': dt({ expr: 'smirk', R: 'thumb', L: 'hip', look: 0.3 }, 3.5, -1.0); break;
    case 'sled': dt({ expr: 'smirk', R: 'hip', L: 'hip', look: -0.4 }, 3.5, -1.0); break;
    case 'gear': dt({ expr: 'grin', R: 'lift', prop: 'hammer', L: 'hip', step: q((g % 20) / 20, 2) }, 3.5, -1.0); break;
    case 'walk': dt({ expr: 'smirk', R: 'thumb', L: 'hip', look: -0.3, headTilt: 6 }, 3.6, -1.0); break;
    case 'ladder': put('laddr', { seed: 3, expr: 'neutral', R: 'hold', L: 'hang', facing: -1, look: -0.3 }, [-2.6, 0, 0.9]); break;
    case 'worm': ta({ expr: 'squint' }, LAN_TA, zTa(t)); dt({ expr: 'laugh', R: 'point', L: 'belly', facing: -1, look: -0.5, ...cuoi(f) }, 3.4, 1.0); break;
    case 'yell': { const h = t > 25.9; dt({ expr: h ? 'laugh' : 'smirk', R: 'point', L: h ? 'belly' : 'hold', facing: -1, look: -0.7, ...(h ? cuoi(f) : {}) }, LAN_DT, -6); ta({ expr: 'squint' }, LAN_TA, -3); break; }
    case 'kids': { const k = Math.floor(g / 8) % 2; put('mia', { seed: 17, expr: 'laugh', R: k ? 'point' : 'belly', L: 'belly', facing: 1, look: -0.4, ...cuoi(f) }, [-0.9, 0, 2.2], { s: 0.7 }); put('ruby', { seed: 15, expr: k ? 'grin' : 'laugh', L: 'point', R: 'belly', facing: -1, look: -0.3, ...cuoi(f, 4) }, [0.4, 0, 2.5], { s: 0.7 }); break; }
    case 'swim': ta({ expr: t > 30.9 ? 'nervous' : 'squint', look: 0.3 }, LAN_TA, -8); break;
    case 'sing': ta({ expr: 'nervous' }, LAN_TA, -15); dt({ expr: 'stubborn', R: 'hold', L: 'hip', step: q((g % 14) / 14, 2), facing: -1 }, LAN_DT, -18); break;
    case 'cracks': dt({ expr: 'squint', R: 'hold', L: 'hip', step: q((g % 16) / 16, 2), look: 0.4 }, LAN_DT, -18); break;
    case 'weigh': ta({ expr: 'squint' }, LAN_TA, -16.5); dt({ expr: 'stubborn', R: 'hold', L: 'hip', step: q((g % 14) / 14, 2) }, LAN_DT, -19); break;
    case 'step': dt({ expr: 'stubborn', R: 'hold', L: 'hip', step: q((g % 12) / 12, 2), facing: 1 }, LAN_DT, -20.6); break;
    case 'heels': put('lily', { seed: 81, expr: t > 41.6 ? 'shock' : 'nervous', L: 'cheek', R: 'out', facing: 1, look: 0.4 }, [-2.6, -0.12 - 0.22 * sm(t, 40.8, 42.4), 5.0], { blob: false }); break;
    case 'stomp': dt({ expr: t > 47.3 ? 'nervous' : 'stubborn', R: 'hold', L: 'hip', step: q((g % 8) / 8, 2), facing: -1 }, LAN_DT, RZ); break;
    case 'louder': { const vo = t > 48.65, y = vo ? -1.25 * sm(t, 48.65, 48.95) : 0; dt({ expr: vo ? 'shock' : 'nervous', R: vo ? 'lift' : 'hold', L: vo ? 'lift' : 'cheek', step: vo ? 0 : q((g % 8) / 8, 2) }, LAN_DT, RZ, { blob: !vo });
      out[out.length - 1].y = y; ta({ expr: 'squint' }, LAN_TA + 2.0, -31); break; }
    case 'ring': ta({ expr: t > 49.9 ? 'happy' : 'squint', R: 'up', L: 'out' }, -0.4, BO_DAO + 0.5); break;
    case 'end': { ta({ expr: 'happy', R: 'up', L: 'out' }, -0.4, BO_DAO + 0.5); dt({ expr: 'nervous', R: 'lift', L: 'lift', look: -0.2, headTilt: -6 }, LAN_DT, RZ, { blob: false }); out[out.length - 1].y = -1.25; break; }
  }
  return out;
};

// ---------- hiệu ứng 2D: mèo trên gối, nước bắn, tiếng cười, tuyết ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const INK = '#1e1626';
const veMeo = (p, mo) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = INK;
  const hinh = (fn, mau) => { g.beginPath(); fn(); g.fillStyle = mau; g.fill(); g.stroke(); };
  hinh(() => g.ellipse(300, 880, 190, 92, 0, 0, 6.3), '#f0a040');                                                              // mình cuộn tròn
  hinh(() => { g.moveTo(130, 900); g.bezierCurveTo(90, 990, 330, 1000, 420, 950); g.bezierCurveTo(330, 975, 170, 970, 160, 900); g.closePath(); }, '#f0a040'); // đuôi
  hinh(() => g.ellipse(170, 800, 86, 76, 0, 0, 6.3), '#f0a040');                                                               // đầu
  for (const s of [-1, 1]) hinh(() => { g.moveTo(170 + s * 70, 760); g.lineTo(170 + s * 52, 680); g.lineTo(170 + s * 18, 740); g.closePath(); }, '#f0a040');
  g.lineWidth = 9; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(260 + k * 50, 805); g.quadraticCurveTo(275 + k * 50, 850, 260 + k * 50, 890); g.stroke(); }
  g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); if (mo) { g.arc(170 + s * 32, 795, 10, 0, 6.3); g.fillStyle = INK; g.fill(); } else { g.arc(170 + s * 32, 795, 14, 0.2, Math.PI - 0.2); g.stroke(); } }
  g.beginPath(); g.moveTo(160, 822); g.lineTo(180, 822); g.lineTo(170, 832); g.closePath(); g.fillStyle = '#e2607a'; g.fill(); g.restore(); };
const veNuoc = (p, ph) => { const g = p.g; g.save(); for (let i = 0; i < 11; i++) { const u = (ph + i * 0.09) % 1, a = -Math.PI / 2 + (i - 5) * 0.22, d = 60 + u * 420, x = 300 + Math.cos(a) * d, y = 960 + Math.sin(a) * d * 1.2 + u * u * 500; g.globalAlpha = 1 - u * 0.6; g.beginPath(); g.ellipse(x, y, 30 - (i % 3) * 7, 22 - (i % 3) * 5, a, 0, 6.3); g.fillStyle = i % 2 ? '#bfe6ff' : '#6ab8ea'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a5a8a'; g.stroke(); } g.restore(); };
const veHa = (p, ph) => { const g = p.g; g.save(); g.font = '900 120px sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = INK; g.fillStyle = '#ffe066'; g.translate(300 + Math.sin(ph * 6.28) * 20, 520 - ph * 80); g.rotate(-0.15); g.strokeText('HA!', 0, 0); g.fillText('HA!', 0, 0); g.restore(); };
const veTuyet = (p, ph) => { const g = p.g; g.save(); g.fillStyle = '#ffffff'; const r = (i) => (Math.sin(i * 127.1) * 43758.5453) % 1; for (let i = 0; i < 60; i++) { const x = Math.abs(r(i)) * 600, y = (Math.abs(r(i + 9)) * 1000 + ph * 1000) % 1000; g.globalAlpha = 0.7; g.beginPath(); g.arc(x + Math.sin(ph * 6.28 + i) * 12, y, 3 + (i % 3) * 2, 0, 6.3); g.fill(); } g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30;
  const ha = (x, y, z, i, s = 0.9) => { const a = q(((g * 0.05 + i * 0.4) % 1), 1); out.push(FX('ha' + a, (p) => veHa(p, a), [x, y, z], s)); };
  const tuyet = (c) => { const a = q((g * 0.012) % 1, 2); out.push(FX('ty' + a, (p) => veTuyet(p, a), [c[0], c[1], c[2]], 6, { alpha: 0.8 })); };
  switch (S.id) {
    case 'hook': if (t > 2.4) { ha(-5, 2.6, 2.4, 0); ha(3, 2.8, 2.8, 1); } break;
    case 'kids': ha(-0.2, 2.0, 2.6, 0, 0.7); break;
    case 'yell': if (t > 25.9) ha(3.1, 2.6, -6.3, 0, 0.7); break;
    case 'cat': { const mo = Math.floor(g / 40) % 2 === 1; out.push(FX('meo' + mo, (p) => veMeo(p, mo), [-10.0, 0.42, 5.9], 0.5)); break; }
    case 'louder': if (t > 48.65) for (let i = 0; i < 2; i++) { const a = q(Math.min(0.99, (t - 48.65) / 0.5 + i * 0.12), 2); out.push(FX('nb' + i + a, (p) => veNuoc(p, a), [LAN_DT + i * 0.6 - 0.3, 0, RZ], 1.4)); } break;
    case 'end': if (t > 53.5) { const a = q((g * 0.04) % 1, 1); out.push(FX('gon' + a, (p) => veNuoc(p, 0.85 + a * 0.1), [LAN_DT + 0.4, -0.3, RZ + 0.4], 0.5, { alpha: 0.6 })); } break;
  }
  if (S.light === 'lanh' && S.id !== 'cat' && S.id !== 'heels') { const c = camAt(f), d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...d); tuyet([c.pos[0] + d[0] / L * 3, c.pos[1] + d[1] / L * 3 - 1.2, c.pos[2] + d[2] / L * 3]); }
  return out;
};
