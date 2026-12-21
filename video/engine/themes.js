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

// ---------------------------------------------------------------- TERMINAL (EP3: passwords)
THEMES.terminal = {
  font: 'VT323', fontScale: 1.35,
  palette: {
    bg: '#030a05', grid: '#0a1a0e', panel: 'rgba(3,16,8,0.95)', ink: '#c9ffd6', dim: '#3f7a50', grey: '#1d3524',
    cyan: '#39ff88', green: '#39ff88', yellow: '#e8ff5a', purple: '#7cf7ff', orange: '#ffb347', red: '#ff5a5a', blue: '#7cf7ff',
  },
  scrim: 'rgba(3,10,5,.92)',
  everyDay: '> you do this every day_',
  bg(t) {
    X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
    // faint falling hex columns
    X.save(); X.font = '26px Mono'; X.textAlign = 'center';
    for (let c = 0; c < 18; c++) {
      const sp = 40 + rnd(c * 9) * 70, off = rnd(c * 3) * H;
      for (let r = 0; r < 8; r++) {
        const y = ((t * sp + off + r * 34) % (H + 300)) - 150;
        X.globalAlpha = .05 + .07 * (r / 8);
        X.fillStyle = C.green; X.fillText('0123456789abcdef'[Math.floor(rnd(c * 31 + r + Math.floor(t * 4)) * 16)], 30 + c * 60, y);
      }
    }
    X.restore();
    const v = X.createRadialGradient(W / 2, 960, 400, W / 2, 960, 1200);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.8)');
    X.fillStyle = v; X.fillRect(0, 0, W, H);
  },
  header(t) {
    rr(30, 60, W - 60, 70, 14); X.fillStyle = '#0c1d11'; X.fill(); X.lineWidth = 2; X.strokeStyle = '#1e4429'; X.stroke();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { X.beginPath(); X.arc(72 + i * 36, 95, 11, 0, 7); X.fillStyle = c; X.fill(); });
    text(`bash — devtraps — ep${EP.num}`, W / 2, 97, { size: 26, font: 'Mono', color: C.dim });
  },
  title(lines, t, tc) {
    if (!lines) return;
    const full = lines.map(l => l.segs.map(s => s[0]).join(''));
    const total = full.reduce((a, b) => a + b.length, 0);
    const shown = t < .05 ? total : Math.floor((t - tc) * 45);
    const size = lines.length >= 3 ? 64 : 76;
    text('sara@devtraps:~$', 60, 190, { size: 30, font: 'Mono', color: C.dim, align: 'left' });
    let left = shown;
    lines.forEach((l, i) => {
      let x = 60; const y = 260 + i * size * 1.05;
      const tw = l.segs.reduce((a, [s]) => a + measure(s, size), 0), fs = tw > 960 ? size * 960 / tw : size;
      for (const [s, col] of l.segs) {
        const part = s.slice(0, Math.max(0, left)); left -= s.length;
        if (part) { text(part, x, y, { size: fs, color: col || C.ink, align: 'left', glow: 10 }); x += measure(part, fs); }
      }
      if (left <= 0 && left > -999 && (Math.floor(t * 2.5) % 2 === 0 || shown < total)) { X.fillStyle = C.green; X.fillRect(x + 6, y - fs * .38, fs * .4, fs * .75); left = -9999; }
    });
  },
  captions(t) {
    const g = groupAt(groupsOf(5), t); if (!g) return;
    const size = 44; const y = 1190;
    const str = '> ' + g.words.map(q => q.w).join(' ');
    const w = measure(str, size, 'Mono'), fit = Math.min(1, 960 / w);
    scaled(60, y, fit, () => {
      rr(40, y - 40, w + 60, 80, 6); X.fillStyle = 'rgba(0,0,0,.75)'; X.fill();
      let x = 60; text('> ', x, y, { size, font: 'Mono', color: C.dim, align: 'left' }); x += measure('> ', size, 'Mono');
      const sp = measure(' ', size, 'Mono');
      g.words.forEach(q => {
        if (t < q.s - .03) return;
        const ww = measure(q.w, size, 'Mono');
        if (isKey(q.w)) { X.fillStyle = C.green; X.fillRect(x - 4, y - 28, ww + 8, 56); text(q.w, x, y + 1, { size, font: 'Mono', color: '#031006', align: 'left' }); }
        else text(q.w, x, y, { size, font: 'Mono', color: C.ink, align: 'left' });
        x += ww + sp;
      });
      if (Math.floor(t * 3) % 2) { X.fillStyle = C.green; X.fillRect(x, y - 24, 22, 48); }
    });
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    alpha(vis, () => {
      text('$ tail -f progress.log', 60, 1290, { size: 28, font: 'Mono', color: C.dim, align: 'left' });
      S.forEach((s, i) => {
        const y = 1345 + i * 58, lit = t >= s.t, act = i === active && !done;
        const tag = lit ? '[  OK  ]' : (i === active + 1 && !done ? '[ .... ]' : '[      ]');
        text(tag, 60, y, { size: 34, font: 'Mono', color: lit ? C.green : C.dim, align: 'left' });
        text(s.label, 250, y, { size: 34, font: 'Mono', color: lit ? (act ? C.yellow : C.ink) : C.dim, align: 'left', glow: act ? 12 : 0 });
        text('# ' + s.note, 1020, y, { size: 24, font: 'Mono', color: lit ? C.dim : '#1d3524', align: 'right' });
      });
    });
  },
  enter(t, sc, draw) {
    const d = t - sc.t0;
    if (d > .18) { draw(); return; }
    // glitch cut: slices of the scene shifted sideways
    X.save(); X.globalAlpha = clamp(d / .18 + .3);
    X.translate((rnd(Math.floor(t * 60)) - .5) * 60, 0); draw(); X.restore();
    for (let i = 0; i < 5; i++) { X.fillStyle = i % 2 ? 'rgba(57,255,136,.18)' : 'rgba(255,90,90,.12)'; X.fillRect(0, 450 + rnd(i + Math.floor(t * 60)) * 650, W, 8 + rnd(i * 7) * 30); }
  },
  overlay(t) {
    X.save(); X.fillStyle = 'rgba(0,0,0,.22)';
    for (let y = 0; y < H; y += 6) X.fillRect(0, y, W, 2);
    X.globalAlpha = .03 + .02 * Math.sin(t * 50); X.fillStyle = C.green; X.fillRect(0, 0, W, H);
    X.restore();
  },
};

// ---------------------------------------------------------------- TRAVEL (EP4: card abroad) — light paper look
THEMES.travel = {
  font: 'Archivo', fontScale: .92, glowScale: .25,
  palette: {
    bg: '#f3ead8', grid: '#e7dcc4', panel: 'rgba(255,251,242,0.97)', ink: '#1f1b16', dim: '#8a7f6e', grey: '#cfc4ae',
    orange: '#e8590c', cyan: '#0b7285', yellow: '#e67700', purple: '#5f3dc4', red: '#c92a2a', green: '#2b8a3e', blue: '#1864ab',
  },
  scrim: 'rgba(243,234,216,.94)',
  everyDay: 'YOU DO THIS EVERY DAY',
  bg(t) {
    X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
    // faint world-map dots + paper grain
    X.fillStyle = C.grid;
    for (let y = 470; y < 1130; y += 22) for (let x = 20; x < W; x += 22) {
      const n = Math.sin(x * .011) * Math.cos(y * .017) + Math.sin(x * .023 + y * .007);
      if (n > .55) { X.beginPath(); X.arc(x, y, 5, 0, 7); X.fill(); }
    }
    X.save(); X.globalAlpha = .05; X.fillStyle = '#6b5a3c';
    for (let i = 0; i < 500; i++) X.fillRect(rnd(i * 1.3) * W, rnd(i * 2.7) * H, 2, 2);
    X.restore();
  },
  header(t) {
    rr(40, 50, W - 80, 120, 18); X.fillStyle = '#1f1b16'; X.fill();
    text('BOARDING PASS', 80, 92, { size: 22, font: 'InterX', color: '#f3ead8', align: 'left', spacing: 5 });
    text(`DEVTRAPS · EP ${EP.num}`, 80, 132, { size: 34, font: 'Archivo', color: '#f3ead8', align: 'left' });
    text('GATE', 760, 92, { size: 20, font: 'InterX', color: '#bfb39b', align: 'left', spacing: 3 });
    text(`0${EP.num}`, 760, 132, { size: 36, font: 'Archivo', color: '#ffb347', align: 'left' });
    text('SEAT', 880, 92, { size: 20, font: 'InterX', color: '#bfb39b', align: 'left', spacing: 3 });
    text('2A', 880, 132, { size: 36, font: 'Archivo', color: '#f3ead8', align: 'left' });
    X.save(); X.setLineDash([10, 10]); X.strokeStyle = '#8a7f6e'; X.lineWidth = 3; X.beginPath(); X.moveTo(40, 192); X.lineTo(W - 40, 192); X.stroke(); X.restore();
  },
  title(lines, t, tc) {
    if (!lines) return;
    const k = t < .05 ? 1 : p(t, tc, .3);
    const sc = lerp(1.35, 1, eOut(k)), n = lines.length, size = n >= 3 ? 60 : 70, lh = size * 1.12;
    alpha(clamp(k * 3), () => scaled(W / 2, 300, sc, () => {
      lines.forEach((l, i) => {
        const tw = l.segs.reduce((a, [s]) => a + measure(s, size), 0), fs = tw > 960 ? size * 960 / tw : size;
        let x = W / 2 - Math.min(tw, 960) / 2; const y = 250 + i * lh;
        l.segs.forEach(([s, col]) => { const sw = measure(s, fs); text(s, x + sw / 2, y, { size: fs, color: col || C.ink }); x += sw; });
      });
    }));
  },
  captions(t) {
    const g = groupAt(groupsOf(4), t); if (!g) return;
    const size = 54, s = g.words.map(q => q.w.toUpperCase()).join(' ');
    const w = measure(s, size, 'Archivo'), fit = Math.min(1, 900 / w);
    const k = eBack(p(t, g.s - .05, .25)), rot = (rnd(g.s) - .5) * .05;
    X.save(); X.translate(W / 2, 1190); X.rotate(rot); X.scale(fit * (.8 + .2 * k), fit * (.8 + .2 * k));
    X.shadowColor = 'rgba(60,40,10,.25)'; X.shadowBlur = 10; X.shadowOffsetY = 5;
    X.fillStyle = '#fffaf0'; X.fillRect(-w / 2 - 30, -46, w + 60, 92); X.shadowBlur = 0; X.shadowOffsetY = 0;
    X.fillStyle = 'rgba(230,119,0,.35)'; X.fillRect(-w / 2 - 50, -50, 46, 26); X.fillRect(w / 2 + 4, 24, 46, 26);
    let x = -w / 2; const sp = measure(' ', size, 'Archivo');
    g.words.forEach(q => {
      const u = q.w.toUpperCase(), ww = measure(u, size, 'Archivo');
      text(u, x, 2, { size, font: 'Archivo', align: 'left', color: isKey(q.w) ? C.orange : C.ink, alpha: t >= q.s - .03 ? 1 : .3 });
      x += ww + sp;
    });
    X.restore();
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    const n = S.length, x0 = 110, x1 = 970, y = 1400;
    const xs = S.map((_, i) => x0 + (x1 - x0) * i / (n - 1));
    alpha(vis, () => {
      X.save(); X.setLineDash([4, 14]); X.lineCap = 'round'; X.lineWidth = 6; X.strokeStyle = '#b9ad94';
      X.beginPath(); X.moveTo(x0, y); xs.forEach((x, i) => X.quadraticCurveTo((x + (xs[i - 1] || x0)) / 2, y - 60, x, y)); X.stroke(); X.restore();
      // plane position
      let px = x0;
      if (active >= 0) {
        const nextT = S[active + 1] ? S[active + 1].t : 1e9, from = xs[active], to = xs[Math.min(active + 1, n - 1)];
        px = done ? x1 : lerp(from, to, active + 1 < n ? eInOut(clamp((t - S[active].t) / Math.max(1, nextT - S[active].t)) * .35) : 0);
      }
      S.forEach((s, i) => {
        const lit = t >= s.t;
        X.beginPath(); X.arc(xs[i], y, 22, 0, 7); X.fillStyle = lit ? s.color : '#fffaf0'; X.fill(); X.lineWidth = 4; X.strokeStyle = lit ? s.color : '#b9ad94'; X.stroke();
        text(s.label, xs[i], y + 58, { size: 24, font: 'InterX', color: lit ? C.ink : C.dim });
        text(s.note, xs[i], y + 90, { size: 18, font: 'InterB', color: lit ? s.color : '#b9ad94' });
      });
      text('✈', px, y - 46, { size: 56, font: 'InterX', color: C.ink });
    });
  },
  enter(t, sc, draw) {
    const k = p(t, sc.t0, .3);
    const z = lerp(1.12, 1, eOut(k));
    X.save(); X.globalAlpha = clamp(k * 3); X.translate(540, 780); X.scale(z, z); X.rotate((1 - eOut(k)) * -.03); X.translate(-540, -780); draw(); X.restore();
  },
};

