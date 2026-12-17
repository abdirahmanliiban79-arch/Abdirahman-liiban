// EP6: Why a photo can't unlock Face ID. Character: Yuki. Style: blueprint scan.
useStyle('blueprint');
function face(x, y, s, color, o = {}) {
  X.save(); X.translate(x, y); X.scale(s, s); X.strokeStyle = color; X.lineWidth = 4; X.lineCap = 'round';
  X.beginPath(); X.ellipse(0, 0, 110, 145, 0, 0, 7); X.stroke();
  if (o.closed) { [-42, 42].forEach(ex => { X.beginPath(); X.arc(ex, -30, 16, .2, Math.PI - .2); X.stroke(); }); }
  else [-42, 42].forEach(ex => { X.beginPath(); X.ellipse(ex, -30, 20, 11, 0, 0, 7); X.stroke(); X.beginPath(); X.arc(ex, -30, 5, 0, 7); X.fillStyle = color; X.fill(); });
  X.beginPath(); X.moveTo(0, -20); X.lineTo(-12, 30); X.lineTo(8, 34); X.stroke();
  X.beginPath(); X.arc(0, 62, 32, .25, Math.PI - .25); X.stroke();
  X.restore();
}
// depth of a point on the face (nose and cheeks stick out)
const depthAt = (u, v) => Math.exp(-((u) ** 2 / .04 + (v - .05) ** 2 / .09)) * 1.0 + .45 * Math.exp(-((Math.abs(u) - .45) ** 2 / .05 + (v - .15) ** 2 / .05)) + .25 * (1 - u * u - v * v * .6);
function dots(x, y, s, t, k, mode, color) {
  // mode: 'face' (bent by depth) or 'flat'
  X.save(); X.fillStyle = color || C.red; glow(color || C.red, 6);
  let n = 0;
  for (let j = -14; j <= 14; j++) for (let i = -11; i <= 11; i++) {
    const u = i / 11, v = j / 14; if (u * u + v * v > 1) continue;
    n++; if (rnd(n * 1.7) > k) continue;
    const d = mode === 'face' ? depthAt(u, v) : 0;
    const px = x + (u * 110 + d * u * 26) * s, py = y + (v * 145 + d * 10) * s;
    X.beginPath(); X.arc(px, py, 3.2 * s, 0, 7); X.fill();
  }
  X.restore();
}
function hudBox(x, y, w, h, color, a = 1) {
  if (a <= 0) return;
  alpha(a, () => { X.save(); X.strokeStyle = color; X.lineWidth = 3; const L = 22;
    [[x - w / 2, y - h / 2, 1, 1], [x + w / 2, y - h / 2, -1, 1], [x - w / 2, y + h / 2, 1, -1], [x + w / 2, y + h / 2, -1, -1]].forEach(([a1, b, dx, dy]) => { X.beginPath(); X.moveTo(a1, b + dy * L); X.lineTo(a1, b); X.lineTo(a1 + dx * L, b); X.stroke(); });
    X.restore(); });
}
function readout(s, x, y, color, a = 1, size = 28, align = 'center') {
  if (a <= 0) return;
  alpha(clamp(a), () => { const w = measure(s, size, 'Mono') + 30; const x0 = align === 'left' ? x : x - w / 2; rr(x0, y - 26, w, 52, 4); X.fillStyle = 'rgba(9,36,82,.92)'; X.fill(); X.lineWidth = 2; X.strokeStyle = color; X.stroke(); text(s, x0 + w / 2, y + 1, { size, font: 'Mono', color }); });
}

