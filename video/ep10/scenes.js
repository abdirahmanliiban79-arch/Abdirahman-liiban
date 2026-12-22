// EP10 (news): Claude Opus 5.6 and Sonnet 5.6 are out, and how they compare with GPT 6.3 Astra. Style: sketch (same board as EP9).
// Sources: Anthropic, "Introducing Claude Opus 5.6 and Claude Sonnet 5.6" (21 Dec 2026) and the Claude Opus product page
// (features, jigsaw and 540-page tests, Terminal-Bench 4.1 scores, prices, Free plan default, thinking always on, Claude 3D Builds);
// OpenAI, "Introducing GPT-6.3 Astra" (Terminal-Bench 4.1 67.3%, $8 in / $40 out per 1M tokens, persistent mode, audio and video),
// released 11 Dec 2026 per MarkTechPost (12 Dec 2026). Each company's scores are its own.
useStyle('sketch');

const OP = C.orange, SO = C.blue, AS = C.cyan;
function lbl(s, x, y, col, t, t0, size = 40) { chalkText(s, x, y, { size, font: 'Hand', color: col || C.dim, t, t0, dur: .3 }); }
function dot(x, y, r, col, a = 1) { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a); X.fillStyle = col; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill(); X.restore(); }
function arcP(cx, cy, r, a0, a1, seed = 1, ry) { const out = [], n = 28; ry = ry || r; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, j = 1 + (rnd(seed * 7 + i) - .5) * .03; out.push([cx + Math.cos(a) * r * j, cy + Math.sin(a) * ry * j]); } return out; }
function fillRect(x, y, w, h, col, a) { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a) * .35; X.fillStyle = col; X.fillRect(x, y, w, h); X.restore(); }
const dec = (v) => (v / 10).toFixed(1);
// a sketchy 3D cube
function cubeP(x, y, s, seed = 1) {
  const d = s * .45;
  return [rectP(x - s / 2, y - s / 2 + d / 2, s, s, seed), poly([[x - s / 2, y - s / 2 + d / 2], [x - s / 2 + d, y - s / 2 - d / 2], [x + s / 2 + d, y - s / 2 - d / 2], [x + s / 2, y - s / 2 + d / 2]], seed + 1),
    poly([[x + s / 2 + d, y - s / 2 - d / 2], [x + s / 2 + d, y + s / 2 - d / 2], [x + s / 2, y + s / 2 + d / 2]], seed + 2)];
}
// a price tag with a hole
function tagP(x, y, w, h, seed = 1) { return [poly([[x, y + h / 2], [x + h / 2, y], [x + w, y], [x + w, y + h], [x + h / 2, y + h]], seed, true), circ(x + h / 2, y + h / 2, 9, seed + 3)]; }
// a jigsaw piece outline (square with a knob on the right and a hole on top)
function pieceP(x, y, s, seed = 1) {
  const P = [[x, y]]; P.push(...arcP(x + s / 2, y, s * .16, Math.PI, 0, seed, s * .16).map(([a, b]) => [a, y + (y - b)]));
  P.push([x + s, y], [x + s, y + s * .34], ...arcP(x + s + s * .14, y + s / 2, s * .16, -Math.PI * .7, Math.PI * .7, seed + 1), [x + s, y + s * .66], [x + s, y + s], [x, y + s], [x, y]);
  return [P];
}
// a browser window
function browserP(x, y, w, h, seed = 1) { return [rectP(x, y, w, h, seed), hl(x, y + 34, x + w, y + 34, seed + 1), circ(x + 22, y + 17, 7, seed + 2), circ(x + 44, y + 17, 7, seed + 3), rectP(x + 20, y + 54, w * .5, 18, seed + 4), rectP(x + 20, y + 86, w - 40, h - 106, seed + 5)]; }
function playP(x, y, r, seed = 1) { return [circ(x, y, r, seed), poly([[x - r * .3, y - r * .42], [x + r * .48, y], [x - r * .3, y + r * .42]], seed + 1, true)]; }
function pagesP(x, y, w, h, n, seed = 1) { const P = []; for (let i = n - 1; i >= 0; i--) P.push(rectP(x + i * 14, y - i * 14, w, h, seed + i)); for (let k = 0; k < 5; k++) P.push(hl(x + 24, y + 40 + k * 34, x + w - 30 - (k % 2) * 40, y + 40 + k * 34, seed + 20 + k)); return P; }
function crownP(x, y, s, seed = 1) { return [poly([[x - 50 * s, y + 30 * s], [x - 55 * s, y - 25 * s], [x - 25 * s, y + 2 * s], [x, y - 40 * s], [x + 25 * s, y + 2 * s], [x + 55 * s, y - 25 * s], [x + 50 * s, y + 30 * s]], seed, true)]; }
// a growing bar for the bar chart
function bar(x, base, w, hMax, v, vMax, col, t, t0, dur = .9) {
  const k = eOut(p(t, t0, dur)), h = hMax * v / vMax * k; if (k <= 0) return;
  fillRect(x, base - h, w, h, col, 1);
  chalkStroke(rectP(x, base - h, w, h, Math.round(v)), 1, col, 6);
}

