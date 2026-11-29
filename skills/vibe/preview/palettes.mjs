import { readFileSync } from 'node:fs';
import { contrast, fitContrast, hexToOklch, oklchToHex } from './color.mjs';
import { curated } from './palettes-curated.mjs';
import { gpq } from './palettes-fin.mjs';
import { contrastPairs } from './roles.mjs';

const tweakcn = JSON.parse(readFileSync(new URL('./palettes-tweakcn.json', import.meta.url), 'utf8'));
// Radix Colors light/dark scale values from dbdb85470547c7d34b9001f48fddb08ded335979.
const shared = {
  'on-accent': '#ffffff',
  success: '#193b2d',         // green 12
  'success-soft': '#e6f6eb', // green 3
  warning: '#4f3422',         // amber 12
  'warning-soft': '#fff7c2', // amber 3
  error: '#641723',          // red 12
  'error-soft': '#feebec',   // red 3
  'chart-secondary': '#5a7ca6',
  // Bright fills for progress bars and stars (Radix amber 9, red 9, green 9). Decorative, not text.
  'success-fill': '#30a46c',
  'warning-fill': '#ffc53d',
  'error-fill': '#e5484d',
};

export const palettes = {
  orange: {
    ...shared,
    panel: '#fefdfc',
    canvas: '#fcf9f6',
    ink: '#21201c',
    muted: '#63635e',
    rule: '#e2e1de',
    rail: '#f6eee7',
    'rail-text': '#3e332e',
    'rail-active': '#ffefd6',
    'rail-indicator': '#cc4e00',
    accent: '#cc4e00',
    'accent-ink': '#582d1d',
    'accent-soft': '#ffefd6',
  },
  blue: {
    ...shared,
    panel: '#fbfdff',
    canvas: '#f4faff',
    ink: '#1c2024',
    muted: '#60646c',
    rule: '#acd8fc',
    rail: '#111927',
    'rail-text': '#c2e6ff',
    'rail-active': '#003362',
    'rail-indicator': '#70b8ff',
    accent: '#0d74ce',
    'accent-ink': '#113264',
    'accent-soft': '#e6f4fe',
  },
  slate: {
    ...shared,
    panel: '#fbfdfc',
    canvas: '#eef1f0',
    ink: '#1a211e',
    muted: '#5f6563',
    rule: '#d7dad9',
    rail: '#272a29',
    'rail-text': '#eceeed',
    'rail-active': '#373b39',
    'rail-indicator': '#adf0d4',
    accent: '#1b5745',
    'accent-ink': '#1d3b31',
    'accent-soft': '#e6f7ed',
  },
};

// Radix recipes above; every tweakcn preset (see import-tweakcn.mjs) is added below.
export const themeMeta = {
  orange: { tags: ['radix'], title: 'Radix Orange', source: 'https://www.radix-ui.com/colors', font: 'Be Vietnam Pro', radius: '0.625rem', adjusted: [] },
  blue: { tags: ['radix'], title: 'Radix Blue', source: 'https://www.radix-ui.com/colors', font: 'Be Vietnam Pro', radius: '0.625rem', adjusted: [] },
  slate: { tags: ['radix'], title: 'Radix Slate', source: 'https://www.radix-ui.com/colors', font: 'Be Vietnam Pro', radius: '0.625rem', adjusted: [] },
};
for (const [name, { colors, ...meta }] of Object.entries(curated)) {
  const fitted = fitContrast({ ...shared, ...colors }, contrastPairs);
  palettes[name] = fitted.colors;
  themeMeta[name] = { ...meta, adjusted: fitted.adjusted };
}
for (const [name, { colors, ...meta }] of Object.entries(tweakcn)) {
  palettes[name] = { ...shared, ...colors };
  themeMeta[name] = { ...meta, tags: ['tweakcn'] };
}

