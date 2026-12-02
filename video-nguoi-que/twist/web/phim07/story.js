// Phim 07 "The slowest elevators in the city" — bản xem ảnh: 10 cảnh chính, mỗi cảnh 90 khung.
// Khi có giọng đọc, đổi a/b của SHOTS theo thời gian thật rồi dời mốc trong CAMS (xem phim06/story.js).
import { M, camFromKeys, idle, blinkAt, q, lerp, ramp } from '../motion.js';
import { ZW, EL, ER, MX, SX } from './world.js';

export const FPS = 30;
const N = 90, IDS = ['hook', 'crowd', 'owner', 'big', 'watch', 'store', 'laugh', 'stache', 'preen', 'end'];
export const SHOTS = IDS.map((id, i) => ({ id, a: i * N, b: i * N + N - 1, light: id === 'store' ? 'shop' : 'lobby' }));
export const TOTAL = IDS.length * N;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));

export const LIGHTS = {
  lobby: { az: 62, el: 58, sky: '#fff4e0', ground: '#c9b596', hemi: 1.55, sun: '#fff0d8', sunI: 1.5, fog: '#efe2c8', fogNear: 30, fogFar: 200, skyTop: '#f1e9d8', skyHor: '#f1e9d8', sat: 1.12, vig: 0.24, shadowExt: 12 },
  shop: { az: 70, el: 60, sky: '#fff6e6', ground: '#b9a184', hemi: 1.5, sun: '#fff0d8', sunI: 1.6, fog: '#e6d8bc', fogNear: 30, fogFar: 200, skyTop: '#d9c8a2', skyHor: '#d9c8a2', sat: 1.12, vig: 0.24, shadowExt: 10 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- máy quay ----------
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: Math.round(s.a + u * n), pos, look, fov, ...o })); };
const WZ = ZW + 0.1, PZ = ZW + 1.35; // mặt tường, chỗ người đứng soi gương
const CAMS = {
  hook: K('hook', [[0, [MX[2] + 0.5, 1.62, -0.6], [MX[2] + 0.15, 1.62, PZ], 34], [0.25, [MX[2] + 0.55, 1.62, -0.4], [MX[2] + 0.15, 1.62, PZ], 33], [0.75, [-0.6, 2.3, 7.2], [-0.4, 2.1, ZW], 46, { ease: 'easeOut' }], [1, [-0.6, 2.35, 7.6], [-0.4, 2.1, ZW], 45]]),
  crowd: K('crowd', [[0, [EL + 0.3, 1.75, 2.6], [EL, 2.1, ZW], 44], [1, [EL + 0.2, 1.75, 2.0], [EL, 2.2, ZW], 42]]),
  owner: K('owner', [[0, [0.6, 1.7, 3.4], [0.6, 1.5, -2.6], 44], [1, [0.6, 1.68, 2.8], [0.6, 1.5, -2.6], 42]]),
  big: K('big', [[0, [ER - 0.5, 1.15, 1.6], [ER + 0.1, 1.9, ZW], 46], [1, [ER - 0.6, 1.2, 2.2], [ER + 0.1, 1.9, ZW], 48]]),
  watch: K('watch', [[0, [-2.5, 1.6, 2.9], [-3.1, 1.55, 0.2], 32], [1, [-2.6, 1.6, 2.6], [-3.1, 1.55, 0.2], 30]]),
  store: K('store', [[0, [SX + 0.5, 1.6, 4.9], [SX + 0.45, 1.4, -0.6], 46], [1, [SX + 0.5, 1.6, 4.3], [SX + 0.45, 1.45, -0.6], 44]]),
  laugh: K('laugh', [[0, [-4.3, 1.6, 1.6], [-4.55, 1.5, PZ], 44], [1, [-4.35, 1.6, 1.1], [-4.55, 1.5, PZ], 42]]),
  stache: K('stache', [[0, [MX[1] + 0.5, 1.7, -0.6], [MX[1] + 0.3, 1.7, WZ], 40], [1, [MX[1] + 0.3, 1.72, -1.6], [MX[1] + 0.2, 1.72, WZ], 36, { ease: 'easeOut' }]]),
  preen: K('preen', [[0, [MX[0] + 0.25, 1.75, 0.6], [MX[0] - 0.05, 1.75, WZ], 34], [0.3, [MX[0] + 0.25, 1.75, 0.4], [MX[0] - 0.05, 1.75, WZ], 33], [0.5, [MX[1] + 0.25, 1.75, 0.4], [MX[1] - 0.05, 1.75, WZ], 33], [0.62, [MX[1] + 0.25, 1.75, 0.3], [MX[1] - 0.05, 1.75, WZ], 33], [0.82, [(MX[2] + MX[3]) / 2 + 0.2, 1.75, 1.6], [(MX[2] + MX[3]) / 2, 1.75, WZ], 38], [1, [(MX[2] + MX[3]) / 2 + 0.2, 1.75, 1.4], [(MX[2] + MX[3]) / 2, 1.75, WZ], 37]]),
  end: K('end', [[0, [ER - 0.2, 1.6, 2.2], [ER + 0.35, 1.6, ZW], 46], [0.5, [ER - 0.1, 1.6, 1.4], [ER + 0.35, 1.6, ZW], 44], [1, [ER - 0.1, 1.6, 1.0], [ER + 0.35, 1.6, ZW], 42, { roll: 2 }]]),
};
const KICKS = [{ f: SH.laugh.a + 30, a: 0.03 }];
export const camAt = (f) => { const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.flash = 0; c.shadowAt = S.id === 'store' ? [SX, 0, 0] : [c.look[0], 0, -1.5]; return c; };

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), g = f - S.a, D = (p, cinf) => ({ focus: dist(C.pos, p), cinf });
  switch (S.id) {
    case 'hook': return D([MX[2] + 0.35, 1.6, PZ], lerp(11, 0, M.smooth(ramp(g, 26, 60))));
    case 'crowd': return D([EL, 1.7, -1.6], 5);
    case 'owner': return D([0.6, 1.5, -2.6], 6);
    case 'big': return D([ER, 1.6, -2.4], 4);
    case 'watch': return D([-3.1, 1.55, 0.2], 11);
    case 'store': return D([SX + 0.5, 1.4, 0.6], 6);
    case 'laugh': return D([-4.0, 1.5, -3.0], 5);
    case 'stache': return D([MX[1], 1.75, WZ], 7);
    case 'preen': return D([C.look[0], 1.7, WZ], 3);
    case 'end': return D([ER, 1.6, -3.6], 7);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- trạng thái thế giới ----------
export const worldAt = (f) => {
  const S = shotAt(f), g = f - S.a, W = { nMirror: 0 };
  switch (S.id) {
    case 'hook': W.nMirror = 3; break;
    case 'big': W.upgrade = true; break;
    case 'laugh': { W.upgrade = true; W.nMirror = 2; const t = Math.max(0, g - 30) / 30; W.roll = g < 30 ? null : { x: -3.6 + t * 0.2, y: Math.max(0.08, 1.2 - 0.5 * 9.8 * t * t), z: -2.6, rz: t * 2.2 }; break; }
    case 'stache': W.nMirror = 4; W.stache = 1; W.newR = true; break;
    case 'preen': W.nMirror = 4; W.stache = 1; W.newR = true;
      W.refl = [{ who: 'sam', o: { seed: 51, expr: 'smile', R: 'hold', L: 'hold', headTilt: q(4 * Math.sin(g * 0.2), 1) } }, { who: 'lily', o: { seed: 11, expr: 'grin', L: 'cheek' } },
        { who: 'tom', o: { seed: 12, expr: 'neutral', look: q(-0.8 * (Math.sin(g * 0.15) > 0 ? 1 : 0), 1), blink: blinkAt(f, 12) } }, { who: 'nina', o: { seed: 14, expr: 'neutral', look: q(0.8 * (Math.sin(g * 0.15) > 0 ? 0 : 1), 1), blink: blinkAt(f, 14) } }];
      break;
    case 'end': W.nMirror = 4; W.stache = 1; W.newR = true; W.openR = M.easeOut(ramp(g, 8, 26)); break;
  }
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const laugh = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, ...life(f, o.seed || 3), ...o }, pos, extra));
  const waiters = (list) => list.forEach(([w, sd, x, z, o = {}]) => put(w, { seed: sd, back: true, headTilt: q(-3 + 2 * Math.sin((f + sd * 9) * 0.05), 1), ...o }, [x, 0, z]));
  switch (S.id) {
    case 'hook': put('jan', { seed: 3, expr: g > 20 ? 'grin' : 'stubborn', R: 'lift', prop: 'driver', look: -0.4, facing: -1, tilt: q(2 * Math.sin(g * 0.6) * (g < 20 ? 1 : 0), 1) }, [MX[2] + 0.5, 0, PZ + 0.1]);
      waiters([['sam', 51, EL - 0.5, -2.6], ['lily', 11, EL + 0.5, -2.2], ['tom', 12, EL - 1.3, -1.4]]); break;
    case 'crowd':
      waiters([['sam', 51, EL - 1.0, -2.9], ['lily', 11, EL + 0.1, -3.2], ['tom', 12, EL + 1.1, -2.8], ['nina', 14, EL - 0.5, -1.8], ['leo', 16, EL + 0.7, -1.6], ['mae', 13, EL - 1.5, -0.9]]);
      put('tenant', { seed: 61, expr: 'stern', R: 'hold', L: 'hip', prop: 'watch', look: 0.3, headTilt: q(3 * Math.sin(g * 0.5), 1) }, [EL + 0.2, 0, -0.3]); break;
    case 'owner': {
      const beat = g > 45;
      put('owner', { seed: 71, expr: beat ? 'stern' : 'neutral', L: beat ? 'point' : 'hip', R: beat ? 'point' : 'hang' }, [0.6, 0, -2.9]);
      put('jan', { seed: 3, expr: beat ? 'shock' : 'neutral', facing: 1, look: 0.5 }, [-0.25, 0, -2.3]);
      put('eng', { seed: 81, expr: 'smirk', R: 'hold', prop: 'roll', facing: -1, look: -0.5 }, [1.45, 0, -2.3]); break; }
    case 'big': put('eng', { seed: 81, expr: 'grin', L: 'hip', R: 'up', prop: 'roll', tilt: q(2 * Math.sin(g * 0.2), 1) }, [ER + 0.1, 0, -2.6]);
      put('owner', { seed: 71, back: true, R: 'lift', prop: 'phone' }, [ER - 0.75, 0, -0.9]); break;
    case 'watch': put('jan', { seed: 3, expr: 'squint', R: 'hold', prop: 'watch', look: 0.5, facing: 1 }, [-3.1, 0, 0.2]);
      waiters([['sam', 51, EL - 0.8, -2.9], ['lily', 11, EL + 0.3, -3.1], ['tom', 12, EL + 1.2, -2.6], ['nina', 14, EL - 0.2, -1.9]]); break;
    case 'store': put('jan', { seed: 3, expr: 'smile', L: 'point', facing: -1, look: -0.3 }, [SX + 1.0, 0, 0.5]);
      put('duke', { seed: 31, expr: 'neutral', L: 'hip' }, [SX - 0.35, 0, -1.7]); break;
    case 'laugh': { const lf = g > 20;
      put('jan', { seed: 3, back: true, R: 'lift', prop: 'driver', tilt: q(1.5 * Math.sin(g * 0.7), 1) }, [MX[1] + 0.3, 0, PZ]);
      put('eng', { seed: 81, expr: lf ? 'laugh' : 'smirk', L: 'belly', R: lf ? 'point' : 'hold', prop: g < 30 ? 'roll' : null, facing: -1, look: -0.6, ...(lf ? laugh(f) : {}) }, [-3.85, 0, -2.6]); break; }
    case 'stache': put('jan', { seed: 3, expr: g > 45 ? 'smirk' : 'squint', L: 'hip', facing: -1, look: -0.7 }, [MX[1] + 0.95, 0, PZ + 0.5]); break;
    case 'preen': waiters([['sam', 51, MX[0] - 0.42, PZ + 0.3], ['lily', 11, MX[1] - 0.42, PZ + 0.3], ['tom', 12, MX[2] - 0.38, PZ + 0.3], ['nina', 14, MX[3] + 0.38, PZ + 0.3]]); break;
    case 'end': { const out2 = M.easeOut(ramp(g, 26, 60));
      put('tenant', { seed: 61, expr: 'stern', R: g > 50 ? 'lift' : 'hold', L: 'hang', prop: 'paper', step: out2 > 0 && out2 < 1 ? q((g % 20) / 20) : 0 }, [ER, 0, lerp(ZW - 1.2, -3.2, out2)]);
      put('eng', { seed: 81, expr: g > 40 ? 'shock' : 'grin', L: g > 40 ? 'cheek' : 'hip', R: g > 40 ? 'cheek' : 'up', facing: -1, look: -0.6 }, [ER + 1.05, 0, -2.9]); break; }
  }
  return out;
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const burst = (k, f0, n, pos, s, r1 = 230) => { if (f >= f0 && f < f0 + n) { const t = q((f - f0) / n, 2); out.push(FX(k + t, (p) => { p.g.translate(300, 500); T.fxBurst(p, t, '#fff3b0', 12, 50, r1); }, pos, s)); } };
  if (S.id === 'big') burst('fl', S.a + 40, 6, [ER - 0.45, 1.75, -0.95], 0.6, 180);
  if (S.id === 'hook') burst('sp', S.a + 18, 10, [MX[2], 2.4, ZW + 0.4], 0.5, 160);
  return out;
};
