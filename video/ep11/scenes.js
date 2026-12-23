// EP11 (explainer): how your phone counts your steps, and why shaking it can fool it. Style: sketch (same board as EP10 v3).
// Sources: STMicroelectronics, "How does a MEMS sensor work?" (proof mass on springs, capacitance);
// Apple Newsroom, iPhone 5s announcement, 10 Sep 2013 (M7 motion coprocessor measures motion continuously, even asleep, saves battery);
// Android Open Source Project, "Sensors: power consumption" (step counter / step detector processed in hardware, low power, 24/7);
// D. Ganesan, pedometer chapter (UMass): smoothing, peak detection, dynamic threshold (max+min)/2, 0.2 s to 2 s step window,
// rhythm check, vibrations can cause false steps.
useStyle('sketch');

const BL = C.blue, OR = C.orange, GR = C.green, RD = C.red;
function lbl(s, x, y, col, t, t0, size = 40) { chalkText(s, x, y, { size, font: 'Hand', color: col || C.dim, t, t0, dur: .3 }); }
function dot(x, y, r, col, a = 1) { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a); X.fillStyle = col; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill(); X.restore(); }
function fillRR(x, y, w, h, r, col, a = 1) { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a); X.fillStyle = col; X.beginPath(); X.roundRect(x, y, w, h, r); X.fill(); X.restore(); }
function rotated(cx, cy, a, fn) { X.save(); X.translate(cx, cy); X.rotate(a); X.translate(-cx, -cy); fn(); X.restore(); }
// a phone outline with a notch and a home bar
function phoneP(x, y, w, h, seed = 1) {
  const r = 46, P = [];
  for (let i = 0; i <= 60; i++) {
    const f = i / 60, per = 2 * (w + h), d = f * per; let px, py;
    if (d < w) { px = x + d; py = y; } else if (d < w + h) { px = x + w; py = y + d - w; } else if (d < 2 * w + h) { px = x + w - (d - w - h); py = y + h; } else { px = x; py = y + h - (d - 2 * w - h); }
    // round the corners
    const cx = clamp(px, x + r, x + w - r), cy = clamp(py, y + r, y + h - r), dx = px - cx, dy = py - cy, L = Math.hypot(dx, dy);
    if (L > r) { px = cx + dx / L * r; py = cy + dy / L * r; }
    P.push([px + (rnd(seed * 9 + i) - .5) * 2, py + (rnd(seed * 5 + i) - .5) * 2]);
  }
  return [P, hl(x + w / 2 - 50, y + 26, x + w / 2 + 50, y + 26, seed + 1), hl(x + w / 2 - 60, y + h - 22, x + w / 2 + 60, y + h - 22, seed + 2)];
}
// a footprint, filled (left or right foot)
function foot(x, y, s, left, a, col = C.ink) {
  if (a <= 0) return;
  const k = eOut(clamp(a)), m = left ? -1 : 1;
  X.save(); X.globalAlpha *= clamp(a * 2) * .85; X.translate(x, y); X.rotate(m * .12); X.scale(s * (.6 + .4 * k), s * (.6 + .4 * k)); X.fillStyle = col;
  X.beginPath(); X.ellipse(0, 6, 15, 26, 0, 0, Math.PI * 2); X.fill();
  X.beginPath(); X.ellipse(0, 44, 12, 13, 0, 0, Math.PI * 2); X.fill();
  [[-12, -26, 6], [-3, -30, 5], [5, -29, 4.5], [12, -25, 4]].forEach(([tx, ty, r]) => { X.beginPath(); X.arc(tx * m, ty, r, 0, Math.PI * 2); X.fill(); });
  X.restore();
}
// a zig-zag spring between two x positions
function springP(x1, x2, y, n = 7, amp = 22, seed = 1) { const P = [[x1, y]]; for (let i = 1; i < n * 2; i++) P.push([lerp(x1, x2, i / (n * 2)), y + (i % 2 ? -amp : amp) + (rnd(seed + i) - .5) * 3]); P.push([x2, y]); return P; }
// a walking signal: one bump per step, with optional noise and amplitude per step
function waveP(x0, x1, y, period, amp, noise = 0, seed = 1, ampFn) {
  // every trough sits on the same floor, so bumps of different heights still join up
  const P = []; for (let x = x0; x <= x1; x += 4) {
    const ph = (x - x0) / period, a = ampFn ? ampFn(Math.floor(ph)) : amp;
    P.push([x, y + amp / 2 - (1 - Math.cos(ph * Math.PI * 2)) / 2 * a + (noise ? (rnd(seed * 31 + x * .73) - .5) * noise + Math.sin(x * .21 + seed) * noise * .35 : 0)]);
  }
  return P;
}
const peakX = (x0, period, i) => x0 + period * (i + .5);
// a chip with pins
function chipP(x, y, w, h, pins, seed = 1) {
  const P = [rectP(x, y, w, h, seed)];
  for (let i = 0; i < pins; i++) { const px = x + w * (i + 1) / (pins + 1); P.push(hl(px, y - 22, px, y, seed + 10 + i), hl(px, y + h, px, y + h + 22, seed + 30 + i)); }
  for (let i = 0; i < Math.max(2, pins - 2); i++) { const py = y + h * (i + 1) / (pins - 1); P.push(hl(x - 22, py, x, py, seed + 50 + i), hl(x + w, py, x + w + 22, py, seed + 70 + i)); }
  return P;
}
function batteryP(x, y, w, h, seed = 1) { return [rectP(x, y, w, h, seed), rectP(x + w, y + h * .3, 18, h * .4, seed + 1)]; }

