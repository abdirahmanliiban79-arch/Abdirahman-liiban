// EP8 (board cut): How Spotify picks songs you've never heard but love. Style: sketch (clean digital whiteboard). Same script, voice and scenes as ep8.
// Sources: spotify.com "Understanding recommendations"; Spotify Newsroom 13 Oct 2021 (Oskar Stål), 2 May 2019, 30 Jun 2025;
// Quartz 21 Dec 2015 (2 billion playlists); IEEE Spectrum 6 Sep 2016 (spectrograms, drops songs you've heard).
useStyle('sketch');

const full = -99; // t0 for "already drawn"
function lbl(s, x, y, col, t, t0, size = 40) { chalkText(s, x, y, { size, font: 'Hand', color: col || C.dim, t, t0, dur: .3 }); }
function hatchBar(x, y, w, h, f, col, k) { // scribble-filled bar
  chalkStroke(rectP(x, y, w, h, Math.round(x + y)), 1, C.dim, 4);
  const n = Math.floor((w * f) / 14 * k);
  for (let i = 0; i < n; i++) chalkStroke([[x + 8 + i * 14, y + h - 6], [x + 22 + i * 14, y + 6]], 1, col, 6);
}
function icon(kind, x, y, col, t, t0) {
  const k = D(t, t0, .4);
  if (kind === 'search') { chalkStroke(circ(x - 10, y - 10, 34, 2), clamp(k * 1.5), col, 8); chalkStroke(hl(x + 15, y + 15, x + 48, y + 48, 3), clamp(k * 3 - 2), col, 10); }
  if (kind === 'play') chalkStroke(poly([[x - 28, y - 40], [x + 40, y], [x - 28, y + 40]], 4, true), k, col, 8);
  if (kind === 'skip') { chalkStroke(poly([[x - 40, y - 36], [x + 18, y], [x - 40, y + 36]], 5, true), clamp(k * 1.4), col, 8); chalkStroke(hl(x + 34, y - 38, x + 34, y + 38, 6), clamp(k * 3.5 - 2.5), col, 9); }
  if (kind === 'save') chalkStroke(heartP(x, y + 4, 2.6), k, col, 8);
}
function headphones(x, y, s, t, t0, col) {
  const band = []; for (let i = 0; i <= 30; i++) { const a = Math.PI + i / 30 * Math.PI; band.push([x + Math.cos(a) * 170 * s, y + Math.sin(a) * 170 * s + (rnd(i) - .5) * 3]); }
  chalkDraw([band, rectP(x - 205 * s, y - 20 * s, 70 * s, 130 * s, 3), rectP(x + 135 * s, y - 20 * s, 70 * s, 130 * s, 4)], t, t0, .6, col, 9);
}
function songRow(s, x, y, col, t, t0) { chalkDraw(noteP(x, y + 14, .8), t, t0, .3, col, 6); chalkText(s, x + 50, y, { size: 50, align: 'left', color: col, t, t0: t0 + .15, dur: .35 }); }

episode({
  num: 8, style: 'sketch',
  bodyStart: 'every day spotify logs',
  cover: T(['HOW SPOTIFY ', ['KNOWS', C.yellow]], ['WHAT YOU\'LL ', ['LOVE', C.pink]]),
  intro: { ask: 'and you loved it', nobody: 'thats not luck', find: 'let me draw you', question: [], stamp: '' },
  introArt: (t) => {
    headphones(540, 800, 1, t, -.3, C.ink); // half drawn on the first frame
    const f = Math.sin(t * 3) * 10;
    chalkDraw(noteP(380, 600 + f, 1.4), t, .2, .3, C.yellow, 7);
    chalkDraw(noteP(690, 580 - f, 1.6), t, .35, .3, C.pink, 7);
    chalkText('?', 880, 690, { size: 230, color: C.yellow, t, t0: -.2, dur: .3, rot: .15 });
    chalkText('?', 190, 760, { size: 150, color: C.blue, t, t0: .75, dur: .25, rot: -.2 });
  },
  steps: [
    { label: 'EVERY EVENT', note: '500B a day', color: C.yellow, at: 'every day spotify logs' },
    { label: 'TASTE PROFILE', note: 'your #1 input', color: C.pink, at: 'all of it builds' },
    { label: 'TASTE TWINS', note: 'swap the extras', color: C.blue, at: 'now watch' },
    { label: 'PLAYLISTS', note: '2 billion (2015)', color: C.orange, at: 'now do that' },
    { label: 'THE SOUND', note: 'spectrograms', color: C.cyan, at: 'it even studies' },
    { label: 'THE TRAP', note: 'Discovery Mode', color: C.red, at: 'but heres the trap' },
  ],
  verdict: 'want better picks',
  keys: ['spotify', 'trillion', 'taste', 'profile', 'stranger', 'strangers', 'almost', 'extra', 'collaborative', 'filtering', 'millions', 'billion', 'playlists', 'sound', 'spectrogram', 'monday', 'thirty', 'trap', 'discovery', 'boost', 'save', 'devtraps', 'luck', 'loved', 'trick', 'guarantee', 'heard'],
  drops: [[at('but heres the trap') - .1, at('but heres the trap') + .7]],
});

