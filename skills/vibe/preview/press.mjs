import { z } from 'zod';
import { fxBackdropSchema } from './fx.mjs';
import { iconNames } from './shells.mjs';

const text = z.string().trim().min(1);
const link = z.strictObject({ label: text, href: text });
const story = z.strictObject({ title: text, desk: text, summary: text, time: text, image: text, href: text });
const service = z.strictObject({ title: text, description: text, icon: z.enum(iconNames), href: text });

// A phone screen drawn in CSS (bk- blocks): a header, an optional balance card, quick actions, rows, form fields, a QR or OTP code and a button.
const phone = z.strictObject({
  title: text, sub: text.optional(),
  card: z.strictObject({ label: text, value: text, note: text.optional() }).optional(),
  actions: z.array(z.strictObject({ label: text, icon: z.enum(iconNames) })).max(4).optional(),
  rows: z.array(z.strictObject({ title: text, meta: text.optional(), amount: text.optional(), tone: z.enum(['in', 'out']).optional() })).max(5).optional(),
  fields: z.array(z.strictObject({ label: text, value: text })).max(5).optional(),
  qr: z.boolean().optional(), code: text.optional(), button: text.optional(),
});
const cta = z.strictObject({ label: text, href: text, primary: z.boolean().optional() });

export const pressBlocks = [
  // Alternating marketing section: copy on one side, a photo and/or a phone mockup on the other.
  z.strictObject({
    block: z.literal('bk-feature'), eyebrow: text.optional(), title: text, text: text.optional(), bullets: z.array(text).max(5).optional(),
    actions: z.array(cta).max(2).optional(), note: text.optional(), image: text.optional(), phone: phone.optional(), reverse: z.boolean().optional(),
  }),
  // Numbered "how it works" with one phone screen per step.
  z.strictObject({
    block: z.literal('bk-steps'), eyebrow: text.optional(), title: text, text: text.optional(),
    items: z.array(z.strictObject({ title: text, text: text, phone })).min(2).max(4),
  }),
  // Rates or fees table with intro copy on the left.
  z.strictObject({
    block: z.literal('bk-rates'), eyebrow: text.optional(), title: text, text: text.optional(),
    columns: z.array(text).min(2).max(5), rows: z.array(z.array(text).min(2).max(5)).min(2).max(10), highlight: z.number().int().min(0).optional(),
    note: text.optional(), action: cta.optional(),
  }),
  z.strictObject({ block: z.literal('bank-services'), title: text, items: z.array(service).min(2) }),
  z.strictObject({
    block: z.literal('bank-accounts'), title: text, description: text.optional(), action: link.optional(),
    items: z.array(z.strictObject({ title: text, number: text, balance: text, detail: text })).min(1).max(3),
  }),
  z.strictObject({
    block: z.literal('bank-review'), title: text, description: text, amount: text, recipient: text,
    receipt: z.boolean().optional(),
    items: z.array(z.strictObject({ label: text, value: text })).min(1), action: link.optional(), back: link.optional(),
  }),
  z.strictObject({ block: z.literal('press-edition'), title: text, date: text, lead: story, items: z.array(story).min(1).max(4) }),
  z.strictObject({
    block: z.literal('press-list'), title: text,
    layout: z.enum(['briefs', 'ranking']).optional(),
    items: z.array(story).min(1),
  }),
  z.strictObject({
    block: z.literal('press-dossier'), eyebrow: text, title: text, description: text, image: text,
    items: z.array(link).min(2), effect: fxBackdropSchema.optional(),
  }),
  z.strictObject({
    block: z.literal('press-story'), title: text, desk: text, summary: text, time: text, author: text, image: text,
    caption: text, paragraphs: z.array(text).min(2), quote: text.optional(), back: link,
  }),
  z.strictObject({ block: z.literal('press-notice'), title: text, description: text, icon: z.enum(iconNames), action: link }),
];
