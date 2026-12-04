# Vibe conventions

> Paths: `skills/vibe/preview/…` means the installed Vibe skill's own `preview/` folder, wherever the host put that skill.
> `../docs/…` pages exist only in the ak repo checkout; after a `--path` install, open them from the repo or skip them.

A Quick look needs only the Kits and Mockup catalog sections below (the render commands are in Mockup catalog); it keeps no worklog.
Otherwise use one isolated worklog per request. The business flow, template configuration, reviewed plan
and test evidence share the same acceptance IDs. Use the document revision plus exact image
fingerprints in the worklog so an approval refers to a specific set of images.
For lasting business behavior, read [Vibe business specifications](vibe-specs.md). Use the
change's checklist for progress and the linked worklog for review and test evidence.

For features with a backend and a database, schema planning, infrastructure setup and the optional trial are in [Vibe fullstack flow](vibe-fullstack.md).

## Agent teams

The active agent coordinates unless the user names another lead. If the requested
lead runs on a different platform, hand it the brief and team choice through the
configured dispatcher and retain its handle. If that handoff is unavailable,
explain which platform can actually lead before proceeding with a changed team.
Before dispatch,
define the team in one line per assignment: platform, role, question or owned
files, and the evidence to return. Choose roles from the task. For example, on a
checkout redesign Claude could coordinate, Codex could trace duplicate submissions,
and Antigravity could inspect the mobile confirmation screen once a preview exists.

- **Solo.** The lead does the work. If delivery requires an independent reviewer,
  surface that dependency and accept a separate human review or an authorized agent.
- **Native team.** Use the current platform's available subagent tools. Choose a
  fresh reviewer session for an independent opinion. Delegate only work with a
  useful result of its own.
- **Cross-platform team.** Use the host's configured dispatcher, such as Orca
  orchestration when available. Send each approved platform a task with the same
  revision and an explicit deliverable. Each platform lead may in turn use its
  own native subagents when supported and permitted: a Claude worker can split
  its investigation in Claude, and a Codex worker can do the same in Codex.
  The platform lead returns one consolidated result to the coordinator. If a
  host or nested dispatch is unavailable, report it and use a feasible assignment
  within the user's chosen team. Ask if a required role needs a different host.

Parallelize independent questions. Sequence work that consumes another worker's
output. Give each writable file one owner at a time. Give the reviewer the
requirements, revision, and source evidence; let them form an initial judgment
before seeing the author's rationale or other verdicts. Ask for a concrete
counterexample or evidence that rules it out.

Keep the team choice and actual dispatch IDs or session handles with the existing
task record. Reuse active assignments on resume. The coordinator reconciles
disagreements against a test or the stated requirement and records findings once.
A timeout leaves the assignment pending. Record `separate-agent` only after a
separate reviewer returns evidence on the relevant revision. Team selection
grants delegation within the chosen scope; build and release follow their own approvals.

## Files in the worklog

Use the rows applicable to the requested deliverable. A design handoff can end with the
selected visuals, pending behavior checks and the user’s decision.

| Artifact | Source template | Convention |
|---|---|---|
| `02-spec.md` | `templates/02-spec.md` with `templates/vibe/business-flow.md` | The flow appendix records actors, prerequisites, conditions, outcomes, and side effects. Keep `FLOW-01` and `AC-01` IDs stable. Each materially different branch gets its own acceptance ID. Mark each unresolved rule and preserve its final decision. |
| `evidence/vibe/flows/` | Mermaid `flowchart` (or `diagram-design` if installed) | Name diagrams by flow and revision. Use the same branch IDs as the spec. A new business decision updates the spec, diagram, plan and affected mockup together. |
| `evidence/vibe/<revision>/design.md` | `templates/vibe/design.md` | Use `vibe-design` before rendering. Record product-specific design directions, sourced palette roles and screen state decisions. |
| `evidence/vibe/<revision>/mockup.json` | `skills/vibe/preview/mockup.example.json` | Every image has a unique screen ID, template variant, scene and mapped acceptance IDs. Set synthetic fixtures, intended viewport and locale explicitly. Use the catalog options below. |
| `04-plan.md` | `templates/04-plan.md` with `templates/vibe/plan.md` | Keep the required plan fields. Add the mapping for each applicable flow branch, component, scenario and approved image. Review the latest revision. |
| `04b-plan-review.md` | `templates/04b-plan-review.md` with `templates/vibe/redteam.md` | Use the normal review verdict and fingerprint. For every challenge, name its consequence, evidence and resolution. |
| `evidence/vibe/approvals.md` | `templates/vibe/approval.md` | Record exactly what the user approved, including the inputs and produced image fingerprints. Track Stitch input and output separately. |

## Discovery and decisions

Use one pass to read repo rules, trace business behavior and draft the work. Compare the
request to existing roles, transitions and dependencies. An open business question must say
which behavior, scope or test would change. Routine defaults such as a dialog versus a page
belong to the agent and can be revised after the user sees the preview. Keep project-wide
rules in the existing project form and task decisions in this worklog.