// 1 half a trillion events
S('every day spotify logs', T(['HALF A ', ['TRILLION', C.yellow]], ['EVENTS A DAY']), (t, s) => {
  const tH = s.at('half a trillion');
  chalkCount(500e9, 540, 560, { size: 100, color: C.yellow }, t, tH, 1.2);
  lbl('events every single day', 540, 650, C.dim, t, tH + .9, 44);
  [['search', 'SEARCH', 'searches'], ['play', 'PLAY', 'plays'], ['skip', 'SKIP', 'skips'], ['save', 'SAVE', 'saves']].forEach(([k, name, ph], i) => {
    const x = 180 + i * 240, ti = s.at(ph);
    icon(k, x, 860, [C.blue, C.green, C.orange, C.pink][i], t, ti);
    lbl(name, x, 960, C.ink, t, ti + .15, 42);
  });
}).fx('half a trillion', { sfx: 'riser', gain: .5 }).fx('searches', { sfx: 'chalk' }).fx('plays', { sfx: 'chalk' }).fx('skips', { sfx: 'chalk' }).fx('saves', { sfx: 'pop' });

// 2 taste profile
S('all of it builds', T(['YOUR ', ['TASTE PROFILE', C.pink]]), (t, s) => {
  const t0 = s.t0 + .15;
  chalkBox(150, 450, 780, 440, C.ink, t, t0, .5, 7);
  chalkStickman(290, 700, 1.1, C.yellow, t, t0 + .3, .6, 3);
  lbl('YOU', 290, 820, C.yellow, t, t0 + .8, 44);
  [['AFROBEATS', .9, C.pink], ['HIP-HOP', .72, C.orange], ['LO-FI', .5, C.blue], ['ROCK', .2, C.green]].forEach(([g, f, col], i) => {
    const y = 520 + i * 92, ti = t0 + .7 + i * .25;
    chalkText(g, 430, y + 28, { size: 36, font: 'Hand', align: 'left', color: C.ink, t, t0: ti, dur: .25 });
    if (t > ti + .1) hatchBar(610, y + 6, 290, 46, f, col, D(t, ti + .1, .5));
  });
  const tM = s.at('most important');
  chalkStamp('#1 INPUT', 540, 985, p(t, tM, .25), C.yellow, { size: 66 });
  lbl('says Spotify', 820, 1030, C.dim, t, tM + .4, 36);
}).fx('taste profile', { sfx: 'scribble', gain: .6 }).fx('most important', { sfx: 'boom', shake: 10, gain: .7 });

// people + artist rows, shared by scenes 3 and 4
function twins(t, tY, tS, tR) {
  chalkStickman(270, 690, 1.15, C.yellow, t, tY, .5, 11); lbl('YOU', 270, 560, C.yellow, t, tY + .3, 46);
  chalkStickman(810, 690, 1.15, C.blue, t, tS, .5, 12); lbl('STRANGER', 810, 560, C.blue, t, tS + .3, 46);
  const rows = [['A', 'B', 'C', 'D'], ['A', 'B', 'C', 'E']];
  rows.forEach((r, j) => r.forEach((a, i) => {
    const x = (j ? 700 : 160) + i * 74, y = 860, ti = tR + j * .3 + i * .08;
    chalkStroke(circ(x, y, 32, i + j * 5 + 40), D(t, ti, .25), j ? C.blue : C.yellow, 5);
    chalkText(a, x, y + 2, { size: 40, color: C.ink, t, t0: ti + .1, dur: .1 });
  }));
}
// 3 you vs a stranger
S('now watch', T(['YOU vs. A ', ['STRANGER', C.blue]]), (t, s) => {
  const tA = s.at('almost the same'), tA2 = s.at('almost', tA + .5);
  twins(t, s.at('heres you'), s.at('heres a total stranger'), s.at('you love almost'));
  [0, 1, 2].forEach(i => { const x1 = 160 + i * 74, x2 = 700 + i * 74; chalkArrow(x1, 818, x2, 818, D(t, tA + i * .15, .4) * .79, C.green, { bend: -.12, w: 5 }); });
  chalkText('SAME!', 540, 700, { size: 60, color: C.green, t, t0: tA + .5, dur: .25 });
  chalkStroke(circ(382, 860, 48, 51), D(t, tA2, .35), C.red, 7);
  chalkStroke(circ(922, 860, 48, 52), D(t, tA2 + .15, .35), C.red, 7);
  chalkText('ALMOST...', 540, 1010, { size: 70, color: C.red, t, t0: tA2 + .2, dur: .35 });
}).fx('heres you', { sfx: 'scribble', gain: .5 }).fx('heres a total stranger', { sfx: 'scribble', gain: .5 }).fx('almost the same', { sfx: 'ding', gain: .5 }).fx('almost', { sfx: 'chalk' });

