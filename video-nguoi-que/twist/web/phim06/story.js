// Phim 06 "The town with no traffic lights" — bản xem ảnh: 8 cảnh chính, mỗi cảnh 90 khung.
// Khi có giọng đọc, đổi a/b của SHOTS theo thời gian thật (timing.py) rồi dời mốc trong CAMS.
import { M, camFromKeys, idle, blinkAt, q, lerp, ramp } from '../motion.js';
import { XB, RW } from './world.js';

export const FPS = 30;
const N = 90, IDS = ['hook', 'mayor', 'tree', 'scrub', 'robbed', 'banner', 'walk', 'crash'];
export const SHOTS = IDS.map((id, i) => ({ id, a: i * N, b: i * N + N - 1, light: id === 'banner' ? 'dusk' : id === 'walk' || id === 'crash' ? 'golden' : 'day' }));
export const TOTAL = IDS.length * N;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const S0 = (id) => SHOTS.find((s) => s.id === id).a;

export const LIGHTS = {
  day: { az: 130, el: 48, sky: '#c9daf4', ground: '#8f8a78', hemi: 1.2, sun: '#fff1dc', sunI: 2.4, fog: '#cfe0f2', fogNear: 60, fogFar: 520, skyTop: '#3f86dc', skyHor: '#cfe4f6', sat: 1.12, vig: 0.2, shadowExt: 26 },
  dusk: { az: 160, el: 30, sky: '#b8b0d8', ground: '#7a6a62', hemi: 1.3, sun: '#ffc48a', sunI: 2.5, fog: '#e8c8b8', fogNear: 50, fogFar: 460, skyTop: '#6a78c0', skyHor: '#ffd0a0', sat: 1.1, gain: '#fff4e8', vig: 0.24, shadowExt: 26 },
  golden: { az: 172, el: 26, sky: '#c8bce0', ground: '#8a6c5c', hemi: 1.45, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 50, fogFar: 460, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 26 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- máy quay ----------
const e = RW + 0.8;
const K = (id, keys) => keys.map((k) => ({ ...k, f: S0(id) + k.f }));
const CAMS = {
  // cận Cole trên thang đang giật hộp đèn, lùi ra thấy cả ngã tư
  hook: K('hook', [{ f: 0, pos: [e + 0.5, 4.5, e + 4.0], look: [e + 0.1, 4.25, e], fov: 34 }, { f: 22, pos: [e + 0.6, 4.5, e + 4.2], look: [e + 0.1, 4.25, e], fov: 33 }, { f: 70, pos: [2.6, 7.5, 27], look: [3.2, 2.8, 0], fov: 40, ease: 'easeOut' }, { f: 89, pos: [2.7, 7.7, 27.8], look: [3.2, 2.8, 0], fov: 39 }]),
  mayor: K('mayor', [{ f: 0, pos: [-14, 1.7, 0.2], look: [-14, 1.45, 6.6], fov: 40 }, { f: 89, pos: [-14, 1.68, 0.7], look: [-14, 1.45, 6.6], fov: 39 }]),
  tree: K('tree', [{ f: 0, pos: [XB - 35.2, 1.75, -1.4], look: [XB - 20, 3.3, -4.6], fov: 40 }, { f: 60, pos: [XB - 37.5, 2.5, 0.2], look: [XB - 20, 3.6, -4.6], fov: 48 }, { f: 89, pos: [XB - 37.8, 2.55, 0.3], look: [XB - 20, 3.6, -4.6], fov: 47 }]),
  scrub: K('scrub', [{ f: 0, pos: [1.6, 1.1, 5.6], look: [0.3, 1.05, 2.2], fov: 40 }, { f: 89, pos: [2.6, 2.0, 7.6], look: [0.2, 0.9, 1.8], fov: 42 }]),
  robbed: K('robbed', [{ f: 0, pos: [-1.4, 1.55, 6.9], look: [-2.2, 1.45, 2.3], fov: 30 }, { f: 89, pos: [-1.2, 1.55, 6.5], look: [-2.2, 1.45, 2.3], fov: 29 }]),
  banner: K('banner', [{ f: 0, pos: [0.8, 3.6, -1.5], look: [0, 4.9, RW + 2.8], fov: 40 }, { f: 60, pos: [2.2, 1.7, -5.5], look: [0, 3.3, RW + 2.8], fov: 50 }, { f: 89, pos: [2.3, 1.7, -5.8], look: [0, 3.3, RW + 2.8], fov: 49 }]),
  walk: K('walk', [{ f: 0, pos: [5.4, 1.5, 2.2], look: [1.5, 1.5, 2.6], fov: 34 }, { f: 50, pos: [9.0, 1.5, 0.3], look: [0, 1.9, 0], fov: 46 }, { f: 89, pos: [9.4, 1.5, 0.3], look: [0, 1.9, 0], fov: 45, roll: -2 }]),
  crash: K('crash', [{ f: 0, pos: [XB - 20.6, 1.6, -1.3], look: [XB - 26.6, 1.5, -2.35], fov: 26 }, { f: 40, pos: [XB - 20.9, 1.6, -1.3], look: [XB - 26.6, 1.5, -2.35], fov: 25 }, { f: 62, pos: [XB - 30, 2.6, -1.0], look: [XB - 5, 4.2, -2.2], fov: 30, ease: 'easeOut' }, { f: 89, pos: [XB - 29.4, 2.6, -1.0], look: [XB - 5, 4.3, -2.2], fov: 27, roll: 3 }]),
};
const KICKS = [{ f: S0('hook') + 14, a: 0.04 }, { f: S0('crash') + 84, a: 0.07 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.flash = 0; if (S.id === 'tree') c.shadowAt = [XB - 8, 0, 0]; if (S.id === 'crash') c.shadowAt = [XB - 20, 0, 0]; if (S.id === 'hook') c.shadowAt = [3, 0, 4]; return c; };

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), g = f - S.a;
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [e, 4.6, e]), cinf: lerp(12, 0, M.smooth(ramp(g, 24, 56))) };
    case 'mayor': return { focus: dist(C.pos, [-14, 1.7, 6.6]), cinf: 7 };
    case 'tree': return { focus: dist(C.pos, [XB - 31, 1.7, -2.4]), cinf: 2.5 };
    case 'scrub': return { focus: dist(C.pos, [0.3, 1.2, 2.2]), cinf: 7 };
    case 'robbed': return { focus: dist(C.pos, [-2.2, 1.45, 2.3]), cinf: 11 };
    case 'banner': return { focus: dist(C.pos, [0, 3.5, RW + 2.4]), cinf: 3 };
    case 'walk': return { focus: dist(C.pos, [1.5, 1.6, 1]), cinf: 5 };
    case 'crash': { const t = M.smooth(ramp(g, 44, 60)); return { focus: lerp(dist(C.pos, [XB - 26.7, 1.5, -2.35]), 26, t), cinf: lerp(9, 5, t) }; }
  }
  return { focus: 10, cinf: 0 };
};

