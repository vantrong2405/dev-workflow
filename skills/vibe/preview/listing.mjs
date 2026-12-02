// Residential and vehicle listing blocks. All links point to screens in the current kit.
import { z } from "zod";
import { fxBackdropSchema, modelViewerSchema } from "./fx.mjs";
import { iconNames } from "./shells.mjs";

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const style = z.enum(["property", "vehicle"]);
const href = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const action = z.strictObject({ label: text, href });
const fact = z.strictObject({ label: text, value: text, icon: icon.optional() });
const listing = z.strictObject({
  title: text,
  subtitle: text,
  tag: text,
  image: text,
  price: text,
  facts: z.array(fact).min(2).max(4),
  href,
});

export const listingBlocks = [
  z.strictObject({
    block: z.literal("lst-property-cover"),
    title: text,
    description: text,
    image: text,
    caption: action,
    primary: action,
    secondary: action.optional(),
  }),
  z.strictObject({
    block: z.literal("lst-collections"),
    title: text,
    style,
    items: z.array(action.extend({ description: text, icon })).min(2).max(4),
  }),
  z.strictObject({
    block: z.literal("lst-inventory"),
    style,
    title: text,
    description: text.optional(),
    lead: z.boolean().optional(),
    featured: z.boolean().optional(),
    action: action.optional(),
    items: z.array(listing).min(2).max(9),
  }),
  z.strictObject({
    block: z.literal("lst-detail"),
    style,
    title: text,
    subtitle: text,
    tag: text,
    price: text,
    description: text,
    image: text,
    effect: fxBackdropSchema.optional(),
    viewer: modelViewerSchema.optional(),
    gallery: z.array(z.strictObject({ image: text, caption: text })).min(2).max(4).optional(),
    facts: z.array(fact).min(2).max(8),
    primary: action,
    back: action,
  }),
  z.strictObject({
    block: z.literal("lst-compare"),
    title: text,
    description: text.optional(),
    rows: z.array(z.strictObject({ label: text, values: z.array(text).length(3) })).min(2).max(8),
    items: z.array(action).length(3),
  }),
  z.strictObject({
    block: z.literal("lst-visit"),
    style,
    title: text,
    description: text,
    contextTitle: text,
    image: text,
    locations: z.array(text).min(1).max(8),
    slots: z.array(text).min(1).max(8),
    submit: action,
  }),
  // A confirmed appointment: photo of what is being visited, the booking details and what to bring.
  z.strictObject({
    block: z.literal("lst-booking"),
    style,
    status: text,
    title: text,
    subtitle: text.optional(),
    image: text,
    rows: z.array(z.strictObject({ label: text, value: text })).min(2).max(8),
    notes: z.array(text).max(5).optional(),
    note: text.optional(),
    actions: z.array(action).min(1).max(2),
  }),
  z.strictObject({
    block: z.literal("lst-status"),
    title: text,
    description: text,
    icon,
    action,
  }),
];
