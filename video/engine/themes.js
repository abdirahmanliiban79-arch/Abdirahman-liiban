// ======================= THEMES: each episode gets its own editing style =======================
// An episode picks one with episode({ style: 'chat' | 'cinema' | 'neon', ... }). 'neon' is the original look (core defaults).
// A theme can replace: palette, display font, bg, header, title, captions, steps, scene entry, overlay.

// word groups of a chosen size (core's default is 3 words for punchy captions)
const _groupCache = {};
function groupsOf(maxWords) {
  if (_groupCache[maxWords]) return _groupCache[maxWords];
  const out = []; let cur = [];
  const ws = WORDS.map(([w, s, e]) => ({ w: w.replace(/["“”]/g, ''), s, e }));
  ws.forEach((wd, i) => {
    cur.push(wd);
    const nx = ws[i + 1];
    const end = /[.?!]$/.test(wd.w) || (/[,:]$/.test(wd.w) && cur.length >= 3);
    const gap = nx ? nx.s - wd.e : 9;
    if (cur.length >= maxWords || end || gap > .45 || !nx) { out.push(cur); cur = []; }
  });
  return (_groupCache[maxWords] = out.map(g => ({ s: g[0].s, e: g[g.length - 1].e, words: g })));
}
function groupAt(groups, t) {
  currentGroup(0); // builds KEYSET
  if ((EP.noCaps || []).some(([a, b]) => t >= a && t < b)) return null;
  for (let i = 0; i < groups.length; i++) {
    const nx = groups[i + 1];
    const end = nx ? Math.min(nx.s, groups[i].e + .7) : groups[i].e + .7;
    if (t >= groups[i].s - .05 && t < end) return groups[i];
  }
  return null;
}
function stepState(t) {
  const S = EP.steps; let active = -1;
  S.forEach((s, i) => { if (t >= s.t) active = i; });
  const done = t >= (EP.verdictT || 1e9);
  return { S, active, done };
}

const THEMES = {};
THEMES.neon = {};

// ---------------------------------------------------------------- CHAT (EP1: WhatsApp)
THEMES.chat = {
  font: 'Fredoka', fontScale: 1.02,
  palette: {
    bg: '#0b141a', grid: '#15232b', panel: 'rgba(17,27,33,0.96)', ink: '#e9edef', dim: '#6b7c85', grey: '#2a3942',
    cyan: '#25d366', purple: '#7fa6c4', yellow: '#ffd279',
  },
  scrim: 'rgba(11,20,26,.88)',
  everyDay: 'you do this every day…',
  bg(t) {
    X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
    // doodle wallpaper
    X.save(); X.strokeStyle = '#13222a'; X.fillStyle = '#13222a'; X.lineWidth = 4; X.lineCap = 'round';
    for (let gy = 0; gy < 21; gy++) for (let gx = 0; gx < 11; gx++) {
      const r = rnd(gx * 31 + gy * 17), x = gx * 104 + (gy % 2) * 52 + 20, y = gy * 96 + 30;
      X.beginPath();
      if (r < .25) X.arc(x, y, 14, 0, 7);
      else if (r < .5) { X.roundRect(x - 18, y - 12, 36, 24, 8); X.moveTo(x - 10, y + 12); X.lineTo(x - 16, y + 22); }
      else if (r < .7) { X.moveTo(x - 14, y); X.lineTo(x - 4, y + 10); X.lineTo(x + 14, y - 10); }
      else if (r < .85) { X.moveTo(x, y - 14); X.lineTo(x, y + 14); X.moveTo(x - 14, y); X.lineTo(x + 14, y); }
      else { X.arc(x, y, 5, 0, 7); }
      X.stroke();
    }
    X.restore();
  },
  header(t) {
    X.fillStyle = '#1f2c34'; X.fillRect(0, 0, W, 196);
    text('‹', 44, 128, { size: 70, font: 'InterB', color: C.ink });
    X.beginPath(); X.arc(130, 126, 44, 0, 7); X.fillStyle = C.cyan; X.fill();
    text('DT', 130, 128, { size: 36, font: 'Fredoka', color: '#0b141a' });
    text('DevTraps', 196, 108, { size: 42, font: 'Fredoka', color: C.ink, align: 'left' });
    const typing = Math.floor(t * 2) % 6 < 3;
    text(typing ? `typing… · episode ${EP.num}` : `system design · episode ${EP.num}`, 196, 152, { size: 26, font: 'InterB', color: typing ? C.cyan : C.dim, align: 'left' });
    text('⋮', 1030, 126, { size: 54, font: 'InterX', color: C.ink });
  },
  title(lines, t, tc) {
    if (!lines) return;
    const k = t < .05 ? 1 : eBack(p(t, tc, .4));
    const n = lines.length, size = n >= 3 ? 56 : 66, lh = size * 1.2;
    const widths = lines.map(l => l.segs.reduce((a, [s]) => a + measure(s, size), 0));
    const w = Math.min(1000, Math.max(...widths) + 80), h = n * lh + 40, cy = 252 + h / 2;
    alpha(clamp(k * 2), () => scaled(W / 2, cy, .8 + .2 * k, () => {
      rr(W / 2 - w / 2, cy - h / 2, w, h, 26); X.fillStyle = '#182229'; X.fill();
      X.lineWidth = 2; X.strokeStyle = '#2a3942'; X.stroke();
      lines.forEach((l, i) => {
        const fs = Math.min(size, size * (w - 60) / Math.max(1, widths[i]));
        let x = W / 2 - widths[i] * fs / size / 2; const y = cy - h / 2 + 20 + lh * (i + .5);
        l.segs.forEach(([s, col]) => { const sw = measure(s, fs); text(s, x + sw / 2, y, { size: fs, color: col || C.ink }); x += sw; });
      });
    }));
  },
  captions(t) {
    const g = groupAt(groupsOf(5), t); if (!g) return;
    const size = 50, words = g.words.map(q => ({ ...q, txt: q.w.replace(/[,]$/, '') }));
    const sp = measure(' ', size, 'InterB');
    const ws = words.map(q => measure(q.txt, size, 'InterB'));
    let tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const fit = Math.min(1, 860 / tw), bw = tw * fit + 150, bh = 104;
    const right = 1010, cx = right - bw / 2, cy = 1186;
    const k = eBack(p(t, g.s - .05, .3));
    scaled(right, cy + bh / 2, .6 + .4 * k, () => alpha(clamp(k * 2), () => {
      X.save(); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 12; X.shadowOffsetY = 4;
      rr(right - bw, cy - bh / 2, bw, bh, 24); X.fillStyle = '#005c4b'; X.fill(); X.restore();
      X.beginPath(); X.moveTo(right - 30, cy - bh / 2); X.lineTo(right + 22, cy - bh / 2); X.lineTo(right - 4, cy - bh / 2 + 30); X.fillStyle = '#005c4b'; X.fill();
      scaled(right - bw + 30, cy, fit, () => {
        let x = right - bw + 30;
        words.forEach((q, i) => {
          const on = t >= q.s - .03;
          text(q.txt, x, cy - 4, { size, font: 'InterB', align: 'left', color: isKey(q.w) ? C.yellow : C.ink, alpha: on ? 1 : .38 });
          x += ws[i] + sp;
        });
      });
      const allOn = t >= g.e;
      ticks2(right - 44, cy + 32, allOn ? '#53bdeb' : '#8696a0');
    }));
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    alpha(vis, () => S.forEach((s, i) => {
      const col = i % 2, row = Math.floor(i / 2), last = i === S.length - 1 && S.length % 2;
      const w = 450, h = 92, x = last ? W / 2 - w / 2 : 80 + col * 470, y = 1300 + row * 108;
      const lit = t >= s.t, act = i === active && !done, k = pop(t, s.t, .45);
      scaled(x + w / 2, y + h / 2, act ? 1 + .04 * k : 1, () => {
        rr(x, y, w, h, 46); X.fillStyle = lit ? '#1f2c34' : '#111b21'; X.fill();
        if (act) { glow(s.color, 22); X.lineWidth = 4; X.strokeStyle = s.color; X.stroke(); noGlow(); }
        X.beginPath(); X.arc(x + 46, y + h / 2, 30, 0, 7); X.fillStyle = lit ? s.color : '#2a3942'; X.fill();
        text(lit ? '✓' : String(i + 1), x + 46, y + h / 2 + 2, { size: 30, font: 'InterX', color: lit ? '#0b141a' : C.dim });
        text(s.label.toLowerCase(), x + 92, y + h / 2 - 12, { size: 34, color: lit ? C.ink : C.dim, align: 'left' });
        text(s.note, x + 92, y + h / 2 + 22, { size: 20, font: 'InterB', color: lit ? s.color : '#3d4d56', align: 'left' });
      });
    }));
  },
  enter(t, sc, draw) {
    const k = p(t, sc.t0, .35);
    X.save(); X.globalAlpha = clamp(k * 2.5); X.translate(0, (1 - eBack(k)) * 140);
    draw(); X.restore();
  },
};
function ticks2(x, y, color) {
  X.save(); X.translate(x, y); X.strokeStyle = color; X.lineWidth = 4; X.lineCap = 'round'; X.lineJoin = 'round';
  for (let i = 0; i < 2; i++) { const o = i * 11; X.beginPath(); X.moveTo(-14 + o, 0); X.lineTo(-7 + o, 7); X.lineTo(8 + o, -8); X.stroke(); }
  X.restore();
}

// ---------------------------------------------------------------- CINEMA (EP2: Netflix)
THEMES.cinema = {
  font: 'Bebas', fontScale: 1.22,
  palette: { bg: '#070707', grid: '#0e0e0e', panel: 'rgba(16,16,16,0.95)', ink: '#f3f0ea', dim: '#6f6a64', grey: '#2b2b2b' },
  scrim: 'rgba(0,0,0,.86)',
  everyDay: 'YOU DO THIS EVERY NIGHT',
  bg(t) {
    X.fillStyle = '#0a0908'; X.fillRect(0, 0, W, H);
    const g = X.createRadialGradient(W / 2, 0, 50, W / 2, 200, 1500);
    g.addColorStop(0, 'rgba(255,214,170,.10)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    X.fillStyle = g; X.fillRect(0, 0, W, H);
    const v = X.createRadialGradient(W / 2, 960, 300, W / 2, 960, 1250);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.85)');
    X.fillStyle = v; X.fillRect(0, 0, W, H);
  },
  header(t) {
    X.fillStyle = '#000'; X.fillRect(0, 0, W, 64); X.fillRect(0, H - 64, W, 64);
    text('A DEVTRAPS ORIGINAL', 70, 128, { size: 24, font: 'InterX', color: '#e50914', align: 'left', spacing: 6 });
    text(`EPISODE ${EP.num}`, 1010, 128, { size: 24, font: 'InterX', color: C.dim, align: 'right', spacing: 6 });
  },
  title(lines, t, tc) {
    if (!lines) return;
    const k = t < .05 ? 1 : eOut(p(t, tc, .55));
    const n = lines.length, size = n >= 3 ? 70 : 84, lh = size * 1.18 * 1.22, y0 = 210;
    X.fillStyle = '#e50914'; X.fillRect(70, y0, 10, n * lh * k);
    X.save(); X.beginPath(); X.rect(96, y0 - 10, 960 * k, n * lh + 30); X.clip();
    lines.forEach((l, i) => {
      let tw = l.segs.reduce((a, [s]) => a + measure(s, size), 0);
      const fs = tw > 920 ? size * 920 / tw : size;
      let x = 104; const y = y0 + lh * (i + .5) + 6;
      l.segs.forEach(([s, col]) => { text(s, x, y, { size: fs, color: col || C.ink, align: 'left' }); x += measure(s, fs); });
    });
    X.restore();
  },
  captions(t) {
    const g = groupAt(groupsOf(7), t); if (!g) return;
    const size = 46; const s = g.words.map(q => q.w).join(' ');
    const w = measure(s, size, 'InterB'); const fit = Math.min(1, 940 / w);
    const a = fade(t, g.s - .05, .15);
    alpha(a, () => scaled(W / 2, 1190, fit, () => {
      rr(W / 2 - w / 2 - 24, 1190 - 38, w + 48, 76, 8); X.fillStyle = 'rgba(0,0,0,.6)'; X.fill();
      let x = W / 2 - w / 2; const sp = measure(' ', size, 'InterB');
      g.words.forEach(q => {
        const ww = measure(q.w, size, 'InterB');
        text(q.w, x, 1190, { size, font: 'InterB', align: 'left', color: isKey(q.w) ? '#ffd23f' : C.ink, alpha: t >= q.s - .03 ? 1 : .55 });
        x += ww + sp;
      });
    }));
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    const x0 = 80, x1 = 1000, gap = 10, n = S.length, sw = (x1 - x0 - gap * (n - 1)) / n, by = 1420;
    alpha(vis, () => {
      const cur = done ? null : S[active];
      if (cur) {
        const k = pop(t, cur.t, .4);
        alpha(clamp(k * 2), () => {
          text(`CHAPTER ${active + 1}/${n}`, x0, 1330, { size: 30, font: 'InterX', color: '#e50914', align: 'left', spacing: 4 });
          text(cur.label, x0, 1378, { size: 54, color: C.ink, align: 'left' });
          text(cur.note, x1, 1378, { size: 26, font: 'InterB', color: C.dim, align: 'right' });
        });
      } else if (done) text('ALL CHAPTERS', x0, 1370, { size: 54, color: C.ink, align: 'left' });
      else text('▶  PLAYING', x0, 1370, { size: 44, color: C.dim, align: 'left' });
      S.forEach((s, i) => {
        const x = x0 + i * (sw + gap);
        rr(x, by, sw, 12, 6); X.fillStyle = '#2a2a2a'; X.fill();
        const nextT = S[i + 1] ? S[i + 1].t : (EP.verdictT || LAST_WORD_END);
        const f = done ? 1 : clamp((t - s.t) / Math.max(1, nextT - s.t));
        if (f > 0) { rr(x, by, Math.max(12, sw * f), 12, 6); X.fillStyle = '#e50914'; X.fill(); }
        if (i === active && !done) { X.beginPath(); X.arc(x + sw * f, by + 6, 15, 0, 7); X.fillStyle = '#e50914'; glow('#e50914', 14); X.fill(); noGlow(); }
        text(s.label, x + sw / 2, by + 48, { size: 26, color: t >= s.t ? C.ink : '#4a4642' });
      });
      const mm = x => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
      text(mm(Math.max(0, t)), x0, by + 96, { size: 24, font: 'Mono', color: C.dim, align: 'left' });
      text(mm(LAST_WORD_END), x1, by + 96, { size: 24, font: 'Mono', color: C.dim, align: 'right' });
    });
  },
  enter(t, sc, draw) {
    const k = eOut(p(t, sc.t0, .45));
    const z = 1.06 - .06 * k;
    X.save(); X.globalAlpha = k; X.translate(540, 780); X.scale(z, z); X.translate(-540, -780);
    draw(); X.restore();
  },
  overlay(t) {
    // film grain
    const f = Math.floor(t * 30);
    X.save(); X.fillStyle = '#fff';
    for (let i = 0; i < 700; i++) { X.globalAlpha = .035 + .03 * rnd(f * 7 + i * 3.1); X.fillRect(rnd(f + i * 1.7) * W, rnd(f * 3 + i * 2.3) * H, 2, 2); }
    X.restore();
  },
};
