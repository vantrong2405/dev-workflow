---
name: check
description: >-
  Run deterministic structural gates G0–G9 or AUDIT. Supports --strict, --verify-net, and JSON.
argument-hint: "<Ticket ID> [slug?] [tests|ready|final] — never invent PASS"
arguments: [ticket_id, project_slug, min_gate]
disable-model-invocation: false
---

# /ak:check

Apply `references/skill-quality.md`; report deterministic structure/provenance only, never semantic correctness.

Run real checker only: `bash "$AK_PLUGIN/bin/check-gates.sh" <Ticket ID> [--project <slug>] --min <gate>`
(resolve `$AK_PLUGIN` per `references/project-root.md`; flags in `references/enforce.md`).
Pre-ship: `--min G8`. Pre-merge: `--min G9 --strict`.
Optional `--verify-net` for CI URL HTTP check.
For active pre-build checks, use `--min G5 --require-plan-review` to enforce G4 redteam
review even on older plans.
Nonzero exit = refuse PASS.
Validate JSON when requested, separate warnings from PASS, and route each failure to its owning
stage. Ship-final check is `--min AUDIT --strict`, not G9 alone.
