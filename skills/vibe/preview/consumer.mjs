// Consumer blocks: food delivery (fd-) and online courses (ln-). Zod schemas, framework-neutral JSON. Pattern: see market.mjs and finance.mjs.
// Pictures are `image: "<set>/<name>.webp"` (public/photos); `emoji` is only a fallback tile. `href` is a screen id of the same kit.
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const tone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const href = text.optional();
const art = { emoji: text.optional(), image: text.optional(), tone };
const rating = z.number().min(0).max(5);
const action = z.strictObject({ label: text, icon: icon.optional(), primary: z.boolean().optional(), href });
const sum = z.strictObject({ label: text, value: text, strong: z.boolean().optional(), tone: z.enum(['neutral', 'accent', 'success', 'warning', 'error']).optional() });

const restaurant = z.strictObject({
  name: text, cuisine: text, ...art, rating, reviews: text, eta: text, distance: text, fee: text,
  promo: text.optional(), tags: z.array(text).max(3).optional(), closed: text.optional(), href,
});
const dish = z.strictObject({ name: text, description: text.optional(), price: text, oldPrice: text.optional(), ...art, tag: text.optional(), qty: z.number().int().min(1).optional(), href });
const course = z.strictObject({
  title: text, instructor: text, ...art, level: text, duration: text, lessons: text.optional(), rating: rating.optional(), reviews: text.optional(),
  students: text.optional(), price: text, oldPrice: text.optional(), tag: text.optional(), href,
});
const lesson = z.strictObject({ title: text, duration: text, kind: z.enum(['video', 'read', 'quiz', 'code']), preview: z.boolean().optional() });

