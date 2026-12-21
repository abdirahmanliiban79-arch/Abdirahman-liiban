// EP9: How Face ID unlocks your phone. Style: sketch (clean digital whiteboard, same look as the EP8 board cut).
// Sources: Apple Support "About Face ID advanced technology" (102381); Apple Platform Security: "Biometric security",
// "Facial matching security", "Optic ID, Face ID, Touch ID, passcodes, and passwords"; Apple Newsroom 12 Sep 2017 (iPhone X, 30,000+ IR dots).
useStyle('sketch');

const full = -99; // t0 for "already drawn"
const IR = C.red;
function lbl(s, x, y, col, t, t0, size = 40) { chalkText(s, x, y, { size, font: 'Hand', color: col || C.dim, t, t0, dur: .3 }); }
function dot(x, y, r, col, a = 1) { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a); X.fillStyle = col; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill(); X.restore(); }
function arcP(cx, cy, r, a0, a1, seed = 1, ry) { const out = [], n = 28; ry = ry || r; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, j = 1 + (rnd(seed * 7 + i) - .5) * .03; out.push([cx + Math.cos(a) * r * j, cy + Math.sin(a) * ry * j]); } return out; }
// a phone outline (rounded corners) with the notch
function phoneP(x, y, w, h, seed = 1) {
  const r = Math.min(w, h) * .16, P = [];
  const c = (cx, cy, a0) => arcP(cx, cy, r, a0, a0 + Math.PI / 2, seed + a0);
  P.push(...c(x + w - r, y + r, -Math.PI / 2), ...c(x + w - r, y + h - r, 0), ...c(x + r, y + h - r, Math.PI / 2), ...c(x + r, y + r, Math.PI), [x + w - r, y]);
  return [P, rectP(x + w * .32, y + h * .035, w * .36, h * .045, seed + 9)];
}
// a simple face: head, eyes, nose, mouth
function faceP(x, y, s, seed = 1, eyesClosed = false) {
  const P = [circ(x, y, 150 * s, seed, 1.05, 190 * s)];
  [-1, 1].forEach((d, i) => {
    if (eyesClosed) P.push(arcP(x + d * 58 * s, y - 40 * s, 30 * s, .2, Math.PI - .2, seed + i, 10 * s));
    else P.push(circ(x + d * 58 * s, y - 40 * s, 30 * s, seed + 3 + i, 1.05, 17 * s), circ(x + d * 58 * s, y - 40 * s, 9 * s, seed + 5 + i));
  });
  P.push(poly([[x, y - 20 * s], [x - 18 * s, y + 38 * s], [x + 6 * s, y + 44 * s]], seed + 7));
  P.push(arcP(x, y + 68 * s, 52 * s, .35, Math.PI - .35, seed + 8, 26 * s));
  return P;
}
function lockP(x, y, s, open = 0) { return [rectP(x - 40 * s, y - 10 * s, 80 * s, 64 * s, 41), arcP(x + open * 30 * s, y - 12 * s, 26 * s, Math.PI, Math.PI * 2, 42, 34 * s), circ(x, y + 18 * s, 7 * s, 43)]; }
// dots that land inside an ellipse, in a fixed jittered order
function faceDots(x, y, s, n, seed = 1) {
  const out = []; let k = 0;
  for (let i = 0; out.length < n && i < n * 4; i++) {
    const u = rnd(seed * 31 + i * 1.7) * 2 - 1, v = rnd(seed * 17 + i * 2.3) * 2 - 1;
    if (u * u + v * v > .92) continue;
    out.push([x + u * 150 * s, y + v * 190 * s, rnd(seed + i * 5.1), k++]);
  }
  return out;
}
const FD = faceDots(700, 760, .82, 90, 3);
// fly dots from a source point onto a face; k = 0..1
function sprayDots(dots, sx, sy, t, t0, dur, col, r = 6) {
  dots.forEach(([x, y, q]) => { const ti = t0 + q * dur, kk = eOut(p(t, ti, .35)); if (kk <= 0) return; dot(lerp(sx, x, kk), lerp(sy, y, kk), r * (kk < 1 ? .7 : 1), col, .4 + .6 * kk); });
}

