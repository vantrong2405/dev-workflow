---
name: vibe-live
description: >-
  Implement reviewed business rules directly, or replace temporary code after an approved POC. Work from the
  OpenSpec scenarios test first, keep the API contract unchanged, remove every POC-HARDCODE marker, then
  continue through review, test, check and spec archive.
disable-model-invocation: false
---

# Implement the business logic

Read the relevant stack conventions and `references/vibe-specs.md`. Start from the reviewed
plan after build approval. If a POC ran, require its trial decision from
`evidence/vibe/poc-approval.md`; a direct implementation uses the approved plan and scenarios.
Before edits or resume, run the installed `bin/check-gates.sh <ticket> --project <slug> --min G5 --require-plan-review` and check any linked spec revision. Resolve any stale G4 inputs, missing approvals or applicable G5 reproduction.

1. **Use the reviewed criteria.** For a linked business change, reuse its OpenSpec scenarios and tasks. Reopen only a consequential decision exposed by implementation. Record
   consequential unknowns for the user; do not guess a rule. Revalidate the spec revision with Redteam if
   it changed after the plan was reviewed.
2. **Work scenario by scenario, test first.** Prove the changed behavior at its actual surface: component/browser for UI, rule test for logic, integration for API/storage. Implement the smallest passing change. Use the reviewed checklist; map any `POC-HARDCODE` entries to its scenarios. Remove each marker with the fake code it covered.
3. **Keep the contract.** Routes, status codes, DTOs and error shape stay as approved. If a rule needs a
   change, revise the plan, recheck affected consumers and obtain the decision before continuing.
4. **Database changes** go through a new migration with the user's approval of the design revision.
   Never edit an applied migration.
5. **Finish the edges.** Real validation and errors (`409`, `422` with field errors), permissions, side
   effects, transactions where several writes must succeed together. Update the frontend only for states
   the new rules introduce, using the same layer conventions.
6. **Verify and close.** Check affected product source and tests for leftover `POC-HARDCODE` markers. Record required typecheck, lint, unit, e2e and browser assertions once against the current source; pass that ledger through `:review`, `:test` and `:check`. Rerun missing or stale checks. After the checks pass, archive any linked spec change
   with `vibe-specs.sh archive`.
