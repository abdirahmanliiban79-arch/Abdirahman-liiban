// EP14: the hidden device check in Claude Desktop (30 Dec 2026). One steady scene, no cuts: a laptop, a server, and one window with the real source pages.
// assets/*.jpg are captures of the real pages, taken 30 Dec 2026: key, report = LiteLoaderCC report on GitHub; the rest = Claude Help Center article 19289096.
//   NODE_PATH=/tmp/napi/node_modules node render.js [--preview 1,2 | --part 0/4]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const D = __dirname, W = 1080, H = 1920, FPS = 60, FD = '/usr/share/fonts/opentype/inter/';
[['Inter-Regular.otf', 'IR'], ['Inter-SemiBold.otf', 'IS'], ['Inter-ExtraBold.otf', 'IB']].forEach(([f, n]) => GlobalFonts.registerFromPath(FD + f, n));
const cv = createCanvas(W, H), X = cv.getContext('2d'); fs.mkdirSync(D + '/build', { recursive: true });
const OR = '#E8703A', INK = '#111111', RED = '#E5484D', GRN = '#30A46C', GREY = '#6b7078';
const WORDS = JSON.parse(fs.readFileSync(D + '/words.json')), END = WORDS[WORDS.length - 1][2], DUR = Math.ceil((END + .2) * FPS) / FPS;
let now = 0;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, pr = (t0, d) => clamp((now - t0) / d);
const out = k => 1 - Math.pow(1 - k, 3), io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, fade = (t0, d = .4) => io(pr(t0, d));
const mw = (s, z, f) => { X.font = `${z}px ${f}`; return X.measureText(s).width; };
function txt(s, x, y, z, o = {}) { X.save(); X.globalAlpha *= o.a ?? 1; X.font = `${z}px ${o.f || 'IB'}`; X.textAlign = o.al || 'left'; X.textBaseline = 'middle'; X.fillStyle = o.c || INK; X.fillText(s, x, y); X.restore(); }
function box(x, y, w, h, r, fill, st, lw = 3) { X.beginPath(); X.roundRect(x, y, w, h, r); if (fill) { X.fillStyle = fill; X.fill(); } if (st) { X.strokeStyle = st; X.lineWidth = lw; X.stroke(); } }
function sh(fn, b = 50, y = 26, c = 'rgba(0,0,0,.16)') { X.save(); X.shadowColor = c; X.shadowBlur = b; X.shadowOffsetY = y; fn(); X.restore(); }
function al(a, fn) { if (a > .003) { X.save(); X.globalAlpha *= clamp(a); fn(); X.restore(); } }
function sc(cx, cy, k, fn) { X.save(); X.translate(cx, cy); X.scale(k, k); X.translate(-cx, -cy); fn(); X.restore(); }

