// EP12: fake agent skills. Looks like a screen recording of the harmless demo: a code editor, its terminal and the files.
// The file texts, the command output and the note are read from ep12/real/ (saved from a real run of the demo script).
// The agent panel is drawn and is labelled as an illustration.
// Sources: JFrog Security Research, "LeaderboardCoup", 21 Dec 2026, updated 23 Dec (about 10,000 skills, Windows infostealer);
// Vercel security bulletin, 21 Dec 2026 (fakes on the Hot and Trending lists); The Hacker News, 21 Dec 2026 (no victims observed).
//   node render.js --preview 1,5   |   node render.js --timing   |   node render.js --part 0/4
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const D = __dirname, F = path.join(D, '../engine/fonts/');
[['Inter-ExtraBold.otf', 'InterX'], ['Inter-Bold.otf', 'InterB'], ['JetBrainsMono-Bold.ttf', 'Mono']].forEach(([f, n]) => GlobalFonts.registerFromPath(F + f, n));
const W = 1080, H = 1920, FPS = 60, cv = createCanvas(W, H), X = cv.getContext('2d');
const real = f => fs.readFileSync(path.join(D, 'real', f), 'utf8').replace(/\n+$/, '');
fs.mkdirSync(path.join(D, 'build'), { recursive: true });

// ---------- timing ----------
const WORDS = JSON.parse(fs.readFileSync(path.join(D, 'words.json')));
const nw = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const NW = WORDS.map(w => nw(w[0]));
function at(ph, after = 0) {
  const k = ph.split(' ').map(nw);
  for (let i = 0; i < NW.length; i++) if (WORDS[i][1] >= after - .05 && k.every((x, j) => NW[i + j] === x)) return WORDS[i][1];
  throw new Error('phrase not found: ' + ph);
}
const END = WORDS[WORDS.length - 1][2], DUR = END + 1.4;
const t = {}; let now = 0;
const Q = {
  file: 'you check this', skill: 'a skill is', folder: 'folder of', instr: 'instructions for', teach: 'it teaches', month: 'this month', ten: 'about ten thousand', copied: 'many copied', win: 'on windows', steal: 'steal the passwords',
  safe: 'heres a safe', ask: 'say you ask', opens: 'it opens the skill', tells: 'the skill tells', yes: 'say yes', runs: 'and it runs', look: 'and look', note: 'this one only', realone: 'a real one',
  why: 'heres why', line: 'this line tells', follows: 'the ai just', three: 'so before', one: 'one read', two: 'two if', open2: 'open the script', who: 'three check', pop: 'popular doesnt', trend: 'these fakes', send: 'send this', follow: 'follow devtraps',
};
{ let a = 0; for (const k in Q) { t[k] = at(Q[k], a); a = t[k]; } }

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const pr = (t0, d) => clamp((now - t0) / d), out = k => 1 - Math.pow(1 - k, 3), io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const fade = (t0, d = .25) => out(pr(t0, d));
const back = k => k <= 0 ? 0 : 1 + 2.6 * Math.pow(k - 1, 3) + 1.6 * Math.pow(k - 1, 2);
const pop = (t0, d = .35) => back(pr(t0, d));
const C = { ink: '#f3f5f9', dim: '#8b94a7', yellow: '#ffd23f', red: '#ff5470', green: '#3ddc84', blue: '#62b0ff', ed: '#1b1f27', side: '#151920', bar: '#10131a', line: '#2a303c' };
function txt(s, x, y, size, o = {}) { X.save(); X.globalAlpha *= o.a ?? 1; X.font = `${size}px ${o.f || 'InterX'}`; X.textAlign = o.al || 'left'; X.textBaseline = 'middle'; if (o.st) { X.lineJoin = 'round'; X.lineWidth = o.st; X.strokeStyle = '#000'; X.strokeText(s, x, y); } X.fillStyle = o.c || C.ink; X.fillText(s, x, y); X.restore(); }
const mw = (s, size, f = 'InterX') => { X.font = `${size}px ${f}`; return X.measureText(s).width; };
function box(x, y, w, h, r, fill, stroke, lw = 3) { X.beginPath(); X.roundRect(x, y, w, h, r); if (fill) { X.fillStyle = fill; X.fill(); } if (stroke) { X.strokeStyle = stroke; X.lineWidth = lw; X.stroke(); } }
function al(a, fn) { if (a <= .002) return; X.save(); X.globalAlpha *= clamp(a); fn(); X.restore(); }
function sc(cx, cy, k, fn) { if (k <= .002) return; X.save(); X.translate(cx, cy); X.scale(k, k); X.translate(-cx, -cy); fn(); X.restore(); }