episode({
  num: 9, style: 'sketch',
  bodyStart: 'above your screen sits',
  cover: T(['HOW ', ['FACE ID', C.yellow]], ['READS YOUR ', ['FACE', C.pink]]),
  intro: { ask: 'thousands of invisible', nobody: 'you didnt see', find: 'heres the trick' },
  introArt: (t) => {
    chalkDraw(phoneP(170, 560, 220, 420, 2), t, -.35, .5, C.ink, 7); // half drawn on the first frame
    chalkDraw(faceP(700, 760, .82, 5), t, -.15, .6, C.ink, 7);
    // a stream of dots from the phone's top onto the face, looping
    const sx = 280, sy = 590;
    FD.forEach(([x, y, q], i) => {
      const kk = eOut(p(t, .05 + q * .9, .4)); if (kk <= 0) return;
      dot(lerp(sx, x, kk), lerp(sy, y, kk), 6, IR, .35 + .65 * kk);
    });
    for (let i = 0; i < 10; i++) { const ph = (t * 1.3 + i / 10) % 1, tx = 520 + rnd(i * 3) * 340, ty = 600 + rnd(i * 7) * 320; dot(lerp(sx, tx, ph), lerp(sy, ty, ph), 4, IR, .5 * (1 - ph)); }
    chalkStroke(hl(sx, sy, 560, 600, 71), D(t, -.1, .3), IR, 3); chalkStroke(hl(sx, sy, 560, 930, 72), D(t, -.05, .3), IR, 3);
  },
  verdict: 'tip got a twin',
  steps: [],
  keys: ['thousands', 'invisible', 'dots', 'truedepth', 'projector', 'infrared', 'illuminator', 'thirty', 'thousand', '3d', 'depth', 'map', 'darkness', 'looking', 'open', 'closed', 'unlock', 'random', 'unique', 'fakes',
    'neural', 'network', 'photos', 'masks', 'math', 'secure', 'enclave', 'vault', 'never', 'million', 'fifty', 'learns', 'adapts', 'beard', 'makeup', 'twin', 'passcode', 'five', 'devtraps', 'trick'],
  drops: [[at('now your face becomes') - .1, at('now your face becomes') + .6]],
});

// this episode draws its own hook on top of the board
THEMES.sketch.everyDay = ' ';
THEMES.sketch.intro = function (t, I, ph) {
  const dim = 1 - .88 * fade(t, ph.nobody - .1, .3);
  alpha(dim, () => EP.introArt(t));
  if (t < ph.nobody) {
    chalkStamp('THOUSANDS', 540, 1080, p(t, ph.ask, .3), C.pink, { size: 74, rot: -4 });
    return;
  }
  if (t < ph.find) {
    const x = 540, y = 820;
    chalkStroke(arcP(x, y, 150, Math.PI + .25, Math.PI * 2 - .25, 61, 70), D(t, ph.nobody, .3), C.ink, 9);
    chalkStroke(arcP(x, y, 150, .25, Math.PI - .25, 62, 70), D(t, ph.nobody + .1, .3), C.ink, 9);
    chalkStroke(circ(x, y, 46, 63), D(t, ph.nobody + .2, .25), C.ink, 8);
    chalkX(x, y, 3.4, C.red, D(t, ph.nobody + .45, .35));
    if (t > ph.nobody + .75) chalkStamp('INVISIBLE', x, y + 230, p(t, ph.nobody + .75, .25), C.yellow, { size: 66 });
    return;
  }
  chalkText('THE TRICK', 540, 850, { size: 120, color: C.yellow, t, t0: ph.find, dur: .5 });
  scribbleUnder(300, 780, 930, C.yellow, D(t, ph.find + .5, .3), 4);
  chalkArrow(540, 965, 540, 1090, D(t, ph.find + .8, .35), C.ink, { bend: .3 });
};
THEMES.sketch.introFx = function (ph) {
  fx(.05, { sfx: 'scribble', gain: .7 }); fx(.5, { sfx: 'scribble', gain: .5 });
  fx(ph.ask, { sfx: 'pop', gain: .7 }); fx(ph.ask + .2, { sfx: 'sparkle', gain: .5 });
  fx(ph.nobody, { sfx: 'scribble', gain: .6 }); fx(ph.nobody + .45, { sfx: 'buzz', gain: .5 }); fx(ph.nobody + .75, { sfx: 'boom', shake: 12, gain: .8 });
  fx(ph.find, { sfx: 'riser', gain: .7 }); fx(ph.find + .1, { sfx: 'scribble', gain: .6 });
};

