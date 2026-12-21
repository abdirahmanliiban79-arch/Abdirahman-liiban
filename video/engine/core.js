// ======================= CORE: words, scenes, intro, layout, render =======================
// Needs: components.js, then window.WORDS, then the episode file (which sets EP and calls S()).

// ---------- word lookup (scenes are anchored to spoken phrases, not seconds) ----------
const normW = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const NW = WORDS.map(([w, s, e]) => ({ n: normW(w), s, e }));
const MISSING = [];
const _atCache = new Map();
function findPhrase(ph, after = 0) {
  const toks = ph.split(/\s+/).map(normW).filter(Boolean);
  for (let i = 0; i < NW.length; i++) {
    if (NW[i].s < after - 0.05) continue;
    if (toks.every((tk, j) => NW[i + j] && NW[i + j].n === tk)) return [i, i + toks.length - 1];
  }
  return null;
}
function at(ph, after = 0, end = false) {
  const key = ph + '|' + after + '|' + end;
  if (_atCache.has(key)) return _atCache.get(key);
  const r = findPhrase(ph, after);
  let v = 1e9;
  if (r) v = end ? NW[r[1]].e : NW[r[0]].s; else MISSING.push(ph + ' @' + after.toFixed(1));
  _atCache.set(key, v); return v;
}
const atEnd = (ph, after = 0) => at(ph, after, true);
const LAST_WORD_END = NW[NW.length - 1].e;
let INTRO_END = 0;