episode({
  num: 10, style: 'sketch',
  bodyStart: 'meet opus 5.6',
  cover: T(['OPUS 5.6 ', ['VS', C.red]], [['GPT 6.3 ASTRA', AS]]),
  intro: { ask: 'just beat', nobody: 'big coding test', find: 'at half the' },
  introArt: (t) => {
    // the VS board, already being drawn on the first frame
    chalkBox(110, 470, 360, 230, OP, t, -.5, .55, 11);
    chalkText('OPUS 5.6', 290, 585, { size: 64, color: OP, t, t0: -.3, dur: .4 });
    chalkBox(610, 470, 360, 230, AS, t, -.1, .45, 12);
    chalkText('GPT 6.3', 790, 555, { size: 58, color: AS, t, t0: .1, dur: .25 });
    chalkText('ASTRA', 790, 625, { size: 58, color: AS, t, t0: .25, dur: .25 });
    chalkStroke(circ(540, 585, 58, 13), D(t, -.15, .35), C.red, 7);
    chalkText('VS', 540, 588, { size: 56, color: C.red, t, t0: .05, dur: .2 });
  },
  verdict: 'dev tip thinking',
  steps: [],
  keys: ['anthropics', 'beat', 'gpt', 'astra', 'half', 'price', 'opus', 'sonnet', 'deeply', 'vision', 'space', '3d', 'videos', 'code', 'proof', 'jigsaw', 'five', 'zero', '94', 'percent', '540', '65', 'default', 'free',
    'builds', 'print', 'fight', '73', '679', '673', 'own', 'double', 'quarter', 'hours', 'audio', 'video', 'thinking', 'always', 'errors', 'real', 'projects', 'devtraps', 'trick'],
  drops: [[at('now the fight') - .1, at('now the fight') + .6]],
});

// this episode draws its own hook on top of the board
THEMES.sketch.everyDay = ' ';
THEMES.sketch.intro = function (t, I, ph) {
  EP.introArt(t);
  // scores count up under each box
  chalkCount(730, 290, 790, { size: 110, color: OP, fmt: dec }, t, ph.ask, 1.0);
  chalkCount(673, 790, 790, { size: 110, color: AS, fmt: dec }, t, ph.ask + .15, 1.0);
  if (t > ph.ask + .9) chalkDraw(crownP(290, 410, 1, 21), t, ph.ask + .9, .35, C.yellow, 7);
  if (t > ph.nobody - .1) {
    lbl('BIG CODING TEST', 540, 880, C.dim, t, ph.nobody, 44);
    scribbleUnder(330, 750, 912, C.dim, D(t, ph.nobody + .3, .3), 4);
  }
  if (t > ph.find - .1) {
    chalkDraw(tagP(160, 940, 250, 110, 31), t, ph.find - .1, .3, OP, 6);
    chalkText('$4', 310, 995, { size: 78, color: OP, t, t0: ph.find + .05, dur: .2 });
    chalkDraw(tagP(660, 940, 250, 110, 32), t, ph.find, .3, AS, 6);
    chalkText('$8', 810, 995, { size: 78, color: AS, t, t0: ph.find + .15, dur: .2 });
    chalkStamp('HALF PRICE', 540, 1135, p(t, ph.find + .45, .25), C.yellow, { size: 80, rot: -5 });
  }
};
THEMES.sketch.introFx = function (ph) {
  fx(.02, { sfx: 'scribble', gain: .7 }); fx(.35, { sfx: 'pop', gain: .6 });
  fx(ph.ask, { sfx: 'riser', gain: .6 }); fx(ph.ask + .9, { sfx: 'ding', gain: .6 });
  fx(ph.nobody, { sfx: 'scribble', gain: .5 });
  fx(ph.find, { sfx: 'pop', gain: .7 }); fx(ph.find + .15, { sfx: 'pop', gain: .6 }); fx(ph.find + .45, { sfx: 'boom', shake: 12, gain: .8 });
};

