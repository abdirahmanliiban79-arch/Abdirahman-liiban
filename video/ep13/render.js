// EP13: a phone widget made with one message to Claude (29 Dec 2026). Style: faceless-shorts-style, 60 fps.
// The plant is a real Android widget: assets/widget/widget.js, written by Claude and drawn by the Android widget checker in every state (large0..8.svg are the taps 0 to 8). It is labelled as a demo on screen.
// title.jpg, make.jpg, steps.jpg: the Claude Help Center article on Android widgets, captured 29 Dec 2026.
//   NODE_PATH=... node render.js [--preview 1,2 | --part 0/4]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const D = __dirname, W = 1080, H = 1920, FPS = 60;
const FD = process.env.INTER_DIR || '/usr/share/fonts/opentype/inter/';
[['Inter-Regular.otf', 'IR'], ['Inter-SemiBold.otf', 'IS'], ['Inter-ExtraBold.otf', 'IB']].forEach(([f, n]) => GlobalFonts.registerFromPath(FD + f, n));
GlobalFonts.registerFromPath(path.join(D, '../engine/fonts/JetBrainsMono-Bold.ttf'), 'Mono'); GlobalFonts.registerFromPath(path.join(D, '../engine/fonts/ShantellSans-Bold.ttf'), 'Sketch');
const cv = createCanvas(W, H); let X = cv.getContext('2d'); fs.mkdirSync(D + '/build', { recursive: true });
const OR = '#E8703A', INK = '#111111', RED = '#E5484D', GRN = '#30A46C', GREY = '#6b7078';
const WORDS = JSON.parse(fs.readFileSync(D + '/words.json'));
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
const PH = `This *plant* only grows when you [study.]
And you can put one like it on your [phone,]
with *one* [message] to *Claude.*
Look. You study for an *hour,* and you [tap] *once.*
It [grows.]
Keep going, and after *eight* *hours,* it [blooms.]
It even counts the [days] to your *exam.*
So how do you [make] *one?*
Open the *Claude* *app,* start a [new] *chat,*
and say what you [want.]
A *plant* that [grows] every time I *study* for an *hour.*
Then you wait, and Claude writes [all] the *code.*
When it's ready, pick a [size,]
tap [Add] *to* *home* *screen,* and *confirm.*
Now it's on your [phone.]
But there's a [catch.]
You need a [paid] Claude plan,
and [Android] *12* or newer.
It's still in *beta,* so yours will look [different,]
and you may have to ask for a [fix.]
And it *can't* send you a [reminder.]
So [don't] just *copy* this plant.
Think of *one* *thing* you check [every] *day.*
Your [water.]
Your [homework.]
The *days* until a [trip.]
Ask for [that.]
And if your *exam* is close, start with the [plant.]
[Because...]`.split('\n').map(l => l.split(' '));
const P = []; { let i = 0; for (const l of PH) { const g = l.map(w => { const o = w[0] === '[', b = w[0] === '*', s = w.replace(/[[\]*]/g, ''); const [r, a, e] = WORDS[i++]; if (r !== s) throw new Error(`caption "${s}" but voice "${r}"`); return { s, o, b: o || b, a, e }; }); P.push(g); } if (i !== WORDS.length) throw new Error('words left over'); }
const T = P.map(g => g[0].a), wt = (p, s) => { const q = P[p].find(q => q.s.startsWith(s)); if (!q) throw new Error(p + ' ' + s); return q.a; };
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

