// EP1: The second blue tick (WhatsApp read receipts). Characters: Leila -> Omar.
useStyle('chat');
const GREY = '#9aa3b2', BLUE = '#4fc3ff';
function ticks(x, y, s, n, color) {
  X.save(); X.translate(x, y); X.scale(s, s); X.strokeStyle = color; X.lineWidth = 7; X.lineCap = 'round'; X.lineJoin = 'round'; glow(color, color === BLUE ? 16 : 0);
  for (let i = 0; i < n; i++) { const o = i * 18; X.beginPath(); X.moveTo(-26 + o, 0); X.lineTo(-12 + o, 14); X.lineTo(16 + o, -16); X.stroke(); }
  X.restore();
}
function bubble(x, y, msg, a, o = {}) {
  alpha(a, () => scaled(x, y, .7 + .3 * eBack(clamp(a)), () => {
    const w = Math.max(220, measure(msg, 34, 'InterB') + 120);
    rr(x - w / 2, y - 40, w, 80, 22); X.fillStyle = o.fill || '#1f5c46'; X.fill();
    text(msg, x - w / 2 + 28, y + 2, { size: 34, font: 'InterB', color: C.ink, align: 'left' });
    if (o.ticks) ticks(x + w / 2 - 52, y + 6, .8, o.ticks, o.tickColor || GREY);
    if (o.lock) lock(x - w / 2 - 6, y - 40, .45, C.yellow);
  }));
}
function chatPhone(x, y, s, color, draw) { phone(x, y, s, color, draw); }

episode({
  num: 1, style: 'chat',
  bodyStart: 'leila texts omar',
  cover: T(['HOW DOES WHATSAPP'], ['KNOW YOU ', ['READ', BLUE], ' IT?']),
  intro: {
    ask: 'have you ever asked', nobody: 'almost nobody',
    from: 'your brain', time: '2:14 AM', stamp: 'ALMOST NOBODY ASKS',
    question: [['how does it actually', C.ink, 80], ['KNOW I read it??', BLUE, 104], ['(my phone was OFF)', C.red, 60]],
  },
  introArt: (t) => {
    phone(540, 790, 1.7, C.cyan, () => {
      text('Omar', 0, -100, { size: 18, font: 'InterX', color: C.dim });
      rr(-60, -60, 120, 44, 12); X.fillStyle = '#1f5c46'; X.fill();
      text('are you up?', -48, -37, { size: 14, font: 'InterB', color: C.ink, align: 'left' });
      const blue = (t % 3) > 1.2;
      ticks(42, 4, .5, 2, blue ? BLUE : GREY);
    });
  },
  steps: [
    { label: 'SENT', note: '✓ server has it', color: GREY, at: 'leila sees one grey tick' },
    { label: 'DELIVERED', note: '✓✓ phone has it', color: C.cyan, at: 'second grey tick' },
    { label: 'READ', note: '✓✓ eyes on it', color: BLUE, at: 'both ticks turn blue' },
    { label: 'METADATA', note: 'when · who', color: C.red, at: 'heres the part most people miss' },
  ],
  verdict: 'so one grey tick',
  keys: ['locked', 'tick', 'ticks', 'receipt', 'receipts', 'groups', 'thirty', 'habits', 'deal'],
  drops: [],
});

const LX = 230, OX = 850, SY = 800;
// 1 the lock
S('leila texts omar', T([['STEP 0: ', C.yellow], 'LOCK IT']), (t, s) => {
  stick(90, 860, .9, C.ink, 'LEILA', t); stick(990, 860, .9, C.ink, 'OMAR', t);
  phone(LX, SY, 1, C.cyan, null); phone(OX, SY, 1, C.dim, null);
  bubble(LX + 40, 600, 'are you up?', p(t, s.at('are you up'), .3), { lock: t > s.at('gets locked') });
  if (t > s.at('gets locked')) { const k = pop(t, s.at('gets locked')); scaled(540, 800, k, () => lock(540, 800, 1.3, C.yellow)); }
  devTag('end-to-end encryption · Signal Protocol', 540, 1060, fade(t, s.at('signal protocol'), .3), C.yellow);
  if (t > s.at('only omars phone')) { const k = pop(t, s.at('only omars phone')); scaled(OX, 600, k, () => { text('🔑', OX, 600, { size: 70, font: 'InterX' }); text('only key', OX, 660, { size: 26, font: 'Mono', color: C.yellow }); }); }
  if (t > s.at('not whatsapp')) { badge('WhatsApp ✗', 540, 960, p(t, s.at('not whatsapp'), .3), C.red, 30); }
}).fx('gets locked', { sfx: 'boom', gain: .6, shake: 6 }).fx('are you up', { sfx: 'pop' }).fx('only omars phone', { sfx: 'ding', gain: .6 }).fx('not whatsapp', { sfx: 'buzz', gain: .5 });

