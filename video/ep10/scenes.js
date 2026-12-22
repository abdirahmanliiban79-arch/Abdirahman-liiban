// EP10 (news): Claude Opus 5.6 and Sonnet 5.6 are out, and how they compare with GPT 6.3 Astra. Style: sketch (same board as EP9).
// Sources: Anthropic, "Introducing Claude Opus 5.6 and Claude Sonnet 5.6" (21 Dec 2026) and the Claude Opus product page
// (features, Terminal-Bench 4.1 scores, prices, Free plan default, thinking always on, Claude 3D Builds);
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
  bodyStart: 'anthropic released opus',
  cover: T(['2 NEW ', ['CLAUDE', OP], ' MODELS'], [['SONNET 5.6', SO], ' VS ', ['ASTRA', AS]]),
  intro: { ask: 'two new claude', nobody: 'even the cheap', find: 'edges out gpt' },
  introArt: (t) => {
    // two model cards, already being drawn on the first frame
    chalkBox(110, 450, 360, 200, OP, t, -.5, .55, 11);
    chalkText('OPUS 5.6', 290, 550, { size: 62, color: OP, t, t0: -.3, dur: .4 });
    chalkBox(610, 450, 360, 200, SO, t, -.15, .45, 12);
    chalkText('SONNET 5.6', 790, 550, { size: 52, color: SO, t, t0: .05, dur: .35 });
  },
  verdict: 'one thing for developers',
  steps: [],
  keys: ['anthropic', 'two', 'new', 'cheap', 'edges', 'gpt', 'astra', 'opus', 'sonnet', 'visual', 'websites', 'charts', '3d', 'videos', 'code', 'cheaper', 'default', 'free', 'builds', 'print',
    'openai', 'coding', '73', '679', '673', 'own', 'price', 'half', 'quarter', 'edge', 'hours', 'audio', 'video', 'thinking', 'always', 'fails', 'real', 'projects', 'devtraps', 'trick'],
  drops: [[at('so how does it') - .1, at('so how does it') + .6]],
});

// this episode draws its own hook on top of the board
THEMES.sketch.everyDay = ' ';
THEMES.sketch.intro = function (t, I, ph) {
  // the Opus card steps back once we talk about the cheap one
  const dimO = 1 - .75 * fade(t, ph.nobody, .3);
  alpha(dimO, () => { chalkBox(110, 450, 360, 200, OP, t, -9, .1, 11); chalkText('OPUS 5.6', 290, 550, { size: 62, color: OP }); });
  chalkBox(610, 450, 360, 200, SO, t, -9, .1, 12); chalkText('SONNET 5.6', 790, 550, { size: 52, color: SO });
  chalkStamp('2 NEW MODELS', 540, 395, p(t, ph.ask, .25), C.green, { size: 50, rot: -3 });
  if (t > ph.nobody - .1) {
    chalkStroke(arcP(790, 550, 230, 0, Math.PI * 2, 21, 135), D(t, ph.nobody, .4), C.red, 6);
    chalkDraw(tagP(700, 690, 190, 80, 22), t, ph.nobody + .2, .3, SO, 5);
    chalkText('$2', 810, 730, { size: 56, color: SO, t, t0: ph.nobody + .35, dur: .2 });
    lbl('THE CHEAP ONE', 380, 720, C.dim, t, ph.nobody + .3, 44);
  }
  if (t > ph.find - .1) {
    // Sonnet vs Astra, side by side
    const base = 1130, hM = 210;
    chalkStroke(hl(200, base, 880, base, 23), D(t, ph.find - .1, .25), C.ink, 5);
    bar(260, base, 200, hM, 679, 679, SO, t, ph.find, .8);
    chalkCount(679, 360, base - hM - 45, { size: 66, color: SO, fmt: dec }, t, ph.find, .8);
    bar(620, base, 200, hM, 673, 679, AS, t, ph.find + .3, .8);
    chalkCount(673, 720, base - hM * 673 / 679 - 45, { size: 66, color: AS, fmt: dec }, t, ph.find + .3, .8);
    lbl('SONNET 5.6', 360, base + 40, SO, t, ph.find + .1, 32);
    lbl('GPT 6.3 ASTRA', 720, base + 40, AS, t, ph.find + .4, 32);
    chalkStamp('CODING TEST', 470, 805, p(t, ph.find + 1.1, .25), C.yellow, { size: 52, rot: 4 });
  }
};
THEMES.sketch.introFx = function (ph) {
  fx(.02, { sfx: 'scribble', gain: .7 }); fx(.3, { sfx: 'scribble', gain: .5 });
  fx(ph.ask, { sfx: 'pop', gain: .7 });
  fx(ph.nobody, { sfx: 'scribble', gain: .6 }); fx(ph.nobody + .3, { sfx: 'cash', gain: .6 });
  fx(ph.find, { sfx: 'riser', gain: .6 }); fx(ph.find + 1.1, { sfx: 'boom', shake: 12, gain: .8 });
};

