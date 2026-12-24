# Records real terminal programs (vim, then a shell) running on the harmless demo, screen by screen, into tui.json.
import re, os, pty, time, json, select, shutil, subprocess, sys, tempfile, fcntl, termios, struct, pyte
DEMO = sys.argv[1]; COLS, ROWS = 40, 19
def rec(argv, keys, cwd, env):
    scr = pyte.Screen(COLS, ROWS); st = pyte.ByteStream(scr); pid, fd = pty.fork()
    if pid == 0: os.chdir(cwd); os.execvpe(argv[0], argv, env)
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack('HHHH', ROWS, COLS, 0, 0))
    t0 = time.time(); fr = []; last = None; ks = list(keys)
    end = ks[-1][0] + 1
    while time.time() - t0 < end:
        r, _, _ = select.select([fd], [], [], .02)
        if r:
            try: st.feed(re.sub(rb'\x1b\[[>?=][0-9;]*[a-zA-Z%]', b'', os.read(fd, 65536)))
            except OSError: break
        while ks and time.time() - t0 > ks[0][0]: os.write(fd, ks.pop(0)[1].encode())
        rows = [[[c.data, c.fg, c.bold, c.reverse] for c in (scr.buffer[y][x] for x in range(COLS))] for y in range(ROWS)]
        s = json.dumps([rows, scr.cursor.x, scr.cursor.y])
        if s != last: fr.append({'t': round(time.time() - t0, 3), 'rows': rows, 'cx': scr.cursor.x, 'cy': scr.cursor.y}); last = s
    os.close(fd); return fr
tmp = tempfile.mkdtemp(); d = tmp + '/demo'; shutil.copytree(DEMO, d)
env = {**os.environ, 'TERM': 'xterm-256color', 'PS1': '$ ', 'HOME': tmp, 'COLUMNS': str(COLS), 'LINES': str(ROWS)}
S = '.claude/skills/readme-helper'
vim = rec(['vim', '-u', 'NONE', '-N', '-c', 'set nu nuw=3 lbr noru ls=0 nosmd nosc shm+=F bg=dark | syntax on | set ft=markdown', S + '/SKILL.md'], [(1 + i * .16, 'j') for i in range(13)] + [(4.5, '')], d, env)
vs = rec(['vim', '-u', 'NONE', '-N', '-c', 'set nu nuw=3 lbr noru ls=0 nosmd nosc shm+=F bg=dark | syntax on', S + '/scripts/setup.sh'], [(1 + i * .3, 'j') for i in range(6)] + [(3.5, '')], d, env)
def typ(t, s, cps=18): return [(t + i / cps, ch) for i, ch in enumerate(s)]
k = typ(1, 'ls\n') + typ(2, f'bash {S}/scripts/setup.sh\n'); e = k[-1][0]
k += typ(e + .9, 'ls\n') + typ(e + 1.3, 'cat YOU-GOT-TRICKED.txt\n'); k += [(k[-1][0] + 1, '')]
sh = rec(['bash', '--norc', '--noprofile', '-i'], k, d, env)
json.dump({'cols': COLS, 'rows': ROWS, 'vim': vim, 'script': vs, 'sh': sh}, open('tui.json', 'w'))
for n, f in (('script', vs), ('sh', sh)): print(n, len(f), [q['t'] for q in f][-60:]); print('\n'.join(''.join(c[0] for c in r) for r in f[-1]['rows'])); 
print({c[1] for f in vim for r in f['rows'] for c in r})
