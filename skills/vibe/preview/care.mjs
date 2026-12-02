import { z } from 'zod';
import { fxBackdropSchema } from './fx.mjs';
import { iconNames } from './shells.mjs';

const text = z.string().trim().min(1);
const link = z.strictObject({ label: text, href: text });
const section = { title: text, description: text.optional(), action: link.optional() };

export const careBlocks = [
  z.strictObject({
    block: z.literal('cx-front-desk'),
    title: text, description: text, image: text, primary: link, secondary: link, effect: fxBackdropSchema.optional(),
    bookingTitle: text, bookingDescription: text.optional(), appointments: z.array(link.extend({ detail: text, description: text.optional() })).min(2).max(4),
  }),
  z.strictObject({
    block: z.literal('care-specialties'), ...section,
    // image: a photo card (preferred); icon: the older icon tile. meta: a short line such as price or days.
    items: z.array(z.strictObject({ title: text, description: text, icon: z.enum(iconNames).optional(), image: text.optional(), meta: text.optional(), href: text })).min(2),
  }),
  z.strictObject({
    block: z.literal('care-team'), ...section,
    layout: z.enum(['directory']).optional(),
    items: z.array(z.strictObject({ name: text, specialty: text, schedule: text, image: text, href: text, degree: text.optional(), bio: text.optional() })).min(1),
  }),
  // ---------- cx-: clinic ----------
  // Price list grouped by kind of visit.
  z.strictObject({
    block: z.literal('cx-prices'), eyebrow: text.optional(), title: text, description: text.optional(), action: link.optional(), note: text.optional(),
    groups: z.array(z.strictObject({ label: text, rows: z.array(z.strictObject({ service: text, detail: text.optional(), duration: text.optional(), price: text })).min(1).max(6) })).min(1).max(4),
  }),
  // Doctor profile card for a specialty page.
  z.strictObject({
    block: z.literal('cx-doctor'), image: text, name: text, degree: text, specialty: text, bio: text,
    facts: z.array(z.strictObject({ label: text, value: text })).min(1).max(5), quote: text.optional(),
  }),
  z.strictObject({
    block: z.literal('cx-visit-guide'), title: text, duration: text, image: text, caption: text,
    items: z.array(z.strictObject({ title: text, text })).min(2),
  }),
  z.strictObject({
    block: z.literal('cx-patient-stories'), title: text,
    items: z.array(z.strictObject({ quote: text, name: text, role: text, rating: z.number().int().min(1).max(5) })).min(2).max(3),
  }),
  // Slot picker: a strip of days and a grid of times (open, full, picked).
  z.strictObject({
    block: z.literal('cx-slots'), title: text, description: text.optional(),
    days: z.array(z.strictObject({ day: text, date: text, open: text.optional(), current: z.boolean().optional() })).min(3).max(7),
    groups: z.array(z.strictObject({ label: text, times: z.array(z.strictObject({ time: text, state: z.enum(['open', 'full', 'picked']), href: text.optional() })).min(1).max(10) })).min(1).max(3),
    note: text.optional(), action: link.optional(),
  }),
  // Booking ticket: code, doctor, details, what to bring.
  z.strictObject({
    block: z.literal('cx-booking'), status: text, code: text, title: text, doctor: text, image: text,
    rows: z.array(z.strictObject({ label: text, value: text })).min(2).max(6),
    notesTitle: text.optional(), notes: z.array(text).max(5).optional(), actions: z.array(link).max(2).optional(),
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
      time: text, duration: text, title: text, discipline: text, coach: text, availability: text,
      // Coach portrait shown beside the class; rows without href are full or not bookable online.
      image: text.optional(), href: text.optional(), room: text.optional(),
    })).min(1),
    days: z.array(text).min(2).max(7).optional(), active: z.number().int().min(0).optional(),
  }),
  // Class page and booking receipt: class photo, facts, coach card. `status` turns it into the confirmation.
  z.strictObject({
    block: z.literal('fitness-class'), image: text, discipline: text, title: text, description: text,
    facts: z.array(z.strictObject({ label: text, value: text })).min(2).max(6),
    coach: z.strictObject({ name: text, role: text, image: text, bio: text }),
    status: text.optional(), note: text.optional(), primary: link, secondary: link.optional(),
  }),
  z.strictObject({
    block: z.literal('fitness-coaches'), ...section,
    items: z.array(z.strictObject({ name: text, role: text, image: text, bio: text, classes: text, href: text.optional() })).min(2).max(6),
  }),
  z.strictObject({
    block: z.literal('fitness-gallery'), ...section,
    items: z.array(z.strictObject({ image: text, caption: text })).min(3).max(6),
  }),
  // Location and opening hours beside a static OSM map (tools/map.py); keeps the OSM attribution visible.
  z.strictObject({
    block: z.literal('fitness-visit'), ...section, map: text, address: text,
    hours: z.array(z.strictObject({ day: text, time: text })).min(1).max(7),
    contacts: z.array(z.strictObject({ label: text, value: text })).max(4).optional(),
    note: text.optional(),
  }),
  z.strictObject({
    block: z.literal('fitness-passes'), ...section,
    items: z.array(z.strictObject({
      name: text, price: text, interval: text, features: z.array(text).min(1), featured: z.boolean().optional(), action: link,
    })).min(2),
  }),
  z.strictObject({ block: z.literal('care-notice'), title: text, description: text, icon: z.enum(iconNames), action: link }),
];
