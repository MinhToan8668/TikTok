// Phim 10 "The stone boat" — dựng theo giọng đọc tự động work/voice10.wav, mốc chữ ở work/tu10.json.
// Nhịp học từ mẫu: mỗi câu một hình, máy quay đổi khung mỗi 2–3 giây, lia nối cảnh cùng ánh sáng, chớp sáng khi đổi thời điểm.
import { M, camFromKeys, blinkAt, q, lerp, ramp } from '../motion.js';
import { WY, BOAT_X, RAFT_X } from './world.js';

export const FPS = 30;
const F = (s) => Math.round(s * 30);
// [id, giây bắt đầu, ánh sáng] — mốc lấy từ chữ đầu câu trong tu10.json
const CUT = [['hook', 0, 'dusk'], ['flood', 3.62, 'day'], ['stuck', 5.55, 'day'], ['deal', 8.6, 'day'], ['raft', 14.15, 'day'], ['duck', 17.8, 'day'], ['jump', 19.2, 'day'],
  ['mix', 21.8, 'day'], ['pour', 23.7, 'day'], ['flip', 26.2, 'day'], ['mock', 28.45, 'dusk'], ['kids', 31.65, 'dusk'], ['honest', 33.6, 'dusk'], ['roll', 35.7, 'dusk'], ['float', 37.4, 'dusk'],
  ['pile', 40.2, 'dusk'], ['load', 41.95, 'dusk'], ['drink', 44.0, 'dusk'], ['shove', 47.8, 'night'], ['wood', 50.85, 'night'], ['tub', 53.7, 'night'], ['forty', 56.4, 'dawn'], ['end', 59.3, 'dawn']];
const KET = 66.6;
export const SHOTS = CUT.map(([id, t, light], i) => ({ id, a: F(t), b: F(i + 1 < CUT.length ? CUT[i + 1][1] : KET) - 1, light }));
export const TOTAL = F(KET);
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const sm = (t, a, b) => M.smooth(ramp(t, a, b));

export const LIGHTS = {
  day: { expo: 1.25, ink: 0.55, az: 20, el: 48, lit: [1.3, 1.24, 1.1], shade: [0.42, 0.42, 0.6], shadeLift: [0.02, 0.025, 0.05], charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96],
    sky: '#dcecff', ground: '#b49a78', hemi: 1.6, sun: '#fff3e0', sunI: 3.4, fog: '#b8d0ec', fogNear: 60, fogFar: 1100, skyTop: '#3373cc', skyMid: '#6a9fe0', skyHor: '#b8d0ec', sat: 1.14, tintS: [0.004, 0.0, 0.012], curve: 0.18, vig: 0.2, shadowExt: 20 },
  dusk: { expo: 1.5, ink: 0.55, az: -78, el: 12, lit: [1.5, 0.92, 0.5], shade: [0.3, 0.29, 0.5], shadeLift: [0.03, 0.04, 0.1], term: 0.07, charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95],
    sky: '#d8b0b8', ground: '#8a6a60', hemi: 2.1, sun: '#ffab5e', sunI: 4.6, fog: '#efb489', fogNear: 60, fogFar: 700, skyTop: '#8a6f8a', skyMid: '#e8967c', skyHor: '#ffc47c', sunDisc: '#ffcf9e', sunSize: 0.0035, sat: 1.12, tintS: [0.0, 0.004, 0.03], tintH: [0.03, 0.012, 0.0], curve: 0.25, vig: 0.26, shadowExt: 22 },
  night: { expo: 1.4, ink: 0.5, az: -60, el: 35, lit: [0.62, 0.7, 1.05], shade: [0.16, 0.18, 0.42], shadeLift: [0.01, 0.015, 0.05], term: 0.1, charTint: [0.8, 0.82, 1.0], charShade: 0.75, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.7, 0.72, 1.0],
    sky: '#4a4a82', ground: '#2a2a40', hemi: 1.3, sun: '#b8c8ff', sunI: 2.4, fog: '#1c2248', fogNear: 30, fogFar: 420, skyTop: '#070a26', skyMid: '#1a2258', skyHor: '#3a4a8a', sunDisc: '#f4f0d8', sunSize: 0.002, sat: 1.08, tintS: [0.0, 0.003, 0.03], curve: 0.22, vig: 0.36, shadowExt: 22 },
  dawn: { expo: 1.5, ink: 0.55, az: -104, el: 13, lit: [1.42, 1.02, 0.7], shade: [0.36, 0.33, 0.54], shadeLift: [0.03, 0.035, 0.08], term: 0.07, charTint: [1.0, 0.84, 0.66], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.86, 0.82, 0.96],
    sky: '#ffd8c8', ground: '#8a7a70', hemi: 2.1, sun: '#ffc890', sunI: 4.0, fog: '#ffd0b0', fogNear: 60, fogFar: 700, skyTop: '#7f8fd0', skyMid: '#f0a890', skyHor: '#ffcfa0', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, tintS: [0.0, 0.003, 0.022], tintH: [0.025, 0.012, 0.0], curve: 0.22, vig: 0.22, shadowExt: 22 },
};
// bản vẽ tay không qua tone map ACES nên hạ độ sáng mặt nắng để màu không cháy
export const lightFor = (S) => { const L = { ...LIGHTS[S.light] }; if (S.light !== 'night') L.lit = L.lit.map((v) => v * 0.84); return L; };