// ---------------------------------------------------------------- BLUEPRINT (EP6: Face ID)
THEMES.blueprint = {
  font: 'Orbitron', fontScale: .82,
  palette: {
    bg: '#0b2d63', grid: '#1a4482', panel: 'rgba(9,36,82,0.93)', ink: '#eaf3ff', dim: '#7fa3d6', grey: '#2b5394',
    cyan: '#7fe7ff', purple: '#b9a6ff', yellow: '#ffe066', green: '#8cff9e', red: '#ff7b8a', orange: '#ffb86b', blue: '#9ecbff',
  },
  scrim: 'rgba(8,32,74,.93)',
  everyDay: 'SUBJECT: YOU · EVERY DAY',
  bg(t) {
    X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
    X.strokeStyle = 'rgba(158,203,255,.10)'; X.lineWidth = 1;
    for (let x = 0; x <= W; x += 30) { X.beginPath(); X.moveTo(x + .5, 0); X.lineTo(x + .5, H); X.stroke(); }
    for (let y = 0; y <= H; y += 30) { X.beginPath(); X.moveTo(0, y + .5); X.lineTo(W, y + .5); X.stroke(); }
    X.strokeStyle = 'rgba(158,203,255,.22)'; X.lineWidth = 2;
    for (let x = 0; x <= W; x += 150) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, H); X.stroke(); }
    for (let y = 0; y <= H; y += 150) { X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); }
  },
  header(t) {
    const c = (x, y, dx, dy) => { X.beginPath(); X.moveTo(x, y + dy * 50); X.lineTo(x, y); X.lineTo(x + dx * 50, y); X.stroke(); };
    X.save(); X.strokeStyle = C.cyan; X.lineWidth = 5; c(40, 40, 1, 1); c(W - 40, 40, -1, 1); c(40, H - 40, 1, -1); c(W - 40, H - 40, -1, -1); X.restore();
    text(`FACE-ID // DEVTRAPS-0${EP.num} // SCAN MODE`, W / 2, 110, { size: 24, font: 'Mono', color: C.cyan, spacing: 2 });
    const blink = Math.floor(t * 2) % 2;
    X.beginPath(); X.arc(120, 110, 8, 0, 7); X.fillStyle = blink ? C.red : 'rgba(255,123,138,.3)'; X.fill();
    text('REC', 140, 111, { size: 22, font: 'Mono', color: C.red, align: 'left' });
  },
  title(lines, t, tc) {
    if (!lines) return;
    const k = t < .05 ? 1 : eOut(p(t, tc, .5));
    const n = lines.length, size = n >= 3 ? 54 : 62, lh = size * 1.35;
    const widths = lines.map(l => l.segs.reduce((a, [s]) => a + measure(s, size), 0));
    const bw = Math.min(1000, Math.max(...widths) + 90), bh = n * lh + 40, cy = 175 + bh / 2;
    X.save(); X.strokeStyle = C.cyan; X.lineWidth = 4; const L = 30, x0 = W / 2 - bw / 2 * k, x1 = W / 2 + bw / 2 * k, y0 = cy - bh / 2, y1 = cy + bh / 2;
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, dx, dy]) => { X.beginPath(); X.moveTo(x, y + dy * L); X.lineTo(x, y); X.lineTo(x + dx * L, y); X.stroke(); });
    X.restore();
    alpha(clamp((k - .3) * 2), () => lines.forEach((l, i) => {
      const fs = widths[i] > 920 ? size * 920 / widths[i] : size;
      let x = W / 2 - Math.min(widths[i], 920) / 2; const y = y0 + 20 + lh * (i + .5);
      l.segs.forEach(([s, col]) => { const sw = measure(s, fs); text(s, x + sw / 2, y, { size: fs, color: col || C.ink, glow: col && col !== C.ink ? 14 : 0 }); x += sw; });
    }));
  },
  captions(t) {
    const g = groupAt(groupsOf(4), t); if (!g) return;
    const size = 46, y = 1190, sp = measure(' ', size, 'Mono');
    const ws = g.words.map(q => measure(q.w.toUpperCase(), size, 'Mono'));
    const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 940 / tw);
    scaled(W / 2, y, fit, () => {
      X.save(); X.strokeStyle = C.cyan; X.lineWidth = 3; const x0 = W / 2 - tw / 2 - 26, x1 = W / 2 + tw / 2 + 26;
      [[x0, -1], [x1, 1]].forEach(([x, d]) => { X.beginPath(); X.moveTo(x - d * 16, y - 40); X.lineTo(x, y - 40); X.lineTo(x, y + 40); X.lineTo(x - d * 16, y + 40); X.stroke(); });
      X.restore();
      let x = W / 2 - tw / 2;
      g.words.forEach((q, i) => {
        const on = t >= q.s - .03;
        if (on) text(q.w.toUpperCase(), x, y, { size, font: 'Mono', align: 'left', color: isKey(q.w) ? C.yellow : C.ink, glow: isKey(q.w) ? 12 : 0 });
        else { X.fillStyle = 'rgba(127,231,255,.18)'; X.fillRect(x, y - 18, ws[i], 36); }
        x += ws[i] + sp;
      });
    });
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    const n = S.length, lit = S.filter(s => t >= s.t).length, pct = done ? 100 : Math.round(100 * lit / n);
    alpha(vis, () => {
      text(`SCAN ${String(pct).padStart(3, ' ')}%`, 80, 1300, { size: 40, color: C.cyan, align: 'left', glow: 10 });
      if (active >= 0 && !done) text(`> ${S[active].label}`, 1000, 1300, { size: 30, font: 'Mono', color: S[active].color, align: 'right' });
      if (done) text('> MATCH COMPLETE', 1000, 1300, { size: 30, font: 'Mono', color: C.green, align: 'right' });
      S.forEach((s, i) => {
        const col = i % 3, row = Math.floor(i / 3), w = 290, h = 96, x = 80 + col * 315, y = 1350 + row * 112;
        const on = t >= s.t, act = i === active && !done;
        X.save(); X.beginPath(); X.moveTo(x + 18, y); X.lineTo(x + w, y); X.lineTo(x + w, y + h - 18); X.lineTo(x + w - 18, y + h); X.lineTo(x, y + h); X.lineTo(x, y + 18); X.closePath();
        X.fillStyle = on ? 'rgba(127,231,255,.12)' : 'rgba(9,36,82,.8)'; X.fill();
        if (act) glow(s.color, 18); X.lineWidth = act ? 4 : 2; X.strokeStyle = on ? s.color : C.grey; X.stroke(); X.restore();
        text(`0${i + 1}`, x + 20, y + 30, { size: 20, font: 'Mono', color: on ? s.color : C.dim, align: 'left' });
        const ls = Math.min(30, 30 * 250 / Math.max(1, measure(s.label, 30)));
        text(s.label, x + 20, y + 64, { size: ls, color: on ? C.ink : C.dim, align: 'left' });
      });
    });
  },
  enter(t, sc, draw) {
    const k = eInOut(p(t, sc.t0, .45));
    if (k >= 1) { draw(); return; }
    const yy = 440 + 700 * k;
    X.save(); X.beginPath(); X.rect(0, 0, W, yy); X.clip(); draw(); X.restore();
    X.save(); glow(C.cyan, 30); X.fillStyle = C.cyan; X.fillRect(0, yy - 3, W, 6); X.restore();
  },
  overlay(t) {
    const y = 440 + ((t * 260) % 760);
    X.save(); X.globalAlpha = .12; const g = X.createLinearGradient(0, y - 80, 0, y);
    g.addColorStop(0, 'rgba(127,231,255,0)'); g.addColorStop(1, 'rgba(127,231,255,1)');
    X.fillStyle = g; X.fillRect(0, y - 80, W, 80); X.restore();
  },
};

// ======================= INTROS: every style opens its own way =======================
// Each gets (t, EP.intro, beats) with beats.ask / .nobody / .find / .end. Phase A (the everyday moment) is shared.
const typed = (s, t, t0, cps = 30) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
const FLAP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?#';

