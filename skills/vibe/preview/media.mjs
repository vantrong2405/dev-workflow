// Reusable streaming and cinema blocks shared by the static and React previews.
import { z } from 'zod';

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const action = z.strictObject({ label: text, href: id });
const timecode = z.string().regex(/^\d{2}:[0-5]\d:[0-5]\d\.\d{3}$/);
const film = z.strictObject({
  id, title: text, meta: text, category: text, image: text, href: id,
  rating: text.optional(), saved: z.boolean().optional(),
});
const show = z.strictObject({
  id, title: text, date: text, time: text, room: text, format: text, soldOut: z.boolean().optional(),
});
const seat = z.string().regex(/^[A-Z][1-9][0-9]?$/);
const seatRow = z.strictObject({
  label: z.string().regex(/^[A-Z]$/), count: z.number().int().min(4).max(12),
  kind: z.enum(['standard', 'plus']), unavailable: z.array(z.number().int().min(1).max(12)),
});
const booking = {
  venue: text,
  shows: z.array(show).min(1),
  seatRows: z.array(seatRow).min(1),
  prices: z.strictObject({ standard: z.number().int().positive(), plus: z.number().int().positive() }),
};

export const mediaBlocks = [
  z.strictObject({
    block: z.literal('me-shelf'), title: text, description: text.optional(),
    layout: z.enum(['wide', 'poster', 'featured']).optional(), action: action.optional(),
    filters: z.array(text).min(1).optional(), watchlist: z.boolean().optional(), pageTitle: z.boolean().optional(),
    items: z.array(film).min(1),
  }),
  z.strictObject({
    block: z.literal('me-detail'), id, title: text, image: text, synopsis: text, meta: text,
    category: text, facts: z.array(z.strictObject({ label: text, value: text })).min(1),
    primary: action, secondary: action.optional(), save: z.boolean().optional(), saved: z.boolean().optional(),
    playable: z.boolean().optional(),
  }),
  z.strictObject({
    block: z.literal('me-player'), title: text, description: text, image: text,
    clip: text, captions: z.array(z.strictObject({ start: timecode, end: timecode, line: text })).min(1).optional(),
    back: action, transcript: text.optional(),
  }),
  z.strictObject({
    block: z.literal('me-showtimes'), title: text, description: text, checkout: id, soldOut: id, pageTitle: z.boolean().optional(),
    days: z.array(z.strictObject({ label: text, date: text, shows: z.array(show).min(1) })).min(1),
  }),
  z.strictObject({
    block: z.literal('me-seats'), ...booking, next: id,
  }),
  z.strictObject({
    block: z.literal('me-ticket'), ...booking, back: action,
    sampleSeats: z.array(seat).min(1).max(6), image: text,
  }),
  z.strictObject({
    block: z.literal('me-venue'), title: text, address: text, description: text, image: text,
    amenities: z.array(z.strictObject({ title: text, description: text })).min(1), action,
  }),
  // Cinema (cn-): films now showing with poster, synopsis and today's times; a plain price list.
  z.strictObject({
    block: z.literal('cn-films'), title: text, description: text.optional(), checkout: id, soldOut: id,
    items: z.array(z.strictObject({
      title: text, image: text, meta: text, synopsis: text, credit: text.optional(), tag: text.optional(), day: text,
      shows: z.array(z.strictObject({ id, time: text, soldOut: z.boolean().optional() })).min(1).max(6),
    })).min(1).max(6),
  }),
  z.strictObject({
    block: z.literal('cn-prices'), title: text, description: text.optional(),
    groups: z.array(z.strictObject({ title: text, rows: z.array(z.strictObject({ label: text, note: text.optional(), price: text })).min(1).max(6) })).min(1).max(3),
    note: text.optional(),
  }),
];
