// EP5: Charged twice (idempotency). Ported from the standalone EP5 build.
useStyle('neon');
// Scene times below are on the reference timeline (words_ref); warp() maps them onto the current voice.
const REF_WORDS = [["You", 0.16, 0.24], ["hit", 0.32, 0.48], ["PAY.", 0.56, 1.2], ["The", 1.24, 1.28], ["Wi-Fi", 1.36, 1.76], ["dies.", 2.0, 2.64], ["The", 2.72, 2.8], ["app", 2.92, 3.04], ["just...", 3.12, 3.52], ["spins.", 3.6, 4.48], ["Do", 4.52, 4.56], ["you", 4.64, 4.72], ["press", 4.8, 4.88], ["it", 4.96, 5.0], ["again?", 5.04, 5.68], ["Careful.", 5.84, 6.4], ["Because", 6.56, 6.72], ["\"it", 6.8, 7.04], ["timed", 7.16, 7.44], ["out\"", 7.52, 7.84], ["does", 8.0, 8.16], ["NOT", 8.32, 8.48], ["mean", 8.6, 8.72], ["\"it", 8.8, 9.04], ["failed.\"", 9.24, 9.76], ["Watch.", 9.92, 10.4], ["Amina's", 10.48, 10.88], ["payment", 11.08, 11.28], ["reaches", 11.36, 11.68], ["the", 11.76, 11.84], ["server.", 12.0, 12.4], ["The", 12.48, 12.56], ["server", 12.76, 12.96], ["charges", 13.12, 13.28], ["her", 13.36, 13.44], ["card.", 13.6, 14.0], ["Fifty", 14.04, 14.24], ["bucks.", 14.32, 14.96], ["GONE.", 15.04, 15.68], ["Then", 15.76, 15.84], ["the", 15.88, 15.92], ["reply?", 16.16, 16.72], ["Lost", 16.8, 17.12], ["on", 17.2, 17.24], ["the", 17.28, 17.36], ["way", 17.44, 17.52], ["back.", 17.68, 18.08], ["Her", 18.2, 18.32], ["phone", 18.4, 18.72], ["heard", 18.88, 19.04], ["nothing.", 19.24, 19.68], ["As", 19.76, 19.84], ["far", 19.92, 20.0], ["as", 20.04, 20.08], ["it", 20.16, 20.24], ["knows,", 20.32, 20.72], ["nothing", 20.8, 21.04], ["happened.", 21.12, 21.76], ["So", 21.92, 22.08], ["it", 22.16, 22.24], ["tries", 22.32, 22.56], ["again.", 22.72, 23.2], ["And", 23.24, 23.28], ["if", 23.32, 23.36], ["the", 23.44, 23.52], ["server", 23.68, 23.84], ["thinks", 23.88, 24.08], ["that's", 24.16, 24.32], ["a", 24.48, 24.64], ["NEW", 24.76, 24.88], ["payment?", 25.08, 25.6], ["Fifty...", 25.68, 26.24], ["plus", 26.36, 26.48], ["fifty.", 26.56, 27.12], ["A", 27.2, 27.36], ["hundred", 27.44, 27.68], ["dollars.", 27.84, 28.56], ["For", 28.68, 28.8], ["one", 28.88, 29.12], ["order.", 29.2, 29.92], ["So", 30.0, 30.08], ["good", 30.24, 30.4], ["apps", 30.56, 30.72], ["do", 30.84, 30.96], ["one", 31.04, 31.28], ["tiny", 31.36, 31.76], ["thing.", 31.84, 32.32], ["Before", 32.48, 32.64], ["sending", 32.72, 33.12], ["ANYTHING,", 33.2, 33.84], ["the", 33.92, 34.0], ["app", 34.08, 34.24], ["makes", 34.32, 34.48], ["a", 34.56, 34.64], ["random", 34.84, 35.04], ["ID", 35.12, 35.44], ["for", 35.52, 35.6], ["this", 35.76, 35.92], ["one", 36.04, 36.16], ["payment.", 36.36, 36.8], ["Every", 36.96, 37.12], ["retry", 37.2, 37.68], ["carries", 37.76, 38.08], ["the", 38.2, 38.32], ["SAME", 38.48, 38.64], ["ID.", 38.72, 39.44], ["That's", 39.52, 39.76], ["an", 39.84, 39.92], ["idempotency", 40.0, 40.8], ["key.", 40.88, 41.36], ["Fancy", 41.4, 41.68], ["word.", 41.76, 42.24], ["Simple", 42.32, 42.56], ["idea:", 42.64, 43.28], ["do", 43.32, 43.36], ["it", 43.44, 43.52], ["twice,", 43.6, 44.16], ["same", 44.28, 44.4], ["result", 44.6, 44.8], ["as", 44.88, 44.96], ["once.", 45.04, 45.68], ["The", 45.72, 45.76], ["server", 45.84, 46.16], ["writes", 46.24, 46.48], ["that", 46.56, 46.64], ["key", 46.72, 46.88], ["down,", 46.96, 47.44], ["WITH", 47.56, 47.68], ["the", 47.72, 47.76], ["result.", 47.84, 48.36], ["Key", 48.48, 48.64], ["shows", 48.72, 48.88], ["up", 48.96, 49.04], ["again?", 49.2, 49.6], ["No", 49.68, 49.76], ["new", 49.84, 49.92], ["charge.", 50.0, 50.56], ["It", 50.64, 50.72], ["just", 50.8, 50.88], ["replays", 50.96, 51.44], ["the", 51.52, 51.6], ["same", 51.72, 51.84], ["answer.", 51.92, 52.4], ["\"Already", 52.533, 52.8], ["done.", 52.92, 53.28], ["Here", 53.32, 53.36], ["you", 53.44, 53.52], ["go.\"", 53.64, 54.16], ["Now", 54.24, 54.4], ["here's", 54.48, 54.72], ["the", 54.76, 54.8], ["trap", 54.88, 55.2], ["most", 55.28, 55.44], ["tutorials", 55.52, 56.16], ["skip.", 56.32, 56.88], ["Two", 57.0, 57.12], ["retries.", 57.2, 58.08], ["Same", 58.16, 58.48], ["EXACT", 58.68, 59.12], ["millisecond.", 59.2, 60.08], ["Both", 60.16, 60.4], ["check.", 60.56, 60.96], ["Both", 61.04, 61.28], ["see", 61.36, 61.52], ["nothing.", 61.84, 62.2], ["Both", 62.24, 62.48], ["charge.", 62.56, 63.28], ["The", 63.417, 63.44], ["fix?", 63.64, 64.0], ["Claim", 64.08, 64.32], ["the", 64.4, 64.48], ["key", 64.56, 64.88], ["FIRST,", 64.96, 65.4], ["with", 65.44, 65.52], ["a", 65.68, 65.84], ["database", 66.0, 66.16], ["rule:", 66.24, 66.68], ["this", 66.72, 66.96], ["key", 67.16, 67.36], ["must", 67.44, 67.68], ["be", 67.76, 67.84], ["unique.", 67.92, 68.64], ["One", 68.72, 68.8], ["request", 69.04, 69.28], ["wins.", 69.36, 70.027], ["The", 70.053, 70.08], ["other", 70.16, 70.48], ["waits,", 70.52, 71.013], ["and", 71.067, 71.12], ["gets", 71.2, 71.28], ["the", 71.36, 71.44], ["same", 71.52, 71.68], ["answer.", 71.76, 72.4], ["Same", 72.52, 72.64], ["key,", 72.72, 72.987], ["with", 73.013, 73.04], ["a", 73.12, 73.16], ["different", 73.2, 73.36], ["amount?", 73.44, 74.04], ["Rejected.", 74.08, 75.04], ["Stripe", 75.12, 75.44], ["does", 75.52, 75.76], ["exactly", 75.92, 76.4], ["this,", 76.48, 76.933], ["and", 76.987, 77.04], ["keeps", 77.08, 77.28], ["those", 77.36, 77.52], ["keys", 77.64, 77.76], ["for", 77.84, 77.92], ["at", 78.0, 78.08], ["least", 78.16, 78.4], ["24", 78.52, 78.88], ["hours.", 79.2, 79.573], ["And", 79.627, 79.68], ["greying", 79.76, 80.0], ["out", 80.08, 80.16], ["the", 80.2, 80.24], ["Pay", 80.32, 80.48], ["button?", 80.76, 81.08], ["Not", 81.12, 81.28], ["the", 81.36, 81.44], ["fix.", 81.52, 82.133], ["The", 82.187, 82.24], ["danger", 82.44, 82.64], ["was", 82.76, 82.88], ["never", 82.96, 83.2], ["the", 83.28, 83.36], ["second", 83.52, 83.68], ["tap.", 83.96, 84.267], ["It's", 84.293, 84.4], ["the", 84.48, 84.56], ["lost", 84.64, 84.88], ["reply.", 84.96, 85.88], ["Builders:", 85.92, 86.6], ["anything", 86.64, 86.96], ["that", 87.04, 87.12], ["touches", 87.2, 87.52], ["money", 87.72, 87.92], ["needs", 88.0, 88.24], ["an", 88.32, 88.4], ["idempotency", 88.48, 89.2], ["key.", 89.48, 89.867], ["Everyone", 89.973, 90.08], ["else:", 90.16, 90.68], ["app", 90.72, 90.8], ["spinning?", 90.88, 91.48], ["Check", 91.52, 91.68], ["your", 91.76, 91.84], ["payment", 92.0, 92.16], ["history", 92.4, 92.64], ["BEFORE", 92.8, 93.2], ["you", 93.28, 93.36], ["tap", 93.48, 93.6], ["again.", 93.88, 94.24], ["Ever", 94.32, 94.4], ["been", 94.48, 94.56], ["charged", 94.64, 94.96], ["twice?", 95.04, 95.64], ["Yes", 95.68, 96.0], ["or", 96.08, 96.16], ["no.", 96.28, 96.64]];
const { warp, unwarp } = makeWarp(REF_WORDS, 'you hit pay');
const fxR = (t, o) => fx(warp(t), o);
function scene(t0, t1, title, draw, o = {}) {
  const tf = o.titleFn;
  S(warp(t0), title, (t, sc) => draw(unwarp(t), sc), { ...(tf ? { titleFn: t => tf(unwarp(t)) } : {}), noWhoosh: true });
}
const PH = { x: 250, y: 790 }, SV = { x: 850, y: 780 };