episode({
  num: 6, style: 'blueprint',
  bodyStart: 'yuki picks up her iphone',
  cover: T(['WHY CAN\'T A ', ['PHOTO', C.yellow]], ['UNLOCK FACE ID?']),
  intro: {
    ask: 'so what is your phone', nobody: 'almost nobody stops', find: 'what it sees',
    stamp: 'ALMOST NOBODY STOPS TO WONDER',
    question: [["WHY DOESN'T", C.ink], ['A PHOTO WORK?', C.yellow, 96], ['same eyes · same nose · same smile', C.cyan, 40]],
  },
  introArt: (t) => {
    phone(540, 790, 1.6, C.cyan, () => {
      const open = (t % 3) > 1.4;
      lock(0, -10, .6, open ? C.green : C.cyan, open ? 1 : 0);
      text(open ? 'UNLOCKED' : 'LOOK AT ME', 0, 60, { size: 14, font: 'Mono', color: open ? C.green : C.cyan });
    });
  },
  steps: [
    { label: 'DOTS', note: '30,000+', color: C.red, at: 'thirty thousand' },
    { label: 'DEPTH MAP', note: '3D shape', color: C.cyan, at: 'a depth map' },
    { label: 'ENCLAVE', note: 'numbers only', color: C.purple, at: 'the secure enclave' },
    { label: '2D TRAP', note: 'selfie cam', color: C.orange, at: 'heres the trap' },
    { label: 'CLASSES', note: 'strong · weak', color: C.green, at: 'into classes' },
  ],
  verdict: 'so 3d face unlock',
  keys: ['measuring', 'dots', 'infrared', 'depth', 'flat', 'enclave', 'strong', 'weak', 'fingerprint', 'pin', 'million', 'twins'],
  drops: [],
});

// 1 unlock
S('yuki picks up her iphone', T(['IT ', ['MEASURES', C.cyan], ' YOU']), (t, s) => {
  stick(200, 880, .9, C.ink, 'YUKI', t);
  const open = t > s.at('unlocks instantly');
  phone(620, 780, 1.3, C.cyan, () => { lock(0, -10, .7, open ? C.green : C.cyan, open ? 1 : 0); });
  hudBox(620, 780, 300, 420, C.cyan, fade(t, s.t0, .3));
  stamp('MEASURING', 620, 1030, p(t, s.at('measuring it'), .3), C.yellow, { size: 56, rot: -4 });
}).fx('unlocks instantly', { sfx: 'ding' }).fx('measuring it', { sfx: 'boom', gain: .6 });

// 2 dot projector
S('next to the front camera', T(['THE ', ['DOT', C.red], ' PROJECTOR']), (t, s) => {
  // phone top bar, zoomed
  rr(140, 500, 300, 90, 45); X.fillStyle = '#050c1c'; X.fill(); X.lineWidth = 3; X.strokeStyle = C.cyan; X.stroke();
  [['IR cam', 190], ['flood', 260], ['dots', 330], ['cam', 395]].forEach(([n, x]) => { X.beginPath(); X.arc(x, 545, 13, 0, 7); X.fillStyle = n === 'dots' ? C.red : '#1a2c55'; X.fill(); text(n, x, 615, { size: 18, font: 'Mono', color: C.dim }); });
  face(760, 820, 1, C.ink);
  const tD = s.at('thirty thousand');
  if (t > tD) {
    const k = clamp((t - tD) / 1.5);
    X.save(); X.strokeStyle = 'rgba(255,123,138,.25)'; X.lineWidth = 2; for (let i = 0; i < 6; i++) { X.beginPath(); X.moveTo(330, 560); X.lineTo(650 + i * 45, 680 + i * 50); X.stroke(); } X.restore();
    dots(760, 820, 1, t, k, 'face');
    readout('30,000+ IR dots', 300, 760, C.red, fade(t, tD, .3), 28);
  }
  if (t > s.at('invisible light')) readout('flood light: works in the dark', 300, 860, C.cyan, fade(t, s.at('invisible light'), .3), 22);
  if (t > s.at('total darkness')) { alpha(.35 * fade(t, s.at('total darkness'), .3), () => { X.fillStyle = '#000'; X.fillRect(560, 640, 400, 380); }); text('🌙', 950, 650, { size: 60, font: 'InterX' }); }
  devTag('dot projector · flood illuminator · IR camera', 540, 1090, fade(t, s.at('invisible infrared dots'), .3), C.red);
}).fx('thirty thousand', { sfx: 'sparkle' }).fx('invisible light', { sfx: 'pop' }).fx('total darkness', { sfx: 'thud' });

