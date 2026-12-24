// EP12 v2: "The number one trending AI skill was malware." House style: faceless-shorts-style (light canvas, real captures, one orange word per phrase, loop ending).
// Real captures in assets/: JFrog Security Research report "LeaderboardCoup" (21 Dec 2026, updated 23 Dec) and a genuine skill's page on skills.sh, taken 24 Dec 2026.
// tui.json: a real vim session and a real shell run of the harmless demo skill, recorded by cap.py. Nothing in the terminal is typed in by hand here.
//   node render.js [--preview 1,2 | --part 0/4]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const D = __dirname, W = 1080, H = 1920, FPS = 30;
const FD = process.env.INTER_DIR || '/usr/share/fonts/opentype/inter/';
[['Inter-Regular.otf', 'IR'], ['Inter-SemiBold.otf', 'IS'], ['Inter-ExtraBold.otf', 'IB']].forEach(([f, n]) => GlobalFonts.registerFromPath(FD + f, n));
GlobalFonts.registerFromPath(path.join(D, '../engine/fonts/JetBrainsMono-Bold.ttf'), 'Mono');
const cv = createCanvas(W, H), X = cv.getContext('2d'); fs.mkdirSync(D + '/build', { recursive: true });
const OR = '#E8703A', INK = '#111111', RED = '#E5484D', GRN = '#30A46C', GREY = '#6b7078';
const WORDS = JSON.parse(fs.readFileSync(D + '/words.json')), TUI = JSON.parse(fs.readFileSync(D + '/tui.json'));
const END = WORDS[WORDS.length - 1][2], DUR = Math.ceil((END + .12) * FPS) / FPS;
let now = 0;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, pr = (t0, d) => clamp((now - t0) / d);
const out = k => 1 - Math.pow(1 - k, 3), io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, fade = (t0, d = .25) => out(pr(t0, d));
const pop = (t0, d = .3) => { const k = pr(t0, d) - 1; return now < t0 ? 0 : 1 + 2.4 * k * k * k + 1.4 * k * k; };
const mw = (s, z, f) => { X.font = `${z}px ${f}`; return X.measureText(s).width; };
function txt(s, x, y, z, o = {}) { X.save(); X.globalAlpha *= o.a ?? 1; X.font = `${z}px ${o.f || 'IB'}`; X.textAlign = o.al || 'left'; X.textBaseline = 'middle'; X.fillStyle = o.c || INK; X.fillText(s, x, y); X.restore(); }
function box(x, y, w, h, r, fill, st, lw = 3) { X.beginPath(); X.roundRect(x, y, w, h, r); if (fill) { X.fillStyle = fill; X.fill(); } if (st) { X.strokeStyle = st; X.lineWidth = lw; X.stroke(); } }
function sh(fn, b = 50, y = 26, c = 'rgba(0,0,0,.18)') { X.save(); X.shadowColor = c; X.shadowBlur = b; X.shadowOffsetY = y; fn(); X.restore(); }
function al(a, fn) { if (a > .003) { X.save(); X.globalAlpha *= clamp(a); fn(); X.restore(); } }
function sc(cx, cy, k, fn) { if (k > .003) { X.save(); X.translate(cx, cy); X.scale(k, k); X.translate(-cx, -cy); fn(); X.restore(); } }