// 1 the TrueDepth camera
S('above your screen sits', T(['THE ', ['TRUEDEPTH', C.blue]], ['CAMERA']), (t, s) => {
  const t0 = s.t0 + .1;
  // the top of a huge phone, cut off by the board
  const top = []; top.push(...arcP(260, 560, 120, Math.PI, Math.PI * 1.5, 81), ...hl(260, 440, 820, 440, 82).slice(1), ...arcP(820, 560, 120, Math.PI * 1.5, Math.PI * 2, 83).slice(1));
  chalkStroke([[140, 680], ...top, [940, 680]], D(t, t0, .6), C.ink, 8);
  chalkStroke(rectP(330, 470, 420, 76, 84), D(t, t0 + .4, .3), C.ink, 6);
  const parts = [['dot projector', 'DOT', 'PROJECTOR', 410, C.pink], ['an infrared camera', 'INFRARED', 'CAMERA', 540, C.blue], ['a flood illuminator', 'FLOOD', 'ILLUMINATOR', 670, C.orange]];
  parts.forEach(([ph, a, b, x, col], i) => {
    const ti = s.at(ph);
    chalkStroke(circ(x, 508, 22, 85 + i), D(t, ti, .25), col, 7);
    if (t > ti + .2) dot(x, 508, 10, col, fade(t, ti + .2, .2));
    const lx = [250, 540, 830][i];
    chalkArrow(x, 545, lx, 650, D(t, ti + .1, .35), col, { bend: (i - 1) * -.15, w: 5, head: 20 });
    chalkText(a, lx, 690, { size: 40, color: col, t, t0: ti + .3, dur: .25 });
    chalkText(b, lx, 735, { size: 40, color: col, t, t0: ti + .45, dur: .3 });
  });
  const tA = s.at('when apple launched'), tN = s.at('more than thirty');
  chalkStamp('iPhone X, 2017', 540, 860, p(t, tA, .25), C.blue, { size: 56, rot: -3 });
  chalkCount(30000, 540, 990, { size: 120, color: IR, fmt: (v, k) => v.toLocaleString('en-US') + (k >= 1 ? '+' : '') }, t, tN, 1.1);
  lbl('INFRARED DOTS', 540, 1085, C.ink, t, tN + .8, 48);
}).fx('dot projector', { sfx: 'pop' }).fx('an infrared camera', { sfx: 'pop' }).fx('a flood illuminator', { sfx: 'pop' })
  .fx('when apple launched', { sfx: 'scribble', gain: .5 }).fx('more than thirty', { sfx: 'riser', gain: .6 });

// 2 a 3D map of your face
S('those dots land', T(['A ', ['3D MAP', C.pink], ' OF YOU']), (t, s) => {
  const t0 = s.t0 + .05, fx0 = 540, fy0 = 760, fs = 1.05;
  const tD = s.at('depth map'), tP = s.at('flat infrared photo'), tK = s.at('total darkness');
  const dark = fade(t, tK - .15, .35);
  chalkDraw(faceP(fx0, fy0, fs, 11), t, t0 - .1, .5, C.ink, 7);
  // contour lines of the depth map, bulging at the nose
  if (t > tD - .1) {
    for (let j = 0; j < 9; j++) {
      const y = fy0 - 170 * fs + j * 42 * fs, hw = 150 * fs * Math.sqrt(Math.max(0, 1 - Math.pow((y - fy0) / (190 * fs), 2))) * .96, pts = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24 * 2 - 1, x = fx0 + u * hw; pts.push([x, y - 26 * Math.exp(-u * u * 6) * (1 - Math.abs(y - fy0 + 10) / 260) - 10 * (1 - u * u)]); }
      chalkStroke(pts, D(t, tD - .1 + j * .05, .35), C.blue, 3);
    }
  }
  const dots = faceDots(fx0, fy0, fs, 110, 21);
  sprayDots(dots, fx0, 420, t, t0, .9, IR, 6);
  [['your nose', fx0 - 6, fy0 + 12, 40], ['your cheeks', fx0 - 90, fy0 + 30, 38], ['your eyes', fx0 + 61, fy0 - 42, 44]].forEach(([ph, x, y, r], i) => {
    const ti = s.at(ph); chalkStroke(circ(x, y, r, 91 + i), D(t, ti, .3) * (1 - fade(t, tD - .2, .3)), C.green, 6);
    if (i === 1) chalkStroke(circ(x + 180, y, r, 95), D(t, ti + .1, .3) * (1 - fade(t, tD - .2, .3)), C.green, 6);
  });
  if (t > tP - .1) {
    X.save(); X.translate(880, 520); X.rotate(.08); const k = pop(t, tP - .1, .35); X.scale(k, k);
    X.save(); X.shadowColor = 'rgba(0,0,0,.18)'; X.shadowBlur = 14; X.shadowOffsetY = 6; X.fillStyle = '#ffffff'; X.fillRect(-95, -115, 190, 230); X.restore();
    X.fillStyle = '#4a2b2b'; X.fillRect(-80, -100, 160, 160);
    alpha(.9, () => chalkDraw(faceP(0, -20, .36, 13), t, -9, .1, '#ff9a9a', 4));
    text('2D IR', 0, 88, { size: 30, font: 'Sketch', color: C.ink });
    X.restore();
  }
  if (dark > 0) {
    X.save(); X.globalAlpha *= dark * .9; X.fillStyle = '#14161c'; X.fillRect(60, 420, 960, 720); X.restore();
    dots.forEach(([x, y]) => dot(x, y, 6, IR, dark));
    chalkStroke(arcP(200, 500, 46, Math.PI * .6, Math.PI * 1.85, 97), D(t, tK, .3), '#ffd43b', 7);
    chalkText('WORKS IN THE DARK', 540, 1080, { size: 64, color: '#ffd43b', t, t0: tK + .1, dur: .4 });
  }
}).fx('those dots land', { sfx: 'sparkle', gain: .6 }).fx('your nose', { sfx: 'pop', gain: .6 }).fx('your cheeks', { sfx: 'pop', gain: .6 }).fx('your eyes', { sfx: 'pop', gain: .6 })
  .fx('depth map', { sfx: 'scribble', gain: .6 }).fx('flat infrared photo', { sfx: 'pop' }).fx('total darkness', { sfx: 'boom', shake: 8, gain: .6 });

