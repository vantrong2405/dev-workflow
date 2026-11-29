// Framework-neutral UI blocks. A `page` screen is a list of these blocks with fixture data.
// The renderer draws them with shadcn/ui-style components and theme tokens only, so an AI (or a
// person) can rebuild the same screen in React, Vue or Nuxt from this JSON plus the rendered image.
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { financeBlocks } from './finance.mjs';
import { marketBlocks } from './market.mjs';
import { travelBlocks } from './travel.mjs';
import { consumerBlocks } from './consumer.mjs';
import { workBlocks } from './work.mjs';
import { projectBlocks } from './project.mjs';
import { fxBackdropSchema, fxBlocks } from './fx.mjs';
import { siteBlocks } from './site.mjs';
import { pressBlocks } from './press.mjs';
import { careBlocks } from './care.mjs';
import { listingBlocks } from './listing.mjs';
import { musicBlocks } from './music.mjs';
import { mediaBlocks } from './media.mjs';
import { lingoBlocks } from './lingo.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const tone = z.enum(['neutral', 'accent', 'success', 'warning', 'error']);
const imageTone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const hue = z.enum(['violet', 'green', 'red', 'blue', 'amber']);
// Optional card header: tinted icon chip, a small legend and a range selector (dense dashboards).
const panel = {
  icon: icon.optional(),
  hue: hue.optional(),
  range: text.optional(),
  legend: z.array(z.strictObject({ label: text, hue })).max(4).optional(),
};
const action = z.strictObject({ label: text, icon: icon.optional(), variant: z.enum(['primary', 'outline', 'ghost']).optional() });
const field = z.strictObject({
  label: text,
  kind: z.enum(['input', 'textarea', 'select', 'check']),
  value: z.string().optional(),
  placeholder: z.string().optional(),
  options: z.array(text).optional(),
  hint: z.string().optional(),
  error: z.string().optional(),
  span: z.union([z.literal(1), z.literal(2)]).optional(),
});

