import { z } from 'zod';
import { blockSchema } from './blocks.mjs';
import { iconNames, shells } from './shells.mjs';
import { logoMarkNames } from './logo-marks.mjs';
import { contrastFailures, darkPalettes, palettes, resolvePalette } from './palettes.mjs';
import { lookNames } from './looks.mjs';
import { fonts } from './roles.mjs';

const text = z.string().trim().min(1);
const tone = z.enum(['neutral', 'accent', 'success', 'warning']);
const metric = z.strictObject({ label: text, value: text, tone: tone.optional() });
const navItem = z.strictObject({
  label: text,
  current: z.boolean().optional(),
  icon: z.enum(iconNames).optional(),
  group: text.optional(),
  badge: text.optional(),
  href: text.optional(),
  children: z.array(z.strictObject({ label: text, current: z.boolean().optional() })).optional(),
});
const workspace = z.strictObject({
  mark: z.string().trim().min(1).max(4).optional(),
  // Brand logo: a geometric mark (see logo-marks.mjs) plus the app name as the wordmark.
  logo: z.strictObject({ mark: z.enum(logoMarkNames), word: text.optional() }).optional(),
  shell: z.enum(Object.keys(shells)).optional(),
  sidebar: z.enum(['expanded', 'collapsed']).optional(),
  // `dense` is the compact finance-dashboard look: filled active menu item, small cards, header actions.
  style: z.enum(['default', 'dense', 'market']).optional(),
  // CSS-only variation of the dense look (see looks.mjs). Ignored unless style is dense.
  look: z.enum(lookNames).optional(),
  user: z.strictObject({ name: text, email: text.optional() }).optional(),
  // market style only: the two-tier storefront header and footer.
  market: z.strictObject({ promo: text.optional(), menu: z.array(z.union([text, z.strictObject({ label: text, href: text.optional(), current: z.boolean().optional() })])).max(10), menuHref: text.optional(), home: text, cart: text.optional(), cartBadge: text.optional(), logoIcon: z.enum(iconNames).optional(), category: z.strictObject({ label: text, icon: z.enum(iconNames).optional() }).optional(), account: text.optional(), actions: z.array(z.strictObject({ icon: z.enum(iconNames), label: text, href: text.optional(), badge: text.optional() })).max(4).optional(), blurb: text.optional(), footer: z.array(z.strictObject({ title: text, links: z.array(text).min(1).max(7) })).max(4).optional() }).optional(),
  // dense style: a search box, a quick-add button and a period switch in the header (instead of header icons).
  header: z.strictObject({ search: text, quick: z.strictObject({ label: text, icon: z.enum(iconNames) }), period: text, bell: text.optional() }).optional(),
  navigation: z.array(navItem).min(1),
  // Top-nav shells only: search box and icon buttons (cart, account) in the header.
  search: text.optional(),
  actions: z.array(z.strictObject({ icon: z.enum(iconNames), label: text, badge: text.optional(), text: text.optional(), alert: z.boolean().optional() })).max(5).optional(),
});
const localizedActions = z.strictObject({ primary: text.optional(), secondary: text.optional() });
const frame = z.strictObject({
  app: text,
  title: text,
  description: text.optional(),
  actions: localizedActions.optional(),
});
const common = {
  id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  label: text,
  acceptance: z.array(z.string().regex(/^AC-\d+$/)).min(1),
  currentNavigation: text.optional(),
};
const listData = frame.extend({
  columns: z.array(text).min(1),
  rows: z.array(z.array(text)),
  filters: z.array(text).optional(),
  search: text.optional(),
  rowAction: text.optional(),
  emptyMessage: text.optional(),
  summary: z.array(metric).min(1).max(4).optional(),
  statusColumn: z.number().int().min(0).optional(),
  statusTones: z.record(text, tone).optional(),
}).superRefine(({ columns, rows, statusColumn, emptyMessage }, ctx) => {
  if (statusColumn !== undefined && statusColumn >= columns.length) {
    ctx.addIssue({ code: 'custom', path: ['statusColumn'], message: 'Choose a column in the table' });
  }
  if (rows.length === 0 && !emptyMessage) {
    ctx.addIssue({ code: 'custom', path: ['emptyMessage'], message: 'Supply localized empty-state text' });
  }
  rows.forEach((row, index) => {
    if (row.length !== columns.length) {
      ctx.addIssue({ code: 'custom', path: ['rows', index], message: 'Expected one cell per column' });
    }
  });
});
const detailData = frame.extend({
  fields: z.array(z.strictObject({ label: text, value: text })).min(1),
  status: text.optional(),
  statusTone: tone.optional(),
  dismissLabel: text.optional(),
});
const field = z.strictObject({
  label: text,
  kind: z.enum(['input', 'textarea', 'select']),
  value: z.string().optional(),
  options: z.array(text).min(1).optional(),
  error: text.optional(),
}).superRefine(({ kind, options, value }, ctx) => {
  if (kind === 'select' && (!options || (value !== undefined && !options.includes(value)))) {
    ctx.addIssue({ code: 'custom', path: ['options'], message: 'Supply choices including the selected value' });
  }
});
const formData = frame.extend({ fields: z.array(field).min(1), dismissLabel: text.optional() });
const count = z.number().int().min(0);
const dashboardData = frame.extend({
  metrics: z.array(metric.extend({ context: text, trend: text.optional() })).min(1).max(4),
  activity: z.strictObject({
    title: text,
    description: text,
    incomingLabel: text,
    outgoingLabel: text,
    data: z.array(z.strictObject({ day: text, incoming: count, outgoing: count })).min(2).max(14),
  }),
  queue: z.strictObject({
    title: text,
    description: text,
    groups: z.array(z.strictObject({ label: text, count })).min(1).max(5),
  }),
  orders: listData,
});
const pageData = z.strictObject({ app: text, title: text.optional(), blocks: z.array(blockSchema).min(1) });
const screen = z.discriminatedUnion('template', [
  z.strictObject({ ...common, template: z.literal('list'), variant: z.enum(['comfortable', 'compact']), scene: z.enum(['default', 'empty']), data: listData }),
  z.strictObject({ ...common, template: z.literal('detail'), variant: z.enum(['panel', 'page']), scene: z.literal('default'), background: common.id.optional(), data: detailData }),
  z.strictObject({ ...common, template: z.literal('form'), variant: z.enum(['dialog', 'page']), scene: z.enum(['default', 'invalid']), background: common.id.optional(), data: formData }),
  z.strictObject({ ...common, template: z.literal('page'), variant: z.literal('default'), scene: z.literal('default'), data: pageData }),
  z.strictObject({ ...common, template: z.literal('dashboard'), variant: z.literal('overview'), scene: z.literal('default'), data: dashboardData }),
]);

