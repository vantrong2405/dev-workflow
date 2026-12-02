// Travel blocks (flights, hotels). Zod schemas, framework-neutral JSON. Pattern: see market.mjs and finance.mjs.
// Pictures are photos: `image: "<set>/<name>.webp"` (see src/pic.jsx); `emoji` is only a fallback tile. `href` is a screen id of the same kit.
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const tone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const statusTone = z.enum(['accent', 'success', 'warning', 'neutral', 'error']);
const href = text.optional();
const button = z.strictObject({ label: text, primary: z.boolean().optional(), icon: icon.optional(), href });
const point = z.strictObject({ code: text, city: text, time: text.optional(), airport: text.optional() });
const row = z.strictObject({ label: text, value: text, strong: z.boolean().optional(), tone: z.enum(['neutral', 'accent', 'success', 'warning', 'error']).optional() });

// Search bar used by both kits (a big hero with a floating form, or a compact bar on result pages).
const search = name => z.strictObject({
  block: z.literal(name),
  compact: z.boolean().optional(),
  layout: z.enum(['departure']).optional(),
  eyebrow: text.optional(),
  title: text.optional(),
  description: text.optional(),
  tabs: z.strictObject({ items: z.array(text).min(2).max(4), active: z.number().int().min(0) }).optional(),
  fields: z.array(z.strictObject({ label: text, value: text, sub: text.optional(), icon, span: z.number().int().min(1).max(4).optional() })).min(2).max(6),
  swap: z.boolean().optional(),
  cta: text,
  href,
  chips: z.array(text).max(5).optional(),
  decor: z.array(text).max(4).optional(),
  image: text.optional(),
  effect: fxBackdropSchema.optional(),
});

const flight = z.strictObject({
  airline: text, mark: text.max(3), tone, code: text,
  depart: text, arrive: text, from: text, to: text, duration: text, stops: text, stopNote: text.optional(), stopsTone: z.enum(['direct', 'stop']).optional(),
  perks: z.array(text).max(4).optional(), tag: text.optional(), left: text.optional(),
  price: text, oldPrice: text.optional(), unit: text.optional(), cta: text, href,
});
const fare = z.strictObject({
  name: text, subtitle: text.optional(), price: text, unit: text.optional(), tone, featured: z.boolean().optional(), tag: text.optional(),
  features: z.array(z.strictObject({ label: text, on: z.boolean() })).min(3).max(8), cta: text, href,
});
const leg = z.strictObject({
  airline: text, flight: text, cabin: text.optional(), aircraft: text.optional(), date: text,
  depart: point, arrive: point, duration: text, layover: text.optional(),
});
const seatStatus = z.enum(['free', 'taken', 'selected', 'extra', 'premium']);
const trip = z.strictObject({
  status: text, statusTone, booking: text, airline: text, flight: text, date: text, month: text.optional(),
  from: point, to: point, duration: text, pax: text, price: text.optional(), note: text.optional(), image: text.optional(),
  actions: z.array(button).max(3),
});
const stay = z.strictObject({
  name: text, type: text, stars: z.number().int().min(0).max(5), rating: text, ratingLabel: text, reviews: text, location: text, distance: text.optional(),
  amenities: z.array(text).max(5).optional(), freeCancel: text.optional(), tag: text.optional(), left: text.optional(),
  price: text, oldPrice: text.optional(), discount: text.optional(), unit: text, note: text.optional(),
  emoji: text.optional(), image: text.optional(), tone, favorite: z.boolean().optional(), href,
});

