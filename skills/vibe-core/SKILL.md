---
name: vibe-core
description: >-
  Create the two project skeletons for an approved Vibe plan and database design: backend (NestJS, Prisma,
  PostgreSQL) and frontend (Next.js, Tailwind), organized by layer, with tests in a separate folder, the
  chosen theme and page shell applied, convention files copied in, and both projects running.
disable-model-invocation: false
---

# Build the core

Use `references/vibe-fullstack.md`, `references/vibe-backend.md`, `references/vibe-frontend.md` and the
source projects in `templates/vibe/stack/backend` and `templates/vibe/stack/frontend`. Run after
`vibe-db` is approved.

1. **Read the repo.** New app: create `backend/` and `frontend/` side by side. Existing app: keep its
   frameworks and folders, place the layers inside it and note the mapping in the design record. Never
   overwrite files the user has changed; show the difference and ask.
2. **Copy the templates** (without `node_modules`, `dist`, `.env`, generated files). Rename the packages.
   Keep exact dependency versions from the templates; update them only when the user asks.
3. **Bring in the design.** Backend: use the approved `schema.prisma` and its migration instead of the
   example `Order` model; remove the example resource's files only after the first real resource replaces
   it. Frontend: paste the approved theme into `src/styles/globals.css` (colors, radius, font) from the
   mockup's `manifest.json`, and set the page shell chosen in the mockup (`workspace.shell`) in
   `src/components/layout/` and the menu in `src/config/nav.ts`.
4. **Copy the rules.** Put `references/vibe-backend.md` in `backend/docs/CONVENTIONS.md` and
   `references/vibe-frontend.md` in `frontend/docs/CONVENTIONS.md`, so later sessions read them in place.
5. **Make both runnable.** `.env` from `.env.example`, `docker compose up -d`, `npm install`,
   `npm run db:migrate`. Verify with `npm run typecheck`, `npm run lint` and `npm test` in each project,
   and `npm run test:e2e` in the backend. Start both and confirm the frontend reaches the API
   (`npm run openapi` in the backend, then `npm run api:types` in the frontend).
6. **Report** the commands to run, the folders created and anything that could not be verified.

Add no resources, routes or screens beyond the skeleton here; that is `vibe-poc`.