// 3 are you looking?
S('but first it checks', T(['ARE YOU ', ['LOOKING', C.green], '?']), (t, s) => {
  const t0 = s.t0 + .1, tO = s.at('eyes open'), tA = s.at('attention on the'), tC = s.at('eyes closed'), tN = s.at('no unlock');
  const x = 540, y = 680, openA = 1 - fade(t, tC - .1, .2);
  alpha(openA, () => {
    chalkStroke(arcP(x, y, 230, Math.PI + .2, Math.PI * 2 - .2, 101, 110), D(t, t0, .4), C.ink, 9);
    chalkStroke(arcP(x, y, 230, .2, Math.PI - .2, 102, 110), D(t, t0 + .15, .4), C.ink, 9);
    chalkStroke(circ(x, y, 78, 103), D(t, t0 + .35, .3), C.green, 8);
    if (t > t0 + .55) dot(x, y, 34, C.ink, fade(t, t0 + .55, .2));
    chalkCheck(x + 300, y - 110, 1.6, C.green, D(t, tO, .3));
    lbl('EYES OPEN', x + 300, y - 30, C.green, t, tO + .2, 40);
  });
  if (t > tC - .15) {
    chalkStroke(arcP(x, y - 20, 230, .25, Math.PI - .25, 104, 60), D(t, tC - .1, .35), C.ink, 9);
    [-120, -40, 40, 120].forEach((dx, i) => chalkStroke(hl(x + dx, y + 45, x + dx * 1.15, y + 85, 105 + i), D(t, tC + .1 + i * .05, .2), C.ink, 6));
  }
  // the phone below, with a gaze line
  chalkDraw(phoneP(450, 880, 180, 250, 106), t, tA - .2, .4, C.ink, 6);
  const gz = []; for (let i = 0; i < 6; i++) gz.push(hl(x, 800 + i * 14, x, 806 + i * 14, 107 + i));
  gz.forEach((g, i) => chalkStroke(g, D(t, tA + i * .04, .1) * openA, C.green, 5));
  if (t > tN - .1) {
    chalkDraw(lockP(540, 990, 1), t, tN - .1, .3, C.red, 7);
    chalkStamp('NO UNLOCK', 790, 1050, p(t, tN, .25), C.red, { size: 60, rot: 5 });
  }
}).fx('but first it checks', { sfx: 'scribble', gain: .5 }).fx('eyes open', { sfx: 'ding', gain: .5 }).fx('attention on the', { sfx: 'pop', gain: .5 })
  .fx('eyes closed', { sfx: 'scribble', gain: .5 }).fx('no unlock', { sfx: 'buzz', shake: 8, gain: .6 });

