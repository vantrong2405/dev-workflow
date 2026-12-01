import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mockupSchema } from './config.mjs';
import { resolvePalette, themeMeta } from './palettes.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const escape = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function renderScreen(context, url, config, look, screen, directory) {
  const page = await context.newPage();
  let pageError;
  page.on('pageerror', error => { pageError ??= error; });
  try {
    const { locale } = config;
    const { palette, workspace, font, radius, mode } = look;
    const background = config.screens.find(item => item.id === screen.background);
    await page.addInitScript(input => { window.vibePreview = input; }, { locale, palette, workspace, screen, background, font, radius, mode });
    // Cold Vite transforms can take over 30s when several WebGL kits are built together.
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    await page.locator(`[data-vibe-ready="${screen.id}"]`).waitFor({ timeout: 60000 });
    const overlay = ['dialog', 'panel'].includes(screen.variant);
    if (overlay) {
      await page.getByRole('dialog').waitFor({ timeout: 10000 });
    }
    if (screen.template === 'dashboard') {
      await page.locator('.recharts-area-area').first().waitFor({ timeout: 10000 });
    }
    const fontReady = await page.evaluate(async family => {
      await document.fonts.ready;
      return [...document.fonts].some(item => item.family.includes(family) && item.status === 'loaded');
    }, font);
    if (!fontReady) throw new Error(`The local ${font} font did not load`);
    if (!overlay) {
      // Let the fixed-height sidebar span the whole captured page.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: config.viewport.width, height: Math.max(config.viewport.height, height) });
    }
    // 3D hero scenes draw a still frame (reduced motion) and flag themselves ready.
    await page.waitForFunction(() => [...document.querySelectorAll('[data-fx]')].every(element => element.dataset.fxReady || !element.getClientRects().length));
    // Photos are loading="lazy": after the viewport grew to the full page, wait until every one has decoded.
    await page.evaluate(() => Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); })));
    const name = `${screen.id}.png`;
    const png = await page.screenshot({ path: join(directory, name), fullPage: !overlay, animations: 'disabled', caret: 'hide', timeout: 120000 });
    if (pageError) throw pageError;
    return { id: screen.id, label: screen.label, template: screen.template, variant: screen.variant, scene: screen.scene, acceptance: screen.acceptance, file: name, sha256: sha256(png), png };
  } catch (error) {
    throw new Error(`Screen ${screen.id}: ${(pageError ?? error).message}`, { cause: error });
  } finally {
    await page.close();
  }
}

