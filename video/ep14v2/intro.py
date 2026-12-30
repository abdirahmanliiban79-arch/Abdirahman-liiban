# v2: only the opening is new. The rest of the voice is the same recording as v1, moved to fit.
import json, numpy as np, soundfile as sf
LEAD = .22; CUT = 5.42  # silence before the first word; where paragraph 2 starts in v1
a, sr = sf.read('../../v2/a1.1.wav'); old, s2 = sf.read('../ep14/vo_raw.wav'); assert sr == s2
nz = np.where(np.abs(a) > .004)[0]; a = a[max(0, nz[0] - 480):nz[-1] + 1800]; a[-1200:] *= np.linspace(1, 0, 1200)
q = np.convolve(np.abs(a), np.ones(240) / 240, 'same') < .005; best = (0, 0); j = 0  # the pause between the two sentences
while j < len(a):
    if q[j]:
        e = j
        while e < len(a) and q[e]: e += 1
        if e - j > best[1] - best[0] and j > sr and e < len(a) - sr // 4: best = (j, e)
        j = e
    else: j += 1
p, e = best; keep = int(.30 * sr); a = np.concatenate([a[:p + keep // 2], a[e - (keep - keep // 2):]]); mid = LEAD + (p + keep / 2) / sr
o = np.concatenate([np.zeros(int(LEAD * sr)), a, np.zeros(int(.36 * sr))]); sh = len(o) / sr - CUT
sf.write('vo_raw.wav', np.concatenate([o, old[int(CUT * sr):]]), sr)
W = json.load(open('../ep14/words.json')); i = next(i for i, w in enumerate(W) if w[1] > CUT)
def spread(s, t0, t1): ws = s.split(); L = [len(w) + 2 for w in ws]; c = np.cumsum([0] + L) / sum(L) * (t1 - t0) + t0; return [[w, round(c[k], 3), round(c[k + 1], 3)] for k, w in enumerate(ws)]
N = spread("The Claude desktop app was quietly checking some people's computers.", LEAD, mid - keep / 2 / sr) + spread("Maybe even yours.", mid + keep / 2 / sr, LEAD + len(a) / sr)
json.dump(N + [[w, round(x + sh, 3), round(y + sh, 3)] for w, x, y in W[i:]], open('words.json', 'w')); print('pause was', (e - p) / sr, 'shift', round(sh, 3)); 