// ---- CHAT: the question arrives as a message, it gets left on "seen", then DevTraps starts typing
function typingBubble(x, y, t, who) {
  const h = who ? 118 : 80;
  rr(x, y, 170, h, 26); X.fillStyle = '#202c33'; X.fill();
  if (who) text(who, x + 26, y + 30, { size: 26, font: 'InterB', color: C.cyan, align: 'left' });
  for (let i = 0; i < 3; i++) {
    X.beginPath(); X.arc(x + 52 + i * 33, y + h - 40 + Math.sin(t * 9 - i * .9) * 6, 9, 0, 7);
    X.fillStyle = '#8696a0'; X.fill();
  }
}
THEMES.chat.intro = function (t, I, ph) {
  alpha(.07, () => scaled(540, 800, .7, () => EP.introArt(t)));
  const chip = (s, y, a, col, bg, size) => alpha(a, () => {
    const w = measure(s, size, 'InterX') + 56; rr(540 - w / 2, y - size * .95, w, size * 1.9, size * .5);
    X.fillStyle = bg; X.fill(); text(s, 540, y + 2, { size, font: 'InterX', color: col });
  });
  chip('TODAY', 482, fade(t, ph.ask, .3), '#8696a0', '#182229', 26);
  const tq = ph.ask + .45, x0 = 70, y0 = 545;
  if (t < tq) { typingBubble(x0, y0, t, I.from); return; }
  const ls = I.question.map(([s, col, size]) => ({ s, col: col || C.ink, size: (size || 86) * .62 }));
  const bw = Math.min(900, Math.max(...ls.map(l => measure(l.s, l.size))) + 80);
  const bh = 70 + ls.reduce((a, l) => a + l.size * 1.22, 0) + 46;
  const k = eBack(p(t, tq, .35));
  scaled(x0, y0, k, () => {
    rr(x0, y0, bw, bh, 26); X.fillStyle = '#202c33'; X.fill();
    X.beginPath(); X.moveTo(x0 + 24, y0); X.lineTo(x0 - 20, y0); X.lineTo(x0 + 4, y0 + 30); X.fill();
    text(I.from, x0 + 30, y0 + 36, { size: 28, font: 'InterB', color: '#ff8fab', align: 'left' });
    let y = y0 + 70;
    ls.forEach((l, i) => {
      y += l.size * .61;
      text(l.s, x0 + 30, y, { size: l.size, color: l.col, align: 'left', alpha: fade(t, tq + i * .35, .2) });
      y += l.size * .61;
    });
    text(I.time || '2:14 AM', x0 + bw - 24, y0 + bh - 24, { size: 22, font: 'InterB', color: '#8696a0', align: 'right' });
  });
  if (t >= ph.nobody) {
    const yb = y0 + bh;
    text('Seen by 0 people', x0 + 10, yb + 34, { size: 26, font: 'InterB', color: '#8696a0', align: 'left', alpha: fade(t, ph.nobody, .2) });
    scaled(540, yb + 120, pop(t, ph.nobody + .05, .4), () => chip(I.stamp, yb + 120, 1, '#ffd279', '#2a2410', 44));
    if (t >= ph.nobody + .75) scaled(x0, yb + 200, pop(t, ph.nobody + .75, .35), () => typingBubble(x0, yb + 200, t, 'DevTraps'));
  }
};
THEMES.chat.introFx = function (ph, I) {
  fx(ph.ask, { sfx: 'tap', gain: .5 }); fx(ph.ask + .45, { sfx: 'pop2' });
  I.question.forEach((_, i) => i && fx(ph.ask + .45 + i * .35, { sfx: 'pop', gain: .45 }));
  fx(ph.nobody, { sfx: 'thud', shake: 6, gain: .8 }); fx(ph.nobody + .75, { sfx: 'type', gain: .4 });
};

// ---- CINEMA: a black title card asks the question, a hard cut answers it, a film leader counts us in
THEMES.cinema.intro = function (t, I, ph) {
  X.fillStyle = '#000'; X.fillRect(0, 430, W, 720);
  X.fillStyle = '#e50914'; X.fillRect(0, 430, W, 3); X.fillRect(0, 1147, W, 3);
  if (t < ph.nobody) {
    const a = fade(t, ph.ask, .3), lw = 220 * eOut(p(t, ph.ask, .6));
    alpha(a, () => {
      text('THE QUESTION', 540, 540, { size: 30, font: 'InterX', color: '#e50914', spacing: 14 });
      X.fillStyle = '#e50914'; X.fillRect(310 - lw, 538, lw, 3); X.fillRect(770, 538, lw, 3);
    });
    I.question.forEach(([s, col, size], i) => {
      const k = eInOut(p(t, ph.ask + .4 + i * .38, .45)), fs = (size || 92) * 1.15, y = 670 + i * 130;
      X.save(); X.beginPath(); X.rect(0, y - fs, W * k, fs * 2); X.clip();
      text(s, 540, y, { size: fs, color: col || C.ink });
      X.restore();
    });
    return;
  }
  const tr = lerp(44, 6, eOut(p(t, ph.nobody, .9)));
  text(I.card[0], 540, 610, { size: 120, color: C.ink, spacing: tr, alpha: fade(t, ph.nobody, .15) });
  text(I.card[1], 540, 770, { size: 170, color: '#e50914', spacing: tr, alpha: fade(t, ph.nobody + .2, .15) });
  const bw = 600 * eOut(p(t, ph.nobody + .35, .4));
  X.fillStyle = '#e50914'; X.fillRect(540 - bw / 2, 880, bw, 8);
  // film leader countdown into chapter one
  const l0 = Math.min(ph.find, ph.end - 1.2);
  if (t >= l0) {
    const seg = (ph.end - l0) / 3, i = Math.min(2, Math.floor((t - l0) / seg)), f = ((t - l0) - i * seg) / seg;
    const cx = 540, cy = 1015, r = 92;
    alpha(fade(t, l0, .15), () => {
      X.save(); X.strokeStyle = '#bfb8ae'; X.lineWidth = 3;
      X.beginPath(); X.arc(cx, cy, r, 0, 7); X.stroke(); X.beginPath(); X.arc(cx, cy, r - 16, 0, 7); X.stroke();
      X.beginPath(); X.moveTo(cx - r - 30, cy); X.lineTo(cx + r + 30, cy); X.moveTo(cx, cy - r - 20); X.lineTo(cx, cy + r + 20); X.stroke();
      X.beginPath(); X.moveTo(cx, cy); X.arc(cx, cy, r - 16, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); X.closePath();
      X.fillStyle = 'rgba(229,9,20,.35)'; X.fill(); X.restore();
      text(String(3 - i), cx, cy + 6, { size: 120, color: C.ink });
      text('CHAPTER ONE', cx + r + 60, cy - 60, { size: 26, font: 'InterX', color: C.dim, align: 'left', spacing: 6 });
    });
  }
};
THEMES.cinema.introFx = function (ph, I) {
  fx(ph.ask, { sfx: 'riser', gain: .8 });
  I.question.forEach((_, i) => fx(ph.ask + .4 + i * .38, { sfx: 'tick', gain: .5 }));
  fx(ph.nobody, { sfx: 'boom', shake: 9, gain: .9 });
  const l0 = Math.min(ph.find, ph.end - 1.2), seg = (ph.end - l0) / 3;
  for (let i = 0; i < 3; i++) fx(l0 + i * seg, { sfx: 'tick', gain: .6 });
};

// ---- TERMINAL: we literally run the question, get zero results, then launch the answer script
THEMES.terminal.intro = function (t, I, ph) {
  const x0 = 70, top = 470, lh = 62, size = 40;
  rr(55, top - 10, 970, 680, 14); X.fillStyle = '#010603'; X.fill(); X.lineWidth = 2; X.strokeStyle = C.grey; X.stroke();
  const out = []; let tt = ph.ask;
  I.cmd.forEach((s, i) => { out.push({ s: typed(s, t, tt, 34), col: i ? C.yellow : C.green }); tt += s.length / 34 + .05; });
  const searchT = tt + .1;
  if (t >= searchT) {
    const sp = '|/-\\'[Math.floor(t * 12) % 4];
    out.push({ s: t < ph.nobody ? `searching 8,000,000,000 humans… ${sp}` : 'searching 8,000,000,000 humans… done', col: C.dim });
  }
  if (t >= ph.nobody) out.push({ s: 'results: 0', col: C.red });
  if (t >= ph.find) {
    out.push({ s: '', col: C.ink });
    out.push({ s: typed('$ ' + I.run, t, ph.find, 30), col: C.green });
    const pt = ph.find + (I.run.length + 2) / 30 + .15;
    if (t >= pt) {
      const f = clamp((t - pt) / Math.max(.4, ph.end - pt - .1)), n = 20, on = Math.round(f * n);
      out.push({ s: `[${'#'.repeat(on)}${'.'.repeat(n - on)}] ${Math.round(f * 100)}%`, col: C.cyan });
    }
  }
  out.forEach((l, i) => text(l.s, x0, top + 40 + i * lh, { size, color: l.col, align: 'left' }));
  const last = out[out.length - 1];
  if (Math.floor(t * 2.5) % 2 === 0 && last) X.fillStyle = C.green, X.fillRect(x0 + measure(last.s, size) + 6, top + 40 + (out.length - 1) * lh - 22, 22, 44);
  if (t >= ph.nobody) {
    const k = pop(t, ph.nobody + .15, .3), jit = t < ph.nobody + .5 ? (rnd(Math.floor(t * 30)) - .5) * 16 : 0;
    const s = `[ WARN ] ${I.stamp}`, fs = 58, w = measure(s, fs) + 50, y = top + 40 + (I.cmd.length + 2) * lh + 40;
    if (t < ph.find) scaled(540, y, k, () => {
      X.fillStyle = C.red; X.fillRect(540 - w / 2 + jit, y - 40, w, 80);
      text(s, 540 + jit, y + 2, { size: fs, color: '#010603' });
    });
  }
};
THEMES.terminal.introFx = function (ph, I) {
  let tt = ph.ask; const total = I.cmd.reduce((a, s) => a + s.length / 34 + .05, 0);
  for (let k = 0; k < total; k += .16) fx(tt + k, { sfx: 'type', gain: .3 });
  fx(ph.nobody, { sfx: 'buzz', gain: .7 }); fx(ph.nobody + .15, { sfx: 'glitch', shake: 7, gain: .6 });
  if (ph.find < ph.end) for (let k = 0; k < (I.run.length + 2) / 30; k += .16) fx(ph.find + k, { sfx: 'type', gain: .3 });
};