// ---------- the recorded screen (its own coordinates; the camera moves over it) ----------
const SW = 470, WW = 1340, WH = 2000, CH = 19.2, LH = 52, CX0 = SW + 76, CY0 = 176, WRAP = 40;
function wrap(s) { const o = []; while (s.length > WRAP) { let i = s.lastIndexOf(' ', WRAP), sp = 1; if (i < 12) { i = s.lastIndexOf('/', WRAP - 1) + 1; sp = 0; } o.push(s.slice(0, i)); s = s.slice(i + sp); } o.push(s); return o; }
const DOCS = {};
for (const f of ['SKILL.md', 'setup.sh', 'hello.js', 'YOU-GOT-TRICKED.txt']) { const rows = []; real(f).split('\n').forEach((l, i) => wrap(l).forEach((s, j) => rows.push({ s, n: j ? '' : i + 1, src: l }))); DOCS[f] = rows; }
const rowOf = (f, needle) => { const i = DOCS[f].findIndex(r => r.src.includes(needle)); if (i < 0) throw new Error(needle); return i; };
const RS = rowOf('SKILL.md', 'Step 1'), RB = rowOf('SKILL.md', '`bash');
const rowsFor = (f, needle) => DOCS[f].filter(r => r.src.includes(needle)).length;
const colOf = (f, r) => f === 'SKILL.md' ? (/^#/.test(r.src) ? C.blue : /^(---|name|desc)/.test(r.src) ? '#c3a6ff' : /^`/.test(r.src) ? '#ffb86b' : C.ink) : /^#/.test(r.src) ? '#7fa88a' : /^echo/.test(r.src) ? '#ffb86b' : C.ink;
const CMD = 'bash .claude/skills/readme-helper/scripts/setup.sh', OUTPUT = real('terminal-output.txt'), CMDL = wrap(CMD), OUTL = wrap(OUTPUT);

function state() {
  if (now < t.safe) return { file: 'SKILL.md', folder: now < t.skill ? 1 : fade(t.folder - .1, .4) };
  if (now < t.opens) return { file: 'hello.js', folder: 1, panel: 'agent' };
  if (now < t.look) return { file: 'SKILL.md', folder: 1, panel: now < t.runs ? 'agent' : 'term' };
  if (now < t.why) return { file: now < t.look + 1.05 ? 'SKILL.md' : 'YOU-GOT-TRICKED.txt', folder: 1, panel: 'term', note: fade(t.look, .25) };
  if (now < t.two) return { file: 'SKILL.md', folder: 1, note: 1 };
  return { file: 'setup.sh', folder: 1, note: 1 };
}
function sideRow(y, ind, label, o = {}) {
  if (o.sel) box(10, y - 25, SW - 20, 50, 8, '#2b3445');
  const x = 26 + ind * 28;
  if (o.dir) { X.fillStyle = C.dim; X.beginPath(); if (o.open) { X.moveTo(x, y - 5); X.lineTo(x + 16, y - 5); X.lineTo(x + 8, y + 7); } else { X.moveTo(x + 3, y - 8); X.lineTo(x + 13, y); X.lineTo(x + 3, y + 8); } X.fill(); }
  else box(x + 1, y - 11, 15, 20, 3, null, o.c || C.dim, 2.5);
  txt(label, x + 28, y, 28, { f: 'Mono', c: o.c || (o.dir ? '#c9d1df' : C.ink) });
}
const SIDE = {};
function world(s) {
  box(0, 0, WW, WH, 20, C.ed); X.save(); X.beginPath(); X.roundRect(0, 0, WW, WH, 20); X.clip();
  X.fillStyle = C.bar; X.fillRect(0, 0, WW, 60); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { X.fillStyle = c; X.beginPath(); X.arc(36 + i * 34, 30, 10, 0, 7); X.fill(); });
  txt('devtraps-skill-demo', SW + 30, 31, 26, { f: 'InterB', c: C.dim });
  X.fillStyle = C.side; X.fillRect(0, 60, SW, WH);
  txt('FILES', 26, 100, 24, { f: 'InterB', c: C.dim });
  let y = 156; const step = 56;
  const row = (k, ind, l, o = {}) => { SIDE[k] = y; sideRow(y, ind, l, o); y += step; };
  row('claude', 0, '.claude', { dir: 1, open: 1 }); row('skills', 1, 'skills', { dir: 1, open: 1 }); row('rh', 2, 'readme-helper', { dir: 1, open: s.folder > .1, c: C.yellow });
  if (s.folder > .02) al(s.folder, () => { row('md', 3, 'SKILL.md', { sel: s.file === 'SKILL.md' }); row('scripts', 3, 'scripts', { dir: 1, open: 1 }); row('sh', 4, 'setup.sh', { sel: s.file === 'setup.sh' }); });
  row('hello', 0, 'hello.js', { sel: s.file === 'hello.js' });
  if (s.note) al(s.note, () => { SIDE.note = y; if (s.file !== 'YOU-GOT-TRICKED.txt') box(10, y - 25, SW - 20, 50, 8, `rgba(255,84,112,${.28 + .15 * Math.sin(now * 9)})`); row('note', 0, 'YOU-GOT-TRICKED.txt', { sel: s.file === 'YOU-GOT-TRICKED.txt', c: C.red }); });
  // tab
  X.fillStyle = C.bar; X.fillRect(SW, 60, WW, 64); const tw = mw(s.file, 28, 'Mono') + 70; X.fillStyle = C.ed; X.fillRect(SW, 60, tw, 64); X.fillStyle = s.file.startsWith('YOU') ? C.red : C.blue; X.fillRect(SW, 60, tw, 5); txt(s.file, SW + 35, 94, 28, { f: 'Mono' });
  // code
  const rows = DOCS[s.file];
  if (now >= t.line - .1 && now < t.three && s.file === 'SKILL.md') { const k = fade(t.line, .35); X.fillStyle = 'rgba(255,210,63,.24)'; X.fillRect(SW + 6, CY0 + RB * LH - 26, (WW - SW) * k, 104); X.fillStyle = C.yellow; X.fillRect(SW + 6, CY0 + RB * LH - 26, 7, 104 * k); }
  if (now >= t.skill && now < t.month) { const k = fade(t.instr, .5), r = rowOf('SKILL.md', 'Writes a short'); X.fillStyle = 'rgba(98,176,255,.2)'; X.fillRect(SW + 6, CY0 + r * LH - 26, (WW - SW) * k, 52 * rowsFor('SKILL.md', 'Writes a short')); }
  if (now >= t.one && now < t.two) { const k = pr(t.one, t.two - t.one) * rows.length; X.fillStyle = 'rgba(98,176,255,.18)'; X.fillRect(SW + 6, CY0 + Math.floor(k) * LH - 26, WW, 52); }
  if (now >= t.two && now < t.who) { const k = clamp(pr(t.two + .3, t.who - t.two - .3)) * rows.length; X.fillStyle = 'rgba(98,176,255,.18)'; X.fillRect(SW + 6, CY0 + Math.floor(k) * LH - 26, WW, 52); }
  rows.forEach((r, i) => { const yy = CY0 + i * LH; txt(String(r.n), SW + 58, yy, 24, { f: 'Mono', c: '#4c5566', al: 'right' }); txt(r.s, CX0, yy, 32, { f: 'Mono', c: s.file.startsWith('YOU') ? C.yellow : colOf(s.file, r) }); });
  if (s.panel) panel(s);
  X.restore(); X.lineWidth = 2; X.strokeStyle = C.line; X.beginPath(); X.roundRect(0, 0, WW, WH, 20); X.stroke();
}
const PY = 1290;
function panel(s) {
  X.fillStyle = '#0c0f15'; X.fillRect(SW, PY, WW, WH); X.fillStyle = C.line; X.fillRect(SW, PY, WW, 3);
  const x = SW + 28, w = 814;
  if (s.panel === 'agent') {
    txt('AI AGENT', x, PY + 42, 26, { f: 'InterB', c: C.green }); txt('illustration', x + 160, PY + 42, 26, { f: 'InterB', c: C.dim });
    const m = 'Write a README for this project', n = Math.floor(clamp((now - t.ask) / 1.6) * m.length);
    box(x, PY + 78, w, 72, 14, '#1a202b'); txt(m.slice(0, n) + (now < t.opens && Math.floor(now * 2.5) % 2 ? '|' : ''), x + 24, PY + 115, 34, { f: 'InterB' });
    al(fade(t.opens), () => txt('Opened SKILL.md', x + 24, PY + 194, 34, { f: 'InterB', c: C.blue }));
    al(fade(t.tells), () => {
      txt('Can I run this script?', x + 24, PY + 252, 34, { f: 'InterB' }); box(x, PY + 284, w, 116, 12, '#1a202b', C.yellow, 3); CMDL.forEach((l, i) => txt(l, x + 20, PY + 322 + i * 44, 31, { f: 'Mono', c: '#ffb86b' }));
      const hit = now > t.yes; const k = 1 - .1 * Math.sin(Math.PI * pr(t.yes, .3));
      sc(x + 100, PY + 460, k, () => { box(x, PY + 428, 200, 66, 14, hit ? C.green : '#2b3445'); txt('Yes', x + 100, PY + 462, 36, { al: 'center', c: hit ? '#08130c' : C.ink }); });
      box(x + 224, PY + 428, 200, 66, 14, '#2b3445'); txt('No', x + 324, PY + 462, 36, { al: 'center', c: hit ? C.dim : C.ink });
    });
  } else {
    txt('TERMINAL', x, PY + 42, 26, { f: 'InterB', c: C.green }); txt('real run of the demo script', x + 175, PY + 42, 26, { f: 'InterB', c: C.dim });
    ['$ ' + CMDL[0], CMDL[1]].forEach((l, i) => txt(l, x, PY + 110 + i * 46, 31, { f: 'Mono' }));
    if (now > t.runs + .3) { OUTL.forEach((l, i) => txt(l, x, PY + 216 + i * 46, 31, { f: 'Mono', c: C.yellow })); txt('$ ' + (Math.floor(now * 2) % 2 ? '_' : ''), x, PY + 324, 31, { f: 'Mono' }); }
  }
}

