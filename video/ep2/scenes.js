// EP2: Why Netflix starts in about a second. Character: Daniel.
useStyle('cinema');
const NRED = '#ff3b4e';
const QCOL = { '240p': C.grey, '720p': C.cyan, '1080p': C.green, '4K': C.purple };
function tv(x, y, s, color, draw) {
  X.save(); X.translate(x, y); X.scale(s, s);
  rr(-170, -105, 340, 210, 16); X.fillStyle = '#0e1118'; X.fill();
  glow(color, 16); X.lineWidth = 6; X.strokeStyle = color; X.stroke(); noGlow();
  X.fillStyle = color; X.globalAlpha = .6; X.fillRect(-50, 112, 100, 8); X.globalAlpha = 1;
  if (draw) draw();
  X.restore();
}
function playIcon(x, y, s, color) {
  X.save(); X.translate(x, y); X.scale(s, s); glow(color, 18); X.fillStyle = color;
  X.beginPath(); X.moveTo(-22, -30); X.lineTo(32, 0); X.lineTo(-22, 30); X.closePath(); X.fill(); X.restore();
}
// a row of video pieces (segments)
function strip(cx, y, n, w, h, t, t0, color, lit = -1) {
  const gap = 10, tw = n * w + (n - 1) * gap, x0 = cx - tw / 2;
  for (let i = 0; i < n; i++) {
    const k = pop(t, t0 + i * .05, .3); if (k <= 0) continue;
    const x = x0 + i * (w + gap) + w / 2;
    scaled(x, y, k, () => {
      rr(x - w / 2, y - h / 2, w, h, 8); X.fillStyle = i < lit ? color : '#141821'; X.fill();
      X.lineWidth = 3; X.strokeStyle = color; X.stroke();
      X.fillStyle = i < lit ? '#0b0d12' : color; X.globalAlpha *= .5;
      for (let j = 0; j < 3; j++) X.fillRect(x - w / 2 + 6 + j * (w - 12) / 3, y - h / 2 + 4, (w - 12) / 3 - 6, 6);
      X.globalAlpha = 1;
    });
  }
  return { x0, gap };
}
function house(x, y, s, color) {
  X.save(); X.translate(x, y); X.scale(s, s); X.strokeStyle = color; X.lineWidth = 5; glow(color, 8);
  X.beginPath(); X.moveTo(-34, 0); X.lineTo(0, -32); X.lineTo(34, 0); X.lineTo(34, 40); X.lineTo(-34, 40); X.closePath(); X.stroke();
  X.fillStyle = C.yellow; X.fillRect(-8, 14, 16, 16); X.restore();
}
function cloud(x, y, s, color) {
  X.save(); X.translate(x, y); X.scale(s, s); glow(color, 16); X.fillStyle = '#121620'; X.strokeStyle = color; X.lineWidth = 5;
  X.beginPath(); X.arc(-50, 10, 40, Math.PI * .5, Math.PI * 1.5); X.arc(-5, -25, 52, Math.PI, 0); X.arc(50, 10, 40, Math.PI * 1.5, Math.PI * .5); X.closePath(); X.fill(); X.stroke(); X.restore();
}