// One image with every panel in a grid: fewer images to send and review.
async function renderSheet(browser, { title, subtitle, swatches = [], panels, viewport }, path) {
  const columns = panels.length <= 2 ? panels.length : panels.length === 4 ? 2 : 3;
  const panelWidth = 560;
  const page = await browser.newPage({ viewport: { width: columns * panelWidth + (columns + 1) * 24, height: 600 }, deviceScaleFactor: 1 });
  try {
    const figures = panels.map(({ png, caption, detail }) => `
      <figure><img src="data:image/png;base64,${png.toString('base64')}" alt="">
      <figcaption><b>${escape(caption)}</b><span>${escape(detail)}</span></figcaption></figure>`).join('');
    const chips = swatches.map(([role, hex]) => `<span><i style="background:${hex}"></i>${escape(role)} ${hex}</span>`).join('');
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
      body { margin: 0; padding: 24px; background: #f5f5f4; color: #1c1917; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; }
      header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px; margin-bottom: 18px; }
      h1 { margin: 0; font-size: 22px; } header p { margin: 0; color: #57534e; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; width: 100%; font-size: 12px; color: #44403c; }
      .chips span { display: flex; align-items: center; gap: 5px; padding: 3px 8px; background: #fff; border-radius: 999px; }
      .chips i { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgb(0 0 0 / .1); }
      .grid { display: grid; grid-template-columns: repeat(${columns}, ${panelWidth}px); gap: 24px; }
      figure { margin: 0; background: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgb(0 0 0 / .08); }
      img { display: block; width: 100%; aspect-ratio: ${viewport.width} / ${viewport.height}; object-fit: cover; object-position: top; }
      figcaption { display: grid; gap: 2px; padding: 10px 12px; border-top: 1px solid #e7e5e4; }
      figcaption span { color: #78716c; font-size: 12px; }
    </style></head><body><header><h1>${escape(title)}</h1><p>${escape(subtitle)}</p><div class="chips">${chips}</div></header>
    <div class="grid">${figures}</div></body></html>`, { waitUntil: 'load' });
    const png = await page.screenshot({ path, fullPage: true });
    return sha256(png);
  } finally {
    await page.close();
  }
}

function looks(config) {
  const directions = config.directions ?? [{ id: 'default', label: themeMeta[config.theme].title ?? config.theme, theme: config.theme, palette: config.palette }];
  return directions.map(direction => {
    const meta = themeMeta[direction.theme];
    const shell = direction.shell ?? config.workspace?.shell;
    return {
      ...direction,
      mode: direction.mode ?? config.mode ?? 'light',
      palette: resolvePalette(direction.theme, direction.palette, direction.mode ?? config.mode ?? 'light'),
      font: direction.font ?? config.font ?? meta.font,
      radius: meta.radius,
      shell,
      look: direction.look ?? config.workspace?.look,
      workspace: config.workspace && { ...config.workspace, shell, look: direction.look ?? config.workspace.look },
    };
  });
}

const swatchesOf = palette => ['accent', 'accent-soft', 'chart-secondary', 'canvas', 'panel', 'rail', 'ink'].map(role => [role, palette[role]]);
const strip = ({ png, ...screen }) => screen;

async function render(inputPath, outputPath) {
  const input = await readFile(inputPath);
  const config = mockupSchema.parse(JSON.parse(input));
  const directory = resolve(outputPath);
  await mkdir(dirname(directory), { recursive: true });
  await mkdir(directory);

  let server;
  let browser;
  const cacheDir = await mkdtemp(join(tmpdir(), 'ak-render-vite-'));
  try {
    server = await createServer({ root, cacheDir, server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen();
    const { port } = server.httpServer.address();
    const url = `http://127.0.0.1:${port}/`;
    browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const context = await browser.newContext({ viewport: config.viewport, locale: config.locale, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await context.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort());

    const results = [];
    for (const look of looks(config)) {
      const folder = config.directions ? join(directory, look.id) : directory;
      await mkdir(folder, { recursive: true });
      const screens = [];
      for (const screen of config.screens) {
        screens.push(await renderScreen(context, url, config, look, screen, folder));
      }
      const sheetFile = config.directions ? `sheet-${look.id}.png` : 'sheet.png';
      const sheetSha = await renderSheet(browser, {
        title: look.label,
        subtitle: [look.theme, look.font, look.shell, look.look].filter(Boolean).join(' · '),
        swatches: swatchesOf(look.palette),
        panels: screens.map(screen => ({ png: screen.png, caption: screen.label, detail: `${screen.id} · ${screen.acceptance.join(', ')}` })),
        viewport: config.viewport,
      }, join(directory, sheetFile));
      results.push({ look, screens, sheet: { file: sheetFile, sha256: sheetSha } });
    }

    let manifest;
    if (config.directions) {
      const comparisonSha = await renderSheet(browser, {
        title: 'So sánh hướng thiết kế',
        subtitle: config.screens[0].label,
        panels: results.map(({ look, screens }) => ({ png: screens[0].png, caption: `${look.id} · ${look.label}`, detail: [look.theme, look.font, look.shell, look.look].filter(Boolean).join(' · ') })),
        viewport: config.viewport,
      }, join(directory, 'directions.png'));
      manifest = {
        version: 1, inputSha256: sha256(input), locale: config.locale, viewport: config.viewport,
        comparison: { file: 'directions.png', sha256: comparisonSha },
        directions: results.map(({ look, screens, sheet }) => ({
          id: look.id, label: look.label, theme: look.theme, font: look.font, shell: look.shell, palette: look.palette, sheet,
          screens: screens.map(screen => ({ ...strip(screen), file: `${look.id}/${screen.file}` })),
        })),
      };
    } else {
      const [{ look, screens, sheet }] = results;
      manifest = { version: 1, inputSha256: sha256(input), locale: config.locale, theme: config.theme, font: look.font, palette: look.palette, viewport: config.viewport, sheet, screens: screens.map(strip) };
    }
    await writeFile(join(directory, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(join(directory, 'manifest.json'));
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  } finally {
    await Promise.allSettled([browser?.close(), server?.close()]);
    await rm(cacheDir, { recursive: true, force: true });
  }
}

if (process.argv.length !== 4) {
  console.error('Usage: node render.mjs <mockup.json> <new-output-directory>');
  process.exitCode = 2;
} else {
  try {
    await render(process.argv[2], process.argv[3]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