// ---------- captions: [bracketed] = the orange word, *starred* = bold ----------
const PH = `The *Claude* *desktop* *app* was [quietly] checking some people's *computers.*
Maybe even [yours.]
Some developers *opened* *up* the app,
and found a [locked] *file.*
They say the [key] came from *Anthropic's* *server.*
And once it was open,
it could start asking the computer [questions.]
So *what* did it [ask?]
Which [machine] is this?
What [security] do you use?
Are you on a [VPN?]
Does a [school] or a *boss* manage it?
And your [chats?]
*Anthropic* says [no.]
It [didn't] read your *chats,* your *documents,*
or anything you [typed.]
The *developers* saw [no] *sign* of that either.
But they say the code could [count] *key* *presses.*
*Not* [which] keys.
Just how [many.]
So [why] do this?
*Anthropic* says people were [making]
[fake] *accounts* in bulk, and *reselling* them.
This was a [test] to *catch* them,
on fewer than [ten] *percent* of *personal* *accounts.*
But here's the [problem.]
We only know because somebody [looked.]
And the *developers* found [no] *switch* to turn it off.
Even *Anthropic* says the [code]
was [broader] than the *test* *needed.*
Now the test is [off,]
and *Anthropic* says it's [deleting] the data,
unless the [law] says keep it.
The *developers* checked the new version,
and that *file* is [gone.]
But they say a [different] *fraud* *check* is still there.
And we still [don't] *know* two things.
Was [your] *computer* in the test?
And did anyone get [banned] because of it?
*Anthropic's* page [doesn't] *say.*
So an app can see [more] than what you *type.*
And you may never know,
until somebody [looks.]
[Because...]`.split('\n').map(l => l.split(' '));
const P = []; { let i = 0; for (const l of PH) { const g = l.map(w => { const o = w[0] === '[', b = w[0] === '*', s = w.replace(/[[\]*]/g, ''); const [r, a, e] = WORDS[i++] || []; if (r !== s) throw new Error(`caption "${s}" but voice "${r}"`); return { s, o, b: o || b, a, e }; }); P.push(g); } if (i !== WORDS.length) throw new Error('words left over'); }
const T = P.map(g => g[0].a), wt = (p, s) => { const q = P[p].find(q => q.s.startsWith(s)); if (!q) throw new Error(p + ' ' + s); return q.a; };
function captions() { // calm: the phrase fades in whole and stays, the spoken words turn black, nothing jumps
  let i = 0; P.forEach((g, j) => { if (now >= g[0].a - .1) i = j; }); const g = P[i], Z = 64, SP = 16, LH = 90, lines = [[]]; let w = 0;
  g.forEach(q => { q.w = mw(q.s, Z, q.b ? 'IB' : 'IR') + (q.o ? 28 : 0); if (w + q.w > 930 && w) { lines.push([]); w = 0; } lines[lines.length - 1].push(q); w += q.w + SP; });
  if (lines.length > (i ? 2 : 3)) console.log('caption too long: ' + g.map(q => q.s).join(' '));
  if (lines.length === 2) { const tw = l => l.reduce((a, q) => a + q.w + SP, 0); for (;;) { const a = lines[0], q = a[a.length - 1]; if (a.length > 1 && tw(lines[1]) + q.w + SP < tw(a) - q.w + 120) lines[1].unshift(a.pop()); else break; } }
  const y0 = (i ? 1335 : 1350) - (lines.length - 1) * LH / 2;
  al(i ? fade(g[0].a - .1, .18) : 1, () => lines.forEach((l, li) => {
    const tot = l.reduce((a, q) => a + q.w, 0) + SP * (l.length - 1); let x = 540 - tot / 2; const y = y0 + li * LH;
    l.forEach(q => { const k = i ? fade(q.a - .03, .16) : 1;
      if (q.o) { const h = i ? fade(q.a - .03, .2) : 1; al(h, () => box(x, y - 42, q.w, 82, 12, OR)); txt(q.s, x + 14, y, Z, { c: INK, a: lerp(.3, 1, k) * (1 - h) }); txt(q.s, x + 14, y, Z, { c: '#fff', a: h }); }
      else txt(q.s, x, y, Z, { f: q.b ? 'IB' : 'IR', a: lerp(.3, 1, k) });
      x += q.w + SP; });
  }));
}

