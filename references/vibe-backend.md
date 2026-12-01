# Backend conventions (NestJS, TypeScript)

Applies to `backend/`. One purpose: code that is easy to read, change and extend. Everything here is
checked by the tests and by review, not by taste.

## Layers, not feature folders
```text
prisma/            schema.prisma (the database design) and migrations
src/controllers/   HTTP only
src/services/      business rules
src/repositories/  the only database access
src/dtos/          request and response shapes
src/common/        filters, utils, decorators, guards shared by every resource
src/config/        environment variables, validated at start-up
src/database/      PrismaService
test/              mirrors src/: unit/, integration/, e2e/, factories/, support/
```
- A controller reads the request, calls one service method, returns the result. No rules, no queries.
- A service holds business rules. It never sees `Request`/`Response` and never builds SQL.
- A repository returns plain records. It holds no business rules.
- Dependencies point one way: controller -> service -> repository -> database. Never upward or sideways
  (a service does not call a controller, a repository does not call a service).
- A service may call another service only to reuse a rule. If two services keep calling each other,
  the shared rule belongs in a third service.
- New resource: one file per layer (`orders.controller.ts`, `orders.service.ts`, `orders.repository.ts`,
  DTO files) and one line in each layer's `index.ts`. When a layer folder passes about 20 files, group
  resources into Nest modules; the layer rules above stay the same.

## Names
- Files: `kebab-case`, resource then role: `orders.service.ts`, `create-order.dto.ts`.
- Classes: `OrdersService`, `CreateOrderDto`. Tables: plural `snake_case` (`@@map("orders")`),
  columns `snake_case` (`@map("created_at")`), Prisma fields `camelCase`.
- Controller methods use the REST action names: `index`, `show`, `create`, `update`, `destroy`.
- Imports use the `.js` extension (the project is ESM): `from './orders.service.js'`. Tests may use `@/`.

## REST
| Action | Request | Success | Notes |
|---|---|---|---|
| index | `GET /api/v1/orders?page=&limit=&sort=` | `200` `{ data, meta }` | filters are query params |
| show | `GET /api/v1/orders/:id` | `200` | `404` when missing |
| create | `POST /api/v1/orders` | `201` + `Location` + the new record | |
| update | `PATCH /api/v1/orders/:id` (partial) or `PUT` (replace) | `200` | |
| destroy | `DELETE /api/v1/orders/:id` | `204` | idempotent |

- URLs are plural nouns, no verbs. An action that is not CRUD becomes a sub-resource
  (`POST /orders/:id/cancellations`). Nest at most one level (`/customers/:id/orders`).
- Status codes: `400` malformed input (bad id, bad JSON), `401` not signed in, `403` not allowed,
  `404` missing, `409` conflict with current state, `422` valid shape but fails validation or a rule,
  `500` unexpected. Never answer `200` with an error body.
- Every error is `application/problem+json` (RFC 9457): `type`, `title`, `status`, `detail`, `instance`,
  and `errors: [{ field, message }]` for validation. One filter in `common/filters` does this; do not
  hand-build error bodies. Unexpected errors never leak internals.
- Responses use `camelCase` JSON, ISO 8601 UTC dates, and the same shape for the same resource everywhere.
- Lists are always paginated (`page`, `limit`, max 100) and return `meta` with `total` and `totalPages`.
- Version in the path (`/api/v1`). A breaking change needs `/api/v2`, not an edit.
- Every DTO and endpoint is documented through `@nestjs/swagger`; `npm run openapi` writes the file the
  frontend generates its types from.

## Validation and data
- Validate every input at the edge with DTOs (`class-validator`), with `whitelist` and
  `forbidNonWhitelisted` on. Services trust their typed input; repositories trust the service.
- The database design is `prisma/schema.prisma`. Change it, then `npm run db:migrate -- --name <change>`.
  Never edit a migration that has been shared. Every foreign key and every column used in `WHERE` or
  `ORDER BY` on a large table has an index. Money is an integer of the smallest unit or `Decimal`, never `Float`.
- Return DTOs, never raw database records (no password hashes, no internal columns).
- A rule that spans several writes runs in one transaction.

## Shared code that does not break everything
- Start inside the resource. Move code to `src/common/` only when three places need the same thing.
- `common/` holds small pure functions with no knowledge of any resource.
- Never change the behavior of a function that has callers. Add a new function, or an optional
  parameter whose default keeps the old behavior.
- Every function in `common/` has a unit test; a change that breaks a caller shows up there.

## Tests live outside `src/`
- `test/unit/**` mirrors `src/**` (`src/services/orders.service.ts` -> `test/unit/services/orders.service.spec.ts`).
  Unit tests mock the layer below and need no database.
- `test/integration/repositories/**` runs repositories against the test database.
- `test/e2e/*.e2e-spec.ts` calls the real HTTP API through `createTestApp()` on `app_test` and resets tables
  before each test. Never point `DATABASE_URL_TEST` at real data.
- `test/factories/` builds records (`buildOrder({ status: 'delivered' })`); `test/support/` holds setup.
- Write the test from the OpenSpec scenario first (`WHEN` -> arrange and act, `THEN` -> assert).
- Run: `npm test`, `npm run test:e2e`, `npm run typecheck`, `npm run lint`.

## POC code
In an isolated integration POC that needs storage, the demo may return rows built from fixed values. Mark
every such line `// POC-HARDCODE`. The controller, DTOs, routes and response shapes follow the reviewed contract, including error responses;
only the marked service code changes later. Find them with `grep -rn POC-HARDCODE src test`.