const heading = z.strictObject({ block: z.literal('heading'), title: text, description: text.optional(), actions: z.array(action).max(3).optional(), effect: fxBackdropSchema.optional() });
const hero = z.strictObject({ block: z.literal('hero'), eyebrow: text.optional(), title: text, description: text, primary: text.optional(), secondary: text.optional(), icon: icon.optional(), tone: imageTone.optional(), effect: fxBackdropSchema.optional() });
const chips = z.strictObject({ block: z.literal('chips'), items: z.array(text).min(2).max(10), active: z.number().int().min(0).optional() });
const tabs = z.strictObject({ block: z.literal('tabs'), items: z.array(text).min(2).max(6), active: z.number().int().min(0).optional() });
const stats = z.strictObject({
  block: z.literal('stats'),
  // tile: compact card with colored icon chip, watermark icon and a small badge. plain: label, value, trend.
  variant: z.enum(['tile', 'plain']).optional(),
  items: z.array(z.strictObject({
    label: text, value: text, trend: text.optional(), hint: text.optional(), badge: text.optional(),
    icon: icon.optional(), tone: tone.optional(), hue: hue.optional(), effect: fxBackdropSchema.optional(),
  })).min(2).max(5),
});
const chart = z.strictObject({
  block: z.literal('chart'),
  title: text,
  description: text.optional(),
  ...panel,
  kind: z.enum(['area', 'bar', 'donut']),
  stacked: z.boolean().optional(),
  // donut only: text in the hole, for example the total.
  center: z.strictObject({ label: text, value: text }).optional(),
  series: z.array(z.strictObject({ key: text, label: text, hue: hue.optional() })).min(1).max(4),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))).min(2).max(14),
});
const table = z.strictObject({
  block: z.literal('table'),
  ...panel,
  title: text.optional(),
  search: text.optional(),
  filters: z.array(text).max(3).optional(),
  primary: action.optional(),
  columns: z.array(text).min(2),
  rows: z.array(z.array(text)),
  statusColumn: z.number().int().min(0).optional(),
  statusTones: z.record(z.string(), tone).optional(),
  amountColumn: z.number().int().min(0).optional(),
  rowAction: text.optional(),
}).superRefine(({ columns, rows }, ctx) => {
  rows.forEach((row, index) => {
    if (row.length !== columns.length) ctx.addIssue({ code: 'custom', path: ['rows', index], message: 'Expected one cell per column' });
  });
});
const products = z.strictObject({
  block: z.literal('products'),
  title: text.optional(),
  link: text.optional(),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  items: z.array(z.strictObject({
    name: text, price: text, oldPrice: text.optional(), rating: z.number().min(0).max(5).optional(), reviews: z.number().int().optional(),
    badge: text.optional(), icon, tone: imageTone, category: text.optional(),
  })).min(2),
});
const facets = z.strictObject({
  block: z.literal('facets'),
  groups: z.array(z.strictObject({ title: text, options: z.array(z.strictObject({ label: text, count: z.number().int().optional(), checked: z.boolean().optional() })).min(2) })).min(1),
  price: z.strictObject({ title: text, min: text, max: text, from: z.number().min(0).max(100), to: z.number().min(0).max(100) }).optional(),
});
const productDetail = z.strictObject({
  block: z.literal('product-detail'),
  name: text, price: text, oldPrice: text.optional(), rating: z.number().min(0).max(5), reviews: z.number().int(),
  description: text, icon, tone: imageTone, badge: text.optional(),
  options: z.array(z.strictObject({ label: text, values: z.array(text).min(2), selected: z.number().int().min(0) })).optional(),
  specs: z.array(z.strictObject({ label: text, value: text })).optional(),
  primary: text, secondary: text.optional(), perks: z.array(text).max(4).optional(),
});
const cart = z.strictObject({
  block: z.literal('cart'),
  title: text.optional(),
  lines: z.array(z.strictObject({ name: text, variant: text.optional(), price: text, qty: z.number().int().min(1), total: text, icon, tone: imageTone })).min(1),
});
const summary = z.strictObject({
  block: z.literal('summary'),
  title: text,
  rows: z.array(z.strictObject({ label: text, value: text, strong: z.boolean().optional(), tone: tone.optional() })).min(2),
  coupon: text.optional(),
  note: text.optional(),
  cta: text,
});
const steps = z.strictObject({ block: z.literal('steps'), items: z.array(text).min(2).max(5), current: z.number().int().min(0) });
const fields = z.strictObject({
  block: z.literal('fields'),
  ...panel,
  title: text.optional(),
  description: text.optional(),
  columns: z.union([z.literal(1), z.literal(2)]).optional(),
  fields: z.array(field).min(1),
  actions: z.array(action).max(3).optional(),
});
const progressList = z.strictObject({
  block: z.literal('progress-list'),
  ...panel,
  title: text,
  description: text.optional(),
  items: z.array(z.strictObject({ label: text, value: z.number().min(0), max: z.number().positive(), display: text, hint: text.optional(), icon: icon.optional() })).min(1),
});
const activity = z.strictObject({
  block: z.literal('activity'),
  ...panel,
  title: text,
  link: text.optional(),
  items: z.array(z.strictObject({ title: text, meta: text, amount: text.optional(), amountTone: tone.optional(), icon, tone: imageTone.optional() })).min(1),
});
const kv = z.strictObject({ block: z.literal('kv'), ...panel, title: text.optional(), items: z.array(z.strictObject({ label: text, value: text })).min(1) });
const empty = z.strictObject({ block: z.literal('empty'), icon: icon.optional(), title: text, description: text, action: text.optional(), effect: fxBackdropSchema.optional() });
const banner = z.strictObject({ block: z.literal('banner'), tone: tone, icon: icon.optional(), title: text, description: text.optional(), action: text.optional(), effect: fxBackdropSchema.optional() });

const leaf = [heading, hero, chips, tabs, stats, chart, table, products, facets, productDetail, cart, summary, steps, fields, progressList, activity, kv, empty, banner, ...marketBlocks, ...financeBlocks, ...travelBlocks, ...consumerBlocks, ...workBlocks, ...projectBlocks, ...fxBlocks, ...siteBlocks, ...pressBlocks, ...careBlocks, ...listingBlocks, ...musicBlocks, ...mediaBlocks, ...lingoBlocks];
const row = z.strictObject({
  block: z.literal('row'),
  widths: z.enum(['1:1', '2:1', '1:2', '3:1', '1:3', '1:4', '1:5', '1:1:1', '2:1:1']),
  children: z.array(z.lazy(() => leafOrRow)).min(2).max(3),
});
const leafOrRow = z.discriminatedUnion('block', [...leaf, row]);

export const blockSchema = leafOrRow;
export const blockNames = [...leaf.map(item => item.shape.block.value), 'row'];