episode({
  num: 11, style: 'sketch',
  bodyStart: 'inside your phone',
  cover: T(['HOW YOUR PHONE'], [['COUNTS STEPS', BL]]),
  intro: { ask: 'right now', nobody: 'screen off', find: 'fool it' },
  introArt: (t) => hookPhone(t, null),
  verdict: 'want to test',
  steps: [],
  keys: ['phone', 'counting', 'steps', 'screen', 'off', 'fool', 'accelerometer', 'tiny', 'weight', 'springs', 'shifts', 'numbers', 'second', 'bump', 'up', 'down', 'wavy',
    'smooths', 'noise', 'peaks', 'big', 'enough', 'moves', 'heavy', 'light', 'timing', 'five', 'two', 'thrown', 'steady', 'rhythm', 'trick', 'shake', 'never', 'lowpower', 'chip',
    '2013', 'sleep', 'battery', 'android', 'hardware', 'hundred', 'devtraps'],
  drops: [[at('thats the trick') - .1, at('thats the trick') + .6]],
});

// ---------- the hook: a phone counting steps, the screen goes dark, then it gets shaken ----------
const PX = 360, PY = 430, PW = 360, PH = 640, PCX = PX + PW / 2, PCY = PY + PH / 2;
function hookPhone(t, ph) {
  const tOff = ph ? ph.nobody : 1e9, tShake = ph ? ph.find : 1e9;
  const shake = t > tShake ? Math.sin((t - tShake) * 38) * .16 * clamp((t - tShake) / .2) : 0;
  // footprints walking up the board, one every half second, ticking the counter
  const nSteps = Math.floor(t / .5) + 1;
  for (let i = Math.max(0, nSteps - 6); i < nSteps; i++) {
    const left = i % 2 === 0, fx0 = left ? 160 : 230, fy = 1180 - (i % 6) * 0 - (i - Math.max(0, nSteps - 6)) * 0;
    const life = t - i * .5, a = clamp(life / .15) * (1 - clamp((life - 2.4) / .5));
    foot(fx0 + (i % 6) * 0, 1150 - ((i % 6) * 120), .9, left, a * (t < tShake ? 1 : 1 - fade(t, tShake, .3)));
  }
  rotated(PCX, PCY + 200, shake, () => {
    chalkDraw(phoneP(PX, PY, PW, PH, 5), t, -.6, .7, C.ink, 7);
    // screen
    const dark = ph ? fade(t, tOff, .25) : 0;
    fillRR(PX + 20, PY + 50, PW - 40, PH - 100, 26, '#2b2f36', dark);
    const steps = 8412 + (t < tShake ? nSteps : nSteps + Math.floor((t - tShake) * 9) * 3);
    const col = dark > .5 ? '#f8f9fa' : C.ink;
    alpha(1 - dark * .55, () => {
      lbl('STEPS', PCX, PY + 170, dark > .5 ? '#ced4da' : C.dim, t, -.3, 40);
      chalkText(steps.toLocaleString('en-US'), PCX, PY + 270, { size: 88, color: dark > .5 ? '#ffffff' : BL });
    });
    // a tiny ring that fills as you walk
    const ring = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + i / 40 * Math.PI * 2 * .72; ring.push([PCX + Math.cos(a) * 82, PY + 430 + Math.sin(a) * 82]); }
    chalkStroke(ring, D(t, -.2, .8), dark > .5 ? '#69db7c' : GR, 12);
    if (dark > .5 && ph) lbl('screen off', PCX, PY + 560, '#adb5bd', t, tOff + .1, 34);
  });
  // his question: a big "?" pops next to the phone, then steps aside for the next note
  const tQ = at('like that'), qa = 1 - fade(t, ph ? ph.nobody : 1e9, .25);
  if (t > tQ && qa > 0) alpha(qa, () => scaled(870, 560, pop(t, tQ, .35), () => chalkText('?', 870, 560, { size: 200, color: OR })));
  // motion lines while it shakes
  if (t > tShake) {
    const k = fade(t, tShake, .2), w = Math.sin(t * 30) * 6;
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) chalkStroke(arcLine(PCX + s * (PW / 2 + 50 + i * 34), PCY, 130 - i * 22, s, 20 + i), k, C.ink, 6);
    X.save(); X.translate(w, 0); X.restore();
  }
}
function arcLine(x, y, h, s, seed) { const P = []; for (let i = 0; i <= 12; i++) { const f = i / 12 - .5; P.push([x + s * Math.cos(f * 2.2) * 18 - s * 18, y + f * h * 2]); } return P; }

