// EP7: Anthropic's Rattle, a language where code has to prove it works. Style: editor.
// Sources: github.com/anthropics/rattle (README, rattle/README.md), news of 18-19 Dec 2026.
useStyle('editor');

// a small code window with lines that can light up
function codeWin(x, y, w, title, lines, o = {}) {
  const lh = o.lh || 50, h = 80 + lines.length * lh;
  edPanel(x, y, w, h, title, o.border || C.grey);
  lines.forEach((l, i) => {
    const yy = y + 90 + i * lh;
    if (l.hi) { X.fillStyle = l.hiCol || 'rgba(122,162,247,.14)'; X.fillRect(x + 4, yy - lh / 2, w - 8, lh); X.fillStyle = l.bar || C.blue; X.fillRect(x + 4, yy - lh / 2, 5, lh); }
    edCode(l.segs, x + 30, yy, o.size || 28, l.a ?? 1);
  });
  return h;
}
function chip(s, x, y, a, col, size = 30) {
  if (a <= 0) return;
  scaled(x, y, eBack(clamp(a)), () => {
    const w = measure(s, size, 'Mono') + 50;
    rr(x - w / 2, y - size, w, size * 2, 12); X.fillStyle = '#1f222c'; X.fill(); X.lineWidth = 3; X.strokeStyle = col; X.stroke();
    text(s, x, y + 2, { size, font: 'Mono', color: col });
  });
}
function card4(x, y, w, h, head, sub, col, k, art) {
  scaled(x + w / 2, y + h / 2, k, () => {
    rr(x, y, w, h, 14); X.fillStyle = C.panel; X.fill(); X.lineWidth = 3; X.strokeStyle = col; X.stroke();
    if (art) art(x, y, w, h);
    text(head, x + w / 2, y + h - 72, { size: 34, color: col });
    text(sub, x + w / 2, y + h - 30, { size: 22, font: 'Mono', color: C.dim });
  });
}

episode({
  num: 7, style: 'editor',
  bodyStart: 'its called rattle',
  cover: T(['CODE THAT HAS TO ', ['PROVE', C.green]], ['IT WORKS']),
  intro: {
    ask: 'but is it actually correct', nobody: 'almost nobody checks', find: 'anthropic just released',
    stamp: 'ALMOST NOBODY CHECKS',
    question: [['IS IT ACTUALLY', C.ink, 46], ['CORRECT?', C.red, 56]],
  },
  introArt: (t) => {
    // the AI writing lines, a counter climbing to 100, then RUN
    edPanel(170, 560, 740, 420, 'ai_output.rs', C.blue);
    const n = Math.min(100, Math.floor(t * 45));
    for (let i = 0; i < 6; i++) {
      const w = 160 + rnd(i + Math.floor(t * 45 / 6) * 7) * 380;
      X.fillStyle = [C.purple, C.blue, C.ink, C.green, C.dim, C.orange][i]; X.globalAlpha = .55; rr(210, 650 + i * 44, w, 18, 9); X.fill(); X.globalAlpha = 1;
    }
    text(`${n} lines`, 870, 610, { size: 26, font: 'Mono', color: C.dim, align: 'right' });
    const run = t % 6 > 2.6;
    rr(660, 910, 220, 52, 10); X.fillStyle = run ? C.green : '#2a2f3d'; X.fill();
    text(run ? '▶ RUNS ✓' : '▶ RUN', 770, 937, { size: 26, font: 'Mono', color: run ? '#13151b' : C.ink });
  },
  steps: [
    { label: 'RATTLE', note: 'Rust-like', color: C.orange, at: 'its called rattle' },
    { label: 'PROMISES', note: 'requires · ensures', color: C.blue, at: 'every function makes' },
    { label: 'PROOF', note: 'AnTT + AI', color: C.purple, at: 'a checker called' },
    { label: 'DOWN TO BYTES', note: 'machine code', color: C.cyan, at: 'and the compiler proves' },
    { label: 'THE CATCH', note: 'research preview', color: C.red, at: 'heres the trap' },
  ],
  verdict: 'ai writes the code',
  keys: ['rattle', 'proof', 'proven', 'promise', 'requires', 'ensures', 'antt', 'rust', 'github', 'apache', 'machine', 'verified', 'doom', 'linux', 'wrong', 'preview', 'production', 'correct'],
  drops: [],
});