// ---------- the one scene ----------
const LX = 60, LY = 262, LW = 960, LH_ = 560, BX = 300, BY = 656; // laptop lid, and the middle of the hidden file
const OFF = () => wt(30, 'off'), GONE = () => wt(34, 'gone'), RESET = () => T[40] + .2;
const resetK = () => fade(RESET(), 1.6); // at the end everything goes back to how the first frame looks
function lock(cx, cy, s, open, c) { X.save(); X.translate(cx, cy); X.scale(s, s); X.lineCap = 'round'; X.strokeStyle = c; X.lineWidth = 9; X.save(); X.translate(20, -8); X.rotate(open * .55); X.translate(-20, 8 - open * 7); X.beginPath(); X.moveTo(-20, -8); X.lineTo(-20, -24); X.arc(0, -24, 20, Math.PI, 0); X.lineTo(20, -8); X.stroke(); X.restore(); box(-33, -10, 66, 52, 11, c); X.fillStyle = '#fff'; X.beginPath(); X.arc(0, 12, 7, 0, 7); X.fill(); X.fillRect(-3, 12, 6, 15); X.restore(); }
function key(cx, cy, s, c) { X.save(); X.translate(cx, cy); X.rotate(Math.PI / 2); X.scale(s, s); X.strokeStyle = c; X.lineWidth = 10; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.arc(-24, 0, 16, 0, 7); X.moveTo(-8, 0); X.lineTo(38, 0); X.moveTo(24, 0); X.lineTo(24, 15); X.moveTo(38, 0); X.lineTo(38, 17); X.stroke(); X.restore(); }
function toggle(cx, cy, k, w = 96, h = 52) { box(cx - w / 2, cy - h / 2, w, h, h / 2, k > .5 ? '#c4c7cc' : OR); X.fillStyle = '#fff'; X.beginPath(); X.arc(lerp(cx + w / 2 - h / 2, cx - w / 2 + h / 2, k), cy, h / 2 - 6, 0, 7); X.fill(); }
function wire(x, y1, y2, k, c, a, flow) { if (k <= 0) return; al(a, () => { X.save(); X.beginPath(); X.rect(0, Math.min(y1, y2) - 6, W, Math.abs(y2 - y1) * 1 + 12); X.clip(); X.strokeStyle = c; X.lineWidth = 7; X.lineCap = 'round'; X.setLineDash([2, 17]); X.lineDashOffset = -now * 36 * flow; X.beginPath(); X.moveTo(x, y1); X.lineTo(x, lerp(y1, y2, k)); X.stroke(); X.restore(); }); }
const ICON = {
  machine: (c) => { box(-24, -20, 48, 32, 5, null, c, 6); X.beginPath(); X.moveTo(-32, 21); X.lineTo(32, 21); X.stroke(); },
  security: (c) => { X.beginPath(); X.moveTo(0, -27); X.lineTo(23, -17); X.quadraticCurveTo(24, 15, 0, 27); X.quadraticCurveTo(-24, 15, -23, -17); X.closePath(); X.stroke(); },
  vpn: (c) => { X.beginPath(); X.arc(0, 0, 25, 0, 7); X.moveTo(-25, 0); X.lineTo(25, 0); X.stroke(); X.beginPath(); X.ellipse(0, 0, 11, 25, 0, 0, 7); X.stroke(); },
  school: (c) => { X.beginPath(); X.moveTo(-26, 25); X.lineTo(-26, -8); X.lineTo(0, -26); X.lineTo(26, -8); X.lineTo(26, 25); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(0, 25); X.lineTo(0, 6); X.stroke(); },
  chat: (c) => { X.beginPath(); X.roundRect(-27, -22, 54, 36, 10); X.stroke(); X.beginPath(); X.moveTo(-12, 15); X.lineTo(-14, 27); X.lineTo(2, 15); X.stroke(); },
  keys: (c) => { X.beginPath(); X.roundRect(-29, -18, 58, 36, 8); X.stroke(); X.beginPath(); for (const x of [-15, 0, 15]) { X.moveTo(x, -5); X.lineTo(x + .1, -5); } X.moveTo(-11, 8); X.lineTo(11, 8); X.stroke(); },
};
let ROWS;
function scene() {
  const rk = resetK(), live = 1 - rk;
  const opened = fade(T[5] - .1, .6) * live, off = fade(OFF() - .05, .45) * live, gone = fade(GONE() - .1, .6) * live, back = rk;
  const WIRE = () => wire(BX, 222, BY - 112, fade(T[4], .5), off > .5 ? '#9ba0a7' : OR, wa * (1 - .5 * off), off > .5 ? 0 : 1);
  // server bar
  sh(() => box(150, 128, 780, 84, 24, '#fff'), 26, 10, 'rgba(0,0,0,.12)');
  X.fillStyle = off > .5 ? '#c4c7cc' : OR; [0, 1].forEach(i => { box(182, 148 + i * 24, 46, 18, 5, X.fillStyle); }); txt("Anthropic's server", 252, 171, 44, { f: 'IB' });
  const tg = fade(T[30] - .7, .5) * live; al(tg, () => { toggle(862, 170, off); txt(off > .5 ? 'off' : 'on', 790, 171, 38, { f: 'IS', al: 'right', c: GREY }); });
  // laptop
  sh(() => box(LX, LY, LW, LH_, 34, '#1c1e22'), 60, 34, 'rgba(0,0,0,.22)'); box(LX + 18, LY + 18, LW - 36, LH_ - 36, 18, '#e9edf2');
  const bg = X.createLinearGradient(0, LY + LH_, 0, LY + LH_ + 40); bg.addColorStop(0, '#dfe2e6'); bg.addColorStop(1, '#a9aeb5'); box(24, LY + LH_ - 2, 1032, 34, [4, 4, 22, 22], bg); box(450, LY + LH_ - 2, 180, 13, [0, 0, 12, 12], '#9a9fa6');
  const wa = live * (1 - gone);
  X.save(); X.beginPath(); X.rect(0, 200, W, 98); X.clip(); WIRE(); X.restore();
  // the app window (left): plain grey bars stand for the app
  sh(() => box(96, 298, 408, 490, 18, '#fff'), 24, 8, 'rgba(0,0,0,.12)'); box(96, 298, 408, 58, [18, 18, 0, 0], '#f4f4f2'); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { X.fillStyle = c; X.beginPath(); X.arc(122 + i * 24, 327, 7.5, 0, 7); X.fill(); }); txt('Claude Desktop', 196, 328, 32, { f: 'IS', c: '#33363b' });
  const noSw = fade(T[27] + .1, .5) * (1 - fade(T[30] - .2, .4));
  al(1 - noSw, () => { box(126, 384, 250, 24, 12, '#e6e8eb'); box(126, 424, 330, 24, 12, '#eef0f2'); box(126, 464, 200, 24, 12, '#eef0f2'); });
  al(noSw, () => { txt('Off switch', 126, 412, 38, { f: 'IS' }); X.save(); X.setLineDash([10, 9]); box(384, 386, 92, 52, 26, null, RED, 5); X.restore(); al(fade(wt(27, 'no') - .05, .3), () => txt('none found', 126, 462, 36, { f: 'IB', c: RED })); });
  X.save(); X.beginPath(); X.rect(0, 500, W, 50); X.clip(); WIRE(); X.restore();
  // the hidden file
  const pulse = .5 + .5 * Math.sin(now * Math.PI * 2 / 2.4), there = Math.max(1 - gone, back), hot = (1 - off) * 1;
  X.save(); X.setLineDash([11, 10]); al(Math.max(gone - back, 0), () => box(BX - 88, BY - 100, 176, 176, 26, null, '#b4b8be', 5)); X.restore();
  al(there, () => { al((.25 + .3 * pulse) * Math.max(hot, back), () => box(BX - 102 - 6 * pulse, BY - 114 - 6 * pulse, 204 + 12 * pulse, 204 + 12 * pulse, 36, '#fbd9c8')); const c = off > .5 && back < .5 ? '#9ba0a7' : OR; box(BX - 88, BY - 100, 176, 176, 26, '#fff', c, 7); lock(BX, BY - 12, 1.5, opened, c); });
  const lab = gone > .5 && back < .5 ? 'file removed' : off > .5 && back < .5 ? 'switched off' : 'hidden file'; txt(lab, BX, 767, 34, { f: 'IS', al: 'center', c: '#33363b' });
  // another fraud check that the developers say is still there
  const other = fade(wt(35, 'different') - .1, .5) * live; al(other, () => { box(112, 490, 376, 54, 14, '#fff3ec', OR, 4); txt('another fraud check', 300, 518, 34, { f: 'IS', al: 'center', c: '#8a3a14' }); });
  // magnifier: somebody looks
  const mag = (t0, d) => { const a = Math.min(fade(t0, .4), 1 - fade(t0 + d, .4)); al(a, () => { const k = io(pr(t0 + .1, 1.7)), x = lerp(420, BX, k), y = lerp(430, BY - 12, k); X.strokeStyle = INK; X.lineCap = 'round'; X.lineWidth = 20; X.beginPath(); X.moveTo(x + 84, y + 84); X.lineTo(x + 140, y + 128); X.stroke(); X.lineWidth = 11; X.beginPath(); X.arc(x, y, 116, 0, 7); X.fillStyle = 'rgba(255,255,255,.12)'; X.fill(); X.stroke(); }); };
  // wires: the key comes down, the answers go up
  const gw = '#9ba0a7'; const kk = io(pr(wt(4, 'key') - .35, 2.1));
  if (now > wt(4, 'key') - .4 && opened < .99 && now < T[8]) al(Math.min(fade(wt(4, 'key') - .4, .3), 1 - opened), () => { const y = lerp(250, BY - 90, kk); X.fillStyle = '#fff'; sh(() => { X.beginPath(); X.arc(BX, y, 50, 0, 7); X.fill(); }, 20, 6); key(BX, y, .85, OR); });
  // the list (right)
  const pk = live; {
    sh(() => box(528, 298, 456, 490, 18, '#fff'), 24, 8, 'rgba(0,0,0,.12)'); txt('What it could ask', 556, 332, 36, { f: 'IB' }); X.fillStyle = '#e6e8eb'; X.fillRect(552, 362, 408, 3);
    ROWS.forEach(([ic, s, t0, kind], i) => { const y = 400 + i * 70, a = fade(t0 - .08, .35) * live; al(1 - a, () => { box(560, y - 23, 48, 46, 12, '#eceef1'); box(628, y - 13, [190, 270, 210, 280, 230, 250][i], 26, 13, '#eceef1'); }); al(a, () => { const c = kind === 'no' ? GRN : off > .5 ? '#8a8f96' : OR; X.save(); X.translate(584, y); X.scale(.82, .82); X.strokeStyle = c; X.lineWidth = 6; X.lineCap = X.lineJoin = 'round'; ICON[ic](c); X.restore(); txt(s, 628, y + 1, 36, { f: 'IS', c: off > .5 && kind !== 'no' ? '#6b7078' : INK }); }); });
  }
  // answers go up while it is on
  wire(756, 288, 222, fade(T[7], .5), off > .5 ? gw : OR, pk * (1 - gone) * (1 - .5 * off), off > .5 ? 0 : 1);
  mag(T[2], 3.3); mag(T[26] + .2, 2.2); mag(T[41] + .2, 9);
  { const s = 'ILLUSTRATION', w = mw(s, 21, 'IS') + 26; box(540 - w / 2, LY - 16, w, 32, 16, '#1c1e22'); txt(s, 540, LY + 1, 21, { f: 'IS', al: 'center', c: '#fff' }); }
}