THEMES.sketch.everyDay = ' ';
THEMES.sketch.intro = function (t, I, ph) {
  hookPhone(t, ph);
  chalkStamp('ALWAYS COUNTING', 540, 380, p(t, ph.ask, .25), GR, { size: 50, rot: -3 });
  if (t > ph.nobody) chalkStamp('STILL COUNTING', 850, 640, p(t, ph.nobody + .5, .25), BL, { size: 40, rot: 6 });
  if (t > ph.find - .1) {
    chalkStamp('FAKE STEPS?', 540, 1165, p(t, ph.find + .3, .25), RD, { size: 70, rot: -4 });
  }
};
THEMES.sketch.introFx = function (ph) {
  fx(.02, { sfx: 'scribble', gain: .7 }); fx(at('like that'), { sfx: 'pop', gain: .8 }); for (let k = .5; k < ph.find; k += .5) fx(k, { sfx: 'tick', gain: .35 });
  fx(ph.ask, { sfx: 'pop', gain: .7 });
  fx(ph.nobody, { sfx: 'thud', gain: .6 }); fx(ph.nobody + .5, { sfx: 'pop', gain: .6 });
  fx(ph.find, { sfx: 'buzz', shake: 10, gain: .6 }); fx(ph.find + .3, { sfx: 'boom', shake: 12, gain: .8 });
};