function payScreen(t, o) {
  return (w, h) => {
    // screen content in phone local coords
    text('CHECKOUT', 0, -84, { size: 18, font: 'InterX', color: C.dim });
    text('$50.00', 0, -46, { size: 34, font: 'InterX', color: C.ink });
    if (o.wifi !== undefined) wifi(48, -112, .42, C.green, o.wifi);
    if (o.state === 'pay') {
      const pressed = o.pressed || 0;
      rr(-52, 10 + pressed * 3, 104, 46, 12); X.fillStyle = C.green; glow(C.green, 14); X.fill(); noGlow();
      text('PAY', 0, 34 + pressed * 3, { size: 24, font: 'InterX', color: '#0b0d12' });
    }
    if (o.state === 'spin') { spinner(0, 40, 24, t, C.cyan); }
    if (o.state === 'none') { text('No response', 0, 30, { size: 17, font: 'InterB', color: C.red }); text('…', 0, 60, { size: 30, font: 'InterX', color: C.dim }); }
    if (o.state === 'retry') { spinner(0, 26, 16, t, C.orange); text('Retrying…', 0, 70, { size: 17, font: 'InterB', color: C.orange }); }
    if (o.state === 'done') { check(0, 30, 1.1, C.green); text('Already done', 0, 76, { size: 16, font: 'InterB', color: C.green }); }
  };
}