// 4 random dots, neural network, fakes blocked
S('the dot pattern is random', T(['NO ', ['FAKES', C.red], ' ALLOWED']), (t, s) => {
  const t0 = s.t0 + .05, tU = s.at('unique to your'), tF = s.at('digital and physical'), tN = s.at('neural network'), tM = s.at('photos and masks');
  const phA = 1 - fade(t, tN - .2, .3);
  alpha(phA, () => {
    [[240, 'YOUR PHONE', 111], [660, 'ANY OTHER', 131]].forEach(([x, name, seed], j) => {
      chalkDraw(phoneP(x, 460, 180, 330, seed), t, t0 + j * .25, .4, C.ink, 6);
      for (let i = 0; i < 26; i++) dot(x + 25 + rnd(seed + i * 3.3) * 130, 520 + rnd(seed + i * 7.1) * 240, 6, j ? C.blue : IR, fade(t, t0 + .3 + j * .25 + i * .02, .15));
      lbl(name, x + 90, 830, j ? C.blue : IR, t, t0 + .4 + j * .25, 38);
    });
    if (t > tU - .1) chalkText('≠', 540, 620, { size: 110, color: C.ink, t, t0: tU - .1, dur: .2 });
    chalkStamp('UNIQUE', 330, 940, p(t, tU, .25), C.pink, { size: 58, rot: -5 });
    chalkStamp('BLOCKS FAKES', 740, 940, p(t, tF, .25), C.green, { size: 50, rot: 4 });
  });
  if (t > tN - .2) {
    const L = [[300, [520, 610, 700]], [540, [480, 560, 640, 720]], [780, [560, 660]]];
    let k = 0;
    L.forEach(([x, ys], li) => { if (li < L.length - 1) ys.forEach((y, a) => L[li + 1][1].forEach((y2, b) => chalkStroke(hl(x, y, L[li + 1][0], y2, 120 + a * 7 + b), D(t, tN + .15 + (k++) * .02, .25), C.grey, 3))); });
    L.forEach(([x, ys], li) => ys.forEach((y, i) => { chalkStroke(circ(x, y, 22, 140 + li * 9 + i), D(t, tN - .1 + li * .12 + i * .04, .2), C.purple, 6); }));
    lbl('NEURAL NETWORK', 540, 790, C.purple, t, tN + .3, 44);
    // a printed photo and a mask, both crossed out
    const tm2 = s.at('masks', tM);
    chalkBox(220, 860, 190, 200, C.ink, t, tM - .1, .3, 151); chalkDraw(faceP(315, 955, .34, 152), t, tM, .3, C.ink, 4);
    lbl('PHOTO', 315, 1095, C.ink, t, tM + .1, 36);
    chalkDraw([circ(760, 955, 78, 153, 1.05, 98), circ(730, 935, 18, 154, 1.05, 10), circ(790, 935, 18, 155, 1.05, 10)], t, tm2, .3, C.ink, 5);
    lbl('MASK', 760, 1095, C.ink, t, tm2 + .1, 36);
    chalkX(315, 960, 2, C.red, D(t, tM + .3, .3)); chalkX(760, 960, 2, C.red, D(t, tm2 + .3, .3));
  }
}).fx('the dot pattern is random', { sfx: 'sparkle', gain: .5 }).fx('unique to your', { sfx: 'pop' }).fx('digital and physical', { sfx: 'pop', gain: .6 })
  .fx('neural network', { sfx: 'scribble', gain: .6 }).fx('photos and masks', { sfx: 'buzz', gain: .5 });

