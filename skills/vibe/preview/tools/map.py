#!/usr/bin/env python3
"""Static map photo from OpenStreetMap tiles (c) OpenStreetMap contributors (ODbL): keep the attribution visible where it is shown.
  map.py <lat> <lon> <zoom> <set>/<name> [--w 900 --h 600]   -> public/photos/<set>/<name>.webp centered on the point
"""
import io, math, os, subprocess, sys
from PIL import Image
lat, lon, zoom, target = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
w = int(sys.argv[sys.argv.index('--w') + 1]) if '--w' in sys.argv else 900
h = int(sys.argv[sys.argv.index('--h') + 1]) if '--h' in sys.argv else 600
n = 2 ** zoom
fx = (lon + 180) / 360 * n
fy = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
cx, cy = int(fx), int(fy)
span = 3
canvas = Image.new('RGB', (256 * (2 * span + 1), 256 * (2 * span + 1)))
for dx in range(-span, span + 1):
    for dy in range(-span, span + 1):
        url = f'https://tile.openstreetmap.org/{zoom}/{cx + dx}/{cy + dy}.png'
        data = subprocess.run(['curl', '-s', '-m', '30', '-A', 'ak-mockup-kit/1.0 (static mockup map)', '-f', url], capture_output=True).stdout
        if data: canvas.paste(Image.open(io.BytesIO(data)).convert('RGB'), ((dx + span) * 256, (dy + span) * 256))
px, py = (fx - (cx - span)) * 256, (fy - (cy - span)) * 256
crop = canvas.crop((round(px - w / 2), round(py - h / 2), round(px + w / 2), round(py + h / 2)))
set_name, name = target.split('/', 1)
folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'photos', set_name); os.makedirs(folder, exist_ok=True)
crop.save(os.path.join(folder, name + '.webp'), 'WEBP', quality=80, method=6); print(set_name + '/' + name + '.webp', crop.size)