// ---- TRAVEL: a split-flap departures board asks, a passport stamp answers, then boarding is called
function flapRow(chars, x, y, t, t0, col, cell = 34) {
  for (let j = 0; j < chars.length; j++) {
    const ch = chars[j], settle = t0 + .25 + j * .035;
    if (t < t0) return;
    const shown = t >= settle ? ch : FLAP[Math.floor(rnd(Math.floor(t * 24) + j * 7) * FLAP.length)];
    rr(x + j * cell, y - 28, cell - 4, 56, 5); X.fillStyle = '#2b2620'; X.fill();
    text(shown === ' ' ? '' : shown, x + j * cell + (cell - 4) / 2, y + 2, { size: 36, font: 'Mono', color: col });
    X.fillStyle = '#1f1b16'; X.fillRect(x + j * cell, y - 1, cell - 4, 2);
  }
}
THEMES.travel.intro = function (t, I, ph) {
  const bx = 60, by = 470, bw = 960, bh = 520;
  alpha(fade(t, ph.ask, .25), () => {
    rr(bx, by, bw, bh, 18); X.fillStyle = '#1f1b16'; X.fill();
    text('DEPARTURES', bx + 40, by + 56, { size: 44, color: '#ffd43b', align: 'left' });
    text('BOARD 01', bx + bw - 40, by + 56, { size: 26, font: 'Mono', color: '#8a7f6e', align: 'right' });
    ['FLIGHT', 'QUESTION', 'STATUS'].forEach((s, i) => text(s, [bx + 40, bx + 230, bx + 790][i], by + 112, { size: 22, font: 'InterX', color: '#8a7f6e', align: 'left', spacing: 3 }));
  });
  const rows = I.board.map((r, i) => ({ r, t0: ph.ask + .3 + i * .7 }));
  if (ph.find < ph.end) rows.push({ r: I.boarding, t0: ph.find, go: true });
  rows.forEach(({ r, t0, go }, i) => {
    const y = by + 180 + i * 100;
    flapRow(r[0], bx + 40, y, t, t0, '#f3ead8', 32);
    flapRow(r[1], bx + 230, y, t, t0 + .1, go ? '#8ce99a' : '#f3ead8', 32);
    const status = go ? (Math.floor(t * 3) % 2 ? 'GO' : '  ') : (t >= ph.nobody ? '----' : r[2]);
    flapRow(status, bx + 790, y, t, t0 + .2, go ? '#8ce99a' : '#ffd43b', 32);
  });
  if (t >= ph.nobody) {
    const k = clamp(p(t, ph.nobody, .28)), sc = lerp(2.4, 1, eOut(k)), cx = 300, cy = 1000;
    X.save(); X.globalAlpha = clamp(k * 3) * .92; X.translate(cx, cy); X.rotate(-.2); X.scale(sc, sc);
    X.fillStyle = 'rgba(243,234,216,.88)'; X.beginPath(); X.arc(0, 0, 140, 0, 7); X.fill();
    X.strokeStyle = C.red; X.lineWidth = 7; X.beginPath(); X.arc(0, 0, 145, 0, 7); X.stroke();
    X.lineWidth = 3; X.beginPath(); X.arc(0, 0, 128, 0, 7); X.stroke();
    I.stamp.forEach((s, i) => text(s, 0, (i - (I.stamp.length - 1) / 2) * 52, { size: [26, 58, 30][i] || 30, color: C.red }));
    X.restore();
  }
};
THEMES.travel.introFx = function (ph, I) {
  I.board.forEach((_, i) => { for (let k = 0; k < .7; k += .07) fx(ph.ask + .3 + i * .7 + k, { sfx: 'tick', gain: .28 }); });
  fx(ph.nobody, { sfx: 'thud', shake: 10, gain: .9 });
  if (ph.find < ph.end) { for (let k = 0; k < .8; k += .07) fx(ph.find + k, { sfx: 'tick', gain: .28 }); fx(ph.find + .9, { sfx: 'ding', gain: .5 }); }
};

// ---- BLUEPRINT: a HUD query panel, a live "subjects who asked" counter falls to zero, then a depth scan boots
function hudPanel(x, y, w, h, col, label) {
  X.save(); X.beginPath();
  const c = 22; X.moveTo(x + c, y); X.lineTo(x + w, y); X.lineTo(x + w, y + h - c); X.lineTo(x + w - c, y + h); X.lineTo(x, y + h); X.lineTo(x, y + c); X.closePath();
  X.fillStyle = 'rgba(8,32,74,.92)'; X.fill(); X.lineWidth = 3; X.strokeStyle = col; X.stroke(); X.restore();
  text(label, x + 30, y + 34, { size: 24, font: 'Mono', color: col, align: 'left' });
}
THEMES.blueprint.intro = function (t, I, ph) {
  const scanning = t >= ph.find;
  scaled(540, 650, eOut(p(t, ph.ask, .3)), () => {
    hudPanel(90, 480, 900, 340, C.cyan, scanning ? 'SCAN_01 >  DEPTH MAP' : 'QUERY_01 >');
    let tt = ph.ask + .3;
    I.question.forEach(([s, col, size], i) => {
      text(typed(s, t, tt, 26), 130, 580 + i * 82, { size: (size || 80) * .72, color: col || C.ink, align: 'left' });
      tt += s.length / 26 + .1;
    });
    if (!scanning) {
      if (Math.floor(t * 3) % 2) text('ANALYZING…', 950, 790, { size: 22, font: 'Mono', color: C.dim, align: 'right' });
    } else {
      const f = clamp((t - ph.find) / Math.max(.5, ph.end - ph.find - .1));
      X.strokeStyle = C.cyan; X.lineWidth = 2; X.strokeRect(130, 772, 700, 26);
      X.fillStyle = C.cyan; X.fillRect(134, 776, 692 * f, 18);
      text(`${Math.round(f * 100)}%`, 950, 786, { size: 26, font: 'Mono', color: C.cyan, align: 'right' });
      const sy = 480 + ((t - ph.find) * 600) % 340;
      X.fillStyle = 'rgba(127,231,255,.25)'; X.fillRect(92, sy, 896, 4);
    }
  });
  if (t >= ph.nobody) {
    scaled(540, 985, eOut(p(t, ph.nobody, .25)), () => {
      hudPanel(90, 865, 900, 240, C.red, 'SUBJECTS WHO ASKED');
      const f = eOut(p(t, ph.nobody + .1, .8)), n = Math.round(8e9 * (1 - f));
      text(n.toLocaleString('en-US'), 950, 970, { size: n ? 64 : 110, font: 'InterX', color: n ? C.ink : C.red, align: 'right', glow: n ? 0 : 24 });
      text(I.stamp, 130, 1060, { size: 34, color: C.red, align: 'left', alpha: fade(t, ph.nobody + .9, .2) });
    });
  }
};
THEMES.blueprint.introFx = function (ph, I) {
  fx(ph.ask, { sfx: 'sparkle', gain: .6 });
  let tt = ph.ask + .3; I.question.forEach(([s]) => { for (let k = 0; k < s.length / 26; k += .2) fx(tt + k, { sfx: 'tick', gain: .25 }); tt += s.length / 26 + .1; });
  fx(ph.nobody, { sfx: 'glitch', gain: .6 }); fx(ph.nobody + .9, { sfx: 'boom', shake: 8, gain: .7 });
  if (ph.find < ph.end) fx(ph.find, { sfx: 'riser', gain: .7 });
};