episode({
  num: 5, style: 'neon',
  bodyStart: 'you hit pay',
  cover: T(['WHAT IF YOU'], ['TAP PAY ', ['TWICE', C.orange], '?']),
  intro: {
    ask: 'have you ever asked', nobody: 'most people never', at: { twist: 'developers think' },
    stamp: 'MOST PEOPLE NEVER ASK', stampSize: 70,
    twist: ['DEVELOPERS?', 'A LOT.', 'THERE IS A WORD FOR IT'],
    question: [['TAP AGAIN', C.ink], ['= PAY TWICE?', C.orange, 104], ['(the app is spinning)', C.cyan, 50]],
  },
  introArt: (t) => {
    phone(540, 800, 1.6, C.cyan, payScreen(t, { state: (t % 3) < 1.2 ? 'pay' : 'spin', pressed: clamp(1 - Math.abs((t % 3) - .6) * 5), wifi: (t % 3) > 1.2 }));
  },
  steps: [
    { label: 'LOST REPLY', note: 'timeout ≠ fail', color: C.orange, at: warp(16.2) },
    { label: 'RETRY', note: 'backoff', color: C.cyan, at: warp(22.3) },
    { label: 'IDEMPOTENCY KEY', note: 'UUID v4', color: C.yellow, at: warp(40.0) },
    { label: 'THE RACE', note: 'UNIQUE()', color: C.purple, at: warp(57.0) },
  ],
  verdict: 'builders anything',
  keys: ['pay', 'charged', 'idempotency', 'again', 'before', 'rejected', 'race', 'retry'],
  noCaps: [[warp(5.84), warp(9.92)]],
  drops: [[warp(54.2), warp(57.0)]],
});
INTRO_END = at('you hit pay') - .15;
// ---- S1 cover 0 - 5.84
const coverTitle = [
  { segs: [['YOU PRESSED PAY.', C.ink]], size: 74 },
  { segs: [['IT ', C.ink], ['FROZE.', C.red]], size: 74 },
  { segs: [['PAID ', C.ink], ['TWICE?', C.orange]], size: 92 },
];
function drawCover(t, lt, isEnd) {
  const ph = isEnd ? { pressed: 1, wifi: true, state: 'spin' } : {
    pressed: clamp(1 - Math.abs(t - .7) * 5), wifi: t > 2.0, state: t < 3.6 ? 'pay' : 'spin'
  };
  const shake = !isEnd && t > 2 && t < 2.3 ? (rnd(t * 99) - .5) * 14 : 0;
  phone(430 + shake, 830, 1.55, ph.wifi ? C.red : C.cyan, payScreen(t, { state: ph.state, pressed: ph.pressed, wifi: ph.wifi }));
  if (!isEnd && t > .5 && t < 1.4) { // tap ripple
    const k = p(t, .56, .6);
    alpha(1 - k, () => { X.save(); glow(C.ink, 10); X.strokeStyle = C.ink; X.lineWidth = 5; X.beginPath(); X.arc(430, 885, 20 + k * 90, 0, 7); X.stroke(); X.restore(); });
  }
  redQ(800, 760, isEnd ? 1 : p(t, 5.04, .35), t, 200);
  if (!isEnd) devTag('POST /v1/payments  → ???', 540, 1080, fade(t, 3.6, .3), C.orange);
}
scene(0, 5.84, coverTitle, (t) => drawCover(t, 0, false));
fxR(.56, { sfx: 'tap' }); fxR(2.0, { sfx: 'glitch', shake: 10 }); fxR(3.6, { sfx: 'tick' }); fxR(5.04, { sfx: 'glitch', gain: .7 });