// 1 meet the models
S('anthropic released opus', T(['MEET THE ', ['NEW', C.yellow]], ['CLAUDE MODELS']), (t, s) => {
  const t0 = s.t0 + .05, tS = s.at('sonnet 5.6'), tD = s.at('on december');
  chalkBox(120, 470, 380, 300, OP, t, t0, .45, 41);
  chalkText('OPUS', 310, 580, { size: 84, color: OP, t, t0: t0 + .25, dur: .3 });
  chalkText('5.6', 310, 680, { size: 84, color: OP, t, t0: t0 + .45, dur: .25 });
  chalkBox(580, 470, 380, 300, SO, t, tS - .1, .45, 42);
  chalkText('SONNET', 770, 580, { size: 76, color: SO, t, t0: tS + .1, dur: .3 });
  chalkText('5.6', 770, 680, { size: 84, color: SO, t, t0: tS + .3, dur: .25 });
  chalkStamp('OUT DEC 21, 2026', 540, 900, p(t, tD, .25), C.green, { size: 64, rot: -3 });
}).fx('anthropic released opus', { sfx: 'boom', shake: 8, gain: .6 }).fx('sonnet 5.6', { sfx: 'pop' }).fx('on december', { sfx: 'pop', gain: .7 });

// 2 Opus got better at anything visual
S('opus got way better', T([['OPUS 5.6', OP]], ['SEES BETTER']), (t, s) => {
  const tV = s.at('anything visual'), tW = s.at('builds websites'), tCh = s.at('dense charts'), t3 = s.at('3d models'), tVi = s.at('makes videos'), tCo = s.at('writing the code');
  chalkStroke(arcP(540, 520, 120, Math.PI + .3, Math.PI * 2 - .3, 61, 50), D(t, s.t0, .3), C.ink, 7);
  chalkStroke(arcP(540, 520, 120, .3, Math.PI - .3, 62, 50), D(t, s.t0 + .1, .3), C.ink, 7);
  chalkStroke(circ(540, 520, 30, 63), D(t, s.t0 + .25, .2), OP, 7);
  lbl('ANYTHING VISUAL', 540, 610, OP, t, tV, 44);
  chalkDraw(browserP(110, 660, 280, 180, 64), t, tW, .35, C.ink, 5);
  lbl('WEBSITES', 250, 870, C.ink, t, tW + .15, 36);
  [.5, .8, .35, .95, .65].forEach((h, i) => bar(700 + i * 50, 840, 36, 170, h * 10, 10, [C.pink, SO, C.green, OP, C.purple][i], t, tCh + i * .06, .4));
  chalkStroke(hl(685, 842, 960, 842, 65), D(t, tCh, .25), C.ink, 5);
  lbl('DENSE CHARTS', 830, 870, C.ink, t, tCh + .15, 36);
  chalkDraw(cubeP(230, 975, 110, 66), t, t3, .4, SO, 6);
  lbl('3D MODELS', 250, 1075, C.ink, t, t3 + .15, 36);
  chalkDraw(playP(830, 975, 62, 67), t, tVi, .35, C.red, 7);
  lbl('VIDEOS', 830, 1075, C.ink, t, tVi + .15, 36);
  chalkStamp('</> BY WRITING CODE', 540, 1160, p(t, tCo, .25), C.yellow, { size: 46, rot: -3 });
}).fx('opus got way better', { sfx: 'sparkle', gain: .6 }).fx('builds websites', { sfx: 'pop' }).fx('dense charts', { sfx: 'pop' }).fx('3d models', { sfx: 'pop' }).fx('makes videos', { sfx: 'pop' }).fx('writing the code', { sfx: 'type', gain: .6 });

