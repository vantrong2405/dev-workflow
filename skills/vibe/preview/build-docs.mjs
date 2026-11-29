// Usage: node build-docs.mjs [kit ...]
// Rebuilds everything the documentation site shows from the sources in this folder:
//   docs/kits/<kit>/            exported HTML kit (pages, data, kit.css, kit.js)
//   docs/vibe-previews/kits/    one PNG per screen
//   docs/vibe-previews/styles/  every look and every fin-* theme on the same screen
//   docs/palettes.html, docs/styles.html, docs/visualize.html
// Run it after changing a kit, a block, a theme, a look or the runtime, so the site never shows stale UI.
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openKitExporter } from './export-kit.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const docs = join(here, '../../../docs');
const script = name => join(here, name);
const run = (file, args, options = {}) => {
  const result = spawnSync(process.execPath, [script(file), ...args], { cwd: here, encoding: 'utf8', timeout: 600000, ...options });
  if (result.status !== 0) throw new Error(`${file} ${args.join(' ')} failed:\n${result.stderr || result.stdout}`);
  return result.stdout;
};
const log = message => console.log(`==> ${message}`);

const temp = await mkdtemp(join(tmpdir(), 'ak-docs-'));
let exporter;
try {
  const available = (await readdir(join(here, 'kits'))).filter(name => name.endsWith('.json')).map(name => basename(name, '.json'));
  const requested = [...new Set(process.argv.slice(2))];
  for (const kit of requested) {
    if (!available.includes(kit)) throw new Error(`Unknown kit: ${kit}`);
  }
  const kits = requested.length ? requested : available;
  await mkdir(join(docs, 'kits'), { recursive: true });
  await mkdir(join(docs, 'vibe-previews/kits'), { recursive: true });

  exporter = await openKitExporter();
  for (const kit of kits) {
    log(`kit ${kit}: HTML and previews`);
    const exported = join(temp, `${kit}-site`);
    const out = join(temp, kit);
    await exporter.exportKit(join(here, 'kits', `${kit}.json`), exported, out);
    const images = join(docs, 'vibe-previews/kits', kit);
    const site = join(docs, 'kits', kit);
    await Promise.all([rm(site, { recursive: true, force: true }), rm(images, { recursive: true, force: true })]);
    await cp(exported, site, { recursive: true });
    await mkdir(images, { recursive: true });
    for (const file of await readdir(out)) {
      if (file !== 'sheet.png' && file.endsWith('.png')) await cp(join(out, file), join(images, file));
    }
  }
  await exporter.close();
  exporter = undefined;

  if (!requested.length) {
    log('styles and themes');
    const gallery = join(temp, 'gallery');
    run('styles-gallery.mjs', [gallery]);
    for (const [kind, folder] of [['looks', 'looks'], ['themes', 'themes']]) {
      const out = join(temp, `${kind}-out`);
      run('render.mjs', [join(gallery, `${kind}.json`), out]);
      const target = join(docs, 'vibe-previews/styles', folder);
      await mkdir(target, { recursive: true });
      for (const id of await readdir(out)) {
        if (id.endsWith('.png') || id === 'manifest.json') continue;
        await cp(join(out, id, 'fin-home.png'), join(target, `${id}.png`));
      }
    }
  }

  // Keep the repository small: previews are resized to 1100px wide and stored as WebP (Pillow; without it PNGs stay).
  const resize = spawnSync('python3', ['-c', `
import glob, os, sys
from itertools import chain
try:
    from PIL import Image
except ImportError:
    sys.exit(0)
groups = [glob.iglob(os.path.join(folder, '**', '*.png'), recursive=True) for folder in sys.argv[1:]]
for f in chain.from_iterable(groups):
    im = Image.open(f).convert('RGB'); w, h = im.size
    if w > 1100: im = im.resize((1100, int(h * 1100 / w)), Image.LANCZOS)
    im.save(f[:-4] + '.webp', 'WEBP', quality=82, method=6)
    os.remove(f)
`, ...(requested.length ? kits.map(kit => join(docs, 'vibe-previews/kits', kit)) : [join(docs, 'vibe-previews')])], { encoding: 'utf8' });
  if (resize.status !== 0) console.warn('image resize skipped:', resize.stderr);

  log('pages');
  if (!requested.length) {
    await writeFile(join(docs, 'palettes.html'), run('palette-gallery.mjs', []));
    await writeFile(join(docs, 'styles.html'), run('styles-page.mjs', []));
  }
  await writeFile(join(docs, 'visualize.html'), run('visualize-page.mjs', []));
  log('done');
} finally {
  await exporter?.close();
  await rm(temp, { recursive: true, force: true });
}
