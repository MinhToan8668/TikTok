// Phim 07 "The slowest elevators in the city" — 16 cảnh, khớp giọng đọc work/voice07.mp3 (95,87 s, 30 fps).
// Mốc lời (giây) lấy từ whisper, xem work/tu07.json. F(s) đổi giây sang khung.
import { M, camFromKeys, idle, blinkAt, q, lerp, ramp } from '../motion.js';
import { ZW, EL, ER, MX, SX, BX } from './world.js';

export const FPS = 30, TOTAL = 2876;
const F = (s) => Math.round(s * 30);
const CUT = [['hook', 0, 'lobby'], ['crowd', 5.0, 'lobby'], ['owner', 13.3, 'lobby'], ['big', 21.7, 'lobby'], ['watch', 31.7, 'lobby'], ['store', 37.4, 'shop'], ['laugh', 41.0, 'lobby'], ['vanity', 48.9, 'lobby'],
  ['stache', 52.7, 'lobby'], ['fills', 59.1, 'lobby'], ['preen', 64.2, 'lobby'], ['bus', 70.7, 'day'], ['hate', 76.95, 'lobby'], ['stop', 81.1, 'lobby'], ['endA', 85.85, 'lobby'], ['endB', 91.4, 'lobby']];
export const SHOTS = CUT.map(([id, t, light], i) => ({ id, a: F(t), b: (i + 1 < CUT.length ? F(CUT[i + 1][1]) : TOTAL) - 1, light }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));

