// EP4: Who said yes to your card abroad? Character: Hodan. Style: travel (light paper / boarding pass).
useStyle('travel');
function payCard(x, y, s, color, label) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.shadowColor = 'rgba(60,40,10,.3)'; X.shadowBlur = 16; X.shadowOffsetY = 6;
  rr(-170, -105, 340, 210, 20); X.fillStyle = color; X.fill(); X.shadowBlur = 0; X.shadowOffsetY = 0;
  rr(-130, -40, 64, 50, 8); X.fillStyle = '#e8c37a'; X.fill(); X.strokeStyle = '#b8913f'; X.lineWidth = 2;
  X.beginPath(); X.moveTo(-130, -15); X.lineTo(-66, -15); X.moveTo(-98, -40); X.lineTo(-98, 10); X.stroke();
  text('•••• 4021', -130, 52, { size: 26, font: 'Mono', color: '#fff', align: 'left' });
  if (label) text(label, 130, -72, { size: 22, font: 'InterX', color: '#fff', align: 'right' });
  X.restore();
}
function pos(x, y, s, screen) {
  X.save(); X.translate(x, y); X.scale(s, s);
  rr(-90, -150, 180, 300, 22); X.fillStyle = '#2b2620'; X.fill();
  rr(-70, -128, 140, 100, 10); X.fillStyle = '#d8f5e0'; X.fill();
  if (screen) screen();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { rr(-60 + c * 44, 0 + r * 40, 32, 28, 6); X.fillStyle = '#4a433a'; X.fill(); }
  X.restore();
}
function place(x, y, label, color, k = 1, sub) {
  scaled(x, y, k, () => {
    box(x, y, 250, 110, color, { glow: 0, r: 14, lw: 5 });
    text(label, x, y - (sub ? 12 : 0), { size: 30, color });
    if (sub) text(sub, x, y + 26, { size: 20, font: 'InterB', color: C.dim });
  });
}
function tag(s, x, y, color, a = 1, size = 30) {
  if (a <= 0) return;
  alpha(clamp(a), () => { const w = measure(s, size, 'InterX') + 40; rr(x - w / 2, y - 30, w, 60, 30); X.fillStyle = color; X.fill(); text(s, x, y + 1, { size, font: 'InterX', color: '#fffaf0' }); });
}

episode({
  num: 4, style: 'travel',
  bodyStart: 'hodan is on holiday',
  cover: T(['WHO SAID ', ['YES', C.green]], ['TO YOUR CARD?']),
  intro: {
    ask: 'so who actually said yes', nobody: 'most people never', find: 'let me take you',
    board: [['DT404', 'WHO SAID YES?', '????'], ['DT405', 'DID MONEY MOVE?', '????']],
    boarding: ['DT001', 'BEHIND COUNTER', 'GO'],
    stamp: ['MOST PEOPLE', 'NEVER', 'ASK'],
    question: [['WHO SAID YES', C.ink]],
  },
  introArt: (t) => {
    pos(620, 800, 1.3, () => { const ok = (t % 3) > 1.6; text(ok ? 'APPROVED' : '€4.00', 0, -78, { size: ok ? 22 : 30, font: 'InterX', color: ok ? '#2b8a3e' : '#1f1b16' }); });
    const k = (t % 3) / 3; payCard(lerp(330, 470, eInOut(clamp(k * 2))), 760 - 40 * Math.sin(k * Math.PI), .75, '#1864ab', 'DEBIT');
  },
  steps: [
    { label: 'CHIP', note: 'one-time code', color: C.orange, at: 'a onetime code' },
    { label: 'ACQUIRER', note: "café's bank", color: C.cyan, at: 'called the acquirer' },
    { label: 'NETWORK', note: 'visa · mc', color: C.purple, at: 'which network to use' },
    { label: 'ISSUER', note: 'her bank', color: C.blue, at: 'the issuer' },
    { label: 'SETTLE', note: 'days later', color: C.green, at: 'clearing and settlement' },
  ],
  verdict: 'approved means your bank promised',
  keys: ['approved', 'promised', 'pending', 'chip', 'secret', 'fraud', 'suspicious', 'local', 'cheaper', 'markup', 'twist'],
  drops: [],
});

// 1 the tap
S('hodan is on holiday', T(['HODAN, ', ['ABROAD', C.orange]]), (t, s) => {
  stick(150, 900, .9, C.ink, 'HODAN', t);
  text('☕', 860, 580, { size: 90, font: 'InterX', alpha: fade(t, s.at('a coffee'), .3) });
  const tTap = s.at('taps her card');
  const ok = t > s.at('two seconds later');
  pos(640, 820, 1.1, () => text(ok ? 'APPROVED' : '€4.00', 0, -78, { size: ok ? 22 : 30, font: 'InterX', color: ok ? '#2b8a3e' : '#1f1b16' }));
  payCard(lerp(330, 560, eInOut(p(t, tTap, .5))), 700, .7, '#1864ab', 'DEBIT');
  if (t > s.at('slow those two seconds')) {
    const k = pop(t, s.at('slow those two seconds'), .35);
    scaled(540, 1060, k, () => tag('⏱ 2.00 s  →  SLOW MOTION', 540, 1060, C.ink, 1, 30));
  }
}).fx('taps her card', { sfx: 'tap' }).fx('two seconds later', { sfx: 'ding' }).fx('slow those two seconds', { sfx: 'whoosh' });