// 4 swap the extras
S('so spotify gives you', T(['SWAP THE ', ['EXTRAS', C.green]]), (t, s) => {
  twins(t, full, full, full);
  chalkStroke(circ(382, 860, 48, 51), 1, C.red, 7); chalkStroke(circ(922, 860, 48, 52), 1, C.red, 7);
  const tG = s.at('gives you'), tY = s.at('gives the stranger yours');
  const k1 = D(t, tG, .7), k2 = D(t, tY, .7);
  chalkArrow(922, 800, 380, 560, k1, C.green, { bend: .25, w: 8 });
  chalkArrow(382, 920, 840, 990, k2, C.green, { bend: .2, w: 8 });
  if (t > tG + .6) chalkText('+E', 150, 610, { size: 70, color: C.green, t, t0: tG + .6, dur: .2 });
  if (t > tY + .6) chalkText('+D', 960, 1010, { size: 70, color: C.green, t, t0: tY + .6, dur: .2 });
  const tC = s.at('collaborative filtering');
  if (t > tC - .1) {
    scaled(540, 1080, pop(t, tC - .1, .4), () => {
      chalkText('COLLABORATIVE FILTERING', 540, 1080, { size: 56, color: C.yellow, t, t0: tC - .1, dur: .6 });
      scribbleUnder(130, 950, 1118, C.yellow, D(t, tC + .5, .3), 9);
    });
  }
}).fx('gives you', { sfx: 'scribble', gain: .6 }).fx('gives the stranger yours', { sfx: 'scribble', gain: .6 }).fx('collaborative filtering', { sfx: 'boom', shake: 8, gain: .6 });

// 5 times millions, 2 billion playlists
S('now do that across', T(['NOW TIMES ', ['MILLIONS', C.orange]]), (t, s) => {
  const tB = s.at('two billion'), tP = s.at('every playlist is');
  const fadeNet = 1 - .7 * fade(t, tB - .2, .3) - .22 * fade(t, tP - .2, .3);
  const pts = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) pts.push([150 + i * 130 + (j % 2) * 40, 490 + j * 85]);
  alpha(fadeNet, () => {
    for (let k = 0; k < 22; k++) { const a = pts[Math.floor(rnd(k * 3.7) * 28)], b = pts[Math.floor(rnd(k * 5.3 + 1) * 28)]; chalkStroke(hl(a[0], a[1] - 20, b[0], b[1] - 20, k), D(t, s.t0 + .6 + k * .03, .3), C.grey, 3); }
    pts.forEach(([x, y], i) => chalkStickman(x, y, .38, [C.ink, C.yellow, C.blue, C.pink, C.green][i % 5], t, s.t0 + .1 + i * .025, .3, i));
  });
  const numA = fade(t, tB - .1, .2) * (1 - fade(t, tP - .1, .3));
  alpha(numA, () => {
    chalkCount(2e9, 540, 860, { size: 104, color: C.orange }, t, tB, 1.1);
    lbl('PLAYLISTS  (back in 2015)', 540, 960, C.ink, t, tB + .6, 46);
  });
  if (t > tP - .1) {
    const tB2 = tP - .1;
    chalkBox(260, 640, 560, 330, C.ink, t, tB2, .4, 21);
    chalkText('MY PLAYLIST', 540, 685, { size: 46, color: C.orange, t, t0: tB2 + .2, dur: .3 });
    ['song one', 'song two', 'song three'].forEach((n, i) => songRow(n, 330, 760 + i * 70, C.ink, t, tB2 + .4 + i * .2));
    chalkStroke(poly([[850, 735], [880, 735], [880, 935], [850, 935]], 22), D(t, s.at('belong together') - .3, .3), C.yellow, 6);
    chalkText('BELONG', 935, 810, { size: 40, color: C.yellow, t, t0: s.at('belong together'), dur: .2 });
    chalkText('TOGETHER', 935, 860, { size: 40, color: C.yellow, t, t0: s.at('belong together') + .15, dur: .2 });
  }
}).fx('millions', { sfx: 'scribble', gain: .5 }).fx('two billion', { sfx: 'riser', gain: .5 }).fx('every playlist is', { sfx: 'scribble', gain: .5 }).fx('belong together', { sfx: 'ding', gain: .5 });