// 1 the accelerometer: a tiny weight on springs
S('inside your phone', T(['THE ', ['ACCELEROMETER', BL]]), (t, s) => {
  const t0 = s.t0 + .05, tW = s.at('tiny weight'), tM = s.at('when you move'), tN = s.at('into numbers'), tS = s.at('many times');
  chalkDraw(chipP(150, 470, 230, 160, 4, 11), t, t0, .5, C.ink, 5);
  lbl('accelerometer', 265, 552, BL, t, t0 + .35, 30);
  chalkArrow(390, 560, 520, 620, D(t, tW - .3, .3), C.dim, { bend: -.2 });
  // the zoomed-in sensor
  const fx0 = 540, fy0 = 500, fw = 420, fh = 300, cx = fx0 + fw / 2, cy = fy0 + fh / 2;
  chalkStroke(arcCircle(fx0 + fw / 2, fy0 + fh / 2, 250, 175, 12), D(t, tW - .2, .4), C.dim, 5);
  const off = t > tM ? Math.sin((t - tM) * 7) * 46 * Math.exp(-Math.max(0, t - tM - 1.6) * .9) : 0;
  chalkStroke(hl(fx0 + 20, fy0 + 40, fx0 + 20, fy0 + fh - 40, 13), D(t, tW - .1, .2), C.ink, 7);
  chalkStroke(hl(fx0 + fw - 20, fy0 + 40, fx0 + fw - 20, fy0 + fh - 40, 14), D(t, tW - .05, .2), C.ink, 7);
  const mw = 110;
  if (t > tW) {
    chalkStroke(springP(fx0 + 20, cx - mw / 2 + off, cy, 6, 20, 15), D(t, tW + .1, .3), C.ink, 5);
    chalkStroke(springP(cx + mw / 2 + off, fx0 + fw - 20, cy, 6, 20, 16), D(t, tW + .15, .3), C.ink, 5);
    fillRR(cx - mw / 2 + off, cy - mw / 2, mw, mw, 10, OR, fade(t, tW + .2, .25) * .55);
    chalkStroke(rectP(cx - mw / 2 + off, cy - mw / 2, mw, mw, 17), D(t, tW, .3), OR, 7);
    lbl('WEIGHT', cx + off, cy + mw / 2 + 36, OR, t, tW + .3, 32);
    lbl('spring', fx0 + 85, cy - 46, C.dim, t, tW + .4, 28); lbl('spring', fx0 + fw - 85, cy - 46, C.dim, t, tW + .45, 28);
  }
  if (t > tM) { chalkArrow(cx - 70, fy0 - 10, cx + 70, fy0 - 10, D(t, tM, .3), RD, { bend: 0, head: 22, w: 6 }); lbl('SHIFTS', cx, fy0 - 50, RD, t, tM + .2, 34); }
  // numbers stream out
  if (t > tN - .1) {
    const k = fade(t, tN - .1, .25);
    chalkBox(170, 880, 740, 220, C.ink, t, tN - .15, .3, 18);
    alpha(k, () => {
      X.save(); X.beginPath(); X.rect(175, 885, 730, 210); X.clip();
      const sh = (t - tN) * 160;
      for (let i = 0; i < 14; i++) {
        const v = (1 + Math.sin(i * 1.7) * .35 + (rnd(i) - .5) * .2).toFixed(2), x = 1000 - ((i * 150 + sh) % 2100) + 400;
        chalkText(v, x, 960 + (i % 2) * 70, { size: 50, font: 'Mono', color: i % 3 ? C.ink : BL });
      }
      X.restore();
    });
  }
  chalkStamp('MANY TIMES A SECOND', 540, 1170, p(t, tS, .25), C.yellow, { size: 50, rot: -3 });
}).fx('inside your phone', { sfx: 'boom', shake: 8, gain: .6 }).fx('tiny weight', { sfx: 'pop' }).fx('when you move', { sfx: 'whoosh', gain: .5 }).fx('into numbers', { sfx: 'type', gain: .6 }).fx('many times', { sfx: 'pop', gain: .7 });
function arcCircle(cx, cy, r, ry, seed) { const P = []; for (let i = 0; i <= 48; i++) { const a = -2 + i / 48 * Math.PI * 2.06; P.push([cx + Math.cos(a) * r * (1 + (rnd(seed + i) - .5) * .02), cy + Math.sin(a) * ry]); } return P; }