// 2 the chip
S('first the chip', T(['THE ', ['CHIP', C.orange], ' WAKES UP']), (t, s) => {
  payCard(300, 640, 1.05, '#1864ab', 'DEBIT');
  if (t > s.at('wakes up')) { X.save(); X.strokeStyle = C.orange; X.lineWidth = 4; for (let i = 1; i <= 3; i++) { X.globalAlpha = clamp(1 - ((t * 1.5 + i / 3) % 1)); X.beginPath(); X.arc(198, 628, 30 + ((t * 1.5 + i / 3) % 1) * 70, 0, 7); X.stroke(); } X.restore(); }
  const ing = [['€4.00 amount', 'the amount', C.ink], ['random from terminal', 'a random number', C.cyan], ['counter #0142', 'a counter', C.purple]];
  ing.forEach(([lab, ph, col], i) => { const k = pop(t, s.at(ph), .3); scaled(780, 560 + i * 80, k, () => tag(lab, 780, 560 + i * 80, col, 1, 26)); });
  if (t > s.at('signs all of that')) { const k = pop(t, s.at('signs all of that'), .35); scaled(540, 880, k, () => { box(540, 880, 620, 100, C.orange, { glow: 0, r: 14, lw: 5 }); lock(330, 872, .55, C.orange); text('cryptogram: 9F26 · 7A1C…', 580, 882, { size: 30, font: 'Mono', color: C.ink }); }); }
  if (t > s.at('never leaves the chip')) tag('🔑 key never leaves the chip', 540, 990, C.orange, fade(t, s.at('never leaves the chip'), .3), 26);
  if (t > s.at('copies her card number')) { const k = pop(t, s.at('copies her card number'), .3); scaled(860, 760, k * .5, () => payCard(860, 760, 1, '#8a7f6e', 'COPY')); cross(860, 760, pop(t, s.at('still cant'), .3) * 1.4, C.red); }
  devTag('EMV · one-time cryptogram per payment', 540, 1090, fade(t, s.at('called emv'), .3), C.orange);
}).fx('wakes up', { sfx: 'sparkle' }).fx('the amount', { sfx: 'pop' }).fx('a random number', { sfx: 'pop' }).fx('a counter', { sfx: 'pop' }).fx('signs all of that', { sfx: 'boom', gain: .5 }).fx('still cant', { sfx: 'buzz', gain: .6 });

// 3 acquirer
S('the terminal sends', T(['STOP 1: ', ['THE ACQUIRER', C.cyan]]), (t, s) => {
  pos(220, 780, .8, () => text('€4.00', 0, -78, { size: 30, font: 'InterX', color: '#1f1b16' }));
  arrow(320, 760, 600, 760, eInOut(p(t, s.at('sends the request'), .8)), C.cyan, { t, label: 'can she pay?', labelSize: 26 });
  place(760, 760, "CAFÉ'S BANK", C.cyan, pop(t, s.at('cafes bank'), .35));
  stamp('ACQUIRER', 760, 960, p(t, s.at('called the acquirer'), .3), C.cyan, { size: 56, rot: -6 });
}).fx('sends the request', { sfx: 'whoosh' }).fx('called the acquirer', { sfx: 'ding' });

// 4 network
S('the cafes bank has never', T(['STOP 2: ', ['THE NETWORK', C.purple]]), (t, s) => {
  place(220, 640, "CAFÉ'S BANK", C.cyan);
  if (t > s.at('never heard of hodan')) text('Hodan? 🤷', 220, 540, { size: 36, font: 'InterX', color: C.ink, alpha: fade(t, s.at('never heard of hodan'), .3) });
  if (t > s.at('her card number')) {
    const k = pop(t, s.at('her card number'), .35);
    scaled(540, 820, k, () => { tag('4021 …  → starts with 4', 540, 820, C.ink, 1, 30); });
  }
  place(820, 620, 'VISA', C.purple, pop(t, s.at('visa or mastercard'), .3), 'network');
  place(820, 760, 'MASTERCARD', C.dim, pop(t, s.at('or mastercard'), .3), 'network');
  arrow(350, 640, 690, 620, eInOut(p(t, s.at('passes the request along'), .8)), C.purple, { t });
}).fx('never heard of hodan', { sfx: 'pop' }).fx('visa or mastercard', { sfx: 'pop' }).fx('passes the request along', { sfx: 'whoosh' });