// 5 your face becomes math, kept in the Secure Enclave
S('now your face becomes', T(['YOUR FACE = ', ['MATH', C.yellow]]), (t, s) => {
  const t0 = s.t0 + .05, tR = s.at('mathematical representation'), tE = s.at('secure enclave'), tV = s.at('locked vault'), tL = s.at('never leaves');
  const nums = ['0.83', '-1.27', '0.05', '2.41', '-0.66', '1.09'];
  const fly = eInOut(p(t, tE + .1, .7));
  chalkDraw(faceP(250, 620, .62, 161), t, t0, .4, C.ink, 6);
  sprayDots(faceDots(250, 620, .62, 40, 162), 250, 620, t, t0, .2, IR, 4);
  chalkArrow(370, 620, 520, 620, D(t, t0 + .4, .3), C.ink, { bend: 0, w: 7, head: 26 });
  nums.forEach((n, i) => {
    const x0 = 640 + (i % 2) * 170, y0 = 520 + Math.floor(i / 2) * 90, x1 = 470 + (i % 3) * 70, y1 = 920 + Math.floor(i / 3) * 50;
    alpha(1, () => chalkText(n, lerp(x0, x1, fly), lerp(y0, y1, fly), { size: lerp(54, 30, fly), font: 'Mono', color: C.yellow, t, t0: t0 + .5 + i * .1, dur: .2 }));
  });
  if (t > tR - .1) alpha(1 - fade(t, tE, .2), () => lbl('your face as numbers', 720, 765, C.dim, t, tR, 38));
  if (t > tE - .2) {
    const bx = 310, by = 850, bw = 460, bh = 230;
    chalkBox(bx, by, bw, bh, C.ink, t, tE - .2, .35, 171);
    for (let i = 0; i < 6; i++) { const px = bx + 40 + i * 76; chalkStroke(hl(px, by - 4, px, by - 30, 172 + i), D(t, tV, .15), C.dim, 6); chalkStroke(hl(px, by + bh + 4, px, by + bh + 30, 180 + i), D(t, tV + .05, .15), C.dim, 6); }
    chalkDraw(lockP(bx + bw - 70, by + 80, .8), t, tE + .5, .3, C.green, 6);
    chalkText('SECURE ENCLAVE', 540, by + bh + 70, { size: 50, color: C.green, t, t0: tE, dur: .45 });
  }
  chalkStamp('STAYS ON YOUR PHONE', 720, 610, p(t, tL, .25), C.green, { size: 46, rot: -3 });
}).fx('now your face becomes', { sfx: 'boom', shake: 10, gain: .7 }).fx('mathematical representation', { sfx: 'scribble', gain: .5 })
  .fx('secure enclave', { sfx: 'whoosh', gain: .6 }).fx('locked vault', { sfx: 'thud', gain: .7 }).fx('never leaves', { sfx: 'ding', gain: .5 });

// 6 the odds
S('the odds a random', T(['THE ', ['ODDS', C.red]]), (t, s) => {
  const t0 = s.t0 + .05, tM = s.at('less than one'), tT = s.at('touch id'), tF = s.at('one in fifty');
  chalkStickman(200, 640, 1, C.grey, t, t0, .5, 191);
  chalkText('?', 280, 520, { size: 110, color: C.red, t, t0: t0 + .4, dur: .2 });
  chalkStamp('FACE ID', 620, 520, p(t, tM - .3, .25), C.yellow, { size: 52, rot: -3 });
  chalkCount(1e6, 620, 660, { size: 96, color: C.red, fmt: (v) => '1 in ' + v.toLocaleString('en-US') }, t, tM, 1.2);
  lbl('random stranger, one appearance', 620, 745, C.dim, t, tM + .9, 34);
  if (t > tT - .2) {
    const P = []; for (let i = 0; i < 6; i++) P.push(arcP(250, 960, 18 + i * 14, Math.PI * 1.05, Math.PI * 2.05 + i * .15, 200 + i, 24 + i * 18));
    chalkDraw(P, t, tT - .2, .5, C.blue, 5);
    chalkStamp('TOUCH ID', 620, 900, p(t, tT, .25), C.blue, { size: 44, rot: 3 });
  }
  chalkCount(50000, 620, 1010, { size: 74, color: C.blue, fmt: (v) => '1 in ' + v.toLocaleString('en-US') }, t, tF, .9);
}).fx('the odds a random', { sfx: 'scribble', gain: .5 }).fx('less than one', { sfx: 'riser', gain: .6 }).fx('touch id', { sfx: 'pop' }).fx('one in fifty', { sfx: 'ding', gain: .5 });

