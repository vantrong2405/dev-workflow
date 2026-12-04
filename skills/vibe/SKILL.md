---
name: vibe
description: >-
  Shape a rough React or Next.js feature request into business flows, a reviewed implementation
  plan, and image previews rendered from reusable React, Tailwind and shadcn/ui templates.
argument-hint: "<rough feature request or existing Vibe task ID>"
arguments: [input]
disable-model-invocation: false
---

# /ak:vibe

For a new Vibe task, inspect the brief and the relevant project entry point. Tell
the user what you think they want to achieve, which deliverable below fits, and why.
Ask about the user journey or desired output only where the answer would change the
work. Answer simple usage questions directly.

Choose the delivery mode for implementation using the installed AK `start` skill.
Route an isolated Quick edit through its short path. Beyond a Quick look, keep one worklog for
a Vibe design or formal implementation. Reassess delivery risk when scope changes.

**Team: solo by default.** Work solo unless the brief names a team or agents, or the
task is a new app or cross-system change with independent parts. Only then offer, in
the user's language, native agents or a cross-platform team, recommend one, and say
what each teammate would contribute; fold it into any essential scope question. When
asked to decide, choose the smallest adequate team from the available, authorized
hosts. A required independent review is not a reason to ask: request it at review
time. On resume reuse the team and outstanding assignments recorded in the worklog.

For team execution, read the Agent teams section in the skill's `references/vibe.md`.
Team choice and delivery risk are independent. Preserve required reviews and
user decisions for the selected route.

| Deliverable | Route | Done when |
|---|---|---|
| Quick look (default for "show me", "mockup", "vibe" with no build request) | Restate the screens and states in chat → pick the closest kit or template → render one contact sheet | User sees the image; no worklog, spec, plan or redteam |
| Design handoff | Trace flow → design the disputed states → challenge the handoff | User has the scoped design, revision, decisions and runtime acceptance checks for development |
| Existing feature | Trace caller and existing UI/API/schema → plan/redteam → build → review/test | Accepted behavior verified on current source |
| New app or cross-system change | Agree stack, flows and contracts → review plan → scaffold missing pieces → implement and verify | Applicable acceptance, integration and browser checks pass; archive verified spec changes |

**Quick look.** Render into a temporary directory outside product source with synthetic
fixtures and send the PNG. Iterate on feedback the same way. Make no product edits.
When the user asks to build, keep a handoff, or the request touches money,
authorization or PII, switch to the matching route below and reuse the accepted
image as its visual input.

**BA docs.** Beyond a Quick look, if the product has `.docs/` (the BA set from `templates/docs/`), read it first:
`11-requirements-register.html` for scope, then the BRD/SRS, use cases, user stories, data and
wireframes the task touches, and `12-decision-log.html`. Cite their IDs (`BR-`, `FR-`, `NFR-`,
`UC-`, `US-`) in the spec and plan instead of restating them; a conflict between code and
`.docs/` is a clarify question. For a New app without `.docs/`, offer once to copy
`templates/docs/` there and fill it before the spec; copy only on the user's yes, otherwise continue.
A new business decision goes into `12-decision-log.html` and the register as well as the worklog.

**Discover once.** Use existing project conventions and spec/clarify evidence. Keep the rule at
its source and cite its scenario/AC in the worklog. For lasting behavior changes use
`references/vibe-specs.md` and its change checklist. For a linear check, write the condition
and outcome. Draw a Mermaid `flowchart` in the worklog for material branches in actors,
permissions, state or side effects (use the `diagram-design` skill instead only if this host has it installed). Required UI bug reproduction under `references/ui-verification.md` still applies.

**Preview only a decision.** For a backend-only change, record why a visual input is absent.
For an existing screen, reuse the product tokens and patterns. Render only the affected
states and their required background with `vibe-design` / `vibe-render`. For an unresolved
brand, compare directions on one representative screen first; detail only the selected
direction. Present the decision image and keep the rest in its manifest. Reuse unchanged
render outputs. See `references/vibe.md` when rendering. If the optional preview kit is
missing, extract the matching UI archive before rendering.

**Handoff or plan.** For design only, challenge whether the image could look correct with
broken behavior. Include actionable assertions and mark runtime checks pending. Stop at
handoff. For implementation, select the stack once: respect the existing app or explicit
brief; the bundled new fullstack starter uses Next.js, NestJS and Postgres. Identify success
and error contracts, permissions and data ownership. If storage changes, use `vibe-db` to
draft the schema in the worklog before final plan review. Link applicable ACs, targets,
checks and visual inputs using `templates/vibe/plan.md` in the normal plan. Bind any Vibe
spec revision. Run `:plan` / `:redteam` on that worklog. Store each finding once in the
standard Counterexamples table. Recheck revised inputs and the actual G4 gate before build
and on resume.

**Decisions.** Present the reviewed plan and obtain explicit go-ahead to build. Decisions
ready together may be requested in one turn; record the separate scope, revision and
actual response for design, schema, build and required G3 approvals. An image approval
alone does not authorize code or upload. Use Stitch only for a requested external handoff
with permission to send the approved synthetic images. Local handoff can proceed on its
own. Reconcile material returned changes with the plan and approvals.

**Implement.** Use `vibe-core` for missing infrastructure. After environment setup and
schema approval, create/apply the required migration once and verify on a clean database.
Use `vibe-poc` only for a named hypothesis, trial and exit decision; keep fixed data and
temporary code in an isolated demo environment. Otherwise go directly to the real slice
with `vibe-live`. Follow `references/vibe-fullstack.md` for fullstack tasks. Confirm a
trial outcome before building on that POC. If a contract changes, update affected scenarios
and the reviewed plan before further code.

**Verify and archive.** Use `:build`, `:review`, `:test` and `:check` on the same worklog.
Reuse an executed check only if its command, assertions, data and source state still match.
Replace temporary markers, verify behavior on the real app, run applicable browser/golden
checks and close tasks with evidence. Archive a linked change only after spec revision,
checklist and G8 checks pass.