// ---------------------------------------------------------------- EDITOR (EP7: Rattle)
// a dark code editor: file tabs, line-number gutter, titles typed as code comments, captions in an
// autocomplete popup, steps as a PROOF OBLIGATIONS panel, a status bar, and cuts that switch tabs.
function edCode(segs, x, y, size = 30, a = 1) {
  let xx = x;
  segs.forEach(([s, col]) => { text(s, xx, y, { size, font: 'Mono', color: col || C.ink, align: 'left', alpha: a }); xx += measure(s, size, 'Mono'); });
  return xx;
}
function edPanel(x, y, w, h, title, col, o = {}) {
  X.save(); rr(x, y, w, h, 14); X.fillStyle = o.fill || C.panel; X.fill();
  X.lineWidth = 2; X.strokeStyle = col || C.grey; X.stroke();
  if (title) {
    X.beginPath(); X.roundRect(x, y, w, 50, [14, 14, 0, 0]); X.fillStyle = '#20232d'; X.fill();
    [0, 1, 2].forEach(i => { X.beginPath(); X.arc(x + 28 + i * 26, y + 25, 7, 0, 7); X.fillStyle = ['#f7768e', '#e0af68', '#9ece6a'][i]; X.fill(); });
    text(title, x + 110, y + 26, { size: 22, font: 'Mono', color: C.dim, align: 'left' });
  }
  X.restore();
}
function edSquiggle(x0, x1, y, col, t) {
  X.save(); X.strokeStyle = col; X.lineWidth = 3; X.beginPath();
  for (let x = x0; x <= x1; x += 4) { const yy = y + Math.sin((x - x0) / 5 + t * 6) * 4; x === x0 ? X.moveTo(x, yy) : X.lineTo(x, yy); }
  X.stroke(); X.restore();
}
THEMES.editor = {
  font: 'InterX', fontScale: .92, glowScale: .5,
  palette: {
    bg: '#13151b', grid: '#1a1d25', panel: 'rgba(24,26,34,0.97)', ink: '#e4e6ee', dim: '#6c7389', grey: '#2c303c',
    purple: '#c792ea', green: '#9ece6a', blue: '#7aa2f7', orange: '#ff9e64', red: '#f7768e', yellow: '#e0af68', cyan: '#7dcfff',
  },
  scrim: 'rgba(19,21,27,.94)',
  everyDay: '// YOU DO THIS EVERY DAY',
  bg(t) {
    X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
    X.fillStyle = '#171a21'; X.fillRect(0, 0, 70, H);
    for (let i = 0, y = 190; y < 1840; i++, y += 46) text(String(i + 1), 52, y, { size: 18, font: 'Mono', color: '#3a4052', align: 'right' });
    // minimap strip
    X.fillStyle = '#171a21'; X.fillRect(W - 46, 170, 46, 1680);
    for (let i = 0; i < 70; i++) { X.fillStyle = ['#2b3040', '#3b3352', '#2f3d2c'][i % 3]; X.fillRect(W - 40, 180 + i * 24, 8 + rnd(i) * 28, 8); }
    const vy = 180 + ((t * 18) % 1500); X.fillStyle = 'rgba(122,162,247,.10)'; X.fillRect(W - 46, vy, 46, 160);
  },
  header(t) {
    X.fillStyle = '#0f1116'; X.fillRect(0, 0, W, 170);
    const tabs = [['main.rattle', C.orange], ['proof.antt', C.purple], ['README.md', C.blue]];
    let x = 70;
    tabs.forEach(([n, col], i) => {
      const w = measure(n, 24, 'Mono') + 80, act = i === 0;
      X.fillStyle = act ? C.bg : '#16181f'; X.fillRect(x, 90, w, 80);
      if (act) { X.fillStyle = col; X.fillRect(x, 90, w, 4); }
      X.beginPath(); X.arc(x + 26, 130, 7, 0, 7); X.fillStyle = col; X.fill();
      text(n, x + 44, 131, { size: 24, font: 'Mono', color: act ? C.ink : C.dim, align: 'left' });
      x += w + 4;
    });
    text(`devtraps › ep${EP.num} › rattle`, 80, 50, { size: 22, font: 'Mono', color: C.dim, align: 'left' });
    text('@im.devtraps', W - 40, 50, { size: 24, font: 'Mono', color: C.dim, align: 'right' });
  },
  title(lines, t, tc) {
    if (!lines) return;
    const total = lines.reduce((a, l) => a + l.segs.reduce((b, [s]) => b + s.length, 0), 0);
    const shown = t < .05 ? total : Math.floor((t - tc) * 55);
    const size = 64, lh = 82, y0 = 250;
    let used = 0, cx = 0, cy = 0, cs = size;
    lines.forEach((l, i) => {
      const y = y0 + i * lh;
      const tw = l.segs.reduce((a, [s]) => a + measure(s, size), 0) + measure('// ', size, 'Mono');
      const fs = tw > 900 ? size * 900 / tw : size;
      let x = 100; text('//', x, y, { size: fs, font: 'Mono', color: C.dim, align: 'left' }); x += measure('// ', fs, 'Mono');
      l.segs.forEach(([s, col]) => {
        const n = clamp(shown - used, 0, s.length); used += s.length;
        const vis = s.slice(0, n);
        if (n > 0 || used - s.length === 0) { text(vis, x, y, { size: fs, color: col || C.ink, align: 'left', glow: col && col !== C.ink ? 10 : 0 }); }
        if (n > 0) { cx = x + measure(vis, fs); cy = y; cs = fs; }
        x += measure(s, fs);
      });
    });
    if (shown < total || Math.floor(t * 2.5) % 2) { X.fillStyle = C.blue; X.fillRect(cx + 6, cy - cs * .45, 5, cs * .9); }
  },
  captions(t) {
    const g = groupAt(groupsOf(4), t); if (!g) return;
    const size = 46, y = 1185, sp = measure(' ', size, 'Mono');
    const ws = g.words.map(q => measure(q.w.toUpperCase(), size, 'Mono'));
    const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 860 / tw);
    const k = pop(t, g.s - .05, .22);
    scaled(W / 2, y, (.9 + .1 * k) * fit, () => {
      const x0 = W / 2 - tw / 2 - 90, w = tw + 130;
      rr(x0, y - 46, w, 92, 12); X.fillStyle = '#1f222c'; X.fill(); X.lineWidth = 2; X.strokeStyle = '#3b4154'; X.stroke();
      rr(x0 + 16, y - 22, 44, 44, 8); X.fillStyle = C.purple; X.fill();
      text('ƒ', x0 + 38, y + 2, { size: 32, font: 'Mono', color: '#13151b' });
      let x = W / 2 - tw / 2 + 30;
      g.words.forEach((q, i) => {
        const on = t >= q.s - .03, key = isKey(q.w);
        if (on && key) { rr(x - 6, y - 30, ws[i] + 12, 60, 6); X.fillStyle = 'rgba(224,175,104,.16)'; X.fill(); }
        text(q.w.toUpperCase(), x, y + 2, { size, font: 'Mono', align: 'left', color: key ? C.yellow : C.ink, alpha: on ? 1 : .3 });
        x += ws[i] + sp;
      });
    });
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    const lit = S.filter(s => t >= s.t).length;
    alpha(vis, () => {
      const x = 90, y = 1265, w = 900, h = 90 + S.length * 72;
      rr(x, y, w, h, 14); X.fillStyle = '#171a21'; X.fill(); X.lineWidth = 2; X.strokeStyle = C.grey; X.stroke();
      text('PROOF OBLIGATIONS', x + 30, y + 42, { size: 24, font: 'Mono', color: C.dim, align: 'left', spacing: 2 });
      text(done ? 'ALL CHECKED ✓' : `${lit}/${S.length}`, x + w - 30, y + 42, { size: 24, font: 'Mono', color: done ? C.green : C.dim, align: 'right' });
      S.forEach((s, i) => {
        const yy = y + 100 + i * 72, on = t >= s.t, act = i === active && !done;
        const k = pop(t, s.t, .4);
        if (act) { X.fillStyle = 'rgba(122,162,247,.10)'; X.fillRect(x + 4, yy - 32, w - 8, 64); X.fillStyle = s.color; X.fillRect(x + 4, yy - 32, 5, 64); }
        if (on && !act) scaled(x + 50, yy, k, () => check(x + 50, yy, .7, C.green));
        else if (act) { X.save(); X.translate(x + 50, yy); X.rotate(t * 6); X.strokeStyle = s.color; X.lineWidth = 5; X.beginPath(); X.arc(0, 0, 14, 0, 4.5); X.stroke(); X.restore(); }
        else { X.beginPath(); X.arc(x + 50, yy, 13, 0, 7); X.strokeStyle = C.grey; X.lineWidth = 3; X.stroke(); }
        text(s.label, x + 95, yy + 2, { size: 34, color: on ? C.ink : C.dim, align: 'left' });
        text(s.note, x + w - 30, yy + 2, { size: 22, font: 'Mono', color: on ? s.color : '#454b5e', align: 'right' });
      });
    });
  },
  enter(t, sc, draw) {
    const k = eOut(p(t, sc.t0, .3));
    X.save(); X.globalAlpha = clamp(k * 1.5); X.translate((1 - k) * 60, 0); draw(); X.restore();
    if (k < 1) { X.fillStyle = C.blue; X.globalAlpha = 1 - k; X.fillRect(70, 450, (W - 116) * k, 4); X.globalAlpha = 1; }
  },
  overlay(t) {
    X.fillStyle = '#1b2a4a'; X.fillRect(0, H - 62, W, 62);
    const busy = Math.floor(t * 2) % 2;
    text(`${busy ? '◐' : '◓'} AnTT: checking proofs`, 30, H - 30, { size: 22, font: 'Mono', color: '#c0caf5', align: 'left' });
    text('Rattle  ·  UTF-8  ·  @im.devtraps', W - 30, H - 30, { size: 22, font: 'Mono', color: '#c0caf5', align: 'right' });
  },
};

// ---- EDITOR: the AI's code passes one test, a red squiggle asks if it's correct, "Checked by: 0 people", then `rattle build` starts proving
THEMES.editor.intro = function (t, I, ph) {
  const proving = t >= ph.find;
  alpha(eOut(p(t, ph.ask, .25)), () => {
    edPanel(90, 470, 900, 400, 'ai_output.rs', C.grey);
    const lines = [
      [['fn ', C.purple], ['sort', C.blue], ['(v: &mut Vec<i32>) {', C.ink]],
      [['  for ', C.purple], ['i ', C.ink], ['in ', C.purple], ['0..v.len() {', C.ink]],
      [['    // ... 97 more lines', C.dim]],
      [['  }', C.ink]],
      [['}', C.ink]],
    ];
    lines.forEach((l, i) => edCode(l, 130, 560 + i * 52, 30));
    text('✓ 1 test passed', 130, 830, { size: 28, font: 'Mono', color: C.green, align: 'left' });
    // squiggle + hover question
    const qa = fade(t, ph.ask + .2, .25);
    alpha(qa, () => {
      edSquiggle(130, 610, 585, C.red, t);
      rr(470, 600, 500, 170, 12); X.fillStyle = '#262a36'; X.fill(); X.lineWidth = 2; X.strokeStyle = C.red; X.stroke();
      I.question.forEach(([s, col, size], i) => text(typed(s, t, ph.ask + .35 + i * .35, 30), 500, 650 + i * 70, { size: size || 52, color: col || C.ink, align: 'left' }));
    });
  });
  if (t >= ph.nobody) {
    const k = pop(t, ph.nobody, .35);
    scaled(540, 950, k, () => {
      rr(220, 905, 640, 90, 45); X.fillStyle = '#20232d'; X.fill(); X.lineWidth = 3; X.strokeStyle = C.red; X.stroke();
      text('Checked by: 0 people', 540, 952, { size: 40, font: 'InterX', color: C.red });
    });
    stamp(I.stamp, 540, 1060, proving ? 0 : p(t, ph.nobody + .35, .3), C.red, { size: 48, rot: -4 });
  }
  if (proving) {
    const f = clamp((t - ph.find) / Math.max(.5, ph.end - ph.find));
    alpha(fade(t, ph.find, .2), () => {
      rr(90, 1015, 900, 110, 12); X.fillStyle = '#0d0f14'; X.fill(); X.lineWidth = 2; X.strokeStyle = C.green; X.stroke();
      text('$ rattle build', 120, 1048, { size: 26, font: 'Mono', color: C.green, align: 'left' });
      X.fillStyle = '#20232d'; X.fillRect(120, 1078, 700, 22); X.fillStyle = C.green; X.fillRect(120, 1078, 700 * f, 22);
      text(`proving… ${Math.round(f * 100)}%`, 960, 1090, { size: 24, font: 'Mono', color: C.green, align: 'right' });
    });
  }
};
THEMES.editor.introFx = function (ph, I) {
  fx(ph.ask, { sfx: 'ding', gain: .5 });
  I.question.forEach(([s], i) => { for (let k = 0; k < s.length / 30; k += .1) fx(ph.ask + .35 + i * .35 + k, { sfx: 'type', gain: .3 }); });
  fx(ph.nobody, { sfx: 'buzz', gain: .6 }); fx(ph.nobody + .35, { sfx: 'boom', shake: 8, gain: .7 });
  if (ph.find < ph.end) fx(ph.find, { sfx: 'riser', gain: .6 });
};

