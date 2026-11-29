import { z } from 'zod';
import { iconNames } from './shells.mjs';

const text = z.string().trim().min(1);
const link = z.strictObject({ label: text, href: text });
const section = { title: text, description: text.optional(), action: link.optional() };

export const careBlocks = [
  z.strictObject({
    block: z.literal('care-specialties'), ...section,
    items: z.array(z.strictObject({ title: text, description: text, icon: z.enum(iconNames), href: text })).min(2),
  }),
  z.strictObject({
    block: z.literal('care-team'), ...section,
    items: z.array(z.strictObject({ name: text, specialty: text, schedule: text, image: text, href: text })).min(1),
  }),
  z.strictObject({
    block: z.literal('care-appointments'), ...section,
    items: z.array(z.strictObject({
      day: text, date: text, time: text, title: text, detail: text, status: text, action: link.optional(),
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('fitness-schedule'), ...section,
    items: z.array(z.strictObject({
      time: text, duration: text, title: text, discipline: text, coach: text, availability: text, href: text,
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('fitness-passes'), ...section,
    items: z.array(z.strictObject({
      name: text, price: text, interval: text, features: z.array(text).min(1), featured: z.boolean().optional(), action: link,
    })).min(2),
  }),
  z.strictObject({ block: z.literal('care-notice'), title: text, description: text, icon: z.enum(iconNames), action: link }),
];
