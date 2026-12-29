// Study Plant: one tap is one hour of study. The plant grows a stage per hour, and flowers at 8. The days left until the exam stand over it.
const EXAM = "2027-01-09", GOAL = 8;
const M = Modifier, P = ColorProvider, { Normal } = FontWeight, middle = Alignment.CenterVertically, gap = Arrangement.spacedBy;
const K = { ground: P("#FFF3DF", "#2E1F14"), ink: P("#3B2412", "#FFF3DF"), soft: P("#75583F", "#D3BFA8"), line: P("#B79B7E", "#8A715A"), accent: P("#1F6B40", "#8FD9A8"), onAccent: P("#FFFFFF", "#12351F"), track: P("#E9D3B2", "#59432F"), leaf: P("#2F8F55", "#5DBB80"), leaf2: P("#56B277", "#8FD9A8"), pot: P("#E8703A", "#E8703A"), rim: P("#C95723", "#F08A58"), soil: P("#5B3A22", "#6B4A30"), petal: P("#FF8FB1", "#FF9FBC"), heart: P("#FFC53D", "#FFD166") };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);                                        // calendar days: 0 is today, 1 is tomorrow, below 0 is past
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// SYSTEM, as it is
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (K, text, icon, m = M) => Row(m, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon ? Icon(icon, M.size(20), { tint: K.ink }) : null, say(text, 15, FontWeight.Normal, K.soft));
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > '\u2E7F' ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const hero = (K, value, room, m = M, most = 34) => say(value, heroSize(value, room, most), FontWeight.Bold, K.ink, m, { maxLines: 2 });
const pill = (text, onClick, fill, ink, m = M, high = 40, icon, enabled = true) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, FontWeight.SemiBold));

// The plant, in 100 x 128 units. h: hours. The pot stands at the foot; the stem gets longer and gains a pair of leaves with each hour.
const leafAt = (x, y, side, s) => "M" + x + " " + y + " C" + (x + side * s * 0.35) + " " + (y - s * 0.75) + " " + (x + side * s) + " " + (y - s * 0.85) + " " + (x + side * s * 1.25) + " " + (y - s * 0.55) + " C" + (x + side * s * 1.05) + " " + (y + s * 0.1) + " " + (x + side * s * 0.45) + " " + (y + s * 0.2) + " " + x + " " + y + " Z";
const plant = (h, m = M) => Canvas(m.semantics({ contentDescription: h >= GOAL ? "Plant in bloom" : h ? "Plant, " + h + " of " + GOAL + " stages grown" : "A seed in a pot" }), { viewport: [100, 128] }, d => {
  const n = Math.min(h, GOAL), top = 92, tall = [0, 12, 22, 32, 42, 51, 59, 66, 66][n], tip = top - tall;
  const stem = () => d.drawPath({ path: Path("M50 " + (top + 2) + " Q" + (50 + (n % 2 ? 2 : -2)) + " " + (top - tall / 2) + " 50 " + tip), color: K.accent, style: Stroke({ width: 5, cap: StrokeCap.Round }) });
  if (n < GOAL) { let ghost = ""; for (let i = 0; i < 5; i++) { const z = 22 * (1 - 0.08 * i), y = 84 - 14.5 * i; ghost += leafAt(50, y, -1, z) + " " + leafAt(50, y - 2, 1, z) + " "; } d.drawPath({ path: Path(ghost + "M47.5 94 L47.5 26 L52.5 26 L52.5 94 Z"), color: K.track, alpha: 0.6 }); d.drawCircle({ color: K.track, radius: 14, center: Offset(50, 20), alpha: 0.6 }); }
  if (n) stem();
  const pairs = [0, 1, 1, 2, 3, 4, 4, 5, 5][n], size = [0, 11, 16, 17, 18, 19, 21, 22, 22][n];
  for (let i = 0; i < pairs; i++) {
    const y = pairs === 1 ? tip + 1 : top - 8 - (tall - 8) * i / (pairs - 1), s = size * (1 - 0.32 * i / Math.max(1, pairs - 1));
    d.drawPath({ path: Path(leafAt(50, y, -1, s)), color: i % 2 ? K.leaf2 : K.leaf });
    d.drawPath({ path: Path(leafAt(50, y - 2, 1, s)), color: i % 2 ? K.leaf : K.leaf2 });
  }
  if (n === 7) d.drawOval({ color: K.petal, topLeft: Offset(44, tip - 11), size: Size(12, 15) });
  if (n >= GOAL) { for (let i = 0; i < 6; i++) d.drawCircle({ color: K.petal, radius: 7.5, center: Offset(50 + 10 * Math.cos(i * Math.PI / 3), tip - 4 + 10 * Math.sin(i * Math.PI / 3)) }); d.drawCircle({ color: K.heart, radius: 6.5, center: Offset(50, tip - 4) }); }
  d.drawOval({ color: K.soil, topLeft: Offset(29, 86), size: Size(42, 12) });
  if (!n) d.drawOval({ color: K.leaf2, topLeft: Offset(44, 82), size: Size(12, 8) });
  d.drawPath({ path: Path("M30 98 L70 98 L65 124 Q64.5 127 61.5 127 L38.5 127 Q35.5 127 35 124 Z"), color: K.pot });
  d.drawRoundRect({ color: K.rim, topLeft: Offset(26, 91), size: Size(48, 11), cornerRadius: CornerRadius(4) });
});