export const consumerBlocks = [
  // ---- food delivery ----
  z.strictObject({ block: z.literal('fd-restaurants'), title: text.optional(), link: text.optional(), layout: z.enum(['grid', 'list']).optional(), columns: z.union([z.literal(2), z.literal(3), z.literal(4)]), items: z.array(restaurant).min(2) }),
  z.strictObject({ block: z.literal('fd-collections'), title: text.optional(), items: z.array(z.strictObject({ title: text, subtitle: text, ...art, images: z.array(text).min(1).max(3).optional(), href })).min(3).max(6) }),
  z.strictObject({ block: z.literal('fd-popular'), title: text, link: text.optional(), items: z.array(z.strictObject({ name: text, restaurant: text.optional(), price: text, oldPrice: text.optional(), ...art, sold: text.optional(), rating: rating.optional(), href })).min(3).max(10) }),
  z.strictObject({
    block: z.literal('fd-restaurant-head'),
    name: text, ...art, cuisine: text, address: text, open: text, status: text,
    rating, reviews: text, eta: text, fee: text, minimum: text,
    perks: z.array(text).max(4).optional(), actions: z.array(action).max(3).optional(),
  }),
  z.strictObject({
    block: z.literal('fd-menu'),
    categories: z.array(text).min(2).max(10), active: z.number().int().min(0),
    sections: z.array(z.strictObject({ title: text, note: text.optional(), dishes: z.array(dish).min(1) })).min(1),
  }),
  z.strictObject({
    block: z.literal('fd-cart'),
    title: text, restaurant: text.optional(), compact: z.boolean().optional(), add: text.optional(), addHref: href,
    lines: z.array(z.strictObject({ name: text, note: text.optional(), qty: z.number().int().min(1), price: text, ...art, href })),
    rows: z.array(sum).max(6).optional(), coupon: text.optional(), note: text.optional(), cta: text.optional(), ctaHref: href,
  }),
  z.strictObject({
    block: z.literal('fd-dish'),
    name: text, description: text, price: text, ...art, rating: rating.optional(), sold: text.optional(), tags: z.array(text).max(4).optional(),
    groups: z.array(z.strictObject({
      title: text, hint: text, kind: z.enum(['radio', 'check']), required: z.boolean().optional(),
      options: z.array(z.strictObject({ label: text, price: text.optional(), selected: z.boolean().optional() })).min(2),
    })).min(1),
    notes: text, qty: z.number().int().min(1), cta: text, ctaHref: href, close: text.optional(), closeHref: href,
  }),
  z.strictObject({
    block: z.literal('fd-tracker'), map: text.optional(),
    status: text, eta: text, etaNote: text,
    steps: z.array(z.strictObject({ label: text, icon, done: z.boolean().optional(), current: z.boolean().optional() })).min(3).max(6),
    route: z.strictObject({ from: text, to: text, distance: text }),
  }),
  z.strictObject({
    block: z.literal('fd-courier'),
    name: text, emoji: text.optional(), image: text.optional(), vehicle: text, plate: text, rating, trips: text, note: text.optional(),
    actions: z.array(z.strictObject({ label: text, icon, primary: z.boolean().optional() })).max(3),
  }),
  // ---- online courses ----
  z.strictObject({
    block: z.literal('ln-hero'),
    eyebrow: text.optional(), title: text, description: text, search: text, searchHref: href, popularLabel: text.optional(), popular: z.array(text).max(6).optional(),
    layout: z.enum(['studio']).optional(),
    stats: z.array(z.strictObject({ value: text, label: text })).max(4).optional(), ...art,
    floats: z.array(z.strictObject({ icon: icon.optional(), emoji: text.optional(), image: text.optional(), title: text, subtitle: text })).max(3).optional(),
    effect: fxBackdropSchema.optional(),
  }),
  z.strictObject({ block: z.literal('ln-courses'), title: text.optional(), link: text.optional(), layout: z.enum(['grid', 'list']).optional(), columns: z.union([z.literal(2), z.literal(3), z.literal(4)]), items: z.array(course).min(1) }),
  z.strictObject({
    block: z.literal('ln-paths'), title: text.optional(), link: text.optional(),
    items: z.array(z.strictObject({ title: text, description: text, ...art, courses: text, hours: text, level: text, steps: z.array(text).max(4), href })).min(2).max(4),
  }),
  z.strictObject({ block: z.literal('ln-instructors'), title: text.optional(), link: text.optional(), items: z.array(z.strictObject({ name: text, role: text, ...art, students: text, courses: text, rating, href })).min(3).max(6) }),
  z.strictObject({
    block: z.literal('ln-course-hero'),
    crumbs: z.array(text).min(1).max(4), tag: text.optional(), title: text, description: text,
    rating, ratingCount: text, students: text, instructor: text, instructorHref: href, updated: text, language: text, badges: z.array(text).max(3).optional(), ...art,
    price: text, oldPrice: text.optional(), discount: text.optional(), deadline: text.optional(), primary: text, primaryHref: href, secondary: text,
    includes: z.array(z.strictObject({ icon, label: text })).min(2).max(6), guarantee: text.optional(),
  }),
  z.strictObject({ block: z.literal('ln-learn'), title: text, columns: z.union([z.literal(1), z.literal(2)]).optional(), bullet: z.enum(['check', 'dot']).optional(), items: z.array(text).min(2) }),
  z.strictObject({
    block: z.literal('ln-syllabus'),
    title: text, summary: text, expand: text.optional(),
    sections: z.array(z.strictObject({ title: text, meta: text, open: z.boolean().optional(), lessons: z.array(lesson).min(1) })).min(2),
  }),
  z.strictObject({
    block: z.literal('ln-instructor'),
    name: text, role: text, ...art, bio: z.array(text).min(1).max(3), stats: z.array(z.strictObject({ label: text, value: text })).min(2).max(4),
    links: z.array(text).max(4).optional(), action: text.optional(), compact: z.boolean().optional(), href,
  }),
  z.strictObject({
    block: z.literal('ln-player'),
    title: text, section: text, ...art, time: text, total: text, progress: z.number().min(0).max(100), captions: text, speed: text, quality: text,
    prev: text.optional(), prevHref: href, next: text.optional(), nextHref: href,
  }),
  z.strictObject({
    block: z.literal('ln-outline'),
    title: text, display: text, progress: z.number().min(0).max(100), href,
    sections: z.array(z.strictObject({ title: text, meta: text, lessons: z.array(z.strictObject({ title: text, duration: text, state: z.enum(['done', 'current', 'todo', 'locked']) })).min(1) })).min(1),
  }),
  z.strictObject({
    block: z.literal('ln-discuss'),
    tabs: z.array(text).min(2).max(5), active: z.number().int().min(0), composer: text,
    items: z.array(z.strictObject({ author: text, emoji: text.optional(), image: text.optional(), time: text, text: text, meta: text.optional(), badge: text.optional(), answered: z.boolean().optional() })).min(1),
  }),
  z.strictObject({
    block: z.literal('ln-progress'),
    title: text, link: text.optional(),
    items: z.array(z.strictObject({ title: text, instructor: text, ...art, value: z.number().min(0).max(100), display: text, lesson: text, next: text, cta: text, href })).min(1),
  }),
  z.strictObject({
    block: z.literal('ln-streak'),
    title: text, streak: text, unit: text, note: text,
    days: z.array(z.strictObject({ label: text, state: z.enum(['done', 'today', 'todo']) })).length(7),
    goal: z.strictObject({ label: text, done: z.number().min(0), total: z.number().positive(), display: text, hint: text }),
  }),
  z.strictObject({
    block: z.literal('ln-achievements'),
    title: text, link: text.optional(),
    items: z.array(z.strictObject({ title: text, description: text, icon: icon.optional(), emoji: text.optional(), image: text.optional(), earned: z.boolean().optional(), progress: text.optional() })).min(3).max(8),
  }),
  z.strictObject({
    block: z.literal('ln-certificate'),
    org: text, title: text, intro: text, name: text, course: text, detail: text, date: text, code: text, emoji: text.optional(), image: text.optional(),
    signatory: z.strictObject({ name: text, role: text }), verify: text,
  }),
];
