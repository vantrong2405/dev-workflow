# Changelog

All notable changes to **ak** are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- Real pictures instead of emoji: a stock photo library (`public/photos`, about 600 Pexels photos with source ids), real OpenStreetMap maps, 32 face crops, and an `image` field on every block that showed an emoji; kits use photos, monogram tiles and icons, never emoji. Pages bind `<img>` to the data, so refilling swaps the photo. Tools: `tools/photo.py`, `tools/map.py`.
- Original brand logos: `workspace.logo` with geometric marks (`logo-marks.mjs`) and a wordmark, replacing icon-in-a-square placeholders in every shell.
- Eight new mockup kits as real HTML (10 in total): `flight` (Cánh Én: search, fare calendar, fares, passengers, seat map, payment, e-ticket with QR and barcode, my trips), `hotel` (Mây Stay), `food` (Ăn Là Mê: menu, dish options, tracking with map), `learn` (Học Hay: syllabus, lesson player, certificate), `crm` (Khách Quý: kanban pipeline, timeline), `helpdesk` (Hỗ Trợ Nhanh: SLA inbox, ticket thread), `project` (Nhịp: board, gantt roadmap, burndown) and `hr` (Nhân Hòa: directory, leave, timesheet, payroll, org chart). New block packs `travel`, `consumer`, `work`, `project`.
- `remix-kit.mjs`: list the kits, pick one and export it with a new `--app` name, `--theme`, `--look`, `--mode`, `--font`, `--shell`, `--sidebar`, or write only the changed JSON (`--json`).
- Every theme now has a dark mode: themes without a designed night set get one derived from the accent hue, contrast fitted to 4.5:1.
- Market shell is configurable (logo icon, optional promo, search and cart, inline menu, custom header actions, footer blurb), so non-shop sites (travel, learning) reuse it. Sidebar items with `href` are real links in exported kits.
- **Visualize** page (`docs/visualize.html`, replaces Kho Mockup): one large card per screen that opens the live HTML page; each kit's `index.html` is now a grid of live screens with a theme/look/dark toolbar that updates every screen; `?theme=&look=&mode=dark` URL parameters; Phong cách cards open live. `build-docs.mjs` (preview folder): one command rebuilds `docs/kits/`, every preview image and the Visualize, Kho bộ màu and Phong cách pages from the current kits, so the site never mixes old and new UI. Removed the old single-screen Kho Mộc samples and `gallery-config.mjs`.
- Mockup kits (`skills/vibe/preview/kits/`): detailed screens by domain as **real HTML** (`export-kit.mjs`:
  one page per screen, themes with dark mode, offline, no build step) built from a block library, with `shop` and
  `expense` so far. Rebuilt in the product's own framework; never written into its `src`. The `expense` kit is an original
  personal-finance app (icon rail, balance hero, budget jars, goals, spending heatmap, day-grouped transactions) that only borrows the
  spirit of a compact finance dashboard; themes `fin-*` (11, each with a dark mode) and `workspace.style: dense`.
- `shop` kit rebuilt as a 12-screen online marketplace with its own identity (`workspace.style: market`): 16 marketplace blocks,
  emoji product pictures, indigo `market-indigo` theme, and `href` links between pages so the exported HTML is a clickable prototype.
- Exported kit pages are data templates: `data-bind`, `data-each`/`data-item`, `data-progress`, `data-tone-from` mark every
  text, row and bar that comes from the data; `data/<screen>.json` holds the sample data and `Kit.render(data)` refills
  a page from any JSON of that shape.
- Looks (`workspace.look`: classic, soft, glass, flat, neon, editorial) and seven more `fin-*` themes generated from one
  main color in the reference app's token structure, each with a dark mode. Exported HTML kits switch theme, look and
  dark mode live. Gallery: `docs/styles.html`.
- `/ak:vibe` fullstack flow: `vibe-db` (database design), `vibe-core` (`frontend/` Next.js + Tailwind and
  `backend/` NestJS + Prisma + PostgreSQL starters organized by layer, tests in a separate `test/` tree),
  `vibe-poc` (real API and database with fixed data, user approval before logic) and `vibe-live`
  (OpenSpec scenarios, test first, API contract unchanged). Conventions: `references/vibe-fullstack.md`,
  `vibe-backend.md`, `vibe-frontend.md`.
- `vibe-render`: contact sheets (several screens of one design direction in one image, plus a comparison
  of 3-5 directions) and an image-model prompt format.
- `workspace.shell` option for the menu layout (sidebar, icon rail, top nav). A setting only; no gallery.
- Kho bộ màu (`docs/palettes.html`): 24 calm palettes, 9 curated from Happy Hues, Flexoki, Catppuccin,
  Nord and Rosé Pine with designer-style notes, 12 from tweakcn, 3 from Radix. Contrast fixes change
  lightness only and are logged.