// Dark mode: only themes that define a dark set. Status colors follow the Radix dark scales.
const sharedDark = {
  'on-accent': '#ffffff',
  success: '#86efac', 'success-soft': '#14301f',
  warning: '#fcd34d', 'warning-soft': '#3a2c0b',
  error: '#fca5a5', 'error-soft': '#3f1414',
  'chart-secondary': '#8aa4c8',
  'success-fill': '#30a46c', 'warning-fill': '#ffc53d', 'error-fill': '#e5484d',
};
export const darkPalettes = {};

for (const [name, { colors, dark, ...meta }] of Object.entries(gpq)) {
  const light = fitContrast({ ...shared, ...colors }, pairsFor({ ...shared, ...colors }));
  const night = fitContrast({ ...sharedDark, ...dark }, pairsFor({ ...sharedDark, ...dark }));
  palettes[name] = light.colors;
  darkPalettes[name] = night.colors;
  themeMeta[name] = { ...meta, adjusted: [...light.adjusted, ...night.adjusted.map(line => `dark ${line}`)], hasDark: true };
}

// Themes that ship only a light set get a derived night set: same hue and chroma as the accent, dark tinted
// surfaces, light text, accent lifted to a readable lightness, then contrast is fitted like every other theme.
const nightFamilies = Object.fromEntries(Object.entries(darkPalettes['fin-violet']).filter(([role]) => /^(violet|green|red|blue|amber)(-|$)/.test(role)));
function deriveDark(light) {
  const [, accentChroma, hue] = hexToOklch(light.accent);
  const tone = (l, c) => oklchToHex([l, Math.min(c, 0.2), hue]);
  const colors = {
    ...sharedDark, ...nightFamilies,
    canvas: tone(0.17, accentChroma * 0.12), panel: tone(0.21, accentChroma * 0.14), rail: tone(0.21, accentChroma * 0.14),
    ink: tone(0.9, 0.012), muted: tone(0.72, 0.02), rule: tone(0.31, accentChroma * 0.2),
    'rail-text': tone(0.9, 0.012), 'rail-active': tone(0.5, accentChroma), 'rail-active-text': '#ffffff',
    accent: tone(0.66, accentChroma), 'accent-ink': tone(0.8, accentChroma * 0.85), 'accent-soft': tone(0.26, accentChroma * 0.35),
    'rail-indicator': tone(0.7, accentChroma), 'on-accent': '#ffffff',
  };
  for (const role of Object.keys(light).filter(role => /^chart-\d$/.test(role))) {
    const [, chroma, chartHue] = hexToOklch(light[role]);
    colors[role] = oklchToHex([0.7, Math.min(chroma, 0.16), chartHue]);
  }
  return colors;
}
for (const name of Object.keys(palettes)) {
  if (darkPalettes[name]) continue;
  const raw = deriveDark(palettes[name]);
  const night = fitContrast(raw, pairsFor(raw));
  darkPalettes[name] = night.colors;
  themeMeta[name] = { ...themeMeta[name], hasDark: true, derivedDark: true };
}

// A theme with its own active-item text color checks that pair instead of rail-text on rail-active.
export function pairsFor(palette) {
  return palette['rail-active-text'] ? [...contrastPairs.filter(([a, b]) => !(a === 'rail-text' && b === 'rail-active')), ['rail-active-text', 'rail-active']] : contrastPairs;
}

export function resolvePalette(theme, colorOverrides, mode = 'light') {
  const base = mode === 'dark' ? darkPalettes[theme] : palettes[theme];
  if (!base) throw new Error(`Theme ${theme} has no ${mode} variant`);
  return { ...base, ...colorOverrides };
}

export function contrastFailures(palette) {
  return pairsFor(palette).flatMap(([foreground, background]) => {
    const ratio = contrast(palette[foreground], palette[background]);
    if (ratio === undefined) return [];
    if (ratio >= 4.5) return [];
    return [`${foreground} on ${background} has contrast ${ratio.toFixed(2)}:1. Use at least 4.5:1.`];
  });
}
