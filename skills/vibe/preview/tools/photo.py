#!/usr/bin/env python3
"""Photo library helper (Pexels CDN, free license, no attribution needed).
  photo.py fetch <pexels-id> <set>/<name> [--w 640]   download id -> public/photos/<set>/<name>.webp (resized, webp q78)
  photo.py sheet <set-or-dir> [out.jpg]                contact sheet with file names, to review many photos at once
  photo.py drop <set>/<name>                           delete one photo and its manifest entry
  photo.py list [set]                                  every set with its photo count, or the files of one set
Every fetch appends {file, set, pexels, url, w, h} to public/photos/<set>/_sources.json.
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'photos')

def fetch(pid, target, width=640):
    url = f'https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w=1400'
    data = subprocess.run(['curl', '-s', '-m', '40', '-A', 'Mozilla/5.0', '-f', url], capture_output=True).stdout
    if not data: sys.exit(f'download failed for {pid}')
    im = Image.open(io.BytesIO(data)).convert('RGB')
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    set_name, name = target.split('/', 1)
    folder = os.path.join(root, set_name); os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, name + '.webp'); im.save(path, 'WEBP', quality=78, method=6)
    log = os.path.join(folder, '_sources.json')
    items = json.load(open(log)) if os.path.exists(log) else []
    items = [i for i in items if i['file'] != f'{set_name}/{name}.webp']
    items.append({'file': f'{set_name}/{name}.webp', 'set': set_name, 'pexels': int(pid), 'url': f'https://www.pexels.com/photo/{pid}/', 'w': im.width, 'h': im.height})
    json.dump(items, open(log, 'w'), indent=1)
    print(f'{set_name}/{name}.webp {im.width}x{im.height} {os.path.getsize(path)//1024}KB')

def sheet(target, out=None, cell=240, cols=6):
    folder = target if os.path.isdir(target) else os.path.join(root, target)
    files = sorted(f for f in os.listdir(folder) if f.endswith('.webp'))
    rows = (len(files) + cols - 1) // cols
    canvas = Image.new('RGB', (cols * cell, rows * (cell + 22)), 'white'); draw = ImageDraw.Draw(canvas)
    for i, f in enumerate(files):
        im = Image.open(os.path.join(folder, f)).convert('RGB'); im.thumbnail((cell - 6, cell - 6))
        x, y = (i % cols) * cell, (i // cols) * (cell + 22)
        canvas.paste(im, (x + 3, y + 3)); draw.text((x + 4, y + cell), f[:-5][:34], fill='black')
    out = out or f'/tmp/sheet-{os.path.basename(folder.rstrip("/"))}.jpg'
    canvas.save(out, quality=80); print(out, len(files), 'photos')

def drop(target):
    set_name, name = target.split('/', 1)
    p = os.path.join(root, set_name, name + '.webp')
    if os.path.exists(p): os.remove(p)
    log = os.path.join(root, set_name, '_sources.json')
    if os.path.exists(log):
        json.dump([i for i in json.load(open(log)) if i['file'] != f'{set_name}/{name}.webp'], open(log, 'w'), indent=1)

def list_sets(target=None):
    if target:
        print('\n'.join(sorted(f[:-5] for f in os.listdir(os.path.join(root, target)) if f.endswith('.webp')))); return
    for name in sorted(os.listdir(root)):
        folder = os.path.join(root, name)
        if os.path.isdir(folder): print(f'{name:22} {len([f for f in os.listdir(folder) if f.endswith(".webp")])}')

cmd, *args = sys.argv[1:] or ['help']
if cmd == 'fetch': fetch(args[0], args[1], int(args[args.index('--w') + 1]) if '--w' in args else 640)
elif cmd == 'sheet': sheet(*args)
elif cmd == 'drop': drop(args[0])
elif cmd == 'list': list_sets(*args)
else: print(__doc__)
