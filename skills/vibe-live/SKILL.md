---
name: vibe-live
description: >-
  Replace the POC's fixed code with the real business rules after the user approves the POC. Work from the
  OpenSpec scenarios test first, keep the API contract unchanged, remove every POC-HARDCODE marker, then
  continue through review, test, check and spec archive.
disable-model-invocation: false
---

# Implement the business logic

Use `references/vibe-backend.md`, `references/vibe-frontend.md`, `references/vibe-specs.md`,
`references/vibe-fullstack.md` and the approved `evidence/vibe/poc-approval.md`. Run only when that file
records the user's approval.

1. **Clarify with OpenSpec.** Use the OpenSpec explore stance for anything still unclear, and finish the
   change's proposal, scenarios (`WHEN`/`THEN`), design and tasks through `bin/vibe-specs.sh`. Record
   consequential unknowns for the user; do not guess a rule. Revalidate the spec revision with Redteam if
   it changed after the plan was reviewed.
2. **Work scenario by scenario, test first.** For each scenario write the failing test (unit for the rule,
   e2e for the HTTP result), then the smallest service change that passes. Use the `POC-HARDCODE` list as
   the work list. Remove each marker with the fake code it covered.
3. **Keep the contract.** Routes, status codes, DTOs and error shape stay as approved. If a rule needs a
   change, stop and return to the plan and the user; the frontend must not need edits for the swap.
4. **Database changes** go through a new migration with the user's approval of the design revision.
   Never edit an applied migration.
5. **Finish the edges.** Real validation and errors (`409`, `422` with field errors), permissions, side
   effects, transactions where several writes must succeed together. Update the frontend only for states
   the new rules introduce, using the same layer conventions.
6. **Verify and close.** `grep -rn POC-HARDCODE` returns nothing. Run typecheck, lint, unit and e2e tests
   in both projects, then `:review`, `:test` and `:check`. After the checks pass, archive the spec change
   with `vibe-specs.sh archive`.