// ---------- trạng thái thế giới ----------
const car = (x, z, ry = 0, f = 0, k = 1) => ({ x, z, ry, bob: 0.012 * Math.sin(f * 0.9 * k) });
export const worldAt = (f) => {
  const S = shotAt(f), g = f - S.a, W = { cars: {} };
  const flow = (speed, off) => ((g * speed + off) % 120) - 60; // xe chạy nền
  switch (S.id) {
    case 'hook': {
      W.gearA = 'hook'; W.ladder = { x: e + 0.05, z: e + 0.75, rx: -0.16 };
      const pull = M.back(ramp(g, 8, 16)), sw = Math.sin(g * 0.3) * 0.12 * (g > 16 ? Math.exp(-(g - 16) / 30) : 0);
      W.loose = { x: e + 0.25 * pull, y: 4.46 + 0.1 * pull, z: e + 0.25 + 0.3 * pull, rz: -0.5 * pull + sw, ry: 0.3 * pull };
      W.cars.c1 = car(flow(0.16, 30), -2.3, 0, f); W.cars.c3 = car(-flow(0.13, 80), 2.3, Math.PI, f);
      break; }
    case 'mayor': W.cars.c2 = car(-40 + g * 0.1, -2.3, 0, f); break;
    case 'tree': W.cars.c1 = car(XB - 60 + g * 0.2, -2.3, 0, f); W.cars.c4 = car(XB - 2 - g * 0.05, 2.3, Math.PI, f); break;
    case 'scrub': W.gearA = 'gone'; W.noLines = true; W.pile = { x: 5.6, y: 0.2, z: 6.4, ry: 0.5 }; break;
    case 'robbed': { W.gearA = 'gone'; W.noLines = true; W.cars.don = car(-2.6 + M.easeOut(ramp(g, 0, 26)) * 0.5, 2.3, Math.PI, f); break; }
    case 'banner': W.gearA = 'gone'; W.noLines = true; W.banner = true; break;
    case 'walk': {
      W.gearA = 'gone'; W.noLines = true; W.banner = true;
      const s = M.easeOut(ramp(g, 10, 70)); // ba xe chậm dần rồi dừng quanh anh
      W.cars.truck = car(lerp(-40, -5.6, s), -2.3, 0, f, 0.6); W.cars.bus = car(lerp(-46, -8.0, s), 2.3, 0, f, 0.5);
      W.cars.taxi = { ...car(-14, lerp(-34, -8.5, s), -Math.PI / 2, f) };
      break; }
    case 'crash': {
      W.redB = true;
      const go = g < 62 ? 0 : (g - 62) * 0.5;
      W.cars.bill = car(XB - 26.5 + g * 0.02 + go, -2.3, 0, f); W.cars.c2 = car(XB + 1.8, lerp(26, 4.5, M.easeIn(ramp(g, 40, 86))), Math.PI / 2, f);
      break; }
  }
  return W;
};