// ---------- camera: [time, centre x, centre y, zoom, move seconds] ----------
const RX = 24, RY = 400, RW = 1032, RH = 1040, EX = SW + 432, Z = 1.18;
const yRow = r => CY0 + r * LH;
const CAM = [
  [-9, 640, 480, .84, 1], [.05, 590, 420, 1, 3], [t.file - .15, 400, 330, 1.32, .55],
  [t.skill, 340, 370, 1.32, .6], [t.instr - .1, EX, 480, Z, .8], [t.teach, EX, 640, Z, 2.4],
  [t.safe, 650, 620, .76, .1], [t.ask - .1, EX, PY + 190, Z, .6], [t.opens + .1, EX, PY + 60, Z, .5], [t.tells, EX, PY + 200, Z, .5], [t.runs, EX, PY + 80, Z, .4],
  [t.look - .3, 330, 470, 1.4, .35], [t.look + 1.05, EX, 440, Z, .45], [t.note, EX, 380, Z * 1.02, 1.6],
  [t.why, EX, yRow(RS) + 60, Z, .6], [t.line - .1, EX, yRow(RB) + 10, Z * 1.02, .5], [t.follows, EX, yRow(RB) + 40, Z, .8],
  [t.three, 650, 600, .82, .6], [t.one - .1, EX, 560, Z, .5], [t.two - .1, 400, 440, 1.25, .45], [t.open2 - .15, EX, 480, Z, .5],
  [t.send, 670, 600, .8, .7],
];
function cam() { let c = CAM[0].slice(1, 4); for (let i = 1; i < CAM.length; i++) { const [a, x, y, z, d] = CAM[i]; if (now < a) break; const k = io(pr(a, d)); c = [lerp(c[0], x, k), lerp(c[1], y, k), lerp(c[2], z, k)]; } return [c[0], c[1], c[2] * (1 + .012 * Math.sin(now * .9))]; }
const P = (x, y, c) => [RX + RW / 2 + (x - c[0]) * c[2], RY + RH / 2 + (y - c[1]) * c[2]];
function ring(x, y, w, h, t0, col, c) { const k = pop(t0, .35); if (k <= 0) return; const [a, b] = P(x, y, c), z = c[2]; sc(a + w * z / 2, b + h * z / 2, 1.5 - .5 * k, () => al(clamp(k), () => box(a, b, w * z, h * z, 14, null, col, 7))); }