// ---------- máy quay ----------
// K(id, [[u hoặc 's<giây>', vị trí, nhìn, fov, tuỳ chọn]]): u = 0..1 trong cảnh; chuỗi 's12.3' = giây tuyệt đối
const K = (id, keys) => { const s = SH[id], n = s.b - s.a; return keys.map(([u, pos, look, fov, o = {}]) => ({ f: typeof u === 'string' ? F(+u.slice(1)) : Math.round(s.a + u * n), pos, look, fov, ...o })); };
const BX = BOAT_X, RX = RAFT_X, BZ = 3.6, WZ = -2.6, RZ = -2.8;
const CAMS = {
  hook: K('hook', [[0, [-1.6, 1.0, 3.2], [-5.2, 0.5, 0.4], 40], ['s1.4', [-1.7, 1.0, 3.0], [-5.2, 0.4, 0.0], 39], ['s2.1', [-0.4, 2.6, 4.6], [-5.2, -0.1, -1.6], 46, { ease: 'easeOut' }], [1, [-0.2, 2.8, 5.0], [-5.2, -0.1, -1.8], 45]]),
  flood: K('flood', [[0, [-9.6, 2.2, 4.2], [-17, 0.7, -9], 44], [1, [-11.8, 1.7, 2.0], [-17, 0.8, -9], 38]]),
  stuck: K('stuck', [[0, [3.4, 1.4, 7.6], [0.4, 0.8, 2.6], 40], ['s6.8', [3.2, 1.4, 7.3], [0.4, 0.8, 2.6], 39], ['s7.3', [-1.4, 1.5, 6.8], [0.2, 0.6, -12], 44, { ease: 'easeOut' }], [1, [-1.5, 1.5, 6.5], [0.2, 0.6, -12], 43]]),
  deal: K('deal', [[0, [0.5, 1.55, 7.6], [0.5, 1.35, 4.4], 34], ['s9.9', [0.5, 1.55, 7.8], [0.5, 1.35, 4.4], 33], ['s10.4', [0.8, 2.0, 10.6], [0.4, 0.9, 2.2], 46, { ease: 'easeOut' }], ['s12.1', [0.7, 2.0, 10.9], [0.4, 0.9, 2.2], 45],
    ['s12.6', [0.75, 1.55, 6.9], [0.45, 1.45, 4.4], 30, { ease: 'easeOut', roll: 2 }], [1, [0.75, 1.55, 6.7], [0.45, 1.45, 4.4], 29, { roll: 2 }]]),
  raft: K('raft', [[0, [7.8, 1.7, 1.6], [RX, 0.5, RZ], 42], ['s15.4', [7.7, 1.7, 1.3], [RX, 0.5, RZ], 41], ['s15.9', [2.6, 0.55, 0.0], [RX + 0.4, 0.0, RZ], 38, { ease: 'easeOut' }], [1, [2.7, 0.55, -0.2], [RX + 0.4, 0.0, RZ], 37]]),
  duck: K('duck', [[0, [7.2, 0.35, -0.4], [5.4, -0.05, -2.4], 34], [1, [7.0, 0.32, -0.7], [5.4, -0.05, -2.4], 32]]),
  jump: K('jump', [[0, [8.4, 1.6, 2.2], [RX, 0.6, -1.2], 44], ['s20.4', [8.2, 1.6, 1.9], [RX, 0.5, -1.4], 43], ['s20.8', [5.8, 0.35, -0.9], [RX, 0.0, RZ + 0.4], 30, { ease: 'easeOut' }], [1, [5.75, 0.35, -1.0], [RX, 0.0, RZ + 0.4], 29]]),
  mix: K('mix', [[0, [0.4, 1.5, 9.0], [-1.3, 0.7, 5.4], 38], [1, [-0.3, 1.45, 7.6], [-1.3, 0.7, 5.4], 33]]),
  pour: K('pour', [[0, [BX + 0.6, 4.6, 9.2], [BX, 0.3, BZ], 42], ['s24.9', [BX + 0.5, 4.4, 8.9], [BX, 0.3, BZ], 41], ['s25.4', [BX + 3.6, 0.45, 4.4], [BX + 1.4, 0.45, BZ + 0.3], 32, { ease: 'easeOut' }], [1, [BX + 3.6, 0.45, 4.3], [BX + 1.4, 0.45, BZ + 0.3], 31]]),
  flip: K('flip', [[0, [BX + 4.2, 1.5, 8.6], [BX, 1.0, BZ], 44], ['s26.9', [BX + 4.0, 1.5, 8.4], [BX, 1.0, BZ], 43], ['s27.3', [BX + 0.6, 4.6, 7.6], [BX, 0.1, BZ], 42, { ease: 'easeOut' }], [1, [BX + 0.5, 4.8, 7.8], [BX, 0.1, BZ], 41]]),
  mock: K('mock', [[0, [BX + 5.8, 1.5, 8.0], [BX + 2.0, 0.9, 3.9], 40], ['s29.3', [BX + 5.6, 1.5, 7.8], [BX + 2.0, 0.9, 3.9], 39], ['s29.8', [BX + 3.8, 1.55, 6.6], [BX + 2.6, 1.45, 4.1], 30, { ease: 'easeOut', roll: 3 }], [1, [BX + 3.75, 1.55, 6.5], [BX + 2.6, 1.45, 4.1], 29, { roll: 3 }]]),
  kids: K('kids', [[0, [BX, 1.05, 9.0], [BX, 0.55, BZ], 38], [1, [BX + 0.2, 0.95, 7.6], [BX, 0.55, BZ], 33]]),
  honest: K('honest', [[0, [3.6, 0.3, 0.6], [RX + 0.8, -0.05, RZ + 0.9], 36], [1, [3.9, 0.28, 0.3], [RX + 0.8, -0.05, RZ + 0.9], 33, { roll: -2 }]]),
  roll: K('roll', [[0, [BX + 6.0, 1.3, 3.0], [BX, 0.6, 2.4], 44], [1, [BX + 5.4, 1.2, 2.2], [BX, 0.4, 1.0], 42]]),
  float: K('float', [[0, [BX + 3.2, 1.1, 1.8], [BX, -0.1, WZ], 40], ['s38.3', [BX + 3.0, 1.0, 1.5], [BX, -0.1, WZ], 39], ['s38.8', [BX + 1.6, 0.75, -0.6], [BX, 0.3, WZ], 30, { ease: 'easeOut' }], [1, [BX + 1.55, 0.72, -0.7], [BX, 0.3, WZ], 29]]),
  pile: K('pile', [[0, [3.6, 1.8, 7.8], [0.4, 0.7, 2.6], 42], [1, [2.8, 1.6, 6.6], [0.4, 0.7, 2.6], 39]]),
  load: K('load', [[0, [7.6, 1.5, 1.0], [RX, 0.3, RZ], 40], ['s43.1', [7.5, 1.5, 0.8], [RX, 0.3, RZ], 39], ['s43.5', [6.3, 0.9, -0.5], [RX, 0.2, RZ], 35, { ease: 'easeOut', roll: -2 }], [1, [6.25, 0.9, -0.6], [RX, 0.2, RZ], 34, { roll: -2 }]]),
  drink: K('drink', [[0, [3.0, 1.0, 0.2], [RX, 0.0, RZ], 38], ['s45.4', [3.1, 0.95, 0.0], [RX, 0.0, RZ], 37], ['s45.9', [5.9, 0.15, -1.1], [RX + 0.1, -0.2, RZ + 0.6], 28, { ease: 'easeOut' }], [1, [5.85, 0.15, -1.2], [RX + 0.1, -0.2, RZ + 0.6], 27]]),
  shove: K('shove', [[0, [BX + 3.0, 0.8, 0.8], [BX, -0.1, WZ], 40], ['s49.2', [BX + 2.6, 0.8, 0.4], [BX, -0.1, WZ], 39], ['s49.7', [BX - 2.6, 1.4, 0.6], [BX, -0.2, WZ], 40, { ease: 'easeOut', roll: 2 }], [1, [BX - 2.7, 1.4, 0.4], [BX, -0.2, WZ], 39, { roll: 2 }]]),
  wood: K('wood', [[0, [7.8, 0.25, -0.8], [RX, -0.2, RZ], 36], ['s52.0', [7.6, 0.25, -1.0], [RX, -0.2, RZ], 35], ['s52.4', [RX + 0.3, 2.6, 0.4], [RX, -0.3, RZ], 40, { ease: 'easeOut' }], [1, [RX + 0.3, 2.7, 0.6], [RX, -0.3, RZ], 39]]),
  tub: K('tub', [[0, [8.6, 1.5, 7.0], [8.6, 0.4, 4.4], 36], ['s54.7', [8.6, 1.45, 6.8], [8.6, 0.4, 4.4], 35], ['s55.1', [8.0, 0.95, 5.5], [8.15, 0.42, 4.4], 26, { ease: 'easeOut' }], [1, [8.0, 0.92, 5.45], [8.15, 0.42, 4.4], 25]]),
  forty: K('forty', [[0, [-0.6, 2.2, 1.6], [BX + 0.4, 0.3, -6.0], 44], ['s57.6', [-0.8, 2.1, 1.2], [BX + 0.4, 0.3, -6.4], 43], ['s58.1', [BX + 2.4, 1.6, -3.4], [BX + 0.3, 1.3, -7.2], 34, { ease: 'easeOut' }], [1, [BX + 2.3, 1.6, -3.7], [BX + 0.3, 1.3, -7.6], 33]]),
  end: K('end', [[0, [RX + 2.6, 0.9, -3.4], [RX, 0.7, -8], 38], ['s61.7', [RX + 2.4, 0.9, -3.7], [RX, 0.7, -8], 37], ['s62.3', [RX + 4.4, 2.4, -1.6], [RX - 2.5, 0.3, -9.5], 46, { ease: 'easeOut' }], ['s64.4', [RX + 4.2, 2.3, -2.0], [RX - 2.5, 0.3, -9.5], 45], [1, [RX + 2.6, 1.0, -4.6], [RX, 0.8, -8], 36]]),
};
const camOf = (S, f) => camFromKeys(CAMS[S.id], f, {});
const NOI = 5; // số khung mỗi bên cho cú lia nối hai cảnh cùng ánh sáng (mẫu: lia nhanh thay cho cắt cứng)
const noi = (A, B, t, dau) => { const a = camOf(A, A.b - NOI), b = camOf(B, B.a + NOI), e = t * t * t * (t * (6 * t - 15) + 10), w = Math.sin(Math.PI * t);
  return { pos: a.pos.map((v, k) => lerp(v, b.pos[k], e)), look: a.look.map((v, k) => lerp(v, b.look[k], e)), fov: lerp(a.fov, b.fov, e) + 7 * w, roll: lerp(a.roll || 0, b.roll || 0, e) + 5 * w * dau, flash: 0 }; };
