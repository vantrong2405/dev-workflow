// Palettes taken from the design tokens of github.com/Khoa-CNTT/GPQLTCTM4983 (src/app/globals.css),
// an expense-management app. Each theme has a light and a dark set. Values are the repo's HSL tokens
// ("h s% l%"), converted to Vibe roles. Only the visual language is reused, no code.
const light = {
  rose: { background: '0 0% 100%', nav: '0 0% 100%', foreground: '222.2 47.4% 11.2%', card: '0 0% 100%', primary: '346.8 77.2% 49.8%', primaryFg: '210 40% 98%', muted: '210 40% 96.1%', mutedFg: '215.4 16.3% 46.9%', border: '0 0% 89.8%', chart: ['12 76% 61%', '173 58% 39%', '197 37% 24%', '43 74% 66%', '27 87% 67%'] },
  blue: { background: '210 45% 98%', nav: '210 45% 96%', foreground: '215 35% 15%', card: '0 0% 100%', primary: '210 85% 45%', primaryFg: '0 0% 100%', muted: '200 30% 92%', mutedFg: '215 30% 40%', border: '210 35% 90%', chart: ['210 85% 55%', '195 75% 50%', '225 70% 55%', '180 65% 45%', '240 70% 60%'] },
  modern: { background: '210 40% 98%', nav: '210 40% 96%', foreground: '215.4 16.3% 20%', card: '210 40% 96%', primary: '346.8 77.2% 49.8%', primaryFg: '355.7 100% 97.3%', muted: '240 4.8% 95.9%', mutedFg: '240 3.8% 46.1%', border: '240 5.9% 90%', chart: ['346.8 77.2% 49.8%', '240 5.9% 50%', '215.4 16.3% 46.9%', '355.7 100% 67.3%', '240 5.9% 64%'] },
  amber: { background: '45 100% 98%', nav: '45 100% 96%', foreground: '35 25% 25%', card: '45 100% 96%', primary: '35 85% 65%', primaryFg: '35 25% 15%', muted: '35 30% 92%', mutedFg: '35 25% 45%', border: '35 30% 85%', chart: ['35 85% 65%', '30 75% 70%', '40 70% 75%', '25 65% 70%', '45 70% 75%'] },
};
const dark = {
  rose: { background: '220 8% 7%', nav: '206 14% 10%', foreground: '212.7 26.8% 83.9%', card: '206 14% 10%', primary: '345.3 82.7% 40.8%', primaryFg: '210 40% 98%', muted: '217.2 32.6% 17.5%', mutedFg: '215 20.2% 65.1%', border: '217.2 32.6% 17.5%', chart: ['220 70% 50%', '160 60% 45%', '30 80% 55%', '280 65% 60%', '340 75% 55%'] },
  blue: { background: '215 35% 10%', nav: '215 35% 12%', foreground: '210 40% 98%', card: '215 35% 14%', primary: '210 95% 50%', primaryFg: '0 0% 100%', muted: '215 35% 22%', mutedFg: '215 30% 70%', border: '215 35% 22%', chart: ['210 90% 65%', '195 80% 60%', '225 75% 65%', '180 70% 55%', '240 75% 70%'] },
  modern: { background: '240 10% 4%', nav: '240 10% 6%', foreground: '240 5% 96%', card: '240 10% 6%', primary: '346.8 77.2% 49.8%', primaryFg: '355.7 100% 97.3%', muted: '0 0% 15%', mutedFg: '240 5% 64.9%', border: '240 3.7% 15.9%', chart: ['346.8 77.2% 49.8%', '240 5% 65%', '215.4 16.3% 56.9%', '355.7 100% 77.3%', '240 5% 74%'] },
  amber: { background: '240 5.9% 10%', nav: '240 5.9% 12%', foreground: '35 15% 90%', card: '240 5.9% 14%', primary: '35 85% 65%', primaryFg: '35 25% 15%', muted: '35 25% 20%', mutedFg: '35 15% 65%', border: '35 25% 20%', chart: ['35 85% 65%', '30 75% 70%', '40 70% 75%', '25 65% 70%', '45 70% 75%'] },
};

// More themes in the same token structure, generated from one main color (hue + saturation).
// Neutrals follow the reference themes: slate text, near-white surfaces with a faint tint, tinted borders.
// Chart colors are the primary plus analogous and complementary hues.
const spread = (h, s) => [h, (h + 150) % 360, (h + 30) % 360, (h + 210) % 360, (h + 330) % 360].map((hue, index) => `${hue} ${index === 0 ? s : 62}% ${index % 2 ? 52 : 48}%`);
const family = {
  violet: { h: 262, s: 70, title: 'Violet' },
  indigo: { h: 231, s: 62, title: 'Indigo' },
  emerald: { h: 160, s: 78, l: 32, title: 'Emerald' },
  teal: { h: 178, s: 76, l: 30, title: 'Teal' },
  orange: { h: 24, s: 90, l: 44, title: 'Orange' },
  fuchsia: { h: 292, s: 70, title: 'Fuchsia' },
  slate: { h: 215, s: 22, l: 26, title: 'Slate' },
};
for (const [name, { h, s, l = 50 }] of Object.entries(family)) {
  const tint = name === 'slate' ? 8 : 26;
  light[name] = { background: `${h} ${tint}% 98%`, nav: `${h} ${tint}% 97%`, foreground: '222.2 47.4% 11.2%', card: '0 0% 100%', primary: `${h} ${s}% ${l}%`, primaryFg: '210 40% 98%', muted: `${h} ${tint}% 95%`, mutedFg: '215.4 16.3% 46.9%', border: `${h} ${tint - 8}% 90%`, chart: spread(h, s) };
  dark[name] = { background: `${h} 16% 7%`, nav: `${h} 15% 10%`, foreground: '212.7 26.8% 83.9%', card: `${h} 15% 10%`, primary: `${h} ${Math.min(s + 8, 90)}% ${Math.min(l + 12, 62)}%`, primaryFg: '210 40% 98%', muted: `${h} 22% 18%`, mutedFg: '215 20.2% 65.1%', border: `${h} 22% 18%`, chart: spread(h, s).map(color => color.replace(/(\d+)%$/, (_, n) => `${Math.min(Number(n) + 14, 68)}%`)) };
}