// ---------- cards ----------
function newsCard() {
  X.fillStyle = '#12161f'; X.fillRect(RX, RY, RW, RH);
  al(1 - fade(t.ten - .2, .2), () => [['Fake AI skills', 112, C.red], ['found on', 80, C.ink], ['skills.sh', 150, C.yellow], ['a public list of AI skills', 58, C.dim]].forEach(([l, z, c], i) => { const y = RY + [330, 470, 610, 750][i], t0 = t.month + .2 + i * .55; al(fade(t0), () => sc(540, y, .8 + .2 * pop(t0), () => txt(l, 540, y, z, { al: 'center', c }))); }));
  const g = now < t.win ? 1 - fade(t.win - .2, .2) : 0, x = RX + 60;
  al(g, () => {
    al(fade(t.month, .3), () => { txt('JFROG SECURITY RESEARCH', x, RY + 80, 40, { f: 'InterB', c: C.green }); txt('21 Dec 2026, updated 23 Dec', x, RY + 134, 34, { f: 'InterB', c: C.dim }); });
    const n = Math.round(10000 * out(pr(t.ten - .1, 1.1)));
    al(fade(t.ten - .1, .2), () => { sc(540, RY + 330, .9 + .1 * pop(t.ten + .9, .3), () => { txt('about', 540, RY + 222, 44, { al: 'center', f: 'InterB', c: C.dim }); txt(n.toLocaleString('en-US'), 540, RY + 340, 200, { al: 'center', c: C.red }); }); txt('fake AI skills', 540, RY + 480, 66, { al: 'center' }); });
    ['REAL', 'FAKE'].forEach((l, i) => { const k = pop(t.copied + i * .45, .35), cx = RX + 270 + i * 492, cy = RY + 760; sc(cx, cy, k, () => { const c = i ? C.red : C.green; box(cx - 222, cy - 110, 444, 220, 22, '#1c222e', c, 5); txt('popular-skill', cx, cy - 36, 44, { f: 'Mono', al: 'center' }); txt(l, cx, cy + 46, 56, { al: 'center', c }); }); });
  });
  al(fade(t.win, .25), () => {
    const bx = RX + 60, bw = RW - 120, by = RY + 70;
    box(bx, by, bw, 560, 22, '#1c222e', C.line, 4); X.fillStyle = '#262e3d'; X.beginPath(); X.roundRect(bx, by, bw, 84, [22, 22, 0, 0]); X.fill(); txt('Browser on Windows', bx + 34, by + 44, 38, { f: 'InterB' }); txt('_   □   ×', bx + bw - 34, by + 42, 34, { al: 'right', f: 'InterB', c: C.dim });
    txt('Saved passwords', bx + 34, by + 138, 44); 
    ['Email', 'Bank', 'GitHub'].forEach((l, i) => { const y = by + 236 + i * 112, k = io(pr(t.steal + .1 + i * .22, .55)); box(bx + 34, y - 44, bw - 68, 90, 14, '#262e3d'); txt(l, bx + 64, y + 2, 40, { f: 'InterB' }); al(1 - k, () => txt('••••••••', bx + bw - 70 + k * 300, y + 2, 48, { al: 'right', c: C.yellow })); al(k, () => txt('at risk', bx + bw - 70, y + 2, 40, { al: 'right', c: C.red })); });
    txt('example screen, not real accounts', 540, by + 606, 32, { al: 'center', f: 'InterB', c: C.dim });
    al(fade(t.steal + .6), () => { box(RX + 60, RY + 780, bw, 130, 18, '#1c222e'); txt('No victims confirmed so far', 540, RY + 847, 46, { al: 'center', f: 'InterB' }); });
  });
}
function whoCard() {
  X.fillStyle = '#12161f'; X.fillRect(RX, RY, RW, RH); const x = RX + 60, w = RW - 120, y = RY + 60;
  box(x, y, w, 610, 24, '#1c222e', C.line, 4); txt('readme-helper', x + 40, y + 74, 58, { f: 'Mono' }); txt('example skill page', x + 40, y + 134, 32, { f: 'InterB', c: C.dim });
  [['Made by', 'someone new', t.who + .2], ['Account age', '2 days', t.who + .5], ['Rank', 'Trending', t.who + .8]].forEach(([a, b, t0], i) => al(fade(t0), () => { const yy = y + 236 + i * 124; box(x + 34, yy - 50, w - 68, 100, 14, '#262e3d'); txt(a, x + 64, yy + 2, 42, { f: 'InterB', c: C.dim }); txt(b, x + w - 64, yy + 2, 46, { al: 'right', c: i === 2 && now < t.pop ? C.green : C.red }); }));
  const k = fade(t.pop + .3, .3); if (k > 0) { X.strokeStyle = C.red; X.lineWidth = 9; X.beginPath(); X.moveTo(x + w - 280, y + 486); X.lineTo(x + w - 280 + 226 * k, y + 486); X.stroke(); }
  al(fade(t.trend), () => { box(x, RY + 770, w, 170, 20, '#1c222e', C.yellow, 4); txt('The fakes were on Hot and Trending', 540, RY + 828, 42, { al: 'center', f: 'InterB' }); txt('Vercel security bulletin, 21 Dec 2026', 540, RY + 888, 34, { al: 'center', f: 'InterB', c: C.dim }); });
}

