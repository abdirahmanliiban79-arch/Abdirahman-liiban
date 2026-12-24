// EP12 v3: longer cut (75 s). House style: faceless-shorts-style, real screens for proof and self-drawing sketches for explanations.
// Real captures in assets/: JFrog Security Research report "LeaderboardCoup" (21 Dec 2026, updated 23 Dec) and a genuine skill's page on skills.sh, taken 24 Dec 2026.
// tui.json: real vim sessions and a real shell run of the harmless demo skill, recorded by cap.py. Nothing in the terminal is typed in by hand here.
//   node render.js [--preview 1,2 | --part 0/4]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const D = __dirname, W = 1080, H = 1920, FPS = 30;
const FD = process.env.INTER_DIR || '/usr/share/fonts/opentype/inter/';
[['Inter-Regular.otf', 'IR'], ['Inter-SemiBold.otf', 'IS'], ['Inter-ExtraBold.otf', 'IB']].forEach(([f, n]) => GlobalFonts.registerFromPath(FD + f, n));
GlobalFonts.registerFromPath(path.join(D, '../engine/fonts/JetBrainsMono-Bold.ttf'), 'Mono'); GlobalFonts.registerFromPath(path.join(D, '../engine/fonts/ShantellSans-Bold.ttf'), 'Sketch');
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
And *JFrog,* a security company, found about *ten* *thousand* [fake] ones.
On *Windows,* they could steal the [passwords] saved in your browser.
On *Mac* and *Linux,* newer ones sent out [details] about the computer.
So how did a fake get to [number] *one?*
First, they *copied* the [names] of popular skills.
Then the *install* *counts* [jumped,]
from *zero* to the [top] of the list.
*JFrog* says those numbers look [fake.]
But how can a *text* *file* [hurt] you?
A *normal* text file just [sits] there.
But your AI doesn't only [read] a skill.
It [does] what the skill *says.*
Here's a [harmless] demo.
One line says, *run* *this* *script* [first.]
And when it runs, a *new* [file] appears.
This one is only a [note.]
A *real* one could be a password [thief.]
And here's the [strange] part.
One fake went through *three* safety [scanners.]
*All* *three* said [safe.]
So before you install a skill, check [three] things.
One. Open *SKILL.md,* and look for anything it wants to [run.]
Two. If it runs a script, *open* that [script] too.
Three. Check [who] *made* *it,* and *when* it first appeared.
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

// ---------- drawings that draw themselves ----------
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const wob = (pts, amp = 2.2, seed = 1) => { const b = Math.floor(now * 4) % 3; return pts.map(([x, y], i) => [x + (rnd(seed + i * 3.1 + b * 17) - .5) * amp * 2, y + (rnd(seed + i * 5.7 + b * 29) - .5) * amp * 2]); };
function stroke(pts, t0, d = .45, c = INK, lw = 7, fill) { // draws the path from its start to its end
  const k = io(pr(t0, d)); if (k <= 0) return; let L = 0; const S = pts.map((p, i) => i ? (L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0), E = L * k;
  X.save(); X.lineWidth = lw; X.strokeStyle = c; X.lineCap = X.lineJoin = 'round'; if (fill && k >= 1) { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.fillStyle = fill; X.globalAlpha *= fade(t0 + d, .2); X.fill(); X.globalAlpha = 1; }
  X.beginPath(); X.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { if (S[i] <= E) X.lineTo(...pts[i]); else { const f = (E - S[i - 1]) / (S[i] - S[i - 1] || 1); X.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); break; } } X.stroke(); X.restore();
}
function rrect(x, y, w, h, r = 26, amp = 2.2) { const p = [], arc = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }, seg = (a, b, c, d) => { for (let i = 1; i < 6; i++) p.push([lerp(a, c, i / 6), lerp(b, d, i / 6)]); };
  p.push([x + r, y]); seg(x + r, y, x + w - r, y); arc(x + w - r, y + r, -Math.PI / 2); seg(x + w, y + r, x + w, y + h - r); arc(x + w - r, y + h - r, 0); seg(x + w - r, y + h, x + r, y + h); arc(x + r, y + h - r, Math.PI / 2); seg(x, y + h - r, x, y + r); arc(x + r, y + r, Math.PI); return wob(p, amp, x + y); }
