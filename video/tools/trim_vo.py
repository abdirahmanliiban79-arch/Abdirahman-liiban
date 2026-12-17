"""Cut a phrase out of a voiceover and shift the word timings.

Usage: python3 trim_vo.py <in.wav> <words.json> "<first word of cut>" "<first word after cut>" <gap_s> <out.wav>
The cut starts at the given word (first match of the phrase) and ends right
before the next kept word. The pause between the last kept word and the next
kept word becomes gap_s. words.json is rewritten in place.
"""
import json, sys, subprocess, re, unicodedata
import numpy as np

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', s)

def find(words, phrase, start=0):
    ph = [norm(p) for p in phrase.split()]
    n = [norm(w[0]) for w in words]
    for i in range(start, len(n) - len(ph) + 1):
        if n[i:i + len(ph)] == ph:
            return i
    raise SystemExit('phrase not found: ' + phrase)

src, wj, cut_from, cut_to, gap, out = sys.argv[1:7]
gap = float(gap)
words = json.load(open(wj))
i0 = find(words, cut_from)
i1 = find(words, cut_to, i0 + 1)
prev_end = words[i0 - 1][2]
next_start = words[i1][1]
SR = 44100
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
tail = min(0.14, (words[i0][1] - prev_end) * 0.8)     # breath after the last kept word
lead = min(0.10, (next_start - words[i1 - 1][2]) * 0.8)  # lead-in before the next kept word
A = int((prev_end + tail) * SR); B = int((next_start - lead) * SR)
sil = max(0.0, gap - tail - lead)
f = int(0.012 * SR)
head = a[:A].copy(); head[-f:] *= np.linspace(1, 0, f)
rest = a[B:].copy(); rest[:f] *= np.linspace(0, 1, f)
y = np.concatenate([head, np.zeros(int(sil * SR), np.float32), rest])
shift = (B / SR) - (A / SR) - int(sil * SR) / SR
new = words[:i0] + [[w[0], round(w[1] - shift, 3), round(w[2] - shift, 3)] for w in words[i1:]]
json.dump(new, open(wj, 'w'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-i', '-', out],
               input=y.astype(np.int16).tobytes(), check=True)
print(f'cut {" ".join(w[0] for w in words[i0:i1])!r}  removed {shift:.3f}s  new length {len(y)/SR:.2f}s')