// 3 depth map
S('an infrared camera reads', T(['THE ', ['DEPTH', C.cyan], ' MAP']), (t, s) => {
  face(330, 800, 1.05, C.dim);
  dots(330, 800, 1.05, t, 1, 'face');
  [['nose', 'her nose', 330, 820], ['cheeks', 'her cheeks', 450, 780], ['eyes', 'her eyes', 280, 760]].forEach(([n, ph, x, y]) => {
    if (t > s.at(ph)) { hudBox(x, y, 70, 60, C.yellow, fade(t, s.at(ph), .2)); }
  });
  // contour depth map on the right
  if (t > s.at('builds a 3d shape')) {
    const k = eOut(p(t, s.at('builds a 3d shape'), 1));
    X.save(); X.translate(790, 800);
    for (let r = 1; r <= 7; r++) {
      X.beginPath();
      for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2; const rr2 = r * 17 * (1 + .25 * Math.sin(th * 2 + r)) * k; const px = Math.cos(th) * rr2 * .8, py = Math.sin(th) * rr2 * 1.1 + 8; a ? X.lineTo(px, py) : X.moveTo(px, py); }
      X.closePath(); X.strokeStyle = `rgba(127,231,255,${.2 + r * .1})`; X.lineWidth = 3; X.stroke();
    }
    X.restore();
    readout('3D shape', 790, 640, C.cyan, k, 26);
  }
  stamp('DEPTH MAP', 790, 1010, p(t, s.at('a depth map'), .3), C.cyan, { size: 48, rot: -4 });
}).fx('her nose', { sfx: 'tick' }).fx('her cheeks', { sfx: 'tick' }).fx('her eyes', { sfx: 'tick' }).fx('a depth map', { sfx: 'ding' });

// 4 a photo is flat
S('a photo is flat', T(['A PHOTO IS ', ['FLAT', C.yellow]]), (t, s) => {
  // side views: real face profile vs flat photo
  text('REAL FACE', 300, 560, { size: 30, color: C.cyan }); text('PHOTO', 780, 560, { size: 30, color: C.yellow });
  X.save(); X.strokeStyle = C.cyan; X.lineWidth = 5; X.beginPath(); X.moveTo(300, 620); X.bezierCurveTo(360, 680, 330, 720, 390, 770); X.lineTo(340, 790); X.bezierCurveTo(360, 850, 320, 900, 300, 960); X.stroke(); X.restore();
  X.save(); X.strokeStyle = C.yellow; X.lineWidth = 6; X.beginPath(); X.moveTo(780, 620); X.lineTo(780, 960); X.stroke(); X.restore();
  for (let i = 0; i < 10; i++) {
    const y = 630 + i * 34, k = clamp((t - s.t0 - i * .05) * 2);
    const xr = 300 + [10, 40, 55, 70, 85, 60, 45, 50, 30, 15][i];
    X.beginPath(); X.arc(lerp(140, xr, k), y, 6, 0, 7); X.fillStyle = C.red; X.fill();
    X.beginPath(); X.arc(lerp(620, 780, k), y, 6, 0, 7); X.fill();
  }
  ['NO NOSE', 'NO DEPTH', 'NO MATCH'].forEach((w, i) => stamp(w, 780, 1000 + i * 0, p(t, s.at(['no nose', 'no depth', 'no match'][i]), .25) * (i === 2 || t < s.at(['no depth', 'no match', 'x'][i]) ? 1 : 0), i === 2 ? C.red : C.yellow, { size: 46, rot: -6 }));
}).fx('no nose', { sfx: 'buzz', gain: .5 }).fx('no depth', { sfx: 'buzz', gain: .5 }).fx('no match', { sfx: 'boom', shake: 12, flash: C.red });

// 5 attention
S('it also checks that her eyes', T(['EYES ', ['OPEN', C.green], '?']), (t, s) => {
  face(330, 790, 1, C.green); hudBox(330, 760, 220, 80, C.green, 1); readout('attention: ✓', 330, 1000, C.green, 1, 26);
  if (t > s.at('while shes asleep')) { const k = fade(t, s.at('while shes asleep'), .3); alpha(k, () => { face(770, 790, 1, C.dim, { closed: true }); text('z z', 870, 620, { size: 50, color: C.dim }); readout('asleep: ✗', 770, 1000, C.red, 1, 26); }); }
}).fx('looking at the screen', { sfx: 'ding' }).fx('while shes asleep', { sfx: 'buzz' });