// ---------- diễn viên (card 2D) ----------
const P = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'dusk' ? '#ffeede' : '#ffffff';
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, ...life(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      const yank = g >= 6 && g < 16;
      put('cole', { seed: 3, R: 'lift', L: yank ? 'out' : 'hip', prop: 'wrench', expr: g < 16 ? 'stubborn' : 'grin', look: 0.3, tilt: yank ? q(-5 * Math.sin((g - 6) / 10 * Math.PI), 1) : 0 }, [e + 0.05, 2.55, e + 0.95], { blob: false });
      put('lily', { seed: 11, expr: 'shock', L: 'cheek', R: 'cheek', look: -0.5 }, [e + 4.2, 0.16, e + 2.2]);
      put('tom', { seed: 12, expr: 'shock', R: 'point', look: -0.6, facing: -1 }, [e + 5.4, 0.16, e + 1.4]);
      put('mae', { seed: 13, expr: 'stern', L: 'hip', look: 0.5, facing: 1 }, [-e - 2.5, 0.16, e + 1.8]);
      const w = (g % 24) / 24; put('nina', { seed: 14, step: q(w), facing: -1, prop: 'phone', R: 'hold' }, [-e - 9 + g * 0.03, 0.16, -e - 1.6]);
      break; }
    case 'mayor': {
      const beat = g > 40;
      put('hannah', { seed: 21, expr: beat ? 'stern' : 'smile', L: 'hip', R: beat ? 'up' : 'hang', headTilt: beat ? q(2 * Math.sin(g * 0.5), 1) : 0 }, [-14, 0.16, 7.0]);
      put('don', { seed: 22, expr: 'smirk', R: 'hold', L: 'hip', prop: 'clip', facing: 1, look: 0.5 }, [-14.95, 0.16, 6.3]);
      put('cole', { seed: 3, expr: beat ? 'shock' : 'neutral', R: 'hang', prop: 'wrench', facing: -1, look: -0.5 }, [-13.05, 0.16, 6.3]);
      break; }
    case 'tree': {
      put('don', { seed: 22, expr: 'grin', L: 'hip', R: 'up', prop: 'clip', tilt: q(2 * Math.sin(g * 0.2), 1) }, [XB - 31.2, 0, -2.2]);
      const cr = [['lily', 11, -0.6], ['tom', 12, 0.4], ['nina', 14, 1.4], ['mae', 13, 2.5], ['ruby', 15, 3.4], ['leo', 16, -1.6]];
      cr.forEach(([w, sd, dx], i) => put(w, { seed: sd, expr: i % 2 ? 'grin' : 'happy', R: 'lift', prop: 'phone', look: 0.5, facing: 1, bob: q(Math.abs(Math.sin((g + i * 7) * 0.3)) * 0.02, 3) }, [XB - 27.5 + dx * 1.1, 0, -1.2 + (i % 2) * 1.5 + i * 0.25], { s: w === 'ruby' ? 0.72 : 1 }));
      break; }
    case 'scrub': {
      const sc = Math.sin(g * 0.55);
      put('cole', { seed: 3, expr: 'stubborn', L: 'out', R: 'out', tilt: q(14 + 3 * sc, 1), look: -0.2, bob: 0.1 }, [0.3 + sc * 0.12, 0, 2.2]);
      put('mae', { seed: 13, expr: 'shock', L: 'cheek', facing: -1, look: -0.6 }, [6.4, 0.16, RW + 1.6]);
      break; }
    case 'robbed': {
      const yell = g > 28;
      put('don', { seed: 22, nohat: true, expr: yell ? 'laugh' : 'smirk', L: 'hang', R: yell ? 'point' : 'hang', look: 0.5, facing: 1, headTilt: yell ? q(4 * Math.sin(g * 0.6), 1) : 0, bob: yell ? q(Math.abs(Math.sin(g * 0.6)) * 0.02, 3) : 0 }, [-2.45, 0.02, 2.25], { blob: false, shadow: false, s: 0.92 });
      put('cole', { seed: 3, expr: 'squint', R: 'hang', prop: 'wrench', facing: -1, look: -0.6 }, [1.6, 0, 0.4]);
      break; }
    case 'banner': {
      const w = (g % 26) / 26, x0 = -1.5 + g * 0.03;
      put('nina', { seed: 14, step: q(w), facing: 1, expr: 'nervous', L: 'out' }, [x0, 0.16, RW + 1.9]);
      put('mia', { seed: 17, step: q((w + 0.4) % 1), facing: 1, expr: 'neutral', R: 'up' }, [x0 - 0.75, 0.16, RW + 2.0], { s: 0.7 });
      put('lily', { seed: 11, step: q((w + 0.2) % 1), facing: 1, expr: 'nervous' }, [x0 - 3.4, 0.16, RW + 1.6]);
      put('ruby', { seed: 15, step: q((w + 0.7) % 1), facing: 1, expr: 'shock', R: 'point' }, [x0 - 2.6, 0.16, RW + 2.3], { s: 0.7 });
      put('cole', { seed: 3, expr: 'neutral', L: 'cross', R: 'cross', look: 0.2 }, [0.5, 0, RW - 1.8]);
      break; }
    case 'walk': {
      const w = (g % 30) / 30, z = lerp(2.9, -1.6, ramp(g, 0, 89));
      put('cole', { seed: 3, expr: 'snore', blink: 1, step: q(w), L: 'hang', R: 'hang', look: 0 }, [1.5, 0, z]);
      break; }
    case 'crash': {
      const see = g > 48;
      put('bill', { seed: 41, expr: see ? 'shock' : 'squint', look: see ? 0 : -0.7, facing: see ? 0 : -1, L: see ? 'cheek' : 'hang', R: see ? 'cheek' : 'hang', headTilt: see ? 0 : q(-6 + 2 * Math.sin(g * 0.2), 1) }, [XB - 26.75 + g * 0.02 + (g < 62 ? 0 : (g - 62) * 0.5), 0.02, -2.35], { blob: false, shadow: false, s: 0.92 });
      break; }
  }
  return out;
};

// ---------- hiệu ứng 2D ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [];
  if (S.id === 'hook' && g >= 10 && g < 28) { const t = q((g - 10) / 18, 2); out.push(FX('burst' + t, (p) => { p.g.translate(300, 500); T.fxBurst(p, t); }, [e + 0.2, 3.4, e + 0.5], 0.9)); }
  if (S.id === 'scrub') { const t = q((g % 16) / 16, 2); out.push(FX('puff' + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, t); }, [-0.5, 0, 2.5], 0.5)); }
  if (S.id === 'walk') for (let i = 0; i < 2; i++) { const t = q(((g + i * 9) % 18) / 18, 2); if (g > 40 && g < 76) out.push(FX('sk' + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, t); }, [i ? 7.2 : -5.4, 0, i ? 2.3 : -2.3], 0.7)); }
  if (S.id === 'crash' && g >= 84) { const t = q((g - 84) / 6, 2); out.push(FX('bang' + t, (p) => { p.g.translate(300, 500); T.fxBurst(p, t, '#fff3b0', 12, 60, 280); }, [XB - 0.5, 1.2, -2.0], 2.4)); }
  return out;
};
