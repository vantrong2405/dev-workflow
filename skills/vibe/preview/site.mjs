// Website sections that real marketing pages are made of: a full-bleed photo hero, photo cards, a photo + text split,
// testimonials with portraits, a partner wordmark strip, a stats band, an FAQ and a closing call to action.
// Pictures are photos from the library (`image: "<set>/<name>.webp"`), never icons in tinted squares.
import { z } from 'zod';

const text = z.string().trim().min(1);
const href = text.optional();
const action = z.strictObject({ label: text, href, primary: z.boolean().optional() });

export const siteBlocks = [
  z.strictObject({
    block: z.literal('photo-hero'),
    image: text, eyebrow: text.optional(), title: text, description: text.optional(),
    actions: z.array(action).max(3).optional(),
    // Compact search/booking fields shown in a white bar under the text (labels + values, no form logic).
    fields: z.array(z.strictObject({ label: text, value: text })).max(5).optional(),
    cta: text.optional(),
    stats: z.array(z.strictObject({ value: text, label: text })).max(4).optional(),
    align: z.enum(['left', 'center', 'bottom']).optional(),
    height: z.number().int().min(320).max(820).optional(),
    // A second photo framed on the right (a person, a product, a room) on wide screens.
    inset: text.optional(), mascot: text.optional(),
  }),
  z.strictObject({
    block: z.literal('photo-cards'),
    eyebrow: text.optional(), title: text.optional(), description: text.optional(), link: z.strictObject({ label: text, href }).optional(),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
    variant: z.enum(['card', 'overlay', 'tall', 'editorial', 'index']).optional(),
    items: z.array(z.strictObject({ image: text, title: text, text: text.optional(), meta: text.optional(), tag: text.optional(), href })).min(2).max(8),
  }),
  z.strictObject({
    block: z.literal('split'),
    image: text, images: z.array(text).max(2).optional(),
    eyebrow: text.optional(), title: text, text: text.optional(), bullets: z.array(text).max(6).optional(),
    actions: z.array(action).max(2).optional(),
    stat: z.strictObject({ value: text, label: text }).optional(),
    reverse: z.boolean().optional(),
  }),
  z.strictObject({
    block: z.literal('testimonials'),
    title: text.optional(), description: text.optional(),
    layout: z.enum(['editorial']).optional(),
    items: z.array(z.strictObject({ quote: text, name: text, role: text.optional(), image: text.optional(), rating: z.number().min(0).max(5).optional() })).min(2).max(6),
  }),
  z.strictObject({ block: z.literal('logo-strip'), title: text.optional(), items: z.array(text).min(3).max(10) }),
  z.strictObject({
    block: z.literal('stats-band'), image: text.optional(), title: text.optional(),
    items: z.array(z.strictObject({ value: text, label: text })).min(2).max(5),
  }),
  z.strictObject({
    block: z.literal('faq'), title: text, description: text.optional(), open: z.number().int().min(0).optional(),
    items: z.array(z.strictObject({ q: text, a: text })).min(2).max(10),
  }),
  z.strictObject({
    block: z.literal('cta-band'), image: text.optional(), eyebrow: text.optional(), title: text, text: text.optional(),
    actions: z.array(action).min(1).max(2),
  }),
];