episode({
  num: 2, style: 'cinema',
  bodyStart: 'daniel opens netflix',
  cover: T(['HOW DOES NETFLIX'], ['START IN ', ['1 SECOND', NRED], '?']),
  intro: {
    ask: 'have you ever asked', nobody: 'most people never',
    card: ['MOST PEOPLE', 'NEVER DO.'],
    question: [['A 5 GB MOVIE', C.ink], ['IN 1 SECOND?', NRED, 104], ['(how?)', C.yellow, 54]],
  },
  introArt: (t) => {
    tv(540, 790, 1.6, NRED, () => {
      const k = (t % 3) / 3;
      if (k < .35) spinner(0, -6, 34, t, C.dim); else playIcon(6, -6, 1.3, NRED);
      rr(-140, 70, 280, 8, 4); X.fillStyle = '#2a2e38'; X.fill();
      rr(-140, 70, 280 * Math.min(1, k * 1.2), 8, 4); X.fillStyle = NRED; X.fill();
    });
  },
  steps: [
    { label: 'PIECES', note: 'a few seconds each', color: C.cyan, at: 'small pieces' },
    { label: 'VERSIONS', note: '240p → 4K', color: C.purple, at: 'many versions' },
    { label: 'BUFFER', note: 'seconds saved up', color: C.yellow, at: 'thats called the buffer' },
    { label: 'ADAPT', note: 'quality follows speed', color: C.green, at: 'adaptive bitrate streaming' },
    { label: 'NEARBY BOX', note: 'Open Connect', color: NRED, at: 'called open connect' },
  ],
  verdict: 'you never download the movie',
  keys: ['pieces', 'buffer', 'blurry', 'focus', 'careful', 'choke', 'free', 'night', 'kilometers', 'street', 'purpose', 'versions'],
  drops: [],
});

// 1 the myth
S('daniel opens netflix', T(['THE ', ['MYTH', NRED]]), (t, s) => {
  stick(150, 880, .9, C.ink, 'DANIEL', t);
  tv(600, 760, 1.2, NRED, () => { if (t > s.at('presses play')) playIcon(4, 0, 1.1, NRED); });
  if (t > s.at('one big video file')) {
    const k = pop(t, s.at('one big video file'));
    scaled(600, 1010, k, () => { box(600, 1010, 520, 110, C.dim, { label: '🎬 movie.mp4 · 5 GB', size: 36, font: 'InterX' }); });
  }
  stamp('NOPE', 600, 1010, p(t, s.at('it isnt'), .3), C.red, { size: 80, rot: -10 });
}).fx('presses play', { sfx: 'tap' }).fx('one big video file', { sfx: 'pop' }).fx('it isnt', { sfx: 'boom', shake: 10, gain: .7 });

// 2 pieces
S('long before daniel', T(['CUT INTO ', ['PIECES', C.cyan]]), (t, s) => {
  const tCut = s.at('cut that movie');
  if (t < tCut + .3) { rr(110, 600, 860, 110, 14); X.fillStyle = '#141821'; X.fill(); X.lineWidth = 4; X.strokeStyle = C.cyan; X.stroke(); text('🎬 one movie', 540, 657, { size: 40, font: 'InterX' }); }
  else {
    const lit = t > s.at('first few pieces') ? Math.min(3, Math.floor((t - s.at('first few pieces')) * 3) + 1) : 0;
    strip(540, 655, 10, 76, 110, t, tCut + .2, C.cyan, lit);
  }
  if (t > s.at('few seconds long')) badge('≈ 4 seconds each', 540, 780, p(t, s.at('few seconds long'), .3), C.cyan, 30);
  if (t > s.at('first few pieces')) {
    tv(540, 960, .75, t > s.at('begins almost') ? C.green : C.cyan, () => { if (t > s.at('begins almost')) playIcon(4, 0, 1.2, C.green); });
    const k = eInOut(p(t, s.at('first few pieces'), .7));
    arrow(300, 720, 430, 900, k, C.cyan, { t });
  }
  devTag('HLS / DASH segments + a manifest file', 540, 1090, fade(t, s.at('few seconds long'), .3), C.cyan);
}).fx('cut that movie', { sfx: 'glitch', shake: 6 }).fx('first few pieces', { sfx: 'whoosh' }).fx('begins almost', { sfx: 'ding' });

