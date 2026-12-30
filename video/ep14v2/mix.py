# Voice up front, music 14 LU under it, quiet effects, then two-pass loudness to -14 LUFS / -1 dBTP. Run ../audio.py ep12v2 first (it makes the music and effect stems).
import subprocess, re, json
def run(a): return subprocess.run(['ffmpeg', '-hide_banner', '-y'] + a, capture_output=True, text=True).stderr
def lufs(f): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', run(['-i', f, '-af', 'ebur128', '-f', 'null', '-']))[-1])
run(['-i', 'vo.wav', '-af', 'highpass=f=80,deesser=i=.3,acompressor=threshold=-20dB:ratio=3:attack=8:release=120,loudnorm=I=-16:TP=-2:LRA=7', '-ar', '44100', 'build/v.wav'])
v = lufs('build/v.wav'); gm = v - 14 - lufs('build/music.wav')
run(['-i', 'build/v.wav', '-i', 'build/music.wav', '-i', 'build/sfx.wav', '-filter_complex', f'[1]volume={gm}dB,afade=t=in:st=0:d=2.5:curve=ipar[m];[2]volume=-15dB[s];[0][m][s]amix=inputs=3:normalize=0:duration=longest[o]', '-map', '[o]', 'build/pre.wav'])
j = json.loads(re.findall(r'\{[^{}]+\}', run(['-i', 'build/pre.wav', '-af', 'loudnorm=I=-14:TP=-1.3:LRA=9:print_format=json', '-f', 'null', '-']))[-1])
run(['-i', 'build/pre.wav', '-af', f"loudnorm=I=-14:TP=-1.3:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}", '-ar', '48000', '-ac', '2', 'build/final.wav'])
print('voice', v, 'music', v - 14, 'final', lufs('build/final.wav'))
