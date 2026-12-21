// Same as render.js, but draws with @napi-rs/canvas in Node instead of a headless browser.
// Use it where Playwright's Chromium can't be installed. The engine files run unchanged.
//   npm i @napi-rs/canvas   (NODE_PATH can point at the folder that holds it)
//   node render-node.js ep7 [--preview 1,5,10]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawn } = require('child_process');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const ep = process.argv[2];
const ROOT = __dirname, DIR = path.join(ROOT, ep), ENG = path.join(ROOT, 'engine');
const FPS = +(process.env.FPS || 30), CRF = process.env.CRF || '17', PRESET = process.env.PRESET || 'medium';
fs.mkdirSync(path.join(DIR, 'build'), { recursive: true });
const words = JSON.parse(fs.readFileSync(path.join(DIR, 'words.json')));
fs.writeFileSync(path.join(DIR, 'words.js'), 'window.WORDS=' + JSON.stringify(words) + ';');

// fonts: same family names as engine/page.html
[['PermanentMarker.woff2', 'Marker'], ['Inter-ExtraBold.otf', 'InterX'], ['Inter-Bold.otf', 'InterB'], ['JetBrainsMono-Bold.ttf', 'Mono'],
 ['Bebas.woff2', 'Bebas'], ['Fredoka.woff2', 'Fredoka'], ['VT323.woff2', 'VT323'], ['Archivo.woff2', 'Archivo'], ['Orbitron.woff2', 'Orbitron'], ['CabinSketch-Bold.ttf', 'Chalk'], ['GochiHand.ttf', 'Hand'], ['ShantellSans-Bold.ttf', 'Sketch']]
  .forEach(([f, n]) => GlobalFonts.registerFromPath(path.join(ENG, 'fonts', f), n));

const canvas = createCanvas(1080, 1920);
const ctx = {
  console, Math, JSON, Map, Set, Array, Object, String, Number, Promise, Int32Array, Float32Array, Infinity, NaN, isNaN, parseInt, parseFloat,
  document: { getElementById: () => canvas, fonts: { load: () => Promise.resolve(), ready: Promise.resolve() } },
  location: { search: '?ep=' + ep },
  makeCanvas: (w, h) => createCanvas(w, h),
};
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
run(path.join(ENG, 'components.js'));
run(path.join(DIR, 'words.js'));
run(path.join(ENG, 'core.js'));
run(path.join(ENG, 'themes.js'));
run(path.join(DIR, 'scenes.js'));
vm.runInContext('bootEpisode()', ctx);

(async () => {
  await ctx.ready;
  const info = { dur: ctx.DURATION, sfx: ctx.SFX, drops: ctx.MUSIC_DROPS, missing: ctx.MISSING, style: (ctx.EP && ctx.EP.style) || 'neon' };
  if (info.missing.length) console.log('MISSING PHRASES:', info.missing);
  console.log(`${ep}: duration ${info.dur.toFixed(2)}s, ${info.sfx.length} sfx`);
  fs.writeFileSync(path.join(DIR, 'build/timing.json'), JSON.stringify({ duration: info.dur, sfx: info.sfx, drops: info.drops, style: info.style }, null, 1));

  const pv = process.argv.indexOf('--preview');
  if (pv > 0) {
    for (const ts of process.argv[pv + 1].split(',').map(Number)) {
      for (let k = Math.max(0, ts - 1); k < ts; k += 1 / 30) ctx.render(k);
      ctx.render(ts);
      fs.writeFileSync(path.join(DIR, `build/still_${ts}.png`), await canvas.encode('png'));
    }
    return;
  }

  const frames = Math.ceil(info.dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, ...(process.env.TUNE ? ['-tune', process.env.TUNE] : []), '-pix_fmt', 'yuv420p', path.join(DIR, 'build/video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    ctx.render(f / FPS);
    const buf = canvas.data();
    if (!ff.stdin.write(Buffer.from(buf))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 600 === 0) console.log(`${ep} frame ${f}/${frames} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`${ep} video done ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