// 2 one open pipe
S('her phone keeps one connection', T(['ONE ', ['OPEN', C.cyan], ' PIPE']), (t, s) => {
  phone(LX, SY, 1, C.cyan, null); server(OX, SY, 1, C.purple, t, 'WHATSAPP SERVER');
  const k = p(t, s.at('her phone keeps'), .8);
  X.save(); glow(C.cyan, 20); X.strokeStyle = C.cyan; X.lineWidth = 16; X.globalAlpha = .35 * k; X.beginPath(); X.moveTo(LX + 80, SY - 20); X.lineTo(LX + 80 + (OX - 110 - LX - 80) * k, SY - 20); X.stroke(); X.restore();
  if (t > s.at('all the time')) text('always connected', 540, 700, { size: 30, font: 'InterB', color: C.cyan, alpha: fade(t, s.at('all the time'), .3) });
  const m = eInOut(p(t, s.at('the locked message goes'), 1.4));
  if (m > 0) { const x = lerp(LX + 80, OX - 120, m); lock(x, SY - 20, .45, C.yellow); }
  if (t > s.at('unique id')) badge('id: 3EB0C4…', 540, 900, p(t, s.at('unique id'), .3), C.yellow, 30);
  if (t > s.at('tracking number')) text('📦  like a tracking number', 540, 980, { size: 34, font: 'InterB', alpha: fade(t, s.at('tracking number'), .3) });
  devTag('persistent socket · Noise Protocol', 540, 1070, fade(t, s.at('all the time'), .3), C.cyan);
}).fx('the locked message goes', { sfx: 'whoosh' }).fx('unique id', { sfx: 'pop' });

// 3 one grey tick
S('the moment the server has it', T([['✓ ', GREY], 'ONE GREY TICK']), (t, s) => {
  phone(LX, SY, 1, C.cyan, () => { rr(-62, -40, 124, 40, 10); X.fillStyle = '#1f5c46'; X.fill(); if (t > s.at('one grey tick')) ticks(40, -20, .45, 1, GREY); });
  server(OX, SY, 1, C.purple, t, 'SERVER');
  check(OX, 600, pop(t, s.at('server has it'), .35) * 1.6, C.green);
  scaled(540, 780, pop(t, s.at('one grey tick'), .4), () => ticks(540, 780, 3.2, 1, GREY));
  if (t > s.at('thats all')) text('= "the server got it"', 540, 1000, { size: 46, color: C.ink, alpha: fade(t, s.at('thats all'), .3) });
}).fx('one grey tick', { sfx: 'ding' });

// 4 offline + post office
S('but omars phone is off', T(['OMAR IS ', ['OFFLINE', C.red]]), (t, s) => {
  server(LX + 30, SY, 1, C.purple, t, 'SERVER');
  phone(OX, SY, 1, '#30343e', () => text('OFF', 0, 0, { size: 34, font: 'InterX', color: C.dim }));
  const kq = pop(t, s.at('it holds it'), .35);
  scaled(560, 620, kq, () => { box(560, 620, 300, 90, C.orange, { label: 'OFFLINE QUEUE', size: 30, font: 'InterX' }); lock(560, 700, .4, C.yellow); });
  if (t > s.at('post office') && t < s.at('it holds it') + .5) scaled(560, 620, pop(t, s.at('post office'), .35), () => text('📦 🏤', 560, 620, { size: 90, font: 'InterX' }));
  if (t > s.at('thirty days')) badge('kept up to 30 days', 560, 960, p(t, s.at('thirty days'), .3), C.orange, 32);
  if (t > s.at('deleted')) badge('then deleted 🗑', 560, 1040, p(t, s.at('deleted'), .3), C.red, 28);
}).fx('it holds it', { sfx: 'pop' }).fx('thirty days', { sfx: 'tick' }).fx('deleted', { sfx: 'buzz', gain: .5 });

// 5 wake up
S('in the morning', T(['THE ', ['WAKE-UP', C.yellow]]), (t, s) => {
  server(LX + 30, SY, 1, C.purple, t, 'SERVER');
  const on = t > s.at('turns his phone on');
  phone(OX, SY, 1, on ? C.cyan : '#30343e', () => { if (!on) text('OFF', 0, 0, { size: 34, font: 'InterX', color: C.dim }); });
  text('☀', 860, 540, { size: 90, font: 'InterX', color: C.yellow, alpha: fade(t, s.t0, .4), glow: 20 });
  if (t > s.at('push service')) { const k = eInOut(p(t, s.at('push service'), .8)); text('🔔', lerp(540, OX, k), lerp(560, SY - 160, k), { size: 60, font: 'InterX' }); devTag('APNs (Apple) · FCM (Google)', 540, 1060, fade(t, s.at('push service'), .3), C.yellow); }
  if (t > s.at('pulls down')) { const k = eInOut(p(t, s.at('pulls down'), 1)); lock(lerp(LX + 120, OX - 90, k), SY - 20, .45, C.yellow); }
}).fx('turns his phone on', { sfx: 'pop' }).fx('push service', { sfx: 'ding', gain: .7 }).fx('pulls down', { sfx: 'whoosh' });

