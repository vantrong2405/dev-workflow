// Personal-finance blocks (jars, goals, spending heatmap, ranked bars, a balance hero, transactions grouped by day).
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const hue = z.enum(['violet', 'green', 'red', 'blue', 'amber']);
const tone = z.enum(['neutral', 'accent', 'success', 'warning', 'error']);
const imageTone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const header = { icon: icon.optional(), hue: hue.optional(), range: text.optional() };

export const financeBlocks = [
  z.strictObject({
    block: z.literal('hero-balance'),
    label: text, value: text, delta: text, deltaTone: z.enum(['up', 'down']), note: text.optional(),
    layout: z.enum(['ledger']).optional(),
    effect: fxBackdropSchema.optional(),
    spark: z.array(z.number()).min(5).max(40),
    accounts: z.array(z.strictObject({ label: text, value: text })).max(4).optional(),
    actions: z.array(z.strictObject({ label: text, icon, href: text.optional() })).max(4).optional(),
  }),
  z.strictObject({
    block: z.literal('rank-bars'), title: text, ...header,
    items: z.array(z.strictObject({ label: text, icon, amount: text, share: z.number().min(0).max(100), hue: hue.optional() })).min(2).max(8),
  }),
  z.strictObject({
    block: z.literal('jars'), title: text.optional(), columns: z.union([z.literal(2), z.literal(3)]).optional(),
    // list: dense budget rows (bar, spent / limit, % used) instead of ring tiles.
    layout: z.enum(['rings', 'list']).optional(),
    items: z.array(z.strictObject({ label: text, icon, spent: z.number().min(0), limit: z.number().positive(), display: text, hint: text.optional(), hue })).min(2).max(9),
  }),
  z.strictObject({
    block: z.literal('goals'), title: text, ...header,
    items: z.array(z.strictObject({ label: text, emoji: text.optional(), icon: icon.optional(), image: text.optional(), saved: z.number().min(0), target: z.number().positive(), display: text, due: text, note: text.optional(), hue })).min(1).max(6),
  }),
  z.strictObject({
    block: z.literal('heatmap'), title: text, ...header,
    days: z.array(text).length(7),
    weeks: z.array(z.array(z.number().int().min(0).max(4)).length(7)).min(4).max(6),
    summary: text, legend: z.strictObject({ low: text, high: text }),
  }),
  z.strictObject({
    block: z.literal('day-groups'), title: text.optional(), ...header,
    groups: z.array(z.strictObject({
      label: text, total: text,
      items: z.array(z.strictObject({ title: text, meta: text, amount: text, amountTone: tone.optional(), icon, tone: imageTone.optional(), chip: text.optional() })).min(1),
    })).min(1),
  }),
];
