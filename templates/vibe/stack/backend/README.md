# Backend (NestJS + Prisma + PostgreSQL)

REST API, TypeScript only. The frontend lives in its own project and talks to this one over HTTP.

```bash
cp .env.example .env
docker compose up -d          # Postgres (app_dev and app_test)
npm install                   # also generates the Prisma client
npm run db:migrate            # apply migrations to the dev database
npm run start:dev             # http://localhost:3001/api/v1, docs at /docs
npm test                      # unit tests, no database needed
npm run test:e2e              # API tests on the app_test database
npm run openapi               # writes openapi.json for the frontend
```

## Layout: by layer, not by feature
```
prisma/            schema.prisma (database design) and migrations
src/controllers/   HTTP only: read request, call a service, shape the response
src/services/      business rules, no HTTP and no SQL
src/repositories/  the only place that queries the database
src/dtos/          request and response shapes, validated and documented
src/common/        shared: filters, utils (rule of three before adding here)
src/config/        environment variables, validated at start-up
src/database/      PrismaService
test/              mirrors src/: unit/, e2e/, factories/, support/
```
Adding a resource: one file per layer, plus one line in each layer's `index.ts`.

Rules and REST conventions: `docs/CONVENTIONS.md` (copied from the ak plugin by `vibe-core`; source `references/vibe-backend.md`).
`// POC-HARDCODE` marks code to replace with real business logic after the POC is approved.