### Changed

- `/ak:vibe` has a Quick look route: a mockup request without a build request renders one contact sheet with no worklog, spec, plan or redteam, and moves to a formal route on "build", a handoff, or money/authorization/PII.
- `/ak:vibe` works solo by default and offers a team only when the brief names one or the task is a new app or cross-system change.
- Vibe flow and schema diagrams are Mermaid in the worklog; the external `diagram-design` skill is used only when the host has it.
- `references/vibe-kits.md` keeps what using a kit needs; adding or changing kits, blocks, themes, looks and 3D moved to `references/vibe-kits-authoring.md`. Stale notes about emoji pictures removed.
- Exported kits: `kit.css` keeps only the rules the kit's pages and runtime use (bank 600 KB to 166 KB, same screenshots), the first picture loads eagerly with high priority, and kit and admin pages carry `noindex`. Docs pages have meta descriptions.
- `docs/pilot/replay.py` takes `--tasks`, `--skill`, `--invoke` and `--only`, with `vibe-tasks.json` and `standard-tasks.json`.

- Docs catalog refactor: the workflow section is now a static diagram with seven stages (no autoplay, no sliding text). Skills open in place instead of stacked popups on `catalog.html`, `vibe.html` and `vibe-specs.html`; links to `#skill-…` open the skill where it is. G0–G9 and the UI-bug example are two tabs. Nav order matches page order and links Visualize/Phong cách.
- UI bug intake prepares test data and a Unicode click-by-click reproduction for the user before G5.
- Routine delivery verifies cited JUnit results, every declared UI case, and current Redteam inputs.
- Added `:redteam` before build. G4 blocks on open findings or review evidence for a different plan revision.

- `/ak` now carries a task from first-use setup through verified handoff. `--ship` continues
  into release preparation and applicable audit in the same conversation.
- The reusable project form records sourced setup facts and working rules the user confirmed.
  Later tasks load the relevant entries and refresh selectively.
- Build, review, and test share one execution ledger. The checker can verify recorded source
  identity and catches stale results or open P0/P1 review findings.
- UI bugs require browser reproduction at G5. UI tickets require current browser results at
  G8, with an approved golden comparison for visual changes.
- Renamed `:conflict` stage to `:clarify` (same G2/G5 role — surface spec-vs-code
  questions and record decisions). Worklog artifact filenames also renamed
  (`03-conflict-*.md` → `03-clarify-*.md`).
- `:spec`, `:plan`, and `:build` no longer hard-refuse when their preferred upstream
  artifact is missing — each now self-analyzes from ticket/code and continues,
  marking the result `Source: self-analyzed (no upstream artifact)`, so any stage
  can be run standalone. `:confirm` and `:audit` still require real human sign-off;
  `:review`/`:test`/`:fix` still require an actual diff to act on.
- Deeper `:learning` research opens a
  coaching ticket (`domain-knowledge/coaching-tickets/<NNN>-*.md`, new template
  `templates/domain-knowledge/coaching-ticket.md`) and keeps exploring. `:coaching`
  gained a ticket-answer path: append the answer, re-investigate using it as a lead,
  follow up or self-close (only when the answer doesn't conflict with recorded
  knowledge — contradictions still require explicit user confirm, same as before).
- `:clarify` and `:confirm` UX simplified: `:clarify` now asks all open questions as
  one short numbered list (after a multi-angle BA pass — user-facing/data-state/
  consumer angles — documented in `references/ba-integrity.md`) and accepts one
  free-text reply, matching answers to claims itself instead of requiring a
  per-claim structured reply. `:confirm` now summarizes decisions and hands the user
  a pre-filled `CONFIRM G3: <Ticket> <name> <date>` line to edit and send back,
  instead of requiring the phrase to be composed from memory — the anti-forge
  mechanism (a real user message proves sign-off) is unchanged.

### Fixed

- `install.sh --path` no longer deletes a project's own `grilling` or `tdd` skill: it keeps a differing copy and only (re)copies ak's when absent or unchanged. The README says the one-line install targets Claude Code and points other hosts to the install guide.