// ---- S2 5.84 - 9.92 rule zero
scene(5.84, 9.92, T(['RULE ', ['ZERO', C.yellow]], ['OF PAYMENTS']), (t) => {
  text('"IT TIMED OUT"', 540, 640, { size: 76, color: C.cyan, alpha: fade(t, 6.8, .2), glow: 16 });
  scaled(540, 790, pop(t, 8.32, .35) * (1 + .05 * Math.sin(t * 12) * (t > 8.3 ? 1 : 0)), () => {
    text('≠', 540, 790, { size: 190, font: 'InterX', color: C.red, glow: 30 });
  });
  text('"IT FAILED"', 540, 950, { size: 76, color: C.red, alpha: fade(t, 9.24, .2), glow: 16 });
  devTag('no response ≠ no effect', 540, 1080, fade(t, 9.3, .3), C.yellow);
});
fxR(5.84, { sfx: 'whoosh' }); fxR(6.8, { sfx: 'pop' }); fxR(8.32, { sfx: 'boom', shake: 16, flash: C.red }); fxR(9.24, { sfx: 'pop' });

// ---- S3-S5 payflow 9.92 - 29.92
function payTitle(t) {
  if (t < 18.1) return T([['STEP 1: ', C.orange], 'THE'], [['LOST REPLY', C.orange]]);
  if (t < 23.2) return T([['STEP 2: ', C.cyan], 'THE'], [['RETRY', C.cyan]]);
  return T(['THE ', ['DOUBLE', C.red]], [['CHARGE', C.red]]);
}
scene(9.92, 29.92, null, (t) => {
  const a1 = pop(t, 10.48), a2 = pop(t, 10.7), a3 = pop(t, 11.5);
  scaled(110, 840, a1, () => stick(110, 840, 1, C.ink, 'AMINA', t));
  scaled(PH.x, PH.y, a2, () => {
    let st = 'spin';
    if (t > 19.2) st = 'none';
    if (t > 22.3) st = 'retry';
    phone(PH.x, PH.y, 1, C.cyan, payScreen(t, { state: st, wifi: t < 30 ? true : false }));
  });
  scaled(SV.x, SV.y, a3, () => server(SV.x, SV.y, 1, C.purple, t, 'PAYMENT SERVER'));
  // request 1
  arrow(PH.x + 90, 700, SV.x - 110, 700, eInOut(p(t, 11.08, .9)), C.green, { t, label: 'PAY $50' });
  // charged 1
  badge('CHARGED $50', SV.x, 560, p(t, 13.1, .4), C.green, 28);
  // -$50 float
  if (t > 14.0 && t < 15.6) { const k = p(t, 14.0, 1.4); text('-$50', SV.x + 10, 640 - k * 90, { size: 60, font: 'InterX', color: C.red, alpha: 1 - k * k, glow: 20 }); }
  stamp('GONE.', 560, 600, p(t, 15.04, .3) * (t < 18.1 ? 1 : 0), C.red, { size: 80, rot: -10 });
  // reply 1 (breaks)
  const rp = p(t, 16.16, 1.0);
  arrow(SV.x - 110, 880, PH.x + 90, 880, rp, C.orange, { t, breakAt: .5, label: rp > 0 ? '200 OK' : '', labelAlpha: t > 16.8 ? .25 : 1, labelDy: 40 });
  if (t > 16.8) {
    const k = p(t, 16.8, .5);
    cross(lerp(SV.x - 110, PH.x + 90, .5), 880, pop(t, 16.8, .3) * .9, C.red);
    alpha(1 - k, () => { for (let i = 0; i < 6; i++) { X.fillStyle = C.orange; X.fillRect(560 + i * 9 - 25, 880 + k * (60 + i * 25), 10, 5); } });
    text('LOST', lerp(SV.x - 110, PH.x + 90, .5), 960, { size: 40, color: C.red, alpha: fade(t, 16.85, .2) * (t < 23 ? 1 : .35) });
  }
  // thought bubble
  if (t > 20.6 && t < 23.0) {
    const k = pop(t, 20.75, .35);
    scaled(PH.x + 40, 560, k, () => { box(PH.x + 40, 560, 330, 80, C.ink, { label: '"nothing happened?"', size: 30, font: 'InterB', glow: 6, textColor: C.ink }); });
  }
  // step2 retry
  devTag('retry + exponential backoff', 540, 1080, fade(t, 22.4, .3) * (t < 23.3 ? 1 : 0), C.cyan);
  // request 2
  arrow(PH.x + 90, 760, SV.x - 110, 760, eInOut(p(t, 23.3, 1.0)), C.orange, { t, label: 'PAY $50 (again)', labelDy: 36 });
  redQ(SV.x - 40, 470, p(t, 25.0, .3) * (t < 25.6 ? 1 : 0), t, 110);
  badge('CHARGED $50', SV.x, 620, p(t, 25.7, .4), C.red, 28);
  if (t > 26.3) {
    const k = p(t, 26.36, 1.3);
    const v = k < .5 ? 50 : 100;
    scaled(540, 1035, pop(t, 26.36, .3) * (1 + (v === 100 ? .06 * Math.sin(t * 14) : 0)), () => {
      text('TOTAL: $' + v, 540, 1035, { size: 72, font: 'InterX', color: v === 100 ? C.red : C.ink, glow: v === 100 ? 26 : 0 });
    });
  }
  stamp('FOR ONE ORDER', 560, 590, p(t, 28.88, .3), C.red, { size: 54, rot: -6 });
}, { titleFn: payTitle });
fxR(10.48, { sfx: 'pop', gain: .6 }); fxR(10.7, { sfx: 'pop', gain: .6 }); fxR(11.5, { sfx: 'pop', gain: .6 });
fxR(11.08, { sfx: 'whoosh' }); fxR(13.1, { sfx: 'cash' }); fxR(15.04, { sfx: 'boom', shake: 18, flash: C.red });
fxR(16.16, { sfx: 'whoosh', gain: .7 }); fxR(16.8, { sfx: 'glitch', shake: 10 }); fxR(18.1, { sfx: 'whoosh', gain: .5 });
fxR(19.2, { sfx: 'tick' }); fxR(20.75, { sfx: 'pop', gain: .6 }); fxR(22.3, { sfx: 'pop' }); fxR(23.3, { sfx: 'whoosh' });
fxR(25.0, { sfx: 'glitch', gain: .7 }); fxR(25.7, { sfx: 'cash' }); fxR(26.36, { sfx: 'tick' }); fxR(27.0, { sfx: 'alarm', shake: 12, flash: C.red });
fxR(28.88, { sfx: 'boom', shake: 14 });