// 1 meet the models
S('meet opus 5.6', T(['MEET THE ', ['NEW', C.yellow]], ['CLAUDE MODELS']), (t, s) => {
  const t0 = s.t0 + .05, tS = s.at('sonnet 5.6'), tD = s.at('out december');
  chalkBox(120, 470, 380, 300, OP, t, t0, .45, 41);
  chalkText('OPUS', 310, 580, { size: 84, color: OP, t, t0: t0 + .25, dur: .3 });
  chalkText('5.6', 310, 680, { size: 84, color: OP, t, t0: t0 + .45, dur: .25 });
  lbl('the big one', 310, 820, C.dim, t, t0 + .6, 40);
  chalkBox(580, 470, 380, 300, SO, t, tS - .1, .45, 42);
  chalkText('SONNET', 770, 580, { size: 76, color: SO, t, t0: tS + .1, dur: .3 });
  chalkText('5.6', 770, 680, { size: 84, color: SO, t, t0: tS + .3, dur: .25 });
  lbl('the everyday one', 770, 820, C.dim, t, tS + .5, 40);
  chalkStamp('OUT DEC 21, 2026', 540, 980, p(t, tD, .25), C.green, { size: 64, rot: -3 });
}).fx('meet opus 5.6', { sfx: 'boom', shake: 8, gain: .6 }).fx('sonnet 5.6', { sfx: 'pop' }).fx('out december', { sfx: 'pop', gain: .7 });

