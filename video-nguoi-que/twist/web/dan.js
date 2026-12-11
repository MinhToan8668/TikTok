FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.smirk = { eye: ["lid", "lid"], brow: [-2, 3], mouth: "smirk" };
FACE.happy = { eye: ["happy", "happy"], brow: [-3, -3], mouth: "smileWide" };

// ---------------- Dàn nhân vật hiện đại của Twist Everything (thiết kế riêng), vẽ trên Pen / blob / face của toonbase ----------------
export const DAN = {
  cole: { top: "#f28a1c", pants: "#3b4660", skin: SKIN, vest: true, hardhat: "#f6c531", shoes: "#3a2a22" },
  don: { top: "#2f3a55", pants: "#2a3148", skin: "#f5c9a0", suit: true, tie: "#c0353a", hardhat: "#f4f4f0", moustache: "#3a2a20", stout: true, shoes: "#1f1a1a" },
  hannah: { top: "#8c3b6a", pants: "#4a2f45", skin: "#ecd0b6", suit: true, sash: "#e8c45a", hair: "#6b3f2a", shoes: "#3a2030" },
  duke: { top: "#b5453f", pants: "#3d4440", skin: "#c99067", cap: "#2f5f6a", beard: "#2a201a", stout: true },
  sam: { top: "#3f6fb5", pants: "#2f3550", skin: "#f5c9a0", cap: "#2a3a66", tie: "#1f2a44" },
  leo: { top: "#e8c531", pants: "#3b3f52", skin: "#c99067", hair: "#1e1714", moustache: "#1e1714" },
  bill: { top: "#7a8a5a", pants: "#5a4a3a", skin: "#f3d6bb", hair: "#e8e6df", glasses: true, moustache: "#e8e6df" },
  lily: { top: "#e2607a", pants: "#3b5b9a", skin: SKIN, hair: "#5a3b2a", dress: "#e2607a" },
  nina: { top: "#4fa3a0", pants: "#3b3f52", skin: "#c99067", hair: "#1e1714" },
  mia: { top: "#f2c14e", pants: "#5a7fc2", skin: SKIN, hair: "#8a5a2a", dress: "#f2c14e", kid: true },
  ruby: { top: "#7b5ac9", pants: "#3b3f52", skin: "#ecd0b6", cap: "#e2453c", kid: true },
  mae: { top: "#9a86b8", pants: "#5a5068", skin: "#f3d6bb", hair: "#dcd8d0", glasses: true, dress: "#9a86b8", stout: true },
  jan: { top: "#6f8fa8", pants: "#56708a", skin: "#f5c9a0", cap: "#3f5a72", moustache: "#5a4030", shoes: "#3a2a22" },
  eng: { top: "#f1ede2", pants: "#3b4660", skin: SKIN, tie: "#c0353a", hardhat: "#f4f4f0", glasses: true, stout: true, shoes: "#1f1a1a" },
  owner: { top: "#3f5a48", pants: "#2f4438", skin: "#ecd0b6", suit: true, tie: "#d9a441", hair: "#8a8a92", moustache: "#8a8a92", stout: true, shoes: "#1f1a1a" },
  tenant: { top: "#3a3a48", pants: "#2c2c38", skin: "#c99067", suit: true, tie: "#7b5ac9", hair: "#1e1714", shoes: "#1f1a1a" },
  shep: { top: "#8a6a48", pants: "#4a4238", skin: "#f5c9a0", cap: "#5a5248", beard: "#7a5a3a", shoes: "#3a2a22" },
  rival: { top: "#3f6a52", pants: "#3a3a44", skin: SKIN, suit: true, tie: "#8a2a30", cap: "#2f3a44", moustache: "#2a201a", stout: true, shoes: "#1f1a1a" },
  lord: { top: "#3a2f4a", pants: "#2c2438", skin: "#ecd0b6", suit: true, tie: "#d9a441", tophat: true, moustache: "#8a8a92", stout: true, shoes: "#1f1a1a" },
  farmer: { top: "#4f7fb0", pants: "#6a5238", skin: "#f5c9a0", cap: "#d9b566", moustache: "#5a4030", shoes: "#3a2a22" },
  neigh: { top: "#b5453f", pants: "#3d4440", skin: SKIN, cap: "#3a3238", beard: "#2a201a", stout: true, shoes: "#1f1a1a" },
  mason: { top: "#d0643a", pants: "#3f5a78", skin: "#f5c9a0", cap: "#ece4cc", moustache: "#5a3a22", shoes: "#3a2a22" },
  rafter: { top: "#2f8a72", pants: "#3a3a44", skin: SKIN, cap: "#8a4a2a", beard: "#a0522d", stout: true, shoes: "#5a3a22" },
  miller: { top: "#f4efe2", pants: "#8a7a62", skin: "#ecd0b6", hair: "#cfcac0", moustache: "#cfcac0", stout: true, glasses: true, shoes: "#3a2a22" },
  sweep: { top: "#e8a33a", pants: "#3f5a78", skin: "#c99067", cap: "#2f6a8a", moustache: "#2a201a", shoes: "#3a2a22" },
  capt: { top: "#2f3a55", pants: "#2a3148", skin: SKIN, suit: true, tie: "#c0353a", hair: "#3a2a20", moustache: "#3a2a20", stout: true, glasses: true, shoes: "#1f1a1a" },
  mayor: { top: "#8c3b6a", pants: "#4a2f45", skin: "#ecd0b6", suit: true, sash: "#e8c45a", hair: "#3a2a22", shoes: "#3a2030" },
  laddr: { top: "#d2453a", pants: "#3f4a66", skin: "#f5c9a0", cap: "#f2c14e", moustache: "#5a3a22", shoes: "#3a2a22" },
  icer: { top: "#2f5a8a", pants: "#2c2f3a", skin: SKIN, cap: "#5a4030", beard: "#2a201a", stout: true, shoes: "#22242c", spikes: true },
  tom: { top: "#5d8a3a", pants: "#3b3f52", skin: "#f5c9a0", hair: "#3b2a20" },
  // phim 13 "The Stolen Smile" (Paris 1911): thợ áo choàng trắng, lính gác, hoạ sĩ, nhà thơ, Picasso trẻ, cảnh sát Pháp / Ý, nhà buôn tranh, Mona Lisa vẽ theo kiểu kênh
  peru: { top: "#f4f1e8", pants: "#3a3a44", skin: "#f0c8a0", hair: "#1e1714", moustache: "#1e1714", shoes: "#3a2a22" },
  gac: { top: "#2f4a7a", pants: "#2a3148", skin: "#f3d6bb", cap: "#2a3a66", moustache: "#8a8a92", stout: true, shoes: "#1f1a1a" },
  hoasi: { top: "#c0603a", pants: "#4a4238", skin: SKIN, hair: "#8a5a2a", beard: "#8a5a2a", shoes: "#3a2a22" },
  apol: { top: "#6a4a3a", pants: "#3a3238", skin: "#f5c9a0", hair: "#3a2a20", moustache: "#3a2a20", stout: true, tie: "#2f5f6a", shoes: "#1f1a1a" },
  pica: { top: "#eef0f4", pants: "#2c2c38", skin: "#e0b088", hair: "#121014", shoes: "#1f1a1a" },
  canh: { top: "#26324e", pants: "#26324e", skin: "#f5c9a0", cap: "#1b2440", moustache: "#2a201a", stout: true, shoes: "#111111" },
  cara: { top: "#1c1c24", pants: "#1c1c24", skin: "#e8bf94", cap: "#c0353a", moustache: "#1e1714", shoes: "#111111" },
  geri: { top: "#4a3a5a", pants: "#2c2438", skin: "#f3d6bb", suit: true, tie: "#d9a441", hair: "#bdb8ae", moustache: "#bdb8ae", glasses: true, stout: true, shoes: "#1f1a1a" },
  lisa: { top: "#3d3a1e", pants: "#3d3a1e", skin: "#f2d4a8", hair: "#24160e", dress: "#3d3a1e", longhair: true },
  ba1: { top: "#2f8a72", pants: "#3b3f52", skin: SKIN, hair: "#6b3f2a", dress: "#2f8a72" },
  ba2: { top: "#e8a33a", pants: "#5a4a3a", skin: "#c99067", hair: "#1e1714", dress: "#c0353a" },
  ong1: { top: "#3a2f4a", pants: "#2c2438", skin: "#f3d6bb", suit: true, tie: "#c0353a", tophat: true, moustache: "#3a2a20", shoes: "#1f1a1a" },
  ong2: { top: "#7a8a5a", pants: "#4a4238", skin: "#f5c9a0", cap: "#5a5248", beard: "#5a4030", stout: true, shoes: "#3a2a22" },
};
const mu = (p, H, cx, hc, light, thick, ow, col, u) => { // mũ bảo hộ: vòm + vành + gân giữa
  const y0 = hc - H.b * 0.38, bp = ellPts(cx, y0, H.a * 1.08, H.b * 0.78, 180, 360, 0, 48);
  p.shadedFill(bp, col, mul(col, [0.72, 0.7, 0.66]), light, H.a, 0.4);
  p.clip(bp, () => { p.stroke(ellPts(cx - 22 * u, y0 - 0.34 * H.b, 0.26 * H.a, 0.2 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff88"); p.band([[cx, y0 - H.b], [cx, y0]], mul(col, [0.86, 0.84, 0.8]), 9 * u, 1.4 * u); });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.22, y0], [cx + H.a * 1.22, y0]], col, 8 * u, 1.8 * u, "round");
};
/** Nhân vật nhìn thẳng. opts: expr, blink, look, facing, seed, L/R (tư thế tay), tilt, headTilt, bob, step, prop ('wrench'|'clip'|'phone'|'cup'|'flag'), nohat */
export const nguoi = (p, key, opts = {}) => {
  const O = typeof key === "string" ? DAN[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0, light = rad(-120), step = 0, prop = null, nohat = false, back = false } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, O.kid ? 112 : 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.kid ? 0.85 : O.stout ? 1.14 : 1.08, legsL = O.kid ? 1.0 : 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.pants, INK, 0.45), armCol = mix(O.top, INK, 0.42);
  p.rot = null;
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const sw = step ? Math.cos(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0))) * 7 * u : 0;
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u + sw, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 6.4 * u, legCol);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u, O.shoes || "#4a3426");
    if (O.spikes) for (let k = 0; k < 4; k++) { const x = fx - side * 2 * u + side * k * 4.6 * u; p.poly([[x - 2.2 * u, fy + 4 * u], [x + 2.2 * u, fy + 4 * u], [x, fy + 11 * u]], "#c9cfd6", 1.1 * u); }
  }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.14 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const Sh = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = Sh(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]] };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]] };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]] };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "hold": return { pts: [s, [X(10), s[1] + 0.36 * HH], [tcx + side * 0.75 * T.a, s[1] + 0.3 * HH]], front: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]] };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]] };
      case "eyes": return { pts: [s, [X(18), s[1] - 0.1 * HH], [cx + side * 0.45 * H.a, hc - 0.02 * H.b]], over: true };
      case "sip": return { pts: [s, [X(24), s[1] + 0.1 * HH], [X(16), s[1] - 0.34 * HH]], over: true };
      case "push": return { pts: [s, [X(10), s[1] + 0.34 * HH], [tcx + side * 0.2 * T.a - 26 * u, s[1] + 0.5 * HH]], front: true };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], thumb: true };
      case "out": return { pts: [s, [X(24), s[1] + 0.16 * HH], [X(50), s[1] + 0.1 * HH]] };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]] };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawProp = (hx, hy, side) => {
    if (prop === "wrench") { const a = [hx - side * 4 * u, hy + 10 * u], b = [hx + side * 10 * u, hy - 58 * u]; p.band([a, b], "#aeb6bf", 6 * u, 1.6 * u, "round"); p.ell(b[0], b[1] - 6 * u, 11 * u, 11 * u, "#aeb6bf", 1.8 * u); p.poly([[b[0] - 5 * u, b[1] - 20 * u], [b[0] + 5 * u, b[1] - 20 * u], [b[0] + 4 * u, b[1] - 6 * u], [b[0] - 4 * u, b[1] - 6 * u]], "#00000000", 0); p.ell(b[0], b[1] - 12 * u, 4.5 * u, 6 * u, skin === "x" ? skin : "#f7f1e6", 0); }
    if (prop === "brush") { const a = [hx + 16 * u, hy - 26 * u], b = [hx - 96 * u, sole - 12 * u]; p.band([a, b], "#c9a070", 5 * u, 1.5 * u, "round"); p.poly([[b[0] - 30 * u, b[1] - 6 * u], [b[0] + 26 * u, b[1] - 12 * u], [b[0] + 30 * u, b[1] + 6 * u], [b[0] - 26 * u, b[1] + 12 * u]], "#3f6fb5", 1.8 * u); for (let i = -3; i <= 3; i++) p.stroke([[b[0] + i * 8 * u, b[1] + 6 * u], [b[0] + i * 9 * u - 3 * u, b[1] + 20 * u]], 2.2 * u, "#f4efe2"); }
    if (prop === "watch") { p.ell(hx, hy - 16 * u, 15 * u, 15 * u, "#e8c45a", 2 * u); p.ell(hx, hy - 16 * u, 11 * u, 11 * u, "#fbfaf2", 1.2 * u); p.stroke([[hx, hy - 16 * u], [hx + 6 * u, hy - 23 * u]], 1.8 * u, "#c0353a"); p.poly(rrect(hx - 3 * u, hy - 36 * u, hx + 3 * u, hy - 30 * u, 1 * u), "#e8c45a", 1.2 * u); }
    if (prop === "driver") { const b = [hx + side * 6 * u, hy - 50 * u]; p.band([[hx, hy + 4 * u], [hx + side * 3 * u, hy - 20 * u]], "#d2372f", 8 * u, 1.6 * u, "round"); p.band([[hx + side * 3 * u, hy - 20 * u], b], "#aeb6bf", 3 * u, 1.2 * u); }
    if (prop === "roll") { p.band([[hx - 30 * u, hy + 6 * u], [hx + 34 * u, hy - 10 * u]], "#dfe9f5", 13 * u, 1.8 * u, "round"); p.ell(hx + 34 * u, hy - 10 * u, 4 * u, 6.5 * u, "#7fa8d8", 1.2 * u); }
    if (prop === "paper") { const r = rrect(hx - 18 * u, hy - 44 * u, hx + 18 * u, hy + 6 * u, 2 * u); p.poly(r, "#fbfaf2", 1.8 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 12 * u, hy - 22 * u + i * 7 * u], [hx + 12 * u, hy - 22 * u + i * 7 * u]], 1.4 * u, "#8e8878"); p.band([[hx - 12 * u, hy - 34 * u], [hx + 12 * u, hy - 34 * u]], "#d2372f", 7 * u, 0); }
    if (prop === "case") { const r = rrect(hx - 22 * u, hy + 4 * u, hx + 22 * u, hy + 38 * u, 4 * u); p.poly(r, "#6a4428", 1.8 * u); p.stroke([[hx - 8 * u, hy + 4 * u], [hx - 8 * u, hy - 3 * u], [hx + 8 * u, hy - 3 * u], [hx + 8 * u, hy + 4 * u]], 2.4 * u); p.dot(hx, hy + 20 * u, 2.4 * u, "#e8c45a"); }
    if (prop === "crook") { const a = [hx + side * 2 * u, sole - 6 * u], b = [hx - side * 2 * u, hy - 120 * u]; p.band([a, b], "#8a5a34", 5 * u, 1.5 * u, "round"); p.stroke(ellPts(b[0] + side * 14 * u, b[1], 14 * u, 16 * u, 180, 400, 0, 16), 5 * u + 3, INK); p.stroke(ellPts(b[0] + side * 14 * u, b[1], 14 * u, 16 * u, 180, 400, 0, 16), 5 * u, "#8a5a34"); }
    if (prop === "trowel") { p.band([[hx, hy + 6 * u], [hx + side * 6 * u, hy - 22 * u]], "#8a5a34", 6 * u, 1.5 * u, "round"); p.poly([[hx + side * 2 * u, hy - 22 * u], [hx + side * 26 * u, hy - 30 * u], [hx + side * 8 * u, hy - 60 * u]], "#c9cfd6", 1.8 * u); }
    if (prop === "stone") p.poly(ellPts(hx, hy - 16 * u, 22 * u, 15 * u, 0, 360, 0.2, 9), "#9a968c", 2 * u);
    if (prop === "note") { p.poly(rrect(hx - 12 * u, hy - 24 * u, hx + 12 * u, hy - 4 * u, 1.5 * u), "#fbfaf2", 1.6 * u); p.stroke([[hx - 7 * u, hy - 17 * u], [hx + 7 * u, hy - 17 * u]], 1.3 * u, "#8e8878"); p.stroke([[hx - 7 * u, hy - 11 * u], [hx + 4 * u, hy - 11 * u]], 1.3 * u, "#8e8878"); }
    if (prop === "racket") { p.band([[hx, hy + 8 * u], [hx + side * 6 * u, hy - 40 * u]], "#8a5a34", 4.5 * u, 1.5 * u, "round"); const c = [hx + side * 12 * u, hy - 82 * u], e = ellPts(c[0], c[1], 30 * u, 42 * u, 0, 360, 0.14 * side, 28); p.poly(e, "#ffffff22", 0); p.clip(e, () => { for (let i = -5; i <= 5; i++) { p.stroke([[c[0] + i * 9 * u, c[1] - 50 * u], [c[0] + i * 9 * u, c[1] + 50 * u]], 1.1 * u, "#f4efe2"); p.stroke([[c[0] - 40 * u, c[1] + i * 9 * u], [c[0] + 40 * u, c[1] + i * 9 * u]], 1.1 * u, "#f4efe2"); } }); p.stroke([...e, e[0]], 4.5 * u + 3, INK); p.stroke([...e, e[0]], 4.5 * u, "#c8342c"); }
    if (prop === "umbrella") { const flip = opts.flip || 0, top = [hx + side * 8 * u, hy - 118 * u]; p.band([[hx, hy + 8 * u], top], "#4a4d58", 3.5 * u, 1.3 * u, "round"); const d = flip ? -1 : 1, pts = [...ellPts(top[0], top[1] + 6 * u, 78 * u, 46 * u * d, 180, 360, 0, 24)]; for (let i = 4; i >= 0; i--) { const x = top[0] - 78 * u + (i + 0.5) * 31.2 * u; pts.push([x + 15.6 * u, top[1] + 6 * u], [x, top[1] + (6 - 9 * d) * u]); } p.gradFill(pts, "#c8342c", "#8a2028", light); p.clip(pts, () => { for (const k of [-0.5, 0.5]) p.stroke([[top[0] + k * 62 * u, top[1] + 6 * u], [top[0], top[1] - 40 * u * d]], 1.6 * u); }); p.inkRing(pts, ow * 0.8, thick); }
    if (prop === "clip") { const r = rrect(hx - 20 * u, hy - 34 * u, hx + 20 * u, hy + 22 * u, 3 * u); p.poly(r, "#8a5a34", 1.8 * u); p.poly(rrect(hx - 16 * u, hy - 28 * u, hx + 16 * u, hy + 18 * u, 2 * u), "#fbfaf2", 1.2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 11 * u, hy - 18 * u + i * 9 * u], [hx + 11 * u, hy - 18 * u + i * 9 * u]], 1.4 * u, "#8e8878"); p.poly(rrect(hx - 7 * u, hy - 38 * u, hx + 7 * u, hy - 30 * u, 2 * u), "#aeb6bf", 1.2 * u); }
    if (prop === "phone") { p.poly(rrect(hx - 9 * u, hy - 30 * u, hx + 9 * u, hy + 6 * u, 3 * u), "#22242c", 1.4 * u); p.poly(rrect(hx - 6.5 * u, hy - 26 * u, hx + 6.5 * u, hy + 1 * u, 1.5 * u), "#9fd4ff", 0); }
    if (prop === "torch") { const tp = [hx + side * 10 * u, hy - 44 * u]; p.band([[hx, hy + 10 * u], tp], "#7a5234", 6 * u, 1.5 * u, "round"); p.poly([[tp[0] - 16 * u, tp[1] + 2 * u], [tp[0] - 12 * u, tp[1] - 30 * u], [tp[0] - 3 * u, tp[1] - 18 * u], [tp[0] + 4 * u, tp[1] - 52 * u], [tp[0] + 14 * u, tp[1] - 22 * u], [tp[0] + 17 * u, tp[1] + 2 * u]], "#ff8a1e", 1.8 * u); p.poly([[tp[0] - 7 * u, tp[1] + 1 * u], [tp[0] + 1 * u, tp[1] - 26 * u], [tp[0] + 8 * u, tp[1] + 1 * u]], "#ffe066", 0); }
    if (prop === "bucket") { p.poly([[hx - 20 * u, hy + 8 * u], [hx + 20 * u, hy + 8 * u], [hx + 15 * u, hy + 46 * u], [hx - 15 * u, hy + 46 * u]], "#9aa3ad", 1.8 * u); p.band([[hx - 20 * u, hy + 10 * u], [hx + 20 * u, hy + 10 * u]], "#5aa9e6", 6 * u, 1.2 * u); p.stroke([[hx - 18 * u, hy + 8 * u], [hx - 8 * u, hy - 6 * u], [hx + 8 * u, hy - 6 * u], [hx + 18 * u, hy + 8 * u]], 2.2 * u); }
    if (prop === "hoe") { const a = [hx + 10 * u, hy - 40 * u], b = [hx - 70 * u, sole - 30 * u]; p.band([a, b], "#c9a070", 5 * u, 1.5 * u, "round"); p.poly([[b[0] - 4 * u, b[1] - 6 * u], [b[0] + 4 * u, b[1] + 22 * u], [b[0] - 30 * u, b[1] + 26 * u], [b[0] - 30 * u, b[1] + 4 * u]], "#9aa3ad", 1.8 * u); p.poly([[b[0] - 30 * u, b[1] + 14 * u], [b[0] - 4 * u, b[1] + 14 * u], [b[0] - 4 * u, b[1] + 25 * u], [b[0] - 30 * u, b[1] + 26 * u]], "#8a8c8e", 0); }
    if (prop === "paint") { const tp = [hx + side * 14 * u, hy - 40 * u]; p.band([[hx, hy + 6 * u], tp], "#c9a070", 5 * u, 1.4 * u, "round"); p.poly(rrect(tp[0] - 7 * u, tp[1] - 18 * u, tp[0] + 7 * u, tp[1] + 2 * u, 2 * u), "#e2453c", 1.6 * u); }
    if (prop === "hammer") { const tp = [hx + side * 8 * u, hy - 46 * u]; p.band([[hx, hy + 8 * u], tp], "#8a5a34", 6 * u, 1.5 * u, "round"); p.poly(rrect(tp[0] - 20 * u, tp[1] - 12 * u, tp[0] + 20 * u, tp[1] + 6 * u, 3 * u), "#6a707a", 1.8 * u); }
    if (prop === "sack") { p.poly([[hx - 24 * u, hy + 4 * u], [hx - 6 * u, hy - 6 * u], [hx + 22 * u, hy + 2 * u], [hx + 26 * u, hy + 40 * u], [hx - 2 * u, hy + 50 * u], [hx - 26 * u, hy + 38 * u]], "#a89468", 1.8 * u); p.band([[hx - 14 * u, hy + 18 * u], [hx + 14 * u, hy + 30 * u]], "#6a8fb0", 5 * u, 0); }
    if (prop === "broom") { const tp = [hx + side * 14 * u, hy + 150 * u]; p.band([[hx - side * 6 * u, hy - 70 * u], tp], "#a5784a", 6 * u, 1.5 * u, "round"); p.poly([[tp[0] - 34 * u, tp[1] + 34 * u], [tp[0] - 12 * u, tp[1] - 6 * u], [tp[0] + 12 * u, tp[1] - 6 * u], [tp[0] + 34 * u, tp[1] + 34 * u]], "#e2b84a", 1.8 * u); for (const k of [-16, -5, 6, 17]) p.stroke([[tp[0] + k * 0.5 * u, tp[1]], [tp[0] + k * u, tp[1] + 32 * u]], 1.4 * u); p.band([[tp[0] - 14 * u, tp[1] + 2 * u], [tp[0] + 14 * u, tp[1] + 2 * u]], "#c0353a", 5 * u, 1.2 * u); }
    if (prop === "sign") { const tp = [hx + side * 6 * u, hy - 70 * u]; p.band([[hx, hy + 20 * u], tp], "#7a7f88", 5 * u, 1.4 * u, "round"); p.poly(rrect(tp[0] - 46 * u, tp[1] - 34 * u, tp[0] + 46 * u, tp[1] + 10 * u, 4 * u), "#f4f1e8", 2 * u); p.g.save(); const [qx, qy] = p.P(tp[0], tp[1]); p.g.translate(qx, qy); if (p.rot) p.g.rotate(p.rot[0]); /* chữ nghiêng theo thân như tấm biển */ p.g.fillStyle = "#c0353a"; p.g.font = `900 ${12 * u}px sans-serif`; p.g.textAlign = "center"; p.g.fillText("NO", 0, -16 * u); p.g.fillText("LITTERING", 0, 0); p.g.restore(); }
    // tranh Mona Lisa vẽ theo kiểu kênh: khung vàng, nền xanh rêu, đầu tròn tóc sẫm
    // ảnh bức Mona Lisa thật (web/anh/monalisa.jpg, the.html nạp sẵn vào globalThis.LISA), dán theo p.P nên nghiêng cùng thân
    const anhThat = (x0, y0, x1, y1) => { const im = globalThis.LISA; if (!im || !im.naturalWidth) return false; const [ax, ay] = p.P(x0, y0), [bx, by] = p.P(x1, y0), [cx2, cy2] = p.P(x0, y1); const iw = im.naturalWidth, ih = im.naturalHeight, kr = (x1 - x0) / (y1 - y0), sh = Math.min(ih, iw / kr), sw = sh * kr; p.g.save(); p.g.transform(bx - ax, by - ay, cx2 - ax, cy2 - ay, ax, ay); p.g.imageSmoothingQuality = "high"; p.g.drawImage(im, (iw - sw) / 2, (ih - sh) * 0.3, sw, sh, 0, 0, 1, 1); p.g.restore(); return true; };
    // tranh Mona Lisa: khung vàng viền mực, trong là ảnh thật (dự phòng: vẽ theo kiểu kênh nếu chưa nạp ảnh)
    const tranh = (x, y, w, h) => { p.poly(rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 2 * u), "#d9a441", 2 * u); const m = 6 * u; if (anhThat(x - w / 2 + m, y - h / 2 + m, x + w / 2 - m, y + h / 2 - m)) { p.stroke([[x - w / 2 + m, y - h / 2 + m], [x + w / 2 - m, y - h / 2 + m], [x + w / 2 - m, y + h / 2 - m], [x - w / 2 + m, y + h / 2 - m], [x - w / 2 + m, y - h / 2 + m]], 1.2 * u); return; } p.poly(rrect(x - w / 2 + m, y - h / 2 + m, x + w / 2 - m, y + h / 2 - m, 1 * u), "#5f6e45", 1.2 * u); p.poly(rrect(x - w * 0.28, y + h * 0.05, x + w * 0.28, y + h / 2 - 6 * u, 6 * u), "#3d3a1e", 0); p.ell(x, y - h * 0.1, w * 0.17, h * 0.15, "#24160e", 0); p.ell(x, y - h * 0.08, w * 0.13, h * 0.12, "#f2d4a8", 1 * u); p.stroke([[x - w * 0.05, y - h * 0.03], [x, y - h * 0.015], [x + w * 0.05, y - h * 0.03]], 1.4 * u); };
    if (prop === "tranh") tranh(hx - side * 10 * u, hy - 20 * u, 58 * u, 80 * u);
    if (prop === "nhac") tranh(cx, hy - 44 * u, 70 * u, 96 * u);
    // "giau" (tranh giấu dưới áo) vẽ ngay sau thân, xem chỗ p.inkRing(tp...)
    if (prop === "palette") { p.poly(ellPts(hx, hy - 8 * u, 30 * u, 20 * u, 0, 360, 0.2, 24), "#c9a070", 1.8 * u); for (const [dx, dy, c] of [[-14, -14, "#e2453c"], [-2, -18, "#f2c14e"], [10, -14, "#3f6fb5"], [16, -4, "#2f8a72"]]) p.dot(hx + dx * u, hy + dy * u, 4.5 * u, c); p.band([[hx + 20 * u, hy + 4 * u], [hx + 40 * u, hy - 40 * u]], "#8a5a34", 3 * u, 1 * u, "round"); }
    if (prop === "cup") { p.poly([[hx - 10 * u, hy - 26 * u], [hx + 10 * u, hy - 26 * u], [hx + 7 * u, hy + 6 * u], [hx - 7 * u, hy + 6 * u]], "#fbfaf2", 1.6 * u); p.band([[hx - 9 * u, hy - 12 * u], [hx + 9 * u, hy - 12 * u]], "#b5653f", 8 * u, 0); p.poly(rrect(hx - 12 * u, hy - 31 * u, hx + 12 * u, hy - 25 * u, 2 * u), "#3a2a22", 1.2 * u); }
  };
  const drawArm = (a, side) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.6 * u, armCol);
    const [hx, hy] = a.pts[2];
    if (prop && side === 1) drawProp(hx, hy, side);
    p.dot(hx, hy, 5.8 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  arms.forEach((a, i) => { if (!a.front && !a.over) drawArm(a, i ? 1 : -1); });
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.4 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.4 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light);
  p.clip(tp, () => {
    if (back) { if (O.vest) for (const k of [0.5, 0.74]) p.band([[tcx - 1.4 * T.a, chin + k * HH], [tcx + 1.4 * T.a, chin + k * HH]], "#f4f6c8", 0.07 * HH, 1.2 * u); if (O.vest) p.band([[tcx, chin - 0.1 * HH], [tcx, torsoBot]], "#f4f6c8", 0.05 * HH, 1.0 * u); }
    else if (O.suit) {
      p.poly([[tcx - 0.34 * T.a, chin - 0.1 * HH], [tcx + 0.34 * T.a, chin - 0.1 * HH], [tcx, chin + 0.5 * HH]], "#f4efe2", 1.6 * u);
      if (O.tie) p.poly([[tcx - 5 * u, chin + 0.02 * HH], [tcx + 5 * u, chin + 0.02 * HH], [tcx + 7 * u, chin + 0.36 * HH], [tcx, chin + 0.46 * HH], [tcx - 7 * u, chin + 0.36 * HH]], O.tie, 1.4 * u);
      p.stroke([[tcx, chin + 0.5 * HH], [tcx, torsoBot]], 1.6 * u);
    } else if (O.vest) {
      p.poly([[tcx - 0.3 * T.a, chin - 0.1 * HH], [tcx + 0.3 * T.a, chin - 0.1 * HH], [tcx, chin + 0.34 * HH]], "#3b4660", 1.6 * u);
      for (const k of [0.5, 0.74]) p.band([[tcx - 1.4 * T.a, chin + k * HH], [tcx + 1.4 * T.a, chin + k * HH]], "#f4f6c8", 0.07 * HH, 1.2 * u);
      for (const s of [-1, 1]) p.band([[tcx + s * 0.42 * T.a, chin - 0.1 * HH], [tcx + s * 0.42 * T.a, torsoBot]], "#f4f6c8", 0.05 * HH, 1.0 * u);
    } else {
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.14 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
      if (O.tie) p.poly([[tcx - 4 * u, chin + 0.1 * HH], [tcx + 4 * u, chin + 0.1 * HH], [tcx + 6 * u, chin + 0.4 * HH], [tcx, chin + 0.48 * HH], [tcx - 6 * u, chin + 0.4 * HH]], O.tie, 1.4 * u);
    }
    if (O.sash) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.sash, 0.15 * HH, 1.6 * u);
    if (!dress) p.band([[tcx - 1.4 * T.a, torsoBot - 0.06 * HH], [tcx + 1.4 * T.a, torsoBot - 0.06 * HH]], mix(O.pants, INK, 0.2), 0.14 * HH, 1.4 * u);
  });
  p.inkRing(tp, ow, thick);
  if (prop === "giau") {   // tranh có khung giấu dưới áo: góc khung thò ra dưới vạt áo, áo phồng thành hình chữ nhật
    const gx = tcx + 4 * u, gy = torsoBot - 0.02 * HH, a = rad(-9), w = 54 * u, h = 78 * u;
    const R = (x, y) => [gx + x * Math.cos(a) - y * Math.sin(a), gy + x * Math.sin(a) + y * Math.cos(a)];
    const fr = [R(-w / 2, -h / 2), R(w / 2, -h / 2), R(w / 2, h / 2), R(-w / 2, h / 2)], inr = [R(-w / 2 + 7 * u, -h / 2 + 7 * u), R(w / 2 - 7 * u, -h / 2 + 7 * u), R(w / 2 - 7 * u, h / 2 - 7 * u), R(-w / 2 + 7 * u, h / 2 - 7 * u)];
    p.poly(fr, "#d9a441", 2 * u); p.poly(inr, "#5f6e45", 1.2 * u);
    p.clip(fr, () => { p.clip(tp, () => { p.gradFill(tp, O.top, mul(O.top, SH_CLOTH), light); p.band([[tcx - 1.4 * T.a, torsoBot - 0.06 * HH], [tcx + 1.4 * T.a, torsoBot - 0.06 * HH]], mix(O.pants, INK, 0.2), 0.14 * HH, 1.4 * u); }); });
    p.clip(tp, () => { p.stroke([...fr, fr[0]], 2.2 * u, mul(O.top, [0.78, 0.78, 0.8])); p.stroke([R(-w / 2, -h / 2 - 2 * u), R(-w / 2 - 14 * u, -h / 2 - 22 * u)], 1.6 * u, mul(O.top, [0.8, 0.8, 0.82])); p.stroke([R(w / 2, -h / 2 - 2 * u), R(w / 2 + 12 * u, -h / 2 - 20 * u)], 1.6 * u, mul(O.top, [0.8, 0.8, 0.82])); });
    p.inkRing(tp, ow, thick);
  }
  arms.forEach((a, i) => { if (a.front) drawArm(a, i ? 1 : -1); });
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hat = O.hardhat && !nohat;
  const hp = blobPts(cx, hc, H);
  if (O.longhair) for (const sd of [-1, 1]) { const st = [[cx + sd * 0.55 * H.a, hc - 0.6 * H.b], [cx + sd * 1.12 * H.a, hc - 0.1 * H.b], [cx + sd * 1.2 * H.a, chin + 0.28 * HH], [cx + sd * 0.95 * H.a, chin + 0.34 * HH], [cx + sd * 0.82 * H.a, hc + 0.5 * H.b]]; p.poly(st, O.hair, ow * 0.7); }   // tóc dài xoã hai bên vai
  if (O.hair && !hat) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (hat) mu(p, H, cx, hc, light, thick, ow, O.hardhat, u);
  else if (O.tophat) hatOn(p, { hat: "tophat", jacket: O.top }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.top }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.top }, hp, H, cx, hc, light, seed, facing, false);
  if (O.beard && !back) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.8 * H.b, { a: 0.7 * H.a, b: 0.5 * H.b, nTop: 2.4, nBot: 2.0, egg: -0.2, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3); p.inkRing(bd, ow * 0.8, thick);
  }
  // opts.mouth: thay riêng hình miệng (nói / cười theo giọng), giữ mắt và mày của expr
  const ex = opts.mouth ? expr + "~" + opts.mouth : expr; if (opts.mouth && !FACE[ex]) FACE[ex] = { ...FACE[expr], mouth: opts.mouth };
  if (!back) faceFront(p, cx, hc, W, ex, facing, look, lid, hat, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.glasses && !back) { const gx = cx + 7 * u * facing; for (const s of [-1, 1]) p.ell(gx + s * 15 * u, hc - 5 * u, 12 * u, 11 * u, "#dfefff55", 2.2 * u); p.stroke([[gx - 3 * u, hc - 6 * u], [gx + 3 * u, hc - 6 * u]], 2 * u); }
  if (O.beard && (expr === "shock" || expr === "laugh")) p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  p.rot = null;
  arms.forEach((a, i) => { if (a.over) drawArm(a, i ? 1 : -1); });
};
/** thẻ chữ nổi (bảng, băng rôn nhỏ) dùng làm card 2D */
/** vệt gió và mưa: các nét xiên trắng mờ; t (0..1) dịch pha */
export const fxGio = (p, t, n = 9) => { const g = p.g; g.save(); g.lineCap = "round"; for (let i = 0; i < n; i++) { const y = 80 + ((i * 97 + t * 900) % 840), x = ((i * 211 + t * 1500) % 760) - 80, l = 90 + (i * 37) % 120; g.strokeStyle = `rgba(255,255,255,${0.35 + (i % 3) * 0.15})`; g.lineWidth = 5 + (i % 3) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + l * 0.22); g.stroke(); } g.restore(); };
export const fxSweat = (p, t) => { for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; p.ell(300 + (i - 1) * 60, 380 + k * 160, 14, 22, "#9fd4ff", 5); } };