// ---------- the phone. The widget pictures are what the real widget.js draws in each state ----------
let IMG = {}, SC = []; const CODE = fs.readFileSync(D + '/assets/widget/widget.js', 'utf8').split('\n');
const CLOSE = { x: 90, y: 120, w: 900, h: 1300, r: 96, wx: 147, wy: 222, ww: 786 };
function wall(x, y, w, h, r) { const g = X.createLinearGradient(x, y, x + w * .5, y + h); g.addColorStop(0, '#7FB7A6'); g.addColorStop(.55, '#B9CFA9'); g.addColorStop(1, '#EBC79C'); box(x, y, w, h, r, g); }
function tag(s, cx, y, z = 32) { const w = mw(s, z, 'IS') + 44; box(cx - w / 2, y - z * .82, w, z * 1.64, z * .82, 'rgba(17,17,17,.78)'); txt(s, cx, y + 1, z, { al: 'center', f: 'IS', c: '#fff' }); }
// the state after the taps so far: [[time, state], ...]; a tap shows as a finger mark on the button
function widget(st, x, y, w, tapAt = [159, 379]) {
  const s = w / 374, h = 419 * s; let i = 0; st.forEach(([t], j) => { if (now >= t) i = j; }); const [t, n] = st[i], k = i ? pr(t, .14) : 1;
  sh(() => box(x, y, w, h, 24 * s, '#FFF3DF'), 40, 18, 'rgba(0,0,0,.22)'); X.imageSmoothingQuality = 'high';
  if (k < 1) X.drawImage(IMG['w' + st[i - 1][1]], x, y, w, h); al(k, () => X.drawImage(IMG['w' + n], x, y, w, h));
  st.slice(1).forEach(([t1]) => { const d = now - t1; if (d < -.22 || d > .5) return; const cx = x + tapAt[0] * s, cy = y + tapAt[1] * s;
    if (d > 0) { X.save(); X.globalAlpha = .55 * (1 - d / .5); X.strokeStyle = '#fff'; X.lineWidth = 6; X.beginPath(); X.arc(cx, cy, 34 + 150 * out(d / .5), 0, 7); X.stroke(); X.restore(); }
    al(d < 0 ? 1 + d / .22 : 1 - clamp((d - .12) / .25), () => { X.beginPath(); X.arc(cx, cy, d < 0 ? 46 - 10 * (1 + d / .22) : 36, 0, 7); X.fillStyle = 'rgba(255,255,255,.55)'; X.fill(); X.strokeStyle = 'rgba(17,17,17,.55)'; X.lineWidth = 5; X.stroke(); }); });
}
function closeUp(st, cam) { // cam: [[time, centre x, centre y, zoom, seconds], ...]
  let c = cam[0].slice(1, 4); for (let i = 1; i < cam.length; i++) { const [a, x, y, z, d] = cam[i]; if (now < a) break; const k = io(pr(a, d)); c = [lerp(c[0], x, k), lerp(c[1], y, k), lerp(c[2], z, k)]; }
  const o = CLOSE, L = createLayer(); const main = X; X = L.x; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.save(); X.translate(540, 620); X.scale(c[2], c[2]); X.translate(-c[0], -c[1]);
  sh(() => box(o.x, o.y, o.w, o.h, o.r, '#15171b'), 50, 24, 'rgba(0,0,0,.25)'); wall(o.x + 16, o.y + 16, o.w - 32, o.h - 32, o.r - 14); X.fillStyle = '#15171b'; X.beginPath(); X.arc(540, o.y + 24 + 24, 13, 0, 7); X.fill();
  tag('DEMO WIDGET', o.x + 210, o.y + 56, 30); widget(st, o.wx, o.wy, o.ww); return () => { X.restore(); X.globalCompositeOperation = 'destination-out'; const g = X.createLinearGradient(0, 1105, 0, 1180); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); X.fillStyle = g; X.fillRect(0, 1105, W, H); X.globalCompositeOperation = 'source-over'; X = main; X.drawImage(L.c, 0, 0); };
}
const layers = []; let li = 0; const createLayer = () => { if (!layers[li]) { const c = createCanvas(W, H); layers[li] = { c, x: c.getContext('2d') }; } return layers[li++]; };
const HELP = 'Claude Help Center, 29 Dec 2026', PAPER = '#FAF9F5';
const TXT = 'Make me a home screen widget. A plant that grows every time I study for an hour. Count down to my exam.';
const tint = l => { const r = []; l.split(/("[^"]*"|\b(?:const|return|if|for|let)\b|\/\/.*$|\b\d+\b)/).forEach(s => { if (s) r.push([s, /^"/.test(s) ? '#9fe3b4' : /^\/\//.test(s) ? '#7d8794' : /^(const|return|if|for|let)$/.test(s) ? '#ff9f7a' : /^\d+$/.test(s) ? '#ffd27d' : '#e8eaee']); }); return r; };
function build() {
  const I = IMG, add = (t0, draw, flat) => SC.push({ t0, draw, flat });
  add(0, () => { const e = closeUp([[-9, 4], [wt(0, 'grows'), 5], [wt(0, 'study') + .25, 6]], [[-9, 540, 620, 1, 1], [.05, 540, 640, 1.05, 2.2], [T[1], 540, 610, 1.0, .8], [T[2], 540, 640, 1.06, 1.6]]); e(); const m = wt(2, 'message') - .1; chip('1 message to Claude', 540, 1140, m, OR, 48); });
  const seq = [[-9, 0], [wt(3, 'tap') + .1, 1], [T[5] - .05, 2], [T[5] + .4, 3], [T[5] + .75, 4], [T[5] + 1.1, 5], [T[5] + 1.45, 6], [T[5] + 1.8, 7], [wt(5, 'blooms') - .02, 8]];
  add(T[3], () => { const bl = wt(5, 'blooms'), e = closeUp(seq, [[T[3], 540, 640, 1, 1], [T[3] + .5, 530, 645, 1.11, .9], [T[4] - .1, 540, 625, 1.13, .5], [T[5] - .1, 540, 640, 1.04, .7], [bl - .1, 540, 600, 1.3, .6], [T[6] + .1, 420, 470, 1.45, .8]]); const s = CLOSE.ww / 374; if (now > wt(6, 'counts')) { CAM = { z: 1 }; ring(CLOSE.wx + 11 * s, CLOSE.wy + 16 * s, 138 * s, 70 * s, wt(6, 'days') - .15); } e();
    if (now > bl && now < T[6]) for (let i = 0; i < 34; i++) { const d = now - bl - rnd(i) * .15, a = rnd(i + 40) * 6.28, v = 420 + 520 * rnd(i + 80); if (d > 0 && d < 1.3) { X.save(); X.globalAlpha = clamp(1.3 - d); X.translate(540 + Math.cos(a) * v * out(d / 1.3), 560 + Math.sin(a) * v * .8 * out(d / 1.3) + 260 * d * d); X.rotate(d * 5 + i); X.fillStyle = ['#FF8FB1', OR, GRN, '#FFC53D'][i % 4]; X.fillRect(-11, -7, 22, 14); X.restore(); } } });
  // sketch: the question
  add(T[7], () => push(T[7], () => { const t = T[7]; stroke(rrect(360, 250, 360, 700, 60), t, .5, INK, 8, '#fff'); stroke(rrect(405, 330, 270, 270, 34), t + .35, .4, OR, 8); sc(540, 465, pop(wt(7, 'make')) * (1 + .05 * Math.sin(now * 6)), () => txt('?', 540, 468, 190, { f: 'Sketch', al: 'center', c: OR })); hand('yours', 540, 680, 74, t + .55); arrow(200, 420, 350, 450, t + .4, INK, -40); arrow(880, 420, 730, 450, t + .5, INK, -40); }), 1);
  add(T[8], () => win(HELP, PAPER, () => { const t = T[8], e = shot(I.make, [[t, 674, 505, 1349, 1], [t + .5, 668, 640, 1330, 1.1]]); mark(44, 698, 870, 54, wt(8, 'start') - .1, .7); e(); chip('Claude app, new chat', 540, 950, wt(8, 'Claude') + .3, INK, 46); }));
  add(T[9], () => { const t = T[9], cps = 22.5, n = Math.floor(clamp((now - t - .2) * cps, 0, TXT.length)), Z = 60, ws = TXT.split(' '); sh(() => box(90, 230, 900, 760, 40, '#fff'), 60, 26); box(90, 230, 900, 110, [40, 40, 0, 0], '#111'); txt('Your message', 140, 287, 46, { c: '#fff' });
    let x = 140, y = 420, k = 0; ws.forEach(w => { const a = mw(w + ' ', Z, 'IS'); if (x + a - 14 > 950) { x = 140; y += 88; } const s = w.slice(0, Math.max(0, n - k)); if (s) txt(s, x, y, Z, { f: 'IS', c: /plant|grows|Count/.test(w) ? OR : INK }); if (n >= k && n <= k + w.length && (n < TXT.length ? 1 : Math.floor(now * 2.4) % 2)) { X.fillStyle = OR; X.fillRect(x + mw(s, Z, 'IS') + 4, y - 34, 6, 68); } x += a; k += w.length + 1; }); });
  add(T[11], () => win('widget.js, the real code of the plant', '#14171d', () => { const t = T[11], at = CODE.findIndex(l => l.includes('add(ctx)')), LH = 58, Z = 34, off = lerp(12, at - 6.2, io(pr(t + .15, 1.7))); X.textBaseline = 'middle';
    for (let i = Math.floor(off); i < off + 16; i++) { const l = CODE[i]; if (l === undefined) continue; const y = BY + 40 + (i - off) * LH; if (i === at) { X.fillStyle = `rgba(232,112,58,${.5 * fade(wt(11, 'code') - .25, .3)})`; X.fillRect(WX, y - LH / 2, WW, LH); } X.font = `${Z}px Mono`; X.fillStyle = '#56606e'; X.fillText(String(i + 1).padStart(3), WX + 14, y); let x = WX + 100; tint(l).forEach(([s, c]) => { if (x < WX + WW) { X.fillStyle = c; X.fillText(s.slice(0, 60), x, y); x += X.measureText(s.slice(0, 60)).width; } }); }
    chip('1 tap adds 1 hour', 540, 965, wt(11, 'code') - .1, OR, 48); }));
  add(T[12], () => win(HELP, PAPER, () => { const t = T[12], e = shot(I.steps, [[t, 700, 420, 1500, 1], [t + .4, 645, 480, 1270, 1]]); ring(123, 393, 270, 66, wt(12, 'pick')); ring(123, 494, 614, 70, T[13] + .1); ring(123, 594, 890, 70, wt(13, 'confirm') - .05, GRN); e(); }));
  add(T[14], () => { const t = T[14], pw = 520, ph = 930, px = 540 - pw / 2, py = 130; sh(() => box(px, py, pw, ph, 70, '#15171b'), 60, 28); wall(px + 12, py + 12, pw - 24, ph - 24, 60); X.fillStyle = '#15171b'; X.beginPath(); X.arc(540, py + 42, 10, 0, 7); X.fill(); tag('DEMO', 540, py + 100, 28); sc(540, 560, pop(t + .15, .4), () => widget([[-9, 3]], px + 40, 322, pw - 80)); });
  add(T[15], () => push(T[15], () => { const t = T[15]; stroke(wob([[540, 300], [640, 470], [740, 640], [840, 810], [690, 812], [540, 808], [390, 812], [240, 810], [340, 640], [440, 470], [540, 300]], 3, 4), t, .45, RED, 14, '#fff'); sc(540, 640, pop(wt(15, 'catch') - .1), () => txt('!', 540, 645, 290, { f: 'Sketch', al: 'center', c: RED })); }), 1);
  add(T[16], () => win(HELP, PAPER, () => { const t = T[16], e = shot(I.title, [[t, 562, 480, 1125, 1], [t + .3, 562, 850, 1070, .8]]); mark(80, 950, 860, 62, wt(16, 'paid') - .05, .7); e(); chip('Pro, Max or Ultra', 540, 945, wt(16, 'paid') + .3, INK, 48); }));
  add(T[17], () => win(HELP, PAPER, () => { const t = T[17], e = shot(I.make, [[t, 674, 420, 1349, 1], [t + .15, 672, 345, 1345, .7]]); mark(1060, 194, 216, 56, wt(17, '12') - .3, .3); mark(108, 262, 130, 54, wt(17, 'or') - .05, .3); e(); chip('iPhone: iOS 26.4 or newer', 540, 290, wt(17, 'or'), INK, 46); }));
  add(T[18], () => { const t = T[18], p = (n, x, y, w, h, t0, r) => sc(x + w / 2, y + h / 2, pop(t0, .35), () => { X.save(); X.translate(0, 7 * Math.sin(now * 2 + x)); sh(() => box(x, y, w, h, r, '#FFF3DF'), 36, 16); X.drawImage(I[n], x, y, w, h); X.restore(); }); p('dark', 80, 140, 440, 493, t + .1, 28); p('tall', 610, 140, 270, 632, t + .45, 36); p('wide', 80, 680, 500, 273, t + .8, 32); p('small', 640, 805, 220, 251, t + 1.1, 29); tag('DEMO: other sizes and dark mode', 330, 1005, 28); if (now > T[19]) chip('Ask Claude to change it', 540, 1120, wt(19, 'ask') - .1, OR, 52); });
  add(T[20], () => push(T[20], () => { const t = T[20], n = wt(20, "can't"); stroke(wob([[330, 720], [390, 640], [400, 500], [440, 390], [540, 345], [640, 390], [680, 500], [690, 640], [750, 720], [540, 724], [330, 720]], 2.5, 9), t, .6, INK, 11, '#fff'); stroke(wob([[480, 745], [505, 795], [540, 810], [575, 795], [600, 745]], 2, 3), t + .45, .25, INK, 11); stroke(line(540, 340, 540, 295), t + .5, .1, INK, 12); stroke(line(270, 850, 810, 270), Math.max(n, t + .6), .3, RED, 20); hand('no reminders', 540, 960, 84, wt(20, 'send'), RED); }), 1);
  add(T[21], () => { const t = T[21]; X.save(); X.translate(540, 600); X.rotate(-.04 + .012 * Math.sin(now * 2)); X.translate(-540, -600); widget([[-9, 8]], 195, 230, 690); X.restore(); stroke(line(230, 930, 850, 280), wt(21, 'copy'), .3, RED, 24); tag('DEMO WIDGET', 540, 175, 30); });
  add(T[22], () => push(T[22], () => { const t = T[22], at = [T[23], T[24], T[25]], c = [['#3E8FD0', 'water'], [GRN, 'homework'], [OR, 'trip']]; const go = T[26];
    c.forEach(([col, s], i) => { const x = 70 + i * 325, y = 400, on = now >= at[i] - .05; stroke(rrect(x, y, 290, 360, 44), t + .15 + i * .18, .4, on ? col : INK, 9, '#fff'); if (!on) al(fade(t + .5 + i * .18), () => txt('?', x + 145, y + 180, 130, { f: 'Sketch', al: 'center', c: '#b9bdc4' })); hand(s, x + 145, y + 295, s === 'homework' ? 47 : 58, at[i] + .15, col); const m = x + 145, n = y + 140, a = at[i];
      if (i === 0) stroke(wob([[m, n - 85], [m + 40, n - 25], [m + 58, n + 25], [m + 40, n + 65], [m, n + 80], [m - 40, n + 65], [m - 58, n + 25], [m - 40, n - 25], [m, n - 85]], 1.5, 2), a - .05, .35, col, 9, '#d3e8f8');
      if (i === 1) [-50, 5, 60].forEach((d, j) => { stroke([[m - 70, n + d], [m - 55, n + d + 16], [m - 30, n + d - 18]], a + j * .12, .15, col, 9); stroke(line(m - 5, n + d, m + 70, n + d), a + .06 + j * .12, .15, INK, 8); });
      if (i === 2) { stroke(rrect(m - 75, n - 30, 150, 105, 18), a - .05, .3, col, 9, '#fde3d6'); stroke(wob([[m - 30, n - 32], [m - 30, n - 65], [m + 30, n - 65], [m + 30, n - 32]], 1.5, 6), a + .15, .2, col, 9); } });
    hand('one thing', 540, 290, 96, wt(22, 'one') - .05); stroke(line(330, 350, 750, 350, 8), wt(22, 'every'), .3, OR, 10); sc(540, 890, pop(go), () => { box(265, 842, 550, 104, 52, OR); txt('ask Claude for that', 540, 896, 52, { al: 'center', c: '#fff' }); }); }), 1);
  add(T[27], () => closeUp([[-9, 4]], [[T[27], 540, 640, 1.14, 1], [T[27] + .1, 540, 620, 1, Math.max(1, END - T[27] - .3)]])());
}
function bg() {
  X.fillStyle = '#F1F1F1'; X.fillRect(0, 0, W, H); X.fillStyle = 'rgba(0,0,0,.07)'; const o = (now / DUR * 80) % 40;
  for (let x = o; x < W; x += 40) for (let y = o; y < H; y += 40) X.fillRect(x - 1.5, y - 1.5, 3, 3);
  for (let i = 0; i < 14; i++) { const a = now / DUR * Math.PI * 2, x = (i * 197 % W) + 26 * Math.sin(a * (1 + i % 3) + i), y = (i * 331 % 1800) + 40 * Math.cos(a * (1 + i % 2) + i * 2); X.fillStyle = i % 3 ? 'rgba(0,0,0,.05)' : 'rgba(232,112,58,.16)'; X.beginPath(); X.arc(x, y, 5 + i % 4 * 3, 0, 7); X.fill(); }
}
function render(t) {
  now = t; li = 0; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; bg();
  let i = 0; SC.forEach((s, j) => { if (now >= s.t0) i = j; }); const s = SC[i], k = i ? out(pr(s.t0, .3)) : 1, dir = i % 2 ? 1 : -1;
  if (k < 1) { X.save(); X.translate(0, 0); al(1 - pr(s.t0, .2), () => { X.translate(-dir * 900 * k, -40 * k); X.translate(540, 600); X.rotate(-dir * .10 * k); X.translate(-540, -600); SC[i - 1].draw(); }); X.restore(); }
  X.save(); if (s.flat) al(1, () => s.draw()); else al(k, () => { X.translate(540 + dir * 420 * (1 - k), 600 + 40 * (1 - k)); X.transform(1, dir * .12 * (1 - k), 0, 1, 0, 0); X.scale(.88 + .12 * k, .88 + .12 * k); X.translate(-540, -600); s.draw(); }); X.restore();
  captions(); txt('@devtraps', 540, 1660, 44, { al: 'center', c: '#C8C8C8' });
}
const fx = []; const F2 = (t, type, gain = .5) => fx.push({ t, type, gain });
function sounds() {
  SC.forEach((s, i) => i && F2(s.t0 + .05, s.flat ? 'scribble' : 'whoosh', s.flat ? .6 : .5));
  [wt(0, 'grows'), wt(0, 'study') + .25, wt(3, 'tap') + .1, T[5] - .05, T[5] + .4, T[5] + .75, T[5] + 1.1, T[5] + 1.45, T[5] + 1.8].forEach(t => F2(t, 'pop', .6)); F2(wt(2, 'message') - .1, 'ding', .5);
  F2(wt(5, 'blooms'), 'sparkle', 1); F2(wt(6, 'days') - .15, 'scribble', .4); F2(wt(7, 'make'), 'thud', .7); F2(T[9] + .3, 'type', .5); F2(T[9] + 1.5, 'type', .5); F2(T[9] + 2.7, 'type', .5); F2(T[11] + .2, 'type', .5); F2(wt(11, 'code'), 'pop', .5);
  [wt(12, 'pick'), T[13] + .1, wt(13, 'confirm')].forEach(t => F2(t, 'tick', .7)); F2(T[14] + .2, 'sparkle', .8); F2(wt(15, 'catch') - .1, 'thud', .9); F2(wt(16, 'paid') + .3, 'pop', .5); F2(wt(17, 'or'), 'pop', .5); [.1, .45, .8, 1.1].forEach(d => F2(T[18] + d, 'pop', .4)); F2(wt(19, 'ask'), 'ding', .5);
  F2(wt(20, "can't"), 'thud', .7); F2(wt(21, 'copy'), 'scribble', .6); [23, 24, 25].forEach(i => F2(T[i], 'scribble', .5)); F2(T[26], 'ding', .6);
}
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };
(async () => {
  const svg = async n => loadImage(Buffer.from(fs.readFileSync(`${D}/assets/widget/${n}.svg`, 'utf8').replace(/width="(\d+)" height="(\d+)"/, (m, a, b) => `width="${a * 1.5}" height="${b * 1.5}"`)));
  for (let n = 0; n < 9; n++) IMG['w' + n] = await svg('large' + n); for (const n of ['tall', 'wide', 'dark', 'small']) IMG[n] = await svg(n);
  for (const n in IMG) { const i = IMG[n], c = createCanvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0, i.width, i.height); IMG[n] = c; } // drawn once, so each frame is fast
  for (const n of ['title', 'make', 'steps']) IMG[n] = await loadImage(`${D}/assets/${n}.jpg`);
  build(); sounds(); fs.writeFileSync(D + '/build/timing.json', JSON.stringify({ duration: DUR, sfx: fx, drops: [], style: 'chat' }));
  if (arg('--preview')) { for (const x of arg('--preview').split(',').map(Number)) { render(x); fs.writeFileSync(`${D}/build/s_${x.toFixed(2).padStart(6, '0')}.png`, await cv.encode('png')); } return; }
  if (!arg('--part')) return console.log(DUR, SC.map(s => +s.t0.toFixed(2)).join(' '), '|', T.map(x => +x.toFixed(2)).join(' '));
  const [i, n] = arg('--part').split('/').map(Number), N = Math.round(DUR * FPS), a = Math.floor(N * i / n), b = Math.floor(N * (i + 1) / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-framerate', FPS, '-i', '-', '-threads', '1', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', `${D}/build/part${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) { render(f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r));
})();