export const LIGHTS = {
  lobby: { az: 72, el: 40, sky: '#fbf4ea', ground: '#9a92b4', hemi: 1.15, sun: '#fff3de', sunI: 2.3, fog: '#ece4d6', fogNear: 30, fogFar: 200, skyTop: '#f1e9d8', skyHor: '#f1e9d8', sat: 1.12, vig: 0.3, shadowExt: 14 },
  shop: { az: 110, el: 44, sky: '#fbf4ea', ground: '#9a92b4', hemi: 1.15, sun: '#fff3de', sunI: 2.3, fog: '#e6d8bc', fogNear: 30, fogFar: 200, skyTop: '#d9c8a2', skyHor: '#d9c8a2', sat: 1.12, vig: 0.24, shadowExt: 10 },
  day: { az: 60, el: 46, sky: '#c9daf4', ground: '#8f8a78', hemi: 1.2, sun: '#fff1dc', sunI: 2.4, fog: '#cfe0f2', fogNear: 60, fogFar: 400, skyTop: '#3f86dc', skyHor: '#cfe4f6', sat: 1.12, vig: 0.2, shadowExt: 14 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- máy quay: mốc theo tỉ lệ u (0..1) của từng cảnh ----------
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: Math.round(s.a + u * n), pos, look, fov, ...o })); };
const WZ = ZW + 0.1, PZ = ZW + 1.35, MID = (MX[2] + MX[3]) / 2; // mặt tường, chỗ người đứng soi gương
const CAMS = {
  hook: K('hook', [[0, [MX[2] + 0.5, 1.62, -0.6], [MX[2] + 0.15, 1.62, PZ], 34], [0.22, [MX[2] + 0.55, 1.62, -0.4], [MX[2] + 0.15, 1.62, PZ], 33], [0.62, [-0.6, 2.3, 7.2], [-0.4, 2.1, ZW], 46, { ease: 'easeOut' }], [1, [-0.6, 2.4, 7.9], [-0.4, 2.1, ZW], 44]]),
  crowd: K('crowd', [[0, [EL + 0.7, 1.6, 1.9], [EL + 0.2, 1.58, -0.3], 32], [0.38, [EL + 0.65, 1.6, 1.7], [EL + 0.2, 1.58, -0.3], 30], [0.56, [EL + 0.3, 1.8, 3.4], [EL, 2.1, ZW], 46, { ease: 'easeOut' }], [1, [EL + 0.2, 1.8, 2.8], [EL, 2.2, ZW], 44]]),
  owner: K('owner', [[0, [0.6, 1.7, 3.4], [0.6, 1.5, -2.6], 44], [0.75, [0.6, 1.68, 2.9], [0.6, 1.5, -2.6], 42], [1, [0.3, 1.66, 1.6], [-0.1, 1.55, -2.3], 34, { ease: 'easeOut' }]]),
  big: K('big', [[0, [ER - 0.3, 1.3, 0.4], [ER + 0.1, 1.75, -2.6], 34], [0.2, [ER - 0.35, 1.3, 0.7], [ER + 0.1, 1.75, -2.6], 33], [0.34, [ER + 0.2, 1.4, -1.0], [ER + 1.75, 1.0, ZW + 0.9], 38, { ease: 'easeOut' }], [0.5, [ER + 0.1, 1.3, -1.2], [ER - 1.6, 0.6, ZW + 0.8], 38], [0.62, [ER - 0.1, 1.3, -1.3], [ER - 1.6, 0.6, ZW + 0.8], 36], [0.76, [ER - 0.5, 1.15, 1.9], [ER + 0.1, 1.9, ZW], 47, { ease: 'easeOut' }], [1, [ER - 0.6, 1.2, 2.4], [ER + 0.1, 1.9, ZW], 48]]),
  watch: K('watch', [[0, [-2.5, 1.6, 2.9], [-3.1, 1.55, 0.2], 34], [1, [-2.65, 1.6, 2.3], [-3.1, 1.55, 0.2], 29]]),
  store: K('store', [[0, [SX + 0.5, 1.6, 4.9], [SX + 0.45, 1.4, -0.6], 46], [1, [SX + 0.6, 1.6, 3.9], [SX + 0.7, 1.5, -0.6], 40]]),
  laugh: K('laugh', [[0, [-4.3, 1.6, 1.6], [-4.55, 1.5, PZ], 44], [0.55, [-4.35, 1.6, 1.1], [-4.55, 1.5, PZ], 42], [0.74, [-3.5, 1.55, -0.4], [-3.85, 1.6, -2.6], 32, { ease: 'easeOut' }], [1, [-3.45, 1.55, -0.2], [-3.85, 1.6, -2.6], 30]]),
  vanity: K('vanity', [[0, [-3.4, 1.6, 1.4], [-3.75, 1.5, PZ], 46], [1, [-3.45, 1.6, 0.9], [-3.75, 1.5, PZ], 44]]),
  stache: K('stache', [[0, [MX[1] + 0.15, 1.75, -2.2], [MX[1], 1.78, WZ], 36], [0.36, [MX[1] + 0.15, 1.75, -2.4], [MX[1], 1.78, WZ], 34], [0.56, [MX[1] + 0.75, 1.68, -0.3], [MX[1] + 0.5, 1.66, WZ], 42, { ease: 'easeOut' }], [1, [MX[1] + 0.85, 1.66, -1.2], [MX[1] + 0.8, 1.62, PZ], 34]]),
  fills: K('fills', [[0, [-2.2, 2.8, 7.4], [-3.2, 1.7, ZW], 46], [1, [-2.6, 2.5, 5.6], [-3.4, 1.7, ZW], 44]]),
  preen: K('preen', [[0, [MX[0] + 0.25, 1.75, 0.6], [MX[0] - 0.05, 1.75, WZ], 34], [0.24, [MX[0] + 0.25, 1.75, 0.4], [MX[0] - 0.05, 1.75, WZ], 33], [0.32, [MX[1] + 0.25, 1.75, 0.4], [MX[1] - 0.05, 1.75, WZ], 33], [0.52, [MX[1] + 0.25, 1.75, 0.3], [MX[1] - 0.05, 1.75, WZ], 33], [0.62, [MID + 0.2, 1.75, 1.6], [MID, 1.75, WZ], 38], [1, [MID + 0.2, 1.75, 1.2], [MID, 1.75, WZ], 36]]),
  bus: K('bus', [[0, [BX + 1.5, 1.7, 6.6], [BX + 1.2, 1.9, -0.3], 50], [0.55, [BX + 1.45, 1.7, 5.8], [BX + 1.15, 1.9, -0.3], 48], [0.68, [BX + 0.6, 1.5, 2.6], [BX + 0.42, 1.5, -0.3], 40, { ease: 'easeOut' }], [1, [BX + 0.6, 1.5, 2.3], [BX + 0.42, 1.5, -0.3], 38]]),
  hate: K('hate', [[0, [-4.3, 1.6, 2.2], [-4.6, 1.55, -1.0], 36], [1, [-4.35, 1.6, 1.7], [-4.6, 1.55, -1.0], 32]]),
  stop: K('stop', [[0, [EL + 0.1, 2.3, -1.6], [EL, 3.2, WZ], 34], [0.4, [EL + 0.1, 2.3, -1.4], [EL, 3.2, WZ], 33], [0.62, [EL + 0.4, 1.7, 2.6], [EL, 1.6, ZW], 44, { ease: 'easeOut' }], [1, [EL + 0.4, 1.7, 2.2], [EL, 1.6, ZW], 42]]),
  endA: K('endA', [[0, [ER - 2.6, 1.7, 4.6], [ER + 0.2, 1.9, ZW], 46], [0.45, [ER - 0.6, 1.6, 2.4], [ER + 0.3, 1.8, ZW], 46], [1, [ER - 0.3, 1.6, 2.0], [ER + 0.35, 1.7, ZW], 45]]),
  endB: K('endB', [[0, [ER - 0.2, 1.6, 2.0], [ER + 0.35, 1.6, ZW], 45], [0.5, [ER - 0.1, 1.6, 1.2], [ER + 0.3, 1.6, ZW], 42], [1, [ER, 1.6, 0.4], [ER + 0.2, 1.62, -3.0], 36, { roll: 2 }]]),
};
const KICKS = [{ f: F(45.6), a: 0.03 }, { f: F(53.8), a: 0.03 }, { f: F(93.9), a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }), d = f - S.a;
  const jump = ['store', 'laugh', 'bus', 'hate'].includes(S.id);
  c.flash = jump && d < 5 ? 0.7 * (1 - d / 5) : f >= F(30.4) && f < F(30.4) + 5 ? 0.8 * (1 - (f - F(30.4)) / 5) : 0;
  c.shadowAt = S.id === 'store' ? [SX, 0, 0] : S.id === 'bus' ? [BX, 0, 0] : [Math.round(CAMS[S.id][0].look[0] / 2) * 2, 0, -1.5]; return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), g = f - S.a, n = S.b - S.a, u = g / n, D = (p, cinf) => ({ focus: dist(C.pos, p), cinf });
  switch (S.id) {
    case 'hook': return D([MX[2] + 0.35, 1.6, PZ], lerp(11, 0, M.smooth(ramp(u, 0.25, 0.55))));
    case 'crowd': return D([EL + 0.2, 1.6, -0.3], lerp(10, 5, M.smooth(ramp(u, 0.38, 0.56))));
    case 'owner': return D([0.4, 1.5, -2.5], 6);
    case 'big': return D(C.look, u < 0.2 ? 10 : 4);
    case 'watch': return D([-3.1, 1.55, 0.2], 11);
    case 'store': return D([SX + 0.6, 1.4, 0.4], 6);
    case 'laugh': return D(u < 0.6 ? [-4.4, 1.5, -3.0] : [-3.85, 1.6, -2.6], u < 0.6 ? 5 : 10);
    case 'vanity': return D([-3.75, 1.5, -3.2], 5);
    case 'stache': return D([MX[1] + 0.3, 1.75, WZ + 0.5], 6);
    case 'fills': return D([-3.4, 1.6, -3.4], 3);
    case 'preen': return D([C.look[0], 1.7, WZ], 3);
    case 'bus': return D([BX + 0.2, 1.45, -0.3], 8);
    case 'hate': return D([-4.6, 1.55, -1.0], 10);
    case 'stop': return D(u < 0.5 ? [EL, 3.2, WZ] : [EL, 1.6, -3.4], u < 0.5 ? 6 : 4);
    case 'endA': return D([ER + 0.3, 1.7, -3.2], 4);
    case 'endB': return D([ER, 1.6, -3.3], 7);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- trạng thái thế giới ----------
const REFL = (f, g) => [{ who: 'sam', o: { seed: 51, expr: 'smile', R: 'hold', L: 'hold', headTilt: q(4 * Math.sin(g * 0.2), 1) } }, { who: 'lily', o: { seed: 11, expr: 'grin', L: 'cheek', headTilt: q(3 * Math.sin(g * 0.25), 1) } },
  { who: 'tom', o: { seed: 12, expr: 'neutral', look: Math.sin(g * 0.12) > 0 ? -0.8 : 0, blink: blinkAt(f, 12) } }, { who: 'nina', o: { seed: 14, expr: 'neutral', look: Math.sin(g * 0.12) > 0 ? 0 : 0.8, blink: blinkAt(f, 14) } }];
export const worldAt = (f) => {
  const S = shotAt(f), g = f - S.a, W = { nMirror: 0 };
  if (f >= SH.big.a && f < SH.stache.a) W.upgrade = true; if (f >= SH.stache.a) W.newR = true;
  W.nMirror = f < SH.laugh.a ? 0 : f < SH.vanity.a ? (f >= F(45.0) ? 2 : 1) : 4; if (S.id === 'hook') W.nMirror = 3;
  if (f >= F(53.7)) W.stache = 1;
  if (S.id === 'laugh') { const t = Math.max(0, f - F(45.4)) / 30; W.roll = f < F(45.4) ? null : { x: -3.6 + t * 0.2, y: Math.max(0.08, 1.2 - 0.5 * 9.8 * t * t), z: -2.5, rz: Math.min(t, 0.5) * 4 }; }
  if (['fills', 'preen', 'hate'].includes(S.id)) W.refl = REFL(f, g);
  if (S.id === 'stop') W.openL = M.smooth(ramp(f, F(84.0), F(85.2)));
  if (S.id === 'endA') W.openR = M.easeOut(ramp(f, F(90.4), F(91.3))); if (S.id === 'endB') W.openR = 1;
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: (typeof who === 'string' ? who : who.top) + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const laugh = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const tint = S.light === 'day' ? '#ffffff' : '#fff8ec';
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, ...life(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  const waiters = (list) => list.forEach(([w, sd, x, z, o = {}]) => put(w, { seed: sd, back: true, headTilt: q(-3 + 2 * Math.sin((f + sd * 9) * 0.05), 1), ...o }, [x, 0, z]));
  const atMirrors = () => waiters([['sam', 51, MX[0] - 0.42, PZ + 0.3], ['lily', 11, MX[1] - 0.42, PZ + 0.3], ['tom', 12, MX[2] - 0.38, PZ + 0.3], ['nina', 14, MX[3] + 0.38, PZ + 0.3]]);
  switch (S.id) {
    case 'hook': { const tw = f < F(3.0);
      put('jan', { seed: 3, expr: tw ? 'stubborn' : 'grin', R: 'lift', prop: 'driver', look: -0.4, facing: -1, tilt: tw ? q(2 * Math.sin(g * 0.6), 1) : 0 }, [MX[2] + 0.5, 0, PZ + 0.1]);
      waiters([['sam', 51, EL - 0.5, -2.6], ['lily', 11, EL + 0.5, -2.2], ['tom', 12, EL - 1.3, -1.4], ['mae', 13, EL + 1.3, -1.2]]); break; }
    case 'crowd':
      waiters([['sam', 51, EL - 1.0, -2.9], ['lily', 11, EL + 0.1, -3.2], ['tom', 12, EL + 1.1, -2.8], ['nina', 14, EL - 0.5, -1.8], ['leo', 16, EL + 0.7, -1.6], ['mae', 13, EL - 1.5, -0.9], ['duke', 31, EL + 1.7, -0.8]]);
      put('tenant', { seed: 61, expr: 'stern', R: 'hold', L: 'hip', prop: 'watch', look: 0.3, headTilt: q(3 * Math.sin(g * 0.5), 1), bob: q(Math.abs(Math.sin(g * 0.4)) * 0.012, 3) }, [EL + 0.2, 0, -0.3]); break;
    case 'owner': { const pl = f >= F(15.1) && f < F(16.0), pr = f >= F(16.0) && f < F(17.4), wait = f >= F(17.9), you = f >= F(20.2);
      put('owner', { seed: 71, expr: wait ? 'stern' : 'neutral', L: pl || you ? 'point' : 'hip', R: pr || you ? 'point' : wait ? 'up' : 'hang', headTilt: wait ? q(2 * Math.sin(g * 0.5), 1) : 0 }, [0.6, 0, -2.9]);
      put('jan', { seed: 3, expr: you ? 'shock' : 'neutral', facing: 1, look: 0.5 }, [-0.25, 0, -2.3]);
      put('eng', { seed: 81, expr: you ? 'grin' : 'smirk', R: 'hold', prop: 'roll', facing: -1, look: -0.5 }, [1.45, 0, -2.3]); break; }
    case 'big': { const photo = f >= F(28.0);
      put('eng', { seed: 81, nohat: !photo && f < F(29.6), expr: 'grin', L: 'hip', R: photo ? 'up' : 'hold', prop: 'roll', tilt: q(2 * Math.sin(g * 0.2), 1) }, [ER + 0.1, 0, -2.6]);
      if (photo) put('owner', { seed: 71, back: true, R: 'lift', prop: 'phone' }, [ER - 0.75, 0, -0.9]); break; }
    case 'watch': put('jan', { seed: 3, expr: 'squint', R: f >= F(34.4) ? 'hold' : 'hang', prop: f >= F(34.4) ? 'watch' : null, look: 0.5, facing: 1 }, [-3.1, 0, 0.2]);
      waiters([['sam', 51, EL - 0.8, -2.9], ['lily', 11, EL + 0.3, -3.1], ['tom', 12, EL + 1.2, -2.6], ['nina', 14, EL - 0.2, -1.9]]); break;
    case 'store': put('jan', { seed: 3, expr: f >= F(39.6) ? 'grin' : 'smile', L: 'point', facing: -1, look: -0.3 }, [SX + 1.0, 0, 0.5]);
      put('duke', { seed: 31, expr: f >= F(39.6) ? 'shock' : 'neutral', L: 'hip' }, [SX - 0.35, 0, -1.7]); break;
    case 'laugh': { const lf = f >= F(43.7), pt = f >= F(46.9);
      put('jan', { seed: 3, back: true, R: 'lift', prop: 'driver', tilt: q(1.5 * Math.sin(g * 0.7), 1) }, [MX[1] + 0.3, 0, PZ]);
      put('eng', { seed: 81, expr: lf ? 'laugh' : 'smirk', L: 'belly', R: pt ? 'point' : f < F(45.4) ? 'hold' : 'belly', prop: f < F(45.4) ? 'roll' : null, facing: -1, look: -0.6, ...(lf ? laugh(f) : {}) }, [-3.85, 0, -2.6]); break; }
    case 'vanity': put('jan', { seed: 3, expr: 'squint', L: 'hip', look: 0.4 }, [MX[2] + 0.1, 0, PZ]);
      [['lily', 11, -3.1, -2.3, 'laugh'], ['leo', 16, -2.5, -1.6, 'laugh'], ['tom', 12, -3.4, -1.0, 'grin']].forEach(([w, sd, x, z, e], i) => put(w, { seed: sd, expr: e, R: i === 1 ? 'belly' : 'point', L: i === 1 ? 'belly' : 'hang', facing: -1, look: -0.6, ...laugh(f, i * 5) }, [x, 0, z])); break;
    case 'stache': if (f >= F(55.2)) put('jan', { seed: 3, expr: f >= F(56.6) ? 'smirk' : 'squint', L: 'hip', R: f >= F(56.6) ? 'cross' : 'hang', facing: -1, look: -0.7 }, [MX[1] + 0.95 + (1 - M.easeOut(ramp(f, F(55.2), F(55.8)))) * 1.2, 0, PZ + 0.5]);
      if (f < F(54.4)) put('tom', { seed: 12, back: true, R: 'lift' }, [MX[1] - 0.5 - M.easeIn(ramp(f, F(53.8), F(54.4))) * 1.4, 0, PZ + 0.1]); break;
    case 'fills': atMirrors(); waiters([['leo', 16, MX[0] + 0.7, -2.4], ['mae', 13, MX[2] + 0.5, -2.2], ['duke', 31, EL - 0.4, -2.6, { headTilt: 6 }], ['hannah', 21, EL + 0.6, -1.9]]); break;
    case 'preen': atMirrors(); break;
    case 'bus': { const ph = f >= F(74.6);
      put('sam', { seed: 51, expr: ph ? 'happy' : 'stern', R: ph ? 'sip' : 'hold', prop: ph ? 'phone' : 'watch', L: ph ? 'hang' : 'hip', look: ph ? 0.7 : 0.2, facing: ph ? 1 : 0, bob: ph ? 0 : q(Math.abs(Math.sin(g * 0.35)) * 0.012, 3), headTilt: ph ? 6 : q(4 * Math.sin(g * 0.12), 1) }, [BX + 0.2, 0, -0.3]);
      put('mae', { seed: 13, expr: 'stern', L: 'hip' }, [BX - 0.75, 0, -0.45]); break; }
    case 'hate': atMirrors(); put('jan', { seed: 3, expr: f >= F(78.9) ? 'smirk' : 'neutral', L: 'cross', R: 'cross', look: 0.3 }, [-4.6, 0, -1.0]); break;
    case 'stop': { const inn = M.smooth(ramp(f, F(84.6), F(85.8)));
      atMirrors(); waiters([['leo', 16, EL - 0.5, lerp(-2.6, ZW - 1.2, inn), { step: inn > 0 && inn < 1 ? q((g % 20) / 20) : 0 }], ['hannah', 21, EL + 0.5, lerp(-2.0, ZW - 0.9, inn), { step: inn > 0 && inn < 1 ? q(((g + 9) % 20) / 20) : 0 }]]); break; }
    case 'endA': case 'endB': { const end = S.id === 'endB', out2 = end ? M.easeOut(ramp(f, F(91.5), F(93.2))) : 0, hit = f >= F(93.9);
      put('tenant', { seed: 61, expr: 'stern', R: hit ? 'lift' : 'hold', L: 'hang', prop: 'paper', step: out2 > 0 && out2 < 1 ? q((g % 20) / 20) : 0 }, [ER, 0, lerp(ZW - 1.2, -3.2, out2)]);
      put('eng', { seed: 81, expr: hit ? 'shock' : 'grin', L: hit ? 'cheek' : 'hip', R: hit ? 'cheek' : f >= F(89.0) ? 'hold' : 'up', prop: hit ? null : f >= F(89.0) ? 'watch' : null, facing: -1, look: -0.6 }, [ER + 1.05, 0, -2.9]);
      if (!end) atMirrors(); break; }
  }
  return out;
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const out = [];
  const burst = (k, f0, n, pos, s, r1 = 230) => { if (f >= f0 && f < f0 + n) { const t = q((f - f0) / n, 2); out.push(FX(k + t, (p) => { p.g.translate(300, 500); T.fxBurst(p, t, '#fff3b0', 12, 50, r1); }, pos, s)); } };
  burst('sp', F(3.2), 10, [MX[2], 2.4, ZW + 0.4], 0.5, 160); burst('fl', F(30.4), 6, [ER - 0.45, 1.75, -0.95], 0.6, 180); burst('ding', F(90.3), 10, [ER, 3.2, ZW + 0.3], 0.5, 160); burst('pay', F(39.6), 10, [SX + 0.9, 1.9, -0.4], 0.5, 160);
  return out;
};