// 5 ISO 8583
S('banks and card networks talk', T(['THE ', ['1987', C.orange], ' LANGUAGE']), (t, s) => {
  const k = pop(t, s.at('called iso'), .35);
  scaled(540, 720, k, () => {
    box(540, 720, 880, 330, C.ink, { glow: 0, r: 16, lw: 4 });
    text('ISO 8583 message', 140, 590, { size: 30, font: 'InterX', color: C.orange, align: 'left' });
    const rows = [['MTI', '0100', 'zero one hundred'], ['PAN', '4021 •••• •••• 9917', 'zero one hundred'], ['AMOUNT', '000000000400 (€4.00)', 'can this card pay'], ['CRYPTO', '9F26 7A1C…', 'can this card pay']];
    rows.forEach(([a, b, ph], i) => { const y = 650 + i * 58, a2 = fade(t, s.at(ph) + i * .25, .2); text(a, 140, y, { size: 28, font: 'Mono', color: C.dim, align: 'left', alpha: a2 }); text(b, 340, y, { size: 28, font: 'Mono', color: C.ink, align: 'left', alpha: a2 }); });
  });
  tag('older than most developers', 540, 970, C.orange, fade(t, s.at('older than most developers'), .3), 28);
  devTag('MTI 0100 = authorization request', 540, 1070, fade(t, s.at('zero one hundred'), .3), C.orange);
}).fx('called iso', { sfx: 'type' }).fx('older than most developers', { sfx: 'pop' }).fx('can this card pay', { sfx: 'ding', gain: .6 });

// 6 issuer + three checks
S('the network routes it', T(['STOP 3: ', ['HER BANK', C.blue]]), (t, s) => {
  place(540, 580, "HODAN'S BANK", C.blue, pop(t, s.at('hodans own bank'), .35), 'issuer · back home');
  const checks = [['Is the chip code real?', 'is the chips code'], ['Enough money?', 'enough money'], ['Does this look like Hodan?', 'look like hodan']];
  checks.forEach(([q, ph], i) => {
    const k = pop(t, s.at(ph), .3), y = 760 + i * 96;
    scaled(540, y, k, () => { box(540, y, 760, 76, C.blue, { glow: 0, r: 12, lw: 3 }); text(`${i + 1}. ${q}`, 200, y + 2, { size: 32, font: 'InterB', color: C.ink, align: 'left' }); check(880, y, .7, C.green); });
  });
  if (t > s.at('in milliseconds')) tag('⏱ milliseconds', 860, 660, C.blue, fade(t, s.at('in milliseconds'), .3), 24);
}).fx('three checks', { sfx: 'pop' }).fx('is the chips code', { sfx: 'tick' }).fx('enough money', { sfx: 'tick' }).fx('look like hodan', { sfx: 'tick' });

// 7 fraud model
S('that last check', T(['THE ', ['FRAUD', C.red], ' MODEL']), (t, s) => {
  const items = [['✈ flight booked', 'booked a flight', C.green, .1], ['☕ coffee abroad', 'a coffee abroad', C.green, .15], ['📺 TV, 3rd country, 1 h later', 'a television', C.red, .92]];
  let risk = 0;
  items.forEach(([lab, ph, col, r], i) => { const tt = s.at(ph); const k = pop(t, tt, .3); if (t > tt) risk = r; scaled(330, 600 + i * 110, k, () => tag(lab, 330, 600 + i * 110, col, 1, 28)); });
  meter(780, 720, 340, risk, risk > .5 ? C.red : C.green, 'risk score');
  text(Math.round(risk * 100) + '%', 780, 790, { size: 44, font: 'InterX', color: risk > .5 ? C.red : C.green });
  stamp('SUSPICIOUS', 780, 900, p(t, s.at('suspicious'), .3), C.red, { size: 52, rot: -6 });
  if (t > s.at('blocked')) tag('💳 card blocked while travelling', 540, 1040, C.ink, fade(t, s.at('blocked'), .3), 28);
}).fx('makes sense', { sfx: 'ding', gain: .6 }).fx('suspicious', { sfx: 'alarm', shake: 10, flash: C.red });

