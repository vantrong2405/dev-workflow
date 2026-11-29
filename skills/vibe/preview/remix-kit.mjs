// Pick a template, change a few things, get a site.
//   node remix-kit.mjs --list                                   every kit: brand, screens, shell, theme
//   node remix-kit.mjs <kit> <out-dir> [options]                copy the kit with changes and export it as HTML
//   node remix-kit.mjs <kit> <out.json> --json [options]        only write the changed kit JSON
// Options: --app "Tên mới"  --theme <theme>  --look <look>  --mode light|dark  --font "<font>"  --shell <shell>  --sidebar expanded|collapsed
// The kit JSON stays the source of truth: edit its `data` blocks to put real content in, then export again.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mockupSchema } from './config.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const kitFile = name => join(here, 'kits', `${name.replace(/\.json$/, '')}.json`);
const args = process.argv.slice(2);

if (args[0] === '--list' || args.length === 0) {
  const names = readdirSync(join(here, 'kits')).filter(name => name.endsWith('.json')).map(name => basename(name, '.json')).sort();
  console.log('kit'.padEnd(10), 'brand'.padEnd(16), 'screens', 'style'.padEnd(8), 'shell'.padEnd(11), 'theme');
  for (const name of names) {
    const kit = JSON.parse(readFileSync(kitFile(name), 'utf8'));
    console.log(name.padEnd(10), String(kit.screens[0].data.app).padEnd(16), String(kit.screens.length).padEnd(7), String(kit.workspace?.style ?? 'default').padEnd(8), String(kit.workspace?.shell ?? '-').padEnd(11), kit.theme + (kit.workspace?.look ? ` / ${kit.workspace.look}` : ''));
  }
  process.exit(0);
}

const flags = {};
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith('--')) positional.push(args[i]);
  else if (args[i] === '--json') flags.json = true;
  else flags[args[i].slice(2)] = args[++i];
}
const [name, target] = positional;
if (!name || !target) { console.error('Usage: node remix-kit.mjs <kit> <out-dir|out.json> [--json] [--app --theme --look --mode --font --shell --sidebar]'); process.exit(2); }

const kit = JSON.parse(readFileSync(kitFile(name), 'utf8'));
if (flags.theme) kit.theme = flags.theme;
if (flags.mode) kit.mode = flags.mode;
if (flags.font) kit.font = flags.font;
kit.workspace ??= {};
if (flags.look) kit.workspace.look = flags.look;
if (flags.shell) kit.workspace.shell = flags.shell;
if (flags.sidebar) kit.workspace.sidebar = flags.sidebar;
if (flags.app) {
  const old = kit.screens[0].data.app;
  for (const screen of kit.screens) screen.data.app = flags.app;
  kit.workspace.mark = [...flags.app][0].toUpperCase();
  // Any other place the old brand name appears in plain text (footers, hero copy) is replaced too.
  const text = JSON.stringify(kit).split(old).join(flags.app);
  Object.assign(kit, JSON.parse(text));
}
mockupSchema.parse(kit); // fail early with a readable message when a value is not allowed

if (flags.json) { writeFileSync(resolve(target), `${JSON.stringify(kit, null, 2)}\n`); console.log(resolve(target)); process.exit(0); }
const tmp = join(mkdtempSync(join(tmpdir(), 'ak-remix-')), `${name}.json`);
writeFileSync(tmp, JSON.stringify(kit));
const result = spawnSync(process.execPath, [join(here, 'export-kit.mjs'), tmp, resolve(target)], { stdio: 'inherit' });
process.exit(result.status ?? 1);
