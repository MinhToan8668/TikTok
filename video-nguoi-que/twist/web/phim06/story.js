// Phim 06 "The town with no traffic lights" — 19 cảnh, khớp giọng đọc work/voice06.mp3 (87,80 s, 30 fps).
// Mốc lời (giây) lấy từ whisper, xem work/tu06.json. F(s) đổi giây sang khung.
import { M, camFromKeys, idle, blinkAt, q, lerp, ramp, clamp } from '../motion.js';
import { XB, RW } from './world.js';

export const FPS = 30, TOTAL = 2634;
const F = (s) => Math.round(s * 30);
const CUT = [['hook', 0, 'day'], ['crashes', 4.3, 'day'], ['mayor', 8.3, 'day'], ['donbig', 16.9, 'day'], ['treeA', 19.1, 'day'], ['treeB', 27.5, 'day'],
  ['wrench', 30.8, 'day'], ['scrub', 33.2, 'day'], ['robbed', 38.5, 'day'], ['parents', 44.1, 'dusk'], ['banner', 48.4, 'dusk'], ['wait', 52.1, 'dusk'],
  ['walk1', 55.6, 'golden'], ['walk2', 63.6, 'golden'], ['safe', 68.1, 'day'], ['coffee', 71.9, 'golden'], ['curb', 78.0, 'golden'], ['crashA', 80.9, 'golden'], ['sign37', 83.7, 'golden'], ['crashB', 85.5, 'golden']];
export const SHOTS = CUT.map(([id, t, light], i) => ({ id, a: F(t), b: (i + 1 < CUT.length ? F(CUT[i + 1][1]) : TOTAL) - 1, light }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));

