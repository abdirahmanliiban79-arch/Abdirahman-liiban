// EP3: Why "forgot password" never sends your password. Character: Sara. Style: terminal.
useStyle('terminal');
const hexOf = (seed, n = 16) => Array.from({ length: n }, (_, i) => '0123456789abcdef'[Math.floor(rnd(seed * 13.7 + i * 3.1) * 16)]).join('');
const scramble = (t, t0, final) => t >= t0 + .6 ? final : final.split('').map((c, i) => '0123456789abcdef'[Math.floor(rnd(i + Math.floor(t * 30)) * 16)]).join('');
function hashBox(x, y, label, color, k = 1, t = 0) {
  scaled(x, y, k, () => {
    box(x, y, 250, 120, color, { glow: 14, r: 10 });
    text(label, x, y - 8, { size: 40, color });
    X.save(); X.strokeStyle = color; X.lineWidth = 3; X.globalAlpha = .6;
    for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; X.beginPath(); X.arc(x, y + 30, 14, a, a + 1.4); X.stroke(); }
    X.restore();
  });
}
function chip(s, x, y, color, a = 1, size = 32) {
  if (a <= 0) return;
  alpha(clamp(a), () => { const w = measure(s, size, 'Mono') + 36; rr(x - w / 2, y - 30, w, 60, 8); X.fillStyle = 'rgba(3,16,8,.95)'; X.fill(); X.lineWidth = 3; X.strokeStyle = color; X.stroke(); text(s, x, y + 1, { size, font: 'Mono', color }); });
}

episode({
  num: 3, style: 'terminal',
  bodyStart: 'sara signs up',
  cover: T(['WHY WON\'T IT'], ['SEND MY ', ['PASSWORD', C.green], '?']),
  intro: {
    ask: 'so why wont it', nobody: 'nobody asks this', find: 'the real answer',
    cmd: ['$ ask --everyone \\', '  "why not send my old password?"'],
    stamp: 'NOBODY ASKS THIS', run: './real_answer.sh',
    question: [['WHY NOT JUST', C.ink], ['SEND IT BACK?', C.green, 100]],
  },
  introArt: (t) => {
    phone(540, 790, 1.6, C.green, () => {
      text('Log in', 0, -90, { size: 22, font: 'InterX', color: C.ink });
      rr(-58, -60, 116, 30, 6); X.fillStyle = '#0c1d11'; X.fill(); text('sara@mail.com', 0, -44, { size: 12, font: 'Mono', color: C.dim });
      rr(-58, -20, 116, 30, 6); X.fillStyle = '#0c1d11'; X.fill(); text('••••••', 0, -4, { size: 16, font: 'Mono', color: C.dim });
      const blink = (t % 2) < 1;
      text('Forgot password?', 0, 40, { size: 14, font: 'InterB', color: blink ? C.yellow : C.green });
    });
  },
  steps: [
    { label: 'HASH', note: 'one-way blender', color: C.green, at: 'a hash function' },
    { label: 'COMPARE', note: 'scramble vs scramble', color: C.cyan, at: 'compares the two' },
    { label: 'SALT', note: 'random per user', color: C.yellow, at: 'its called a salt' },
    { label: 'SLOW HASH', note: 'argon2 · bcrypt', color: C.orange, at: 'slow on purpose' },
    { label: 'RESET LINK', note: 'one-time · expires', color: C.purple, at: 'puts it in a link' },
  ],
  verdict: 'if a website ever emails you',
  keys: ['hash', 'scramble', 'salt', 'oneway', 'blender', 'slow', 'billions', 'years', 'once', 'expires', 'red', 'flag', 'reuse'],
  drops: [],
});