// 3 quality ladder + codecs
S('but it gets smarter', T(['MANY ', ['VERSIONS', C.purple]]), (t, s) => {
  const tLow = s.at('low quality'), tHD = s.at('hd', tLow), tFull = s.at('full hd'), t4k = s.at('4k');
  const tCodec = s.at('compression formats');
  const rungs = [['240p', tLow, 'low'], ['720p', tHD, 'HD'], ['1080p', tFull, 'full HD'], ['4K', t4k, '4K']];
  const shrink = t > tCodec ? eInOut(p(t, tCodec, .5)) : 0;
  rungs.forEach(([q, tt, lab], i) => {
    const y = lerp(960 - i * 110, 1000 - i * 82, shrink), w = 380 + i * 150;
    const k = pop(t, tt); if (k <= 0) return;
    scaled(540, y, k * lerp(1, .8, shrink), () => { box(540, y, w, 86, QCOL[q], { glow: 10 }); text(q, 540 - w / 2 + 70, y + 2, { size: 38, font: 'InterX', color: QCOL[q] }); text(lab, 540 + w / 2 - 90, y + 2, { size: 30, font: 'InterB', color: C.dim }); });
  });
  if (shrink > 0) {
    const devs = [['📱', 'phone', 'H.264'], ['💻', 'laptop', 'VP9'], ['📺', 'smart TV', 'HEVC · AV1']];
    devs.forEach(([ic, n, codec], i) => {
      const x = 220 + i * 320, k = pop(t, s.at(n, tCodec));
      scaled(x, 560, k, () => { text(ic, x, 540, { size: 60, font: 'InterX' }); badge(codec, x, 620, 1, C.yellow, 24); });
    });
  }
  devTag('same piece × every quality × every codec', 540, 1090, fade(t, tCodec, .3), C.purple);
}).fx('low quality', { sfx: 'pop' }).fx('full hd', { sfx: 'pop' }).fx('4k', { sfx: 'pop' }).fx('compression formats', { sfx: 'whoosh' });

// 4 per-title encoding
S('netflix even tunes', T(['PER-TITLE ', ['ENCODING', C.yellow]]), (t, s) => {
  const kc = pop(t, s.at('simple cartoon')), ka = pop(t, s.at('dark action movie'));
  scaled(290, 690, kc, () => { box(290, 690, 380, 260, C.cyan, { glow: 10 }); text('🎨', 290, 650, { size: 80, font: 'InterX' }); text('flat cartoon', 290, 740, { size: 32, font: 'InterB' }); });
  scaled(790, 690, ka, () => { box(790, 690, 380, 260, C.orange, { glow: 10 }); text('💥', 790, 650, { size: 80, font: 'InterX' }); text('dark action', 790, 740, { size: 32, font: 'InterB' }); });
  if (t > s.at('far fewer bits')) meter(290, 900, 300, .25 * eOut(p(t, s.at('far fewer bits'), .6)), C.cyan, 'few bits');
  if (t > s.at('full of explosions')) meter(790, 900, 300, .95 * eOut(p(t, s.at('full of explosions'), .6)), C.orange, 'lots of bits');
  stamp('OWN SETTINGS', 540, 1040, p(t, s.at('its own settings'), .3), C.yellow, { size: 56, rot: -4 });
}).fx('simple cartoon', { sfx: 'pop' }).fx('dark action movie', { sfx: 'boom', gain: .5 }).fx('its own settings', { sfx: 'ding' });

// 5 two numbers
S('so which version', T(['TWO ', ['NUMBERS', C.yellow]]), (t, s) => {
  tv(540, 610, .8, C.cyan, () => text('👁', 0, 0, { size: 70, font: 'InterX' }));
  if (t > s.at('how fast')) {
    const v = .55 + .3 * Math.sin(t * 3) * .5;
    alpha(fade(t, s.at('how fast'), .3), () => { meter(540, 830, 760, v, C.cyan, '① download speed'); text(`${(v * 20).toFixed(1)} Mbps`, 540, 880, { size: 28, font: 'Mono', color: C.cyan }); });
  }
  if (t > s.at('how many seconds')) {
    const v = clamp((t - s.at('how many seconds')) / 4);
    alpha(fade(t, s.at('how many seconds'), .3), () => { meter(540, 990, 760, v, C.yellow, '② seconds saved up'); text(`${Math.round(v * 30)} s`, 540, 1040, { size: 28, font: 'Mono', color: C.yellow }); });
  }
  stamp('BUFFER', 840, 940, p(t, s.at('the buffer'), .3), C.yellow, { size: 54, rot: 8 });
}).fx('how fast', { sfx: 'tick' }).fx('how many seconds', { sfx: 'tick' }).fx('the buffer', { sfx: 'boom', gain: .5, shake: 6 });