widget = {
  initialState: { hours: 0 }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx) { ctx.state.hours += 1; },
    undo(ctx) { ctx.state.hours = Math.max(0, ctx.state.hours - 1); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), f = ctx.size, h = ctx.state.hours, left = daysUntil(EXAM, ctx.now, ctx.timeZone);
    const days = left > 1 ? left + " days" : left === 1 ? "1 day" : left === 0 ? "Today" : "Done", why = left > 0 ? "to my exam" : left === 0 ? "is my exam" : "exam is over";
    const hours = h + (h === 1 ? " hour" : " hours") + (W >= 170 ? " studied" : "");
    const head = (room, m = M) => Column(m, { verticalArrangement: gap(4) }, hero(K, days, room), say(W < 150 && left > 0 ? "to exam" : why, 15, Normal, K.soft), say(hours, 15, FontWeight.SemiBold, K.accent));
    const undo = s => OutlinedButton(M.size(s), { onClick: action("undo"), enabled: h > 0, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues(0) }, Icon("arrowBendUpLeft", M.size(20), { bold: true, contentDescription: "Undo" }));
    const keys = (s, m = M) => Row(m, { horizontalArrangement: gap(8), verticalAlignment: middle }, pill("+1 hour", action("add"), K.accent, K.onAccent, M.weight(1), s), undo(W < 300 ? 32 : s));
    const root = (...c) => Surface({ color: K.ground, contentColor: K.ink }, Column(c));
    const pad = M.fillMaxWidth().padding({ horizontal: 16, bottom: 16 });
    // the way to the flower: 8 hours on 1 track
    const way = (words, m = M) => Column(m.fillMaxWidth(), { verticalArrangement: gap(8) }, words ? say(h >= GOAL ? "In bloom" : GOAL - h + (GOAL - h === 1 ? " hour" : " hours") + " to the flower", 15, Normal, K.soft) : null,
      Box(M.fillMaxWidth().height(12).clip(CircleShape).background(K.track), Box(M.fillMaxWidth(Math.max(0.07, Math.min(1, h / GOAL))).height(12).background(K.accent, CircleShape))));
    if (f === "small") return root(Row(M.weight(1).padding({ start: E, end: 12, top: 12 }), Column(M.weight(1), { verticalArrangement: gap(4) }, say(left > 0 ? left : 0, 34, FontWeight.Bold, K.ink), say(left === 1 ? "day" : "days", 15, Normal, K.soft), H > 190 ? say(h + (W >= 170 ? (h === 1 ? " hour" : " hours") : " h"), 15, FontWeight.SemiBold, K.accent) : null), plant(h, M.weight(1).fillMaxHeight().padding({ bottom: 8 }))),
      Row(M.fillMaxWidth().padding({ horizontal: W < 150 ? 12 : 16, bottom: 16 }), { horizontalArrangement: gap(6), verticalAlignment: middle }, Button(M.weight(1).height(40), { onClick: action("add"), shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: K.accent, contentColor: K.onAccent }), contentPadding: PaddingValues(0) }, say(W < 170 ? "+1 h" : "+1 hour", 15, FontWeight.SemiBold)), undo(W < 170 ? 32 : 40)));
    if (f === "wide" && H < 160) return root(Row(M.fillMaxSize().padding({ start: 16, end: 16, vertical: 12 }), { horizontalArrangement: gap(12), verticalAlignment: middle },
      plant(h, M.width(W < 340 ? 40 : 56).fillMaxHeight()), Column(M.weight(1), { verticalArrangement: gap(4) }, say(left > 0 ? left : 0, 28, FontWeight.Bold, K.ink), say(left === 1 ? "day" : "days", 15, Normal, K.soft)), Button(M.width(W < 340 ? 60 : 104).height(40), { onClick: action("add"), shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: K.accent, contentColor: K.onAccent }), contentPadding: PaddingValues(0) }, say(W < 340 ? "+1 h" : "+1 hour", 15, FontWeight.SemiBold)), undo(32)));
    if (f === "wide") return root(Row(M.fillMaxSize().padding({ start: E, end: 16, top: 16, bottom: 16 }), { horizontalArrangement: gap(12), verticalAlignment: middle },
      Column(M.weight(1).fillMaxHeight(), Column({ verticalArrangement: gap(4) }, say(days, 28, FontWeight.Bold, K.ink), say(why, 15, Normal, K.soft), H > 190 ? say(hours, 15, FontWeight.SemiBold, K.accent) : null), Spacer(M.weight(1)), H > 190 ? way(false, M.padding({ bottom: 12 })) : null, keys(40, M.fillMaxWidth())), plant(h, M.width(Math.min(W * 0.32, (H - 32) * 0.78)).fillMaxHeight())));
    const wide = f === "large", big = Row(M.fillMaxWidth().padding({ horizontal: E, top: E }), Column(M.weight(1), { verticalArrangement: gap(4) }, say(days, W < 300 ? 28 : 34, FontWeight.Bold, K.ink), say(why, 15, Normal, K.soft)), Column({ verticalArrangement: gap(4), horizontalAlignment: Alignment.End }, say(h, W < 300 ? 28 : 34, FontWeight.Bold, K.accent), say((h === 1 ? "hour" : "hours") + (W < 300 ? "" : " studied"), 15, Normal, K.soft)));
    return root(wide ? big : head(W - 2 * E, M.padding({ horizontal: E, top: E })), plant(h, M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 8, bottom: 16 })), way(f === "large", M.padding({ horizontal: E, bottom: 16 })), W < 170
      ? Row(pad, { horizontalArrangement: gap(6), verticalAlignment: middle }, Button(M.weight(1).height(40), { onClick: action("add"), shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: K.accent, contentColor: K.onAccent }), contentPadding: PaddingValues(0) }, say("+1 h", 15, FontWeight.SemiBold)), undo(32)) : keys(f === "large" ? 48 : 40, pad));
  },
};