const line = (x1, y1, x2, y2, bend = 0) => { const p = []; for (let i = 0; i <= 14; i++) { const k = i / 14; p.push([lerp(x1, x2, k), lerp(y1, y2, k) + Math.sin(k * Math.PI) * bend]); } return wob(p, 1.6, x1 + y2); };
function arrow(x1, y1, x2, y2, t0, c = INK, bend = 0, d = .4) { const p = line(x1, y1, x2, y2, bend), e = p[14], q = p[11], a = Math.atan2(e[1] - q[1], e[0] - q[0]); stroke(p, t0, d, c, 8); [-.55, .55].forEach(o => stroke([[e[0], e[1]], [e[0] - 34 * Math.cos(a + o), e[1] - 34 * Math.sin(a + o)]], t0 + d * .8, .15, c, 8)); }
function hand(s, x, y, z, t0, c = INK, al_ = 'center') { const w = mw(s, z, 'Sketch'), k = pr(t0, Math.min(.5, .12 + s.length * .035)); if (k <= 0) return; const x0 = al_ === 'center' ? x - w / 2 : x; X.save(); X.beginPath(); X.rect(x0 - 12, y - z, (w + 24) * k, z * 2); X.clip(); txt(s, x0, y, z, { f: 'Sketch', c }); X.restore(); }
const push = (t0, fn) => sc(540, 600, 1 + .04 * clamp((now - t0) / 6), fn);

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
const ring = (x, y, w, h, t0, c = OR, lw = 7) => { if (now >= t0) stroke(rrect(x, y, w, h, Math.min(16, h / 3), 2 / CAM.z), t0, .4, c, lw / CAM.z); };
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
  const add = (t0, draw, flat) => SC.push({ t0, draw, flat });
  const TR = 'skills.sh, screenshot by JFrog, 21 Dec 2026', JF = 'JFrog Security Research, updated 23 Dec 2026', rule = y => { X.fillStyle = '#ececec'; X.fillRect(WX, BY + y, WW, 3); };
  add(0, () => win(TR, '#000', () => { const e = shot(I.trending, [...hero, [T[1], 338, 330, 670, .5], [T[2], 470, 392, 930, 1.0]]); ring(28, 262, 632, 62, tM, RED, 8); ring(255, 146, 154, 46, T[1] + .5); e(); chip('A fake copy of a real skill', 540, 960, wt(1, 'on'), RED, 46); }));
  add(T[3], () => win('A genuine skill on skills.sh', '#000', () => { const e = shot(I.page, [[T[3], 420, 380, 839, 1], [T[3] + .9, 412, 1650, 815, 1.1], [T[3] + 2.1, 412, 1960, 815, 1.6]]); ring(14, 1332, 124, 46, T[3] + 1.2); e(); }));
  add(T[4], () => win(JF, '#fff', () => {
    const t = wt(4, 'ten'), e = shot(I.tenk, [[T[4], 782, 230, 1600, 1], [T[4] + .6, 390, 130, 800, 1.2]], [WX, BY, WW, 420]); mark(-2, 8, 694, 52, t); e(); rule(420);
    const n = Math.round(10000 * out(pr(t, .9))); al(fade(t - .2), () => { txt('about', 540, 690, 44, { al: 'center', f: 'Mono', c: GREY }); sc(540, 828, .94 + .06 * pop(t + .8), () => txt(n.toLocaleString('en-US'), 540, 828, 200, { al: 'center' })); txt('fake AI skills', 540, 965, 48, { al: 'center', f: 'Mono', c: GREY }); });
    al(1 - fade(t - .4), () => txt('JFrog', 540, 828, 150 + 8 * pr(T[4], 2.5), { al: 'center' }));
  }));
  add(T[5], () => win(JF, '#fff', () => { const e = shot(I.steals, [[T[5], 782, 90, 1640, 1], [T[5] + .35, 1210, 60, 760, .9]], [WX, BY, WW, 440]); mark(942, 4, 600, 50, wt(5, 'passwords') - .1); e(); rule(440); chip('The password thief: Windows', 540, 770, wt(5, 'Windows'), INK, 46); chip('No confirmed victims so far', 540, 905, T[5] + 1.6, GRN, 46); }));
  add(T[6], () => win(JF, '#fff', () => { const e = shot(I.runscript, [[T[6], 782, 140, 1640, 1], [T[6] + .4, 1010, 215, 1130, .9]], [WX, BY, WW, 520]); mark(1036, 176, 512, 48, wt(6, 'newer')); mark(-2, 233, 612, 48, wt(6, 'details') - .3); e(); rule(520); chip('Mac and Linux: computer details', 540, 810, wt(6, 'Mac'), INK, 44); chip('Not passwords', 540, 935, wt(6, 'details') + .3, GRN, 46); }));
  // sketch: how a fake got to number one
  add(T[7], () => push(T[7], () => { const t = T[7]; stroke(rrect(410, 480, 260, 440), t, .5, INK, 7, '#fff'); stroke(rrect(150, 640, 260, 280), t + .3, .4, INK, 7, '#fff'); stroke(rrect(670, 720, 260, 200), t + .5, .4, INK, 7, '#fff'); hand('1', 540, 640, 150, t + .4, OR); hand('2', 280, 770, 110, t + .6); hand('3', 800, 820, 100, t + .75); sc(540, 350, pop(wt(7, 'number') - .2) * (1 + .05 * Math.sin(now * 6)), () => txt('?', 540, 350, 230, { f: 'Sketch', al: 'center', c: RED })); }), 1);
  add(T[8], () => push(T[8], () => { const t = T[8], n = wt(8, 'copied'); stroke(rrect(110, 420, 350, 330), t, .45, GRN, 8, '#fff'); hand('real', 285, 500, 64, t + .3, GRN); hand('skill name', 285, 640, 58, t + .4); arrow(480, 585, 600, 585, n, INK, -40); hand('copy', 540, 480, 52, n + .2); stroke(rrect(620, 420, 350, 330), n + .25, .45, RED, 8, '#fff'); hand('fake', 795, 500, 64, n + .6, RED); hand('skill name', 795, 640, 58, wt(8, 'names')); stroke(line(660, 690, 930, 690, 6), wt(8, 'names') + .4, .3, OR, 9); }), 1);
  add(T[9], () => push(T[9], () => { const t = T[9], j = wt(9, 'jumped'), z = wt(10, 'zero'); stroke([...line(200, 280, 200, 900), ...line(200, 900, 920, 900)], t, .6); hand('installs', 330, 300, 60, t + .5); stroke([...line(220, 880, 620, 872), ...line(620, 872, 800, 380)], t + .4, 1.3, RED, 11); sc(300, 800, pop(z), () => txt('0', 300, 800, 90, { f: 'Sketch', al: 'center' })); arrow(790, 420, 822, 330, t + 1.6, RED, 0, .2); hand('number 1', 760, 250, 74, wt(10, 'top') - .1, OR); }), 1);
  add(T[11], () => win(JF, '#fff', () => { const e = shot(I.tenk, [[T[11], 782, 230, 1600, 1], [T[11] + .1, 1120, 175, 900, .8]], [WX, BY, WW, 520]); mark(292, 150, 612, 48, T[11] + .2); mark(912, 150, 485, 48, wt(11, 'numbers') - .1); e(); rule(520); chip('JFrog can\'t prove it, though', 540, 870, wt(11, 'numbers') + .1, INK, 48); }));
  // sketch: why a text file can hurt you
  add(T[12], () => push(T[12], () => {
    const t = T[12], rd = wt(14, 'read'), dz = wt(15, 'does'), mv = io(pr(T[14] - .15, .5)), dx = lerp(270, 0, mv), pg = [90 + dx, 380];
    X.save(); X.translate(pg[0], pg[1]); stroke(wob([[0, 0], [90, 0], [180, 0], [250, 70], [250, 200], [250, 330], [120, 330], [0, 330], [0, 160], [0, 0]], 2, 5), t, .5, INK, 7, '#fff');
    [60, 115, 170, 225].forEach((y, i) => stroke(line(40, y, i === 2 ? 205 : 180 - i * 12, y), t + .4 + i * .1, .2, i === 2 ? OR : '#9aa0a8', i === 2 ? 11 : 8)); X.restore(); hand('text file', pg[0] + 125, 775, 60, t + .6);
    al(1 - fade(T[13], .2), () => sc(540, 270, pop(t + .7) * (1 + .05 * Math.sin(now * 6)), () => txt('?', 540, 265, 190, { f: 'Sketch', al: 'center', c: RED })));
    al(1 - fade(T[14] - .15, .2), () => hand('just sits there', 540, 900, 64, wt(13, 'just'), GREY));
    stroke(rrect(450, 420, 200, 240, 60), T[14] + .2, .45, INK, 7, '#fff'); hand('AI', 550, 542, 96, T[14] + .5); arrow(350, 540, 438, 540, rd, INK, 0, .3); hand('reads', 395, 345, 56, rd + .1);
    arrow(662, 540, 742, 540, dz, OR, 0, .3); hand('does it', 710, 345, 60, dz + .1, OR); stroke([...rrect(755, 440, 230, 160, 18)], dz + .25, .4, INK, 7, '#fff'); stroke(line(725, 640, 1012, 640), dz + .55, .2, INK, 9); hand('computer', 868, 775, 58, dz + .5);
    if (now > dz + .6) for (let i = 0; i < 3; i++) { const k = ((now - dz) * .6 + i / 3) % 1, x = lerp(300, 860, k); X.fillStyle = OR; X.globalAlpha = Math.sin(k * Math.PI); X.beginPath(); X.arc(x, 552 + (k > .3 && k < .62 ? 44 : 0) * Math.sin((k - .3) / .32 * Math.PI), 13, 0, 7); X.fill(); X.globalAlpha = 1; }
  }), 1);
  const vb = f => rowWith(f, 'bash .claude'), vimT = () => clamp((now - T[16] - .1) * 1.6 + .9, 0, 2.95);
  add(T[16], () => win('vim, the demo skill\'s SKILL.md', '#14171d', () => tui('vim', vimT(), [[T[16], 540, 640, .97, 1], [T[17] + .2, 540, 690, 1, .7]], (f, top) => { const r = vb(f); if (r < 0) return; const k = fade(wt(17, 'says'), .35); if (!top) { X.fillStyle = `rgba(232,112,58,${.38 * k})`; X.fillRect(TX, ry(r) - 2, 900 * k, RH * 2); } else ring(TX - 6, ry(r) - 6, 880, RH * 2 + 8, wt(17, 'run')); })));
  const t6 = T[18] - .2, has = s => TUI.sh.find(q => rowWith(q, s) >= 0).t, tOut = has('DEVTRAPS DEMO'), off = wt(18, 'runs') + .1 - tOut, vNote = has('This script ran') + off, vFile = has('YOU-GOT-TRICKED.txt  hello') + off;
  add(t6, () => win('terminal, real run of the demo', '#14171d', () => { tui('sh', now - off, [[t6, 540, 600, .97, 1], [vFile - .2, 540, 590, 1, .6]], (f, top) => {
    if (!top) return; const r = rowWith(f, 'YOU-GOT-TRICKED.txt  hello'); if (r >= 0) ring(TX - 6, ry(r) - 5, 19 * CW + 12, RH + 4, vFile + .1); const n = rowWith(f, 'This script ran'); if (n >= 0) ring(TX - 6, ry(n) - 5, 40 * CW + 8, RH * 2 + 4, vNote + .15, '#7be3e6');
  }); chip('A real one: a password thief', 540, 930, wt(20, 'real'), RED, 48); }));
  add(T[21], () => win(JF, '#fff', () => {
    const e = shot(I.allsafe, [[T[21], 782, 260, 1640, 1], [T[21] + .4, 745, 170, 1540, 1.0], [T[23] - .1, 478, 110, 1000, .5]], [WX, BY, WW, 440]); mark(704, 118, 770, 54, T[22] + .5, .7); mark(0, 176, 268, 56, T[22] + 1.2, .3); mark(0, 28, 344, 60, T[23]); e(); rule(440);
    ['Gen Agent Trust Hub', 'Socket', 'Snyk'].forEach((n, i) => { const k = fade(T[21] + .25 + i * .3, .25), y = 716 + i * 104; al(k, () => { X.save(); X.translate(0, 20 * (1 - k)); box(WX + 60, y - 42, WW - 120, 86, 18, '#f4f5f6'); txt(n, WX + 96, y + 1, 44, { f: 'IS' }); sc(WX + WW - 170, y, pop(wt(23, 'three') - .25 + i * .12), () => { box(WX + WW - 250, y - 30, 160, 60, 30, GRN); txt('Safe', WX + WW - 170, y + 1, 38, { al: 'center', c: '#fff' }); }); X.restore(); }); });
  }));
  add(T[24], () => [['01', 'Read SKILL.md'], ['02', 'Open the script'], ['03', 'Check who made it']].forEach(([n, s], i) => { const t0 = T[24] + .15 + i * .5, k = fade(t0, .4), y = 360 + i * 240 + 6 * Math.sin(now * 2.6 + i * 2), x = 80 + (1 - k) * (i % 2 ? 260 : -260); al(k, () => { sh(() => box(x, y - 95, 920, 190, 28, '#fff')); box(x + 34, y - 62, 146, 124, 24, OR); txt(n, x + 107, y + 2, 76, { f: 'Mono', al: 'center', c: '#fff' }); txt(s, x + 220, y + 2, 66); }); }));
  add(T[25], () => win('1 of 3: read SKILL.md, on skills.sh', '#000', () => { const t = T[25], e = shot(I.page, [[t, 420, 1500, 839, 1], [t + .4, 305, 1480, 620, .6], [t + 1.8, 412, 2350, 815, 2.4]]); ring(14, 1332, 124, 46, wt(25, 'SKILL')); e(); if (now > t + 2) { const y = BY + 100 + ((now - t - 2) * 330 % (BH - 140)), g = X.createLinearGradient(0, y - 90, 0, y); g.addColorStop(0, 'rgba(232,112,58,0)'); g.addColorStop(1, 'rgba(232,112,58,.35)'); X.fillStyle = g; X.fillRect(WX, y - 90, WW, 90); X.fillStyle = OR; X.fillRect(WX, y, WW, 5); } }));
  add(T[26], () => win('2 of 3: the demo\'s setup.sh, in vim', '#14171d', () => tui('script', clamp(now - T[26] + .6, 0, 2.6), [[T[26], 540, 610, .97, 1], [T[26] + 1, 540, 590, 1, 1.5]], (f, top) => { const r = rowWith(f, 'echo "This'); if (top && r >= 0) ring(TX + 60, ry(r) - 6, 850, RH * 5 + 8, wt(26, 'open')); })));
  add(T[27], () => win('3 of 3: who made it, on skills.sh', '#000', () => { const e = shot(I.repo, [[T[27], 440, 560, 900, 1], [T[27] + .1, 290, 600, 720, .7]]); ring(-14, 346, 290, 100, wt(27, 'who')); ring(-14, 752, 220, 96, wt(27, 'when')); e(); }));
  add(T[28], () => { win('vim, the demo skill\'s SKILL.md', '#14171d', () => tui('vim', 9, [[T[28], 540, 640, .97, 1], [T[28] + .1, 540, 700, 1, 1.2]], (f, top) => { const r = vb(f); if (!top) { X.fillStyle = 'rgba(232,112,58,.38)'; X.fillRect(TX, ry(r) - 2, 900, RH * 2); } else ring(TX - 6, ry(r) - 6, 880, RH * 2 + 8, T[28]); }));
    const q = 'Not read? Not installed.', n = Math.floor(clamp((now - T[28] - .4) * 20, 0, q.length)); if (n) { sh(() => box(150, 330, 780, 130, 18, '#000'), 40, 18, 'rgba(0,0,0,.4)'); txt(q.slice(0, n), 190, 396, 56, { c: '#fff' }); } });
  add(T[29], () => win(TR, '#000', () => { const e = shot(I.trending, [[T[29], 640, 392, 930, 1], [T[29] + .5, 470, 392, 912, .9]]); e(); const k = io(pr(wt(29, 'not'), .35)), a = 1 - fade(T[30] - .1, .25); al(a, () => { if (k > 0) stroke(line(WX + 110, BY + 120, WX + 850, BY + 710), wt(29, 'not'), .35, RED, 26); }); }));
}