// ---- S6-S7 idempotency 29.92 - 54.2
const KEYSTR = '8f3a2c91-d4e7-4b2a';
function hexScramble(t, t0, t1, final) {
  if (t >= t1) return final;
  const chars = '0123456789abcdef';
  return final.split('').map((ch, i) => ch === '-' ? '-' : (t > lerp(t0, t1, i / final.length) ? ch : chars[Math.floor(rnd(i * 7 + Math.floor(t * 30)) * 16)])).join('');
}
function keyTag(x, y, s, a, short) {
  alpha(a, () => scaled(x, y, s, () => {
    const str = short ? '🔑 8f3a2c' : '';
    const w = 150; rr(x - w / 2, y - 22, w, 44, 10); X.fillStyle = C.yellow; glow(C.yellow, 14); X.fill(); noGlow();
    text('KEY 8f3a2c', x, y + 2, { size: 22, font: 'Mono', color: '#0b0d12' });
  }));
}
scene(29.92, 54.2, null, (t) => {
  // phone + server persist
  phone(PH.x, PH.y, 1, C.cyan, payScreen(t, { state: t > 52.5 ? 'done' : 'pay', wifi: false }));
  server(SV.x, SV.y, 1, C.purple, t, 'PAYMENT SERVER');
  // sparkle "one tiny thing"
  if (t < 32.4) { const k = pop(t, 31.0, .4); scaled(540, 600, k, () => text('ONE TINY THING', 540, 600, { size: 64, color: C.yellow, glow: 20 })); }
  // key generation
  if (t > 32.4 && t < 40.0) {
    const k = pop(t, 32.5, .4);
    scaled(PH.x + 120, 1010, k, () => {
      box(PH.x + 120, 1010, 520, 92, C.yellow, { glow: 16 });
      text('Idempotency-Key:', PH.x - 120, 990, { size: 22, font: 'Mono', color: C.yellow, align: 'left' });
      text(hexScramble(t, 33.2, 35.4, KEYSTR) + '…', PH.x - 120, 1026, { size: 30, font: 'Mono', color: C.ink, align: 'left' });
    });
    devTag('UUID v4 · made on the phone', 540, 1090, fade(t, 35.4, .3), C.yellow);
  }
  // three retries with same key
  [37.0, 37.6, 38.2].forEach((t0, i) => {
    const k = eInOut(p(t, t0, .8));
    if (k > 0 && t < 40.0) {
      const y = 650 + i * 70;
      arrow(PH.x + 90, y, SV.x - 110, y, k, C.orange, { t, dash: [14, 10] });
      keyTag(lerp(PH.x + 160, SV.x - 180, k), y - 30, .8, 1);
    }
  });
  if (t > 38.4 && t < 40.0) stamp('SAME ID', 560, 560, p(t, 38.45, .3), C.yellow, { size: 56, rot: -6 });
  // big banner
  if (t >= 40.0 && t < 45.72) {
    const k = pop(t, 40.0, .4);
    alpha(1, () => { X.fillStyle = 'rgba(11,13,18,.97)'; X.fillRect(0, 440, W, 720); });
    scaled(540, 640, k, () => {
      text('IDEMPOTENCY', 540, 600, { size: 110, color: C.yellow, glow: 30 });
      text('KEY', 540, 720, { size: 110, color: C.yellow, glow: 30 });
    });
    if (t > 42.3) {
      const k2 = pop(t, 43.3, .4);
      scaled(540, 900, k2, () => {
        text('PAY × 2', 330, 900, { size: 62, font: 'InterX', color: C.ink });
        text('=', 540, 900, { size: 70, font: 'InterX', color: C.yellow });
        text('PAY × 1', 750, 900, { size: 62, font: 'InterX', color: C.green, glow: 16 });
      });
      devTag('f(f(x)) = f(x)', 540, 1050, fade(t, 44.0, .3), C.yellow);
    }
  }
  // ledger
  if (t >= 45.72) {
    const k = pop(t, 45.8, .4);
    scaled(540, 560, k, () => {
      box(540, 560, 860, 170, C.purple, { glow: 14, r: 14 });
      text('idempotency_key', 140, 510, { size: 24, font: 'Mono', color: C.purple, align: 'left' });
      text('result', 600, 510, { size: 24, font: 'Mono', color: C.purple, align: 'left' });
      X.fillStyle = C.purple; X.globalAlpha = .5; X.fillRect(130, 530, 820, 2); X.globalAlpha = 1;
      const typed = clamp((t - 46.7) / 1.4);
      const row1 = '8f3a2c…', row2 = '200 OK · ch_123';
      const hl = t > 49.2 && t < 52.6;
      if (hl) { rr(124, 548, 832, 56, 8); X.fillStyle = 'rgba(255,210,63,.18)'; X.fill(); }
      text(row1.slice(0, Math.ceil(row1.length * typed)), 140, 576, { size: 30, font: 'Mono', color: C.ink, align: 'left' });
      text(row2.slice(0, Math.ceil(row2.length * clamp((t - 47.4) / 1.0))), 600, 576, { size: 30, font: 'Mono', color: C.green, align: 'left' });
    });
    // retry arrives
    const k2 = eInOut(p(t, 48.5, .7));
    if (k2 > 0) { arrow(PH.x + 90, 740, SV.x - 110, 740, k2, C.orange, { t }); keyTag(lerp(PH.x + 160, SV.x - 180, k2), 710, .8, 1); }
    badge('NO NEW CHARGE', 540, 1010, p(t, 50.0, .35), C.green, 34);
    const k3 = eInOut(p(t, 51.0, 1.0));
    arrow(SV.x - 110, 880, PH.x + 90, 880, k3, C.green, { t, label: 'same answer: 200 OK', labelDy: 40 });
  }
}, {
  titleFn: t => t < 40 ? T(['ONE ', ['TINY', C.yellow]], ['THING']) : t < 45.72 ? T([['STEP 3:', C.yellow]], ['THE KEY']) : T(['THE SERVER'], [['REMEMBERS', C.purple]])
});
fxR(29.92, { sfx: 'whoosh' }); fxR(31.0, { sfx: 'sparkle' }); fxR(32.5, { sfx: 'pop' }); fxR(33.2, { sfx: 'type', gain: .8 }); fxR(35.4, { sfx: 'ding', gain: .7 });
fxR(37.0, { sfx: 'whoosh', gain: .5 }); fxR(37.6, { sfx: 'whoosh', gain: .5 }); fxR(38.2, { sfx: 'whoosh', gain: .5 }); fxR(38.45, { sfx: 'boom', gain: .6, shake: 8 });
fxR(40.0, { sfx: 'boom', shake: 12, flash: C.yellow }); fxR(43.3, { sfx: 'pop' }); fxR(45.8, { sfx: 'whoosh' }); fxR(46.7, { sfx: 'type' });
fxR(48.5, { sfx: 'whoosh', gain: .6 }); fxR(49.2, { sfx: 'tick' }); fxR(50.0, { sfx: 'ding' }); fxR(51.0, { sfx: 'whoosh', gain: .6 }); fxR(52.5, { sfx: 'ding', gain: .8 });