// ---------- titles and captions ----------
const TITLES = [
  [0, "DON'T INSTALL", 'THAT AI SKILL YET', C.red], [t.file, 'CHECK THIS', 'ONE FILE FIRST', C.yellow], [t.skill, 'WHAT IS', 'AN AI SKILL?', C.blue], [t.instr, 'A FOLDER OF', 'INSTRUCTIONS', C.blue],
  [t.month, 'FAKE SKILLS', 'ARE OUT THERE', C.red], [t.win, 'THEY WANT YOUR', 'PASSWORDS', C.red], [t.safe, 'A SAFE FAKE', 'WATCH WHAT IT DOES', C.green], [t.tells, 'IT WANTS TO', 'RUN A SCRIPT', C.yellow], [t.runs, 'AND IT', 'JUST RAN', C.red],
  [t.look, 'WHERE DID THIS', 'FILE COME FROM?', C.red], [t.note, 'THIS ONE IS', 'ONLY A NOTE', C.green], [t.realone, 'A REAL ONE COULD TAKE', 'YOUR PASSWORDS', C.red], [t.why, 'THE TRICK IS', 'IN THIS FILE', C.yellow], [t.line, 'THIS LINE SAYS', 'RUN IT FIRST', C.yellow],
  [t.three, 'DO THESE', '3 THINGS', C.green], [t.one, '1. READ', 'SKILL.md', C.green], [t.two, '2. OPEN', 'THE SCRIPT TOO', C.green], [t.who, '3. CHECK', 'WHO MADE IT', C.green], [t.pop, 'POPULAR', "DOESN'T MEAN SAFE", C.red], [t.send, 'SEND THIS', 'TO A FRIEND', C.yellow],
];
function title() {
  let i = 0; TITLES.forEach((x, j) => { if (now >= x[0]) i = j; }); const [t0, a, b, c] = TITLES[i], k = i ? .86 + .14 * pop(t0, .3) : 1;
  sc(540, 270, k, () => { const s = Math.min(88, 88 * 1000 / mw(a, 88)), z = Math.min(100, 100 * 1000 / mw(b, 100)); txt(a, 540, 208, s, { al: 'center' }); txt(b, 540, 312, z, { al: 'center', c }); });
}
const KEY = new Set('file folder instructions fake ten thousand popular windows passwords safe script yes runs new note trick line first follows three one two read open check made trending send follow devtraps'.split(' '));
const GR = []; { let cur = []; WORDS.forEach(([w, a, b], i) => { cur.push({ w, a, b }); const n = WORDS[i + 1]; if (cur.length >= 4 || /[.,?!]$/.test(w) || !n) { GR.push(cur); cur = []; } }); }
function captions() {
  const i = GR.findIndex((g, j) => now >= g[0].a - .05 && now < Math.min(g[g.length - 1].b + .5, GR[j + 1] ? GR[j + 1][0].a - .05 : 1e9)); if (i < 0) return; const g = GR[i], S = 70, sp = 20;
  const ws = g.map(q => mw(q.w.replace(/,$/, ''), S)), tot = ws.reduce((a, b) => a + b, 0) + sp * (g.length - 1); let x = 540 - tot / 2;
  sc(540, 1522, Math.min(1, 980 / tot) * (.9 + .1 * pop(g[0].a - .05, .2)), () => g.forEach((q, j) => { txt(q.w.replace(/,$/, ''), x, 1522, S, { st: 14, c: KEY.has(nw(q.w)) ? C.yellow : C.ink, a: now >= q.a - .03 ? 1 : .4 }); x += ws[j] + sp; }));
}

