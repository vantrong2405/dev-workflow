import { z } from 'zod';

const text = z.string().trim().min(1);
const link = z.strictObject({ label: text, href: text });

export const musicBlocks = [
  z.strictObject({
    block: z.literal('mu-collection'),
    layout: z.enum(['editorial']).optional(),
    title: text,
    description: text.optional(),
    action: link.optional(),
    items: z.array(z.strictObject({
      title: text,
      detail: text,
      image: text,
      genre: text,
      href: text.optional(),
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('mu-record'),
    title: text,
    eyebrow: text,
    artist: text,
    description: text,
    image: text,
    meta: text,
    action: link,
  }),
  z.strictObject({
    block: z.literal('mu-tracks'),
    title: text,
    items: z.array(z.strictObject({
      title: text,
      artist: text,
      duration: text,
      image: text,
      href: text.optional(),
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('mu-player'),
    title: text,
    artist: text,
    description: text,
    image: text,
    back: link,
  }),
  z.strictObject({
    block: z.literal('mu-empty'),
    title: text,
    description: text,
    action: link,
  }),
];