const roleNames = [...new Set(Object.values(palettes).flatMap(Object.keys))];
const paletteOverride = z.strictObject(Object.fromEntries(
  roleNames.map(role => [role, z.string().regex(/^#[0-9a-f]{6}$/i).optional()]),
));
const mode = z.enum(['light', 'dark']);
// A design direction renders every screen with its own theme, font and shell, plus one contact sheet.
const direction = z.strictObject({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  label: text,
  theme: z.enum(Object.keys(palettes)),
  mode: mode.optional(),
  palette: paletteOverride.optional(),
  font: z.enum(fonts).optional(),
  shell: z.enum(Object.keys(shells)).optional(),
  look: z.enum(lookNames).optional(),
});

export const mockupSchema = z.strictObject({
  version: z.literal(1),
  locale: z.string().regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/),
  theme: z.enum(Object.keys(palettes)),
  mode: mode.optional(),
  palette: paletteOverride.optional(),
  font: z.enum(fonts).optional(),
  directions: z.array(direction).min(2).max(12).optional(),
  workspace: workspace.optional(),
  viewport: z.strictObject({ width: z.number().int().min(320).max(2560), height: z.number().int().min(480).max(2160) }),
  screens: z.array(screen).min(1),
}).superRefine(({ theme, mode: themeMode, palette, directions, workspace, screens }, ctx) => {
  const check = (name, kind, overrides, path) => {
    if (kind === 'dark' && !darkPalettes[name]) {
      ctx.addIssue({ code: 'custom', path, message: `Theme ${name} has no dark variant` });
      return;
    }
    for (const message of contrastFailures(resolvePalette(name, overrides, kind))) ctx.addIssue({ code: 'custom', path, message });
  };
  check(theme, themeMode ?? 'light', palette, ['palette']);
  directions?.forEach((item, index) => {
    check(item.theme, item.mode ?? themeMode ?? 'light', item.palette, ['directions', index, 'palette']);
    if (directions.findIndex(other => other.id === item.id) !== index) {
      ctx.addIssue({ code: 'custom', path: ['directions', index, 'id'], message: 'Duplicate direction ID' });
    }
  });
  const ids = new Set();
  screens.forEach(({ id, template, variant, scene, data, background, currentNavigation }, index) => {
    if (ids.has(id)) ctx.addIssue({ code: 'custom', path: ['screens', index, 'id'], message: 'Duplicate screen ID' });
    ids.add(id);
    if (currentNavigation && !workspace?.navigation.some(item => item.label === currentNavigation)) {
      ctx.addIssue({ code: 'custom', path: ['screens', index, 'currentNavigation'], message: 'Choose a label from the workspace navigation' });
    }
    if (background && (!['panel', 'dialog'].includes(variant) || !screens.some(screen => screen.id === background && screen.template === 'list'))) {
      ctx.addIssue({ code: 'custom', path: ['screens', index, 'background'], message: 'Reference a list screen from a panel or dialog' });
    }
    if (template === 'form' && scene === 'invalid' && !data.fields.some(field => field.error)) {
      ctx.addIssue({ code: 'custom', path: ['screens', index, 'data', 'fields'], message: 'Supply at least one field error for the invalid scene' });
    }
    if (template === 'list' && scene === 'empty' && data.rows.length > 0 && !data.emptyMessage) {
      ctx.addIssue({ code: 'custom', path: ['screens', index, 'data', 'emptyMessage'], message: 'Supply localized empty-state text' });
    }
  });
});