// 1 sign up
S('sara signs up', T(['SARA ', ['SIGNS UP', C.green]]), (t, s) => {
  stick(170, 880, .9, C.ink, 'SARA', t);
  phone(560, 780, 1.25, C.green, () => {
    text('Create account', 0, -90, { size: 18, font: 'InterX', color: C.ink });
    rr(-60, -50, 120, 34, 6); X.fillStyle = '#0c1d11'; X.fill();
    const pw = 'sunflower22', n = Math.floor(clamp((t - s.at('the password')) / 1.2) * pw.length);
    text(pw.slice(0, n), -50, -32, { size: 14, font: 'Mono', color: C.green, align: 'left' });
    rr(-50, 10, 100, 34, 8); X.fillStyle = C.green; X.fill(); text('Sign up', 0, 28, { size: 14, font: 'InterX', color: '#031006' });
  });
  chip('password = "sunflower22"', 560, 1060, C.yellow, fade(t, s.at('sunflower22'), .3));
}).fx('sunflower22', { sfx: 'type' });

// 2 never stored -> hash
S('a wellbuilt app', T(['NEVER ', ['STORED', C.red]]), (t, s) => {
  const tH = s.at('a hash function');
  if (t < tH) {
    box(540, 760, 600, 220, C.dim, { r: 10 }); text('users table', 540, 690, { size: 30, font: 'Mono', color: C.dim });
    text('sunflower22', 540, 780, { size: 54, font: 'Mono', color: C.ink });
    if (t > s.at('does not save')) cross(540, 780, pop(t, s.at('does not save'), .3) * 2.6, C.red);
    stamp('NOT ANYWHERE', 540, 960, p(t, s.at('not anywhere'), .3), C.red, { size: 54, rot: -5 });
    return;
  }
  chip('sunflower22', 210, 640, C.ink, 1, 30);
  arrow(210, 690, 450, 760, eInOut(p(t, tH, .6)), C.green, { t });
  hashBox(540, 780, 'HASH()', C.green, pop(t, tH, .4), t);
  if (t > s.at('oneway blender')) text('a one-way blender', 540, 640, { size: 44, color: C.yellow, alpha: fade(t, s.at('oneway blender'), .3) });
  const tO = s.at('a long scramble');
  if (t > tO) { arrow(660, 800, 820, 900, eInOut(p(t, tO, .5)), C.green, { t }); chip(scramble(t, tO, hexOf(1, 14) + '…'), 760, 960, C.green, fade(t, tO + .3, .2), 30); }
  if (t > s.at('no way to turn')) { arrow(820, 1020, 300, 1020, eInOut(p(t, s.at('no way to turn'), .6)), C.red, { t }); cross(560, 1020, pop(t, s.at('no way to turn') + .6, .3), C.red); }
  devTag('store hash(password) — never the password', 540, 1100, fade(t, s.at('all the app keeps'), .3), C.green);
}).fx('does not save', { sfx: 'buzz', gain: .6 }).fx('not anywhere', { sfx: 'boom', shake: 8, gain: .6 }).fx('a hash function', { sfx: 'pop' }).fx('a long scramble', { sfx: 'glitch', gain: .6 });

// 3 login compare
S('when sara logs in', T(['LOGIN = ', ['COMPARE', C.cyan]]), (t, s) => {
  chip('typed: sunflower22', 300, 600, C.ink, 1, 28);
  hashBox(300, 780, 'HASH()', C.green, pop(t, s.at('blends whatever'), .4), t);
  const h = hexOf(1, 12);
  chip(h, 300, 960, C.green, fade(t, s.at('blends whatever') + .5, .3), 28);
  chip('stored: ' + h, 790, 960, C.dim, fade(t, s.at('compares the two'), .3), 24);
  if (t > s.at('compares the two')) text('=', 545, 960, { size: 70, font: 'Mono', color: C.cyan, alpha: fade(t, s.at('compares the two') + .4, .2) });
  if (t > s.at('if they match')) scaled(790, 740, pop(t, s.at('if they match'), .35), () => { check(790, 720, 2.2, C.green); text("she's in", 790, 830, { size: 50, color: C.green }); });
  devTag('the real password is never needed again', 540, 1100, fade(t, s.at('never needed'), .3), C.cyan);
}).fx('blends whatever', { sfx: 'whoosh' }).fx('if they match', { sfx: 'ding' });