// 6 it reads the sound
S('it even studies', T(['IT READS THE ', ['SOUND', C.cyan]]), (t, s) => {
  const tP = s.at('drawn as a picture'), tS = s.at('spectrogram'), tO = s.at('throws out');
  const specA = 1 - .8 * fade(t, tO - .1, .3);
  alpha(specA, () => {
    const wave = []; for (let x = 150; x <= 930; x += 6) { const f = (x - 150) / 780; wave.push([x, 540 + Math.sin(x / 9) * Math.sin(f * 9) * 60 * (.4 + .6 * Math.abs(Math.sin(f * 5)))]); }
    chalkStroke(wave, D(t, s.t0 + .2, .9), C.cyan, 5);
    chalkArrow(540, 615, 540, 680, D(t, tP, .3), C.ink, { bend: 0, w: 6, head: 20 });
    const cols = 26, rows = 8, cw = 30;
    for (let i = 0; i < cols; i++) {
      if (t < tP + .2 + i * .03) continue;
      for (let j = 0; j < rows; j++) {
        const e = clamp(Math.abs(Math.sin(i * .7 + j * 1.3)) * (1 - j / rows * .6) * (.5 + .5 * Math.sin(i / 4)) + rnd(i * 9 + j) * .25);
        X.save(); X.globalAlpha *= .25 + .75 * e; X.fillStyle = chalkPat(e > .7 ? C.yellow : e > .45 ? C.pink : e > .25 ? C.purple : C.blue);
        X.fillRect(150 + i * cw + 2, 700 + j * cw + 2, cw - 4, cw - 4); X.restore();
      }
    }
    lbl('SPECTROGRAM', 540, 975, C.cyan, t, tS, 48);
  });
  if (t > tO - .1) {
    const t0 = tO - .1;
    songRow('NEW', 330, 640, C.green, t, t0);
    songRow('HEARD IT', 330, 740, C.ink, t, t0 + .2);
    songRow('NEW', 330, 840, C.green, t, t0 + .4);
    chalkStroke(hl(370, 742, 650, 735, 31), D(t, s.at('already heard'), .3), C.red, 8);
    chalkX(730, 740, 1, C.red, D(t, s.at('already heard') + .2, .3));
    chalkCheck(560, 640, 1, C.green, D(t, t0 + .5, .25)); chalkCheck(500, 840, 1, C.green, D(t, t0 + .7, .25));
  }
}).fx('drawn as a picture', { sfx: 'scribble', gain: .5 }).fx('spectrogram', { sfx: 'sparkle', gain: .6 }).fx('throws out', { sfx: 'scribble', gain: .5 }).fx('already heard', { sfx: 'buzz', gain: .4 });

// 7 every Monday
S('the result', T(['EVERY ', ['MONDAY', C.yellow]]), (t, s) => {
  const t0 = s.t0 + .1, tT = s.at('thirty fresh'), tH = s.at('over a hundred billion');
  chalkBox(360, 440, 360, 300, C.ink, t, t0, .4, 61);
  chalkStroke(hl(360, 510, 720, 506, 62), D(t, t0 + .3, .2), C.ink, 6);
  [420, 540, 660].forEach((x, i) => chalkStroke(circ(x, 440, 12, 63 + i), D(t, t0 + .4, .2), C.ink, 6));
  chalkText('MONDAY', 540, 478, { size: 44, color: C.red, t, t0: t0 + .4, dur: .3 });
  chalkCount(30, 540, 625, { size: 150, color: C.yellow }, t, tT, .7);
  lbl('FRESH SONGS', 540, 795, C.ink, t, tT + .4, 50);
  chalkCount(1e11, 540, 920, { size: 82, color: C.green, fmt: (v, k) => v.toLocaleString('en-US') + (k >= 1 ? '+' : '') }, t, tH, 1.2);
  lbl('STREAMS SO FAR', 540, 1010, C.ink, t, tH + .8, 46);
}).fx('every monday', { sfx: 'scribble', gain: .5 }).fx('thirty fresh', { sfx: 'boom', shake: 8, gain: .6 }).fx('over a hundred billion', { sfx: 'riser', gain: .5 });