// ---------- captions: [bracketed] = the orange word, *starred* = bold ----------
const PH = `The *number* *one* trending AI skill was [malware.]
Look. *Number* *one* on [skills.sh,]
a public list of *add-ons* for AI [coding] tools.
A *skill* is a folder of [instructions] your AI follows.
And *JFrog,* a [security] company,
found about *ten* *thousand* [fake] ones.
On *Windows,* they could steal the [passwords] saved in your browser.
But how does a *text* *file* do [that?]
Here's a [harmless] demo.
One line says, *run* *this* *script* [first.]
If your *AI* [follows] it, this happens.
A *new* [file,] just like that.
This one is only a [note.]
A *real* one could be a password [thief.]
And here's the [strange] part.
One fake went through *three* safety [scanners.]
*All* *three* said [safe.]
So before you install a skill, do [two] things.
Open *SKILL.md,* and look for anything it wants to [run.]
Then check [who] *made* *it.*
If you *haven't* *read* the script, [don't] install it.
Read the [file,] not the ranking.
[Because...]`.split('\n').map(l => l.split(' '));
const P = []; { let i = 0; for (const l of PH) { const g = l.map(w => { const o = w[0] === '[', b = w[0] === '*', s = w.replace(/[[\]*]/g, ''); const [r, a, e] = WORDS[i++]; if (r !== s) throw new Error(`caption "${s}" but voice "${r}"`); return { s, o, b: o || b, a, e }; }); P.push(g); } if (i !== WORDS.length) throw new Error('words left over'); }
const T = P.map(g => g[0].a), wt = (p, s) => P[p].find(q => q.s.startsWith(s)).a;
function captions() {
  let i = 0; P.forEach((g, j) => { if (now >= g[0].a - .06) i = j; }); const g = P[i], Z = 66, SP = 17, LH = 92, lines = [[]]; let w = 0;
  g.forEach(q => { q.w = mw(q.s, Z, q.b ? 'IB' : 'IR') + (q.o ? 28 : 0); if (w + q.w > 900 && w) { lines.push([]); w = 0; } lines[lines.length - 1].push(q); w += q.w + SP; });
  const y0 = 1300 - (lines.length - 1) * LH / 2, kk = i ? out(pr(g[0].a - .06, .16)) : 1;
  X.save(); X.translate(0, (1 - kk) * 24); al(kk, () => lines.forEach((l, li) => {
    const tot = l.reduce((a, q) => a + q.w, 0) + SP * (l.length - 1); let x = 540 - tot / 2; const y = y0 + li * LH;
    l.forEach(q => {
      if (q.o) { const k = pr(q.a, .18), on = now >= q.a; if (!on) txt(q.s, x + 14, y, Z, { c: i ? 'rgba(17,17,17,.25)' : INK }); else sc(x + q.w / 2, y, k < .6 ? lerp(.92, 1.04, k / .6) : lerp(1.04, 1, (k - .6) / .4), () => { box(x, y - 43, q.w, 84, 12, OR); txt(q.s, x + 14, y, Z, { c: '#fff' }); }); }
      else txt(q.s, x, y, Z, { f: q.b ? 'IB' : 'IR', a: i ? lerp(.25, 1, pr(q.a, .12)) : 1 });
      x += q.w + SP;
    });
  })); X.restore();
}