export const camAt = (f) => { const S = shotAt(f), i = SHOTS.indexOf(S), g = f - S.a, tr = SHOTS[i - 1], sau = SHOTS[i + 1]; let c = camOf(S, f); c.flash = 0;
  if (sau && sau.light === S.light && f > S.b - NOI) c = noi(S, sau, (f - (S.b - NOI)) / (2 * NOI + 1), i % 2 ? 1 : -1);
  else if (tr && tr.light === S.light && g < NOI) c = noi(tr, S, (f - (tr.b - NOI)) / (2 * NOI + 1), (i - 1) % 2 ? 1 : -1);
  else if (tr && tr.light !== S.light && g < 10) { const k = Math.pow(1 - g / 10, 3); c.fov *= 1 + 0.18 * k; c.roll = (c.roll || 0) + 5 * k; c.flash = g < 4 ? 0.75 * (1 - g / 4) : 0; }
  if (S.id === 'jump' && f >= F(20.2) && f < F(20.45)) c.pos = [c.pos[0], c.pos[1] - 0.04 * Math.sin((f - F(20.2)) * 1.6), c.pos[2]];   // bè nhún khi ông chủ xay đáp xuống
  const k = CAMS[S.id][0].look; c.shadowAt = [Math.max(-16, Math.min(14, Math.round(k[0] / 2) * 2)), 0, Math.max(-10, Math.min(6, Math.round(k[2] / 2) * 2))]; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look); return { focus: Math.min(d, 40), cinf: d > 30 ? 0 : S.id === 'hook' && f < F(1.4) ? 8 : 5 }; };