// 7 it learns
S('and it learns', T(['IT ', ['LEARNS', C.green]]), (t, s) => {
  const t0 = s.t0 + .05, tB = s.at('grow a beard'), tM = s.at('new makeup'), tA = s.at('it adapts'), x = 540, y = 720, sc = .95;
  chalkDraw(faceP(x, y, sc, 211), t, t0, .45, C.ink, 7);
  // beard: short strokes along the jaw
  for (let i = 0; i < 26; i++) { const a = .25 + i / 25 * (Math.PI - .5), bx = x + Math.cos(a) * 140 * sc, by = y + Math.sin(a) * 175 * sc; chalkStroke(hl(bx, by - 30, bx + (rnd(i) - .5) * 14, by + 8, 220 + i, 1), D(t, tB + i * .025, .15), '#5c3d2e', 6); }
  // makeup: lips and blush
  chalkStroke(arcP(x, y + 68 * sc, 52 * sc, .35, Math.PI - .35, 251, 26 * sc), D(t, tM, .3), C.pink, 12);
  [-1, 1].forEach((d, i) => { if (t > tM + .2) { X.save(); X.globalAlpha *= .35 * fade(t, tM + .2, .3); X.fillStyle = C.pink; X.beginPath(); X.ellipse(x + d * 95 * sc, y + 25 * sc, 34, 20, 0, 0, Math.PI * 2); X.fill(); X.restore(); } });
  chalkStamp('BEARD', 230, 980, p(t, tB, .25), C.orange, { size: 48, rot: -6 });
  chalkStamp('MAKEUP', 850, 980, p(t, tM, .25), C.pink, { size: 48, rot: 6 });
  chalkCheck(x, 1090, 2, C.green, D(t, tA, .3));
  chalkText('ADAPTS', x + 130, 1090, { size: 64, color: C.green, t, t0: tA + .15, dur: .3, align: 'left' });
}).fx('and it learns', { sfx: 'sparkle', gain: .5 }).fx('grow a beard', { sfx: 'scribble', gain: .6 }).fx('new makeup', { sfx: 'scribble', gain: .6 }).fx('it adapts', { sfx: 'ding', gain: .6 });

// 8 tip + follow
S('tip got a twin', T([['TIP', C.yellow], ': GOT A ', ['TWIN', C.blue], '?']), (t, s) => {
  const t0 = s.t0 + .05, tP = s.at('use a passcode'), tF5 = s.at('five failed'), tA = s.at('passcode anyway'), tFo = s.at('follow devtraps');
  const a = 1 - fade(t, tFo - .1, .25);
  alpha(a, () => {
    chalkStickman(330, 660, 1.2, C.blue, t, t0, .5, 231);
    chalkStickman(750, 660, 1.2, C.blue, t, t0 + .25, .5, 231);
    chalkText('=', 540, 620, { size: 110, color: C.ink, t, t0: t0 + .5, dur: .15 });
    chalkText('?', 540, 500, { size: 90, color: C.red, t, t0: t0 + .7, dur: .15 });
    if (t > tP - .2) {
      for (let i = 0; i < 12; i++) { const kx = 440 + (i % 3) * 100, ky = 878 + Math.floor(i / 3) * 60; chalkStroke(circ(kx, ky, 22, 240 + i), D(t, tP - .2 + i * .03, .15), C.ink, 5); }
      chalkStamp('USE A PASSCODE', 540, 790, p(t, tP + .1, .25), C.yellow, { size: 54, rot: -3 });
    }
    for (let i = 0; i < 5; i++) chalkX(170 + i * 50, 1110, .55, C.red, D(t, tF5 + i * .1, .2));
    if (t > tF5) lbl('5 tries', 270, 1170, C.red, t, tF5 + .4, 36);
    chalkDraw(lockP(860, 1110, .8), t, tA, .3, C.ink, 6);
  });
  if (t > tFo - .1) {
    scaled(540, 760, pop(t, tFo - .1, .4), () => {
      chalkText('FOLLOW', 540, 700, { size: 120, color: C.yellow, t, t0: tFo - .1, dur: .35 });
      chalkText('@im.devtraps', 540, 840, { size: 80, color: C.ink, t, t0: tFo + .25, dur: .4 });
      scribbleUnder(300, 780, 895, C.yellow, D(t, tFo + .6, .3), 3);
    });
  }
}).fx('tip got a twin', { sfx: 'boom', shake: 8, gain: .6 }).fx('use a passcode', { sfx: 'pop' }).fx('five failed', { sfx: 'buzz', gain: .4 }).fx('passcode anyway', { sfx: 'chalk' }).fx('follow devtraps', { sfx: 'boom', shake: 8, gain: .6 });

EP.punches = ['more than thirty', 'total darkness', 'no unlock', 'neural network', 'now your face becomes', 'less than one', 'it adapts', 'follow devtraps'].map(ph => at(ph, INTRO_END - .5));