// 2 every step is a bump: the wavy line
S('every step is', T(['EVERY STEP = ', ['A BUMP', OR]]), (t, s) => {
  const t0 = s.t0 + .05, tU = s.at('go up'), tDn = s.at('then down'), tL = s.at('wavy line');
  // a stick walker that bobs up and down
  const bob = t > tU ? Math.abs(Math.sin((t - tU) * Math.PI * 2)) * 30 : 0;
  chalkStickman(240, 720 - bob, 1.6, C.ink, t, t0, .6, 21);
  chalkArrow(420, 720, 420, 560, D(t, tU, .25), GR, { bend: 0, head: 24 });
  lbl('UP', 480, 610, GR, t, tU + .1, 40);
  chalkArrow(560, 560, 560, 720, D(t, tDn, .25), RD, { bend: 0, head: 24 });
  lbl('DOWN', 640, 680, RD, t, tDn + .1, 40);
  // the signal
  const x0 = 120, x1 = 960, y = 1000, per = 140;
  chalkStroke(hl(x0, y + 90, x1, y + 90, 22), D(t, t0 + .3, .3), C.grey, 4);
  chalkStroke(waveP(x0, x1, y, per, 150, 0, 23), D(t, tL - .5, 1.6), BL, 8);
  for (let i = 0; i < 6; i++) if (t > tL - .5 + 1.6 * (i + .5) / 6) foot(peakX(x0, per, i), y - 150, .55, i % 2 === 0, fade(t, tL - .5 + 1.6 * (i + .5) / 6, .2), C.dim);
  lbl('what your phone sees', 540, 1150, C.dim, t, tL + .3, 34);
}).fx('every step is', { sfx: 'scribble', gain: .5 }).fx('go up', { sfx: 'pop' }).fx('then down', { sfx: 'pop' }).fx('wavy line', { sfx: 'sparkle', gain: .6 });

// 3 smooth it, then find the peaks
S('first it smooths', T([['STEP 1', BL]], ['SMOOTH IT, FIND PEAKS']), (t, s) => {
  const t0 = s.t0 + .05, tN = s.at('shaky noise'), tP = s.at('hunts for peaks'), tT = s.at('top of each');
  const x0 = 120, x1 = 960, y = 900, per = 168;
  const k = fade(t, tN - .2, .6);
  alpha(1 - .7 * k, () => chalkStroke(waveP(x0, x1, y, per, 220, 70, 31), D(t, t0, .9), C.grey, 5));
  chalkStroke(waveP(x0, x1, y, per, 220, 0, 32), D(t, tN - .2, .9), BL, 8);
  lbl('noisy', 240, 650, C.dim, t, t0 + .4, 34);
  lbl('smooth', 820, 650, BL, t, tN, 36);
  for (let i = 0; i < 5; i++) {
    const tp = tP + i * .22, px = peakX(x0, per, i), py = y - 110;
    dot(px, py, 16, RD, fade(t, tp, .15));
    if (t > tp) scaled(px, py, pop(t, tp, .3), () => chalkStroke(circ(px, py, 30, 33 + i), 1, RD, 5));
  }
  chalkStamp('PEAK = 1 STEP?', 540, 1120, p(t, tT, .25), RD, { size: 56, rot: -3 });
}).fx('first it smooths', { sfx: 'scribble', gain: .5 }).fx('shaky noise', { sfx: 'sparkle', gain: .5 }).fx('hunts for peaks', { sfx: 'pop' })
  .fx(at('hunts for peaks', INTRO_END) + .22, { sfx: 'pop', gain: .6 }).fx(at('hunts for peaks', INTRO_END) + .44, { sfx: 'pop', gain: .6 }).fx(at('hunts for peaks', INTRO_END) + .66, { sfx: 'pop', gain: .6 })
  .fx('top of each', { sfx: 'thud', gain: .6 });