// ---------- the one window with the real pages. Each part slides up when its words are spoken ----------
const DX = 50, DY = 888, DW = 980, TB = 48, DH = 300, IW = 936; let IMG = {}, DOC;
function doc() {
  let i = 0; DOC.forEach((d, j) => { if (now >= d.t0) i = j; }); const d = DOC[i], q = DOC[i - 1], k = i ? io(pr(d.t0, .55)) : 1, bh = DH - TB;
  const hub = d.src === 'hub', a = q && q.src !== d.src ? k : 1, page = s => s === 'hub' ? '#ffffff' : '#FAF9F5', name = s => s === 'hub' ? 'The developers\' report, GitHub' : "Anthropic's Help Center";
  sh(() => box(DX, DY, DW, DH, 22, page(d.src)), 44, 20); X.save(); X.beginPath(); X.roundRect(DX, DY, DW, DH, 22); X.clip();
  X.save(); X.beginPath(); X.rect(DX, DY + TB, DW, bh); X.clip();
  const part = (e, dy) => { X.save(); X.translate(DX + 22, DY + TB + dy); let y = e.pad ?? 22; const off = e.scroll ? e.scroll.reduce((v, [t, to], n) => n ? lerp(v, to, io(pr(t, e.sd || .9))) : to, 0) : 0; y -= off;
    e.parts.forEach(p => { const im = IMG[p.im], z = (p.w || IW) / im.width, hh = (p.crop || im.height) * z; X.imageSmoothingQuality = 'high'; X.drawImage(im, 0, 0, im.width, p.crop || im.height, 0, y, (p.w || IW), hh); if (p.patch) { X.fillStyle = page(e.src); p.patch.forEach(([a, b, c, h]) => X.fillRect(a * z, y + b * z, c * z, h * z)); }
      (p.hl || []).forEach(([a, b, c, h, t0]) => { const kk = io(pr(t0, .5)); if (kk > 0) { X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = '#ffd2b8'; X.beginPath(); X.roundRect((a - 6) * z, y + b * z, (c + 12) * z * kk, h * z, 6); X.fill(); X.restore(); } }); y += hh + (p.gap || 20); }); X.restore();
    const c = page(e.src), edge = (y0, y1, a) => al(a, () => { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c); g.addColorStop(1, c + '00'); X.fillStyle = g; X.fillRect(DX, Math.min(y0, y1), DW, Math.abs(y1 - y0)); }); if (e.scroll) { edge(DY + TB, DY + TB + 34, clamp(off / 30)); edge(DY + DH, DY + DH - 40, 1 - pr(e.scroll[e.scroll.length - 1][0], .9)); } };
  if (k < 1) { al(1 - k, () => part(q, -60 * k)); al(k, () => part(d, 60 * (1 - k))); } else part(d, 0);
  X.restore(); X.fillStyle = '#ececec'; X.fillRect(DX, DY, DW, TB); X.fillStyle = '#dcdcdc'; X.fillRect(DX, DY + TB - 2, DW, 2);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, n) => { X.fillStyle = c; X.beginPath(); X.arc(DX + 30 + n * 26, DY + 24, 8, 0, 7); X.fill(); });
  if (a < 1) txt(name(q.src), 540, DY + 25, 27, { f: 'IS', al: 'center', c: GREY, a: 1 - a }); txt(name(d.src), 540, DY + 25, 27, { f: 'IS', al: 'center', c: GREY, a }); txt('30 Dec 2026', DX + DW - 22, DY + 25, 24, { f: 'IR', al: 'right', c: GREY }); X.restore();
}
function build() {
  ROWS = [['machine', 'Machine ID', wt(8, 'machine')], ['security', 'Security settings', wt(9, 'security')], ['vpn', 'VPN or proxy', wt(10, 'VPN')], ['school', 'School or work PC', wt(11, 'school')], ['chat', 'Chats: not read', wt(14, "didn't"), 'no'], ['keys', 'Key press count', wt(17, 'count')]];
  const rep = { src: 'hub', pad: 34, parts: [{ im: 'report', w: 890 }] };
  DOC = [{ t0: -9, ...rep },
  { t0: T[3] - .1, src: 'hub', pad: 98, parts: [{ im: 'key', hl: [[0, 8, 512, 58, wt(3, 'locked')], [548, 8, 588, 58, wt(4, 'key')]] }] },
  { t0: T[7] - .1, src: 'help', sd: .9, scroll: [[0, 0], [wt(9, 'What') - .1, 480], [wt(10, 'Are') - .1, 645]], parts: [{ im: 'collected' }, { im: 'list', crop: 945, patch: [[880, 893, 227, 53], [962, 866, 145, 80]], hl: [[59, 14, 332, 40, wt(8, 'machine')], [59, 507, 532, 40, wt(9, 'security')], [59, 694, 420, 42, wt(10, 'VPN') - .1], [223, 904, 642, 41, wt(11, 'school') - .1]] }] },
  { t0: T[12], src: 'help', pad: 72, parts: [{ im: 'notread', hl: [[955, 16, 325, 48, wt(14, "didn't")], [0, 84, 635, 50, wt(14, 'chats')], [655, 84, 425, 50, wt(15, 'anything')]] }] },
  { t0: T[20], src: 'help', pad: 32, parts: [{ im: 'fake', crop: 276, hl: [[640, 86, 680, 48, wt(22, 'fake') - .2], [0, 154, 234, 48, wt(22, 'reselling')]] }] },
  { t0: T[23] + .2, src: 'help', pad: 20, parts: [{ im: 'faq', gap: 8 }, { im: 'ten', hl: [[325, 16, 326, 48, wt(24, 'fewer')]] }] },
  { t0: T[25], src: 'help', pad: 22, sd: 1.1, scroll: [[0, 0], [T[28] - .3, 166]], parts: [{ im: 'broader', hl: [[978, 226, 290, 48, wt(28, 'code')], [0, 294, 652, 50, wt(29, 'broader') - .1]] }] },
  { t0: T[30] - .1, src: 'help', pad: 72, parts: [{ im: 'ended', hl: [[0, 14, 738, 48, wt(30, 'off') - .2], [745, 14, 510, 48, wt(31, 'deleting')], [0, 84, 440, 50, wt(31, 'the')]] }] },
  { t0: T[36], src: 'help', pad: 20, parts: [{ im: 'faq', gap: 8, hl: [[0, 8, 664, 58, T[37]]] }, { im: 'ten' }] },
  { t0: T[40], ...rep }];
}
const fx = [], F2 = (t, type, gain = .5) => fx.push({ t, type, gain });
function sounds() { // few and soft
  F2(wt(4, 'key') - .3, 'pop2', .4); F2(T[5], 'tick', .8); ROWS.forEach(r => F2(r[2], 'tick', .55)); F2(OFF(), 'thud', .6); F2(GONE(), 'pop2', .4); F2(wt(27, 'no'), 'thud', .4); F2(wt(35, 'different'), 'pop2', .4);
}
function render(t) {
  now = t; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.fillStyle = '#F1F1F1'; X.fillRect(0, 0, W, H); X.fillStyle = 'rgba(0,0,0,.055)'; for (let x = 20; x < W; x += 40) for (let y = 20; y < H; y += 40) X.fillRect(x - 1.5, y - 1.5, 3, 3);
  scene(); doc(); captions(); txt('@devtraps', 540, 1660, 44, { al: 'center', c: '#C8C8C8' });
}
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };
(async () => {
  for (const f of fs.readdirSync(D + '/assets')) IMG[f.slice(0, -4)] = await loadImage(`${D}/assets/${f}`);
  for (const n in IMG) { const i = IMG[n], c = createCanvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); IMG[n] = c; }
  build(); sounds(); for (const t of T) { now = t; captions(); } fs.writeFileSync(D + '/build/timing.json', JSON.stringify({ duration: DUR, sfx: fx, drops: [], style: 'blueprint' }));
  if (arg('--preview')) { for (const x of arg('--preview').split(',').map(Number)) { render(x); fs.writeFileSync(`${D}/build/s_${x.toFixed(2).padStart(6, '0')}.png`, await cv.encode('png')); } return; }
  if (!arg('--part')) return console.log(DUR, T.map((x, i) => i + ':' + x.toFixed(2)).join(' '));
  const [i, n] = arg('--part').split('/').map(Number), N = Math.round(DUR * FPS), a = Math.floor(N * i / n), b = Math.floor(N * (i + 1) / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-framerate', FPS, '-i', '-', '-threads', '1', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', `${D}/build/part${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) { render(f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r));
})();