// 1 meet rattle
S('its called rattle', T(['MEET ', ['RATTLE', C.orange]]), (t, s) => {
  codeWin(110, 470, 860, 'main.rattle', [
    { segs: [['#[total]', C.dim]] },
    { segs: [['pub fn ', C.purple], ['at', C.blue], ['(&self, i: usize) -> &T', C.ink]] },
    { segs: [['  requires ', C.purple], ['{ i < len(self) }', C.yellow]] },
    { segs: [['  ensures  ', C.purple], ['{ result == self[i] }', C.green]] },
  ]);
  chip('GitHub', 250, 860, p(t, s.at('free on github'), .3), C.ink);
  chip('Apache 2.0', 540, 860, p(t, s.at('apache license'), .3), C.green);
  chip('looks like Rust', 820, 860, p(t, s.at('looks like rust'), .3), C.orange, 26);
  devTag('github.com/anthropics/rattle', 540, 980, fade(t, s.at('free on github'), .3), C.orange);
}).fx('free on github', { sfx: 'pop' }).fx('apache license', { sfx: 'pop' }).fx('looks like rust', { sfx: 'pop' });

// 2 why: tests vs proof
S('anthropics reason', T(['TESTS AREN\'T ', ['ENOUGH', C.red]]), (t, s) => {
  rr(150, 480, 780, 120, 14); X.fillStyle = '#1f222c'; X.fill(); X.fillStyle = C.purple; X.fillRect(150, 480, 6, 120);
  text('"when LLMs write most code"', 190, 525, { size: 34, font: 'Mono', color: C.ink, align: 'left' });
  text('Anthropic, Rattle README', 190, 572, { size: 22, font: 'Mono', color: C.dim, align: 'left' });
  // grid of every possible input
  const tP = s.at('you need proof'), tT = s.at('tests arent enough');
  const cols = 14, rows = 6, gx = 170, gy = 660, c = 53;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const idx = j * cols + i, tested = [5, 19, 40, 61, 77].includes(idx);
    let col = '#262a36';
    if (t > tT && tested) col = C.yellow;
    if (t > tP + idx * .008) col = C.green;
    X.fillStyle = col; rr(gx + i * c, gy + j * c, c - 10, c - 10, 6); X.fill();
  }
  text('tests: 5 cases', 300, 1010, { size: 28, font: 'Mono', color: C.yellow, alpha: fade(t, tT, .3) });
  text('proof: every case', 780, 1010, { size: 28, font: 'Mono', color: C.green, alpha: fade(t, tP, .3) });
}).fx('tests arent enough', { sfx: 'buzz', gain: .4 }).fx('you need proof', { sfx: 'sparkle' });

// 3 promises
S('every function makes a promise', T(['EVERY FUNCTION ', ['PROMISES', C.blue]]), (t, s) => {
  const tR = s.at('requires'), tE = s.at('ensures');
  codeWin(110, 470, 860, 'main.rattle', [
    { segs: [['pub fn ', C.purple], ['at', C.blue], ['(&self, i: usize) -> &T', C.ink]] },
    { segs: [['  requires ', C.purple], ['{ i < len(self) }', C.yellow]], hi: t > tR && t < tE + 2.5, bar: C.yellow, hiCol: 'rgba(224,175,104,.14)' },
    { segs: [['  ensures  ', C.purple], ['{ result == self[i] }', C.green]], hi: t > tE, bar: C.green, hiCol: 'rgba(158,206,106,.14)' },
    { segs: [['{ ... }', C.dim]] },
  ], { lh: 62, size: 30 });
  if (t > tR) chip('BEFORE it runs', 330, 860, p(t, tR, .3), C.yellow, 28);
  if (t > tE) chip('AFTER it runs', 760, 860, p(t, tE, .3), C.green, 28);
  devTag('contracts', 540, 980, fade(t, s.at('a promise'), .3), C.blue);
}).fx('requires', { sfx: 'pop' }).fx('ensures', { sfx: 'pop' });