// 8 approved + stand-in
S('the answer goes back', T(['0110: ', ['APPROVED', C.green]]), (t, s) => {
  place(220, 640, "HODAN'S BANK", C.blue); place(540, 640, 'NETWORK', C.purple); place(860, 640, "CAFÉ'S BANK", C.cyan);
  arrow(330, 720, 430, 720, eInOut(p(t, s.at('goes back'), .5)), C.green, {}); arrow(650, 720, 750, 720, eInOut(p(t, s.at('goes back') + .4, .5)), C.green, {});
  stamp('APPROVED', 540, 830, p(t, s.at('approved'), .3), C.green, { size: 70, rot: -5 });
  if (t > s.at('bank is down')) {
    cross(220, 640, pop(t, s.at('bank is down'), .3) * 1.4, C.red);
    tag('network says yes for small amounts', 540, 980, C.purple, fade(t, s.at('step in'), .3), 26);
  }
  devTag('stand-in processing', 540, 1070, fade(t, s.at('standin processing'), .3), C.purple);
}).fx('approved', { sfx: 'ding' }).fx('bank is down', { sfx: 'glitch' }).fx('standin processing', { sfx: 'pop' });

// 9 the twist: no money moved
S('now heres the plot twist', T(['PLOT TWIST: ', ['NO MONEY', C.red], ' MOVED']), (t, s) => {
  stamp('€0 MOVED', 540, 600, p(t, s.at('no money has moved'), .3), C.red, { size: 80, rot: -6 });
  if (t > s.at('promised the cafe')) { const k = pop(t, s.at('promised the cafe'), .35); scaled(540, 780, k, () => { box(540, 780, 640, 130, C.ink, { glow: 0, r: 8, lw: 3 }); text('IOU €4.00 — Hodan\'s bank', 540, 770, { size: 34, font: 'InterX', color: C.ink }); text('promise to pay', 540, 812, { size: 24, font: 'InterB', color: C.dim }); }); }
  if (t > s.at('in batches')) tag('💶 real money: batches, within days', 540, 930, C.green, fade(t, s.at('in batches'), .3), 26);
  if (t > s.at('says pending')) tag('your app: PENDING', 540, 1030, C.orange, fade(t, s.at('says pending'), .3), 30);
}).fx('no money has moved', { sfx: 'boom', shake: 14 }).fx('promised the cafe', { sfx: 'pop' }).fx('says pending', { sfx: 'ding' });

// 10 home-currency trap
S('and heres a bonus trap', T(['BONUS ', ['TRAP', C.orange]]), (t, s) => {
  pos(330, 790, 1.2, () => { text('Pay in', 0, -98, { size: 18, font: 'InterB', color: '#1f1b16' }); text('EUR  or  USD?', 0, -64, { size: 18, font: 'InterX', color: '#1f1b16' }); });
  if (t > s.at('sounds helpful')) tag('sounds helpful…', 780, 600, C.ink, fade(t, s.at('sounds helpful'), .3), 28);
  if (t > s.at('extra markup')) { const k = pop(t, s.at('extra markup'), .35); scaled(780, 740, k, () => { box(780, 740, 380, 130, C.red, { glow: 0, r: 12, lw: 4 }); text('home currency', 780, 715, { size: 26, font: 'InterB', color: C.dim }); text('+ markup', 780, 760, { size: 40, color: C.red }); }); }
  if (t > s.at('local currency is cheaper')) { const k = pop(t, s.at('local currency is cheaper'), .35); scaled(780, 900, k, () => { box(780, 900, 380, 130, C.green, { glow: 0, r: 12, lw: 4 }); text('local currency', 780, 875, { size: 26, font: 'InterB', color: C.dim }); text('✓ cheaper', 780, 920, { size: 40, color: C.green }); }); }
  devTag('DCC: dynamic currency conversion', 540, 1070, fade(t, s.at('extra markup'), .3), C.orange);
}).fx('extra markup', { sfx: 'buzz' }).fx('local currency is cheaper', { sfx: 'cash' });

// 11 verdict
S('approved means your bank promised', T(['THE ', ['VERDICT', C.green]]), (t, s) => {
  const q = s.at('did you know');
  if (t < q) {
    [['APPROVED = a promise', C.green, 'approved means'], ['PAID = days later', C.blue, 'paid comes later'], ['ABROAD → local currency', C.orange, 'pick the local']].forEach(([lab, col, ph], i) => {
      const k = pop(t, s.at(ph), .35);
      scaled(540, 620 + i * 150, k, () => { box(540, 620 + i * 150, 860, 120, col, { glow: 0, r: 16, lw: 5 }); text(lab, 540, 622 + i * 150, { size: 42, color: C.ink }); });
    });
    return;
  }
  scaled(540, 680, pop(t, q), () => { text('KNEW THE HOME', 540, 620, { size: 76 }); text('CURRENCY TRAP?', 540, 720, { size: 82, color: C.orange }); });
  badge('YES', 380, 950, p(t, s.at('yes or no'), .3), C.green, 60);
  badge('NO', 700, 950, p(t, s.at('or no'), .3), C.red, 60);
}).fx('approved means', { sfx: 'pop' }).fx('paid comes later', { sfx: 'pop' }).fx('pick the local', { sfx: 'pop' }).fx('did you know', { sfx: 'boom', gain: .7, shake: 8 });