// ---- S8 trap 54.2 - 63.3
function raceScene(t, tStart, opts) {
  phone(160, 700, .72, C.cyan, payScreen(t, { state: 'retry', wifi: false }));
  phone(160, 930, .72, C.cyan, payScreen(t, { state: 'retry', wifi: false }));
  server(SV.x + 20, 810, .9, C.purple, t, null);
  const k = eInOut(p(t, tStart, opts.dur));
  arrow(230, 700, SV.x - 80, 760, k, C.orange, { t, label: 'A · key 8f3a2c', labelDy: -30, labelSize: 24 });
  arrow(230, 930, SV.x - 80, 860, k, C.cyan, { t, label: 'B · key 8f3a2c', labelDy: 44, labelSize: 24 });
}
scene(54.2, 63.3, T([['STEP 4: ', C.purple], 'THE'], [['RACE', C.red]]), (t) => {
  if (t < 57.0) {
    const k = pop(t, 54.4, .4);
    scaled(540, 720, k, () => {
      text('THE TRAP', 540, 700, { size: 130, color: C.red, glow: 34 });
      text('most tutorials skip', 540, 830, { size: 44, font: 'InterB', color: C.ink, alpha: fade(t, 55.5, .3) });
    });
    return;
  }
  raceScene(t, 57.0, { dur: 2.2 });
  if (t > 58.6) { const ms = t < 59.2 ? '0.4' : '0.4'; text(`A: t+${ms}ms   B: t+${ms}ms`, 540, 545, { size: 30, font: 'Mono', color: C.yellow, alpha: fade(t, 58.6, .2) }); }
  stamp('SAME MS', 540, 1035, p(t, 59.2, .3) * (t < 60.1 ? 1 : 0), C.yellow, { size: 50, rot: -4 });
  if (t > 60.16) {
    ['A', 'B'].forEach((n, i) => {
      const y = 600 + i * 90;
      badge(`${n}: lookup 8f3a2c → none`, 540, 1010 + i * 0, 0, C.dim, 1);
    });
    badge('A: key? → NOT FOUND', 540, 980, p(t, 60.56, .3), C.orange, 26);
    badge('B: key? → NOT FOUND', 540, 1050, p(t, 60.9, .3), C.cyan, 26);
  }
  if (t > 62.24) {
    badge('CHARGED $50', SV.x + 20, 590, p(t, 62.3, .3), C.red, 26);
    badge('CHARGED $50', SV.x + 20, 650, p(t, 62.55, .3), C.red, 26);
  }
});
fxR(54.24, { sfx: 'boom', shake: 22, flash: C.red, gain: 1.2 }); fxR(55.5, { sfx: 'pop', gain: .5 });
fxR(57.0, { sfx: 'whoosh' }); fxR(57.05, { sfx: 'whoosh', gain: .7 }); fxR(59.2, { sfx: 'glitch' });
fxR(60.56, { sfx: 'tick' }); fxR(60.9, { sfx: 'tick' }); fxR(62.3, { sfx: 'alarm', shake: 14, flash: C.red });