// 4 same password, same scramble
S('but theres a problem', T(['SAME PASSWORD,'], ['SAME ', ['SCRAMBLE', C.red]]), (t, s) => {
  const names = ['ali', 'mia', 'tom', 'ana', 'leo'], h = hexOf(7, 12);
  const crack = s.at('crack one');
  names.forEach((n, i) => {
    const y = 560 + i * 74, k = pop(t, s.at('millions of people') + i * .12, .3);
    scaled(540, y, k, () => {
      const red = t > crack + .3 + i * .12;
      rr(150, y - 30, 780, 60, 6); X.fillStyle = red ? 'rgba(255,90,90,.15)' : 'rgba(3,16,8,.9)'; X.fill();
      text(n, 180, y, { size: 30, font: 'Mono', color: C.ink, align: 'left' });
      text('123456', 330, y, { size: 30, font: 'Mono', color: C.dim, align: 'left' });
      text(h, 900, y, { size: 30, font: 'Mono', color: red ? C.red : C.green, align: 'right' });
    });
  });
  if (t > s.at('huge lists')) chip('precomputed: "123456" → ' + h.slice(0, 6) + '…', 540, 970, C.orange, fade(t, s.at('huge lists'), .3), 28);
  stamp('CRACKED ×5', 540, 1060, p(t, crack + 1, .3), C.red, { size: 50, rot: -5 });
}).fx('same scramble', { sfx: 'tick' }).fx('huge lists', { sfx: 'pop' }).fx('crack one', { sfx: 'alarm', shake: 10, flash: C.red });

// 5 salt
S('so before blending', T(['ADD ', ['SALT', C.yellow]]), (t, s) => {
  const tS = s.at('called a salt');
  chip('123456', 230, 600, C.ink, 1, 30);
  chip('+ salt: ' + hexOf(3, 6), 230, 680, C.yellow, pop(t, s.at('a random value'), .3), 28);
  hashBox(560, 640, 'HASH()', C.green, 1, t);
  if (t > s.at('sara and a stranger')) {
    const k = fade(t, s.at('sara and a stranger'), .3);
    alpha(k, () => {
      text('sara', 180, 860, { size: 32, font: 'Mono', color: C.ink, align: 'left' }); text('123456', 300, 860, { size: 30, font: 'Mono', color: C.dim, align: 'left' });
      text(hexOf(11, 12), 900, 860, { size: 30, font: 'Mono', color: C.green, align: 'right' });
      text('stranger', 180, 930, { size: 32, font: 'Mono', color: C.ink, align: 'left' }); text('123456', 360, 930, { size: 30, font: 'Mono', color: C.dim, align: 'left' });
      text(hexOf(29, 12), 900, 930, { size: 30, font: 'Mono', color: C.cyan, align: 'right' });
    });
    if (t > s.at('completely different')) text('≠', 960, 895, { size: 70, font: 'Mono', color: C.yellow });
  }
  stamp('NOT SECRET', 820, 560, p(t, s.at('isnt even secret'), .3), C.yellow, { size: 44, rot: 6 });
  devTag('salt is stored right next to the hash', 540, 1060, fade(t, s.at('stored right next'), .3), C.yellow);
}).fx('a random value', { sfx: 'pop' }).fx('called a salt', { sfx: 'ding' }).fx('completely different', { sfx: 'sparkle' }).fx('isnt even secret', { sfx: 'boom', gain: .5 });