// 4 the bar: only big peaks count, and the bar moves with you
S('a peak only', T(['BIG ', ['ENOUGH?', RD]]), (t, s) => {
  const t0 = s.t0 + .05, tB = s.at('big enough'), tM = s.at('bar moves'), tH = s.at('heavy steps'), tL = s.at('light steps');
  const x0 = 120, x1 = 960, y = 960, per = 168;
  const amps = [300, 120, 290, 310, 100];
  chalkStroke(waveP(x0, x1, y, per, 300, 0, 41, i => amps[i % 5]), D(t, t0, .9), BL, 8);
  // the bar starts high, then slides to fit the walk
  const barY = y - 105 + (t > tM ? -Math.sin((t - tM) * 4) * 22 * Math.exp(-(t - tM) * .6) : 0);
  if (t > tB - .1) {
    const pts = []; for (let x = x0; x < x1; x += 34) pts.push([x, barY], [x + 18, barY]);
    for (let i = 0; i < pts.length; i += 2) chalkStroke([pts[i], pts[i + 1]], D(t, tB - .1 + i * .01, .15), RD, 6);
    lbl('THE BAR', 930, barY - 32, RD, t, tB + .2, 30);
  }
  for (let i = 0; i < 5; i++) {
    const px = peakX(x0, per, i), py = y + 150 - amps[i], ok = amps[i] > 200, tq = tB + .4 + i * .15;
    if (ok) chalkCheck(px, py - 50, 1.1, GR, D(t, tq, .2)); else chalkX(px, py - 40, .6, RD, D(t, tq, .2));
  }
  if (t > tM) { lbl('moves with you', 540, 700, RD, t, tM + .2, 38); }
  chalkStamp('HEAVY STEPS', 300, 1160, p(t, tH, .25), OR, { size: 46, rot: -4 });
  chalkStamp('LIGHT STEPS', 780, 1160, p(t, tL, .25), GR, { size: 46, rot: 4 });
}).fx('a peak only', { sfx: 'whoosh', gain: .5 }).fx('big enough', { sfx: 'scribble', gain: .5 }).fx('bar moves', { sfx: 'riser', gain: .5 }).fx('heavy steps', { sfx: 'pop' }).fx('light steps', { sfx: 'pop' });

// 5 the timing check
S('next comes the timing', T([['STEP 2', BL]], ['THE ', ['TIMING', C.purple], ' CHECK']), (t, s) => {
  const t0 = s.t0 + .05, tF = s.at('five a second'), tO = s.at('one every two'), tX = s.at('thrown out'), tR = s.at('steady rhythm');
  // the allowed window between steps
  const x0 = 140, x1 = 940, y = 640;
  chalkStroke(hl(x0, y, x1, y, 51), D(t, t0, .35), C.ink, 6);
  fillRR(x0 + 80, y - 40, x1 - x0 - 160, 80, 14, GR, fade(t, t0 + .3, .3) * .18);
  chalkStroke(rectP(x0 + 80, y - 40, x1 - x0 - 160, 80, 52), D(t, t0 + .3, .35), GR, 5);
  lbl('0.2 s', x0 + 80, y + 80, C.ink, t, tF, 40);
  lbl('2 s', x1 - 80, y + 80, C.ink, t, tO, 40);
  // sprinting: five a second
  chalkStickman(260, 900, 1.05, OR, t, tF - .1, .5, 53);
  chalkText('5 / SEC', 260, 1040, { size: 50, color: OR, t, t0: tF + .2, dur: .3 });
  lbl('sprint', 260, 1095, C.dim, t, tF + .3, 30);
  // strolling: one every two seconds
  chalkStickman(820, 900, 1.05, BL, t, tO - .1, .5, 54);
  chalkText('1 / 2 SEC', 820, 1040, { size: 50, color: BL, t, t0: tO + .3, dur: .3 });
  lbl('stroll', 820, 1095, C.dim, t, tO + .4, 30);
  // too fast and too slow get crossed out
  if (t > tX - .1) {
    lbl('too fast', x0 + 10, y - 80, RD, t, tX - .1, 30); chalkX(x0 + 30, y, .7, RD, D(t, tX, .25));
    lbl('too slow', x1 - 10, y - 80, RD, t, tX + .1, 30); chalkX(x1 - 30, y, .7, RD, D(t, tX + .2, .25));
  }
  // a steady beat
  if (t > tR - .1) {
    for (let i = 0; i < 6; i++) { const bx = 300 + i * 96, beat = (t - tR) * 2.5 - i * .5; dot(bx, 1190, 16 + 8 * Math.max(0, Math.cos(beat * Math.PI * 2)) * (beat > 0 ? 1 : 0), C.purple, fade(t, tR + i * .08, .15)); }
    lbl('steady rhythm', 540, 1250, C.purple, t, tR + .3, 34);
  }
}).fx('next comes the timing', { sfx: 'tick', gain: .8 }).fx('five a second', { sfx: 'pop' }).fx('one every two', { sfx: 'pop' }).fx('thrown out', { sfx: 'buzz', shake: 6, gain: .5 }).fx('steady rhythm', { sfx: 'tick', gain: .7 });

