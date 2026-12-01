# Vibe fullstack flow: design, core, POC, live

Use the existing project stack or the one selected in the brief. For a new app on the
bundled stack, use Next.js/Tailwind and NestJS/Prisma/PostgreSQL over REST.

| Stage | Inputs and outcome |
|---|---|
| Discover and plan | Link scenarios to the source of each rule. Specify success and error contracts. Draft any changed data model with `vibe-db` before reviewing the final plan. |
| Review and approve | Redteam the affected surfaces. Record the reviewed plan, schema decision if needed, and authority to build. |
| Scaffold when needed | `vibe-core` fills missing infrastructure, prepares dependencies and DB, then creates any needed migration once and verifies it on a clean DB. Reuse existing app structure. |
| Optional POC | Identify a hypothesis, a representative flow, isolated demo data, and what the user must decide. Exercise that slice, record temporary code and trial outcome, then obtain approval before continuing from it. |
| Real implementation | `vibe-live` implements tested scenarios directly or replaces temporary POC code. Reopen material changes to contracts or scope before continuing. |
| Close | Verify current source, browser behavior and required gates. Archive linked specs only after checklist and G8 pass. |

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