// 6 the fast-hash trap
S('now heres where a lot', T(['THE ', ['FAST', C.red], ' HASH TRAP']), (t, s) => {
  chip('SHA-256', 540, 580, C.purple, pop(t, s.at('sha256'), .3), 40);
  if (t > s.at('designed to be fast')) text('⚡ designed to be FAST', 540, 680, { size: 44, color: C.yellow, alpha: fade(t, s.at('designed to be fast'), .3) });
  card(300, 830, 400, 150, C.green, 'FILES', [['✓ great', C.green]], pop(t, s.at('checking files'), .35));
  card(780, 830, 400, 150, C.red, 'PASSWORDS', [['✗ terrible', C.red]], pop(t, s.at('terrible for passwords'), .35));
  if (t > s.at('gaming graphics card')) {
    const k = pop(t, s.at('gaming graphics card'), .35);
    scaled(540, 1010, k, () => { box(540, 1010, 760, 100, C.orange, { glow: 14, r: 10 }); const n = Math.floor((t - s.at('gaming graphics card')) * 1.7e9) + 1e9; text('GPU guesses: ' + n.toLocaleString('en-US'), 540, 1012, { size: 34, font: 'Mono', color: C.orange }); });
  }
}).fx('sha256', { sfx: 'pop' }).fx('terrible for passwords', { sfx: 'buzz' }).fx('gaming graphics card', { sfx: 'alarm', shake: 10, flash: C.orange });

// 7 slow on purpose
S('password hashing functions', T([['SLOW', C.orange], ' ON PURPOSE']), (t, s) => {
  [['bcrypt', 'bcrypt'], ['scrypt', 'scrypt'], ['Argon2', 'argon2']].forEach(([n, ph], i) => {
    const x = 220 + i * 320;
    chip(n, x, 600, i === 2 ? C.green : C.orange, pop(t, s.at(ph), .3), 38);
  });
  if (t > s.at('recommend first')) chip('★ recommended first', 860, 680, C.green, fade(t, s.at('recommend first'), .3), 24);
  if (t > s.at('one login')) { meter(540, 820, 760, clamp((t - s.at('one login')) / 1.2) * .35, C.cyan, 'one login: ~0.3 s · you never notice'); }
  if (t > s.at('billions of guesses')) meter(540, 960, 760, clamp((t - s.at('billions of guesses')) / 2.5), C.red, 'attacker: billions of guesses');
  stamp('HOURS → YEARS', 540, 1070, p(t, s.at('into years'), .3), C.orange, { size: 52, rot: -4 });
}).fx('bcrypt', { sfx: 'pop' }).fx('scrypt', { sfx: 'pop' }).fx('argon2', { sfx: 'pop' }).fx('into years', { sfx: 'boom', shake: 10, gain: .7 });

// 8 nothing to send
S('so when sara forgets', T(['NOTHING ', ['TO SEND', C.red]]), (t, s) => {
  box(540, 760, 420, 320, C.dim, { r: 14 }); text('her password', 540, 640, { size: 30, font: 'Mono', color: C.dim });
  text('∅', 540, 790, { size: 160, font: 'Mono', color: C.dim });
  stamp("DOESN'T HAVE IT", 540, 990, p(t, s.at('doesnt have it'), .3), C.red, { size: 56, rot: -6 });
}).fx('doesnt have it', { sfx: 'boom', shake: 10 });

// 9 reset link
S('instead it creates', T(['THE ', ['RESET LINK', C.purple]]), (t, s) => {
  const tok = hexOf(42, 20);
  chip('token = ' + scramble(t, s.at('a long random code'), tok), 540, 570, C.purple, pop(t, s.at('a long random code'), .3), 28);
  if (t > s.at('emails it to her')) {
    const k = pop(t, s.at('emails it to her'), .35);
    scaled(540, 760, k, () => { box(540, 760, 820, 200, C.cyan, { r: 12 }); text('✉  Reset your password', 180, 700, { size: 32, font: 'InterX', color: C.ink, align: 'left' }); text('app.com/reset?t=' + tok.slice(0, 10) + '…', 180, 770, { size: 28, font: 'Mono', color: C.cyan, align: 'left' }); });
  }
  if (t > s.at('stores only a hash')) chip('db keeps: hash(token)', 540, 920, C.green, fade(t, s.at('stores only a hash'), .3), 26);
  if (t > s.at('expires in minutes')) { const left = Math.max(0, 900 - Math.floor((t - s.at('expires in minutes')) * 60)); chip(`expires ${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`, 300, 1010, C.orange, 1, 28); }
  if (t > s.at('exactly once')) chip('uses left: ' + (t > s.at('exactly once') + .6 ? 0 : 1), 780, 1010, C.red, 1, 28);
}).fx('a long random code', { sfx: 'type' }).fx('emails it to her', { sfx: 'whoosh' }).fx('expires in minutes', { sfx: 'tick' }).fx('exactly once', { sfx: 'ding' });