// 6 adaptive bitrate: start low, climb
S('at the very start', T(['START ', ['SAFE', C.green], ', THEN ', ['SHARPEN', C.purple]]), (t, s) => {
  const t0 = s.at('very start'), tUp = s.at('as the buffer fills'), tSnap = s.at('snap into focus');
  // graph of quality over time
  const gx = 140, gy = 1010, gw = 800, gh = 330;
  X.strokeStyle = C.dim; X.lineWidth = 3; X.beginPath(); X.moveTo(gx, gy - gh); X.lineTo(gx, gy); X.lineTo(gx + gw, gy); X.stroke();
  text('quality', gx + 10, gy - gh - 20, { size: 24, font: 'Mono', color: C.dim, align: 'left' });
  text('time →', gx + gw - 50, gy + 30, { size: 24, font: 'Mono', color: C.dim });
  const levels = [0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3];
  const prog = clamp((t - t0) / Math.max(1, tSnap - t0));
  const n = Math.floor(prog * levels.length);
  const cols = [C.grey, C.cyan, C.green, C.purple], names = ['240p', '720p', '1080p', '4K'];
  for (let i = 0; i < n; i++) {
    const L = levels[i], x = gx + 12 + i * (gw - 24) / levels.length, h = 70 + L * 80;
    X.fillStyle = cols[L]; glow(cols[L], 8); X.fillRect(x, gy - h, (gw - 24) / levels.length - 8, h); noGlow();
  }
  if (n > 0) { const L = levels[n - 1]; badge(names[L], 880, 620, 1, cols[L], 30); }
  // blurry → sharp preview
  const sharp = t > tSnap;
  const blur = sharp ? 0 : 1 - clamp((t - tUp) / Math.max(1, tSnap - tUp)) * .6;
  X.save(); X.filter = `blur(${(blur * 12).toFixed(1)}px)`;
  rr(200, 460, 200, 140, 12); X.fillStyle = '#1a2a44'; X.fill();
  X.fillStyle = C.yellow; X.beginPath(); X.arc(355, 495, 16, 0, 7); X.fill();
  X.fillStyle = C.green; X.beginPath(); X.moveTo(200, 600); X.lineTo(260, 515); X.lineTo(310, 570); X.lineTo(345, 535); X.lineTo(400, 600); X.closePath(); X.fill();
  X.fillStyle = C.ink; X.beginPath(); X.moveTo(246, 535); X.lineTo(260, 515); X.lineTo(274, 535); X.closePath(); X.fill();
  X.restore();
  X.lineWidth = 5; X.strokeStyle = sharp ? C.green : C.dim; if (sharp) glow(C.green, 14); rr(200, 460, 200, 140, 12); X.stroke(); noGlow();
  text(sharp ? 'sharp' : 'blurry', 300, 628, { size: 28, font: 'InterB', color: sharp ? C.green : C.dim });
  stamp('ON PURPOSE', 650, 520, p(t, s.at('being careful'), .3), C.green, { size: 46, rot: -6 });
  devTag('adaptive bitrate streaming (ABR)', 540, 1090, fade(t, s.at('adaptive bitrate'), .3), C.green);
}).fx('very start', { sfx: 'tick' }).fx('as the buffer fills', { sfx: 'whoosh' }).fx('snap into focus', { sfx: 'sparkle', flash: '#ffffff' }).fx('being careful', { sfx: 'boom', gain: .6 });