// ---------- thế giới theo thời gian ----------
const NOI_TRONG = -0.23, NOI_DAY = -0.5;                       // tâm thuyền đá khi nổi rỗng / khi chở đủ 40 bao
const beY = (n) => WY + 0.04 - n * 0.0075;                     // bè chìm dần theo số bao
const VIT0 = [[RX + 1.9, -1.4, 2.6], [RX - 2.2, -1.5, 0.4], [RX + 1.0, -4.8, 3.4], [RX + 2.8, -3.6, 2.2]];
// thuyền lăn trên khúc gỗ: z từ bờ xuống nước, y theo dốc bờ rồi nổi
const lan = (z) => { if (z > 0.9) return { y: 0.42 + 0.32, rx: 0 }; if (z > -1.6) { const k = (0.9 - z) / 2.5; return { y: lerp(0.74, NOI_TRONG, M.smooth(k)), rx: -0.22 * Math.sin(Math.PI * k) }; } return { y: NOI_TRONG, rx: 0 }; };
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, i = SHOTS.indexOf(S);
  const bob = (k = 1) => 0.02 * k * Math.sin(t * 1.9);
  const W = { thuyen: { x: BX, y: NOI_TRONG + bob(), z: WZ, mui: 12, son: 1 }, be: { x: RX, y: beY(0) + bob(0.6), z: RZ, bao: 0 }, dong: 40, vit: VIT0, den: S.light === 'night' || S.light === 'dusk', u: false };
  if (i < SHOTS.indexOf(SH.mix)) { W.thuyen.mui = 0; }
  if (i < SHOTS.indexOf(SH.raft)) W.be.hien = false;
  if (i < SHOTS.indexOf(SH.kids)) W.thuyen.son = 0;
  switch (S.id) {
    case 'hook': { const z = lerp(1.6, -2.0, sm(t, 0.2, 3.2)), L = lan(z); W.thuyen = { x: BX, y: z < -1.6 ? NOI_TRONG + bob() : L.y, z, rx: L.rx, mui: 12, son: 1 }; W.lan = [[BX, z + 0.9, 0.16], [BX, z - 0.6, Math.max(0.16, 0.16)], [BX, 2.6, 0.16]].filter((l) => l[1] > 0.2); W.be.hien = false; break; }
    case 'flood': W.vit = []; break;
    case 'mix': W.u = true; W.thuyen = { x: BX, y: 0.42, z: BZ, rx: Math.PI, mui: 0 }; break;
    case 'pour': W.u = true; W.thuyen = { x: BX, y: 0.42, z: BZ, rx: Math.PI, mui: Math.floor(12 * sm(t, 23.75, 25.2) + 0.001), uot: 1 }; break;
    case 'flip': { const k = sm(t, 26.25, 27.05); W.u = k < 0.5; W.thuyen = { x: BX, y: 0.42 + 1.4 * Math.sin(Math.PI * k), z: BZ + 0.4 * Math.sin(Math.PI * k), rx: Math.PI * (1 + k), mui: 12, uot: 1 - k * 0.6 }; break; }
    case 'mock': W.thuyen = { x: BX, y: 0.42, z: BZ, mui: 12, uot: 0.2 }; break;
    case 'kids': W.thuyen = { x: BX, y: 0.42, z: BZ, mui: 12, son: sm(t, 31.95, 33.1) }; break;
    case 'honest': W.vit = [[RX + 0.9 - (t - 33.6) * 0.25, RZ + 1.4, Math.PI], VIT0[1], VIT0[2]]; break;
    case 'roll': { const z = lerp(BZ, 1.0, sm(t, 36.3, 37.4)), L = lan(z); W.thuyen = { x: BX, y: L.y, z, rx: L.rx, mui: 12, son: 1 }; W.lan = [[BX, z + 0.9, 0.16], [BX, z - 0.6, 0.16], [BX, z - 1.6, 0.16]].filter((l) => l[1] > 0.2); break; }
    case 'float': { const z = lerp(0.2, WZ, sm(t, 37.4, 38.2)), L = lan(z); W.thuyen = { x: BX, y: z < -1.6 ? NOI_TRONG + bob() + 0.12 * Math.exp(-(t - 38.2) * 3) * Math.sin((t - 38.2) * 9) * (t > 38.2) : L.y, z, rx: L.rx, mui: 12, son: 1 }; break; }
    case 'pile': W.dong = Math.round(lerp(14, 40, sm(t, 40.3, 41.8))); break;
    case 'load': { const n = t < 42.6 ? 0 : t < 43.4 ? 10 : 20; W.be = { x: RX, y: beY(n) + bob(0.3), z: RZ, bao: n }; W.dong = 40 - n; break; }
    case 'drink': { const n = t < 45.6 ? 24 : 30, k = sm(t, 44.0, 47.0); W.be = { x: RX, y: lerp(beY(20), WY - 0.26, k) + bob(0.2), z: RZ, bao: n, rz: 0.03 * Math.sin(t * 1.3) }; W.dong = 10; break; }
    case 'shove': { const n = Math.round(lerp(8, 30, sm(t, 47.9, 50.6))); W.thuyen = { x: BX, y: lerp(NOI_TRONG, NOI_DAY, n / 40) + bob(0.5), z: WZ, mui: 12, son: 1, bao: n }; W.be = { x: RX, y: WY - 0.3, z: RZ, bao: 30 }; W.dong = 0; break; }
    case 'wood': W.thuyen = { x: BX, y: NOI_DAY + 0.06 + bob(0.5), z: WZ, mui: 12, son: 1, bao: 34 }; W.be = { x: RX, y: WY - 0.3 - 0.06 * sm(t, 50.9, 53.5) + bob(0.2), z: RZ, bao: 30, rz: 0.03 * Math.sin(t * 1.3) }; W.dong = 0; break;
    case 'tub': W.dong = 0; W.vit = []; break;
    case 'forty': { const z = lerp(WZ - 1.4, -8.0, sm(t, 56.4, 59.3)); W.thuyen = { x: BX + 0.4, y: NOI_DAY + bob(0.5), z, mui: 12, son: 1, bao: 40 }; W.be = { x: RX, y: WY - 0.62, z: -8, bao: 0 }; W.dong = 0; W.vit = [VIT0[0], VIT0[2]]; W.troi = [[RX - 1.6, -7.2], [RX + 1.4, -8.8]]; break; }
    case 'end': { const z = lerp(-8.0, -13.5, sm(t, 59.3, 66.6)); W.thuyen = { x: BX + 0.4 + (t - 59.3) * 0.15, y: NOI_DAY + bob(0.5), z, mui: 12, son: 1, bao: 40 }; W.be = { x: RX, y: WY - 0.62, z: -8, bao: 0 }; W.dong = 0;
      W.vit = [[RX + 1.6 - (t - 59.3) * 0.12, -7.0, Math.PI], [RX - 1.4, -9.2 + (t - 59.3) * 0.08, 0.6], [RX + 2.2, -9.4, 2.4]]; W.troi = [[RX - 1.7, -7.1], [RX + 1.5, -8.7], [RX - 0.6, -9.6], [RX + 2.6, -7.6]]; break; }
  }
  return W;
};