// 6 secure enclave
S('and her face is never saved', T(['THE SECURE ', ['ENCLAVE', C.purple]]), (t, s) => {
  face(170, 760, .7, C.ink);
  if (t > s.at('neural network')) { const k = pop(t, s.at('neural network'), .35); scaled(420, 760, k, () => { box(420, 760, 180, 150, C.cyan, { r: 8 }); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { X.beginPath(); X.arc(370 + a * 50, 715 + b * 45, 8, 0, 7); X.fillStyle = C.cyan; X.fill(); } }); arrow(260, 760, 320, 760, eOut(p(t, s.at('neural network'), .4)), C.cyan, {}); }
  if (t > s.at('into numbers')) readout('[0.12, -0.83, 0.47, …]', 640, 640, C.yellow, fade(t, s.at('into numbers'), .3), 24);
  if (t > s.at('the secure enclave')) { const k = pop(t, s.at('the secure enclave'), .35); scaled(800, 790, k, () => { box(800, 790, 240, 200, C.purple, { r: 10, glow: 20 }); lock(800, 770, .7, C.purple); text('SECURE ENCLAVE', 800, 860, { size: 20, font: 'Mono', color: C.purple }); }); }
  if (t > s.at('apps never get them')) readout('apps ✗', 300, 960, C.red, 1, 26);
  if (t > s.at('servers never get them')) readout('Apple servers ✗', 560, 960, C.red, 1, 26);
  if (t > s.at('one answer')) readout('app gets only: YES / NO', 540, 1050, C.green, fade(t, s.at('one answer'), .3), 28);
}).fx('neural network', { sfx: 'pop' }).fx('the secure enclave', { sfx: 'boom', gain: .5 }).fx('apps never get them', { sfx: 'buzz', gain: .4 }).fx('one answer', { sfx: 'ding' });

// 7 it learns
S('face id also learns', T(['IT ', ['LEARNS', C.green]]), (t, s) => {
  face(540, 780, 1.1, C.ink);
  if (t > s.at('new glasses')) { X.save(); X.strokeStyle = C.yellow; X.lineWidth = 6; [-46, 46].forEach(ex => { X.beginPath(); X.arc(540 + ex * 1.1, 747, 30, 0, 7); X.stroke(); }); X.beginPath(); X.moveTo(523, 747); X.lineTo(557, 747); X.stroke(); X.restore(); }
  if (t > s.at('changes her hair')) { X.save(); X.strokeStyle = C.purple; X.lineWidth = 8; X.beginPath(); X.ellipse(540, 650, 130, 70, 0, Math.PI, 0); X.stroke(); X.restore(); }
  if (t > s.at('slowly updates')) meter(540, 1010, 600, clamp((t - s.at('slowly updates')) / 2), C.green, 'model update');
}).fx('new glasses', { sfx: 'pop' }).fx('changes her hair', { sfx: 'pop' }).fx('slowly updates', { sfx: 'sparkle' });

// 8 the odds
S('apple says the chance', T(['THE ', ['ODDS', C.yellow]]), (t, s) => {
  const k = pop(t, s.at('one in a million'), .4);
  scaled(540, 700, k, () => { text('< 1 in', 540, 640, { size: 60, color: C.ink }); text('1,000,000', 540, 740, { size: 100, color: C.yellow, glow: 20 }); });
  readout('identical twins: higher', 540, 900, C.orange, fade(t, s.at('identical twins'), .3), 28);
  readout('kids under 13: higher', 540, 980, C.orange, fade(t, s.at('under thirteen'), .3), 28);
}).fx('one in a million', { sfx: 'boom', gain: .6 }).fx('identical twins', { sfx: 'pop' }).fx('under thirteen', { sfx: 'pop' });

// 9 the 2D trap
S('now heres the trap', T(['THE ', ['2D', C.orange], ' TRAP']), (t, s) => {
  phone(300, 780, 1.1, C.orange, () => { X.beginPath(); X.arc(0, -115, 8, 0, 7); X.fillStyle = C.orange; X.fill(); text('no dots', 0, -20, { size: 18, font: 'Mono', color: C.dim }); });
  if (t > s.at('normal selfie camera')) {
    arrow(400, 700, 620, 760, eInOut(p(t, s.at('normal selfie camera'), .6)), C.orange, {});
    X.save(); rr(640, 640, 280, 300, 8); X.fillStyle = 'rgba(255,184,107,.12)'; X.fill(); X.strokeStyle = C.orange; X.lineWidth = 4; X.stroke(); X.restore();
    face(780, 790, .8, C.orange);
  }
  stamp('FLAT PICTURE', 780, 1010, p(t, s.at('flat picture'), .3), C.orange, { size: 46, rot: -5 });
}).fx('dont have that dot projector', { sfx: 'buzz' }).fx('flat picture', { sfx: 'boom', gain: .6, shake: 8 });

