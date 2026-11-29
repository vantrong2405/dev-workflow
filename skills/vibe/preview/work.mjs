// Work blocks: CRM (cr-) and helpdesk (hd-). Zod schemas, framework-neutral JSON. Pattern: see market.mjs and finance.mjs.
// Keep fixtures plain text. Avatars are face crops looked up by name (src/work.jsx PEOPLE), company logos are monogram tiles drawn from the name,
// covers are lucide icons on tinted tiles or a photo (`image`). `emoji` is legacy and ignored. `href` is a screen id of the same kit.
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const imageTone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const tone = z.enum(['neutral', 'accent', 'success', 'warning', 'error']);
const hue = z.enum(['violet', 'green', 'red', 'blue', 'amber']);
const href = text.optional();
const pct = z.number().min(0).max(100);
// Optional card header: tinted icon chip, title and a range selector (same as the generic panels).
const head = { icon: icon.optional(), hue: hue.optional(), range: text.optional() };
const action = z.strictObject({ label: text, icon: icon.optional() });

export const workBlocks = [
  // ---------- CRM ----------
  // Kanban board: columns with counts and totals, cards with owner avatar, due tag and win probability.
  z.strictObject({
    block: z.literal('cr-kanban'),
    title: text.optional(), summary: text.optional(), filters: z.array(text).max(4).optional(), primary: text.optional(),
    columns: z.array(z.strictObject({
      label: text, hue, total: text, count: z.number().int().min(0).optional(),
      // drop: draws the dashed slot a dragged card would land in. empty: text of an empty column.
      drop: text.optional(), empty: text.optional(),
      cards: z.array(z.strictObject({
        company: text, deal: text, value: text, owner: text, due: text.optional(), dueTone: tone.optional(),
        prob: pct.optional(), tag: text.optional(), emoji: text.optional(), image: text.optional(), lifted: z.boolean().optional(), href,
      })),
    })).min(2).max(6),
  }),
  // Funnel: one bar per stage, narrowing, with the conversion rate to the next stage.
  z.strictObject({
    block: z.literal('cr-funnel'), title: text, ...head,
    stages: z.array(z.strictObject({ label: text, count: z.number().int().min(0), value: text, rate: text.optional() })).min(3).max(7),
  }),
  // Timeline of interactions (calls, emails, meetings, notes). `day` on an item starts a new day group.
  z.strictObject({
    block: z.literal('cr-timeline'), title: text, ...head,
    filters: z.array(text).max(5).optional(), composer: text.optional(),
    items: z.array(z.strictObject({ icon, tone: tone.optional(), type: text, title: text, body: text.optional(), who: text, when: text, day: text.optional(), tag: text.optional() })).min(2),
  }),
  // Chevron progress bar of a deal's stage.
  z.strictObject({
    block: z.literal('cr-stage-bar'),
    stages: z.array(z.strictObject({ label: text, days: text.optional() })).min(3).max(7),
    current: z.number().int().min(0), note: text.optional(),
  }),
  // Week agenda: seven day columns with timed events.
  z.strictObject({
    block: z.literal('cr-week'), title: text, ...head, legend: z.array(z.strictObject({ label: text, tone })).max(4).optional(),
    days: z.array(z.strictObject({
      label: text, date: text, today: z.boolean().optional(),
      events: z.array(z.strictObject({ time: text, title: text, who: text.optional(), icon, tone: tone.optional() })),
    })).length(7),
  }),
  // Task list with checkboxes, owners and due tags.
  z.strictObject({
    block: z.literal('cr-tasks'), title: text, ...head, link: text.optional(),
    items: z.array(z.strictObject({ title: text, meta: text.optional(), who: text, due: text, dueTone: tone.optional(), done: z.boolean().optional(), tag: text.optional() })).min(1),
  }),
  // Contact or company header: big avatar, tags, facts, quick actions and numbers.
  z.strictObject({
    block: z.literal('cr-profile'),
    name: text, role: text, company: text.optional(), status: text, statusTone: tone.optional(), tags: z.array(text).max(5).optional(), emoji: text.optional(), image: text.optional(),
    actions: z.array(action).max(4),
    facts: z.array(z.strictObject({ label: text, value: text, icon })).min(2).max(6),
    stats: z.array(z.strictObject({ label: text, value: text })).max(4).optional(),
  }),
  // Leads inbox: avatar, source, buying signals, a score ring and quick actions.
  z.strictObject({
    block: z.literal('cr-leads'),
    tabs: z.array(z.strictObject({ label: text, count: z.number().int().min(0) })).min(2).max(5), active: z.number().int().min(0).optional(),
    search: text.optional(), primary: text.optional(), convert: text, dismiss: text,
    rows: z.array(z.strictObject({
      name: text, company: text, source: text, sourceIcon: icon, signal: text, score: z.number().int().min(0).max(100), band: text, time: text, href,
    })).min(1),
  }),
  // Compact list of deals: company, owner avatar, stage chip, value and win probability.
  z.strictObject({
    block: z.literal('cr-deal-list'), title: text, ...head, link: text.optional(),
    items: z.array(z.strictObject({ company: text, deal: text, value: text, stage: text, stageTone: tone.optional(), owner: text, prob: pct, icon: icon.optional(), tone: imageTone.optional(), emoji: text.optional(), image: text.optional(), href })).min(1),
  }),
  // Contacts table with avatar cell, owner chip, tags and status.
  z.strictObject({
    block: z.literal('cr-contacts'),
    search: text.optional(), filters: z.array(text).max(3).optional(), primary: text.optional(),
    columns: z.array(text).length(6),
    rows: z.array(z.strictObject({
      name: text, email: text, company: text, owner: text, tags: z.array(text).max(3), last: text, status: text, statusTone: tone.optional(), href,
    })),
    footer: text.optional(),
  }),

  // ---------- Helpdesk ----------
  // Ticket list: filter tabs, priority stripe, channel icon, SLA countdown meter, assignee avatar. compact = two-line rows for a split inbox.
  z.strictObject({
    block: z.literal('hd-tickets'),
    compact: z.boolean().optional(), search: text.optional(), primary: text.optional(),
    tabs: z.array(z.strictObject({ label: text, count: z.number().int().min(0) })).min(2).max(5), active: z.number().int().min(0).optional(),
    columns: z.array(text).max(7).optional(),
    rows: z.array(z.strictObject({
      id: text, subject: text, who: text, channel: icon, priority: text, level: z.enum(['urgent', 'high', 'normal', 'low']),
      sla: z.strictObject({ label: text, pct, state: z.enum(['ok', 'warn', 'late']) }),
      assignee: text.optional(), status: text, statusTone: tone.optional(), time: text, unread: z.boolean().optional(), selected: z.boolean().optional(), href,
    })).min(1),
  }),
  // Conversation: customer and agent messages, internal notes, system events and the reply box with canned replies.
  z.strictObject({
    block: z.literal('hd-thread'),
    effect: fxBackdropSchema.optional(),
    id: text, subject: text, status: text, statusTone: tone.optional(), meta: z.array(text).max(4).optional(), actions: z.array(action).max(3).optional(),
    messages: z.array(z.strictObject({
      kind: z.enum(['customer', 'agent', 'note', 'event']),
      who: text, role: text.optional(), time: text, channel: text.optional(),
      paragraphs: z.array(text).max(5).optional(), attachments: z.array(z.strictObject({ name: text, size: text })).max(3).optional(),
    })).min(2),
    reply: z.strictObject({ tabs: z.array(text).length(2), draft: text, to: text, canned: z.array(text).max(5), then: text, send: text }).optional(),
  }),
  // Right panel of a ticket: requester, properties, tags, SLA and related tickets.
  z.strictObject({
    block: z.literal('hd-side'),
    requester: z.strictObject({ name: text, email: text, org: text, stats: z.array(z.strictObject({ label: text, value: text })).max(3).optional() }),
    propsTitle: text, props: z.array(z.strictObject({ label: text, value: text, tone: tone.optional() })).min(2),
    tagsTitle: text, tags: z.array(text).min(1).max(6),
    sla: z.strictObject({ title: text, remaining: text, pct, state: z.enum(['ok', 'warn', 'late']), rows: z.array(z.strictObject({ label: text, value: text })).max(3) }),
    relatedTitle: text, related: z.array(z.strictObject({ id: text, title: text, status: text, tone: tone.optional(), href })).max(4),
  }),
  // SLA compliance meters with a target tick.
  z.strictObject({
    block: z.literal('hd-sla'), title: text, ...head,
    items: z.array(z.strictObject({ label: text, value: pct, target: pct, display: text, hint: text.optional(), icon: icon.optional() })).min(2).max(6),
  }),
  // Agent leaderboard.
  z.strictObject({
    block: z.literal('hd-leaderboard'), title: text, ...head, columns: z.array(text).length(3),
    items: z.array(z.strictObject({ name: text, role: text, solved: z.number().int().min(0), csat: text, frt: text, share: pct })).min(2).max(8),
  }),
  // Knowledge base search hero with popular searches.
  z.strictObject({
    block: z.literal('hd-kb-search'),
    eyebrow: text.optional(), title: text, description: text, placeholder: text, button: text, popularLabel: text, popular: z.array(text).max(6), image: text.optional(),
  }),
  // Knowledge base categories.
  z.strictObject({
    block: z.literal('hd-categories'), columns: z.union([z.literal(3), z.literal(4)]).optional(),
    items: z.array(z.strictObject({ icon: icon.optional(), emoji: text.optional(), image: text.optional(), label: text, description: text, count: text, tone: imageTone, href })).min(2).max(8),
  }),
  // Article list (rows) or cards.
  z.strictObject({
    block: z.literal('hd-articles'), title: text.optional(), link: text.optional(), layout: z.enum(['list', 'grid']).optional(),
    items: z.array(z.strictObject({ title: text, excerpt: text.optional(), category: text, views: text.optional(), helpful: text.optional(), updated: text, icon: icon.optional(), emoji: text.optional(), image: text.optional(), tone: imageTone.optional(), href })).min(1),
  }),
  // Article page with a table of contents, steps, tips and a helpful vote.
  z.strictObject({
    block: z.literal('hd-article'),
    crumbs: z.array(text).min(1).max(4), title: text, intro: text.optional(),
    author: z.strictObject({ name: text, role: text }), updated: text, readTime: text,
    tocTitle: text,
    sections: z.array(z.strictObject({
      heading: text, paragraphs: z.array(text).optional(), steps: z.array(text).optional(), tip: text.optional(), tipTone: tone.optional(),
    })).min(2),
    helpful: z.strictObject({ question: text, yes: text, no: text, note: text }),
  }),
  // Automation rules and macros with on/off switches.
  z.strictObject({
    block: z.literal('hd-rules'), search: text.optional(), filters: z.array(text).max(3).optional(), primary: text.optional(),
    columns: z.array(text).length(5),
    rows: z.array(z.strictObject({
      name: text, description: text, type: text, typeTone: tone.optional(), trigger: text, action: text, runs: text, on: z.boolean(), status: text,
    })).min(1),
  }),
  // Customers table with avatar cell, plan chip, open tickets and satisfaction.
  z.strictObject({
    block: z.literal('hd-customers'),
    search: text.optional(), filters: z.array(text).max(3).optional(), primary: text.optional(),
    columns: z.array(text).length(6),
    rows: z.array(z.strictObject({
      name: text, email: text, org: text, plan: text, planTone: tone.optional(), open: text, csat: text, last: text, href,
    })),
  }),
];