// 3 Sonnet, the everyday model, is the free default
S('sonnet is the cheaper', T([['SONNET 5.6', SO]], ['THE EVERYDAY ONE']), (t, s) => {
  const t0 = s.t0 + .05, tF = s.at('default if you');
  chalkBox(260, 500, 560, 380, C.ink, t, t0, .4, 83);
  chalkStroke(hl(260, 560, 820, 560, 84), D(t, t0 + .3, .25), C.ink, 5);
  lbl('claude.ai', 540, 532, C.dim, t, t0 + .4, 30);
  chalkText('SONNET 5.6', 540, 680, { size: 74, color: SO, t, t0: t0 + .5, dur: .3 });
  chalkStroke(hl(330, 780, 750, 780, 85), D(t, t0 + .8, .2), C.grey, 6);
  chalkStroke(hl(330, 820, 650, 820, 86), D(t, t0 + .9, .2), C.grey, 6);
  chalkStamp('FREE PLAN DEFAULT', 540, 1000, p(t, tF, .25), C.green, { size: 60, rot: -3 });
}).fx('sonnet is the cheaper', { sfx: 'scribble', gain: .5 }).fx('default if you', { sfx: 'boom', shake: 8, gain: .6 });

// 4 Claude 3D Builds
S('theres also a new', T(['CLAUDE ', ['3D BUILDS', C.purple]]), (t, s) => {
  const t0 = s.t0 + .05, tD = s.at('describe something'), tB = s.at('builds it in 3d'), tE = s.at('export it and');
  chalkStamp('NEW', 880, 450, p(t, t0 + .2, .25), C.pink, { size: 50, rot: 8 });
  chalkStroke(arcP(300, 580, 200, 0, Math.PI * 2, 91, 100), D(t, tD - .1, .35), C.ink, 6);
  chalkStroke([[220, 670], [180, 740], [280, 678]], D(t, tD + .2, .2), C.ink, 6);
  for (let i = 0; i < 3; i++) chalkStroke(hl(190, 550 + i * 32, 410 - i * 40, 550 + i * 32, 92 + i), D(t, tD + .1 + i * .1, .2), C.dim, 6);
  chalkArrow(520, 600, 650, 700, D(t, tB - .1, .3), C.ink, { bend: -.2 });
  chalkDraw(cubeP(790, 760, 200, 93), t, tB, .9, C.purple, 7);
  fillRect(690, 705, 200, 200, C.purple, fade(t, tB + .9, .3) * .6);
  lbl('3D MODEL', 830, 940, C.purple, t, tB + .6, 42);
  chalkArrow(700, 930, 580, 1010, D(t, tE - .1, .3), C.ink, { bend: .2 });
  chalkDraw([rectP(160, 980, 380, 190, 94), hl(160, 1040, 540, 1040, 95), rectP(310, 1080, 80, 55, 96), hl(350, 1040, 350, 1080, 97)], t, tE, .45, C.ink, 6);
  chalkStamp('EXPORT + 3D PRINT', 810, 1110, p(t, tE + .4, .25), C.yellow, { size: 52, rot: -3 });
}).fx('theres also a new', { sfx: 'boom', shake: 8, gain: .6 }).fx('describe something', { sfx: 'scribble', gain: .5 }).fx('builds it in 3d', { sfx: 'sparkle', gain: .6 }).fx('export it and', { sfx: 'pop' });

