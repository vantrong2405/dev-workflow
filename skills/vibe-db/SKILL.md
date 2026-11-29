---
name: vibe-db
description: >-
  Design the database for an approved Vibe plan before any backend code. Derive tables, keys, relations,
  indexes and enums from the business flows and spec, write prisma/schema.prisma, draw the ERD and get the
  user's approval. Covers only what the POC needs and lists the rest as deferred.
disable-model-invocation: false
---

# Design the database

Use `references/vibe-fullstack.md`, `references/vibe-backend.md` (Validation and data) and
`templates/vibe/db-design.md`. Run after the user approves the plan. The database is the backbone: every
later stage depends on it, so it is reviewed before code exists.

1. **Collect entities.** From the flows, acceptance IDs and the OpenSpec change, list the nouns the
   system must remember, who owns them and how they relate. Read the existing schema or migrations first
   and extend them instead of redesigning. Mark each table with the flow or AC that needs it.
2. **Design for the POC.** Include only the tables the POC screens touch. Put everything else under
   Deferred with the spec scenario that will add it. Decide: primary keys, foreign keys with `ON DELETE`
   behavior, unique constraints, enums, `NOT NULL`, defaults, timestamps (`created_at`, `updated_at`), and
   indexes for foreign keys and for filters or sorts the screens use. Money is integer minor units or
   `Decimal`. Name tables plural `snake_case`.
3. **Write `backend/prisma/schema.prisma`** (or the project's existing ORM file) and the ERD in ASCII in
   the design record. Use `diagram-design` when the user wants a picture. Decide in the schema what the
   database can enforce (unique, FK, enum, not null); leave the rest to services and name the spec scenario.
4. **Ask only what changes the design.** A question names the table or column it affects ("can an order
   have several recipients? it decides a join table"). Resolve routine choices yourself.
5. **Get approval.** Present the entities, ERD, deferred list and open questions. Record the decision and
   the hash of the schema in the design record (`evidence/vibe/db-design.md`). A change to the schema later
   needs a new revision and the user's approval again.
6. **Create the first migration** only after approval: `npm run db:migrate -- --name init`. Check that it
   applies to an empty database.

Do not write controllers, services or screens here, and do not seed fake business data.