// ---------- diễn viên ----------
const P = (T, who, o, pos, extra = {}) => ({ key: (typeof who === 'string' ? who : who.top) + JSON.stringify(o), draw: (p) => T.nguoi(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const cuoi = (f, k = 0) => ({ bob: q(Math.abs(Math.sin((f + k) * 0.55)) * 0.025, 3), tilt: q(4 * Math.sin((f + k) * 0.5), 1) });
const DAN_LANG = [['bill', 31], ['mae', 41], ['sam', 51], ['nina', 61], ['leo', 71], ['lily', 81]];
export const actorsAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30, tint = '#ffffff', Wd = worldAt(f);
  const put = (who, o, pos, extra = {}) => out.push(P(T, who, { seed: o.seed || 3, blink: blinkAt(f, o.seed || 3), ...o }, pos, { tint, ...extra }));
  const noi = { blob: false };                                   // nhân vật đứng trên thuyền / bè: không đổ bóng tròn xuống đất
  const beTop = Wd.be.y + 0.17, thuyenDay = Wd.thuyen.y - 0.42 + 0.12;
  const dan = (x, z, i, o = {}) => { const [ten, seed] = DAN_LANG[i % 6]; put(ten, { seed, expr: 'neutral', L: 'hip', facing: x > 0.4 ? -1 : 1, look: 0, ...o }, [x, 0, z]); };
  switch (S.id) {
    case 'hook': { const tb = Wd.thuyen.z; put('mason', { seed: 3, expr: t > 1.6 ? 'grin' : 'stubborn', L: 'push', R: 'push', facing: -1, step: t < 3.2 ? q((g * 0.06) % 1, 2) : 0, tilt: -6 }, [BX + 0.3, 0, Math.max(0.5, tb + 2.1)]); break; }
    case 'flood': break;
    case 'stuck': { dan(-2.2, 4.2, 0, { expr: 'nervous', L: 'cheek', R: 'point', facing: 0, back: false }); dan(2.8, 4.0, 1, { expr: 'nervous', L: 'cheek', R: 'hang' }); dan(-0.6, 4.9, 2, { expr: 'stern', L: 'cross', R: 'cross' }); break; }
    case 'deal': { const chi = t >= 10.2 && t < 12.0, mai = t >= 13.0;
      put('miller', { seed: 61, expr: mai ? 'grin' : 'stern', L: chi ? 'point' : 'hip', R: mai ? 'up' : t < 10.2 ? 'out' : 'hip', facing: chi ? -1 : 0, look: chi ? -0.4 : 0 }, [0.5, 0, 4.4]);
      put('mason', { seed: 3, expr: 'squint', L: 'hang', R: 'hold', prop: 'hoe', facing: 1, look: 0.5 }, [-1.25, 0, 4.7]); put('rafter', { seed: 22, expr: 'smirk', L: 'hip', R: 'cross', facing: -1, look: -0.5 }, [2.3, 0, 4.7]); break; }
    case 'raft': { const k = Math.floor(g / 8) % 2; put('rafter', { seed: 22, expr: 'grin', R: k ? 'lift' : 'out', prop: 'hammer', L: 'hip', facing: -1 }, [RX - 0.7, beTop, RZ + 0.4], noi); break; }
    case 'duck': put('rafter', { seed: 22, expr: 'happy', R: 'thumb', L: 'hip', facing: 1, look: 0.4 }, [RX - 1.0, beTop, RZ + 0.1], noi); break;
    case 'jump': { const k = sm(t, 19.4, 20.25), len = t >= 20.25; put('miller', { seed: 61, expr: len ? 'happy' : 'grin', L: 'up', R: 'up', facing: -1, bob: len ? 0 : 0 }, [RX + 0.6, lerp(0, beTop, k) + 0.8 * Math.sin(Math.PI * k), lerp(0.9, RZ + 0.5, k)], noi);
      put('rafter', { seed: 22, expr: 'grin', L: 'hip', R: 'thumb', facing: 1, look: 0.4 }, [RX - 1.2, beTop, RZ - 0.2], noi); break; }
    case 'mix': { const k = Math.floor(g / 7) % 2; put('mason', { seed: 3, expr: 'stubborn', L: 'hold', R: k ? 'hold' : 'push', prop: 'hoe', facing: -1, tilt: k ? -4 : 3 }, [-0.4, 0, 6.3]); break; }
    case 'pour': put('mason', { seed: 3, expr: 'stubborn', R: 'lift', prop: 'bucket', L: 'hip', facing: -1, look: -0.4 }, [BX + 2.3, 0, BZ + 0.9]); break;
    case 'flip': { const nang = t < 27.05; put('mason', { seed: 3, expr: nang ? 'pained' : 'grin', L: nang ? 'up' : 'hip', R: nang ? 'up' : 'thumb', facing: -1, look: -0.3 }, [BX + 2.6, 0, BZ + 1.0]); break; }
    case 'mock': { const go = t < 29.6, gk = Math.floor(g / 5) % 2;
      put('rafter', { seed: 22, expr: go ? 'smirk' : 'laugh', L: go ? 'hip' : 'belly', R: go ? (gk ? 'out' : 'point') : 'point', facing: -1, look: -0.6, ...(go ? {} : cuoi(f)) }, [BX + 2.6, 0, 4.1]);
      put('mason', { seed: 3, expr: 'squint', L: 'cross', R: 'cross', facing: 1, look: 0.5 }, [BX - 2.1, 0, 4.2]); break; }
    case 'kids': { const k = Math.floor(g / 8) % 2; put('mia', { seed: 17, expr: 'happy', R: k ? 'lift' : 'out', prop: 'paint', facing: 1, look: 0.4 }, [BX - 2.2, 0, 5.1], { s: 0.7 }); put('ruby', { seed: 15, expr: 'grin', R: k ? 'out' : 'lift', prop: 'paint', facing: -1, look: -0.4 }, [BX + 2.1, 0, 5.1], { s: 0.7 }); break; }
    case 'honest': break;
    case 'roll': { const z = Wd.thuyen.z; put('mason', { seed: 3, expr: 'stubborn', L: 'push', R: 'push', facing: -1, step: t > 36.3 ? q((g * 0.07) % 1, 2) : 0, tilt: -6 }, [BX + 0.4, 0, z + 2.2]); break; }
    case 'float': if (t >= 38.5) put('mason', { seed: 3, expr: 'grin', L: 'hip', R: 'thumb', facing: 1, look: 0.4 }, [BX + 0.4, thuyenDay, WZ + 0.2], noi);
      else put('mason', { seed: 3, expr: 'shock', L: 'cheek', R: 'hang', facing: -1 }, [BX + 2.2, 0, 0.9]); break;
    case 'pile': { for (let i = 0; i < 5; i++) { const di = ((g * 0.02 + i * 0.27) % 1), x = [-3.2, 3.6, -1.6, 2.4, 4.6][i], z = lerp(9, 3.8, di); dan(x, z, i, { R: 'hold', prop: 'sack', L: 'hip', expr: 'smile', facing: 0, step: q((g * 0.06 + i * 0.3) % 1, 2) }); } break; }
    case 'load': put('rafter', { seed: 22, expr: 'grin', R: 'hold', prop: 'sack', L: 'hip', facing: 1, look: 0.3 }, [RX - 1.6, beTop, RZ + 0.7], noi); break;
    case 'drink': put('rafter', { seed: 22, expr: t > 45.6 ? 'shock' : 'nervous', R: 'hold', prop: 'sack', L: 'cheek', facing: 1, look: 0.3, tilt: q(2 * Math.sin(g * 0.5), 1) }, [RX - 1.6, beTop, RZ + 0.7], noi); break;
    case 'shove': put('mason', { seed: 3, expr: 'smile', L: 'hip', R: 'hold', prop: 'sack', facing: 1, look: 0.3 }, [BX + 1.5, thuyenDay + 0.25, WZ + 0.3], noi); break;
    case 'wood': put('rafter', { seed: 22, expr: 'pained', L: 'cheek', R: 'hold', prop: 'sack', facing: -1, look: -0.3 }, [RX - 1.6, beTop, RZ + 0.7], noi); break;
    case 'tub': put('mia', { seed: 17, expr: 'happy', R: 'point', L: 'hip', facing: -1, look: -0.5 }, [9.9, 0, 3.6], { s: 0.7 }); break;
    case 'forty': { const top = Wd.thuyen.y - 0.42 + 1.0; put('miller', { seed: 61, expr: 'happy', L: 'up', R: 'wave', wv: g * 0.4, facing: 1 }, [Wd.thuyen.x + 0.2, top, Wd.thuyen.z + 0.1], noi);
      put('mason', { seed: 3, expr: 'grin', L: 'hip', R: 'thumb', facing: 1 }, [Wd.thuyen.x + 1.9, thuyenDay + 0.3, Wd.thuyen.z + 0.35], noi);
      put('rafter', { seed: 22, expr: 'shock', R: 'lift', prop: 'sack', L: 'hang' }, [RX, WY - 0.62 + 0.17, -8], noi); break; }
    case 'end': { const top = Wd.thuyen.y - 0.42 + 1.0;
      put('rafter', { seed: 22, expr: t < 62.3 ? 'nervous' : 'dazed', R: 'lift', prop: 'sack', L: 'hang', tilt: q(2 * Math.sin(g * 0.3), 1), headTilt: t > 63 ? 6 : 0 }, [RX, WY - 0.62 + 0.17, -8], noi);
      put('miller', { seed: 61, expr: 'happy', L: 'hip', R: 'wave', wv: g * 0.4, facing: 1 }, [Wd.thuyen.x + 0.2, top, Wd.thuyen.z + 0.1], noi); put('mason', { seed: 3, expr: 'grin', L: 'hip', R: 'wave', wv: g * 0.3, facing: 1 }, [Wd.thuyen.x + 1.9, thuyenDay + 0.3, Wd.thuyen.z + 0.35], noi); break; }
  }
  return out;
};

// ---------- hiệu ứng 2D: nước bắn, gợn tròn, mũi tên nước đẩy lên ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const veNuoc = (p, ph) => { const g = p.g; g.save(); g.lineCap = 'round'; for (let i = 0; i < 11; i++) { const u = (ph + i * 0.09) % 1, x = 300 + (i - 5) * 40 * (0.4 + u), y = 900 - Math.sin(u * Math.PI) * 520 + (i % 3) * 30; g.globalAlpha = 0.95 - u * 0.4; g.beginPath(); g.ellipse(x, y, 30 - (i % 3) * 7, 20 - (i % 3) * 5, 0.5, 0, 6.3); g.fillStyle = i % 2 ? '#bfe6ff' : '#6ab8ec'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a5a9a'; g.stroke(); } g.restore(); };
const veGon = (p, ph) => { const g = p.g; g.save(); for (let i = 0; i < 3; i++) { const u = (ph + i / 3) % 1; g.globalAlpha = (1 - u) * 0.9; g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.beginPath(); g.ellipse(300, 940, 80 + u * 220, 18 + u * 50, 0, 0, 6.3); g.stroke(); } g.restore(); };
const veMuiTen = (p, ph) => { const g = p.g; g.save(); g.translate(300, 860 - ph * 60); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -240); g.lineTo(110, -100); g.lineTo(45, -100); g.lineTo(45, 120); g.lineTo(-45, 120); g.lineTo(-45, -100); g.lineTo(-110, -100); g.closePath(); g.lineWidth = 16; g.strokeStyle = '#123a6a'; g.stroke(); g.fillStyle = '#e8f6ff'; g.fill(); g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), g = f - S.a, out = [], t = f / 30, Wd = worldAt(f);
  const ph = (i, v = 0.05) => q((g * v + i * 0.37) % 1, 2);
  const gon = (x, z, s, i = 0) => { const a = ph(i, 0.03); out.push(FX('gon' + a, (p) => veGon(p, a), [x, WY - 0.55 * s, z], s, { alpha: 0.8 })); };
  const ban = (x, z, s, i = 0) => { const a = ph(i, 0.07); out.push(FX('ban' + a, (p) => veNuoc(p, a), [x, WY - 0.1, z], s)); };
  switch (S.id) {
    case 'hook': if (t > 2.3) { ban(BX - 1.2, Wd.thuyen.z - 0.8, 1.4, 0); ban(BX + 1.3, Wd.thuyen.z - 0.6, 1.2, 1); gon(BX, Wd.thuyen.z, 2.4); } break;
    case 'flood': gon(-17, -9, 3, 0); break;
    case 'jump': if (t > 20.2 && t < 21.0) { ban(RX - 0.4, RZ + 1.4, 0.9, 0); gon(RX, RZ + 1.2, 2.0); } break;
    case 'duck': case 'honest': gon(RX + 1.2, RZ + 1.4, 1.0); break;
    case 'float': if (t > 37.7 && t < 38.9) { ban(BX - 1.4, WZ + 1.2, 1.3, 0); ban(BX + 1.4, WZ + 1.2, 1.1, 2); } if (t > 37.9) gon(BX, WZ + 1.0, 2.6); break;
    case 'drink': gon(RX, RZ + 1.4, 2.4); if (t > 45.6) ban(RX - 1.1, RZ + 1.5, 0.7, 1); break;
    case 'shove': { gon(BX, WZ + 1.2, 2.8, 0); if (t > 48.3) for (let i = 0; i < 3; i++) { const a = q((g * 0.04 + i * 0.33) % 1, 2); out.push(FX('mt' + a, (p) => veMuiTen(p, a), [BX - 1.8 + i * 1.8, WY - 0.6, WZ + 1.9], 0.7, { alpha: 0.95 })); } break; }
    case 'wood': gon(RX, RZ + 1.4, 2.0); break;
    case 'end': gon(RX, -7.4, 1.6); break;
  }
  return out;
};