// 2 what Opus is better at
S('opus reads sources', T([['OPUS 5.6', OP]], ['GOT SHARPER']), (t, s) => {
  const t0 = s.t0 + .05, tC = s.at('checks its own'), tV = s.at('vision and space'), tW = s.at('web pages'), tCh = s.at('dense charts'), t3 = s.at('3d models'), tVi = s.at('even videos'), tCo = s.at('writing code');
  const top = 1 - fade(t, tV - .2, .3);
  alpha(top, () => {
    chalkDraw(pagesP(170, 520, 240, 300, 2, 51), t, t0, .45, C.ink, 5);
    chalkStroke(circ(420, 700, 60, 52), D(t, t0 + .35, .3), OP, 8);
    chalkStroke(hl(462, 744, 530, 812, 53), D(t, t0 + .6, .2), OP, 10);
    lbl('READS DEEPER', 330, 920, OP, t, t0 + .5, 46);
    chalkCheck(760, 660, 3, C.green, D(t, tC, .35));
    lbl('CHECKS ITS', 760, 840, C.green, t, tC + .2, 46);
    lbl('OWN WORK', 760, 895, C.green, t, tC + .35, 46);
  });
  if (t > tV - .2) {
    // an eye at the top, four things it got better at below
    chalkStroke(arcP(540, 520, 120, Math.PI + .3, Math.PI * 2 - .3, 61, 50), D(t, tV - .1, .3), C.ink, 7);
    chalkStroke(arcP(540, 520, 120, .3, Math.PI - .3, 62, 50), D(t, tV, .3), C.ink, 7);
    chalkStroke(circ(540, 520, 30, 63), D(t, tV + .15, .2), OP, 7);
    lbl('VISION + SPACE', 540, 610, OP, t, tV + .3, 44);
    chalkDraw(browserP(110, 660, 280, 180, 64), t, tW, .35, C.ink, 5);
    lbl('WEB PAGES', 250, 870, C.ink, t, tW + .15, 36);
    [.5, .8, .35, .95, .65].forEach((h, i) => bar(700 + i * 50, 840, 36, 170, h * 10, 10, [C.pink, SO, C.green, OP, C.purple][i], t, tCh + i * .06, .4));
    chalkStroke(hl(685, 842, 960, 842, 65), D(t, tCh, .25), C.ink, 5);
    lbl('DENSE CHARTS', 830, 870, C.ink, t, tCh + .15, 36);
    chalkDraw(cubeP(230, 975, 110, 66), t, t3, .4, SO, 6);
    lbl('3D MODELS', 250, 1075, C.ink, t, t3 + .15, 36);
    chalkDraw(playP(830, 975, 62, 67), t, tVi, .35, C.red, 7);
    lbl('VIDEOS', 830, 1075, C.ink, t, tVi + .15, 36);
    if (t > tCo - .1) chalkStamp('</> BY WRITING CODE', 540, 1160, p(t, tCo, .25), C.yellow, { size: 46, rot: -3 });
  }
}).fx('opus reads sources', { sfx: 'scribble', gain: .5 }).fx('checks its own', { sfx: 'ding', gain: .6 }).fx('vision and space', { sfx: 'sparkle', gain: .6 })
  .fx('web pages', { sfx: 'pop' }).fx('dense charts', { sfx: 'pop' }).fx('3d models', { sfx: 'pop' }).fx('even videos', { sfx: 'pop' }).fx('writing code', { sfx: 'type', gain: .6 });

// 3 the jigsaw proof
S('proof it solved', T(['THE ', ['PROOF', C.green]]), (t, s) => {
  const t0 = s.t0 + .05, tJ = s.at('jigsaw puzzle'), tC = s.at('controlling a computer'), tF = s.at('five runs out'), tL = s.at('the last opus'), tZ = s.at('zero', tL);
  // four pieces fly together into a square
  const fit = eInOut(p(t, tC, .8));
  [[0, 0, -120, -60], [1, 0, 140, -80], [0, 1, -150, 90], [1, 1, 120, 110]].forEach(([i, j, ox, oy], k) => {
    const x = 380 + i * 160 + ox * (1 - fit), y = 470 + j * 160 + oy * (1 - fit);
    chalkDraw(pieceP(x, y, 150, 71 + k * 5), t, tJ - .1 + k * .1, .35, [OP, SO, C.green, C.pink][k], 6);
  });
  if (t > tC - .1) { lbl('it moved the mouse itself', 540, 880, C.dim, t, tC + .2, 38); }
  // five runs: five checks for Opus 5.6, five Xs for the last Opus
  lbl('OPUS 5.6', 200, 980, OP, t, tF - .1, 40);
  for (let i = 0; i < 5; i++) chalkCheck(360 + i * 100, 975, 1.3, C.green, D(t, tF + .1 + i * .1, .2));
  chalkText('5/5', 920, 980, { size: 56, color: C.green, t, t0: tF + .7, dur: .2 });
  lbl('LAST OPUS', 200, 1100, C.dim, t, tL, 40);
  for (let i = 0; i < 5; i++) chalkX(360 + i * 100, 1100, .7, C.red, D(t, tL + .2 + i * .08, .2));
  if (t > tZ - .1) chalkStamp('ZERO', 910, 1100, p(t, tZ, .25), C.red, { size: 54, rot: 6 });
}).fx('proof it solved', { sfx: 'scribble', gain: .5 }).fx('jigsaw puzzle', { sfx: 'pop', gain: .6 }).fx('controlling a computer', { sfx: 'tap', gain: .7 })
  .fx('five runs out', { sfx: 'ding', gain: .6 }).fx('the last opus', { sfx: 'buzz', gain: .4 }).fx('zero', { sfx: 'thud', shake: 8, gain: .7 });