function hex(hsl) {
  const [h, s, l] = hsl.replaceAll('%', '').split(/[ ,]+/).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = n => {
    const k = (n + h / 30) % 12;
    return Math.round((l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const mix = (from, to, amount) => {
  const parse = value => value.slice(1).match(/../g).map(part => Number.parseInt(part, 16));
  const [a, b] = [parse(from), parse(to)];
  return `#${a.map((channel, index) => Math.round(channel * amount + b[index] * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
};

// Decorative hues used by KPI tiles and card chips (Tailwind 500 / 100 / 700). Dark mode tints them.
const hues = { violet: ['#8b5cf6', '#ede9fe', '#6d28d9'], green: ['#22c55e', '#dcfce7', '#15803d'], red: ['#ef4444', '#fee2e2', '#b91c1c'], blue: ['#3b82f6', '#dbeafe', '#1d4ed8'], amber: ['#f59e0b', '#fef3c7', '#b45309'] };
const lightHues = Object.fromEntries(Object.entries(hues).flatMap(([name, [fill, soft, ink]]) => [[name, fill], [`${name}-soft`, soft], [`${name}-ink`, ink]]));
const darkHues = (card) => Object.fromEntries(Object.entries(hues).flatMap(([name, [fill]]) => [[name, fill], [`${name}-soft`, mix(fill, card, 0.18)], [`${name}-ink`, mix(fill, '#ffffff', 0.55)]]));

function roles(token, mode) {
  const colors = Object.fromEntries(Object.entries({ background: token.background, nav: token.nav, foreground: token.foreground, card: token.card, primary: token.primary, primaryFg: token.primaryFg, muted: token.muted, mutedFg: token.mutedFg, border: token.border }).map(([key, value]) => [key, hex(value)]));
  const soft = mix(colors.primary, colors.card, mode === 'dark' ? 0.2 : 0.1);
  return {
    canvas: colors.background, panel: colors.card, ink: colors.foreground, muted: colors.mutedFg, rule: colors.border,
    rail: colors.nav, 'rail-text': colors.foreground, 'rail-active': colors.primary, 'rail-active-text': colors.primaryFg, 'rail-indicator': colors.primary,
    accent: colors.primary, 'on-accent': colors.primaryFg, 'accent-ink': colors.primary, 'accent-soft': soft,
    'chart-secondary': hex(token.chart[1]),
    'chart-1': hex(token.chart[0]), 'chart-2': hex(token.chart[1]), 'chart-3': hex(token.chart[2]), 'chart-4': hex(token.chart[3]), 'chart-5': hex(token.chart[4]),
    ...(mode === 'dark' ? darkHues(colors.card) : lightHues),
  };
}

const titles = { rose: 'Rose', blue: 'Blue', modern: 'Modern', amber: 'Amber', ...Object.fromEntries(Object.entries(family).map(([name, value]) => [name, value.title])) };
const original = new Set(['rose', 'blue', 'modern', 'amber']);
const warm = new Set(['rose', 'amber', 'orange', 'fuchsia']);
export const gpq = Object.fromEntries(Object.keys(light).map(name => [`fin-${name}`, {
  title: `Tài chính · ${titles[name]}`,
  designer: 'Phong cách ứng dụng tài chính gọn (tham khảo GPQLTCTM4983)',
  source: 'https://github.com/Khoa-CNTT/GPQLTCTM4983',
  mood: 'Bảng điều khiển tài chính: thẻ gọn, chip icon màu, nhấn bằng màu chính',
  tags: [name === 'slate' || name === 'modern' ? 'trung tính' : warm.has(name) ? 'ấm' : 'lạnh', 'chọn lọc', 'có chế độ tối'],
  usage: 'Nền trắng, thẻ viền mảnh, sidebar tô kín màu chính cho mục đang chọn, mỗi chỉ số một màu icon riêng.',
  bestFor: 'Ứng dụng tài chính, quản trị, bảng điều khiển dày dữ liệu.',
  avoid: 'Đừng dùng màu chính cho mọi thứ, giữ cho hành động và mục đang chọn.',
  font: 'Inter', radius: '0.6rem',
  colors: roles(light[name], 'light'),
  dark: roles(dark[name], 'dark'),
}]));
