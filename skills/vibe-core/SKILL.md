---
name: vibe-core
description: >-
  Prepare the infrastructure needed by an approved Vibe implementation, following the selected project stack.
disable-model-invocation: false
---

# Prepare the missing infrastructure

Before writing or resuming code, run the installed `bin/check-gates.sh <ticket> --project <slug> --min G5 --require-plan-review` and resolve stale inputs, required approvals or missing UI reproduction.

Inspect the approved plan and existing entry points. Reuse working projects. For a new
bundled stack copy only the required starter(s) from `templates/vibe/stack/`, without
build artifacts, dependencies or local secrets. Keep existing frameworks and versions.

- **UI:** apply approved project tokens, shell and navigation for the affected screens.
  Use the selected manifest when the plan includes a preview; an API-only slice needs no UI.
- **Storage:** after approval, materialize the reviewed schema draft. Prepare the database,
  project dependencies and migration tooling first. Generate the required migration once;
  inspect and apply it using the project command, verify on a clean test database and record
  the migration ID. Reuse an existing migration when resuming.
- **Integration:** start the services needed by this slice and run their actual checks.
  On the bundled REST stack generate OpenAPI and frontend types when both sides use them.
  Copy matching starter conventions only into new projects.
- **Hand off:** record commands, source and results in the shared ledger. Continue to the
  real implementation or to an explicitly scoped trial.