// 10 android classes
S('android grades every unlock', T(['STRONG VS ', ['WEAK', C.red]]), (t, s) => {
  const tiers = [['CLASS 3', 'strong', C.green, 'class three is strong'], ['CLASS 2', 'weak', C.orange, 'class two is weak'], ['CLASS 1', 'convenience', C.red, 'class one is convenience']];
  tiers.forEach(([a, b, col, ph], i) => { const k = pop(t, s.at(ph), .3); scaled(540, 600 + i * 100, k, () => { box(540, 600 + i * 100, 640, 80, col, { r: 6 }); text(a, 300, 602 + i * 100, { size: 34, color: col, align: 'left' }); text(b, 780, 602 + i * 100, { size: 30, font: 'Mono', color: C.ink, align: 'right' }); }); });
  if (t > s.at('banking apps')) { readout('🏦 banking app: weak face ✗', 540, 930, C.red, fade(t, s.at('banking apps'), .3), 28); }
  if (t > s.at('fingerprint or your pin')) readout('→ fingerprint or PIN', 540, 1020, C.green, fade(t, s.at('fingerprint or your pin'), .3), 28);
  devTag('Android biometric classes 1 · 2 · 3', 540, 1095, fade(t, s.at('into classes'), .3), C.green);
}).fx('class three is strong', { sfx: 'ding' }).fx('class two is weak', { sfx: 'tick' }).fx('class one is convenience', { sfx: 'tick' }).fx('banking apps', { sfx: 'buzz' });

// 11 exceptions
S('some phones like googles pixel', T(['NOT ALL ', ['CAMERAS', C.cyan], ' ARE EQUAL']), (t, s) => {
  readout('Pixel 8: camera + AI → CLASS 3', 540, 640, C.green, pop(t, s.at('pixel 8'), .3), 32);
  if (t > s.at('cheaper phones')) {
    phone(380, 860, .8, C.dim, () => text('unlocked', 0, 0, { size: 16, font: 'Mono', color: C.red }));
    X.save(); rr(560, 760, 220, 200, 8); X.fillStyle = 'rgba(255,224,102,.12)'; X.fill(); X.strokeStyle = C.yellow; X.lineWidth = 3; X.stroke(); X.restore();
    face(670, 860, .55, C.yellow); text('photo / video', 670, 990, { size: 24, font: 'Mono', color: C.yellow });
  }
  stamp('FOOLED', 380, 760, p(t, s.at('a good photo'), .3), C.red, { size: 46, rot: -8 });
}).fx('pixel 8', { sfx: 'ding' }).fx('a good photo', { sfx: 'alarm', shake: 10, flash: C.red });

// 12 verdict
S('so 3d face unlock', T(['THE ', ['VERDICT', C.green]]), (t, s) => {
  const q = s.at('does your phone have');
  if (t < q) {
    [['3D unlock = MEASURES you', C.cyan, '3d face unlock measures'], ['2D unlock = LOOKS at you', C.orange, '2d face unlock'], ['no dots? → fingerprint / PIN', C.green, 'use your fingerprint']].forEach(([lab, col, ph], i) => {
      const k = pop(t, s.at(ph), .35);
      scaled(540, 620 + i * 150, k, () => { box(540, 620 + i * 150, 880, 120, col, { r: 8, glow: 14 }); text(lab, 540, 622 + i * 150, { size: 36, color: C.ink }); });
    });
    return;
  }
  scaled(540, 680, pop(t, q), () => { text('DOES YOUR PHONE', 540, 620, { size: 64 }); text('HAVE THE DOTS?', 540, 720, { size: 74, color: C.red, glow: 18 }); });
  badge('YES', 380, 950, p(t, s.at('yes or no'), .3), C.green, 60);
  badge('NO', 700, 950, p(t, s.at('or no'), .3), C.red, 60);
}).fx('3d face unlock measures', { sfx: 'pop' }).fx('2d face unlock', { sfx: 'pop' }).fx('use your fingerprint', { sfx: 'pop' }).fx('does your phone have', { sfx: 'boom', gain: .7, shake: 8 });