// 4 Sonnet: 540 pages of planted mistakes
S('sonnet the everyday', T([['SONNET 5.6', SO]], ['CATCHES MISTAKES']), (t, s) => {
  const t0 = s.t0 + .05, tN = s.at('94 percent'), tP = s.at('540 pages'), tO = s.at('the old sonnet'), tF = s.at('default on the free');
  const top = 1 - fade(t, tF - .2, .3);
  alpha(top, () => {
    chalkDraw(pagesP(120, 560, 230, 300, 4, 81), t, t0, .5, C.ink, 5);
    for (let i = 0; i < 6; i++) chalkX(170 + rnd(i * 3) * 150, 620 + rnd(i * 7) * 200, .35, C.red, D(t, t0 + .4 + i * .06, .15));
    chalkText('540 PAGES', 245, 950, { size: 54, color: C.ink, t, t0: tP, dur: .3 });
    // two bars: 94 vs 65
    chalkStroke(hl(470, 900, 990, 900, 82), D(t, tN - .2, .3), C.ink, 5);
    bar(510, 900, 140, 380, 94, 100, SO, t, tN - .1, .9);
    chalkCount(94, 580, 470, { size: 80, color: SO, fmt: v => v + '%' }, t, tN - .1, .9);
    lbl('SONNET 5.6', 580, 945, SO, t, tN, 32);
    bar(800, 900, 140, 380, 65, 100, C.grey, t, tO + .1, .8);
    chalkCount(65, 870, 580, { size: 80, color: C.dim, fmt: v => v + '%' }, t, tO + .1, .8);
    lbl('OLD SONNET', 870, 945, C.dim, t, tO + .2, 32);
  });
  if (t > tF - .2) {
    chalkBox(260, 520, 560, 380, C.ink, t, tF - .2, .4, 83);
    chalkStroke(hl(260, 580, 820, 580, 84), D(t, tF, .25), C.ink, 5);
    lbl('claude.ai', 540, 552, C.dim, t, tF + .1, 30);
    chalkText('SONNET 5.6', 540, 700, { size: 74, color: SO, t, t0: tF + .2, dur: .3 });
    chalkStamp('FREE PLAN DEFAULT', 540, 1000, p(t, tF + .4, .25), C.green, { size: 60, rot: -3 });
  }
}).fx('sonnet the everyday', { sfx: 'scribble', gain: .5 }).fx('94 percent', { sfx: 'riser', gain: .6 }).fx('540 pages', { sfx: 'pop' }).fx('the old sonnet', { sfx: 'pop', gain: .6 })
  .fx('default on the free', { sfx: 'boom', shake: 8, gain: .6 });

// 5 Claude 3D Builds
S('new feature claude', T(['CLAUDE ', ['3D BUILDS', C.purple]]), (t, s) => {
  const t0 = s.t0 + .05, tD = s.at('describe a thing'), tB = s.at('builds a 3d'), tE = s.at('export and 3d');
  chalkStamp('NEW', 880, 450, p(t, t0 + .1, .25), C.pink, { size: 50, rot: 8 });
  // a speech bubble with scribbled words
  const bub = [...arcP(300, 580, 200, 0, Math.PI * 2, 91, 100)];
  chalkStroke(bub, D(t, tD - .1, .35), C.ink, 6);
  chalkStroke([[220, 670], [180, 740], [280, 678]], D(t, tD + .2, .2), C.ink, 6);
  for (let i = 0; i < 3; i++) chalkStroke(hl(190, 550 + i * 32, 410 - i * 40, 550 + i * 32, 92 + i), D(t, tD + .1 + i * .1, .2), C.dim, 6);
  chalkArrow(520, 600, 650, 700, D(t, tB - .1, .3), C.ink, { bend: -.2 });
  // the cube builds edge by edge, then gets shaded
  chalkDraw(cubeP(790, 760, 200, 93), t, tB, .9, C.purple, 7);
  fillRect(690, 705, 200, 200, C.purple, fade(t, tB + .9, .3) * .6);
  lbl('3D MODEL', 830, 940, C.purple, t, tB + .6, 42);
  // export to a 3D printer
  chalkArrow(700, 930, 580, 1010, D(t, tE - .1, .3), C.ink, { bend: .2 });
  chalkDraw([rectP(160, 980, 380, 190, 94), hl(160, 1040, 540, 1040, 95), rectP(310, 1080, 80, 55, 96), hl(350, 1040, 350, 1080, 97)], t, tE, .45, C.ink, 6);
  chalkStamp('EXPORT + 3D PRINT', 810, 1110, p(t, tE + .4, .25), C.yellow, { size: 52, rot: -3 });
}).fx('new feature claude', { sfx: 'boom', shake: 8, gain: .6 }).fx('describe a thing', { sfx: 'scribble', gain: .5 }).fx('builds a 3d', { sfx: 'sparkle', gain: .6 }).fx('export and 3d', { sfx: 'pop' });