// ---------- the window every capture sits in ----------
const WX = 60, WY = 150, WW = 960, WH = 890, TB = 58, BY = WY + TB, BH = WH - TB;
function win(title, bg, body) {
  sh(() => box(WX, WY, WW, WH, 24, bg), 60, 30); X.save(); X.beginPath(); X.roundRect(WX, WY, WW, WH, 24); X.clip();
  X.save(); X.beginPath(); X.rect(WX, BY, WW, BH); X.clip(); body(); X.restore();
  X.fillStyle = '#fbfbfb'; X.fillRect(WX, WY, WW, TB); X.fillStyle = '#e3e3e3'; X.fillRect(WX, BY - 2, WW, 2);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { X.fillStyle = c; X.beginPath(); X.arc(WX + 34 + i * 30, WY + 29, 9, 0, 7); X.fill(); }); txt(title, 565, WY + 30, 27, { f: 'IS', al: 'center', c: GREY }); X.restore();
}
// camera over a capture. keys: [time, centre x, centre y, visible width, move seconds] in capture pixels
let CAM = null;
function shot(img, keys, area = [WX, BY, WW, BH]) {
  let c = keys[0].slice(1, 4); for (let i = 1; i < keys.length; i++) { const [a, x, y, w, d] = keys[i]; if (now < a) break; const k = io(pr(a, d)); c = [lerp(c[0], x, k), lerp(c[1], y, k), lerp(c[2], w, k)]; }
  const s0 = keys[0][0], w = c[2] * (1 - .035 * clamp((now - s0) / 5)), z = area[2] / w; CAM = { c, z, area };
  X.save(); X.beginPath(); X.rect(...area); X.clip(); X.translate(area[0] + area[2] / 2, area[1] + area[3] / 2); X.scale(z, z); X.translate(-c[0], -c[1]); X.imageSmoothingQuality = 'high'; X.drawImage(img, 0, 0); return () => X.restore();
}
const ring = (x, y, w, h, t0, c = OR, lw = 6) => { const k = fade(t0, .3); al(k, () => box(x - 14 * (1 - k), y - 14 * (1 - k), w + 28 * (1 - k), h + 28 * (1 - k), 12, null, c, lw / CAM.z * (1.1 + .25 * Math.sin(now * 7)))); };
const mark = (x, y, w, h, t0, d = .45) => { const k = io(pr(t0, d)); if (k > 0) { X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = '#ffc9a6'; X.beginPath(); X.roundRect(x, y, w * k, h, 6); X.fill(); X.restore(); } };
function chip(s, cx, y, t0, c = INK, z = 40) { const w = mw(s, z, 'IB') + 60; sc(cx, y, pop(t0), () => { sh(() => box(cx - w / 2, y - 40, w, 80, 40, c), 24, 10); txt(s, cx, y + 1, z, { al: 'center', c: '#fff' }); }); }

// ---------- the recorded terminal ----------
const COL = { default: '#e8eaee', brightblue: '#7db7ff', brightcyan: '#7be3e6', brightbrown: '#e6c36a', '5fd7ff': '#7fd8ff', ffd7ff: '#ffc7f0', ffd7d7: '#ffb3a8' };
const CW = 23, RH = 43.5, TX = WX + 20, TY = BY + 26;
function tui(name, ct, keys, extra) {
  const fr = TUI[name]; let f = fr[0]; for (const q of fr) if (q.t <= ct) f = q;
  let c = keys[0].slice(1, 4); for (let i = 1; i < keys.length; i++) { const [a, x, y, z, d] = keys[i]; if (now < a) break; const k = io(pr(a, d)); c = [lerp(c[0], x, k), lerp(c[1], y, k), lerp(c[2], z, k)]; }
  const z = c[2] * (1 + .03 * clamp((now - keys[0][0]) / 5)); CAM = { z };
  X.fillStyle = '#14171d'; X.fillRect(WX, BY, WW, BH); X.save(); X.translate(540, BY + BH / 2); X.scale(z, z); X.translate(-c[0], -c[1]);
  if (extra) extra(f, 0);
  f.rows.forEach((r, y) => { let x = 0; while (x < r.length) { let e = x, s = ''; while (e < r.length && r[e][1] === r[x][1] && r[e][3] === r[x][3]) s += r[e++][0]; if (s.trim()) { X.font = '38.3px Mono'; X.textBaseline = 'middle'; X.fillStyle = COL[r[x][1]] || '#e8eaee'; [...s].forEach((ch, i) => ch !== ' ' && X.fillText(ch, TX + (x + i) * CW, TY + y * RH + 20)); } x = e; } });
  if (Math.floor(now * 2.2) % 2 === 0 || name === 'vim') { X.globalAlpha = .55; X.fillStyle = '#ffffff'; X.fillRect(TX + f.cx * CW, TY + f.cy * RH, CW, RH - 3); X.globalAlpha = 1; }
  if (extra) extra(f, 1); X.restore();
}
const rowWith = (f, s) => f.rows.findIndex(r => r.map(c => c[0]).join('').includes(s));
const ry = r => TY + r * RH;

