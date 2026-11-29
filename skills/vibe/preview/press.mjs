import { z } from 'zod';
import { iconNames } from './shells.mjs';

const text = z.string().trim().min(1);
const link = z.strictObject({ label: text, href: text });
const story = z.strictObject({ title: text, desk: text, summary: text, time: text, image: text, href: text });
const service = z.strictObject({ title: text, description: text, icon: z.enum(iconNames), href: text });

export const pressBlocks = [
  z.strictObject({ block: z.literal('bank-services'), title: text, items: z.array(service).min(2) }),
  z.strictObject({
    block: z.literal('bank-accounts'), title: text, description: text.optional(), action: link.optional(),
    items: z.array(z.strictObject({ title: text, number: text, balance: text, detail: text })).min(1).max(3),
  }),
  z.strictObject({
    block: z.literal('bank-review'), title: text, description: text, amount: text, recipient: text,
    items: z.array(z.strictObject({ label: text, value: text })).min(1), action: link.optional(), back: link.optional(),
  }),
  z.strictObject({ block: z.literal('press-edition'), title: text, date: text, lead: story, items: z.array(story).min(1).max(4) }),
  z.strictObject({ block: z.literal('press-list'), title: text, items: z.array(story).min(1) }),
  z.strictObject({
    block: z.literal('press-story'), title: text, desk: text, summary: text, time: text, author: text, image: text,
    caption: text, paragraphs: z.array(text).min(2), quote: text.optional(), back: link,
  }),
  z.strictObject({ block: z.literal('press-notice'), title: text, description: text, icon: z.enum(iconNames), action: link }),
];