// 6 the trick: shake it with a beat
S('thats the trick', T(['THE ', ['TRICK', RD]]), (t, s) => {
  const t0 = s.t0 + .05, tS = s.at('shake your phone'), tB = s.at('steady beat'), tN = s.at('never took');
  const cx = 540, cy = 820, w = 260, h = 460;
  const sh = t > tS ? Math.sin((t - tS) * 2.2 * Math.PI * 2) * .22 : 0;
  rotated(cx, cy + 300, sh, () => {
    chalkDraw(phoneP(cx - w / 2, cy - h / 2, w, h, 61), t, t0, .5, C.ink, 7);
    lbl('STEPS', cx, cy - 90, C.dim, t, t0 + .3, 34);
    const n = t > tS ? Math.floor((t - tS) * 6) : 0;
    chalkText(String(n), cx, cy, { size: 100, color: RD, t, t0: t0 + .35, dur: .2 });
  });
  if (t > tS) for (let sgn = -1; sgn <= 1; sgn += 2) for (let i = 0; i < 3; i++) chalkStroke(arcLine(cx + sgn * (w / 2 + 60 + i * 34), cy, 130 - i * 22, sgn, 60 + i), fade(t, tS, .2), C.ink, 6);
  if (t > tB) { const beat = (t - tB) * 2.2 % 1; lbl('beat', 860, 520, C.purple, t, tB, 40); scaled(860, 600, 1 + .3 * Math.max(0, 1 - beat * 4), () => chalkText('♪', 860, 600, { size: 80, font: 'InterB', color: C.purple })); }
  // feet: zero real steps
  foot(220, 1140, .8, true, fade(t, tB + .2, .2), C.dim); foot(290, 1120, .8, false, fade(t, tB + .3, .2), C.dim);
  if (t > tN - .1) chalkX(255, 1130, 1.1, RD, D(t, tN - .1, .3));
  chalkStamp('STEPS YOU NEVER TOOK', 640, 1220, p(t, tN, .25), RD, { size: 50, rot: -3 });
}).fx('thats the trick', { sfx: 'boom', shake: 12, gain: .8 }).fx('shake your phone', { sfx: 'buzz', shake: 10, gain: .5 }).fx('steady beat', { sfx: 'tick', gain: .7 }).fx('never took', { sfx: 'thud', shake: 8, gain: .7 });

// 7 its own low-power chip
S('and this runs', T(['IT ', ['NEVER SLEEPS', GR]]), (t, s) => {
  const t0 = s.t0 + .05, tA = s.at('apple added'), tSl = s.at('can sleep'), tBa = s.at('battery lasts'), tAn = s.at('android phones');
  // the main chip, falling asleep
  chalkDraw(chipP(140, 500, 300, 220, 5, 71), t, t0, .5, C.ink, 5);
  lbl('MAIN CHIP', 290, 610, C.ink, t, t0 + .3, 40);
  if (t > tSl) { const dz = (t - tSl); ['z', 'Z', 'Z'].forEach((z, i) => chalkText(z, 400 + i * 40, 470 - i * 50 - (dz * 12 % 20), { size: 40 + i * 14, color: BL, t, t0: tSl + i * .2, dur: .15 })); fillRR(140, 500, 300, 220, 8, '#adb5bd', fade(t, tSl, .4) * .35); }
  // the small motion chip, awake
  chalkDraw(chipP(640, 540, 180, 140, 3, 72), t, t0 + .4, .4, GR, 5);
  lbl('MOTION CHIP', 730, 612, GR, t, t0 + .6, 30);
  if (t > t0 + .8) { const pl = (t * 1.6) % 1; chalkStroke(circ(730, 610, 120 + pl * 50, 73), 1, 'rgba(9,146,104,' + (1 - pl).toFixed(2) + ')', 4); }
  lbl('low power, always on', 730, 760, GR, t, t0 + .9, 32);
  chalkStamp('APPLE, 2013', 540, 880, p(t, tA, .25), C.yellow, { size: 56, rot: -3 });
  // the battery fills up
  chalkDraw(batteryP(110, 1000, 260, 130, 74), t, tBa - .1, .35, C.ink, 6);
  fillRR(125, 1015, 230 * eOut(p(t, tBa + .2, .7)), 100, 8, GR, .6);
  lbl('lasts all day', 240, 1180, GR, t, tBa + .5, 34);
  chalkStamp('ANDROID: IN HARDWARE', 770, 1065, p(t, tAn, .25), GR, { size: 40, rot: 4 });
}).fx('and this runs', { sfx: 'whoosh', gain: .5 }).fx('apple added', { sfx: 'pop', gain: .7 }).fx('can sleep', { sfx: 'sparkle', gain: .5 }).fx('battery lasts', { sfx: 'riser', gain: .5 }).fx('android phones', { sfx: 'pop', gain: .7 });