// 4 AnTT checks, no proof no build
S('a checker called antt', T(['NO PROOF, ', ['NO BUILD', C.red]]), (t, s) => {
  const tV = s.at('verifies the proof'), tN = s.at('no proof');
  edPanel(110, 470, 860, 380, 'proof.antt', C.purple);
  ['i < len(self) holds at call site', 'pointer stays inside buffer', 'result == self[i]'].forEach((l, i) => {
    const ti = tV + i * .35, y = 570 + i * 64;
    text(l, 210, y, { size: 28, font: 'Mono', color: t > ti ? C.ink : C.dim, align: 'left' });
    if (t > ti) scaled(165, y, pop(t, ti, .3), () => check(165, y, .6, C.green));
  });
  text('checked by AnTT', 210, 780, { size: 26, font: 'Mono', color: C.purple, align: 'left', alpha: fade(t, tV, .3) });
  if (t > tN) {
    alpha(fade(t, tN, .2), () => {
      rr(110, 880, 860, 110, 12); X.fillStyle = 'rgba(247,118,142,.12)'; X.fill(); X.lineWidth = 3; X.strokeStyle = C.red; X.stroke();
      text('✗ build failed: proof missing', 540, 936, { size: 34, font: 'Mono', color: C.red });
    });
  }
}).fx('verifies the proof', { sfx: 'tick' }).fx('no proof', { sfx: 'buzz' }).fx('no build', { sfx: 'boom', shake: 8, gain: .6 });

// 5 AI writes, AnTT checks
S('proofs are slow to write', T(['AI WRITES, ', ['ANTT', C.purple], ' CHECKS']), (t, s) => {
  const tS = s.at('two skills'), tW = s.at('ai writes antt'), tC = s.at('antt checks', tW);
  box(270, 700, 300, 240, C.blue, { r: 18, glow: 10 }); text('AI', 270, 680, { size: 80, color: C.blue }); text('writes proof', 270, 760, { size: 24, font: 'Mono', color: C.dim });
  box(810, 700, 300, 240, C.purple, { r: 18, glow: 10 }); text('AnTT', 810, 680, { size: 70, color: C.purple }); text('checks it', 810, 760, { size: 24, font: 'Mono', color: C.dim });
  if (t > tW) arrow(430, 700, 650, 700, eInOut(p(t, tW, .6)), C.ink, {});
  if (t > tC) scaled(810, 880, pop(t, tC, .35), () => check(810, 880, 1.3, C.green));
  chip('skill 1', 200, 900, p(t, tS, .3), C.cyan, 26); chip('skill 2', 350, 900, p(t, tS + .15, .3), C.cyan, 26);
  devTag('2 Agent Skills in skills/', 540, 1020, fade(t, tS, .3), C.cyan);
}).fx('two skills', { sfx: 'pop' }).fx('ai writes antt', { sfx: 'whoosh', gain: .5 }).fx('antt checks', { sfx: 'ding' });

// 6 down to the bytes
S('and the compiler proves', T(['ALL THE WAY ', ['DOWN', C.cyan]]), (t, s) => {
  const layers = [['Rattle source', C.orange, 'trusted step'], ['MIR', C.blue, 'proved ✓'], ['verified backend', C.purple, 'proved ✓'], ['x86 machine code', C.cyan, '48 89 e5 c3 …']];
  const t0 = s.t0 + .3, tM = s.at('machine code');
  layers.forEach(([n, col, note], i) => {
    const y = 520 + i * 135, ti = i === 3 ? tM - .3 : t0 + i * .7;
    const k = pop(t, ti, .35);
    scaled(540, y, k, () => {
      rr(200, y - 45, 680, 90, 12); X.fillStyle = C.panel; X.fill(); X.lineWidth = 3; X.strokeStyle = col; X.stroke();
      text(n, 240, y + 2, { size: 34, color: col, align: 'left' });
      text(note, 850, y + 2, { size: 22, font: 'Mono', color: i === 0 ? C.dim : (i === 3 ? C.ink : C.green), align: 'right' });
    });
    if (i < 3) { const ta = (i === 2 ? tM - .3 : t0 + (i + 1) * .7) - .1; if (t > ta) arrow(540, y + 48, 540, y + 85, eOut(p(t, ta - .3, .3)), C.dim, {}); }
  });
}).fx('compiler proves', { sfx: 'tick' }).fx('meaning', { sfx: 'tick' }).fx('machine code', { sfx: 'ding' });

