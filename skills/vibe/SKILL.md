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

Resolve one project and worklog. From the brief and the existing repo, choose the
deliverable below. Confirm only a choice that changes scope, behavior or authority.

| Deliverable | Route | Done when |
|---|---|---|
| Design handoff | Trace flow → design the disputed states → challenge the handoff | User has the scoped design, revision, decisions and runtime acceptance checks for development |
| Existing feature | Trace caller and existing UI/API/schema → plan/redteam → build → review/test | Accepted behavior verified on current source |
| New app or cross-system change | Agree stack, flows and contracts → review plan → scaffold missing pieces → implement and verify | Applicable acceptance, integration and browser checks pass; archive verified spec changes |

**Discover once.** Use existing project conventions and spec/clarify evidence. Keep the rule at
its source and cite its scenario/AC in the worklog. For lasting behavior changes use
`references/vibe-specs.md` and its change checklist. For a linear check, write the condition
and outcome. Draw with `diagram-design` for material branches in actors, permissions, state
or side effects. Required UI bug reproduction under `references/ui-verification.md` still applies.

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
