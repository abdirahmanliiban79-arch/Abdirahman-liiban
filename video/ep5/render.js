// Renders scene.html frame by frame into an MP4 (video only) and writes timing for the audio mix.
// Usage: node render.js [--preview t1,t2,...]   (preview writes PNG stills instead)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const DIR = __dirname;
const FPS = 30;
const ref = JSON.parse(fs.readFileSync(path.join(DIR, 'assets/words_ref.json')));
const cur = JSON.parse(fs.readFileSync(path.join(DIR, 'assets/words.json')));

// ---- align reference words to the current voiceover (LCS on normalized tokens)
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const A = ref.map(w => norm(w[0])), B = cur.map(w => norm(w[0]));
const dp = Array.from({ length: A.length + 1 }, () => new Int32Array(B.length + 1));
for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--)
  dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
const anchors = [[0, 0]];
for (let i = 0, j = 0; i < A.length && j < B.length;) {
  if (A[i] === B[j]) { anchors.push([ref[i][1], cur[j][1]]); anchors.push([ref[i][2], cur[j][2]]); i++; j++; }
  else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
}
const refEnd = ref[ref.length - 1][2], curEnd = cur[cur.length - 1][2];
const REF_DURATION = 97.8;
anchors.push([REF_DURATION, curEnd + (REF_DURATION - refEnd)]);
// keep strictly increasing
const AN = anchors.filter((a, i) => i === 0 || (a[0] > anchors[i - 1][0] && a[1] > anchors[i - 1][1]));
function interp(x, from, to) {
  if (x <= AN[0][from]) return AN[0][to] + (x - AN[0][from]);
  for (let i = 1; i < AN.length; i++) if (x <= AN[i][from]) {
    const a = AN[i - 1], b = AN[i]; const k = (x - a[from]) / (b[from] - a[from]); return a[to] + k * (b[to] - a[to]);
  }
  const l = AN[AN.length - 1]; return l[to] + (x - l[from]);
}
const warp = x => interp(x, 0, 1), unwarp = x => interp(x, 1, 0);
const DURATION = warp(REF_DURATION);
console.log(`matched anchors: ${AN.length}, duration ${DURATION.toFixed(2)}s`);

fs.writeFileSync(path.join(DIR, 'words.js'), 'window.WORDS=' + JSON.stringify(cur) + ';');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.join(DIR, 'scene.html'));
  await page.evaluate(() => window.ready);
  await page.evaluate(AN => {
    window.AN = AN;
    window.unwarp = x => {
      if (x <= AN[0][1]) return x;
      for (let i = 1; i < AN.length; i++) if (x <= AN[i][1]) { const a = AN[i - 1], b = AN[i]; return a[0] + (x - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); }
      const l = AN[AN.length - 1]; return l[0] + (x - l[1]);
    };
  }, AN);

  // timing for audio
  const sfx = (await page.evaluate(() => window.SFX)).map(e => ({ ...e, t: warp(e.t) }));
  const drops = (await page.evaluate(() => window.MUSIC_DROPS)).map(([a, b]) => [warp(a), warp(b)]);
  fs.writeFileSync(path.join(DIR, 'build/timing.json'), JSON.stringify({ duration: DURATION, sfx, drops }, null, 1));

  const pv = process.argv.indexOf('--preview');
  if (pv > 0) {
    for (const ts of process.argv[pv + 1].split(',').map(Number)) {
      await page.evaluate(t => window.render(window.unwarp(t), t), ts);
      await page.locator('canvas').screenshot({ path: path.join(DIR, `build/still_${ts}.png`) });
    }
    await browser.close(); return;
  }

  const frames = Math.ceil(DURATION * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(DIR, 'build/video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const BATCH = 20; const t0 = Date.now();
  for (let f = 0; f < frames; f += BATCH) {
    const n = Math.min(BATCH, frames - f);
    const imgs = await page.evaluate(({ f, n, FPS }) => {
      const c = document.getElementById('c'); const out = [];
      for (let i = 0; i < n; i++) { const t = (f + i) / FPS; window.render(window.unwarp(t), t); out.push(c.toDataURL('image/jpeg', 0.93).split(',')[1]); }
      return out;
    }, { f, n, FPS });
    for (const b64 of imgs) { if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    if (f % 300 === 0) console.log(`frame ${f}/${frames}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('video done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
})();