export const travelBlocks = [
  search('fl-search'),
  search('ho-search'),
  z.strictObject({
    block: z.literal('fl-routes'), title: text, link: text.optional(),
    items: z.array(z.strictObject({ from: text, fromCode: text, to: text, toCode: text, price: text, dates: text.optional(), tag: text.optional(), emoji: text.optional(), image: text.optional(), tone, href })).min(3).max(8),
  }),
  z.strictObject({
    block: z.literal('fl-calendar'), title: text, description: text.optional(),
    items: z.array(z.strictObject({ label: text, date: text, price: text, cheapest: z.boolean().optional(), active: z.boolean().optional() })).min(5).max(9),
  }),
  z.strictObject({
    block: z.literal('fl-results'),
    sort: z.strictObject({ items: z.array(z.strictObject({ label: text, sub: text.optional() })).min(2).max(4), active: z.number().int().min(0) }),
    count: text,
    flights: z.array(flight).min(1),
    more: text.optional(),
  }),
  z.strictObject({ block: z.literal('fl-fares'), title: text, description: text.optional(), columns: z.array(fare).min(2).max(4) }),
  z.strictObject({
    block: z.literal('fl-itinerary'), compact: z.boolean().optional(), title: text.optional(), tag: text.optional(), price: text.optional(), priceLabel: text.optional(),
    legs: z.array(leg).min(1).max(3), effect: fxBackdropSchema.optional(),
  }),
  z.strictObject({
    block: z.literal('fl-seatmap'),
    title: text, aircraft: text, cabin: text,
    letters: z.array(text).min(4).max(8), aisleAfter: z.number().int().min(1).max(7),
    rows: z.array(z.strictObject({ n: z.number().int().min(1), seats: z.array(seatStatus).min(4).max(8), exit: z.boolean().optional() })).min(4),
    legend: z.array(z.strictObject({ status: seatStatus, label: text })).min(3).max(5),
    side: z.strictObject({
      title: text,
      passengers: z.array(z.strictObject({ name: text, kind: text, seat: text, price: text, active: z.boolean().optional() })).min(1).max(6),
      rows: z.array(row).min(1).max(4),
      cta: text, href, note: text.optional(),
    }),
  }),
  z.strictObject({
    block: z.literal('fl-boarding'),
    airline: text, mark: text.max(3), flight: text, cabin: text, date: text, status: text,
    from: point, to: point, duration: text,
    passenger: text, seat: text, gate: text, boarding: text, terminal: text.optional(), booking: text, note: text.optional(),
    actions: z.array(button).max(3),
  }),
  z.strictObject({
    block: z.literal('fl-trips'),
    tabs: z.strictObject({ items: z.array(text).min(2).max(4), active: z.number().int().min(0) }),
    trips: z.array(trip).min(1),
  }),
  z.strictObject({
    block: z.literal('fl-addons'), title: text, description: text.optional(),
    items: z.array(z.strictObject({ icon, title: text, text: text, price: text, selected: z.boolean().optional() })).min(2).max(6),
  }),
  z.strictObject({ block: z.literal('fl-perks'), title: text.optional(), items: z.array(z.strictObject({ icon, title: text, text })).min(3).max(4) }),

  z.strictObject({
    block: z.literal('ho-places'), title: text, link: text.optional(),
    items: z.array(z.strictObject({ name: text, region: text, count: text, price: text, emoji: text.optional(), image: text.optional(), tone, href })).min(5).max(5),
  }),
  z.strictObject({
    block: z.literal('ho-stays'), title: text.optional(), link: text.optional(), layout: z.enum(['list', 'grid']), columns: z.union([z.literal(3), z.literal(4)]).optional(),
    items: z.array(stay).min(1), more: text.optional(),
  }),
  z.strictObject({
    block: z.literal('ho-gallery'),
    name: text, type: text, stars: z.number().int().min(0).max(5), location: text, rating: text, ratingLabel: text, reviews: text,
    tags: z.array(text).max(4).optional(), from: z.strictObject({ label: text, price: text, unit: text, cta: text }).optional(),
    tiles: z.array(z.strictObject({ emoji: text.optional(), image: text.optional(), tone, label: text.optional() })).min(5).max(5), more: text,
    actions: z.array(z.strictObject({ label: text, icon })).max(3).optional(),
  }),
  z.strictObject({ block: z.literal('ho-amenities'), title: text, items: z.array(z.strictObject({ icon, label: text })).min(6).max(16), highlights: z.array(z.strictObject({ icon, title: text, text })).max(3).optional() }),
  z.strictObject({
    block: z.literal('ho-rooms'), title: text, head: z.array(text).length(3).optional(),
    rooms: z.array(z.strictObject({
      name: text, emoji: text.optional(), image: text.optional(), tone, size: text, beds: text, view: text.optional(), perks: z.array(text).max(4),
      policy: text, policyOk: z.boolean().optional(), price: text, oldPrice: text.optional(), unit: text, sub: text.optional(), left: text.optional(), tag: text.optional(), cta: text, href,
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('ho-location'), title: text, address: text, image: text.optional(), note: text.optional(), pin: text,
    nearby: z.array(z.strictObject({ icon, label: text, distance: text })).min(3).max(6),
  }),
  z.strictObject({
    block: z.literal('ho-bookings'),
    tabs: z.strictObject({ items: z.array(text).min(2).max(4), active: z.number().int().min(0) }),
    items: z.array(z.strictObject({
      name: text, emoji: text.optional(), image: text.optional(), tone, location: text, status: text, statusTone, booking: text, checkIn: text, checkOut: text, nights: text, guests: text, room: text,
      total: text, note: text.optional(), actions: z.array(button).max(3), href,
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('ho-confirm'), title: text, description: text, booking: text, emoji: text.optional(), image: text.optional(), tone,
    name: text, location: text, checkIn: z.strictObject({ label: text, date: text, time: text }), checkOut: z.strictObject({ label: text, date: text, time: text }), nights: text,
    details: z.array(z.strictObject({ label: text, value: text })).min(2).max(6), actions: z.array(button).max(3),
  }),
  z.strictObject({
    block: z.literal('ho-recap'),
    emoji: text.optional(), image: text.optional(), tone, name: text, stars: z.number().int().min(0).max(5), location: text, rating: text, ratingLabel: text,
    stay: z.array(z.strictObject({ label: text, value: text })).min(2).max(5),
    rows: z.array(row).min(2),
    policy: z.strictObject({ title: text, text }).optional(), cta: text, note: text.optional(),
  }),
];