// 5 the fight: Terminal-Bench 4.1
S('so how does it', T(['VS ', ['OPENAI', AS]]), (t, s) => {
  const t0 = s.t0 + .05, tB = s.at('a test where'), tO = s.at('opus scored 73'), tS = s.at('sonnet 67.9', tO), tA = s.at('astra 67.3', tO), tR = s.at('each companys own');
  chalkText('TERMINAL-BENCH 4.1', 540, 450, { size: 58, color: C.ink, t, t0: tB, dur: .4 });
  lbl('real coding jobs, done on its own', 540, 505, C.dim, t, tB + .5, 34);
  const base = 1020, hM = 340;
  chalkStroke(hl(110, base, 970, base, 101), D(t, t0, .3), C.ink, 6);
  [[160, 730, OP, 'OPUS 5.6', tO], [430, 679, SO, 'SONNET 5.6', tS], [700, 673, AS, 'GPT 6.3 ASTRA', tA]].forEach(([x, v, col, name, ti]) => {
    bar(x, base, 220, hM, v, 730, col, t, ti - .05, .8);
    chalkCount(v, x + 110, base - hM * v / 730 - 55, { size: 72, color: col, fmt: dec }, t, ti - .05, .8);
    lbl(name, x + 110, base + 45, col, t, ti, 34);
  });
  if (t > tO + 1) chalkDraw(crownP(270, base - hM - 125, .7, 102), t, tO + .9, .3, C.yellow, 6);
  chalkStamp("EACH COMPANY'S OWN NUMBERS", 540, 1155, p(t, tR, .25), C.yellow, { size: 44, rot: -2 });
}).fx('so how does it', { sfx: 'boom', shake: 12, gain: .8 }).fx('a test where', { sfx: 'scribble', gain: .5 }).fx('opus scored 73', { sfx: 'riser', gain: .6 })
  .fx('sonnet 67.9', { sfx: 'pop' }).fx('astra 67.3', { sfx: 'pop' }).fx('each companys own', { sfx: 'pop', gain: .6 });

// 6 the price
S('the price is where', T(['THE ', ['PRICE', C.green]], [['PER 1M TOKENS', C.dim]]), (t, s) => {
  const t0 = s.t0 + .05, tO = s.at('opus costs half'), tS = s.at('and sonnet costs'), tQ = s.at('a quarter');
  const row = (y, col, name, a, b, ti, seed) => {
    chalkDraw(tagP(110, y - 70, 660, 140, seed), t, ti - .1, .35, col, 6);
    chalkText(name, 330, y, { size: 44, color: col, t, t0: ti, dur: .3 });
    chalkText(a, 545, y - 4, { size: 64, color: C.ink, t, t0: ti + .2, dur: .2 });
    lbl('in', 545, y + 44, C.dim, t, ti + .3, 28);
    chalkText(b, 695, y - 4, { size: 64, color: C.ink, t, t0: ti + .35, dur: .2 });
    lbl('out', 695, y + 44, C.dim, t, ti + .45, 28);
  };
  row(550, AS, 'ASTRA', '$8', '$40', t0 + .2, 112);
  row(750, OP, 'OPUS 5.6', '$4', '$20', tO, 111);
  chalkStamp('HALF', 880, 750, p(t, tO + .6, .25), C.red, { size: 56, rot: 8 });
  row(950, SO, 'SONNET 5.6', '$2', '$10', tS, 113);
  chalkStamp('1/4', 880, 950, p(t, tQ, .25), C.green, { size: 56, rot: -6 });
}).fx('the price is where', { sfx: 'cash', gain: .6 }).fx('opus costs half', { sfx: 'pop' }).fx('and sonnet costs', { sfx: 'pop' }).fx('a quarter', { sfx: 'thud', shake: 8, gain: .7 });

