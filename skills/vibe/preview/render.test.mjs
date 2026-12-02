import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { mockupSchema } from './config.mjs';
import { palettes } from './palettes.mjs';

const example = JSON.parse(await readFile(new URL('./mockup.example.json', import.meta.url)));
// Includes cold Vite startup, screenshot capture and browser shutdown.
const renderTimeout = 240000;
const renderer = fileURLToPath(new URL('./render.mjs', import.meta.url));

test('the configuration rejects duplicate IDs, invalid data and unknown layouts', () => {
  const invalid = structuredClone(example);
  invalid.screens[1].id = invalid.screens[0].id;
  invalid.screens[2].data.fields[0].error = undefined;
  assert.throws(() => mockupSchema.parse(invalid), /Duplicate screen ID[\s\S]*field error/);

  invalid.screens[0].variant = 'custom';
  invalid.screens[0].data.html = '<b>Unexpected markup</b>';
  assert.throws(() => mockupSchema.parse(invalid), /variant[\s\S]*Unrecognized key/);

  const wrongBackground = structuredClone(example);
  wrongBackground.screens[1].background = wrongBackground.screens[2].id;
  assert.throws(() => mockupSchema.parse(wrongBackground), /Reference a list screen/);
});

test('bundled palettes and valid brand overrides pass contrast checks', () => {
  for (const theme of Object.keys(palettes)) {
    assert.equal(mockupSchema.parse({ ...example, theme }).theme, theme);
  }
  assert.throws(
    () => mockupSchema.parse({ ...example, theme: 'orange', palette: { accent: '#ffffff' } }),
    /on-accent on accent has contrast 1\.00:1/,
  );
  assert.throws(
    () => mockupSchema.parse({ ...example, palette: { ink: 'red' } }),
    /Invalid string/,
  );
});

test('every theme has a dark set that passes contrast, and looks are accepted', async () => {
  const { contrastFailures, darkPalettes, palettes } = await import('./palettes.mjs');
  const { lookNames } = await import('./looks.mjs');
  assert.deepEqual(Object.keys(palettes).filter(name => !darkPalettes[name]), [], 'every theme, designed or derived, has a night set');
  for (const [name, palette] of Object.entries(darkPalettes)) assert.deepEqual(contrastFailures(palette), [], `${name} dark contrast`);
  for (const theme of Object.keys(darkPalettes)) {
    assert.equal(mockupSchema.parse({ ...example, theme, mode: 'dark' }).mode, 'dark');
  }
  for (const look of lookNames) {
    assert.equal(mockupSchema.parse({ ...example, workspace: { ...example.workspace, style: 'dense', look } }).workspace.look, look);
  }
  assert.throws(() => mockupSchema.parse({ ...example, theme: 'no-such-theme', mode: 'dark' }));
  assert.throws(() => mockupSchema.parse({ ...example, workspace: { ...example.workspace, look: 'wobbly' } }), /look/);
});