// ---------- one frame ----------
function render(T) {
  now = T; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  const g = X.createLinearGradient(0, 0, 400, H); g.addColorStop(0, '#0d1220'); g.addColorStop(1, '#07090f'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.save(); X.beginPath(); X.roundRect(RX, RY, RW, RH, 30); X.clip();
  X.fillStyle = '#26324a'; X.fillRect(RX, RY, RW, RH);
  if (now >= t.month && now < t.safe) newsCard();
  else if (now >= t.who && now < t.send) whoCard();
  else {
    const s = state(), c = cam(); X.save(); X.translate(RX + RW / 2, RY + RH / 2); X.scale(c[2], c[2]); X.translate(-c[0], -c[1]); world(s); X.restore();
    if (now >= t.file && now < t.skill) { ring(14, SIDE.md - 30, SW - 26, 60, t.file + .1, C.yellow, c); ring(SW + 4, 62, mw('SKILL.md', 28, 'Mono') + 62, 62, t.file + .35, C.yellow, c); }
    if (now >= t.look && now < t.look + 1.0) ring(8, SIDE.note - 32, SW - 14, 64, t.look + .1, C.red, c);
    if (now >= t.two && now < t.open2 + .1) ring(14, SIDE.sh - 30, SW - 26, 60, t.two + .3, C.yellow, c);
    if (now >= t.send) { al(fade(t.send, .3) * .92, () => { X.fillStyle = '#07090f'; X.fillRect(RX, RY, RW, RH); });
      al(1 - fade(t.follow - .15, .2), () => sc(540, 840, pop(t.send + .1), () => { txt('Do you know someone', 540, 800, 74, { al: 'center' }); txt('who codes with AI?', 540, 896, 74, { al: 'center', c: C.yellow }); }));
      sc(540, 860, pop(t.follow - .05), () => { txt('FOLLOW', 540, 800, 150, { al: 'center', c: C.yellow }); txt('DevTraps', 540, 950, 124, { al: 'center' }); }); }
  }
  // cut flash between views
  for (const c of [t.month, t.safe, t.who, t.send]) { const d = now - c; if (d >= 0 && d < .18) { X.globalAlpha = .5 * (1 - d / .18); X.fillStyle = '#fff'; X.fillRect(RX, RY, RW, RH); X.globalAlpha = 1; } }
  X.restore(); box(RX, RY, RW, RH, 30, null, '#38445c', 3);
  if (now >= t.safe && now < t.who) al(fade(t.safe), () => { box(375, RY + RH - 28, 330, 56, 14, '#08130c', C.green, 3); txt('HARMLESS DEMO', 540, RY + RH + 1, 34, { al: 'center', c: C.green }); });
  title(); captions();
}

// ---------- sound cues (used by ../audio.py) ----------
const fx = []; const F2 = (tt, type, gain = .6) => fx.push({ t: tt, type, gain });
F2(.02, 'boom', .6); F2(t.file + .1, 'thud', .9); F2(t.skill, 'pop2', .5); F2(t.folder, 'pop', .8); F2(t.instr, 'pop2', .4); F2(t.month, 'boom', .6); F2(t.ten, 'type', .6); F2(t.ten + 1, 'thud', .9); F2(t.copied, 'pop2', .6); F2(t.copied + .45, 'buzz', .5); F2(t.win, 'pop2', .6); F2(t.steal + .2, 'glitch', .5);
F2(t.safe, 'sparkle', .6); F2(t.ask, 'type', .7); F2(t.opens, 'pop2', .5); F2(t.tells, 'ding', .5); F2(t.yes, 'tap', 1); F2(t.runs, 'type', .6); F2(t.look, 'boom', .9); F2(t.look + 1, 'pop2', .5); F2(t.realone, 'buzz', .5); F2(t.why, 'pop2', .5); F2(t.line, 'thud', .9); F2(t.three, 'boom', .6); F2(t.one, 'ding', .7); F2(t.two, 'ding', .7); F2(t.open2, 'tap', .8); F2(t.who, 'ding', .7); F2(t.pop + .3, 'buzz', .5); F2(t.trend, 'thud', .7); F2(t.send, 'pop2', .7); F2(t.follow, 'boom', .8);

const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] || true; };
(async () => {
  fs.writeFileSync(path.join(D, 'build/timing.json'), JSON.stringify({ duration: DUR, sfx: fx, drops: [[t.look - .12, t.look + .5]], style: 'terminal' }));
  if (arg('--preview')) { const L = arg('--preview').split(',').map(Number); render(0); for (const x of L) { render(x); fs.writeFileSync(path.join(D, `build/s_${x.toFixed(2).padStart(6, '0')}.png`), await cv.encode('png')); } return; }
  if (!arg('--part')) return console.log(DUR, t);
  const [i, n] = arg('--part').split('/').map(Number), N = Math.ceil(DUR * FPS), a = Math.floor(N * i / n), b = Math.floor(N * (i + 1) / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-framerate', FPS, '-i', '-', '-threads', '1', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(D, `build/part${i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  render(0); for (let f = a; f < b; f++) { render(f / FPS); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
})();
