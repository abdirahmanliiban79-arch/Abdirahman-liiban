const W = 1080, H = 1920;
const cv = document.getElementById('c');
const X = cv.getContext('2d');

const C = {
  bg: '#0b0d12', ink: '#f4f1ea', dim: '#5b6170', grid: '#161a22',
  orange: '#ff9f1c', cyan: '#2ee6d6', yellow: '#ffd23f', purple: '#a98bff',
  red: '#ff4d6d', green: '#3ddc84', blue: '#4da3ff', grey: '#3a3f4b'
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const p = (t, t0, d) => clamp((t - t0) / d);
const eOut = k => 1 - Math.pow(1 - k, 3);
const eInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const eBack = k => { const c1 = 1.9, c3 = c1 + 1; return k <= 0 ? 0 : 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const pop = (t, t0, d = .38) => eBack(p(t, t0, d));
const fade = (t, t0, d = .25) => eOut(p(t, t0, d));
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
let GLOW_SCALE = 1;
function glow(color, blur) { X.shadowColor = color; X.shadowBlur = blur * GLOW_SCALE; }
function noGlow() { X.shadowBlur = 0; X.shadowColor = 'transparent'; }

let DISPLAY = 'Marker', DISPLAY_SCALE = 1;
const fontSize = (size, font) => (font === DISPLAY && DISPLAY_SCALE !== 1) ? size * DISPLAY_SCALE : size;
function text(s, x, y, o = {}) {
  X.save();
  const f = o.font || DISPLAY;
  X.font = `${fontSize(o.size || 40, f)}px ${f}`;
  if (o.spacing) X.letterSpacing = o.spacing + 'px';
  X.textAlign = o.align || 'center';
  X.textBaseline = o.base || 'middle';
  X.globalAlpha *= (o.alpha ?? 1);
  if (o.stroke) { X.lineJoin = 'round'; X.lineWidth = o.stroke; X.strokeStyle = o.strokeColor || '#000'; X.strokeText(s, x, y); }
  if (o.glow) glow(o.glowColor || o.color, o.glow);
  X.fillStyle = o.color || C.ink;
  X.fillText(s, x, y);
  X.restore();
}
function measure(s, size, font) { font = font || DISPLAY; X.save(); X.font = `${fontSize(size, font)}px ${font}`; const w = X.measureText(s).width; X.restore(); return w; }

// scale around a point
function scaled(x, y, s, fn) { if (s <= 0.001) return; X.save(); X.translate(x, y); X.scale(s, s); X.translate(-x, -y); fn(); X.restore(); }
function alpha(a, fn) { if (a <= 0.001) return; X.save(); X.globalAlpha *= a; fn(); X.restore(); }

// neon box centered
function box(cx, cy, w, h, color, o = {}) {
  X.save();
  rr(cx - w / 2, cy - h / 2, w, h, o.r ?? 18);
  X.fillStyle = o.fill || C.panel || 'rgba(10,12,18,0.92)'; X.fill();
  glow(color, o.glow ?? 18); X.lineWidth = o.lw || 4; X.strokeStyle = color; X.stroke();
  X.restore();
  if (o.label) text(o.label, cx, cy + (o.dy || 2), { size: o.size || 34, color: o.textColor || color, font: o.font || DISPLAY });
}

// dev tag chip
function devTag(s, x, y, a = 1, color = C.cyan) {
  alpha(a, () => {
    const size = 26; const w = measure(s, size, 'Mono') + 120;
    const sc = 0.85 + 0.15 * eBack(clamp(a));
    scaled(x, y, sc, () => {
      rr(x - w / 2, y - 26, w, 52, 10); X.fillStyle = 'rgba(8,10,14,0.95)'; X.fill();
      X.lineWidth = 2.5; X.strokeStyle = color; X.setLineDash([8, 6]); X.stroke(); X.setLineDash([]);
      rr(x - w / 2 + 8, y - 17, 74, 34, 7); X.fillStyle = color; X.fill();
      text('DEV', x - w / 2 + 45, y + 1, { size: 20, font: 'Mono', color: '#0b0d12' });
      text(s, x - w / 2 + 96, y + 1, { size, font: 'Mono', color, align: 'left' });
    });
  });
}

// arrow with travelling packet; prog 0..1
function arrow(x1, y1, x2, y2, prog, color, o = {}) {
  if (prog <= 0) return;
  const bx = o.breakAt ?? 2; // fraction where it breaks
  const pe = Math.min(prog, bx);
  const ex = lerp(x1, x2, pe), ey = lerp(y1, y2, pe);
  X.save(); glow(color, 14); X.strokeStyle = color; X.lineWidth = o.lw || 5; X.setLineDash(o.dash || [18, 12]);
  X.lineDashOffset = -(o.t || 0) * 60;
  X.beginPath(); X.moveTo(x1, y1); X.lineTo(ex, ey); X.stroke(); X.setLineDash([]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  if (prog >= 1 && bx > 1) { // head
    X.fillStyle = color; X.beginPath();
    X.moveTo(x2, y2); X.lineTo(x2 - 26 * Math.cos(ang - .45), y2 - 26 * Math.sin(ang - .45));
    X.lineTo(x2 - 26 * Math.cos(ang + .45), y2 - 26 * Math.sin(ang + .45)); X.closePath(); X.fill();
  } else if (prog < 1 && prog < bx) { // packet
    X.fillStyle = color; X.beginPath(); X.arc(ex, ey, 11, 0, 7); X.fill();
  }
  X.restore();
  if (o.label) {
    const mx = lerp(x1, x2, .5), my = lerp(y1, y2, .5) + (o.labelDy ?? -34);
    text(o.label, mx, my, { size: o.labelSize || 28, color, font: o.labelFont || 'Mono', alpha: clamp(prog * 3) * (o.labelAlpha ?? 1) });
  }
}

function stick(x, y, s, color, label, t) {
  X.save(); X.translate(x, y); X.scale(s, s);
  glow(color, 10); X.strokeStyle = color; X.lineWidth = 5; X.lineCap = 'round';
  const bob = Math.sin((t || 0) * 3) * 2;
  X.beginPath(); X.arc(0, -78 + bob, 22, 0, 7); X.stroke();
  X.beginPath(); X.moveTo(0, -56 + bob); X.lineTo(0, 10); X.moveTo(0, -36 + bob); X.lineTo(-30, -6); X.moveTo(0, -36 + bob); X.lineTo(30, -12);
  X.moveTo(0, 10); X.lineTo(-22, 58); X.moveTo(0, 10); X.lineTo(22, 58); X.stroke();
  X.restore();
  if (label) text(label, x, y + 96 * s, { size: 30, color });
}

function phone(x, y, s, color, screenFn) {
  const w = 150, h = 270;
  X.save(); X.translate(x, y); X.scale(s, s);
  rr(-w / 2, -h / 2, w, h, 24); X.fillStyle = '#0e1118'; X.fill();
  glow(color, 16); X.lineWidth = 5; X.strokeStyle = color; X.stroke(); noGlow();
  rr(-24, -h / 2 + 12, 48, 8, 4); X.fillStyle = color; X.globalAlpha = .6; X.fill(); X.globalAlpha = 1;
  if (screenFn) screenFn(w, h);
  X.restore();
}

function server(x, y, s, color, t, label, ledColor) {
  X.save(); X.translate(x, y); X.scale(s, s);
  for (let i = 0; i < 3; i++) {
    const yy = -95 + i * 66;
    rr(-90, yy, 180, 52, 10); X.fillStyle = '#0e1118'; X.fill();
    glow(color, 12); X.lineWidth = 4; X.strokeStyle = color; X.stroke(); noGlow();
    X.fillStyle = color; X.globalAlpha = .5; X.fillRect(-70, yy + 22, 70, 7); X.globalAlpha = 1;
    const on = Math.sin(t * 9 + i * 2.1) > -.2;
    X.fillStyle = on ? (ledColor || C.green) : '#1c2a22'; glow(ledColor || C.green, on ? 12 : 0);
    X.beginPath(); X.arc(62, yy + 26, 8, 0, 7); X.fill(); noGlow();
  }
  X.restore();
  if (label) text(label, x, y + 150 * s, { size: 28, color });
}

function wifi(x, y, s, color, broken) {
  X.save(); X.translate(x, y); X.scale(s, s); X.lineCap = 'round';
  X.strokeStyle = broken ? C.dim : color; X.lineWidth = 5;
  for (let i = 1; i <= 3; i++) { X.beginPath(); X.arc(0, 10, i * 14, -Math.PI * .78, -Math.PI * .22); X.stroke(); }
  X.fillStyle = broken ? C.dim : color; X.beginPath(); X.arc(0, 10, 4, 0, 7); X.fill();
  if (broken) { glow(C.red, 10); X.strokeStyle = C.red; X.lineWidth = 6; X.beginPath(); X.moveTo(-26, -34); X.lineTo(26, 18); X.stroke(); }
  X.restore();
}

function spinner(x, y, r, t, color) {
  X.save(); X.translate(x, y); X.rotate(t * 7);
  X.lineWidth = 7; X.lineCap = 'round'; glow(color, 10);
  X.strokeStyle = color; X.beginPath(); X.arc(0, 0, r, 0, Math.PI * 1.4); X.stroke(); X.restore();
}

function redQ(x, y, a, t, size = 120) {
  if (a <= 0) return;
  const s = eBack(clamp(a)); const j = (rnd(Math.floor(t * 20)) - .5) * 8 * (a < 1 ? 1 : .25);
  scaled(x, y, s, () => {
    text('?', x + j + 5, y, { size, color: C.cyan, alpha: .45 });
    text('?', x - j - 5, y, { size, color: C.red, glow: 30 });
  });
}

function stamp(s, x, y, a, color, o = {}) {
  if (a <= 0) return;
  const k = clamp(a);
  const sc = lerp(2.2, 1, eOut(k)), rot = (o.rot ?? -8) * Math.PI / 180;
  X.save(); X.globalAlpha *= clamp(k * 3); X.translate(x, y); X.rotate(rot); X.scale(sc, sc);
  const size = o.size || 74; const w = measure(s, size) + 60, h = size * 1.25;
  rr(-w / 2, -h / 2, w, h, 14); X.fillStyle = o.fill || 'rgba(11,13,18,.85)'; X.fill();
  glow(color, 22); X.lineWidth = 7; X.strokeStyle = color; X.stroke(); noGlow();
  text(s, 0, 4, { size, color });
  X.restore();
}

function lock(x, y, s, color, open = 0) {
  X.save(); X.translate(x, y); X.scale(s, s); glow(color, 16);
  X.strokeStyle = color; X.lineWidth = 7;
  X.beginPath(); X.arc(0, -18 - open * 14, 26, Math.PI, 0); X.lineTo(26, 6 - open * 14); X.moveTo(-26, -18 - open * 14); X.lineTo(-26, 6 - open * 14); X.stroke();
  rr(-40, -4, 80, 62, 10); X.fillStyle = color; X.fill();
  X.fillStyle = '#0b0d12'; X.beginPath(); X.arc(0, 22, 8, 0, 7); X.fill(); X.fillRect(-3, 22, 6, 18);
  X.restore();
}

function hourglass(x, y, s, color, t) {
  X.save(); X.translate(x, y); X.rotate(Math.floor(t * 1.2) % 2 ? Math.PI : 0); X.scale(s, s); glow(color, 10);
  X.strokeStyle = color; X.lineWidth = 5;
  X.beginPath(); X.moveTo(-22, -32); X.lineTo(22, -32); X.lineTo(-22, 32); X.lineTo(22, 32); X.closePath(); X.stroke();
  X.restore();
}

function check(x, y, s, color) {
  X.save(); X.translate(x, y); X.scale(s, s); glow(color, 14); X.strokeStyle = color; X.lineWidth = 9; X.lineCap = 'round'; X.lineJoin = 'round';
  X.beginPath(); X.moveTo(-22, 0); X.lineTo(-6, 16); X.lineTo(24, -18); X.stroke(); X.restore();
}
function cross(x, y, s, color) {
  X.save(); X.translate(x, y); X.scale(s, s); glow(color, 16); X.strokeStyle = color; X.lineWidth = 12; X.lineCap = 'round';
  X.beginPath(); X.moveTo(-30, -30); X.lineTo(30, 30); X.moveTo(30, -30); X.lineTo(-30, 30); X.stroke(); X.restore();
}

function badge(s, x, y, a, color, size = 30) {
  if (a <= 0) return;
  scaled(x, y, eBack(clamp(a)), () => {
    const w = measure(s, size, 'InterX') + 44;
    rr(x - w / 2, y - size * .9, w, size * 1.8, size * .9); X.fillStyle = color; glow(color, 18); X.fill(); noGlow();
    text(s, x, y + 2, { size, font: 'InterX', color: '#0b0d12' });
  });
}

// ---------- timeline for camera fx ----------
const SHAKES = [], FLASHES = [], SFX = [];
function fx(t, o) { if (o.shake) SHAKES.push([t, o.shake]); if (o.flash) FLASHES.push([t, o.flash]); if (o.sfx) SFX.push({ t, type: o.sfx, gain: o.gain ?? 1 }); }

