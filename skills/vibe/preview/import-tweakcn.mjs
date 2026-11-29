// Usage: node import-tweakcn.mjs [registry.json | URL] > palettes-tweakcn.json
// Converts tweakcn presets (https://tweakcn.com) to Vibe roles. Source hues and chroma are kept.
// Text pairs below WCAG 4.5:1 are fixed by fitContrast (lightness only) and logged in `adjusted`.
import { readFile } from 'node:fs/promises';
import { fitContrast, oklchToHex, parseOklch } from './color.mjs';
import { contrastPairs, fonts } from './roles.mjs';

const source = process.argv[2] ?? 'https://tweakcn.com/r/themes/registry.json';
const registry = JSON.parse(source.startsWith('http') ? await (await fetch(source)).text() : await readFile(source, 'utf8'));

const roles = {
  panel: 'card', canvas: 'background', ink: 'foreground', muted: 'muted-foreground', rule: 'border',
  rail: 'sidebar', 'rail-text': 'sidebar-foreground', 'rail-active': 'sidebar-accent',
  'rail-indicator': 'sidebar-primary', accent: 'primary', 'on-accent': 'primary-foreground',
  'accent-ink': 'accent-foreground', 'accent-soft': 'accent',
};
const distance = ([l1, c1, h1], [l2, c2, h2]) => {
  const [a1, b1, a2, b2] = [c1 * Math.cos(h1 * Math.PI / 180), c1 * Math.sin(h1 * Math.PI / 180), c2 * Math.cos(h2 * Math.PI / 180), c2 * Math.sin(h2 * Math.PI / 180)];
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
};

function convert(item) {
  const vars = { ...item.cssVars.theme, ...item.cssVars.light };
  const lch = Object.fromEntries(Object.entries(roles).map(([role, token]) => [role, parseOklch(vars[token])]));
  // Second chart series: the chart color farthest from the primary.
  const charts = [1, 2, 3, 4, 5].map(n => parseOklch(vars[`chart-${n}`]));
  lch['chart-secondary'] = charts.reduce((best, next) => (distance(next, lch.accent) > distance(best, lch.accent) ? next : best));

  const { colors, adjusted } = fitContrast(Object.fromEntries(Object.entries(lch).map(([role, value]) => [role, oklchToHex(value)])), contrastPairs);
  const family = (vars['font-sans'] ?? '').split(',')[0].replaceAll('"', '').trim();
  return {
    title: item.title,
    source: `https://tweakcn.com/r/themes/${item.name}.json`,
    font: fonts.includes(family) ? family : 'Be Vietnam Pro',
    sourceFont: family,
    radius: vars.radius ?? '0.625rem',
    colors,
    adjusted,
  };
}

// Only calm presets that suit business screens. Skipped: novelty fonts (notebook, perpetuity),
// neon or brutalist looks (cyberpunk, neo-brutalism, retro-arcade, doom-64) and near-duplicates.
const keep = [
  'modern-minimal', 'clean-slate', 'claude', 'caffeine', 'nature', 'sage-garden', 'mocha-mousse',
  'amber-minimal', 'violet-bloom', 'starry-night', 'tangerine', 'ocean-breeze',
];
const output = Object.fromEntries(registry.items.filter(item => keep.includes(item.name)).map(item => [item.name, convert(item)]));
process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