let IMG = {}, SC = [];
function build() {
  const I = IMG, tM = wt(0, 'malware'), hero = [[-9, 470, 392, 930, 1], [.02, 350, 330, 700, 1.7]];
  const add = (t0, draw) => SC.push({ t0, draw });
  const TR = 'skills.sh, screenshot by JFrog, 21 Dec 2026', JF = 'JFrog Security Research, updated 23 Dec 2026';
  add(0, () => win(TR, '#000', () => { const e = shot(I.trending, [...hero, [T[1], 338, 330, 670, .5], [T[2], 470, 392, 930, 1.0]]); ring(28, 262, 632, 62, tM, RED, 8); ring(255, 146, 154, 46, T[1] + .5); e(); chip("A fake copy of a real skill", 540, 960, wt(1, 'on'), RED, 46); }));
  add(T[3], () => win('A genuine skill on skills.sh', '#000', () => { const e = shot(I.page, [[T[3], 420, 380, 839, 1], [T[3] + .9, 412, 1650, 815, 1.1], [T[3] + 2.1, 412, 1960, 815, 1.6]]); ring(14, 1332, 124, 46, T[3] + 1.2); e(); }));
  add(T[4], () => win(JF, '#f7f9f9', () => { const e = shot(I.jfroghead, [[T[4], 537, 400, 1060, 1], [T[4] + .5, 537, 300, 900, 1.4]]); mark(100, 180, 870, 148, T[4] + .5, .8); e(); }));
  add(wt(5, 'ten') - .25, () => win(JF, '#fff', () => {
    const t = wt(5, 'ten'), e = shot(I.tenk, [[t - .25, 430, 170, 860, 1], [t, 390, 130, 800, 1.4]], [WX, BY, WW, 420]); mark(-2, 8, 694, 52, t); e();
    X.fillStyle = '#ececec'; X.fillRect(WX, BY + 420, WW, 3); const n = Math.round(10000 * out(pr(t, .9)));
    sc(540, 828, .94 + .06 * pop(t + .8), () => txt(n.toLocaleString('en-US'), 540, 828, 200, { al: 'center' })); txt('about', 540, 690, 44, { al: 'center', f: 'Mono', c: GREY }); txt('fake AI skills', 540, 965, 48, { al: 'center', f: 'Mono', c: GREY });
  }));
  add(T[6], () => win(JF, '#fff', () => {
    const e = shot(I.steals, [[T[6], 782, 90, 1640, 1], [T[6] + .35, 1210, 60, 760, .9]], [WX, BY, WW, 440]); mark(942, 4, 600, 50, wt(6, 'passwords') - .1); e();
    X.fillStyle = '#ececec'; X.fillRect(WX, BY + 440, WW, 3); chip('Windows only', 540, 770, wt(6, 'Windows'), INK, 52); chip('No confirmed victims so far', 540, 905, T[6] + 1.9, GRN, 46);
  }));
  add(T[7], () => { // the question: a plain text file card
    al(.22, () => [[190, 560, 400, 0], [890, 640, 480, 2]].forEach(([x, y, z, o]) => sc(x, y, pop(T[7] + .1 + o * .1) * (1 + .06 * Math.sin(now * 3 + o)), () => txt('?', x, y, z, { al: 'center', c: OR }))));
    const k = 1 + .03 * pr(T[7], 2), y = 8 * Math.sin(now * 3); sc(540, 600, k, () => { sh(() => { X.beginPath(); X.moveTo(350, 330 + y); X.lineTo(650, 330 + y); X.lineTo(740, 420 + y); X.lineTo(740, 880 + y); X.lineTo(350, 880 + y); X.closePath(); X.fillStyle = '#fff'; X.fill(); }); X.beginPath(); X.moveTo(650, 330 + y); X.lineTo(650, 420 + y); X.lineTo(740, 420 + y); X.closePath(); X.fillStyle = '#dcdcdc'; X.fill();
      [210, 280, 240, 290, 180].forEach((w, i) => { const g = out(pr(T[7] + .1 + i * .13, .3)); box(400, 500 + i * 48 + y, w * g, 16, 8, i === 3 ? OR : '#d5d8dc'); }); txt('SKILL.md', 545, 810 + y, 62, { f: 'Mono', al: 'center' }); });
  });
  const vb = f => rowWith(f, 'bash .claude'), vimT = () => clamp((now - T[8] - .1) * 1.15 + .9, 0, 2.95);
  add(T[8], () => win('vim, the demo skill\'s SKILL.md', '#14171d', () => tui('vim', vimT(), [[T[8], 540, 640, .97, 1], [T[9] + .4, 540, 690, 1, .7]], (f, top) => { const r = vb(f); if (r < 0) return; const k = fade(wt(9, 'run'), .35); if (!top) { X.fillStyle = `rgba(232,112,58,${.38 * k})`; X.fillRect(TX, ry(r) - 2, 900 * k, RH * 2); } else ring(TX - 6, ry(r) - 6, 880, RH * 2 + 8, wt(9, 'script')); })));
  const t6 = T[10] - .3;
  add(t6, () => win('terminal, real run of the demo', '#14171d', () => tui('sh', 3.2 + (now - t6), [[t6, 540, 600, .97, 1], [T[11] - .2, 540, 560, 1, .6], [T[12], 540, 590, 1, .6]], (f, top) => {
    if (!top) return; const r = rowWith(f, 'YOU-GOT-TRICKED.txt  hello'); if (r >= 0) ring(TX - 6, ry(r) - 5, 19 * CW + 12, RH + 4, T[11] + .1); const n = rowWith(f, 'This script ran'); if (n >= 0) ring(TX - 6, ry(n) - 5, 40 * CW + 8, RH * 2 + 4, T[12] + .35, '#7be3e6');
  })));
  add(T[13], () => win(JF, '#fff', () => { const e = shot(I.runscript, [[T[13], 782, 140, 1640, 1], [T[13] + .3, 528, 90, 1100, .8]], [WX, BY, WW, 520]); mark(236, 62, 806, 48, T[13] + .6); mark(502, 6, 392, 48, T[13] + .3); e(); X.fillStyle = '#ececec'; X.fillRect(WX, BY + 520, WW, 3); chip('Demo: a note', 540, 810, T[13] - .1, GRN, 50); chip('A real one: a password thief', 540, 935, wt(13, 'password'), RED, 50); }));
  add(T[14], () => win(JF, '#fff', () => {
    const e = shot(I.allsafe, [[T[14], 782, 260, 1640, 1], [T[14] + .4, 745, 170, 1540, 1.0], [T[16] - .1, 478, 110, 1000, .5]], [WX, BY, WW, 440]); mark(704, 118, 770, 54, T[15] + .5, .7); mark(0, 176, 268, 56, T[15] + 1.2, .3); mark(0, 28, 344, 60, T[16]); e(); X.fillStyle = '#ececec'; X.fillRect(WX, BY + 440, WW, 3);
    ['Gen Agent Trust Hub', 'Socket', 'Snyk'].forEach((n, i) => { const t0 = T[14] + .25 + i * .3, k = fade(t0, .25), y = 716 + i * 104; al(k, () => { X.save(); X.translate(0, 20 * (1 - k)); box(WX + 60, y - 42, WW - 120, 86, 18, '#f4f5f6'); txt(n, WX + 96, y + 1, 44, { f: 'IS' }); sc(WX + WW - 160, y, pop(wt(16, 'three') - .25 + i * .12), () => { box(WX + WW - 250, y - 30, 160, 60, 30, GRN); txt('Safe', WX + WW - 170, y + 1, 38, { al: 'center', c: '#fff' }); }); X.restore(); }); });
  }));
  add(T[17], () => [['01', 'Read SKILL.md'], ['02', 'Check who made it']].forEach(([n, s], i) => { const t0 = i ? wt(17, 'do') : T[17] + .1, k = fade(t0, .4), y = 450 + i * 270 + 7 * Math.sin(now * 2.6 + i * 2), x = 80 + (1 - k) * (i ? 260 : -260); al(k, () => { sh(() => box(x, y - 105, 920, 210, 28, '#fff')); box(x + 34, y - 65, 150, 130, 24, OR); txt(n, x + 109, y + 2, 78, { f: 'Mono', al: 'center', c: '#fff' }); txt(s, x + 226, y + 2, 66); }); }));
  add(T[18], () => win('1. Read SKILL.md, on skills.sh', '#000', () => { const e = shot(I.page, [[T[18], 420, 1500, 839, 1], [T[18] + .2, 305, 1480, 620, .5], [T[18] + 1.1, 412, 2350, 815, 2.5]]); ring(14, 1332, 124, 46, T[18] + .2); e(); const y = BY + 120 + (now * 330 % (BH - 160)); if (now > T[18] + 1.2) { const g = X.createLinearGradient(0, y - 90, 0, y); g.addColorStop(0, 'rgba(232,112,58,0)'); g.addColorStop(1, 'rgba(232,112,58,.35)'); X.fillStyle = g; X.fillRect(WX, y - 90, WW, 90); X.fillStyle = OR; X.fillRect(WX, y, WW, 5); } }));
  add(T[19], () => win('2. Check who made it, on skills.sh', '#000', () => { const e = shot(I.repo, [[T[19], 440, 560, 900, 1], [T[19] + .1, 290, 600, 720, .7]]); ring(-14, 346, 290, 100, T[19] + .25); ring(-14, 752, 220, 96, T[19] + .7); e(); }));
  add(T[20], () => { win('vim, the demo skill\'s SKILL.md', '#14171d', () => tui('vim', 9, [[T[20], 540, 640, .97, 1], [T[20] + .1, 540, 700, 1, 1.2]], (f, top) => { const r = vb(f); if (!top) { X.fillStyle = 'rgba(232,112,58,.38)'; X.fillRect(TX, ry(r) - 2, 900, RH * 2); } else ring(TX - 6, ry(r) - 6, 880, RH * 2 + 8, T[20]); }));
    const s = 'Not read? Not installed.', n = Math.floor(clamp((now - T[20] - .5) * 25, 0, s.length)); if (n) { sh(() => box(150, 330, 780, 130, 18, '#000'), 40, 18, 'rgba(0,0,0,.4)'); txt(s.slice(0, n), 190, 396, 56, { c: '#fff' }); } });
  add(T[21], () => win(TR, '#000', () => { const e = shot(I.trending, [[T[21], 640, 392, 930, 1], [T[21] + .5, 470, 392, 912, .9]]); e(); const k = io(pr(wt(21, 'not'), .35)), a = 1 - fade(T[22] - .1, .25); al(a, () => { X.strokeStyle = RED; X.lineWidth = 26; X.lineCap = 'round'; X.beginPath(); X.moveTo(WX + 110, BY + 120); X.lineTo(WX + 110 + 740 * k, BY + 120 + 590 * k); if (k > 0) X.stroke(); }); }));
  SC[SC.length - 1].enterFlat = 1;
}