// 6 delivered
S('now omars phone sends', T([['✓✓ ', C.cyan], 'DELIVERED']), (t, s) => {
  phone(LX, SY, 1, C.cyan, () => { rr(-62, -40, 124, 40, 10); X.fillStyle = '#1f5c46'; X.fill(); ticks(36, -20, .45, t > s.at('second grey tick') ? 2 : 1, GREY); });
  server(540, SY, .8, C.purple, t, null); phone(OX, SY, 1, C.cyan, null);
  const a1 = eInOut(p(t, s.at('sends a tiny message back'), .9));
  arrow(OX - 90, SY - 60, 640, SY - 60, a1, C.cyan, { t, label: 'ACK 3EB0C4', labelSize: 24 });
  const a2 = eInOut(p(t, s.at('passes it on'), .9));
  arrow(440, SY - 60, LX + 90, SY - 60, a2, C.cyan, { t });
  if (t > s.at('got it')) text('"got it"', OX, 600, { size: 46, color: C.cyan, alpha: fade(t, s.at('got it'), .2) });
  if (t > s.at('second grey tick')) scaled(540, 1000, pop(t, s.at('second grey tick')), () => ticks(540, 1000, 2.4, 2, GREY));
  stamp('NOT SEEN YET', 540, 590, p(t, s.at('not that he saw it'), .3), C.orange, { size: 56, rot: -6 });
  devTag('delivery receipt → message id', 540, 1090, fade(t, s.at('pointing at'), .3), C.cyan);
}).fx('sends a tiny message back', { sfx: 'whoosh' }).fx('passes it on', { sfx: 'whoosh', gain: .6 }).fx('second grey tick', { sfx: 'ding' }).fx('not that he saw it', { sfx: 'boom', gain: .5, shake: 6 });

// 7 read
S('then omar opens the chat', T([['✓✓ ', BLUE], ['READ', BLUE]]), (t, s) => {
  const blue = t > s.at('turn blue');
  phone(LX, SY, 1, C.cyan, () => { rr(-62, -40, 124, 40, 10); X.fillStyle = '#1f5c46'; X.fill(); ticks(36, -20, .45, 2, blue ? BLUE : GREY); });
  server(540, SY, .8, C.purple, t, null);
  phone(OX, SY, 1, C.cyan, () => { text('👀', 0, 0, { size: 50, font: 'InterX', alpha: fade(t, s.at('opens the chat'), .3) }); });
  const a1 = eInOut(p(t, s.at('one more tiny receipt'), 1.2));
  arrow(OX - 90, SY - 60, LX + 90, SY - 60, a1, BLUE, { t, label: 'READ 3EB0C4', labelSize: 24 });
  if (blue) scaled(540, 1000, pop(t, s.at('turn blue')), () => ticks(540, 1000, 2.6, 2, BLUE));
}).fx('one more tiny receipt', { sfx: 'whoosh' }).fx('turn blue', { sfx: 'boom', flash: BLUE, shake: 8, gain: .7 });

// 8 receipts not guesses
S('so the ticks arent', T(['RECEIPTS,'], ['NOT ', ['GUESSES', C.yellow]]), (t, s) => {
  const rows = [[1, GREY, 'from the SERVER'], [2, GREY, "from THEIR phone"], [2, BLUE, "from THEIR eyes"]];
  rows.forEach(([n, col, lab], i) => {
    const k = pop(t, s.t0 + .3 + i * .35);
    scaled(540, 620 + i * 150, k, () => { box(540, 620 + i * 150, 820, 120, col, { glow: 10 }); ticks(240, 625 + i * 150, 1.3, n, col); text(lab, 600, 622 + i * 150, { size: 40, font: 'InterX', color: C.ink }); });
  });
}).fx(0, { sfx: 'pop' });

// 9 metadata (the twist)
S('now heres the part most people miss', T(['THE PART PEOPLE'], [['MISS', C.red]]), (t, s) => {
  server(540, 660, 1, C.purple, t, null);
  lock(540, 470 + 400, .0001, C.yellow);
  if (t > s.at('cant read')) badge('🔒 content: unreadable', 540, 860, p(t, s.at('cant read'), .3), C.green, 30);
  const items = [['WHEN you read', 'when you read'], ['WHO you talk to', 'who you talk to'], ['HOW OFTEN', 'how often']];
  items.forEach(([lab, ph], i) => badge(lab, 300 + i * 0 + (i - 1) * 0 + 540 - 300, 940 + i * 62, p(t, s.at(ph), .3), C.red, 28));
  stamp('METADATA', 540, 560, p(t, s.at('metadata'), .3), C.red, { size: 84, rot: -7 });
}, { }).fx(0, { sfx: 'boom', shake: 14, flash: C.red }).fx('metadata', { sfx: 'boom', gain: .8, shake: 10 });

