// Project and people-ops blocks (board, sprint, timeline, HR). Zod schemas, framework-neutral JSON. Pattern: see market.mjs and finance.mjs.
// People are face crops looked up by name or initials (src/work.jsx PEOPLE); covers are photos (`image`) or lucide icons on tinted tiles (`icon`); `emoji` is legacy and ignored.
// pj-* = project / sprint management ("Nhịp" kit), hr-* = people-ops portal ("Nhân Hòa" kit).
import { z } from 'zod';
import { iconNames } from './shells.mjs';
import { fxBackdropSchema } from './fx.mjs';

const text = z.string().trim().min(1);
const icon = z.enum(iconNames);
const tone = z.enum(['accent', 'success', 'warning', 'chart', 'neutral']);
const state = z.enum(['neutral', 'accent', 'success', 'warning', 'error']);
const hue = z.enum(['violet', 'green', 'red', 'blue', 'amber']);
const href = text.optional();
const priority = z.enum(['urgent', 'high', 'medium', 'low']);
const person = { initials: z.string().trim().min(1).max(3), hue: hue.optional() };
const percent = z.number().min(0).max(100);

const orgNode = z.lazy(() => z.strictObject({
  name: text, role: text, ...person, count: text.optional(), href,
  reports: z.array(orgNode).max(8).optional(),
}));

