#!/usr/bin/env python3
"""Short looping videos play to the end and then backwards to the beginning, so the loop has no jump.

Browsers cannot play a video backwards smoothly, so the way back is part of the file. For every muted looping video under
20 seconds that the pages or the 3D space use, this writes video-files/bounce/<same path> (forwards, then backwards, no sound)
and points the looping <video> tags and space/content.json to it. The originals stay: the full-screen viewer plays them, with sound.

Run it from the root of the site after adding a video (needs ffmpeg):  python3 _tools/bounce_videos.py
"""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor

LONGEST = 20
FILE = re.compile(r'video-files/(?!bounce/)([\w/.\-]+\.(?:mp4|m4v))')
TAG = re.compile(r'<video\b[^>]*\sloop\b[^>]*>')

pages = [os.path.join(r, f) for r, d, fs in os.walk('.') if not any(p in r for p in ('/.git', '/_site', '/admin')) for f in fs if f.endswith('.html')]
texts = {p: open(p, encoding='utf-8', newline='').read() for p in pages}
content = open('space/content.json', encoding='utf-8', newline='').read()
used = {n for t in texts.values() for tag in TAG.findall(t) for n in FILE.findall(tag)} | set(FILE.findall(content))

def probe(path):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', path], capture_output=True, text=True).stdout or '{}').get('format', {})
    return float(o.get('duration', 1e9)), int(o.get('size', 0))

def make(name):
    src, out = 'video-files/' + name, 'video-files/bounce/' + name
    if not os.path.exists(src): return None
    seconds, size = probe(src)
    if seconds >= LONGEST: return None
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(out), exist_ok=True)
        rate = max(500, int(size * 8 / seconds / 1000 * 1.35))
        # the first and the last picture appear only once, so nothing stands still at the turning points
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-filter_complex',
            '[0:v]setpts=PTS-STARTPTS,split[a][b];[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1,format=yuv420p[v]', '-map', '[v]',
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-maxrate', f'{rate}k', '-bufsize', f'{rate * 2}k', '-movflags', '+faststart', '-f', 'mp4', out], check=True)
    return name

with ThreadPoolExecutor(2) as pool:
    done = {n for n in pool.map(make, sorted(used)) if n}
swap = lambda t: FILE.sub(lambda m: 'video-files/bounce/' + m[1] if m[1] in done else m[0], t)
for p, t in texts.items():
    new = TAG.sub(lambda m: swap(m[0]), t)
    if new != t: open(p, 'w', encoding='utf-8', newline='').write(new)
if swap(content) != content: open('space/content.json', 'w', encoding='utf-8', newline='').write(swap(content))
print(len(done), 'videos,', sum(os.path.getsize('video-files/bounce/' + n) for n in done) // 1000000, 'MB')