// 7 wi-fi drop
S('and if daniels wifi', T(['WI-FI ', ['DROPS', C.red]]), (t, s) => {
  const tDrop = s.at('drops for a moment'), tDown = s.at('slides back down');
  wifi(540, 640, 3, C.cyan, t > tDrop && t < tDown + 2.5);
  const names = ['4K', '1080p', '720p'], cols = [C.purple, C.green, C.cyan];
  const idx = t < tDown ? 0 : Math.min(2, Math.floor((t - tDown) * 2.5));
  badge(names[idx], 540, 800, 1, cols[idx], 44);
  const kL = pop(t, s.at('slightly blurry')), kR = pop(t, s.at('spinning wheel'));
  scaled(290, 970, kL, () => { box(290, 970, 380, 150, C.green, { glow: 10 }); text('slightly blurry', 290, 950, { size: 32, font: 'InterB' }); text('✓ keeps playing', 290, 1000, { size: 28, font: 'InterB', color: C.green }); });
  scaled(790, 970, kR, () => { box(790, 970, 380, 150, C.red, { glow: 10 }); spinner(720, 970, 30, t, C.dim); text('✗ stopped', 830, 972, { size: 32, font: 'InterB', color: C.red }); });
}).fx('drops for a moment', { sfx: 'glitch', shake: 8 }).fx('slides back down', { sfx: 'whoosh' }).fx('spinning wheel', { sfx: 'buzz', gain: .5 });

// 8 the real problem
S('now heres the real problem', T(['THE ', ['REAL', NRED], ' PROBLEM']), (t, s) => {
  const tM = s.at('millions of people');
  if (t > s.at('new season drops')) badge('NEW SEASON 🔥', 540, 520, p(t, s.at('new season drops'), .3), NRED, 34);
  crowd(540, 980, 8, t, tM);
  if (t > s.at('few data centers')) {
    server(540, 660, .7, C.purple, t, 'FAR-AWAY DATA CENTER');
    for (let i = 0; i < 8; i++) { const k = eInOut(p(t, s.at('few data centers') + i * .06, .6)); arrow(540, 740, 540 + (i - 3.5) * 120, 900, k, C.red, {}); }
  }
  stamp('CHOKE', 540, 830, p(t, s.at('would choke'), .3), C.red, { size: 90, rot: -8 });
}).fx(0, { sfx: 'boom', gain: .6 }).fx('millions of people', { sfx: 'pop' }).fx('would choke', { sfx: 'boom', shake: 16, flash: C.red });

// 9 open connect
S('so netflix built', T(['OPEN ', ['CONNECT', NRED]]), (t, s) => {
  const kI = pop(t, s.at('internet providers'));
  scaled(540, 720, kI, () => {
    box(540, 720, 700, 300, C.cyan, { glow: 8 }); text('YOUR INTERNET PROVIDER', 540, 600, { size: 30, font: 'InterX', color: C.cyan });
    if (t > s.at('its own servers')) server(540, 740, .75, NRED, t, null, NRED);
  });
  if (t > s.at('for free')) badge('FREE', 830, 590, p(t, s.at('for free'), .3), C.green, 34);
  for (let i = 0; i < 5; i++) { const k = pop(t, s.at('where people live') + i * .08); if (k > 0) scaled(220 + i * 160, 1000, k, () => house(220 + i * 160, 1000, 1, C.yellow)); }
  devTag('Open Connect Appliances (OCAs) inside ISPs', 540, 1090, fade(t, s.at('called open connect'), .3), NRED);
}).fx('called open connect', { sfx: 'ding' }).fx('its own servers', { sfx: 'pop' }).fx('for free', { sfx: 'cash' }).fx('where people live', { sfx: 'pop' });