// 6 the fight: Terminal-Bench 4.1
S('now the fight', T(['THE ', ['FIGHT', C.red]]), (t, s) => {
  const t0 = s.t0 + .05, tB = s.at('terminal-bench 4.1'), tO = s.at('scores 73'), tS = s.at('sonnet 5.6', tO), tA = s.at('gpt 6.3 astra', tO), tR = s.at('each company reported');
  chalkText('TERMINAL-BENCH 4.1', 540, 450, { size: 58, color: C.ink, t, t0: tB, dur: .4 });
  lbl('a coding test in the terminal', 540, 505, C.dim, t, tB + .4, 34);
  const base = 1020, hM = 340, vM = 73;
  chalkStroke(hl(110, base, 970, base, 101), D(t, t0, .3), C.ink, 6);
  [[160, 730, OP, 'OPUS 5.6', tO], [430, 679, SO, 'SONNET 5.6', tS], [700, 673, AS, 'GPT 6.3 ASTRA', tA]].forEach(([x, v, col, name, ti]) => {
    bar(x, base, 220, hM, v, 730 / (vM / 73), col, t, ti - .05, .8);
    chalkCount(v, x + 110, base - hM * v / 730 - 55, { size: 72, color: col, fmt: dec }, t, ti - .05, .8);
    lbl(name, x + 110, base + 45, col, t, ti, 34);
  });
  if (t > tO + 1) chalkDraw(crownP(270, base - hM - 125, .7, 102), t, tO + .9, .3, C.yellow, 6);
  chalkStamp("EACH COMPANY'S OWN SCORE", 540, 1155, p(t, tR, .25), C.yellow, { size: 46, rot: -2 });
}).fx('now the fight', { sfx: 'boom', shake: 12, gain: .8 }).fx('terminal-bench 4.1', { sfx: 'scribble', gain: .5 }).fx('scores 73', { sfx: 'riser', gain: .6 })
  .fx('sonnet 5.6', { sfx: 'pop' }).fx('gpt 6.3 astra', { sfx: 'pop' }).fx('each company reported', { sfx: 'pop', gain: .6 });