// ---- S9 fix 63.3 - 75.1
scene(63.3, 75.1, T([['THE FIX:', C.green]], ['CLAIM THE ', ['KEY', C.yellow]]), (t) => {
  // ledger with constraint
  box(540, 545, 860, 120, C.purple, { glow: 12, r: 14 });
  const kl = pop(t, 66.0, .35);
  text('UNIQUE(idempotency_key)', 590, 545, { size: 34, font: 'Mono', color: C.purple, alpha: fade(t, 64.6, .3) });
  scaled(170, 545, kl, () => lock(170, 545, .8, C.yellow));
  if (t < 68.7) {
    scaled(540, 800, pop(t, 66.2, .4), () => { text('ONE KEY.', 540, 760, { size: 96, color: C.yellow, glow: 24 }); text('ONE ROW.', 540, 870, { size: 96, color: C.ink }); });
    devTag('INSERT key FIRST, then charge', 540, 1060, fade(t, 64.96, .3), C.green);
    return;
  }
  raceScene(t, 68.72, { dur: .7 });
  // A wins, B waits
  if (t > 69.36) {
    badge('A: INSERTED ✓ → charge once', 540, 990, p(t, 69.36, .3), C.green, 26);
    const bt = t > 71.7 ? 'B: same answer · 200 OK' : 'B: key taken → WAIT';
    badge(bt, 540, 1060, p(t, 70.2, .3), t > 71.7 ? C.green : C.orange, 26);
    if (t > 70.2 && t < 71.7) hourglass(160, 1060, .7, C.orange, t);
  }
  if (t > 72.5) {
    alpha(.88, () => { X.fillStyle = 'rgba(11,13,18,.9)'; X.fillRect(0, 620, W, 520); });
    const k = pop(t, 72.6, .35);
    scaled(540, 760, k, () => box(540, 760, 700, 120, C.orange, { label: 'key 8f3a2c · amount $80', size: 34, font: 'Mono', glow: 14 }));
    stamp('REJECTED', 540, 930, p(t, 74.08, .3), C.red, { size: 84, rot: -8 });
    devTag('same key + different body → error', 540, 1070, fade(t, 74.3, .3), C.red);
  }
});
fxR(63.3, { sfx: 'whoosh' }); fxR(64.6, { sfx: 'type', gain: .7 }); fxR(66.0, { sfx: 'boom', shake: 14, flash: C.yellow });
fxR(68.72, { sfx: 'whoosh' }); fxR(69.36, { sfx: 'ding' }); fxR(70.2, { sfx: 'tick' }); fxR(71.7, { sfx: 'ding', gain: .8 });
fxR(72.6, { sfx: 'pop' }); fxR(74.08, { sfx: 'buzz', shake: 16, flash: C.red });