// ---------- warp helper (map a reference timeline onto the current voice) ----------
function makeWarp(refWords, startPhrase) {
  const r = findPhrase(startPhrase, 0); const i0 = r ? r[0] : 0;
  const A = refWords.map(w => normW(w[0])), Bw = NW.slice(i0), B = Bw.map(w => w.n);
  const dp = Array.from({ length: A.length + 1 }, () => new Int32Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--)
    dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const an = [[0, Bw[0].s - refWords[0][1]]];
  for (let i = 0, j = 0; i < A.length && j < B.length;) {
    if (A[i] === B[j]) { an.push([refWords[i][1], Bw[j].s]); an.push([refWords[i][2], Bw[j].e]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  const AN = an.filter((a, k) => k === 0 || (a[0] > an[k - 1][0] && a[1] > an[k - 1][1]));
  const f = (x, a, b) => {
    if (x <= AN[0][a]) return AN[0][b] + (x - AN[0][a]);
    for (let k = 1; k < AN.length; k++) if (x <= AN[k][a]) { const p0 = AN[k - 1], p1 = AN[k]; return p0[b] + (x - p0[a]) / (p1[a] - p0[a]) * (p1[b] - p0[b]); }
    const l = AN[AN.length - 1]; return l[b] + (x - l[a]);
  };
  return { warp: x => f(x, 0, 1), unwarp: x => f(x, 1, 0) };
}

// ---------- episode ----------
let TH = {}, _styled = null;
// call useStyle() at the top of an episode file, so colors used while building it already come from the theme
function useStyle(name) {
  if (_styled === name) return; _styled = name;
  TH = (typeof THEMES !== 'undefined' ? THEMES : {})[name || 'neon'] || {};
  if (TH.palette) Object.assign(C, TH.palette);
  if (TH.font) { DISPLAY = TH.font; DISPLAY_SCALE = TH.fontScale || 1; }
  if (TH.glowScale !== undefined) GLOW_SCALE = TH.glowScale;
}
function episode(cfg) {
  window.EP = cfg; INTRO_END = at(cfg.bodyStart) - .15;
  useStyle(cfg.style || 'neon');
}

// ---------- scenes ----------
const SC = [];
function S(start, title, draw, o = {}) {
  const prev = SC[SC.length - 1];
  const t0 = typeof start === 'number' ? start : at(start, prev ? prev.t0 : (INTRO_END - .5));
  const sc = { t0, title, draw, ...o };
  sc.at = (ph, from) => at(ph, from ?? t0 - .3);
  sc.end = (ph, from) => atEnd(ph, from ?? t0 - .3);
  sc.fx = (ph, opts) => { fx(typeof ph === 'number' ? ph : sc.at(ph), opts); return sc; };
  SC.push(sc);
  if (!o.noWhoosh && SC.length > 1) fx(t0, { sfx: 'whoosh', gain: .6 });
  return sc;
}

// ---------- captions ----------
const DEFAULT_KEYS = ['not', 'never', 'same', 'first', 'key', 'unique', 'twice', 'gone', 'lost', 'trap', 'fix', 'money', 'read', 'blue', 'grey', 'metadata', 'buffer', 'hash', 'salt', 'slow', 'approved', 'pending', 'promised', 'local', 'depth', 'flat', 'strong', 'weak', 'measures', 'looks', 'nobody', 'yes', 'no'];
let KEYSET = null;
let GROUPS = null;
function buildGroups() {
  const out = []; let cur = [];
  const ws = WORDS.map(([w, s, e]) => ({ w: w.replace(/["“”]/g, ''), s, e }));
  ws.forEach((wd, i) => {
    cur.push(wd);
    const nx = ws[i + 1];
    const endPunct = /[.?!:,]$/.test(wd.w);
    const gap = nx ? nx.s - wd.e : 9;
    if (cur.length >= 3 || endPunct || gap > .28 || !nx) { out.push(cur); cur = []; }
  });
  return out.map(g => ({ s: g[0].s, e: g[g.length - 1].e, words: g }));
}
function currentGroup(t) {
  if (!GROUPS) { GROUPS = buildGroups(); KEYSET = new Set([...DEFAULT_KEYS, ...(EP.keys || [])].map(normW)); }
  if ((EP.noCaps || []).some(([a, b]) => t >= a && t < b)) return null;
  for (let i = 0; i < GROUPS.length; i++) {
    const next = GROUPS[i + 1];
    const end = next ? Math.min(next.s, GROUPS[i].e + .6) : GROUPS[i].e + .6;
    if (t >= GROUPS[i].s - .05 && t < end) return GROUPS[i];
  }
  return null;
}
const isKey = w => KEYSET && KEYSET.has(normW(w));
function drawCaptions(t) {
  const g = currentGroup(t);
  if (!g) return;
  const y = 1185, size = 66;
  const parts = g.words.map(wd => ({ ...wd, txt: wd.w.toUpperCase().replace(/[,]$/, '') }));
  const space = 22;
  let widths = parts.map(q => measure(q.txt, size, 'InterX'));
  let total = widths.reduce((a, b) => a + b, 0) + space * (parts.length - 1);
  const fit = Math.min(1, 960 / total);
  const k = pop(t, g.s - .05, .22);
  scaled(W / 2, y, (.8 + .2 * k) * fit, () => {
    let x = W / 2 - total / 2;
    parts.forEach((q, i) => {
      const on = t >= q.s - .03;
      const col = KEYSET.has(normW(q.w)) ? C.yellow : C.ink;
      text(q.txt, x + widths[i] / 2, y, { size, font: 'InterX', color: col, stroke: 14, strokeColor: '#000', alpha: on ? 1 : .35 });
      x += widths[i] + space;
    });
  });
}

// ---------- layout ----------
function drawSteps(t) {
  const STEPS = EP.steps;
  const vis = eOut(p(t, INTRO_END - .2, .5));
  if (vis <= 0) return;
  const x0 = 80, w = 920, h = 72, gap = 14, y0 = 1262;
  let active = -1; STEPS.forEach((s, i) => { if (t >= s.t) active = i; });
  if (t >= (EP.verdictT || 1e9)) active = 99;
  alpha(vis, () => STEPS.forEach((s, i) => {
    const y = y0 + i * (h + gap) + (1 - vis) * 40;
    const lit = t >= s.t, isAct = i === active;
    const k = pop(t, s.t, .45);
    const col = lit ? s.color : C.grey;
    const sc = isAct ? 1 + .035 * k : 1;
    scaled(x0 + w / 2, y + h / 2, sc, () => {
      rr(x0, y, w, h, 16); X.fillStyle = isAct ? 'rgba(20,22,30,.95)' : 'rgba(12,14,19,.9)'; X.fill();
      if (lit) glow(col, isAct ? 26 : 8);
      X.lineWidth = isAct ? 5 : 3; X.strokeStyle = col; X.globalAlpha *= lit ? 1 : .6; X.stroke(); X.globalAlpha = vis; noGlow();
      X.beginPath(); X.arc(x0 + 46, y + h / 2, 24, 0, 7); X.fillStyle = lit ? col : C.grey; X.fill();
      text(String(i + 1), x0 + 46, y + h / 2 + 2, { size: 30, font: 'InterX', color: '#0b0d12' });
      const lsize = Math.min(40, 40 * 600 / Math.max(1, measure(s.label, 40)));
      text(s.label, x0 + 92, y + h / 2 + 3, { size: lsize, color: lit ? col : C.dim, align: 'left' });
      text(s.note, x0 + w - 26, y + h / 2 + 2, { size: 22, font: 'Mono', color: lit ? C.ink : C.dim, align: 'right', alpha: lit ? .85 : .5 });
    });
  }));
}
function drawBg() {
  X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
  X.fillStyle = C.grid;
  for (let y = 40; y < H; y += 54) for (let x = 27; x < W; x += 54) X.fillRect(x - 1.5, y - 1.5, 3, 3);
  const g = X.createRadialGradient(W / 2, 800, 200, W / 2, 900, 1300);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)');
  X.fillStyle = g; X.fillRect(0, 0, W, H);
}
function drawHeader() {
  const s = `SYSTEM DESIGN · DEVTRAPS #${EP.num}`;
  const w = measure(s, 30, 'InterX') + 50;
  rr(W / 2 - w / 2, 118, w, 60, 12); X.fillStyle = C.ink; X.fill();
  text(s, W / 2, 150, { size: 30, font: 'InterX', color: '#0b0d12' });
}
function drawTitle(lines, a, sc) {
  if (!lines) return;
  const n = lines.length; const base = n >= 3 ? 230 : 250;
  alpha(a, () => scaled(W / 2, 300, sc, () => {
    lines.forEach((line, li) => {
      let size = line.size || (n >= 3 ? 72 : 78);
      const segs = line.segs;
      let total = segs.reduce((acc, [s]) => acc + measure(s, size), 0);
      if (total > 980) { size = size * 980 / total; total = 980; }
      let x = W / 2 - total / 2; const y = base + li * (n >= 3 ? 88 : 96);
      segs.forEach(([s, col]) => { const w = measure(s, size); text(s, x + w / 2, y, { size, color: col || C.ink, glow: col && col !== C.ink ? 18 : 0 }); x += w; });
    });
  }));
}
const T = (...lines) => lines.map(l => ({ segs: l.map(s => typeof s === 'string' ? [s, null] : s) }));

// ---------- generic pieces episodes reuse ----------
function crowd(cx, cy, n, t, a) {
  for (let i = 0; i < n; i++) {
    const x = cx + (i - (n - 1) / 2) * 120, y = cy + (i % 2) * 26;
    const k = pop(t, a + i * .06, .35);
    scaled(x, y, k * .8, () => { stick(x, y, 1, C.dim, null, t + i); text('?', x + 2, y - 150, { size: 64, color: C.yellow, glow: 12 }); });
  }
}
function card(cx, cy, w, h, color, head, lines, k) {
  scaled(cx, cy, k, () => {
    box(cx, cy, w, h, color, { glow: 16 });
    const x0 = cx - w / 2 + 40;
    text(head, x0, cy - h / 2 + 46, { size: 40, color, align: 'left' });
    lines.forEach((ln, i) => {
      const [s, col, font] = Array.isArray(ln) ? ln : [ln, C.ink, 'InterB'];
      text(s, x0, cy - h / 2 + 108 + i * 50, { size: 34, font: font || 'InterB', color: col || C.ink, align: 'left' });
    });
  });
}
function codeBlock(cx, cy, w, lines, color, k, t, t0, title) {
  const h = 90 + lines.length * 56;
  scaled(cx, cy, k, () => {
    box(cx, cy, w, h, color, { glow: 14, r: 18 });
    const x0 = cx - w / 2 + 36;
    if (title) text(title, x0, cy - h / 2 + 44, { size: 30, font: 'InterX', color, align: 'left' });
    lines.forEach((ln, i) => {
      const segs = Array.isArray(ln) ? ln : [[ln, C.ink]];
      let x = x0; const y = cy - h / 2 + (title ? 100 : 60) + i * 56;
      const a = t0 === undefined ? 1 : fade(t, t0 + i * .35, .2);
      segs.forEach(([s, col]) => { text(s, x, y, { size: 28, font: 'Mono', color: col || C.ink, align: 'left', alpha: a }); x += measure(s, 28, 'Mono'); });
    });
  });
}
function meter(cx, cy, w, v, color, label) {
  rr(cx - w / 2, cy - 18, w, 36, 18); X.fillStyle = '#141821'; X.fill();
  rr(cx - w / 2, cy - 18, Math.max(36, w * clamp(v)), 36, 18); X.fillStyle = color; glow(color, 14); X.fill(); noGlow();
  if (label) text(label, cx, cy - 46, { size: 28, font: 'InterB', color: C.ink });
}

// ---------- intro ----------
// intro beats: ask (the question), nobody (nobody asks it), find (optional bridge into the story)
function introTimes() {
  const I = EP.intro; const ask = at(I.ask), nobody = at(I.nobody, ask);
  const find = I.find ? at(I.find, nobody) : INTRO_END;
  const extra = {}; Object.entries(I.at || {}).forEach(([k, ph]) => extra[k] = at(ph, ask));
  return { ask, nobody, find, end: INTRO_END, ...extra };
}
function drawIntro(t) {
  const I = EP.intro, ph = introTimes();
  // phase A: the everyday moment (each episode draws its own art)
  if (t < ph.ask) {
    const k = t < .05 ? 1 : pop(t, 0, .35);
    scaled(540, 800, k, () => EP.introArt(t));
    if (t > .6) text(TH.everyDay || 'YOU DO THIS EVERY DAY', 540, 1075, { size: 46, font: 'InterX', color: C.dim, alpha: fade(t, .6, .3) });
    return;
  }
  if (TH.intro) return TH.intro(t, I, ph);
  // default (neon): question card, crowd + stamp, optional twist badge
  if (t < ph.nobody) {
    alpha(.25, () => scaled(540, 800, .7, () => EP.introArt(t)));
    alpha(1, () => { X.fillStyle = TH.scrim || 'rgba(11,13,18,.75)'; X.fillRect(0, 440, W, 720); });
    const k = pop(t, ph.ask, .4);
    scaled(540, 620, k, () => text(I.header || 'HAVE YOU EVER ASKED…', 540, 600, { size: 60, font: 'InterX', color: C.ink }));
    I.question.forEach((ln, i) => {
      const kk = pop(t, ph.ask + .5 + i * .45, .4);
      scaled(540, 740 + i * 110, kk, () => text(ln[0], 540, 740 + i * 110, { size: ln[2] || 92, color: ln[1] || C.ink, glow: ln[1] ? 24 : 0 }));
    });
    return;
  }
  const tw = ph.twist ?? 1e9;
  alpha(1 - fade(t, tw, .3), () => {
    crowd(540, 940, 7, t, ph.nobody);
    stamp(I.stamp || 'NOBODY ASKS THIS', 540, 620, p(t, ph.nobody + .1, .3), C.red, { size: I.stampSize || 76, rot: -6 });
  });
  if (t >= tw) {
    const k = pop(t, tw, .4), j = t < tw + .25 ? (rnd(Math.floor(t * 40)) - .5) * 18 : 0;
    scaled(540, 760, k, () => {
      text(I.twist[0], 540 + j, 660, { size: 64, font: 'InterX', color: C.cyan, glow: 18 });
      text(I.twist[1], 540 - j, 800, { size: 130, color: C.yellow, glow: 30 });
    });
    badge(I.twist[2] || '', 540, 960, I.twist[2] ? p(t, tw + .5, .3) : 0, C.orange, 34);
  }
}

// ---------- render ----------
let DURATION = 0;
function sceneAt(t) { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i].t0) return SC[i]; return SC[0]; }
let lastTitleKey = '', titleChangeT = 0;
const titleKey = lines => lines ? lines.map(l => l.segs.map(s => s[0]).join('')).join('|') : '';

function render(t) {
  X.save();
  let sx = 0, sy = 0;
  for (const [t0, amp] of SHAKES) { const d = t - t0; if (d >= 0 && d < .35) { const k = 1 - d / .35; sx += (rnd(t * 91 + t0) - .5) * amp * 2 * k; sy += (rnd(t * 37 + t0) - .5) * amp * 2 * k; } }
  (TH.bg || drawBg)(t);
  X.translate(sx, sy);
  (TH.header || drawHeader)(t);
  const isIntro = t < INTRO_END, isEnd = t >= LAST_WORD_END + .25;
  let title;
  if (isIntro || isEnd) title = EP.cover;
  else { const sc = sceneAt(t); title = sc.titleFn ? sc.titleFn(t) : sc.title; }
  const key = titleKey(title) + (isIntro ? 'i' : '');
  if (key !== lastTitleKey) { lastTitleKey = key; titleChangeT = t; }
  const tk = t < .05 ? 1 : pop(t, titleChangeT, .35);
  if (TH.title) TH.title(title, t, titleChangeT); else drawTitle(title, clamp(tk * 2), .85 + .15 * tk);

  if (isIntro) drawIntro(t);
  else if (isEnd) { scaled(540, 800, pop(t, LAST_WORD_END + .25, .4), () => EP.introArt(t)); }
  else {
    const sc = sceneAt(t);
    if (TH.enter) TH.enter(t, sc, () => sc.draw(t, sc));
    else {
      const enter = eOut(p(t, sc.t0, .22));
      X.save(); X.globalAlpha = enter; X.translate((1 - enter) * 80, 0);
      sc.draw(t, sc);
      X.restore();
    }
  }
  (TH.captions || drawCaptions)(t);
  (TH.steps || drawSteps)(t);
  if (TH.overlay) TH.overlay(t);
  X.restore();
  for (const [t0, col] of FLASHES) { const d = t - t0; if (d >= 0 && d < .25) { X.save(); X.globalAlpha = .35 * (1 - d / .25); X.fillStyle = col; X.fillRect(0, 0, W, H); X.restore(); } }
}

function bootEpisode() {
  DURATION = LAST_WORD_END + 1.3;
  EP.steps.forEach(s => { s.t = typeof s.at === 'number' ? s.at : at(s.at, INTRO_END - .5); fx(s.t, { sfx: 'ding', gain: .55 }); });
  if (EP.verdict) EP.verdictT = at(EP.verdict, INTRO_END);
  // intro sfx
  const ph = introTimes();
  fx(.05, { sfx: 'pop', gain: .7 });
  if (TH.introFx) TH.introFx(ph, EP.intro);
  else {
    fx(ph.ask, { sfx: 'whoosh' }); fx(ph.ask + .5, { sfx: 'pop', gain: .6 }); fx(ph.ask + .95, { sfx: 'pop', gain: .6 });
    fx(ph.nobody, { sfx: 'glitch', gain: .7 }); fx(ph.nobody + .1, { sfx: 'boom', shake: 12, gain: .8 });
    if (ph.twist) { fx(ph.twist, { sfx: 'glitch', gain: .6 }); fx(ph.twist + .05, { sfx: 'sparkle' }); }
  }
  fx(LAST_WORD_END + .25, { sfx: 'whoosh', gain: .7 });
  window.render = render; window.SFX = SFX; window.DURATION = DURATION; window.MISSING = MISSING;
  window.MUSIC_DROPS = (EP.drops || []).filter(d => d[0] < 1e8);
}
window.ready = document.fonts.load('40px Marker').then(() => document.fonts.load('40px InterX')).then(() => document.fonts.load('40px InterB')).then(() => document.fonts.load('40px Mono')).then(() => document.fonts.load('40px Bebas')).then(() => document.fonts.load('40px Fredoka')).then(() => document.fonts.load('40px VT323')).then(() => document.fonts.load('40px Archivo')).then(() => document.fonts.load('40px Orbitron')).then(() => document.fonts.load('40px Chalk')).then(() => document.fonts.load('40px Hand')).then(() => document.fonts.load('40px Sketch')).then(() => document.fonts.ready).then(() => { render(0); return true; });