// ---------------------------------------------------------------- CHALK (EP8: blackboard, hand-drawn chalk)
// Everything is drawn stroke by stroke with a chalk-grain pattern; a chalk stick follows the line being drawn.
function mkCanvas(w, h) { if (typeof makeCanvas !== 'undefined') return makeCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const _chalkPat = {};
function chalkPat(col) {
  if (TH.flat) return col;
  if (_chalkPat[col]) return _chalkPat[col];
  const S = 256, c = mkCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = col; g.fillRect(0, 0, S, S);
  const id = g.getImageData(0, 0, S, S), d = id.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, n = rnd(x * 3.1 + y * 17.7), st = rnd(Math.floor(y / 3) * 7.3 + Math.floor(x / 19) * 1.9);
    let a = .72 + .28 * n; if (n < .17) a = .12 + n; if (st < .1) a *= .5;
    d[i + 3] = 255 * a;
  }
  g.putImageData(id, 0, 0);
  return (_chalkPat[col] = X.createPattern(c, 'repeat'));
}
let TIP = null;
function _setTip(x, y) {
  if (!X.getTransform) return;
  const m = X.getTransform(); TIP = { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
}
const D = (t, t0, dur) => eInOut(p(t, t0, dur));
// hand-drawn helpers: jittered point lists
function hl(x1, y1, x2, y2, seed = 1, amp = 2.2) {
  const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 40)), out = [];
  for (let i = 0; i <= n; i++) { const f = i / n, j = (i && i < n) ? (rnd(seed * 13 + i) - .5) * amp * 2 : 0; out.push([lerp(x1, x2, f) + j * .5, lerp(y1, y2, f) + j]); }
  return out;
}
function poly(pts, seed = 1, closed = false) { // join corner points with jittered lines
  const all = []; const P = closed ? [...pts, pts[0]] : pts;
  for (let i = 1; i < P.length; i++) { const s = hl(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], seed + i); all.push(...(i > 1 ? s.slice(1) : s)); }
  return all;
}
function circ(cx, cy, r, seed = 1, turn = 1.07, ry) {
  const out = [], a0 = -2.1 + rnd(seed) * .6, n = Math.max(24, Math.ceil(r / 3)); ry = ry || r;
  for (let i = 0; i <= n * turn; i++) { const a = a0 + i / n * Math.PI * 2, k = 1 + (rnd(seed * 7 + i * .37) - .5) * .045 + i / n * .03; out.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * ry * k]); }
  return out;
}
function rectP(x, y, w, h, seed = 1) { return poly([[x - 4, y + 3], [x + w + 3, y - 2], [x + w - 2, y + h + 3], [x + 2, y + h - 1], [x - 2, y + 10]], seed); }
function heartP(cx, cy, s) {
  const out = [];
  for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; out.push([cx + s * 16 * Math.pow(Math.sin(a), 3), cy - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); }
  return out;
}
function chalkStroke(pts, prog, col, w = 7) {
  if (prog <= 0 || pts.length < 2) return;
  prog = clamp(prog);
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const target = L[L.length - 1] * prog;
  X.save(); X.lineCap = 'round'; X.lineJoin = 'round'; X.strokeStyle = chalkPat(col); X.lineWidth = w;
  X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); let tip = pts[0];
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= target) { X.lineTo(pts[i][0], pts[i][1]); tip = pts[i]; }
    else { const f = (target - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); tip = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; X.lineTo(tip[0], tip[1]); break; }
  }
  X.stroke();
  if (!TH.flat) { X.globalAlpha *= .4; X.lineWidth = w * .5; X.translate(2, -1.5); X.stroke(); }
  X.restore();
  if (prog < 1) _setTip(tip[0], tip[1]);
}
// a whole drawing: list of point-lists drawn one after another over [t0, t0+dur]
function chalkDraw(paths, t, t0, dur, col, w = 7) {
  const k = D(t, t0, dur), n = paths.length;
  paths.forEach((pts, i) => chalkStroke(pts, clamp(k * n - i), Array.isArray(col) ? col[i % col.length] : col, w));
}
function chalkText(s, x, y, o = {}) {
  const size = o.size || 60, font = o.font === 'Hand' ? (TH.small || 'Hand') : (o.font || DISPLAY), col = o.color || C.ink, align = o.align || 'center';
  const w = measure(s, size, font);
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  const k = o.t0 === undefined ? 1 : D(o.t, o.t0, o.dur || Math.max(.25, s.length / 26));
  if (k <= 0) return w;
  X.save();
  if (o.rot) { X.translate(x, y); X.rotate(o.rot); X.translate(-x, -y); }
  X.globalAlpha *= (o.alpha ?? 1);
  if (k < 1) { X.beginPath(); X.rect(x0 - 10, y - size * 1.2, (w + 20) * k, size * 2.4); X.clip(); }
  X.font = `${size}px ${font}`; X.textAlign = 'left'; X.textBaseline = 'middle';
  X.fillStyle = chalkPat(col); X.fillText(s, x0, y);
  X.restore();
  if (k < 1) _setTip(x0 + w * k, y + size * .2);
  return w;
}
function chalkArrow(x1, y1, x2, y2, prog, col, o = {}) {
  if (prog <= 0) return;
  const bend = o.bend ?? .18, mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const pts = []; for (let i = 0; i <= 24; i++) { const f = i / 24; pts.push([(1 - f) * (1 - f) * x1 + 2 * f * (1 - f) * mx + f * f * x2, (1 - f) * (1 - f) * y1 + 2 * f * (1 - f) * my + f * f * y2]); }
  const w = o.w || 7, k = clamp(prog / .8);
  chalkStroke(pts, k, col, w);
  if (prog > .8) {
    const a = Math.atan2(y2 - pts[22][1], x2 - pts[22][0]), hk = clamp((prog - .8) / .2), hs = o.head || 30;
    chalkStroke([[x2 - hs * Math.cos(a - .5), y2 - hs * Math.sin(a - .5)], [x2, y2], [x2 - hs * Math.cos(a + .5), y2 - hs * Math.sin(a + .5)]], hk, col, w);
  }
}
function chalkStickman(x, y, s, col, t, t0, dur = .7, seed = 1) {
  const P = [circ(x, y - 78 * s, 24 * s, seed), hl(x, y - 54 * s, x, y + 12 * s, seed), hl(x, y - 34 * s, x - 34 * s, y - 2 * s, seed + 2), hl(x, y - 34 * s, x + 34 * s, y - 8 * s, seed + 3),
    hl(x, y + 12 * s, x - 24 * s, y + 62 * s, seed + 4), hl(x, y + 12 * s, x + 24 * s, y + 62 * s, seed + 5)];
  chalkDraw(P, t, t0, dur, col, 7 * Math.max(.7, s));
}
function noteP(x, y, s) { return [circ(x, y, 12 * s, 3, 1.1, 9 * s), hl(x + 11 * s, y, x + 11 * s, y - 52 * s, 4), hl(x + 11 * s, y - 52 * s, x + 30 * s, y - 38 * s, 5)]; }
function chalkCheck(x, y, s, col, prog) { chalkStroke([[x - 22 * s, y], [x - 6 * s, y + 18 * s], [x + 26 * s, y - 22 * s]], prog, col, 9 * s); }
function chalkX(x, y, s, col, prog) { chalkStroke(hl(x - 30 * s, y - 30 * s, x + 30 * s, y + 30 * s, 9), clamp(prog * 2), col, 10 * s); chalkStroke(hl(x + 30 * s, y - 30 * s, x - 30 * s, y + 30 * s, 8), clamp(prog * 2 - 1), col, 10 * s); }
function chalkCount(target, x, y, o, t, t0, dur = 1.1) {
  const k = eOut(p(t, t0, dur)); if (t < t0) return;
  const v = Math.round(target * k);
  const s = o.fmt ? o.fmt(v, k) : v.toLocaleString('en-US');
  const fin = o.fmt ? o.fmt(target, 1) : target.toLocaleString('en-US'), fw = measure(fin, o.size || 110, o.font || DISPLAY), fit = Math.min(1, 900 / fw);
  if (fit < 1) { X.save(); X.translate(x, y); X.scale(fit, fit); X.translate(-x, -y); }
  scaled(x, y, 1 + .12 * (1 - k) + (k >= 1 ? .05 * Math.max(0, 1 - (t - t0 - dur) * 4) : 0), () => chalkText(s, x, y, { size: o.size || 110, color: o.color || C.yellow, font: o.font }));
  if (fit < 1) X.restore();
}
function chalkStamp(s, x, y, a, col, o = {}) {
  if (a <= 0) return;
  if (TH.sticky) return TH.sticky(s, x, y, a, col, o);
  const k = clamp(a), sc = lerp(1.9, 1, eOut(k)), size = o.size || 70;
  X.save(); X.globalAlpha *= clamp(k * 3); X.translate(x, y); X.rotate((o.rot ?? -6) * Math.PI / 180); X.scale(sc, sc);
  const w = measure(s, size, DISPLAY) + 60, h = size * 1.4;
  chalkStroke(rectP(-w / 2, -h / 2, w, h, 5), 1, col, 8);
  chalkText(s, 0, 4, { size, color: col });
  X.restore();
}
function chalkBox(x, y, w, h, col, t, t0, dur = .5, seed = 2) {
  if (TH.flat && D(t, t0, dur) > 0) { X.save(); X.globalAlpha *= clamp(D(t, t0, dur) * 3); X.fillStyle = '#ffffff'; X.fillRect(x, y, w, h); X.restore(); }
  chalkStroke(rectP(x, y, w, h, seed), D(t, t0, dur), col, 6); }
function scribbleUnder(x0, x1, y, col, prog, seed = 1) {
  const pts = []; for (let i = 0; i <= 20; i++) pts.push([lerp(x0, x1, i / 20), y + Math.sin(i * 1.3 + seed) * 4 + (rnd(seed + i) - .5) * 3]);
  chalkStroke(pts, prog, col, 6);
}