// 7 where Astra wins
S('astra does have', T(["ASTRA'S ", ['EDGE', AS]]), (t, s) => {
  const tH = s.at('one task for'), tAu = s.at('audio and video');
  chalkStroke(circ(290, 700, 150, 121), D(t, tH - .15, .4), AS, 8);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; chalkStroke(hl(290 + Math.cos(a) * 125, 700 + Math.sin(a) * 125, 290 + Math.cos(a) * 140, 700 + Math.sin(a) * 140, 122 + i), D(t, tH + i * .02, .1), C.ink, 5); }
  if (t > tH) { const a = -Math.PI / 2 + (t - tH) * 3.2; chalkStroke(hl(290, 700, 290 + Math.cos(a) * 105, 700 + Math.sin(a) * 105, 140), 1, C.red, 7); chalkStroke(hl(290, 700, 290 + Math.cos(a / 12) * 70, 700 + Math.sin(a / 12) * 70, 141), 1, C.ink, 8); }
  chalkText('ONE TASK', 290, 920, { size: 50, color: AS, t, t0: tH + .2, dur: .3 });
  chalkText('FOR HOURS', 290, 985, { size: 60, color: AS, t, t0: tH + .4, dur: .3 });
  const wv = []; for (let i = 0; i <= 40; i++) { const x = 620 + i * 9, amp = Math.sin(i * .9) * (40 + 30 * Math.sin(i * .3)) * (.6 + .4 * Math.sin(t * 6 + i)); wv.push([x, 600 + amp]); }
  chalkStroke(wv, D(t, tAu, .35), C.pink, 6);
  lbl('AUDIO', 800, 700, C.pink, t, tAu + .1, 40);
  chalkDraw([rectP(640, 780, 320, 170, 151), ...[0, 1, 2, 3, 4, 5].map(i => rectP(655 + i * 52, 792, 26, 18, 152 + i)), ...[0, 1, 2, 3, 4, 5].map(i => rectP(655 + i * 52, 918, 26, 18, 160 + i))], t, tAu + .25, .45, C.ink, 5);
  chalkDraw(playP(800, 865, 34, 170), t, tAu + .55, .25, C.red, 6);
  lbl('VIDEO', 800, 1000, C.ink, t, tAu + .45, 40);
}).fx('astra does have', { sfx: 'whoosh', gain: .5 }).fx('one task for', { sfx: 'tick', gain: .7 }).fx('audio and video', { sfx: 'sparkle', gain: .6 });

// 8 dev tip: thinking is always on
S('one thing for developers', T([['DEV TIP', C.yellow]], ['THINKING IS ', ['ALWAYS ON', C.green]]), (t, s) => {
  const t0 = s.t0 + .05, tA = s.at('always on now'), tO = s.at('switch it off'), tE = s.at('request fails');
  const sx = 540, sy = 600;
  chalkStroke(arcP(sx - 70, sy, 80, Math.PI / 2, Math.PI * 1.5, 181), D(t, t0, .25), C.ink, 7);
  chalkStroke(hl(sx - 70, sy - 80, sx + 70, sy - 80, 182), D(t, t0 + .15, .15), C.ink, 7);
  chalkStroke(arcP(sx + 70, sy, 80, -Math.PI / 2, Math.PI / 2, 183), D(t, t0 + .25, .25), C.ink, 7);
  chalkStroke(hl(sx + 70, sy + 80, sx - 70, sy + 80, 184), D(t, t0 + .4, .15), C.ink, 7);
  if (t > tA - .2) { fillRect(sx - 150, sy - 80, 300, 160, C.green, fade(t, tA, .25)); dot(sx + 70, sy, 58, C.green, fade(t, tA, .25)); }
  lbl('THINKING: ON', sx, 730, C.green, t, tA + .1, 46);
  chalkBox(140, 820, 800, 120, C.ink, t, tO - .15, .35, 185);
  chalkText('thinking: "off"', 540, 880, { size: 54, font: 'Mono', color: C.ink, t, t0: tO, dur: .45 });
  chalkX(860, 880, 1.1, C.red, D(t, tO + .5, .25));
  chalkStamp('ERROR', 540, 1060, p(t, tE, .25), C.red, { size: 80, rot: -4 });
}).fx('one thing for developers', { sfx: 'boom', shake: 8, gain: .6 }).fx('always on now', { sfx: 'tap', gain: .8 }).fx('switch it off', { sfx: 'type', gain: .6 }).fx('request fails', { sfx: 'buzz', shake: 10, gain: .6 });

