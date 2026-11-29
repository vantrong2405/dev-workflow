// Usage: node styles-gallery.mjs <out-dir>   (writes looks.json and themes.json, then render each)
// Same screen (expense overview) in every look with its paired theme, and in every gpq theme with the classic look.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { looks } from './looks.mjs';
import { darkPalettes } from './palettes.mjs';

const kit = JSON.parse(readFileSync(new URL('kits/expense.json', import.meta.url), 'utf8'));
const overview = kit.screens.find(screen => screen.id === 'fin-home');
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const base = { ...kit, screens: [overview] };
writeFileSync(join(out, 'looks.json'), JSON.stringify({ ...base, directions: Object.entries(looks).map(([id, value]) => ({ id, label: value.title, theme: value.theme, mode: value.mode, look: id, font: value.font })) }));
const themes = Object.keys(darkPalettes).filter(name => name.startsWith('fin-'));
writeFileSync(join(out, 'themes.json'), JSON.stringify({ ...base, directions: themes.map(id => ({ id, label: id, theme: id, look: 'classic', font: 'Inter' })) }));