function bg() {
  X.fillStyle = '#F1F1F1'; X.fillRect(0, 0, W, H); X.strokeStyle = 'rgba(0,0,0,.045)'; X.lineWidth = 1; const o = (now / DUR * 80) % 40; X.beginPath();
  for (let x = o; x < W; x += 40) { X.moveTo(x, 0); X.lineTo(x, H); } for (let y = o; y < H; y += 40) { X.moveTo(0, y); X.lineTo(W, y); } X.stroke();
  for (let i = 0; i < 14; i++) { const a = now / DUR * Math.PI * 2, x = (i * 197 % W) + 26 * Math.sin(a * (1 + i % 3) + i), y = (i * 331 % 1800) + 40 * Math.cos(a * (1 + i % 2) + i * 2); X.fillStyle = i % 3 ? 'rgba(0,0,0,.05)' : 'rgba(232,112,58,.16)'; X.beginPath(); X.arc(x, y, 5 + i % 4 * 3, 0, 7); X.fill(); }
}
function render(t) {
  now = t; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; bg();
  let i = 0; SC.forEach((s, j) => { if (now >= s.t0) i = j; }); const s = SC[i], k = i ? out(pr(s.t0, .3)) : 1, dir = i % 2 ? 1 : -1;
  if (k < 1) { X.save(); X.translate(0, 0); al(1 - pr(s.t0, .2), () => { X.translate(-dir * 900 * k, -40 * k); X.translate(540, 600); X.rotate(-dir * .10 * k); X.translate(-540, -600); SC[i - 1].draw(); }); X.restore(); }
  X.save(); al(k, () => { X.translate(540 + dir * 420 * (1 - k), 600 + 40 * (1 - k)); X.transform(1, dir * .12 * (1 - k), 0, 1, 0, 0); X.scale(.88 + .12 * k, .88 + .12 * k); X.translate(-540, -600); s.draw(); }); X.restore();
  captions(); txt('@devtraps', 540, 1660, 44, { al: 'center', c: '#C8C8C8' });
}
const fx = []; const F2 = (t, type, gain = .5) => fx.push({ t, type, gain });
function sounds() {
  SC.forEach((s, i) => i && F2(s.t0 + .05, 'whoosh', .5)); P.forEach(g => g.forEach(q => q.o && F2(q.a, 'pop', .45)));
  F2(wt(0, 'malware'), 'thud', .9); F2(wt(5, 'ten'), 'type', .5); F2(T[8] + .2, 'type', .5); F2(T[10] - .2, 'type', .6); F2(T[11], 'thud', .7); F2(wt(15, 'three'), 'tick', .6); F2(wt(16, 'three'), 'tap', .8); F2(T[20] + .5, 'type', .6); F2(wt(21, 'not'), 'thud', .7);
}
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };
(async () => {
  for (const n of ['trending', 'skillpage', 'skillmd', 'repo', 'jfroghead', 'tenk', 'steals', 'runscript', 'allsafe']) IMG[n] = await loadImage(`${D}/assets/${n}.png`);
  const c = createCanvas(839, 2860), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 839, 2860); g.drawImage(IMG.skillpage, 0, 0); g.fillRect(0, 1402, 839, 60); g.drawImage(IMG.skillmd, 0, 80, 788, 1444, 25, 1416, 788, 1444); IMG.page = c; // two shots of one page, joined where the first ends
  const c2 = createCanvas(1400, 783); c2.getContext('2d').drawImage(IMG.trending, 4, 4, 1392, 779, 4, 4, 1392, 779); IMG.trending = c2; // cut off the cookie notice below the list
  const c3 = createCanvas(1074, 960); c3.getContext('2d').drawImage(IMG.jfroghead, 0, 0); IMG.jfroghead = c3;
  build(); sounds(); fs.writeFileSync(D + '/build/timing.json', JSON.stringify({ duration: DUR, sfx: fx, drops: [], style: 'chat' }));
  if (arg('--preview')) { for (const x of arg('--preview').split(',').map(Number)) { render(x); fs.writeFileSync(`${D}/build/s_${x.toFixed(2).padStart(6, '0')}.png`, await cv.encode('png')); } return; }
  if (!arg('--part')) return console.log(DUR, SC.map(s => +s.t0.toFixed(2)), T.map(x => +x.toFixed(2)));
  const [i, n] = arg('--part').split('/').map(Number), N = Math.round(DUR * FPS), a = Math.floor(N * i / n), b = Math.floor(N * (i + 1) / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-framerate', FPS, '-i', '-', '-threads', '1', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', `${D}/build/part${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) { render(f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r));
})();
