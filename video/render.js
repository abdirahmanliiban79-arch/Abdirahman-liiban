// Render one episode: node render.js ep1 [--preview 1,5,10] [--fps 30]
// Writes <ep>/build/video.mp4 and <ep>/build/timing.json (for audio.py).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ep = process.argv[2];
const DIR = path.join(__dirname, ep);
const FPS = 30;
fs.mkdirSync(path.join(DIR, 'build'), { recursive: true });
const words = JSON.parse(fs.readFileSync(path.join(DIR, 'words.json')));
fs.writeFileSync(path.join(DIR, 'words.js'), 'window.WORDS=' + JSON.stringify(words) + ';');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('file://' + path.join(__dirname, 'engine/page.html') + '?ep=' + ep);
  await page.evaluate(() => window.loaded);
  const info = await page.evaluate(() => ({ dur: window.DURATION, sfx: window.SFX, drops: window.MUSIC_DROPS, missing: window.MISSING, style: (window.EP && window.EP.style) || 'neon' }));
  if (info.missing.length) console.log('MISSING PHRASES:', info.missing);
  console.log(`${ep}: duration ${info.dur.toFixed(2)}s, ${info.sfx.length} sfx`);
  fs.writeFileSync(path.join(DIR, 'build/timing.json'), JSON.stringify({ duration: info.dur, sfx: info.sfx, drops: info.drops, style: info.style }, null, 1));

  const pv = process.argv.indexOf('--preview');
  if (pv > 0) {
    // render sequentially up to each still so title animations are in their real state
    const stills = process.argv[pv + 1].split(',').map(Number);
    for (const ts of stills) {
      await page.evaluate(t => { for (let k = Math.max(0, t - 1); k < t; k += 1 / 30) window.render(k); window.render(t); }, ts);
      await page.locator('canvas').screenshot({ path: path.join(DIR, `build/still_${ts}.png`) });
    }
    await browser.close(); return;
  }

  const frames = Math.ceil(info.dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(DIR, 'build/video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const BATCH = 20; const t0 = Date.now();
  for (let f = 0; f < frames; f += BATCH) {
    const n = Math.min(BATCH, frames - f);
    const imgs = await page.evaluate(({ f, n, FPS }) => {
      const c = document.getElementById('c'); const out = [];
      for (let i = 0; i < n; i++) { window.render((f + i) / FPS); out.push(c.toDataURL('image/jpeg', 0.93).split(',')[1]); }
      return out;
    }, { f, n, FPS });
    for (const b64 of imgs) { if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    if (f % 600 === 0) console.log(`${ep} frame ${f}/${frames} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log(`${ep} video done ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