export const projectBlocks = [
  // ---------- project / sprint (pj-) ----------
  z.strictObject({
    block: z.literal('pj-toolbar'), title: text, code: text.optional(), sprint: text.optional(),
    views: z.array(z.strictObject({ label: text, icon, href, current: z.boolean().optional() })).min(2).max(5),
    people: z.array(z.strictObject({ ...person })).max(6).optional(), more: text.optional(),
    filters: z.array(text).max(3).optional(), action: z.strictObject({ label: text, icon: icon.optional() }).optional(),
  }),
  z.strictObject({
    block: z.literal('pj-overview'), code: text, title: text, description: text.optional(), effect: fxBackdropSchema.optional(),
    status: text, statusTone: state, percent, ringLabel: text,
    meta: z.array(z.strictObject({ label: text, value: text })).min(2).max(5),
    milestones: z.array(z.strictObject({ label: text, date: text, state: z.enum(['done', 'current', 'todo']) })).min(2).max(7),
  }),
  z.strictObject({
    block: z.literal('pj-burndown'), title: text, description: text.optional(), icon: icon.optional(),
    unit: text, ideal: z.array(z.number().min(0)).min(3).max(30), actual: z.array(z.number().min(0)).min(1).max(30),
    labels: z.array(text).min(2).max(8), todayLabel: text.optional(),
    summary: z.array(z.strictObject({ label: text, value: text, tone: state.optional() })).max(3).optional(),
  }),
  z.strictObject({
    block: z.literal('pj-workload'), title: text, description: text.optional(), icon: icon.optional(), range: text.optional(), href,
    unit: text,
    items: z.array(z.strictObject({ name: text, role: text.optional(), ...person, load: z.number().min(0), capacity: z.number().positive(), tasks: text.optional(), note: text.optional() })).min(2).max(10),
  }),
  z.strictObject({
    block: z.literal('pj-board'),
    columns: z.array(z.strictObject({
      title: text, tone: state.optional(), limit: text.optional(), empty: text.optional(), add: text.optional(),
      cards: z.array(z.strictObject({
        key: text, title: text, href,
        labels: z.array(z.strictObject({ text, hue })).max(3).optional(),
        priority, ...person, subtasks: text.optional(), due: text.optional(), dueTone: state.optional(),
        comments: z.number().int().min(0).optional(), points: text.optional(), done: z.boolean().optional(),
      })).max(8),
    })).min(3).max(5),
  }),
  z.strictObject({
    block: z.literal('pj-backlog'), title: text.optional(), search: text.optional(),
    groups: z.array(z.strictObject({
      title: text, dates: text.optional(), goal: text.optional(), points: text, tag: text.optional(), tagTone: state.optional(), open: z.boolean().optional(),
      items: z.array(z.strictObject({
        key: text, title: text, href, type: z.enum(['story', 'bug', 'task', 'epic']), labels: z.array(z.strictObject({ text, hue })).max(2).optional(),
        priority, ...person, points: text, status: text, statusTone: state,
      })).max(10),
    })).min(1).max(4),
  }),
  z.strictObject({
    block: z.literal('pj-task'), code: text, type: z.enum(['story', 'bug', 'task', 'epic']), title: text, status: text, statusTone: state,
    paragraphs: z.array(text).min(1).max(4),
    criteria: z.array(text).max(5).optional(), criteriaTitle: text.optional(),
    actions: z.array(z.strictObject({ label: text, icon: icon.optional() })).max(3).optional(),
  }),
  z.strictObject({
    block: z.literal('pj-checklist'), title: text, icon: icon.optional(), add: text.optional(),
    items: z.array(z.strictObject({ text, done: z.boolean(), assignee: z.string().trim().max(3).optional() })).min(2).max(10),
  }),
  z.strictObject({
    block: z.literal('pj-attachments'), title: text, upload: text.optional(),
    items: z.array(z.strictObject({ name: text, meta: text, icon: icon.optional(), emoji: text.optional(), image: text.optional(), tone: tone.optional() })).min(1).max(6),
  }),
  z.strictObject({
    block: z.literal('pj-comments'), title: text, placeholder: text, send: text,
    items: z.array(z.strictObject({ author: text, ...person, time: text, text, role: text.optional(), reactions: z.array(z.union([text, z.strictObject({ icon, count: text })])).max(3).optional() })).min(1).max(6),
  }),
  z.strictObject({
    block: z.literal('pj-props'), title: text.optional(),
    items: z.array(z.strictObject({
      label: text, value: text.optional(), initials: z.string().trim().max(3).optional(), hue: hue.optional(),
      chips: z.array(z.strictObject({ text, hue })).max(4).optional(), tone: state.optional(),
    })).min(2).max(12),
  }),
  z.strictObject({
    block: z.literal('pj-gantt'), title: text.optional(), description: text.optional(),
    months: z.array(z.strictObject({ label: text, weeks: z.number().int().min(1).max(6) })).min(2).max(6),
    today: z.number().min(0), todayLabel: text,
    rows: z.array(z.strictObject({
      label: text, sub: text.optional(), ...person, start: z.number().int().min(0), span: z.number().int().min(1), progress: percent, hue,
      bar: text.optional(), state: z.enum(['done', 'active', 'planned', 'risk']), href,
    })).min(3).max(10),
    milestones: z.array(z.strictObject({ label: text, at: z.number().int().min(0), row: z.number().int().min(0) })).max(4).optional(),
    deps: z.array(z.strictObject({ from: z.number().int().min(0), to: z.number().int().min(0) })).max(8).optional(),
    legend: z.array(z.strictObject({ label: text, state: z.enum(['done', 'active', 'planned', 'risk']) })).max(4).optional(),
  }),
  z.strictObject({
    block: z.literal('pj-split'), title: text, description: text.optional(), icon: icon.optional(), total: text,
    segments: z.array(z.strictObject({ label: text, value: z.number().min(0), display: text, hue })).min(2).max(4),
  }),
  z.strictObject({
    block: z.literal('pj-projects'), columns: z.union([z.literal(2), z.literal(3)]), layout: z.enum(['cards', 'table']).optional(),
    items: z.array(z.strictObject({
      code: text, name: text, description: text, icon: icon.optional(), emoji: text.optional(), image: text.optional(), tone, href,
      lead: z.strictObject({ ...person }), members: z.array(z.strictObject({ ...person })).max(5), extra: text.optional(),
      percent, tasks: text, due: text, status: text, statusTone: state,
    })).min(2).max(9),
  }),

  // ---------- HR (hr-) ----------
  z.strictObject({
    block: z.literal('hr-people'), variant: z.enum(['table', 'grid', 'list']), title: text.optional(), search: text.optional(), filters: z.array(text).max(3).optional(),
    columns: z.array(text).min(4).max(8).optional(), toggle: z.strictObject({ table: text, grid: text }).optional(), primary: text.optional(), link: text.optional(), icon: icon.optional(),
    items: z.array(z.strictObject({
      name: text, ...person, role: text, dept: text, code: text.optional(), email: text.optional(), place: text.optional(), since: text.optional(),
      status: text.optional(), statusTone: state.optional(), note: text.optional(), noteIcon: icon.optional(), href,
    })).min(1).max(12),
  }),
  z.strictObject({
    block: z.literal('hr-profile'), name: text, ...person, role: text, dept: text, status: text, statusTone: state,
    chips: z.array(text).max(4).optional(),
    contacts: z.array(z.strictObject({ icon, value: text })).max(4).optional(),
    facts: z.array(z.strictObject({ label: text, value: text })).min(3).max(5),
    actions: z.array(z.strictObject({ label: text, icon: icon.optional() })).max(3).optional(),
  }),
  z.strictObject({
    block: z.literal('hr-approvals'), title: text, description: text.optional(), icon: icon.optional(), range: text.optional(), approve: text, reject: text,
    items: z.array(z.strictObject({
      name: text, ...person, type: text, typeHue: hue.optional(), range: text, days: text, reason: text.optional(), sent: text,
      state: z.enum(['pending', 'approved', 'rejected']), stateLabel: text.optional(), warn: text.optional(), href,
    })).min(1).max(8),
  }),
  z.strictObject({
    block: z.literal('hr-balances'), title: text.optional(), columns: z.union([2, 3, 4].map(n => z.literal(n))).optional(),
    items: z.array(z.strictObject({ label: text, icon: icon.optional(), used: z.number().min(0), total: z.number().positive(), display: text, hint: text.optional(), hue })).min(2).max(8),
  }),
  z.strictObject({
    block: z.literal('hr-calendar'), title: text, description: text.optional(), icon: icon.optional(), range: text.optional(),
    days: z.array(z.strictObject({ label: text, date: text, weekend: z.boolean().optional() })).min(5).max(21), today: z.number().int().min(0),
    legend: z.array(z.strictObject({ label: text, kind: z.enum(['leave', 'sick', 'wfh', 'holiday']) })).max(4),
    rows: z.array(z.strictObject({ name: text, ...person, cells: z.array(z.enum(['', 'leave', 'sick', 'wfh', 'holiday'])).min(5).max(21) })).min(2).max(8),
  }),
  z.strictObject({
    block: z.literal('hr-timesheet'), title: text, description: text.optional(), icon: icon.optional(), range: text.optional(),
    days: z.array(z.strictObject({ label: text, date: text, weekend: z.boolean().optional() })).min(5).max(7), today: z.number().int().min(0),
    totalLabel: text, legend: z.array(z.strictObject({ label: text, flag: z.enum(['late', 'absent', 'leave', 'ot']) })).max(4),
    rows: z.array(z.strictObject({
      name: text, ...person, dept: text.optional(), total: text, target: text.optional(),
      cells: z.array(z.strictObject({ hours: z.string(), flag: z.enum(['', 'late', 'absent', 'leave', 'ot']).optional(), note: text.optional() })).min(5).max(7),
    })).min(2).max(10),
  }),
  z.strictObject({
    block: z.literal('hr-pipeline'),
    columns: z.array(z.strictObject({
      title: text, tone: state.optional(), empty: text.optional(), total: text.optional(),
      cards: z.array(z.strictObject({
        name: text, ...person, role: text, source: text, rating: z.number().min(0).max(5).optional(), age: text, tags: z.array(text).max(2).optional(), note: text.optional(), noteIcon: icon.optional(), href,
      })).max(6),
    })).min(3).max(5),
  }),
  z.strictObject({
    block: z.literal('hr-orgchart'), title: text.optional(), root: orgNode,
    legend: text.optional(),
  }),
];
