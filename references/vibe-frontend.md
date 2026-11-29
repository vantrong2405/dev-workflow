# Frontend conventions (Next.js App Router, Tailwind, TypeScript)

Applies to `frontend/`. It is a separate project from `backend/` and talks to it only over HTTP.

## Layers, not feature folders
```text
src/app/                 routes only; pages stay thin and compose components
src/components/ui/       generic building blocks (button, input, dialog, badge)
src/components/layout/   app shell, breadcrumb, providers (swap the shell without touching pages)
src/components/common/   reusable states: empty, error, confirm
src/components/orders-*.tsx   components for one resource, named after it
src/hooks/               use-<resource>.ts wrap React Query; components call hooks
src/services/            <resource>.service.ts, the only code that calls the API
src/schemas/             zod schemas for forms
src/types/               api.d.ts (generated) and index.ts (named aliases)
src/lib/                 shared pure helpers: api-client, format, utils, query-client
src/config/              nav.ts (menu), env.ts (the only reader of env vars)
src/styles/globals.css   theme tokens (colors, radius, font)
test/                    mirrors src/: unit/, plus e2e/ when added
```
- Data path: component -> hook -> service -> `lib/api-client` -> API. A component never imports a service,
  and a service never imports a component.
- New resource `invoices`: `schemas/invoices.schema.ts`, `services/invoices.service.ts`,
  `hooks/use-invoices.ts`, `components/invoices-*.tsx`, `app/(dashboard)/invoices/page.tsx`, one line in
  `config/nav.ts`, and tests at the same paths under `test/`.
- Server vs client: pages and layouts are server components by default. Add `'use client'` only to the file
  that needs state, effects or browser APIs, and keep it as low in the tree as possible.

## Names
- Files `kebab-case`: `orders-table.tsx`, `use-orders.ts`, `orders.service.ts`. Components `PascalCase`,
  hooks `useThing`, constants `UPPER_SNAKE`. One exported component per file.
- Imports use the `@/` alias, never long relative paths.

## API and types
- Types come from the backend OpenAPI: `npm run openapi` in `backend/`, then `npm run api:types` here. Never
  hand-write a type for an API shape. `src/types/index.ts` is the only file that knows generated names; the
  rest imports aliases (`Order`, `ProblemDetails`).
- `NEXT_PUBLIC_API_URL` is the backend origin only; paths such as `/api/v1/orders` come from the types.
- Every API error is `ApiError` (RFC 9457 problem details). Show `title` and `detail`, map `errors[]` to
  form fields. Every screen handles four states: loading (skeleton), error, empty and success.
- Server state lives in React Query (keys per resource, invalidate after a write). Do not copy it into
  component state.

## Tailwind and design
- Colors, radius and font are tokens in `globals.css` (`--primary`, `--background`, ...). Use token classes
  (`bg-primary`), never raw hex values in components. The approved mockup's theme replaces the token values.
- One primary action per screen. Hit areas are at least 40px. Text contrast is at least 4.5:1.
- Responsive from a phone width up: no horizontal page scroll, tables scroll inside their container.
- Variants go in one place (a `cva` definition in the ui component), not as class strings repeated around.

## Shared code that does not break everything
- A helper starts next to its first user. It moves to `lib/` or `components/common/` at the third use.
- A shared function never changes behavior. Different behavior: add a new function or an optional parameter
  whose default keeps the old result.
- Every function in `lib/` has a test in `test/unit/lib/`.
- A resource component does not import another resource's component. Share through `components/common/` or `ui/`.

## Tests live outside `src/`
- `test/unit/**` mirrors `src/**` with Vitest and Testing Library; the `@` alias points at `src`.
- Test behavior a user sees (text, roles, states), with the API stubbed at the service or fetch boundary.
- Run: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Check the real UI in a browser for the main path of each acceptance ID (`references/ui-verification.md`).