// 7 the price
S('price per million', T(['THE ', ['PRICE', C.green]], [['PER 1M TOKENS', C.dim]]), (t, s) => {
  const t0 = s.t0 + .05, tO = s.at('opus 4 dollars'), tA = s.at('astra 8 and'), tD = s.at('double'), tS = s.at('even sonnet edges'), tQ = s.at('quarter of the');
  const row = (y, col, name, a, b, ti, seed) => {
    chalkDraw(tagP(120, y - 70, 760, 140, seed), t, ti - .1, .35, col, 6);
    chalkText(name, 372, y, { size: 50, color: col, t, t0: ti, dur: .3 });
    chalkText(a, 610, y - 4, { size: 64, color: C.ink, t, t0: ti + .2, dur: .2 });
    lbl('in', 610, y + 44, C.dim, t, ti + .3, 28);
    chalkText(b, 790, y - 4, { size: 64, color: C.ink, t, t0: ti + .35, dur: .2 });
    lbl('out', 790, y + 44, C.dim, t, ti + .45, 28);
  };
  row(550, OP, 'OPUS 5.6', '$4', '$20', tO, 111);
  row(750, AS, 'ASTRA', '$8', '$40', tA, 112);
  chalkStamp('2x', 925, 750, p(t, tD, .25), C.red, { size: 70, rot: 8 });
  row(950, SO, 'SONNET 5.6', '$2', '$10', tS, 113);
  chalkStamp('1/4 OF ASTRA', 540, 1130, p(t, tQ, .25), C.green, { size: 54, rot: -3 });
}).fx('price per million', { sfx: 'cash', gain: .6 }).fx('opus 4 dollars', { sfx: 'pop' }).fx('astra 8 and', { sfx: 'pop' }).fx('double', { sfx: 'thud', shake: 8, gain: .7 })
  .fx('even sonnet edges', { sfx: 'pop' }).fx('quarter of the', { sfx: 'ding', gain: .6 });

// 8 where Astra wins
S("astra's edge", T(["ASTRA'S ", ['EDGE', AS]]), (t, s) => {
  const t0 = s.t0 + .05, tH = s.at('work for hours'), tP = s.at('persistent mode'), tAu = s.at('audio and video');
  // a clock with a sweeping hand
  chalkStroke(circ(290, 700, 150, 121), D(t, tH - .15, .4), AS, 8);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; chalkStroke(hl(290 + Math.cos(a) * 125, 700 + Math.sin(a) * 125, 290 + Math.cos(a) * 140, 700 + Math.sin(a) * 140, 122 + i), D(t, tH + i * .02, .1), C.ink, 5); }
  if (t > tH) { const a = -Math.PI / 2 + (t - tH) * 3.2; chalkStroke(hl(290, 700, 290 + Math.cos(a) * 105, 700 + Math.sin(a) * 105, 140), 1, C.red, 7); chalkStroke(hl(290, 700, 290 + Math.cos(a / 12) * 70, 700 + Math.sin(a / 12) * 70, 141), 1, C.ink, 8); }
  chalkText('WORKS FOR', 290, 920, { size: 50, color: AS, t, t0: tH + .2, dur: .3 });
  chalkText('HOURS', 290, 985, { size: 66, color: AS, t, t0: tH + .4, dur: .3 });
  lbl('persistent mode', 290, 1050, C.dim, t, tP, 36);
  // a sound wave and a film strip
  const wv = []; for (let i = 0; i <= 40; i++) { const x = 620 + i * 9, amp = Math.sin(i * .9) * (40 + 30 * Math.sin(i * .3)) * (.6 + .4 * Math.sin(t * 6 + i)); wv.push([x, 600 + amp]); }
  chalkStroke(wv, D(t, tAu, .35), C.pink, 6);
  lbl('AUDIO', 800, 700, C.pink, t, tAu + .1, 40);
  chalkDraw([rectP(640, 780, 320, 170, 151), ...[0, 1, 2, 3, 4, 5].map(i => rectP(655 + i * 52, 792, 26, 18, 152 + i)), ...[0, 1, 2, 3, 4, 5].map(i => rectP(655 + i * 52, 918, 26, 18, 160 + i))], t, tAu + .25, .45, C.ink, 5);
  chalkDraw(playP(800, 865, 34, 170), t, tAu + .55, .25, C.red, 6);
  lbl('VIDEO', 800, 1000, C.ink, t, tAu + .45, 40);
}).fx("astra's edge", { sfx: 'whoosh', gain: .5 }).fx('work for hours', { sfx: 'tick', gain: .7 }).fx('persistent mode', { sfx: 'pop', gain: .6 }).fx('audio and video', { sfx: 'sparkle', gain: .6 });

