# Vibe fullstack flow: design, core, POC, live

Applies when a Vibe request needs a backend and a database. The product is two separate TypeScript
projects, `frontend/` (Next.js + Tailwind) and `backend/` (NestJS + Prisma + PostgreSQL). They share no
code and talk only over a REST API. The backend publishes `openapi.json`; the frontend generates its
types from it (`npm run api:types`).

```text
 flows + mockups -> user approves PLAN -> DB DESIGN -> CORE -> POC -> user tries it -> LIVE
   (vibe)            (G3 confirm)        (vibe-db)   (vibe-core) (vibe-poc)  (approval)  (vibe-live)
```

| Stage | Skill | Result | Stops for the user |
|---|---|---|---|
| Plan | `vibe`, `:plan`, `:redteam` | approved plan, flows, mockups, acceptance IDs | approval to start building |
| DB design | `vibe-db` | `prisma/schema.prisma`, ERD, `evidence/vibe/db-design.md` | approval of the design |
| Core | `vibe-core` | both projects created from `templates/vibe/stack/`, theme and shell applied, runnable | none |
| POC | `vibe-poc` | working screens on a real API and database, fixed data, `evidence/vibe/poc-approval.md` | user tries it and approves, or sends changes back to plan |
| Live | `vibe-live` | business rules from the OpenSpec scenarios, `POC-HARDCODE` removed, tests green | normal review, test and check gates |

## What the POC is
- The user fills a form and clicks Create. The backend **ignores the submitted values**, inserts one
  real row built from fixed values (named `Đơn hàng 1`, then `Đơn hàng 2`, ...), and returns that real row
  with `201` and a `Location` header. Lists and detail read the database.
- The frontend is final: loading, error, empty and success states, real API calls, real types.
- The contract (routes, status codes, DTOs, error shape) is final. Only the service code marked
  `// POC-HARDCODE` is temporary, so the live stage changes nothing the frontend depends on.
- No business rules in the POC: no validation beyond the DTO shape, no permissions, no side effects.
  Those are specified in OpenSpec and implemented in `vibe-live`.
- If building the POC shows that the contract or the database design must change, stop, update the plan
  and the design record, and get approval again.

## Rules that keep the code easy to change
- Folders are named by layer, never by feature (`controllers/`, `services/`, `components/`, `hooks/`).
  Convention files: [backend](vibe-backend.md) and [frontend](vibe-frontend.md). `vibe-core` copies
  them into each project as `docs/CONVENTIONS.md` so every session reads the same rules.
- Share code only after three places need it, never change the behavior of shared code (add a function
  or an optional parameter), and test every shared function.
- Tests live in a `test/` folder beside `src/` and mirror it.
- Business rules live in OpenSpec (`vibe-specs.md`). Task IDs and acceptance IDs are the same in the
  spec, the plan, the tests and the POC approval.

## Existing projects
Read the repository first. Where it already has a structure, place the layers inside it and keep its
framework versions. Use `templates/vibe/stack/` as the reference, not as a replacement, and record the
mapping (our layer -> your folder) in the design record.