// 7 what's in the release
S('the release includes', T(['WHAT\'S IN THE ', ['RELEASE', C.green]]), (t, s) => {
  const art = {
    zip: (x, y, w) => { for (let i = 0; i < 5; i++) { X.fillStyle = i % 2 ? C.yellow : C.dim; X.fillRect(x + w / 2 - 12, y + 30 + i * 22, 24, 14); } },
    ray: (x, y, w) => { X.beginPath(); X.arc(x + w / 2, y + 85, 46, 0, 7); const g = X.createRadialGradient(x + w / 2 - 15, y + 70, 5, x + w / 2, y + 85, 46); g.addColorStop(0, '#fff'); g.addColorStop(1, C.blue); X.fillStyle = g; X.fill(); },
    math: (x, y, w) => text('∀ ∃ ⊢', x + w / 2, y + 85, { size: 56, font: 'Mono', color: C.purple }),
    cpu: (x, y, w) => { // a tiny retro corridor on a screen
      X.fillStyle = '#000'; X.fillRect(x + w / 2 - 90, y + 25, 180, 120);
      X.fillStyle = '#5a3a22'; X.beginPath(); X.moveTo(x + w / 2 - 90, y + 25); X.lineTo(x + w / 2 - 30, y + 65); X.lineTo(x + w / 2 - 30, y + 105); X.lineTo(x + w / 2 - 90, y + 145); X.fill();
      X.beginPath(); X.moveTo(x + w / 2 + 90, y + 25); X.lineTo(x + w / 2 + 30, y + 65); X.lineTo(x + w / 2 + 30, y + 105); X.lineTo(x + w / 2 + 90, y + 145); X.fill();
      X.fillStyle = '#8a1f1f'; X.fillRect(x + w / 2 - 30, y + 65, 60, 40); X.fillStyle = '#aaa'; X.fillRect(x + w / 2 - 8, y + 118, 16, 27);
    },
  };
  const items = [['zlib', 'verified', C.yellow, 'verified zlib', art.zip], ['ray tracer', 'verified', C.blue, 'ray tracer', art.ray],
    ['230,000+', 'math theorems checked', C.purple, 'over 230000', art.math], ['x86 model', 'boots Linux · runs Doom', C.green, 'an x86 model', art.cpu]];
  items.forEach(([h, sub, col, ph, a], i) => {
    const x = 110 + (i % 2) * 440, y = 470 + Math.floor(i / 2) * 290;
    card4(x, y, 420, 270, h, sub, col, pop(t, s.at(ph), .35), a);
  });
}).fx('verified zlib', { sfx: 'pop' }).fx('ray tracer', { sfx: 'pop' }).fx('over 230000', { sfx: 'pop' }).fx('an x86 model', { sfx: 'pop' }).fx('runs doom', { sfx: 'sparkle' });

// 8 try it
S('to try it', T(['WANT TO ', ['TRY IT', C.yellow], '?']), (t, s) => {
  const rows = [['x86-64 Linux', true, 'x86 linux'], ['32 GB memory', true, '32 gigs'], ['first build: 4–6 hours', null, 'four to six'], ['Mac', false, 'no mac'], ['Windows', false, 'or windows']];
  rows.forEach(([lab, ok, ph], i) => {
    const y = 510 + i * 90, ti = s.at(ph), k = pop(t, ti, .3);
    if (t < ti) return;
    scaled(170, y, k, () => ok === null ? hourglass(170, y, .7, C.yellow, t) : ok ? check(170, y, .8, C.green) : cross(170, y, .55, C.red));
    text(lab, 230, y + 2, { size: 38, color: ok === false ? C.red : C.ink, align: 'left', alpha: fade(t, ti, .2) });
  });
  const tb = s.at('four to six');
  if (t > tb) { X.fillStyle = '#262a36'; rr(230, 720, 600, 20, 10); X.fill(); X.fillStyle = C.yellow; rr(230, 720, 600 * clamp((t - tb) / 8) * .9 + 20, 20, 10); X.fill(); }
}).fx('x86 linux', { sfx: 'ding', gain: .5 }).fx('32 gigs', { sfx: 'ding', gain: .5 }).fx('four to six', { sfx: 'tick' }).fx('no mac', { sfx: 'buzz', gain: .4 }).fx('or windows', { sfx: 'buzz', gain: .4 });