let _board = null;
function chalkBoard() {
  if (_board) return _board;
  const c = mkCanvas(W, H), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#22402f'); gr.addColorStop(.5, '#1d3a2b'); gr.addColorStop(1, '#183224');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) {
    const x = rnd(i * 3.3) * W, y = rnd(i * 7.1) * H, r = 120 + rnd(i * 1.7) * 340;
    const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,255,255,.045)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = 'rgba(255,255,255,.03)'; g.lineWidth = 70 + rnd(i) * 60; g.beginPath(); const y = rnd(i * 5.5 + 2) * H;
    g.moveTo(-60, y); g.bezierCurveTo(W * .3, y - 90, W * .6, y + 100, W + 60, y - 30); g.stroke();
  }
  g.font = '64px Chalk'; g.textAlign = 'center';
  ['E = mc²', 'x + y = ?', 'f(x)', 'Σ n²', 'a² + b²', 'O(n log n)', '2x - 7', 'π r²'].forEach((s, i) => {
    g.save(); g.translate(120 + rnd(i * 9.1) * 840, 200 + rnd(i * 4.4) * 1500); g.rotate((rnd(i) - .5) * .4); g.fillStyle = 'rgba(255,255,255,.035)'; g.fillText(s, 0, 0); g.restore();
  });
  const id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id, 0, 0);
  const vg = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // wooden frame + chalk tray
  const wood = (x, y, w, h) => {
    const wg = g.createLinearGradient(x, y, x, y + h); wg.addColorStop(0, '#8a5a32'); wg.addColorStop(.5, '#6e4323'); wg.addColorStop(1, '#4f2f17');
    g.fillStyle = wg; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(40,20,8,.35)'; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) { g.beginPath(); const yy = y + (k + .5) * h / 6; g.moveTo(x, yy); for (let xx = x; xx < x + w; xx += 40) g.lineTo(xx, yy + Math.sin(xx / 90 + k) * 2); g.stroke(); }
  };
  wood(0, 0, W, 22); wood(0, 0, 22, H); wood(W - 22, 0, 22, H); wood(0, H - 72, W, 72);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(22, H - 80, W - 44, 8);
  // chalk pieces + eraser on the tray
  [[150, '#f3f1e8'], [230, '#f6e27a'], [290, '#f49ac1'], [350, '#8fd3f4']].forEach(([x, col], i) => { g.save(); g.translate(x, H - 52); g.rotate((rnd(i + 2) - .5) * .3); g.fillStyle = col; g.beginPath(); g.roundRect(-30, -9, 60 - i * 6, 18, 8); g.fill(); g.restore(); });
  g.fillStyle = '#3b3f4a'; g.beginPath(); g.roundRect(760, H - 70, 190, 34, 6); g.fill(); g.fillStyle = '#c9b48a'; g.beginPath(); g.roundRect(760, H - 44, 190, 16, 4); g.fill();
  return (_board = c);
}
function chalkStick(x, y) {
  X.save(); X.translate(x, y); X.rotate(-.65);
  X.fillStyle = 'rgba(0,0,0,.25)'; X.beginPath(); X.roundRect(6, 6, 22, 120, 9); X.fill();
  X.fillStyle = '#f5f3ea'; X.beginPath(); X.roundRect(-11, 0, 22, 120, 9); X.fill();
  X.fillStyle = 'rgba(0,0,0,.08)'; X.fillRect(4, 8, 5, 108);
  X.restore();
}

THEMES.chalk = {
  font: 'Chalk', fontScale: 1, glowScale: 0,
  palette: {
    bg: '#1d3a2b', grid: '#1d3a2b', panel: 'rgba(0,0,0,0)', ink: '#f3f1e8', dim: '#93ab9c', grey: '#56735f',
    yellow: '#f6e27a', pink: '#f49ac1', blue: '#8fd3f4', cyan: '#8fe7e0', green: '#a8e6a1', orange: '#f8b26a', red: '#ff8a80', purple: '#cdb0f7',
  },
  scrim: 'rgba(29,58,43,.92)',
  everyDay: 'A SONG YOU\'VE NEVER HEARD...',
  bg(t) { TIP = null; X.drawImage(chalkBoard(), 0, 0); },
  header(t) {
    chalkText(`DEVTRAPS #${EP.num}`, 70, 84, { size: 40, color: C.yellow, align: 'left' });
    chalkText('@im.devtraps', W - 70, 84, { size: 34, color: C.dim, align: 'right', font: 'Hand' });
    scribbleUnder(70, 70 + measure(`DEVTRAPS #${EP.num}`, 40, 'Chalk'), 118, C.yellow, 1, 3);
  },
  title(lines, t, tc) {
    if (!lines) return;
    const n = lines.length, lh = 92, y0 = n >= 2 ? 245 : 290;
    let dly = 0;
    lines.forEach((l, i) => {
      let size = 80;
      const tw = l.segs.reduce((a, [s]) => a + measure(s, size, DISPLAY), 0);
      if (tw > 960) size *= 960 / tw;
      const total = l.segs.reduce((a, [s]) => a + measure(s, size, DISPLAY), 0);
      let x = W / 2 - total / 2; const y = y0 + i * lh;
      l.segs.forEach(([s, col]) => {
        const ww = measure(s, size, DISPLAY), d = Math.max(.12, s.length / 34);
        const st = (t < .05 || tc < .05) ? -9 : tc; // the opening cover is already on the board
        chalkText(s, x, y, { size, color: col || C.ink, align: 'left', t, t0: st + dly, dur: d });
        if (col && col !== C.ink) scribbleUnder(x, x + ww, y + size * .55, col, D(t, st + dly + d, .3), i + 2);
        dly += d; x += ww;
      });
    });
  },
  captions(t) {
    const g = groupAt(groupsOf(3), t); if (!g) return;
    const size = 66, y = 1180, sp = measure(' ', size, 'Chalk');
    const ws = g.words.map(q => measure(q.w.toUpperCase().replace(/[,]$/, ''), size, 'Chalk'));
    const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 940 / tw);
    const k = pop(t, g.s - .05, .25);
    scaled(W / 2, y, (.85 + .15 * k) * fit, () => {
      let x = W / 2 - tw / 2;
      g.words.forEach((q, i) => {
        const on = t >= q.s - .03, key = isKey(q.w);
        chalkText(q.w.toUpperCase().replace(/[,]$/, ''), x, y, { size, align: 'left', color: key ? C.yellow : C.ink, alpha: on ? 1 : .3 });
        if (on && key) scribbleUnder(x, x + ws[i], y + 40, C.yellow, D(t, q.s, .25), i + 7);
        x += ws[i] + sp;
      });
    });
  },
  steps(t) {
    const vis = eOut(p(t, INTRO_END - .2, .5)); if (vis <= 0) return;
    const { S, active, done } = stepState(t);
    alpha(vis, () => {
      const x = 95, y = 1268, rowH = 70;
      chalkText('THE RECIPE', x, y + 10, { size: 40, color: C.pink, align: 'left' });
      scribbleUnder(x, x + measure('THE RECIPE', 40, 'Chalk'), y + 38, C.pink, 1, 11);
      chalkText(done ? 'ALL DONE!' : `${S.filter(s => t >= s.t).length}/${S.length}`, W - 95, y + 10, { size: 36, color: done ? C.green : C.dim, align: 'right', font: 'Hand' });
      S.forEach((s, i) => {
        const yy = y + 88 + i * rowH, on = t >= s.t, act = i === active && !done;
        chalkStroke(rectP(x, yy - 22, 44, 44, i + 20), 1, on ? C.ink : C.grey, 4);
        if (on) chalkCheck(x + 22, yy, .8, C.green, D(t, s.t, .3));
        const lbl = `${s.label}`;
        chalkText(lbl, x + 70, yy + 2, { size: 44, align: 'left', color: on ? (act ? s.color : C.ink) : C.grey });
        chalkText(s.note, W - 95, yy + 4, { size: 32, align: 'right', font: 'Hand', color: on ? s.color : C.grey });
        if (act) { const wl = measure(lbl, 44, 'Chalk'); chalkStroke(circ(x + 70 + wl / 2, yy + 2, wl / 2 + 30, i + 30, 1.05, 34), D(t, s.t, .45), s.color, 5); }
      });
    });
  },
  enter(t, sc, draw) {
    const i = SC.indexOf(sc), prev = SC[i - 1], wd = .42, k = p(t, sc.t0, wd);
    let punch = 0; (EP.punches || []).forEach(pt => { const d = t - pt; if (d >= 0 && d < .4) punch = Math.max(punch, 1 - d / .4); });
    scaled(540, 780, 1 + .07 * eOut(punch), () => {
      if (k < 1 && prev) {
        const ex = -140 + k * (W + 280);
        X.save(); X.beginPath(); X.rect(ex + 90, 420, W, 720); X.clip(); prev.draw(t, prev); X.restore();
        X.save(); X.beginPath(); X.rect(0, 420, Math.max(0, ex - 60), 720); X.clip(); draw(); X.restore();
        // dust smear behind the eraser
        const sg = X.createLinearGradient(ex - 200, 0, ex + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(255,255,255,.10)');
        X.fillStyle = sg; X.fillRect(ex - 200, 430, 260, 700);
        X.save(); X.translate(ex, 780); X.rotate(.08);
        X.fillStyle = 'rgba(0,0,0,.3)'; X.beginPath(); X.roundRect(-55, -150, 120, 310, 14); X.fill();
        X.fillStyle = '#3b3f4a'; X.beginPath(); X.roundRect(-60, -160, 110, 310, 14); X.fill();
        X.fillStyle = '#c9b48a'; X.beginPath(); X.roundRect(26, -160, 24, 310, 6); X.fill();
        X.restore();
      } else draw();
    });
  },
  overlay(t) {
    if (TIP) {
      for (let i = 0; i < 6; i++) { const a = rnd(Math.floor(t * 30) * 7 + i) * 6.28, r = 6 + rnd(i * 3 + Math.floor(t * 30)) * 22; X.fillStyle = 'rgba(245,243,234,.5)'; X.fillRect(TIP.x + Math.cos(a) * r, TIP.y + Math.sin(a) * r + 8, 3, 3); }
      chalkStick(TIP.x, TIP.y);
    }
  },
};
THEMES.chalk.intro = function (t, I, ph) {
  // small headphones stay up top while the hook plays out
  alpha(.85, () => scaled(540, 560, .42, () => EP.introArt(t)));
  if (t < ph.nobody) {
    const k = pop(t, ph.ask, .35);
    scaled(540, 870, k, () => {
      chalkStroke(heartP(540, 850, 7.2), D(t, ph.ask, .55), C.pink, 9);
      chalkText('YOU LOVED IT', 540, 1040, { size: 72, color: C.pink, t, t0: ph.ask + .3, dur: .4 });
    });
    return;
  }
  if (t < ph.find) {
    // a dice, crossed out
    const x = 540, y = 860;
    chalkStroke(rectP(x - 90, y - 90, 180, 180, 8), D(t, ph.nobody, .35), C.ink, 7);
    [[-45, -45], [45, 45], [0, 0], [45, -45], [-45, 45]].forEach(([dx, dy], i) => { if (t > ph.nobody + .2 + i * .05) chalkStroke(circ(x + dx, y + dy, 11, i + 4), 1, C.ink, 7); });
    chalkText('LUCK?', x - 230, y - 40, { size: 70, color: C.ink, t, t0: ph.nobody, dur: .3 });
    chalkX(x, y, 3.2, C.red, D(t, ph.nobody + .45, .35));
    if (t > ph.nobody + .8) chalkStamp('NOT LUCK', x, y + 170, p(t, ph.nobody + .8, .25), C.yellow, { size: 64 });
    return;
  }
  chalkText('THE TRICK', 540, 850, { size: 120, color: C.yellow, t, t0: ph.find, dur: .5 });
  scribbleUnder(300, 780, 930, C.yellow, D(t, ph.find + .5, .3), 4);
  chalkArrow(540, 965, 540, 1090, D(t, ph.find + .8, .35), C.ink, { bend: .3 });
};
THEMES.chalk.introFx = function (ph, I) {
  fx(.05, { sfx: 'scribble', gain: .7 }); fx(.5, { sfx: 'scribble', gain: .5 });
  fx(ph.ask, { sfx: 'scribble', gain: .7 }); fx(ph.ask + .1, { sfx: 'pop', gain: .6 });
  fx(ph.nobody, { sfx: 'chalk', gain: .7 }); fx(ph.nobody + .45, { sfx: 'scribble', gain: .6 }); fx(ph.nobody + .8, { sfx: 'boom', shake: 12, gain: .8 });
  fx(ph.find, { sfx: 'riser', gain: .7 }); fx(ph.find + .1, { sfx: 'scribble', gain: .6 });
};