For a simple linear rule, record condition and outcome against its AC. Draw a Mermaid `flowchart` when material branches change actors, permissions, states or side effects; required UI reproduction diagrams follow `:flow-diagram`. Keep the happy path easy to follow and
show meaningful branches for permission, state, failure or retry when applicable. A node
identifies a business action or outcome. Put each branch's condition on its connector. Carry
the same IDs into the implementation and test mapping. Show the diagram alongside the draft
plan before asking the user to approve the mockup.

## Page shell

`workspace.shell` only picks how the menu is laid out: `grouped` (sidebar, the default for dashboards),
`icon-hover` (icon rail that opens on hover), `top-nav` (horizontal menu, used by storefronts), plus a few
sidebar variants listed in `preview/shells.mjs`. It is a setting, not something to show the user: the screens
and the domain kit matter, and an AI changes the shell in one line. Navigation items take `icon`, `group`,
`badge` and `children`; `workspace.user` fills the footer menu; the breadcrumb comes from the screen label,
split on ` / `. On a phone the sidebar becomes a sheet.

## Kits

When several screens need a common domain layout, consult the matching kit as real HTML pages built from framework-neutral blocks. See [Mockup kits](vibe-kits.md).

## Mockup catalog

| Template | Variants | Scenes |
|---|---|---|
| `dashboard` | `overview` | `default` |
| `list` | `comfortable`, `compact` | `default`, `empty` |
| `detail` | `panel`, `page` | `default` |
| `form` | `dialog`, `page` | `default`, `invalid` |

Each screen's `data` supplies text and fixtures. The selected template controls layout,
component structure and styles. Model the next screen or business outcome for every displayed
action in the spec. Choose supported variants, alter the data or add a supported screen to
iterate. When no template covers the request, explain the missing reusable pattern and ask
whether to extend the library or use the closest layout. Treat arbitrary HTML, React snippets,
CSS and remote asset URLs as out of scope for mockup data.

The preview UI uses registry components from shadcn/ui under `preview/src/components/ui/`.
Use those components and allowed variants for app controls, then apply the Vibe theme tokens
and compose the screen layout. The four templates above are for a single quick screen; for a
whole app start from a kit ([Mockup kits](vibe-kits.md)). The site's [Visualize](../docs/visualize.html)
lists the kits. To change a kit, block, theme or look, read [authoring](vibe-kits-authoring.md); afterwards, in the ak repo checkout, run `node build-docs.mjs`
in the preview folder: it rebuilds the exported kit pages, every image and the gallery pages so
the site never shows stale UI.

Choose one theme for a related set of screens. Start from the designer-curated themes in
`preview/palettes-curated.mjs` (Happy Hues, Flexoki, Catppuccin Latte, Nord, Rosé Pine Dawn); the
Radix recipes `orange`, `blue`, `slate` and twelve calm tweakcn presets are also bundled. All
are shown on a sample screen with designer notes in [Kho bộ màu](../docs/palettes.html). Each theme brings its corner radius and a suggested font;
`font` (top level or per direction) picks one of the bundled Vietnamese-capable fonts in
`preview/roles.mjs`. To compare looks, render `directions` as contact sheets with
[vibe-render](vibe-render.md). `orange` pairs terracotta with a warm paper
surface and dark brown navigation. `blue` uses a cool paper surface and navy navigation.
`slate` uses mineral gray and forest green. Reuse the same `workspace` mark and navigation
throughout the set. For list layouts, `summary` and `statusTones` map real fixture counts
and statuses to semantic tones. For a detail panel or dialog, set `background` to the list
screen ID to show how the overlay relates to the previous screen.
Use the optional `palette` map to override known roles with six-digit hex values from the
recorded palette source. The renderer applies the preset and overrides together and rejects
insufficient text contrast in the checked pairs. See [Vibe design sources](vibe-design.md).

Use the installed skill's `preview/` folder as the renderer source. Copy it to a temporary
tool directory outside product source, then install the locked dependencies there using the
Node version in `preview/package.json`. Reuse an earlier tool directory whose `package-lock.json`
matches instead of reinstalling. Install Chromium through Playwright if it is missing.
Use absolute inputs and outputs:

```bash
npm ci
npx playwright install --only-shell chromium
node render.mjs /absolute/worklog/evidence/vibe/v1/mockup.json /absolute/worklog/evidence/vibe/v1/images
```

The renderer validates each scene and writes `<id>.png` plus `manifest.json` with the exact
input and image SHA-256 values. Render revisions into new directories. Use the same viewport,
locale and fixture data to compare variants. The image-only message contains the actual PNGs.
Map visible variant labels and screen IDs in the mockup configuration. Interpret subsequent
feedback against the current revision and confirm which revision was accepted before upload.

## Stitch and Redteam

Use Stitch only when external refinement or handoff was requested and the user explicitly
authorized the approved synthetic PNGs for upload. Keep local delivery available. If Stitch
is required for the requested deliverable but unavailable, identify that specific blocker.
Record returned revisions and review any material changes.

Use `:plan` and `:redteam` with the same spec and worklog. Link the relevant flow and pin visual inputs using the fields in `templates/vibe/plan.md`. For a previously reviewed legacy Vibe mapping, add these fields and rerun Redteam before resuming build. A change to a business rule, acceptance case or approved design that
affects implementation requires a revised plan and fresh review before building. Apply
`references/ui-verification.md` to evidence from the running feature. A mockup approval records
design intent. Approve a runtime golden baseline separately when the project requires one.
