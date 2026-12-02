// Usage: node export-kit.mjs <kit.json> <new-output-directory> [preview-directory]
// Writes a kit as real HTML: one page per screen, shared assets/kit.css (all themes, light and dark),
// assets/kit.js (theme, dark mode, sidebar, tabs) and fonts. Pages open offline, no build step.
// The markup is what the browser rendered from the shadcn/ui-style blocks, so class names are the real ones.
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { transform } from 'lightningcss';
import { hasAdminPages, writeAdminPages } from './admin-pages.mjs';
import { build as viteBuild, createServer } from 'vite';
import { mockupSchema } from './config.mjs';
import { annotate } from './kit-annotate.mjs';
import { iconNames } from './shells.mjs';
import { lookFonts, looks } from './looks.mjs';
import { darkPalettes, palettes, resolvePalette, themeMeta } from './palettes.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const escapeHtml = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const usesEffects = body => body.includes('data-fx=') || body.includes('data-model-viewer=');

function tokenCss(themes) {
  const block = (selector, palette) => `${selector} {\n${Object.entries(palette).map(([role, hex]) => `  --${role}: ${hex};`).join('\n')}\n}`;
  return themes.flatMap(name => [
    block(`:root[data-theme="${name}"]`, palettes[name]),
    ...(darkPalettes[name] ? [block(`:root[data-theme="${name}"].dark`, darkPalettes[name])] : []),
  ]).join('\n\n');
}

// ponytail: keeps a rule when every top-level class of one of its selectors appears in the kit's pages or runtime
// scripts. A class assembled at runtime from pieces would be dropped; add its source text to `usedText` if that happens.
export function purgeCss(css, usedText) {
  const used = new Set(usedText.split(/[^\w-]+/));
  for (const [, value] of usedText.matchAll(/class="([^"]*)"/g)) for (const name of value.replace(/&(lt|gt|quot|amp);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', amp: '&' })[e]).split(/\s+/)) used.add(name);
  const keep = selector => selector.every(part => part.type !== 'class' || used.has(part.name));
  const visitor = { Rule: { style: rule => rule.value.selectors.some(keep) ? undefined : [] } };
  return transform({ filename: 'kit.css', code: Buffer.from(css), visitor, errorRecovery: true }).code.toString();
}

// One tag per line, indented. Inline text stays with its tag. Good enough to read and diff.
function pretty(html) {
  const voids = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'source']);
  let depth = 0;
  return html.replace(/>\s+</g, '><').split(/(?=<)/).map(token => {
    const closing = /^<\//.test(token);
    if (closing) depth = Math.max(0, depth - 1);
    const line = `${'  '.repeat(depth)}${token.trim()}`;
    const tag = /^<([a-zA-Z0-9-]+)/.exec(token)?.[1]?.toLowerCase();
    if (!closing && tag && !voids.has(tag) && !/\/>\s*$/.test(token) && !/<\/[a-z0-9-]+>\s*$/i.test(token)) depth += 1;
    return line;
  }).join('\n');
}