// 10 the deal
S('you can turn off read receipts', T(['THE ', ['DEAL', C.yellow]]), (t, s) => {
  const off = t > s.at('stops sending');
  const k = eOut(p(t, s.at('stops sending'), .3));
  rr(390, 560, 300, 130, 65); X.fillStyle = off ? '#2a2e38' : C.green; X.fill();
  X.beginPath(); X.arc(lerp(625, 455, k), 625, 52, 0, 7); X.fillStyle = C.ink; X.fill();
  text('Read receipts', 540, 760, { size: 40, font: 'InterB', color: C.ink });
  if (t > s.at('stop seeing')) {
    const kk = p(t, s.at('stop seeing'), .6);
    text('YOU', 300, 900, { size: 44, color: C.ink }); text('THEM', 780, 900, { size: 44, color: C.ink });
    ticks(300, 980, 2, 2, kk > .5 ? GREY : BLUE); ticks(780, 980, 2, 2, kk > .5 ? GREY : BLUE);
    text('⇄', 540, 950, { size: 80, font: 'InterX', color: C.yellow });
  }
  devTag('Settings › Privacy › Read receipts', 540, 1080, fade(t, s.at('privacy settings'), .3), C.yellow);
}).fx('stops sending', { sfx: 'tick' }).fx('stop seeing', { sfx: 'buzz', gain: .5 });

// 11 exceptions
S('and there are two exceptions', T(['2 ', ['EXCEPTIONS', C.orange]]), (t, s) => {
  card(540, 640, 880, 190, C.orange, 'EXCEPTION 1', [['Group chats: receipts still on', C.ink]], pop(t, s.at('group chats')));
  card(540, 880, 880, 190, C.orange, 'EXCEPTION 2', [['Voice notes: "played" still shows', C.ink]], pop(t, s.at('voice message')));
}).fx('group chats', { sfx: 'pop' }).fx('voice message', { sfx: 'pop' });

// 12 group rule
S('in a group', T(['THE ', ['GROUP', C.cyan], ' RULE']), (t, s) => {
  const names = ['OMAR', 'SARA', 'ALI', 'MIA'];
  const tEvery = s.at('every single person');
  names.forEach((n, i) => {
    const x = 210 + i * 220, readT = tEvery - 1.2 + i * .45;
    stick(x, 700, .7, t > readT ? BLUE : C.dim, n, t + i);
  });
  scaled(540, 900, 1, () => ticks(540, 900, 2.4, 2, t > tEvery + .4 ? BLUE : GREY));
  if (t > s.at('tap info')) {
    const k = pop(t, s.at('tap info'));
    codeBlock(540, 920, 760, [[['Read by', C.cyan]], [['Omar  ', C.ink], ['08:02', C.dim]], [['Sara  ', C.ink], ['08:05', C.dim]]], C.cyan, k, t, s.at('tap info') + .2, 'MESSAGE INFO');
  }
}).fx('every single person', { sfx: 'ding' }).fx('tap info', { sfx: 'pop' });

// 13 verdict
S('so one grey tick', T(['THE ', ['VERDICT', C.green]]), (t, s) => {
  const q = s.at('did you know');
  if (t < q) {
    const rows = [[1, GREY, 'server has it', 'one grey tick'], [2, GREY, 'their phone has it', 'two grey ticks'], [2, BLUE, 'they opened it', 'two blue ticks']];
    rows.forEach(([n, col, lab, ph], i) => {
      const k = pop(t, s.at(ph));
      scaled(540, 620 + i * 150, k, () => { box(540, 620 + i * 150, 840, 120, col, { glow: 12 }); ticks(220, 625 + i * 150, 1.3, n, col); text(lab, 590, 622 + i * 150, { size: 42, font: 'InterX' }); });
    });
    return;
  }
  const k = pop(t, q);
  scaled(540, 680, k, () => { text('RECEIPTS IN', 540, 620, { size: 84 }); text('GROUPS?', 540, 730, { size: 100, color: BLUE, glow: 22 }); });
  badge('YES', 380, 950, p(t, s.at('yes or no'), .3), C.green, 60);
  badge('NO', 700, 950, p(t, s.at('or no'), .3), C.red, 60);
}).fx('one grey tick', { sfx: 'pop' }).fx('two grey ticks', { sfx: 'pop' }).fx('two blue ticks', { sfx: 'pop' }).fx('did you know', { sfx: 'boom', gain: .7, shake: 8 });
