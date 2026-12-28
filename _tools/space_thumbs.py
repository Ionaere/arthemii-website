#!/usr/bin/env python3
"""Small pictures of all the works in the 3D space, on one sheet, so that the prism is full of them from the first moment.

Run it from the root of the site after space/content.json has changed (needs Pillow):  python3 _tools/space_thumbs.py
It writes space/thumbs.webp and space/thumbs.json and updates the preload line in space/index.html.
A work that is not on the sheet yet is no problem: it simply appears a little later, once its own picture has arrived.
"""
import hashlib, json, os, re
from PIL import Image

CELL, COLS = 128, 16
data = json.load(open('space/content.json', encoding='utf-8'))
works = []
for section in data['sections']:
    for item in section['items']:
        path = (item.get('img') or '').split('?')[0].lstrip('/')
        if path and path not in works and os.path.exists(path):
            works.append(path)
rows = -(-len(works) // COLS)
sheet, shapes = Image.new('RGB', (COLS * CELL, rows * CELL)), []
for n, path in enumerate(works):
    im = Image.open(path).convert('RGB')
    shapes.append(round(im.width / im.height, 3))
    sheet.paste(im.resize((CELL, CELL), Image.LANCZOS), (n % COLS * CELL, n // COLS * CELL))   # squeezed square; the frame gives it its shape back
sheet.save('space/thumbs.webp', quality=45, method=6)
# the same sheet larger, for the big reflections in the glass: thumbs-256.webp for computers, thumbs-192.webp for phones
for big in (256, 192):
    large = Image.new('RGB', (COLS * big, rows * big))
    for n, p in enumerate(works):
        large.paste(Image.open(p).convert('RGB').resize((big, big), Image.LANCZOS), (n % COLS * big, n // COLS * big))
    large.save(f'space/thumbs-{big}.webp', quality=62, method=6)
v = hashlib.sha1(open('space/thumbs.webp', 'rb').read()).hexdigest()[:8]
json.dump({'src': '/space/thumbs.webp?v=' + v, 'cell': CELL, 'cols': COLS, 'rows': rows, 'works': {p: [n, shapes[n]] for n, p in enumerate(works)}},
          open('space/thumbs.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
html = open('space/index.html', encoding='utf-8').read()
html, n = re.subn(r'/space/thumbs\.webp\?v=\w+', '/space/thumbs.webp?v=' + v, html)
open('space/index.html', 'w', encoding='utf-8').write(html)
print(len(works), 'works,', os.path.getsize('space/thumbs.webp') // 1024, 'KB, preload lines updated:', n)
