---
name: vibe-poc
description: >-
  Build the proof of concept for an approved Vibe plan, database design and core. Real screens call a real
  API that writes to the real database with fixed values and returns real rows. No business rules. Ends with
  the user trying the app and approving it before any logic is written.
disable-model-invocation: false
---

# Build the POC

Use `references/vibe-fullstack.md` (What the POC is), `references/vibe-backend.md`,
`references/vibe-frontend.md` and `templates/vibe/poc-approval.md`. The goal is the fastest working
end-to-end slice that the user can click through.

1. **List the slice.** For each screen in the approved mockups, name the API calls it needs
   (`index`, `show`, `create`, ...). Keep the contract the plan approved: routes, status codes, DTOs and
   the error shape. Only the screens and calls in the plan are built.
2. **Backend, per resource.** Add the DTOs, repository, service and controller (one file per layer plus a
   line in each `index.ts`). Reads query the database. `create` ignores the body, inserts one row from fixed
   values numbered by count (`Đơn hàng 1`, `Đơn hàng 2`), and returns that real row with `201` and
   `Location`. Mark every fixed value or skipped rule `// POC-HARDCODE`. Add unit and e2e tests that prove
   the contract. Add no validation beyond the DTO shape, no permissions and no side effects.
3. **Frontend.** Service, hook, components and page per resource, from the approved mockups and shell.
   Handle loading, error (show the problem `title` and `detail`), empty and success states. Run
   `npm run openapi` in the backend and `npm run api:types` in the frontend so types come from the API.
4. **Verify like a user.** Start Postgres, backend and frontend. Click the main path in a browser
   (Playwright or the repo's runner): create twice and confirm two different real rows. Apply
   `references/ui-verification.md` when it is required. Capture the evidence.
5. **Hand over for approval.** Tell the user the three commands to run and what to try. Fill
   `templates/vibe/poc-approval.md` with the flows tried, the `grep -rn POC-HARDCODE` list, the hash of
   `openapi.json` and each marker's replacing spec scenario. Ask for a decision. Changes to screens or
   contract return to the plan and the design record; do not edit around them here.

Stop after the decision. Business rules are written by `vibe-live`, never in this stage.