// 8 the trap: Discovery Mode
S('but heres the trap', T(['THE ', ['TRAP', C.red]]), (t, s) => {
  const t0 = s.t0 + .2, tD = s.at('discovery mode'), tA = s.at('artists and labels'), tL = s.at('more likely'), tG = s.at('not a guarantee'), tB = s.at('a boost');
  chalkBox(110, 520, 340, 240, C.ink, t, t0, .4, 71);
  chalkDraw(noteP(190, 650, 1.5), t, t0 + .3, .3, C.pink, 7);
  chalkText('NEW SONG', 345, 600, { size: 40, color: C.ink, t, t0: t0 + .4, dur: .3 });
  chalkStickman(830, 690, 1.15, C.yellow, t, t0 + .2, .5, 72); lbl('YOU', 830, 560, C.yellow, t, t0 + .5, 46);
  if (t > tD - .1) chalkStamp('DISCOVERY MODE', 290, 835, p(t, tD - .1, .25), C.red, { size: 44, rot: -5 });
  lbl('artists + labels add a signal', 540, 470, C.dim, t, tA, 40);
  chalkArrow(460, 640, 760, 640, D(t, tL, .5), C.pink, { bend: -.25, w: 12, head: 42 });
  chalkText('MORE LIKELY', 610, 520 + 40, { size: 40, color: C.pink, t, t0: tL + .3, dur: .3 });
  if (t > tG - .1) chalkStamp('NOT GUARANTEED', 540, 985, p(t, tG - .1, .25), C.ink, { size: 52, rot: 4 });
  chalkText('BUT A BOOST', 540, 1085, { size: 60, color: C.pink, t, t0: tB - .1, dur: .4 });
}).fx('but heres the trap', { sfx: 'boom', shake: 14, gain: .9 }).fx('discovery mode', { sfx: 'chalk', gain: .8 }).fx('more likely', { sfx: 'riser', gain: .5 }).fx('not a guarantee', { sfx: 'chalk', gain: .8 }).fx('a boost', { sfx: 'sparkle', gain: .6 });

// 9 better picks + follow
S('want better picks', T(['WANT ', ['BETTER PICKS', C.green], '?']), (t, s) => {
  const tS = s.at('save the songs'), tP = s.at('a single play'), tF = s.at('follow devtraps');
  const a = 1 - fade(t, tF - .1, .25);
  alpha(a, () => {
    chalkStroke(heartP(540, 640, 9.5), D(t, tS - .1, .5), C.pink, 10);
    chalkText('SAVE IT', 540, 620, { size: 60, color: C.pink, t, t0: tS + .2, dur: .3 });
    icon('play', 260, 880, C.ink, t, tP);
    chalkText('x1', 360, 885, { size: 56, color: C.ink, t, t0: tP + .2, dur: .2 });
    chalkArrow(430, 880, 600, 880, D(t, tP + .4, .3), C.dim, { bend: 0, w: 6, head: 22 });
    chalkText('NO CHANGE', 800, 880, { size: 56, color: C.red, t, t0: s.at('wont change'), dur: .35 });
  });
  if (t > tF - .1) {
    scaled(540, 760, pop(t, tF - .1, .4), () => {
      chalkText('FOLLOW', 540, 700, { size: 120, color: C.yellow, t, t0: tF - .1, dur: .35 });
      chalkText('@im.devtraps', 540, 840, { size: 80, color: C.ink, t, t0: tF + .25, dur: .4 });
      scribbleUnder(300, 780, 895, C.yellow, D(t, tF + .6, .3), 3);
    });
  }
}).fx('save the songs', { sfx: 'scribble', gain: .6 }).fx('a single play', { sfx: 'chalk' }).fx('wont change', { sfx: 'buzz', gain: .4 }).fx('follow devtraps', { sfx: 'boom', shake: 8, gain: .6 });

EP.punches = ['half a trillion', 'most important', 'collaborative filtering', 'two billion', 'thirty fresh', 'but heres the trap', 'follow devtraps'].map(ph => at(ph, INTRO_END - .5));