// ---- S10 stripe 75.1 - 79.6
scene(75.1, 79.6, T(['IN THE ', ['REAL', C.blue]], [['WORLD', C.blue]]), (t) => {
  const k = pop(t, 75.15, .4);
  scaled(540, 760, k, () => {
    box(540, 760, 900, 380, C.blue, { glow: 16, r: 20 });
    text('Stripe API', 140, 625, { size: 40, font: 'InterX', color: C.blue, align: 'left' });
    const lines = [['POST', C.green, ' /v1/payment_intents'], ['Idempotency-Key:', C.yellow, ' 8f3a2c91…'], ['amount:', C.purple, ' 5000']];
    lines.forEach(([a, col, b], i) => {
      const y = 715 + i * 62; const tk = fade(t, 75.9 + i * .5, .2);
      text(a, 140, y, { size: 32, font: 'Mono', color: col, align: 'left', alpha: tk });
      text(b, 140 + measure(a, 32, 'Mono'), y, { size: 32, font: 'Mono', color: C.ink, align: 'left', alpha: tk });
    });
  });
  badge('KEYS KEPT ≥ 24 HOURS', 540, 1030, p(t, 78.5, .35), C.blue, 36);
});
fxR(75.1, { sfx: 'whoosh' }); fxR(75.9, { sfx: 'type', gain: .6 }); fxR(78.5, { sfx: 'ding' });

// ---- S11 myth 79.6 - 85.9
scene(79.6, 85.9, T([['MYTH:', C.red]], ['GREY OUT THE BUTTON']), (t) => {
  if (t < 82.3) {
    const k = pop(t, 80.0, .35);
    scaled(540, 760, k, () => {
      rr(290, 680, 500, 160, 30); X.fillStyle = '#2a2e38'; X.fill(); X.lineWidth = 4; X.strokeStyle = '#4a4f5c'; X.stroke();
      text('PAY', 540, 765, { size: 80, font: 'InterX', color: '#5d6270' });
    });
    if (t > 81.12) { cross(540, 760, pop(t, 81.12, .3) * 3.2, C.red); stamp('NOT THE FIX', 540, 1010, p(t, 81.3, .3), C.red, { size: 60, rot: -5 }); }
    return;
  }
  // danger is lost reply
  phone(PH.x, PH.y, 1, C.cyan, payScreen(t, { state: 'spin', wifi: true }));
  server(SV.x, SV.y, 1, C.purple, t, null);
  text('2nd TAP', 540, 600, { size: 50, color: C.dim, alpha: fade(t, 82.44, .2) });
  if (t > 83.3) X.save(), glow(C.red, 10), X.strokeStyle = C.red, X.lineWidth = 6, X.beginPath(), X.moveTo(440, 600), X.lineTo(640, 600), X.stroke(), X.restore();
  const rp = p(t, 84.3, .6);
  arrow(SV.x - 110, 830, PH.x + 90, 830, rp, C.orange, { t, breakAt: .5 });
  if (t > 84.64) { cross(550, 830, pop(t, 84.64, .3) * .9, C.red); stamp('THE LOST REPLY', 540, 1010, p(t, 84.7, .3), C.orange, { size: 62, rot: -4 }); }
});
fxR(79.6, { sfx: 'whoosh' }); fxR(80.0, { sfx: 'pop' }); fxR(81.12, { sfx: 'buzz', shake: 14 }); fxR(82.44, { sfx: 'whoosh', gain: .5 }); fxR(83.3, { sfx: 'tick' });
fxR(84.64, { sfx: 'boom', shake: 12, flash: C.orange });

// ---- S12 verdict 85.9 - 96.7
scene(85.9, 96.7, T(['THE ', ['VERDICT', C.green]]), (t) => {
  const k1 = pop(t, 85.95, .4), k2 = pop(t, 89.97, .4);
  scaled(540, 600, k1, () => {
    box(540, 600, 900, 190, C.cyan, { glow: 16 });
    text('BUILDERS', 140, 548, { size: 40, color: C.cyan, align: 'left' });
    text('Touches money? → idempotency key.', 140, 612, { size: 36, font: 'InterB', color: C.ink, align: 'left' });
    text('Always.', 140, 662, { size: 36, font: 'InterX', color: C.yellow, align: 'left' });
  });
  scaled(540, 830, k2, () => {
    box(540, 830, 900, 190, C.orange, { glow: 16 });
    text('EVERYONE', 140, 778, { size: 40, color: C.orange, align: 'left' });
    text('App spinning? Check your history', 140, 842, { size: 36, font: 'InterB', color: C.ink, align: 'left' });
    text('BEFORE you tap again.', 140, 892, { size: 36, font: 'InterX', color: C.yellow, align: 'left' });
  });
  if (t > 94.3) {
    alpha(1, () => { X.fillStyle = 'rgba(11,13,18,.97)'; X.fillRect(0, 440, W, 720); });
    const k = pop(t, 94.32, .4);
    scaled(540, 690, k, () => {
      text('EVER BEEN', 540, 640, { size: 96, color: C.ink });
      text('CHARGED TWICE?', 540, 750, { size: 96, color: C.orange, glow: 22 });
    });
    badge('YES', 380, 950, p(t, 95.68, .3), C.green, 60);
    badge('NO', 700, 950, p(t, 96.08, .3), C.red, 60);
  }
});
fxR(85.95, { sfx: 'pop' }); fxR(89.97, { sfx: 'pop' }); fxR(94.32, { sfx: 'boom', shake: 10, gain: .8 }); fxR(95.68, { sfx: 'pop' }); fxR(96.08, { sfx: 'pop' });