// 9 dev tip: thinking is always on
S('dev tip thinking', T([['DEV TIP', C.yellow]], ['THINKING IS ', ['ALWAYS ON', C.green]]), (t, s) => {
  const t0 = s.t0 + .05, tA = s.at('always on'), tO = s.at('turns it off'), tE = s.at('request errors');
  // a toggle switch stuck on
  const sx = 540, sy = 600;
  chalkStroke(arcP(sx - 70, sy, 80, Math.PI / 2, Math.PI * 1.5, 181), D(t, t0, .25), C.ink, 7);
  chalkStroke(hl(sx - 70, sy - 80, sx + 70, sy - 80, 182), D(t, t0 + .15, .15), C.ink, 7);
  chalkStroke(arcP(sx + 70, sy, 80, -Math.PI / 2, Math.PI / 2, 183), D(t, t0 + .25, .25), C.ink, 7);
  chalkStroke(hl(sx + 70, sy + 80, sx - 70, sy + 80, 184), D(t, t0 + .4, .15), C.ink, 7);
  if (t > tA - .2) { fillRect(sx - 150, sy - 80, 300, 160, C.green, fade(t, tA, .25)); dot(sx + 70, sy, 58, C.green, fade(t, tA, .25)); }
  lbl('THINKING: ON', sx, 730, C.green, t, tA + .1, 46);
  // a code line that turns it off, crossed out, and an error
  chalkBox(140, 820, 800, 120, C.ink, t, tO - .15, .35, 185);
  chalkText('thinking: "off"', 540, 880, { size: 54, font: 'Mono', color: C.ink, t, t0: tO, dur: .45 });
  chalkX(860, 880, 1.1, C.red, D(t, tO + .5, .25));
  if (t > tE - .1) chalkStamp('ERROR', 540, 1060, p(t, tE, .25), C.red, { size: 80, rot: -4 });
}).fx('dev tip thinking', { sfx: 'boom', shake: 8, gain: .6 }).fx('always on', { sfx: 'tap', gain: .8 }).fx('turns it off', { sfx: 'type', gain: .6 }).fx('request errors', { sfx: 'buzz', shake: 10, gain: .6 });

// 10 next: projects + follow
S('and next', T(['NEXT: ', ['WE BUILD', C.yellow]]), (t, s) => {
  const t0 = s.t0 + .05, tB = s.at('building real projects'), tFo = s.at('follow devtraps');
  const a = 1 - fade(t, tFo - .1, .25);
  alpha(a, () => {
    // three project cards being drawn on the board
    [[130, OP, 'OPUS'], [410, SO, 'SONNET'], [690, C.purple, '3D']].forEach(([x, col, name], i) => {
      chalkBox(x, 520, 260, 330, col, t, tB - .2 + i * .15, .4, 191 + i);
      chalkStroke(hl(x + 30, 600, x + 230, 600, 195 + i), D(t, tB + i * .15, .2), col, 5);
      for (let k = 0; k < 3; k++) chalkStroke(hl(x + 30, 660 + k * 50, x + 230 - k * 40, 660 + k * 50, 198 + i * 3 + k), D(t, tB + .1 + i * .15 + k * .05, .15), C.grey, 5);
      lbl(name, x + 130, 560, col, t, tB + i * .15, 36);
    });
    chalkStamp('REAL PROJECTS', 540, 1000, p(t, tB + .6, .25), C.yellow, { size: 72, rot: -3 });
  });
  if (t > tFo - .1) {
    scaled(540, 760, pop(t, tFo - .1, .4), () => {
      chalkText('FOLLOW', 540, 700, { size: 120, color: C.yellow, t, t0: tFo - .1, dur: .35 });
      chalkText('@im.devtraps', 540, 840, { size: 80, color: C.ink, t, t0: tFo + .25, dur: .4 });
      scribbleUnder(300, 780, 895, C.yellow, D(t, tFo + .6, .3), 3);
    });
  }
}).fx('and next', { sfx: 'riser', gain: .6 }).fx('building real projects', { sfx: 'scribble', gain: .6 }).fx('follow devtraps', { sfx: 'boom', shake: 8, gain: .6 });

EP.punches = ['meet opus 5.6', 'vision and space', 'zero', '94 percent', 'builds a 3d', 'now the fight', 'double', 'request errors', 'follow devtraps'].map(ph => at(ph, INTRO_END - .5));