// 10 no account leaks
S('a good app also says', T(['SAY ', ['NOTHING', C.cyan]]), (t, s) => {
  const k = pop(t, s.at('if an account exists'), .35);
  scaled(540, 640, k, () => { box(540, 640, 900, 170, C.cyan, { r: 12 }); text('"If an account exists for that email,', 540, 610, { size: 30, font: 'InterB', color: C.ink }); text("we've sent a link.\"", 540, 660, { size: 30, font: 'InterB', color: C.ink }); });
  if (t > s.at('even when theres no account')) { chip('exists ✓ → same message', 540, 830, C.green, fade(t, s.at('even when'), .3), 28); chip('no account ✗ → same message', 540, 910, C.green, fade(t, s.at('no account') + .3, .3), 28); }
  devTag('stops account enumeration', 540, 1040, fade(t, s.at('the reset form'), .3), C.cyan);
}).fx('if an account exists', { sfx: 'pop' }).fx('the reset form', { sfx: 'ding', gain: .6 });

// 11 log out everywhere
S('and after the reset', T(['LOG OUT ', ['EVERYWHERE', C.yellow]]), (t, s) => {
  const tO = s.at('log you out');
  [[260, 'phone'], [540, 'laptop'], [820, 'tablet']].forEach(([x, n], i) => {
    const off = t > tO + i * .3;
    box(x, 760, 220, 180, off ? C.dim : C.green, { r: 14 });
    text(n, x, 720, { size: 28, font: 'Mono', color: C.ink });
    text(off ? 'logged out' : 'session ✓', x, 790, { size: 26, font: 'Mono', color: off ? C.red : C.green });
  });
  stamp('JUST IN CASE', 540, 990, p(t, s.at('just in case'), .3), C.yellow, { size: 52, rot: -4 });
}).fx('log you out', { sfx: 'glitch' }).fx('just in case', { sfx: 'pop' });

// 12 verdict
S('if a website ever emails you', T(['THE ', ['RED FLAG', C.red]]), (t, s) => {
  const q = s.at('has a site ever');
  if (t < q) {
    const k = pop(t, s.t0 + .2, .35);
    scaled(540, 650, k, () => { box(540, 650, 840, 200, C.red, { r: 12, glow: 20 }); text('✉  Your password is:', 170, 610, { size: 34, font: 'InterX', color: C.ink, align: 'left' }); text('sunflower22', 170, 680, { size: 40, font: 'Mono', color: C.red, align: 'left' }); });
    text('🚩', 900, 540, { size: 90, font: 'InterX', alpha: fade(t, s.at('red flag'), .2) });
    if (t > s.at('can be read')) chip('stored readable → leaked if hacked', 540, 850, C.orange, fade(t, s.at('can be read'), .3), 28);
    if (t > s.at('change that password')) chip('change it · never reuse it', 540, 940, C.green, fade(t, s.at('change that password'), .3), 34);
    return;
  }
  scaled(540, 680, pop(t, q), () => { text('EVER GOT YOUR', 540, 620, { size: 80 }); text('PASSWORD BY EMAIL?', 540, 720, { size: 74, color: C.red, glow: 18 }); });
  badge('YES', 380, 950, p(t, s.at('yes or no'), .3), C.green, 60);
  badge('NO', 700, 950, p(t, s.at('or no'), .3), C.red, 60);
}).fx('red flag', { sfx: 'alarm', shake: 12, flash: C.red }).fx('change that password', { sfx: 'ding' }).fx('has a site ever', { sfx: 'boom', gain: .7, shake: 8 });
