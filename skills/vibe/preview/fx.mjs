// The fx-stage block: a hero "stage" with a live 3D/animated scene (three.js) behind headline text. Each site picks its own `kind`
// (files in src/fx/kinds/). `config` is passed to the effect untouched, so effects define their own options.
import { z } from 'zod';

const text = z.string().trim().min(1);
const action = z.strictObject({ label: text, href: text.optional(), primary: z.boolean().optional() });
export const fxBackdropSchema = z.strictObject({
  kind: z.string().regex(/^[a-z0-9-]+$/),
  config: z.record(z.string(), z.unknown()).optional(),
});

export const fxBlocks = [
  // A card with a 3D scene and a caption: 3D charts (ui-bars, ui-donut), illustrations (ui-success, ui-lock ...) inside rows of a page.
  fxBackdropSchema.extend({
    block: z.literal('fx-panel'),
    title: text.optional(),
    description: text.optional(),
    height: z.number().int().min(160).max(640).optional(),
    legend: z.array(z.strictObject({ label: text, value: text.optional() })).max(8).optional(),
    action: action.optional(),
  }),
  fxBackdropSchema.extend({
    block: z.literal('fx-stage'),
    eyebrow: text.optional(),
    title: text,
    description: text.optional(),
    actions: z.array(action).max(3).optional(),
    stats: z.array(z.strictObject({ value: text, label: text })).max(4).optional(),
    note: text.optional(),
    height: z.number().int().min(260).max(820).optional(),
    align: z.enum(['left', 'center']).optional(),
    tone: z.enum(['dark', 'light']).optional(),
    // Shown behind the scene and when WebGL is unavailable (a photo under a scrim).
    image: text.optional(),
  }),
];