// ---------------------------------------------------------------- SKETCH (EP8 board cut: clean digital whiteboard, tldraw-like)
// White canvas with a dot grid, crisp hand-drawn strokes, a cursor drawing each line, sticky notes, highlighter captions,
// camera pans across the canvas between scenes. Reuses the chalk drawing helpers in flat mode.
const SK = { dy: 150, s: 1.06 }; // the drawing area is scaled up and moved down, since this cut has no step list
function _skTint(hex, k) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r + (255 - r) * k)},${Math.round(g + (255 - g) * k)},${Math.round(b + (255 - b) * k)})`; }
function _skPill(x, y, w, h) {
  X.save(); X.shadowColor = 'rgba(0,0,0,.14)'; X.shadowBlur = 18; X.shadowOffsetY = 4;
  X.beginPath(); X.roundRect(x, y, w, h, h / 2.6); X.fillStyle = '#ffffff'; X.fill(); X.restore();
}
function _skIcon(kind, x, y, col) {
  X.save(); X.strokeStyle = col; X.fillStyle = col; X.lineWidth = 4; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath();
  if (kind === 'select') { X.moveTo(x - 9, y - 15); X.lineTo(x - 9, y + 13); X.lineTo(x - 2, y + 6); X.lineTo(x + 4, y + 17); X.lineTo(x + 9, y + 14); X.lineTo(x + 3, y + 4); X.lineTo(x + 12, y + 4); X.closePath(); X.stroke(); }
  if (kind === 'hand') { [-9, -3, 3, 9].forEach((dx, i) => { X.moveTo(x + dx, y + 6); X.lineTo(x + dx, y - 12 + Math.abs(i - 1.5) * 3); }); X.moveTo(x - 12, y + 2); X.quadraticCurveTo(x - 10, y + 18, x + 2, y + 18); X.quadraticCurveTo(x + 12, y + 18, x + 12, y + 4); X.stroke(); }
  if (kind === 'draw') { X.moveTo(x - 13, y + 13); X.lineTo(x + 9, y - 9); X.lineTo(x + 13, y - 5); X.lineTo(x - 9, y + 17); X.closePath(); X.moveTo(x - 13, y + 13); X.lineTo(x - 15, y + 19); X.lineTo(x - 9, y + 17); X.stroke(); }
  if (kind === 'eraser') { X.moveTo(x - 14, y + 6); X.lineTo(x + 2, y - 12); X.lineTo(x + 14, y); X.lineTo(x - 2, y + 16); X.closePath(); X.moveTo(x - 6, y - 2); X.lineTo(x + 6, y + 10); X.stroke(); }
  if (kind === 'arrow') { X.moveTo(x - 13, y + 13); X.lineTo(x + 13, y - 13); X.moveTo(x + 1, y - 13); X.lineTo(x + 13, y - 13); X.lineTo(x + 13, y - 1); X.stroke(); }
  if (kind === 'text') { X.moveTo(x - 12, y - 13); X.lineTo(x + 12, y - 13); X.moveTo(x, y - 13); X.lineTo(x, y + 15); X.stroke(); }
  if (kind === 'note') { X.moveTo(x - 14, y - 14); X.lineTo(x + 14, y - 14); X.lineTo(x + 14, y + 4); X.lineTo(x + 4, y + 14); X.lineTo(x - 14, y + 14); X.closePath(); X.moveTo(x + 14, y + 4); X.lineTo(x + 4, y + 4); X.lineTo(x + 4, y + 14); X.stroke(); }
  if (kind === 'rect') { X.roundRect(x - 14, y - 12, 28, 24, 4); X.stroke(); }
  X.restore();
}
function _skScene(fn) { X.save(); X.translate(540, 780 + SK.dy); X.scale(SK.s, SK.s); X.translate(-540, -780); fn(); X.restore(); }
THEMES.sketch = {
  font: 'Sketch', fontScale: 1, glowScale: 0, flat: true, small: 'Sketch',
  palette: {
    bg: '#f8f9fa', grid: '#d6d9de', panel: 'rgba(0,0,0,0)', ink: '#1d1d1d', dim: '#6e747c', grey: '#b4b9c0',
    yellow: '#e8920c', pink: '#e64980', blue: '#4465e9', cyan: '#0c8599', green: '#099268', orange: '#f76707', red: '#e03131', purple: '#ae3ec9',
  },
  scrim: 'rgba(248,249,250,.94)',
  everyDay: 'A song you\'ve never heard...',
  bg(t) {
    TIP = null;
    X.fillStyle = C.bg; X.fillRect(0, 0, W, H);
    let dx = 0;
    if (t >= INTRO_END && SC.length) { const sc = sceneAt(t), i = SC.indexOf(sc); if (i > 0) dx = -((eInOut(p(t, sc.t0, .45)) * W * 1.2 * SK.s) % 36); }
    X.fillStyle = C.grid;
    for (let y = 18; y < H; y += 36) for (let x = 18 + dx; x < W + 36; x += 36) X.fillRect(x - 2, y - 2, 4, 4);
  },
  header(t) {
    _skPill(28, 34, 360, 70);
    [0, 1, 2].forEach(i => { X.fillStyle = C.ink; X.fillRect(56, 56 + i * 11, 26, 4); });
    text(`DevTraps #${EP.num}`, 104, 70, { size: 30, font: 'Sketch', color: C.ink, align: 'left' });
    text('▾', 360, 72, { size: 24, font: 'InterB', color: C.dim });
    const hw = measure('@im.devtraps', 28, 'Sketch') + 50; _skPill(W - 28 - hw, 34, hw, 70);
    text('@im.devtraps', W - 28 - hw / 2, 70, { size: 28, font: 'Sketch', color: C.ink });
    const tools = ['select', 'hand', 'draw', 'eraser', 'arrow', 'text', 'note', 'rect'], tw = tools.length * 82 + 24, tx = W / 2 - tw / 2, ty = 1772;
    _skPill(tx, ty, tw, 100);
    tools.forEach((k, i) => {
      const cx = tx + 12 + 41 + i * 82, cy = ty + 50, act = k === 'draw';
      if (act) { X.beginPath(); X.roundRect(cx - 34, cy - 34, 68, 68, 16); X.fillStyle = C.blue; X.fill(); }
      _skIcon(k, cx, cy, act ? '#ffffff' : '#3b3f45');
    });
    // everything after this (intro, scenes) lives on the scaled canvas
    X.translate(540, 780 + SK.dy); X.scale(SK.s, SK.s); X.translate(-540, -780);
  },
  title(lines, t, tc) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); THEMES.chalk.title(lines, t, tc); X.restore(); },
  captions(t) {
    const g = groupAt(groupsOf(3), t); if (!g) return;
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
    const size = 76, y = 1470, sp = measure(' ', size, 'Sketch');
    const ws = g.words.map(q => measure(q.w.replace(/[,]$/, ''), size, 'Sketch'));
    const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 940 / tw);
    const k = pop(t, g.s - .05, .25);
    scaled(W / 2, y, (.88 + .12 * k) * fit, () => {
      let x = W / 2 - tw / 2;
      g.words.forEach((q, i) => {
        const on = t >= q.s - .03, key = isKey(q.w);
        if (on && key) { const hk = D(t, q.s - .03, .2); X.save(); X.globalAlpha = .55; X.strokeStyle = '#ffd43b'; X.lineCap = 'round'; X.lineWidth = 58; X.beginPath(); X.moveTo(x - 6, y + 6); X.lineTo(x - 6 + (ws[i] + 12) * hk, y + 4); X.stroke(); X.restore(); }
        text(q.w.replace(/[,]$/, ''), x, y, { size, font: 'Sketch', align: 'left', color: C.ink, alpha: on ? 1 : .25 });
        x += ws[i] + sp;
      });
    });
    X.restore();
  },
  steps() {},
  enter(t, sc, draw) {
    const i = SC.indexOf(sc), prev = SC[i - 1], k = eInOut(p(t, sc.t0, .45));
    let punch = 0; (EP.punches || []).forEach(pt => { const d = t - pt; if (d >= 0 && d < .4) punch = Math.max(punch, 1 - d / .4); });
    scaled(540, 780, 1 + .06 * eOut(punch), () => {
      if (k < 1 && prev) {
        X.save(); X.translate(-W * 1.2 * k, 0); prev.draw(t, prev); X.restore();
        X.save(); X.translate(W * 1.2 * (1 - k), 0); draw(); X.restore();
      } else draw();
    });
  },
  overlay(t) {
    if (!TIP) return;
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.translate(TIP.x, TIP.y); X.scale(1.25, 1.25);
    X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowBlur = 6; X.shadowOffsetY = 2;
    X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 30); X.lineTo(8, 23); X.lineTo(13.5, 35); X.lineTo(19, 32.5); X.lineTo(13.5, 21); X.lineTo(24, 21); X.closePath();
    X.fillStyle = '#1d1d1d'; X.fill(); X.shadowColor = 'transparent'; X.lineWidth = 2.5; X.strokeStyle = '#ffffff'; X.stroke();
    X.restore();
  },
  sticky(s, x, y, a, col, o = {}) {
    if (a <= 0) return;
    const k = clamp(a), sc = lerp(1.35, 1, eOut(k)), size = (o.size || 70) * .82;
    const w = measure(s, size, 'Sketch') + 80, h = size * 1.9;
    X.save(); X.globalAlpha *= clamp(k * 3); X.translate(x, y); X.rotate((o.rot ?? -3) * Math.PI / 360); X.scale(sc, sc);
    X.shadowColor = 'rgba(0,0,0,.18)'; X.shadowBlur = 16; X.shadowOffsetY = 8;
    X.fillStyle = _skTint(col, .72); X.fillRect(-w / 2, -h / 2, w, h); X.shadowColor = 'transparent';
    text(s, 0, 4, { size, font: 'Sketch', color: '#1d1d1d' });
    X.restore();
  },
};
THEMES.sketch.intro = THEMES.chalk.intro;
THEMES.sketch.introFx = THEMES.chalk.introFx;