export const LIGHTS = {
  day: { az: 130, el: 48, sky: '#c9daf4', ground: '#8f8a78', hemi: 1.2, sun: '#fff1dc', sunI: 2.4, fog: '#cfe0f2', fogNear: 60, fogFar: 520, skyTop: '#3f86dc', skyHor: '#cfe4f6', sat: 1.12, vig: 0.2, shadowExt: 26 },
  dusk: { az: 160, el: 30, sky: '#c4bcdc', ground: '#8a7a70', hemi: 1.35, sun: '#ffc48a', sunI: 2.5, fog: '#e8c8b8', fogNear: 50, fogFar: 460, skyTop: '#6a78c0', skyHor: '#ffd0a0', sat: 1.1, gain: '#fff4e8', vig: 0.24, shadowExt: 26 },
  golden: { az: 172, el: 26, sky: '#c8bce0', ground: '#8a6c5c', hemi: 1.45, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 50, fogFar: 460, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 26 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- vị trí dùng chung ----------
const e = RW + 0.8;
const DON = [XB - 31.2, 0, -2.2];
const sx = (g, a, b, v0, v1) => lerp(v0, v1, M.easeOut(ramp(g, a, b))); // chạy rồi dừng
const billX = (f) => XB - 40 + (f - SH.crashA.a) * 0.045;
const samX = (f) => XB - 50 + (f - SH.safe.a) * 0.13;
const leoX = (f) => -9.5 + (f - SH.coffee.a) * 0.012;
const coleZ = (f) => f < F(60.6) ? 3.3 : lerp(3.3, -RW + 0.5, ramp(f, F(60.6), SH.curb.a + 8));
const CX = 0; // anh băng qua đúng giữa ngã tư // đi lùi qua đường
const stopT = (f) => sx(f, F(61.5), F(65.2), -52, -5.8), stopB = (f) => sx(f, F(62.5), F(66.2), 62, 6.7), stopX = (f) => sx(f, F(63.2), F(67.0), 46, 8.4);

// ---------- máy quay: mốc theo tỉ lệ u (0..1) của từng cảnh ----------
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: Math.round(s.a + u * n), pos, look, fov, ...o })); };
const CAMS = {
  hook: K('hook', [[0, [e + 0.5, 4.5, e + 4.0], [e + 0.1, 4.25, e], 34], [0.2, [e + 0.6, 4.5, e + 4.2], [e + 0.1, 4.25, e], 33], [0.62, [2.6, 7.5, 27], [3.2, 2.8, 0], 40, { ease: 'easeOut' }], [1, [2.7, 7.8, 28.2], [3.2, 2.8, 0], 38.5]]),
  crashes: K('crashes', [[0, [3.4, 1.6, 9.5], [0.3, 1.1, 0.4], 46], [1, [4.2, 3.0, 11.5], [0.3, 1.0, 0.4], 48]]),
  mayor: K('mayor', [[0, [-14, 1.7, -0.6], [-14, 1.45, 6.6], 50], [0.3, [-14, 1.7, -0.3], [-14, 1.45, 6.6], 49], [0.62, [-14, 1.68, 0.3], [-14, 1.5, 6.6], 46], [1, [-14, 1.66, 0.9], [-14, 1.55, 6.6], 43]]),
  donbig: K('donbig', [[0, [XB - 33.9, 1.7, -1.5], [XB - 31.2, 1.62, -2.2], 30], [1, [XB - 33.6, 1.7, -1.6], [XB - 31.2, 1.62, -2.2], 28]]),
  treeA: K('treeA', [[0, [XB - 35.2, 1.75, -1.4], [XB - 20, 3.3, -4.6], 40], [0.28, [XB - 31, 2.9, -0.8], [XB - 14, 3.4, -5.0], 40], [0.62, [XB - 22, 3.2, -0.6], [XB - 4, 4.4, -4.6], 42, { path: [[XB - 26, 3.4, -0.2]] }], [0.8, [XB - 37.5, 4.6, 0.6], [XB - 12, 4.0, -1.5], 50, { ease: 'easeOut' }], [1, [XB - 38.2, 4.8, 0.7], [XB - 12, 4.0, -1.5], 49]]),
  treeB: K('treeB', [[0, [XB - 22.6, 1.55, 0.4], [XB - 27.2, 1.5, -0.2], 44], [1, [XB - 23.4, 1.55, 0.4], [XB - 27.2, 1.5, -0.2], 42]]),
  wrench: K('wrench', [[0, [3.4, 1.5, 6.6], [2.0, 1.55, 2.5], 36], [1, [3.2, 1.5, 6.0], [2.0, 1.6, 2.5], 33]]),
  scrub: K('scrub', [[0, [3.2, 1.6, 7.4], [1.2, 1.3, 2.2], 44], [0.42, [2.4, 1.3, 6.4], [0.6, 1.1, 2.2], 42], [0.62, [1.6, 1.1, 5.6], [0.3, 1.0, 2.2], 40], [1, [2.4, 1.9, 7.2], [0.2, 0.9, 1.8], 42]]),
  robbed: K('robbed', [[0, [-1.4, 1.55, 6.9], [-2.2, 1.45, 2.3], 30], [1, [-1.2, 1.55, 6.5], [-2.2, 1.45, 2.3], 29]]),
  parents: K('parents', [[0, [-9.6, 1.2, RW + 1.2], [-5, 1.1, RW + 1.95], 42], [1, [-10.6, 1.25, RW + 1.2], [-5, 1.1, RW + 1.95], 41]]),
  banner: K('banner', [[0, [0.8, 3.6, -1.5], [0, 4.9, RW + 2.8], 40], [0.6, [2.2, 1.7, -5.5], [0, 3.3, RW + 2.8], 50], [1, [2.3, 1.7, -5.9], [0, 3.3, RW + 2.8], 49]]),
  wait: K('wait', [[0, [1.1, 1.6, -1.2], [0.5, 1.58, 2.8], 30], [1, [1.0, 1.6, -0.6], [0.5, 1.6, 2.8], 27]]),
  walk1: K('walk1', [[0, [0.4, 1.5, -0.4], [CX, 1.55, 3.3], 30], [0.5, [0.4, 1.5, -0.1], [CX, 1.55, 3.3], 28], [0.66, [0.5, 1.45, -3.0], [CX, 1.6, 2.5], 44, { ease: 'easeOut' }], [1, [0.5, 1.4, -6.6], [CX, 1.7, 1], 56]]),
  walk2: K('walk2', [[0, [0.5, 1.4, -6.6], [CX, 1.7, 1], 56], [1, [0.3, 1.35, -7.3], [CX, 1.75, 0], 58, { roll: -2 }]]),
  safe: K('safe', [[0, [0, 0, 0], [0, 0, 0], 27], [1, [0, 0, 0], [0, 0, 0], 26]]),
  coffee: K('coffee', [[0, [0, 0, 0], [0, 0, 0], 27], [1, [0, 0, 0], [0, 0, 0], 23]]),
  curb: K('curb', [[0, [0.3, 1.35, -7.3], [CX, 1.6, -4.6], 50], [0.4, [0.6, 1.45, -7.5], [CX, 1.45, -5.1], 40, { ease: 'easeOut' }], [1, [0.6, 1.45, -7.4], [CX, 1.5, -5.1], 37]]),
  crashA: K('crashA', [[0, [0, 0, 0], [0, 0, 0], 26], [1, [0, 0, 0], [0, 0, 0], 24]]),
  sign37: K('sign37', [[0, [XB - 19.6, 2.25, 3.9], [XB - 15.2, 2.75, 5.12], 30], [1, [XB - 18.0, 2.4, 4.3], [XB - 15.2, 2.75, 5.12], 17, { ease: 'easeOut' }]]),
  crashB: K('crashB', [[0, [XB - 27, 2.6, -1.0], [XB - 5, 4.2, -2.2], 30], [1, [XB - 26.2, 2.6, -1.0], [XB - 5, 4.3, -2.2], 26, { roll: 3 }]]),
};
const BANG = TOTAL - 16;
const KICKS = [{ f: 14, a: 0.04 }, { f: SH.crashes.a + 4, a: 0.06 }, { f: F(36.6), a: 0.03 }, { f: F(65.2), a: 0.03 }, { f: BANG, a: 0.08 }];
const follow = (c, x, dx, z, lz) => { c.pos = [x + dx, 2.0, z]; c.look = [x - 0.4, 1.52, lz]; return c; };
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  if (S.id === 'safe') follow(c, samX(f), 7.5, -1.5, -2.35);
  if (S.id === 'coffee') follow(c, leoX(f), 7.5, 3.0, 2.3);
  if (S.id === 'crashA') follow(c, billX(f), 7.5, -1.5, -2.35);
  const d = f - S.a; // chớp trắng khi đổi nơi chốn hoặc nhảy thời gian
  const jump = ['donbig', 'wrench', 'parents', 'safe', 'coffee', 'crashA'].includes(S.id);
  c.flash = jump && d < 5 ? 0.7 * (1 - d / 5) : f >= F(34.7) && f < F(34.7) + 5 ? 0.5 * (1 - (f - F(34.7)) / 5) : f >= BANG && f < BANG + 4 ? 0.8 * (1 - (f - BANG) / 4) : 0;
  if (S.id.startsWith('tree') || S.id === 'donbig') c.shadowAt = [XB - 22, 0, 0];
  if (S.id === 'safe') c.shadowAt = [samX(f), 0, -2]; if (S.id === 'crashA') c.shadowAt = [billX(f), 0, -2]; if (S.id === 'crashB' || S.id === 'sign37') c.shadowAt = [XB - 14, 0, 0];
  if (S.id === 'hook') c.shadowAt = [3, 0, 4]; if (S.id === 'coffee') c.shadowAt = [leoX(f), 0, 2];
  return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), g = f - S.a, D = (p, cinf) => ({ focus: dist(C.pos, p), cinf });
  switch (S.id) {
    case 'hook': return D([e, 4.4, e + 0.9], lerp(12, 0, M.smooth(ramp(g, 26, 60))));
    case 'crashes': return D([0.4, 1, 0.5], 4);
    case 'mayor': return D([-14, 1.6, 6.6], 7);
    case 'donbig': return D([DON[0], 1.6, DON[2]], 11);
    case 'treeA': return D([XB - 20, 3, -4.6], 2);
    case 'treeB': return D([XB - 27.2, 1.5, -0.2], 6);
    case 'wrench': return D([2.0, 1.55, 2.5], 10);
    case 'scrub': return D([0.5, 1.1, 2.2], 6);
    case 'robbed': return D([-2.2, 1.45, 2.3], 11);
    case 'parents': return D([-3.0 - g * 0.034, 1.2, RW + 1.9], 6);
    case 'banner': return D([0, 3.5, RW + 2.4], 3);
    case 'wait': return D([0.5, 1.58, 2.8], 12);
    case 'walk1': return D([CX, 1.55, coleZ(f)], lerp(11, 4, M.smooth(ramp(g, 60, 150))));
    case 'walk2': return D([CX, 1.55, coleZ(f)], 3);
    case 'safe': return D([samX(f) - 0.4, 1.5, -2.35], 10);
    case 'coffee': return D([leoX(f) - 0.4, 1.5, 2.3], 11);
    case 'curb': return D([CX, 1.4, -5.1], 7);
    case 'crashA': return D([billX(f) - 0.4, 1.5, -2.35], 9);
    case 'sign37': return D([XB - 15.2, 2.75, 5.12], 10);
    case 'crashB': return { focus: 24, cinf: 4 };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- trạng thái thế giới ----------
const car = (x, z, ry = 0, f = 0, k = 1) => ({ x, z, ry, bob: 0.012 * Math.sin(f * 0.9 * k) });
export const worldAt = (f) => {
  const S = shotAt(f), g = f - S.a, W = { cars: {} };
  const late = f >= F(34.7); if (late) W.gearA = 'gone'; // từ lúc anh gỡ sạch
  if (f >= F(37.6)) W.noLines = true; if (f >= SH.banner.a && S.id !== 'safe' && !S.id.startsWith('crash') && S.id !== 'sign37') W.banner = true;
  const flow = (speed, off) => ((f * speed + off) % 120) - 60;
  switch (S.id) {
    case 'hook': {
      W.gearA = 'hook'; W.ladder = { x: e + 0.05, z: e + 0.75, rx: -0.16 };
      const pull = M.back(ramp(g, 8, 16)), sw = Math.sin(g * 0.3) * 0.12 * (g > 16 ? Math.exp(-(g - 16) / 30) : 0);
      W.loose = { x: e + 0.25 * pull, y: 4.46 + 0.1 * pull, z: e + 0.25 + 0.3 * pull, rz: -0.5 * pull + sw, ry: 0.3 * pull };
      W.cars.c1 = car(flow(0.16, 30), -2.3, 0, f); W.cars.c3 = car(-flow(0.13, 80), 2.3, Math.PI, f);
      break; }
    case 'crashes': { const j = g < 8 ? (g % 2 ? 0.05 : -0.05) * (1 - g / 8) : 0; W.cars.c1 = { ...car(-1.3 + j, -0.9, 0.32, f), bob: 0 }; W.cars.c3 = { ...car(1.5, 0.9 + j, Math.PI / 2 + 0.38, f), bob: 0 }; W.cars.c4 = car(-22 + sx(g, 0, 60, 0, 6), -2.3, 0, f); break; }
    case 'mayor': W.cars.c2 = car(-44 + g * 0.09, -2.3, 0, f); break;
    case 'donbig': case 'treeA': case 'treeB': W.cars.c1 = car(XB - 80 + (f - SH.donbig.a) * 0.1, -2.3, 0, f); W.cars.c4 = car(XB - 3, 2.3, Math.PI, f); break;
    case 'wrench': W.cars.c2 = car(-flow(0.12, 20), -2.3, 0, f); break;
    case 'scrub': if (late) W.pile = { x: 3.4, y: 0.2, z: 3.4, ry: 0.5 }; break;
    case 'robbed': W.cars.don = car(-2.6 + M.easeOut(ramp(g, 0, 26)) * 0.5 + (g > 150 ? (g - 150) * (g - 150) * 0.004 : 0), 2.3, Math.PI, f); break;
    case 'walk1': case 'walk2': case 'curb': W.cars.truck = car(stopT(f), -2.3, 0, f, 0.6); W.cars.bus = car(stopB(f), 2.3, Math.PI, f, 0.5); W.cars.taxi = car(2.3, stopX(f), Math.PI / 2, f); break;
    case 'safe': W.cars.c3 = car(samX(f), -2.3, 0, f); break;
    case 'coffee': W.cars.taxi = car(leoX(f), 2.3, 0, f, 0.4); break;
    case 'crashA': case 'sign37': W.cars.bill = car(billX(f), -2.3, 0, f); break;
    case 'crashB': {
      W.redB = true; const t = ramp(f, S.a, BANG);
      W.cars.bill = car(lerp(billX(S.a) + 3, XB - 1.6, t * t * 0.4 + t * 0.6), -2.3, 0, f); W.cars.c2 = car(XB + 2.0, lerp(34, -0.6, t), Math.PI / 2, f);
      if (f >= BANG) { const k = (f - BANG) / 16; W.cars.bill = { x: XB - 1.6 + k * 1.2, z: -2.3 - k * 1.5, ry: -k * 0.9, bob: 0 }; W.cars.c2 = { x: XB + 2.0 + k * 1.4, z: -0.6 - k * 2.2, ry: Math.PI / 2 + k * 0.7, bob: 0 }; }
      break; }
  }
  if (S.id === 'crashA' || S.id === 'sign37' || S.id === 'safe') W.redB = S.id !== 'safe';
  return W;
};

// ---------- diễn viên (card 2D) ----------
const P = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const laugh = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
const IN = { blob: false, shadow: false, s: 1.08 }; // ngồi trong xe
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'dusk' ? '#ffeede' : '#ffffff';
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, ...life(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  const walkers = (x0, dir, z0) => { const w = (f % 26) / 26;
    put('nina', { seed: 14, step: q(w), facing: dir, expr: 'nervous', L: 'out', look: dir * 0.4 }, [x0, 0.16, z0 + 0.3]);
    put('mia', { seed: 17, step: q((w + 0.4) % 1), facing: dir, R: 'up' }, [x0 - dir * 0.75, 0.16, z0 + 0.4], { s: 0.7 });
    put('lily', { seed: 11, step: q((w + 0.2) % 1), facing: dir, expr: 'nervous', look: dir * 0.4 }, [x0 - dir * 3.2, 0.16, z0]);
    put('ruby', { seed: 15, step: q((w + 0.7) % 1), facing: dir, expr: 'shock', R: 'point' }, [x0 - dir * 2.5, 0.16, z0 + 0.7], { s: 0.7 });
    put('mae', { seed: 13, step: q((w + 0.55) % 1), facing: dir, expr: 'stern' }, [x0 - dir * 5.6, 0.16, z0 + 0.2]); };
  switch (S.id) {
    case 'hook': {
      const yank = g >= 6 && g < 16;
      put('cole', { seed: 3, R: 'lift', L: yank ? 'out' : 'hip', prop: 'wrench', expr: g < 16 ? 'stubborn' : 'grin', look: 0.3, tilt: yank ? q(-5 * Math.sin((g - 6) / 10 * Math.PI), 1) : 0 }, [e + 0.05, 2.55, e + 0.95], { blob: false });
      put('lily', { seed: 11, expr: 'shock', L: 'cheek', R: 'cheek', look: -0.5 }, [e + 0.4, 0, e - 3.2]);
      put('tom', { seed: 12, expr: 'shock', R: 'point', look: 0.6, facing: 1 }, [e - 3.4, 0, e - 1.0]);
      put('mae', { seed: 13, expr: 'stern', L: 'hip', look: 0.5, facing: 1 }, [-e - 1.5, 0.16, e + 0.6]);
      put('nina', { seed: 14, step: q((g % 24) / 24), facing: 1, prop: 'phone', R: 'hold' }, [-e - 9 + g * 0.03, 0.16, -e - 0.6]);
      break; }
    case 'crashes': {
      put('duke', { seed: 31, expr: 'stern', R: 'point', L: 'hip', facing: 1, look: 0.6, headTilt: q(3 * Math.sin(g * 0.6), 1) }, [-1.5, 0, 3.2]);
      put('leo', { seed: 16, expr: 'shock', L: 'cheek', R: 'cheek', facing: -1, look: -0.6 }, [1.6, 0, 3.6]);
      put('mae', { seed: 13, expr: 'stern', L: 'hip', facing: -1 }, [e + 0.6, 0.16, e + 0.3]);
      break; }
    case 'mayor': {
      const pl = f >= F(11.0) && f < F(12.2), pr = f >= F(12.2) && f < F(13.6), job = f >= F(15.3);
      put('hannah', { seed: 21, expr: job ? 'stern' : 'smile', L: pl ? 'point' : 'hip', R: pr ? 'point' : job ? 'up' : 'hang', headTilt: job ? q(2 * Math.sin(g * 0.5), 1) : 0 }, [-14, 0.16, 7.0]);
      put('don', { seed: 22, expr: job ? 'grin' : 'smirk', R: 'hold', L: 'hip', prop: 'clip', facing: 1, look: 0.5 }, [-14.82, 0.16, 6.4]);
      put('cole', { seed: 3, expr: job ? 'shock' : 'neutral', R: 'hang', prop: 'wrench', facing: -1, look: -0.5 }, [-13.18, 0.16, 6.4]);
      break; }
    case 'donbig': put('don', { seed: 22, expr: 'grin', L: 'hip', R: g > 20 ? 'up' : 'hold', prop: 'clip', tilt: q(2 * Math.sin(g * 0.25), 1) }, DON); break;
    case 'treeA': put('don', { seed: 22, expr: 'grin', L: 'hip', R: 'up', prop: 'clip', tilt: q(2 * Math.sin(g * 0.2), 1) }, DON); break;
    case 'treeB': {
      const cr = [['lily', 11, -0.9, 0], ['tom', 12, 0.1, 1.0], ['nina', 14, 0.9, -0.3], ['mae', 13, -0.2, -1.2], ['ruby', 15, 0.4, 0.3], ['leo', 16, -1.4, 0.8], ['duke', 31, 1.5, 1.2]];
      cr.forEach(([w, sd, dz, dx], i) => put(w, { seed: sd, expr: i % 2 ? 'grin' : 'happy', R: 'lift', prop: 'phone', bob: q(Math.abs(Math.sin((g + i * 7) * 0.3)) * 0.02, 3) }, [XB - 27.2 - dx, 0, -0.2 + dz], { s: w === 'ruby' ? 0.72 : 1 }));
      break; }
    case 'wrench': { const up = M.back(ramp(g, 18, 28)); put('cole', { seed: 3, expr: g > 24 ? 'grin' : 'neutral', R: up > 0.5 ? 'lift' : 'hang', prop: 'wrench', look: 0.2, bob: q(-0.02 * Math.sin(ramp(g, 18, 30) * Math.PI), 3) }, [2.0, 0, 2.5]); break; }
    case 'scrub': {
      const late = f >= F(34.7), rub = f >= F(36.3), sc = Math.sin(g * 0.6);
      if (!rub) put('cole', { seed: 3, expr: late ? 'grin' : 'stubborn', R: 'lift', L: late ? 'hip' : 'out', prop: 'wrench', look: 0.3, tilt: late ? 0 : q(4 * Math.sin(g * 0.7), 1) }, [1.2, 0, 2.2]);
      else put('cole', { seed: 3, expr: 'stubborn', L: 'push', R: 'push', prop: 'brush', tilt: q(-9 + 3 * sc, 1), look: -0.4, facing: -1, bob: 0.03 }, [0.7 + sc * 0.16, 0, 2.2]);
      put('mae', { seed: 13, expr: 'shock', L: 'cheek', facing: -1, look: -0.6 }, [4.6, 0, 0.4]);
      break; }
    case 'robbed': {
      const yell = f >= F(42.0);
      put('don', { seed: 22, nohat: true, expr: yell ? 'laugh' : 'smirk', R: yell ? 'point' : 'hang', look: 0.5, facing: 1, ...(yell ? laugh(f) : {}) }, [-2.45 + M.easeOut(ramp(g, 0, 26)) * 0.5 - 0.5 - (g > 150 ? (g - 150) * (g - 150) * 0.004 : 0), 0.02, 2.25], IN);
      break; }
    case 'parents': walkers(-3.0 - g * 0.034, -1, RW + 1.6); break;
    case 'banner': put('cole', { seed: 3, L: 'cross', R: 'cross', look: 0.2 }, [0.5, 0, RW - 1.8]); put('tom', { seed: 12, expr: 'grin', R: 'point', facing: 1, look: 0.6 }, [-2.6, 0.16, RW + 1.2]); break;
    case 'wait': put('cole', { seed: 3, expr: f >= F(54.3) ? 'smirk' : 'neutral', L: 'cross', R: 'cross', look: f >= F(54.3) ? 0.5 : 0 }, [0.5, 0, 2.8]); break;
    case 'walk1': case 'walk2': case 'curb': {
      const shut = f >= F(58.6), turn = ramp(f, F(59.6), F(60.3)), go = f >= F(60.6), z = coleZ(f), land = S.id === 'curb' && g >= 8;
      const open = S.id === 'curb' && g >= 34;
      const back = turn > 0.5 && !(S.id === 'curb' && g >= 30);
      put('cole', { seed: 3, back, expr: open ? 'grin' : shut ? 'snore' : 'neutral', blink: shut && !open ? 1 : blinkAt(f, 3), step: go && !land ? q((f % 28) / 28) : 0, R: open ? 'thumb' : 'hang', bob: q(-0.03 * Math.sin(turn * Math.PI), 3) },
        [CX, land ? 0.16 : 0, land ? -RW - 0.5 : z], { s: 1 - 0.3 * Math.sin(turn * Math.PI) - (S.id === 'curb' && g >= 26 && g < 34 ? 0.3 * Math.sin((g - 26) / 8 * Math.PI) : 0) });
      if (S.id !== 'walk1' || g > 120) {
        put('duke', { seed: 31, expr: f >= F(64.2) ? 'shock' : 'neutral' }, [stopT(f) + 2.75, 0.75, -2.3], { ...IN, s: 0.78 });
        put('leo', { seed: 16, expr: f >= F(66.4) ? 'grin' : 'nervous', R: f >= F(66.4) ? 'wave' : 'hang', wv: q(f * 0.5, 1) }, [2.25, 0.02, stopX(f) + 0.45], IN);
      }
      if (S.id === 'curb') { put('mae', { seed: 13, expr: 'shock', L: 'cheek', R: 'cheek', facing: -1, look: -0.5 }, [1.9, 0.16, -RW - 1.3]); put('ruby', { seed: 15, expr: 'happy', L: 'up', R: 'up', ...laugh(f, 4) }, [-1.5, 0.16, -RW - 1.0], { s: 0.7 }); }
      break; }
    case 'safe': put('sam', { seed: 51, expr: 'smile', R: 'sip', prop: 'phone', look: 0.8, facing: 1, headTilt: 7, blink: g % 40 < 30 ? 0.5 : blinkAt(f, 51) }, [samX(f) - 0.45, 0.02, -2.35], IN); break;
    case 'coffee': put('leo', { seed: 16, expr: 'nervous', R: 'sip', prop: 'cup', look: 0.8, facing: 1, tilt: q(1.5 * Math.sin(g * 1.4), 1), bob: q(0.006 * Math.sin(g * 1.3), 3) }, [leoX(f) - 0.45, 0.02, 2.25], IN); break;
    case 'crashA': put('bill', { seed: 41, expr: 'squint', look: 0.7, facing: 1, headTilt: q(6 + 2 * Math.sin(g * 0.2), 1) }, [billX(f) - 0.45, 0.02, -2.35], IN); break;
    case 'crashB': if (f < BANG) put('bill', { seed: 41, expr: f > BANG - 12 ? 'shock' : 'squint', look: 0.7, facing: 1 }, [lerp(billX(S.a) + 3, XB - 1.6, (() => { const t = ramp(f, S.a, BANG); return t * t * 0.4 + t * 0.6; })()) - 0.45, 0.02, -2.35], IN); break;
  }
  return out;
};

// ---------- hiệu ứng 2D ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const burst = (k, f0, n, pos, s, r1 = 230) => { if (f >= f0 && f < f0 + n) { const t = q((f - f0) / n, 2); out.push(FX(k + t, (p) => { p.g.translate(300, 500); T.fxBurst(p, t, '#fff3b0', 12, 50, r1); }, pos, s)); } };
  const puff = (k, pos, s, per = 16, off = 0) => { const t = q(((f + off) % per) / per, 2); out.push(FX(k + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, t); }, pos, s)); };
  if (S.id === 'hook') burst('b', S.a + 10, 18, [e + 0.2, 3.4, e + 0.5], 0.9);
  if (S.id === 'crashes') { burst('c', S.a, 14, [0.5, 0.2, 0.4], 1.8); puff('sm', [0.3, 0.9, 0.2], 1.0, 30); puff('sm2', [0.6, 1.3, 0.1], 0.8, 30, 15); }
  if (S.id === 'treeB') for (let i = 0; i < 3; i++) burst('fl' + i, S.a + 12 + i * 22, 6, [XB - 26.6 - i * 0.5, 1.9, -1.0 + i * 0.9], 0.5, 160);
  if (S.id === 'scrub' && f >= F(36.3)) { puff('p', [-0.25, 0, 2.5], 0.5); puff('p2', [0.1, 0, 2.7], 0.4, 16, 8); }
  if (S.id === 'robbed' && g > 150) puff('ex', [-1.0, 0, 2.3], 0.6, 12);
  if (S.id === 'walk2') { if (f < F(65.6)) puff('k1', [stopT(f) + 4.4, 0, -1.6], 0.7, 14); if (f < F(66.6)) puff('k2', [stopB(f) - 5.0, 0, 3.0], 0.7, 14, 6); }
  if (S.id === 'coffee') { const t = q((g % 40) / 40, 2); out.push(FX('sw' + t, (p) => T.fxSweat(p, t), [leoX(f) - 0.3, 1.5, 2.1], 0.22)); }
  burst('bang', BANG, 16, [XB + 0.4, 0.6, -1.6], 2.6, 300);
  return out;
};
