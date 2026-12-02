import { z } from 'zod';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const link = z.strictObject({ label: text, href: text });

// One in-app screen drawn in CSS for li-steps: a title, then chat bubbles (side) or plain rows, an optional answer chip.
const screen = z.strictObject({
  title: text, sub: text.optional(),
  rows: z.array(z.strictObject({ text, sub: text.optional(), side: z.enum(['left', 'right']).optional(), state: z.enum(['correct', 'wrong']).optional() })).min(1).max(5),
  button: text.optional(),
});

export const lingoBlocks = [
  z.strictObject({
    block: z.literal('li-welcome'), eyebrow: text, title: text, description: text,
    mascot: text, mascotWave: text.optional(), image: text, prompt: text, reply: text,
    effect: fxBackdropSchema.optional(),
    action: link, secondary: link,
  }),
  // Numbered "how a lesson works": one phone screen per step, built from the lesson's own data.
  z.strictObject({
    block: z.literal('li-steps'), title: text, description: text.optional(), action: link.optional(),
    items: z.array(z.strictObject({ title: text, text, screen, action: link.optional() })).min(2).max(4),
  }),
  z.strictObject({
    block: z.literal('li-path'),
    title: text,
    description: text.optional(),
    action: link.optional(),
    items: z.array(z.strictObject({
      title: text,
      description: text,
      level: text,
      duration: text,
      image: text,
      status: text.optional(),
      href: text.optional(),
    })).min(1),
  }),
  z.strictObject({
    block: z.literal('li-dialogue'),
    title: text,
    context: text,
    image: text,
    turns: z.array(z.strictObject({ speaker: text, phrase: text, translation: text })).min(2),
    action: link,
  }),
  z.strictObject({
    block: z.literal('li-flashcards'),
    title: text,
    description: text,
    items: z.array(z.strictObject({ word: text, sound: text, type: text, meaning: text, example: text })),
    empty: text.optional(),
    action: link.optional(),
  }).refine(block => block.items.length > 0 || Boolean(block.empty), { path: ['empty'], message: 'Supply an empty-state title' }),
  z.strictObject({
    block: z.literal('li-quiz'), mascot: text.optional(),
    title: text,
    prompt: text,
    sentence: text,
    options: z.array(z.strictObject({ choice: text, feedback: text, correct: z.boolean() })).min(2).max(4),
    action: link,
  }).refine(block => block.options.filter(option => option.correct).length === 1, { path: ['options'], message: 'Supply one correct answer' }),
  z.strictObject({
    block: z.literal('li-week'), mascot: text.optional(),
    title: text,
    description: text,
    days: z.array(z.strictObject({ label: text, completed: z.boolean(), today: z.boolean().optional() })).length(7),
    action: link,
  }),
];
