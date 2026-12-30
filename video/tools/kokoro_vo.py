# Generate a voiceover with Kokoro, paragraph by paragraph, with natural pauses.
import os, sys, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ep, voice = sys.argv[1], sys.argv[2]  # usage: python3 kokoro_vo.py ep3 am_michael
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = os.environ.get('KOKORO_DIR', os.path.expanduser('~/kokoro')) + '/'  # kokoro-v1.0.onnx + voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases
k = Kokoro(d + 'kokoro-v1.0.onnx', d + 'voices-v1.0.bin')
txt = open(os.path.join(ROOT, 'scripts/vo', ep + '.txt')).read()
SAY = [('VPN', 'V P N'), ('Android 12', 'Android twelve'), ('"sunflower22"', 'sunflower twenty-two'), ('SHA-256', 'S H A two fifty-six'), ('Argon2', 'Argon two'),
       ('Bcrypt', 'B-crypt'), ('Scrypt', 'S-crypt'), ('ISO 8583', 'I S O eighty-five eighty-three'), ('EMV', 'E M V'),
       ('iPhone X', 'iPhone ten'), ('TrueDepth', 'True Depth'), ('Touch ID', 'Touch I.D.'), ('3D', 'three D'), ('2D', 'two D'), ('Pixel 8', 'Pixel eight'), ('iPhone', 'iPhone'),
       ('AnTT', 'ant T'), ('x86', 'x eighty-six'), ('230,000', 'two hundred thirty thousand'), ('zlib', 'zee-lib'), ('32 gigs', 'thirty-two gigs'), ('2015', 'twenty fifteen'), ('2013', 'twenty thirteen'), ('DevTraps', 'Dev Traps'),
       ('skills.sh', 'skills dot S H'), ('SKILL.md', 'skill dot M D'), ('JFrog', 'Jay Frog'), ('readme', 'read me'), ('GPT 6.3', 'G P T six point three'), ('Terminal-Bench 4.1', 'Terminal Bench four point one'), ('67.9', 'sixty-seven point nine'), ('67.3', 'sixty-seven point three'), ('5.6', 'five point six')]
def spoken(x):
    for a, b in SAY: x = x.replace(a, b)
    return x
paras = [p.strip() for p in txt.split('\n\n') if p.strip()]
out = []; sr = 24000; words = []; pos = 0
for i, p in enumerate(paras):
    sents = re.split(r'(?<=[.?!:])\s+', p)
    for s in sents:
        a, sr = k.create(spoken(s), voice=voice, speed=float(os.environ.get('KOKORO_SPEED', '1.0')), lang='en-us')
        # trim leading/trailing silence
        nz = np.where(np.abs(a) > .01)[0]
        if len(nz): a = a[max(0, nz[0] - 600): nz[-1] + 1200]
        mp = float(os.environ.get('MAX_PAUSE', '0'))
        if mp:  # shorten silences inside a sentence to MAX_PAUSE seconds
            q = np.convolve(np.abs(a), np.ones(240) / 240, 'same') < .006; keep = np.ones(len(a), bool); j = 0
            while j < len(a):
                if q[j]:
                    e = j
                    while e < len(a) and q[e]: e += 1
                    if e - j > mp * sr and j > 0 and e < len(a): m = int(mp * sr / 2); keep[j + m:e - m] = False
                    j = e
                else: j += 1
            a = a[keep]
        # spread the original words over this sentence by spoken length (+ pause weight at commas)
        toks = s.split()
        wts = [len(re.sub(r'[^A-Za-z0-9]', '', spoken(w))) + 2.2 + (2.5 if re.search(r'[,;]$', w) else 0) for w in toks]
        t0 = pos / sr + .04; dur = len(a) / sr - .1; tot = sum(wts); acc = 0
        for w, wt in zip(toks, wts):
            st = t0 + dur * acc / tot; acc += wt
            en = t0 + dur * (acc - (2.5 if re.search(r'[,;]$', w) else 0) * .8) / tot
            words.append([w, round(st, 3), round(en, 3)])
        pos += len(a)
        out.append(a); SG = float(os.environ.get('SENT_GAP', '.28')); out.append(np.zeros(int(sr * SG))); pos += int(sr * SG)
    PG = float(os.environ.get('PARA_GAP', '.5')); out.append(np.zeros(int(sr * (PG if i else float(os.environ.get('FIRST_GAP', '.7')))))); pos += int(sr * (PG if i else float(os.environ.get('FIRST_GAP', '.7'))))
a = np.concatenate(out)
sf.write(os.path.join(ROOT, 'video', ep, 'vo_raw.wav'), a, sr)
import json; json.dump(words, open(os.path.join(ROOT, 'video', ep, 'words.json'), 'w'))
print(ep, round(len(a) / sr, 1), 's')
