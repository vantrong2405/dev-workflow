// Marketplace blocks (storefronts in the style of large e-commerce sites). Product pictures are emoji on a
// tinted gradient, so a kit needs no image files; replace them with real photos in the product.
// `href` is a screen id in the same kit: the exported pages link to each other like a clickable prototype.
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const tone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const href = text.optional();
const art = { emoji: text.optional(), image: text.optional(), tone };
const button = z.strictObject({ label: text, primary: z.boolean().optional(), icon: icon.optional(), href });

const productCard = z.strictObject({
  name: text, price: text, oldPrice: text.optional(), discount: text.optional(), ...art,
  favorite: z.boolean().optional(), mall: z.boolean().optional(), sold: text.optional(), location: text.optional(),
  tags: z.array(text).max(3).optional(), rating: z.number().min(0).max(5).optional(), href,
});
const line = z.strictObject({ name: text, variant: text.optional(), price: text, oldPrice: text.optional(), qty: z.number().int().min(1), total: text.optional(), ...art, href });

export const marketBlocks = [
  z.strictObject({
    block: z.literal('carousel'),
    slides: z.array(z.strictObject({ eyebrow: text.optional(), title: text, description: text.optional(), cta: text.optional(), ...art, href, effect: fxBackdropSchema.optional() })).min(1).max(5),
    side: z.array(z.strictObject({ title: text, subtitle: text.optional(), ...art, href })).max(2).optional(),
  }),
  z.strictObject({ block: z.literal('category-grid'), title: text, items: z.array(z.strictObject({ label: text, emoji: text.optional(), image: text.optional(), tone: tone.optional(), href })).min(6).max(24) }),
  z.strictObject({
    block: z.literal('flash-sale'),
    title: text,
    endsIn: z.strictObject({ h: text, m: text, s: text }),
    link: text.optional(),
    items: z.array(z.strictObject({ price: text, oldPrice: text.optional(), discount: text, sold: z.number().int().min(0), total: z.number().int().min(1), ...art, href })).min(3).max(8),
  }),
  z.strictObject({ block: z.literal('market-products'), title: text.optional(), link: text.optional(), columns: z.union([z.literal(4), z.literal(5), z.literal(6)]), sort: z.strictObject({ label: text, items: z.array(text).min(2).max(6), active: z.number().int().min(0), page: text.optional() }).optional(), items: z.array(productCard).min(2), more: text.optional() }),
  z.strictObject({ block: z.literal('vouchers'), title: text.optional(), items: z.array(z.strictObject({ value: text, condition: text, expires: text, action: text, tag: text.optional() })).min(2).max(6) }),
  z.strictObject({ block: z.literal('shop-card'), name: text, emoji: text.optional(), image: text.optional(), status: text, mall: z.boolean().optional(), stats: z.array(z.strictObject({ label: text, value: text })).min(2).max(6), actions: z.array(z.strictObject({ label: text, icon: icon.optional(), primary: z.boolean().optional() })).max(3), href }),
  z.strictObject({
    block: z.literal('reviews'),
    title: text,
    rating: text,
    stars: z.number().min(0).max(5),
    filters: z.array(z.strictObject({ label: text, active: z.boolean().optional() })).min(2).max(7),
    items: z.array(z.strictObject({ user: text, stars: z.number().min(0).max(5), variant: text.optional(), text: text, date: text, likes: text.optional() })).min(1),
  }),
  z.strictObject({
    block: z.literal('cart-groups'),
    groups: z.array(z.strictObject({ shop: text, favorite: z.boolean().optional(), voucher: text.optional(), lines: z.array(line).min(1) })).min(1),
    bar: z.strictObject({ selected: text, total: text, saved: text.optional(), cta: text }),
  }),
  z.strictObject({
    block: z.literal('order-cards'),
    tabs: z.strictObject({ items: z.array(text).min(2).max(8), active: z.number().int().min(0) }).optional(),
    search: text.optional(),
    orders: z.array(z.strictObject({
      shop: text, favorite: z.boolean().optional(), status: text, statusTone: z.enum(['accent', 'success', 'warning', 'neutral']),
      lines: z.array(line).min(1), total: text, caption: text.optional(), actions: z.array(z.strictObject({ label: text, primary: z.boolean().optional(), href })).max(3),
    })).min(1),
  }),
  z.strictObject({ block: z.literal('tracking'), title: text.optional(), steps: z.array(z.strictObject({ title: text, time: text, note: text.optional(), done: z.boolean().optional(), current: z.boolean().optional() })).min(2) }),
  z.strictObject({ block: z.literal('address'), title: text, name: text, phone: text, address: text, tag: text.optional(), change: text.optional() }),
  z.strictObject({ block: z.literal('payment'), title: text, items: z.array(z.strictObject({ label: text, hint: text.optional(), emoji: text.optional(), icon: icon.optional(), image: text.optional(), selected: z.boolean().optional() })).min(2) }),
  z.strictObject({
    block: z.literal('account-menu'),
    user: z.strictObject({ name: text, sub: text, emoji: text.optional(), image: text.optional() }),
    items: z.array(z.strictObject({ label: text, icon, active: z.boolean().optional(), badge: text.optional(), href })).min(3),
  }),
  z.strictObject({ block: z.literal('sortbar'), label: text, items: z.array(text).min(2).max(6), active: z.number().int().min(0), page: text.optional() }),
  z.strictObject({ block: z.literal('crumbs'), items: z.array(text).min(1).max(6) }),
  z.strictObject({
    block: z.literal('product-page'),
    name: text, favorite: z.boolean().optional(), mall: z.boolean().optional(),
    rating: text, ratingCount: text, sold: text, ...art, gallery: z.array(text).max(4).optional(),
    price: text, oldPrice: text.optional(), discount: text.optional(),
    vouchers: z.array(text).max(4).optional(),
    shipping: z.strictObject({ to: text, fee: text, eta: text }).optional(),
    options: z.array(z.strictObject({ label: text, values: z.array(text).min(2), selected: z.number().int().min(0) })).optional(),
    stock: text, primary: text, secondary: text,
    perks: z.array(text).max(4).optional(),
    specs: z.array(z.strictObject({ label: text, value: text })).optional(),
    description: z.array(text).optional(),
  }),
];