// 8 try it + follow
S('want to test', T([['TRY THIS', C.yellow]]), (t, s) => {
  const t0 = s.t0 + .05, tW = s.at('one hundred'), tC = s.at('check your phone'), tFo = s.at('follow devtraps');
  const a = 1 - fade(t, tFo - .1, .25);
  alpha(a, () => {
    for (let i = 0; i < 7; i++) foot(220 + (i % 2) * 80, 1200 - i * 85, .75, i % 2 === 0, fade(t, tW + i * .12, .15), C.ink);
    chalkCount(100, 330, 470, { size: 90, color: OR }, t, tW, 1.1);
    lbl('steps, counted by you', 330, 540, C.dim, t, tW + .5, 30);
    chalkDraw(phoneP(620, 640, 260, 440, 81), t, tC - .3, .4, C.ink, 6);
    chalkText('?', 750, 860, { size: 160, color: BL, t, t0: tC, dur: .25 });
    lbl('same number?', 750, 1140, BL, t, tC + .3, 36);
  });
  if (t > tFo - .1) {
    scaled(540, 760, pop(t, tFo - .1, .4), () => {
      chalkText('FOLLOW', 540, 700, { size: 120, color: C.yellow, t, t0: tFo - .1, dur: .35 });
      chalkText('@im.devtraps', 540, 840, { size: 80, color: C.ink, t, t0: tFo + .25, dur: .4 });
      scribbleUnder(300, 780, 895, C.yellow, D(t, tFo + .6, .3), 3);
    });
  }
}).fx('want to test', { sfx: 'boom', shake: 6, gain: .5 }).fx('one hundred', { sfx: 'riser', gain: .5 }).fx('check your phone', { sfx: 'pop' }).fx('follow devtraps', { sfx: 'boom', shake: 8, gain: .6 });

EP.punches = ['inside your phone', 'tiny weight', 'wavy line', 'top of each', 'big enough', 'thrown out', 'thats the trick', 'never took', 'apple added', 'follow devtraps'].map(ph => at(ph, INTRO_END - .5));

// Editing: no cursor, a slow push-in inside every scene so the frame never sits still, and colour flashes on the biggest reveals.
THEMES.sketch.overlay = function () {};
const _enter = THEMES.sketch.enter;
THEMES.sketch.enter = function (t, sc, draw) {
  const i = SC.indexOf(sc), next = SC[i + 1], end = next ? next.t0 : LAST_WORD_END + .25;
  const k = clamp((t - sc.t0) / Math.max(1, end - sc.t0));
  scaled(540, 780, 1 + .05 * eInOut(k), () => _enter(t, sc, draw));
};
[['fool it', 'rgba(224,49,49,.45)', 0, .3], ['thats the trick', 'rgba(224,49,49,.45)', 1, 0], ['never took', 'rgba(224,49,49,.4)', 1, 0], ['battery lasts', 'rgba(9,146,104,.4)', 1, .6]]
  .forEach(([ph, col, body, d]) => fx(at(ph, body ? INTRO_END : 0) + d, { flash: col }));