test('the installed renderer captures all templates and preserves the approved image set', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'ak-vibe-test-'));
  try {
    const input = join(directory, 'mockup.json');
    const output = join(directory, 'images');
    const config = structuredClone(example);
    config.palette = { panel: '#ffffff' };
    const [list, detail, form] = config.screens;
    config.screens.push(
      { ...list, id: 'list-empty', variant: 'compact', scene: 'empty' },
      { ...detail, id: 'detail-page', variant: 'page', background: undefined },
      { ...form, id: 'form-page', variant: 'page', scene: 'default', background: undefined },
    );
    const bytes = JSON.stringify(config);
    await writeFile(input, bytes);
    const run = spawnSync(process.execPath, [renderer, input, output], { encoding: 'utf8', timeout: renderTimeout });
    assert.equal(run.status, 0, run.stderr || run.error?.message);
    const manifestPath = join(output, 'manifest.json');
    const manifestBytes = await readFile(manifestPath, 'utf8');
    const manifest = JSON.parse(manifestBytes);
    const hash = content => createHash('sha256').update(content).digest('hex');
    assert.equal(manifest.inputSha256, hash(bytes));
    assert.equal(manifest.palette.panel, config.palette.panel);
    assert.equal(manifest.palette.accent, palettes[config.theme].accent);
    assert.deepEqual(manifest.screens.map(screen => screen.id), config.screens.map(screen => screen.id));
    for (const screen of manifest.screens) {
      const png = await readFile(join(output, screen.file));
      assert.equal(png.toString('ascii', 1, 4), 'PNG');
      assert.equal(png.readUInt32BE(16), config.viewport.width);
      assert.equal(screen.sha256, hash(png));
    }

    const rerun = spawnSync(process.execPath, [renderer, input, output], { encoding: 'utf8', timeout: 10000 });
    assert.equal(rerun.status, 1);
    assert.match(rerun.stderr, /EEXIST/);
    assert.equal(await readFile(manifestPath, 'utf8'), manifestBytes);

    const mobile = { ...config, viewport: { width: 390, height: 550 }, screens: [list, form] };
    const mobileInput = join(directory, 'mobile.json');
    const mobileOutput = join(directory, 'mobile-images');
    await writeFile(mobileInput, JSON.stringify(mobile));
    const mobileRun = spawnSync(process.execPath, [renderer, mobileInput, mobileOutput], { encoding: 'utf8', timeout: renderTimeout });
    assert.equal(mobileRun.status, 0, mobileRun.stderr || mobileRun.error?.message);
    const formImage = await readFile(join(mobileOutput, `${form.id}.png`));
    assert.equal(formImage.readUInt32BE(20), mobile.viewport.height);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('directions render one contact sheet each plus a comparison sheet', async () => {
  const duplicate = { ...example, directions: [{ id: 'a', label: 'A', theme: 'claude' }, { id: 'a', label: 'B', theme: 'nature' }] };
  assert.throws(() => mockupSchema.parse(duplicate), /Duplicate direction ID/);

  const directory = await mkdtemp(join(tmpdir(), 'ak-vibe-directions-'));
  try {
    const config = {
      ...structuredClone(example),
      screens: example.screens.slice(0, 2),
      directions: [
        { id: 'warm', label: 'Ấm áp', theme: 'claude', shell: 'icon-hover' },
        { id: 'clean', label: 'Gọn gàng', theme: 'modern-minimal', font: 'Inter', shell: 'top-nav' },
      ],
    };
    const input = join(directory, 'mockup.json');
    const output = join(directory, 'images');
    await writeFile(input, JSON.stringify(config));
    const run = spawnSync(process.execPath, [renderer, input, output], { encoding: 'utf8', timeout: renderTimeout });
    assert.equal(run.status, 0, run.stderr || run.error?.message);
    const manifest = JSON.parse(await readFile(join(output, 'manifest.json'), 'utf8'));
    assert.deepEqual(manifest.directions.map(item => [item.id, item.font, item.shell]), [['warm', 'Be Vietnam Pro', 'icon-hover'], ['clean', 'Inter', 'top-nav']]);
    for (const file of [manifest.comparison.file, ...manifest.directions.flatMap(item => [item.sheet.file, ...item.screens.map(screen => screen.file)])]) {
      const png = await readFile(join(output, file));
      assert.equal(png.toString('ascii', 1, 4), 'PNG', file);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('domain kits validate and their page screens render', async () => {
  const { readdir } = await import('node:fs/promises');
  const kitDir = new URL('./kits/', import.meta.url);
  const kits = (await readdir(kitDir)).filter(name => name.endsWith('.json'));
  assert.ok(kits.length >= 2);
  for (const name of kits) {
    const kit = JSON.parse(await readFile(new URL(name, kitDir)));
    assert.ok(kit.screens.length >= 5, `${name} has at least five screens`);
    assert.equal(mockupSchema.parse(kit).screens.length, kit.screens.length, name);
  }
  const bad = JSON.parse(await readFile(new URL(kits[0], kitDir)));
  bad.screens[0].data.blocks.push({ block: 'products', columns: 3, items: [] });
  assert.throws(() => mockupSchema.parse(bad));

  const directory = await mkdtemp(join(tmpdir(), 'ak-vibe-kit-'));
  try {
    const kit = JSON.parse(await readFile(new URL(kits[0], kitDir)));
    kit.screens = kit.screens.slice(0, 2);
    const input = join(directory, 'kit.json');
    await writeFile(input, JSON.stringify(kit));
    const run = spawnSync(process.execPath, [renderer, input, join(directory, 'out')], { encoding: 'utf8', timeout: renderTimeout });
    assert.equal(run.status, 0, run.stderr || run.error?.message);
    const manifest = JSON.parse(await readFile(join(directory, 'out', 'manifest.json'), 'utf8'));
    assert.equal(manifest.screens.length, 2);
    assert.equal((await readFile(join(directory, 'out', manifest.sheet.file))).toString('ascii', 1, 4), 'PNG');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('a kit exports as real, offline HTML with themes, dark mode and fonts', async () => {
  const exporter = fileURLToPath(new URL('./export-kit.mjs', import.meta.url));
  const directory = await mkdtemp(join(tmpdir(), 'ak-vibe-export-'));
  try {
    const kit = JSON.parse(await readFile(new URL('./kits/expense.json', import.meta.url)));
    kit.screens = kit.screens.filter(screen => ['fin-home', 'fin-debts'].includes(screen.id));
    // Exercise optional WebGL export even when the sample dashboard uses a plain balance chart.
    const balance = kit.screens[0].data.blocks.flatMap(block => block.children ?? [block]).find(block => block.block === 'hero-balance');
    balance.effect = { kind: 'savings-coins' };
    kit.mode = 'dark';
    const input = join(directory, 'kit.json');
    await writeFile(input, JSON.stringify(kit));
    const run = spawnSync(process.execPath, [exporter, input, join(directory, 'out')], { encoding: 'utf8', timeout: renderTimeout });
    assert.equal(run.status, 0, run.stderr || run.error?.message);
    const html = await readFile(join(directory, 'out', `${kit.screens[0].id}.html`), 'utf8');
    assert.match(html, /<link rel="stylesheet" href="assets\/kit\.css">/);
    assert.match(html, /data-theme="fin-teal"/);
    assert.match(html, /<html[^>]+class="dark"/);
    assert.match(html, /<script src="assets\/fx\.js" defer>/);
    assert.doesNotMatch(html, /<script[^>]+(vite|@react-refresh)/);
    assert.match(html, /Hôm nay/);
    const css = await readFile(join(directory, 'out', 'assets', 'kit.css'), 'utf8');
    assert.match(css, /:root\[data-theme="fin-teal"\]\.dark/);
    assert.match(css, /--accent: #[0-9a-f]{6}/);
    assert.match(css, /@font-face/);
    assert.match(html, /data-look="soft"/);
    assert.match(html, /data-kit="look"/);
    assert.match(css, /Merriweather/);
    assert.doesNotMatch(css, /kit-enter|kit-progress/);
    assert.match(await readFile(join(directory, 'out', 'index.html'), 'utf8'), new RegExp(kit.screens[1].id));

    // Fill data: the page is a function of its data. Replace the rows and the title, rows repeat and cells follow.
    const tracker = kit.screens[1].id;
    const trackerHtml = await readFile(join(directory, 'out', `${tracker}.html`), 'utf8');
    assert.match(trackerHtml, /data-each="\$\.blocks\.0\.items"/);
    assert.match(trackerHtml, /data-bind="value"/);
    assert.deepEqual(JSON.parse(await readFile(join(directory, 'out', 'data', `${tracker}.json`), 'utf8')).blocks.length, kit.screens[1].data.blocks.length);
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    try {
      const page = await browser.newPage({ viewport: kit.viewport, reducedMotion: 'reduce', offline: true });
      await page.goto(`file://${join(directory, 'out', 'fin-home.html')}`);
      const preview = page.locator('details[data-kit="toolbar"]');
      await preview.locator('summary').click();
      assert.equal(await preview.locator('[data-kit="theme"]').isVisible(), true);
      await preview.locator('summary').click();
      assert.equal(await preview.locator('[data-kit="theme"]').isVisible(), false);
      const stage = page.locator('[data-fx="savings-coins"][data-fx-ready="1"]');
      await stage.waitFor();
      const bitmap = () => stage.locator('canvas').evaluate(canvas => canvas.toDataURL());
      const still = await bitmap();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await bitmap(), still);
      await page.goto(`file://${join(directory, 'out', `${tracker}.html`)}`);
      const before = await page.locator('tbody tr').count();
      await page.evaluate(() => {
        const data = structuredClone(window.Kit.data);
        const table = data.blocks.find(block => block.block === 'table');
        table.title = 'Dữ liệu mới';
        table.rows = [['Ví', '1₫', '2₫', '3%', '01/01', 'Đúng hạn'], ['Xe', '3₫', '9₫', '4%', '02/01', 'Sắp đến hạn']];
        window.Kit.render(data);
      });
      assert.ok(before >= 3);
      assert.equal(await page.locator('tbody tr').count(), 2);
      assert.equal(await page.locator('tbody tr').nth(1).locator('td').first().textContent().then(text => text.trim()), 'Xe');
      assert.equal(await page.locator('tbody tr').nth(1).locator('.status').getAttribute('data-tone'), 'warning');
      assert.equal((await page.locator('.panel-title h3').allTextContents()).includes('Dữ liệu mới'), true);
    } finally {
      await browser.close();
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('the icon rail opens on hover over the page, pins from the menu button, and hover never looks active', async () => {
  const exporter = fileURLToPath(new URL('./export-kit.mjs', import.meta.url));
  const directory = await mkdtemp(join(tmpdir(), 'ak-vibe-rail-'));
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const kit = JSON.parse(await readFile(new URL('./kits/expense.json', import.meta.url)));
    assert.equal(kit.workspace.shell, 'icon-hover');
    kit.screens = kit.screens.filter(screen => screen.id === 'fin-home');
    const input = join(directory, 'kit.json');
    await writeFile(input, JSON.stringify(kit));
    const run = spawnSync(process.execPath, [exporter, input, join(directory, 'out')], { encoding: 'utf8', timeout: renderTimeout });
    assert.equal(run.status, 0, run.stderr || run.error?.message);

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`file://${join(directory, 'out', 'fin-home.html')}`);
    const measure = () => page.evaluate(() => {
      const rail = document.querySelector('[data-slot="sidebar"]');
      return {
        state: rail.dataset.state,
        pinned: rail.dataset.pinned,
        panel: Math.round(rail.querySelector('[data-slot="sidebar-container"]').getBoundingClientRect().width),
        pageLeft: Math.round(document.querySelector('[data-slot="sidebar-inset"]').getBoundingClientRect().left),
      };
    });
    const until = (check, label) => page.waitForFunction(check, null, { timeout: 4000 }).catch(() => { throw new Error(`Timed out waiting for: ${label}`); });
    const widthIs = (min, max) => `(() => { const w = document.querySelector('[data-slot="sidebar-container"]').getBoundingClientRect().width; return w >= ${min} && w <= ${max}; })()`;

    // Collapsed at rest.
    let box = await measure();
    assert.equal(box.state, 'collapsed');
    assert.ok(box.panel <= 56, `rail starts as icons (${box.panel}px)`);
    const restLeft = box.pageLeft;

    // Hover opens it over the page without moving the page.
    await page.mouse.move(20, 200);
    await until(widthIs(200, 220), 'rail expands on hover');
    box = await measure();
    assert.equal(box.state, 'expanded');
    assert.equal(box.pageLeft, restLeft, 'hover must not push the page');

    // Hover is not the active look: one active item, the hovered one is tinted differently.
    await page.mouse.move(40, 202);
    const buttons = await page.evaluate(() => [...document.querySelectorAll('[data-slot="sidebar-menu-button"]')].map(button => ({ active: button.dataset.active === 'true', bg: getComputedStyle(button).backgroundColor, rect: button.getBoundingClientRect().toJSON() })));
    assert.equal(buttons.filter(button => button.active).length, 1);
    const hovered = buttons.find(button => !button.active && button.rect.top <= 202 && button.rect.bottom >= 202);
    assert.ok(hovered, 'a non-active item is under the pointer');
    assert.notEqual(hovered.bg, buttons.find(button => button.active).bg, 'hover differs from active');

    // Leaving closes it.
    await page.mouse.move(900, 500);
    await until(widthIs(40, 56), 'rail collapses on leave');

    // Keyboard focus opens it too.
    await page.locator('[data-slot="sidebar-menu-button"]').nth(1).focus();
    await until(widthIs(200, 220), 'rail expands on focus');
    await page.locator('body').click({ position: { x: 900, y: 500 } });
    await page.evaluate(() => document.activeElement.blur());
    await until(widthIs(40, 56), 'rail collapses when focus leaves');

    // The menu button pins it open and pushes the page; hover then has no effect; clicking again unpins.
    await page.locator('[data-sidebar="trigger"]').click();
    await until(widthIs(200, 220), 'rail pins open');
    await page.waitForFunction(left => document.querySelector('[data-slot="sidebar-inset"]').getBoundingClientRect().left > left + 100, restLeft, { timeout: 4000 });
    await page.mouse.move(20, 200);
    await page.mouse.move(900, 500);
    await page.waitForTimeout(700);
    box = await measure();
    assert.equal(box.state, 'expanded', 'a pinned rail ignores mouse leave');
    assert.equal(box.pinned, 'true');
    await page.locator('[data-sidebar="trigger"]').click();
    await until(widthIs(40, 56), 'rail unpins');
    await page.waitForFunction(left => Math.abs(document.querySelector('[data-slot="sidebar-inset"]').getBoundingClientRect().left - left) < 2, restLeft, { timeout: 4000 });
  } finally {
    await browser.close();
    await rm(directory, { recursive: true, force: true });
  }
});