// 10 fill at night
S('and every night', T(['FILLED ', ['OVERNIGHT', C.purple]]), (t, s) => {
  text('🌙', 900, 540, { size: 80, font: 'InterX', alpha: fade(t, s.t0, .4) });
  cloud(260, 640, 1, C.purple); text('NETFLIX', 260, 650, { size: 26, font: 'InterX', color: C.purple });
  server(800, 760, .8, NRED, t, 'BOX NEAR YOU', NRED);
  const tF = s.at('fills those boxes');
  const shows = ['S2 E1', 'S2 E2', 'top 10', 'new film'];
  shows.forEach((sh, i) => {
    const k = eInOut(p(t, tF + i * .5, .9)); if (k <= 0) return;
    const x = lerp(330, 560, k), y = lerp(640, 640 + i * 56, k) - Math.sin(k * Math.PI) * 80;
    badge(sh, x, y, 1, C.yellow, 24);
  });
  if (t > s.at('likely to watch')) text('predicted from what people watch', 540, 1000, { size: 34, font: 'InterB', alpha: fade(t, s.at('likely to watch'), .3) });
  devTag('pre-positioned during off-peak hours', 540, 1090, fade(t, s.at('network is quiet'), .3), C.purple);
}).fx('fills those boxes', { sfx: 'whoosh' }).fx('likely to watch', { sfx: 'ding', gain: .6 });

// 11 control plane vs data plane
S('so when daniel presses play', T(['TWO ', ['PATHS', C.cyan]]), (t, s) => {
  tv(540, 900, .7, C.cyan, null); stick(330, 960, .6, C.ink, 'DANIEL', t);
  cloud(250, 560, .9, C.purple); text('CLOUD', 250, 570, { size: 24, font: 'InterX', color: C.purple });
  const k1 = eInOut(p(t, s.at('the menus'), .8));
  arrow(300, 620, 480, 820, k1, C.purple, { t, label: 'menus · recs', labelSize: 24 });
  if (t > s.at('the movie itself')) {
    server(840, 600, .6, NRED, t, null, NRED);
    const k2 = eInOut(p(t, s.at('the movie itself'), .8));
    arrow(800, 680, 610, 830, k2, NRED, { t, label: 'the movie', labelSize: 24 });
  }
  if (t > s.at('few kilometers')) badge('a few km away', 840, 760, p(t, s.at('few kilometers'), .3), NRED, 28);
  devTag('control plane (AWS) · data plane (Open Connect)', 540, 1090, fade(t, s.at('the menus'), .3), C.cyan);
}).fx('the menus', { sfx: 'whoosh' }).fx('the movie itself', { sfx: 'whoosh' }).fx('few kilometers', { sfx: 'ding' });

// 12 verdict
S('so you never download', T(['THE ', ['VERDICT', C.green]]), (t, s) => {
  const q = s.at('did you know');
  if (t < q) {
    const rows = [[C.red, '✗ the whole movie', 'you never download'], [C.cyan, '✓ the next few seconds', 'you download the next'], [NRED, '✓ from a box down the street', 'box down the street']];
    rows.forEach(([col, lab, ph], i) => {
      const k = pop(t, s.at(ph));
      scaled(540, 620 + i * 150, k, () => { box(540, 620 + i * 150, 860, 120, col, { glow: 12 }); text(lab, 540, 622 + i * 150, { size: 40, font: 'InterX' }); });
    });
    return;
  }
  const k = pop(t, q);
  scaled(540, 680, k, () => { text('BLURRY START', 540, 620, { size: 84 }); text('ON PURPOSE?', 540, 730, { size: 96, color: C.green, glow: 22 }); });
  badge('YES', 380, 950, p(t, s.at('yes or no'), .3), C.green, 60);
  badge('NO', 700, 950, p(t, s.at('or no'), .3), C.red, 60);
}).fx('you never download', { sfx: 'pop' }).fx('you download the next', { sfx: 'pop' }).fx('box down the street', { sfx: 'pop' }).fx('did you know', { sfx: 'boom', gain: .7, shake: 8 });