export async function openKitExporter() {
  const cacheDir = await mkdtemp(join(tmpdir(), 'ak-export-vite-'));
  let server;
  let browser;
  let fxBundle;
  const close = async () => {
    await Promise.allSettled([browser?.close(), server?.close()]);
    await rm(cacheDir, { recursive: true, force: true });
  };
  try {
    server = await createServer({ root, cacheDir, server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen();
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  } catch (error) {
    await close();
    throw error;
  }
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
  const buildFx = async () => {
    fxBundle ??= viteBuild({
      root, configFile: false, logLevel: 'silent',
      build: { write: false, minify: true, target: 'es2020', lib: { entry: join(root, 'src/fx/entry.js'), formats: ['iife'], name: 'AkFxBundle', fileName: () => 'fx.js' } },
    }).then(bundle => (Array.isArray(bundle) ? bundle[0] : bundle).output.find(item => item.type === 'chunk').code);
    return fxBundle;
  };
  return {
    exportKit: (input, output, previews) => exportKit(input, output, previews, { browser, url, buildFx }),
    close,
  };
}

async function exportKit(inputPath, outputPath, previewPath, { browser, url, buildFx }) {
  const input = await readFile(inputPath);
  const config = mockupSchema.parse(JSON.parse(input));
  const out = resolve(outputPath);
  await mkdir(join(out, 'assets', 'fonts'), { recursive: true });
  if (previewPath) await mkdir(previewPath, { recursive: true });

  const meta = themeMeta[config.theme];
  const font = config.font ?? meta.font;
  const mode = config.mode ?? 'light';
  const modeAttr = mode === 'dark' ? ' class="dark"' : '';
  const themes = Object.keys(palettes).filter(name => darkPalettes[name]);
  if (!themes.includes(config.theme)) themes.unshift(config.theme);
  const palette = resolvePalette(config.theme, config.palette, mode);
  let context;
  try {
    context = await browser.newContext({ viewport: config.viewport, locale: config.locale, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await context.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort());

    let css;
    const pages = [];
    const icons = new Set(iconNames); // every icon the schema allows, so a refilled page can name any of them
    const walk = value => { if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) { if (key === 'icon' && typeof item === 'string') icons.add(item); else walk(item); } };
    config.screens.forEach(screen => walk(screen.data));
    for (const screen of config.screens) {
      const page = await context.newPage();
      let pageError;
      page.on('pageerror', error => { pageError ??= error; });
      const background = config.screens.find(item => item.id === screen.background);
      await page.addInitScript(input => { window.vibePreview = input; }, { locale: config.locale, palette, workspace: config.workspace, screen, background, font, radius: meta.radius, mode });
      // Cold Vite transforms can take over 30s when several WebGL kits are built together.
      await page.goto(url, { waitUntil: 'load', timeout: 120000 });
      await page.locator(`[data-vibe-ready="${screen.id}"]`).waitFor({ timeout: 120000 }).catch(error => {
        throw new Error(`Screen ${screen.id}: ${(pageError ?? error).message}`, { cause: pageError ?? error });
      });
      if (await page.locator('.recharts-wrapper').count()) await page.locator('.recharts-surface').first().waitFor({ timeout: 10000 });
      await page.evaluate(async () => document.fonts.ready);
      await page.waitForFunction(() => [...document.querySelectorAll('[data-fx]')].every(element => element.dataset.fxReady || !element.getClientRects().length));
      if (previewPath) {
        const overlay = ['dialog', 'panel'].includes(screen.variant);
        if (!overlay) {
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width: config.viewport.width, height: Math.max(config.viewport.height, height) });
        }
        const lazy = await page.evaluate(async () => {
          const images = [...document.images];
          const lazy = [];
          await Promise.all(images.map((img, index) => {
            if (img.loading === 'lazy') {
              lazy.push(index);
              img.loading = 'eager';
            }
            return img.decode().catch(() => {});
          }));
          return lazy;
        });
        await page.screenshot({ path: join(previewPath, `${screen.id}.png`), fullPage: !overlay, animations: 'disabled', caret: 'hide', timeout: 120000 });
        await page.evaluate(indices => indices.forEach(index => { document.images[index].loading = 'lazy'; }), lazy);
        await page.setViewportSize(config.viewport);
      }
      // Annotate and serialize in one tick: React must not re-render between the two.
      const result = await page.evaluate(({ source, data, icons }) => {
        const unbound = data ? new Function(`return ${source}`)()(data) : [];
        // Charts render at a fixed pixel size. Give them a viewBox so they scale with their card.
        for (const wrapper of document.querySelectorAll('.recharts-wrapper')) {
          const svg = wrapper.querySelector('svg.recharts-surface');
          if (!svg) continue;
          const { width, height } = wrapper.getBoundingClientRect();
          svg.setAttribute('viewBox', `0 0 ${Math.round(width)} ${Math.round(height)}`);
          svg.removeAttribute('width');
          svg.removeAttribute('height');
          svg.setAttribute('style', 'width:100%;height:auto;display:block');
          wrapper.setAttribute('style', 'position:relative;width:100%;height:auto');
          wrapper.parentElement.setAttribute('style', 'width:100%;height:auto;overflow:visible');
          const holder = wrapper.closest('.recharts-responsive-container');
          if (holder) holder.setAttribute('style', 'width:100%;height:auto;min-width:0');
          const container = wrapper.closest('[data-slot="chart"]');
          if (container) container.style.height = 'auto';
        }
        // 3D scenes are mounted again by assets/fx.js in the exported page: ship the empty host, not this canvas.
        document.querySelectorAll('[data-fx]').forEach(stage => { stage.removeAttribute('data-fx-ready'); stage.querySelector('.fx-host')?.replaceChildren(); });
        const styles = [...document.querySelectorAll('style')].map(style => style.textContent).join('\n');
        const rootEl = document.getElementById('root');
        rootEl.querySelectorAll('[data-vibe-ready]').forEach(node => node.removeAttribute('data-vibe-ready'));
        rootEl.querySelectorAll('[style*="--sidebar-width"]').forEach(node => node.setAttribute('style', node.getAttribute('style').replace(/--header-height:[^;]*;?/, '')));
        const sprite = icons.map(name => { const holder = document.createElement('div'); holder.innerHTML = window.vibeIcon(name); return holder.querySelector('svg') ? `<template data-icon="${name}">${holder.querySelector('svg').innerHTML}</template>` : ''; }).join('\n');
        return { body: rootEl.innerHTML, styles, unbound, sprite };
      }, { source: annotate.toString(), data: screen.template === 'page' ? screen.data : null, icons: [...icons] });
      if (process.env.KIT_REPORT) console.log(`${screen.id}: ${result.unbound.length} text spots stay static`, result.unbound.slice(0, 12));
      if (pageError) throw new Error(`Screen ${screen.id}: ${pageError.message}`, { cause: pageError });
      css ??= result.styles;
      pages.push({ screen, body: result.body, sprite: result.sprite, data: screen.template === 'page' ? screen.data : undefined });
      await page.close();
    }
    const usesMedia = body => body.includes('data-media-kit');
    if (pages.some(page => usesMedia(page.body))) await cp(join(root, 'media-runtime.js'), join(out, 'assets', 'media.js'));

    // 3D hero scenes: one self-contained script (three.js and the effects, no external files) next to the pages.
    const usesFx = pages.some(page => usesEffects(page.body));
    if (usesFx) await writeFile(join(out, 'assets', 'fx.js'), await buildFx());

    // Photos: copy the ones the pages use next to the kit and point the markup at them.
    const photoFiles = new Set();
    for (const page of pages) {
      page.body = page.body.replace(/(["'(])\/photos\/([^"')\s]+)/g, (_, quote, file) => { photoFiles.add(file); return `${quote}assets/photos/${file}`; });
      for (const match of JSON.stringify(page.data ?? {}).matchAll(/"(?:photos\/)?([a-z0-9-]+\/[a-z0-9._-]+\.(?:webp|jpg|jpeg|png))"/g)) photoFiles.add(match[1]);
    }
    for (const file of photoFiles) {
      await mkdir(join(out, 'assets', 'photos', dirname(file)), { recursive: true });
      await cp(join(root, 'public', 'photos', file), join(out, 'assets', 'photos', file)).catch(() => console.warn(`missing photo ${file}`));
    }

    // Keep only the font faces of the chosen font, copy their files next to the page.
    const wanted = /-(latin|latin-ext|vietnamese)-\d+-normal\.woff2/;
    const families = [font, ...(config.workspace?.style === 'dense' ? Object.values(lookFonts) : [])];
    const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].map(match => match[0])
      .filter(face => families.some(family => face.includes(`"${family}"`) || face.includes(`'${family}'`)) && wanted.test(face))
      .map(face => face.replace(/,\s*url\([^)]*\.woff\)\s*format\(["']woff["']\)/g, ''));
    let fontCss = '';
    for (const face of faces) {
      const files = [...face.matchAll(/url\(["']?([^)"']+?\.woff2?)["']?\)/g)].map(match => match[1]);
      let rewritten = face;
      for (const file of files) {
        const source = join(root, file.startsWith('/') ? file.slice(1) : file);
        const name = basename(file.split('?')[0]);
        await cp(source.split('?')[0], join(out, 'assets', 'fonts', name)).catch(() => {});
        rewritten = rewritten.replaceAll(file, `./fonts/${name}`);
      }
      fontCss += `${rewritten}\n`;
    }
    const baseCss = css.replace(/@font-face\s*\{[^}]*\}/g, '').replace(/\/\*# sourceMappingURL=[^*]*\*\//g, '');
    await writeFile(join(out, 'assets', 'kit.js'), await readFile(join(root, 'kit-runtime.js'), 'utf8'));

    const title = config.workspace?.navigation?.[0] ? config.screens[0].data.app : 'Kit';
    const dense = config.workspace?.style === 'dense';
    const lookSelect = dense ? `<label>Phong cách <select data-kit="look">${Object.entries(looks).map(([name, value]) => `<option value="${name}"${name === (config.workspace?.look ?? 'classic') ? ' selected' : ''}>${value.title}</option>`).join('')}</select></label>` : '';
    const toolbar = `<details class="kit-toolbar" data-kit="toolbar"><summary>Tùy chọn mẫu</summary><div class="kit-toolbar-controls"><a href="index.html">Tất cả màn</a>${hasAdminPages(inputPath) ? '<a href="login.html">Quản trị</a>' : ''}<label>Theme <select data-kit="theme">${themes.map(name => `<option value="${name}"${name === config.theme ? ' selected' : ''}>${escapeHtml(themeMeta[name].title ?? name)}</option>`).join('')}</select></label>${lookSelect}<button type="button" data-kit="toggle-mode">Sáng / Tối</button></div></details>`;
    await mkdir(join(out, 'data'), { recursive: true });
    for (const { screen, body: lazyBody, data, sprite } of pages) {
      const body = lazyBody.replace('loading="lazy"', 'loading="eager" fetchpriority="high"');
      if (data) await writeFile(join(out, 'data', `${screen.id}.json`), `${JSON.stringify(data, null, 2)}\n`);
      const html = `<!doctype html>
<html lang="${config.locale}"${modeAttr} data-theme="${config.theme}" data-shell="${config.workspace?.shell ?? 'none'}" data-style="${config.workspace?.style ?? 'default'}" data-look="${config.workspace?.look ?? 'classic'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(screen.label)} · ${escapeHtml(title)}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="assets/kit.css">
</head>
<body>
<div id="root">
${pretty(body)}
</div>
${data ? `<div hidden id="kit-icons">${sprite}</div>\n<script type="application/json" id="kit-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n` : ''}${toolbar}
<script src="assets/kit.js"></script>
${usesMedia(body) ? '<script src="assets/media.js" defer></script>\n' : ''}
${usesEffects(body) ? '<script src="assets/fx.js" defer></script>\n' : ''}</body>
</html>
`;
      await writeFile(join(out, `${screen.id}.html`), html);
    }
    const cards = config.screens.map((screen, index) => `<a class="card" href="${screen.id}.html"><span class="thumb"><iframe src="${screen.id}.html" title="${escapeHtml(screen.label)}" loading="lazy" tabindex="-1" scrolling="no"></iframe></span><span class="meta"><b>${index + 1}. ${escapeHtml(screen.label)}</b><small>${escapeHtml(screen.id)} · ${screen.acceptance.join(', ')}</small></span></a>`).join('\n');
    await writeFile(join(out, 'index.html'), `<!doctype html>
<html lang="${config.locale}"${modeAttr} data-theme="${config.theme}" data-style="${config.workspace?.style ?? 'default'}" data-look="${config.workspace?.look ?? 'classic'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} · tất cả màn</title>
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="assets/kit.css">
<style>
body { margin: 0; padding: 2rem 1.25rem 5rem; color: var(--ink); font-family: var(--font-family), system-ui, sans-serif; }
main { max-width: 84rem; margin: 0 auto; }
h1 { margin: 0; font-size: 1.75rem; } main > p { max-width: 46rem; color: var(--muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)); gap: 1rem; margin-top: 1.5rem; }
.card { display: block; overflow: hidden; border: 1px solid var(--rule); border-radius: var(--radius); background: var(--panel); color: inherit; text-decoration: none; transition: border-color .15s, box-shadow .15s; }
.card:hover, .card:focus-visible { border-color: var(--accent); box-shadow: 0 6px 24px color-mix(in oklab, var(--accent) 22%, transparent); outline: none; }
.thumb { position: relative; display: block; aspect-ratio: 16 / 10; overflow: hidden; background: var(--canvas); border-bottom: 1px solid var(--rule); }
.thumb iframe { position: absolute; top: 0; left: 0; width: 1440px; height: 900px; border: 0; transform-origin: 0 0; transform: scale(var(--s, .25)); pointer-events: none; }
.meta { display: grid; gap: .15rem; padding: .7rem .9rem; } .meta small { color: var(--muted); }
</style>
</head>
<body>
<main>
<h1>${escapeHtml(title)}</h1>
<p>${config.screens.length} màn là trang HTML thật. Bấm một màn để mở; đổi theme, phong cách và chế độ sáng/tối ở thanh dưới, mọi màn đổi theo ngay. Màu nằm trong <code>assets/kit.css</code> (<code>--accent</code>, <code>--canvas</code>, ...).</p>
<div class="grid">
${cards}
</div>
</main>
${toolbar.replace('<a href="index.html">Tất cả màn</a>', '')}
<script src="assets/kit.js"></script>
<script>
const fit = () => document.querySelectorAll('.thumb').forEach(thumb => thumb.style.setProperty('--s', thumb.clientWidth / 1440));
fit(); addEventListener('resize', fit);
</script>
</body>
</html>
`);
    await writeFile(join(out, 'screens.json'), `${JSON.stringify({ theme: config.theme, mode, font, shell: config.workspace?.shell, style: config.workspace?.style, screens: config.screens.map(({ id, label, acceptance, currentNavigation }) => ({ id, label, acceptance, currentNavigation, file: `${id}.html` })) }, null, 2)}\n`);
    const runtime = await readFile(join(root, 'kit-runtime.js'), 'utf8');
    const usedText = [...pages.map(page => page.body + page.sprite), toolbar, runtime, usesFx ? await readFile(join(out, 'assets', 'fx.js'), 'utf8') : '', pages.some(page => usesMedia(page.body)) ? await readFile(join(out, 'assets', 'media.js'), 'utf8') : ''].join('\n');
    await writeFile(join(out, 'assets', 'kit.css'), `/* Generated by export-kit.mjs. Tokens first, then component styles. Edit tokens to restyle. */\n${tokenCss(themes)}\n\nhtml { --font-family: "${font}"; --radius: ${meta.radius}; }\n\n${fontCss}\n${purgeCss(baseCss, usedText)}\n${await readFile(join(root, 'kit-runtime.css'), 'utf8')}`);
    await writeAdminPages(inputPath, out, config);
    console.log(join(out, 'index.html'));
  } catch (error) {
    await rm(out, { recursive: true, force: true });
    throw error;
  } finally {
    await context?.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (![4, 5].includes(process.argv.length)) {
    console.error('Usage: node export-kit.mjs <kit.json> <new-output-directory> [preview-directory]');
    process.exitCode = 2;
  } else {
    let exporter;
    try {
      exporter = await openKitExporter();
      await exporter.exportKit(...process.argv.slice(2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    } finally {
      await exporter?.close();
    }
  }
}