// 9 next: projects + follow
S('were going to build', T(['NEXT: ', ['WE BUILD', C.yellow]]), (t, s) => {
  const t0 = s.t0 + .05, tB = s.at('real projects'), tFo = s.at('follow devtraps');
  const a = 1 - fade(t, tFo - .1, .25);
  alpha(a, () => {
    [[130, OP, 'OPUS'], [410, SO, 'SONNET'], [690, C.purple, '3D']].forEach(([x, col, name], i) => {
      chalkBox(x, 520, 260, 330, col, t, t0 + i * .15, .4, 191 + i);
      chalkStroke(hl(x + 30, 600, x + 230, 600, 195 + i), D(t, t0 + .2 + i * .15, .2), col, 5);
      for (let k = 0; k < 3; k++) chalkStroke(hl(x + 30, 660 + k * 50, x + 230 - k * 40, 660 + k * 50, 198 + i * 3 + k), D(t, t0 + .3 + i * .15 + k * .05, .15), C.grey, 5);
      lbl(name, x + 130, 560, col, t, t0 + .2 + i * .15, 36);
    });
    chalkStamp('REAL PROJECTS', 540, 1000, p(t, tB, .25), C.yellow, { size: 72, rot: -3 });
  });
  if (t > tFo - .1) {
    scaled(540, 760, pop(t, tFo - .1, .4), () => {
      chalkText('FOLLOW', 540, 700, { size: 120, color: C.yellow, t, t0: tFo - .1, dur: .35 });
      chalkText('@im.devtraps', 540, 840, { size: 80, color: C.ink, t, t0: tFo + .25, dur: .4 });
      scribbleUnder(300, 780, 895, C.yellow, D(t, tFo + .6, .3), 3);
    });
  }
}).fx('were going to build', { sfx: 'scribble', gain: .6 }).fx('real projects', { sfx: 'boom', shake: 6, gain: .5 }).fx('follow devtraps', { sfx: 'boom', shake: 8, gain: .6 });

EP.punches = ['anthropic released opus', 'anything visual', 'default if you', 'builds it in 3d', 'so how does it', 'a quarter', 'request fails', 'follow devtraps'].map(ph => at(ph, INTRO_END - .5));

// Editing for this cut: no cursor on the board, a slow push-in inside every scene so the frame never sits still,
// and a soft colour flash on the four biggest reveals.
THEMES.sketch.overlay = function () {};
const _enter = THEMES.sketch.enter;
THEMES.sketch.enter = function (t, sc, draw) {
  const i = SC.indexOf(sc), next = SC[i + 1], end = next ? next.t0 : LAST_WORD_END + .25;
  const k = clamp((t - sc.t0) / Math.max(1, end - sc.t0));
  scaled(540, 780, 1 + .05 * eInOut(k), () => _enter(t, sc, draw));
};
[['edges out gpt', 'rgba(68,101,233,.5)'], ['so how does it', 'rgba(224,49,49,.45)'], ['a quarter', 'rgba(9,146,104,.45)'], ['request fails', 'rgba(224,49,49,.45)']]
  .forEach(([ph, col]) => fx(at(ph, ph === 'edges out gpt' ? 0 : INTRO_END) + (ph === 'edges out gpt' ? 1.1 : 0), { flash: col }));