// 9 the trap: a wrong promise, perfectly proven
S('heres the trap', T(['THE ', ['TRAP', C.red]]), (t, s) => {
  const tW = s.at('wrong promise'), tP = s.at('perfectly proven');
  codeWin(110, 470, 860, 'main.rattle', [
    { segs: [['fn ', C.purple], ['sort', C.blue], ['(v: Vec<i32>) -> Vec<i32>', C.ink]] },
    { segs: [['  ensures ', C.purple], ['{ len(result) == len(v) }', C.yellow]], hi: t > tW, bar: C.red, hiCol: 'rgba(247,118,142,.14)' },
  ], { lh: 62, size: 30 });
  if (t > tW) { text('forgot: "and it\'s sorted"', 540, 720, { size: 30, font: 'Mono', color: C.red, alpha: fade(t, tW, .3) }); }
  if (t > tP) {
    scaled(540, 820, pop(t, tP, .35), () => { rr(310, 780, 440, 80, 12); X.fillStyle = 'rgba(158,206,106,.15)'; X.fill(); X.lineWidth = 3; X.strokeStyle = C.green; X.stroke(); text('PROVEN ✓', 540, 822, { size: 40, color: C.green }); });
    text('sort([3,1,2]) → [3,1,2]', 540, 940, { size: 34, font: 'Mono', color: C.red, alpha: fade(t, tP + .5, .3) });
  }
}).fx('wrong promise', { sfx: 'buzz' }).fx('perfectly proven', { sfx: 'boom', shake: 10, flash: C.red });

// 10 research preview
S('and anthropic says', T(['RESEARCH ', ['PREVIEW', C.orange]]), (t, s) => {
  stamp('RESEARCH PREVIEW', 540, 560, p(t, s.at('research preview'), .3), C.orange, { size: 58, rot: -5 });
  [['unmaintained', 'unmaintained'], ['not security audited', 'unaudited'], ['not for production', 'production']].forEach(([lab, ph], i) => {
    const y = 720 + i * 100, ti = s.at(ph);
    if (t < ti) return;
    scaled(200, y, pop(t, ti, .3), () => cross(200, y, .45, C.red));
    text(lab, 260, y + 2, { size: 40, color: C.ink, align: 'left', alpha: fade(t, ti, .2) });
  });
}).fx('research preview', { sfx: 'boom', gain: .6 }).fx('unmaintained', { sfx: 'tick' }).fx('unaudited', { sfx: 'tick' }).fx('production', { sfx: 'buzz', gain: .5 });

// 11 verdict + loop question
S('ai writes the code', T(['THE ', ['VERDICT', C.green]]), (t, s) => {
  const q = s.at('next time');
  if (t < q) {
    [['AI writes the code', C.blue, 'ai writes the code'], ['AI helps with the proof', C.purple, 'ai helps'], ['checker: yes / no', C.green, 'a checker says']].forEach(([lab, col, ph], i) => {
      const k = pop(t, s.at(ph), .35);
      scaled(540, 560 + i * 150, k, () => { box(540, 560 + i * 150, 820, 110, col, { r: 12, glow: 8 }); text(lab, 540, 562 + i * 150, { size: 40, color: C.ink }); });
    });
    return;
  }
  scaled(540, 650, pop(t, q), () => { text('WOULD YOU WANT', 540, 600, { size: 64 }); text('PROOF?', 540, 700, { size: 92, color: C.green, glow: 12 }); });
  badge('YES', 380, 900, p(t, s.at('yes or no'), .3), C.green, 60);
  badge('NO', 700, 900, p(t, s.at('or no', s.at('yes or no')), .3), C.red, 60);
}).fx('ai helps', { sfx: 'pop' }).fx('a checker says', { sfx: 'pop' }).fx('next time', { sfx: 'boom', gain: .6, shake: 6 });
