# Word times from the voice itself: forced alignment, sentence by sentence, with pocketsphinx. Falls back to the estimate where it can't align.
# First: ffmpeg -i vo_raw.wav -ar 16000 -ac 1 build/16.wav
import json, re, wave, numpy as np
from pocketsphinx import Decoder
W = json.load(open('words.json')); w = wave.open('build/16.wav'); pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16)
sent, cur = [], []
for i, x in enumerate(W):
    cur.append(i)
    if re.search(r'[.?!:]$', x[0]): sent.append(cur); cur = []
if cur: sent.append(cur)
norm = lambda s: {'12': 'twelve'}.get(re.sub(r"[^a-z0-9']", '', s.lower()), re.sub(r"[^a-z0-9']", '', s.lower()))
d = Decoder(lm=None, loglevel='FATAL'); big = Decoder(loglevel='FATAL'); worst = 0
for s in sent:
    a = max(0, W[s[0]][1] - .12); b = W[s[-1]][2] + .2; seg = pcm[int(a * 16000):int(b * 16000)]; ws = [norm(W[i][0]) for i in s]; split = [{'anthropic': ['and','tropic'], "anthropic's": ['and','tropics'], 'vpn': ['v','p','n'], 'reselling': ['re','selling']}.get(x, [x]) for x in ws]
    big.start_utt(); big.process_raw(seg.tobytes(), full_utt=True); big.end_utt(); heard = big.hyp().hypstr if big.hyp() else ''
    try:
        d.set_align_text(' '.join(sum(split, []))); d.start_utt(); d.process_raw(seg.tobytes(), full_utt=True); d.end_utt()
        g = [x for x in d.seg() if not x.word.startswith('<') and x.word not in ('[NOISE]', '<sil>')]
        assert len(g) == len(sum(split, [])), (len(g), len(s)); it = iter(g); g = [[next(it) for _ in q] for q in split]
        for i, x in zip(s, g):
            n = [round(a + x[0].start_frame / 100, 3), round(a + x[-1].end_frame / 100, 3)]; worst = max(worst, abs(n[0] - W[i][1])); W[i][1:] = n
        ok = 'ok'
    except Exception as e: ok = 'KEPT ' + repr(e)
    print(ok, '|', ' '.join(ws), '| heard:', heard)
json.dump(W, open('words.json', 'w')); print('largest change', round(worst, 2))