function bg() {
  X.fillStyle = '#F1F1F1'; X.fillRect(0, 0, W, H); X.fillStyle = 'rgba(0,0,0,.07)'; const o = (now / DUR * 80) % 40;
  for (let x = o; x < W; x += 40) for (let y = o; y < H; y += 40) X.fillRect(x - 1.5, y - 1.5, 3, 3);
  for (let i = 0; i < 14; i++) { const a = now / DUR * Math.PI * 2, x = (i * 197 % W) + 26 * Math.sin(a * (1 + i % 3) + i), y = (i * 331 % 1800) + 40 * Math.cos(a * (1 + i % 2) + i * 2); X.fillStyle = i % 3 ? 'rgba(0,0,0,.05)' : 'rgba(232,112,58,.16)'; X.beginPath(); X.arc(x, y, 5 + i % 4 * 3, 0, 7); X.fill(); }
}
function render(t) {
  now = t; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; bg();
  let i = 0; SC.forEach((s, j) => { if (now >= s.t0) i = j; }); const s = SC[i], k = i ? out(pr(s.t0, .3)) : 1, dir = i % 2 ? 1 : -1;
  if (k < 1) { X.save(); X.translate(0, 0); al(1 - pr(s.t0, .2), () => { X.translate(-dir * 900 * k, -40 * k); X.translate(540, 600); X.rotate(-dir * .10 * k); X.translate(-540, -600); SC[i - 1].draw(); }); X.restore(); }
  X.save(); if (s.flat) al(1, () => s.draw()); else al(k, () => { X.translate(540 + dir * 420 * (1 - k), 600 + 40 * (1 - k)); X.transform(1, dir * .12 * (1 - k), 0, 1, 0, 0); X.scale(.88 + .12 * k, .88 + .12 * k); X.translate(-540, -600); s.draw(); }); X.restore();
  captions(); txt('@devtraps', 540, 1660, 44, { al: 'center', c: '#C8C8C8' });
}
const fx = []; const F2 = (t, type, gain = .5) => fx.push({ t, type, gain });
function sounds() {
  SC.forEach((s, i) => i && F2(s.t0 + .05, s.flat ? 'scribble' : 'whoosh', s.flat ? .6 : .5)); F2(wt(0, 'malware'), 'thud', .9); F2(wt(4, 'ten'), 'type', .5); F2(wt(4, 'ten') + .9, 'thud', .6);
  [wt(5, 'Windows'), wt(6, 'Mac'), wt(8, 'names'), wt(20, 'real')].forEach(t => F2(t, 'pop', .5)); F2(wt(8, 'copied'), 'scribble', .5); F2(T[9] + .5, 'riser', .5); F2(wt(10, 'top'), 'thud', .7); F2(wt(14, 'read'), 'scribble', .5); F2(wt(15, 'does'), 'pop', .8); F2(wt(15, 'does') + .3, 'scribble', .5);
  F2(T[18], 'type', .6); F2(wt(18, 'file'), 'thud', .7); [0, 1, 2].forEach(i => { F2(wt(23, 'three') - .2 + i * .12, 'tick', .6); F2(T[24] + .2 + i * .5, 'pop', .6); }); [25, 26, 27].forEach(i => F2(T[i], 'ding', .5)); F2(T[28] + .4, 'type', .6); F2(wt(29, 'not'), 'thud', .7);
}
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };
(async () => {
  for (const n of ['trending', 'skillpage', 'skillmd', 'repo', 'tenk', 'steals', 'runscript', 'allsafe']) IMG[n] = await loadImage(`${D}/assets/${n}.png`);
  const c = createCanvas(839, 2860), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 839, 2860); g.drawImage(IMG.skillpage, 0, 0); g.fillRect(0, 1402, 839, 60); g.drawImage(IMG.skillmd, 0, 80, 788, 1444, 25, 1416, 788, 1444); IMG.page = c; // two shots of one page, joined where the first ends
  const c2 = createCanvas(1400, 783); c2.getContext('2d').drawImage(IMG.trending, 4, 4, 1392, 779, 4, 4, 1392, 779); IMG.trending = c2; // cut off the cookie notice below the list
  build(); sounds(); fs.writeFileSync(D + '/build/timing.json', JSON.stringify({ duration: DUR, sfx: fx, drops: [], style: 'chat' }));
  if (arg('--preview')) { for (const x of arg('--preview').split(',').map(Number)) { render(x); fs.writeFileSync(`${D}/build/s_${x.toFixed(2).padStart(6, '0')}.png`, await cv.encode('png')); } return; }
  if (!arg('--part')) return console.log(DUR, SC.map(s => +s.t0.toFixed(2)), T.map(x => +x.toFixed(2)));
  const [i, n] = arg('--part').split('/').map(Number), N = Math.round(DUR * FPS), a = Math.floor(N * i / n), b = Math.floor(N * (i + 1) / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-framerate', FPS, '-i', '-', '-threads', '1', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', `${D}/build/part${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) { render(f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r));
})();