- `tests/wiring.py` (run by `tests/regression.sh`) fails when a shipped reference or template is never named by an instruction, or when an instruction names a missing path, preview tool, `$AK_PLUGIN/bin` script or unbundled skill. It catches the BA doc set, `_repo`/domain templates and `palettes-gpq.mjs` that slipped through before.
- BA docs: `/ak` Quick, Standard/Strict and `/ak:vibe` read `.docs/` and cite its requirement IDs.
- Orphaned templates are wired in: `:learning` creates `repos/<slug>/` from `templates/workspaces/_repo/`, `domain-knowledge/` from its template and `.ak.json` from the example; `:coaching` uses the domain note and `CLAUDE.md` templates; worklogs start from `templates/INDEX.md`.
- `$AK_PLUGIN` is defined in `references/project-root.md` (resolved from the skill's own directory), and `:check` names `bin/check-gates.sh`.
- `install.sh --only` resolves dependencies for every listed stage, transitively (`build,review` now brings `fix`, `test`, `check`, `confirm`; `ship` brings `check`, `audit`, `clean`; `spec` brings `clarify`, `coaching`; `vibe-render` brings the Vibe renderer).
- `/ak:vibe` command lists the Quick look route; commands name skills (`the build skill`) instead of repo paths that change once installed.
- The Vibe preview declares `lightningcss` (used directly by the kit exporter) instead of relying on a transitive install.
- Antigravity bundle exposes the vendored `grilling` and `tdd` skills.
- Plugin manifests and the CI template point at the real repository instead of a 404 URL.
- Vibe references explain the installed `preview/` path and that `docs/` pages live in the repo checkout.
- CI runs the Vibe spec flow and renderer tests; the PR template and CONTRIBUTING require naming the skill line that uses any new asset.

- `:coaching` Path A self-close now requires recording exactly which files were
  searched before concluding "no conflict" (`Target` file, `business.md`,
  `glossary.md`) — a bare "none found" with no searched-files trail no longer
  qualifies as a completed check; it falls through to the diff-don't-overwrite
  human-confirm path instead.
- `:clarify`'s free-text answer matching now echoes the matched claim↔answer pairs
  back before writing any `Decision`, so a silently wrong match (plausible with
  ambiguous free text) surfaces before it's recorded, not after.
- `:confirm` now handles a reply that's clearly an agreement but not in the exact
  `CONFIRM G3:` shape — composes the correct line from what the user just said and
  hands it back once more, instead of only repeating the request unhelpfully.

### Documentation

- Added `docs/INSTALL.md` with host paths, isolated install verification, update steps, and troubleshooting.
- Synced README, USER-GUIDE, MARKETPLACE, STRUCTURE, CONTRIBUTING, and host manifests with Type,
  provenance, RED→GREEN evidence, command ledger, G0–G9, and C1–C8 AUDIT behavior.

### Installer

- Added `--claude`, `--cursor`, `--codex`, `--agy`, and `--all` shorthand flags; long-form
  `--host`/`--agent` remains supported and the default is Claude only.
- Cursor and Codex install all stage skills as live links by default. Selecting only `start`
  includes its delivery dependencies.
- Antigravity install now rebuilds, validates, and registers the complete bundle through `agy`.
- Added isolated installer acceptance tests for every host selection and invalid input.
- Enabled model invocation for all 16 Codex-visible skills and completed the validated Codex interface manifest.
- Synchronized install, update, verification, and troubleshooting guidance across all user docs.
- Added a target-aware `uninstall.sh` with exact-path cleanup, Antigravity delegation, modified
  marketplace preservation, and isolated uninstall acceptance tests.
- Added a target-aware `update.sh` with clean-worktree protection, fast-forward-only pulls, host
  refresh, dependency preflight, and isolated update acceptance tests.

### Added
- **Locale:** `references/locale.md` — chat/setup follow user language; gate keywords stay English.
- **Workspace health:** `bin/check-workspace.sh` + `references/workspace-health.md` (W0–W6).
- **Task isolation:** `references/task-isolation.md` — one worklog per ticket; build must not bleed.
- **`/ak:clean`:** `bin/clean-worklog.sh` archives (or `--purge`) finished ticket worklog only; refuses without G9 unless `--force`.
- **External workspace default:** project homes now prefer `~/.workspaces/<project-slug>/` (outside product repos), while legacy `<root>/workspaces/<slug>/` remains readable.

### Changed
- Docs clarity: `docs/USER-GUIDE.md` as primary guide; README/STRUCTURE/MARKETPLACE/enforce synced to v0.4.
- Template gate labels fixed (`03-qa-log`→G5, `05-impl-log`→G6, `06-review-qa`→G7).
- Naming table: confirm (G3) vs review (G7) vs fix (remediation) vs test (G8) vs clean (post-ship).
- Stage order: `… → review → fix? → test → … → clean?` (`install.sh` STAGES includes `fix` + `clean`).
- **Neutral code review:** `references/code-review.md` — diff-first review for 500 / missing / injection / case defects.
- **`/ak:fix`:** triage OPEN findings; template `06c-fix-log.md`.
- Review template `06-review-qa.md`: defect class sweep + structured findings table.

---

## [0.4.0] — 2026-08-11

### Added
- **Anti-forge G3:** require `03b-human-confirm.md` + ban AI/tool names; Source: user-message.
- **`--strict` ⇒ `--verify-net`** for CI URL checks.
- **`bin/pilot-score.sh`** machine success bar (all measurable metrics ≥ target).
- **GitHub Actions required-check template** `templates/ci/github-actions-ak.yml`.
- **Maturity rubric** `references/maturity.md` (every criterion ≥ 8 mapped to controls).
- Stage timeboxes for adoption; Pilot:yes enforce ticket row in pilot log at G9.
- G9 tighter: canary N/A reason ≥10 chars; dashboard URL or query ≥15 chars.

### Changed
- Version `0.4.0`. Pilot template uses machine Scores block.

---

## [0.3.0] — 2026-08-11

### Added
- **CI-native verify** (`--strict` / P0): SHA vs git HEAD, junit/xml parse for failures, optional `--verify-net` HTTP check.
- **P2 soft gates** in checker: G2/G4/G5/G7 warn-only unless `--strict`.
- **P0 security mini-gate:** `02b-security.md` + `references/security.md`.
- **G9 deepened:** canary %, soak time, on-call, SLO/error-budget.
- **Pilot ops guide:** `references/pilot.md` with success bar for 10-ticket proof.

### Changed
- Version `0.3.0` across manifests.
- `07-ship.md`, risk/enforce/workflow docs and skills synced.

---

## [0.2.0] — 2026-08-11

### Added
- **Risk tiers P0/P1/P2** + hard/fast lanes (`references/risk.md`).
- **G9 ship safety** gate: migration / feature flag / monitor / rollback in `07-ship.md`.
- **G3 anti-spoof:** requires literal human phrase `CONFIRM G3: <Ticket> <name> <date>` (P0 also `CONFIRM G3-PM:`).
- **G8 machine evidence:** Commit SHA + CI run URL or junit/xml/log path.
- **Pilot metrics template** `templates/pilot-metrics.md` for 10-ticket before/after measurement.
- Fixtures: `PASS-G9` (+ updated PASS/FAIL G8 for machine evidence + CONFIRM G3).

### Changed
- Version bump to `0.2.0` across all marketplace manifests.
- `check-gates.sh` enforces Risk, CONFIRM G3, machine evidence, G9; P0 implies no G3/G8 WAIVE.
- Fixed doc drift in `conflict-check.md` and `07-ship.md`.
- README / INDEX / skills / checklists synced to G0–G9.

### Notes
- Prior G0–G8 renumber from 0.1.x retained; G9 is new.

---

## [0.1.0] — 2026-08-11

### Added
- **11 stages:** `learning`, `coaching`, `start`, `spec`, `conflict`, `plan`, `build`, `confirm`, `check`, `ship`, `status`.
- **8 gates (G0–G7):** programmatic enforcement via `bin/check-gates.sh`.
- **WAIVE policy:** gate waivers require reason, owner, expiry, and PM sign-off; money/permission/legacy blocked without PM.
- **Multi-project workspaces:** `workspaces/<project-slug>/` auto-created; path resolution via `bin/lib/resolve-paths.sh` (env → `.ak.json` → git remote → cwd).
- **Artifact templates:** `01-intent`, `02-spec`, `03-conflict-report`, `03-qa-log`, `04-plan`, `05-impl-log`, `06-review-qa`, `07-ship`, `gate-checklist`, `pr-checklist`.
- **Domain knowledge templates:** `PROJECT.md`, `domain-knowledge/{INDEX,architecture,business,glossary,changelog}`, `repos/{NOTES,map-flows,map-models,open-questions}`.
- **Multi-host manifests:** Claude Code (`.claude-plugin/`), Cursor (`.cursor-plugin/` + `plugin.json`), Codex (`.codex-plugin/` + `.agents/plugins/`), Antigravity (`hosts/antigravity/`).
- **`install.sh`:** symlinks shared `references/` and `templates/` into each stage skill; deploys colon commands to `~/.cursor/commands/` and `~/.claude/commands/`; builds Antigravity bundle.
- **Fixtures:** `fixtures/workspaces/demo/` with a failing-gate example for testing the gate checker.
- **Neutral language:** no project-specific names or hardcoded paths in plugin source.
- **Token-optimised docs:** all references and skill files written for minimal AI context load.

[Unreleased]: https://github.com/vantrong2405/dev-workflow/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/vantrong2405/dev-workflow/releases/tag/v0.4.0
[0.3.0]: https://github.com/vantrong2405/dev-workflow/releases/tag/v0.3.0
[0.2.0]: https://github.com/vantrong2405/dev-workflow/releases/tag/v0.2.0
[0.1.0]: https://github.com/vantrong2405/dev-workflow/releases/tag/v0.1.0
