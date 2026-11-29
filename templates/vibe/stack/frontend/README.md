# Frontend (Next.js + Tailwind)

Separate project from `../backend`. They talk only over HTTP (`NEXT_PUBLIC_API_URL` = backend origin, e.g. `http://localhost:3001`; paths such as `/api/v1/orders` come from the generated OpenAPI types).

```bash
cp .env.example .env.local
npm install
npm run dev          # http://localhost:3000
npm run api:types    # regenerate src/types/api.d.ts from ../backend/openapi.json (run `npm run openapi` there first)
npm run typecheck && npm run lint && npm test && npm run build
```

## Folders (by layer, not by feature)

| Folder | Holds |
|---|---|
| `src/app/` | Routes only. Pages stay thin: compose a component. |
| `src/components/ui/` | Generic building blocks (button, input, dialog). |
| `src/components/layout/` | App shell, breadcrumb, providers. Swap `app-shell.tsx` to change the layout. |
| `src/components/common/` | Reusable states (empty, error). |
| `src/components/orders-*.tsx` | Components for one resource, named after it. |
| `src/hooks/` | `use-<resource>.ts` wrap React Query. Components call hooks, never services. |
| `src/services/` | `<resource>.service.ts`: the only code that calls the API. |
| `src/schemas/` | zod schemas for forms. |
| `src/types/` | `api.d.ts` generated from the backend OpenAPI (do not edit) and `index.ts`, the only file that knows the generated names (`Order`, `ProblemDetails`). |
| `src/lib/` | Shared pure helpers (`api-client`, `format`, `utils`, `query-client`). |
| `src/config/` | `nav.ts` (menu), `env.ts` (the only reader of env vars). |
| `src/styles/globals.css` | Theme tokens. Paste the palette and radius from the design record. |
| `test/` | Mirrors `src/` (`test/unit/lib/...`). Alias `@` points at `src`. |

Add a resource `invoices`: `schemas/invoices.schema.ts`, `services/invoices.service.ts`,
`hooks/use-invoices.ts`, `components/invoices-*.tsx`, `app/(dashboard)/invoices/page.tsx`,
one line in `config/nav.ts`, and tests in `test/` at the same paths.

## Rules that keep shared code safe

1. Helper starts next to its first user. Move it to `lib/` or `components/common/` at the third use.
2. A shared function never changes behavior. Need different behavior: add a new function or an optional parameter whose default keeps the old result.
3. Every function in `lib/` has a test in `test/unit/lib/`.
4. Components do not import services. Path: component -> hook -> service -> `lib/api-client`.
5. Errors are `ApiError` (RFC 9457 problem details). Show `title` and `detail`, map `errors[]` to fields.

Full rules: `docs/CONVENTIONS.md` (copied from the ak plugin by `vibe-core`; source `references/vibe-frontend.md`).
